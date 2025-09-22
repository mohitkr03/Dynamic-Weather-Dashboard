'use server';
/**
 * @fileOverview Generates a short-term weather forecast using AI.
 *
 * - generateShortTermForecast - A function that generates the short-term weather forecast.
 * - GenerateShortTermForecastInput - The input type for the generateShortTermForecast function.
 * - GenerateShortTermForecastOutput - The return type for the generateShortTermForecast function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateShortTermForecastInputSchema = z.object({
  location: z.string().describe('The location for which to generate the forecast.'),
  temperature: z.number().describe('The current temperature in Celsius.'),
  humidity: z.number().describe('The current humidity as a percentage.'),
  windSpeed: z.number().describe('The current wind speed in kilometers per hour.'),
  precipitation: z
    .string()
    .describe('The current precipitation conditions (e.g., rain, snow, clear).'),
});
export type GenerateShortTermForecastInput = z.infer<
  typeof GenerateShortTermForecastInputSchema
>;

const GenerateShortTermForecastOutputSchema = z.object({
  forecast: z.string().describe('A short-term weather forecast summary.'),
  error: z.string().optional().describe('An error message if the forecast could not be generated.'),
});
export type GenerateShortTermForecastOutput = z.infer<
  typeof GenerateShortTermForecastOutputSchema
>;

export async function generateShortTermForecast(
  input: GenerateShortTermForecastInput
): Promise<GenerateShortTermForecastOutput> {
  return generateShortTermForecastFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateShortTermForecastPrompt',
  input: {schema: GenerateShortTermForecastInputSchema},
  output: {schema: GenerateShortTermForecastOutputSchema},
  prompt: `You are a weather forecasting expert. Based on the current weather conditions, provide a concise short-term weather forecast for the next few hours.

Current Conditions:
Location: {{location}}
Temperature: {{temperature}}°C
Humidity: {{humidity}}%
Wind Speed: {{windSpeed}} km/h
Precipitation: {{precipitation}}

Forecast:`,
});

const generateShortTermForecastFlow = ai.defineFlow(
  {
    name: 'generateShortTermForecastFlow',
    inputSchema: GenerateShortTermForecastInputSchema,
    outputSchema: GenerateShortTermForecastOutputSchema,
  },
  async input => {
    try {
        const {output} = await prompt(input);
        return output || { forecast: '', error: 'No output from AI model.' };
    } catch (e: any) {
        console.error(`[Forecast Flow Error] Failed to generate forecast: ${e.message}`);
        if (e.message && (e.message.includes('429') || e.message.toLowerCase().includes('quota'))) {
            return { forecast: '', error: "AI rate limit exceeded. Please try again in a few minutes." };
        }
        return { forecast: '', error: "An unexpected error occurred while generating the AI forecast." };
    }
  }
);
