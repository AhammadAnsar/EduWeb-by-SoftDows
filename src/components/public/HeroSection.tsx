import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { NoticeItem, HeroBannerSlideItem } from '../../types/school';
import { StatsCounter } from './StatsCounter';
import { HeroBannerSlideStage } from './HeroBannerEffects';
import {
  ChevronLeft,
  ChevronRight,
  Bell,
  Pin,
  ArrowRight,
  FileText,
  GraduationCap,
  Landmark
} from 'lucide-react';
import { isAuthenticPhotoUrl } from '../../utils/publicMediaHelper';

interface HeroSectionProps {
  onSelectNotice?: (notice: NoticeItem) => void;
}

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBnNum = (val: number | string): string =>
  String(val).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);

export const HeroSection: React.FC<HeroSectionProps> = ({ onSelectNotice }) => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';

  // Top Institutional Hero Banner (Only display real CMS-uploaded photographs)
  const rawBannerSlides: HeroBannerSlideItem[] =
    Array.isArray(data.profile.heroBannerSlides) && data.profile.heroBannerSlides.length > 0
      ? data.profile.heroBannerSlides.filter((s) => s && isAuthenticPhotoUrl(s.imageUrl))
      : isAuthenticPhotoUrl(data.profile.heroBannerUrl)
      ? [
          {
            id: 'hb-single',
            imageUrl: data.profile.heroBannerUrl,
            titleBn: data.profile.nameBn,
            titleEn: data.profile.nameEn
          }
        ]
      : [];

  const bannerSlides = rawBannerSlides.slice(0, 5);
  const showTopBanner = data.profile.showHeroBanner !== false && bannerSlides.length > 0;
  const fitMode = data.profile.heroBannerFitMode || 'smart_contain';
  const transitionStyle = data.profile.heroBannerTransition || 'random';
  const globalTextPosition = data.profile.heroBannerTextPosition || 'top';
  const bannerIntervalMs = data.profile.heroBannerIntervalMs || 4200;
  const heroSec = data.sections.find((s) => s.id === 'hero');

  const [currentBannerIdx, setCurrentBannerIdx] = useState(0);
  const [isBannerPaused, setIsBannerPaused] = useState(false);

  useEffect(() => {
    if (currentBannerIdx >= bannerSlides.length && bannerSlides.length > 0) {
      setCurrentBannerIdx(0);
    }
  }, [bannerSlides.length, currentBannerIdx]);

  useEffect(() => {
    if (bannerSlides.length <= 1 || isBannerPaused) return;
    const timer = setInterval(() => {
      setCurrentBannerIdx((prev) => (prev + 1) % bannerSlides.length);
    }, bannerIntervalMs);
    return () => clearInterval(timer);
  }, [bannerSlides.length, isBannerPaused, bannerIntervalMs]);

  // Main Lower Slider (8-col left) — authentic CMS photographs only
  const slides = (data.sliderItems || []).filter((s) => isAuthenticPhotoUrl(s.imageUrl));
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // Sort notices: pinned first, then latest order (as stored in CMS)
  const sortedNotices = [...data.notices].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return 0;
  });

  const getCategoryLabel = (cat: NoticeItem['category']) => {
    if (!isBn) return cat.toUpperCase();
    switch (cat) {
      case 'admission':
        return 'ভর্তি';
      case 'exam':
        return 'পরীক্ষা';
      case 'academic':
        return 'একাডেমিক';
      default:
        return 'সাধারণ';
    }
  };

  return (
    <section className="relative bg-[#F8FAFC] border-b border-slate-200 py-5 lg:py-7">
      <div className="max-w-7xl mx-auto px-4">
        {showTopBanner && (
          <div
            className={`mb-5 relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 group/topbanner ${
              fitMode === 'natural_auto'
                ? 'w-full h-auto sm:min-h-[210px] md:min-h-[260px]'
                : 'w-full h-auto sm:aspect-[16/4.8] lg:aspect-[1280/360]'
            }`}
            onMouseEnter={() => setIsBannerPaused(true)}
            onMouseLeave={() => setIsBannerPaused(false)}
          >
            <HeroBannerSlideStage
              slides={bannerSlides}
              currentIndex={currentBannerIdx}
              fitMode={fitMode}
              transitionStyle={transitionStyle}
              globalTextPosition={globalTextPosition}
              isBn={isBn}
              schoolNameBn={data.profile.nameBn}
              schoolNameEn={data.profile.nameEn}
            />

            {bannerSlides.length > 1 && (
              <>
                <div
                  className={`absolute bottom-3 z-30 flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1.5 rounded-md border border-white/15 ${
                    ((bannerSlides[currentBannerIdx]?.textPosition &&
                      bannerSlides[currentBannerIdx]?.textPosition !== 'inherit'
                      ? bannerSlides[currentBannerIdx]?.textPosition
                      : globalTextPosition) === 'bottom')
                      ? 'right-3'
                      : 'left-3'
                  }`}
                >
                  {bannerSlides.map((b, i) => (
                    <button
                      key={b.id || i}
                      type="button"
                      onClick={() => setCurrentBannerIdx(i)}
                      aria-label={`হিরো ব্যানার ছবি ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                        i === currentBannerIdx
                          ? 'w-5 bg-emerald-400'
                          : 'w-1.5 bg-white/50 hover:bg-white/90'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentBannerIdx(
                      (prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length
                    )
                  }
                  aria-label="পূর্ববর্তী ব্যানার ছবি"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-md bg-slate-950/60 hover:bg-slate-900 text-white border border-white/20 flex items-center justify-center opacity-0 group-hover/topbanner:opacity-100 transition-opacity cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentBannerIdx((prev) => (prev + 1) % bannerSlides.length)
                  }
                  aria-label="পরবর্তী ব্যানার ছবি"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-md bg-slate-950/60 hover:bg-slate-900 text-white border border-white/20 flex items-center justify-center opacity-0 group-hover/topbanner:opacity-100 transition-opacity cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {showTopBanner ? (
            <div className="lg:col-span-8 flex flex-col">
              <StatsCounter embeddedInHero />
            </div>
          ) : slides.length === 0 ? (
            <div className="lg:col-span-8 bg-[#004433] text-white rounded-xl border border-[#005A43] p-6 sm:p-8 lg:p-10 flex flex-col justify-between min-h-[340px] sm:min-h-[390px] lg:min-h-[420px]">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-emerald-200 border-b border-white/15 pb-3">
                  <span className="inline-flex items-center gap-1.5 font-sans font-semibold text-white">
                    <Landmark className="w-3.5 h-3.5 text-emerald-300" />
                    <span>স্থাপিত: {toBnNum(data.profile.estDate)}</span>
                  </span>
                  <span className="text-white/30">|</span>
                  <span>EIIN: {toBnNum(data.profile.eiin)}</span>
                  <span className="text-white/30">|</span>
                  <span>কোড: {toBnNum(data.profile.schoolCode)}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-white leading-snug tracking-tight">
                  {isBn
                    ? `${data.profile.nameBn} — মাধ্যমিক শিক্ষা, শৃঙ্খলা ও নৈতিক উৎকর্ষের নির্ভরযোগ্য প্রতিষ্ঠান`
                    : `${data.profile.nameEn} — Secondary Education & Academic Discipline`}
                </h2>

                <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-2xl">
                  {isBn
                    ? `ডাকঘর: ${data.profile.postOffice} (${toBnNum(data.profile.postCode)}), উপজেলা: ${data.profile.upazila}, জেলা: ${data.profile.district}। ৬ষ্ঠ থেকে ১০ম শ্রেণি পর্যন্ত পাঠদান, অনলাইন ভর্তি ও উপবৃত্তি ফরম এবং দাপ্তরিক সকল তথ্য এক পোর্টালে।`
                    : `${data.profile.upazila}, ${data.profile.district}. Official academic portal for admissions, notices, faculty records, and stipend forms.`}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/15 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('/admission/form')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-[#004433] font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>ভর্তি ফরম পূরণ ও ৫ পৃষ্ঠা PDF</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/upobritti/form')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-emerald-200" />
                  <span>উপবৃত্তি ফরম (HSP-MIS)</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/academics/')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-emerald-100 hover:text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <span>একাডেমিক পোর্টাল</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div
              className="lg:col-span-8 relative rounded-xl overflow-hidden bg-slate-950 border border-slate-200 flex flex-col justify-between min-h-[340px] sm:min-h-[390px] lg:min-h-[420px] group"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {slides.map((slide, index) => {
                const isActive = index === currentSlide;
                return (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={slide.imageUrl}
                      alt={isBn ? slide.titleBn : slide.titleEn}
                      className="w-full h-full object-cover object-center"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

                    <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 text-white">
                      <div className="max-w-2xl space-y-2.5">
                        <h2 className="text-lg sm:text-3xl font-bold text-white leading-snug tracking-tight break-words">
                          {isBn ? slide.titleBn : slide.titleEn || slide.titleBn}
                        </h2>

                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed break-words">
                          {isBn ? slide.subtitleBn : slide.subtitleEn || slide.subtitleBn}
                        </p>

                        <div className="pt-2">
                          <a
                            href={slide.ctaRoute || '/about/'}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(slide.ctaRoute || '/about/');
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-100 text-slate-950 font-semibold text-xs sm:text-sm rounded-lg transition-colors cursor-pointer"
                          >
                            <span>{slide.ctaTextBn || 'বিস্তারিত দেখুন'}</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="পূর্ববর্তী স্লাইড"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-md bg-slate-950/60 hover:bg-slate-900 text-white border border-white/20 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="পরবর্তী স্লাইড"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-md bg-slate-950/60 hover:bg-slate-900 text-white border border-white/20 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1.5 rounded-md border border-white/15">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setCurrentSlide(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === currentSlide
                            ? 'w-5 bg-amber-400'
                            : 'w-1.5 bg-white/50 hover:bg-white'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Right Column (4 cols): Notice Board List */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 flex flex-col justify-between overflow-hidden">
            <div className="bg-slate-900 text-white px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="font-bold text-sm text-white">
                  {isBn ? heroSec?.titleBn || 'নোটিশ বোর্ড' : 'Notice Board'}
                </h3>
              </div>
              <span className="text-[11px] font-medium text-slate-300 tabular-nums">
                {toBnNum(sortedNotices.length)}টি
              </span>
            </div>

            {(() => {
              const isHeroInfiniteLoop =
                data.noticeBoardConfig?.heroNoticeAutoScroll !== false &&
                sortedNotices.length > 0;
              const pauseOnHover = data.noticeBoardConfig?.tickerPauseOnHover !== false;
              const heroRepeatCount =
                sortedNotices.length > 0 && sortedNotices.length < 4
                  ? Math.ceil(4 / sortedNotices.length)
                  : 1;
              const singleVerticalTrack = Array.from({ length: heroRepeatCount }).flatMap(
                () => sortedNotices
              );
              const renderedHeroNotices = isHeroInfiniteLoop
                ? [...singleVerticalTrack, ...singleVerticalTrack]
                : sortedNotices;

              return (
                <div
                  className={`flex-1 max-h-[320px] overflow-x-hidden relative ${
                    isHeroInfiniteLoop
                      ? 'overflow-y-hidden no-scrollbar'
                      : 'overflow-y-auto'
                  }`}
                >
                  {sortedNotices.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      কোনো নোটিশ পাওয়া যায়নি।
                    </div>
                  ) : (
                    <div
                      style={
                        isHeroInfiniteLoop
                          ? {
                              animationDuration: `${
                                data.noticeBoardConfig?.heroNoticeSpeedSeconds || 45
                              }s`
                            }
                          : undefined
                      }
                      className={`divide-y divide-slate-100 ${
                        isHeroInfiniteLoop
                          ? `animate-vertical-notice ${
                              pauseOnHover ? 'hover:[animation-play-state:paused]' : ''
                            }`
                          : ''
                      }`}
                    >
                      {renderedHeroNotices.map((notice, idx) => {
                        const origIdx = sortedNotices.findIndex((n) => n.id === notice.id);
                        const displayNum = (origIdx >= 0 ? origIdx : idx % sortedNotices.length) + 1;
                        return (
                          <button
                            key={`${notice.id}-${idx}`}
                            type="button"
                            onClick={() => {
                              if (onSelectNotice) {
                                onSelectNotice(notice);
                              } else {
                                navigateTo('/notices/');
                              }
                            }}
                            className="w-full text-left p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3 group cursor-pointer"
                          >
                            <div className="w-8 h-8 rounded-md bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0 text-[11px] font-bold tabular-nums">
                              {toBnNum(displayNum)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 mb-0.5 text-[11px] text-slate-500">
                                {notice.isPinned && (
                                  <Pin className="w-3 h-3 text-rose-600 shrink-0" />
                                )}
                                <span className="font-semibold text-slate-700">
                                  {getCategoryLabel(notice.category)}
                                </span>
                                <span>·</span>
                                <span className="tabular-nums">
                                  {toBnNum(notice.date)}
                                </span>
                              </div>

                              <h4 className="font-semibold text-xs sm:text-sm text-slate-900 group-hover:text-[#006A4E] break-words leading-snug">
                                {isBn ? notice.titleBn : notice.titleEn || notice.titleBn}
                              </h4>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <a
                href="/notices/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/notices/');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>{isBn ? heroSec?.ctaTextBn || 'সকল নোটিশ' : 'All Notices'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
