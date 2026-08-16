/**
 * SoftDows EduWeb - Eye-Comfort Unique Announcement Bar (ঘোষণা স্ক্রল বার)
 * Real-time continuous notice marquee with responsive design:
 * - Desktop: Iconic "ঘোষণা" badge with pulse effect.
 * - Mobile: Pure icon badge (no text) to maximize headline reading space.
 * - Seamless pause-on-hover interaction.
 */

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink } from '@/src/lib/router/Router';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { NoticeItem } from '@/src/types';
import { Megaphone, ChevronRight, Sparkles, Bell } from 'lucide-react';

export const NoticeTicker: React.FC = () => {
  const { language, t, localize } = useLanguage();
  const [latestNotices, setLatestNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    InstitutionService.getNotices('published')
      .then((notices) => {
        if (isMounted) {
          setLatestNotices(notices || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Fallback bulletins if no notice items exist in database
  const fallbackBulletins = [
    {
      id: 'fb-1',
      slug: 'admission-2026',
      titleBn: '২০২৬ শিক্ষাবর্ষে একাদশ ও ষষ্ঠ শ্রেণীতে ভর্তি কার্যক্রম চলমান রয়েছে।',
      titleEn: 'Admission for 2026 academic session is now open.',
      category: 'ভর্তি',
    },
    {
      id: 'fb-2',
      slug: 'annual-sports',
      titleBn: 'আসন্ন বার্ষিক ক্রীড়া প্রতিযোগিতা ও সাংস্কৃতিক সপ্তাহের সময়সূচি প্রকাশিত হয়েছে।',
      titleEn: 'Schedule for Annual Sports and Cultural Week published.',
      category: 'কার্যক্রম',
    },
    {
      id: 'fb-3',
      slug: 'student-id',
      titleBn: 'শিক্ষা বোর্ডের নির্দেশনা অনুযায়ী সকল শিক্ষার্থীর ইউনিক আইডি ফরম জমা দিন।',
      titleEn: 'Submit Unique Student ID forms per Education Board directive.',
      category: 'নোটিশ',
    },
  ];

  const displayList = latestNotices.length > 0
    ? latestNotices.slice(0, 8)
    : fallbackBulletins.map((fb) => ({
        id: fb.id,
        slug: fb.slug,
        titleBangla: fb.titleBn,
        titleEnglish: fb.titleEn,
        category: fb.category,
      }));

  // Duplicate the list once to ensure a 100% gapless infinite marquee loop
  const marqueeItems = [...displayList, ...displayList];

  return (
    <div className="bg-slate-900 border-b border-slate-800/90 text-slate-200 text-xs py-1.5 overflow-hidden relative shadow-xs select-none">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 flex items-center gap-2 sm:gap-3">
        {/* Announcement Badge:
            - Desktop: [Megaphone] + "ঘোষণা" / "Announcement"
            - Mobile: Icon Only (Pure compact badge, strictly no text wrapping) */}
        <div className="flex items-center gap-1.5 font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 sm:px-2.5 py-1 rounded-lg shrink-0 shadow-2xs">
          <Megaphone className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
          <span className="hidden sm:inline text-[11px] font-extrabold tracking-wide uppercase">
            {language === 'bn' ? 'ঘোষণা' : 'Notice'}
          </span>
        </div>

        {/* Marquee Track Container with subtle fade edges */}
        <div className="relative flex-1 overflow-hidden whitespace-nowrap mask-marquee">
          <div className="animate-marquee flex items-center gap-6 sm:gap-8 py-0.5">
            {marqueeItems.map((notice, idx) => {
              const title = localize(notice.titleBangla, notice.titleEnglish);
              return (
                <RouterLink
                  key={`${notice.id}-${idx}`}
                  to={`/notices/${notice.slug || ''}`}
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-amber-300 transition-colors font-medium text-xs group shrink-0"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400/80 group-hover:scale-125 transition-transform shrink-0" />
                  <span className="group-hover:underline underline-offset-2">{title}</span>
                  <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-amber-400 transition-colors" />
                </RouterLink>
              );
            })}
          </div>
        </div>

        {/* Right CTA: View All Notices */}
        <RouterLink
          to="/notices"
          className="hidden md:inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-amber-400 hover:bg-slate-800/80 px-2.5 py-1 rounded-md transition-all shrink-0 border border-slate-700/50"
        >
          <span>{language === 'bn' ? 'সকল নোটিশ' : 'All Notices'}</span>
          <ChevronRight className="w-3 h-3 text-amber-400" />
        </RouterLink>
      </div>
    </div>
  );
};
