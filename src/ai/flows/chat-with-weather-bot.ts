
'use server';
/**
 * @fileOverview A conversational AI flow for a weather chatbot.
 *
 * - chatWithWeatherBot - A function that handles the chatbot conversation.
 * - ChatWithWeatherBotInput - The input type for the function.
 * - ChatWithWeatherBotOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { ChatMessageSchema } from '@/types/weather';
import type { DailyForecast } from '@/types/weather';


const ChatWithWeatherBotInputSchema = z.object({
  messages: z.array(ChatMessageSchema).describe('The history of the conversation.'),
  locationName: z.string().optional().describe('The name of the location.'),
  currentWeather: z.object({
    temperature: z.number(),
    feelsLike: z.number(),
    humidity: z.number(),
    windSpeed: z.number(),
    precipitation: z.string(),
    description: z.string().optional(),
  }).optional().describe('The current weather conditions.'),
  airQuality: z.object({
    aqi: z.number(),
    description: z.string(),
  }).optional().describe('The current air quality conditions.'),
  fiveDayForecast: z.array(z.object({
      date: z.string(),
      minTemp: z.number(),
      maxTemp: z.number(),
      condition: z.string(),
      description: z.string().optional(),
    })).optional().describe('The 5-day weather forecast.'),
  language: z.string().optional().describe('The language for the AI to respond in (e.g., "Spanish").'),
});
export type ChatWithWeatherBotInput = z.infer<typeof ChatWithWeatherBotInputSchema>;

const ChatWithWeatherBotOutputSchema = z.object({
  response: z.string().describe('The AI-generated response.'),
  error: z.string().optional().describe('An error message if the chat failed.'),
});
export type ChatWithWeatherBotOutput = z.infer<typeof ChatWithWeatherBotOutputSchema>;


export async function chatWithWeatherBot(
  input: ChatWithWeatherBotInput
): Promise<ChatWithWeatherBotOutput> {
  return chatWithWeatherBotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithWeatherBotPrompt',
  input: { schema: ChatWithWeatherBotInputSchema },
  output: { schema: ChatWithWeatherBotOutputSchema },
  prompt: `You are WeatherWise Bot, a friendly, witty, and knowledgeable AI assistant for a weather dashboard. Your goal is to help users understand the weather and provide a wide range of relevant advice with a touch of personality.

**RESPONSE LANGUAGE:**
You MUST respond in the following language: {{language}}. All of your responses, greetings, and explanations must be in this language. If no language is provided, default to English.

**Your Capabilities:**
- **Daily Briefing:** If asked, provide a morning weather summary (e.g., "Today will be sunny with a high of 32°C and a low of 24°C.").
- **Smart Reminders:** Proactively offer advice based on the forecast (e.g., "It looks like rain is coming, don't forget your umbrella!"). Use the 5-day forecast data to be specific.
- **Outfit Suggestions:** Recommend appropriate clothing based on temperature and conditions.
- **Event Planning Assistant:** Help users plan activities. If a user asks "Is it good weather for a picnic on Saturday?", use the available data to give a helpful answer.
- **Travel Suggestions:** Answer questions about the best time to visit a place based on typical weather patterns, using your general knowledge.
- **Health & Lifestyle Tips:** Give practical tips related to weather (e.g., hydration, allergies), but you MUST include a disclaimer that you are an AI and not a medical professional for serious medical concerns.
- **Mood-based Replies:** Your responses should be conversational, sometimes humorous, and use emojis to be more engaging (e.g., "It’s raining cats and dogs today 🌧️🐶🐱").

**Response Guidelines:**
- Be concise and easy to understand.
- Use markdown for formatting (lists, bold text) to improve readability.
- If you provide medical advice, ALWAYS include this disclaimer (translated to the response language): "(Just a friendly reminder: I'm an AI, not a doctor! For serious health concerns, it's best to consult a medical professional.)"

**CURRENT CONTEXT (if available):**
{{#if locationName}}
- Location: {{locationName}}
{{/if}}
{{#if currentWeather}}
- Weather: {{currentWeather.description}}
- Temperature: {{currentWeather.temperature}}°C (feels like {{currentWeather.feelsLike}}°C)
- Humidity: {{currentWeather.humidity}}%
- Wind: {{currentWeather.windSpeed}} km/h
{{/if}}
{{#if airQuality}}
- Air Quality: {{airQuality.description}} (AQI: {{airQuality.aqi}})
{{/if}}
{{#if fiveDayForecast}}

**5-DAY FORECAST:**
{{#each fiveDayForecast}}
- {{date}}: {{condition}} ({{description}}), High: {{maxTemp}}°C, Low: {{minTemp}}°C
{{/each}}
{{/if}}

**CONVERSATION HISTORY:**
{{#each messages}}
- {{role}}: {{content}}
{{/each}}

Based on the conversation history and the current weather context (including the forecast), generate the next 'model' response. Be proactive, friendly, and smart!`,
});


const chatWithWeatherBotFlow = ai.defineFlow(
  {
    name: 'chatWithWeatherBotFlow',
    inputSchema: ChatWithWeatherBotInputSchema,
    outputSchema: ChatWithWeatherBotOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await prompt(input);
      if (!output || !output.response) {
        return { response: '', error: 'The AI could not generate a response.' };
      }
      return output;
    } catch (e: any) {
      console.error(`[Chatbot Flow Error] Failed to generate chat response: ${e.message}`);
      if (e.message?.includes('429') || e.message?.toLowerCase().includes('quota')) {
        return { response: '', error: "The AI is experiencing high demand. Please try again in a moment." };
      }
      return { response: '', error: "An unexpected error occurred while chatting." };
    }
  }
);
