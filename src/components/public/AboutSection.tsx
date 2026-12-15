import React, { useState, useEffect, useMemo } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { LeadershipMessages } from './LeadershipMessages';
import {
  History,
  Target,
  Compass,
  FileCheck,
  MapPin,
  Landmark,
  Cpu,
  Users,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Calendar
} from 'lucide-react';

const toBnDigits = (val: string | number | undefined | null): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

const extractYear = (dateStr: string | undefined, fallback: string): string => {
  if (!dateStr) return fallback;
  const match = dateStr.match(/\b(19\d{2}|20\d{2})\b/);
  return match ? match[1] : dateStr;
};

type DossierTabId = 'accreditation' | 'location' | 'land' | 'infrastructure';

export const AboutSection: React.FC = () => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';
  const { profile } = data;

  // 1. Reuse existing sliderItems & gallery for Campus Showcase Slider (Zero Duplication)
  const showcaseSlides = useMemo(() => {
    const fromSlider = (data.sliderItems || []).map((s) => ({
      id: `sl-${s.id}`,
      imageUrl: s.imageUrl,
      title: isBn ? s.titleBn : s.titleEn || s.titleBn,
      subtitle: isBn ? s.subtitleBn : s.subtitleEn || s.subtitleBn,
      badge: s.badgeBn || (isBn ? 'ক্যাম্পাস পরিচিতি' : 'Campus View')
    }));
    const fromGallery = (data.gallery || []).slice(0, 4).map((g) => ({
      id: `gal-${g.id}`,
      imageUrl: g.imageUrl,
      title: isBn ? g.titleBn : g.titleEn || g.titleBn,
      subtitle: g.captionBn || (isBn ? profile.nameBn : profile.nameEn),
      badge: isBn ? 'ক্যাম্পাস স্থিরচিত্র' : 'Campus Gallery'
    }));
    const combined = [...fromSlider, ...fromGallery].filter((item) => Boolean(item.imageUrl));
    if (combined.length > 0) return combined.slice(0, 6);
    return [
      {
        id: 'default-hero',
        imageUrl: profile.heroBannerUrl || profile.logoUrl,
        title: isBn ? profile.nameBn : profile.nameEn,
        subtitle: isBn ? `${profile.upazila}, ${profile.district}` : `${profile.upazila}, ${profile.district}`,
        badge: isBn ? 'মূল ক্যাম্পাস' : 'Main Campus'
      }
    ];
  }, [data.sliderItems, data.gallery, isBn, profile]);

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<DossierTabId>('accreditation');

  useEffect(() => {
    if (showcaseSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % showcaseSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [showcaseSlides.length]);

  // 2. Auto-calculate central stats from studentStats, staff & profile (Zero Duplication)
  const totalStudents = useMemo(
    () => (data.studentStats || []).reduce((sum, item) => sum + (Number(item.totalStudents) || 0), 0),
    [data.studentStats]
  );
  const totalGirls = useMemo(
    () => (data.studentStats || []).reduce((sum, item) => sum + (Number(item.femaleStudents) || 0), 0),
    [data.studentStats]
  );
  const totalStaff = (data.staff || []).length;
  const estYearRaw = extractYear(profile.estDate, '1993');
  const lowerMpoYearRaw = extractYear(profile.mpoDateLowerSecondary, '1995');
  const secMpoYearRaw = extractYear(profile.mpoDateSecondary, '2000');
  const recValidYearRaw = extractYear(profile.recognitionValidUntil, '2026');

  // 3. Auto-map BANBEIS official dates + supplementary custom milestones into a unified timeline
  const timelineMilestones = useMemo(() => {
    const autoOfficialMilestones = [
      {
        id: 'auto-est',
        yearBn: toBnDigits(estYearRaw),
        titleBn: isBn ? 'বিদ্যালয় প্রতিষ্ঠা ও শিক্ষা কার্যক্রমের সূচনা' : 'Foundation of the Institution',
        descriptionBn: isBn
          ? `${toBnDigits(profile.estDate)} তারিখে স্থানীয় শিক্ষানুরাগী ব্যক্তিবর্গের উদ্যোগে ${profile.village} গ্রামে প্রতিষ্ঠানের আনুষ্ঠানিক যাত্রা শুরু হয়।`
          : `Officially established on ${profile.estDate} in ${profile.village} through the dedication of local education patrons.`,
        badgeBn: isBn ? `স্থাপিত: ${toBnDigits(profile.estDate)}` : `Est: ${profile.estDate}`
      },
      {
        id: 'auto-mpo-lower',
        yearBn: toBnDigits(lowerMpoYearRaw),
        titleBn: isBn ? 'নিম্ন মাধ্যমিক স্তর এমপিওভুক্তি' : 'Lower Secondary MPO Enrollment',
        descriptionBn: isBn
          ? `${toBnDigits(profile.mpoDateLowerSecondary)} তারিখে প্রতিষ্ঠানটি নিম্ন মাধ্যমিক স্তর হিসেবে সরকারি এমপিওভুক্তি লাভ করে।`
          : `Attained government MPO enrollment for the lower secondary level on ${profile.mpoDateLowerSecondary}.`,
        badgeBn: isBn ? 'সরকারি এমপিও (নিম্ন মাধ্যমিক)' : 'Lower Sec. MPO'
      },
      {
        id: 'auto-mpo-sec',
        yearBn: toBnDigits(secMpoYearRaw),
        titleBn: isBn ? 'পূর্ণাঙ্গ মাধ্যমিক স্তর এমপিওভুক্তি' : 'Secondary Level MPO Enrollment',
        descriptionBn: isBn
          ? `${toBnDigits(profile.mpoDateSecondary)} তারিখে মাধ্যমিক স্তরে এমপিওভুক্তি অর্জনের মাধ্যমে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগ সম্প্রসারিত হয়।`
          : `Achieved full secondary MPO status on ${profile.mpoDateSecondary}, expanding Science, Humanities, and Business Studies.`,
        badgeBn: isBn ? 'সরকারি এমপিও (মাধ্যমিক)' : 'Secondary MPO'
      }
    ];

    const customList = (profile.historyMilestones || []).map((m) => ({
      id: m.id,
      yearBn: m.yearBn,
      titleBn: m.titleBn,
      descriptionBn: m.descriptionBn,
      badgeBn: m.badgeBn || (isBn ? 'মাইলফলক' : 'Milestone')
    }));

    const recognitionMilestone = {
      id: 'auto-recognition',
      yearBn: toBnDigits(recValidYearRaw),
      titleBn: isBn ? 'সরকারি স্বীকৃতি নবায়ন ও একাডেমিক অগ্রযাত্রা' : 'Government Recognition Renewal',
      descriptionBn: isBn
        ? `শিক্ষা বোর্ড কর্তৃক ${toBnDigits(profile.recognitionValidUntil)} তারিখ পর্যন্ত মাধ্যমিক স্তরের সর্বশেষ সরকারি স্বীকৃতি নবায়নকৃত এবং বর্তমানে ${toBnDigits(totalStudents)} জন শিক্ষার্থী অধ্যয়নরত।`
        : `Secondary level government recognition renewed up to ${profile.recognitionValidUntil} with ${totalStudents} active students.`,
      badgeBn: isBn ? `মেয়াদ: ${toBnDigits(profile.recognitionValidUntil)}` : `Valid: ${profile.recognitionValidUntil}`
    };

    return [...autoOfficialMilestones, ...customList, recognitionMilestone];
  }, [
    estYearRaw,
    lowerMpoYearRaw,
    secMpoYearRaw,
    recValidYearRaw,
    profile.estDate,
    profile.village,
    profile.mpoDateLowerSecondary,
    profile.mpoDateSecondary,
    profile.recognitionValidUntil,
    profile.historyMilestones,
    totalStudents,
    isBn
  ]);

  const scrollToDossier = () => {
    const el = document.getElementById('banbeis-dossier-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="about" className="bg-slate-50">
      {/* =====================================================================
          SECTION 1: EDITORIAL SPLIT HERO, CAMPUS SLIDER & AT-A-GLANCE KPI BAR
      ===================================================================== */}
      <section className="relative bg-white border-b border-slate-200 overflow-hidden py-8 md:py-12">
        {/* Subtle Architectural Grid Pattern */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 700"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="about-editorial-grid" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#004D38" strokeWidth="0.6" strokeOpacity="0.08" />
              <circle cx="32" cy="32" r="1.5" fill="#d97706" fillOpacity="0.15" />
            </pattern>
          </defs>
          <rect width="1440" height="700" fill="url(#about-editorial-grid)" />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Official Identity & Editorial Introduction (7 Cols) */}
            <div className="lg:col-span-7 space-y-5">
              {/* Official Identity Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-950 text-amber-300 font-bold">
                  <Landmark className="w-3.5 h-3.5" />
                  <span>{isBn ? `স্থাপিত: ${toBnDigits(estYearRaw)}` : `Est: ${estYearRaw}`}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
                  <span>EIIN: {isBn ? toBnDigits(profile.eiin) : profile.eiin}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-semibold">
                  <span>{isBn ? `বিদ্যালয় কোড: ${toBnDigits(profile.schoolCode)}` : `Code: ${profile.schoolCode}`}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>{profile.mpoStatus}</span>
                </span>
              </div>

              {/* Institution Title & Subtitle */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#006A4E] mb-1">
                  {isBn
                    ? `${profile.type} · ${profile.level} · ${profile.management}`
                    : `${profile.type} · ${profile.level}`}
                </p>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {isBn ? profile.nameBn : profile.nameEn}
                </h1>
                <p className="text-xs sm:text-sm font-mono font-semibold text-slate-500 mt-1">
                  {isBn ? profile.nameEn : profile.nameBn} — {profile.village}, {profile.upazila}, {profile.district}
                </p>
              </div>

              {/* Lead Narrative Excerpt */}
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed text-justify">
                {isBn ? profile.historyBn : profile.historyEn}
              </p>

              {/* Official Accreditation Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90">
                  <span className="text-[11px] text-slate-500 block">
                    {isBn ? 'নিম্ন মাধ্যমিক এমপিও' : 'Lower Secondary MPO'}
                  </span>
                  <strong className="text-xs sm:text-sm font-bold text-slate-900 font-mono tabular-nums mt-0.5 block">
                    {isBn ? toBnDigits(profile.mpoDateLowerSecondary) : profile.mpoDateLowerSecondary}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90">
                  <span className="text-[11px] text-slate-500 block">
                    {isBn ? 'মাধ্যমিক স্তর এমপিও' : 'Secondary Level MPO'}
                  </span>
                  <strong className="text-xs sm:text-sm font-bold text-slate-900 font-mono tabular-nums mt-0.5 block">
                    {isBn ? toBnDigits(profile.mpoDateSecondary) : profile.mpoDateSecondary}
                  </strong>
                </div>
                <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                  <span className="text-[11px] text-emerald-800 block">
                    {isBn ? 'সর্বশেষ স্বীকৃতির মেয়াদ' : 'Recognition Valid Until'}
                  </span>
                  <strong className="text-xs sm:text-sm font-bold text-emerald-950 font-mono tabular-nums mt-0.5 block">
                    {isBn ? toBnDigits(profile.recognitionValidUntil) : profile.recognitionValidUntil}
                  </strong>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToDossier}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004D38] hover:bg-[#003B2B] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer shadow-2xs"
                >
                  <FileCheck className="w-4 h-4 text-amber-300" />
                  <span>{isBn ? 'ব্যানবেইস প্রাতিষ্ঠানিক ডসিয়ার দেখুন' : 'View BANBEIS Dossier'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/teachers/')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <span>{isBn ? `শিক্ষক ও কর্মচারী (${toBnDigits(totalStaff)} জন)` : `Teachers & Staff (${totalStaff})`}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Column: Interactive Campus Showcase Photo Slider (5 Cols) */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-sm aspect-4/3">
                {showcaseSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-700 ${
                      idx === activeSlide ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={slide.imageUrl}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                    <div className="absolute top-3.5 left-3.5">
                      <span className="px-2.5 py-1 rounded-md bg-emerald-950/90 border border-emerald-700/60 text-amber-300 text-[11px] font-bold">
                        {slide.badge}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h3 className="font-bold text-sm sm:text-base leading-snug line-clamp-1">
                        {slide.title}
                      </h3>
                      <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{slide.subtitle}</p>
                    </div>
                  </div>
                ))}

                {showcaseSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((prev) => (prev - 1 + showcaseSlides.length) % showcaseSlides.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Previous slide"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSlide((prev) => (prev + 1) % showcaseSlides.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Next slide"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 bg-slate-950/65 px-2.5 py-1 rounded-full">
                      {showcaseSlides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === activeSlide ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/50'
                          }`}
                          aria-label={`Slide ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* At-a-Glance BANBEIS KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {isBn ? `${toBnDigits(estYearRaw)} খ্রি.` : estYearRaw}
                </div>
                <div className="text-xs text-slate-500">
                  {isBn ? `প্রতিষ্ঠার তারিখ: ${toBnDigits(profile.estDate)}` : `Founded: ${profile.estDate}`}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {isBn ? `${toBnDigits(profile.totalLandDecimals)} শতক` : `${profile.totalLandDecimals} Decimals`}
                </div>
                <div className="text-xs text-slate-500">
                  {isBn ? '১০০% নিজস্ব নামজারিকৃত জমি' : '100% Own Mutated Land'}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {isBn ? `${toBnDigits(totalStudents)} জন` : `${totalStudents} Students`}
                </div>
                <div className="text-xs text-slate-500">
                  {isBn ? `ছাত্রী: ${toBnDigits(totalGirls)} জন (৬ষ্ঠ–১০ম)` : `Girls: ${totalGirls} (Class 6–10)`}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {isBn ? `${toBnDigits(totalStaff)} জন` : `${totalStaff} Members`}
                </div>
                <div className="text-xs text-slate-500">
                  {isBn ? 'অনুমোদিত শিক্ষক ও কর্মচারী' : 'Approved Teachers & Staff'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: HISTORICAL NARRATIVE & AUTO-MAPPED MILESTONE TIMELINE
      ===================================================================== */}
      <section className="py-10 md:py-14 border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Full Historical Background & Founding Context (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#006A4E]">
                    {isBn ? 'প্রতিষ্ঠার পটভূমি ও গৌরবময় অভিযাত্রা' : 'Historical Background'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
                    <History className="w-5 h-5 text-[#006A4E] shrink-0" />
                    <span>{isBn ? 'বিদ্যালয়ের প্রতিষ্ঠার ইতিহাস ও পটভূমি' : 'Founding History & Heritage'}</span>
                  </h2>
                </div>

                {/* Featured Image Above Main Body Text */}
                <figure className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 shadow-2xs">
                  <div className="relative h-52 sm:h-64 md:h-72 overflow-hidden">
                    <img
                      src={
                        profile.historyImageUrl ||
                        profile.heroBannerUrl ||
                        showcaseSlides[0]?.imageUrl ||
                        profile.logoUrl
                      }
                      alt={
                        profile.historyImageCaptionBn ||
                        (isBn ? `${profile.nameBn} ক্যাম্পাস প্রাঙ্গণ` : `${profile.nameEn} Campus`)
                      }
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    <figcaption className="absolute bottom-0 inset-x-0 px-4 py-2.5 text-xs text-slate-100 flex items-center justify-between gap-2">
                      <span className="font-medium truncate">
                        {profile.historyImageCaptionBn ||
                          (isBn
                            ? `${profile.nameBn} মূল একাডেমিক ভবন ও সবুজ ক্যাম্পাস প্রাঙ্গণ`
                            : `${profile.nameEn} Main Academic Building & Campus`)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-900/90 border border-emerald-700/70 text-amber-300 font-mono text-[11px] font-bold shrink-0">
                        {isBn ? `স্থাপিত: ${toBnDigits(estYearRaw)}` : `Est: ${estYearRaw}`}
                      </span>
                    </figcaption>
                  </div>
                </figure>

                <div className="text-slate-700 text-sm sm:text-[15px] leading-relaxed text-justify space-y-4">
                  <p className="first-letter:text-3xl first-letter:font-extrabold first-letter:text-[#004D38] first-letter:mr-1.5">
                    {isBn ? profile.historyBn : profile.historyEn}
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {isBn
                      ? `ব্যানবেইস (BANBEIS) জরিপের দাপ্তরিক তথ্য অনুযায়ী, ${profile.nameBn} একটি ${profile.type} ও ${profile.management} মাধ্যমিক শিক্ষাপ্রতিষ্ঠান। বিদ্যালয়টি ${profile.division} বিভাগের অন্তর্গত ${profile.district} জেলার ${profile.upazila} উপজেলার ${profile.union} ইউনিয়নের ${toBnDigits(profile.ward)} নং ওয়ার্ডে (${profile.mouza} মৌজা) অবস্থিত। মোট ${toBnDigits(profile.totalLandDecimals)} শতক নিজস্ব অখণ্ড জমির ওপর প্রতিষ্ঠিত এই ক্যাম্পাসে শিক্ষার্থীদের জন্য রয়েছে সুপরিসর শ্রেণিকক্ষ, বিজ্ঞানাগার, সমৃদ্ধ পাঠাগার ও প্রশস্ত খেলার মাঠ।`
                      : `According to official BANBEIS survey records, ${profile.nameEn} is a co-educational secondary institution located in Ward ${profile.ward}, ${profile.union} Union, ${profile.upazila}, ${profile.district}, spanning ${profile.totalLandDecimals} decimals of own mutated campus land.`}
                  </p>
                </div>

                {/* Official Founding Highlights Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 block">
                      {isBn ? 'প্রতিষ্ঠানের ধরন ও স্তর' : 'Institution Type & Level'}
                    </span>
                    <strong className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 block">
                      {profile.type} ({profile.level})
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 block">
                      {isBn ? 'ব্যবস্থাপনা ও এমপিও' : 'Management & MPO'}
                    </span>
                    <strong className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 block">
                      {profile.management}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] text-slate-500 block">
                      {isBn ? 'জাতীয় সংসদ নির্বাচনী এলাকা' : 'Parliamentary Constituency'}
                    </span>
                    <strong className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 block">
                      {profile.constituencyName} ({isBn ? `আসন: ${toBnDigits(profile.constituencyNo)}` : `Seat: ${profile.constituencyNo}`})
                    </strong>
                  </div>
                </div>
              </div>

              {/* 3-Column Mission, Vision & Educational Ethos */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-[#006A4E] flex items-center justify-center mb-3">
                      <Target className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-2">
                      {isBn ? 'আমাদের লক্ষ্য (Mission)' : 'Our Mission'}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed text-justify">
                      {isBn ? profile.missionBn : profile.missionEn}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mb-3">
                      <Compass className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-2">
                      {isBn ? 'আমাদের উদ্দেশ্য (Vision)' : 'Our Vision'}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed text-justify">
                      {isBn ? profile.visionBn : profile.visionEn}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-[#006A4E] flex items-center justify-center mb-3">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-2">
                      {isBn ? 'শিক্ষাদর্শন ও মূল্যবোধ' : 'Educational Philosophy'}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed text-justify">
                      {isBn
                        ? 'বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের সমন্বয়ে আধুনিক পাঠদান, স্কাউটিং, গার্লস গাইড ও ক্রীড়া চর্চার মাধ্যমে শিক্ষার্থীদের মেধা ও মননের পূর্ণ বিকাশ।'
                        : 'Holistic academic and moral development across Science, Humanities, and Business Studies alongside Scouts, Girls Guide, and sports.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Chronological Milestone Timeline (5 Cols) */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="border-b border-slate-100 pb-4 mb-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    {isBn ? 'কালানুক্রমিক মাইলফলক' : 'Chronological Milestones'}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                    {isBn ? 'ক্রমবিকাশ ও ঐতিহাসিক টাইমলাইন' : 'Institutional Timeline'}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[#006A4E] font-mono text-xs font-bold">
                  {isBn ? `${toBnDigits(estYearRaw)} – বর্তমান` : `${estYearRaw} – Present`}
                </span>
              </div>

              <div className="relative pl-6 border-l-2 border-emerald-800/25 space-y-6">
                {timelineMilestones.map((ms, index) => (
                  <div key={ms.id} className="relative group">
                    {/* Timeline Node */}
                    <div
                      className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-2xs ${
                        index === 0 || index === timelineMilestones.length - 1
                          ? 'bg-amber-500 ring-4 ring-amber-100'
                          : 'bg-[#004D38] ring-4 ring-emerald-50'
                      }`}
                    />
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-emerald-700/40 transition-colors">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-xs font-extrabold text-[#004D38] bg-emerald-100/80 px-2.5 py-0.5 rounded">
                          {ms.yearBn}
                        </span>
                        {ms.badgeBn && (
                          <span className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded font-mono">
                            {ms.badgeBn}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 leading-snug">{ms.titleBn}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1">{ms.descriptionBn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: INTERACTIVE 4-TAB BANBEIS INSTITUTIONAL DOSSIER
      ===================================================================== */}
      <section id="banbeis-dossier-section" className="py-10 md:py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 space-y-6">
          {/* Header & Tab Switcher */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#006A4E]">
                {isBn ? 'ব্যানবেইস (BANBEIS) প্রাতিষ্ঠানিক ডসিয়ার' : 'Official BANBEIS Institutional Dossier'}
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 mt-0.5">
                {isBn ? 'সরকারি স্বীকৃতি, অবস্থান, ভূমি তফসিল ও অবকাঠামো তথ্য' : 'Accreditation, Location, Land & Infrastructure'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {isBn
                  ? 'নিচের ট্যাবগুলোতে ক্লিক করে প্রতিষ্ঠানের দাপ্তরিক নিবন্ধন, ভৌগোলিক অবস্থান, খতিয়ান-দাগ এবং অবকাঠামোর বিস্তারিত তথ্য দেখুন'
                  : 'Select a category tab below to inspect official registration, location, land schedule, and campus facilities'}
              </p>
            </div>

            {/* 4 Clean Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('accreditation')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'accreditation'
                    ? 'bg-[#004D38] text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>{isBn ? '১. স্বীকৃতি ও নিবন্ধন' : '1. Accreditation'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('location')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'location'
                    ? 'bg-[#004D38] text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{isBn ? '২. অবস্থান ও প্রশাসন' : '2. Location & Admin'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('land')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'land'
                    ? 'bg-[#004D38] text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>{isBn ? '৩. ভূমি ও তফসিল' : '3. Land Records'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('infrastructure')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'infrastructure'
                    ? 'bg-[#004D38] text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>{isBn ? '৪. অবকাঠামো ও সুবিধাদি' : '4. Infrastructure'}</span>
              </button>
            </div>
          </div>

          {/* TAB 1: ACCREDITATION & REGISTRATION */}
          {activeTab === 'accreditation' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-150">
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#006A4E]" />
                  <span>{isBn ? 'মৌলিক প্রাতিষ্ঠানিক পরিচিতি' : 'Basic Institutional Identity'}</span>
                </h3>
                <div className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'প্রতিষ্ঠানের নাম (বাংলায়):' : 'Institution Name (BN):'}</span>
                    <strong className="text-slate-900 text-right break-words">{profile.nameBn}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'প্রতিষ্ঠানের নাম (ইংরেজিতে):' : 'Institution Name (EN):'}</span>
                    <strong className="text-slate-900 font-mono text-right break-words">{profile.nameEn}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'ইআইআইএন (EIIN):' : 'EIIN:'}</span>
                    <strong className="text-emerald-900 font-mono tabular-nums">{profile.eiin}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'বিদ্যালয় কোড (School Code):' : 'School Code:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums">{profile.schoolCode}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'প্রতিষ্ঠার তারিখ:' : 'Established Date:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums">{profile.estDate}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#006A4E]" />
                  <span>{isBn ? 'সরকারি স্বীকৃতি ও এমপিওভুক্তির বিবরণ' : 'Recognition & MPO Details'}</span>
                </h3>
                <div className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'প্রতিষ্ঠানের ধরন ও স্তর:' : 'Type & Level:'}</span>
                    <strong className="text-slate-900 text-right break-words">{profile.type} ({profile.level})</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'ব্যবস্থাপনা ও এমপিও স্ট্যাটাস:' : 'Management & MPO:'}</span>
                    <strong className="text-emerald-800 text-right break-words">{profile.mpoStatus}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'নিম্ন মাধ্যমিক এমপিওভুক্তির তারিখ:' : 'Lower Secondary MPO Date:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums">{profile.mpoDateLowerSecondary}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'মাধ্যমিক স্তর এমপিওভুক্তির তারিখ:' : 'Secondary MPO Date:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums">{profile.mpoDateSecondary}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'সর্বশেষ স্বীকৃতির মেয়াদ শেষ হওয়ার তারিখ:' : 'Recognition Valid Until:'}</span>
                    <strong className="text-amber-800 font-mono tabular-nums">{profile.recognitionValidUntil}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GEOGRAPHIC LOCATION & ADMINISTRATION */}
          {activeTab === 'location' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-150">
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#006A4E]" />
                  <span>{isBn ? 'প্রশাসনিক ও ভৌগোলিক অবস্থান' : 'Administrative & Geographic Location'}</span>
                </h3>
                <div className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'বিভাগ ও জেলা:' : 'Division & District:'}</span>
                    <strong className="text-slate-900 text-right break-words">{profile.division} · {profile.district}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'উপজেলা / থানা:' : 'Upazila:'}</span>
                    <strong className="text-slate-900 text-right break-words">{profile.upazila}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'ইউনিয়ন ও ওয়ার্ড নং:' : 'Union & Ward:'}</span>
                    <strong className="text-slate-900 text-right break-words">
                      {profile.union} (ওয়ার্ড নং: {toBnDigits(profile.ward)})
                    </strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'মৌজা ও গ্রাম:' : 'Mouza & Village:'}</span>
                    <strong className="text-slate-900 text-right break-words">{profile.mouza} · {profile.village}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'ডাকঘর ও পোস্ট কোড:' : 'Post Office & Code:'}</span>
                    <strong className="text-slate-900 font-mono text-right break-words">
                      {profile.postOffice} - {profile.postCode}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5 flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#006A4E]" />
                  <span>{isBn ? 'সংসদীয় আসন ও দাপ্তরিক যোগাযোগ' : 'Constituency & Official Contact'}</span>
                </h3>
                <div className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'জাতীয় সংসদ নির্বাচনী এলাকা:' : 'Constituency:'}</span>
                    <strong className="text-slate-900 text-right break-words">
                      {profile.constituencyName} (নির্বাচনী এলাকা নং: {toBnDigits(profile.constituencyNo)})
                    </strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'প্রধান শিক্ষকের দাপ্তরিক মোবাইল:' : 'Official Mobile:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums">{profile.mobile}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'বিকল্প যোগাযোগ নম্বর:' : 'Alternate Phone:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums">{profile.phone}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'অফিসিয়াল ই-মেইল:' : 'Official Email:'}</span>
                    <strong className="text-slate-900 font-mono break-all">{profile.email}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'ওয়েব পোর্টাল:' : 'Website:'}</span>
                    <strong className="text-[#006A4E] font-mono break-all">{profile.website}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LAND RECORDS & SCHEDULE */}
          {activeTab === 'land' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-150">
              <div className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5 flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#006A4E]" />
                  <span>{isBn ? 'ব্যানবেইস ভূমি তফসিল ও মালিকানা বিবরণী' : 'Official Land Schedule & Ownership'}</span>
                </h3>
                <div className="divide-y divide-slate-200/80 text-xs sm:text-sm">
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'জমির মালিকানার ধরন:' : 'Ownership Type:'}</span>
                    <strong className="text-emerald-900 break-words">{isBn ? '১০০% নিজস্ব ও নামজারিকৃত (দখলস্বত্বে)' : '100% Own & Mutated'}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'মোট অখণ্ড জমির পরিমাণ:' : 'Total Continuous Land:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums">
                      {toBnDigits(profile.totalLandDecimals)} শতক (শতাংশ)
                    </strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'মৌজার নাম:' : 'Mouza Name:'}</span>
                    <strong className="text-slate-900 break-words">{profile.mouza}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'খতিয়ান নম্বরসমূহ:' : 'Khatian Numbers:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums text-right break-words">{profile.khatianNos}</strong>
                  </div>
                  <div className="py-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className="text-slate-500">{isBn ? 'দাগ নম্বরসমূহ:' : 'Dag Numbers:'}</span>
                    <strong className="text-slate-900 font-mono tabular-nums text-right break-words">{profile.dagNos}</strong>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-emerald-950 text-white rounded-2xl p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="border-b border-emerald-800 pb-3">
                    <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                      {isBn ? 'ভূমি ব্যবহারের আনুপাতিক চিত্র' : 'Land Usage Breakdown'}
                    </span>
                    <h4 className="font-bold text-base sm:text-lg mt-0.5">
                      {isBn
                        ? `মোট ${toBnDigits(profile.totalLandDecimals)} শতক জমির ব্যবহার বণ্টন`
                        : `Distribution of ${profile.totalLandDecimals} Decimals Land`}
                    </h4>
                  </div>

                  {/* Proportional Progress Bar */}
                  <div className="w-full bg-emerald-900 rounded-full h-4 overflow-hidden flex p-0.5 gap-0.5">
                    <div
                      style={{ width: `${profile.buildingCoveragePercent}%` }}
                      className="bg-emerald-400 h-full rounded-l-full"
                      title={`ভবন: ${profile.buildingCoveragePercent}%`}
                    />
                    <div
                      style={{ width: `${profile.playgroundCoveragePercent}%` }}
                      className="bg-amber-400 h-full"
                      title={`খেলার মাঠ: ${profile.playgroundCoveragePercent}%`}
                    />
                    <div
                      style={{ width: `${Math.max(2, profile.shahidMinarCoveragePercent)}%` }}
                      className="bg-rose-400 h-full rounded-r-full"
                      title={`শহিদ মিনার: ${profile.shahidMinarCoveragePercent}%`}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-2 text-center">
                    <div className="p-3 rounded-xl bg-emerald-900/70 border border-emerald-800">
                      <span className="text-[11px] text-emerald-200 block">{isBn ? 'একাডেমিক ভবন' : 'Buildings'}</span>
                      <strong className="text-base font-extrabold text-white font-mono tabular-nums mt-0.5 block">
                        {toBnDigits(profile.buildingCoveragePercent)}%
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-900/70 border border-emerald-800">
                      <span className="text-[11px] text-amber-200 block">{isBn ? 'খেলার মাঠ' : 'Playground'}</span>
                      <strong className="text-base font-extrabold text-amber-300 font-mono tabular-nums mt-0.5 block">
                        {toBnDigits(profile.playgroundCoveragePercent)}%
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-900/70 border border-emerald-800">
                      <span className="text-[11px] text-rose-200 block">{isBn ? 'শহিদ মিনার ও অন্যান্য' : 'Shahid Minar'}</span>
                      <strong className="text-base font-extrabold text-white font-mono tabular-nums mt-0.5 block">
                        {toBnDigits(profile.shahidMinarCoveragePercent)}%
                      </strong>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-emerald-300/90 mt-5 pt-3 border-t border-emerald-800/80">
                  {isBn
                    ? '* ব্যানবেইস বার্ষিক শিক্ষাপ্রতিষ্ঠান জরিপের ভূমি তফসিল অনুযায়ী শতভাগ জমি প্রতিষ্ঠানের অনুকূলে নামজারিকৃত।'
                    : '* 100% of the land is officially mutated in favor of the institution per BANBEIS records.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: INFRASTRUCTURE, ICT & CO-CURRICULAR (Reused from central data.facilities) */}
          {activeTab === 'infrastructure' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(data.facilities || []).map((fac) => (
                  <div
                    key={fac.id}
                    className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col justify-between hover:border-emerald-700/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-[#006A4E]" />
                        {fac.countBadge && (
                          <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[10.5px] font-bold font-mono">
                            {fac.countBadge}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">
                        {isBn ? fac.titleBn : fac.titleEn || fac.titleBn}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1 line-clamp-3">
                        {isBn ? fac.descriptionBn : fac.descriptionEn || fac.descriptionBn}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => navigateTo('/facilities/')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer"
                >
                  <span>{isBn ? 'সকল অবকাঠামো ও সহশিক্ষা কার্যক্রম বিস্তারিত দেখুন' : 'Explore All Campus Facilities'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: DIRECT REUSE OF EXISTING <LeadershipMessages /> MODULE
          (Zero Code or CMS Field Duplication)
      ===================================================================== */}
      <LeadershipMessages />
    </div>
  );
};
