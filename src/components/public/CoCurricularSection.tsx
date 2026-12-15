import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { defaultSchoolData } from '../../data/defaultSchoolData';
import { Shield, Trees, Trophy, HeartHandshake, Award, CheckCircle2 } from 'lucide-react';
import { isAuthenticPhotoUrl } from '../../utils/publicMediaHelper';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Shield,
  Trophy,
  Trees,
  HeartHandshake,
  Sparkles: Award
};

const toBnDigits = (val: string | number): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val).replace(/\d/g, (d) => bn[Number(d)]);
};

export const CoCurricularSection: React.FC = () => {
  const { data, language } = useSchool();
  const isBn = language === 'bn';

  const coCurricularItems =
    data.infrastructureConfig?.coCurricularItems ||
    defaultSchoolData.infrastructureConfig!.coCurricularItems;

  return (
    <section
      id="cocurricular"
      className="bg-[#F8FAFC] py-14 md:py-16 border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-5 border-b border-emerald-900/15 gap-4">
          <div>
            <div className="text-xs font-semibold text-[#006A4E] mb-1">
              {isBn
                ? 'সহশিক্ষা, ক্রীড়া ও সামাজিক দায়বদ্ধতা কার্যক্রম'
                : 'Co-Curricular, Athletics & Student Welfare'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isBn
                ? 'স্কাউটিং, খেলাধুলা, সবুজ ক্যাম্পাস ও নিরাপদ শিক্ষাঙ্গন'
                : 'Scouting, Athletics, Green Campus & Safe School Cell'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
            {isBn
              ? 'শ্রেণিকক্ষের পাঠদানের পাশাপাশি শিক্ষার্থীদের নেতৃত্ব বিকাশ, শারীরিক সুস্থতা ও মানবিক মূল্যবোধ গঠনে নিয়মিত সহশিক্ষা কার্যক্রম।'
              : 'Fostering leadership, physical fitness, and civic responsibility alongside classroom learning.'}
          </p>
        </div>

        {/* 2x2 Horizontal Editorial Strips with Photos & Zero-Empty-Space Adaptive Grid */}
        <div
          className={`grid grid-cols-1 ${
            coCurricularItems.length === 1 ? 'lg:grid-cols-1' : 'lg:grid-cols-2'
          } gap-6`}
        >
          {coCurricularItems.map((item, idx) => {
            const IconComponent = iconMap[item.iconName] || Award;
            const isLastOdd =
              coCurricularItems.length > 1 &&
              coCurricularItems.length % 2 === 1 &&
              idx === coCurricularItems.length - 1;
            const hasRealPhoto = isAuthenticPhotoUrl(item.imageUrl);

            return (
              <article
                key={item.id}
                className={`bg-white rounded-xl border border-slate-200 hover:border-[#005A43]/40 transition-colors overflow-hidden flex flex-col ${
                  isLastOdd || coCurricularItems.length === 1
                    ? 'lg:col-span-2 md:flex-row'
                    : 'sm:flex-row'
                } items-stretch`}
              >
                {/* Left Photo or Clean Institutional Emblem Column */}
                <div
                  className={`relative overflow-hidden shrink-0 ${
                    isLastOdd || coCurricularItems.length === 1
                      ? 'w-full md:w-2/5 min-h-[200px]'
                      : 'w-full sm:w-44 md:w-48 min-h-[180px]'
                  } ${hasRealPhoto ? 'bg-slate-900' : 'bg-[#EDF5F2] border-b sm:border-b-0 sm:border-r border-slate-200 flex flex-col justify-between p-5'}`}
                >
                  {hasRealPhoto ? (
                    <>
                      <img
                        src={item.imageUrl}
                        alt={isBn ? item.titleBn : item.titleEn || item.titleBn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <div className="w-9 h-9 rounded-lg bg-[#005A43] text-white flex items-center justify-center">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-950/75 font-mono text-[11px] font-bold text-white">
                          ০{toBnDigits(idx + 1)}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <span className="inline-block px-2.5 py-0.5 rounded bg-[#004433]/90 text-emerald-100 text-[11px] font-semibold">
                          {item.badgeBn}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-lg bg-[#005A43] text-white flex items-center justify-center">
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-bold text-[#005A43]/70">
                          ০{toBnDigits(idx + 1)}
                        </span>
                      </div>
                      <div className="pt-8">
                        <span className="text-xs font-bold text-[#005A43] block">
                          {item.badgeBn}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* Right Editorial Content Column */}
                <div className="flex-1 min-w-0 p-5 sm:p-6 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[#005A43]">{item.badgeBn}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-500">ব্যানবেইস নিবন্ধিত সহশিক্ষা</span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                      {isBn ? item.titleBn : item.titleEn || item.titleBn}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.descriptionBn}
                    </p>
                  </div>

                  {item.highlightsBn && item.highlightsBn.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {item.highlightsBn.map((hl, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-xs text-slate-700 font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
