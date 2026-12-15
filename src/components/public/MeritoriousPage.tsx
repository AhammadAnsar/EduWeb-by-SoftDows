import React, { useState, useMemo } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { MeritoriousStudent } from '../../types/school';
import {
  validateAndDeriveBoardResult,
  sortBoardResultsDescending
} from '../../utils/schoolCalculators';
import {
  Trophy,
  Award,
  School,
  GraduationCap,
  Search,
  Filter,
  CheckCircle2,
  FileSpreadsheet,
  ChevronRight,
  X,
  Calendar,
  BookOpen,
  LayoutGrid,
  List
} from 'lucide-react';
import { isAuthenticPhotoUrl, getInitials } from '../../utils/publicMediaHelper';

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const MeritoriousPage: React.FC = () => {
  const { data, language } = useSchool();
  const isBn = language === 'bn';

  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'responsive' | 'grid' | 'list'>('responsive');
  const [selectedStudent, setSelectedStudent] = useState<MeritoriousStudent | null>(null);

  const students = data.meritoriousStudents || [];
  const boardResults = useMemo(
    () =>
      sortBoardResultsDescending(data.boardResults || []).map((r) =>
        validateAndDeriveBoardResult(r)
      ),
    [data.boardResults]
  );

  // Extract unique passing years & groups for filtering
  const uniqueYears = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.passingYearBn) set.add(s.passingYearBn);
    });
    return Array.from(set);
  }, [students]);

  const uniqueGroups = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.groupBn) set.add(s.groupBn);
    });
    return Array.from(set);
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (selectedYear !== 'all' && s.passingYearBn !== selectedYear) return false;
      if (selectedGroup !== 'all' && s.groupBn !== selectedGroup) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${s.nameBn} ${s.nameEn || ''} ${s.achievementBn} ${s.currentInstitutionBn || ''} ${s.groupBn} ${s.passingYearBn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [students, selectedYear, selectedGroup, searchQuery]);

  const totalGpa5 = boardResults.reduce((acc, r) => acc + (Number(r.gpa5Count) || 0), 0);
  const totalPassed = boardResults.reduce((acc, r) => acc + (Number(r.passed) || 0), 0);
  const latestResult = boardResults[0];

  const showDesktopGridClass =
    viewMode === 'grid'
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5'
      : viewMode === 'list'
      ? 'hidden'
      : 'hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5';

  const showSmartListClass =
    viewMode === 'list'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
      : viewMode === 'grid'
      ? 'hidden'
      : 'md:hidden flex flex-col gap-2.5';

  return (
    <section className="py-8 md:py-12 bg-slate-50 min-h-[70vh]">
      <div className="max-w-7xl mx-auto px-4 space-y-8 md:space-y-10">
        {/* Top Hero & Board KPI Strip */}
        <div className="bg-[#004433] rounded-2xl p-6 sm:p-8 text-white border border-emerald-900">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-emerald-200 text-xs font-bold tracking-wider uppercase">
                <Trophy className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? 'একাডেমিক সাফল্য ও মেধার স্বীকৃতি'
                    : 'Academic Excellence & Merit Archive'}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {isBn
                  ? 'সকল কৃতি শিক্ষার্থীদের তালিকা'
                  : 'Complete List of Meritorious Students'}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                {isBn
                  ? `${data.profile.nameBn}-এর এসএসসি ও পাবলিক পরীক্ষায় জিপিএ ৫.০০, মেধাবৃত্তি এবং বিভিন্ন সহশিক্ষা ও অলিম্পিয়াডে কৃতিত্ব অর্জনকারী কৃতি শিক্ষার্থীদের পূর্ণাঙ্গ তালিকা।`
                  : `Complete directory of GPA 5.00 holders, board scholarship recipients, and academic champions of ${data.profile.nameEn}.`}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 shrink-0">
              <div className="bg-white/10 rounded-xl p-3 sm:p-3.5 border border-white/15 text-center">
                <Trophy className="w-4 h-4 text-emerald-200 mx-auto mb-1" />
                <span className="block text-lg sm:text-2xl font-bold text-white font-mono tabular-nums">
                  {isBn ? `${toBanglaDigits(students.length)} জন` : students.length}
                </span>
                <span className="text-[11px] text-emerald-100/80">কৃতি শিক্ষার্থী</span>
              </div>
              <div className="bg-white/10 rounded-xl p-3 sm:p-3.5 border border-white/15 text-center">
                <Award className="w-4 h-4 text-emerald-200 mx-auto mb-1" />
                <span className="block text-lg sm:text-2xl font-bold text-white font-mono tabular-nums">
                  {isBn ? `${toBanglaDigits(totalGpa5)} জন` : totalGpa5}
                </span>
                <span className="text-[11px] text-emerald-100/80">মোট জিপিএ ৫.০০</span>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3 sm:p-3.5 border border-white/15 text-center">
                <CheckCircle2 className="w-4 h-4 text-amber-300 mx-auto mb-1" />
                <span className="block text-lg sm:text-2xl font-extrabold text-white">
                  {latestResult ? latestResult.passRateBn : 'তথ্য নেই'}
                </span>
                <span className="text-[11px] text-slate-300">সর্বশেষ পাসের হার</span>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3 sm:p-3.5 border border-white/15 text-center">
                <GraduationCap className="w-4 h-4 text-emerald-300 mx-auto mb-1" />
                <span className="block text-lg sm:text-2xl font-extrabold text-emerald-200">
                  {isBn ? `${toBanglaDigits(totalPassed)} জন` : totalPassed}
                </span>
                <span className="text-[11px] text-slate-300">মোট উত্তীর্ণ</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter, Search & View Mode Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            {/* Year Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 mr-1">
                <Filter className="w-3.5 h-3.5 text-emerald-700" />
                <span>পাশের সন:</span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedYear('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  selectedYear === 'all'
                    ? 'bg-emerald-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                সকল সন ({toBanglaDigits(students.length)})
              </button>
              {uniqueYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-amber-500 text-slate-950 shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            {/* Group Select + Search Input + View Switcher */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none focus:border-emerald-700"
              >
                <option value="all">সকল বিভাগ</option>
                {uniqueGroups.map((grp) => (
                  <option key={grp} value={grp}>
                    {grp}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="শিক্ষার্থীর নাম বা কলেজ দিয়ে খুঁজুন..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-emerald-700"
                />
              </div>

              {/* Optional View Mode Toggle */}
              <div className="hidden sm:inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('responsive')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    viewMode === 'responsive'
                      ? 'bg-white text-emerald-950 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="স্মার্ট রেসপনসিভ (ডেস্কটপে ৪ কলাম, মোবাইলে স্মার্ট লিস্ট)"
                >
                  অটো
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-emerald-950 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="কার্ড গ্রিড ভিউ"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-emerald-950 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="স্মার্ট লিস্ট ভিউ"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Meritorious Students Showcase (Desktop 4-Col Grid + Mobile Large-Photo Smart List) */}
        {filteredStudents.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <Trophy className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">
              কোনো কৃতি শিক্ষার্থীর তথ্য পাওয়া যায়নি
            </h3>
            <p className="text-xs text-slate-500">
              অনুগ্রহ করে ফিল্টার পরিবর্তন করুন অথবা অন্য কোনো নাম দিয়ে অনুসন্ধান করুন।
            </p>
          </div>
        ) : (
          <>
            {/* DESKTOP 4-COLUMN CARD GRID */}
            <div className={showDesktopGridClass}>
              {filteredStudents.map((student, idx) => (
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
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3.5 border-b border-slate-100 text-[11px]">
                      <span className="inline-flex items-center gap-1 text-[#005A43] font-bold">
                        <Award className="w-3.5 h-3.5 text-[#005A43] shrink-0" />
                        <span>{student.gpaBn}</span>
                      </span>
                      <span className="font-mono font-semibold text-slate-500 shrink-0">
                        {student.passingYearBn}
                      </span>
                    </div>

                    <div className="relative w-20 h-20 mx-auto mb-3.5">
                      <div className="w-full h-full rounded-xl overflow-hidden border border-slate-200 bg-[#EDF5F2] flex items-center justify-center">
                        {isAuthenticPhotoUrl(student.photoUrl) ? (
                          <img
                            src={student.photoUrl}
                            alt={student.nameBn}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-bold text-[#005A43]">
                            {getInitials(student.nameBn)}
                          </span>
                        )}
                      </div>
                      <div
                        className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-md bg-[#005A43] text-white text-[10px] font-bold font-mono flex items-center justify-center border-2 border-white"
                        title={`ক্রম #${toBanglaDigits(idx + 1)}`}
                      >
                        {toBanglaDigits(idx + 1)}
                      </div>
                    </div>

                    <div className="text-center space-y-1">
                      <h3 className="font-bold text-sm lg:text-base text-slate-900 group-hover:text-emerald-900 transition-colors break-words leading-snug">
                        {isBn ? student.nameBn : student.nameEn || student.nameBn}
                      </h3>
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10.5px] font-semibold">
                          <GraduationCap className="w-3 h-3 text-emerald-700" />
                          <span>{student.groupBn}</span>
                        </span>
                      </div>
                      <p className="text-[11.5px] text-slate-600 line-clamp-2 leading-relaxed mt-1.5 text-center font-normal px-0.5 break-words">
                        {student.achievementBn}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 text-center">
                    {student.currentInstitutionBn ? (
                      <div className="inline-flex items-center justify-center gap-1.5 text-[11px] text-emerald-900 font-semibold max-w-full">
                        <School className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="break-words leading-snug">{student.currentInstitutionBn}</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-amber-800 font-semibold">
                        {student.examNameBn} · {student.passingYearBn}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* MOBILE / SMART LIST VIEW (Large Portrait + Compact Structured Details) */}
            <div className={showSmartListClass}>
              {filteredStudents.map((student, idx) => (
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
                  className="bg-white rounded-2xl border border-amber-200/85 hover:border-amber-400 active:border-amber-500 shadow-2xs p-2.5 sm:p-3 flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all"
                >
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

                  {/* Right Column Info */}
                  <div className="min-w-0 flex-1 py-0.5">
                    <div className="flex items-center flex-wrap gap-1.5 mb-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10.5px] font-extrabold leading-none">
                        ★ {student.gpaBn}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[10px] font-bold leading-none">
                        {student.passingYearBn}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 break-words">
                        • {student.groupBn}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm sm:text-base text-slate-900 break-words leading-snug">
                      {isBn ? student.nameBn : student.nameEn || student.nameBn}
                    </h3>

                    {student.currentInstitutionBn ? (
                      <div className="flex items-start gap-1 text-[11px] text-emerald-800 font-semibold mt-0.5">
                        <School className="w-3 h-3 text-emerald-700 shrink-0 mt-0.5" />
                        <span className="break-words leading-snug">{student.currentInstitutionBn}</span>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-600 break-words leading-snug mt-0.5">
                        {student.achievementBn}
                      </p>
                    )}
                  </div>

                  <div className="w-7 h-7 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200/60">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Board Exam Results Archive Table */}
        {boardResults.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gradient-to-r from-emerald-950 to-emerald-900 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300 shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg">
                    বোর্ড পরীক্ষার ফলাফল আর্কাইভ (SSC / দাখিল / সমমান)
                  </h3>
                  <p className="text-xs text-emerald-200">
                    কুমিল্লা মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড এবং ব্যানবেইস রেকর্ড অনুযায়ী বিগত বছরসমূহের ফলাফল
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold bg-amber-400 text-slate-950 px-3 py-1 rounded-full self-start sm:self-auto">
                মোট {toBanglaDigits(boardResults.length)}টি শিক্ষাবর্ষ
              </span>
            </div>

            <div className="smart-table-scroll">
              <table className="w-full min-w-[540px] text-[11px] sm:text-sm text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">পরীক্ষার সন</th>
                    <th className="py-3.5 px-4">পাবলিক পরীক্ষা</th>
                    <th className="py-3.5 px-4 text-center">মোট পরীক্ষার্থী</th>
                    <th className="py-3.5 px-4 text-center">মোট উত্তীর্ণ</th>
                    <th className="py-3.5 px-4 text-center">জিপিএ ৫.০০</th>
                    <th className="py-3.5 px-4 text-center">পাসের হার</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono">
                  {boardResults.map((r) => (
                    <tr key={r.id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{r.yearBn}</td>
                      <td className="py-3.5 px-4 font-sans font-semibold text-slate-700">
                        {r.examNameBn}
                      </td>
                      <td className="py-3.5 px-4 text-center text-slate-700">
                        {toBanglaDigits(r.totalExaminees)} জন
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-emerald-800">
                        {toBanglaDigits(r.passed)} জন
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs">
                          ★ {toBanglaDigits(r.gpa5Count)} জন
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-extrabold text-xs">
                          {r.passRateBn}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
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
            <div className="relative bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 text-white px-5 pt-5 pb-12">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-[11px] font-bold">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>কৃতি শিক্ষার্থী বিস্তারিত তথ্য</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="বন্ধ করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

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

                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold">
                    ★ {selectedStudent.gpaBn}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                    {selectedStudent.examNameBn} · {selectedStudent.passingYearBn}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-2">
                  {selectedStudent.nameBn}
                </h3>
                {selectedStudent.nameEn && (
                  <p className="text-xs text-slate-500 font-medium">{selectedStudent.nameEn}</p>
                )}
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    <span className="text-[10.5px] text-slate-500 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-emerald-700" />
                      <span>বিভাগ / শাখা</span>
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5">{selectedStudent.groupBn}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    <span className="text-[10.5px] text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-amber-600" />
                      <span>উত্তীর্ণের সন</span>
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {selectedStudent.passingYearBn} খ্রি.
                    </p>
                  </div>
                </div>

                {selectedStudent.currentInstitutionBn && (
                  <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200/80 flex items-center gap-2.5">
                    <School className="w-4 h-4 text-emerald-800 shrink-0" />
                    <div>
                      <span className="text-[10.5px] text-emerald-700 block font-medium">
                        বর্তমান অধ্যয়নরত প্রতিষ্ঠান
                      </span>
                      <p className="font-bold text-emerald-950">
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

              <div className="mt-5 text-right pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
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
