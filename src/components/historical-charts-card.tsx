"use client";

import type { HistoricalDataPoint } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart3, Thermometer, Droplets } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import { CartesianGrid, XAxis, YAxis, Line, LineChart as RechartsLineChart, ResponsiveContainer } from 'recharts';

interface HistoricalChartsCardProps {
  historicalData?: HistoricalDataPoint[];
  locationName?: string;
}

const chartConfigTemperature: ChartConfig = {
  temperature: {
    label: "Temperature (°C)",
    color: "hsl(var(--chart-1))",
    icon: Thermometer,
  },
};

const chartConfigHumidity: ChartConfig = {
  humidity: {
    label: "Humidity (%)",
    color: "hsl(var(--chart-2))",
    icon: Droplets,
  },
};

export function HistoricalChartsCard({ historicalData, locationName }: HistoricalChartsCardProps) {
  if (!historicalData || !locationName || historicalData.length === 0) {
    return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Historical Data (Last 24h)
          </CardTitle>
           <CardDescription>Past 24 hours weather trends</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[300px] flex items-center justify-center">
           <p className="text-muted-foreground">Select a location to view historical data.</p>
        </CardContent>
      </Card>
    )
  }
  
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Historical Data (Last 24h)
        </CardTitle>
        <CardDescription>Past 24 hours weather trends for {locationName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-md font-semibold mb-2 flex items-center gap-1">
            <Thermometer className="h-4 w-4 text-chart-1" /> Temperature Trend
          </h3>
          <ChartContainer config={chartConfigTemperature} className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLineChart data={historicalData} margin={{ left: -20, right: 10, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} unit="°C" />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                <Line dataKey="temperature" type="monotone" stroke="var(--color-temperature)" strokeWidth={2} dot={false} />
                <ChartLegend content={<ChartLegendContent />} />
              </RechartsLineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
        <div>
          <h3 className="text-md font-semibold mb-2 flex items-center gap-1">
            <Droplets className="h-4 w-4 text-chart-2" /> Humidity Trend
          </h3>
          <ChartContainer config={chartConfigHumidity} className="h-[200px] w-full">
             <ResponsiveContainer width="100%" height="100%">
              <RechartsLineChart data={historicalData} margin={{ left: -20, right: 10, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} unit="%" />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                <Line dataKey="humidity" type="monotone" stroke="var(--color-humidity)" strokeWidth={2} dot={false} />
                <ChartLegend content={<ChartLegendContent />} />
              </RechartsLineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
