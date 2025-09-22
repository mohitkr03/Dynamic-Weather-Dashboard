
"use client";

import type { WeatherData } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sunrise, Sunset } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SunriseSunsetCardProps {
  weatherData?: Pick<WeatherData, 'sunrise' | 'sunset' | 'timezone'>;
  locationName?: string;
}

export function SunriseSunsetCard({ weatherData, locationName }: SunriseSunsetCardProps) {
  const [sunriseTime, setSunriseTime] = useState<string | null>(null);
  const [sunsetTime, setSunsetTime] = useState<string | null>(null);

  useEffect(() => {
    if (weatherData) {
      const { sunrise, sunset, timezone } = weatherData;
      // Convert UNIX timestamp (seconds) and timezone offset (seconds) to milliseconds for Date object
      // and apply timezone offset to get local time at the location
      const sunriseDate = new Date((sunrise + timezone) * 1000);
      const sunsetDate = new Date((sunset + timezone) * 1000);
      
      // Format time using toLocaleTimeString, which will use browser's locale but the time is already adjusted.
      // We specify UTC to ensure it doesn't try to re-apply another timezone offset.
      const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'UTC' };
      
      setSunriseTime(sunriseDate.toLocaleTimeString([], options));
      setSunsetTime(sunsetDate.toLocaleTimeString([], options));

    } else {
      setSunriseTime(null);
      setSunsetTime(null);
    }
  }, [weatherData]);


  if (!weatherData || !locationName) {
    return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sunrise className="h-5 w-5 text-primary" />
            Sunrise & Sunset
          </CardTitle>
          <CardDescription>Daily light cycle</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[100px] flex items-center justify-center">
            <p className="text-muted-foreground">Select a location to view times.</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sunrise className="h-5 w-5 text-primary" />
          Sunrise & Sunset
        </CardTitle>
        <CardDescription>Times for {locationName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
          <div className="flex items-center gap-2">
            <Sunrise className="h-5 w-5 text-accent" />
            <span>Sunrise</span>
          </div>
          <span className="font-semibold text-lg">{sunriseTime || 'N/A'}</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
          <div className="flex items-center gap-2">
            <Sunset className="h-5 w-5 text-accent" />
            <span>Sunset</span>
          </div>
          <span className="font-semibold text-lg">{sunsetTime || 'N/A'}</span>
        </div>
         <p className="text-xs text-muted-foreground text-center">Times are shown in the local timezone of {locationName}.</p>
      </CardContent>
    </Card>
  );
}
