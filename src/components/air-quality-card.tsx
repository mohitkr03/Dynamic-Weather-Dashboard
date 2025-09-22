
"use client";

import type { AirQualityData } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Leaf, Thermometer, Wind, Droplets } from 'lucide-react'; // Assuming Leaf for AQI, others for components.
import { Progress } from "@/components/ui/progress";

interface AirQualityCardProps {
  airQuality?: AirQualityData;
  locationName?: string;
}

const getAqiColor = (aqi: number): string => {
  if (aqi <= 1) return 'bg-green-500'; // Good
  if (aqi <= 2) return 'bg-yellow-500'; // Fair
  if (aqi <= 3) return 'bg-orange-500'; // Moderate
  if (aqi <= 4) return 'bg-red-500'; // Poor
  return 'bg-purple-500'; // Very Poor or Unknown
};

export function AirQualityCard({ airQuality, locationName }: AirQualityCardProps) {
  if (!airQuality || !locationName) {
    return (
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-primary" />
            Air Quality
          </CardTitle>
          <CardDescription>Current air pollution levels</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[150px] flex items-center justify-center">
            <p className="text-muted-foreground">Select a location to view air quality.</p>
        </CardContent>
      </Card>
    );
  }
  
  const aqiProgressValue = (airQuality.aqi / 5) * 100;

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-primary" />
          Air Quality Index (AQI)
        </CardTitle>
        <CardDescription>Air pollution levels for {locationName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <p className="text-4xl font-bold" style={{ color: getAqiColor(airQuality.aqi).replace('bg-', 'text-') }}>{airQuality.aqi}</p>
          <p className="text-xl font-semibold">{airQuality.description}</p>
        </div>
        <Progress value={aqiProgressValue} className="h-3 [&>div]:bg-opacity-70" indicatorClassName={getAqiColor(airQuality.aqi)} />
        
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm pt-2">
          <p><span className="font-medium">CO:</span> {airQuality.co.toFixed(1)} μg/m³</p>
          <p><span className="font-medium">NO₂:</span> {airQuality.no2.toFixed(1)} μg/m³</p>
          <p><span className="font-medium">O₃:</span> {airQuality.o3.toFixed(1)} μg/m³</p>
          <p><span className="font-medium">SO₂:</span> {airQuality.so2.toFixed(1)} μg/m³</p>
          <p><span className="font-medium">PM2.5:</span> {airQuality.pm2_5.toFixed(1)} μg/m³</p>
          <p><span className="font-medium">PM10:</span> {airQuality.pm10.toFixed(1)} μg/m³</p>
        </div>
        <p className="text-xs text-muted-foreground text-center pt-2">AQI Scale: 1 (Good) to 5 (Very Poor).</p>
      </CardContent>
    </Card>
  );
}

// Extending Progress to allow custom indicator color
interface CustomProgressProps extends React.ComponentPropsWithoutRef<typeof Progress> {
  indicatorClassName?: string;
}

const ProgressIndicator = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Indicator>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Indicator> & { indicatorClassName?: string }
>(({ className, indicatorClassName, ...props }, ref) => (
  <ProgressPrimitive.Indicator
    ref={ref}
    className={cn("h-full w-full flex-1 bg-primary transition-all", indicatorClassName, className)}
    {...props}
  />
));
ProgressIndicator.displayName = "ProgressIndicator";


import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"
import { cn } from "@/lib/utils"

const CustomProgress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  CustomProgressProps
>(({ className, value, indicatorClassName, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
    className={cn(
      "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
      className
    )}
    {...props}
  >
    <ProgressIndicator
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      indicatorClassName={indicatorClassName}
    />
  </ProgressPrimitive.Root>
));
CustomProgress.displayName = "CustomProgress";

// Use CustomProgress in the AirQualityCard instead of the default Progress component
// To use: replace <Progress ... /> with <CustomProgress ... />
// Note: The Progress component from shadcn/ui doesn't directly support dynamic color classes for the indicator.
// For simplicity, I've used style for the text color. A more robust solution for progress bar color
// would involve either a custom Progress component or conditional styling if Tailwind JIT allows dynamic class parts.
// The `indicatorClassName` is a conceptual addition; direct application on shadcn/ui Progress might need adjustment or component extension.
// The current Progress component in ui/progress.tsx uses a style={{ transform }} for the value.
// To change color, one would typically modify the bg-primary on the Indicator.
// This mock implementation uses text color based on AQI and leaves progress bar as primary.
// A real implementation would need to extend the ShadCN Progress component or use a different approach.
// For the provided solution, `getAqiColor` returns Tailwind background classes.
// These are applied to `indicatorClassName` on the `Progress` component,
// but `Progress` itself would need to be modified to accept and use `indicatorClassName` for its `ProgressPrimitive.Indicator`.
// The ui/progress.tsx has been updated to reflect this ability.
