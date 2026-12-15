import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { PageRoute, StaffMember } from '../../types/school';
import {
  Calendar,
  ArrowRight,
  Phone,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  Building2,
  Image as ImageIcon
} from 'lucide-react';
import { getInitials, isAuthenticPhotoUrl } from '../../utils/publicMediaHelper';

interface SectionActionProps {
  onNavigate?: (page: PageRoute) => void;
}

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const HomeAboutSummary: React.FC<SectionActionProps> = ({ onNavigate }) => {
  const { data, navigateTo } = useSchool();
  const { profile } = data;
  const go = onNavigate || navigateTo;

  const bgImageUrl =
    profile.heritageBgImageUrl && isAuthenticPhotoUrl(profile.heritageBgImageUrl)
      ? profile.heritageBgImageUrl
      : '';

  return (
    <section className="relative py-10 md:py-14 bg-white border-b border-slate-200 overflow-hidden">
      {bgImageUrl && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${bgImageUrl}")` }}
          />
          <div className="absolute inset-0 bg-white/94" />
        </>
      )}

      {(() => {
        const aboutSec = data.sections.find((s) => s.id === 'about_summary' || s.id === 'about');
        return (
          <div className="relative z-10 max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
                  {aboutSec?.titleBn || 'পরিচিতি ও ইতিহাস'} — {profile.nameBn}
                </h2>
                <p className="text-slate-700 text-sm md:text-base leading-relaxed">
                  {profile.historyBn}
                </p>
                <div className="grid grid-cols-3 gap-4 py-3 border-y border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">প্রতিষ্ঠাকাল</p>
                    <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                      {toBanglaDigits(profile.estDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">ইআইআইএন / কোড</p>
                    <p className="text-sm sm:text-base font-bold text-[#006A4E] mt-0.5 tabular-nums">
                      {toBanglaDigits(profile.eiin)} / {toBanglaDigits(profile.schoolCode)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">ব্যবস্থাপনা</p>
                    <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">{profile.management}</p>
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    onClick={() => go('/about/')}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>{aboutSec?.ctaTextBn || 'বিস্তারিত ইতিহাস'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-[#F8FAFC] rounded-xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-200">
                    <ShieldCheck className="w-5 h-5 text-[#006A4E] shrink-0" />
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {aboutSec?.secondaryTitleBn || 'প্রাতিষ্ঠানিক মৌলিক তথ্য'}
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-200/70 text-xs sm:text-sm">
                    <div className="flex flex-wrap justify-between gap-2 py-2">
                      <span className="text-slate-500">প্রতিষ্ঠানের ধরন ও স্তর</span>
                      <span className="font-semibold text-slate-900">
                        {profile.type} ({profile.level})
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-2">
                      <span className="text-slate-500">এমপিওভুক্তির তারিখ</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        নিম্ন: {toBanglaDigits(profile.mpoDateLowerSecondary)} · মাধ্য:{' '}
                        {toBanglaDigits(profile.mpoDateSecondary)}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-2">
                      <span className="text-slate-500">স্বীকৃতির মেয়াদ</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {toBanglaDigits(profile.recognitionValidUntil)}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-2">
                      <span className="text-slate-500">মোট নিজস্ব জমি</span>
                      <span className="font-semibold text-[#006A4E] tabular-nums">
                        {toBanglaDigits(profile.totalLandDecimals)} শতাংশ (খতিয়ান:{' '}
                        {toBanglaDigits(profile.khatianNos)})
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 pt-2">
                      <span className="text-slate-500">অবস্থান</span>
                      <span className="font-semibold text-slate-900">
                        {profile.village}, {profile.upazila}, {profile.district}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
};

export const HomeNoticeSummary: React.FC<SectionActionProps> = ({ onNavigate }) => {
  const { data, navigateTo } = useSchool();
  const go = onNavigate || navigateTo;
  const latestNotices = (data.notices || []).slice(0, 4);

  return (
    <section className="py-10 md:py-14 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">
            বিজ্ঞপ্তি ও নোটিশ
          </h2>
          <button
            onClick={() => go('/notices/')}
            className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>সকল নোটিশ ({toBanglaDigits((data.notices || []).length)}টি)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
          {latestNotices.map((notice) => {
            const catBn =
              notice.category === 'admission'
                ? 'ভর্তি'
                : notice.category === 'exam'
                ? 'পরীক্ষা'
                : notice.category === 'academic'
                ? 'একাডেমিক'
                : 'সাধারণ';
            return (
              <div
                key={notice.id}
                onClick={() => go('/notices/')}
                className="p-4 hover:bg-slate-50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500 mb-1">
                    {notice.isPinned && (
                      <span className="font-bold text-rose-600">জরুরি ·</span>
                    )}
                    <span className="font-semibold text-[#006A4E]">{catBn}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3" />
                      {toBanglaDigits(notice.date)}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-1">
                    {notice.titleBn}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                    {notice.contentBn}
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 shrink-0">
                  <span>পড়ুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

interface HomeTeachersSummaryProps extends SectionActionProps {
  onSelectStaff: (member: StaffMember) => void;
}

export const HomeTeachersSummary: React.FC<HomeTeachersSummaryProps> = ({
  onNavigate,
  onSelectStaff,
}) => {
  const { data, navigateTo } = useSchool();
  const go = onNavigate || navigateTo;
  const featuredStaff = (data.staff || []).filter((s) => s.type === 'teaching').slice(0, 4);

  return (
    <section className="py-10 md:py-14 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">
            শিক্ষকমণ্ডলী
          </h2>
          <button
            onClick={() => go('/teachers/')}
            className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>সকল শিক্ষক ও কর্মচারী ({toBanglaDigits((data.staff || []).length)} জন)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredStaff.map((member) => (
            <div
              key={member.id}
              onClick={() => onSelectStaff(member)}
              className="bg-[#F8FAFC] hover:bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer group flex flex-col items-center text-center p-4"
            >
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border border-slate-200 bg-[#EDF5F2] mb-3 flex items-center justify-center">
                {isAuthenticPhotoUrl(member.photoUrl) ? (
                  <img
                    src={member.photoUrl}
                    alt={member.nameBn}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-bold text-[#005A43]">
                    {getInitials(member.nameBn)}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#006A4E] transition-colors break-words leading-snug">
                {member.nameBn}
              </h3>
              <p className="text-xs text-[#006A4E] font-medium mt-0.5 break-words leading-snug">
                {member.designationBn} ({member.subjectBn})
              </p>
              <p className="text-[11px] text-slate-500 mt-1 break-words leading-snug">
                {member.qualificationBn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const HomeStudentsSummary: React.FC<SectionActionProps> = ({ onNavigate }) => {
  const { data, navigateTo } = useSchool();
  const go = onNavigate || navigateTo;
  const studentStats = data.studentStats || [];
  const totalStudents = studentStats.reduce(
    (acc, s) => acc + (Number(s.totalStudents) || 0),
    0
  );

  const studentsSec = data.sections.find(
    (s) => s.id === 'students_summary' || s.id === 'students'
  );

  return (
    <section className="py-10 md:py-14 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">
            {studentsSec?.titleBn || 'শ্রেণিভিত্তিক শিক্ষার্থী'} ({toBanglaDigits(totalStudents)} জন)
          </h2>
          <button
            onClick={() => go('/students/')}
            className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>{studentsSec?.ctaTextBn || 'পূর্ণাঙ্গ পরিসংখ্যান'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {studentStats.map((stat, idx) => {
            const total = Number(stat.totalStudents) || 0;
            const girls = Number(stat.femaleStudents) || 0;
            const boys = Math.max(0, total - girls);
            return (
              <div
                key={stat.gradeBn || idx}
                onClick={() => go('/students/')}
                className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer"
              >
                <p className="text-xs font-semibold text-slate-500">
                  {stat.gradeBn}
                </p>
                <p className="text-xl md:text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {toBanglaDigits(total)} জন
                </p>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 text-xs text-slate-600 tabular-nums">
                  <span>ছাত্র: {toBanglaDigits(boys)}</span>
                  <span>·</span>
                  <span>ছাত্রী: {toBanglaDigits(girls)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const HomeStudentsAcademicSummary = HomeStudentsSummary;

export const HomeFacilitiesGallerySummary: React.FC<SectionActionProps> = ({ onNavigate }) => {
  const { data, navigateTo } = useSchool();
  const go = onNavigate || navigateTo;
  const allFacilities = data.facilities || [];
  const allGallery = data.gallery || [];

  const [selectedFacilityIdx, setSelectedFacilityIdx] = useState(0);
  const [activeGalleryCategory, setActiveGalleryCategory] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeFacility =
    allFacilities[selectedFacilityIdx] || allFacilities[0] || null;

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'campus':
        return 'ক্যাম্পাস';
      case 'academic':
        return 'একাডেমিক';
      case 'sports':
        return 'ক্রীড়া';
      case 'cultural':
        return 'সাংস্কৃতিক';
      case 'national_days':
        return 'জাতীয় দিবস';
      default:
        return 'সাধারণ';
    }
  };

  const filteredGallery =
    activeGalleryCategory === 'all'
      ? allGallery
      : allGallery.filter((g) => g.category === activeGalleryCategory);

  const bentoItems = filteredGallery.slice(0, 6);

  const gallerySec = data.sections.find(
    (s) => s.id === 'gallery_summary' || s.id === 'gallery'
  );

  return (
    <section className="py-10 md:py-14 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        {/* PART 1: Campus & Lab Facilities */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">
              {gallerySec?.titleBn || 'ভৌত অবকাঠামো ও সুবিধাদি'}
            </h2>
            <button
              onClick={() => go('/facilities/')}
              className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>
                {gallerySec?.ctaTextBn || 'সকল অবকাঠামো'} ({toBanglaDigits(allFacilities.length)}টি)
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeFacility && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between">
                <div className="relative aspect-16/9 bg-[#004433] overflow-hidden">
                  {isAuthenticPhotoUrl(activeFacility.imageUrl) ? (
                    <>
                      <img
                        src={activeFacility.imageUrl}
                        alt={activeFacility.titleBn}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-6 text-white">
                      <div className="flex items-center justify-between text-xs text-emerald-200/90">
                        <span className="font-semibold tracking-wider uppercase">{data.profile.nameBn}</span>
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="max-w-lg">
                        <p className="text-xs text-emerald-200/80 mb-1">ক্যাম্পাস অবকাঠামো</p>
                        <p className="text-xl sm:text-2xl font-bold leading-snug">{activeFacility.titleBn}</p>
                      </div>
                    </div>
                  )}

                  {isAuthenticPhotoUrl(activeFacility.imageUrl) && (
                    <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-2">
                      <h3 className="text-base sm:text-xl font-bold leading-snug">
                        {activeFacility.titleBn}
                      </h3>
                      {activeFacility.countBadge && (
                        <span className="text-xs font-semibold text-emerald-200 shrink-0">
                          {activeFacility.countBadge}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    {activeFacility.descriptionBn}
                  </p>
                  <button
                    type="button"
                    onClick={() => go('/facilities/')}
                    className="self-start sm:self-center shrink-0 text-xs font-semibold text-[#005A43] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>বিস্তারিত</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden flex flex-col justify-between">
                {allFacilities.slice(0, 4).map((fac, idx) => {
                  const isSelected = idx === selectedFacilityIdx;
                  return (
                    <div
                      key={fac.id}
                      onClick={() => setSelectedFacilityIdx(idx)}
                      className={`p-3.5 transition-colors cursor-pointer flex items-center gap-3.5 ${
                        isSelected ? 'bg-[#EDF5F2]/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden bg-[#EDF5F2] border border-slate-200 shrink-0 flex items-center justify-center">
                        {isAuthenticPhotoUrl(fac.imageUrl) ? (
                          <img
                            src={fac.imageUrl}
                            alt={fac.titleBn}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Building2 className="w-5 h-5 text-[#005A43]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4
                            className={`text-xs sm:text-sm font-bold break-words leading-snug ${
                              isSelected ? 'text-[#006A4E]' : 'text-slate-900'
                            }`}
                          >
                            {fac.titleBn}
                          </h4>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {fac.countBadge ? `${fac.countBadge} · ` : ''}
                          {fac.descriptionBn}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* PART 2: Campus Still Photos */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">
              {gallerySec?.secondaryTitleBn || 'ফটো ও ইভেন্ট গ্যালারি'}
            </h2>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'সকল' },
                { id: 'campus', label: 'ক্যাম্পাস' },
                { id: 'academic', label: 'একাডেমিক' },
                { id: 'sports', label: 'ক্রীড়া' },
                { id: 'cultural', label: 'সাংস্কৃতিক' },
                { id: 'national_days', label: 'জাতীয় দিবস' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveGalleryCategory(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeGalleryCategory === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <button
                onClick={() => go('/gallery/')}
                className="ml-auto sm:ml-2 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>সব ছবি ({toBanglaDigits(allGallery.length)}টি)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 auto-rows-[175px] sm:auto-rows-[205px] gap-3">
            {bentoItems.map((item, idx) => {
              const isHeroTile = idx === 0;
              const isWideTile = idx === 3 && bentoItems.length >= 4;

              return (
                <div
                  key={item.id}
                  onClick={() => setLightboxIndex(idx)}
                  className={`group relative rounded-xl overflow-hidden border border-slate-200 cursor-pointer ${
                    isAuthenticPhotoUrl(item.imageUrl) ? 'bg-slate-900' : 'bg-[#F8FAFC]'
                  } ${
                    isHeroTile
                      ? 'col-span-2 row-span-2'
                      : isWideTile
                      ? 'col-span-2 lg:col-span-2 row-span-1'
                      : 'col-span-1 row-span-1'
                  }`}
                >
                  {isAuthenticPhotoUrl(item.imageUrl) ? (
                    <>
                      <img
                        src={item.imageUrl}
                        alt={item.titleBn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                      <div className="absolute top-3 right-3">
                        <span className="w-7 h-7 rounded-md bg-slate-950/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                        <p className="text-[10px] font-medium text-emerald-200 mb-0.5">
                          {getCategoryLabel(item.category)}
                        </p>
                        <h4
                          className={`font-bold leading-snug break-words ${
                            isHeroTile ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
                          }`}
                        >
                          {item.titleBn}
                        </h4>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#005A43]">
                          {getCategoryLabel(item.category)}
                        </span>
                        <ImageIcon className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <h4
                          className={`font-bold text-slate-900 leading-snug break-words ${
                            isHeroTile ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
                          }`}
                        >
                          {item.titleBn}
                        </h4>
                        {item.captionBn && (
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                            {item.captionBn}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-Screen Gallery Lightbox Modal */}
      {lightboxIndex !== null && bentoItems[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-3 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-xl overflow-hidden border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-16/10 bg-black flex items-center justify-center">
              <img
                src={bentoItems[lightboxIndex].imageUrl || undefined}
                alt={bentoItems[lightboxIndex].titleBn}
                className="w-full h-full object-contain"
              />

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-md bg-slate-950/75 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {bentoItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + bentoItems.length) % bentoItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-md bg-slate-950/75 hover:bg-slate-800 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % bentoItems.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-md bg-slate-950/75 hover:bg-slate-800 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400 mb-0.5">
                  {getCategoryLabel(bentoItems[lightboxIndex].category)} · ছবি{' '}
                  {toBanglaDigits(lightboxIndex + 1)} / {toBanglaDigits(bentoItems.length)}
                </p>
                <h3 className="text-base font-bold">
                  {bentoItems[lightboxIndex].titleBn}
                </h3>
                {bentoItems[lightboxIndex].captionBn && (
                  <p className="text-xs text-slate-300 mt-0.5">
                    {bentoItems[lightboxIndex].captionBn}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  go('/gallery/');
                }}
                className="self-start sm:self-center px-4 py-2 rounded-lg bg-white text-slate-900 hover:bg-slate-100 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>পূর্ণাঙ্গ গ্যালারি</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export const HomeContactSummary: React.FC<SectionActionProps> = ({ onNavigate }) => {
  const { data, navigateTo } = useSchool();
  const go = onNavigate || navigateTo;
  const { profile } = data;

  return (
    <section className="py-10 md:py-14 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">
              দাপ্তরিক যোগাযোগ
            </h2>
            <div className="flex flex-wrap gap-4 pt-1 text-xs md:text-sm text-slate-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#006A4E]" />
                {profile.village}, {profile.postOffice}, {profile.upazila}, {profile.district}
              </span>
              <span className="flex items-center gap-1.5 tabular-nums">
                <Phone className="w-4 h-4 text-[#006A4E]" />
                {profile.phone}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => go('/academics/')}
              className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              পরীক্ষার ফলাফল
            </button>
            <button
              onClick={() => go('/contact/')}
              className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              যোগাযোগ ও ম্যাপ
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
