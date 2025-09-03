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
} from "@/components/ui/alert-dialog";
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, DocumentData, Timestamp, where, getDocs, writeBatch } from 'firebase/firestore';
import { useAuth } from '@/contexts/auth-context';


type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Timestamp;
  conversationId?: string;
  chartData?: any;
  chartConfig?: any;
  chartKeys?: string[];
  imageUrl?: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  lastMessageTimestamp: Timestamp;
};

export default function ChatHistoryPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "chats"), 
      where("userId", "==", user.uid),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const messages: Message[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        messages.push({ id: doc.id, ...data } as Message);
      });

      const groupedConversations = messages.reduce((acc, message) => {
        const conversationId = message.conversationId || 'default';
        if (!acc[conversationId]) {
          acc[conversationId] = [];
        }
        acc[conversationId].push(message);
        return acc;
      }, {} as Record<string, Message[]>);
      
      const conversationsArray: Conversation[] = Object.entries(groupedConversations)
        .map(([id, messages]) => {
          const firstUserMessage = messages.find(m => m.role === 'user');
          const lastMessage = messages[messages.length - 1];
          return {
            id,
            title: firstUserMessage?.content.substring(0, 40) || 'Conversation',
            messages,
            lastMessageTimestamp: lastMessage.timestamp
          };
        })
        .sort((a, b) => b.lastMessageTimestamp.toMillis() - a.lastMessageTimestamp.toMillis());
        
      setConversations(conversationsArray);
      if (conversationsArray.length > 0 && (!selectedConversation || !conversationsArray.find(c => c.id === selectedConversation.id))) {
        setSelectedConversation(conversationsArray[0]);
      } else if (conversationsArray.length === 0) {
        setSelectedConversation(null);
      }
    });

    return () => unsubscribe();
  }, [user, selectedConversation]);
  
  const handleClearHistory = async () => {
    if(!user) return;
    const q = query(collection(db, "chats"), where("userId", "==", user.uid));
    const querySnapshot = await getDocs(q);
    const batch = writeBatch(db);
    querySnapshot.forEach((doc) => {
      batch.delete(doc.ref);
    });
    await batch.commit();
    setConversations([]);
    setSelectedConversation(null);
  };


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
                <Button variant="destructive" size="sm" disabled={conversations.length === 0}>
                  <Trash2 className="w-4 h-4" />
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
                  <AlertDialogAction onClick={handleClearHistory}>Continue</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardHeader>
          <CardContent>
            {conversations.length > 0 ? (
                <div className="flex flex-col gap-2">
                    {conversations.map(conv => (
                        <Button
                            key={conv.id}
                            variant={selectedConversation?.id === conv.id ? 'secondary' : 'ghost'}
                            className="justify-start text-left h-auto"
                            onClick={() => setSelectedConversation(conv)}
                        >
                           <div className="flex flex-col gap-1">
                             <span className="font-medium truncate">{conv.title}</span>
                             <span className="text-xs text-muted-foreground">
                                {new Date(conv.lastMessageTimestamp.toDate()).toLocaleString()}
                             </span>
                           </div>
                        </Button>
                    ))}
                </div>
            ) : (
                <p className="text-muted-foreground text-sm">No chat history found.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2">
        <Card className="h-[calc(100vh-8rem)]">
          <CardHeader>
            <CardTitle className="font-headline truncate">
              {selectedConversation ? selectedConversation.title : 'Select a Conversation'}
            </CardTitle>
            {selectedConversation && (
                 <CardDescription>
                    Last message on {new Date(selectedConversation.lastMessageTimestamp.toDate()).toLocaleString()}
                </CardDescription>
            )}
          </CardHeader>
          <CardContent className="h-[calc(100%-8rem)] overflow-y-auto">
            {selectedConversation ? (
              <div className="space-y-4 pr-4">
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
              <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                <History className="w-16 h-16 mb-4" />
                <p>Your conversation history will be displayed here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
