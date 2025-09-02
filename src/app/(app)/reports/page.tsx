'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateAssessmentReport } from '@/ai/flows/assessment-report-generation';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, FileText, Sparkles } from 'lucide-react';

export default function ReportsPage() {
  const [query, setQuery] = useState('');
  const [report, setReport] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerateReport = async () => {
    if (!query.trim()) {
      toast({
        title: 'Query is empty',
        description: 'Please enter a topic for the report.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setReport('');

    try {
      const result = await generateAssessmentReport({ query });
      setReport(result.report);
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: 'Error generating report',
        description: 'An unexpected error occurred. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 h-full flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <FileText className="w-6 h-6" />
            <span>AI Assessment Report</span>
          </CardTitle>
          <CardDescription>
            Describe the information you want to be summarized in a report. For example, "Generate a report on groundwater levels in northern India for the last decade."
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Enter your report query here..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-[120px] text-base"
            disabled={isLoading}
          />
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerateReport} disabled={isLoading}>
            {isLoading ? (
              <>
                <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Report
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {(isLoading || report) && (
        <Card className="flex-1">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Bot className="w-6 h-6" />
              <span>Generated Report</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <br />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap font-body">
                {report}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
