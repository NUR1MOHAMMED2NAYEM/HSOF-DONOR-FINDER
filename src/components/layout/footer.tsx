
'use client';

import { useLanguage } from '@/context/language-context';

export const Footer = () => {
  return (
    <footer className="w-full border-t bg-background">
      <div className="container flex items-center justify-center py-4">
        <p className="text-sm text-muted-foreground">
          © ${new Date().getFullYear()} HSOF BLOOD DONOR & FINDER. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
