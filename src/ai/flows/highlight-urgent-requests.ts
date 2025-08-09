'use server';

/**
 * @fileOverview Highlights urgent donor requests based on keywords.
 *
 * - highlightUrgentRequest - A function that checks if a request is urgent.
 * - HighlightUrgentRequestInput - The input type for the highlightUrgentRequest function.
 * - HighlightUrgentRequestOutput - The return type for the highlightUrgentRequest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HighlightUrgentRequestInputSchema = z.object({
  request: z.string().describe('The donor request text.'),
});
export type HighlightUrgentRequestInput = z.infer<typeof HighlightUrgentRequestInputSchema>;

const HighlightUrgentRequestOutputSchema = z.object({
  isUrgent: z.boolean().describe('Whether the request is urgent or not.'),
});
export type HighlightUrgentRequestOutput = z.infer<typeof HighlightUrgentRequestOutputSchema>;

export async function highlightUrgentRequest(input: HighlightUrgentRequestInput): Promise<HighlightUrgentRequestOutput> {
  return highlightUrgentRequestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'highlightUrgentRequestPrompt',
  input: {schema: HighlightUrgentRequestInputSchema},
  output: {schema: HighlightUrgentRequestOutputSchema},
  prompt: `You are an expert at identifying urgent requests.

  Given the following request, determine if it is urgent. Urgent requests contain words like critical, urgent, or emergency. Set isUrgent to true if the request is urgent, and false otherwise.

  Request: {{{request}}}`, 
});

const highlightUrgentRequestFlow = ai.defineFlow(
  {
    name: 'highlightUrgentRequestFlow',
    inputSchema: HighlightUrgentRequestInputSchema,
    outputSchema: HighlightUrgentRequestOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
