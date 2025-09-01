
export type Donor = {
  id: string;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  phone: string;
  email: string;
  location: string;
  lastDonationDate: string; // YYYY-MM-DD
  message: string;
  photoURL?: string;
  donationCount: number;
  isAdmin?: boolean;
  // Optional fields for processed data
  isUrgent?: boolean;
  donationAge?: string;
};

// This can represent the user data stored in Firestore.
// The 'id' is the Firebase Auth UID.
export type UserProfile = Omit<Donor, 'id'>;
