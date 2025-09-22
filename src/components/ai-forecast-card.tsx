
"use client";

import { useEffect, useState } from 'react';
import type { WeatherData } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BrainCircuit, RefreshCw } from 'lucide-react';
import { generateShortTermForecast, type GenerateShortTermForecastOutput } from '@/ai/flows/generate-short-term-forecast';
import { Skeleton } from '@/components/ui/skeleton';

interface AIForecastCardProps {
  currentWeather?: WeatherData;
  locationName?: string;
}

export function AIForecastCard({ currentWeather, locationName }: AIForecastCardProps) {
  const [forecast, setForecast] = useState<GenerateShortTermForecastOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchForecast = async () => {
    if (!currentWeather || !locationName) {
        setForecast(null);
        setError(null);
        return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const forecastData = await generateShortTermForecast({
        location: locationName,
        temperature: currentWeather.temperature,
        humidity: currentWeather.humidity,
        windSpeed: currentWeather.windSpeed,
        precipitation: currentWeather.precipitation,
      });
      if (forecastData.error) {
        setError(forecastData.error);
        setForecast(null);
      } else {
        setForecast(forecastData);
      }
    } catch (e: any) {
      console.error("Failed to generate forecast:", e);
      setError("An unexpected error occurred. Please try again.");
      setForecast(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    // Clear forecast when location changes
    setForecast(null);
    setError(null);
    setIsLoading(false);
  }, [currentWeather, locationName]);

  if (!currentWeather || !locationName) {
    return (
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-primary" />
            AI Weather Insights
          </CardTitle>
           <CardDescription>AI-powered short term forecast</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[100px] flex items-center justify-center">
            <p className="text-muted-foreground">Select a location to view AI forecast.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-primary" />
            AI Weather Insights
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={fetchForecast} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        <CardDescription>AI-powered short term forecast for {locationName}</CardDescription>
      </CardHeader>
      <CardContent className="min-h-[100px]">
        {isLoading && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
        {error && <p className="text-destructive">{error}</p>}
        {forecast && forecast.forecast && !isLoading && !error && (
          <p className="text-sm text-foreground leading-relaxed">{forecast.forecast}</p>
        )}
        {!forecast && !isLoading && !error && (
            <div className="flex flex-col items-center justify-center text-center h-full">
                 <p className="text-sm text-muted-foreground">Click the refresh button to generate an AI forecast.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
