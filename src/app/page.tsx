
"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import type { LocationData, LocationEntry } from '@/types/weather';
import { fetchWeatherForCity, fetchWeatherForCoords } from '@/app/actions/weatherActions';
import { useToast } from "@/hooks/use-toast";
import { format } from 'date-fns';

import { CurrentWeatherCard } from '@/components/current-weather-card';
import { AIForecastCard } from '@/components/ai-forecast-card';
import { HistoricalChartsCard } from '@/components/historical-charts-card';
import { WeatherAlertsCard } from '@/components/weather-alerts-card';
import { SunriseSunsetCard } from '@/components/sunrise-sunset-card';
import { AirQualityCard } from '@/components/air-quality-card';
import { LifestyleTipsCard } from '@/components/lifestyle-tips-card';
import { FiveDayForecastCard } from '@/components/five-day-forecast-card';
import { ChatBot } from '@/components/chat-bot';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Sun, Search, RefreshCw, Clock, MapPin, Mic, Volume2, Star, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

function Dashboard({ locationData }: { locationData: LocationData }) {
    const memoizedCurrentWeatherCard = useMemo(() => (
        <CurrentWeatherCard
            weatherData={locationData?.currentWeather}
            locationName={locationData?.name}
        />
    ), [locationData]);

    const memoizedAIForecastCard = useMemo(() => (
        <AIForecastCard
            currentWeather={locationData?.currentWeather}
            locationName={locationData?.name}
        />
    ), [locationData]);

    const memoizedSunriseSunsetCard = useMemo(() => (
        <SunriseSunsetCard
            weatherData={locationData?.currentWeather}
            locationName={locationData?.name}
        />
    ), [locationData]);

    const memoizedAirQualityCard = useMemo(() => (
        <AirQualityCard
            airQuality={locationData?.airQuality}
            locationName={locationData?.name}
        />
    ), [locationData]);

    const memoizedLifestyleTipsCard = useMemo(() => (
        <LifestyleTipsCard
            currentWeather={locationData?.currentWeather}
            airQuality={locationData?.airQuality}
            locationName={locationData?.name}
        />
    ), [locationData]);

    const memoizedHistoricalChartsCard = useMemo(() => (
        <HistoricalChartsCard
            historicalData={locationData?.historicalData}
            locationName={locationData?.name}
        />
    ), [locationData]);

    const memoizedWeatherAlertsCard = useMemo(() => (
        <WeatherAlertsCard
            alerts={locationData?.alerts}
            locationName={locationData?.name}
        />
    ), [locationData]);

    const memoizedFiveDayForecastCard = useMemo(() => (
        <FiveDayForecastCard
            forecastData={locationData?.fiveDayForecast}
            locationName={locationData?.name}
        />
    ), [locationData]);

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <div className="lg:col-span-2 xl:col-span-2">
                {memoizedCurrentWeatherCard}
            </div>
            <div className="lg:col-span-1 xl:col-span-2">
                {memoizedAIForecastCard}
            </div>
            <div className="md:col-span-1 lg:col-span-1 xl:col-span-2">
                {memoizedSunriseSunsetCard}
            </div>
            <div className="md:col-span-1 lg:col-span-1 xl:col-span-2">
                {memoizedAirQualityCard}
            </div>
            <div className="md:col-span-2 lg:col-span-3 xl:col-span-4">
                {memoizedFiveDayForecastCard}
            </div>
            <div className="md:col-span-2 lg:col-span-2 xl:col-span-4">
                {memoizedLifestyleTipsCard}
            </div>
            <div className="md:col-span-2 lg:col-span-3 xl:col-span-4">
                {memoizedHistoricalChartsCard}
            </div>
            <div className="md:col-span-2 lg:col-span-3 xl:col-span-4">
                {memoizedWeatherAlertsCard}
            </div>
        </div>
    );
}


