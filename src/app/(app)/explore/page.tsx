import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import WaterChart from '@/components/water-chart';
import type { ChartConfig } from '@/components/ui/chart';

const chartData = [
  { year: 2019, level: 12.5, extraction: 8.2 },
  { year: 2020, level: 11.8, extraction: 9.1 },
  { year: 2021, level: 12.1, extraction: 8.5 },
  { year: 2022, level: 11.5, extraction: 9.8 },
  { year: 2023, level: 11.2, extraction: 10.1 },
  { year: 2024, level: 11.9, extraction: 9.3 },
];

const chartConfig = {
  level: {
    label: 'Avg. Water Level',
    color: 'hsl(var(--chart-1))',
  },
  extraction: {
    label: 'Extraction Rate',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export default function ExplorePage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Historical Groundwater Data</CardTitle>
            <CardDescription>
              Annual average groundwater level and extraction rates for a sample region.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WaterChart data={chartData} config={chartConfig} dataKeys={['level', 'extraction']} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Data Source</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              The data presented here is for demonstration purposes. In a real-world scenario, this would be dynamically fetched from the INGRES database based on user selections. The AI chatbot can also generate similar visualizations based on your queries.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
