import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  IdCard,
  Mail,
  Phone,
  Printer,
  QrCode,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { StaffMember } from '../../types/school';
import { useSchool } from '../../context/SchoolContext';
import { TeacherIdCard } from './TeacherIdCard';
import { buildStaffVCardPayload, generateQrDataUrl } from '../../utils/qrCodeHelper';
import { projectPublicStaffMember } from '../../utils/publicProjection';
import { formatSchoolAddress, formatShortLocation, toBanglaDigits } from '../../utils/schoolCalculators';

interface TeacherBioPageProps {
  staff: StaffMember;
  onBack: () => void;
  onOpenIdCardPrint: (staff: StaffMember) => void;
  onSelectColleague?: (staff: StaffMember) => void;
}

export const TeacherBioPage: React.FC<TeacherBioPageProps> = ({
  staff: rawStaff,
  onBack,
  onOpenIdCardPrint,
  onSelectColleague,
}) => {
  const { data, language } = useSchool();
  const [qrUrl, setQrUrl] = useState<string>('');

  const staff = projectPublicStaffMember(rawStaff);
  const isTeaching = staff.type === 'teaching';
  const schoolName =
    language === 'bn'
      ? data.profile.nameBn || data.profile.nameEn
      : data.profile.nameEn || data.profile.nameBn;
  const fullAddress = formatSchoolAddress(data.profile, language);
  const shortLoc = formatShortLocation(data.profile);

  const publicPhone =
    staff.publishContactPublicly && staff.mobile
      ? staff.mobile
      : data.profile.phone || data.profile.mobile || '';
  const publicEmail =
    staff.publishContactPublicly && staff.email
      ? staff.email
      : data.profile.email || '';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [staff.id]);

  useEffect(() => {
    let mounted = true;
    const payload = buildStaffVCardPayload(rawStaff, data.profile, undefined, data.seo);
    generateQrDataUrl(payload, {
      darkColor: '#004d38',
      lightColor: '#ffffff',
      margin: 1,
      width: 220,
    }).then((url) => {
      if (mounted) setQrUrl(url);
    });
    return () => {
      mounted = false;
    };
  }, [rawStaff, data.profile, data.seo]);

  const handleDownloadVCard = () => {
    const payload = buildStaffVCardPayload(rawStaff, data.profile, undefined, data.seo);
    const blob = new Blob([payload], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(staff.nameEn || staff.id).replace(/\s+/g, '_')}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintBioDossier = () => {
    window.print();
  };

  // Colleagues in same category
  const colleagues = data.staff
    .filter((s) => s.id !== staff.id && s.type === staff.type)
    .slice(0, 4);

  const defaultBio = isTeaching
    ? `${staff.nameBn} ${schoolName}-এ ${staff.designationBn}${
        staff.subjectBn && staff.subjectBn !== 'প্রযোজ্য নয়' ? ` (${staff.subjectBn})` : ''
      } হিসেবে কর্মরত আছেন। তিনি জাতীয় শিক্ষাক্রম অনুযায়ী শ্রেণিকক্ষে পাঠদান, সহশিক্ষা কার্যক্রম ও শিক্ষার্থীদের নৈতিক বিকাশে নিষ্ঠার সাথে দায়িত্ব পালন করছেন।`
    : `${staff.nameBn} ${schoolName}-এ ${staff.designationBn} হিসেবে দাপ্তরিক নথিপত্র, প্রশাসনিক সেবা ও প্রাতিষ্ঠানিক শৃঙ্খলা রক্ষায় নিষ্ঠার সাথে দায়িত্ব পালন করে আসছেন।`;

  const defaultPhilosophy = isTeaching
    ? 'প্রতিটি শিক্ষার্থীর সুপ্ত মেধা, বিজ্ঞানমনস্ক চিন্তাধারা ও নৈতিক চরিত্রের বিকাশ ঘটিয়ে তাদের সুনাগরিক হিসেবে গড়ে তোলাই আমার শিক্ষকতার মূল দর্শন।'
    : 'সময়ানুবর্তিতা, স্বচ্ছ দাপ্তরিক সেবা এবং শিক্ষার্থী ও অভিভাবকদের প্রতি আন্তরিক সহযোগিতাই আমার কর্মাদর্শ।';

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Screen-only Interactive View */}
      <div className="print:hidden">
        {/* Top Hero Dossier Header */}
        <div className="relative bg-gradient-to-br from-[#022c22] via-[#004d38] to-[#006A4E] text-white overflow-hidden border-b-4 border-amber-400">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, #ffffff 1.5px, transparent 1.5px)',
              backgroundSize: '24px 24px',
            }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 relative z-10">
            {/* Breadcrumb & Top Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-white/15">
              <button
                onClick={onBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold transition border border-white/15 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-amber-300" />
                {language === 'bn'
                  ? 'শিক্ষক ও কর্মচারী তালিকায় ফিরে যান'
                  : 'Back to Teachers & Staff Directory'}
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleDownloadVCard}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 text-xs font-bold transition border border-white/15 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                  {language === 'bn' ? 'vCard কন্টাক্ট সেভ' : 'Save vCard'}
                </button>
                <button
                  onClick={() => onOpenIdCardPrint(rawStaff)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition shadow-md cursor-pointer"
                >
                  <IdCard className="w-4 h-4 text-slate-900" />
                  {language === 'bn' ? 'অফিশিয়াল আইডি কার্ড প্রিন্ট' : 'Print ID Card'}
                </button>
                <button
                  onClick={handlePrintBioDossier}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#004d38] hover:bg-emerald-50 text-xs font-extrabold transition shadow-md cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#006A4E]" />
                  {language === 'bn' ? 'পূর্ণাঙ্গ জীবনবৃত্তান্ত প্রিন্ট (A4)' : 'Print Full Bio (A4)'}
                </button>
              </div>
            </div>

            {/* Profile Hero Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Portrait & Status Column */}
              <div className="lg:col-span-3 flex flex-col items-center lg:items-start">
                <div className="relative group">
                  <div className="w-44 h-52 sm:w-48 sm:h-56 rounded-2xl bg-white p-1.5 shadow-2xl border-2 border-amber-300/80 overflow-hidden">
                    <div className="w-full h-full rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center">
                      {staff.photoUrl ? (
                        <img
                          src={staff.photoUrl}
                          alt={staff.nameBn}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-emerald-800 to-emerald-950 flex flex-col items-center justify-center text-white">
                          <span className="text-6xl font-black text-amber-300">
                            {(staff.nameBn || staff.nameEn || 'T').charAt(0)}
                          </span>
                          <span className="text-[11px] text-emerald-200 mt-2 font-medium">
                            {language === 'bn' ? 'অফিশিয়াল প্রোফাইল' : 'Official Profile'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  {staff.status && (
                    <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black shadow-lg whitespace-nowrap border-2 border-[#004d38]">
                      {staff.status}
                    </span>
                  )}
                </div>
              </div>

              {/* Bio Headline & Badges */}
              <div className="lg:col-span-6 text-center lg:text-left space-y-3">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-400/30 text-amber-300 text-xs font-bold">
                    {isTeaching
                      ? language === 'bn'
                        ? 'শিক্ষক প্যানেল'
                        : 'Teaching Faculty'
                      : language === 'bn'
                      ? 'প্রশাসনিক ও সহায়ক স্টাফ'
                      : 'Administrative Staff'}
                  </span>
                  {staff.publishPdsPublicly && staff.pdsId && (
                    <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-mono font-bold">
                      Index / PDS: {staff.pdsId}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-semibold">
                    {language === 'bn'
                      ? `ক্রমিক নং: ${toBanglaDigits(staff.sl)}`
                      : `Serial No: ${staff.sl}`}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                  {language === 'bn' ? staff.nameBn || staff.nameEn : staff.nameEn || staff.nameBn}
                </h1>
                {staff.nameEn && language === 'bn' && (
                  <p className="text-sm sm:text-base text-emerald-200 font-semibold tracking-wide uppercase">
                    {staff.nameEn}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15">
                    <p className="text-[10px] text-emerald-200 uppercase font-bold">
                      {language === 'bn' ? 'পদবি ও দায়িত্ব' : 'Designation'}
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-amber-300">
                      {language === 'bn'
                        ? staff.designationBn || staff.designationEn
                        : staff.designationEn || staff.designationBn}
                    </p>
                  </div>

                  {staff.subjectBn && staff.subjectBn !== 'প্রযোজ্য নয়' && (
                    <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15">
                      <p className="text-[10px] text-emerald-200 uppercase font-bold">
                        {language === 'bn' ? 'পাঠদানের বিষয়' : 'Subject'}
                      </p>
                      <p className="text-sm sm:text-base font-extrabold text-white">
                        {language === 'bn'
                          ? staff.subjectBn
                          : staff.subjectEn || staff.subjectBn}
                      </p>
                    </div>
                  )}

                  {staff.qualificationBn && (
                    <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15">
                      <p className="text-[10px] text-emerald-200 uppercase font-bold">
                        {language === 'bn' ? 'সর্বোচ্চ শিক্ষাগত যোগ্যতা' : 'Qualification'}
                      </p>
                      <p className="text-sm sm:text-base font-extrabold text-white">
                        {language === 'bn'
                          ? staff.qualificationBn
                          : staff.qualificationEn || staff.qualificationBn}
                      </p>
                    </div>
                  )}
                </div>

                {/* Quick Contact Row */}
                <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs sm:text-sm text-emerald-100">
                  {publicPhone && (
                    <a
                      href={`tel:${publicPhone}`}
                      className="inline-flex items-center gap-1.5 hover:text-amber-300 transition font-semibold"
                    >
                      <Phone className="w-4 h-4 text-amber-300" />
                      {publicPhone}
                    </a>
                  )}
                  {publicEmail && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-amber-300" />
                      {publicEmail}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-amber-300" />
                    {schoolName}
                    {data.profile.eiin ? ` (EIIN: ${data.profile.eiin})` : ''}
                  </span>
                </div>
              </div>

              {/* Right Column: Live Scannable vCard QR Box */}
              <div className="lg:col-span-3 flex justify-center lg:justify-end">
                <div className="bg-white text-slate-900 rounded-2xl p-4 shadow-2xl border-2 border-amber-300/80 w-56 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-[#006A4E] mb-2">
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'ডিজিটাল vCard QR কোড' : 'Digital vCard QR'}</span>
                  </div>
                  <div className="w-36 h-36 mx-auto bg-slate-50 rounded-xl p-2 border border-slate-200 flex items-center justify-center">
                    {qrUrl ? (
                      <img
                        src={qrUrl}
                        alt="Teacher vCard QR"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-slate-400">QR Generating...</span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 leading-tight">
                    {language === 'bn'
                      ? 'মোবাইল ক্যামেরা দিয়ে স্ক্যান করলে শিক্ষকের অফিশিয়াল প্রোফাইল ও যোগাযোগের তথ্য পাওয়া যাবে'
                      : 'Scan with mobile camera to save official contact and view faculty profile'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Columns: Full Biography & Service Record */}
            <div className="lg:col-span-8 space-y-6">
              {/* 1. Professional Biography & Introduction */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
                <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#006A4E] flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {language === 'bn'
                        ? 'পেশাগত জীবনবৃত্তান্ত ও পরিচিতি'
                        : 'Professional Biography'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {language === 'bn'
                        ? 'শিক্ষাদান, অভিজ্ঞতা ও প্রাতিষ্ঠানিক অবদান'
                        : 'Teaching experience and institutional service'}
                    </p>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                  {staff.bioBn || defaultBio}
                </p>

                {/* Teaching Philosophy Quote */}
                <div className="mt-6 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#005A43] uppercase tracking-wider mb-1.5">
                    <Award className="w-4 h-4 text-[#005A43]" />
                    <span>
                      {isTeaching
                        ? language === 'bn'
                          ? 'শিক্ষাদর্শন ও প্রত্যয়'
                          : 'Teaching Philosophy'
                        : language === 'bn'
                        ? 'কর্মাদর্শ ও সেবার প্রত্যয়'
                        : 'Service Commitment'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 italic leading-relaxed">
                    “{staff.teachingPhilosophyBn || defaultPhilosophy}”
                  </p>
                </div>
              </div>

              {/* 2. Official Service Record Table (Public-Safe) */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
                <div className="flex items-center justify-between gap-2 mb-5 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#006A4E] flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        {language === 'bn'
                          ? 'অফিশিয়াল সার্ভিস রেকর্ড ও নিয়োগ তথ্য'
                          : 'Official Service Record'}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {language === 'bn'
                          ? 'প্রাতিষ্ঠানিক সার্ভিস প্রোফাইল'
                          : 'Institutional Service Profile'}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#006A4E] text-xs font-bold border border-emerald-200">
                    {language === 'bn' ? 'যাচাইকৃত প্রোফাইল' : 'Verified Profile'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs text-slate-500 font-medium">
                      {language === 'bn' ? 'পূর্ণ নাম (বাংলা ও ইংরেজি)' : 'Full Name'}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">{staff.nameBn}</p>
                    {staff.nameEn && (
                      <p className="text-xs text-slate-600 font-semibold">{staff.nameEn}</p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs text-slate-500 font-medium">
                      {language === 'bn' ? 'পদবি ও ক্যাটাগরি' : 'Designation & Category'}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {language === 'bn'
                        ? staff.designationBn || staff.designationEn
                        : staff.designationEn || staff.designationBn}
                    </p>
                    {staff.designationEn && language === 'bn' && (
                      <p className="text-xs text-slate-600">
                        {staff.designationEn} ({staff.status})
                      </p>
                    )}
                  </div>

                  {staff.publishPdsPublicly && staff.pdsId && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                      <p className="text-xs text-slate-500 font-medium">
                        {language === 'bn' ? 'ইনডেক্স / পিডিএস আইডি' : 'Index / PDS ID'}
                      </p>
                      <p className="text-sm font-extrabold text-[#006A4E] font-mono mt-0.5">
                        {staff.pdsId}
                      </p>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs text-slate-500 font-medium">
                      {language === 'bn' ? 'পাঠদানের বিষয় / দপ্তর' : 'Subject / Department'}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {language === 'bn'
                        ? staff.subjectBn || 'প্রশাসনিক কার্যক্রম'
                        : staff.subjectEn || staff.subjectBn || 'Administration'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs text-slate-500 font-medium">
                      {language === 'bn' ? 'যোগদানের তারিখ' : 'Joining Date'}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {staff.joiningDate || staff.mpoDate || (language === 'bn' ? 'সংরক্ষিত' : 'On Record')}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs text-slate-500 font-medium">
                      {language === 'bn' ? 'এমপিওভুক্তির তারিখ' : 'MPO Date'}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {staff.mpoDate || (language === 'bn' ? 'প্রযোজ্য ক্ষেত্রে সংরক্ষিত' : 'On Record')}
                    </p>
                  </div>

                  {staff.appointingAuthority && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                      <p className="text-xs text-slate-500 font-medium">
                        {language === 'bn' ? 'নিয়োগকারী কর্তৃপক্ষ' : 'Appointing Authority'}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {staff.appointingAuthority}
                      </p>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs text-slate-500 font-medium">
                      {language === 'bn' ? 'যোগাযোগ' : 'Contact'}
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {publicPhone || (language === 'bn' ? 'বিদ্যালয় দপ্তরে সংরক্ষিত' : 'At School Office')}
                    </p>
                  </div>
                </div>

                {/* Privacy Notice Banner */}
                <div className="mt-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-extrabold text-slate-800">
                      {language === 'bn'
                        ? 'ব্যক্তিগত তথ্য সুরক্ষা নীতিমালা'
                        : 'Personal Data Protection Policy'}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {language === 'bn'
                        ? 'জাতীয় পরিচয়পত্র (NID), জন্ম তারিখ ও ব্যক্তিগত নথিপত্র প্রতিষ্ঠানের অফিশিয়াল রেজিস্টারে সংরক্ষিত থাকে এবং পাবলিক ওয়েবসাইটে প্রদর্শন করা হয় না।'
                        : 'National ID (NID), Date of Birth, and private records are maintained securely in the school register and are never exposed on the public portal.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Academic Qualifications & Professional Trainings */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
                <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#006A4E] flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {language === 'bn'
                        ? 'শিক্ষাগত যোগ্যতা, পেশাগত প্রশিক্ষণ ও পাঠদান'
                        : 'Qualifications, Training & Classes'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {language === 'bn'
                        ? 'একাডেমিক ডিগ্রি ও পেডাগজি প্রশিক্ষণ'
                        : 'Academic degrees and pedagogical training'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#006A4E] mb-2">
                      <GraduationCap className="w-4 h-4" />
                      <span>
                        {language === 'bn'
                          ? 'একাডেমিক ডিগ্রি ও যোগ্যতা'
                          : 'Academic Qualifications'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      {staff.qualificationBn || staff.qualificationEn || (language === 'bn' ? 'সংরক্ষিত' : 'On Record')}
                    </p>
                    {staff.educationDetailsBn && (
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {staff.educationDetailsBn}
                      </p>
                    )}
                  </div>

                  { (staff.trainingsBn || isTeaching) && (
                    <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 mb-2">
                        <Award className="w-4 h-4 text-amber-600" />
                        <span>
                          {language === 'bn'
                            ? 'পেশাগত ও কারিকুলাম প্রশিক্ষণ'
                            : 'Professional Training'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        {staff.trainingsBn ||
                          (language === 'bn'
                            ? 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) এবং মাউশি (DSHE) পরিচালিত বিষয়ভিত্তিক প্রশিক্ষণ।'
                            : 'Subject-based curriculum and digital classroom training under NCTB & DSHE.')}
                      </p>
                    </div>
                  )}

                  {(staff.classesTaughtBn || isTeaching) && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 mb-2">
                        <BookOpen className="w-4 h-4 text-[#006A4E]" />
                        <span>
                          {language === 'bn'
                            ? 'পাঠদানের শ্রেণি ও একাডেমিক দায়িত্ব'
                            : 'Classes Taught & Academic Duties'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        {staff.classesTaughtBn ||
                          (language === 'bn'
                            ? `নিয়মিত শ্রেণি পাঠদান (${staff.subjectBn || 'নির্ধারিত বিষয়'}), ধারাবাহিক মূল্যায়ন ও একাডেমিক তদারকি।`
                            : `Regular classroom instruction (${staff.subjectEn || staff.subjectBn || 'Assigned Subject'}) and student assessment.`)}
                      </p>
                    </div>
                  )}

                  {staff.achievementsBn && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-[#006A4E]" />
                        <span>
                          {language === 'bn'
                            ? 'সহশিক্ষা ও বিশেষ দায়িত্ব'
                            : 'Co-Curricular & Special Duties'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        {staff.achievementsBn}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Dual-Sided Official ID Card & Quick Actions */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col items-center">
                <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <IdCard className="w-5 h-5 text-[#006A4E]" />
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {language === 'bn' ? 'অফিশিয়াল পরিচয়পত্র' : 'Official ID Card'}
                      </h3>
                      <p className="text-[10px] text-slate-500">
                        {language === 'bn' ? 'CR80 স্ট্যান্ডার্ড ডিজাইন' : 'CR80 Standard Format'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#006A4E] text-[10px] font-extrabold">
                    Front & Back
                  </span>
                </div>

                {/* Front Side */}
                <div className="mb-4">
                  <p className="text-[11px] font-bold text-slate-500 text-center mb-1.5">
                    {language === 'bn' ? '১ম পৃষ্ঠা (সম্মুখভাগ)' : 'Front Side'}
                  </p>
                  <TeacherIdCard staff={staff as StaffMember} side="front" scale={0.92} />
                </div>

                {/* Back Side */}
                <div className="mb-5">
                  <p className="text-[11px] font-bold text-slate-500 text-center mb-1.5">
                    {language === 'bn' ? '২য় পৃষ্ঠা (পশ্চাৎভাগ ও QR)' : 'Back Side & QR'}
                  </p>
                  <TeacherIdCard staff={staff as StaffMember} side="back" scale={0.92} />
                </div>

                <button
                  onClick={() => onOpenIdCardPrint(rawStaff)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#006A4E] hover:bg-emerald-800 text-white text-xs font-extrabold transition shadow-md cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-300" />
                  {language === 'bn'
                    ? 'উভয় পৃষ্ঠা আইডি কার্ড প্রিন্ট করুন'
                    : 'Print Dual-Sided ID Card'}
                </button>
              </div>

              {/* Institution Verification Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 shadow-md">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold">
                      {language === 'bn'
                        ? 'প্রাতিষ্ঠানিক প্রত্যয়ন'
                        : 'Institutional Verification'}
                    </h4>
                    <p className="text-[11px] text-slate-300">{schoolName}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  {language === 'bn'
                    ? `এই প্রোফাইলটি ${schoolName}${
                        data.profile.eiin ? ` (EIIN: ${data.profile.eiin})` : ''
                      }-এর অফিশিয়াল শিক্ষক ও কর্মচারী ডাটাবেজ হতে যাচাইকৃত।`
                    : `This profile is verified from the official faculty directory of ${schoolName}${
                        data.profile.eiin ? ` (EIIN: ${data.profile.eiin})` : ''
                      }.`}
                </p>
                <div className="text-[11px] text-amber-300 font-semibold flex items-center justify-between pt-3 border-t border-white/10">
                  <span>{data.profile.headNameBn || data.profile.headNameEn}</span>
                  <span>{data.profile.headDesignationBn || 'প্রধান শিক্ষক'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Colleagues Section */}
          {colleagues.length > 0 && onSelectColleague && (
            <div className="mt-12 pt-8 border-t border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {language === 'bn' ? 'অন্যান্য সহকর্মীবৃন্দ' : 'Other Faculty & Staff'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? 'এক ক্লিকে অন্য শিক্ষক বা কর্মচারীর পূর্ণাঙ্গ প্রোফাইল দেখুন'
                      : 'Select any colleague to view their full profile'}
                  </p>
                </div>
                <button
                  onClick={onBack}
                  className="text-xs font-bold text-[#006A4E] hover:underline cursor-pointer"
                >
                  {language === 'bn' ? 'সকল তালিকা দেখুন →' : 'View Full Directory →'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {colleagues.map((col) => (
                  <div
                    key={col.id}
                    onClick={() => onSelectColleague(col)}
                    className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-emerald-400 hover:shadow-md transition cursor-pointer flex items-center gap-3.5"
                  >
                    <div className="w-12 h-14 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                      {col.photoUrl ? (
                        <img
                          src={col.photoUrl}
                          alt={col.nameBn}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="text-lg font-bold text-[#006A4E]">
                          {col.nameBn.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 truncate">
                        {language === 'bn' ? col.nameBn : col.nameEn || col.nameBn}
                      </p>
                      <p className="text-xs font-semibold text-[#006A4E] truncate">
                        {language === 'bn'
                          ? col.designationBn
                          : col.designationEn || col.designationBn}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{col.subjectBn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* A4 Official Printable Biography Dossier (Only visible when printing) */}
      <div className="hidden print:block bg-white text-slate-950 p-8 max-w-[210mm] mx-auto">
        <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {data.profile.logoUrl && (
              <img
                src={data.profile.logoUrl}
                alt="Logo"
                className="w-16 h-16 object-contain"
              />
            )}
            <div>
              <h1 className="text-2xl font-black text-slate-900">{data.profile.nameBn}</h1>
              {data.profile.nameEn && (
                <p className="text-xs font-bold text-slate-700 uppercase">
                  {data.profile.nameEn}
                </p>
              )}
              <p className="text-xs text-slate-600 mt-0.5">
                {[
                  fullAddress,
                  data.profile.eiin ? `EIIN: ${data.profile.eiin}` : '',
                  data.profile.estDate ? `স্থাপিত: ${data.profile.estDate}` : '',
                ]
                  .filter(Boolean)
                  .join(' | ')}
              </p>
            </div>
          </div>
          {qrUrl && (
            <div className="text-center">
              <img
                src={qrUrl}
                alt="QR"
                className="w-20 h-20 border border-slate-300 p-1"
              />
              <span className="text-[9px] font-bold text-slate-600">vCard QR</span>
            </div>
          )}
        </div>

        <div className="text-center mb-6">
          <span className="inline-block px-4 py-1 rounded-full border border-slate-900 text-xs font-extrabold uppercase">
            শিক্ষক / কর্মচারীর অফিশিয়াল জীবনবৃত্তান্ত ও সার্ভিস প্রোফাইল
          </span>
        </div>

        <div className="grid grid-cols-12 gap-6 mb-6 items-start">
          <div className="col-span-3">
            <div className="w-36 h-44 border-2 border-slate-800 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
              {staff.photoUrl ? (
                <img
                  src={staff.photoUrl}
                  alt={staff.nameBn}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span className="text-4xl font-black text-slate-400">
                  {staff.nameBn.charAt(0)}
                </span>
              )}
            </div>
          </div>
          <div className="col-span-9">
            <table className="w-full text-xs border-collapse border border-slate-400">
              <tbody>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-100 w-36 border-r border-slate-300">
                    নাম (বাংলায়)
                  </td>
                  <td className="p-2 font-extrabold text-sm">{staff.nameBn}</td>
                  <td className="p-2 font-bold bg-slate-100 w-32 border-x border-slate-300">
                    ক্রমিক নং
                  </td>
                  <td className="p-2 font-bold">{toBanglaDigits(staff.sl)}</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-100 border-r border-slate-300">
                    Name (English)
                  </td>
                  <td className="p-2 font-bold">{staff.nameEn || '-'}</td>
                  <td className="p-2 font-bold bg-slate-100 border-x border-slate-300">
                    ইনডেক্স / PDS
                  </td>
                  <td className="p-2 font-mono font-bold">
                    {staff.publishPdsPublicly && staff.pdsId ? staff.pdsId : 'দপ্তরে সংরক্ষিত'}
                  </td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-100 border-r border-slate-300">পদবি</td>
                  <td className="p-2 font-bold">{staff.designationBn}</td>
                  <td className="p-2 font-bold bg-slate-100 border-x border-slate-300">
                    বিষয় / দপ্তর
                  </td>
                  <td className="p-2 font-bold">{staff.subjectBn || 'প্রশাসনিক'}</td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="p-2 font-bold bg-slate-100 border-r border-slate-300">
                    শিক্ষাগত যোগ্যতা
                  </td>
                  <td className="p-2 font-bold">{staff.qualificationBn || '-'}</td>
                  <td className="p-2 font-bold bg-slate-100 border-x border-slate-300">
                    যোগদান / এমপিও
                  </td>
                  <td className="p-2 font-bold">
                    {staff.joiningDate || staff.mpoDate || 'সংরক্ষিত'}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-bold bg-slate-100 border-r border-slate-300">
                    যোগাযোগ
                  </td>
                  <td className="p-2 font-bold">{publicPhone || 'দপ্তরে সংরক্ষিত'}</td>
                  <td className="p-2 font-bold bg-slate-100 border-x border-slate-300">
                    পদের ধরন
                  </td>
                  <td className="p-2 font-bold">{staff.status || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4 text-xs leading-relaxed">
          <div className="border border-slate-300 rounded-lg p-3.5">
            <h3 className="font-extrabold text-slate-900 mb-1 border-b border-slate-200 pb-1">
              পেশাগত পরিচিতি ও কর্মবিবরণী
            </h3>
            <p>{staff.bioBn || defaultBio}</p>
          </div>

          {staff.trainingsBn && (
            <div className="border border-slate-300 rounded-lg p-3.5">
              <h3 className="font-extrabold text-slate-900 mb-1 border-b border-slate-200 pb-1">
                পেশাগত প্রশিক্ষণ ও পাঠদান কার্যক্রম
              </h3>
              <p>{staff.trainingsBn}</p>
            </div>
          )}
        </div>

        <div className="mt-16 pt-8 flex items-end justify-between text-xs">
          <div className="text-center">
            <div className="w-40 border-t border-slate-800 pt-1 font-bold">
              শিক্ষক / কর্মচারীর স্বাক্ষর
            </div>
          </div>
          <div className="text-center">
            <div className="w-48 border-t border-slate-800 pt-1 font-bold">
              {data.profile.headNameBn}
              <br />
              <span className="font-normal text-[11px]">
                {data.profile.headDesignationBn || 'প্রধান শিক্ষক'}, {data.profile.nameBn}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
