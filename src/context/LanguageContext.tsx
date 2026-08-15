/**
 * SoftDows EduWeb - Language & Localization Context
 * Provides bilingual state (Bangla / English) and institutional translation dictionary.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { LanguageCode } from '@/src/types';

interface Translations {
  [key: string]: {
    bn: string;
    en: string;
  };
}

export const DICTIONARY: Translations = {
  // Navigation & General
  home: { bn: 'হোম', en: 'Home' },
  about: { bn: 'পরিচিতি', en: 'About Us' },
  academic: { bn: 'একাডেমিক', en: 'Academic' },
  administration: { bn: 'প্রশাসন', en: 'Administration' },
  notices: { bn: 'নোটিশ বোর্ড', en: 'Notice Board' },
  results: { bn: 'ফলাফল', en: 'Results' },
  gallery: { bn: 'গ্যালারি', en: 'Gallery' },
  downloads: { bn: 'ডাউনলোড', en: 'Downloads' },
  contact: { bn: 'যোগাযোগ', en: 'Contact' },
  search: { bn: 'অনুসন্ধান', en: 'Search' },
  eiin: { bn: 'ইআইআইএন (EIIN):', en: 'EIIN:' },
  estd: { bn: 'স্থাপিত:', en: 'Estd:' },
  instituteCode: { bn: 'প্রতিষ্ঠান কোড:', en: 'Institute Code:' },
  viewAll: { bn: 'সকল দেখুন', en: 'View All' },
  readMore: { bn: 'বিস্তারিত পড়ুন', en: 'Read More' },
  download: { bn: 'ডাউনলোড করুন', en: 'Download' },
  emergencyHotline: { bn: 'জরুরি হেল্পলাইন:', en: 'Emergency Hotline:' },
  adminLogin: { bn: 'এডমিন লগইন', en: 'Admin Portal' },
  logout: { bn: 'লগআউট', en: 'Logout' },
  dashboard: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  latestNotices: { bn: 'সর্বশেষ নোটিশসমূহ', en: 'Latest Notices' },
  urgentNotice: { bn: 'জরুরি ঘোষণা:', en: 'Urgent Announcement:' },
  headMessage: { bn: 'প্রতিষ্ঠান প্রধানের বাণী', en: 'Message from Head of Institution' },
  teachersDirectory: { bn: 'শিক্ষকবৃন্দের তালিকা', en: 'Faculty & Teachers Directory' },
  staffDirectory: { bn: 'কর্মকর্তা ও কর্মচারী বৃন্দ', en: 'Administrative & Support Staff' },
  managementCommittee: { bn: 'ব্যবস্থাপনা / গভর্নিং কমিটি', en: 'Managing Committee' },
  studentStats: { bn: 'শিক্ষার্থী পরিসংখ্যান', en: 'Student Demographics & Statistics' },
  facilities: { bn: 'ক্যাম্পাস ও সুযোগ-সুবিধা', en: 'Campus Infrastructure & Facilities' },
  history: { bn: 'প্রতিষ্ঠানের ইতিহাস ও ঐতিহ্য', en: 'Heritage & Historical Background' },
  missionVision: { bn: 'লক্ষ্য ও উদ্দেশ্য', en: 'Mission, Vision & Core Values' },
  importantLinks: { bn: 'গুরুত্বপূর্ণ লিঙ্কসমূহ', en: 'Important Links & Portals' },
  allRightsReserved: { bn: 'সর্বস্বত্ব সংরক্ষিত', en: 'All Rights Reserved' },
  poweredBy: { bn: 'পরিচালনায়: SoftDows EduWeb', en: 'Powered by SoftDows EduWeb' },
  noDataFound: { bn: 'কোনো তথ্য পাওয়া যায়নি', en: 'No records found' },
  searchPlaceholder: { bn: 'নোটিশ, শিক্ষক, পাতা বা ফাইল খুঁজুন...', en: 'Search notices, teachers, pages or files...' },
  saveChanges: { bn: 'সংরক্ষণ করুন', en: 'Save Changes' },
  cancel: { bn: 'বাতিল', en: 'Cancel' },
  create: { bn: 'নতুন যোগ করুন', en: 'Add New' },
  edit: { bn: 'সম্পাদনা', en: 'Edit' },
  delete: { bn: 'মুছুন', en: 'Delete' },
  status: { bn: 'অবস্থা', en: 'Status' },
  published: { bn: 'প্রকাশিত', en: 'Published' },
  draft: { bn: 'খসড়া', en: 'Draft' },
  archived: { bn: 'সংরক্ষিত', en: 'Archived' },
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  toggleLanguage: () => void;
  t: (key: keyof typeof DICTIONARY | string, fallback?: string) => string;
  localize: (banglaText?: string, englishText?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode; initialLanguage?: LanguageCode }> = ({
  children,
  initialLanguage = 'bn',
}) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('eduweb_preferred_lang');
    return saved === 'en' || saved === 'bn' ? saved : initialLanguage;
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('eduweb_preferred_lang', lang);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'bn' ? 'en' : 'bn');
  };

  const t = (key: string, fallback?: string): string => {
    const entry = DICTIONARY[key];
    if (entry) {
      return entry[language] || entry.bn || fallback || key;
    }
    return fallback || key;
  };

  const localize = (banglaText?: string, englishText?: string): string => {
    if (language === 'bn') {
      return banglaText || englishText || '';
    }
    return englishText || banglaText || '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t, localize }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
