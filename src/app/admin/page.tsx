import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield } from "lucide-react";
import type { Donor } from "@/types";
import { getDonors } from "@/lib/data";
import { Badge } from "@/components/ui/badge";

export default async function AdminPage() {
  const donors = await getDonors();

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
        </CardContent>
      </Card>
    </div>
  );
}
