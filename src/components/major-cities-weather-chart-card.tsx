
"use client";

import { useEffect, useState } from 'react';
import { fetchWeatherForCity } from '@/app/actions/weatherActions';
import type { LocationData } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart3, Thermometer, MapPin } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

interface CityWeatherData {
  name: string;
  temperature: number;
}

const MAJOR_CITIES = [
  "Mumbai", "Delhi", "Bangalore", // India
  "London", "New York", "Tokyo", "Paris", "Sydney" // World
];

const chartConfig: ChartConfig = {
  temperature: {
    label: "Temp (°C)",
    color: "hsl(var(--chart-1))",
    icon: Thermometer,
  },
};

export function MajorCitiesWeatherChartCard() {
  const [citiesWeather, setCitiesWeather] = useState<CityWeatherData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAllCitiesWeather = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const weatherPromises = MAJOR_CITIES.map(city => fetchWeatherForCity(city, { fetchAirQualityData: false }));
        const results = await Promise.allSettled(weatherPromises);
        
        const successfullyFetchedData: CityWeatherData[] = [];
        let citiesNotFound = 0;

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            const data = result.value;
            if (!('error' in data) && data.currentWeather) {
              successfullyFetchedData.push({
                name: data.name.split(',')[0], // Keep city name short
                temperature: data.currentWeather.temperature,
              });
            } else {
              console.warn(`Could not fetch weather for ${MAJOR_CITIES[index]}: ${('error' in data ? data.error : 'Unknown error')}`);
              citiesNotFound++;
            }
          } else {
            console.error(`Failed to fetch weather for ${MAJOR_CITIES[index]}:`, result.reason);
            citiesNotFound++;
          }
        });
        
        setCitiesWeather(successfullyFetchedData);
        if (citiesNotFound > 0 && successfullyFetchedData.length === 0) {
            const detailedErrorMsg = "Could not fetch weather for any of the major cities. This commonly occurs on deployed platforms (like Vercel) if the `OPENWEATHERMAP_API_KEY` is missing or incorrect in your project's environment variables. Please double-check your Vercel project settings. Also, review Vercel deployment logs and your browser console for specific API errors or rate limit issues.";
            setError(detailedErrorMsg);
        } else if (citiesNotFound > 0) {
            console.warn(`${citiesNotFound} major cities could not be fetched. Displaying available data.`);
        }

      } catch (e) {
        console.error("Error fetching major cities weather:", e);
        setError("An unexpected error occurred while fetching city temperatures.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllCitiesWeather();
  }, []);

  if (isLoading) {
    return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Major City Temperatures
          </CardTitle>
          <CardDescription>Current weather comparison</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[300px] space-y-4">
            <Skeleton className="h-8 w-3/4 mb-4" />
            <Skeleton className="h-[250px] w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Major City Temperatures
          </CardTitle>
          <CardDescription>Current weather comparison</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[300px] flex flex-col items-center justify-center text-center px-4">
          <MapPin className="h-12 w-12 text-destructive mb-4" />
          <p className="text-destructive text-sm">{error}</p>
        </CardContent>
      </Card>
    );
  }
  
  if (citiesWeather.length === 0 && !isLoading) {
     return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Major City Temperatures
          </CardTitle>
          <CardDescription>Current weather comparison</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[300px] flex items-center justify-center">
            <p className="text-muted-foreground">No city temperature data available to display.</p>
        </CardContent>
      </Card>
    )
  }


  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Major City Temperatures
        </CardTitle>
        <CardDescription>Current weather comparison across global cities</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={citiesWeather} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis 
                dataKey="name" 
                tickLine={false} 
                axisLine={false} 
                tickMargin={8} 
                angle={-30}
                textAnchor="end"
                height={60} 
                interval={0} 
              />
              <YAxis tickLine={false} axisLine={false} tickMargin={8} unit="°C" />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="temperature" fill="var(--color-temperature)" radius={4} />
            </RechartsBarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
