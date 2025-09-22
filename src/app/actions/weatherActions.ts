
'use server';

import type { LocationData, WeatherData, LocationEntry, HistoricalDataPoint, AirQualityData, WeatherAlert, DailyForecast } from '@/types/weather';
import { format, fromUnixTime, parseISO } from 'date-fns';

const OPENWEATHERMAP_API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const OPENWEATHERMAP_API_URL = 'https://api.openweathermap.org/data/2.5';

interface OpenWeatherMapCurrentResponse {
  coord: { lon: number; lat: number };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: {
    speed: number; // meters/sec
    deg: number;
    gust?: number;
  };
  rain?: { '1h'?: number; '3h'?: number };
  snow?: { '1h'?: number; '3h'?: number };
  clouds: { all: number }; // Cloudiness, %
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number; // Unix, UTC
    sunset: number; // Unix, UTC
  };
  timezone: number; // Shift in seconds from UTC
  id: number; // City ID
  name: string; // City name
  cod: number; // Internal parameter, 200 for success
  message?: string; // For errors
}

interface OpenWeatherMapAirPollutionResponse {
  coord: { lon: number; lat: number };
  list: Array<{
    main: {
      aqi: number; // Air Quality Index. Possible values: 1, 2, 3, 4, 5. Where 1 = Good, 2 = Fair, 3 = Moderate, 4 = Poor, 5 = Very Poor.
    };
    components: {
      co: number; // μg/m³
      no: number; // μg/m³
      no2: number; // μg/m³
      o3: number; // μg/m³
      so2: number; // μg/m³
      pm2_5: number; // μg/m³
      pm10: number; // μg/m³
      nh3: number; // μg/m³
    };
    dt: number;
  }>;
  message?: string;
  cod?: number | string;
}

interface OpenWeatherMapForecastResponse {
  cod: string;
  message: number | string;
  cnt: number;
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      sea_level: number;
      grnd_level: number;
      humidity: number;
      temp_kf: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    clouds: { all: number };
    wind: { speed: number; deg: number; gust: number };
    visibility: number;
    pop: number; // Probability of precipitation
    rain?: { '3h': number };
    snow?: { '3h': number };
    sys: { pod: string }; // Part of the day (d = day, n = night)
    dt_txt: string; // "2024-03-20 12:00:00"
  }>;
  city: {
    id: number;
    name: string;
    coord: { lat: number; lon: number };
    country: string;
    population: number;
    timezone: number; // Shift in seconds from UTC
    sunrise: number;
    sunset: number;
  };
}


// Helper to generate some mock historical data for newly added cities
const generateSimpleHistoricalData = (currentTemp: number, currentHumidity: number): HistoricalDataPoint[] => {
  const data: HistoricalDataPoint[] = [];
  const now = new Date();
  
  for (let i = 0; i < 24; i++) {
    const pastHour = new Date(now.getTime() - (24 - i) * 60 * 60 * 1000);
    const tempFluctuation = (Math.random() - 0.5) * 5; // +/- 2.5 degrees
    const humidFluctuation = (Math.random() - 0.5) * 10; // +/- 5%
    data.push({
      time: `${pastHour.getHours().toString().padStart(2, '0')}:00`,
      temperature: Math.round(currentTemp + tempFluctuation),
      humidity: Math.max(0, Math.min(100, Math.round(currentHumidity + humidFluctuation))),
    });
  }
  return data;
};

const getAqiDescription = (aqi: number): string => {
  switch (aqi) {
    case 1: return 'Good';
    case 2: return 'Fair';
    case 3: return 'Moderate';
    case 4: return 'Poor';
    case 5: return 'Very Poor';
    default: return 'Unknown';
  }
};

