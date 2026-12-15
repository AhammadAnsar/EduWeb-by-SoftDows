import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { CommitteeMember } from '../../types/school';
import {
  Users2,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  UserCheck,
  Printer,
  Share2,
  Download,
  Phone,
  GraduationCap,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  History,
  Copy,
  Check,
  Landmark,
  X
} from 'lucide-react';

const toBanglaDigits = (num: number | string | undefined | null): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

/**
 * Subtle Relevant Vector Art for Profile Cards (Bengali Architectural & Geometric Crest)
 */
const CardVectorArt: React.FC<{ variant?: 'gold' | 'emerald' }> = ({ variant = 'emerald' }) => {
  const strokeColor = variant === 'gold' ? '#d97706' : '#047857';
  const accentColor = variant === 'gold' ? '#f59e0b' : '#10b981';

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      viewBox="0 0 400 480"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Top Ornamental Arch & Mandala Geometry */}
      <g opacity="0.08">
        <circle cx="200" cy="110" r="95" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="200" cy="110" r="78" stroke={accentColor} strokeWidth="1" />
        <path
          d="M200 10 L230 80 L300 110 L230 140 L200 210 L170 140 L100 110 L170 80 Z"
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <path
          d="M0 0 Q200 90 400 0"
          stroke={strokeColor}
          strokeWidth="2"
        />
        <path
          d="M0 24 Q200 114 400 24"
          stroke={accentColor}
          strokeWidth="1"
          strokeDasharray="6 6"
        />
      </g>

      {/* Corner Geometric Filigree */}
      <g opacity="0.12" stroke={strokeColor} strokeWidth="1.5">
        <path d="M16 40 V16 H40" />
        <path d="M384 40 V16 H360" />
        <path d="M16 440 V464 H40" />
        <path d="M384 440 V464 H360" />
      </g>
    </svg>
  );
};

