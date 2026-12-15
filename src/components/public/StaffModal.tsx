import React from 'react';
import {
  X,
  Phone,
  GraduationCap,
  Calendar,
  Briefcase,
  UserCheck,
  ShieldCheck,
  Award,
  Building2,
  Printer,
  IdCard,
  Mail,
} from 'lucide-react';
import { StaffMember } from '../../types/school';
import { useSchool } from '../../context/SchoolContext';
import { TeacherIdCard } from './TeacherIdCard';
import { projectPublicStaffMember } from '../../utils/publicProjection';
import { formatShortLocation } from '../../utils/schoolCalculators';

interface StaffModalProps {
  staff: StaffMember | null;
  onClose: () => void;
  language?: 'bn' | 'en';
  onOpenIdCardPrint?: (staff: StaffMember) => void;
}

export const StaffModal: React.FC<StaffModalProps> = ({
  staff,
  onClose,
  onOpenIdCardPrint,
}) => {
  const { data, language } = useSchool();

  if (!staff) return null;

  const publicStaff = projectPublicStaffMember(staff);
  const isTeaching = publicStaff.type === 'teaching';
  const schoolName =
    language === 'bn'
      ? data.profile.nameBn || data.profile.nameEn
      : data.profile.nameEn || data.profile.nameBn;
  const shortLoc = formatShortLocation(data.profile);
  const publicPhone =
    publicStaff.publishContactPublicly && publicStaff.mobile
      ? publicStaff.mobile
      : data.profile.phone || data.profile.mobile || '';
  const publicEmail =
    publicStaff.publishContactPublicly && publicStaff.email
      ? publicStaff.email
      : data.profile.email || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col">
        {/* Top Institutional Banner */}
        <div className="relative bg-gradient-to-r from-[#00523B] via-[#006A4E] to-emerald-800 px-6 py-5 text-white shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
            aria-label={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-md border-2 border-amber-300/80 flex items-center justify-center overflow-hidden shadow-xl shrink-0">
              {publicStaff.photoUrl ? (
                <img
                  src={publicStaff.photoUrl}
                  alt={publicStaff.nameBn}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-amber-300">
                  {(publicStaff.nameBn || publicStaff.nameEn || 'T').charAt(0)}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                {publicStaff.status && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950">
                    {publicStaff.status}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-emerald-100">
                  {isTeaching
                    ? language === 'bn'
                      ? 'শিক্ষক প্যানেল'
                      : 'Teaching Faculty'
                    : language === 'bn'
                    ? 'অফিস ও সহায়ক স্টাফ'
                    : 'Administrative Staff'}
                </span>
                {publicStaff.publishPdsPublicly && publicStaff.pdsId && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-950/50 text-amber-200 border border-amber-300/30">
                    PDS / Index: {publicStaff.pdsId}
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                {language === 'bn'
                  ? publicStaff.nameBn || publicStaff.nameEn
                  : publicStaff.nameEn || publicStaff.nameBn}
              </h3>
              {publicStaff.nameEn && language === 'bn' && (
                <p className="text-xs text-emerald-200 font-medium tracking-wide">
                  {publicStaff.nameEn}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Detailed Bio & Academic Credentials */}
            <div className="lg:col-span-7 space-y-4">
              {/* Designation & Subject Box */}
              <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-emerald-700 font-semibold">
                    {language === 'bn' ? 'পদবি ও দায়িত্ব' : 'Designation & Role'}
                  </p>
                  <p className="text-base font-bold text-slate-900">
                    {language === 'bn'
                      ? publicStaff.designationBn || publicStaff.designationEn
                      : publicStaff.designationEn || publicStaff.designationBn}
                  </p>
                  {publicStaff.designationEn && language === 'bn' && (
                    <p className="text-xs text-slate-500">{publicStaff.designationEn}</p>
                  )}
                </div>
                {publicStaff.subjectBn && publicStaff.subjectBn !== 'প্রযোজ্য নয়' && (
                  <div className="text-right">
                    <p className="text-xs text-emerald-700 font-semibold">
                      {language === 'bn' ? 'পাঠদানের বিষয়' : 'Subject'}
                    </p>
                    <p className="text-sm font-bold text-[#006A4E]">
                      {language === 'bn'
                        ? publicStaff.subjectBn
                        : publicStaff.subjectEn || publicStaff.subjectBn}
                    </p>
                  </div>
                )}
              </div>

              {/* Detail Grid (Strictly Public-Allowlisted Fields) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <GraduationCap className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">
                      {language === 'bn' ? 'শিক্ষাগত যোগ্যতা' : 'Academic Qualification'}
                    </p>
                    <p className="text-sm font-bold text-slate-800">
                      {language === 'bn'
                        ? publicStaff.qualificationBn || publicStaff.qualificationEn || 'তথ্য সংযুক্ত নেই'
                        : publicStaff.qualificationEn || publicStaff.qualificationBn || 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">
                      {language === 'bn' ? 'যোগদান / এমপিও তারিখ' : 'Joining / MPO Date'}
                    </p>
                    <p className="text-sm font-bold text-slate-800">
                      {publicStaff.joiningDate || publicStaff.mpoDate || (language === 'bn' ? 'সংরক্ষিত' : 'On Record')}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">
                      {publicStaff.publishContactPublicly
                        ? language === 'bn'
                          ? 'যোগাযোগের নম্বর'
                          : 'Contact Number'
                        : language === 'bn'
                        ? 'অফিশিয়াল যোগাযোগ (বিদ্যালয় দপ্তর)'
                        : 'Official Office Contact'}
                    </p>
                    {publicPhone ? (
                      <a
                        href={`tel:${publicPhone}`}
                        className="text-sm font-bold text-[#006A4E] hover:underline"
                      >
                        {publicPhone}
                      </a>
                    ) : (
                      <p className="text-sm font-bold text-slate-600">
                        {language === 'bn' ? 'দপ্তরে সংরক্ষিত' : 'Available at School Office'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {language === 'bn' ? 'ই-মেইল যোগাযোগ' : 'Email Contact'}
                    </p>
                    <p className="text-sm font-bold text-slate-800 truncate">
                      {publicEmail || (language === 'bn' ? 'দপ্তরে সংরক্ষিত' : 'Available at Office')}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <UserCheck className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">
                      {language === 'bn' ? 'নিয়োগের ধরন' : 'Appointment Status'}
                    </p>
                    <p className="text-sm font-bold text-slate-800">
                      {publicStaff.status || (language === 'bn' ? 'নিয়মিত' : 'Regular')}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">
                      {language === 'bn' ? 'কর্মস্থল' : 'Institution'}
                    </p>
                    <p className="text-xs font-bold text-slate-800">
                      {schoolName}
                      {shortLoc ? `, ${shortLoc}` : ''}
                    </p>
                  </div>
                </div>
              </div>

              {publicStaff.bioBn && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <p className="text-xs font-bold text-slate-500 mb-1">
                    {language === 'bn' ? 'পেশাগত পরিচিতি' : 'Professional Summary'}
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">{publicStaff.bioBn}</p>
                </div>
              )}

              {/* Privacy & Official Verification Notice */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600 leading-relaxed">
                  {language === 'bn'
                    ? 'ব্যক্তিগত গোপনীয়তা ও সরকারি তথ্য সুরক্ষা নীতিমালা অনুযায়ী জাতীয় পরিচয়পত্র (NID) ও জন্ম তারিখের মতো সংবেদনশীল তথ্য পাবলিক পোর্টালে প্রদর্শন করা হয় না।'
                    : 'In accordance with institutional privacy policy, sensitive personal identifiers such as National ID and Date of Birth are excluded from public portals.'}
                </p>
              </div>

              {/* Official Verification Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                  <Award className="w-4 h-4 text-[#006A4E]" />
                  {language === 'bn'
                    ? 'প্রাতিষ্ঠানিক শিক্ষক ও কর্মচারী ডিরেক্টরি'
                    : 'Official Faculty & Staff Directory'}
                </span>
                {data.profile.eiin && <span>EIIN: {data.profile.eiin}</span>}
              </div>
            </div>

            {/* Right Column: Official CR80 ID Card Preview & Print Trigger */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200/90 rounded-2xl p-4 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <IdCard className="w-4 h-4 text-[#006A4E]" />
                  <span className="text-xs font-bold text-slate-800">
                    {language === 'bn' ? 'অফিশিয়াল আইডি কার্ড প্রিভিউ' : 'Official ID Card Preview'}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  QR vCard
                </span>
              </div>

              <div className="py-1">
                <TeacherIdCard staff={publicStaff as StaffMember} side="front" scale={0.95} />
              </div>

              {onOpenIdCardPrint && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenIdCardPrint(publicStaff as StaffMember);
                  }}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006A4E] hover:bg-emerald-800 text-white text-xs font-bold transition shadow-md cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-300" />
                  {language === 'bn'
                    ? 'উভয় পৃষ্ঠা আইডি কার্ড ও প্রিন্ট ভিউ'
                    : 'View & Print Dual-Sided ID Card'}
                </button>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
            >
              {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
