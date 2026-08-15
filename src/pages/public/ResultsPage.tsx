/**
 * SoftDows EduWeb - Public Examination Results Hub
 * Handles /results, /results/public-examination, /results/internal-examination.
 */

import React from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useRouter, RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { Award, CheckCircle, ExternalLink, ChevronRight, FileText } from 'lucide-react';

export const ResultsPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath } = useRouter();

  const instName = localize(institution.nameBangla, institution.nameEnglish);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title={language === 'bn' ? 'পরীক্ষার ফলাফল ও মেধা তালিকা' : 'Examination Results & Achievements'}
        description={`${instName} এর বিগত বছরের পাবলিক পরীক্ষা (এসএসসি/এইচএসসি) ও অভ্যন্তরীণ পরীক্ষার ফলাফল ও মেধা পরিসংখ্যান।`}
        canonicalPath="/results"
      />
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-800 to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 text-xs px-3 py-1 rounded-full font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span>{t('results')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'পরীক্ষার ফলাফল ও সাফল্য' : 'Examination Results & Academic Achievements'}
          </h1>
          <p className="text-sm sm:text-base text-amber-100/90 font-light">
            {language === 'bn'
              ? 'পাবলিক পরীক্ষা (এসএসসি/এইচএসসি) ও অভ্যন্তরীণ সাময়িক পরীক্ষার ফলাফল।'
              : 'Public board examinations and internal terminal exam results archive.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Public Exam Performance Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              <span>{language === 'bn' ? 'বিগত বছরের এসএসসি ফলাফল পরিসংখ্যান' : 'Past SSC Examination Statistics'}</span>
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                    <th className="p-3 border-r border-slate-200">{language === 'bn' ? 'পরীক্ষার সন' : 'Exam Year'}</th>
                    <th className="p-3 border-r border-slate-200">{language === 'bn' ? 'মোট পরীক্ষার্থী' : 'Total Appeared'}</th>
                    <th className="p-3 border-r border-slate-200">{language === 'bn' ? 'উত্তীর্ণ' : 'Passed'}</th>
                    <th className="p-3 border-r border-slate-200">GPA 5.00</th>
                    <th className="p-3">{language === 'bn' ? 'পাসের হার' : 'Pass Rate'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700 font-mono text-xs sm:text-sm">
                  {[
                    { year: '2025', appeared: '240', passed: '238', gpa5: '85', rate: '99.16%' },
                    { year: '2024', appeared: '225', passed: '224', gpa5: '78', rate: '99.55%' },
                    { year: '2023', appeared: '210', passed: '208', gpa5: '69', rate: '99.04%' },
                  ].map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900 border-r border-slate-200">{formatLocalizedNumber(row.year, language)}</td>
                      <td className="p-3 border-r border-slate-200">{formatLocalizedNumber(row.appeared, language)}</td>
                      <td className="p-3 border-r border-slate-200 text-emerald-700 font-bold">{formatLocalizedNumber(row.passed, language)}</td>
                      <td className="p-3 border-r border-slate-200 text-amber-700 font-bold">{formatLocalizedNumber(row.gpa5, language)}</td>
                      <td className="p-3 font-bold text-emerald-800">{formatLocalizedNumber(row.rate, language)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Help Links */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-emerald-700" />
              <span>{language === 'bn' ? 'শিক্ষা বোর্ড ফলাফল পোর্টাল' : 'Official Board Results'}</span>
            </h3>
            <p className="text-xs text-slate-600">
              {language === 'bn'
                ? 'জাতীয় শিক্ষা বোর্ডের অফিসিয়াল ওয়েবসাইট থেকে সরাসরি রোল ও রেজিস্ট্রেশন দিয়ে ফলাফল দেখুন।'
                : 'Check individual SSC/HSC public results with roll and registration.'}
            </p>
            <a
              href="http://www.educationboardresults.gov.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900"
            >
              <span>educationboardresults.gov.bd</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
