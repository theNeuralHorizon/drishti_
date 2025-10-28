'use server';

import { getSituationalSummary } from '@/ai/flows/situational-summaries';
import { z } from 'zod';

const schema = z.object({
  query: z.string().min(10),
});

export async function getSituationalSummaryAction(
  prevState: any,
  formData: FormData
) {
  const validatedFields = schema.safeParse({
    query: formData.get('query'),
  });

  if (!validatedFields.success) {
    return {
      summary: 'Please enter a valid query (minimum 10 characters).',
    };
  }

  try {
    const { summary } = await getSituationalSummary({ query: validatedFields.data.query });
    return { summary };
  } catch (error) {
    console.error(error);
    return {
      summary: 'An error occurred while generating the summary. Please try again.',
    };
  }
}
