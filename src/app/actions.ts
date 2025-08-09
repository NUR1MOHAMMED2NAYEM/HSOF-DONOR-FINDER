'use server';

import { highlightUrgentRequest as highlightUrgentRequestFlow, HighlightUrgentRequestInput, HighlightUrgentRequestOutput } from '@/ai/flows/highlight-urgent-requests';
import { calculateDonationAge as calculateDonationAgeFlow, CalculateDonationAgeInput, CalculateDonationAgeOutput } from '@/ai/flows/calculate-donation-age';

export async function highlightUrgentRequest(input: HighlightUrgentRequestInput): Promise<HighlightUrgentRequestOutput> {
  return highlightUrgentRequestFlow(input);
}

export async function calculateDonationAge(input: CalculateDonationAgeInput): Promise<CalculateDonationAgeOutput> {
  return calculateDonationAgeFlow(input);
}
