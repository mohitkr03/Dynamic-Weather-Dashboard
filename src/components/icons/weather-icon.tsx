
import type { LucideProps } from 'lucide-react';
import { Sun, Cloud, CloudRain, CloudSnow, CloudDrizzle, CloudLightning, CloudFog, CloudSun, Moon, CloudMoon } from 'lucide-react';

interface WeatherIconProps extends Omit<LucideProps, 'name'> {
  condition: string;
  isDay?: boolean; // Optional: to differentiate day/night icons
  iconCode?: string; // OpenWeatherMap icon code for more specific icons
}

// Map OWM icon codes to day/night for more accurate representation if needed
// Not fully exhaustive, but covers common cases.
const isIconDay = (iconCode?: string): boolean => {
  if (!iconCode) return true; // Default to day if no code
  return !iconCode.endsWith('n'); // OWM icons ending with 'n' are night icons
};

export function WeatherIcon({ condition, isDay: propIsDay, iconCode, className, ...props }: WeatherIconProps) {
  const baseClassName = "h-6 w-6"; 
  const combinedClassName = `${baseClassName} ${className || ''}`.trim();
  const actualIsDay = propIsDay !== undefined ? propIsDay : isIconDay(iconCode);

  // Prioritize iconCode if available for more specific icons, fallback to condition
  if (iconCode) {
    switch (iconCode.substring(0, 2)) { // Check first two chars of icon code (e.g., '01d', '10n')
      case '01': // clear sky
        return actualIsDay ? <Sun className={combinedClassName} {...props} /> : <Moon className={combinedClassName} {...props} />;
      case '02': // few clouds
        return actualIsDay ? <CloudSun className={combinedClassName} {...props} /> : <CloudMoon className={combinedClassName} {...props} />;
      case '03': // scattered clouds
      case '04': // broken clouds, overcast clouds
        return <Cloud className={combinedClassName} {...props} />;
      case '09': // shower rain
        return <CloudDrizzle className={combinedClassName} {...props} />; // Or CloudRain
      case '10': // rain
        return <CloudRain className={combinedClassName} {...props} />;
      case '11': // thunderstorm
        return <CloudLightning className={combinedClassName} {...props} />;
      case '13': // snow
        return <CloudSnow className={combinedClassName} {...props} />;
      case '50': // mist, fog, haze
        return <CloudFog className={combinedClassName} {...props} />;
      default:
        // Fallback to condition-based if iconCode is not specifically handled
        break;
    }
  }

  // Fallback to condition-based logic if iconCode is not provided or not matched above
  switch (condition?.toLowerCase()) {
    case 'clear':
      return actualIsDay ? <Sun className={combinedClassName} {...props} /> : <Moon className={combinedClassName} {...props} />;
    case 'sunny':
      return <Sun className={combinedClassName} {...props} />;
    case 'partly cloudy':
    case 'few clouds':
      return actualIsDay ? <CloudSun className={combinedClassName} {...props} /> : <CloudMoon className={combinedClassName} {...props} />;
    case 'scattered clouds':
    case 'broken clouds':
    case 'overcast clouds':
    case 'clouds':
    case 'cloudy':
      return <Cloud className={combinedClassName} {...props} />;
    case 'rain':
    case 'light rain':
    case 'moderate rain':
    case 'heavy intensity rain':
      return <CloudRain className={combinedClassName} {...props} />;
    case 'snow':
    case 'light snow':
      return <CloudSnow className={combinedClassName} {...props} />;
    case 'drizzle':
      return <CloudDrizzle className={combinedClassName} {...props} />;
    case 'thunderstorm':
      return <CloudLightning className={combinedClassName} {...props} />;
    case 'mist':
    case 'fog':
    case 'haze':
      return <CloudFog className={combinedClassName} {...props} />;
    default:
      return actualIsDay ? <Sun className={combinedClassName} {...props} /> : <Cloud className={combinedClassName} {...props} />;
  }
}
