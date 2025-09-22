"use client";

import type { WeatherAlert } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';

interface WeatherAlertsCardProps {
  alerts?: WeatherAlert[];
  locationName?: string;
}

const AlertIcon = ({ severity }: { severity: WeatherAlert['severity'] }) => {
  const iconProps = { className: "h-4 w-4" };
  if (severity === 'danger') return <ShieldAlert {...iconProps} />;
  if (severity === 'warning') return <AlertTriangle {...iconProps} />;
  return <Info {...iconProps} />;
};

export function WeatherAlertsCard({ alerts, locationName }: WeatherAlertsCardProps) {
  const hasAlerts = alerts && alerts.length > 0;

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-primary" />
          Weather Alerts
        </CardTitle>
        <CardDescription>
          {locationName ? `Severe weather notifications for ${locationName}` : "Severe weather notifications"}
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[100px]">
        {hasAlerts ? (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <Alert key={alert.id} variant={alert.severity === 'danger' || alert.severity === 'warning' ? 'destructive' : 'default'} className={alert.severity === 'info' ? 'border-blue-500 text-blue-700 dark:border-blue-400 dark:text-blue-300 [&>svg]:text-blue-500 dark:[&>svg]:text-blue-400' : ''}>
                <AlertIcon severity={alert.severity} />
                <AlertTitle>{alert.title}</AlertTitle>
                <AlertDescription>{alert.description}</AlertDescription>
              </Alert>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-4">
            {locationName ? `No active weather alerts for ${locationName}.` : "Select a location to view alerts."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