// Function to generate sample alerts based on weather conditions for demonstration
const generateDemoAlerts = (weatherApiData: OpenWeatherMapCurrentResponse): WeatherAlert[] => {
  const demoAlerts: WeatherAlert[] = [];
  const mainCondition = weatherApiData.weather[0]?.main.toLowerCase();
  const windSpeedKmh = Math.round(weatherApiData.wind.speed * 3.6);

  if (mainCondition?.includes('thunderstorm')) {
    demoAlerts.push({
      id: 'mock-thunderstorm-alert',
      title: 'Thunderstorm Alert',
      description: 'Thunderstorms are active or expected. Seek shelter if outdoors and monitor for lightning.',
      severity: 'danger',
    });
  }

  if (mainCondition?.includes('rain') && windSpeedKmh > 40) { // Wind speed > 40 km/h
    demoAlerts.push({
      id: 'mock-heavy-rain-wind',
      title: 'Heavy Rain & Strong Wind Advisory',
      description: 'Expect heavy rainfall and strong winds. Secure loose objects and exercise caution if traveling.',
      severity: 'warning',
    });
  } else if (mainCondition?.includes('rain') && weatherApiData.rain && weatherApiData.rain['1h'] && weatherApiData.rain['1h'] > 10) { // rainfall > 10mm/hr
     demoAlerts.push({
      id: 'mock-heavy-rain',
      title: 'Heavy Rain Warning',
      description: 'Intense rainfall occurring or expected. Risk of localized flooding in vulnerable areas.',
      severity: 'warning',
    });
  }
  
  if (mainCondition?.includes('snow') && weatherApiData.snow && weatherApiData.snow['1h'] && weatherApiData.snow['1h'] > 5) { // snowfall > 5cm/hr (approx, OWM uses mm for rain, this is conceptual)
     demoAlerts.push({
      id: 'mock-heavy-snow',
      title: 'Heavy Snowfall Warning',
      description: 'Significant snowfall expected. Travel may be difficult. Check local advisories.',
      severity: 'warning',
    });
  }

  if (weatherApiData.main.temp > 35) { // Temperature > 35°C
    demoAlerts.push({
      id: 'mock-heat-advisory',
      title: 'Heat Advisory',
      description: 'High temperatures expected. Stay hydrated and avoid prolonged sun exposure.',
      severity: 'info',
    });
  }
  
  return demoAlerts;
};

const processFiveDayForecast = (forecastApiData: OpenWeatherMapForecastResponse): DailyForecast[] => {
  const dailyData: { [key: string]: { minTemps: number[], maxTemps: number[], conditions: string[], icons: string[], descriptions: string[] } } = {};

  forecastApiData.list.forEach(item => {
    const date = format(parseISO(item.dt_txt.split(' ')[0]), 'yyyy-MM-dd'); // Group by date part only
    if (!dailyData[date]) {
      dailyData[date] = { minTemps: [], maxTemps: [], conditions: [], icons: [], descriptions: [] };
    }
    dailyData[date].minTemps.push(item.main.temp_min);
    dailyData[date].maxTemps.push(item.main.temp_max);
    dailyData[date].conditions.push(item.weather[0].main);
    dailyData[date].icons.push(item.weather[0].icon);
    dailyData[date].descriptions.push(item.weather[0].description);
  });

  const processedForecast: DailyForecast[] = Object.keys(dailyData).slice(0, 5).map(dateStr => { // Take up to 5 days
    const day = dailyData[dateStr];
    const minTemp = Math.round(Math.min(...day.minTemps));
    const maxTemp = Math.round(Math.max(...day.maxTemps));
    
    // For condition and icon, try to find the most common one for the day, or one around midday
    const middayEntry = forecastApiData.list.find(item => item.dt_txt.startsWith(dateStr) && item.dt_txt.includes("12:00:00"));
    const condition = middayEntry ? middayEntry.weather[0].main : day.conditions[Math.floor(day.conditions.length / 2)];
    const icon = middayEntry ? middayEntry.weather[0].icon : day.icons[Math.floor(day.icons.length / 2)];
    const description = middayEntry ? middayEntry.weather[0].description : day.descriptions[Math.floor(day.descriptions.length/2)];

    return {
      date: format(parseISO(dateStr), 'EEE, MMM d'), // Format like "Mon, Oct 28"
      minTemp,
      maxTemp,
      condition,
      icon,
      description: description ? description.charAt(0).toUpperCase() + description.slice(1) : condition,
    };
  });
  return processedForecast;
};

