import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Droplets, LogIn } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';

export const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            <Droplets className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block font-headline">
              Lifeline Connect
            </span>
          </Link>
        </div>
        <nav className="hidden items-center space-x-4 lg:flex lg:space-x-6">
          <Link
            href="/find-donor"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Find Donor
          </Link>
          <Link
            href="/register"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Become a Donor
          </Link>
          <Link
            href="/profile"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Profile
          </Link>
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <ThemeToggle />
          <Button asChild variant="secondary">
            <Link href="/login">
              <LogIn className="mr-2 h-4 w-4" />
              Login
            </Link>
          </Button>
          <Button asChild className="bg-accent hover:bg-accent/90">
             <Link href="/register">Register</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
