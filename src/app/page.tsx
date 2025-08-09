import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Droplets, HeartHandshake, Search, UserPlus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-primary/10">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none text-primary font-headline">
                    Connect. Donate. Save Lives.
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Lifeline Connect is a bridge between voluntary blood donors
                    and those in urgent need. Join our community and be a hero
                    today.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg" className="bg-accent hover:bg-accent/90">
                    <Link href="/find-donor">Find a Donor</Link>
                  </Button>
                  <Button asChild size="lg" variant="secondary">
                    <Link href="/register">Become a Donor</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://placehold.co/600x400.png"
                width="600"
                height="400"
                alt="Hero"
                data-ai-hint="blood donation hands"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square"
              />
            </div>
          </div>
        </section>

        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                  How It Works
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  A Simple Path to Saving Lives
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Our process is designed to be straightforward, secure, and
                  efficient, connecting donors and recipients with ease.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:gap-16 mt-12">
              <div className="grid gap-1 text-center">
                <UserPlus className="h-12 w-12 mx-auto text-primary" />
                <h3 className="text-lg font-bold">Register as a Donor</h3>
                <p className="text-sm text-muted-foreground">
                  Create a profile with your details. Your information is secure
                  and only shared with logged-in users seeking help.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <Search className="h-12 w-12 mx-auto text-primary" />
                <h3 className="text-lg font-bold">Find a Match</h3>
                <p className="text-sm text-muted-foreground">
                  Search our database for donors by blood group and location.
                  Get connected instantly in times of need.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <HeartHandshake className="h-12 w-12 mx-auto text-primary" />
                <h3 className="text-lg font-bold">Save a Life</h3>
                <p className="text-sm text-muted-foreground">
                  Coordinate with the recipient and make a life-saving
                  donation. Your contribution is a gift of life.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-primary/10">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
                The Gift of Blood is a Gift of Life
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Did you know? A single donation can save up to three lives.
                Learn more about the impact you can make.
              </p>
            </div>
            <div className="mx-auto w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="text-primary" /> Every 2 Seconds
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Someone in the U.S. needs blood.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>4.5 Million</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Americans would die each year without life-saving blood transfusions.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>1 Pint</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>From a donation can save up to 3 lives.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