async function processWeatherData(
    weatherApiData: OpenWeatherMapCurrentResponse,
    options?: { fetchAirQualityData?: boolean, fetchForecastData?: boolean }
): Promise<LocationData> {
  const shouldFetchAirQuality = options?.fetchAirQualityData !== false;
  const shouldFetchForecast = options?.fetchForecastData !== false;

  const currentWeather: WeatherData = {
    temperature: Math.round(weatherApiData.main.temp),
    feelsLike: Math.round(weatherApiData.main.feels_like),
    tempMin: Math.round(weatherApiData.main.temp_min),
    tempMax: Math.round(weatherApiData.main.temp_max),
    humidity: weatherApiData.main.humidity,
    windSpeed: Math.round(weatherApiData.wind.speed * 3.6), // m/s to km/h
    precipitation: weatherApiData.weather[0]?.main || 'Clear',
    description: weatherApiData.weather[0]?.description ? weatherApiData.weather[0].description.charAt(0).toUpperCase() + weatherApiData.weather[0].description.slice(1) : weatherApiData.weather[0]?.main,
    cloudCover: weatherApiData.clouds.all,
    sunrise: weatherApiData.sys.sunrise,
    sunset: weatherApiData.sys.sunset,
    timezone: weatherApiData.timezone,
  };

  const newLocationId = weatherApiData.name.toLowerCase().replace(/[^a-z0-9]/g, '-') + `-${weatherApiData.sys.country.toLowerCase()}-${weatherApiData.id}`;
  const locationEntry: LocationEntry = {
    id: newLocationId,
    name: `${weatherApiData.name}, ${weatherApiData.sys.country}`,
    coordinates: { lat: weatherApiData.coord.lat, lon: weatherApiData.coord.lon },
  };

  let airQualityData: AirQualityData | undefined = undefined;
  if (shouldFetchAirQuality) {
      try {
          const airPollutionResponse = await fetch(`${OPENWEATHERMAP_API_URL}/air_pollution?lat=${weatherApiData.coord.lat}&lon=${weatherApiData.coord.lon}&appid=${OPENWEATHERMAP_API_KEY}`);
          const airPollutionText = await airPollutionResponse.text();
          
          let airPollutionApiData: OpenWeatherMapAirPollutionResponse;
          try {
              airPollutionApiData = JSON.parse(airPollutionText);
          } catch (parseError) {
              console.warn(`Error parsing air quality API response for ${locationEntry.name}: ${airPollutionText}`, parseError);
              airPollutionApiData = { coord: weatherApiData.coord, list: [] };
          }

          if (airPollutionResponse.ok && airPollutionApiData.list && airPollutionApiData.list.length > 0) {
              const aq = airPollutionApiData.list[0];
              airQualityData = {
                  aqi: aq.main.aqi,
                  description: getAqiDescription(aq.main.aqi),
                  co: aq.components.co,
                  no2: aq.components.no2,
                  o3: aq.components.o3,
                  so2: aq.components.so2,
                  pm2_5: aq.components.pm2_5,
                  pm10: aq.components.pm10,
              };
          } else {
              console.warn(`Could not fetch or parse air quality data for ${locationEntry.name}: ${airPollutionApiData.message || 'No data in list or API error'}`);
          }
      } catch (aqError: any) {
          console.error(`Error fetching air quality for ${locationEntry.name}:`, aqError);
      }
  }

  let fiveDayForecast: DailyForecast[] | undefined = undefined;
  if (shouldFetchForecast) {
    try {
      const forecastResponse = await fetch(`${OPENWEATHERMAP_API_URL}/forecast?lat=${weatherApiData.coord.lat}&lon=${weatherApiData.coord.lon}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
      const forecastText = await forecastResponse.text();
      let forecastApiData: OpenWeatherMapForecastResponse;
      try {
        forecastApiData = JSON.parse(forecastText);
      } catch (parseError) {
        console.warn(`Error parsing 5-day forecast API response for ${locationEntry.name}: ${forecastText}`, parseError);
        forecastApiData = { cod: '500', message: 'Parse error', cnt: 0, list: [], city: {} as any };
      }

      if (forecastResponse.ok && forecastApiData.list && forecastApiData.list.length > 0) {
        fiveDayForecast = processFiveDayForecast(forecastApiData);
      } else {
        console.warn(`Could not fetch or parse 5-day forecast for ${locationEntry.name}: ${forecastApiData.message || 'API error or no data'}`);
      }
    } catch (fcError: any) {
      console.error(`Error fetching 5-day forecast for ${locationEntry.name}:`, fcError);
    }
  }

  const demoAlerts = generateDemoAlerts(weatherApiData);

  const locationData: LocationData = {
    ...locationEntry,
    currentWeather: currentWeather,
    historicalData: generateSimpleHistoricalData(currentWeather.temperature, currentWeather.humidity),
    alerts: demoAlerts,
    airQuality: airQualityData,
    fiveDayForecast: fiveDayForecast,
  };

  return locationData;
}


export async function fetchWeatherForCity(
    cityName: string, 
    options?: { fetchAirQualityData?: boolean, fetchForecastData?: boolean }
): Promise<LocationData | { error: string }> {
  if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not configured. Ensure OPENWEATHERMAP_API_KEY is set in your Vercel project environment variables.');
    return { error: 'API Key Missing: The OpenWeatherMap API key is not configured on the server. Please check your deployment environment variables (e.g., Vercel settings).' };
  }
  if (!cityName || typeof cityName !== 'string' || cityName.trim() === '') {
      return { error: 'City name cannot be empty.' };
  }

  try {
    const weatherResponse = await fetch(`${OPENWEATHERMAP_API_URL}/weather?q=${encodeURIComponent(cityName)}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
    const weatherDataText = await weatherResponse.text();
    
    let weatherApiData: OpenWeatherMapCurrentResponse;
    try {
        weatherApiData = JSON.parse(weatherDataText);
    } catch (parseError) {
        console.error(`Error parsing weather API response for ${cityName}: ${weatherDataText}`, parseError);
        return { error: `Failed to parse weather data for ${cityName}. The API might be temporarily unavailable or the city name is incorrect.` };
    }

    if (!weatherResponse.ok || weatherApiData.cod !== 200) {
      console.error(`API Error for current weather ${cityName}: ${weatherApiData.message || weatherResponse.statusText || 'Unknown API error'}`);
      return { error: weatherApiData.message || `Could not fetch weather for ${cityName}. City not found or API error.` };
    }
    
    return await processWeatherData(weatherApiData, options);

  } catch (error: any) {
    console.error(`Network or parsing error fetching weather for ${cityName}:`, error);
    let errorMessage = 'Failed to fetch weather data due to a network or server error.';
    if (error instanceof SyntaxError) { 
        errorMessage = 'Failed to parse weather data from the server.';
    }
    return { error: errorMessage };
  }
}

export async function fetchWeatherForCoords(
    coords: { lat: number, lon: number },
    options?: { fetchAirQualityData?: boolean, fetchForecastData?: boolean }
): Promise<LocationData | { error: string }> {
  if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not configured. Ensure OPENWEATHERMAP_API_KEY is set in your environment variables.');
    return { error: 'API Key Missing: The OpenWeatherMap API key is not configured on the server. Please check your deployment environment variables.' };
  }
  
  try {
    const weatherResponse = await fetch(`${OPENWEATHERMAP_API_URL}/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
    const weatherDataText = await weatherResponse.text();
    
    let weatherApiData: OpenWeatherMapCurrentResponse;
    try {
        weatherApiData = JSON.parse(weatherDataText);
    } catch (parseError) {
        console.error(`Error parsing weather API response for coords ${coords.lat},${coords.lon}: ${weatherDataText}`, parseError);
        return { error: `Failed to parse weather data for your location.` };
    }

    if (!weatherResponse.ok || weatherApiData.cod !== 200) {
      console.error(`API Error for current weather for coords ${coords.lat},${coords.lon}: ${weatherApiData.message || 'Unknown API error'}`);
      return { error: weatherApiData.message || `Could not fetch weather for your location.` };
    }

    return await processWeatherData(weatherApiData, options);

  } catch (error: any) {
    console.error(`Network or parsing error fetching weather for coords ${coords.lat},${coords.lon}:`, error);
    return { error: 'Failed to fetch weather data due to a network or server error.' };
  }
}
