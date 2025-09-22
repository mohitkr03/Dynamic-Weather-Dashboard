
import { z } from 'zod';

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  precipitation: string; // e.g., "Clear", "Rain", "Snow"
  description?: string; // e.g. "Partly cloudy"
  cloudCover: number; // Percentage
  sunrise: number; // Unix timestamp, UTC
  sunset: number; // Unix timestamp, UTC
  timezone: number; // Shift in seconds from UTC
}

export interface HistoricalDataPoint {
  time: string; // e.g., "10:00"
  temperature: number;
  humidity: number;
}

export interface WeatherAlert {
  id: string;
  title: string;
  description: string;
  severity: "warning" | "danger" | "info";
}

export interface AirQualityData {
  aqi: number; // Air Quality Index: 1 (Good), 2 (Fair), 3 (Moderate), 4 (Poor), 5 (Very Poor)
  description: string; // Textual description of AQI
  co: number; // μg/m³
  no2: number; // μg/m³
  o3: number; // μg/m³
  so2: number; // μg/m³
  pm2_5: number; // μg/m³
  pm10: number; // μg/m³
}

export interface DailyForecast {
  date: string; // e.g., "Mon, Oct 28"
  minTemp: number;
  maxTemp: number;
  condition: string; // e.g., "Rain"
  icon: string; // OpenWeatherMap icon code
  description?: string;
}

export interface LocationEntry {
  id: string;
  name: string;
  coordinates: { lat: number; lon: number };
}

export interface LocationData extends LocationEntry {
  currentWeather: WeatherData;
  historicalData: HistoricalDataPoint[];
  alerts: WeatherAlert[];
  airQuality?: AirQualityData;
  fiveDayForecast?: DailyForecast[];
}

// Define the structure for a single message in the chat history
export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
