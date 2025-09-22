
import type { LocationData, LocationEntry, HistoricalDataPoint, WeatherAlert } from '@/types/weather';

// Mock data is no longer used as the app relies solely on live API calls via search.
// This file can be kept for future use if mock data capabilities are reintroduced,
// or removed if it's confirmed to be no longer needed.

// Example of how you might structure mock data if needed in the future:
/*
export const MOCK_LOCATIONS_EXAMPLE: LocationEntry[] = [
  { id: 'example-city', name: 'Example City', coordinates: { lat: 0, lon: 0 } },
];

const generateHistoricalDataExample = (): HistoricalDataPoint[] => {
  // ... logic to generate sample historical data
  return [];
};

const mockWeatherDetailsExample: { [key: string]: Omit<LocationData, keyof LocationEntry> } = {
  'example-city': {
    currentWeather: { temperature: 20, humidity: 50, windSpeed: 10, precipitation: 'Clear', description: "Clear sky" },
    historicalData: generateHistoricalDataExample(),
    alerts: [{ id: 'example-alert', title: 'Sample Alert', description: 'This is a sample alert.', severity: 'info' }],
  },
};

export const getMockLocationDataExample = (locationId: string): LocationData | undefined => {
  const locationEntry = MOCK_LOCATIONS_EXAMPLE.find(loc => loc.id === locationId);
  if (!locationEntry) return undefined;

  const details = mockWeatherDetailsExample[locationId] || {
    currentWeather: { temperature: 0, humidity: 0, windSpeed: 0, precipitation: 'Clear', description: 'N/A' },
    historicalData: [],
    alerts: [],
  };
  
  return {
    ...locationEntry,
    ...details,
  };
};
*/
