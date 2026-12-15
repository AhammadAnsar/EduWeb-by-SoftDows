import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { defaultSchoolData } from '../../data/defaultSchoolData';
import { FacilityItem } from '../../types/school';
import {
  FlaskConical,
  BookOpen,
  MonitorPlay,
  Camera,
  Trophy,
  Droplets,
  Wifi,
  Building2,
  DoorOpen,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Landmark,
  Cpu,
  Zap,
  X,
  Maximize2,
  Layers,
  Compass
} from 'lucide-react';

const toBnDigits = (val: string | number | undefined | null): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

export const FacilitiesSection: React.FC = () => {
  const { data, language } = useSchool();
  const isBn = language === 'bn';
  const { profile } = data;

  const infra = data.infrastructureConfig || defaultSchoolData.infrastructureConfig!;
  const buildings = infra.buildings || [];
  const roomAllocations = infra.roomAllocations || [];
  const wash = infra.washAndUtility || defaultSchoolData.infrastructureConfig!.washAndUtility;

  // Reuse existing facility photos & campus gallery photos for the Widescreen Panorama Stage (Zero Duplication)
  const carouselSlides = useMemo(() => {
    const fromFacilities = (data.facilities || []).map((f) => ({
      id: `fac-slide-${f.id}`,
      imageUrl: f.imageUrl || profile.heroBannerUrl,
      title: isBn ? f.titleBn : f.titleEn || f.titleBn,
      subtitle: isBn ? f.descriptionBn : f.descriptionEn || f.descriptionBn,
      badge: f.countBadge || (isBn ? 'ক্যাম্পাস অবকাঠামো' : 'Infrastructure')
    }));
    const fromCampusGallery = (data.gallery || [])
      .filter((g) => g.category === 'campus' || g.category === 'academic')
      .map((g) => ({
        id: `gal-slide-${g.id}`,
        imageUrl: g.imageUrl,
        title: isBn ? g.titleBn : g.titleEn || g.titleBn,
        subtitle: g.captionBn || profile.nameBn,
        badge: isBn ? 'ভৌত অবকাঠামো' : 'Campus View'
      }));
    const merged = [...fromFacilities, ...fromCampusGallery].filter((s) => Boolean(s.imageUrl));
    return merged.length > 0
      ? merged.slice(0, 7)
      : [
          {
            id: 'fallback-infra',
            imageUrl: profile.heroBannerUrl || profile.logoUrl,
            title: profile.nameBn,
            subtitle: `${profile.upazila}, ${profile.district}`,
            badge: 'মূল ক্যাম্পাস'
          }
        ];
  }, [data.facilities, data.gallery, isBn, profile]);

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedFacility, setSelectedFacility] = useState<FacilityItem | null>(null);
  const [activeFacilityIndex, setActiveFacilityIndex] = useState(0);
  const [roomFilter, setRoomFilter] = useState<'all' | 'academic' | 'lab' | 'admin'>('all');

  useEffect(() => {
    if (carouselSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [carouselSlides.length]);

  const filteredRooms = useMemo(() => {
    if (roomFilter === 'all') return roomAllocations;
    return roomAllocations.filter((r) => {
      const txt = `${r.roomTypeBn} ${r.usageBn}`.toLowerCase();
      if (roomFilter === 'academic') {
        return txt.includes('শ্রেণি') || txt.includes('মাল্টিমিডিয়া') || txt.includes('পাঠদান');
      }
      if (roomFilter === 'lab') {
        return (
          txt.includes('বিজ্ঞানাগার') ||
          txt.includes('ল্যাব') ||
          txt.includes('পাঠাগার') ||
          txt.includes('কম্পিউটার') ||
          txt.includes('গ্রন্থাগার')
        );
      }
      return (
        txt.includes('প্রধান') ||
        txt.includes('অফিস') ||
        txt.includes('শিক্ষক') ||
        txt.includes('কমনরুম') ||
        txt.includes('স্টোর')
      );
    });
  }, [roomAllocations, roomFilter]);

  const getIcon = (iconName: string, className = 'w-5 h-5') => {
    switch (iconName) {
      case 'FlaskConical':
        return <FlaskConical className={className} />;
      case 'BookOpen':
        return <BookOpen className={className} />;
      case 'MonitorPlay':
        return <MonitorPlay className={className} />;
      case 'Camera':
        return <Camera className={className} />;
      case 'Trophy':
        return <Trophy className={className} />;
      case 'Droplets':
        return <Droplets className={className} />;
      case 'Building2':
        return <Building2 className={className} />;
      default:
        return <ShieldCheck className={className} />;
    }
  };

  const containerRef = useRef<HTMLDivElement | null>(null);

  const scrollToBlock = (id: string) => {
    const doc = containerRef.current?.ownerDocument || document;
    const el = doc.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const activeSpotlightFacility =
    data.facilities[activeFacilityIndex] || data.facilities[0] || null;

  return (
    <div ref={containerRef} id="facilities" className="bg-white">
      {/* =====================================================================
          SECTION 1: ARCHITECTURAL MASTERPLAN PANORAMA & FILMSTRIP STAGE
          (Deep Architectural Slate/Forest Canvas — Completely distinct from /about/)
      ===================================================================== */}
      <section className="relative bg-[#004433] text-white overflow-hidden py-10 md:py-14 border-b border-emerald-900">
        <div className="relative z-10 max-w-7xl mx-auto px-4 space-y-5">
          {/* Compact Quick-Navigation Strip (No duplicate page title/description below breadcrumb) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-800/60">
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium">
              <Compass className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {isBn
                  ? 'ব্যানবেইস ভৌত অবকাঠামো ও ক্যাম্পাস মাস্টারপ্ল্যান'
                  : 'BANBEIS Physical Infrastructure & Campus Masterplan'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300 font-semibold">
                {isBn
                  ? `মোট অখণ্ড জমি: ${toBnDigits(profile.totalLandDecimals)} শতক`
                  : `Total Land: ${profile.totalLandDecimals} Decimals`}
              </span>
            </div>

            {/* Clean Architectural Section Jump Links */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollToBlock('buildings-rooms-section')}
                className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border border-white/15"
              >
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{isBn ? 'ভবন ও কক্ষ ছক' : 'Buildings & Rooms'}</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToBlock('facility-cards-section')}
                className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border border-white/15"
              >
                <FlaskConical className="w-3.5 h-3.5 text-emerald-300" />
                <span>{isBn ? 'ল্যাব ও পাঠাগার' : 'Labs & Library'}</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToBlock('wash-ict-section')}
                className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Droplets className="w-3.5 h-3.5" />
                <span>{isBn ? 'ওয়াশ ব্লক ও আইসিটি' : 'WASH & ICT'}</span>
              </button>
            </div>
          </div>

          {/* Main Panorama Stage + Interactive Land Masterplan Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 8 Cols: Widescreen Panorama Viewer (Zero Horizontal Scrollbar) */}
            <div className="lg:col-span-8 flex flex-col justify-between bg-slate-950/70 rounded-2xl border border-white/15 overflow-hidden shadow-xl">
              <div className="relative aspect-16/9 lg:aspect-auto lg:flex-1 min-h-[280px] sm:min-h-[360px] w-full bg-slate-950 overflow-hidden">
                {carouselSlides.map((slide, idx) => (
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
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                    {/* Top Badge Overlay */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-md bg-slate-950/75 backdrop-blur-xs border border-white/15 text-amber-300 text-xs font-bold">
                        {slide.badge}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-slate-950/75 backdrop-blur-xs border border-white/15 text-emerald-200 font-mono text-xs">
                        {toBnDigits(idx + 1)} / {toBnDigits(carouselSlides.length)}
                      </span>
                    </div>

                    {/* Slide Caption Overlay */}
                    <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div className="space-y-1 max-w-xl">
                        <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                          {slide.title}
                        </h2>
                        <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                          {slide.subtitle}
                        </p>
                      </div>

                      {carouselSlides.length > 1 && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSlide(
                                (prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length
                              )
                            }
                            className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                            aria-label="Previous image"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSlide((prev) => (prev + 1) % carouselSlides.length)
                            }
                            className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                            aria-label="Next image"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Non-Scrolling Slide Selector Bar (No Horizontal Scrollbar) */}
              <div className="px-4 py-3 bg-slate-950 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {carouselSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                        idx === activeSlide
                          ? 'bg-amber-400 text-slate-950 font-bold shadow-2xs'
                          : 'bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      {toBnDigits(idx + 1)}. {slide.title.split(' ')[0]}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {carouselSlides.map((slide, idx) => (
                    <button
                      key={`dot-${slide.id}`}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={slide.title}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeSlide
                          ? 'w-6 bg-amber-400'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Architectural Land Masterplan & Structural Summary Panel */}
            <div className="lg:col-span-4 bg-white/6 backdrop-blur-xs rounded-2xl border border-white/15 p-5 sm:p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <div>
                    <span className="text-[11px] text-amber-300 font-semibold block">
                      ভূমি ও জরিপ খতিয়ান (Auto-Mapped)
                    </span>
                    <h3 className="text-base font-extrabold text-white mt-0.5">
                      ক্যাম্পাস ভূমি ব্যবহারের নকশা
                    </h3>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-xl font-extrabold text-amber-300">
                      {toBnDigits(profile.totalLandDecimals)}
                    </span>
                    <span className="text-xs text-emerald-200 block">শতক অখণ্ড জমি</span>
                  </div>
                </div>

                {/* Architectural Segmented Bar */}
                <div className="space-y-2">
                  <div className="w-full h-4 rounded-lg overflow-hidden flex bg-slate-950/70 p-0.5 gap-0.5">
                    <div
                      style={{ width: `${profile.buildingCoveragePercent}%` }}
                      className="bg-emerald-400 h-full rounded-l-md"
                      title={`ভবন: ${profile.buildingCoveragePercent}%`}
                    />
                    <div
                      style={{ width: `${profile.playgroundCoveragePercent}%` }}
                      className="bg-amber-400 h-full"
                      title={`খেলার মাঠ: ${profile.playgroundCoveragePercent}%`}
                    />
                    <div
                      style={{ width: `${Math.max(2, profile.shahidMinarCoveragePercent)}%` }}
                      className="bg-rose-400 h-full rounded-r-md"
                      title={`শহিদ মিনার: ${profile.shahidMinarCoveragePercent}%`}
                    />
                  </div>

                  <div className="space-y-2 pt-2 text-xs">
                    <div className="flex items-center justify-between py-1.5 border-b border-white/10">
                      <span className="flex items-center gap-2 text-emerald-100">
                        <span className="w-2.5 h-2.5 rounded-xs bg-emerald-400 shrink-0" />
                        <span>একাডেমিক ও প্রশাসনিক ভবন</span>
                      </span>
                      <strong className="font-mono text-white">
                        {toBnDigits(profile.buildingCoveragePercent)}%
                      </strong>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-white/10">
                      <span className="flex items-center gap-2 text-emerald-100">
                        <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 shrink-0" />
                        <span>উন্মুক্ত খেলার মাঠ ও প্রাঙ্গণ</span>
                      </span>
                      <strong className="font-mono text-white">
                        {toBnDigits(profile.playgroundCoveragePercent)}%
                      </strong>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-white/10">
                      <span className="flex items-center gap-2 text-emerald-100">
                        <span className="w-2.5 h-2.5 rounded-xs bg-rose-400 shrink-0" />
                        <span>শহিদ মিনার ও সবুজ চত্বর</span>
                      </span>
                      <strong className="font-mono text-white">
                        {toBnDigits(profile.shahidMinarCoveragePercent)}%
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Cadastral Survey Metadata */}
                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950/45 border border-white/10">
                    <span className="text-emerald-300/80 text-[11px] block">মৌজা ও ইউনিয়ন</span>
                    <strong className="text-white font-semibold mt-0.5 block">
                      {profile.mouza}, {profile.union}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/45 border border-white/10">
                    <span className="text-emerald-300/80 text-[11px] block">খতিয়ান নং</span>
                    <strong className="text-amber-300 font-mono mt-0.5 block">
                      {toBnDigits(profile.khatianNos)}
                    </strong>
                  </div>
                  <div className="col-span-2 p-3 rounded-xl bg-slate-950/45 border border-white/10">
                    <span className="text-emerald-300/80 text-[11px] block">দাগ নম্বরসমূহ (ব্যানবেইস রেকর্ড)</span>
                    <strong className="text-white font-mono text-[11px] mt-0.5 block leading-relaxed">
                      {toBnDigits(profile.dagNos)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Bottom Summary Strip inside Masterplan Panel */}
              <div className="pt-3 border-t border-white/15 grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-base font-extrabold text-white font-mono">
                    {toBnDigits(buildings.length)}টি
                  </div>
                  <div className="text-[11px] text-emerald-200/80">ভবন</div>
                </div>
                <div className="border-x border-white/15">
                  <div className="text-base font-extrabold text-amber-300 font-mono">১২টি</div>
                  <div className="text-[11px] text-emerald-200/80">মোট কক্ষ</div>
                </div>
                <div>
                  <div className="text-base font-extrabold text-emerald-300 font-mono">১০০%</div>
                  <div className="text-[11px] text-emerald-200/80">নিজস্ব ভূমি</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: ARCHITECTURAL BUILDING ELEVATION & INTERACTIVE ROOM LEDGER
          (Warm Architectural Stone Surface — Distinct from Section 1 & 3)
      ===================================================================== */}
      <section
        id="buildings-rooms-section"
        className="relative py-12 md:py-16 bg-[#F6F5F0] border-b border-stone-200/90 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 space-y-10">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-300/80 pb-5">
            <div>
              <div className="text-xs font-semibold text-emerald-900 flex items-center gap-2 mb-1">
                <Layers className="w-4 h-4 text-amber-700" />
                <span>ব্যানবেইস ভবন ও কক্ষ বিন্যাস প্রতিবেদন</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {isBn
                  ? 'ভবন কাঠামো ও কক্ষভিত্তিক ব্যবহারিক রেজিস্টার'
                  : 'Building Structural Specs & Room Allocation Ledger'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md">
              {isBn
                ? 'শিক্ষা প্রকৌশল অধিদপ্তর (EED) ও বিদ্যালয় অর্থায়নে নির্মিত ভবনসমূহের ছবিসহ ফাউন্ডেশন এবং কক্ষভিত্তিক বরাদ্দ।'
                : 'Structural specifications of campus buildings with photos and room-by-room allocation.'}
            </p>
          </div>

          {/* Part 2A: Architectural Building Blueprint Cards with Photos & Zero-Empty-Space Adaptive Grid */}
          <div
            className={`grid grid-cols-1 gap-6 ${
              buildings.length === 1
                ? 'md:grid-cols-1'
                : buildings.length === 3 || (buildings.length > 4 && buildings.length % 3 === 0)
                ? 'md:grid-cols-3'
                : 'md:grid-cols-2'
            }`}
          >
            {buildings.map((bld, idx) => {
              const useThreeCols =
                buildings.length === 3 || (buildings.length > 4 && buildings.length % 3 === 0);
              const isFullWidthCard =
                buildings.length === 1 ||
                (!useThreeCols && buildings.length > 2 && buildings.length % 2 === 1 && idx === buildings.length - 1);
              const bldPhoto =
                bld.imageUrl ||
                data.gallery.find((g) => g.category === 'campus')?.imageUrl ||
                profile.heroBannerUrl;

              return (
                <div
                  key={bld.id}
                  className={`bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden ${
                    isFullWidthCard
                      ? 'md:col-span-2 grid grid-cols-1 lg:grid-cols-12 items-stretch'
                      : 'flex flex-col justify-between'
                  }`}
                >
                  {/* Building Photo Showcase */}
                  <div
                    className={`relative bg-slate-950 overflow-hidden ${
                      isFullWidthCard
                        ? 'lg:col-span-5 min-h-[230px] sm:min-h-[260px]'
                        : 'aspect-16/9 w-full'
                    }`}
                  >
                    <img
                      src={bldPhoto}
                      alt={bld.nameBn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-xs border border-amber-400/40 text-amber-300 font-mono text-xs font-extrabold">
                        ভবন - ০{toBnDigits(idx + 1)}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-emerald-950/85 backdrop-blur-xs border border-emerald-500/30 text-emerald-200 text-[11px] font-semibold">
                        {bld.conditionBn}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                      <span className="text-xs font-medium text-emerald-200 truncate">
                        {bld.agencyBn}
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                        {bld.roomsCountBn}
                      </span>
                    </div>
                  </div>

                  {/* Building Structural Details Column */}
                  <div
                    className={`flex flex-col justify-between ${
                      isFullWidthCard ? 'lg:col-span-7' : 'flex-1'
                    }`}
                  >
                    {/* Top Architectural Blueprint Header */}
                    <div className="bg-gradient-to-r from-slate-900 via-[#0E2A23] to-slate-900 text-white px-5 py-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex flex-col items-center justify-center shrink-0 font-mono">
                          <span className="text-[8px] uppercase tracking-wider text-amber-200/80">
                            BLDG
                          </span>
                          <span className="text-xs font-extrabold">০{toBnDigits(idx + 1)}</span>
                        </div>
                        <div>
                          <div className="text-[11px] text-emerald-300 font-medium">
                            {bld.agencyBn}
                          </div>
                          <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                            {bld.nameBn}
                          </h3>
                        </div>
                      </div>

                      {/* Mini Architectural Building Elevation SVG */}
                      <svg
                        className="w-12 h-10 text-emerald-400/70 shrink-0 hidden sm:block"
                        viewBox="0 0 64 48"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <rect
                          x="6"
                          y="14"
                          width="52"
                          height="30"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path d="M2 44H62" stroke="#fbbf24" strokeWidth="2" />
                        <path d="M4 14L32 4L60 14" stroke="currentColor" strokeWidth="1.5" />
                        <rect
                          x="12"
                          y="20"
                          width="8"
                          height="8"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                        <rect
                          x="28"
                          y="20"
                          width="8"
                          height="8"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                        <rect
                          x="44"
                          y="20"
                          width="8"
                          height="8"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                        <rect
                          x="28"
                          y="32"
                          width="8"
                          height="12"
                          stroke="#fbbf24"
                          strokeWidth="1.2"
                        />
                      </svg>
                    </div>

                    {/* Building Structural Attributes Grid */}
                    <div
                      className={`p-5 grid grid-cols-2 ${
                        useThreeCols ? 'sm:grid-cols-2' : 'sm:grid-cols-4'
                      } gap-3.5 text-xs bg-white`}
                    >
                      <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70">
                        <span className="text-slate-500 block text-[11px]">নির্মাণ প্রকৃতি</span>
                        <strong className="text-slate-900 font-bold mt-0.5 block">
                          {bld.typeBn}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70">
                        <span className="text-slate-500 block text-[11px]">ফাউন্ডেশন (ভিত)</span>
                        <strong className="text-slate-900 font-bold mt-0.5 block">
                          {bld.foundationBn}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70">
                        <span className="text-slate-500 block text-[11px]">বর্তমান তলা</span>
                        <strong className="text-slate-900 font-bold mt-0.5 block">
                          {bld.floorsBn}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70">
                        <span className="text-emerald-800 block text-[11px]">মোট কক্ষ সংখ্যা</span>
                        <strong className="text-emerald-950 font-extrabold font-mono mt-0.5 block">
                          {bld.roomsCountBn}
                        </strong>
                      </div>
                    </div>

                    <div className="px-5 py-3 bg-stone-50 border-t border-stone-200/80 flex items-center justify-between text-xs text-slate-600">
                      <span>
                        কাঠামোগত অবস্থা:{' '}
                        <strong className="text-emerald-800">{bld.conditionBn}</strong>
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        ব্যানবেইস জরিপ ভেরিফাইড
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Part 2B: Interactive Room Allocation Ledger with Filter Bar */}
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shrink-0">
                  <DoorOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                    {isBn
                      ? 'কক্ষভিত্তিক বরাদ্দ ও সুবিধাদি রেজিস্টার (১২টি কক্ষ)'
                      : 'Room-by-Room Allocation Register'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBn
                      ? 'বিভাগ অনুযায়ী ফিল্টার করে কক্ষের সংখ্যা ও আসবাবপত্রের বিবরণ দেখুন'
                      : 'Filter rooms by functional category'}
                  </p>
                </div>
              </div>

              {/* Functional Interactive Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-xl border border-stone-200/80">
                {[
                  { id: 'all', labelBn: 'সকল কক্ষ' },
                  { id: 'academic', labelBn: 'শ্রেণিকক্ষ' },
                  { id: 'lab', labelBn: 'ল্যাব ও পাঠাগার' },
                  { id: 'admin', labelBn: 'প্রশাসনিক ও অন্যান্য' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoomFilter(tab.id as typeof roomFilter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      roomFilter === tab.id
                        ? 'bg-[#004D38] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.labelBn}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-stone-100/80 text-slate-700 font-bold border-b border-stone-200 text-xs">
                    <th className="py-3.5 px-5 w-14 text-center">ক্রমিক</th>
                    <th className="py-3.5 px-5">কক্ষের ধরন ও নাম</th>
                    <th className="py-3.5 px-4 text-center whitespace-nowrap">বরাদ্দকৃত কক্ষ</th>
                    <th className="py-3.5 px-5">প্রধান ব্যবহার</th>
                    <th className="py-3.5 px-5">আসবাবপত্র, ধারণক্ষমতা ও সরঞ্জাম বিবরণী</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/70 text-xs">
                  {filteredRooms.map((rm, index) => (
                    <tr key={rm.id} className="hover:bg-emerald-50/35 transition-colors">
                      <td className="py-3.5 px-5 text-center font-mono font-bold text-slate-400">
                        {toBnDigits(String(index + 1).padStart(2, '0'))}
                      </td>
                      <td className="py-3.5 px-5 font-extrabold text-slate-900 text-xs sm:text-sm">
                        {rm.roomTypeBn}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-extrabold text-[#004D38] whitespace-nowrap">
                        {rm.countBn}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 font-medium">{rm.usageBn}</td>
                      <td className="py-3.5 px-5 text-slate-600 leading-relaxed">
                        {rm.capacityOrNoteBn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: INTERACTIVE MAGAZINE SPOTLIGHT FOR LABS & CAMPUS AMENITIES
          (Crisp Editorial White Surface with Interactive Split Spotlight + Gallery)
      ===================================================================== */}
      <section id="facility-cards-section" className="py-12 md:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="text-xs font-semibold text-[#006A4E] mb-1">
                {isBn ? 'বিশেষায়িত ল্যাবরেটরি, পাঠাগার ও একাডেমিক সুবিধাদি' : 'Specialized Laboratories & Campus Amenities'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {isBn
                  ? 'ছবিসহ ল্যাবরেটরি ও ক্যাম্পাস সুবিধা প্রদর্শনী'
                  : 'Interactive Laboratories & Campus Amenities Showcase'}
              </h2>
            </div>

            {/* Facility Quick Selector Pills (Functional Buttons) */}
            <div className="flex flex-wrap gap-1.5">
              {data.facilities.map((fac, idx) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => setActiveFacilityIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeFacilityIndex === idx
                      ? 'bg-emerald-950 text-amber-300 shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isBn ? fac.titleBn : fac.titleEn || fac.titleBn}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Featured Spotlight Banner for Selected Facility */}
          {activeSpotlightFacility && (
            <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-xs">
              <div
                onClick={() => setSelectedFacility(activeSpotlightFacility)}
                className="lg:col-span-7 relative aspect-16/10 lg:aspect-auto lg:min-h-[340px] bg-slate-950 overflow-hidden group cursor-pointer"
              >
                <img
                  src={activeSpotlightFacility.imageUrl || profile.heroBannerUrl}
                  alt={activeSpotlightFacility.titleBn}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFacility(activeSpotlightFacility);
                  }}
                  className="absolute bottom-4 right-4 px-3.5 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 text-white text-xs font-bold flex items-center gap-1.5 backdrop-blur-xs cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>বড় ছবি দেখুন</span>
                </button>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-white via-white to-emerald-50/40">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-11 h-11 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center">
                      {getIcon(activeSpotlightFacility.iconName, 'w-5 h-5')}
                    </div>
                    {activeSpotlightFacility.countBadge && (
                      <span className="font-mono text-xs font-extrabold text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                        {activeSpotlightFacility.countBadge}
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-mono text-slate-400 mb-1">
                      সুবিধা ক্রমিক ০{toBnDigits(activeFacilityIndex + 1)} / ০{toBnDigits(data.facilities.length)}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                      {isBn ? activeSpotlightFacility.titleBn : activeSpotlightFacility.titleEn}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-justify">
                    {isBn
                      ? activeSpotlightFacility.descriptionBn
                      : activeSpotlightFacility.descriptionEn || activeSpotlightFacility.descriptionBn}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>শিক্ষার্থীদের ব্যবহারের জন্য উন্মুক্ত ও সচল</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFacilityIndex(
                          (prev) => (prev - 1 + data.facilities.length) % data.facilities.length
                        )
                      }
                      className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
                      aria-label="Previous facility"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFacilityIndex((prev) => (prev + 1) % data.facilities.length)
                      }
                      className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
                      aria-label="Next facility"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Photo Cards Strip Below Spotlight */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {data.facilities.map((fac, idx) => {
              const isSelected = idx === activeFacilityIndex;
              return (
                <article
                  key={fac.id}
                  onClick={() => {
                    setActiveFacilityIndex(idx);
                    setSelectedFacility(fac);
                  }}
                  className={`group rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-50/20 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-emerald-500/60'
                  }`}
                >
                  <div>
                    <div className="aspect-16/9 bg-slate-100 relative overflow-hidden">
                      <img
                        src={fac.imageUrl || profile.heroBannerUrl}
                        alt={fac.titleBn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                        <span className="text-xs font-mono text-amber-300 font-bold">
                          ০{toBnDigits(idx + 1)}. {fac.countBadge}
                        </span>
                        <Maximize2 className="w-3.5 h-3.5 opacity-80 group-hover:opacity-100" />
                      </div>
                    </div>

                    <div className="p-4">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-[#006A4E] transition-colors">
                        {isBn ? fac.titleBn : fac.titleEn}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                        {isBn ? fac.descriptionBn : fac.descriptionEn}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: DUAL-TONE WASH SANCTUARY & SMART ICT/SECURITY ARCHITECTURE
          (Asymmetric Contrast Section: Left Aqua/Sky Oasis + Right Deep Emerald Tech Grid)
      ===================================================================== */}
      <section
        id="wash-ict-section"
        className="py-12 md:py-16 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="max-w-3xl">
            <div className="text-xs font-semibold text-sky-800 mb-1">
              {isBn
                ? 'ব্যানবেইস স্বাস্থ্যবিধি, স্যানিটেশন ও ডিজিটাল ইউটিলিটি মানদণ্ড'
                : 'BANBEIS Hygiene, Sanitation & Smart Utility Standards'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isBn
                ? 'ওয়াশ ব্লক, নিরাপদ পানীয় জল এবং আইসিটি ও ক্যাম্পাস নিরাপত্তা'
                : 'WASH Block, Safe Drinking Water & Smart Campus Utilities'}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 6 Cols: Hygienic WASH Block & Safe Water Oasis (Aqua/Teal Theme) */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-sky-200/90 bg-gradient-to-br from-sky-50/90 via-white to-teal-50/60 p-6 sm:p-7 flex flex-col justify-between shadow-2xs">
              {/* Decorative Water Wave Vector */}
              <svg
                className="absolute right-0 bottom-0 w-48 h-48 text-sky-500/8 pointer-events-none"
                viewBox="0 0 200 200"
                fill="currentColor"
              >
                <path d="M100 0C100 0 20 80 20 135C20 175 55 200 100 200C145 200 180 175 180 135C180 80 100 0 100 0Z" />
              </svg>

              <div className="relative z-10 space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-sky-200/70 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-sky-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Droplets className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-sky-800">
                        স্বাস্থ্যসম্মত স্যানিটেশন ও সুপেয় পানি
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        ওয়াশ ব্লক, টয়লেট ও নিরাপদ পানীয় জল
                      </h3>
                    </div>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <span className="text-sm font-extrabold text-sky-900 block">
                      {wash.totalToiletsBn}
                    </span>
                    <span className="text-[11px] text-emerald-700 font-semibold">১০০% সচল</span>
                  </div>
                </div>

                {/* Gender-Segregated Toilet Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-white/90 border border-sky-200/80">
                    <span className="text-[11px] text-slate-500 block">ছাত্রদের পৃথক টয়লেট</span>
                    <strong className="text-xs sm:text-sm font-extrabold text-slate-900 mt-1 block">
                      {wash.boysToiletsBn}
                    </strong>
                  </div>
                  <div className="p-4 rounded-xl bg-white/90 border border-teal-300/80">
                    <span className="text-[11px] text-teal-800 font-semibold block">
                      ছাত্রীদের ওয়াশ ব্লক
                    </span>
                    <strong className="text-xs sm:text-sm font-extrabold text-teal-950 mt-1 block">
                      {wash.girlsToiletsBn}
                    </strong>
                  </div>
                  <div className="p-4 rounded-xl bg-white/90 border border-sky-200/80">
                    <span className="text-[11px] text-slate-500 block">শিক্ষক ও স্টাফ টয়লেট</span>
                    <strong className="text-xs sm:text-sm font-extrabold text-slate-900 mt-1 block">
                      {wash.staffToiletsBn}
                    </strong>
                  </div>
                </div>

                {/* Safe Water & Hygiene Specs */}
                <div className="space-y-3 pt-1 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 border-b border-sky-200/60">
                    <span className="text-slate-600">হাত ধোয়ার স্টেশন (Handwash):</span>
                    <strong className="text-slate-900 font-bold">{wash.handwashStationsBn}</strong>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 border-b border-sky-200/60">
                    <span className="text-slate-600">খাবার পানির প্রধান উৎস:</span>
                    <strong className="text-slate-900 font-bold">{wash.waterSourceBn}</strong>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5">
                    <span className="text-slate-600">আর্সেনিক পরীক্ষা ও পানির মান:</span>
                    <strong className="text-emerald-800 font-extrabold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{wash.arsenicStatusBn}</span>
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Smart ICT, Multimedia, CCTV & Power Grid (Deep Architectural Dark Emerald) */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-emerald-900 bg-gradient-to-br from-[#07211B] via-[#0B3128] to-slate-950 text-white p-6 sm:p-7 flex flex-col justify-between shadow-sm">
              {/* Subtle Circuit/Tech Vector Pattern */}
              <svg
                className="absolute right-0 top-0 w-56 h-56 text-emerald-400/10 pointer-events-none"
                viewBox="0 0 200 200"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="150" cy="50" r="35" />
                <circle cx="150" cy="50" r="65" strokeDasharray="4 4" />
                <path d="M85 50 H20 M150 115 V180" />
              </svg>

              <div className="relative z-10 space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                      <Cpu className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-amber-300">
                        ব্যানবেইস সেকশন ৪: তথ্যপ্রযুক্তি ও নিরাপত্তা
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold text-white">
                        আইসিটি, মাল্টিমিডিয়া, সিসিটিভি ও বিদ্যুৎ
                      </h3>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-emerald-300 font-semibold shrink-0">
                    স্মার্ট ক্যাম্পাস
                  </span>
                </div>

                {/* 2x2 Utility Feature Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-white/8 border border-white/12 space-y-1">
                    <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                      <MonitorPlay className="w-4 h-4 shrink-0" />
                      <span>মাল্টিমিডিয়া শ্রেণিকক্ষ</span>
                    </div>
                    <p className="text-xs text-white font-bold leading-snug">
                      {wash.multimediaRoomsBn}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/8 border border-white/12 space-y-1">
                    <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
                      <Camera className="w-4 h-4 shrink-0" />
                      <span>সিসিটিভি নিরাপত্তা</span>
                    </div>
                    <p className="text-xs text-white font-bold leading-snug">{wash.cctvCountBn}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/8 border border-white/12 space-y-1">
                    <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold">
                      <Wifi className="w-4 h-4 shrink-0" />
                      <span>ইন্টারনেট ও নেটওয়ার্ক</span>
                    </div>
                    <p className="text-xs text-white font-bold leading-snug">
                      {wash.internetSpeedBn}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/8 border border-white/12 space-y-1">
                    <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                      <Zap className="w-4 h-4 shrink-0" />
                      <span>বিদ্যুৎ ও সোলার ব্যাকআপ</span>
                    </div>
                    <p className="text-xs text-white font-bold leading-snug">
                      {wash.powerSourceBn}
                    </p>
                  </div>
                </div>

                {/* Bottom Computer & Boundary Specs */}
                <div className="space-y-2.5 pt-1 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 border-b border-white/12">
                    <span className="text-emerald-200/80">কম্পিউটার ও আইসিটি ডিভাইস:</span>
                    <strong className="text-white font-bold">{wash.computersCountBn}</strong>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5">
                    <span className="text-emerald-200/80">সীমানা প্রাচীর ও প্রধান ফটক:</span>
                    <strong className="text-amber-300 font-bold">{wash.boundaryWallBn}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Facility Lightbox Modal */}
      {selectedFacility && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedFacility(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-16/9 bg-slate-950">
              <img
                src={selectedFacility.imageUrl || data.profile.heroBannerUrl}
                alt={isBn ? selectedFacility.titleBn : selectedFacility.titleEn}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedFacility(null)}
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {selectedFacility.countBadge && (
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-md bg-emerald-950/90 text-amber-300 text-xs font-bold font-mono">
                  {selectedFacility.countBadge}
                </span>
              )}
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <h3 className="text-lg sm:text-xl font-bold">
                  {isBn ? selectedFacility.titleBn : selectedFacility.titleEn}
                </h3>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed text-justify">
                {isBn
                  ? selectedFacility.descriptionBn
                  : selectedFacility.descriptionEn || selectedFacility.descriptionBn}
              </p>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-emerald-800 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{profile.nameBn} — ব্যানবেইস নিবন্ধিত সুবিধা</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFacility(null)}
                  className="px-4 py-1.5 rounded-lg bg-[#004D38] text-white font-bold cursor-pointer"
                >
                  {isBn ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
