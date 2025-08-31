
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Droplets, HeartHandshake, Search, UserPlus, Users, PhoneCall, Heart } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/context/language-context';
import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

const translations = {
  en: {
    mainHeading: 'Find a Blood Donor',
    subheading: 'A blood donor search platform',
    description: 'Find your required blood donor or register yourself as a donor.',
    findDonor: 'Find a Donor',
    becomeDonor: 'Become a Donor',
    liveTrackerTitle: 'Watch the impact grow — live!',
    liveTrackerDesc: 'Every heartbeat counts. This live counter updates instantly, showing how many heroes have joined, been contacted, and donated. Your click could be the next life saved.',
    registeredDonors: 'Registered Donors',
    contactedDonors: 'Contacted Donors',
    successfulDonations: 'Successful Donations',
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
    contactHelp: 'If you have any problem with your registration or data update, please contact the Manab Seba Sangstha Feni Facebook page.',
    developerCredit: 'Developer by NAYEM',
  },
  bn: {
    mainHeading: 'রক্তদাতা খুঁজুন',
    subheading: 'একটি রক্তদাতা অনুসন্ধান প্ল্যাটফর্ম',
    description: 'আপনার প্রয়োজনীয় রক্তদাতা খুঁজে নিন অথবা নিজে রক্তদাতা হিসেবে নিবন্ধন করুন।',
    findDonor: 'দাতা খুঁজুন',
    becomeDonor: 'দাতা হন',
    liveTrackerTitle: 'সরাসরি দেখুন, প্রভাব কিভাবে বাড়ছে!',
    liveTrackerDesc: 'প্রতিটি হৃদস্পন্দন মূল্যবান। এই লাইভ কাউন্টারটি তাৎক্ষণিকভাবে আপডেট হয়, দেখাচ্ছে কতজন বীর যোগদান করেছেন, যোগাযোগ করেছেন এবং দান করেছেন। আপনার একটি ক্লিকই হতে পারে পরবর্তী জীবন বাঁচানোর কারণ।',
    registeredDonors: 'নিবন্ধিত দাতা',
    contactedDonors: 'যোগাযোগ করা হয়েছে',
    successfulDonations: 'সফল দান',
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
    contactHelp: 'আপনার নিবন্ধন করতে বা ডাটা আপডেট করতে যদি কোন সমস্যা হয় তাহলে মানব সেবা সংস্থা ফেনীর ফেসবুক পেজে যোগাযোগ করুন।',
    developerCredit: 'ডেভেলপার - নাঈম',
  }
};

const Counter = ({ to, duration = 1500 }: { to: number, duration?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = to;
    if (start === end) return;

    // Avoid division by zero
    if (end === 0) {
      setCount(0);
      return;
    }

    const incrementTime = (duration / end);
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start === end) clearInterval(timer);
    }, incrementTime);

    return () => clearInterval(timer);
  }, [to, duration]);

  return <span>{count.toLocaleString()}</span>;
};


export default function Home() {
  const { language } = useLanguage();
  const t = translations[language];
  const [donorCount, setDonorCount] = useState(0);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchDonors = async () => {
      const usersCollection = collection(db, "users");
      const querySnapshot = await getDocs(usersCollection);
      setDonorCount(querySnapshot.size);
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
    });

    fetchDonors();

    return () => unsubscribe();
  }, []);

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
                  HSOF BLOOD DONOR & FINDER
                </h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl pt-2">
                  {t.description}
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row pt-6">
                <Button asChild size="lg" className="bg-accent hover:bg-accent/90">
                  <Link href="/find-donor">{t.findDonor}</Link>
                </Button>
                {!user && (
                    <Button asChild size="lg" variant="secondary">
                        <Link href="/register">{t.becomeDonor}</Link>
                    </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="live-tracker" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-3">
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-primary">
                    {t.liveTrackerTitle}
                  </h2>
                   <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    {t.liveTrackerDesc}
                  </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-3 sm:gap-12 mt-12">
              <Card className="text-center shadow-lg">
                <CardHeader>
                  <Users className="h-12 w-12 mx-auto text-primary" />
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-primary"><Counter to={donorCount} /></p>
                  <p className="text-muted-foreground mt-2">{t.registeredDonors}</p>
                </CardContent>
              </Card>
               <Card className="text-center shadow-lg">
                <CardHeader>
                  <PhoneCall className="h-12 w-12 mx-auto text-primary" />
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-primary"><Counter to={850} /></p>
                  <p className="text-muted-foreground mt-2">{t.contactedDonors}</p>
                </CardContent>
              </Card>
               <Card className="text-center shadow-lg">
                <CardHeader>
                  <Heart className="h-12 w-12 mx-auto text-primary" />
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-primary"><Counter to={450} /></p>
                  <p className="text-muted-foreground mt-2">{t.successfulDonations}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-primary/10">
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

        <section className="w-full py-12 md:py-24 lg:py-32">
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
        <section className="w-full py-12 md:py-24 bg-primary/10">
          <div className="container text-center">
            <p className="text-muted-foreground text-base">
             {t.contactHelp}
            </p>
            <p className="text-sm font-semibold mt-4 text-red-600">{t.developerCredit}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
