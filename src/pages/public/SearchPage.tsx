/**
 * SoftDows EduWeb - Global Real-Time Search Hub
 * Queries across notices, dynamic pages, teachers, downloads, and events.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { EmptyState } from '@/src/components/shared/EmptyState';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { GlobalSearchResult } from '@/src/types';
import { Search, FileText, Users, Download, ArrowRight, Loader2 } from 'lucide-react';

export const SearchPage: React.FC = () => {
  const { language, t, localize } = useLanguage();
  const { institution } = useInstitution();
  const { currentPath } = useRouter();

  // Extract initial query from URL if /search?q=...
  const urlParamQuery = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('q') || ''
    : '';

  const [queryText, setQueryText] = useState(urlParamQuery);
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!queryText.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    const handler = setTimeout(async () => {
      const q = queryText.toLowerCase();
      const [notices, teachers, downloads, pages] = await Promise.all([
        InstitutionService.getNotices('published'),
        InstitutionService.getTeachers(),
        InstitutionService.getDownloads(),
        InstitutionService.getPages(),
      ]);

      const found: GlobalSearchResult[] = [];

      // Search notices
      notices.forEach((n) => {
        if (
          n.titleBangla.toLowerCase().includes(q) ||
          n.titleEnglish.toLowerCase().includes(q) ||
          n.summaryBangla.toLowerCase().includes(q)
        ) {
          found.push({
            id: n.id,
            title: localize(n.titleBangla, n.titleEnglish),
            type: 'notice',
            url: `/notices/${n.slug}`,
            category: n.category,
            snippet: localize(n.summaryBangla, n.summaryEnglish),
          });
        }
      });

      // Search pages
      pages.forEach((p) => {
        if (
          p.titleBangla.toLowerCase().includes(q) ||
          p.titleEnglish.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
        ) {
          found.push({
            id: p.id,
            title: localize(p.titleBangla, p.titleEnglish),
            type: 'page',
            url: `/pages/${p.slug}`,
            category: p.category,
            snippet: localize(p.subtitleBangla || '', p.subtitleEnglish || ''),
          });
        }
      });

      // Search teachers
      teachers.forEach((tProfile) => {
        if (
          tProfile.nameBangla.toLowerCase().includes(q) ||
          tProfile.nameEnglish.toLowerCase().includes(q) ||
          tProfile.subjectBangla.toLowerCase().includes(q) ||
          tProfile.department.toLowerCase().includes(q)
        ) {
          found.push({
            id: tProfile.id,
            title: localize(tProfile.nameBangla, tProfile.nameEnglish),
            type: 'teacher',
            url: `/administration/teachers`,
            category: tProfile.department,
            snippet: `${localize(tProfile.designationBangla, tProfile.designationEnglish)} • ${tProfile.subjectBangla}`,
          });
        }
      });

      // Search downloads
      downloads.forEach((d) => {
        if (d.titleBangla.toLowerCase().includes(q) || d.titleEnglish.toLowerCase().includes(q)) {
          found.push({
            id: d.id,
            title: localize(d.titleBangla, d.titleEnglish),
            type: 'download',
            url: `/downloads`,
            category: d.category,
            snippet: `${d.fileFormat.toUpperCase()}`,
          });
        }
      });

      setResults(found);
      setIsSearching(false);
    }, 200);

    return () => clearTimeout(handler);
  }, [queryText, localize]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <SEOHead
        title={language === 'bn' ? 'অনুসন্ধান পোর্টাল' : 'Search Portal'}
        description="Search institutional notices, faculty directory, pages, and download files."
        canonicalPath="/search"
        noIndex={true}
      />

      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {language === 'bn' ? 'সার্বজনীন অনুসন্ধান' : 'Global Search Portal'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          {language === 'bn'
            ? 'নোটিশ, শিক্ষক, একাডেমিক তথ্য, বা ডাউনলোডযোগ্য ফাইল দ্রুত খুঁজুন।'
            : 'Quickly find notices, faculty members, syllabus files, and publications.'}
        </p>
      </div>

      {/* Search Input Box */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          type="search"
          aria-label={language === 'bn' ? 'তথ্য অনুসন্ধান করুন' : 'Search query'}
          autoFocus
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full pl-12 pr-10 py-3.5 bg-white border-2 border-slate-300 rounded-xl text-sm sm:text-base focus:border-emerald-600 focus:outline-none shadow-xs"
        />
        {isSearching && (
          <Loader2 className="w-4 h-4 text-emerald-600 animate-spin absolute right-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
        )}
      </div>

      {/* Results Box */}
      {queryText.trim() && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 font-semibold px-1">
            {language === 'bn' ? `অনুসন্ধানের ফলাফল (${results.length} টি পাওয়া গেছে)` : `Search Results (${results.length} found)`}
          </p>

          {results.length === 0 && !isSearching ? (
            <EmptyState
              variant="search"
              title={language === 'bn' ? 'কোনো তথ্য মেলেনি' : 'No matching results found'}
              description={language === 'bn' ? `"${queryText}" এর জন্য কোনো ফলাফল খুঁজে পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।` : `No records matched "${queryText}". Try a different keyword.`}
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl shadow-xs divide-y divide-slate-100 overflow-hidden">
              {results.map((item) => (
                <RouterLink
                  key={item.id}
                  to={item.url}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-emerald-50/50 transition-colors group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-slate-100 text-slate-700">
                        {item.type}
                      </span>
                      {item.category && (
                        <span className="text-[10px] text-emerald-700 font-semibold">{item.category}</span>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800">
                      {item.title}
                    </h2>
                    {item.snippet && <p className="text-xs text-slate-500">{item.snippet}</p>}
                  </div>

                  <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform shrink-0" aria-hidden="true" />
                </RouterLink>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
