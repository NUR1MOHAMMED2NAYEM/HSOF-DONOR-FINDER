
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

const formSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().email('Invalid email address.'),
  phone: z.string().regex(/^(01\d{9}|\+8801\d{9})$/, 'Invalid Bangladeshi phone number. Use 01XXXXXXXXX or +8801XXXXXXXXX.'),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  profilePic: z.any().refine(file => file?.[0], "Profile picture is required."),
  age: z.coerce.number().min(18, 'You must be at least 18 years old.').max(65, 'You must be at most 65 years old.'),
  lastDonationDate: z.date({ required_error: 'Last donation date is required.' }),
  donationCount: z.coerce.number().min(0, "Donation count can't be negative.").optional().default(0),
  adminCode: z.string().optional(),
});

// This is a secret code. In a real production app, this should be an environment variable.
const SECRET_ADMIN_CODE = "MAKE_ME_ADMIN_123";

export function RegisterForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      bloodGroup: 'A+',
      profilePic: undefined,
      age: 18,
      donationCount: 0,
      adminCode: '',
    },
  });

  const uploadToCloudinary = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'blood_donor_upload');

    try {
      const response = await fetch('https://api.cloudinary.com/v1_1/dnl9imqy5/image/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Image upload failed');
      }
      
      const data = await response.json();
      return data.secure_url;
    } catch (error: any) {
       toast({ title: 'Upload Failed', description: error.message, variant: 'destructive' });
       return null;
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      // 1. Upload profile picture to Cloudinary
      const profilePicFile = values.profilePic[0];
      const photoURL = await uploadToCloudinary(profilePicFile);

      if (!photoURL) {
        throw new Error("Could not upload profile picture.");
      }

      // 2. Create user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // 3. Save all form data (with Cloudinary URL) in Firestore
      const userDoc = {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        bloodGroup: values.bloodGroup,
        photoURL: photoURL,
        age: values.age,
        gender: 'Other' as const, // Default gender, can be changed in profile
        location: 'Not specified', // Can be updated in profile
        lastDonationDate: format(values.lastDonationDate, 'yyyy-MM-dd'),
        donationCount: values.donationCount,
        message: 'Newly registered user.',
        isAdmin: values.adminCode === SECRET_ADMIN_CODE,
      };

      await setDoc(doc(db, "users", user.uid), userDoc);

      toast({
        title: 'Registration Successful!',
        description: `Welcome, ${values.fullName}! Redirecting to your profile...`,
      });

      // 4. Redirect to My Profile page
      router.push('/profile');

    } catch (error: any) {
      console.error("Registration failed:", error);
      let description = 'An unexpected error occurred.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'This email is already in use. Please log in or use a different email.';
      } else {
        description = error.message;
      }
      toast({
        title: 'Registration Failed',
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
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                      <Input placeholder="NAME" {...field} />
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
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                      <Input type="email" placeholder="you@example.com" {...field} />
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
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                      <Input placeholder="01XXXXXXXXX" {...field} />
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
                  <FormLabel>Blood Group</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder="Select blood group" />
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
                  <FormLabel>Age</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g. 25" {...field} /></FormControl>
                  <FormMessage />
              </FormItem>
          )}/>
          <FormField control={form.control} name="donationCount" render={({ field }) => (
            <FormItem>
                <FormLabel>Total Donations</FormLabel>
                <FormControl><Input type="number" placeholder="e.g. 5" {...field} /></FormControl>
                <FormMessage />
            </FormItem>
          )}/>
        </div>
        <FormField control={form.control} name="lastDonationDate" render={({ field }) => (
            <FormItem>
                <FormLabel>Last Donation Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                    <FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarClock className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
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
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="******" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="profilePic"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Profile Picture</FormLabel>
              <FormControl>
                <Input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => field.onChange(e.target.files)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="adminCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Admin Code (Optional)</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Enter secret code to become an admin" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="lg" className="w-full bg-accent hover:bg-accent/90" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin mr-2" /> : <UserPlus className="mr-2" />}
          {isLoading ? 'Registering...' : 'Register as a Donor'}
        </Button>
      </form>
    </Form>
  );
}
