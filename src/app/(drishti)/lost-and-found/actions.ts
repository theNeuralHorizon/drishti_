'use server';

import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const schema = z.object({
  photo: z
    .instanceof(File)
    .refine((file) => file.size > 0, 'Image is required.')
    .refine(
      (file) => file.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      '.jpg, .jpeg, .png and .webp files are accepted.'
    ),
  additionalDetails: z.string().min(1, 'Details are required.'),
  eventDescription: z.string().min(1, 'Event description is required.'),
});


export type MissingPersonState = {
  status: 'found' | 'not_found' | 'error' | null;
  location: string | null;
  confidence: number | null;
  notes: string | null;
};

export async function findMissingPersonAction(
  prevState: MissingPersonState,
  formData: FormData
): Promise<MissingPersonState> {
  const validatedFields = schema.safeParse({
    photo: formData.get('photo'),
    additionalDetails: formData.get('additionalDetails'),
    eventDescription: formData.get('eventDescription'),
  });

  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.issues.map(i => i.message).join(' ');
    return {
        status: 'error',
        location: null,
        confidence: null,
        notes: errorMessages,
    }
  }
  
  // Returning mock data for demonstration
  return new Promise((resolve) => {
    setTimeout(() => {
        const isFound = Math.random() > 0.3; // 70% chance of being found
        if (isFound) {
            resolve({
                status: 'found',
                location: 'Spotted near the North Gate entrance, heading towards the main stage.',
                confidence: Math.random() * (0.98 - 0.75) + 0.75, // Random confidence between 75% and 98%
                notes: 'Individual appears to be looking at their phone.'
            });
        } else {
            resolve({
                status: 'not_found',
                location: null,
                confidence: null,
                notes: 'No match found in the current live feeds.'
            });
        }
    }, 2000);
  });
}
