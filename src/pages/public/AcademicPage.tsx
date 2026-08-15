/**
 * SoftDows EduWeb - Public Academic Information Hub
 * Handles /academic, /academic/classes, /academic/subjects, /academic/routine, /academic/syllabus, /academic/calendar, /academic/holidays.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useRouter, RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { BookOpen, Calendar, Clock, Download, ChevronRight, FileText } from 'lucide-react';

export const AcademicPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath } = useRouter();

  const cleanPath = currentPath.replace(/\/+$/, '') || '/academic';
  const instName = localize(institution.nameBangla, institution.nameEnglish);

  const subPages = [
    { path: '/academic', label: language === 'bn' ? 'একাডেমিক সারসংক্ষেপ' : 'Academic Overview' },
    { path: '/academic/classes', label: language === 'bn' ? 'শ্রেণী ও শাখাসমূহ' : 'Classes & Sections' },
    { path: '/academic/subjects', label: language === 'bn' ? 'বিষয় ও পাঠ্যক্রম' : 'Subjects & Curriculum' },
    { path: '/academic/routine', label: language === 'bn' ? 'ক্লাস রুটিন' : 'Class Routine' },
    { path: '/academic/syllabus', label: language === 'bn' ? 'সিলেবাস ও পাঠ পরিকল্পনা' : 'Syllabus Downloads' },
    { path: '/academic/calendar', label: language === 'bn' ? 'একাডেমিক ক্যালেন্ডার' : 'Academic Calendar' },
    { path: '/academic/holidays', label: language === 'bn' ? 'বার্ষিক ছুটির তালিকা' : 'Holiday List' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title={language === 'bn' ? 'একাডেমিক তথ্য ও পাঠ্যক্রম' : 'Academic Information & Curriculum'}
        description={`${instName} এর পাঠ্যক্রম, শ্রেণী ও শাখা, ক্লাস রুটিন, বার্ষিক সিলেবাস ও একাডেমিক ক্যালেন্ডার।`}
        canonicalPath={cleanPath}
      />
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-800 to-emerald-950 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-300 text-xs px-3 py-1 rounded-full font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('academic')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'একাডেমিক তথ্য ও পাঠ্যক্রম' : 'Academic Information & Curriculum'}
          </h1>
          <p className="text-sm sm:text-base text-teal-100/90 font-light">
            {language === 'bn'
              ? 'ক্লাস রুটিন, বার্ষিক সিলেবাস, ছুটির তালিকা ও পাঠ পরিকল্পনা।'
              : 'Class timetables, annual syllabus, holiday schedules, and academic curriculum.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Submenu Navigation */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs sticky top-24 space-y-2">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 pb-2 border-b border-slate-100">
              {language === 'bn' ? 'একাডেমিক সূচি' : 'Academic Menu'}
            </h2>
            <ul className="space-y-1">
              {subPages.map((sub, idx) => {
                const active = currentPath === sub.path || (sub.path === '/academic' && currentPath === '/academic/');
                return (
                  <li key={idx}>
                    <RouterLink
                      to={sub.path}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-teal-50 text-teal-900 border-l-4 border-teal-600'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-teal-800'
                      }`}
                    >
                      <span>{sub.label}</span>
                      <ChevronRight className={`w-4 h-4 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                    </RouterLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          {currentPath === '/academic/holidays' ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">
                {language === 'bn' ? '২০২৬ শিক্ষাবর্ষের বার্ষিক ছুটির তালিকা' : 'Annual Academic Holiday List 2026'}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                      <th className="p-3 border-r border-slate-200">{language === 'bn' ? 'ছুটির উপলক্ষ' : 'Occasion'}</th>
                      <th className="p-3 border-r border-slate-200">{language === 'bn' ? 'তারিখ' : 'Date Range'}</th>
                      <th className="p-3 border-r border-slate-200">{language === 'bn' ? 'দিনের সংখ্যা' : 'Days'}</th>
                      <th className="p-3">{language === 'bn' ? 'ধরন' : 'Type'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700">
                    {[
                      { name: language === 'bn' ? 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস' : 'Martyrs Day', date: '২১ ফেব্রুয়ারি', days: '১ দিন', type: 'জাতীয়' },
                      { name: language === 'bn' ? 'পবিত্র শব-ই-বরাত' : 'Shab-e-Barat', date: '২৫ ফেব্রুয়ারি', days: '১ দিন', type: 'ধর্মীয়' },
                      { name: language === 'bn' ? 'জাতির পিতা বঙ্গবন্ধু শেখ মুজিবুর রহমানের জন্মদিবস' : 'Bangabandhu Birthday', date: '১৭ মার্চ', days: '১ দিন', type: 'জাতীয়' },
                      { name: language === 'bn' ? 'পবিত্র রমজান, শব-ই-কদর ও পবিত্র ঈদুল ফিতর' : 'Ramadan & Eid-ul-Fitr', date: '২২ মার্চ - ১২ এপ্রিল', days: '২২ দিন', type: 'ধর্মীয়' },
                      { name: language === 'bn' ? 'বাংলা নববর্ষ (পহেলা বৈশাখ)' : 'Bengali New Year', date: '১৪ এপ্রিল', days: '১ দিন', type: 'জাতীয়' },
                      { name: language === 'bn' ? 'পবিত্র ঈদুল আজহা ও গ্রীষ্মকালীন অবকাশ' : 'Eid-ul-Azha & Summer Break', date: '১৫ মে - ৫ জুন', days: '২২ দিন', type: 'সাধারণ' },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="p-3 font-semibold border-r border-slate-200 text-slate-900">{row.name}</td>
                        <td className="p-3 border-r border-slate-200 font-mono text-xs">{row.date}</td>
                        <td className="p-3 border-r border-slate-200">{row.days}</td>
                        <td className="p-3">
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-medium">{row.type}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : currentPath === '/academic/routine' || currentPath === '/academic/syllabus' ? (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900">
                {currentPath.includes('routine')
                  ? language === 'bn' ? 'শ্রেণীভিত্তিক ক্লাস রুটিন ডাউনলোড' : 'Class Routine Downloads'
                  : language === 'bn' ? 'সিলেবাস ও বার্ষিক পাঠ পরিকল্পনা' : 'Syllabus & Lesson Plans'}
              </h2>
              <div className="space-y-3">
                {[
                  { title: language === 'bn' ? '৬ষ্ঠ শ্রেণীর ক্লাস রুটিন - ২০২৬' : 'Class 6 Routine 2026', size: '1.2 MB', ext: 'PDF' },
                  { title: language === 'bn' ? '৭ম শ্রেণীর ক্লাস রুটিন - ২০২৬' : 'Class 7 Routine 2026', size: '1.1 MB', ext: 'PDF' },
                  { title: language === 'bn' ? '৮ম শ্রেণীর ক্লাস রুটিন - ২০২৬' : 'Class 8 Routine 2026', size: '1.3 MB', ext: 'PDF' },
                  { title: language === 'bn' ? '৯ম ও ১০ম শ্রেণীর ক্লাস রুটিন (বিজ্ঞান/মানবিক/ব্যবসায়)' : 'Class 9-10 Routine (Science/Arts/Commerce)', size: '1.8 MB', ext: 'PDF' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:bg-teal-50/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-rose-100 text-rose-700 rounded-lg font-bold text-xs font-mono">
                        {item.ext}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                        <p className="text-xs text-slate-500 font-mono">{item.size}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => alert(`Downloading: ${item.title}`)}
                      className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t('download')}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900">
                {language === 'bn' ? 'শ্রেণী কাঠামো ও পাঠ্যক্রম' : 'Class Structure & Curriculum'}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {language === 'bn'
                  ? 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) কর্তৃক প্রণীত আধুনিক ও বিজ্ঞানসম্মত শিক্ষাক্রমের আলোকে আমাদের প্রতিষ্ঠানে ৬ষ্ঠ থেকে দ্বাদশ শ্রেণী পর্যন্ত পাঠদান পরিচালিত হয়।'
                  : 'Classes from Grade 6 to Grade 12 are conducted adhering to the modern, competency-based national curriculum formulated by NCTB.'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <h3 className="text-sm font-bold text-emerald-900">
                    {language === 'bn' ? 'মাধ্যমিক স্তর (৬ষ্ঠ - ১০ম শ্রেণী)' : 'Secondary Level (Grades 6-10)'}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {language === 'bn'
                      ? 'নতুন জাতীয় শিক্ষাক্রম অনুসারে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখার সমন্বয়ে শিক্ষা প্রদান।'
                      : 'Science, Humanities, and Business Studies streams under national curriculum.'}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <h3 className="text-sm font-bold text-emerald-900">
                    {language === 'bn' ? 'উচ্চ মাধ্যমিক স্তর (একাদশ - দ্বাদশ)' : 'Higher Secondary Level (XI-XII)'}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {language === 'bn'
                      ? 'বিজ্ঞান, ব্যবসায় শিক্ষা ও মানবিক বিভাগে সুসজ্জিত ল্যাব ও প্রজেক্টর ক্লাসরুমের মাধ্যমে বিশেষায়িত পাঠদান।'
                      : 'Specialized coaching with fully equipped practical laboratories.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
