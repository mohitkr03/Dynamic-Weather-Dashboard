
"use client";

import * as React from 'react';
import type { WeatherData } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Thermometer, Droplets, Wind, Cloud, Zap, ArrowDown, ArrowUp } from 'lucide-react';
import { WeatherIcon } from '@/components/icons/weather-icon';

interface CurrentWeatherCardProps {
  weatherData?: WeatherData;
  locationName?: string;
}

export function CurrentWeatherCard({ weatherData, locationName }: CurrentWeatherCardProps) {
  if (!weatherData || !locationName) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Current Weather
          </CardTitle>
          <CardDescription>Loading weather data...</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[200px] flex items-center justify-center">
            <p className="text-muted-foreground">Select a location to view weather data.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <WeatherIcon condition={weatherData.precipitation} className="h-8 w-8 text-primary" />
          Weather in {locationName}
        </CardTitle>
        <CardDescription className="text-lg">{weatherData.description || weatherData.precipitation}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InfoItem icon={<Thermometer className="text-accent" />} label="Temperature" value={`${weatherData.temperature}°C`} />
        <InfoItem icon={<Thermometer className="text-accent opacity-70" />} label="Feels Like" value={`${weatherData.feelsLike}°C`} />
        <InfoItem icon={<Droplets className="text-accent" />} label="Humidity" value={`${weatherData.humidity}%`} />
        <InfoItem icon={<Wind className="text-accent" />} label="Wind Speed" value={`${weatherData.windSpeed} km/h`} />
        <InfoItem icon={<Cloud className="text-accent" />} label="Cloud Cover" value={`${weatherData.cloudCover}%`} />
        <InfoItem icon={<ArrowDown className="text-accent" />} label="Min Temp" value={`${weatherData.tempMin}°C`} />
        <InfoItem icon={<ArrowUp className="text-accent" />} label="Max Temp" value={`${weatherData.tempMax}°C`} />
      </CardContent>
    </Card>
  );
}

interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoItem({ icon, label, value }: InfoItemProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md text-sm">
      <div className="flex items-center gap-2">
        {React.cloneElement(icon as React.ReactElement, { className: "h-5 w-5" })}
        <span>{label}</span>
      </div>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
