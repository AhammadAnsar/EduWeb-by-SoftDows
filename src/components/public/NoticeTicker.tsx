import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Bell, ChevronRight, ChevronLeft } from 'lucide-react';
import { NoticeItem } from '../../types/school';

interface NoticeTickerProps {
  onSelectNotice: (notice: NoticeItem) => void;
}

export const NoticeTicker: React.FC<NoticeTickerProps> = ({ onSelectNotice }) => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';
  const tickerSec = data.sections.find((s) => s.id === 'ticker');

  const boardCfg = data.noticeBoardConfig;
  const speedSeconds = boardCfg?.tickerSpeedSeconds || 60;
  const scrollMode = boardCfg?.tickerScrollMode || 'continuous';
  const pauseOnHover = boardCfg?.tickerPauseOnHover !== false;

  const notices = data.notices || [];
  const [stepIndex, setStepIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (scrollMode !== 'step_slide' || notices.length <= 1) return;
    if (pauseOnHover && isHovered) return;

    const intervalMs = Math.max(4000, Math.round((speedSeconds / 10) * 1000));
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % notices.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [scrollMode, notices.length, speedSeconds, pauseOnHover, isHovered]);

  if (notices.length === 0) return null;

  const currentStepNotice = notices[stepIndex % notices.length];

  // Ensure each half of the infinite loop track has enough items to span wider than the viewport
  const repeatCount = notices.length < 4 ? Math.ceil(4 / notices.length) : 1;
  const singleTrackNotices: NoticeItem[] = Array.from({ length: repeatCount }).flatMap(
    () => notices
  );

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-red-700 text-white border-b border-red-800 shadow-2xs relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center px-3 sm:px-4 py-2">
        {/* Label: Icon-only on mobile (< 640px), Icon + Text on tablet/desktop */}
        <div
          aria-label={isBn ? tickerSec?.badgeBn || 'জরুরি নোটিশ' : 'Latest Notice'}
          title={isBn ? tickerSec?.badgeBn || 'জরুরি নোটিশ' : 'Latest Notice'}
          className="flex items-center justify-center sm:gap-1.5 bg-red-950 text-white px-2 py-1.5 sm:px-3 sm:py-1 rounded text-xs font-bold shrink-0 shadow-2xs mr-2.5 sm:mr-3 z-10"
        >
          <Bell className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="hidden sm:inline whitespace-nowrap">
            {isBn ? tickerSec?.badgeBn || 'জরুরি নোটিশ' : 'Latest Notice'}
          </span>
        </div>

        {/* Scrolling or Step-Slide text */}
        <div
          data-typo="ticker"
          className="overflow-hidden relative w-full flex items-center min-h-[24px]"
        >
          {scrollMode === 'step_slide' && currentStepNotice ? (
            <div className="w-full flex items-center justify-between gap-2">
              <button
                key={`${currentStepNotice.id}-${stepIndex}`}
                onClick={() => onSelectNotice(currentStepNotice)}
                className="inline-flex items-center gap-1.5 hover:text-amber-200 transition-colors cursor-pointer text-left text-xs md:text-sm font-medium truncate"
              >
                <span className="text-amber-300 font-bold shrink-0">
                  [{currentStepNotice.date}]
                </span>
                <span className="truncate">
                  {isBn ? currentStepNotice.titleBn : currentStepNotice.titleEn}
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-70 inline shrink-0" />
              </button>

              {notices.length > 1 && (
                <div className="flex items-center gap-1 shrink-0 mr-2">
                  <button
                    type="button"
                    onClick={() =>
                      setStepIndex((prev) => (prev - 1 + notices.length) % notices.length)
                    }
                    className="p-0.5 rounded bg-red-800 hover:bg-red-900 text-white/90 cursor-pointer"
                    title="পূর্ববর্তী নোটিশ"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStepIndex((prev) => (prev + 1) % notices.length)}
                    className="p-0.5 rounded bg-red-800 hover:bg-red-900 text-white/90 cursor-pointer"
                    title="পরবর্তী নোটিশ"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                animationDuration: `${speedSeconds}s`,
                animationPlayState: pauseOnHover && isHovered ? 'paused' : 'running'
              }}
              className="animate-marquee whitespace-nowrap text-xs md:text-sm font-medium"
            >
              {[0, 1].map((halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1 ? 'true' : undefined}
                  className="flex items-center shrink-0"
                >
                  {singleTrackNotices.map((notice, idx) => (
                    <button
                      key={`${halfIdx}-${notice.id || idx}-${idx}`}
                      onClick={() => onSelectNotice(notice)}
                      className="inline-flex items-center gap-1.5 mx-6 hover:text-amber-200 transition-colors cursor-pointer text-left"
                    >
                      <span className="text-amber-300 font-bold">[{notice.date}]</span>
                      <span>{isBn ? notice.titleBn : notice.titleEn}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-70 inline" />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        <a
          href="/notices/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/notices/');
          }}
          className="hidden sm:inline-flex items-center text-xs text-red-100 hover:text-white font-semibold underline shrink-0 ml-3 z-10"
        >
          {isBn ? tickerSec?.ctaTextBn || 'সকল নোটিশ' : 'All Notices'}
        </a>
      </div>
    </div>
  );
};
