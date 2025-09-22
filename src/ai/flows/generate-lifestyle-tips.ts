
'use server';
/**
 * @fileOverview Generates lifestyle tips based on weather and air quality.
 *
 * - generateLifestyleTips - A function that generates lifestyle tips.
 * - GenerateLifestyleTipsInput - The input type for the function.
 * - GenerateLifestyleTipsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { WeatherData, AirQualityData } from '@/types/weather';


const GenerateLifestyleTipsInputSchema = z.object({
  locationName: z.string().describe('The name of the location.'),
  currentWeather: z.object({
    temperature: z.number().describe('Current temperature in Celsius.'),
    feelsLike: z.number().describe('What the temperature feels like in Celsius.'),
    humidity: z.number().describe('Current humidity percentage.'),
    windSpeed: z.number().describe('Current wind speed in km/h.'),
    precipitation: z.string().describe('Current precipitation type (e.g., Rain, Snow, Clear).'),
    description: z.string().optional().describe('Textual description of weather (e.g., Partly cloudy).'),
    cloudCover: z.number().describe('Cloud cover percentage.'),
  }),
  airQuality: z.object({
    aqi: z.number().describe('Air Quality Index (1=Good, 5=Very Poor).'),
    description: z.string().describe('Textual description of AQI (e.g., Good, Moderate).'),
  }).optional().describe('Air quality data, if available.'),
});

export type GenerateLifestyleTipsInput = z.infer<typeof GenerateLifestyleTipsInputSchema>;

const GenerateLifestyleTipsOutputSchema = z.object({
  tips: z.array(z.string()).describe('An array of 2-3 brief lifestyle tips.'),
  error: z.string().optional().describe('An error message if tips could not be generated.'),
});
export type GenerateLifestyleTipsOutput = z.infer<typeof GenerateLifestyleTipsOutputSchema>;

export async function generateLifestyleTips(
  input: GenerateLifestyleTipsInput
): Promise<GenerateLifestyleTipsOutput> {
  return generateLifestyleTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLifestyleTipsPrompt',
  input: {schema: GenerateLifestyleTipsInputSchema},
  output: {schema: GenerateLifestyleTipsOutputSchema},
  prompt: `You are a helpful assistant providing practical lifestyle tips based on weather and air quality.
Location: {{locationName}}

Current Weather:
- Temperature: {{currentWeather.temperature}}°C (Feels like: {{currentWeather.feelsLike}}°C)
- Humidity: {{currentWeather.humidity}}%
- Wind: {{currentWeather.windSpeed}} km/h
- Conditions: {{currentWeather.description}} (Precipitation: {{currentWeather.precipitation}})
- Cloud Cover: {{currentWeather.cloudCover}}%

{{#if airQuality}}
Air Quality:
- AQI: {{airQuality.aqi}} ({{airQuality.description}})
{{else}}
- Air Quality: Data not available.
{{/if}}

Based on these conditions, provide 2-3 concise and actionable lifestyle tips. Focus on practical advice related to clothing, outdoor activities, health, or comfort. Each tip should be a short sentence.
Format the output as a JSON object with a "tips" array, where each element is a string tip.
Example: {"tips": ["Wear light, breathable clothing today.", "Stay hydrated by drinking plenty of water."]}
`,
});

const generateLifestyleTipsFlow = ai.defineFlow(
  {
    name: 'generateLifestyleTipsFlow',
    inputSchema: GenerateLifestyleTipsInputSchema,
    outputSchema: GenerateLifestyleTipsOutputSchema,
  },
  async (input) => {
    try {
        const {output} = await prompt(input);
        if (!output || !output.tips) {
            return { tips: [], error: 'Could not generate tips at this time.'};
        }
        return output;
    } catch (e: any) {
        console.error(`[Lifestyle Tips Flow Error] Failed to generate tips: ${e.message}`);
        if (e.message && (e.message.includes('429') || e.message.toLowerCase().includes('quota'))) {
            return { tips: [], error: "AI rate limit exceeded. Please try again in a few minutes." };
        }
        return { tips: [], error: "An unexpected error occurred while generating lifestyle tips." };
    }
  }
);
