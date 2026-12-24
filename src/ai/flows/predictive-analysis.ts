'use server';

/**
 * @fileOverview A predictive analysis AI agent for event management.
 * 
 * - getBottleneckPredictions - A function that predicts potential crowd bottlenecks.
 * - BottleneckPredictionInput - The input type for the getBottleneckPredictions function.
 * - BottleneckPredictionOutput - The return type for the getBottleneckPredictions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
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
      description: 'Finds nearby stadiums, arenas, convention centers, tourist attractions, and large transit stations based on latitude and longitude.',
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
          console.error('Google Maps API key is not configured.');
          return { venues: [] };
      }
      const { lat, lng } = input;
      const radius = 5000; // 5km radius
      const types = 'stadium|convention_center|tourist_attraction|train_station|transit_station|shopping_mall|park';
      
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=${types}&key=${apiKey}`;

      try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Places API request failed with status: ${response.status}`);
            return { venues: [] };
        }

        const data: any = await response.json();

        if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
            console.error('Places API Error:', data.error_message || data.status);
            return { venues: [] };
        }

        if (!data.results || data.results.length === 0) {
            return { venues: [] };
        }

        const venues = data.results
            .map((place: any) => {
                if (place.name && place.geometry && place.geometry.location) {
                    return {
                        name: place.name,
                        location: {
                            lat: place.geometry.location.lat,
                            lng: place.geometry.location.lng,
                        },
                    };
                }
                return null;
            })
            .filter((venue: any): venue is { name: string; location: { lat: number; lng: number } } => venue !== null);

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
    Your goal is to identify potential crowd bottlenecks around large venues and public spaces.
    Use the findNearbyVenues tool to locate stadiums, arenas, convention centers, tourist spots, and transit hubs near the given center point.
    Based on the identified venues and the current time (assume it is a busy period like an evening or weekend), generate 3-5 realistic and specific bottleneck predictions.
    For each prediction, provide a precise location name (e.g., 'Main Entrance of Chinnaswamy Stadium' or 'MG Road Metro Station Exit A'), a plausible time estimate for the risk to become critical, a risk level, and a crowd density percentage.
    Be creative and logical in your predictions. Consider common congregation points like entrances, exits, security checkpoints, nearby transit stations, and popular food courts or intersections.
    Current Location Center: lat: {{{center.lat}}}, lng: {{{center.lng}}}`,
});

const predictiveAnalysisFlow = ai.defineFlow(
  {
    name: 'predictiveAnalysisFlow',
    inputSchema: BottleneckPredictionInputSchema,
    outputSchema: BottleneckPredictionOutputSchema,
  },
  async (input): Promise<BottleneckPredictionOutput> => {
    try {
        const { output } = await predictiveAnalysisPrompt(input);
        return output!;
    } catch (e) {
        console.error("Flow execution failed inside predictiveAnalysisFlow", e);
        // Return a structured error response that matches the schema
        return {
            predictions: [
                { location: "AI analysis is currently unavailable.", time: "N/A", risk: "Low", density: "N/A" }
            ]
        };
    }
  }
);

export async function getBottleneckPredictions(input: BottleneckPredictionInput): Promise<BottleneckPredictionOutput> {
    const result = await predictiveAnalysisFlow(input);
    
    // Handle cases where the AI might return an empty or invalid structure
    if (!result || !result.predictions || result.predictions.length === 0) {
        return {
            predictions: [{ location: "No specific bottlenecks found in the analyzed area.", time: "N/A", risk: "Low", density: "N/A"}]
        };
    }
    
    return result;
}
