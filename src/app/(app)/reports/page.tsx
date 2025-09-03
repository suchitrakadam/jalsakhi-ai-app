'use client';
import { useState, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateAssessmentReport } from '@/ai/flows/assessment-report-generation';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, FileText, Sparkles, Wand2, Download } from 'lucide-react';
import { translateToEnglish, translateResponse, detectLanguage } from '@/app/actions';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useAuth } from '@/contexts/auth-context';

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

type ReportHistoryItem = {
  id: string;
  query: string;
  report: string;
  timestamp: string;
  language: string;
  userId?: string;
}

export default function ReportsPage() {
  const [query, setQuery] = useState('');
  const [report, setReport] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const reportRef = useRef<HTMLDivElement>(null);

  const handleGenerateReport = async () => {
    if (!query.trim()) {
      toast({
        title: 'Query is empty',
        description: 'Please enter a topic for the report.',
        variant: 'destructive',
      });
      return;
    }
    if (!user) {
      toast({
        title: 'Not authenticated',
        description: 'You must be logged in to generate a report.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setReport('');

    try {
      let queryInEnglish = query;
      const detectedLang = await detectLanguage({ text: query });

      if (detectedLang !== 'English' && detectedLang) {
        queryInEnglish = await translateToEnglish(query);
      }
      
      const result = await generateAssessmentReport({ query: queryInEnglish });
      
      const reportInEnglish = result.report;
      let finalReport = reportInEnglish;

      if (detectedLang !== 'English' && detectedLang) {
        finalReport = await translateResponse(reportInEnglish, detectedLang);
      }

      setReport(finalReport);

      // Save to history
      const historyItem: ReportHistoryItem = {
        id: `report_${Date.now()}`,
        query,
        report: finalReport,
        timestamp: new Date().toISOString(),
        language: detectedLang || 'English',
        userId: user.uid,
      };

      const history: ReportHistoryItem[] = JSON.parse(localStorage.getItem('reportHistory') || '[]');
      history.unshift(historyItem);
      localStorage.setItem('reportHistory', JSON.stringify(history));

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
  
  const handleDownloadReport = () => {
    if (!report || !reportRef.current) {
        toast({ title: 'No report to download', description: 'Please generate a report first.', variant: 'destructive' });
        return;
    };

    const input = reportRef.current;
    
    html2canvas(input, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'px', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        
        const ratio = canvasWidth / canvasHeight;
        const widthInPdf = pdfWidth;
        const heightInPdf = widthInPdf / ratio;
        
        let heightLeft = heightInPdf;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, widthInPdf, heightInPdf);
        heightLeft -= pdfHeight;

        while (heightLeft > 0) {
            position = -heightLeft;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, widthInPdf, heightInPdf);
            heightLeft -= pdfHeight;
        }
        
        pdf.save(`report-${Date.now()}.pdf`);
    });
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
          </div>
          <CardDescription>
            Ask any question about INGRES data to generate a detailed report, or select one of the examples below. The report will be generated in the language you ask in.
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
             <div className="flex items-center justify-between">
              <CardTitle className="font-headline flex items-center gap-2">
                <Bot className="w-6 h-6" />
                <span>Generated Report</span>
              </CardTitle>
              {report && !isLoading && (
                <Button variant="outline" size="sm" onClick={handleDownloadReport}>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
              )}
            </div>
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
              <div ref={reportRef} className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap font-body bg-card text-card-foreground p-4">
                {report}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
