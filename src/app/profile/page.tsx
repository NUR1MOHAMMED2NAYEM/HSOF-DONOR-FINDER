
'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { User, Edit, Save, Shield, Mail, Lock, LogOut, Camera, Heart, Home, CheckCircle2, XCircle } from 'lucide-react';
import { calculateDonationAge } from '@/ai/flows/calculate-donation-age';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Donor } from '@/types';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, updatePassword, signOut, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { CalendarClock } from 'lucide-react';

const profileFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  age: z.coerce.number().min(18, 'You must be at least 18 years old.').max(65, 'You must be at most 65 years old.'),
  gender: z.enum(['Male', 'Female', 'Other']),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  phone: z.string().regex(/^(01\d{9}|\+8801\d{9})$/, 'Invalid Bangladeshi phone number. Use 01XXXXXXXXX or +8801XXXXXXXXX.'),
  location: z.string().min(2, 'Location is required.'),
  lastDonationDate: z.date({ required_error: 'Last donation date is required.' }),
  message: z.string().max(200, 'Message cannot exceed 200 characters.').optional().default(''),
  donationCount: z.coerce.number().min(0, "Donation count can't be negative."),
});

const passwordFormSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type EligibilityData = {
  isEligible: boolean;
  nextEligibleDate: string;
  formattedDate: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null); // Firebase user object
  const [donorData, setDonorData] = useState<Donor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [eligibility, setEligibility] = useState<EligibilityData | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoggingDonation, setIsLoggingDonation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
        fullName: '',
        age: 18,
        gender: 'Male',
        bloodGroup: 'A+',
        phone: '',
        location: '',
        message: '',
        donationCount: 0,
        lastDonationDate: new Date(),
    }
  });
  
  const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as Omit<Donor, 'id'>;
          const completeDonorData: Donor = { 
            id: currentUser.uid, 
            ...data,
          };
          setDonorData(completeDonorData);
        } else {
           toast({ title: "Error", description: "Could not find your profile data.", variant: "destructive" });
           setIsLoading(false);
        }
      } else {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router, toast]);
  
  useEffect(() => {
    if (donorData) {
        // When donorData is available, reset the form with the new data.
        form.reset({
            ...donorData,
            lastDonationDate: new Date(donorData.lastDonationDate),
            message: donorData.message || '',
            donationCount: donorData.donationCount || 0,
        });

        // Also calculate eligibility
        async function getDonationEligibility() {
            if (donorData?.lastDonationDate) {
              const eligibilityData = await calculateDonationAge({ lastDonationDate: donorData.lastDonationDate });
              setEligibility(eligibilityData);
            }
        }
        getDonationEligibility();
        setIsLoading(false); // Data is loaded and form is reset, stop loading.
    }
  }, [donorData, form]);

  const handleLogDonation = async () => {
    if (!user || !donorData) return;
    setIsLoggingDonation(true);
    try {
        const newDonationCount = (donorData.donationCount || 0) + 1;
        const newLastDonationDate = new Date();

        const userDocRef = doc(db, 'users', user.uid);
        await setDoc(userDocRef, {
            donationCount: newDonationCount,
            lastDonationDate: format(newLastDonationDate, 'yyyy-MM-dd')
        }, { merge: true });

        // Optimistically update local state
        setDonorData(prev => prev ? { 
          ...prev, 
          donationCount: newDonationCount,
          lastDonationDate: format(newLastDonationDate, 'yyyy-MM-dd')
        } : null);

        toast({ 
            title: 'Thank you, Hero!', 
            description: 'Your new donation has been successfully logged.' 
        });

    } catch (error: any) {
        toast({ title: 'Update Failed', description: error.message, variant: 'destructive' });
    } finally {
        setIsLoggingDonation(false);
    }
  };


  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      toast({ title: 'Upload Failed', description: 'Cloudinary configuration is missing.', variant: 'destructive' });
      return;
    }

    setIsUploading(true);
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Image upload failed');
      }
      
      const data = await response.json();
      const photoURL = data.secure_url;
      
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { photoURL }, { merge: true });
      
      setDonorData(prev => prev ? { ...prev, photoURL } : null);
      toast({ title: 'Success!', description: 'Profile picture updated.' });

    } catch (error: any) {
        toast({ title: 'Upload Failed', description: error.message, variant: 'destructive' });
    } finally {
        setIsUploading(false);
    }
  };

  const onProfileSubmit = async (values: z.infer<typeof profileFormSchema>) => {
    if (!user) return;
    setIsLoading(true);
    try {
        const userDocRef = doc(db, 'users', user.uid);
        const updatedData = {
            ...values,
            lastDonationDate: format(values.lastDonationDate, 'yyyy-MM-dd')
        };
        await setDoc(userDocRef, updatedData, { merge: true });
        
        setDonorData(prev => prev ? { ...prev, ...updatedData, lastDonationDate: format(values.lastDonationDate, 'yyyy-MM-dd') } : null);
        
        toast({ title: 'Profile Updated!', description: 'Your information has been saved successfully.' });
        setIsEditing(false);
    } catch(error: any) {
        toast({ title: 'Update Failed', description: error.message, variant: 'destructive' });
    } finally {
        setIsLoading(false);
    }
  };
  
  const onPasswordChange = async (values: z.infer<typeof passwordFormSchema>) => {
    if (!user || !user.email) {
      toast({ title: "Error", description: "You are not logged in properly.", variant: "destructive" });
      return;
    }
    
    try {
      const credential = EmailAuthProvider.credential(user.email, values.currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, values.newPassword);
      toast({ title: 'Password Changed!', description: 'Your password has been updated successfully.' });
      passwordForm.reset();
    } catch (error: any) {
       toast({ title: 'Password Change Failed', description: error.message, variant: 'destructive' });
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    toast({ title: "Logged Out", description: "You have been logged out successfully." });
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="container flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Loading your profile...</p>
      </div>
    );
  }
  
  if (!user || !donorData) {
     return (
        <div className="container py-12 md:py-24">
            <div className="mx-auto max-w-2xl">
                <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold font-headline text-primary">Access Denied</CardTitle>
                    <CardDescription>
                    You must be logged in to view this page.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Authentication Required</AlertTitle>
                    <AlertDescription>
                        Please log in to access your profile. This area is for authenticated users only.
                    </AlertDescription>
                    </Alert>
                    <Button onClick={() => router.push('/login')} className="mt-6 w-full">
                        Go to Login
                    </Button>
                </CardContent>
                </Card>
            </div>
        </div>
     );
  }

  return (
    <div className="container py-12 md:py-16">
      <Button variant="outline" onClick={() => router.push('/')} className="mb-6">
        <Home className="mr-2 h-4 w-4" />
        Back to Home
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Details Card */}
        <div className="lg:col-span-2">
            <Card className="shadow-xl">
            <CardHeader className="flex flex-row justify-between items-center">
                <div>
                    <CardTitle className="flex items-center gap-2 text-3xl font-bold font-headline text-primary">
                        <User /> My Profile
                    </CardTitle>
                    <CardDescription>View and manage your personal details and donation history.</CardDescription>
                </div>
                 <Button onClick={() => setIsEditing(!isEditing)} variant={isEditing ? 'secondary' : 'default'}>
                    {isEditing ? <Save className="mr-2 h-4 w-4" /> : <Edit className="mr-2 h-4 w-4" />}
                    {isEditing ? 'Cancel' : 'Edit Profile'}
                </Button>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onProfileSubmit)} className="space-y-6">
                        <div className="flex items-center gap-6 p-4 border-b">
                            <div className="relative">
                                <Image 
                                    src={donorData.photoURL || `https://placehold.co/120x120.png`} 
                                    alt={donorData.fullName} 
                                    data-ai-hint="profile person" 
                                    width={120} 
                                    height={120} 
                                    className="rounded-full border-4 border-primary/20 shadow-md object-cover" 
                                />
                                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                                <Button 
                                    type="button"
                                    size="icon"
                                    className="absolute bottom-0 right-0 rounded-full"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploading}
                                >
                                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                                </Button>
                            </div>

                            <div className="flex-grow">
                                <FormField control={form.control} name="fullName" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} disabled={!isEditing} className="text-2xl font-bold" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <div className="flex items-center gap-2 text-muted-foreground mt-2">
                                    <Mail className="h-4 w-4" /> <span>{donorData.email}</span>
                                </div>
                            </div>
                        </div>
                        
                        {eligibility && !isEditing && (
                             <div className="p-4">
                                {eligibility.isEligible ? (
                                    <Alert variant="default" className="border-green-500 bg-green-50">
                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                        <AlertTitle className="text-green-700">You are eligible to donate!</AlertTitle>
                                        <AlertDescription className="text-green-600">
                                            Thank you for your willingness to save lives. You can donate blood now.
                                        </AlertDescription>
                                    </Alert>
                                ) : (
                                    <Alert variant="destructive" className="bg-yellow-50 border-yellow-500">
                                        <XCircle className="h-4 w-4 text-yellow-600" />
                                        <AlertTitle className="text-yellow-700">Not currently eligible</AlertTitle>
                                        <AlertDescription className="text-yellow-600">
                                            You can donate again after {eligibility.nextEligibleDate}.
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        )}


                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
                             <FormField control={form.control} name="age" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Age</FormLabel>
                                    <FormControl><Input type="number" {...field} disabled={!isEditing} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="gender" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Gender</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={!isEditing}>
                                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="Male">Male</SelectItem>
                                            <SelectItem value="Female">Female</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="bloodGroup" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Blood Group</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value} disabled={!isEditing}>
                                        <FormControl><SelectTrigger className="font-bold text-red-600"><SelectValue/></SelectTrigger></FormControl>
                                        <SelectContent>
                                             {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                                                <SelectItem key={group} value={group}>{group}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone Number</FormLabel>
                                    <FormControl><Input {...field} disabled={!isEditing} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="location" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Location</FormLabel>
                                    <FormControl><Input {...field} disabled={!isEditing} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="lastDonationDate" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Last Donation Date</FormLabel>
                                     <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")} disabled={!isEditing}>
                                                <CalendarClock className="mr-2 h-4 w-4" />
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date("1950-01-01")} initialFocus/></PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    {eligibility && !isEditing && <p className="text-sm text-muted-foreground pt-2">{eligibility.formattedDate}</p>}
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="donationCount" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Total Donations</FormLabel>
                                    <FormControl><Input type="number" {...field} disabled={!isEditing} /></FormControl>
                                    <FormMessage />
                                    {!isEditing && (
                                        <Button 
                                            type="button" 
                                            className="w-full mt-2" 
                                            variant="outline"
                                            onClick={handleLogDonation}
                                            disabled={isLoggingDonation}
                                        >
                                            {isLoggingDonation ? 
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 
                                                <Heart className="mr-2 h-4 w-4 text-primary" />
                                            }
                                            {isLoggingDonation ? 'Logging...' : 'Log a New Donation'}
                                        </Button>
                                    )}
                                </FormItem>
                            )}/>
                             <div className="md:col-span-2">
                                <FormField control={form.control} name="message" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Short Bio</FormLabel>
                                        <FormControl><Textarea {...field} placeholder="A short bio about yourself..." disabled={!isEditing} rows={3} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                             </div>
                        </div>

                         {isEditing && (
                            <CardFooter>
                               <Button type="submit" className="w-full" size="lg" disabled={form.formState.isSubmitting || isLoading}>
                                 {(form.formState.isSubmitting || isLoading) ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="mr-2 h-4 w-4" />}
                                 {(form.formState.isSubmitting || isLoading) ? 'Saving...' : 'Save Profile'}
                               </Button>
                            </CardFooter>
                        )}
                    </form>
                </Form>
            </CardContent>
            </Card>
        </div>

        {/* Security Card */}
        <div>
            <Card className="shadow-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline text-primary"><Shield /> Security</CardTitle>
                    <CardDescription>Manage your account security settings.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Form {...passwordForm}>
                        <form onSubmit={passwordForm.handleSubmit(onPasswordChange)} className="space-y-4">
                             <FormField control={passwordForm.control} name="currentPassword" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Current Password</FormLabel>
                                    <FormControl><Input type="password" placeholder="******" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={passwordForm.control} name="newPassword" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>New Password</FormLabel>
                                    <FormControl><Input type="password" placeholder="******" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Confirm New Password</FormLabel>
                                    <FormControl><Input type="password" placeholder="******" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <Button type="submit" className="w-full" disabled={passwordForm.formState.isSubmitting}>
                                {passwordForm.formState.isSubmitting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Lock className="mr-2 h-4 w-4"/>}
                                {passwordForm.formState.isSubmitting ? 'Changing...' : 'Change Password'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
                 <CardFooter className="flex-col gap-4">
                    <Button variant="destructive" className="w-full" onClick={handleLogout}><LogOut className="mr-2 h-4 w-4"/>Log Out</Button>
                </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  );
}
