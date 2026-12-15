import React, { useState, useEffect } from 'react';
import {
  CreateProjectPayload,
  InstitutionCategory,
  LayoutPresetId,
  ProjectThemePresetId
} from '../../types/project';
import {
  INSTITUTION_TEMPLATES,
  PROJECT_THEME_PRESETS
} from '../../data/projectTemplates';
import {
  X,
  Check,
  Building2,
  GraduationCap,
  BookOpen,
  Cpu,
  Baby,
  ArrowRight,
  ArrowLeft,
  Globe,
  Database
} from 'lucide-react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: CreateProjectPayload, openTarget: 'preview' | 'cms' | 'studio') => void;
  initialCategory?: InstitutionCategory;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreate,
  initialCategory = 'school'
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [category, setCategory] = useState<InstitutionCategory>(initialCategory);
  const [seedDemoData, setSeedDemoData] = useState<boolean>(false);

  const [nameBn, setNameBn] = useState<string>('আদর্শ মডেল উচ্চ বিদ্যালয়');
  const [nameEn, setNameEn] = useState<string>('Adarsha Model High School');
  const [slug, setSlug] = useState<string>('adarsha-model-school');
  const [eiin, setEiin] = useState<string>('105890');
  const [establishedYear, setEstablishedYear] = useState<string>('১৯৯৫');
  const [upazilaDistrictBn, setUpazilaDistrictBn] = useState<string>('সদর, কুমিল্লা');
  const [headNameBn, setHeadNameBn] = useState<string>('মোঃ আব্দুল করিম');
  const [headDesignationBn, setHeadDesignationBn] = useState<string>('প্রধান শিক্ষক');
  const [mobile, setMobile] = useState<string>('');
  const [email, setEmail] = useState<string>('info@adarshaschool.edu.bd');

  const [themePresetId, setThemePresetId] = useState<ProjectThemePresetId>('emerald_classic');
  const [layoutPreset, setLayoutPreset] = useState<LayoutPresetId>('classic_split');
  const [openAfterCreate, setOpenAfterCreate] = useState<'preview' | 'cms' | 'studio'>('cms');

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      handleSelectCategory(initialCategory);
    }
  }, [isOpen, initialCategory]);

  const handleSelectCategory = (cat: InstitutionCategory) => {
    setCategory(cat);
    const tpl = INSTITUTION_TEMPLATES.find((t) => t.id === cat) || INSTITUTION_TEMPLATES[0];
    setHeadDesignationBn(tpl.defaultHeadDesignationBn);
    setHeadNameBn(tpl.defaultHeadNameBn);
    setThemePresetId(tpl.defaultThemePresetId);

    const preset = PROJECT_THEME_PRESETS.find((p) => p.id === tpl.defaultThemePresetId);
    if (preset) {
      setLayoutPreset(preset.layoutPreset);
    }

    if (cat === 'school') {
      setNameBn('আদর্শ মডেল উচ্চ বিদ্যালয়');
      setNameEn('Adarsha Model High School');
      setSlug('adarsha-model-school');
    } else if (cat === 'college') {
      setNameBn('মহানগর সরকারি মডেল কলেজ');
      setNameEn('Mahanagar Govt. Model College');
      setSlug('mahanagar-model-college');
    } else if (cat === 'madrasah') {
      setNameBn('দারুল উলুম ইসলামিয়া ফাজিল মাদ্রাসা');
      setNameEn('Darul Uloom Islamia Fazil Madrasah');
      setSlug('darul-uloom-madrasah');
    } else if (cat === 'technical') {
      setNameBn('ন্যাশনাল পলিটেকনিক ও কারিগরি ইনস্টিটিউট');
      setNameEn('National Polytechnic & Technical Institute');
      setSlug('national-polytechnic');
    } else if (cat === 'kindergarten') {
      setNameBn('সানশাইন প্রাইমারি ও কিন্ডারগার্টেন একাডেমি');
      setNameEn('Sunshine Primary & Kindergarten Academy');
      setSlug('sunshine-kindergarten');
    }
  };

  const handleNameEnChange = (val: string) => {
    setNameEn(val);
    const autoSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 36);
    if (autoSlug) {
      setSlug(autoSlug);
      setEmail(`info@${autoSlug.replace(/-/g, '')}.edu.bd`);
    }
  };

  if (!isOpen) return null;

  const getCategoryIcon = (cat: InstitutionCategory) => {
    switch (cat) {
      case 'school':
        return <Building2 className="w-4 h-4" />;
      case 'college':
        return <GraduationCap className="w-4 h-4" />;
      case 'madrasah':
        return <BookOpen className="w-4 h-4" />;
      case 'technical':
        return <Cpu className="w-4 h-4" />;
      case 'kindergarten':
        return <Baby className="w-4 h-4" />;
    }
  };

  const selectedTemplate =
    INSTITUTION_TEMPLATES.find((t) => t.id === category) || INSTITUTION_TEMPLATES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBn.trim()) return;
    onCreate(
      {
        nameBn: nameBn.trim(),
        nameEn: nameEn.trim() || 'Educational Institution',
        slug: slug.trim() || `site-${Date.now()}`,
        category,
        eiin: eiin.trim() || '123456',
        establishedYear: establishedYear.trim() || '১৯৯৫',
        upazilaDistrictBn: upazilaDistrictBn.trim() || 'সদর, ঢাকা',
        headNameBn: headNameBn.trim() || selectedTemplate.defaultHeadNameBn,
        headDesignationBn: headDesignationBn.trim() || selectedTemplate.defaultHeadDesignationBn,
        mobile: mobile.trim(),
        email: email.trim(),
        themePresetId,
        layoutPreset,
        seedDemoData
      },
      openAfterCreate
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto">
      <div className="animate-workspace-modal bg-white dark:bg-[#111922] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Minimal Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <img
              src="/edusite-studio-icon.png"
              alt="EduSite Studio"
              className="w-7 h-7 rounded-lg object-contain shrink-0"
            />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">নতুন ওয়েবসাইট তৈরি</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Minimal Step Bar */}
        <div className="bg-slate-50 dark:bg-[#0d141c] px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
          {[
            { num: 1, title: 'টেমপ্লেট' },
            { num: 2, title: 'তথ্য' },
            { num: 3, title: 'থিম ও স্টাইল' }
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num as 1 | 2 | 3)}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#005A43] dark:bg-emerald-600 text-white border-[#005A43] dark:border-emerald-600'
                    : done
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-white dark:bg-[#151f2b] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="font-mono tabular-nums text-[11px]">
                  {done ? '✓' : `${s.num}.`}
                </span>
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Wizard Body */}
        <form onSubmit={handleSubmit} className="cms-editor-surface flex-1 overflow-y-auto p-5 space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {INSTITUTION_TEMPLATES.map((tpl) => {
                  const isSelected = category === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => handleSelectCategory(tpl.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/10'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          style={{ backgroundColor: tpl.accentColor }}
                          className="w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0 mt-0.5"
                        >
                          {getCategoryIcon(tpl.id)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {tpl.titleBn}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {tpl.defaultClassesSummaryBn}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                          isSelected
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Project Initial Data Mode Selection */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-slate-700">
                  প্রজেক্ট শুরুর ধরন নির্বাচন করুন:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSeedDemoData(false)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                      !seedDemoData
                        ? 'border-emerald-700 bg-emerald-50/40 ring-1 ring-emerald-700/15'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        খালি প্রজেক্ট (রেকমেন্ডেড)
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        নিজে ধাপে ধাপে তথ্য দিন; প্রতিটি মডিউলে ডেমো লোড বাটন থাকবে
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        !seedDemoData
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {!seedDemoData && <Check className="w-2.5 h-2.5" />}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSeedDemoData(true)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                      seedDemoData
                        ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/10'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <Database className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          পূর্ণাঙ্গ ডেমো ডাটা সহ
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          সকল মডিউল, ছবি, শিক্ষক ও নোটিশ আগে থেকেই লোড থাকবে
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        seedDemoData
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {seedDemoData && <Check className="w-2.5 h-2.5" />}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রতিষ্ঠানের নাম (বাংলা) *
                </label>
                <input
                  type="text"
                  required
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Institution Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={nameEn}
                  onChange={(e) => handleNameEnChange(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ওয়েব স্লাগ (Slug) *
                </label>
                <div className="flex items-center rounded-lg border border-slate-300 overflow-hidden">
                  <span className="bg-slate-100 text-slate-500 px-2 py-1.5 text-[11px] font-mono border-r border-slate-300">
                    /?site=
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) =>
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    EIIN
                  </label>
                  <input
                    type="text"
                    value={eiin}
                    onChange={(e) => setEiin(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    স্থাপিত সাল
                  </label>
                  <input
                    type="text"
                    value={establishedYear}
                    onChange={(e) => setEstablishedYear(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  উপজেলা ও জেলা
                </label>
                <input
                  type="text"
                  value={upazilaDistrictBn}
                  onChange={(e) => setUpazilaDistrictBn(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রধানের নাম ({headDesignationBn})
                </label>
                <input
                  type="text"
                  value={headNameBn}
                  onChange={(e) => setHeadNameBn(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মোবাইল নম্বর
                </label>
                <input
                  type="text"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  অফিসিয়াল ইমেইল
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  কালার থিম প্রিসেট
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PROJECT_THEME_PRESETS.map((preset) => {
                    const selected = themePresetId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => {
                          setThemePresetId(preset.id);
                          setLayoutPreset(preset.layoutPreset);
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          selected
                            ? 'border-slate-900 bg-slate-50'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center -space-x-1">
                            <span
                              style={{ backgroundColor: preset.theme.primaryColor }}
                              className="w-5 h-5 rounded-full border border-white"
                            />
                            <span
                              style={{ backgroundColor: preset.theme.accentColor }}
                              className="w-5 h-5 rounded-full border border-white"
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-900">{preset.nameBn}</span>
                        </div>
                        {selected && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  লেআউট মোড
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'classic_split' as LayoutPresetId, title: 'স্মার্ট ফিট' },
                    { id: 'immersive_banner' as LayoutPresetId, title: 'ওয়াইড ব্যানার' },
                    { id: 'academic_minimal' as LayoutPresetId, title: 'কম্প্যাক্ট' }
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setLayoutPreset(l.id)}
                      className={`py-2 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                        layoutPreset === l.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {l.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">তৈরির পর খুলুন:</span>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'studio' as const, label: 'স্টুডিও লিস্ট' },
                    { id: 'cms' as const, label: 'CMS এডিটর' },
                    { id: 'preview' as const, label: 'লাইভ সাইট' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOpenAfterCreate(opt.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                        openAfterCreate === opt.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>পেছনে</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                বাতিল
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3)}
                className="px-4 py-1.5 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>পরবর্তী</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>ওয়েবসাইট তৈরি করুন</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
