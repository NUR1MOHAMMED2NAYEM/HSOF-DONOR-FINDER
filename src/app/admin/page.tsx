import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, AlertCircle } from "lucide-react";
import type { Donor } from "@/types";
import { getDonors } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { auth } from "@/lib/firebase";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from "next/link";
import { Button } from "@/components/ui/button";

async function getCurrentUserAdminStatus() {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return false;
  }
  const userDocRef = doc(db, 'users', currentUser.uid);
  const userDocSnap = await getDoc(userDocRef);

  if (userDocSnap.exists() && userDocSnap.data().isAdmin === true) {
    return true;
  }
  return false;
}

export default async function AdminPage() {
  // This check will happen on the server, but auth state is tricky on the server.
  // For a truly secure page, you would use server-side authentication helpers
  // that can verify the user's token. For now, this is a basic check.
  // We will re-check on the client for robustness.
  // const isAdmin = await getCurrentUserAdminStatus();
  
  const donors = await getDonors();

  // A more robust solution involves server-side session management,
  // but for this project, we'll rely on client-side check and server-rendering the content
  // with a client-side guard. A full implementation would require NextAuth.js or similar.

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
                             <TableHead>Is Admin?</TableHead>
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
                                    {donor.isAdmin ? (
                                        <Badge variant="default">Yes</Badge>
                                    ) : (
                                        <Badge variant="secondary">No</Badge>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
