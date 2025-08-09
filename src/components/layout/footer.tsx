
'use client';

import { useLanguage } from '@/context/language-context';

const translations = {
  en: {
    copyright: `© ${new Date().getFullYear()} Lifeline Connect. All rights reserved.`,
  },
  bn: {
    copyright: `© ${new Date().getFullYear()} লাইফলাইন কানেক্ট। সর্বস্বত্ব সংরক্ষিত।`,
  },
};

export const Footer = () => {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <footer className="w-full border-t bg-background">
      <div className="container flex items-center justify-center py-4">
        <p className="text-sm text-muted-foreground">
          {t.copyright}
        </p>
      </div>
    </footer>
  );
};
