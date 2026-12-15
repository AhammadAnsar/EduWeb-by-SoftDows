import React, { useEffect, useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { StaffMember } from '../../types/school';
import { TeacherIdCard } from './TeacherIdCard';
import { TeacherBioPage } from './TeacherBioPage';
import { FormerTeachersPage } from './FormerTeachersPage';
import { SingleIdCardPrintModal } from './SingleIdCardPrintModal';
import { AllStaffRosterPrintModal } from './AllStaffRosterPrintModal';
import { projectPublicStaffMember } from '../../utils/publicProjection';
import {
  deriveDynamicStaffPostMatrix,
  toBanglaDigits,
} from '../../utils/schoolCalculators';
import {
  Search,
  Users,
  GraduationCap,
  Award,
  ShieldCheck,
  Printer,
  FileSpreadsheet,
  UserCheck,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { isAuthenticPhotoUrl } from '../../utils/publicMediaHelper';

interface TeachersSectionProps {
  onSelectStaff?: (staff: StaffMember) => void;
}

export const TeachersSection: React.FC<TeachersSectionProps> = () => {
  const { data, language, isLivePreviewFrame } = useSchool();
  const isBn = language === 'bn';

  const allStaff = data.staff || [];
  const formerTeachers = data.formerTeachers || [];

  // Navigation & Deep-Linking states within /teachers/
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(() => {
    if (typeof window === 'undefined' || isLivePreviewFrame) return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  });
  const [showFormerTeachers, setShowFormerTeachers] = useState(false);
  const [printingCardStaff, setPrintingCardStaff] = useState<StaffMember | null>(null);
  const [showRosterPrint, setShowRosterPrint] = useState(false);

  // View Mode: 'id_cards' | 'banbeis_matrix'
  const [viewMode, setViewMode] = useState<'id_cards' | 'banbeis_matrix'>('id_cards');
  const [mobileLayoutMode, setMobileLayoutMode] = useState<'list' | 'card'>('list');

  // Filters
  const [filterType, setFilterType] = useState<'all' | 'teaching' | 'non-teaching'>('all');
  const [search, setSearch] = useState('');

  // Sync with browser popstate for /teachers/?id=<staffId> (only on real browser window, never inside CMS preview tab)
  useEffect(() => {
    if (isLivePreviewFrame) return;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setSelectedStaffId(params.get('id'));
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [isLivePreviewFrame]);

  const handleOpenStaffBio = (staff: StaffMember) => {
    setSelectedStaffId(staff.id);
    if (typeof window !== 'undefined' && !isLivePreviewFrame) {
      const url = new URL(window.location.href);
      url.searchParams.set('id', staff.id);
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
    }
  };

  const handleCloseStaffBio = () => {
    setSelectedStaffId(null);
    if (typeof window !== 'undefined' && !isLivePreviewFrame) {
      const url = new URL(window.location.href);
      url.searchParams.delete('id');
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
    }
  };

  const postMatrix = deriveDynamicStaffPostMatrix(allStaff, data.staffAnalytics);
  const teachingCount = postMatrix.teachingActive;
  const nonTeachingCount = postMatrix.nonTeachingActive;
  const femaleCount = postMatrix.femaleTotal;
  const maleCount = postMatrix.maleTotal;
  const trainedPercent = data.staffAnalytics?.trainedTeacherPercent ?? (teachingCount > 0 ? 100 : 0);

  // Filter staff list using public-projected fields
  const filteredStaff = allStaff.filter((s) => {
    const pub = projectPublicStaffMember(s);
    const matchesFilter = filterType === 'all' || pub.type === filterType;

    const query = search.toLowerCase().trim();
    const name = `${pub.nameBn} ${pub.nameEn}`.toLowerCase();
    const subject = `${pub.subjectBn} ${pub.subjectEn}`.toLowerCase();
    const desig = `${pub.designationBn} ${pub.designationEn}`.toLowerCase();
    const pds = (pub.publishPdsPublicly && pub.pdsId ? pub.pdsId : '').toLowerCase();
    const matchesSearch =
      !query ||
      name.includes(query) ||
      subject.includes(query) ||
      desig.includes(query) ||
      pds.includes(query);

    return matchesFilter && matchesSearch;
  });

  // Check if a deep-linked ?id= is active
  if (selectedStaffId) {
    const matchedStaff = allStaff.find((s) => s.id === selectedStaffId);
    if (matchedStaff) {
      return (
        <>
          <TeacherBioPage
            staff={matchedStaff}
            onBack={handleCloseStaffBio}
            onOpenIdCardPrint={(s) => setPrintingCardStaff(s)}
            onSelectColleague={(s) => handleOpenStaffBio(s)}
          />
          <SingleIdCardPrintModal
            staff={printingCardStaff}
            onClose={() => setPrintingCardStaff(null)}
          />
        </>
      );
    }

    // Genuine Not Found state for missing/hidden staff ID
    return (
      <section className="bg-slate-50 py-14 border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {isBn ? 'শিক্ষক বা কর্মচারীর প্রোফাইল পাওয়া যায়নি' : 'Staff Profile Not Found'}
            </h2>
            <p className="text-sm text-slate-600">
              {isBn
                ? 'অনুরোধকৃত আইডির কোনো শিক্ষক বা কর্মচারী বর্তমানে এই প্রতিষ্ঠানের তালিকায় নেই।'
                : 'No teacher or staff record matches the requested ID in this institution.'}
            </p>
            <button
              type="button"
              onClick={handleCloseStaffBio}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006A4E] hover:bg-emerald-800 text-white text-xs font-extrabold transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {isBn ? 'শিক্ষক ও কর্মচারী তালিকায় ফিরে যান' : 'Return to Teachers & Staff'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // If viewing Former Teachers Page
  if (showFormerTeachers) {
    return (
      <FormerTeachersPage
        formerTeachers={formerTeachers}
        profile={data.profile}
        onBack={() => setShowFormerTeachers(false)}
        language={language}
      />
    );
  }

  const showFacultyHero = data.profile.showFacultyHero !== false;
  const rawFacultyGroupPhoto = data.profile.facultyGroupPhotoUrl || data.profile.heroBannerUrl;
  const facultyGroupPhoto = isAuthenticPhotoUrl(rawFacultyGroupPhoto) ? rawFacultyGroupPhoto : '';
  const facultyHeroCaption =
    (data.profile.facultyHeroCaptionBn || '').trim() ||
    `${data.profile.nameBn} — নিবেদিতপ্রাণ শিক্ষক ও কর্মচারীবৃন্দ`;
  const teachingRows = postMatrix.rows.filter((r) => r.category === 'teaching');
  const nonTeachingRows = postMatrix.rows.filter((r) => r.category === 'non-teaching');

  return (
    <section id="teachers-section" className="bg-slate-50 py-8 md:py-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        {/* ================= 1. TOP INSTITUTIONAL HEADER ================= */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-extrabold uppercase tracking-wide">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>
                    {isBn
                      ? 'প্রাতিষ্ঠানিক শিক্ষক ও কর্মচারী ডিরেক্টরি'
                      : 'Official Faculty & Staff Directory'}
                  </span>
                </span>
                {data.profile.eiin && (
                  <span className="text-xs font-mono text-slate-500">
                    EIIN: {data.profile.eiin}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {isBn ? 'শিক্ষক ও কর্মচারী' : 'Teachers & Staff'}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 max-w-4xl leading-relaxed">
                {isBn
                  ? `${data.profile.nameBn}-এর কর্মরত ${toBanglaDigits(
                      allStaff.length
                    )} জন শিক্ষক ও কর্মচারীর প্রাতিষ্ঠানিক প্রোফাইল, পরিচয়পত্র এবং অনুমোদিত জনবল কাঠামোর বিবরণী।`
                  : `Official directory, ID cards, and post distribution for ${allStaff.length} faculty and staff members of ${
                      data.profile.nameEn || data.profile.nameBn
                    }.`}
              </p>
            </div>

            {/* Quick Actions (Former Teachers & Print Roster) */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowFormerTeachers(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-xs transition-all cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-slate-950" />
                <span>{isBn ? 'সাবেক শিক্ষকগণের তালিকা' : 'Former Teachers'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRosterPrint(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-amber-300" />
                <span>{isBn ? 'সকল জনবল তালিকা প্রিন্ট (PDF)' : 'Print Full Roster (PDF)'}</span>
              </button>
            </div>
          </div>

          {/* 6 Executive KPI Cards Strip */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">
                {isBn ? 'অনুমোদিত পদ' : 'Sanctioned Posts'}
              </span>
              <span className="font-mono font-black text-slate-900 text-lg">
                {isBn ? `${toBanglaDigits(postMatrix.totalSanctioned)}টি` : postMatrix.totalSanctioned}
              </span>
              <span className="block text-[10px] text-slate-400 font-medium">
                {isBn
                  ? `শিক্ষক ${toBanglaDigits(postMatrix.teachingSanctioned)} + স্টাফ ${toBanglaDigits(
                      postMatrix.nonTeachingSanctioned
                    )}`
                  : `Teaching ${postMatrix.teachingSanctioned} + Staff ${postMatrix.nonTeachingSanctioned}`}
              </span>
            </div>

            <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-200 text-center">
              <span className="block text-[10px] text-emerald-800 font-bold uppercase">
                {isBn ? 'মোট কর্মরত' : 'Total Active'}
              </span>
              <span className="font-mono font-black text-emerald-900 text-lg">
                {isBn ? `${toBanglaDigits(allStaff.length)} জন` : allStaff.length}
              </span>
              <span className="block text-[10px] text-emerald-700 font-medium">
                {isBn
                  ? `পুরুষ ${toBanglaDigits(maleCount)}, নারী ${toBanglaDigits(femaleCount)}`
                  : `Male ${maleCount}, Female ${femaleCount}`}
              </span>
            </div>

            <div className="bg-teal-50/60 p-3 rounded-2xl border border-teal-200 text-center">
              <span className="block text-[10px] text-teal-800 font-bold uppercase">
                {isBn ? 'শিক্ষকমণ্ডলী' : 'Teaching Staff'}
              </span>
              <span className="font-mono font-black text-teal-900 text-lg">
                {isBn ? `${toBanglaDigits(teachingCount)} জন` : teachingCount}
              </span>
              <span className="block text-[10px] text-teal-700 font-medium">
                {isBn ? 'কর্মরত শিক্ষক' : 'Active Faculty'}
              </span>
            </div>

            <div className="bg-blue-50/60 p-3 rounded-2xl border border-blue-200 text-center">
              <span className="block text-[10px] text-blue-800 font-bold uppercase">
                {isBn ? 'সহায়ক কর্মচারী' : 'Support Staff'}
              </span>
              <span className="font-mono font-black text-blue-900 text-lg">
                {isBn ? `${toBanglaDigits(nonTeachingCount)} জন` : nonTeachingCount}
              </span>
              <span className="block text-[10px] text-blue-700 font-medium">
                {isBn ? 'প্রশাসনিক ও সহায়ক' : 'Administrative'}
              </span>
            </div>

            <div className="bg-amber-50/60 p-3 rounded-2xl border border-amber-200 text-center">
              <span className="block text-[10px] text-amber-800 font-bold uppercase">
                {isBn ? 'শিক্ষক প্রশিক্ষণ' : 'Trained Faculty'}
              </span>
              <span className="font-mono font-black text-amber-900 text-lg">
                {isBn ? `${toBanglaDigits(trainedPercent)}%` : `${trainedPercent}%`}
              </span>
              <span className="block text-[10px] text-amber-700 font-medium">
                {isBn ? 'পেশাগত প্রশিক্ষণপ্রাপ্ত' : 'Pedagogical Training'}
              </span>
            </div>

            <div className="bg-rose-50/60 p-3 rounded-2xl border border-rose-200 text-center">
              <span className="block text-[10px] text-rose-800 font-bold uppercase">
                {isBn ? 'বর্তমান শূন্য পদ' : 'Vacant Posts'}
              </span>
              <span className="font-mono font-black text-rose-900 text-lg">
                {isBn ? `${toBanglaDigits(postMatrix.totalVacant)}টি` : postMatrix.totalVacant}
              </span>
              <span className="block text-[10px] text-rose-700 font-medium">
                {isBn ? 'অনুমোদিত কোটা' : 'Sanctioned Quota'}
              </span>
            </div>
          </div>
        </div>

        {/* ================= 2. COLLECTIVE FACULTY & STAFF HERO GROUP PHOTO ================= */}
        {showFacultyHero && facultyGroupPhoto && (
          <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-emerald-900/30 shadow-md bg-slate-900">
            <div className="relative sm:aspect-[24/9] md:aspect-[28/9] w-full overflow-hidden">
              <img
                src={facultyGroupPhoto}
                alt="Faculty and Staff Assembly"
                className="w-full h-auto sm:h-full object-cover block transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent pointer-events-none" />
              <div className="hidden sm:flex absolute bottom-4 left-6 right-6 items-center justify-between gap-3 text-white">
                <h2 className="text-base sm:text-xl font-black text-white tracking-tight drop-shadow-md">
                  {isBn
                    ? facultyHeroCaption
                    : `${data.profile.nameEn || data.profile.nameBn} — Faculty & Staff`}
                </h2>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. VIEW SWITCHER, FILTER & SEARCH TOOLBAR ================= */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setViewMode('id_cards')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  viewMode === 'id_cards'
                    ? 'bg-emerald-800 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{isBn ? 'পরিচয়পত্র গ্রিড ও প্রোফাইল' : 'ID Card Grid & Profiles'}</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('banbeis_matrix')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  viewMode === 'banbeis_matrix'
                    ? 'bg-emerald-800 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-amber-300" />
                <span>{isBn ? 'অনুমোদিত পদ ও জনবল ছক' : 'Post Distribution Matrix'}</span>
              </button>
            </div>

            {viewMode === 'id_cards' && (
              <div className="flex items-center justify-between sm:justify-end gap-3">
                <div className="sm:hidden flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setMobileLayoutMode('list')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      mobileLayoutMode === 'list'
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {isBn ? 'লিস্ট ভিউ' : 'List View'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileLayoutMode('card')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      mobileLayoutMode === 'card'
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {isBn ? 'কার্ড ভিউ' : 'Card View'}
                  </button>
                </div>

                <div className="text-xs text-slate-500 hidden sm:flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#005A43]" />
                  <span>
                    {isBn
                      ? 'প্রোফাইল বা আইডি প্রিন্ট বাটনে ক্লিক করে পূর্ণাঙ্গ জীবনবৃত্তান্ত দেখুন'
                      : 'Select any faculty card to view full biography or print ID card'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Sub Filters for ID Cards (Role & Search) */}
          {viewMode === 'id_cards' && (
            <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterType('all')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    filterType === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isBn
                    ? `সকল জনবল (${toBanglaDigits(allStaff.length)})`
                    : `All Staff (${allStaff.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('teaching')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    filterType === 'teaching'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isBn
                    ? `শিক্ষকমণ্ডলী (${toBanglaDigits(teachingCount)})`
                    : `Teachers (${teachingCount})`}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('non-teaching')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    filterType === 'non-teaching'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isBn
                    ? `সহায়ক কর্মচারী (${toBanglaDigits(nonTeachingCount)})`
                    : `Support Staff (${nonTeachingCount})`}
                </button>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={
                    isBn ? 'নাম, পদবি বা বিষয় খুঁজুন...' : 'Search by name, role, or subject...'
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>
          )}
        </div>

        {/* ================= 4. VIEW 1: OFFICIAL CR80 ID CARD GRID & MOBILE LIST ================= */}
        {viewMode === 'id_cards' && (
          <div className="space-y-6">
            {/* Mobile List View */}
            <div className={`sm:hidden space-y-3 ${mobileLayoutMode === 'list' ? 'block' : 'hidden'}`}>
              {filteredStaff.map((rawStaff) => {
                const staff = projectPublicStaffMember(rawStaff);
                return (
                  <div
                    key={staff.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3"
                  >
                    <div className="flex items-start gap-3.5">
                      {staff.photoUrl ? (
                        <img
                          src={staff.photoUrl}
                          alt={staff.nameBn}
                          className="w-16 h-18 rounded-xl object-cover border-2 border-emerald-700 shadow-xs bg-slate-100 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-18 rounded-xl border-2 border-emerald-700 bg-emerald-50 flex items-center justify-center text-[#006A4E] font-black text-xl shrink-0">
                          {(staff.nameBn || staff.nameEn || 'T').charAt(0)}
                        </div>
                      )}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-950">
                            {staff.type === 'teaching'
                              ? isBn
                                ? 'শিক্ষক'
                                : 'Teacher'
                              : isBn
                              ? 'কর্মচারী'
                              : 'Staff'}
                          </span>
                          {staff.status && (
                            <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                              {staff.status}
                            </span>
                          )}
                        </div>
                        <h3 className="font-black text-slate-900 text-sm leading-snug break-words">
                          {isBn ? staff.nameBn : staff.nameEn || staff.nameBn}
                        </h3>
                        <p className="text-xs font-bold text-emerald-800 break-words leading-snug">
                          {isBn ? staff.designationBn : staff.designationEn || staff.designationBn}
                        </p>
                        {staff.subjectBn && staff.subjectBn !== 'প্রযোজ্য নয়' && (
                          <p className="text-[11px] text-slate-600 break-words leading-snug">
                            {isBn ? 'বিষয়: ' : 'Subject: '}
                            <span className="font-semibold text-slate-800">
                              {isBn ? staff.subjectBn : staff.subjectEn || staff.subjectBn}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <div>
                        <span className="block text-slate-400">
                          {isBn ? 'পিডিএস আইডি:' : 'PDS ID:'}
                        </span>
                        <span className="font-mono font-bold text-slate-800">
                          {staff.publishPdsPublicly && staff.pdsId ? staff.pdsId : 'সংরক্ষিত'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400">
                          {isBn ? 'যোগদানের তারিখ:' : 'Joining Date:'}
                        </span>
                        <span className="font-mono font-bold text-slate-800">
                          {staff.joiningDate || 'সংরক্ষিত'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleOpenStaffBio(rawStaff)}
                        className="py-2 px-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                        <span>{isBn ? 'প্রোফাইল দেখুন' : 'View Profile'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintingCardStaff(rawStaff)}
                        className="py-2 px-2 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-700" />
                        <span>{isBn ? 'আইডি PDF' : 'ID PDF'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop 4-Columns Grid */}
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center ${
                mobileLayoutMode === 'list' ? 'hidden sm:grid' : 'grid'
              }`}
            >
              {filteredStaff.map((staff) => (
                <div
                  key={staff.id}
                  className="flex flex-col items-center bg-white p-3.5 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition"
                >
                  <div
                    onClick={() => handleOpenStaffBio(staff)}
                    className="cursor-pointer transition-transform hover:scale-[1.01]"
                  >
                    <TeacherIdCard
                      staff={staff}
                      profile={data.profile}
                      idCardConfig={data.idCardConfig}
                      language={language}
                    />
                  </div>
                  <div className="w-full grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleOpenStaffBio(staff)}
                      className="py-2 px-2.5 bg-[#006A4E] hover:bg-emerald-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                      <span>{isBn ? 'প্রোফাইল' : 'Profile'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintingCardStaff(staff)}
                      className="py-2 px-2.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-700" />
                      <span>{isBn ? 'আইডি PDF' : 'ID PDF'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredStaff.length === 0 && (
              <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-2">
                <Users className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="font-bold text-slate-800 text-base">
                  {isBn ? 'কোনো শিক্ষক বা কর্মচারী পাওয়া যায়নি' : 'No matching faculty or staff found'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isBn
                    ? 'আপনার ফিল্টার বা সার্চ কিওয়ার্ড পরিবর্তন করে দেখুন।'
                    : 'Try adjusting your filter or search query.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ================= 5. VIEW 2: DYNAMIC SANCTIONED POSTS MATRIX ================= */}
        {viewMode === 'banbeis_matrix' && (
          <div className="space-y-8">
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 text-xs font-black">
                      {isBn ? 'জনবল কাঠামো' : 'Post Matrix'}
                    </span>
                    <h2 className="text-lg font-black text-slate-900">
                      {isBn
                        ? 'অনুমোদিত পদ, কর্মরত জনবল ও শূন্য পদের প্রাতিষ্ঠানিক ম্যাট্রিক্স'
                        : 'Sanctioned Posts, Active Personnel & Vacancy Matrix'}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {isBn
                      ? `${data.profile.nameBn}-এর সংরক্ষিত শিক্ষক ও কর্মচারী ডাটাবেজ হতে স্বয়ংক্রিয়ভাবে হিসাবকৃত`
                      : `Dynamically derived from ${data.profile.nameEn || data.profile.nameBn}'s active staff records`}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-[11px] sm:text-xs border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3 border-r border-slate-200 text-center w-12">ক্র.</th>
                      <th className="py-3 px-3 border-r border-slate-200">পদের নাম ও বিষয়</th>
                      <th className="py-3 px-3 border-r border-slate-200 text-center">অনুমোদিত পদ</th>
                      <th className="py-3 px-3 border-r border-slate-200 text-center">কর্মরত (পুরুষ)</th>
                      <th className="py-3 px-3 border-r border-slate-200 text-center">কর্মরত (নারী)</th>
                      <th className="py-3 px-3 border-r border-slate-200 text-center">মোট কর্মরত</th>
                      <th className="py-3 px-3 border-r border-slate-200 text-center">শূন্য পদ</th>
                      <th className="py-3 px-3 text-center">মন্তব্য / স্ট্যাটাস</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    <tr className="bg-slate-50/70 font-bold text-slate-900">
                      <td colSpan={8} className="py-2 px-3 bg-emerald-100 text-emerald-950 font-black">
                        ১. শিক্ষকমণ্ডলী (অনুমোদিত পদ: {toBanglaDigits(postMatrix.teachingSanctioned)}টি | কর্মরত:{' '}
                        {toBanglaDigits(postMatrix.teachingActive)} জন | শূন্য:{' '}
                        {toBanglaDigits(postMatrix.teachingVacant)}টি)
                      </td>
                    </tr>
                    {teachingRows.map((row) => {
                      const maleRowCount = Math.max(0, row.active - row.femaleCount);
                      return (
                        <tr key={`${row.slBn}-${row.designationBn}-${row.subjectBn}`}>
                          <td className="py-2 px-3 text-center font-mono">{row.slBn}</td>
                          <td className="py-2 px-3 font-semibold">
                            {row.designationBn}
                            {row.subjectBn && row.subjectBn !== 'প্রযোজ্য নয়'
                              ? ` (${row.subjectBn})`
                              : ''}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold">
                            {toBanglaDigits(row.sanctioned)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono">
                            {toBanglaDigits(maleRowCount)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono">
                            {toBanglaDigits(row.femaleCount)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-emerald-800">
                            {toBanglaDigits(row.active)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-rose-700">
                            {toBanglaDigits(row.vacant)}
                          </td>
                          <td className="py-2 px-3 text-center text-emerald-800 font-medium">
                            {row.remarksBn}
                          </td>
                        </tr>
                      );
                    })}

                    <tr className="bg-slate-50/70 font-bold text-slate-900">
                      <td colSpan={8} className="py-2 px-3 bg-teal-100 text-teal-950 font-black">
                        ২. অফিস ও সহায়ক কর্মচারী (অনুমোদিত পদ:{' '}
                        {toBanglaDigits(postMatrix.nonTeachingSanctioned)}টি | কর্মরত:{' '}
                        {toBanglaDigits(postMatrix.nonTeachingActive)} জন | শূন্য:{' '}
                        {toBanglaDigits(postMatrix.nonTeachingVacant)}টি)
                      </td>
                    </tr>
                    {nonTeachingRows.map((row) => {
                      const maleRowCount = Math.max(0, row.active - row.femaleCount);
                      return (
                        <tr key={`${row.slBn}-${row.designationBn}-${row.subjectBn}`}>
                          <td className="py-2 px-3 text-center font-mono">{row.slBn}</td>
                          <td className="py-2 px-3 font-semibold">{row.designationBn}</td>
                          <td className="py-2 px-3 text-center font-mono font-bold">
                            {toBanglaDigits(row.sanctioned)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono">
                            {toBanglaDigits(maleRowCount)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono">
                            {toBanglaDigits(row.femaleCount)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-emerald-800">
                            {toBanglaDigits(row.active)}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-rose-700">
                            {toBanglaDigits(row.vacant)}
                          </td>
                          <td className="py-2 px-3 text-center text-emerald-800 font-medium">
                            {row.remarksBn}
                          </td>
                        </tr>
                      );
                    })}

                    <tr className="bg-slate-900 text-white font-extrabold text-sm">
                      <td colSpan={2} className="py-3 px-3 text-right">
                        সর্বমোট (Total Staff Post Matrix):
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-amber-300">
                        {toBanglaDigits(postMatrix.totalSanctioned)}টি
                      </td>
                      <td className="py-3 px-3 text-center font-mono">
                        {toBanglaDigits(maleCount)} জন
                      </td>
                      <td className="py-3 px-3 text-center font-mono">
                        {toBanglaDigits(femaleCount)} জন
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-emerald-400">
                        {toBanglaDigits(postMatrix.totalActive)} জন
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-rose-400">
                        {toBanglaDigits(postMatrix.totalVacant)}টি
                      </td>
                      <td className="py-3 px-3 text-center text-xs text-slate-300">
                        যাচাইকৃত জনবল
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Single ID Card Print Modal */}
      <SingleIdCardPrintModal
        staff={printingCardStaff}
        onClose={() => setPrintingCardStaff(null)}
      />

      {/* All Staff Roster Print Modal */}
      <AllStaffRosterPrintModal
        isOpen={showRosterPrint}
        onClose={() => setShowRosterPrint(false)}
      />
    </section>
  );
};
