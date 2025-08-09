
'use client'

import { DonorList } from "@/components/donor-list";
import { mockDonors } from "@/lib/mock-data";
import { useLanguage } from "@/context/language-context";

const translations = {
  en: {
    title: 'Find a Blood Donor',
    description: 'Search for available donors by blood group and location. Your search for a hero starts here.'
  },
  bn: {
    title: 'রক্তদাতা খুঁজুন',
    description: 'রক্তের গ্রুপ এবং অবস্থান দ্বারা উপলব্ধ দাতাদের জন্য অনুসন্ধান করুন। একজন নায়কের জন্য আপনার অনুসন্ধান এখানেই শুরু হয়।'
  }
}

// This is a server component, so we can fetch data here
async function getDonors() {
  // In a real app, this would be a database call, e.g., to Firebase Firestore
  return mockDonors;
}

export default function FindDonorPage() {
  const { language } = useLanguage();
  const t = translations[language];
  // Note: Since getDonors is async, we would typically handle this differently
  // in a real app, perhaps with useEffect and state. For this mock, we'll assume
  // initialDonors are passed directly, or we fetch them client-side.
  const initialDonors = mockDonors;


  return (
    <div className="container py-12 md:py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline text-primary">
          {t.title}
        </h1>
        <p className="max-w-2xl mx-auto mt-4 text-muted-foreground md:text-xl">
          {t.description}
        </p>
      </div>
      <DonorList initialDonors={initialDonors} />
    </div>
  );
}
