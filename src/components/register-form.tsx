
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Loader2, CalendarClock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from './ui/calendar';
import { useLanguage } from '@/context/language-context';

const formSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().email('Invalid email address.'),
  phone: z.string().regex(/^(01\d{9}|\+8801\d{9})$/, 'Invalid Bangladeshi phone number. Use 01XXXXXXXXX or +8801XXXXXXXXX.'),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  age: z.coerce.number().min(18, 'You must be at least 18 years old.').max(65, 'You must be at most 65 years old.'),
  lastDonationDate: z.date({ required_error: 'Last donation date is required.' }),
  donationCount: z.coerce.number().min(0, "Donation count can't be negative.").optional().default(0),
});

const translations = {
    en: {
        fullName: 'FULL NAME',
        fullNamePlaceholder: 'e.g. John Doe',
        email: 'Email',
        emailPlaceholder: 'you@example.com',
        phone: 'Phone Number',
        phonePlaceholder: '01XXXXXXXXX',
        bloodGroup: 'Blood Group',
        selectBloodGroup: 'Select blood group',
        age: 'Age',
        agePlaceholder: 'e.g. 25',
        totalDonations: 'Total Donations (Optional)',
        totalDonationsPlaceholder: 'e.g. 5',
        lastDonationDate: 'Last Donation Date',
        pickDate: 'Pick a date',
        password: 'Password',
        passwordPlaceholder: '******',
        registerButton: 'Register as a Donor',
        registeringButton: 'Registering...',
        successTitle: 'Registration Successful!',
        successDescription: 'Welcome, {fullName}! Redirecting to your profile...',
        failTitle: 'Registration Failed',
        emailInUse: 'This email is already in use. Please log in or use a different email.',
        unexpectedError: 'An unexpected error occurred.',
    },
    bn: {
        fullName: 'পুরো নাম',
        fullNamePlaceholder: 'আপনার নাম লিখুন',
        email: 'ইমেইল',
        emailPlaceholder: 'you@example.com',
        phone: 'ফোন নম্বর',
        phonePlaceholder: '01XXXXXXXXX',
        bloodGroup: 'রক্তের গ্রুপ',
        selectBloodGroup: 'রক্তের গ্রুপ নির্বাচন করুন',
        age: 'বয়স',
        agePlaceholder: 'যেমনঃ ২৫',
        totalDonations: 'মোট রক্তদান (ঐচ্ছিক)',
        totalDonationsPlaceholder: 'যেমনঃ ৫',
        lastDonationDate: 'শেষ রক্তদানের তারিখ',
        pickDate: 'একটি তারিখ বাছুন',
        password: 'পাসওয়ার্ড',
        passwordPlaceholder: '******',
        registerButton: 'দাতা হিসেবে নিবন্ধন করুন',
        registeringButton: 'নিবন্ধন করা হচ্ছে...',
        successTitle: 'নিবন্ধন সফল!',
        successDescription: 'স্বাগতম, {fullName}! আপনাকে প্রোফাইলে পাঠানো হচ্ছে...',
        failTitle: 'নিবন্ধন ব্যর্থ হয়েছে',
        emailInUse: 'এই ইমেইলটি 이미 ব্যবহৃত। অনুগ্রহ করে লগইন করুন অথবা অন্য ইমেইল ব্যবহার করুন।',
        unexpectedError: 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।',
    }
}

export function RegisterForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { language } = useLanguage();
  const t = translations[language];
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      bloodGroup: 'A+',
      age: 18,
      donationCount: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      // 1. Create user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // 2. Save all form data in Firestore
      const userDoc = {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        bloodGroup: values.bloodGroup,
        photoURL: `https://placehold.co/150x150.png`, // Default placeholder
        age: values.age,
        gender: 'Other' as const, // Default gender, can be changed in profile
        location: 'Not specified', // Can be updated in profile
        lastDonationDate: format(values.lastDonationDate, 'yyyy-MM-dd'),
        donationCount: values.donationCount,
        message: 'Newly registered user.',
        isAdmin: false, // All new users are not admins by default
      };

      await setDoc(doc(db, "users", user.uid), userDoc);

      toast({
        title: t.successTitle,
        description: t.successDescription.replace('{fullName}', values.fullName),
      });

      // 3. Redirect to My Profile page
      router.push('/profile');

    } catch (error: any) {
      console.error("Registration failed:", error);
      let description = t.unexpectedError;
      if (error.code === 'auth/email-already-in-use') {
        description = t.emailInUse;
      } else {
        description = error.message;
      }
      toast({
        title: t.failTitle,
        description,
        variant: 'destructive',
      });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t.fullName}</FormLabel>
                  <FormControl>
                      <Input placeholder={t.fullNamePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t.email}</FormLabel>
                  <FormControl>
                      <Input type="email" placeholder={t.emailPlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
            />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t.phone}</FormLabel>
                  <FormControl>
                      <Input placeholder={t.phonePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bloodGroup"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t.bloodGroup}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder={t.selectBloodGroup} />
                      </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                      </SelectContent>
                  </Select>
                  <FormMessage />
                  </FormItem>
              )}
            />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField control={form.control} name="age" render={({ field }) => (
              <FormItem>
                  <FormLabel>{t.age}</FormLabel>
                  <FormControl><Input type="number" placeholder={t.agePlaceholder} {...field} /></FormControl>
                  <FormMessage />
              </FormItem>
          )}/>
          <FormField control={form.control} name="donationCount" render={({ field }) => (
            <FormItem>
                <FormLabel>{t.totalDonations}</FormLabel>
                <FormControl><Input type="number" placeholder={t.totalDonationsPlaceholder} {...field} /></FormControl>
                <FormMessage />
            </FormItem>
          )}/>
        </div>
        <FormField control={form.control} name="lastDonationDate" render={({ field }) => (
            <FormItem>
                <FormLabel>{t.lastDonationDate}</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                    <FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarClock className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP") : <span>{t.pickDate}</span>}
                        </Button>
                    </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date("1950-01-01")} initialFocus/></PopoverContent>
                </Popover>
                <FormMessage />
            </FormItem>
        )}/>
         <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.password}</FormLabel>
              <FormControl>
                <Input type="password" placeholder={t.passwordPlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="lg" className="w-full bg-accent hover:bg-accent/90" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin mr-2" /> : <UserPlus className="mr-2" />}
          {isLoading ? t.registeringButton : t.registerButton}
        </Button>
      </form>
    </Form>
  );
}
