import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { MeritoriousStudent } from '../../types/school';
import {
  Trophy,
  Award,
  School,
  ArrowRight,
  GraduationCap,
  ChevronRight,
  X,
  Calendar,
  BookOpen
} from 'lucide-react';
import { isAuthenticPhotoUrl, getInitials } from '../../utils/publicMediaHelper';

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const MeritoriousSection: React.FC = () => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';
  const [selectedStudent, setSelectedStudent] = useState<MeritoriousStudent | null>(null);

  const students = data.meritoriousStudents || [];

  if (students.length === 0) return null;

  // Show latest 8 students (4 columns × 2 rows on desktop, smart list on mobile)
  const topEightStudents = students.slice(0, 8);
  const meritSec = data.sections.find(
    (s) => s.id === 'meritorious_calendar' || s.id === 'meritorious'
  );

  return (
    <section
      id="meritorious-section"
      className="py-12 md:py-16 bg-[#F8FAFC] border-y border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-5 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#005A43] text-xs font-bold tracking-wider uppercase mb-2">
              <Trophy className="w-3.5 h-3.5 text-[#005A43]" />
              <span>
                {isBn
                  ? meritSec?.badgeBn || 'একাডেমিক সাফল্য ও মেধার স্বীকৃতি'
                  : 'Academic Excellence & Merit Roll'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {isBn
                ? meritSec?.titleBn || 'কৃতি শিক্ষার্থীবৃন্দ ও বোর্ড মেধা তালিকা'
                : 'Meritorious Students & Board Honors'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
              {isBn
                ? meritSec?.subtitleBn && meritSec.subtitleBn.trim() !== ''
                  ? meritSec.subtitleBn
                  : `পাবলিক পরীক্ষায় জিপিএ ৫.০০ ও বোর্ড মেধা তালিকায় কৃতিত্বের স্বাক্ষর রাখা ${data.profile.nameBn}-এর কৃতি শিক্ষার্থীবৃন্দ`
                : `Honoring top achievers and board scholarship recipients of ${data.profile.nameEn}`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('/meritorious/')}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer self-start md:self-auto shrink-0"
          >
            <span>
              {isBn
                ? `${meritSec?.ctaTextBn || 'সকল কৃতিদের তালিকা দেখুন'} (${toBanglaDigits(students.length)})`
                : `View All Meritorious Students (${students.length})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* DESKTOP VIEW: 4-Column × 2-Row Grid (8 Students, Newest First) */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {topEightStudents.map((student, idx) => (
            <div
              key={student.id}
              onClick={() => setSelectedStudent(student)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedStudent(student);
                }
              }}
              className="bg-white rounded-xl border border-slate-200 hover:border-[#005A43]/40 transition-colors p-4 lg:p-5 flex flex-col justify-between group cursor-pointer text-left"
            >
              <div>
                {/* Top Metadata Line */}
                <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-100 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#005A43] font-bold">
                    <Award className="w-3.5 h-3.5 text-[#005A43] shrink-0" />
                    <span>{student.gpaBn}</span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-500 shrink-0">
                    {student.passingYearBn}
                  </span>
                </div>

                {/* Portrait or Clean Institutional Monogram Frame */}
                <div className="relative w-20 h-20 mx-auto mb-3.5">
                  <div className="w-full h-full rounded-xl overflow-hidden border border-slate-200 bg-[#EDF5F2] flex items-center justify-center">
                    {isAuthenticPhotoUrl(student.photoUrl) ? (
                      <img
                        src={student.photoUrl}
                        alt={student.nameBn}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-bold text-[#005A43] tracking-tight">
                        {getInitials(student.nameBn)}
                      </span>
                    )}
                  </div>
                  <div
                    className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-md bg-[#005A43] text-white text-[10px] font-bold font-mono flex items-center justify-center border-2 border-white"
                    title={isBn ? `ক্রম #${toBanglaDigits(idx + 1)}` : `Rank #${idx + 1}`}
                  >
                    {toBanglaDigits(idx + 1)}
                  </div>
                </div>

                {/* Student Identity */}
                <div className="text-center space-y-1">
                  <h3 className="font-bold text-sm lg:text-base text-slate-900 group-hover:text-[#005A43] transition-colors break-words leading-snug">
                    {isBn ? student.nameBn : student.nameEn || student.nameBn}
                  </h3>
                  <div className="text-[11px] font-semibold text-slate-600 inline-flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-[#005A43]" />
                    <span>{student.groupBn}</span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 line-clamp-2 leading-relaxed mt-1.5 text-center font-normal px-0.5 break-words">
                    {student.achievementBn}
                  </p>
                </div>
              </div>

              {/* Footer / Current Institution */}
              <div className="mt-3.5 pt-2.5 border-t border-slate-100 text-center">
                {student.currentInstitutionBn ? (
                  <div className="inline-flex items-center justify-center gap-1.5 text-[11px] text-[#005A43] font-semibold max-w-full">
                    <School className="w-3.5 h-3.5 text-[#005A43] shrink-0" />
                    <span className="break-words leading-snug">{student.currentInstitutionBn}</span>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-600 font-semibold">
                    {student.examNameBn} · {student.passingYearBn}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* MOBILE VIEW: Aesthetic Compact Smart List with Large Student Photos */}
        <div className="md:hidden flex flex-col gap-2.5">
          {topEightStudents.map((student, idx) => (
            <div
              key={student.id}
              onClick={() => setSelectedStudent(student)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedStudent(student);
                }
              }}
              className="bg-white rounded-xl border border-slate-200 active:border-[#005A43] p-3 flex items-center gap-3.5 cursor-pointer transition-colors"
            >
              {/* Left: Portrait or Clean Monogram */}
              <div className="relative w-16 h-16 shrink-0">
                <div className="w-full h-full rounded-lg overflow-hidden border border-slate-200 bg-[#EDF5F2] flex items-center justify-center">
                  {isAuthenticPhotoUrl(student.photoUrl) ? (
                    <img
                      src={student.photoUrl}
                      alt={student.nameBn}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-base font-bold text-[#005A43]">
                      {getInitials(student.nameBn)}
                    </span>
                  )}
                </div>
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-md bg-[#005A43] text-white text-[10px] font-bold font-mono flex items-center justify-center border border-white">
                  {toBanglaDigits(idx + 1)}
                </span>
              </div>

              {/* Right: Compact Structured Information */}
              <div className="min-w-0 flex-1 py-0.5">
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mb-1 text-[10.5px]">
                  <span className="text-[#005A43] font-bold">{student.gpaBn}</span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono text-slate-600 font-semibold">{student.passingYearBn}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-500 font-medium break-words">{student.groupBn}</span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 break-words leading-snug">
                  {isBn ? student.nameBn : student.nameEn || student.nameBn}
                </h3>

                {student.currentInstitutionBn ? (
                  <div className="flex items-start gap-1 text-[11px] text-[#005A43] font-semibold mt-0.5">
                    <School className="w-3 h-3 text-[#005A43] shrink-0 mt-0.5" />
                    <span className="break-words leading-snug">{student.currentInstitutionBn}</span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-600 break-words leading-snug mt-0.5">
                    {student.achievementBn}
                  </p>
                )}
              </div>

              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
          ))}
        </div>

        {/* Bottom CTA Button */}
        <div className="mt-8 md:mt-10 text-center">
          <button
            type="button"
            onClick={() => navigateTo('/meritorious/')}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer w-full sm:w-auto"
          >
            <Trophy className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>
              {isBn
                ? `সকল কৃতিদের তালিকা দেখুন (${toBanglaDigits(students.length)} জন)`
                : `View Complete Meritorious Students List (${students.length})`}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* Interactive Student Detail Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#004433] text-white px-5 pt-5 pb-12">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-emerald-200 text-xs font-bold">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>কৃতি শিক্ষার্থী প্রোফাইল</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="বন্ধ করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Student Large Avatar & Core Content */}
            <div className="px-6 pb-6 -mt-10 relative">
              <div className="flex flex-col items-center text-center">
                <div className="relative w-24 h-24 rounded-xl overflow-hidden border-4 border-white bg-[#EDF5F2] shadow-md flex items-center justify-center">
                  {isAuthenticPhotoUrl(selectedStudent.photoUrl) ? (
                    <img
                      src={selectedStudent.photoUrl}
                      alt={selectedStudent.nameBn}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-[#005A43]">
                      {getInitials(selectedStudent.nameBn)}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
                  <span className="text-[#005A43]">{selectedStudent.gpaBn}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-600">
                    {selectedStudent.examNameBn} ({selectedStudent.passingYearBn})
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5">
                  {selectedStudent.nameBn}
                </h3>
                {selectedStudent.nameEn && (
                  <p className="text-xs text-slate-500 font-medium">{selectedStudent.nameEn}</p>
                )}
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <span className="text-[10.5px] text-slate-500 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-[#005A43]" />
                      <span>বিভাগ / শাখা</span>
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5">{selectedStudent.groupBn}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <span className="text-[10.5px] text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#005A43]" />
                      <span>উত্তীর্ণের সন</span>
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {selectedStudent.passingYearBn} খ্রি.
                    </p>
                  </div>
                </div>

                {selectedStudent.currentInstitutionBn && (
                  <div className="bg-[#EDF5F2] p-3 rounded-lg border border-[#005A43]/20 flex items-center gap-2.5">
                    <School className="w-4 h-4 text-[#005A43] shrink-0" />
                    <div>
                      <span className="text-[10.5px] text-[#005A43] block font-medium">
                        বর্তমান অধ্যয়নরত প্রতিষ্ঠান
                      </span>
                      <p className="font-bold text-slate-900">
                        {selectedStudent.currentInstitutionBn}
                      </p>
                    </div>
                  </div>
                )}

                {selectedStudent.achievementBn && (
                  <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                    <span className="text-[10.5px] text-[#005A43] font-bold flex items-center gap-1.5 mb-1">
                      <Award className="w-3.5 h-3.5 text-[#005A43]" />
                      <span>সাফল্য ও বিশেষ অর্জন</span>
                    </span>
                    <p className="text-slate-700 leading-relaxed">
                      {selectedStudent.achievementBn}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStudent(null);
                    navigateTo('/meritorious/');
                  }}
                  className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                >
                  সকল কৃতিদের তালিকা দেখুন →
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
