
'use client';

import { useState, useMemo } from 'react';
import type { Donor } from '@/types';
import { DonorCard } from './donor-card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

interface DonorListProps {
  initialDonors: Donor[];
}

const translations = {
  en: {
    title: 'Find a Blood Donor',
    description: 'Search for available donors by blood group and location. Your search for a hero starts here.',
    locationLabel: 'Location (City, State)',
    locationPlaceholder: 'e.g., New York, NY',
    bloodGroupLabel: 'Blood Group',
    allBloodGroups: 'All Blood Groups',
    noDonorsFound: 'No donors found matching your criteria.'
  },
  bn: {
    title: 'রক্তদাতা খুঁজুন',
    description: 'রক্তের গ্রুপ এবং অবস্থান দ্বারা উপলব্ধ দাতাদের জন্য অনুসন্ধান করুন। একজন নায়কের জন্য আপনার অনুসন্ধান এখানেই শুরু হয়।',
    locationLabel: 'অবস্থান (শহর, রাজ্য)',
    locationPlaceholder: 'যেমন, ঢাকা',
    bloodGroupLabel: 'রক্তের গ্রুপ',
    allBloodGroups: 'সব রক্তের গ্রুপ',
    noDonorsFound: 'আপনার মানদণ্ডের সাথে মেলে এমন কোন দাতা পাওয়া যায়নি।'
  }
}

export function DonorList({ initialDonors }: DonorListProps) {
  const [locationQuery, setLocationQuery] = useState('');
  const [bloodGroup, setBloodGroup] = useState('all');
  const { language } = useLanguage();
  const t = translations[language];

  const filteredDonors = useMemo(() => {
    return initialDonors.filter(donor => {
      const locationMatch = donor.location.toLowerCase().includes(locationQuery.toLowerCase());
      const bloodGroupMatch = bloodGroup === 'all' || donor.bloodGroup === bloodGroup;
      return locationMatch && bloodGroupMatch;
    });
  }, [initialDonors, locationQuery, bloodGroup]);

  return (
    <div>
      <div className="mb-8 p-6 bg-primary/5 rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-foreground mb-2">{t.locationLabel}</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="location"
                placeholder={t.locationPlaceholder}
                value={locationQuery}
                onChange={e => setLocationQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="blood-group" className="block text-sm font-medium text-foreground mb-2">{t.bloodGroupLabel}</label>
            <Select onValueChange={setBloodGroup} value={bloodGroup}>
              <SelectTrigger id="blood-group">
                <SelectValue placeholder={t.allBloodGroups} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.allBloodGroups}</SelectItem>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                  <SelectItem key={group} value={group}>{group}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {filteredDonors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDonors.map(donor => (
            <DonorCard key={donor.id} donor={donor} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-lg text-muted-foreground">{t.noDonorsFound}</p>
        </div>
      )}
    </div>
  );
}
