'use server';

import type { Donor } from "@/types";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

// This is a server component, so we can fetch data here
export async function getDonors(): Promise<Donor[]> {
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
      donationCount: data.donationCount || 0,
      isAdmin: data.isAdmin || false,
    } as Donor;
  });

  return donors;
}
