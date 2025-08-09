
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Droplets, LogIn, Globe } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import { useLanguage } from '@/context/language-context';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const translations = {
  en: {
    lifelineConnect: 'Lifeline Connect',
    findDonor: 'Find Donor',
    becomeDonor: 'Become a Donor',
    profile: 'Profile',
    login: 'Login',
    register: 'Register',
  },
  bn: {
    lifelineConnect: 'লাইফলাইন কানেক্ট',
    findDonor: 'দাতা খুঁজুন',
    becomeDonor: 'দাতা হন',
    profile: 'প্রোফাইল',
    login: 'লগইন',
    register: 'নিবন্ধন',
  },
};

export const Header = () => {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            <Droplets className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block font-headline">
              {t.lifelineConnect}
            </span>
          </Link>
        </div>
        <nav className="hidden items-center space-x-4 lg:flex lg:space-x-6">
          <Link
            href="/find-donor"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            {t.findDonor}
          </Link>
          <Link
            href="/register"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            {t.becomeDonor}
          </Link>
          <Link
            href="/profile"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            {t.profile}
          </Link>
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Globe className="h-5 w-5" />
                <span className="sr-only">Change language</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLanguage('en')}>
                English
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('bn')}>
                বাংলা
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeToggle />
          <Button asChild variant="secondary">
            <Link href="/login">
              <LogIn className="mr-2 h-4 w-4" />
              {t.login}
            </Link>
          </Button>
          <Button asChild className="bg-accent hover:bg-accent/90">
             <Link href="/register">{t.register}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
