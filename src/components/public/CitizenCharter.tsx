import React, { useState, useMemo } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { CitizenCharterCategory } from '../../types/school';
import {
  ShieldAlert,
  Search,
  Printer,
  FileDown,
  MapPin,
  FileCheck,
  Clock,
  UserCheck,
  Users,
  BookOpen,
  Building2,
  Layers,
  LayoutList,
  Table2,
  FileText,
  CheckCircle2
} from 'lucide-react';

export const CHARTER_CATEGORIES: {
  id: CitizenCharterCategory;
  titleBn: string;
  titleEn: string;
}[] = [
  {
    id: 'admission_academic',
    titleBn: 'ভর্তি ও একাডেমিক কার্যক্রম',
    titleEn: 'Admission & Academic Activities'
  },
  {
    id: 'hr_management',
    titleBn: 'মানব সম্পদ ব্যবস্থাপনা',
    titleEn: 'Human Resource Management'
  },
  {
    id: 'managing_committee',
    titleBn: 'ম্যানেজিং কমিটি সংক্রান্ত',
    titleEn: 'Managing Committee Related'
  },
  {
    id: 'others',
    titleBn: 'অন্যান্য',
    titleEn: 'Others'
  }
];

function toBanglaNumber(n: number | string): string {
  const padded = String(n).padStart(2, '0');
  return padded.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

export const CitizenCharter: React.FC = () => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';

  const [selectedCategory, setSelectedCategory] = useState<'all' | CitizenCharterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileViewMode, setMobileViewMode] = useState<'cards' | 'table'>('cards');

  const services = data.citizenCharter || [];
  const cfg = data.charterConfig;

  const dynamicCategories = useMemo(
    () =>
      CHARTER_CATEGORIES.map((cat) => ({
        ...cat,
        titleBn: cfg?.categoryTitles?.[cat.id] || cat.titleBn
      })),
    [cfg]
  );

  const filteredServices = useMemo(() => {
    return services.filter((item) => {
      const catMatch =
        selectedCategory === 'all' || (item.category || 'admission_academic') === selectedCategory;
      if (!catMatch) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.serviceNameBn.toLowerCase().includes(q) ||
        (item.serviceNameEn || '').toLowerCase().includes(q) ||
        (item.locationBn || '').toLowerCase().includes(q) ||
        (item.documentsBn || '').toLowerCase().includes(q) ||
        (item.recipientBn || '').toLowerCase().includes(q) ||
        (item.processBn || '').toLowerCase().includes(q) ||
        (item.responsibleOfficerBn || '').toLowerCase().includes(q) ||
        (item.requiredTimeBn || '').toLowerCase().includes(q)
      );
    });
  }, [services, selectedCategory, searchQuery]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <section id="charter" className="bg-slate-100 py-5 sm:py-8 md:py-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        {/* Official Board-Style Header Banner (Dynamic from CMS profile & charterConfig) */}
        <div className="bg-gradient-to-b from-[#e8f4f8] via-[#f0f9ff] to-white rounded-t-2xl border-2 border-[#0b3b49] shadow-md overflow-hidden mb-0">
          <div className="p-4 sm:p-5 md:p-7 relative">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b-2 border-[#0b3b49]/15 pb-4 sm:pb-5">
              {/* School Emblem Left */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-white border-2 border-[#0b3b49] p-1.5 shadow-sm flex items-center justify-center shrink-0">
                {data.profile.logoUrl ? (
                  <img
                    src={data.profile.logoUrl}
                    alt={data.profile.nameBn}
                    className="w-full h-full object-contain rounded-full"
                  />
                ) : (
                  <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#0b3b49]" />
                )}
              </div>

              {/* Center Institution Title & Address */}
              <div className="text-center flex-1 min-w-0 w-full">
                <p className="text-[11px] sm:text-xs md:text-sm font-bold text-emerald-900 tracking-wide leading-snug px-1">
                  {isBn
                    ? cfg?.topSubtitleBn ||
                      'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার ও মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড অনুমোদিত'
                    : cfg?.topSubtitleEn ||
                      'Approved by Govt. of Bangladesh & Board of Intermediate and Secondary Education'}
                </p>
                <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold text-[#1a237e] mt-1 tracking-tight leading-tight">
                  {isBn ? data.profile.nameBn : data.profile.nameEn}
                </h1>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1">
                  {isBn
                    ? `ডাকঘর: ${data.profile.postOffice || 'গুণবতী'}, উপজেলা: ${data.profile.upazila}, জেলা: ${data.profile.district}।`
                    : `${data.profile.village}, ${data.profile.postOffice}, ${data.profile.upazila}, ${data.profile.district}`}
                </p>

                {/* Responsive Institution Meta Info Chips on Mobile / Inline on Desktop */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-x-3 sm:gap-y-1 mt-2.5 text-[11px] sm:text-xs font-bold text-slate-800">
                  <span className="bg-white/80 sm:bg-transparent px-2 py-0.5 sm:p-0 rounded border border-slate-200 sm:border-0">
                    স্থাপিত: {data.profile.estDate}
                  </span>
                  <span className="hidden sm:inline text-slate-400">•</span>
                  <span className="bg-white/80 sm:bg-transparent px-2 py-0.5 sm:p-0 rounded border border-slate-200 sm:border-0">
                    EIIN: {data.profile.eiin}
                  </span>
                  <span className="hidden sm:inline text-slate-400">•</span>
                  <span className="bg-white/80 sm:bg-transparent px-2 py-0.5 sm:p-0 rounded border border-slate-200 sm:border-0">
                    বিদ্যালয় কোড: {data.profile.schoolCode}
                  </span>
                  <span className="hidden sm:inline text-slate-400">•</span>
                  <span className="bg-white/80 sm:bg-transparent px-2 py-0.5 sm:p-0 rounded border border-slate-200 sm:border-0">
                    মোবাইল: {data.profile.mobile}
                  </span>
                  <span className="hidden md:inline text-slate-400">•</span>
                  <span className="hidden md:inline">ই-মেইল: {data.profile.email}</span>
                </div>

                {/* Official Red/Gold "সিটিজেন চার্টার" Badge */}
                <div className="mt-3.5 sm:mt-4 inline-flex items-center justify-center max-w-full">
                  <div className="bg-gradient-to-r from-red-800 via-red-700 to-red-800 text-amber-300 border-2 border-amber-400 px-4 sm:px-8 py-1 sm:py-1.5 rounded-full shadow-md">
                    <span className="text-sm sm:text-lg md:text-xl font-extrabold tracking-wide drop-shadow-xs">
                      {isBn
                        ? cfg?.badgeTitleBn || 'সিটিজেন চার্টার (সেবা প্রদান প্রতিশ্রুতি)'
                        : cfg?.badgeTitleEn || 'CITIZEN CHARTER'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Quick Actions (Hidden in Print) */}
              <div className="grid grid-cols-2 sm:flex sm:flex-row md:flex-col items-center gap-2 w-full sm:w-auto shrink-0 print:hidden">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 bg-[#0b3b49] hover:bg-[#072630] text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{isBn ? 'চার্টার প্রিন্ট' : 'Print Charter'}</span>
                </button>
                {(cfg?.showPdfButton ?? true) && cfg?.pdfUrl && (
                  <a
                    href={cfg.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={cfg.pdfUrl.startsWith('data:') ? 'citizen-charter.pdf' : undefined}
                    className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 bg-white hover:bg-slate-50 text-[#0b3b49] border border-[#0b3b49]/30 text-xs font-bold rounded-lg shadow-2xs transition-colors"
                  >
                    <FileDown className="w-3.5 h-3.5 text-red-700 shrink-0" />
                    <span>{isBn ? cfg.pdfButtonLabelBn || 'মূল পিডিএফ (PDF)' : 'Official PDF'}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Filter, Search & Mobile View Switcher Bar (Hidden in Print) */}
            <div className="pt-3.5 sm:pt-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 print:hidden">
              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap no-scrollbar -mx-1 px-1">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    selectedCategory === 'all'
                      ? 'bg-[#0b3b49] text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isBn
                      ? `সকল সেবা (${toBanglaNumber(services.length)})`
                      : `All (${services.length})`}
                  </span>
                </button>
                {dynamicCategories.map((cat) => {
                  const count = services.filter(
                    (s) => (s.category || 'admission_academic') === cat.id
                  ).length;
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                        active
                          ? 'bg-[#0b3b49] text-white shadow-xs'
                          : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300'
                      }`}
                    >
                      {isBn
                        ? `${cat.titleBn} (${toBanglaNumber(count)})`
                        : `${cat.titleEn} (${count})`}
                    </button>
                  );
                })}
              </div>

              {/* Search Input + Mobile View Mode Switcher */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 lg:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isBn
                        ? 'সেবার নাম, কাগজপত্র বা শাখা খুঁজুন...'
                        : 'Search service, documents, officer...'
                    }
                    className="w-full pl-9 pr-3 py-2 sm:py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#0b3b49]"
                  />
                </div>

                {/* Mobile View Toggle (Card View vs 7-Column Table View) */}
                <div className="flex md:hidden items-center bg-slate-200/80 p-0.5 rounded-lg border border-slate-300 shrink-0">
                  <button
                    type="button"
                    onClick={() => setMobileViewMode('cards')}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      mobileViewMode === 'cards'
                        ? 'bg-[#0b3b49] text-white shadow-2xs'
                        : 'text-slate-700'
                    }`}
                    title="মোবাইল কার্ড ভিউ"
                  >
                    <LayoutList className="w-3.5 h-3.5" />
                    <span>কার্ড</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileViewMode('table')}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      mobileViewMode === 'table'
                        ? 'bg-[#0b3b49] text-white shadow-2xs'
                        : 'text-slate-700'
                    }`}
                    title="টেবিল ভিউ"
                  >
                    <Table2 className="w-3.5 h-3.5" />
                    <span>ছক</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* MOBILE RESPONSIVE PROFESSIONAL CARD VIEW (Default on < md screens)    */}
        {/* ===================================================================== */}
        <div
          className={`${
            mobileViewMode === 'cards' ? 'block md:hidden' : 'hidden'
          } print:hidden bg-white border-x-2 border-b-2 border-[#0b3b49] rounded-b-2xl shadow-md overflow-hidden mb-6`}
        >
          {dynamicCategories.map((category) => {
            const categoryServices = filteredServices.filter(
              (s) => (s.category || 'admission_academic') === category.id
            );
            if (categoryServices.length === 0) return null;

            return (
              <div key={category.id} className="border-b-2 border-[#0b3b49] last:border-b-0">
                {/* Category Header Bar */}
                <div className="bg-[#124e5e] text-white py-2.5 px-4 flex items-center justify-between border-b border-[#0b3b49]">
                  <span className="font-extrabold text-xs sm:text-sm tracking-wide">
                    {isBn ? category.titleBn : category.titleEn}
                  </span>
                  <span className="bg-white/15 text-amber-300 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                    {isBn
                      ? `${toBanglaNumber(categoryServices.length)}টি সেবা`
                      : `${categoryServices.length} Services`}
                  </span>
                </div>

                {/* Mobile Cards for Each Service */}
                <div className="divide-y-2 divide-slate-200 p-3 space-y-3 bg-slate-50/70">
                  {categoryServices.map((item) => {
                    const docLines = (item.documentsBn || '')
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);

                    return (
                      <div
                        key={item.id || `cc-mob-${item.sl}`}
                        className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden"
                      >
                        {/* Top Bar: SL Badge + Service Name + Fee */}
                        <div className="bg-[#0b3b49]/5 px-3.5 py-3 border-b border-slate-200 flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#0b3b49] text-amber-300 font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                            {isBn ? toBanglaNumber(item.sl) : String(item.sl).padStart(2, '0')}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#124e5e]">
                              {isBn ? 'সেবার নাম' : 'Service'}
                            </div>
                            <h3 className="font-extrabold text-slate-900 text-sm leading-snug">
                              {isBn ? item.serviceNameBn : item.serviceNameEn || item.serviceNameBn}
                            </h3>
                            {item.feeBn && item.feeBn !== 'প্রযোজ্য নয়' && (
                              <span className="mt-1 inline-block text-[10px] font-bold bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded border border-emerald-200">
                                ফি: {item.feeBn}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card Body: All 7 Official Charter Fields Clearly Structured */}
                        <div className="p-3.5 space-y-3 text-xs">
                          {/* Location Highlight & Timeline */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="bg-amber-50/90 border border-amber-200/90 rounded-lg p-2.5">
                              <div className="text-[10px] font-bold text-amber-900 uppercase mb-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-red-700 shrink-0" />
                                <span>{isBn ? 'প্রাপ্তিস্থান' : 'Location'}</span>
                              </div>
                              <div className="inline-block bg-amber-300/90 text-slate-950 font-extrabold px-2 py-0.5 rounded text-xs">
                                {item.locationBn || 'অফিস কক্ষ'}
                              </div>
                            </div>

                            <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-lg p-2.5">
                              <div className="text-[10px] font-bold text-emerald-900 uppercase mb-1 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-emerald-700 shrink-0" />
                                <span>{isBn ? 'সময়সীমা' : 'Timeline'}</span>
                              </div>
                              <div className="font-extrabold text-emerald-950 leading-snug">
                                {item.requiredTimeBn}
                              </div>
                            </div>
                          </div>

                          {/* Required Documents */}
                          <div className="bg-slate-50 rounded-lg border border-slate-200/80 p-2.5">
                            <div className="text-[11px] font-extrabold text-[#0b3b49] mb-1.5 flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 text-[#0b3b49] shrink-0" />
                              <span>
                                {isBn ? 'প্রয়োজনীয় কাগজপত্র:' : 'Required Documents:'}
                              </span>
                            </div>
                            {docLines.length > 0 ? (
                              <ul className="space-y-1 text-slate-700 font-medium pl-1">
                                {docLines.map((line, lIdx) => (
                                  <li key={lIdx} className="flex items-start gap-1.5 leading-snug">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                                    <span>{line}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-slate-600 font-medium">{item.documentsBn}</p>
                            )}
                          </div>

                          {/* Service Procedure */}
                          <div className="bg-slate-50 rounded-lg border border-slate-200/80 p-2.5">
                            <div className="text-[11px] font-extrabold text-[#0b3b49] mb-1 flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-[#0b3b49] shrink-0" />
                              <span>
                                {isBn ? 'সেবা প্রাপ্তির পদ্ধতি:' : 'Service Procedure:'}
                              </span>
                            </div>
                            <p className="text-slate-800 font-medium leading-relaxed">
                              {item.processBn}
                            </p>
                          </div>

                          {/* Recipient & Responsible Officer */}
                          <div className="grid grid-cols-2 gap-2 pt-0.5">
                            <div className="bg-slate-50 rounded-lg border border-slate-200/80 p-2">
                              <div className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                                <Users className="w-3 h-3 text-slate-500 shrink-0" />
                                <span>{isBn ? 'সেবা গ্রহীতা' : 'Recipient'}</span>
                              </div>
                              <div className="font-bold text-slate-900 mt-0.5 leading-snug">
                                {item.recipientBn || 'শিক্ষার্থী ও অভিভাবক'}
                              </div>
                            </div>

                            <div className="bg-[#0b3b49]/5 rounded-lg border border-[#0b3b49]/20 p-2">
                              <div className="text-[10px] font-bold text-[#124e5e] flex items-center gap-1">
                                <UserCheck className="w-3 h-3 text-[#0b3b49] shrink-0" />
                                <span>{isBn ? 'সেবা প্রদানকারী' : 'Provider'}</span>
                              </div>
                              <div className="font-extrabold text-[#0b3b49] mt-0.5 leading-snug">
                                {item.responsibleOfficerBn}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredServices.length === 0 && (
            <div className="py-12 px-4 text-center text-slate-500">
              <FileCheck className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="font-bold text-sm text-slate-700">
                {isBn
                  ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো সেবা পাওয়া যায়নি।'
                  : 'No services matched your search criteria.'}
              </p>
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* OFFICIAL 7-COLUMN TABLE (Desktop Default + Print + Mobile Table Mode) */}
        {/* ===================================================================== */}
        <div
          className={`${
            mobileViewMode === 'table' ? 'block' : 'hidden md:block'
          } print:block bg-white border-x-2 border-b-2 border-[#0b3b49] rounded-b-2xl shadow-md overflow-hidden mb-8`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-[#0b3b49] text-white font-bold text-center border-b-2 border-[#072630]">
                  <th className="py-3.5 px-2.5 border-r border-white/20 w-14">
                    {isBn ? 'ক্র. নং.' : 'SL'}
                  </th>
                  <th className="py-3.5 px-3 border-r border-white/20 w-44">
                    {isBn ? 'সেবাসমূহ' : 'Services'}
                  </th>
                  <th className="py-3.5 px-3 border-r border-white/20 min-w-[230px]">
                    {isBn
                      ? 'প্রাপ্তিস্থান ও প্রয়োজনীয় কাগজপত্র'
                      : 'Location & Required Documents'}
                  </th>
                  <th className="py-3.5 px-3 border-r border-white/20 w-36">
                    {isBn ? 'সেবা গ্রহীতা' : 'Service Recipient'}
                  </th>
                  <th className="py-3.5 px-3 border-r border-white/20 min-w-[220px]">
                    {isBn ? 'সেবা প্রাপ্তির পদ্ধতি' : 'Service Procedure'}
                  </th>
                  <th className="py-3.5 px-3 border-r border-white/20 w-40">
                    {isBn ? 'সেবা প্রদানকারী' : 'Service Provider'}
                  </th>
                  <th className="py-3.5 px-3 w-44">
                    {isBn ? 'সময়সীমা' : 'Timeline'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {dynamicCategories.map((category) => {
                  const categoryServices = filteredServices.filter(
                    (s) => (s.category || 'admission_academic') === category.id
                  );
                  if (categoryServices.length === 0) return null;

                  return (
                    <React.Fragment key={category.id}>
                      {/* Category Section Divider Bar */}
                      <tr className="bg-[#124e5e] text-white">
                        <td
                          colSpan={7}
                          className="py-2.5 px-4 text-center font-extrabold text-sm tracking-wide border-y border-[#0b3b49]"
                        >
                          {isBn ? category.titleBn : category.titleEn}
                        </td>
                      </tr>

                      {/* Rows for this category */}
                      {categoryServices.map((item, idx) => {
                        const docLines = (item.documentsBn || '')
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean);

                        return (
                          <tr
                            key={item.id || `cc-${item.sl}`}
                            className={`border-b border-slate-300 transition-colors ${
                              idx % 2 === 0 ? 'bg-white' : 'bg-[#f4f9fb]'
                            } hover:bg-amber-50/50`}
                          >
                            {/* 1. ক্র. নং. */}
                            <td className="py-3 px-2.5 text-center font-extrabold text-slate-800 border-r border-slate-300 align-middle text-sm">
                              {isBn ? toBanglaNumber(item.sl) : String(item.sl).padStart(2, '0')}
                            </td>

                            {/* 2. সেবাসমূহ */}
                            <td className="py-3 px-3 font-bold text-slate-900 border-r border-slate-300 align-middle leading-relaxed">
                              <div>
                                {isBn ? item.serviceNameBn : item.serviceNameEn || item.serviceNameBn}
                              </div>
                              {item.feeBn && item.feeBn !== 'প্রযোজ্য নয়' && (
                                <div className="mt-1 inline-block text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                  ফি: {item.feeBn}
                                </div>
                              )}
                            </td>

                            {/* 3. প্রাপ্তিস্থান ও প্রয়োজনীয় কাগজপত্র */}
                            <td className="py-3 px-3 border-r border-slate-300 align-middle leading-relaxed">
                              {item.locationBn && (
                                <div className="mb-1.5">
                                  <span className="inline-flex items-center gap-1 bg-amber-300/90 text-slate-950 font-extrabold px-2 py-0.5 rounded-xs text-[11px] shadow-2xs">
                                    <MapPin className="w-3 h-3 text-red-800 shrink-0" />
                                    <span>{item.locationBn}</span>
                                  </span>
                                </div>
                              )}
                              {docLines.length > 0 ? (
                                <ul className="space-y-0.5 text-slate-700 font-medium">
                                  {docLines.map((line, lIdx) => (
                                    <li key={lIdx} className="leading-snug">
                                      {line}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="text-slate-600">{item.documentsBn}</span>
                              )}
                            </td>

                            {/* 4. সেবা গ্রহীতা */}
                            <td className="py-3 px-3 text-center font-semibold text-slate-800 border-r border-slate-300 align-middle leading-relaxed">
                              {item.recipientBn || 'শিক্ষার্থী ও অভিভাবক'}
                            </td>

                            {/* 5. সেবা প্রাপ্তির পদ্ধতি */}
                            <td className="py-3 px-3 text-slate-800 font-medium border-r border-slate-300 align-middle leading-relaxed">
                              {item.processBn}
                            </td>

                            {/* 6. সেবা প্রদানকারী */}
                            <td className="py-3 px-3 text-center font-bold text-[#0b3b49] border-r border-slate-300 align-middle leading-relaxed">
                              {item.responsibleOfficerBn}
                            </td>

                            {/* 7. সময়সীমা */}
                            <td className="py-3 px-3 text-center font-semibold text-emerald-950 align-middle leading-relaxed">
                              {item.requiredTimeBn}
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}

                {filteredServices.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      <FileCheck className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="font-bold text-sm text-slate-700">
                        {isBn
                          ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো সেবা পাওয়া যায়নি।'
                          : 'No services matched your search criteria.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* GRS & RTI Box (Dynamic from charterConfig) */}
        {(cfg?.showGrsBox ?? true) && (
          <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  {isBn
                    ? cfg?.grsTitleBn || 'অভিযোগ প্রতিকার ব্যবস্থা (GRS) ও তথ্য অধিকার (RTI) সেল'
                    : 'Grievance Redress System (GRS) & Right to Information'}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {isBn
                    ? cfg?.grsDescriptionBn ||
                      `সিটিজেন চার্টারে বর্ণিত যেকোনো সেবা নির্ধারিত সময়ে না পেলে বা কোনো অভিযোগ থাকলে সরাসরি প্রধান শিক্ষক (${data.profile.headNameBn}, মোবাইল: ${data.profile.mobile}) অথবা অভিযোগ নিষ্পত্তি কর্মকর্তার সাথে যোগাযোগ করুন।`
                    : 'For any service delay or RTI inquiry, please contact the Headmaster or designated Grievance Officer directly.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
              <a
                href="/contact/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/contact/');
                }}
                className="w-full md:w-auto text-center px-4 py-2.5 md:py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs rounded-lg shadow-2xs transition-colors"
              >
                {isBn ? cfg?.grsButtonTextBn || 'অভিযোগ বা তথ্য আবেদন' : 'File Inquiry'}
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