export const ManagingCommittee: React.FC = () => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';

  const committeeList: CommitteeMember[] = data.committee || [];
  const firstMember = committeeList[0];
  const committeeTypeBn = firstMember?.type ? `${firstMember.type} কমিটি` : 'এডহক কমিটি';
  const approvalDate = firstMember?.approvalDate || '০৪/০৬/২০২৬';
  const expireDate = firstMember?.expireDate || '০৩/১২/২০২৬';
  const totalMembers = committeeList.length;
  const femaleCount = committeeList.filter((m) => m.gender === 'female').length;

  // Filter state
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [socialModalMember, setSocialModalMember] = useState<CommitteeMember | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [generatingCard, setGeneratingCard] = useState(false);

  // Hero Slider State
  const slides =
    data.committeeSlides && data.committeeSlides.length > 0
      ? data.committeeSlides
      : [
          {
            id: 'cslide-1',
            titleBn: `সুশাসন ও মেধার সমন্বয়ে ${data.profile.nameBn} পরিচালনা পর্ষদ`,
            subtitleBn:
              'ব্যানবেইস নীতিমালা ও শিক্ষা বোর্ডের নিয়মানুযায়ী নিয়মিত সভা ও সম্পূর্ণ স্বচ্ছতার সাথে পরিচালিত হচ্ছে প্রতিষ্ঠান।',
            badgeBn: 'ব্যানবেইস অনুমোদিত গভর্ন্যান্স',
            imageUrl: '',
            highlightTextBn: '১৫টি পরিচালনা সভা ও শতভাগ জবাবদিহিতা'
          }
        ];

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isSliderPaused, setIsSliderPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isSliderPaused) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [slides.length, isSliderPaused]);

  const categories = [
    { id: 'all', labelBn: 'সকল সদস্য', count: totalMembers },
    {
      id: 'leadership',
      labelBn: 'সভাপতি ও সদস্য সচিব',
      count: committeeList.filter(
        (m) => m.categoryBn === 'সভাপতি' || m.categoryBn === 'সদস্য সচিব' || m.sl <= 2
      ).length
    },
    {
      id: 'guardian',
      labelBn: 'অভিভাবক সদস্য',
      count: committeeList.filter(
        (m) => m.categoryBn === 'অভিভাবক সদস্য' || m.roleBn.includes('অভিভাবক')
      ).length
    },
    {
      id: 'teacher',
      labelBn: 'শিক্ষক প্রতিনিধি',
      count: committeeList.filter(
        (m) => m.categoryBn === 'শিক্ষক প্রতিনিধি' || m.roleBn.includes('শিক্ষক প্রতিনিধি')
      ).length
    },
    {
      id: 'donor',
      labelBn: 'দাতা ও প্রতিষ্ঠাতা',
      count: committeeList.filter(
        (m) =>
          m.categoryBn === 'দাতা/প্রতিষ্ঠাতা সদস্য' ||
          m.roleBn.includes('দাতা') ||
          m.roleBn.includes('প্রতিষ্ঠাতা')
      ).length
    }
  ];

  const filteredMembers = committeeList.filter((m) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'leadership') {
      return (
        m.categoryBn === 'সভাপতি' ||
        m.categoryBn === 'সদস্য সচিব' ||
        m.sl <= 2 ||
        m.roleBn.includes('সভাপতি') ||
        m.roleBn.includes('সদস্য সচিব')
      );
    }
    if (selectedCategory === 'guardian') {
      return m.categoryBn === 'অভিভাবক সদস্য' || m.roleBn.includes('অভিভাবক');
    }
    if (selectedCategory === 'teacher') {
      return m.categoryBn === 'শিক্ষক প্রতিনিধি' || m.roleBn.includes('শিক্ষক');
    }
    if (selectedCategory === 'donor') {
      return (
        m.categoryBn === 'দাতা/প্রতিষ্ঠাতা সদস্য' ||
        m.roleBn.includes('দাতা') ||
        m.roleBn.includes('প্রতিষ্ঠাতা')
      );
    }
    return true;
  });

  const presidentMember =
    committeeList.find((m) => m.sl === 1 || (m.roleBn && m.roleBn.includes('সভাপতি'))) ||
    committeeList[0];

  const secretaryMember =
    committeeList.find((m) => m.sl === 2 || (m.roleBn && m.roleBn.includes('সদস্য সচিব'))) ||
    committeeList[1];

  // Generate & Download Minimal, High-Impact HD Social Card (1200x675)
  const handleDownloadSocialCard = (member: CommitteeMember) => {
    setGeneratingCard(true);
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setGeneratingCard(false);
      return;
    }

    // Deep Royal Emerald & Slate Minimal Gradient
    const gradient = ctx.createLinearGradient(0, 0, 1200, 675);
    gradient.addColorStop(0, '#022c22');
    gradient.addColorStop(0.55, '#064e3b');
    gradient.addColorStop(1, '#0f172a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1200, 675);

    // Subtle Vector Circles on Canvas
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(270, 355, 210, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.1)';
    ctx.beginPath();
    ctx.arc(270, 355, 235, 0, Math.PI * 2);
    ctx.stroke();

    // Clean Outer Frame
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 1144, 619);

    // Top Header Bar
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 34px "Noto Serif Bengali", "SolaimanLipi", sans-serif';
    ctx.fillText(data.profile.nameBn, 75, 88);

    const estYearBn = toBanglaDigits((data.profile.estDate || '1993').split('-')[0]);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '19px "Noto Sans Bengali", "SolaimanLipi", sans-serif';
    ctx.fillText(
      `স্থাপিত: ${estYearBn}  ·  ইআইআইএন: ${toBanglaDigits(data.profile.eiin || 105876)}  ·  ${data.profile.upazila || 'নাঙ্গলকোট'}, ${data.profile.district || 'কুমিল্লা'}`,
      75,
      122
    );

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(75, 145);
    ctx.lineTo(1125, 145);
    ctx.stroke();

    // Large Framed Portrait Box
    const photoX = 95;
    const photoY = 185;
    const photoSize = 350;

    // Outer Gold Frame
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(photoX - 8, photoY - 8, photoSize + 16, photoSize + 16, 20);
    ctx.fill();

    // Inner Dark Matting
    ctx.fillStyle = '#022c22';
    ctx.beginPath();
    ctx.roundRect(photoX - 3, photoY - 3, photoSize + 6, photoSize + 6, 16);
    ctx.fill();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    const isPres = member.sl === 1 || (member.roleBn && member.roleBn.includes('সভাপতি'));
    const isSec = member.sl === 2 || (member.roleBn && member.roleBn.includes('সদস্য সচিব'));
    const photoSrc =
      member.photoUrl ||
      (isPres ? data.profile.chairmanPhoto : isSec ? data.profile.headPhoto : null);

    const finishDrawing = () => {
      const textX = 495;

      // Role Kicker
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 24px "Noto Sans Bengali", "SolaimanLipi", sans-serif';
      ctx.fillText(member.roleBn, textX, 245);

      // Large Bold Name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 52px "Noto Serif Bengali", "SolaimanLipi", sans-serif';
      ctx.fillText(member.nameBn, textX, 315);

      if (member.nameEn) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '22px sans-serif';
        ctx.fillText(member.nameEn, textX, 355);
      }

      // Minimal Clean Divider
      ctx.fillStyle = '#10b981';
      ctx.fillRect(textX, 380, 90, 4);

      let curY = 430;
      if (member.occupationBn) {
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '25px "Noto Sans Bengali", "SolaimanLipi", sans-serif';
        ctx.fillText(member.occupationBn, textX, curY);
        curY += 40;
      }

      if (member.qualificationBn) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '21px "Noto Sans Bengali", "SolaimanLipi", sans-serif';
        ctx.fillText(`শিক্ষাগত যোগ্যতা: ${member.qualificationBn}`, textX, curY);
        curY += 38;
      }

      ctx.fillStyle = '#6ee7b7';
      ctx.font = '19px "Noto Sans Bengali", "SolaimanLipi", sans-serif';
      ctx.fillText(`পরিচালনা পর্ষদ (${member.type} কমিটি)  ·  মেয়াদ: ${member.expireDate} পর্যন্ত`, textX, curY);

      // Minimal Bottom Brand Strip
      ctx.fillStyle = 'rgba(2, 44, 34, 0.75)';
      ctx.fillRect(30, 575, 1140, 70);

      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 19px "Noto Sans Bengali", "SolaimanLipi", sans-serif';
      ctx.fillText('পরিচালনা পর্ষদ সম্মানিত সদস্য পরিচিতি', 75, 617);

      const cleanSiteUrl = (
        data.profile.website ||
        data.seo?.canonicalUrl ||
        (typeof window !== 'undefined' ? window.location.host : 'school.edu.bd')
      ).replace(/^https?:\/\//, '').replace(/\/$/, '');
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '17px sans-serif';
      ctx.fillText(cleanSiteUrl, 900, 617);

      const link = document.createElement('a');
      link.download = `${member.nameBn.replace(/\s+/g, '_')}_Profile_Card.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      setGeneratingCard(false);
    };

    if (photoSrc) {
      img.onload = () => {
        try {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(photoX, photoY, photoSize, photoSize, 14);
          ctx.clip();
          ctx.drawImage(img, photoX, photoY, photoSize, photoSize);
          ctx.restore();
        } catch {
          ctx.fillStyle = '#065f46';
          ctx.fillRect(photoX, photoY, photoSize, photoSize);
        }
        finishDrawing();
      };
      img.onerror = () => {
        ctx.fillStyle = '#065f46';
        ctx.fillRect(photoX, photoY, photoSize, photoSize);
        finishDrawing();
      };
      img.src = photoSrc;
    } else {
      ctx.fillStyle = '#065f46';
      ctx.fillRect(photoX, photoY, photoSize, photoSize);
      finishDrawing();
    }
  };

  const handlePrintRoster = () => {
    window.print();
  };

  const handleCopyShareLink = (member: CommitteeMember) => {
    const text = `${member.nameBn} - ${member.roleBn}, ${data.profile.nameBn} পরিচালনা পর্ষদ। ইআইআইএন: ${data.profile.eiin}। ভিজিট করুন: ${window.location.origin}/committee/`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const getFacebookShareHref = (member: CommitteeMember) => {
    const url = encodeURIComponent(`${window.location.origin}/committee/`);
    const quote = encodeURIComponent(
      `${member.nameBn} - ${member.roleBn}, ${data.profile.nameBn} পরিচালনা পর্ষদ`
    );
    return `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${quote}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-emerald-800 selection:text-white">
      {/* ========================================================= */}
      {/* 1. HERO SLIDER SECTION WITH SMART GEOMETRIC BACKDROP      */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-950 to-emerald-900 text-white pt-8 pb-12 border-b-4 border-amber-500">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="committee-geo" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M30 0 L60 30 L30 60 L0 30 Z" fill="none" stroke="#f59e0b" strokeWidth="1" />
                <circle cx="30" cy="30" r="8" fill="none" stroke="#10b981" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#committee-geo)" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4">
          {/* Top Breadcrumb & Quick Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10 mb-6 text-xs">
            <div className="flex items-center gap-2 text-emerald-200">
              <button
                onClick={() => navigateTo('/')}
                className="hover:text-amber-300 transition-colors cursor-pointer"
              >
                {isBn ? 'প্রচ্ছদ' : 'Home'}
              </button>
              <span>/</span>
              <span className="text-white font-semibold">
                {isBn ? 'পরিচালনা পর্ষদ' : 'Managing Committee'}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={handlePrintRoster}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-medium transition-all cursor-pointer active:scale-95"
              >
                <Printer className="w-3.5 h-3.5 text-amber-400" />
                <span>{isBn ? 'তালিকা প্রিন্ট' : 'Print Roster'}</span>
              </button>

              <button
                onClick={() => navigateTo('/former-committee/')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <History className="w-3.5 h-3.5" />
                <span>{isBn ? 'সাবেক পরিচালনা পর্ষদ' : 'Former Committee'}</span>
              </button>
            </div>
          </div>

          {/* Slider Box */}
          <div
            className="relative rounded-2xl bg-slate-900/75 border border-white/15 p-6 md:p-9 backdrop-blur-xs"
            onMouseEnter={() => setIsSliderPaused(true)}
            onMouseLeave={() => setIsSliderPaused(false)}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  {slides[currentSlideIndex]?.badgeBn || 'ব্যানবেইস অনুমোদিত গভর্ন্যান্স'}
                </p>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-tight font-serif">
                  {slides[currentSlideIndex]?.titleBn}
                </h1>

                <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-2xl">
                  {slides[currentSlideIndex]?.subtitleBn}
                </p>
              </div>

              {/* Compact Governance Summary */}
              <div className="lg:col-span-4 bg-emerald-950/60 border border-emerald-500/25 rounded-xl p-4 text-xs space-y-2.5">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-emerald-200">{isBn ? 'কমিটির ধরন' : 'Type'}</span>
                  <span className="font-bold text-amber-300">{committeeTypeBn}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-emerald-200">{isBn ? 'মেয়াদকাল' : 'Tenure'}</span>
                  <span className="font-mono text-white">
                    {approvalDate} – {expireDate}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-emerald-200">{isBn ? 'মোট সদস্য' : 'Members'}</span>
                  <span className="font-bold text-white">
                    {toBanglaDigits(totalMembers)} জন ({toBanglaDigits(femaleCount)} জন নারী)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-200">{isBn ? 'ইআইআইএন ও কোড' : 'EIIN'}</span>
                  <span className="font-mono font-bold text-emerald-300">
                    {toBanglaDigits(data.profile.eiin || '105876')} / {toBanglaDigits(data.profile.schoolCode || '1186')}
                  </span>
                </div>
              </div>
            </div>

            {slides.length > 1 && (
              <div className="flex items-center justify-between pt-5 mt-5 border-t border-white/10">
                <div className="flex items-center gap-2">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlideIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        currentSlideIndex === idx ? 'w-7 bg-amber-400' : 'w-2 bg-white/30'
                      }`}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCurrentSlideIndex((prev) => (prev + 1) % slides.length)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. EXECUTIVE LEADERSHIP: PRESIDENT & MEMBER SECRETARY     */}
      {/*    Minimal, Large Framed Portrait, Large Name, Vector Art */}
      {/* ========================================================= */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-white to-slate-100/80 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
              {isBn ? 'শীর্ষ নেতৃত্ব · পরিচালনা পর্ষদ' : 'Executive Leadership'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif mt-1">
              {isBn ? 'সভাপতি ও সদস্য সচিব' : 'President & Member Secretary'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {[
              { member: presidentMember, variant: 'gold' as const, defaultPhoto: data.profile.chairmanPhoto },
              { member: secretaryMember, variant: 'emerald' as const, defaultPhoto: data.profile.headPhoto }
            ].map(({ member, variant, defaultPhoto }) => {
              if (!member) return null;
              const isGold = variant === 'gold';
              const photo = member.photoUrl || defaultPhoto;

              return (
                <div
                  key={member.id}
                  className={`relative rounded-3xl bg-white border ${
                    isGold ? 'border-amber-300/90' : 'border-emerald-300/90'
                  } p-6 sm:p-8 shadow-md hover:shadow-xl transition-all overflow-hidden flex flex-col items-center text-center justify-between group`}
                >
                  {/* Relevant Geometric Vector Art Background */}
                  <CardVectorArt variant={variant} />

                  {/* Top Accent Line */}
                  <div
                    className={`absolute top-0 inset-x-0 h-2 ${
                      isGold
                        ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600'
                        : 'bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-900'
                    }`}
                  />

                  <div className="relative z-10 w-full flex flex-col items-center">
                    {/* Ornate Framed Large Portrait */}
                    <div className="relative mb-5">
                      {/* Decorative Outer Vector Ring */}
                      <div
                        className={`w-36 h-36 sm:w-44 sm:h-44 rounded-3xl p-1.5 shadow-lg ${
                          isGold
                            ? 'bg-gradient-to-tr from-amber-600 via-amber-300 to-emerald-800'
                            : 'bg-gradient-to-tr from-emerald-900 via-emerald-500 to-amber-400'
                        }`}
                      >
                        <div className="w-full h-full rounded-[20px] p-1 bg-white overflow-hidden">
                          <img
                            src={photo || undefined}
                            alt={member.nameBn}
                            className="w-full h-full rounded-2xl object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      </div>

                      {/* Subtle Corner Verified Emblem */}
                      <div
                        className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-xl flex items-center justify-center shadow-md border-2 border-white ${
                          isGold ? 'bg-amber-500 text-slate-950' : 'bg-emerald-800 text-white'
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Clean Role Title */}
                    <p
                      className={`text-xs sm:text-sm font-bold tracking-wide uppercase ${
                        isGold ? 'text-amber-800' : 'text-emerald-800'
                      }`}
                    >
                      {member.roleBn}
                    </p>

                    {/* Large Prominent Name */}
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif mt-1 leading-snug">
                      {member.nameBn}
                    </h3>

                    {/* Minimal Occupation & Qualification */}
                    <p className="text-sm sm:text-base text-slate-600 font-medium mt-1.5">
                      {member.occupationBn}
                      {member.qualificationBn ? ` · ${member.qualificationBn}` : ''}
                    </p>
                  </div>

                  {/* Minimal Action Bar */}
                  <div className="relative z-10 w-full mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleDownloadSocialCard(member)}
                      disabled={generatingCard}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 shadow-xs ${
                        isGold
                          ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                          : 'bg-emerald-800 hover:bg-emerald-900 text-white'
                      }`}
                    >
                      <Download className="w-4 h-4" />
                      <span>{isBn ? 'প্রোফাইল কার্ড ডাউনলোড' : 'Download Card'}</span>
                    </button>

                    <button
                      onClick={() => setSocialModalMember(member)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer"
                      title="সোশ্যাল মিডিয়ায় শেয়ার"
                    >
                      <Share2 className="w-4 h-4 text-emerald-800" />
                      <span>{isBn ? 'শেয়ার' : 'Share'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. ALL COMMITTEE MEMBERS                                  */}
      {/*    Desktop: Minimal Attractive Large-Photo Portrait Grid  */}
      {/*    Mobile: Clean Horizontal List View                     */}
      {/* ========================================================= */}
      <section className="py-12 md:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header & Interactive Filter Controls */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                {isBn ? 'ব্যানবেইস তালিকাভুক্ত পর্ষদ' : 'Governing Body Directory'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif mt-1">
                {isBn ? 'পরিচালনা পর্ষদের সম্মানিত সদস্যবৃন্দ' : 'All Committee Members'}
              </h2>
            </div>

            {/* Segmented Filter Control */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.labelBn} ({toBanglaDigits(cat.count)})
                </button>
              ))}
            </div>
          </div>

          {/* ------------------------------------------------------- */}
          {/* A. MOBILE VIEW: SLEEK HORIZONTAL LIST LAYOUT (sm:hidden)*/}
          {/* ------------------------------------------------------- */}
          <div className="sm:hidden space-y-3">
            {filteredMembers.map((member) => {
              const isPres =
                member.sl === 1 || (member.roleBn && member.roleBn.includes('সভাপতি'));
              const isSec =
                member.sl === 2 || (member.roleBn && member.roleBn.includes('সদস্য সচিব'));
              const photo =
                member.photoUrl ||
                (isPres ? data.profile.chairmanPhoto : isSec ? data.profile.headPhoto : null);

              return (
                <div
                  key={member.id}
                  className="relative bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-xs flex items-center gap-3.5 overflow-hidden"
                >
                  {/* Subtle Vector Accent */}
                  <div
                    className={`w-1.5 self-stretch rounded-full shrink-0 ${
                      isPres ? 'bg-amber-500' : isSec ? 'bg-emerald-700' : 'bg-emerald-500/60'
                    }`}
                  />

                  {/* Framed Portrait */}
                  <div className="relative shrink-0">
                    <div
                      className={`w-20 h-20 rounded-2xl p-0.5 shadow-sm ${
                        isPres
                          ? 'bg-gradient-to-tr from-amber-500 to-emerald-700'
                          : 'bg-gradient-to-tr from-emerald-800 to-amber-400'
                      }`}
                    >
                      {photo ? (
                        <img
                          src={photo}
                          alt={member.nameBn}
                          className="w-full h-full rounded-[14px] object-cover bg-white border border-white"
                        />
                      ) : (
                        <div className="w-full h-full rounded-[14px] bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-xl">
                          <UserCheck className="w-7 h-7" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Member Info (Large Name, Minimal Metadata) */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[11px] font-bold break-words leading-snug ${
                        isPres ? 'text-amber-700' : 'text-emerald-800'
                      }`}
                    >
                      {member.roleBn}
                    </p>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 font-serif leading-snug break-words">
                      {member.nameBn}
                    </h3>
                    <p className="text-xs text-slate-500 break-words leading-snug mt-0.5">
                      {member.occupationBn || 'পরিচালনা পর্ষদ সদস্য'}
                    </p>
                  </div>

                  {/* Compact Action Buttons */}
                  <div className="shrink-0 flex flex-col gap-1.5">
                    <button
                      onClick={() => handleDownloadSocialCard(member)}
                      className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-800 text-emerald-900 hover:text-white transition-colors cursor-pointer"
                      title="প্রোফাইল কার্ড ডাউনলোড"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSocialModalMember(member)}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                      title="শেয়ার"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ------------------------------------------------------- */}
          {/* B. DESKTOP/TABLET VIEW: MINIMAL ATTRACTIVE CARDS        */}
          {/* ------------------------------------------------------- */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMembers.map((member) => {
              const isPres =
                member.sl === 1 || (member.roleBn && member.roleBn.includes('সভাপতি'));
              const isSec =
                member.sl === 2 || (member.roleBn && member.roleBn.includes('সদস্য সচিব'));
              const photo =
                member.photoUrl ||
                (isPres ? data.profile.chairmanPhoto : isSec ? data.profile.headPhoto : null);

              return (
                <div
                  key={member.id}
                  className="group relative bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500/80 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center justify-between overflow-hidden"
                >
                  {/* Subtle Vector Art */}
                  <CardVectorArt variant={isPres ? 'gold' : 'emerald'} />

                  {/* Top Accent Strip */}
                  <div
                    className={`absolute top-0 inset-x-0 h-1.5 ${
                      isPres
                        ? 'bg-gradient-to-r from-amber-500 to-amber-300'
                        : 'bg-gradient-to-r from-emerald-800 to-emerald-500'
                    }`}
                  />

                  <div className="relative z-10 w-full flex flex-col items-center pt-2">
                    {/* Framed Large Photo */}
                    <div className="relative mb-4">
                      <div
                        className={`w-32 h-32 md:w-36 md:h-36 rounded-3xl p-1 shadow-md transition-transform duration-300 group-hover:scale-105 ${
                          isPres
                            ? 'bg-gradient-to-tr from-amber-500 via-amber-300 to-emerald-700'
                            : 'bg-gradient-to-tr from-emerald-800 via-emerald-500 to-amber-400'
                        }`}
                      >
                        <div className="w-full h-full rounded-[20px] p-1 bg-white overflow-hidden">
                          {photo ? (
                            <img
                              src={photo}
                              alt={member.nameBn}
                              className="w-full h-full rounded-2xl object-cover"
                            />
                          ) : (
                            <div className="w-full h-full rounded-2xl bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold text-2xl">
                              <UserCheck className="w-10 h-10 text-emerald-800" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Clean Role Kicker */}
                    <p
                      className={`text-xs font-bold tracking-wide ${
                        isPres ? 'text-amber-700' : 'text-emerald-800'
                      }`}
                    >
                      {member.roleBn}
                    </p>

                    {/* Large Prominent Name */}
                    <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 font-serif mt-1 leading-snug break-words">
                      {member.nameBn}
                    </h3>

                    {/* Minimal Occupation */}
                    <p className="text-xs md:text-sm text-slate-500 mt-1 break-words leading-snug">
                      {member.occupationBn || 'পরিচালনা পর্ষদ সদস্য'}
                    </p>
                  </div>

                  {/* Minimal Footer Actions */}
                  <div className="relative z-10 w-full pt-4 mt-5 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => handleDownloadSocialCard(member)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50/90 hover:bg-emerald-800 text-emerald-900 hover:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>কার্ড ডাউনলোড</span>
                    </button>

                    <button
                      onClick={() => setSocialModalMember(member)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
                      title="সোশ্যাল শেয়ার"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. CALL TO ACTION TO DEDICATED FORMER COMMITTEE PAGE      */}
      {/* ========================================================= */}
      <section className="py-12 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2 text-center md:text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              {isBn ? 'ঐতিহাসিক রেকর্ড ও স্মরণিকা' : 'Historical Governance Archive'}
            </p>
            <h3 className="text-2xl md:text-3xl font-extrabold font-serif">
              {isBn
                ? 'সাবেক সভাপতি ও পরিচালনা পর্ষদ সদস্যদের তালিকা'
                : 'Former Chairpersons & Committee Members'}
            </h3>
            <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
              {isBn
                ? `${toBanglaDigits((data.profile.estDate || '1993').split('-')[0])} সালে প্রতিষ্ঠার পর থেকে অত্র প্রতিষ্ঠানের ধারাবাহিক পথচলায় যেসকল শ্রদ্ধেয় ব্যক্তিত্ব নেতৃত্ব দিয়েছেন, তাঁদের ঐতিহাসিক অবদান ও ছবিসহ তালিকা দেখুন।`
                : 'Explore the dedicated historical directory of former presidents and committee members.'}
            </p>
          </div>

          <button
            onClick={() => navigateTo('/former-committee/')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm shadow-lg transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <span>{isBn ? 'সাবেক পরিচালনা পর্ষদ দেখুন' : 'View Former Committee'}</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. SOCIAL MEDIA SHARING MODAL                             */}
      {/* ========================================================= */}
      {socialModalMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="text-base font-bold text-slate-900 font-serif">
                প্রোফাইল কার্ড শেয়ার ও ডাউনলোড
              </h4>
              <button
                onClick={() => setSocialModalMember(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Minimal Attractive Card Preview */}
            <div className="relative rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 p-6 text-white text-center border border-amber-400/40 overflow-hidden">
              <div className="w-24 h-24 mx-auto rounded-2xl p-1 bg-gradient-to-tr from-amber-500 to-emerald-500 mb-3 shadow-md">
                <img
                  src={
                    socialModalMember.photoUrl ||
                    (socialModalMember.sl === 1
                      ? data.profile.chairmanPhoto
                      : data.profile.headPhoto)
                  }
                  alt={socialModalMember.nameBn}
                  className="w-full h-full rounded-xl object-cover bg-white"
                />
              </div>
              <p className="text-xs font-bold text-amber-400">{socialModalMember.roleBn}</p>
              <h5 className="text-2xl font-extrabold font-serif mt-0.5">
                {socialModalMember.nameBn}
              </h5>
              <p className="text-xs text-slate-300 mt-1">{data.profile.nameBn}</p>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => handleDownloadSocialCard(socialModalMember)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>এইচডি ইমেজ (PNG) ডাউনলোড করুন</span>
              </button>

              <a
                href={getFacebookShareHref(socialModalMember)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>ফেসবুকে শেয়ার করুন</span>
              </a>

              <button
                onClick={() => handleCopyShareLink(socialModalMember)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition-all cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-800" />
                    <span className="text-emerald-800">কপি সম্পন্ন হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-600" />
                    <span>প্রোফাইল লিংক কপি করুন</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. PRINTABLE OFFICIAL ROSTER SHEET (Visible on Print)     */}
      {/* ========================================================= */}
      <div className="hidden print:block fixed inset-0 bg-white p-8 z-50 text-slate-900 font-serif">
        <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
          <div className="text-xs font-bold text-slate-600 uppercase tracking-widest">
            গণপ্রজাতন্ত্রী বাংলাদেশ সরকার ও মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড, কুমিল্লা
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">{data.profile.nameBn}</h1>
          <p className="text-xs text-slate-700">
            ডাকঘর: {data.profile.postOffice || 'গুণবতী'}, উপজেলা: {data.profile.upazila || 'নাঙ্গলকোট'}, জেলা: {data.profile.district || 'কুমিল্লা'}
          </p>
          <p className="text-xs font-mono font-bold text-slate-800 mt-0.5">
            ইআইআইএন: {toBanglaDigits(data.profile.eiin || 105876)} | প্রতিষ্ঠান কোড: {toBanglaDigits(data.profile.schoolCode || 1186)} | স্থাপিত: {toBanglaDigits((data.profile.estDate || '1993').split('-')[0])}
          </p>
          <div className="mt-3 inline-block px-4 py-1 bg-slate-100 border border-slate-800 rounded font-bold text-sm uppercase">
            {committeeTypeBn} — অনুমোদিত কর্মকর্তা ও সদস্য তালিকা (রোস্টার শিট)
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6 text-xs border p-3 rounded bg-slate-50">
          <div>
            <strong>অনুমোদনের তারিখ:</strong> {approvalDate}
          </div>
          <div>
            <strong>মেয়াদকাল:</strong> {expireDate} পর্যন্ত
          </div>
          <div>
            <strong>মোট সদস্য:</strong> {toBanglaDigits(totalMembers)} জন (নারী: {toBanglaDigits(femaleCount)} জন)
          </div>
        </div>

        <table className="w-full text-left border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-200">
              <th className="border border-slate-400 p-2 text-center w-10">ক্রমিক</th>
              <th className="border border-slate-400 p-2">সদস্যের নাম</th>
              <th className="border border-slate-400 p-2">কমিটিতে পদবি</th>
              <th className="border border-slate-400 p-2">ক্যাটাগরি</th>
              <th className="border border-slate-400 p-2">পেশা ও যোগ্যতা</th>
              <th className="border border-slate-400 p-2">মোবাইল</th>
              <th className="border border-slate-400 p-2 text-center w-24">স্বাক্ষর</th>
            </tr>
          </thead>
          <tbody>
            {committeeList.map((m, idx) => (
              <tr key={m.id} className="border border-slate-300">
                <td className="border border-slate-300 p-2 text-center font-bold">
                  {toBanglaDigits(idx + 1)}
                </td>
                <td className="border border-slate-300 p-2 font-bold">{m.nameBn}</td>
                <td className="border border-slate-300 p-2">{m.roleBn}</td>
                <td className="border border-slate-300 p-2">{m.categoryBn || m.type}</td>
                <td className="border border-slate-300 p-2">
                  {m.occupationBn || ''} {m.qualificationBn ? `(${m.qualificationBn})` : ''}
                </td>
                <td className="border border-slate-300 p-2 font-mono">{m.mobile || '-'}</td>
                <td className="border border-slate-300 p-2 h-10"></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-between items-end mt-20 pt-10 text-xs text-center">
          <div className="w-48 border-t-2 border-slate-800 pt-1">
            <p className="font-bold">{secretaryMember?.nameBn}</p>
            <p className="text-slate-600">সদস্য সচিব (ভারপ্রাপ্ত প্রধান শিক্ষক)</p>
            <p className="text-slate-500">{data.profile.nameBn}</p>
          </div>

          <div className="text-slate-500 text-[11px] italic">(অফিসিয়াল সিলমোহর)</div>

          <div className="w-48 border-t-2 border-slate-800 pt-1">
            <p className="font-bold">{presidentMember?.nameBn}</p>
            <p className="text-slate-600">সভাপতি (এডহক পরিচালনা পর্ষদ)</p>
            <p className="text-slate-500">{data.profile.nameBn}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
