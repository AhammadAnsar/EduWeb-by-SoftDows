import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { PageRoute } from '../../types/school';
import {
  DEFAULT_ACADEMIC_PORTAL_DATA,
  AcademicDocumentEntry
} from '../../data/academicPortalData';
import {
  validateAndDeriveBoardResult,
  sortBoardResultsDescending
} from '../../utils/schoolCalculators';
import {
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarDays,
  Clock,
  Award,
  Layers,
  FileText,
  ClipboardCheck,
  Library,
  ShieldCheck,
  FolderDown,
  Compass,
  Printer,
  ChevronRight,
  ChevronLeft,
  Home,
  GraduationCap,
  Users,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Search,
  FileSpreadsheet,
  LayoutGrid,
  ChevronDown,
  X
} from 'lucide-react';

const toBanglaDigits = (num: number | string | undefined | null): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const getAcademicIcon = (iconName: string, className = 'w-5 h-5') => {
  switch (iconName) {
    case 'Compass':
      return <Compass className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'FileText':
      return <FileText className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'CalendarCheck':
      return <CalendarCheck className={className} />;
    case 'CalendarDays':
      return <CalendarDays className={className} />;
    case 'ClipboardCheck':
      return <ClipboardCheck className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Library':
      return <Library className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'FolderDown':
      return <FolderDown className={className} />;
    default:
      return <BookOpen className={className} />;
  }
};

/**
 * Shared Top Navigation, Interactive Auto-Slider & Sub-Page Hero Banner
 */
