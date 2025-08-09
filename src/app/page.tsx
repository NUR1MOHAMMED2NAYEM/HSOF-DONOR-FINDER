
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Droplets, HeartHandshake, Search, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/context/language-context';

const translations = {
  en: {
    mainHeading: 'Find a Blood Donor',
    subheading: 'A blood donor search platform',
    organization: 'Manab Seba Sangstha Feni',
    description: 'Find your required blood donor or register yourself as a donor.',
    findDonor: 'Find a Donor',
    becomeDonor: 'Become a Donor',
    howItWorks: 'How It Works',
    howItWorksTitle: 'A Simple Path to Saving Lives',
    howItWorksDesc: 'Our process is designed to be straightforward, secure, and efficient, connecting donors and recipients with ease.',
    registerDonorTitle: 'Register as a Donor',
    registerDonorDesc: 'Create a profile with your details. Your information is secure and only shared with logged-in users seeking help.',
    findMatchTitle: 'Find a Match',
    findMatchDesc: 'Search our database for donors by blood group and location. Get connected instantly in times of need.',
    saveLifeTitle: 'Save a Life',
    saveLifeDesc: 'Coordinate with the recipient and make a life-saving donation. Your contribution is a gift of life.',
    giftOfBloodTitle: 'The Gift of Blood is a Gift of Life',
    giftOfBloodDesc: 'Did you know? A single donation can save up to three lives. Learn more about the impact you can make.',
    annualDemand: '1 Million Bags',
    annualDemandDesc: 'Annual demand for blood in Bangladesh.',
    voluntaryDonation: '31% Collection',
    voluntaryDonationDesc: 'Of blood collected is from voluntary donors.',
    oneDonation: '1 Donation',
    oneDonationDesc: 'Can save up to 3 lives.',
    supportNote: 'If you face any issues with registration or updating data, please contact the Manob Seba Songstha Feni Facebook page.',
    developerCredit: 'Developer by NAYEM'
  },
  bn: {
    mainHeading: 'রক্তদাতা খুঁজুন',
    subheading: 'একটি রক্তদাতা অনুসন্ধান প্ল্যাটফর্ম',
    organization: 'মানব সেবা সংস্থা ফেনী',
    description: 'আপনার প্রয়োজনীয় রক্তদাতা খুঁজে নিন অথবা নিজে রক্তদাতা হিসেবে নিবন্ধন করুন।',
    findDonor: 'দাতা খুঁজুন',
    becomeDonor: 'দাতা হন',
    howItWorks: 'কিভাবে কাজ করে',
    howItWorksTitle: 'জীবন বাঁচানোর একটি সহজ পথ',
    howItWorksDesc: 'আমাদের প্রক্রিয়াটি সহজ, সুরক্ষিত এবং দক্ষভাবে ডিজাইন করা হয়েছে, যা দাতা এবং গ্রহীতাদের সহজে সংযুক্ত করে।',
    registerDonorTitle: 'দাতা হিসেবে নিবন্ধন করুন',
    registerDonorDesc: 'আপনার বিবরণ দিয়ে একটি প্রোফাইল তৈরি করুন। আপনার তথ্য সুরক্ষিত এবং শুধুমাত্র সাহায্যপ্রার্থী লগইন করা ব্যবহারকারীদের সাথে শেয়ার করা হয়।',
    findMatchTitle: 'মিল খুঁজুন',
    findMatchDesc: 'রক্তের গ্রুপ এবং অবস্থান দ্বারা আমাদের ডেটাবেস থেকে দাতা খুঁজুন। প্রয়োজনের সময় অবিলম্বে সংযুক্ত হন।',
    saveLifeTitle: 'জীবন বাঁচান',
    saveLifeDesc: 'গ্রহীতার সাথে সমন্বয় করুন এবং একটি জীবন রক্ষাকারী দান করুন। আপনার অবদান জীবনের একটি উপহার।',
    giftOfBloodTitle: 'রক্তের উপহার জীবনের উপহার',
    giftOfBloodDesc: 'আপনি কি জানেন? একটি মাত্র দানে তিনটি জীবন বাঁচানো যায়। আপনি যে প্রভাব ফেলতে পারেন সে সম্পর্কে আরও জানুন।',
    annualDemand: '১০ লক্ষ ব্যাগ',
    annualDemandDesc: 'বাংলাদেশে প্রতি বছর রক্তের চাহিদা।',
    voluntaryDonation: '৩১% সংগ্রহ',
    voluntaryDonationDesc: 'স্বেচ্ছায় রক্তদাতাদের থেকে সংগৃহীত হয়।',
    oneDonation: '১ টি দান',
    oneDonationDesc: '৩টি জীবন পর্যন্ত বাঁচাতে পারে।',
    supportNote: 'নিবন্ধন বা ডেটা আপডেট করতে কোনো সমস্যা হলে, অনুগ্রহ করে মানব সেবা সংস্থা ফেনী ফেসবুক পেজে যোগাযোগ করুন।',
    developerCredit: 'ডেভেলপার NAYEM'
  }
};

export default function Home() {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-primary/10">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl xl:text-7xl/none text-primary font-headline">
                  {t.mainHeading}
                </h1>
                <p className="text-lg text-muted-foreground md:text-xl">
                  {t.subheading}
                </p>
                <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl text-primary pt-4">
                  {t.organization}
                </h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl pt-2">
                  {t.description}
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row pt-6">
                <Button asChild size="lg" className="bg-accent hover:bg-accent/90">
                  <Link href="/find-donor">{t.findDonor}</Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/register">{t.becomeDonor}</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                  {t.howItWorks}
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  {t.howItWorksTitle}
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  {t.howItWorksDesc}
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:gap-16 mt-12">
              <div className="grid gap-1 text-center">
                <UserPlus className="h-12 w-12 mx-auto text-primary" />
                <h3 className="text-lg font-bold">{t.registerDonorTitle}</h3>
                <p className="text-sm text-muted-foreground">
                  {t.registerDonorDesc}
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <Search className="h-12 w-12 mx-auto text-primary" />
                <h3 className="text-lg font-bold">{t.findMatchTitle}</h3>
                <p className="text-sm text-muted-foreground">
                  {t.findMatchDesc}
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <HeartHandshake className="h-12 w-12 mx-auto text-primary" />
                <h3 className="text-lg font-bold">{t.saveLifeTitle}</h3>
                <p className="text-sm text-muted-foreground">
                  {t.saveLifeDesc}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-primary/10">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
                {t.giftOfBloodTitle}
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                {t.giftOfBloodDesc}
              </p>
            </div>
            <div className="mx-auto w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="text-primary" /> {t.annualDemand}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{t.annualDemandDesc}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>{t.voluntaryDonation}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{t.voluntaryDonationDesc}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>{t.oneDonation}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{t.oneDonationDesc}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
        <section className="w-full py-12 md:py-24">
          <div className="container text-center">
            <p className="text-muted-foreground">{t.supportNote}</p>
            <p className="text-sm text-muted-foreground mt-4">{t.developerCredit}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
