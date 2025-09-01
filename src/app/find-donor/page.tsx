
'use client';

import { DonorList } from "@/components/donor-list";
import type { Donor } from "@/types";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { highlightUrgentRequest } from '@/ai/flows/highlight-urgent-requests';
import { calculateDonationAge } from '@/ai/flows/calculate-donation-age';

export default function FindDonorPage() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAndProcessDonors() {
      try {
        const usersCollection = collection(db, "users");
        const querySnapshot = await getDocs(usersCollection);
        const fetchedDonors = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            fullName: data.fullName || '',
            age: data.age || 0,
            gender: data.gender || 'Other',
            bloodGroup: data.bloodGroup || 'A+',
            phone: data.phone || '',
            email: data.email || '',
            location: data.location || '',
            lastDonationDate: data.lastDonationDate || '',
            message: data.message || '',
            photoURL: data.photoURL || '',
            donationCount: data.donationCount || 0,
            isAdmin: data.isAdmin || false,
          } as Donor;
        });

        // Process donors to add urgency and donation age info
        const processedDonors = await Promise.all(
          fetchedDonors.map(async (donor) => {
            const urgencyResult = await highlightUrgentRequest({ request: donor.message || '' });
            const donationAgeResult = await calculateDonationAge({ lastDonationDate: donor.lastDonationDate });
            
            return {
              ...donor,
              isUrgent: urgencyResult.isUrgent,
              donationAge: donationAgeResult.formattedDate,
            };
          })
        );
        
        setDonors(processedDonors);

      } catch (error) {
        console.error("Failed to fetch donors:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAndProcessDonors();
  }, []);


  return (
    <div className="container py-12 md:py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline text-primary">
          Find a Blood Donor
        </h1>
        <p className="max-w-2xl mx-auto mt-4 text-muted-foreground md:text-xl">
          Search for available donors by blood group and location. Your search for a hero starts here.
        </p>
      </div>
      {isLoading ? (
         <div className="flex justify-center items-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Loading donors...</p>
          </div>
      ) : (
        <DonorList initialDonors={donors} />
      )}
    </div>
  );
}
