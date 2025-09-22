
"use client";

import { useState, useRef, useEffect } from 'react';
import type { WeatherData, AirQualityData, ChatMessage, DailyForecast } from '@/types/weather';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { MessageSquare, Send, X, Bot, User, RefreshCw, Languages } from 'lucide-react';
import Textarea from 'react-textarea-autosize';
import { chatWithWeatherBot } from '@/ai/flows/chat-with-weather-bot';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


interface ChatBotProps {
  locationName?: string;
  currentWeather?: WeatherData;
  airQuality?: AirQualityData;
  fiveDayForecast?: DailyForecast[];
}

const samplePrompts = [
    "What should I wear today?",
    "Is it a good day for a picnic?",
    "Give me a health tip for this weather.",
    "Give me today's weather summary.",
];

const languages = {
  "en": "English",
  "es": "Español (Spanish)",
  "fr": "Français (French)",
  "de": "Deutsch (German)",
  "hi": "हिन्दी (Hindi)",
  "ja": "日本語 (Japanese)",
  "pt": "Português (Portuguese)"
};


const getGreeting = (): string => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) {
        return "Good morning!";
    } else if (currentHour < 18) {
        return "Good afternoon!";
    } else {
        return "Good evening!";
    }
};

export function ChatBot({ locationName, currentWeather, airQuality, fiveDayForecast }: ChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('English');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Initialize with a welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = getGreeting();
      setMessages([
        { role: 'model', content: `${greeting} I am the WeatherWise Bot. How can I help you today?` }
      ]);
    }
  }, [messages.length]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSendMessage = async (prompt?: string) => {
    const trimmedInput = prompt || inputValue.trim();
    if (!trimmedInput) return;

    const userMessage: ChatMessage = { role: 'user', content: trimmedInput };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const result = await chatWithWeatherBot({
        messages: [...messages, userMessage],
        locationName,
        currentWeather: currentWeather ? {
            temperature: currentWeather.temperature,
            feelsLike: currentWeather.feelsLike,
            humidity: currentWeather.humidity,
            windSpeed: currentWeather.windSpeed,
            precipitation: currentWeather.precipitation,
            description: currentWeather.description,
        } : undefined,
        airQuality,
        fiveDayForecast,
        language,
      });

      if (result.error) {
        toast({ title: 'Chatbot Error', description: result.error, variant: 'destructive' });
        setMessages(prev => prev.slice(0, -1)); // Remove the user's message if there's an error
      } else {
        const botMessage: ChatMessage = { role: 'model', content: result.response };
        setMessages(prev => [...prev, botMessage]);
      }
    } catch (e: any) {
      toast({ title: 'Chatbot Failed', description: 'An unexpected error occurred.', variant: 'destructive' });
      setMessages(prev => prev.slice(0, -1)); 
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            size="icon"
            className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl z-50"
            aria-label="Open Chatbot"
          >
            {isOpen ? <X className="h-7 w-7" /> : <MessageSquare className="h-7 w-7" />}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="end"
          className="w-[calc(100vw-32px)] sm:w-[400px] h-[600px] p-0 border-none shadow-2xl rounded-xl mr-[-10px] sm:mr-0"
          sideOffset={16}
        >
          <Card className="h-full flex flex-col border-0 shadow-none">
            <CardHeader className="flex-shrink-0 border-b">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Bot className="h-7 w-7 text-primary" />
                    <div>
                        <CardTitle className="text-lg">WeatherWise Bot</CardTitle>
                        <CardDescription>Your personal weather assistant</CardDescription>
                    </div>
                </div>
                 <div className="flex items-center gap-1">
                    <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger className="h-8 w-auto p-2 border-0 bg-transparent hover:bg-accent text-muted-foreground hover:text-accent-foreground focus:ring-0">
                           <Languages className="h-5 w-5" />
                        </SelectTrigger>
                        <SelectContent align="end">
                            {Object.entries(languages).map(([code, name]) => {
                              const languageName = name.includes('(') ? name.match(/\(([^)]+)\)/)?.[1] || 'English' : name;
                              return (
                                <SelectItem key={code} value={languageName}>{name}</SelectItem>
                              )
                            })}
                        </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close chat</span>
                    </Button>
                 </div>
              </div>
            </CardHeader>
            <CardContent className="flex-grow p-0 overflow-hidden">
                <ScrollArea className="h-full" ref={scrollAreaRef}>
                    <div className="p-4 space-y-4">
                        {messages.map((message, index) => (
                            <div
                            key={index}
                            className={cn(
                                "flex items-start gap-3",
                                message.role === 'user' ? 'justify-end' : 'justify-start'
                            )}
                            >
                            {message.role === 'model' && (
                                <Avatar className="h-8 w-8 flex-shrink-0">
                                <AvatarFallback><Bot size={20}/></AvatarFallback>
                                </Avatar>
                            )}
                            <div
                                className={cn(
                                "max-w-[80%] rounded-xl px-4 py-2 text-sm whitespace-pre-wrap",
                                message.role === 'user'
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                )}
                            >
                                {message.content}
                            </div>
                             {message.role === 'user' && (
                                <Avatar className="h-8 w-8 flex-shrink-0">
                                <AvatarFallback><User size={20}/></AvatarFallback>
                                </Avatar>
                            )}
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex items-start gap-3 justify-start">
                                <Avatar className="h-8 w-8 flex-shrink-0">
                                    <AvatarFallback><Bot size={20}/></AvatarFallback>
                                </Avatar>
                                <div className="bg-muted rounded-xl px-4 py-2 text-sm">
                                    <RefreshCw className="h-4 w-4 animate-spin"/>
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
            <div className="flex-shrink-0 border-t p-3 space-y-2">
                 {messages.length <= 1 && (
                     <div className="flex flex-wrap gap-2 justify-center">
                         {samplePrompts.map((prompt) => (
                            <Button 
                                key={prompt}
                                variant="outline" 
                                size="sm" 
                                className="h-auto py-1 px-2 text-xs"
                                onClick={() => handleSendMessage(prompt)}
                                disabled={isLoading}
                            >
                                {prompt}
                            </Button>
                         ))}
                    </div>
                )}
              <div className="flex items-center gap-2">
                <Textarea
                  placeholder="Ask a question..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                  className="flex-grow resize-none border rounded-lg p-2 text-sm focus:ring-1 focus:ring-primary"
                  minRows={1}
                  maxRows={4}
                  disabled={isLoading}
                />
                <Button size="icon" onClick={() => handleSendMessage()} disabled={isLoading || !inputValue.trim()} className="h-9 w-9">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </PopoverContent>
      </Popover>
    </>
  );
}