export default function WeatherDashboardPage() {
    const [currentLocationData, setCurrentLocationData] = useState<LocationData | undefined>(undefined);
    const [cityNameInput, setCityNameInput] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [currentTime, setCurrentTime] = useState<string | null>(null);
    const [favoriteLocations, setFavoriteLocations] = useState<LocationEntry[]>([]);
    const { toast } = useToast();
    
    // Load favorites from localStorage on initial client render
    useEffect(() => {
        setIsClient(true);
        try {
            const storedFavorites = localStorage.getItem('favoriteLocations');
            if (storedFavorites) {
                setFavoriteLocations(JSON.parse(storedFavorites));
            }
        } catch (error) {
            console.error("Failed to parse favorites from localStorage:", error);
            localStorage.removeItem('favoriteLocations');
        }
    }, []);

    // Save favorites to localStorage whenever they change
    useEffect(() => {
        if (isClient) {
            localStorage.setItem('favoriteLocations', JSON.stringify(favoriteLocations));
        }
    }, [favoriteLocations, isClient]);

    const isCurrentLocationFavorite = useMemo(() => {
        if (!currentLocationData) return false;
        return favoriteLocations.some(loc => loc.id === currentLocationData.id);
    }, [currentLocationData, favoriteLocations]);

    const handleToggleFavorite = () => {
        if (!currentLocationData) return;

        if (isCurrentLocationFavorite) {
            // Remove from favorites
            setFavoriteLocations(prev => prev.filter(loc => loc.id !== currentLocationData.id));
            toast({ title: "Removed from Favorites", description: `${currentLocationData.name} has been removed from your favorites.` });
        } else {
            // Add to favorites
            const newFavorite: LocationEntry = {
                id: currentLocationData.id,
                name: currentLocationData.name,
                coordinates: currentLocationData.coordinates,
            };
            setFavoriteLocations(prev => [...prev, newFavorite]);
            toast({ title: "Added to Favorites", description: `${currentLocationData.name} has been saved to your favorites.` });
        }
    };
    
    const handleRemoveFavorite = (e: React.MouseEvent, locationId: string) => {
        e.stopPropagation(); // Prevent the dropdown from closing
        setFavoriteLocations(prev => prev.filter(loc => loc.id !== locationId));
        toast({ title: "Favorite Removed", description: `Location has been removed from your favorites.` });
    };

    const speakWeatherReport = useCallback((locationData: LocationData) => {
        if (!('speechSynthesis' in window)) {
            toast({ title: "Speech Synthesis not supported", description: "Your browser does not support voice reports.", variant: "destructive" });
            return;
        }

        const { name, currentWeather } = locationData;
        const report = `The weather in ${name.split(',')[0]} is ${currentWeather.description}, with a temperature of ${currentWeather.temperature} degrees Celsius.`;

        const utterance = new SpeechSynthesisUtterance(report);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => {
            setIsSpeaking(false);
            toast({ title: "Speech Error", description: "Could not generate voice report.", variant: "destructive" });
        };

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
    }, [toast]);

    const handleFetchWeather = useCallback(async (fetcher: () => Promise<LocationData | { error: string }>, locationIdentifier: string) => {
        setIsLoading(true);
        setCurrentLocationData(undefined);
        try {
            const result = await fetcher();
            if ('error' in result) {
                toast({ title: "Error Fetching Weather", description: result.error, variant: "destructive" });
                setCurrentLocationData(undefined);
            } else {
                setCurrentLocationData(result);
                setCityNameInput(result.name); // Update input field with the canonical name
                toast({ title: "Weather Loaded", description: `Displaying weather for ${result.name}.` });
                return result; // Return result for further actions like speaking
            }
        } catch (error) {
            console.error(`Failed to fetch weather for ${locationIdentifier}:`, error);
            toast({ title: "Error", description: "An unexpected error occurred while fetching weather data.", variant: "destructive" });
        } finally {
            setIsLoading(false);
            setIsSearching(false); // Ensure searching state is reset
        }
        return undefined;
    }, [toast]);
    
    const handleFetchByCoords = useCallback((lat: number, lon: number) => {
        handleFetchWeather(() => fetchWeatherForCoords({ lat, lon }, { fetchAirQualityData: true, fetchForecastData: true }), `coords ${lat},${lon}`);
    }, [handleFetchWeather]);

    useEffect(() => {
        // Clock
        const updateClock = () => setCurrentTime(format(new Date(), 'EEE, MMM d, yyyy HH:mm:ss'));
        updateClock();
        const clockIntervalId = setInterval(updateClock, 1000);

        // Geolocation on initial load
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => handleFetchByCoords(position.coords.latitude, position.coords.longitude),
                (error) => {
                    console.warn(`Geolocation error: ${error.message}`);
                    setIsLoading(false);
                    toast({
                        title: "Geolocation Access Denied",
                        description: "Allow location access or use the search bar to see weather data.",
                        duration: 5000,
                    });
                }
            );
        } else {
            console.warn("Geolocation is not supported.");
            setIsLoading(false);
        }

        // Cleanup
        const handleBeforeUnload = () => window.speechSynthesis?.cancel();
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            clearInterval(clockIntervalId);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [handleFetchByCoords, toast]);


    const handleSearchCity = useCallback(async (city: string) => {
        if (!city) {
            toast({ title: "Input Required", description: "Please enter or say a city name.", variant: "destructive" });
            return;
        }
        setIsSearching(true); // Set searching state here
        const data = await handleFetchWeather(() => fetchWeatherForCity(city, { fetchAirQualityData: true, fetchForecastData: true }), city);
        if (data) {
            speakWeatherReport(data);
        }
    }, [handleFetchWeather, speakWeatherReport, toast]);
    
    const handleSelectFavorite = (location: LocationEntry) => {
        handleFetchWeather(() => fetchWeatherForCoords(location.coordinates, { fetchAirQualityData: true, fetchForecastData: true }), location.name);
    };

    const handleVoiceSearch = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            toast({ title: "Voice Search Not Supported", description: "Your browser does not support voice recognition.", variant: "destructive" });
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
            toast({ title: "Listening...", description: "Please say a city name." });
        };

        recognition.onresult = (event) => {
            const spokenText = event.results[0][0].transcript;
            setCityNameInput(spokenText);
            handleSearchCity(spokenText.trim());
        };

        recognition.onspeechend = () => recognition.stop();
        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            let errorMessage = "An unknown error occurred during voice search.";
            if (event.error === 'no-speech' || event.error === 'audio-capture') errorMessage = "No speech detected. Please check your microphone.";
            else if (event.error === 'not-allowed') errorMessage = "Microphone access denied. Please allow microphone access.";
            toast({ title: "Voice Search Error", description: errorMessage, variant: "destructive" });
        };

        if (isListening) recognition.stop();
        else recognition.start();
    };

    const handleManualGeolocation = () => {
        if (navigator.geolocation) {
            toast({ title: "Getting Location...", description: "Please wait..." });
            handleFetchByCoords(0, 0); // This will trigger the geolocation flow
            navigator.geolocation.getCurrentPosition(
              (position) => handleFetchByCoords(position.coords.latitude, position.coords.longitude),
              (error) => {
                  toast({ title: "Geolocation Error", description: "Could not access your location.", variant: "destructive" });
                  setIsLoading(false);
              }
            );
        } else {
            toast({ title: "Unsupported", description: "Geolocation is not supported by your browser.", variant: "destructive" });
        }
    };


    if (!isClient) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
                <Sun className="h-16 w-16 text-primary animate-spin-slow" />
                <h1 className="text-3xl font-bold mt-4 text-foreground">WeatherWise Dashboard</h1>
                <p className="text-muted-foreground">Loading weather data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-auto md:h-20 max-w-screen-2xl flex-col md:flex-row items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2">
                        {currentLocationData && (
                            <Button onClick={() => speakWeatherReport(currentLocationData)} variant="ghost" size="icon" className="h-8 w-8" disabled={isSpeaking} aria-label="Speak Weather Report">
                                {isSpeaking ? <Volume2 className="h-5 w-5 text-primary animate-pulse" /> : <Volume2 className="h-5 w-5" />}
                            </Button>
                        )}
                        <h1 className="text-2xl font-bold text-foreground">WeatherWise <span className="font-light text-primary">Dashboard</span></h1>
                         {currentLocationData && (
                            <Button onClick={handleToggleFavorite} variant="ghost" size="icon" className="h-8 w-8 ml-2" aria-label="Toggle Favorite">
                                <Star className={`h-5 w-5 ${isCurrentLocationFavorite ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
                            </Button>
                        )}
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-x-4 gap-y-2 w-full md:w-auto">
                        {currentTime && <div className="flex items-center gap-2 text-sm text-muted-foreground order-first sm:order-none"><Clock className="h-4 w-4" /><span>{currentTime}</span></div>}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                           <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" disabled={favoriteLocations.length === 0} className="h-10 whitespace-nowrap">
                                        <Star className="h-4 w-4 mr-2" />
                                        Favorites
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuLabel>Saved Locations</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {favoriteLocations.map((loc) => (
                                        <DropdownMenuItem key={loc.id} onSelect={() => handleSelectFavorite(loc)} className="flex justify-between items-center">
                                            <span>{loc.name}</span>
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => handleRemoveFavorite(e, loc.id)}>
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Input type="text" placeholder="Enter city name" value={cityNameInput} onChange={(e) => setCityNameInput(e.target.value)} className="h-10 bg-card text-card-foreground focus:ring-accent sm:min-w-[200px] md:min-w-[250px] flex-grow sm:flex-grow-0" disabled={isSearching || isLoading} onKeyDown={(e) => { if (e.key === 'Enter' && !isSearching && cityNameInput.trim()) handleSearchCity(cityNameInput.trim()); }} />
                            <Button onClick={() => handleSearchCity(cityNameInput.trim())} disabled={isSearching || isLoading || !cityNameInput.trim()} className="h-10 whitespace-nowrap">
                                {isSearching ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                                <span className="ml-2 hidden sm:inline">Search</span>
                            </Button>
                            <Button onClick={handleVoiceSearch} disabled={isSearching || isLoading || isSpeaking} variant="outline" size="icon" className={`h-10 w-10 ${isListening ? 'animate-pulse ring-2 ring-primary' : ''}`}>
                                <Mic className="h-5 w-5" />
                                <span className="sr-only">Search with voice</span>
                            </Button>
                            <Button onClick={handleManualGeolocation} disabled={isSearching || isLoading || isSpeaking} variant="outline" size="icon" className="h-10 w-10">
                                <MapPin className="h-5 w-5" />
                                <span className="sr-only">Use my location</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 container max-w-screen-2xl mx-auto p-4 sm:p-6 lg:p-8">
                {isLoading && !currentLocationData ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        <Skeleton className="lg:col-span-2 xl:col-span-2 h-[250px]" />
                        <Skeleton className="lg:col-span-1 xl:col-span-2 h-[250px]" />
                        <Skeleton className="md:col-span-1 lg:col-span-1 xl:col-span-2 h-[250px]" />
                        <Skeleton className="md:col-span-1 lg:col-span-1 xl:col-span-2 h-[250px]" />
                        <Skeleton className="md:col-span-2 lg:col-span-3 xl:col-span-4 h-[300px]" />
                    </div>
                ) : currentLocationData ? (
                    <Dashboard locationData={currentLocationData} />
                ) : (
                    <div className="space-y-8">
                        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-20rem)] bg-card p-8 rounded-lg shadow-lg">
                            <Sun className="h-16 w-16 text-primary mb-6" />
                            <h2 className="text-3xl font-bold text-foreground mb-4 text-center">Welcome to WeatherWise!</h2>
                            <p className="text-lg text-muted-foreground text-center max-w-md">
                                {isSearching && cityNameInput ? `Searching for ${cityNameInput}...` : isListening ? "Listening for a city name..." : "Enter a city, or use your current location to explore real-time weather conditions and AI-powered forecasts."}
                            </p>
                        </div>
                    </div>
                )}
            </main>
            <ChatBot 
                locationName={currentLocationData?.name} 
                currentWeather={currentLocationData?.currentWeather} 
                airQuality={currentLocationData?.airQuality} 
                fiveDayForecast={currentLocationData?.fiveDayForecast}
            />
            <footer className="flex items-center justify-center h-20 px-4 border-t">
                <p className="text-balance text-center text-sm leading-loose text-muted-foreground">Your intelligent weathercompanion@WeatherWise!</p>
            </footer>
        </div>
    );
}

    