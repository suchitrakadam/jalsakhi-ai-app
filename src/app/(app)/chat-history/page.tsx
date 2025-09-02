'use client';
import { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, User, Trash2, History } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: Message[];
};

export default function ChatHistoryPage() {
  const [history, setHistory] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    const storedHistory = JSON.parse(localStorage.getItem('chatHistory') || '[]');
    setHistory(storedHistory);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem('chatHistory');
    setHistory([]);
    setSelectedConversation(null);
  };
  
  const deleteConversation = (conversationId: string) => {
    const updatedHistory = history.filter(c => c.id !== conversationId);
    setHistory(updatedHistory);
    localStorage.setItem('chatHistory', JSON.stringify(updatedHistory));
    if (selectedConversation?.id === conversationId) {
        setSelectedConversation(null);
    }
  }


  return (
    <div className="p-4 sm:p-6 lg:p-8 h-full grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-1 flex flex-col gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-headline flex items-center gap-2">
              <History className="w-6 h-6" />
              <span>Conversations</span>
            </CardTitle>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={history.length === 0} className="h-8 px-2">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all your chat history.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={clearHistory}>Continue</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardHeader>
          <CardContent>
            {history.length > 0 ? (
              <ul className="space-y-2">
                {history.map(convo => (
                  <li key={convo.id} className="flex items-center justify-between gap-2">
                     <Button
                      variant={selectedConversation?.id === convo.id ? 'secondary' : 'ghost'}
                      className="w-full justify-start truncate"
                      onClick={() => setSelectedConversation(convo)}
                    >
                      <span className="truncate">{convo.title}</span>
                    </Button>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="shrink-0">
                                <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Delete Conversation?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete this chat conversation.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteConversation(convo.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">No chat history found.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="font-headline">
              {selectedConversation ? 'Conversation Details' : 'Select a Conversation'}
            </CardTitle>
            {selectedConversation && (
                 <CardDescription>
                    {new Date(selectedConversation.messages[0]?.timestamp || Date.now()).toLocaleString()}
                </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {selectedConversation ? (
              <div className="space-y-4">
                 {selectedConversation.messages.map(message => (
                     message.role !== 'system' && (
                        <div key={message.id} className={cn('flex items-start gap-4', message.role === 'user' && 'justify-end')}>
                        {message.role === 'assistant' && (
                            <Avatar className="w-8 h-8 border">
                            <AvatarImage src="/placeholder.svg" alt="AI" data-ai-hint="robot face" />
                            <AvatarFallback><Bot className="w-4 h-4" /></AvatarFallback>
                            </Avatar>
                        )}
                        <div className={cn('max-w-[75%] rounded-lg p-3 text-sm', message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                            <p className="whitespace-pre-wrap font-body">{message.content}</p>
                        </div>
                        {message.role === 'user' && (
                            <Avatar className="w-8 h-8 border">
                            <AvatarImage src="/placeholder.svg" alt="User" data-ai-hint="person portrait" />
                            <AvatarFallback><User className="w-4 h-4" /></AvatarFallback>
                            </Avatar>
                        )}
                        </div>
                     )
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-64">
                <History className="w-16 h-16 mb-4" />
                <p>Select a conversation from the left to view its details.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
