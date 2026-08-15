/**
 * SoftDows EduWeb - Public 404 Not Found Page
 * Accessible error destination with dynamic search, quick shortcuts, and noindex SEO directives.
 */

import React, { useState } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { useInstitution } from '@/src/context/InstitutionContext';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import {
  FileQuestion,
  Home,
  Search,
  BookOpen,
  Users,
  FileText,
  Mail,
  Compass,
  ArrowRight,
} from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const { language, t, localize } = useLanguage();
  const { institution } = useInstitution();
  const { navigate } = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const instName = localize(institution.nameBangla, institution.nameEnglish);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const quickLinks = [
    { to: '/', labelBn: 'মূল পাতা (হোম)', labelEn: 'Home Page', icon: Home },
    { to: '/about', labelBn: 'প্রতিষ্ঠান পরিচিতি', labelEn: 'About Us', icon: BookOpen },
    { to: '/notices', labelBn: 'নোটিশ বোর্ড', labelEn: 'Notice Board', icon: FileText },
    { to: '/teachers', labelBn: 'শিক্ষকমণ্ডলী', labelEn: 'Teachers', icon: Users },
    { to: '/contact', labelBn: 'যোগাযোগ', labelEn: 'Contact Us', icon: Mail },
    { to: '/sitemap', labelBn: 'সাইটম্যাপ', labelEn: 'Sitemap', icon: Compass },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center space-y-8">
      <SEOHead
        title={language === 'bn' ? '৪০৪ - পৃষ্ঠাটি খুঁজে পাওয়া যায়নি' : '404 - Page Not Found'}
        description="The requested page could not be found."
        noIndex={true}
      />

      {/* Icon and Code */}
      <div className="space-y-4">
        <div className="w-20 h-20 bg-rose-50 border border-rose-200 text-rose-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
          <FileQuestion className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-4xl sm:text-6xl font-black text-slate-900 font-mono tracking-tight block">
            404
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
            {language === 'bn' ? 'পৃষ্ঠাটি খুঁজে পাওয়া যায়নি' : 'Page Not Found'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            {language === 'bn'
              ? 'আপনি যে পাতাটিতে প্রবেশের চেষ্টা করছেন তা সরানো হয়েছে, নাম পরিবর্তন করা হয়েছে অথবা লিঙ্কটি ভুল।'
              : 'The page you are looking for might have been moved, renamed, or is temporarily unavailable.'}
          </p>
        </div>
      </div>

      {/* Quick Search */}
      <form onSubmit={handleSearchSubmit} className="max-w-md mx-auto relative">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={language === 'bn' ? 'কাঙ্ক্ষিত তথ্য অনুসন্ধান করুন...' : 'Search for pages, notices, results...'}
          className="w-full pl-10 pr-24 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm shadow-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
        />
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
        <button
          type="submit"
          className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
        >
          {language === 'bn' ? 'খুঁজুন' : 'Search'}
        </button>
      </form>

      {/* Suggested Quick Shortcuts */}
      <div className="space-y-3 pt-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {language === 'bn' ? 'প্রয়োজনীয় লিংকসমূহ' : 'Popular Destinations'}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {quickLinks.map((link, idx) => {
            const Icon = link.icon;
            return (
              <RouterLink
                key={idx}
                to={link.to}
                className="flex items-center gap-2 p-3 bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-800 transition-all shadow-2xs group"
              >
                <Icon className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                <span className="truncate">{localize(link.labelBn, link.labelEn)}</span>
              </RouterLink>
            );
          })}
        </div>
      </div>
    </div>
  );
};
