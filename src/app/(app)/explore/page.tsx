'use client';
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import WaterChart from '@/components/water-chart';
import type { ChartConfig } from '@/components/ui/chart';
import { BarChart, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type ChartData = {
  data: any[];
  config: ChartConfig;
  keys: string[];
};

export default function ExplorePage() {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedData = localStorage.getItem('activeChartData');
      if (storedData) {
        setChartData(JSON.parse(storedData));
      }
    } catch (error) {
      console.error("Failed to parse chart data from local storage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Live Data Explorer</CardTitle>
            <CardDescription>
              This chart visualizes the last dataset generated during your conversation with the AI.
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[400px] flex items-center justify-center">
            {isLoading ? (
              <p>Loading chart data...</p>
            ) : chartData ? (
              <WaterChart data={chartData.data} config={chartData.config} dataKeys={chartData.keys} />
            ) : (
              <div className="text-center text-muted-foreground flex flex-col items-center gap-4">
                <BarChart className="w-20 h-20" />
                <p className="max-w-md">No chart data found. Your interactive charts will appear here once you generate them in a conversation with the AI.</p>
                <Button asChild>
                  <Link href="/chat">
                    <MessageCircle className="mr-2" />
                    Start a Conversation
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
