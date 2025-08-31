'use server';

/**
 * @fileOverview Calculates the number of days since the last blood donation and determines eligibility.
 *
 * - calculateDonationAge - A function that calculates eligibility based on the last donation.
 * - CalculateDonationAgeInput - The input type for the calculateDonationAge function.
 * - CalculateDonationAgeOutput - The return type for the calculateDonationAge function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalculateDonationAgeInputSchema = z.object({
  lastDonationDate: z
    .string()
    .describe('The last donation date in ISO 8601 format (YYYY-MM-DD).'),
});
export type CalculateDonationAgeInput = z.infer<typeof CalculateDonationAgeInputSchema>;

const CalculateDonationAgeOutputSchema = z.object({
  daysAgo: z
    .number()
    .describe('The number of days since the last donation, or -1 if invalid date.'),
  formattedDate: z
    .string()
    .describe('The formatted date for display purposes. e.g. Last donated X days ago.'),
  isEligible: z
    .boolean()
    .describe('Whether the donor is eligible to donate again (true if > 90 days).'),
  nextEligibleDate: z
    .string()
    .describe('The next date the user is eligible to donate, in a readable format.')
});
export type CalculateDonationAgeOutput = z.infer<typeof CalculateDonationAgeOutputSchema>;

export async function calculateDonationAge(
  input: CalculateDonationAgeInput
): Promise<CalculateDonationAgeOutput> {
  return calculateDonationAgeFlow(input);
}

const DONATION_INTERVAL_DAYS = 90;

const calculateDonationAgeFlow = ai.defineFlow(
  {
    name: 'calculateDonationAgeFlow',
    inputSchema: CalculateDonationAgeInputSchema,
    outputSchema: CalculateDonationAgeOutputSchema,
  },
  async input => {
    const lastDonationDate = new Date(input.lastDonationDate);

    if (isNaN(lastDonationDate.getTime())) {
      return {
        daysAgo: -1,
        formattedDate: 'Invalid date',
        isEligible: false,
        nextEligibleDate: 'N/A'
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today's date
    lastDonationDate.setHours(0, 0, 0, 0); // Normalize donation date

    const timeDiff = today.getTime() - lastDonationDate.getTime();
    const daysAgo = Math.floor(timeDiff / (1000 * 3600 * 24));

    const isEligible = daysAgo >= DONATION_INTERVAL_DAYS;
    
    const nextDonationDate = new Date(lastDonationDate);
    nextDonationDate.setDate(lastDonationDate.getDate() + DONATION_INTERVAL_DAYS);

    const formattedDate = `Last donated ${daysAgo} days ago`;
    const nextEligibleDate = nextDonationDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });


    return {
      daysAgo,
      formattedDate,
      isEligible,
      nextEligibleDate
    };
  }
);
