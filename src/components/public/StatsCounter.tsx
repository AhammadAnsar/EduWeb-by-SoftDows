import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Users, GraduationCap, Building2, Calendar, Award, BookOpen } from 'lucide-react';

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export interface StatsCounterProps {
  embeddedInHero?: boolean;
}

export const StatsCounter: React.FC<StatsCounterProps> = ({ embeddedInHero = false }) => {
  const { data } = useSchool();
  const { profile, staff, studentStats } = data;

  const totalStudents = (studentStats || []).reduce(
    (sum, s) => sum + (Number(s.totalStudents) || 0),
    0
  );
  const totalFemale = (studentStats || []).reduce(
    (sum, s) => sum + (Number(s.femaleStudents) || 0),
    0
  );
  const totalStipend = (studentStats || []).reduce(
    (sum, s) => sum + (Number(s.stipendTotal) || 0),
    0
  );
  const totalTeachers = (staff || []).filter((s) => s.type === 'teaching').length;
  const totalSupportStaff = (staff || []).filter((s) => s.type === 'non-teaching').length;

  const metrics = [
    {
      label: 'মোট শিক্ষার্থী',
      value: `${toBanglaDigits(totalStudents)} জন`,
      sub: `ছাত্রী: ${toBanglaDigits(totalFemale)} · উপবৃত্তি: ${toBanglaDigits(totalStipend)} জন`,
      icon: Users,
    },
    {
      label: 'শিক্ষক ও কর্মচারী',
      value: `${toBanglaDigits((staff || []).length)} জন`,
      sub: `শিক্ষক: ${toBanglaDigits(totalTeachers)} · কর্মচারী: ${toBanglaDigits(totalSupportStaff)}`,
      icon: GraduationCap,
    },
    {
      label: 'পাঠদান স্তর ও বিভাগ',
      value: profile.level,
      sub: 'বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা',
      icon: BookOpen,
    },
    {
      label: 'ক্যাম্পাসের নিজস্ব জমি',
      value: `${toBanglaDigits(profile.totalLandDecimals)} শতাংশ`,
      sub: `খেলার মাঠ: ${toBanglaDigits(profile.playgroundCoveragePercent)}% · ভবন: ${toBanglaDigits(profile.buildingCoveragePercent)}%`,
      icon: Building2,
    },
  ];

  const statsSec = data.sections.find((s) => s.id === 'stats');

  const innerContent = (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left 5 cols: Institutional Fact Anchor */}
      <div className="lg:col-span-5 bg-[#004433] text-white rounded-xl p-6 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-200/90">
            {statsSec?.badgeBn || 'ব্যানবেইস নিবন্ধিত প্রাতিষ্ঠানিক প্রোফাইল'}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold mt-1.5 leading-snug">
            {statsSec?.titleBn && statsSec.titleBn.trim() !== ''
              ? statsSec.titleBn
              : profile.nameBn}
          </h2>
          <p className="text-xs text-slate-200/90 mt-2 leading-relaxed">
            {statsSec?.subtitleBn && statsSec.subtitleBn.trim() !== ''
              ? statsSec.subtitleBn
              : `${profile.upazila}, ${profile.district} • ${profile.type} (${profile.management})`}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-white/15 grid grid-cols-2 gap-4 text-xs tabular-nums">
          <div className="flex items-start gap-2">
            <Calendar className="w-4 h-4 text-emerald-200 shrink-0 mt-0.5" />
            <div>
              <span className="text-white/70 block text-[11px]">প্রতিষ্ঠাকাল</span>
              <strong className="text-sm font-bold text-white">{toBanglaDigits(profile.estDate)}</strong>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Award className="w-4 h-4 text-emerald-200 shrink-0 mt-0.5" />
            <div>
              <span className="text-white/70 block text-[11px]">EIIN / বিদ্যালয় কোড</span>
              <strong className="text-sm font-bold text-white font-mono">
                {toBanglaDigits(profile.eiin)} / {toBanglaDigits(profile.schoolCode)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Right 7 cols: Clean 2x2 Editorial Metric Ledger (No rainbow pastel boxes) */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {metrics.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-white hover:border-[#005A43]/40 transition-colors flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-lg bg-[#EDF5F2] border border-[#005A43]/15 text-[#005A43] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5 tabular-nums leading-snug">
                  {item.value}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-snug">{item.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (embeddedInHero) {
    return (
      <div className="h-full bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-center">
        {innerContent}
      </div>
    );
  }

  return (
    <section className="py-10 md:py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">{innerContent}</div>
    </section>
  );
};
