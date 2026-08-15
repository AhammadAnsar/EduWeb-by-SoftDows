/**
 * SoftDows EduWeb - Urgent Notice Ticker
 * Real-time announcement bar for institution bulletins.
 */

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink } from '@/src/lib/router/Router';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { NoticeItem } from '@/src/types';
import { Bell, ChevronRight } from 'lucide-react';

export const NoticeTicker: React.FC = () => {
  const { language, t, localize } = useLanguage();
  const [latestNotices, setLatestNotices] = useState<NoticeItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    InstitutionService.getNotices('published').then((notices) => {
      if (isMounted) {
        setLatestNotices(notices.slice(0, 5));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  if (latestNotices.length === 0) {
    return null;
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-950 text-xs sm:text-sm py-1.5 px-4 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-bold text-amber-900 bg-amber-200/80 px-2.5 py-1 rounded shrink-0">
          <Bell className="w-3.5 h-3.5 text-amber-700 animate-bounce" />
          <span>{t('urgentNotice')}</span>
        </div>

        <div className="relative flex-1 overflow-hidden whitespace-nowrap">
          <div className="inline-flex items-center gap-8 animate-marquee">
            {latestNotices.map((notice, idx) => (
              <RouterLink
                key={notice.id || idx}
                to={`/notices/${notice.slug}`}
                className="inline-flex items-center gap-1.5 hover:text-emerald-700 hover:underline font-medium transition-colors"
              >
                <span>•</span>
                <span>{localize(notice.titleBangla, notice.titleEnglish)}</span>
                <ChevronRight className="w-3 h-3 text-amber-600 inline" />
              </RouterLink>
            ))}
          </div>
        </div>

        <RouterLink
          to="/notices"
          className="hidden md:inline-flex items-center text-xs font-semibold text-amber-800 hover:text-amber-950 underline shrink-0"
        >
          {t('viewAll')}
        </RouterLink>
      </div>
    </div>
  );
};
