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
import { Bot, Trash2, History, FileText } from 'lucide-react';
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
import { useAuth } from '@/contexts/auth-context';

type ReportHistoryItem = {
  id: string;
  query: string;
  report: string;
  timestamp: string;
  language: string;
  userId?: string;
};

export default function ReportHistoryPage() {
  const [history, setHistory] = useState<ReportHistoryItem[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    const storedHistory: ReportHistoryItem[] = JSON.parse(localStorage.getItem('reportHistory') || '[]');
    if(user) {
        setHistory(storedHistory.filter(item => item.userId === user.uid));
    }
  }, [user]);

  const clearHistory = () => {
    if (user) {
        const otherUsersHistory = JSON.parse(localStorage.getItem('reportHistory') || '[]').filter((item: ReportHistoryItem) => item.userId !== user.uid);
        localStorage.setItem('reportHistory', JSON.stringify(otherUsersHistory));
        setHistory([]);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 h-full">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex flex-col gap-1">
                    <CardTitle className="font-headline flex items-center gap-2">
                        <History className="w-6 h-6" />
                        <span>Generated Reports</span>
                    </CardTitle>
                    <CardDescription>View and manage your previously generated reports.</CardDescription>
                </div>
                <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={history.length === 0}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear History
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete all your generated reports.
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
                <Accordion type="single" collapsible className="w-full">
                    {history.map(item => (
                    <AccordionItem value={item.id} key={item.id}>
                        <AccordionTrigger>
                            <div className="flex flex-col text-left">
                                <span className="font-medium">{item.query}</span>
                                <span className="text-sm text-muted-foreground">
                                    {new Date(item.timestamp).toLocaleString()} - Language: {item.language}
                                </span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap font-body p-4 border rounded-md bg-muted/50">
                                {item.report}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    ))}
                </Accordion>
            ) : (
                <div className="text-center text-muted-foreground flex flex-col items-center justify-center py-16">
                    <FileText className="w-16 h-16 mb-4" />
                    <p>You haven't generated any reports yet.</p>
                </div>
            )}
          </CardContent>
        </Card>
    </div>
  );
}
