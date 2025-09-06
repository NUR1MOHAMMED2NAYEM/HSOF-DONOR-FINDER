
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Droplets, LogIn, Globe, User as UserIcon, LogOut, Shield } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import { useLanguage } from '@/context/language-context';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { doc, getDoc } from 'firebase/firestore';

const translations = {
  en: {
    findDonor: 'Find Donor',
    becomeDonor: 'Become a Donor',
    profile: 'Profile',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    admin: 'Admin',
  },
  bn: {
    findDonor: 'দাতা খুঁজুন',
    becomeDonor: 'দাতা হন',
    profile: 'প্রোফাইল',
    login: 'লগইন',
    register: 'নিবন্ধন',
    logout: 'লগ আউট',
    admin: 'অ্যাডমিন',
  },
};

export const Header = () => {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Check if user is admin
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists() && userDocSnap.data().isAdmin === true) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    toast({ title: 'Logged Out', description: 'You have been logged out successfully.' });
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            <Droplets className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline">
              HSOF BLOOD DONOR & FINDER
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
           {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <Shield className="mr-1 h-4 w-4" />
                {t.admin}
              </Link>
           )}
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

          {user ? (
            <>
              <Button variant="ghost" onClick={() => router.push('/profile')}>
                 <Avatar className="h-8 w-8 mr-2">
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                    <AvatarFallback>
                        <UserIcon className="h-4 w-4" />
                    </AvatarFallback>
                </Avatar>
                {t.profile}
              </Button>
              <Button onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                {t.logout}
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="secondary">
                <Link href="/login">
                  <LogIn className="mr-2 h-4 w-4" />
                  {t.login}
                </Link>
              </Button>
              <Button asChild className="bg-accent hover:bg-accent/90">
                <Link href="/register">{t.register}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
