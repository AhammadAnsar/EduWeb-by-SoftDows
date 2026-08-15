/**
 * SoftDows EduWeb - Public Downloads Repository Hub
 * Handles /downloads with category filters, format badges, and instant downloading.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { formatLocalizedDate, formatFileSize } from '@/src/lib/utils/formatters';
import { DownloadDocument, DownloadCategory } from '@/src/types';
import { Download, FileText, Search, Filter } from 'lucide-react';

export const DownloadsPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const [downloads, setDownloads] = useState<DownloadDocument[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    InstitutionService.getDownloads().then((list) => {
      if (isMounted) {
        setDownloads(list);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = ['All', 'Admission', 'Syllabus', 'Routine', 'Form', 'Result', 'Prospectus'];

  const filtered = downloads.filter((d) => {
    const matchCat = selectedCat === 'All' || d.category === selectedCat;
    const matchSearch =
      searchQuery === '' ||
      d.titleBangla.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.titleEnglish.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title={language === 'bn' ? 'ডাউনলোড ও ফর্ম সেন্টার' : 'Downloads & Forms Center'}
        description={`${localize(institution.nameBangla, institution.nameEnglish)} এর যাবতীয় ভর্তি ফরম, সিলেবাস, রুটিন ও প্রাতিষ্ঠানিক পিডিএফ ডকুমেন্টস ডাউনলোড।`}
        canonicalPath="/downloads"
      />
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-300 text-xs px-3 py-1 rounded-full font-semibold">
            <Download className="w-3.5 h-3.5" />
            <span>{t('downloads')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'ডাউনলোড ও ফর্ম সেন্টার' : 'Downloads & Forms Center'}
          </h1>
          <p className="text-sm sm:text-base text-teal-100/90 font-light">
            {language === 'bn'
              ? 'ভর্তি আবেদন ফরম, একাডেমিক রুটিন, সিলেবাস এবং প্রসপেক্টাস সরাসরি ডাউনলোড করুন।'
              : 'Download admission forms, syllabus, routine, results, and official PDF publications.'}
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 flex-wrap w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedCat === cat
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'bn' ? 'ফাইল খুঁজুন...' : 'Search files...'}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Downloads List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-2">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">{t('noDataFound')}</h3>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden divide-y divide-slate-100">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-emerald-50/40 transition-colors"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {doc.category}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {formatLocalizedDate(doc.publishDate, language)}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {localize(doc.titleBangla, doc.titleEnglish)}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {doc.fileFormat.toUpperCase()} • {formatFileSize(doc.fileSizeBytes, language)}
                </p>
              </div>

              <a
                href={doc.fileUrl}
                download={doc.fileName}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 flex items-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('download')}</span>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
