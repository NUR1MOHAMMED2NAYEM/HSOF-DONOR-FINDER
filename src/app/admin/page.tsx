
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, Loader2 } from "lucide-react";
import type { Donor } from "@/types";
import { Badge } from "@/components/ui/badge";
import { collection, getDocs } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

export default function AdminPage() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchDonors();
      } else {
        setIsLoading(false); // Not logged in, stop loading
      }
    });

    async function fetchDonors() {
      setIsLoading(true);
      try {
        const usersCollection = collection(db, "users");
        const querySnapshot = await getDocs(usersCollection);
        
        const fetchedDonors = querySnapshot.docs.map(doc => {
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
        setDonors(fetchedDonors);
      } catch (error) {
        console.error("Failed to fetch donors:", error);
      } finally {
        setIsLoading(false);
      }
    }

    return () => unsubscribe();
  }, []);

  return (
    <div className="container py-12 md:py-16">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-3xl font-bold font-headline text-primary">
            <Shield />
            Admin Panel
          </CardTitle>
          <CardDescription>
            Manage donor information and application settings. (Visible to Admins only)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="ml-4 text-muted-foreground">Loading donors...</p>
            </div>
          ) : !user ? (
            <div className="text-center text-muted-foreground py-10">
              <p>Please log in to view the admin panel.</p>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold mb-4">All Registered Donors ({donors.length})</h2>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Full Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Blood Group</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {donors.map((donor) => (
                      <TableRow key={donor.id}>
                        <TableCell className="font-medium">{donor.fullName}</TableCell>
                        <TableCell>{donor.email}</TableCell>
                        <TableCell>
                          <Badge variant="destructive">{donor.bloodGroup}</Badge>
                        </TableCell>
                        <TableCell>{donor.location}</TableCell>
                        <TableCell>{donor.phone}</TableCell>
                        <TableCell>
                          {donor.isAdmin && (
                            <Badge variant="default">Admin</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
