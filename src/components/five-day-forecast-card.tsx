
"use client";

import type { DailyForecast } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CalendarDays, Thermometer, ArrowUp, ArrowDown } from 'lucide-react';
import { WeatherIcon } from '@/components/icons/weather-icon';

interface FiveDayForecastCardProps {
  forecastData?: DailyForecast[];
  locationName?: string;
}

export function FiveDayForecastCard({ forecastData, locationName }: FiveDayForecastCardProps) {
  if (!forecastData || forecastData.length === 0) {
    return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            5-Day Forecast
          </CardTitle>
          <CardDescription>
            {locationName ? `Daily outlook for ${locationName}` : "Daily weather outlook"}
          </CardDescription>
        </CardHeader>
        <CardContent className="min-h-[200px] flex items-center justify-center">
          <p className="text-muted-foreground text-center">
            {locationName ? "Forecast data is currently unavailable." : "Select a location to view the 5-day forecast."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <CalendarDays className="h-6 w-6 text-primary" />
          5-Day Forecast for {locationName}
        </CardTitle>
        <CardDescription>Upcoming weather at a glance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {forecastData.map((day, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-md hover:bg-muted/60 transition-colors">
            <div className="flex flex-col items-start sm:items-center sm:flex-row sm:gap-3">
              <p className="font-semibold text-sm sm:text-base w-24">{day.date}</p>
              <WeatherIcon condition={day.condition} iconCode={day.icon} className="h-8 w-8 text-accent my-1 sm:my-0" />
              <p className="text-xs sm:text-sm text-muted-foreground w-full sm:w-auto capitalize">{day.description || day.condition}</p>
            </div>
            <div className="flex flex-col items-end text-sm">
              <div className="flex items-center gap-1">
                <ArrowUp className="h-3 w-3 text-red-500" /> 
                <span>{day.maxTemp}°C</span>
              </div>
              <div className="flex items-center gap-1">
                <ArrowDown className="h-3 w-3 text-blue-500" />
                <span>{day.minTemp}°C</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
