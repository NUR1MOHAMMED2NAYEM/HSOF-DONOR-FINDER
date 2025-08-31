
'use client';

import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import type { Donor } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Droplets, LocateIcon, Phone, User, Siren, CalendarClock, MessageSquare, Mail, MapPin, Heart, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { highlightUrgentRequest } from '@/ai/flows/highlight-urgent-requests';
import { calculateDonationAge } from '@/ai/flows/calculate-donation-age';

type EligibilityData = {
  isEligible: boolean;
  nextEligibleDate: string;
  formattedDate: string;
}

export default function DonorProfilePage({ params }: { params: { id:string } }) {
  const { id } = params;
  const [donor, setDonor] = useState<Donor | null>(null);
  const [isUrgent, setIsUrgent] = useState(false);
  const [eligibility, setEligibility] = useState<EligibilityData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;

      try {
        // Fetch donor data
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          notFound();
          return;
        }

        const data = docSnap.data() as Omit<Donor, 'id'>;
        const fetchedDonor = { id: docSnap.id, ...data };
        setDonor(fetchedDonor);

        // Call AI functions in parallel
        const [{ isUrgent: urgentStatus }, eligibilityData] = await Promise.all([
          highlightUrgentRequest({ request: fetchedDonor.message }),
          calculateDonationAge({ lastDonationDate: fetchedDonor.lastDonationDate })
        ]);
        
        setIsUrgent(urgentStatus);
        setEligibility(eligibilityData);

      } catch (error) {
        console.error("Failed to fetch donor details:", error);
        // Optionally, handle error state in the UI
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="container flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Loading donor profile...</p>
      </div>
    );
  }

  if (!donor) {
    return notFound();
  }

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(donor.location)}`;

  return (
    <div className="container py-12 md:py-24">
      <Card className="max-w-4xl mx-auto shadow-xl overflow-hidden">
        <div className="bg-primary/10 p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
                <Image 
                    src={donor.photoURL || `https://placehold.co/150x150.png`} 
                    alt={donor.fullName} data-ai-hint="profile person" 
                    width={150} 
                    height={150} 
                    className="rounded-full border-4 border-background shadow-lg object-cover" 
                />
                <div className="text-center md:text-left">
                    {isUrgent && <Badge variant="destructive" className="mb-2 flex items-center gap-1 w-fit mx-auto md:mx-0"><Siren className="h-4 w-4" /> Urgent Request</Badge>}
                    <CardTitle className="text-4xl font-headline text-primary">{donor.fullName}</CardTitle>
                    <CardDescription className="flex items-center justify-center md:justify-start gap-2 pt-2 text-lg">
                        <Droplets className="h-6 w-6 text-red-600" />
                        <span className="text-2xl font-bold text-red-600">{donor.bloodGroup} Donor</span>
                    </CardDescription>
                </div>
            </div>
        </div>

        <CardContent className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h3 className="font-bold text-lg text-primary border-b pb-2">Personal Information</h3>
                    <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-muted-foreground" />
                        <span>{donor.age} years old, {donor.gender}</span>
                    </div>
                    {eligibility && (
                        <div className="flex items-center gap-3">
                            <CalendarClock className="h-5 w-5 text-muted-foreground" />
                            <span>{eligibility.formattedDate}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-muted-foreground" />
                        <span>{donor.location}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Heart className="h-5 w-5 text-muted-foreground" />
                        <span>Donated {donor.donationCount || 0} times</span>
                    </div>
                    {donor.message && (
                        <div className="flex items-start gap-3 pt-4">
                            <MessageSquare className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                            <blockquote className="border-l-2 border-primary/50 pl-3 italic text-muted-foreground">
                            {donor.message}
                            </blockquote>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <h3 className="font-bold text-lg text-primary border-b pb-2">Contact & Eligibility</h3>
                    
                    {eligibility?.isEligible ? (
                        <Alert variant="default" className="border-green-500 bg-green-50">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            <AlertTitle className="text-green-700">Eligible to Donate</AlertTitle>
                            <AlertDescription className="text-green-600">
                                This donor is currently eligible to donate blood.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        eligibility && <Alert variant="destructive" className="bg-yellow-50 border-yellow-500">
                            <XCircle className="h-4 w-4 text-yellow-600" />
                            <AlertTitle className="text-yellow-700">Not Currently Eligible</AlertTitle>
                            <AlertDescription className="text-yellow-600">
                                Can donate again after {eligibility.nextEligibleDate}.
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="pt-4 space-y-3">
                        <p className="text-sm text-muted-foreground bg-secondary p-3 rounded-md">Note: Contact information is visible only to logged-in users. Please be respectful and contact donors only in case of genuine need.</p>
                        <div className="flex items-center gap-3">
                            <Mail className="h-5 w-5 text-muted-foreground" />
                            <span>{donor.email}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Phone className="h-5 w-5 text-muted-foreground" />
                            <span>{donor.phone}</span>
                        </div>
                        <div className="pt-2">
                            <Button asChild className="w-full" variant="outline">
                                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                                    <LocateIcon className="mr-2 h-4 w-4" />
                                    View on Google Maps
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
