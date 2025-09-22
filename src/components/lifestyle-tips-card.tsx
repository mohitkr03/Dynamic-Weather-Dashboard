
"use client";

import { useEffect, useState } from 'react';
import type { WeatherData, AirQualityData } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, RefreshCw } from 'lucide-react';
import { generateLifestyleTips, type GenerateLifestyleTipsOutput, type GenerateLifestyleTipsInput } from '@/ai/flows/generate-lifestyle-tips';
import { Skeleton } from '@/components/ui/skeleton';

interface LifestyleTipsCardProps {
  currentWeather?: WeatherData;
  airQuality?: AirQualityData;
  locationName?: string;
}

export function LifestyleTipsCard({ currentWeather, airQuality, locationName }: LifestyleTipsCardProps) {
  const [tipsOutput, setTipsOutput] = useState<GenerateLifestyleTipsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTips = async () => {
    if (!currentWeather || !locationName) {
        setTipsOutput(null);
        setError(null);
        return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const input: GenerateLifestyleTipsInput = {
        locationName: locationName,
        currentWeather: {
          temperature: currentWeather.temperature,
          feelsLike: currentWeather.feelsLike,
          humidity: currentWeather.humidity,
          windSpeed: currentWeather.windSpeed,
          precipitation: currentWeather.precipitation,
          description: currentWeather.description,
          cloudCover: currentWeather.cloudCover,
        },
        airQuality: airQuality ? {
          aqi: airQuality.aqi,
          description: airQuality.description,
        } : undefined,
      };
      const tipsData = await generateLifestyleTips(input);
      if (tipsData.error) {
        setError(tipsData.error);
        setTipsOutput(null);
      } else {
        setTipsOutput(tipsData);
      }
    } catch (e: any) {
      console.error("Failed to generate lifestyle tips:", e);
      setError("An unexpected error occurred. Please try again.");
      setTipsOutput(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    // When location changes, clear the old tips to avoid showing stale data.
    setTipsOutput(null);
    setError(null);
    setIsLoading(false);
  }, [currentWeather, airQuality, locationName]);

  if (!currentWeather || !locationName) {
    return (
        <Card className="shadow-lg hover-shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Lifestyle Tips
          </CardTitle>
           <CardDescription>AI-powered suggestions</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[100px] flex items-center justify-center">
            <p className="text-muted-foreground">Select a location to view tips.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Lifestyle Tips
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={fetchTips} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        <CardDescription>AI-powered suggestions for {locationName}</CardDescription>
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
        {tipsOutput && tipsOutput.tips && tipsOutput.tips.length > 0 && !isLoading && !error && (
          <ul className="space-y-2 list-disc list-inside text-sm text-foreground">
            {tipsOutput.tips.map((tip, index) => (
              <li key={index}>{tip}</li>
            ))}
          </ul>
        )}
        {!tipsOutput && !isLoading && !error && (
            <div className="flex flex-col items-center justify-center text-center h-full">
                 <p className="text-sm text-muted-foreground">Click the refresh button to generate lifestyle tips.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
