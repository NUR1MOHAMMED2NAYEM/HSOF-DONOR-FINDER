
import { DonorList } from "@/components/donor-list";
import { getDonors } from "@/lib/data";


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
