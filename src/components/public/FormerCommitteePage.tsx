import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { FormerCommitteeMember } from '../../types/school';
import {
  History,
  Award,
  Users,
  ChevronRight,
  Home,
  ArrowLeft,
  Printer,
  Search,
  UserCheck
} from 'lucide-react';

const toBanglaDigits = (num: number | string | undefined | null): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const FormerCommitteePage: React.FC = () => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';

  const formerList: FormerCommitteeMember[] = data.formerCommittee || [];
  const [activeTab, setActiveTab] = useState<'chairman' | 'member'>('chairman');
  const [searchQuery, setSearchQuery] = useState('');

  const formerChairmen = formerList.filter((m) => m.category === 'chairman');
  const formerMembers = formerList.filter((m) => m.category === 'member');

  const currentList = activeTab === 'chairman' ? formerChairmen : formerMembers;

  const filteredList = currentList.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.nameBn.toLowerCase().includes(q) ||
      m.nameEn.toLowerCase().includes(q) ||
      m.tenureBn.toLowerCase().includes(q) ||
      m.contributionBn.toLowerCase().includes(q) ||
      (m.occupationBn && m.occupationBn.toLowerCase().includes(q))
    );
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* ========================================================= */}
      {/* 1. HERITAGE HERO BANNER                                   */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white py-10 border-b-4 border-amber-500">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="former-pattern" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M24 0 L48 24 L24 48 L0 24 Z" fill="none" stroke="#f59e0b" strokeWidth="0.8" />
                <circle cx="24" cy="24" r="3" fill="#10b981" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#former-pattern)" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10 mb-6 text-xs text-emerald-200">
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateTo('/')}
                className="hover:text-amber-300 flex items-center gap-1 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{isBn ? 'প্রচ্ছদ' : 'Home'}</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
              <button
                onClick={() => navigateTo('/committee/')}
                className="hover:text-amber-300 cursor-pointer"
              >
                <span>{isBn ? 'পরিচালনা পর্ষদ' : 'Managing Committee'}</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
              <span className="text-amber-400 font-bold">
                {isBn ? 'সাবেক পরিচালনা পর্ষদ' : 'Former Committee'}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-amber-400" />
                <span>{isBn ? 'তালিকা প্রিন্ট' : 'Print'}</span>
              </button>

              <button
                onClick={() => navigateTo('/committee/')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'বর্তমান কমিটি' : 'Current Committee'}</span>
              </button>
            </div>
          </div>

          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              {isBn
                ? `ঐতিহাসিক স্মরণিকা ও নেতৃত্ব (${toBanglaDigits((data.profile.estDate || '1993').split('-')[0])}–বর্তমান)`
                : 'Heritage & Former Leadership'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-serif leading-tight">
              {isBn ? 'সাবেক সভাপতি ও পরিচালনা পর্ষদ সদস্যবৃন্দ' : 'Former Chairpersons & Committee Members'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {isBn
                ? `${toBanglaDigits((data.profile.estDate || '1993').split('-')[0])} সালে প্রতিষ্ঠার পর থেকে ${data.profile.nameBn}-এর শিক্ষা বিস্তার ও অবকাঠামো বিনির্মাণে যেসকল শ্রদ্ধেয় ব্যক্তিত্ব ঐতিহাসিক ভূমিকা রেখেছেন তাঁদের তালিকা।`
                : `Honoring the former chairpersons and committee representatives who shaped the legacy of ${data.profile.nameEn}.`}
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. DEDICATED TABS & SEARCH CONTROLS                       */}
      {/* ========================================================= */}
      <section className="py-6 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-xl">
              <button
                onClick={() => setActiveTab('chairman')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'chairman'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>{isBn ? 'সাবেক সভাপতিবৃন্দ' : 'Former Chairpersons'} ({toBanglaDigits(formerChairmen.length)})</span>
              </button>

              <button
                onClick={() => setActiveTab('member')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'member'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{isBn ? 'সাবেক সদস্যবৃন্দ' : 'Former Members'} ({toBanglaDigits(formerMembers.length)})</span>
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBn ? 'নাম বা সাল দিয়ে খুঁজুন...' : 'Search by name or year...'}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. MINIMAL ATTRACTIVE LIST DIRECTORY                      */}
      {/* ========================================================= */}
      <section className="py-10 bg-slate-50">
        <div className="max-w-5xl mx-auto px-4">
          {filteredList.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
              <History className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">কোনো তথ্য পাওয়া যায়নি</p>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-emerald-800 font-bold hover:underline cursor-pointer"
              >
                অনুসন্ধান রিসেট করুন
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredList.map((member, index) => {
                const isChairman = member.category === 'chairman';
                return (
                  <div
                    key={member.id}
                    className="relative bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-500 p-4 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 overflow-hidden"
                  >
                    {/* Subtle Vector Accent Strip */}
                    <div
                      className={`hidden sm:block w-1.5 self-stretch rounded-full shrink-0 ${
                        isChairman ? 'bg-amber-500' : 'bg-emerald-700'
                      }`}
                    />

                    {/* Framed Large Photo */}
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="relative shrink-0">
                        <div
                          className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-1 shadow-sm ${
                            isChairman
                              ? 'bg-gradient-to-tr from-amber-500 via-amber-300 to-emerald-800'
                              : 'bg-gradient-to-tr from-emerald-800 via-emerald-500 to-amber-400'
                          }`}
                        >
                          {member.photoUrl ? (
                            <img
                              src={member.photoUrl}
                              alt={member.nameBn}
                              className="w-full h-full rounded-[14px] object-cover bg-white border border-white"
                            />
                          ) : (
                            <div className="w-full h-full rounded-[14px] bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold text-2xl">
                              <UserCheck className="w-9 h-9 text-emerald-800" />
                            </div>
                          )}
                        </div>
                        <span className="absolute -bottom-1.5 -right-1.5 bg-slate-900 text-amber-400 font-bold text-[10px] px-2 py-0.5 rounded-md shadow">
                          #{toBanglaDigits(index + 1)}
                        </span>
                      </div>

                      {/* Mobile Title View */}
                      <div className="sm:hidden flex-1 min-w-0">
                        <p className="text-xs font-bold text-emerald-800">
                          {member.roleBn} · <span className="font-mono text-amber-700">{member.tenureBn}</span>
                        </p>
                        <h3 className="text-xl font-extrabold text-slate-900 font-serif leading-snug mt-0.5">
                          {member.nameBn}
                        </h3>
                        {member.occupationBn && (
                          <p className="text-xs text-slate-500 mt-0.5">{member.occupationBn}</p>
                        )}
                      </div>
                    </div>

                    {/* Desktop & Content Body */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="hidden sm:flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-emerald-800">
                            {member.roleBn}
                            {member.statusBn ? ` · ${member.statusBn}` : ''}
                          </p>
                          <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 font-serif leading-snug mt-0.5">
                            {member.nameBn}
                          </h3>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs text-slate-400 block">কার্যকাল</span>
                          <span className="text-base font-bold font-mono text-emerald-900">
                            {member.tenureBn}
                          </span>
                        </div>
                      </div>

                      {member.occupationBn && (
                        <p className="hidden sm:block text-xs text-slate-500">
                          {member.occupationBn}
                          {member.qualificationBn ? ` · ${member.qualificationBn}` : ''}
                        </p>
                      )}

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1 border-t border-slate-100">
                        {member.contributionBn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. PRINTABLE FORMER ROSTER (Visible on Print)             */}
      {/* ========================================================= */}
      <div className="hidden print:block fixed inset-0 bg-white p-8 z-50 text-slate-900 font-serif">
        <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
          <h1 className="text-2xl font-black">{data.profile.nameBn}</h1>
          <p className="text-xs text-slate-600">
            ডাকঘর: {data.profile.postOffice}, উপজেলা: {data.profile.upazila}, জেলা: {data.profile.district}
          </p>
          <div className="mt-2 inline-block px-4 py-1 bg-slate-100 border border-slate-800 rounded font-bold text-sm">
            সাবেক সভাপতি ও পরিচালনা পর্ষদ সদস্যদের ঐতিহাসিক তালিকা ({toBanglaDigits((data.profile.estDate || '1993').split('-')[0])}–বর্তমান)
          </div>
        </div>

        <table className="w-full text-left border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-200">
              <th className="border border-slate-400 p-2 text-center w-10">#</th>
              <th className="border border-slate-400 p-2">সদস্যের নাম</th>
              <th className="border border-slate-400 p-2">কমিটিতে দায়িত্ব</th>
              <th className="border border-slate-400 p-2">কার্যকাল / মেয়াদ</th>
              <th className="border border-slate-400 p-2">অবদান ও বিবরণ</th>
            </tr>
          </thead>
          <tbody>
            {formerList.map((m, idx) => (
              <tr key={m.id} className="border border-slate-300">
                <td className="border border-slate-300 p-2 text-center font-bold">{toBanglaDigits(idx + 1)}</td>
                <td className="border border-slate-300 p-2 font-bold">{m.nameBn}</td>
                <td className="border border-slate-300 p-2">{m.roleBn}</td>
                <td className="border border-slate-300 p-2 font-mono">{m.tenureBn}</td>
                <td className="border border-slate-300 p-2">{m.contributionBn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