const AcademicPortalHeader: React.FC<{ activeRoute: PageRoute }> = ({ activeRoute }) => {
  const { data, navigateTo } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const subpages = portal.subpages?.length ? portal.subpages : DEFAULT_ACADEMIC_PORTAL_DATA.subpages;
  const slides = portal.heroSlides?.length ? portal.heroSlides : DEFAULT_ACADEMIC_PORTAL_DATA.heroSlides;
  const activeMeta = subpages.find((p) => p.route === activeRoute);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (activeRoute !== '/academics/' || slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [activeRoute, slides.length, isPaused]);

  const safeSlideIndex = currentSlide % slides.length;
  const activeSlide = slides[safeSlideIndex] || slides[0];

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800 print:hidden">
      {/* Top Breadcrumb & Institutional Hero Banner / Interactive Slider */}
      <div
        style={{ backgroundColor: 'var(--theme-primary-dark)' }}
        className="py-7 px-4 border-b border-white/10 relative overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Subtle Geometric Pattern Overlay */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 20%, rgba(251, 191, 36, 0.35), transparent 35%), radial-gradient(circle at 85% 75%, rgba(16, 185, 129, 0.4), transparent 40%)'
          }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80 mb-5">
            <div className="flex items-center flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="flex items-center gap-1 hover:text-amber-300 transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>প্রচ্ছদ</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
              <button
                type="button"
                onClick={() => navigateTo('/academics/')}
                className={`hover:text-amber-300 transition-colors cursor-pointer ${
                  activeRoute === '/academics/' ? 'text-amber-300 font-bold' : ''
                }`}
              >
                একাডেমিক পোর্টাল
              </button>
              {activeMeta && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-white/40" />
                  <span className="text-amber-300 font-bold">{activeMeta.titleBn}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-white/75 hidden sm:inline">
                ইআইআইএন: {toBanglaDigits(data.profile.eiin)} · {portal.overview?.boardNameBn || 'কুমিল্লা শিক্ষা বোর্ড'}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-amber-300" />
                <span>প্রিন্ট করুন</span>
              </button>
            </div>
          </div>

          {/* Hub Interactive Auto-Slider vs Sub-Page Visual Hero */}
          {activeRoute === '/academics/' && activeSlide ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase tracking-wider">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{activeSlide.badgeBn}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  {activeSlide.titleBn}
                </h1>
                <p className="text-white/85 text-sm sm:text-base max-w-2xl leading-relaxed">
                  {activeSlide.subtitleBn}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigateTo(activeSlide.ctaRoute)}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>{activeSlide.ctaLabelBn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Slider Navigation Dots & Arrows */}
                {slides.length > 1 && (
                  <div className="flex items-center gap-3 pt-3">
                    <div className="flex items-center gap-1.5">
                      {slides.map((sl, idx) => (
                        <button
                          key={sl.id}
                          type="button"
                          onClick={() => setCurrentSlide(idx)}
                          aria-label={`স্লাইড ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === safeSlideIndex
                              ? 'w-8 bg-amber-400'
                              : 'w-2 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
                        }
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                        title="পূর্ববর্তী স্লাইড"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                        title="পরবর্তী স্লাইড"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-[11px] font-mono text-white/60">
                      {toBanglaDigits(safeSlideIndex + 1)} / {toBanglaDigits(slides.length)}
                    </span>
                  </div>
                )}
              </div>

              {/* Right Visual Frame for Active Slide */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden border-2 border-white/15 shadow-2xl bg-slate-950 aspect-16/10">
                  <img
                    src={activeSlide.imageUrl}
                    alt={activeSlide.titleBn}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                    <span className="px-2.5 py-1 rounded bg-slate-900/85 border border-white/15 font-semibold break-words leading-snug">
                      {data.profile.nameBn}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-bold shrink-0">
                      শিক্ষাবর্ষ ২০২৬
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-amber-400/15 border border-amber-300/30 text-amber-300 text-xs font-bold mb-2">
                  <span>{activeMeta ? activeMeta.badgeBn : 'সমন্বিত শিক্ষা কার্যক্রম ও একাডেমিক বাতায়ন'}</span>
                  <span>·</span>
                  <span>{activeMeta ? activeMeta.titleEn : 'Academic Portal & Overview'}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                  {activeMeta
                    ? `${activeMeta.titleBn} (${activeMeta.titleEn})`
                    : 'একাডেমিক কার্যক্রম ও সমন্বিত শিক্ষা বাতায়ন'}
                </h1>
                <p className="text-white/85 text-sm sm:text-base mt-1.5 max-w-3xl leading-relaxed">
                  {activeMeta
                    ? activeMeta.shortDescBn
                    : `${data.profile.nameBn}-এর শিক্ষাক্রম, শ্রেণি কাঠামো, সিলেবাস, ক্লাস ও পরীক্ষার রুটিন, মূল্যায়ন পদ্ধতি এবং অফিশিয়াল একাডেমিক ডকুমেন্টের পূর্ণাঙ্গ তথ্যকেন্দ্র।`}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('/academics/')}
                    className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Layers className="w-4 h-4" />
                    <span>মূল একাডেমিক ওভারভিউ পেজে ফিরুন</span>
                  </button>
                  {activeMeta && (
                    <span className="text-xs font-mono text-white/75 bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                      মডিউল ক্রমিক: {toBanglaDigits(activeMeta.sl < 10 ? `0${activeMeta.sl}` : activeMeta.sl)} / ১২
                    </span>
                  )}
                </div>
              </div>

              {activeMeta?.bannerImageUrl && (
                <div className="lg:col-span-4 hidden lg:block">
                  <div className="rounded-xl overflow-hidden border border-white/15 shadow-lg aspect-16/9 bg-slate-950 relative">
                    <img
                      src={activeMeta.bannerImageUrl}
                      alt={activeMeta.titleBn}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          CATEGORY CARD GRID: 6 Columns on Desktop (2 rows) & 3 Columns on Mobile (4 rows)
          Zero horizontal scrollbar, no 'মূল একাডেমিক হাব' card, clean typography & smart icons
         ========================================================================= */}
      <div className="bg-slate-950/95 border-b border-slate-800/90 relative overflow-hidden py-4 sm:py-5 px-3 sm:px-4">
        {/* Subtle Background Geometric Micro-Pattern */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
            backgroundSize: '24px 24px'
          }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Responsive Matrix: 6 cols on md+, 3 cols on sm, 2 cols on mobile = Exactly 12 cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 sm:gap-2.5 md:gap-3">
            {subpages.map((sub) => {
              const isActive = activeRoute === sub.route;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => navigateTo(sub.route)}
                  className={`group relative p-3 sm:p-4 rounded-xl sm:rounded-2xl border text-center transition-all duration-200 cursor-pointer flex flex-col items-center justify-center overflow-hidden ${
                    isActive
                      ? 'bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-950 border-amber-400/90 shadow-lg ring-2 ring-amber-400/70'
                      : 'bg-slate-900/80 hover:bg-slate-800/90 border-slate-800 hover:border-slate-700/80'
                  }`}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400" />
                  )}

                  {/* Icon (Larger & Centered) */}
                  <div
                    style={{
                      backgroundColor: isActive ? '#f59e0b25' : `${sub.accentColor}18`,
                      color: isActive ? '#fbbf24' : sub.accentColor
                    }}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-bold mb-2 sm:mb-2.5 transition-transform group-hover:scale-110 shrink-0 shadow-sm"
                  >
                    {getAcademicIcon(sub.iconName, 'w-6 h-6 sm:w-7 sm:h-7')}
                  </div>

                  {/* Module Name (Larger & Centered) */}
                  <h3
                    className={`text-xs sm:text-sm font-extrabold leading-snug break-words transition-colors ${
                      isActive ? 'text-amber-300' : 'text-slate-100 group-hover:text-white'
                    }`}
                  >
                    {sub.titleBn}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-400 font-medium break-words leading-tight mt-0.5 max-w-full">
                    {sub.titleEn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Printable Official Document Modal
 */
const PrintableDocModal: React.FC<{
  doc: AcademicDocumentEntry | null;
  onClose: () => void;
}> = ({ doc, onClose }) => {
  const { data } = useSchool();
  if (!doc) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        <div
          style={{ backgroundColor: 'var(--theme-primary-dark)' }}
          className="px-6 py-4 text-white flex items-center justify-between print:hidden"
        >
          <div>
            <span className="text-[11px] font-mono text-amber-300 block">
              স্মারক কোড: {doc.fileCodeBn} · {doc.categoryBn}
            </span>
            <h3 className="text-lg font-bold">{doc.titleBn}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>প্রিন্ট / পিডিএফ সেভ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Official Letterhead Printable Sheet */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-900">
          <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={data.profile.logoUrl || undefined}
                alt={data.profile.nameBn}
                className="w-14 h-14 object-contain rounded-full border border-slate-300 p-1"
              />
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950">
                  {data.profile.nameBn}
                </h2>
                <p className="text-xs text-slate-600">
                  ডাকঘর: {data.profile.postOffice}, উপজেলা: {data.profile.upazila}, জেলা: {data.profile.district}
                </p>
                <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                  ইআইআইএন: {toBanglaDigits(data.profile.eiin)} · বিদ্যালয় কোড: {toBanglaDigits(data.profile.schoolCode)} · স্থাপিত: {toBanglaDigits(data.profile.estDate)}
                </p>
              </div>
            </div>
            <div className="text-right text-xs text-slate-600 hidden sm:block">
              <div className="font-mono font-bold text-slate-900">{doc.fileCodeBn}</div>
              <div>প্রকাশ: {doc.updatedDateBn}</div>
            </div>
          </div>

          <div className="text-center">
            <span className="inline-block px-3 py-0.5 rounded bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 mb-1">
              {doc.categoryBn}
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-slate-950 underline underline-offset-4">
              {doc.titleBn}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{doc.titleEn}</p>
          </div>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3.5 text-sm leading-relaxed">
            {doc.printableBodyBn.map((line, i) => (
              <p key={i} className="text-slate-800 font-medium">
                {line}
              </p>
            ))}
          </div>

          <div className="pt-8 grid grid-cols-2 gap-6 text-xs text-slate-700">
            <div>
              <div className="w-40 border-t border-slate-400 pt-1.5 font-semibold">
                শ্রেণি শিক্ষক / অফিস সহকারীর স্বাক্ষর
              </div>
            </div>
            <div className="text-right flex flex-col items-end">
              <div className="w-48 border-t border-slate-800 pt-1.5 font-bold text-slate-950 text-center">
                {data.profile.headNameBn}
                <span className="block font-normal text-[11px] text-slate-600">
                  {data.profile.headDesignationBn}, {data.profile.nameBn}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * MAIN HUB PAGE (/academics/): Comprehensive Section-Wise Overview of All 12 Items
 * ============================================================================
 */
const AcademicHubOverview: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const overview = portal.overview || DEFAULT_ACADEMIC_PORTAL_DATA.overview;
  const classes = portal.classDepartments?.length
    ? portal.classDepartments
    : DEFAULT_ACADEMIC_PORTAL_DATA.classDepartments;
  const subjects = portal.curriculumSubjects?.length
    ? portal.curriculumSubjects
    : DEFAULT_ACADEMIC_PORTAL_DATA.curriculumSubjects;
  const syllabus = portal.syllabusItems?.length
    ? portal.syllabusItems
    : DEFAULT_ACADEMIC_PORTAL_DATA.syllabusItems;
  const examRoutine = portal.examRoutines?.length
    ? portal.examRoutines
    : DEFAULT_ACADEMIC_PORTAL_DATA.examRoutines;
  const gradingScale = portal.gradingScale?.length
    ? portal.gradingScale
    : DEFAULT_ACADEMIC_PORTAL_DATA.gradingScale;
  const resources = portal.learningResources?.length
    ? portal.learningResources
    : DEFAULT_ACADEMIC_PORTAL_DATA.learningResources;
  const policyCards = portal.disciplinePolicies?.length
    ? portal.disciplinePolicies
    : DEFAULT_ACADEMIC_PORTAL_DATA.disciplinePolicies;
  const documents = portal.academicDocuments?.length
    ? portal.academicDocuments
    : DEFAULT_ACADEMIC_PORTAL_DATA.academicDocuments;

  const [selectedDoc, setSelectedDoc] = useState<AcademicDocumentEntry | null>(null);

  const totalStudents = (data.studentStats || []).reduce(
    (acc, s) => acc + (Number(s.totalStudents) || 0),
    0
  );
  const totalTeachers = (data.staff || []).length;
  const sortedBoardResults = sortBoardResultsDescending(data.boardResults || []).map((r) =>
    validateAndDeriveBoardResult(r)
  );
  const latestBoard = sortedBoardResults[0] || null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 space-y-12 sm:space-y-16">
      {/* SECTION A: Key Academic Metrics Counter Bar with Distinct Watermarks */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Metric 1 */}
        <div className="relative bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow overflow-hidden flex flex-col justify-between">
          <div
            className="absolute -right-4 -bottom-4 w-24 h-24 text-emerald-600/5 pointer-events-none"
            aria-hidden="true"
          >
            <Users className="w-full h-full" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">অধ্যয়নরত শিক্ষার্থী</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {toBanglaDigits(totalStudents)} জন
            </div>
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold mt-2 block">
            {overview.levelSpanBn} · সহশিক্ষা
          </span>
        </div>

        {/* Metric 2 */}
        <div className="relative bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow overflow-hidden flex flex-col justify-between">
          <div
            className="absolute -right-4 -bottom-4 w-24 h-24 text-sky-600/5 pointer-events-none"
            aria-hidden="true"
          >
            <Layers className="w-full h-full" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">শ্রেণি ও বিভাগ</span>
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {toBanglaDigits(classes.length)}টি শ্রেণি · {toBanglaDigits((portal.secondaryDepartments || []).length || 3)}টি বিভাগ
            </div>
          </div>
          <span className="text-[11px] text-sky-700 font-semibold mt-2 block">
            বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা
          </span>
        </div>

        {/* Metric 3 */}
        <div className="relative bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow overflow-hidden flex flex-col justify-between">
          <div
            className="absolute -right-4 -bottom-4 w-24 h-24 text-[#005A43]/5 pointer-events-none"
            aria-hidden="true"
          >
            <GraduationCap className="w-full h-full" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">এমপিওভুক্ত শিক্ষক-জনবল</span>
              <div className="w-8 h-8 rounded-lg bg-[#EDF5F2] text-[#005A43] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {toBanglaDigits(totalTeachers)} জন
            </div>
          </div>
          <span className="text-[11px] text-[#005A43] font-semibold mt-2 block">
            বিষয়ভিত্তিক অভিজ্ঞ শিক্ষকবৃন্দ
          </span>
        </div>

        {/* Metric 4 */}
        <div className="relative bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow overflow-hidden flex flex-col justify-between">
          <div
            className="absolute -right-4 -bottom-4 w-24 h-24 text-amber-600/5 pointer-events-none"
            aria-hidden="true"
          >
            <Award className="w-full h-full" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">সর্বশেষ বোর্ড পাসের হার</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {latestBoard ? latestBoard.passRateBn : 'তথ্য নেই'}
            </div>
          </div>
          <span className="text-[11px] text-amber-800 font-semibold mt-2 block">
            {overview.boardNameBn}
          </span>
        </div>
      </section>

      {/* SECTION B: 01 & 02 · একাডেমিক পরিচিতি এবং শ্রেণি ও বিভাগ (Asymmetrical Dot-Grid Pattern) */}
      <section className="relative rounded-3xl bg-slate-50/80 border border-slate-200/80 p-5 sm:p-7 overflow-hidden">
        {/* Subtle Background SVG Dot Pattern */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #0f172a 1px, transparent 0)`,
            backgroundSize: '20px 20px'
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 01: Academic Overview */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                <Compass className="w-3.5 h-3.5" />
                <span>০১ · একাডেমিক পরিচিতি (Overview)</span>
              </div>
              {overview.bannerImageUrl && (
                <div className="rounded-xl overflow-hidden h-44 border border-slate-200 relative group">
                  <img
                    src={overview.bannerImageUrl}
                    alt={overview.headlineBn}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-[11px] font-bold text-white bg-black/40 px-2 py-0.5 rounded backdrop-blur-xs">
                    {data.profile.nameBn} ক্যাম্পাস
                  </span>
                </div>
              )}
              <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                {overview.headlineBn}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                {overview.descriptionBn}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 font-medium">ক্লাস সময়সূচি</div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5">{overview.classHoursBn}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 font-medium">সাপ্তাহিক কর্মদিবস</div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5">{overview.weeklyDaysBn}</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/academic/overview/')}
              className="mt-6 w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
            >
              <span>একাডেমিক পরিচিতির বিস্তারিত পেজ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 02: Classes & Departments */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-md">
                    <Layers className="w-3.5 h-3.5" />
                    <span>০২ · শ্রেণি ও বিভাগ (Classes & Sections)</span>
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                    ষষ্ঠ থেকে দশম শ্রেণির স্তর ও শাখা কাঠামো
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('/academic/classes/')}
                  className="text-xs font-bold text-sky-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>সকল শ্রেণির বিস্তারিত</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Mobile View: Responsive Stacked Cards (Zero horizontal scroll) */}
              <div className="sm:hidden space-y-2">
                {classes.map((cls) => (
                  <div key={cls.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{cls.gradeBn}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                        {cls.enrolledBn} শিক্ষার্থী
                      </span>
                    </div>
                    <div className="text-slate-600 flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60">
                      <span>স্তর: <strong className="text-slate-800">{cls.levelBn}</strong></span>
                      <span>শাখা: <strong className="text-slate-800">{cls.groupsBn.join(', ')}</strong></span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet & Desktop View: Table */}
              <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                      <th className="py-2.5 px-3.5 font-bold">শ্রেণি</th>
                      <th className="py-2.5 px-3.5 font-bold">শিক্ষা স্তর</th>
                      <th className="py-2.5 px-3.5 font-bold">অনুমোদিত বিভাগ / শাখা</th>
                      <th className="py-2.5 px-3.5 font-bold text-right">শিক্ষার্থী</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classes.map((cls) => (
                      <tr key={cls.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3.5 font-bold text-slate-900">{cls.gradeBn}</td>
                        <td className="py-2.5 px-3.5 text-slate-600">{cls.levelBn}</td>
                        <td className="py-2.5 px-3.5 text-slate-700">
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium">
                            {cls.groupsBn.join(', ')}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-right font-bold text-emerald-800">{cls.enrolledBn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>মাধ্যমিক স্তরে (৯ম-১০ম) বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখা অনুমোদিত।</span>
              <button
                type="button"
                onClick={() => navigateTo('/academic/classes/')}
                className="font-bold text-slate-900 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
              >
                <span>কক্ষ নম্বর ও শ্রেণি শিক্ষক তালিকা দেখুন</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C: 03 & 04 · বিষয়-শিক্ষাক্রম ও সিলেবাস (Diagonal Hatch Micro-Pattern) */}
      <section className="relative rounded-3xl bg-slate-900 text-white p-5 sm:p-7 overflow-hidden">
        {/* Subtle Background Diagonal Lines Pattern */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, #ffffff 0, #ffffff 1px, transparent 0, transparent 16px)`
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Card 03: Subjects & Curriculum */}
          <div className="bg-slate-950/80 p-6 rounded-2xl border border-white/10 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200 bg-emerald-900/50 border border-emerald-500/30 px-2.5 py-1 rounded-md">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>০৩ · বিষয় ও শিক্ষাক্রম (Subjects & Curriculum)</span>
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('/academic/curriculum/')}
                  className="text-xs font-bold text-emerald-200 hover:text-white hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>পূর্ণাঙ্গ তালিকা</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <h3 className="text-lg font-extrabold text-white mb-2">
                এনসিটিবি অনুমোদিত বিষয় কাঠামো ও নম্বর বণ্টন
              </h3>
              <p className="text-xs text-slate-300 mb-4">
                ৬ষ্ঠ থেকে ১০ম শ্রেণির আবশ্যিক বিষয়সমূহ এবং মাধ্যমিক স্তরের বিভাগভিত্তিক ঐচ্ছিক বিষয়।
              </p>
              <div className="space-y-2">
                {subjects.slice(0, 5).map((sub) => (
                  <div
                    key={sub.codeBn}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-white/5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-100">{sub.nameBn}</span>
                      <span className="text-slate-400 ml-2 text-[11px]">({sub.gradesBn})</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white/10 font-mono font-bold text-emerald-200 text-[11px]">
                      কোড: {sub.codeBn}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/academic/curriculum/')}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#005A43] hover:bg-[#004433] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span>সকল আবশ্যিক, বিভাগীয় ও ৪র্থ বিষয়ের তালিকা দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 04: Syllabus */}
          <div className="bg-slate-950/80 p-6 rounded-2xl border border-white/10 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-900/40 border border-amber-500/30 px-2.5 py-1 rounded-md">
                  <FileText className="w-3.5 h-3.5" />
                  <span>০৪ · সিলেবাস ও পাঠ্যসূচি (Syllabus)</span>
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('/academic/syllabus/')}
                  className="text-xs font-bold text-amber-300 hover:text-amber-200 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>সকল সিলেবাস</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <h3 className="text-lg font-extrabold text-white mb-2">
                অর্ধবার্ষিক, বার্ষিক ও নির্বাচনী পরীক্ষার পাঠ্যসূচি
              </h3>
              <p className="text-xs text-slate-300 mb-4">
                প্রতিটি বিষয়ের অধ্যায়ভিত্তিক বিভাজন ও নির্ধারিত পরীক্ষার সময়ভিত্তিক অগ্রগতি পরিকল্পনা।
              </p>
              <div className="space-y-2.5">
                {syllabus.slice(0, 3).map((syl) => (
                  <div key={syl.id} className="p-3 rounded-xl bg-slate-900/90 border border-white/5 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-100 mb-1">
                      <span>{syl.gradeBn} — {syl.subjectBn}</span>
                      <span className="text-emerald-400 font-mono text-[11px]">{syl.updatedAtBn}</span>
                    </div>
                    <p className="text-slate-400 text-[11px] line-clamp-1">{syl.halfYearlyChaptersBn}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/academic/syllabus/')}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
            >
              <span>৬ষ্ঠ থেকে ১০ম শ্রেণির বিস্তারিত সিলেবাস পেজ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION D: 05, 06 & 07 · ক্লাস রুটিন, পরীক্ষার সময়সূচি ও ক্যালেন্ডার (Blueprint Grid) */}
      <section className="relative rounded-3xl bg-slate-50/80 border border-slate-200/80 p-5 sm:p-7 overflow-hidden">
        {/* Subtle Background Blueprint Grid */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(to right, #0284c7 1px, transparent 1px), linear-gradient(to bottom, #0284c7 1px, transparent 1px)`,
            backgroundSize: '28px 28px'
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* 05: Class Routine */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md mb-3">
                <Clock className="w-3.5 h-3.5" />
                <span>০৫ · ক্লাস রুটিন (Class Routine)</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">পিরিয়ড ও ঘণ্টা সময়সূচি</h3>
              <p className="text-xs text-slate-600 mt-1 mb-4">
                সকাল ১০:০০টা থেকে বিকাল ৪:০০টা পর্যন্ত দৈনিক ৭টি পিরিয়ডে তাত্ত্বিক ও ব্যবহারিক পাঠদান।
              </p>
              <div className="space-y-2 text-xs">
                {(portal.bellSchedule || DEFAULT_ACADEMIC_PORTAL_DATA.bellSchedule).slice(0, 3).map((slot) => (
                  <div
                    key={slot.id}
                    className={`p-2.5 rounded-xl border flex justify-between items-center ${
                      slot.variant === 'assembly' || slot.variant === 'break'
                        ? 'bg-amber-50/80 border-amber-200 text-amber-900 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <span>{slot.labelBn}</span>
                    <span className="font-mono font-bold">{slot.timeBn}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('/academic/routine/')}
              className="mt-5 w-full py-2.5 px-3 rounded-xl border border-emerald-800 text-emerald-900 hover:bg-emerald-50 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>সকল শ্রেণির ক্লাস রুটিন দেখুন</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 06: Exam Routine */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-800 bg-rose-50 px-2.5 py-1 rounded-md mb-3">
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>০৬ · পরীক্ষার সময়সূচি (Exam Routine)</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">টার্ম ও নির্বাচনী পরীক্ষা</h3>
              <p className="text-xs text-slate-600 mt-1 mb-4">
                নির্ধারিত একাডেমিক বর্ষপঞ্জি অনুযায়ী অর্ধ-বার্ষিক ও বার্ষিক পরীক্ষার সময়সূচি।
              </p>
              <div className="space-y-2 text-xs">
                {examRoutine.slice(0, 3).map((ex) => (
                  <div key={ex.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{ex.dateBn} ({ex.dayBn})</span>
                      <span className="text-rose-700 font-mono text-[11px]">{ex.timeBn}</span>
                    </div>
                    <div className="text-slate-600 truncate mt-0.5 text-[11px]">{ex.seniorSubjectsBn}</div>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('/academic/exam-routine/')}
              className="mt-5 w-full py-2.5 px-3 rounded-xl border border-rose-800 text-rose-900 hover:bg-rose-50 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>পূর্ণাঙ্গ পরীক্ষার রুটিন পেজ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 07: Academic Calendar */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md mb-3">
                <CalendarDays className="w-3.5 h-3.5" />
                <span>০৭ · একাডেমিক ক্যালেন্ডার (Calendar)</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">বার্ষিক শিক্ষা বর্ষপঞ্জি ২০২৬</h3>
              <p className="text-xs text-slate-600 mt-1 mb-4">
                শিক্ষা মন্ত্রণালয় নির্ধারিত সরকারি ছুটি, পরীক্ষা ও জাতীয় দিবসের সমন্বিত তালিকা।
              </p>
              <div className="space-y-2 text-xs">
                {(data.academicCalendar || []).slice(0, 3).map((cal) => (
                  <div
                    key={cal.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center gap-2"
                  >
                    <span className="font-bold text-slate-800 truncate">{cal.titleBn}</span>
                    <span className="text-[11px] font-mono text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md shrink-0">
                      {cal.startDate}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('/academic/calendar/')}
              className="mt-5 w-full py-2.5 px-3 rounded-xl border border-teal-800 text-teal-900 hover:bg-teal-50 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>পূর্ণাঙ্গ একাডেমিক ক্যালেন্ডার দেখুন</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION E: 08 & 09 · মূল্যায়ন ও পরীক্ষার ফলাফল (Award/Laurel Watermark) */}
      <section className="relative rounded-3xl bg-slate-50/80 border border-slate-200/80 p-5 sm:p-7 overflow-hidden">
        {/* Subtle Watermark Laurel / Trophy */}
        <div
          className="absolute -right-8 -bottom-8 w-48 h-48 text-amber-500/5 pointer-events-none"
          aria-hidden="true"
        >
          <Award className="w-full h-full" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 08: Assessment */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#005A43] bg-[#EDF5F2] px-2.5 py-1 rounded-md mb-3">
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>০৮ · পরীক্ষা ও মূল্যায়ন (Assessment)</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {portal.assessmentHeadlineBn || DEFAULT_ACADEMIC_PORTAL_DATA.assessmentHeadlineBn}
              </h3>
              <p className="text-xs text-slate-600 mt-1 mb-4 line-clamp-2">
                {portal.assessmentIntroBn || DEFAULT_ACADEMIC_PORTAL_DATA.assessmentIntroBn}
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {gradingScale.slice(0, 6).map((g) => (
                  <div key={g.letterGrade} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-[#005A43] text-sm">{g.letterGrade}</div>
                    <div className="font-bold text-slate-800 text-xs">GPA {g.gpaBn}</div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">{g.rangeBn}</div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/academic/assessment/')}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#005A43] hover:bg-[#004433] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span>মূল্যায়ন ও গ্রেডিং পদ্ধতির বিস্তারিত পেজ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 09: Results */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md">
                  <Award className="w-3.5 h-3.5" />
                  <span>০৯ · পরীক্ষার ফলাফল (Results & Merit)</span>
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('/academic/results/')}
                  className="text-xs font-bold text-amber-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>ফলাফল ও মেধা তালিকা</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 mb-3">
                পাবলিক বোর্ড পরীক্ষা (এসএসসি) ও অভ্যন্তরীণ ফলাফল পরিসংখ্যান
              </h3>

              {/* Mobile View: Responsive Cards (Zero horizontal scroll) */}
              <div className="sm:hidden space-y-2.5">
                {sortedBoardResults.slice(0, 4).map((res) => (
                  <div key={res.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-extrabold text-slate-900 text-sm">{res.examNameBn}</span>
                        <span className="ml-2 text-xs font-mono font-bold text-slate-600 bg-slate-200/80 px-1.5 py-0.5 rounded">
                          {res.yearBn}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
                        পাস: {res.passRateBn}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-200/70 text-center text-[11px]">
                      <div className="bg-white p-1.5 rounded-lg border border-slate-200/60">
                        <p className="text-slate-500 text-[10px]">পরীক্ষার্থী</p>
                        <p className="font-bold text-slate-800">{toBanglaDigits(res.totalExaminees)} জন</p>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-slate-200/60">
                        <p className="text-slate-500 text-[10px]">উত্তীর্ণ</p>
                        <p className="font-bold text-emerald-700">{toBanglaDigits(res.passed)} জন</p>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-slate-200/60">
                        <p className="text-slate-500 text-[10px]">জিপিএ-৫</p>
                        <p className="font-bold text-amber-700">{toBanglaDigits(res.gpa5Count)} জন</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet & Desktop View: Table */}
              <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-bold">পাশের সন</th>
                      <th className="py-2.5 px-3 font-bold">পরীক্ষা</th>
                      <th className="py-2.5 px-3 font-bold">মোট পরীক্ষার্থী</th>
                      <th className="py-2.5 px-3 font-bold">উত্তীর্ণ</th>
                      <th className="py-2.5 px-3 font-bold">জিপিএ-৫</th>
                      <th className="py-2.5 px-3 font-bold text-right">পাসের হার</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedBoardResults.slice(0, 4).map((res) => (
                      <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-slate-900">{res.yearBn}</td>
                        <td className="py-2.5 px-3 text-slate-700">{res.examNameBn}</td>
                        <td className="py-2.5 px-3">{toBanglaDigits(res.totalExaminees)} জন</td>
                        <td className="py-2.5 px-3 text-emerald-700 font-semibold">{toBanglaDigits(res.passed)} জন</td>
                        <td className="py-2.5 px-3 font-bold text-amber-700">{toBanglaDigits(res.gpa5Count)} জন</td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-emerald-800">{res.passRateBn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigateTo('/meritorious/')}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
              >
                <span>কৃতি শিক্ষার্থীদের ছবিসহ তালিকা দেখুন</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/academic/results/')}
                className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
              >
                <span>ডেডিকেটেড ফলাফল পোর্টালে যান</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F: 10, 11 & 12 · রিসোর্স, নীতিমালা ও অফিশিয়াল ডকুমেন্ট (Paper Texture & Print Modal) */}
      <section className="relative rounded-3xl bg-slate-50/80 border border-slate-200/80 p-5 sm:p-7 overflow-hidden">
        {/* Subtle Background Watermark */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #1e293b 1px, transparent 0)`,
            backgroundSize: '16px 16px'
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Card 10: Learning Resources */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-md mb-3">
                <Library className="w-3.5 h-3.5" />
                <span>১০ · পাঠ্যপুস্তক ও শিক্ষা উপকরণ</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">এনসিটিবি ই-বুক ও রিসোর্স</h3>
              <p className="text-xs text-slate-600 mt-1 mb-4">
                ৬ষ্ঠ থেকে ১০ম শ্রেণির সরকারি পাঠ্যপুস্তক, বিজ্ঞানাগার নির্দেশিকা এবং মাল্টিমিডিয়া লেকচার।
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                {resources.slice(0, 3).map((r) => (
                  <li key={r.id} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <span className="line-clamp-1 font-medium">{r.titleBn}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('/academic/resources/')}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
            >
              <span>পাঠ্যপুস্তক ও শিক্ষা উপকরণ পেজ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 11: Academic Policies */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>১১ · একাডেমিক নীতিমালা (Policies)</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">পোশাকবিধি ও আচরণবিধি</h3>
              <p className="text-xs text-slate-600 mt-1 mb-4">
                বিদ্যালয়ের নির্ধারিত ইউনিফর্ম, ক্লাসে উপস্থিতি এবং পরীক্ষায় অংশগ্রহণের আচরণবিধি।
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                {policyCards.slice(0, 3).map((pc) => (
                  <li key={pc.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate font-medium">{pc.titleBn}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('/academic/policies/')}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
            >
              <span>একাডেমিক নীতিমালা ও পোশাকবিধি পেজ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 12: Academic Documents & Instant Print Modal */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md mb-3">
                <FolderDown className="w-3.5 h-3.5" />
                <span>১২ · একাডেমিক ডকুমেন্ট (Downloads)</span>
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">অফিশিয়াল ফরম ও ডকুমেন্ট</h3>
              <p className="text-xs text-slate-600 mt-1 mb-4">
                ভর্তি ফরম, প্রত্যয়নপত্র আবেদন, সিলেবাস ও রুটিনের প্রিন্ট/ডাউনলোড সেন্টার।
              </p>
              <div className="space-y-2 text-xs text-slate-700">
                {documents.slice(0, 3).map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileSpreadsheet className="w-4 h-4 text-slate-600 shrink-0" />
                      <span className="truncate font-medium">{d.titleBn}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedDoc(d)}
                      className="px-2 py-0.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[10px] shrink-0 cursor-pointer shadow-2xs"
                    >
                      প্রিন্ট / ভিউ
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('/academic/documents/')}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
            >
              <span>একাডেমিক ডকুমেন্ট ও ডাউনলোড সেন্টার</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Printable Document Modal Preview when clicking on any document */}
      <PrintableDocModal doc={selectedDoc} onClose={() => setSelectedDoc(null)} />
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 1: একাডেমিক পরিচিতি (/academic/overview/)
 * ============================================================================
 */
const AcademicOverviewView: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const overview = portal.overview || DEFAULT_ACADEMIC_PORTAL_DATA.overview;
  const pillars = portal.pillars?.length ? portal.pillars : DEFAULT_ACADEMIC_PORTAL_DATA.pillars;
  const workflow = portal.dailyWorkflow?.length ? portal.dailyWorkflow : DEFAULT_ACADEMIC_PORTAL_DATA.dailyWorkflow;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Institutional Academic Vision & Philosophy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-[#005A43] text-xs font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>{overview.badgeBn}</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            {overview.headlineBn}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {overview.descriptionBn}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">শিক্ষা বোর্ড</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{overview.boardNameBn}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">পাঠদানের মাধ্যম</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{overview.mediumBn}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
              <div className="text-xs text-slate-500">একাডেমিক স্তর</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{overview.levelSpanBn}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {overview.bannerImageUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-16/9">
              <img
                src={overview.bannerImageUrl}
                alt={overview.headlineBn}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <img
                src={data.profile.headPhoto}
                alt={data.profile.headNameBn}
                className="w-14 h-14 rounded-full object-cover border-2 border-amber-400"
              />
              <div>
                <span className="text-[11px] text-amber-300 font-bold uppercase">একাডেমিক প্রধানের প্রত্যয়</span>
                <h3 className="text-base font-bold text-white">{data.profile.headNameBn}</h3>
                <p className="text-xs text-slate-300">{data.profile.headDesignationBn}</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
              “{overview.headmasterQuoteBn}”
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigateTo('/academic/classes/')}
                className="px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                শ্রেণি ও বিভাগ দেখুন
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/teachers/')}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs cursor-pointer"
              >
                শিক্ষক মণ্ডলীর তালিকা
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Core Pedagogical Pillars with Visual Banner Thumbnails */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {pillars.map((pillar) => (
          <div
            key={pillar.id}
            className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between"
          >
            {pillar.imageUrl && (
              <div className="h-32 w-full overflow-hidden bg-slate-900">
                <img
                  src={pillar.imageUrl}
                  alt={pillar.titleBn}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-5 flex-1">
              <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-bold mb-2.5">
                {pillar.badgeBn}
              </span>
              <h3 className="text-base font-bold text-slate-900 mb-2">{pillar.titleBn}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{pillar.descriptionBn}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Daily Academic Operations Timeline */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs">
        <h3 className="text-xl font-extrabold text-slate-900 mb-6">
          প্রাত্যহিক একাডেমিক কার্যক্রম প্রবাহ (Daily Academic Workflow)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {workflow.map((step) => (
            <div key={step.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 relative">
              <span className="text-[11px] font-mono font-bold text-emerald-700 block mb-1">
                {step.timeBn}
              </span>
              <h4 className="text-sm font-bold text-slate-900 mb-1">{step.titleBn}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{step.descriptionBn}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 2: শ্রেণি ও বিভাগ (/academic/classes/)
 * ============================================================================
 */
const ClassesDepartmentsView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const classes = portal.classDepartments?.length
    ? portal.classDepartments
    : DEFAULT_ACADEMIC_PORTAL_DATA.classDepartments;
  const secondaryDepartments = portal.secondaryDepartments?.length
    ? portal.secondaryDepartments
    : DEFAULT_ACADEMIC_PORTAL_DATA.secondaryDepartments;

  const [levelFilter, setLevelFilter] = useState<'all' | 'নিম্ন মাধ্যমিক স্তর' | 'মাধ্যমিক স্তর'>('all');

  const filteredClasses = classes.filter(
    (c) => levelFilter === 'all' || c.levelBn === levelFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Level Filter Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            শ্রেণি ও বিভাগভিত্তিক একাডেমিক কাঠামো (৬ষ্ঠ – ১০ম শ্রেণি)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            প্রতিটি শ্রেণির শাখা, কক্ষ নম্বর, শ্রেণি শিক্ষক ও অনুমোদিত আসন সংখ্যার বিবরণী
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg text-xs">
          {(['all', 'নিম্ন মাধ্যমিক স্তর', 'মাধ্যমিক স্তর'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-md font-bold transition-colors cursor-pointer ${
                levelFilter === lvl ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lvl === 'all' ? 'সকল শ্রেণি (৬ষ্ঠ–১০ম)' : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Class Cards with Visual Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredClasses.map((cls) => (
          <div
            key={cls.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between"
          >
            {cls.imageUrl && (
              <div className="h-40 w-full overflow-hidden bg-slate-900 relative">
                <img
                  src={cls.imageUrl}
                  alt={cls.gradeBn}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[11px] font-extrabold">
                    {cls.levelBn} · {cls.gradeEn}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-slate-900/90 text-white font-bold text-xs border border-white/15">
                    শিক্ষার্থী: {cls.enrolledBn}
                  </span>
                </div>
              </div>
            )}
            <div className="p-6 space-y-4">
              {!cls.imageUrl && (
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded bg-sky-50 text-sky-800 text-[11px] font-bold mb-1">
                      {cls.levelBn} · {cls.gradeEn}
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900">{cls.gradeBn}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs">
                    শিক্ষার্থী: {cls.enrolledBn}
                  </span>
                </div>
              )}
              {cls.imageUrl && (
                <h3 className="text-xl font-extrabold text-slate-900">{cls.gradeBn}</h3>
              )}

              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                <strong className="text-slate-800">পাঠদান লক্ষ্যমাত্রা:</strong> {cls.keyFocusBn}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">দায়িত্বপ্রাপ্ত শ্রেণি শিক্ষক</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{cls.classTeacherBn}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">নির্ধারিত শ্রেণিকক্ষ</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{cls.roomNoBn}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">শাখা ও বিভাগ</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{cls.groupsBn.join(', ')}</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">আসন ধারণক্ষমতা ও সময়</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{cls.seatCapacityBn} ({cls.shiftBn})</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Secondary Level 3 Departments Breakdown (Science, Humanities, Business Studies) */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
        <div>
          <span className="text-xs font-bold text-emerald-700 uppercase">মাধ্যমিক স্তর (৯ম ও ১০ম শ্রেণি)</span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
            বোর্ড অনুমোদিত বিশেষায়িত বিভাগসমূহ (Academic Departments)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {secondaryDepartments.map((dept, idx) => {
            const colorSchemes = [
              'bg-emerald-50/50 border-emerald-200 text-emerald-950',
              'bg-amber-50/50 border-amber-200 text-amber-950',
              'bg-sky-50/50 border-sky-200 text-sky-950'
            ];
            const scheme = colorSchemes[idx % colorSchemes.length];
            return (
              <div key={dept.id} className={`p-5 rounded-xl border space-y-3 ${scheme}`}>
                <h4 className="text-base font-extrabold">{dept.titleBn}</h4>
                <p className="text-xs text-slate-700 leading-relaxed">{dept.descriptionBn}</p>
                <div className="text-xs font-bold pt-2 border-t border-slate-200/80">
                  {dept.coreSubjectsBn}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 3: বিষয় ও শিক্ষাক্রম (/academic/curriculum/)
 * ============================================================================
 */
const SubjectsCurriculumView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const subjects = portal.curriculumSubjects?.length
    ? portal.curriculumSubjects
    : DEFAULT_ACADEMIC_PORTAL_DATA.curriculumSubjects;

  const [catFilter, setCatFilter] = useState<'all' | 'compulsory' | 'science' | 'humanities' | 'business' | 'optional'>('all');

  const filteredSubjects = subjects.filter(
    (s) => catFilter === 'all' || s.category === catFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত বিষয় তালিকা
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            বিষয় কোড, পূর্ণমান, ব্যবহারিক নম্বর ও সাপ্তাহিক পিরিয়ড সংখ্যার বিস্তারিত ছক
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl text-xs">
          {[
            { id: 'all', label: 'সকল বিষয়' },
            { id: 'compulsory', label: 'আবশ্যিক বিষয়' },
            { id: 'science', label: 'বিজ্ঞান বিভাগ' },
            { id: 'humanities', label: 'মানবিক বিভাগ' },
            { id: 'business', label: 'ব্যবসায় শিক্ষা' },
            { id: 'optional', label: 'ঐচ্ছিক (৪র্থ বিষয়)' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCatFilter(tab.id as typeof catFilter)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                catFilter === tab.id ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile View: Responsive Cards (Zero horizontal scroll) */}
      <div className="sm:hidden space-y-3">
        {filteredSubjects.map((sub, i) => (
          <div key={`${sub.codeBn}-${i}`} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{sub.nameBn}</h4>
                <p className="text-xs text-slate-500">{sub.nameEn}</p>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                কোড: {sub.codeBn}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100 text-slate-600">
              <div>
                <span className="text-slate-400 block text-[10px]">প্রযোজ্য শ্রেণি</span>
                <span className="font-semibold text-slate-800">{sub.gradesBn}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">পূর্ণমান</span>
                <span className="font-semibold text-slate-800">{sub.marksBn}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">ব্যবহারিক / ল্যাব</span>
                <span className="font-semibold text-slate-800">{sub.practicalBn}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">সাপ্তাহিক ক্লাস</span>
                <span className="font-semibold text-slate-800">{sub.weeklyPeriodsBn}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tablet & Desktop View: Table */}
      <div className="hidden sm:block bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="py-3.5 px-4 font-bold">বিষয় কোড</th>
                <th className="py-3.5 px-4 font-bold">বিষয়ের নাম (বাংলা ও ইংরেজি)</th>
                <th className="py-3.5 px-4 font-bold">প্রযোজ্য শ্রেণি / বিভাগ</th>
                <th className="py-3.5 px-4 font-bold">পূর্ণমান ও বণ্টন</th>
                <th className="py-3.5 px-4 font-bold">ব্যবহারিক / ল্যাব</th>
                <th className="py-3.5 px-4 font-bold text-right">সাপ্তাহিক ক্লাস</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSubjects.map((sub, i) => (
                <tr key={`${sub.codeBn}-${i}`} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-800">{sub.codeBn}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{sub.nameBn}</div>
                    <div className="text-xs text-slate-500">{sub.nameEn}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-medium">{sub.gradesBn}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{sub.marksBn}</td>
                  <td className="py-3.5 px-4 text-slate-600">{sub.practicalBn}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-800">{sub.weeklyPeriodsBn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 4: সিলেবাস (/academic/syllabus/)
 * ============================================================================
 */
const SyllabusView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const syllabus = portal.syllabusItems?.length
    ? portal.syllabusItems
    : DEFAULT_ACADEMIC_PORTAL_DATA.syllabusItems;

  const [selectedGrade, setSelectedGrade] = useState<string>('সকল শ্রেণি');
  const grades: string[] = ['সকল শ্রেণি', ...Array.from(new Set(syllabus.map((s) => s.gradeBn)))];

  const filteredSyllabus = syllabus.filter(
    (s) => selectedGrade === 'সকল শ্রেণি' || s.gradeBn === selectedGrade
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            শ্রেণি ও পর্বভিত্তিক বিস্তারিত পাঠ্যসূচি (Academic Syllabus 2026)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            অর্ধবার্ষিক, বার্ষিক, প্রাক-নির্বাচনী ও নির্বাচনী পরীক্ষার অধ্যায় বিভাজন ও মান বণ্টন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl text-xs">
          {grades.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGrade(g)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                selectedGrade === g ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {filteredSyllabus.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-bold text-xs">
                  {item.gradeBn}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">{item.subjectBn}</h3>
                <span className="text-xs font-mono text-slate-500">(বিষয় কোড: {item.subjectCodeBn})</span>
              </div>
              <span className="px-3 py-1 rounded bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs">
                মান বণ্টন: {item.markDistributionBn}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>১ম পর্ব / অর্ধবার্ষিক ও প্রাক-নির্বাচনী পাঠ্যসূচি</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{item.halfYearlyChaptersBn}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="font-bold text-sky-800 flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4" />
                  <span>২য় পর্ব / বার্ষিক ও নির্বাচনী পরীক্ষা পাঠ্যসূচি</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{item.annualChaptersBn}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 5: ক্লাস রুটিন (/academic/routine/)
 * ============================================================================
 */
const ClassRoutineView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const bellSchedule = portal.bellSchedule?.length
    ? portal.bellSchedule
    : DEFAULT_ACADEMIC_PORTAL_DATA.bellSchedule;
  const classRoutine = portal.classRoutines?.length
    ? portal.classRoutines
    : DEFAULT_ACADEMIC_PORTAL_DATA.classRoutines;

  const [gradeFilter, setGradeFilter] = useState<string>('সকল শ্রেণি');
  const grades: string[] = ['সকল শ্রেণি', ...Array.from(new Set(classRoutine.map((r) => r.gradeBn)))];

  const filteredRoutine = classRoutine.filter(
    (r) => gradeFilter === 'সকল শ্রেণি' || r.gradeBn === gradeFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Dynamic Bell Schedule Strip */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-center text-xs">
        {bellSchedule.map((slot) => {
          const isHighlight = slot.variant === 'assembly' || slot.variant === 'break';
          return (
            <div
              key={slot.id}
              className={`p-2.5 rounded-lg border ${
                isHighlight
                  ? 'bg-amber-400/15 border-amber-400/30 text-amber-300'
                  : 'bg-white/5 border-white/10 text-white'
              }`}
            >
              <div className="font-bold">{slot.labelBn}</div>
              <div className={`font-mono mt-0.5 ${isHighlight ? 'text-white' : 'text-slate-300'}`}>
                {slot.timeBn}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            সাপ্তাহিক শ্রেণি পাঠদান সময়সূচি (রবিবার – বৃহস্পতিবার)
          </h2>
          <p className="text-xs text-slate-500">শ্রেণি নির্বাচন করে নির্দিষ্ট ক্লাসের রুটিন দেখুন অথবা প্রিন্ট করুন</p>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
          {grades.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGradeFilter(g)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                gradeFilter === g ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile View: Responsive Day Cards (Zero horizontal scroll) */}
      <div className="sm:hidden space-y-3">
        {filteredRoutine.map((row, idx) => (
          <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-extrabold text-slate-900 text-sm">{row.dayBn}</span>
              <span className="font-bold text-xs text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                {row.gradeBn}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <div className="p-2 bg-slate-50 rounded-lg"><span className="text-slate-400 text-[10px] block">১ম পিরিয়ড</span><strong className="text-slate-800">{row.p1}</strong></div>
              <div className="p-2 bg-slate-50 rounded-lg"><span className="text-slate-400 text-[10px] block">২য় পিরিয়ড</span><strong className="text-slate-800">{row.p2}</strong></div>
              <div className="p-2 bg-slate-50 rounded-lg"><span className="text-slate-400 text-[10px] block">৩য় পিরিয়ড</span><strong className="text-slate-800">{row.p3}</strong></div>
              <div className="p-2 bg-slate-50 rounded-lg"><span className="text-slate-400 text-[10px] block">৪র্থ পিরিয়ড</span><strong className="text-slate-800">{row.p4}</strong></div>
            </div>
            <div className="py-1 px-2.5 bg-amber-50 rounded-lg text-amber-900 font-bold text-center text-xs">
              টিফিন বিরতি
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              <div className="p-2 bg-slate-50 rounded-lg"><span className="text-slate-400 text-[10px] block">৫ম পিরিয়ড</span><strong className="text-slate-800">{row.p5}</strong></div>
              <div className="p-2 bg-slate-50 rounded-lg"><span className="text-slate-400 text-[10px] block">৬ষ্ঠ পিরিয়ড</span><strong className="text-slate-800">{row.p6}</strong></div>
              <div className="p-2 bg-slate-50 rounded-lg"><span className="text-slate-400 text-[10px] block">৭ম পিরিয়ড</span><strong className="text-slate-800">{row.p7}</strong></div>
            </div>
          </div>
        ))}
      </div>

      {/* Tablet & Desktop View: Routine Table */}
      <div className="hidden sm:block bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="py-3.5 px-3 font-bold">শ্রেণি</th>
                <th className="py-3.5 px-3 font-bold">বার</th>
                <th className="py-3.5 px-3 font-bold">১ম পিরিয়ড</th>
                <th className="py-3.5 px-3 font-bold">২য় পিরিয়ড</th>
                <th className="py-3.5 px-3 font-bold">৩য় পিরিয়ড</th>
                <th className="py-3.5 px-3 font-bold">৪র্থ পিরিয়ড</th>
                <th className="py-3.5 px-3 font-bold bg-amber-500/20 text-amber-200 text-center">বিরতি</th>
                <th className="py-3.5 px-3 font-bold">৫ম পিরিয়ড</th>
                <th className="py-3.5 px-3 font-bold">৬ষ্ঠ পিরিয়ড</th>
                <th className="py-3.5 px-3 font-bold">৭ম পিরিয়ড</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRoutine.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3.5 px-3 font-extrabold text-emerald-800 whitespace-nowrap">{row.gradeBn}</td>
                  <td className="py-3.5 px-3 font-bold text-slate-900 whitespace-nowrap">{row.dayBn}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.p1}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.p2}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.p3}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.p4}</td>
                  <td className="py-3.5 px-2 bg-amber-50/70 text-amber-900 font-bold text-center whitespace-nowrap">
                    টিফিন বিরতি
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{row.p5}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.p6}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.p7}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 6: পরীক্ষার সময়সূচি (/academic/exam-routine/)
 * ============================================================================
 */
const ExamRoutineView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const examRoutine = portal.examRoutines?.length
    ? portal.examRoutines
    : DEFAULT_ACADEMIC_PORTAL_DATA.examRoutines;
  const termLabels = portal.examTermLabels || DEFAULT_ACADEMIC_PORTAL_DATA.examTermLabels;

  const [term, setTerm] = useState<'half_yearly' | 'annual' | 'test'>('half_yearly');

  const filteredExams = examRoutine.filter((e) => e.examTerm === term);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            পরীক্ষার সময়সূচি ও কেন্দ্র নির্দেশনা ২০২৬ (Examination Schedule)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            অর্ধবার্ষিক, বার্ষিক ও দশম শ্রেণির এসএসসি নির্বাচনী পরীক্ষার অফিশিয়াল সময়সূচি
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl text-xs">
          {[
            { id: 'half_yearly', label: termLabels.half_yearly || 'অর্ধবার্ষিক পরীক্ষা' },
            { id: 'annual', label: termLabels.annual || 'বার্ষিক পরীক্ষা' },
            { id: 'test', label: termLabels.test || 'এসএসসি নির্বাচনী পরীক্ষা' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTerm(t.id as typeof term)}
              className={`px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer ${
                term === t.id ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile View: Responsive Exam Cards (Zero horizontal scroll) */}
      <div className="sm:hidden space-y-3">
        {filteredExams.map((ex) => (
          <div key={ex.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-start justify-between pb-2 border-b border-slate-100">
              <div>
                <span className="font-extrabold text-slate-900 text-sm">{ex.dateBn}</span>
                <span className="text-xs text-slate-500 ml-1.5 font-medium">({ex.dayBn})</span>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                {ex.timeBn}
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-slate-400 block text-[10px]">নিম্ন মাধ্যমিক (৬ষ্ঠ – ৮ম শ্রেণি)</span>
                <span className="font-semibold text-slate-800">{ex.juniorSubjectsBn}</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-slate-400 block text-[10px]">মাধ্যমিক (৯ম – ১০ম শ্রেণি ও বিষয় কোড)</span>
                <span className="font-bold text-slate-900">{ex.seniorSubjectsBn}</span>
              </div>
            </div>
            {ex.roomInstructionBn && (
              <p className="text-[11px] text-slate-500 pt-1 text-right">নির্ধারিত কক্ষ: {ex.roomInstructionBn}</p>
            )}
          </div>
        ))}
      </div>

      {/* Tablet & Desktop View: Table */}
      <div className="hidden sm:block bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="py-3.5 px-4 font-bold">তারিখ ও বার</th>
                <th className="py-3.5 px-4 font-bold">পরীক্ষার সময়</th>
                <th className="py-3.5 px-4 font-bold">নিম্ন মাধ্যমিক (৬ষ্ঠ – ৮ম শ্রেণি)</th>
                <th className="py-3.5 px-4 font-bold">মাধ্যমিক (৯ম – ১০ম শ্রেণি ও বিষয় কোড)</th>
                <th className="py-3.5 px-4 font-bold text-right">নির্ধারিত কক্ষ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredExams.map((ex) => (
                <tr key={ex.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{ex.dateBn}</div>
                    <div className="text-xs text-slate-500">{ex.dayBn}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-800">{ex.timeBn}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{ex.juniorSubjectsBn}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{ex.seniorSubjectsBn}</td>
                  <td className="py-3.5 px-4 text-right text-xs text-slate-600">{ex.roomInstructionBn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 7: একাডেমিক ক্যালেন্ডার (/academic/calendar/)
 * ============================================================================
 */
const AcademicCalendarView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const summary = portal.calendarSummary || DEFAULT_ACADEMIC_PORTAL_DATA.calendarSummary;

  const [calFilter, setCalFilter] = useState<'all' | 'exam' | 'holiday' | 'event' | 'admission'>('all');

  const items = (data.academicCalendar || []).filter(
    (c) => calFilter === 'all' || c.type === calFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">মোট কর্মদিবস (শিক্ষাবর্ষ)</span>
          <div className="text-2xl font-extrabold text-emerald-700 mt-0.5">{summary.workingDaysBn}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">সরকারি ও পর্বভিত্তিক ছুটি</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-0.5">{summary.holidaysBn}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">পরীক্ষা ও মূল্যায়ন দিবস</span>
          <div className="text-2xl font-extrabold text-sky-700 mt-0.5">{summary.examDaysBn}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500">জাতীয় দিবস ও সহশিক্ষা</span>
          <div className="text-2xl font-extrabold text-[#005A43] mt-0.5">{summary.eventsCountBn}</div>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">বার্ষিক একাডেমিক বর্ষপঞ্জি ২০২৬</h2>
          <p className="text-xs text-slate-500">পরীক্ষা, ছুটি, ভর্তি ও জাতীয় দিবসের কালানুক্রমিক তালিকা</p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
          {[
            { id: 'all', label: 'সকল ইভেন্ট' },
            { id: 'exam', label: 'পরীক্ষা' },
            { id: 'holiday', label: 'সরকারি ছুটি' },
            { id: 'event', label: 'সহশিক্ষা ও দিবস' },
            { id: 'admission', label: 'ভর্তি কার্যক্রম' }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCalFilter(f.id as typeof calFilter)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                calFilter === f.id ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile View: Responsive Calendar Cards (Zero horizontal scroll) */}
      <div className="sm:hidden space-y-2.5">
        {items.map((item, idx) => (
          <div key={item.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                  {toBanglaDigits(idx + 1)}
                </span>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm leading-snug">{item.titleBn}</h4>
                  <p className="text-xs text-slate-500">{item.titleEn}</p>
                </div>
              </div>
              <span
                className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold shrink-0 ${
                  item.type === 'exam'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : item.type === 'holiday'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : item.type === 'admission'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-sky-50 text-sky-800 border border-sky-200'
                }`}
              >
                {item.type === 'exam'
                  ? 'পরীক্ষা'
                  : item.type === 'holiday'
                  ? 'ছুটি'
                  : item.type === 'admission'
                  ? 'ভর্তি'
                  : 'জাতীয় দিবস / ইভেন্ট'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-100 text-slate-600">
              <span>শুরু: <strong className="text-slate-800">{item.startDate}</strong></span>
              <span>সমাপ্তি: <strong className="text-slate-800">{item.endDate}</strong></span>
            </div>
          </div>
        ))}
      </div>

      {/* Tablet & Desktop View: Table */}
      <div className="hidden sm:block bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="py-3.5 px-4 font-bold">ক্রমিক</th>
                <th className="py-3.5 px-4 font-bold">কার্যক্রম / দিবসের বিবরণ</th>
                <th className="py-3.5 px-4 font-bold">শুরুর তারিখ</th>
                <th className="py-3.5 px-4 font-bold">সমাপ্তির তারিখ</th>
                <th className="py-3.5 px-4 font-bold text-right">ধরন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-500">
                    {toBanglaDigits(idx + 1)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{item.titleBn}</div>
                    <div className="text-xs text-slate-500">{item.titleEn}</div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">{item.startDate}</td>
                  <td className="py-3.5 px-4 text-slate-600">{item.endDate}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-xs font-bold ${
                        item.type === 'exam'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : item.type === 'holiday'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : item.type === 'admission'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-sky-50 text-sky-800 border border-sky-200'
                      }`}
                    >
                      {item.type === 'exam'
                        ? 'পরীক্ষা'
                        : item.type === 'holiday'
                        ? 'ছুটি'
                        : item.type === 'admission'
                        ? 'ভর্তি'
                        : 'জাতীয় দিবস / ইভেন্ট'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 8: পরীক্ষা ও মূল্যায়ন (/academic/assessment/)
 * ============================================================================
 */
const AssessmentView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const rules = portal.assessmentRules?.length
    ? portal.assessmentRules
    : DEFAULT_ACADEMIC_PORTAL_DATA.assessmentRules;
  const gradingScale = portal.gradingScale?.length
    ? portal.gradingScale
    : DEFAULT_ACADEMIC_PORTAL_DATA.gradingScale;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
          <span className="inline-block text-[#005A43] text-xs font-bold uppercase tracking-wider">
            জাতীয় মূল্যায়ন কাঠামো ও নম্বর বিভাজন
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900">
            {portal.assessmentHeadlineBn || DEFAULT_ACADEMIC_PORTAL_DATA.assessmentHeadlineBn}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {portal.assessmentIntroBn || DEFAULT_ACADEMIC_PORTAL_DATA.assessmentIntroBn}
          </p>

          <div className="space-y-3 pt-2">
            {rules.map((rule) => (
              <div key={rule.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex justify-between font-bold text-slate-900 text-sm mb-1">
                  <span>{rule.titleBn}</span>
                  <span className="text-[#005A43]">{rule.badgeBn}</span>
                </div>
                <p className="text-xs text-slate-600">{rule.descriptionBn}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Official Grading Scale Table */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            শিক্ষা বোর্ড অনুমোদিত গ্রেডিং স্কেল (GPA 5.00 Scale)
          </h3>
          {/* Mobile View: Responsive Grading Cards (Zero horizontal scroll) */}
          <div className="sm:hidden space-y-2">
            {gradingScale.map((row) => (
              <div key={row.letterGrade} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#005A43] text-base">{row.letterGrade}</span>
                    <span className="text-slate-700 font-semibold">{row.rangeBn}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{row.remarksBn}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">জিপিএ</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{row.gpaBn}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop View: Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="py-2.5 px-3 font-bold">নম্বর পরিসর</th>
                  <th className="py-2.5 px-3 font-bold">লেটার গ্রেড</th>
                  <th className="py-2.5 px-3 font-bold">গ্রেড পয়েন্ট</th>
                  <th className="py-2.5 px-3 font-bold">মন্তব্য</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {gradingScale.map((row) => (
                  <tr key={row.letterGrade} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{row.rangeBn}</td>
                    <td className="py-2.5 px-3 font-extrabold text-[#005A43]">{row.letterGrade}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{row.gpaBn}</td>
                    <td className="py-2.5 px-3 text-slate-600">{row.remarksBn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 9: পরীক্ষার ফলাফল (/academic/results/)
 * ============================================================================
 */
const AcademicResultsView: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const boardResults = sortBoardResultsDescending(data.boardResults || []).map((r) =>
    validateAndDeriveBoardResult(r)
  );
  const meritorious = data.meritoriousStudents || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Board Results Table */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase">কুমিল্লা শিক্ষা বোর্ড · EIIN: {toBanglaDigits(data.profile.eiin)}</span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              পাবলিক বোর্ড পরীক্ষার ফলাফল পরিসংখ্যান (SSC & JSC Results Archive)
            </h2>
          </div>
          <a
            href="http://www.educationboardresults.gov.bd"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5"
          >
            <span>জাতীয় শিক্ষা বোর্ড ফলাফল পোর্টাল</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Mobile View: Responsive Cards (Zero horizontal scroll) */}
        <div className="sm:hidden space-y-3">
          {boardResults.map((res) => (
            <div key={res.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-slate-900 text-sm">{res.examNameBn}</span>
                  <span className="ml-2 font-mono font-bold text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded text-[11px]">{res.yearBn}</span>
                </div>
                <span className="font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full text-xs">
                  পাস: {res.passRateBn}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200 text-center text-[11px]">
                <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                  <span className="text-slate-400 text-[10px] block">পরীক্ষার্থী</span>
                  <strong className="text-slate-800">{toBanglaDigits(res.totalExaminees)}</strong>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                  <span className="text-slate-400 text-[10px] block">কৃতকার্য</span>
                  <strong className="text-emerald-700">{toBanglaDigits(res.passed)}</strong>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                  <span className="text-slate-400 text-[10px] block">জিপিএ-৫</span>
                  <strong className="text-amber-700">{toBanglaDigits(res.gpa5Count)}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tablet & Desktop View: Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="py-3.5 px-4 font-bold">পাশের সন</th>
                <th className="py-3.5 px-4 font-bold">পাবলিক পরীক্ষার নাম</th>
                <th className="py-3.5 px-4 font-bold">মোট পরীক্ষার্থী</th>
                <th className="py-3.5 px-4 font-bold">কৃতকার্য শিক্ষার্থী</th>
                <th className="py-3.5 px-4 font-bold">জিপিএ-৫.০০ (A+)</th>
                <th className="py-3.5 px-4 font-bold text-right">পাসের হার</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {boardResults.map((res) => (
                <tr key={res.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{res.yearBn}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{res.examNameBn}</td>
                  <td className="py-3.5 px-4">{toBanglaDigits(res.totalExaminees)} জন</td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-700">{toBanglaDigits(res.passed)} জন</td>
                  <td className="py-3.5 px-4 font-extrabold text-amber-700">{toBanglaDigits(res.gpa5Count)} জন</td>
                  <td className="py-3.5 px-4 text-right font-extrabold text-emerald-800">{res.passRateBn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Achievers / Meritorious Students Preview */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              জিপিএ-৫ ও মেধা বৃত্তিপ্রাপ্ত কৃতি শিক্ষার্থীবৃন্দ
            </h3>
            <p className="text-xs text-slate-500">বিদ্যালয়ের গৌরবোজ্জ্বল ফলাফল অর্জনকারী শিক্ষার্থীদের একাংশ</p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('/meritorious/')}
            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>সকল কৃতি শিক্ষার্থীর পূর্ণাঙ্গ পাতা</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {meritorious.slice(0, 4).map((m) => (
            <div key={m.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3.5">
              <img
                src={m.photoUrl}
                alt={m.nameBn}
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-600 shrink-0"
              />
              <div className="min-w-0">
                <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                  GPA {m.gpaBn} · {m.passingYearBn}
                </span>
                <h4 className="font-bold text-slate-900 text-sm truncate mt-0.5">{m.nameBn}</h4>
                <p className="text-xs text-slate-600 truncate">{m.groupBn} বিভাগ</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 10: পাঠ্যপুস্তক ও শিক্ষা উপকরণ (/academic/resources/)
 * ============================================================================
 */
const LearningResourcesView: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const resources = portal.learningResources?.length
    ? portal.learningResources
    : DEFAULT_ACADEMIC_PORTAL_DATA.learningResources;

  const [catFilter, setCatFilter] = useState<string>('সকল উপকরণ');

  const categories: string[] = ['সকল উপকরণ', ...Array.from(new Set(resources.map((r) => r.categoryBn)))];
  const filtered = resources.filter(
    (r) => catFilter === 'সকল উপকরণ' || r.categoryBn === catFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            পাঠ্যপুস্তক, ই-বুক ও ডিজিটাল শিক্ষা উপকরণ ভান্ডার
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            এনসিটিবি পাঠ্যবই, ল্যাবরেটরি ম্যানুয়াল এবং মাল্টিমিডিয়া ক্লাস নোট
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl text-xs">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                catFilter === c ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between"
          >
            <div>
              {res.imageUrl && (
                <div className="h-36 w-full overflow-hidden bg-slate-900">
                  <img
                    src={res.imageUrl}
                    alt={res.titleBn}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded bg-sky-50 text-sky-800 text-xs font-bold">
                    {res.categoryBn}
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-500">{res.gradeBn}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">{res.titleBn}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{res.descriptionBn}</p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{res.subjectBn}</span>
              {res.externalUrl.startsWith('http') ? (
                <a
                  href={res.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                >
                  <span>এনসিটিবি পোর্টালে দেখুন</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateTo(res.externalUrl as PageRoute)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  <span>অনলাইন স্কুলে দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 11: একাডেমিক নীতিমালা (/academic/policies/)
 * ============================================================================
 */
const AcademicPoliciesView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const uniform = portal.uniformPolicy || DEFAULT_ACADEMIC_PORTAL_DATA.uniformPolicy;
  const policyCards = portal.disciplinePolicies?.length
    ? portal.disciplinePolicies
    : DEFAULT_ACADEMIC_PORTAL_DATA.disciplinePolicies;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Uniform Specification Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <span className="inline-block px-3 py-1 rounded bg-emerald-50 text-emerald-800 text-xs font-bold">
            {uniform.boysBadgeBn || 'ছাত্রদের নির্ধারিত পোশাকবিধি (Boys Uniform)'}
          </span>
          <h3 className="text-xl font-extrabold text-slate-900">{uniform.boysTitleBn}</h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            {uniform.boysRulesBn.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <span className="inline-block px-3 py-1 rounded bg-sky-50 text-sky-800 text-xs font-bold">
            {uniform.girlsBadgeBn || 'ছাত্রীদের নির্ধারিত পোশাকবিধি (Girls Uniform)'}
          </span>
          <h3 className="text-xl font-extrabold text-slate-900">{uniform.girlsTitleBn}</h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            {uniform.girlsRulesBn.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Core Academic & Discipline Policies */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
        <h3 className="text-xl font-extrabold text-slate-900">
          আবশ্যিক একাডেমিক শৃঙ্খলা, উপস্থিতি ও প্রমোশন নীতিমালা
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-sm">
          {policyCards.map((card) => (
            <div key={card.id} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-900">{card.titleBn}</h4>
              <p className="text-slate-600 leading-relaxed">{card.descriptionBn}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SUB-PAGE 12: একাডেমিক ডকুমেন্ট (/academic/documents/)
 * ============================================================================
 */
const AcademicDocumentsView: React.FC = () => {
  const { data } = useSchool();
  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const documents = portal.academicDocuments?.length
    ? portal.academicDocuments
    : DEFAULT_ACADEMIC_PORTAL_DATA.academicDocuments;

  const [selectedDoc, setSelectedDoc] = useState<AcademicDocumentEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocs = documents.filter(
    (d) =>
      d.titleBn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.categoryBn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.fileCodeBn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            অফিশিয়াল একাডেমিক ডকুমেন্ট ও ফরম ডাউনলোড সেন্টার
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            যেকোনো ফরম বা ডকুমেন্টের ‘প্রিভিউ ও প্রিন্ট’ বাটনে ক্লিক করে বিদ্যালয়ের অফিশিয়াল লেটারহেডসহ প্রিন্ট বা পিডিএফ সংরক্ষণ করুন
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ফরম বা স্মারক কোড খুঁজুন..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs font-bold">
                  {doc.categoryBn}
                </span>
                <span className="text-[11px] font-mono text-emerald-700 font-bold">{doc.fileCodeBn}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">{doc.titleBn}</h3>
              <p className="text-[11px] text-slate-400 font-medium mb-2">{doc.titleEn}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{doc.summaryBn}</p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">হালনাগাদ: {doc.updatedDateBn}</span>
              <button
                type="button"
                onClick={() => setSelectedDoc(doc)}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>ফরম প্রিভিউ ও ডাউনলোড</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <PrintableDocModal doc={selectedDoc} onClose={() => setSelectedDoc(null)} />
    </div>
  );
};

/**
 * Master Dispatcher Component for /academics/ and all 12 /academic/.../ sub-pages
 */
export const AcademicPortalDispatcher: React.FC<{ route: PageRoute }> = ({ route }) => {
  return (
    <div className="bg-slate-50 min-h-screen">
      <AcademicPortalHeader activeRoute={route} />

      {route === '/academics/' && <AcademicHubOverview />}
      {route === '/academic/overview/' && <AcademicOverviewView />}
      {route === '/academic/classes/' && <ClassesDepartmentsView />}
      {route === '/academic/curriculum/' && <SubjectsCurriculumView />}
      {route === '/academic/syllabus/' && <SyllabusView />}
      {route === '/academic/routine/' && <ClassRoutineView />}
      {route === '/academic/exam-routine/' && <ExamRoutineView />}
      {route === '/academic/calendar/' && <AcademicCalendarView />}
      {route === '/academic/assessment/' && <AssessmentView />}
      {route === '/academic/results/' && <AcademicResultsView />}
      {route === '/academic/resources/' && <LearningResourcesView />}
      {route === '/academic/policies/' && <AcademicPoliciesView />}
      {route === '/academic/documents/' && <AcademicDocumentsView />}
    </div>
  );
};
