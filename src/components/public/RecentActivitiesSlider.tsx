import React, { useState, useEffect, useCallback } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { ChevronLeft, ChevronRight, Camera } from 'lucide-react';

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const RecentActivitiesSlider: React.FC = () => {
  const { data, language } = useSchool();
  const isBn = language === 'bn';
  const activities = data.recentActivities || [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = activities.length;

  const nextSlide = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prevSlide = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const timer = setInterval(nextSlide, 4800);
    return () => clearInterval(timer);
  }, [isPaused, count, nextSlide]);

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  if (count === 0) return null;

  const currentItem = activities[activeIndex] || activities[0];
  const currentTitle = isBn ? currentItem.titleBn : currentItem.titleEn || currentItem.titleBn;
  const currentSummary = isBn
    ? currentItem.summaryBn
    : currentItem.summaryEn || currentItem.summaryBn;

  const recentSec = data.sections.find((s) => s.id === 'recent_activities');

  return (
    <section className="py-8 sm:py-10 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4">
        {/* Minimal Aesthetic Header */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-7 rounded-full bg-emerald-800 shrink-0" />
            <div>
              <h2 className="text-xl sm:text-2xl md:text-[26px] font-extrabold text-slate-900 tracking-tight leading-tight">
                {isBn ? recentSec?.titleBn || 'সাম্প্রতিক কার্যক্রম' : 'Recent Activities'}
              </h2>
              {isBn && recentSec?.subtitleBn && (
                <p className="text-xs text-slate-500 mt-0.5">{recentSec.subtitleBn}</p>
              )}
            </div>
          </div>

          {/* Slide Counter & Minimal Controls */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
              {isBn
                ? `${toBanglaDigits(activeIndex + 1)} / ${toBanglaDigits(count)}`
                : `${activeIndex + 1} / ${count}`}
            </span>

            {count > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-emerald-700 text-slate-700 hover:text-emerald-900 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-emerald-700 text-slate-700 hover:text-emerald-900 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Smart Auto Carousel Wrapper */}
        <div
          className="w-full rounded-2xl overflow-hidden bg-white border border-slate-200/90 shadow-md group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Image Stage (Unobstructed on Mobile, Overlay on Desktop) */}
          <div className="relative w-full bg-slate-950 h-[210px] sm:h-[290px] md:h-[450px] lg:h-[490px] overflow-hidden">
            {activities.map((item, idx) => {
              const isActive = idx === activeIndex;
              const title = isBn ? item.titleBn : item.titleEn || item.titleBn;
              const summary = isBn ? item.summaryBn : item.summaryEn || item.summaryBn;

              return (
                <div
                  key={item.id}
                  className={`absolute inset-0 transition-all duration-700 ease-out ${
                    isActive
                      ? 'opacity-100 z-10 scale-100'
                      : 'opacity-0 z-0 scale-[1.03] pointer-events-none'
                  }`}
                >
                  {/* Full-Bleed Activity Image */}
                  <img
                    src={item.imageUrl || data.profile.heroBannerUrl}
                    alt={title}
                    className="w-full h-full object-cover object-center select-none"
                  />

                  {/* Desktop-Only Bottom Gradient Overlay & Caption */}
                  <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                  <div className="hidden md:flex absolute inset-x-0 bottom-0 p-8 lg:p-10 items-end justify-between gap-4">
                    <div className="max-w-3xl space-y-1.5">
                      {item.dateBn && (
                        <div className="flex items-center gap-2 text-xs text-amber-300/95 font-medium">
                          <Camera className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.dateBn}</span>
                        </div>
                      )}
                      <h3 className="text-2xl lg:text-3xl font-extrabold text-white leading-snug tracking-tight drop-shadow-xs">
                        {title}
                      </h3>
                      {summary && (
                        <p className="text-sm text-slate-200/95 leading-relaxed line-clamp-2 max-w-2xl">
                          {summary}
                        </p>
                      )}
                    </div>

                    {/* Desktop Progress Indicators */}
                    {count > 1 && (
                      <div className="flex items-center gap-1.5 shrink-0 self-end pt-1">
                        {activities.map((dotItem, dIdx) => (
                          <button
                            key={dotItem.id}
                            type="button"
                            onClick={() => setActiveIndex(dIdx)}
                            aria-label={`Slide ${dIdx + 1}`}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                              dIdx === activeIndex
                                ? 'w-8 bg-amber-400'
                                : 'w-2 bg-white/45 hover:bg-white/80'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Left/Right Floating Hover Arrows on Desktop */}
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="আগের ছবি"
                  className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/50 hover:bg-emerald-900/90 text-white border border-white/20 items-center justify-center opacity-0 group-hover:opacity-100 transition-all backdrop-blur-xs cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="পরের ছবি"
                  className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/50 hover:bg-emerald-900/90 text-white border border-white/20 items-center justify-center opacity-0 group-hover:opacity-100 transition-all backdrop-blur-xs cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Mobile-Only Elegant Center-Aligned Caption Below Image */}
          <div className="md:hidden bg-white px-4 py-4 text-center border-t border-slate-100">
            {currentItem.dateBn && (
              <div className="inline-flex items-center justify-center gap-1 text-[11px] text-emerald-800 font-semibold mb-1">
                <Camera className="w-3 h-3 shrink-0" />
                <span>{currentItem.dateBn}</span>
              </div>
            )}
            <h3 className="text-[15px] sm:text-base font-bold text-slate-900 leading-snug">
              {currentTitle}
            </h3>
            {currentSummary && (
              <p className="text-xs text-slate-600 leading-relaxed mt-1 line-clamp-2 max-w-md mx-auto">
                {currentSummary}
              </p>
            )}

            {/* Mobile Centered Dots */}
            {count > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-3 pt-1">
                {activities.map((dotItem, dIdx) => (
                  <button
                    key={dotItem.id}
                    type="button"
                    onClick={() => setActiveIndex(dIdx)}
                    aria-label={`Slide ${dIdx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      dIdx === activeIndex
                        ? 'w-6 bg-emerald-800'
                        : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
