'use server';

/**
 * @fileOverview A lost and found AI agent that uses photo matching to scan live video feeds for a missing person.
 *
 * - findMissingPerson - A function that handles the missing person search process.
 * - FindMissingPersonInput - The input type for the findMissingPerson function.
 * - FindMissingPersonOutput - The return type for the findMissingPerson function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FindMissingPersonInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the missing person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  eventDescription: z.string().describe('The description of the event.'),
  additionalDetails: z.string().optional().describe('Any additional details about the missing person, such as clothing or last known location.'),
});
export type FindMissingPersonInput = z.infer<typeof FindMissingPersonInputSchema>;

const FindMissingPersonOutputSchema = z.object({
  location: z.string().describe('The current location of the missing person, if found.'),
  confidence: z.number().describe('The confidence level of the location identification (0-1).'),
  status: z.enum(['found', 'not_found']).describe('The status of the search.'),
  additionalNotes: z.string().optional().describe('Any additional notes from the search.'),
});
export type FindMissingPersonOutput = z.infer<typeof FindMissingPersonOutputSchema>;

export async function findMissingPerson(input: FindMissingPersonInput): Promise<FindMissingPersonOutput> {
  return findMissingPersonFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findMissingPersonPrompt',
  input: {schema: FindMissingPersonInputSchema},
  output: {schema: FindMissingPersonOutputSchema},
  prompt: `You are an AI agent specializing in locating missing persons at large public events.

You will receive a photo of the missing person and a description of the event.
You will analyze live video feeds to identify the missing person and provide their location.

Consider these details when analyzing the video feeds:

Event Description: {{{eventDescription}}}
Missing Person Photo: {{media url=photoDataUri}}
Additional Details: {{{additionalDetails}}}

Output the location, confidence, and status of the search. If the person is not found, set the status to 'not_found'. If found, provide the location and a confidence score (0-1). Include any additional notes that might be helpful.

Follow this format:
Location: [location of the person, if found]
Confidence: [confidence level of the location identification (0-1)]
Status: [found or not_found]
Additional Notes: [any additional notes]`,
});

const findMissingPersonFlow = ai.defineFlow(
  {
    name: 'findMissingPersonFlow',
    inputSchema: FindMissingPersonInputSchema,
    outputSchema: FindMissingPersonOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
