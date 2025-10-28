'use server';

import { findMissingPerson } from '@/ai/flows/lost-and-found';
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

const fileToDataURI = (file: File) => {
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

export async function findMissingPersonAction(
  prevState: any,
  formData: FormData
) {
  const validatedFields = schema.safeParse({
    photo: formData.get('photo'),
    additionalDetails: formData.get('additionalDetails'),
    eventDescription: formData.get('eventDescription'),
  });

  if (!validatedFields.success) {
    // This is a simplified error handling. In a real app, you'd want to
    // return field-specific errors.
    const errorMessages = validatedFields.error.issues.map(i => i.message).join(' ');
    return {
        status: 'error',
        notes: errorMessages,
    }
  }
  
  const { photo, additionalDetails, eventDescription } = validatedFields.data;

  // In a real app, we would call the GenAI flow.
  // We are returning a mock response to simulate the AI's output.
  // try {
  //   const photoDataUri = await fileToDataURI(photo) as string;
  //   const result = await findMissingPerson({ 
  //     photoDataUri,
  //     additionalDetails,
  //     eventDescription
  //   });
  //   return result;
  // } catch (error) {
  //   console.error(error);
  //   return { status: 'not_found', notes: 'An error occurred during the search.' };
  // }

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
