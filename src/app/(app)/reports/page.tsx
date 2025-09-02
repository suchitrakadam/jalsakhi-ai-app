'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateAssessmentReport } from '@/ai/flows/assessment-report-generation';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, FileText, Sparkles, Wand2, Languages } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { translateToEnglish, translateResponse } from '@/app/actions';

const exampleQueries = [
    'Groundwater levels in northern India for the last decade.',
    'A summary of water quality in the state of Rajasthan.',
    'Extraction rates vs. recharge rates in Punjab over the last 5 years.',
    'Impact of monsoon seasons on groundwater in Kerala.',
    'Analysis of groundwater depletion in Chennai.',
    'Compare groundwater availability in Maharashtra and Gujarat.',
    'Report on arsenic contamination in West Bengal groundwater.',
    'Future trends for groundwater resources in India by 2030.',
];

const languages = [
  'English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Kannada'
];

export default function ReportsPage() {
  const [query, setQuery] = useState('');
  const [report, setReport] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('English');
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
      let queryInEnglish = query;
      if (language !== 'English') {
        queryInEnglish = await translateToEnglish(query);
      }
      
      const result = await generateAssessmentReport({ query: queryInEnglish });
      
      const reportInEnglish = result.report;
      const finalReport = await translateResponse(reportInEnglish, language);

      setReport(finalReport);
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

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleGenerateReport();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 h-full flex flex-col gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-headline flex items-center gap-2">
              <FileText className="w-6 h-6" />
              <span>AI Assessment Report</span>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-muted-foreground" />
              <Select value={language} onValueChange={setLanguage} disabled={isLoading}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map(lang => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <CardDescription>
            Ask any question about INGRES data to generate a detailed report, or select one of the examples below. The report will be generated in your selected language.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="e.g., Generate a report on groundwater levels in northern India for the last decade."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[120px] text-base"
            disabled={isLoading}
          />
           <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm font-medium mr-2 self-center">Examples:</span>
              {exampleQueries.map((ex) => (
                <Button variant="outline" size="sm" key={ex} onClick={() => setQuery(ex)} disabled={isLoading}>
                  {ex}
                </Button>
              ))}
            </div>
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
                <Wand2 className="mr-2 h-4 w-4" />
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
