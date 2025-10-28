'use server';

/**
 * @fileOverview A predictive analysis AI agent for event management.
 * 
 * - getBottleneckPredictions - A function that predicts potential crowd bottlenecks.
 * - BottleneckPredictionInput - The input type for the getBottleneckPredictions function.
 * - BottleneckPredictionOutput - The return type for the getBottleneckPredictions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import fetch from 'node-fetch';

const LatLngSchema = z.object({
  lat: z.number().describe('Latitude'),
  lng: z.number().describe('Longitude'),
});

const BottleneckPredictionInputSchema = z.object({
  center: LatLngSchema.describe("The center of the map area to analyze."),
});
export type BottleneckPredictionInput = z.infer<typeof BottleneckPredictionInputSchema>;

const PredictionSchema = z.object({
  location: z.string().describe("Name of the location with a potential bottleneck."),
  time: z.string().describe("Estimated time until the bottleneck becomes critical (e.g., '15 mins')."),
  risk: z.enum(['Low', 'Medium', 'High']).describe("The risk level of the bottleneck."),
  density: z.string().describe("Predicted crowd density as a percentage (e.g., '95%')."),
});

const BottleneckPredictionOutputSchema = z.object({
  predictions: z.array(PredictionSchema),
});
export type BottleneckPredictionOutput = z.infer<typeof BottleneckPredictionOutputSchema>;


const findNearbyVenues = ai.defineTool(
    {
      name: 'findNearbyVenues',
      description: 'Finds nearby stadiums, arenas, and large venues based on latitude and longitude.',
      inputSchema: LatLngSchema,
      outputSchema: z.object({
          venues: z.array(z.object({
              name: z.string(),
              location: LatLngSchema,
          }))
      }),
    },
    async (input) => {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
          throw new Error('Google Maps API key is not configured.');
      }
      const { lat, lng } = input;
      const radius = 5000; // 5km radius
      const types = 'stadium'; // Places API type for stadiums/arenas
      
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=${types}&key=${apiKey}`;

      try {
        const response = await fetch(url);
        const data: any = await response.json();

        if (data.status !== 'OK') {
            console.error('Places API Error:', data.error_message || data.status);
            return { venues: [] };
        }

        const venues = data.results.map((place: any) => ({
            name: place.name,
            location: {
                lat: place.geometry.location.lat,
                lng: place.geometry.location.lng,
            },
        }));

        return { venues };

      } catch (error) {
        console.error("Failed to fetch from Google Places API", error);
        return { venues: [] };
      }
    }
  );
  

const predictiveAnalysisPrompt = ai.definePrompt({
    name: 'predictiveAnalysisPrompt',
    input: { schema: BottleneckPredictionInputSchema },
    output: { schema: BottleneckPredictionOutputSchema },
    tools: [findNearbyVenues],
    prompt: `You are a predictive analysis expert for event security. 
    Your goal is to identify potential crowd bottlenecks around large venues.
    Use the findNearbyVenues tool to locate stadiums and arenas near the given center point.
    Based on the identified venues and current time (assume it's peak event time), generate 3-5 realistic bottleneck predictions.
    For each prediction, provide the location name, a plausible time estimate for risk, a risk level, and a crowd density percentage.
    Be creative and logical in your predictions, considering common congregation points like entrances, exits, and nearby transit stations.
    Current Location Center: lat: {{{center.lat}}}, lng: {{{center.lng}}}`,
});

const predictiveAnalysisFlow = ai.defineFlow(
  {
    name: 'predictiveAnalysisFlow',
    inputSchema: BottleneckPredictionInputSchema,
    outputSchema: BottleneckPredictionOutputSchema,
  },
  async (input) => {
    const { output } = await predictiveAnalysisPrompt(input);
    return output!;
  }
);

export async function getBottleneckPredictions(input: BottleneckPredictionInput): Promise<BottleneckPredictionOutput> {
    // In a real app, you would have more complex logic here.
    // For this demo, we are directly calling the flow.
    try {
        return await predictiveAnalysisFlow(input);
    } catch(e) {
        console.error("Flow execution failed", e);
        // Fallback to mock data if the flow fails
        return {
            predictions: [
                { location: "AI Flow Execution Failed", time: "N/A", risk: "High", density: "N/A" },
            ]
        };
    }
}
