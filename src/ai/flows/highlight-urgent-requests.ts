
'use client';

/**
 * @fileOverview Highlights urgent donor requests based on keywords.
 *
 * - highlightUrgentRequest - A function that checks if a request is urgent.
 * - HighlightUrgentRequestInput - The input type for the highlightUrgentRequest function.
 * - HighlightUrgentRequestOutput - The return type for the highlightUrgentRequest function.
 */

import { z } from 'zod';

const HighlightUrgentRequestInputSchema = z.object({
  request: z.string().describe('The donor request text.'),
});
export type HighlightUrgentRequestInput = z.infer<typeof HighlightUrgentRequestInputSchema>;

const HighlightUrgentRequestOutputSchema = z.object({
  isUrgent: z.boolean().describe('Whether the request is urgent or not.'),
});
export type HighlightUrgentRequestOutput = z.infer<typeof HighlightUrgentRequestOutputSchema>;

const URGENT_KEYWORDS = ['urgent', 'critical', 'emergency'];

export async function highlightUrgentRequest(input: HighlightUrgentRequestInput): Promise<HighlightUrgentRequestOutput> {
  const requestText = input.request.toLowerCase();
  const isUrgent = URGENT_KEYWORDS.some(keyword => requestText.includes(keyword));
  return { isUrgent };
}
