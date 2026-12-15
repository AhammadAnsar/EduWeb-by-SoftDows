import React, { useState } from 'react';
import { FormerTeacher, SchoolProfile } from '../../types/school';
import {
  ArrowLeft,
  Search,
  Award,
  BookOpen,
  Calendar,
  Heart,
  GraduationCap,
  Users
} from 'lucide-react';
import { isAuthenticPhotoUrl, getInitials } from '../../utils/publicMediaHelper';

interface FormerTeachersPageProps {
  formerTeachers: FormerTeacher[];
  profile: SchoolProfile;
  onBack: () => void;
  language: 'bn' | 'en';
}

const toBnDigits = (num: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

export const FormerTeachersPage: React.FC<FormerTeachersPageProps> = ({
  formerTeachers,
  profile,
  onBack,
  language
}) => {
  const isBn = language === 'bn';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'retired' | 'transferred' | 'late'>('all');

  const filteredTeachers = formerTeachers.filter((t) => {
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'retired' && t.statusBn === 'অবসরপ্রাপ্ত') ||
      (statusFilter === 'transferred' && t.statusBn === 'বদলিকৃত') ||
      (statusFilter === 'late' && t.statusBn.includes('প্রয়াত'));

    const query = search.toLowerCase().trim();
    const matchesSearch =
      !query ||
      t.nameBn.toLowerCase().includes(query) ||
      t.nameEn.toLowerCase().includes(query) ||
      t.designationBn.toLowerCase().includes(query) ||
      t.subjectBn.toLowerCase().includes(query) ||
      t.tenureBn.includes(query);

    return matchesStatus && matchesSearch;
  });

  const retiredCount = formerTeachers.filter((t) => t.statusBn === 'অবসরপ্রাপ্ত').length;
  const lateCount = formerTeachers.filter((t) => t.statusBn.includes('প্রয়াত')).length;
  const transferredCount = formerTeachers.filter((t) => t.statusBn === 'বদলিকৃত').length;

  return (
    <div className="bg-slate-50 min-h-screen py-8 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        {/* Top Navigation & Back Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-800" />
            <span>বর্তমান কর্মরত জনবল তালিকায় ফিরে যান</span>
          </button>

          <div className="text-xs text-slate-500 font-mono">
            <span>{profile.nameBn} স্মৃতিস্মারক সেল{profile.eiin ? ` · EIIN: ${profile.eiin}` : ''}</span>
          </div>
        </div>

        {/* Tribute Hero Header Banner */}
        <div className="rounded-2xl bg-[#004433] text-white p-8 md:p-10 border border-emerald-900">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 text-emerald-200 text-xs font-bold uppercase tracking-wider">
              <Heart className="w-3.5 h-3.5 text-emerald-300" />
              <span>শ্রদ্ধা ও স্মৃতিকথা</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              সাবেক ও অবসরপ্রাপ্ত শিক্ষকগণের তালিকা
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {profile.estDate ? `${profile.estDate} সালে ` : ''}{profile.nameBn} প্রতিষ্ঠার পর থেকে যে সকল সম্মানিত শিক্ষকমণ্ডলী তাঁদের মেধা, শ্রম ও আন্তরিক পাঠদানের মাধ্যমে শিক্ষার আলো ছড়িয়েছেন, হাজারো শিক্ষার্থীকে সুনাগরিক হিসেবে গড়ে তুলে অবসর গ্রহণ করেছেন কিংবা প্রয়াত হয়েছেন—তাঁদের আজীবন অবদান ও স্মৃতির প্রতি আমাদের বিনম্র শ্রদ্ধা।
            </p>

            {/* Quick Stat Strip */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-amber-200">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4 text-amber-400" />
                <span>মোট সাবেক শিক্ষক: {toBnDigits(formerTeachers.length)} জন</span>
              </span>
              <span>·</span>
              <span>অবসরপ্রাপ্ত: {toBnDigits(retiredCount)} জন</span>
              <span>·</span>
              <span>বদলিকৃত: {toBnDigits(transferredCount)} জন</span>
              <span>·</span>
              <span>স্মৃতিতে অমর: {toBnDigits(lateCount)} জন</span>
            </div>
          </div>
        </div>

        {/* Filter and Search Toolbar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Segmented Filter */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-950 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              সকল সাবেক শিক্ষক ({toBnDigits(formerTeachers.length)})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('retired')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'retired'
                  ? 'bg-white text-slate-950 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              অবসরপ্রাপ্ত ({toBnDigits(retiredCount)})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('transferred')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'transferred'
                  ? 'bg-white text-slate-950 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বদলিকৃত ({toBnDigits(transferredCount)})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('late')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'late'
                  ? 'bg-white text-slate-950 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              স্মৃতিতে অমর ({toBnDigits(lateCount)})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="নাম, পদবি বা সাল দিয়ে খুঁজুন..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>
        </div>

        {/* Former Teachers Commemorative Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map((teacher) => {
            const isLate = teacher.statusBn.includes('প্রয়াত');
            const isRetired = teacher.statusBn === 'অবসরপ্রাপ্ত';

            return (
              <div
                key={teacher.id}
                className={`bg-white rounded-2xl border overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between ${
                  isLate
                    ? 'border-rose-200 hover:border-rose-300'
                    : isRetired
                    ? 'border-emerald-200 hover:border-emerald-300'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  {/* Top Tenure Header Banner */}
                  <div
                    className={`px-4 py-2.5 flex items-center justify-between text-xs font-bold ${
                      isLate
                        ? 'bg-gradient-to-r from-rose-950 to-slate-900 text-rose-200'
                        : isRetired
                        ? 'bg-gradient-to-r from-emerald-950 to-slate-900 text-emerald-200'
                        : 'bg-gradient-to-r from-slate-900 to-teal-950 text-teal-200'
                    }`}
                  >
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      <span>কার্যকাল: {teacher.tenureBn}</span>
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        isLate
                          ? 'bg-rose-500 text-white'
                          : isRetired
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-teal-500 text-slate-950'
                      }`}
                    >
                      {teacher.statusBn}
                    </span>
                  </div>

                  {/* Body: Photo & Identity */}
                  <div className="p-5 space-y-4">
                    <div className="flex items-start gap-4">
                      {isAuthenticPhotoUrl(teacher.photoUrl) ? (
                        <img
                          src={teacher.photoUrl}
                          alt={teacher.nameBn}
                          className="w-18 h-20 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                        />
                      ) : (
                        <div className="w-18 h-20 rounded-xl border border-slate-200 bg-[#EDF5F2] text-[#005A43] flex items-center justify-center font-bold text-lg shrink-0">
                          {getInitials(teacher.nameBn)}
                        </div>
                      )}
                      <div className="space-y-1">
                        <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                          {teacher.nameBn}
                        </h3>
                        <p className="text-[11px] font-semibold text-slate-500 font-mono uppercase tracking-wider">
                          {teacher.nameEn}
                        </p>
                        <p className="text-xs font-bold text-emerald-800">
                          {teacher.designationBn}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          বিষয়: <span className="font-semibold text-slate-800">{teacher.subjectBn}</span>
                        </p>
                      </div>
                    </div>

                    {/* Metadata & Memory Note */}
                    <div className="space-y-2 text-xs pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="flex items-center gap-1 text-slate-400">
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>যোগ্যতা:</span>
                        </span>
                        <span className="font-bold text-slate-800">{teacher.qualificationBn}</span>
                      </div>

                      {teacher.memoryNoteBn && (
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[11px] text-slate-700 leading-relaxed italic">
                          "{teacher.memoryNoteBn}"
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono">{profile.nameBn}</span>
                  <span className="text-emerald-800 font-semibold">{teacher.lastContactBn}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
