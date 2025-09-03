'use client';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, Languages, Bot, User, Sparkles, BarChart, Mic, Paperclip, File as FileIcon, Square, ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { naturalLanguageDataQuery } from '@/ai/flows/natural-language-data-query';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import { generateImage } from '@/ai/flows/image-generation';
import { translateToEnglish, translateResponse, detectLanguage } from '@/app/actions';
import { cn } from '@/lib/utils';
import WaterChart from '@/components/water-chart';
import type { ChartConfig } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, DocumentData } from 'firebase/firestore';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { SheetTitle } from '@/components/ui/sheet';


type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  chartData?: any;
  chartConfig?: ChartConfig;
  chartKeys?: string[];
  fileName?: string;
  timestamp?: string;
  imageUrl?: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: Message[];
};


export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeChart, setActiveChart] = useState<{data: any, config: ChartConfig, keys: string[]} | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileDataUri, setFileDataUri] = useState<string | null>(null);
  const [isImageGenMode, setIsImageGenMode] = useState(false);


  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const abortControllerRef = useRef<AbortController | null>(null);


  useEffect(() => {
    const newConversationId = `conversation_${Date.now()}`;
    setCurrentConversationId(newConversationId);

    const q = query(collection(db, "chats"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const dbMessages: Message[] = [];
       querySnapshot.forEach((doc) => {
        const data = doc.data();
        dbMessages.push({
          id: doc.id,
          role: data.role,
          content: data.content,
          chartData: data.chartData,
          chartConfig: data.chartConfig,
          chartKeys: data.chartKeys,
          imageUrl: data.imageUrl,
          timestamp: data.timestamp?.toDate()?.toISOString(),
        });
      });
      
      if (dbMessages.length === 0) {
        const initialMessage: Message = {
          id: 'init',
          role: 'assistant',
          content: "Hello! I am JalSakhi AI, your virtual assistant for India's groundwater data. How can I help you today? Your messages will be stored in Firestore.",
          timestamp: new Date().toISOString(),
        };
        setMessages([initialMessage]);
      } else {
        setMessages(dbMessages);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);


  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsRecording(false);
      };
      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        toast({ title: 'Voice recognition error', description: event.error, variant: 'destructive' });
        setIsRecording(false);
      };
       recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, [toast]);
  
  const handleToggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsRecording(true);
      } else {
        toast({ title: 'Voice recognition not supported', description: 'Your browser does not support voice recognition.', variant: 'destructive' });
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setFileDataUri(loadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
      toast({ title: 'File selected', description: `${file.name} is ready to be analyzed.`});
      setIsImageGenMode(false);
    }
  };

  const parseResponseForChart = (text: string) => {
    const chartRegex = /\[CHART_DATA:(.*?)\]/s;
    const match = text.match(chartRegex);
    if (match && match[1]) {
      try {
        const chartJson = JSON.parse(match[1]);
        const cleanedText = text.replace(chartRegex, '').trim();
        return {
          text: cleanedText,
          chart: {
            data: chartJson.data,
            config: chartJson.config,
            keys: chartJson.keys
          }
        };
      } catch (e) {
        console.error("Failed to parse chart JSON:", e);
      }
    }
    return { text, chart: null };
  };

  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
      toast({ title: 'Generation stopped' });
    }
  };


  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && !uploadedFile) || isLoading) return;

    abortControllerRef.current = new AbortController();

    const userMessageContent = input;
    const userMessageTimestamp = new Date();
    
    await addDoc(collection(db, "chats"), {
      role: 'user',
      content: userMessageContent,
      timestamp: userMessageTimestamp
    });

    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
        if (isImageGenMode) {
            const result = await generateImage({ prompt: currentInput });
            if (abortControllerRef.current?.signal.aborted) return;
            const assistantMessageContent = `Here is the generated image for: "${currentInput}"`;
            const assistantMessageTimestamp = new Date();
            await addDoc(collection(db, "chats"), {
              role: 'assistant',
              content: assistantMessageContent,
              imageUrl: result.imageUrl,
              timestamp: assistantMessageTimestamp
            });
            setIsImageGenMode(false);
        } else {
            let result;
            let queryInEnglish = currentInput;
            let detectedLang = 'English';
            
            if(currentInput.trim()){
                detectedLang = await detectLanguage({ text: currentInput });
            }
        
            if (detectedLang !== 'English' && currentInput.trim()) {
                queryInEnglish = await translateToEnglish(currentInput);
            }
        
            if (uploadedFile && fileDataUri) {
                result = await summarizeDocument({
                documentDataUri: fileDataUri,
                query: queryInEnglish || `Summarize the attached document: ${uploadedFile.name}`,
                });
                setUploadedFile(null);
                setFileDataUri(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
            } else {
                result = await naturalLanguageDataQuery({ query: queryInEnglish });
            }
            
            if (abortControllerRef.current?.signal.aborted) return;
        
            const responseInEnglish = result.response;
            let finalResponse = responseInEnglish;
            if (detectedLang !== 'English') {
                finalResponse = await translateResponse(responseInEnglish, detectedLang);
            }
            if (abortControllerRef.current?.signal.aborted) return;
        
        
            const { text: content, chart } = parseResponseForChart(finalResponse);
            
            const assistantMessageTimestamp = new Date();

            const messageData: DocumentData = {
              role: 'assistant',
              content,
              timestamp: assistantMessageTimestamp,
            };

            if (chart) {
              messageData.chartData = chart.data;
              messageData.chartConfig = chart.config;
              messageData.chartKeys = chart.keys;
            }

            await addDoc(collection(db, 'chats'), messageData);

            const chartPayload = chart ? { data: chart.data, config: chart.config, keys: chart.keys } : null;
            if(chartPayload){
                setActiveChart(chartPayload);
                localStorage.setItem('activeChartData', JSON.stringify(chartPayload));
            }
        }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request aborted by user.');
      } else {
        console.error('Chat error:', error);
        toast({
          title: 'An error occurred',
          description: 'Failed to get a response from the AI. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
       if (!abortControllerRef.current?.signal.aborted) {
        setIsLoading(false);
      }
      abortControllerRef.current = null;
    }
  };

  const displayChart = (chart: {data: any, config: ChartConfig, keys: string[]}) => {
    setActiveChart(chart);
    localStorage.setItem('activeChartData', JSON.stringify(chart));
  }
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };
  
  const toggleImageGenMode = () => {
    setIsImageGenMode(!isImageGenMode);
    setUploadedFile(null);
    setFileDataUri(null);
  }

  const getPlaceholderText = () => {
    if (isRecording) return "Listening...";
    if (isImageGenMode) return "Describe the image you want to generate...";
    return "Ask about data or upload a file...";
  }

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 sm:p-6 lg:p-8">
      <Card className="lg:col-span-2 flex flex-col h-[calc(100vh-10rem)] max-h-[1000px]">
        <CardHeader className="flex flex-row items-center justify-between border-b">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6" />
            <h3 className="text-lg font-semibold font-headline">AI Assistant</h3>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="p-6 space-y-6">
              {messages.map(message => (
                <div key={message.id} className={cn('flex items-start gap-4', message.role === 'user' && 'justify-end')}>
                  {message.role === 'assistant' && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarImage src="/placeholder.svg" alt="AI" data-ai-hint="robot face"/>
                      <AvatarFallback><Bot className="w-4 h-4" /></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn('max-w-[75%] rounded-lg p-3 text-sm', 
                    message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    
                    {message.fileName && (
                      <div className="flex items-center gap-2 p-2 mb-2 border rounded-md bg-primary/10 border-primary/20">
                        <FileIcon className="w-4 h-4" />
                        <span className="text-xs font-medium truncate">{message.fileName}</span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap font-body">{message.content}</p>
                    {message.imageUrl && (
                        <div className="mt-2 relative aspect-square">
                            <Image src={message.imageUrl} alt="Generated image" fill className="rounded-md object-cover" />
                        </div>
                    )}
                    {message.chartData && (
                       <Button variant="secondary" size="sm" className="mt-2" onClick={() => displayChart({data: message.chartData, config: message.chartConfig!, keys: message.chartKeys!})}>
                          View Chart
                        </Button>
                    )}
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarImage src="/placeholder.svg" alt="User" data-ai-hint="person portrait" />
                      <AvatarFallback><User className="w-4 h-4" /></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
               {isLoading && (
                <div className="flex items-start gap-4">
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback><Bot className="w-4 h-4" /></AvatarFallback>
                  </Avatar>
                  <div className="max-w-[75%] rounded-lg p-3 bg-muted">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 animate-spin"/>
                        <p className="text-sm text-muted-foreground">JalSakhi is thinking...</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
            <Input
              id="message"
              placeholder={getPlaceholderText()}
              className="flex-1 text-base"
              autoComplete="off"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading || isRecording}
            />
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".txt,.pdf,.csv" />
            <Button type="button" size="icon" variant="ghost" onClick={() => fileInputRef.current?.click()} disabled={isLoading || isImageGenMode}>
              <Paperclip className="h-4 w-4" />
              <span className="sr-only">Attach file</span>
            </Button>
            <Button type="button" size="icon" variant={isImageGenMode ? "secondary" : "ghost"} onClick={toggleImageGenMode} disabled={isLoading}>
                <ImageIcon className="h-4 w-4" />
                <span className="sr-only">Generate Image</span>
            </Button>
            <Button type="button" size="icon" variant={isRecording ? "destructive" : "ghost"} onClick={handleToggleRecording} disabled={isLoading}>
              <Mic className="h-4 w-4" />
              <span className="sr-only">Use microphone</span>
            </Button>
            {isLoading ? (
               <Button type="button" size="icon" variant="destructive" onClick={handleStopGenerating}>
                <Square className="h-4 w-4" />
                <span className="sr-only">Stop</span>
              </Button>
            ) : (
              <Button type="submit" size="icon" disabled={!input.trim() && !uploadedFile}>
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            )}
          </form>
        </CardFooter>
      </Card>
      <Card className="hidden lg:flex lg:flex-col h-[calc(100vh-10rem)] max-h-[1000px]">
        <CardHeader className="border-b">
          <h3 className="text-lg font-semibold font-headline">Data Visualization</h3>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center p-6">
          {activeChart ? (
            <WaterChart data={activeChart.data} config={activeChart.config} dataKeys={activeChart.keys} />
          ) : (
             <div className="text-center text-muted-foreground">
              <BarChart className="w-16 h-16 mx-auto mb-4" />
              <p>Interactive charts related to your conversation will appear here.</p>
               {uploadedFile && (
                <div className="mt-4 flex items-center justify-center gap-2 p-3 border rounded-lg bg-muted/50">
                  <FileIcon className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium truncate">{uploadedFile.name}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
