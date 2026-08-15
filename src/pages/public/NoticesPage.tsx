/**
 * SoftDows EduWeb - Public Notice Board Hub & Detail View
 * Handles /notices and /notices/:slug.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useRouter, RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { EmptyState } from '@/src/components/shared/EmptyState';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { formatLocalizedDate, formatFileSize } from '@/src/lib/utils/formatters';
import { NoticeItem, NoticeCategory } from '@/src/types';
import {
  Bell,
  Search,
  Filter,
  Download,
  Calendar,
  Eye,
  Printer,
  Share2,
  ArrowLeft,
  FileText,
  ChevronRight,
} from 'lucide-react';

export const NoticesPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath, navigate } = useRouter();

  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);

  // Check if detail route e.g. /notices/annual-holiday-2026
  const isDetailView = currentPath.startsWith('/notices/') && currentPath !== '/notices' && currentPath !== '/notices/';
  const noticeSlug = isDetailView ? currentPath.replace('/notices/', '').replace(/\/+$/, '') : null;

  useEffect(() => {
    let isMounted = true;
    InstitutionService.getNotices('published').then((list) => {
      if (isMounted) {
        setNotices(list);
        if (noticeSlug) {
          const found = list.find((n) => n.slug === noticeSlug);
          setActiveNotice(found || null);
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, [noticeSlug]);

  const categories: string[] = ['All', 'General', 'Academic', 'Exam', 'Admission', 'Holiday'];

  const filteredNotices = notices.filter((n) => {
    const matchCat = selectedCategory === 'All' || n.category === selectedCategory;
    const matchSearch =
      searchQuery === '' ||
      n.titleBangla.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.titleEnglish.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // DETAIL VIEW
  if (isDetailView) {
    if (!activeNotice) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl inline-block">
            <Bell className="w-12 h-12 mx-auto mb-2 text-amber-600" />
            <h2 className="text-xl font-bold">{language === 'bn' ? 'নোটিশটি পাওয়া যায়নি' : 'Notice Not Found'}</h2>
            <p className="text-xs text-slate-600 mt-1">
              {language === 'bn' ? 'নোটিশটি মুছে ফেলা হতে পারে বা খসড়া অবস্থায় রয়েছে।' : 'The notice may have been removed or is in draft.'}
            </p>
          </div>
          <div>
            <RouterLink
              to="/notices"
              className="inline-flex items-center gap-2 bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'bn' ? 'সকল নোটিশে ফিরে যান' : 'Back to Notice Board'}</span>
            </RouterLink>
          </div>
        </div>
      );
    }

    const title = localize(activeNotice.titleBangla, activeNotice.titleEnglish);
    const noticeExcerpt = (activeNotice.contentHtmlBangla || activeNotice.contentHtmlEnglish || '').slice(0, 160).replace(/<[^>]*>/g, '');

    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <SEOHead
          title={title}
          description={noticeExcerpt || `নোটিশ: ${title}`}
          canonicalPath={`/notices/${activeNotice.slug}`}
          ogType="article"
          publishedTime={activeNotice.publishDate}
        />
        <div className="flex items-center justify-between">
          <RouterLink
            to="/notices"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'bn' ? 'সকল নোটিশে ফিরে যান' : 'Back to Notice Board'}</span>
          </RouterLink>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'প্রিন্ট করুন' : 'Print Notice'}</span>
          </button>
        </div>

        {/* Notice Article Box */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-6 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                {activeNotice.category}
              </span>
              <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatLocalizedDate(activeNotice.publishDate, language)}</span>
              </span>
            </div>

            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug">{title}</h1>
          </div>

          {/* HTML Content Body */}
          <div className="prose prose-slate max-w-none text-sm sm:text-base text-slate-800 leading-relaxed space-y-4">
            {activeNotice.contentHtmlBangla || activeNotice.contentHtmlEnglish ? (
              <div
                dangerouslySetInnerHTML={{
                  __html: (language === 'bn' ? activeNotice.contentHtmlBangla : activeNotice.contentHtmlEnglish) || activeNotice.contentHtmlBangla || activeNotice.contentHtmlEnglish || '',
                }}
              />
            ) : (
              <p>{localize(activeNotice.summaryBangla, activeNotice.summaryEnglish)}</p>
            )}
          </div>

          {/* Attachments Section */}
          {activeNotice.attachments && activeNotice.attachments.length > 0 && (
            <div className="pt-6 border-t border-slate-100 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Download className="w-4 h-4 text-emerald-600" />
                <span>{language === 'bn' ? 'সংযুক্ত ফাইলসমূহ' : 'Attachments & Scanned Notice'}</span>
              </h3>

              <div className="space-y-2">
                {activeNotice.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl hover:border-emerald-400 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-rose-100 text-rose-700 rounded-lg font-bold text-xs font-mono">
                        {att.fileType.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-900">{att.fileName}</p>
                        <p className="text-[11px] text-slate-500 font-mono">{formatFileSize(att.fileSizeBytes, language)}</p>
                      </div>
                    </div>

                    <a
                      href={att.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t('download')}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Signoff badge */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{localize(institution.nameBangla, institution.nameEnglish)}</span>
            <span>{language === 'bn' ? 'কর্তৃপক্ষ কর্তৃক প্রকাশিত' : 'Authorized by Administration'}</span>
          </div>
        </article>
      </div>
    );
  }

  // ARCHIVE LIST VIEW
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title={language === 'bn' ? 'প্রাতিষ্ঠানিক নোটিশ বোর্ড' : 'Institutional Notice Board'}
        description={`${localize(institution.nameBangla, institution.nameEnglish)} এর পরীক্ষা, ছুটি, ভর্তি ও প্রাতিষ্ঠানিক সকল জরুরি নোটিশ ও বিজ্ঞপ্তি।`}
        canonicalPath="/notices"
      />

      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-full font-semibold">
            <Bell className="w-3.5 h-3.5" />
            <span>{t('notices')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'প্রাতিষ্ঠানিক নোটিশ বোর্ড' : 'Institutional Notice Board'}
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/90 font-light">
            {language === 'bn'
              ? 'পরীক্ষা, ছুটি, ভর্তি ও প্রাতিষ্ঠানিক সকল জরুরি নোটিশ ও বিজ্ঞপ্তি।'
              : 'Official announcements regarding examinations, holidays, admissions, and events.'}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Category chips */}
        <div className="flex items-center gap-1.5 flex-wrap w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'bn' ? 'নোটিশ খুঁজুন...' : 'Search notices...'}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Notice List Table */}
      {filteredNotices.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-2">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">{t('noDataFound')}</h3>
          <p className="text-xs text-slate-400">
            {language === 'bn'
              ? 'এই ক্যাটাগরিতে কোনো নোটিশ খুঁজে পাওয়া যায়নি।'
              : 'No notices matched your category or search query.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden divide-y divide-slate-100">
          {filteredNotices.map((notice) => (
            <RouterLink
              key={notice.id}
              to={`/notices/${notice.slug}`}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-emerald-50/50 transition-colors group"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      notice.category === 'Exam'
                        ? 'bg-rose-100 text-rose-800'
                        : notice.category === 'Academic'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {notice.category}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {formatLocalizedDate(notice.publishDate, language)}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                  {localize(notice.titleBangla, notice.titleEnglish)}
                </h3>

                {notice.attachments && notice.attachments.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                    <Download className="w-3 h-3" />
                    <span>{notice.attachments.length} {language === 'bn' ? 'টি ফাইল সংযুক্ত' : 'Attached'}</span>
                  </span>
                )}
              </div>

              <div className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-emerald-700 group-hover:translate-x-1 transition-transform">
                <span>{t('readMore')}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </RouterLink>
          ))}
        </div>
      )}
    </div>
  );
};
