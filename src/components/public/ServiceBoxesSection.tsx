import React, { useMemo, useState } from 'react';
import { PageRoute, ServiceBoxItem } from '../../types/school';
import { useSchool } from '../../context/SchoolContext';
import {
  DEFAULT_EMERGENCY_HOTLINES,
  getPublishedEmergencyHotlines,
} from '../../data/emergencyHotlinesData';
import {
  Building2,
  GraduationCap,
  Users,
  BookOpen,
  FileDown,
  Users2,
  CheckCircle2,
  ArrowUpRight,
  PhoneCall,
  Siren,
  Search,
  X,
  FileText,
} from 'lucide-react';

interface ServiceBoxesSectionProps {
  onNavigate?: (page: PageRoute) => void;
}

// Re-export default constant for any legacy consumer while public UI reads strictly from CMS
export const NATIONAL_EMERGENCY_HOTLINES = DEFAULT_EMERGENCY_HOTLINES;

const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val).replace(/\d/g, (d) => bn[Number(d)]);
};

export const ServiceBoxesSection: React.FC<ServiceBoxesSectionProps> = ({ onNavigate }) => {
  const { data, navigateTo } = useSchool();
  const serviceBoxes = data.serviceBoxes || [];
  const [hotlineQuery, setHotlineQuery] = useState('');
  const [showAllHotlinesModal, setShowAllHotlinesModal] = useState(false);

  const publishedHotlines = useMemo(
    () => getPublishedEmergencyHotlines(data.emergencyHotlines),
    [data.emergencyHotlines]
  );

  const go = (page: PageRoute) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      navigateTo(page);
    }
  };

  const renderBoxIcon = (box: ServiceBoxItem) => {
    switch (box.iconType) {
      case 'students':
        return <Users className="w-5 h-5" />;
      case 'teachers':
        return <GraduationCap className="w-5 h-5" />;
      case 'downloads':
        return <FileDown className="w-5 h-5" />;
      case 'academic':
        return <BookOpen className="w-5 h-5" />;
      case 'committee':
        return <Users2 className="w-5 h-5" />;
      case 'facilities':
      default:
        return <Building2 className="w-5 h-5" />;
    }
  };

  if (serviceBoxes.length === 0 && publishedHotlines.length === 0) return null;

  const filteredHotlines = publishedHotlines.filter((item) => {
    const q = hotlineQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.numberBn.includes(q) ||
      item.dialCode.includes(q) ||
      item.titleBn.toLowerCase().includes(q)
    );
  });

  const serviceSec = data.sections.find((s) => s.id === 'service_boxes');
  const hasHotlines = publishedHotlines.length > 0;
  const posterHotlines = publishedHotlines.slice(0, 10);

  return (
    <section className="py-10 md:py-14 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        {/* Editorial Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#005A43]">
              {serviceSec?.badgeBn || 'প্রাতিষ্ঠানিক সেবা ও অফিশিয়াল ফরম'}
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1 tracking-tight">
              {serviceSec?.titleBn || `${data.profile.nameBn} — শিক্ষার্থী ও অভিভাবক সেবা`}
            </h2>
          </div>

          {/* Direct Official 5-Page Forms Entry Strip */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => go('/admission/form')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>ভর্তি ফরম (৫ পৃষ্ঠা PDF)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => go('/upobritti/form')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-[#EDF5F2] text-[#005A43] border border-[#005A43]/30 text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>উপবৃত্তি ফরম (HSP-MIS)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Asymmetric 8/4 Layout: Left = Service Directory | Right = Red-Green 2-Col National Portal Poster Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`${
              hasHotlines ? 'lg:col-span-8' : 'lg:col-span-12'
            } grid grid-cols-1 sm:grid-cols-2 gap-4`}
          >
            {serviceBoxes.map((box) => (
              <div
                key={box.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-[#005A43]/40 transition-colors overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => go(box.footerRoute || '/about/')}
                    className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#EDF5F2] text-[#005A43] flex items-center justify-center shrink-0">
                        {renderBoxIcon(box)}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                        {box.titleBn}
                      </h3>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>

                  <ul className="p-4 space-y-2">
                    {(box.links || []).map((item, lIdx) => (
                      <li key={item.id || lIdx}>
                        <button
                          type="button"
                          onClick={() => go(item.route || '/about/')}
                          className="text-xs sm:text-[13px] text-slate-700 hover:text-[#005A43] font-medium flex items-start gap-2 text-left transition-colors cursor-pointer w-full"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#005A43] shrink-0 mt-0.5" />
                          <span className="leading-snug hover:underline">{item.labelBn}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-200/80 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => go(box.footerRoute || '/about/')}
                    className="text-xs font-semibold text-[#005A43] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{box.footerBtnTextBn || 'বিস্তারিত দেখুন'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* RIGHT SIDEBAR (4 Cols): Red-Green 2-Column National Portal Poster Card (CMS Controlled) */}
          {hasHotlines && (
            <aside
              aria-label="জরুরি সেবা নম্বরসমূহ"
              className="lg:col-span-4 bg-white rounded-xl border-2 border-[#006A4E] overflow-hidden shadow-xs flex flex-col"
            >
              {/* Bangladesh National Portal Red-Green Poster Header */}
              <div className="border-t-4 border-[#C62828] bg-[#006A4E] text-white px-4 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#C62828] border-2 border-white flex items-center justify-center shrink-0">
                    <Siren className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base leading-tight text-white truncate">
                      {serviceSec?.secondaryTitleBn || 'জরুরি সেবা নম্বরসমূহ'}
                    </h3>
                    <p className="text-[11px] text-emerald-100 mt-0.5 truncate">
                      {serviceSec?.secondaryBadgeBn || 'জাতীয় জরুরি হেল্পলাইন • ট্যাপ করে কল করুন'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllHotlinesModal(true)}
                  className="px-2.5 py-1 rounded bg-[#C62828] hover:bg-[#B71C1C] text-white font-bold text-[11px] shrink-0 transition-colors cursor-pointer"
                >
                  সব ({toBnDigits(publishedHotlines.length)})
                </button>
              </div>

              {/* 2-Column Red-Green National Portal Numbered Poster Grid */}
              <div className="p-3 bg-[#F6FAF7] grid grid-cols-2 gap-2.5">
                {posterHotlines.map((item, idx) => {
                  const isRedTile = Boolean(item.urgent) || idx % 4 === 0 || idx % 4 === 3;
                  return (
                    <a
                      key={item.id}
                      href={`tel:${item.dialCode}`}
                      className={`group rounded-lg overflow-hidden border bg-white flex flex-col justify-between transition-colors ${
                        isRedTile
                          ? 'border-[#C62828]/40 hover:border-[#C62828]'
                          : 'border-[#006A4E]/40 hover:border-[#006A4E]'
                      }`}
                    >
                      <div
                        className={`px-2.5 py-1.5 flex items-center justify-between gap-1 text-white ${
                          isRedTile ? 'bg-[#C62828]' : 'bg-[#006A4E]'
                        }`}
                      >
                        <span className="font-mono font-extrabold text-base sm:text-lg leading-none tracking-tight tabular-nums">
                          {item.numberBn}
                        </span>
                        <PhoneCall className="w-3.5 h-3.5 opacity-90 shrink-0" />
                      </div>
                      <div className="px-2.5 py-2 flex-1 flex items-center">
                        <span className="text-[11px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#006A4E]">
                          {item.titleBn}
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>

              {/* Poster Card Footer */}
              <div className="px-4 py-2.5 bg-white border-t border-[#006A4E]/20 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-600">
                  মোট {toBnDigits(publishedHotlines.length)}টি প্রকাশিত নম্বর
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllHotlinesModal(true)}
                  className="text-xs font-bold text-[#C62828] hover:text-[#006A4E] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>সকল নম্বর দেখুন</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Full Searchable Red-Green National Portal Hotlines Modal */}
      {showAllHotlinesModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setShowAllHotlinesModal(false)}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden border-2 border-[#006A4E] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-t-4 border-[#C62828] bg-[#006A4E] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#C62828] border-2 border-white flex items-center justify-center shrink-0">
                  <Siren className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-base">
                    জরুরি সেবা নম্বরসমূহ ({toBnDigits(publishedHotlines.length)}টি)
                  </h3>
                  <p className="text-xs text-emerald-100">
                    যেকোনো নম্বরে ট্যাপ বা ক্লিক করে সরাসরি কল করুন
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAllHotlinesModal(false)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 bg-[#F6FAF7] border-b border-slate-200">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={hotlineQuery}
                  onChange={(e) => setHotlineQuery(e.target.value)}
                  placeholder="সেবার নাম বা নম্বর খুঁজুন (যেমন: ৯৯৯, ৩৩৩, স্বাস্থ্য)..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#006A4E]"
                />
              </div>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-[#F6FAF7]">
              {filteredHotlines.map((item, idx) => {
                const isRedTile = Boolean(item.urgent) || idx % 2 === 0;
                return (
                  <a
                    key={item.id}
                    href={`tel:${item.dialCode}`}
                    className={`rounded-lg overflow-hidden border bg-white flex flex-col justify-between transition-colors ${
                      isRedTile
                        ? 'border-[#C62828]/40 hover:border-[#C62828]'
                        : 'border-[#006A4E]/40 hover:border-[#006A4E]'
                    }`}
                  >
                    <div
                      className={`px-3 py-2 flex items-center justify-between text-white ${
                        isRedTile ? 'bg-[#C62828]' : 'bg-[#006A4E]'
                      }`}
                    >
                      <span className="font-mono font-extrabold text-lg leading-none tabular-nums">
                        {item.numberBn}
                      </span>
                      <PhoneCall className="w-4 h-4 shrink-0" />
                    </div>
                    <div className="p-3 text-xs font-bold text-slate-900 leading-snug">
                      {item.titleBn}
                    </div>
                  </a>
                );
              })}
              {filteredHotlines.length === 0 && (
                <div className="col-span-full py-8 text-center text-xs text-slate-500">
                  কোনো জরুরি সেবা নম্বর পাওয়া যায়নি।
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-white border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowAllHotlinesModal(false)}
                className="px-4 py-1.5 rounded-lg bg-[#006A4E] hover:bg-[#004d38] text-white text-xs font-semibold cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
