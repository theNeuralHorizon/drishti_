'use server';

/**
 * @fileOverview An AI agent for assessing threat levels from video footage.
 *
 * - assessThreat - A function that handles the threat assessment process.
 * - ThreatAssessmentInput - The input type for the assessThreat function.
 * - ThreatAssessmentOutput - The return type for the assessThreat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ThreatAssessmentInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video of the situation, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ThreatAssessmentInput = z.infer<typeof ThreatAssessmentInputSchema>;

const ThreatAssessmentOutputSchema = z.object({
  threatLevel: z.enum(['Low', 'Medium', 'High', 'Critical']).describe('The predicted threat level.'),
  confidence: z.number().describe('The confidence score of the prediction (0-1).'),
  summary: z.string().describe('A brief summary of the reasons for the assessment.'),
});
export type ThreatAssessmentOutput = z.infer<typeof ThreatAssessmentOutputSchema>;

export async function assessThreat(input: ThreatAssessmentInput): Promise<ThreatAssessmentOutput> {
  return threatAssessmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'threatAssessmentPrompt',
  input: {schema: ThreatAssessmentInputSchema},
  output: {schema: ThreatAssessmentOutputSchema},
  prompt: `You are a security AI expert specializing in threat assessment from video footage.
  Analyze the provided video and determine the threat level based on the activities, crowd behavior, and any potential hazards visible.

  Video for analysis: {{media url=videoDataUri}}

  Classify the threat level as one of: Low, Medium, High, or Critical.
  Provide a confidence score for your assessment (0 to 1).
  Provide a concise summary explaining your reasoning. For example, if you see a large, agitated crowd, the threat level might be 'High' because of the potential for a stampede. If you see unattended baggage, the level might be 'Medium' due to a potential bomb threat. A calm, orderly scene would be 'Low'.

  Output your assessment in the specified JSON format.`,
});

const threatAssessmentFlow = ai.defineFlow(
  {
    name: 'threatAssessmentFlow',
    inputSchema: ThreatAssessmentInputSchema,
    outputSchema: ThreatAssessmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
