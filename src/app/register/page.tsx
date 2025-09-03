
'use client';

import { RegisterForm } from "@/components/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/context/language-context";
import Image from "next/image";
import Link from "next/link";

const translations = {
    en: {
        title: 'Become a Lifesaver',
        description: 'Fill out the form below to join our community of blood donors. Your information will be kept secure.',
        alreadyHaveAccount: 'Already have an account?',
        loginHere: 'Log in here',
        contactHelp: 'If you have any problem with your registration or data update, please contact the Manab Seba Sangstha Feni Facebook page.',
    },
    bn: {
        title: 'জীবন রক্ষাকারী হোন',
        description: 'আমাদের রক্তদাতাদের সম্প্রদায়ে যোগ দিতে নিচের ফর্মটি পূরণ করুন। আপনার তথ্য সুরক্ষিত রাখা হবে।',
        alreadyHaveAccount: 'ইতিমধ্যে একটি অ্যাকাউন্ট আছে?',
        loginHere: 'এখানে লগইন করুন',
        contactHelp: 'আপনার নিবন্ধন করতে বা ডাটা আপডেট করতে যদি কোন সমস্যা হয় তাহলে মানব সেবা সংস্থা ফেনীর ফেসবুক পেজে যোগাযোগ করুন।',
    }
}

export default function RegisterPage() {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="container py-12 md:py-24">
      <div className="mx-auto max-w-2xl relative">
        <Card className="shadow-lg bg-card/90 backdrop-blur-sm">
           <div className="absolute inset-0 flex items-center justify-center z-0">
             <Image 
                src="https://placehold.co/200x200.png" 
                alt="Organization Logo"
                width={200}
                height={200}
                className="opacity-20"
                data-ai-hint="organization logo"
              />
          </div>
          <div className="relative z-10">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold font-headline text-primary">{t.title}</CardTitle>
              <CardDescription>
                {t.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RegisterForm />
               <p className="mt-4 text-center text-sm text-muted-foreground">
                {t.alreadyHaveAccount}{" "}
                <Link href="/login" className="font-medium text-primary hover:underline">
                  {t.loginHere}
                </Link>
              </p>
            </CardContent>
          </div>
        </Card>
        <div className="text-center mt-8 space-y-2">
            <p className="text-muted-foreground text-base">
                {t.contactHelp}
            </p>
            <p className="text-sm font-semibold text-red-600">
                Developer by NAYEM
            </p>
        </div>
      </div>
    </div>
  );
}
