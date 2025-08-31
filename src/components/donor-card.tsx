
'use client';

import { useEffect, useState } from 'react';
import type { Donor } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Droplets, LocateIcon, Phone, User, Siren, CalendarClock, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { highlightUrgentRequest } from '@/ai/flows/highlight-urgent-requests';
import { calculateDonationAge } from '@/ai/flows/calculate-donation-age';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/language-context';

interface DonorCardProps {
  donor: Donor;
}

const translations = {
  en: {
    urgent: 'Urgent',
    viewProfile: 'View Profile & Contact'
  },
  bn: {
    urgent: 'জরুরী',
    viewProfile: 'প্রোফাইল দেখুন এবং যোগাযোগ করুন'
  }
};

export function DonorCard({ donor }: DonorCardProps) {
  const [isUrgent, setIsUrgent] = useState(false);
  const [donationAge, setDonationAge] = useState('');
  const { language } = useLanguage();
  const t = translations[language];


  useEffect(() => {
    async function analyzeRequest() {
      if (donor.message) {
        const { isUrgent } = await highlightUrgentRequest({ request: donor.message });
        setIsUrgent(isUrgent);
      }
      if (donor.lastDonationDate) {
        const { formattedDate } = await calculateDonationAge({ lastDonationDate: donor.lastDonationDate });
        setDonationAge(formattedDate);
      }
    }
    analyzeRequest();
  }, [donor.message, donor.lastDonationDate]);

  return (
    <Card className={cn('flex flex-col transition-all duration-300 hover:shadow-xl', isUrgent ? 'border-destructive ring-2 ring-destructive/50' : 'border-primary/20')}>
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle className="text-2xl font-headline text-primary">{donor.fullName}</CardTitle>
            {isUrgent && <Badge variant="destructive" className="flex items-center gap-1"><Siren className="h-4 w-4" /> {t.urgent}</Badge>}
        </div>
        <CardDescription className="flex items-center gap-2 pt-2">
            <Droplets className="h-5 w-5 text-red-600" />
            <span className="text-xl font-bold text-red-600">{donor.bloodGroup}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <div className="flex items-center gap-2 text-muted-foreground">
          <LocateIcon className="h-4 w-4" />
          <span>{donor.location}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <User className="h-4 w-4" />
          <span>{donor.age} years, {donor.gender}</span>
        </div>
         {donationAge && (
            <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="h-4 w-4" />
            <span>{donationAge}</span>
            </div>
        )}
        {donor.message && !isUrgent && (
          <div className="flex items-start gap-2 text-muted-foreground pt-2 border-t border-dashed">
            <MessageSquare className="h-4 w-4 mt-1 flex-shrink-0" />
            <p className="text-sm italic">"{donor.message}"</p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-accent hover:bg-accent/90">
          <Link href={`/donors/${donor.id}`}>
            <Phone className="mr-2 h-4 w-4" />
            {t.viewProfile}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
