'use server';

import { assessThreat } from '@/ai/flows/threat-assessment';
import { z } from 'zod';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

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

const fileToDataURI = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target && typeof event.target.result === 'string') {
                resolve(event.target.result);
            } else {
                reject(new Error("Failed to read file."));
            }
        };
        reader.onerror = (error) => {
            reject(error);
        };
        reader.readAsDataURL(file);
    });
};


export async function assessThreatAction(
  prevState: any,
  formData: FormData
) {
  const validatedFields = schema.safeParse({
    video: formData.get('video'),
  });

  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.issues.map(i => i.message).join(' ');
    return {
        status: 'error',
        error: errorMessages,
    }
  }
  
  const { video } = validatedFields.data;

  // In a real app, we would call the GenAI flow.
  // We are returning a mock response to simulate the AI's output.
  try {
    const videoDataUri = await fileToDataURI(video);
    const result = await assessThreat({ videoDataUri });
    return { ...result, error: null };
  } catch (error: any) {
    console.error(error);
    return { 
        threatLevel: null,
        confidence: null,
        summary: null,
        error: error.message || 'An error occurred during the threat assessment.' 
    };
  }

  // Returning mock data for demonstration
  /*
  return new Promise((resolve) => {
    setTimeout(() => {
        const levels: ('Low' | 'Medium' | 'High' | 'Critical')[] = ['Low', 'Medium', 'High', 'Critical'];
        const randomLevel = levels[Math.floor(Math.random() * levels.length)];
        resolve({
            threatLevel: randomLevel,
            confidence: Math.random(),
            summary: "This is a mock summary. In a real scenario, this would contain the AI's reasoning based on the video content.",
            error: null
        });
    }, 2000);
  });
  */
}
