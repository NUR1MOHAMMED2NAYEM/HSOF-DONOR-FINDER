
import { DonorList } from "@/components/donor-list";
import type { Donor } from "@/types";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

// This is a server component, so we can fetch data here
async function getDonors(): Promise<Donor[]> {
  const usersCollection = collection(db, "users");
  const querySnapshot = await getDocs(usersCollection);
  
  const donors = querySnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      fullName: data.fullName || '',
      age: data.age || 0,
      gender: data.gender || 'Other',
      bloodGroup: data.bloodGroup || 'A+',
      phone: data.phone || '',
      email: data.email || '',
      location: data.location || '',
      lastDonationDate: data.lastDonationDate || '',
      message: data.message || '',
      photoURL: data.photoURL || '',
    } as Donor;
  });

  return donors;
}

export default async function FindDonorPage() {
  const donors = await getDonors();

  return (
    <div className="container py-12 md:py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline text-primary">
          Find a Blood Donor
        </h1>
        <p className="max-w-2xl mx-auto mt-4 text-muted-foreground md:text-xl">
          Search for available donors by blood group and location. Your search for a hero starts here.
        </p>
      </div>
      <DonorList initialDonors={donors} />
    </div>
  );
}
