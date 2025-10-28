'use server';

/**
 * @fileOverview A multimodal anomaly detection AI agent.
 *
 * - detectAnomalies - A function that handles the anomaly detection process.
 * - DetectAnomaliesInput - The input type for the detectAnomalies function.
 * - DetectAnomaliesOutput - The return type for the detectAnomalies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectAnomaliesInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      'A video feed, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' + 
      'It is important that this is a live feed, and so it should be continuously updated.'
    ),
});
export type DetectAnomaliesInput = z.infer<typeof DetectAnomaliesInputSchema>;

const DetectAnomaliesOutputSchema = z.object({
  anomalies: z.array(
    z.object({
      type: z.string().describe('The type of anomaly detected (e.g., smoke, fire, crowd surge).'),
      confidence: z.number().describe('The confidence level of the anomaly detection (0-1).'),
      locationDescription: z.string().describe('A description of the location of the anomaly within the video feed.'),
    })
  ).describe('A list of anomalies detected in the video feed.'),
});
export type DetectAnomaliesOutput = z.infer<typeof DetectAnomaliesOutputSchema>;

export async function detectAnomalies(input: DetectAnomaliesInput): Promise<DetectAnomaliesOutput> {
  return detectAnomaliesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectAnomaliesPrompt',
  input: {schema: DetectAnomaliesInputSchema},
  output: {schema: DetectAnomaliesOutputSchema},
  prompt: `You are an expert security analyst tasked with monitoring live video feeds for anomalies.

You will analyze the video feed and identify any potential security threats or unusual events.

Specifically, you should look for anomalies such as smoke, fire, or panicked crowd surges.

For each anomaly detected, provide the type of anomaly, a confidence level (0-1), and a description of the location within the video feed.

Video Feed: {{media url=videoDataUri}}

Output the anomalies in JSON format.`, 
});

const detectAnomaliesFlow = ai.defineFlow(
  {
    name: 'detectAnomaliesFlow',
    inputSchema: DetectAnomaliesInputSchema,
    outputSchema: DetectAnomaliesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
