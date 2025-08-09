import { RegisterForm } from "@/components/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <div className="container py-12 md:py-24">
      <div className="mx-auto max-w-2xl">
        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold font-headline text-primary">Become a Lifesaver</CardTitle>
            <CardDescription>
              Fill out the form below to join our community of blood donors. Your information will be kept secure.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RegisterForm />
          </CardContent>
        </Card>
        <p className="text-center text-red-600 font-semibold mt-8">developed by NAYEM</p>
      </div>
    </div>
  );
}
