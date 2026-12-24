'use server';

import { detectAnomalies } from '@/ai/flows/multimodal-anomaly-detection';
import { z } from 'zod';

const schema = z.object({
  videoDataUri: z.string().url(),
});

// This is a mock response because the GenAI flow requires a real video data URI,
// which is not practical to provide in this simulation. This mock demonstrates the expected output format.
const mockAnomalies = {
    anomalies: [
        {
            type: "Smoke",
            confidence: 0.85,
            locationDescription: "originating from a food stall on the left side of the frame",
        },
        {
            type: "Crowd Surge",
            confidence: 0.92,
            locationDescription: "a rapid movement of people towards the exit in the background",
        },
    ]
}


export type AnomalyDetectionState = {
  anomalies: { type: string; confidence: number; locationDescription: string }[];
};

export async function detectAnomaliesAction(
  prevState: AnomalyDetectionState,
  formData: FormData
): Promise<AnomalyDetectionState> {
  const validatedFields = schema.safeParse({
    videoDataUri: formData.get('videoDataUri'),
  });

  if (!validatedFields.success) {
    return {
      anomalies: [],
    };
  }

  // In a real application, you would call the GenAI flow.
  // We are returning a mock response to simulate the AI's output.
  // try {
  //   const result = await detectAnomalies({ videoDataUri: validatedFields.data.videoDataUri });
  //   return result;
  // } catch (error) {
  //   console.error(error);
  //   return { anomalies: [] };
  // }

  // Returning mock data for demonstration
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockAnomalies);
    }, 1500);
  });

}
