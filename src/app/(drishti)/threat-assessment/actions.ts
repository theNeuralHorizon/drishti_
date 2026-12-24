'use server';

import { z } from 'zod';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/mov'];

const schema = z.object({
  video: z
    .instanceof(File)
    .refine((file) => file.size > 0, 'Video is required.')
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      `Max file size is 20MB.`
    )
    .refine(
      (file) => ACCEPTED_VIDEO_TYPES.includes(file.type),
      'Only .mp4, .webm, and .mov files are accepted.'
    ),
});


export type ThreatAssessmentState = {
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical' | null;
  confidence: number | null;
  summary: string | null;
  error: string | null;
};

export async function assessThreatAction(
  prevState: ThreatAssessmentState,
  formData: FormData
): Promise<ThreatAssessmentState> {
  const validatedFields = schema.safeParse({
    video: formData.get('video'),
  });

  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.issues.map(i => i.message).join(' ');
    return {
        threatLevel: null,
        confidence: null,
        summary: null,
        error: errorMessages,
    }
  }

  // Returning mock data for demonstration
  return new Promise((resolve) => {
    setTimeout(() => {
        const levels: ('Low' | 'Medium' | 'High' | 'Critical')[] = ['Low', 'Medium', 'High', 'Critical'];
        const randomLevel = levels[Math.floor(Math.random() * levels.length)];
        resolve({
            threatLevel: randomLevel,
            confidence: Math.random() * (0.95 - 0.65) + 0.65, // Confidence between 65% and 95%
            summary: "This is a mock summary. The AI identified characteristics consistent with the assigned threat level based on analysis of crowd density, movement patterns, and object detection within the video.",
            error: null
        });
    }, 1500);
  });
}
