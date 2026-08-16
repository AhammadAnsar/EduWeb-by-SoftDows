/**
 * SoftDows EduWeb - Theme, Colors & Fonts Customizer CMS
 * Configures color palettes, primary/accent branding, Bengali typography/fonts, and border styles.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { ThemePreset, ThemeConfig } from '@/src/types';
import { RouterLink } from '@/src/lib/router/Router';
import {
  Palette,
  Check,
  Save,
  Sparkles,
  RefreshCw,
  Eye,
  Type,
  Layout,
  Settings,
  Sliders,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

const PRESETS: Array<{
  id: ThemePreset;
  nameBangla: string;
  nameEnglish: string;
  primary: string;
  secondary: string;
  accent: string;
  desc: string;
}> = [
  {
    id: 'classic-emerald',
    nameBangla: 'ঐতিহ্যবাহী ক্লাসিক এমারেল্ড (সবুজ)',
    nameEnglish: 'Classic Emerald (Green)',
    primary: '#047857',
    secondary: '#D97706',
    accent: '#1E3A8A',
    desc: 'Government & National Standard educational theme.',
  },
  {
    id: 'academic-navy',
    nameBangla: 'একাডেমিক নেভি ব্লু (নীল)',
    nameEnglish: 'Academic Navy (Blue)',
    primary: '#1E3A8A',
    secondary: '#0D9488',
    accent: '#B45309',
    desc: 'Modern, trustworthy, high-contrast academic atmosphere.',
  },
  {
    id: 'heritage-crimson',
    nameBangla: 'হেরিটেজ ক্রিমসন (মেরুন/লালচে)',
    nameEnglish: 'Heritage Crimson (Maroon)',
    primary: '#991B1B',
    secondary: '#D97706',
    accent: '#1F2937',
    desc: 'Prestigious historic colleges and cadet-style institutions.',
  },
  {
    id: 'modern-slate',
    nameBangla: 'মডার্ন স্লেট ও গ্রাফাইট',
    nameEnglish: 'Modern Slate & Graphite',
    primary: '#334155',
    secondary: '#2563EB',
    accent: '#059669',
    desc: 'Clean, contemporary technical institutes and polytechnics.',
  },
];

const FONTS = [
  {
    id: 'Noto Sans Bengali',
    name: 'Noto Sans Bengali',
    descBn: 'গুগল ফন্টের প্রমিত, সুস্পষ্ট এবং আন্তর্জাতিক মানসম্পন্ন বাংলা ফন্ট।',
    previewBn: 'শিক্ষা জাতীয় জীবনের আলোকবর্তিকা ও জাতির মেরুদণ্ড।',
  },
  {
    id: 'Hind Siliguri',
    name: 'Hind Siliguri',
    descBn: 'আধুনিক, আকর্ষণীয় এবং ডিজিটাল স্ক্রিনে অত্যন্ত পঠনযোগ্য ফন্ট।',
    previewBn: 'শিক্ষা জাতীয় জীবনের আলোকবর্তিকা ও জাতির মেরুদণ্ড।',
  },
  {
    id: 'Kalpurush',
    name: 'Kalpurush',
    descBn: 'ঐতিহ্যবাহী সংবাদপত্র ও প্রাতিষ্ঠানিক নথির জন্য সুপরিচিত ক্লাসিক ফন্ট।',
    previewBn: 'শিক্ষা জাতীয় জীবনের আলোকবর্তিকা ও জাতির মেরুদণ্ড।',
  },
];

export const ThemeStylerPage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();
  const { can } = useAuth();

  const currentTheme = institution.theme || {
    preset: 'classic-emerald',
    primaryColor: '#047857',
    secondaryColor: '#D97706',
    accentColor: '#1E3A8A',
    backgroundColor: '#F8FAFC',
    fontPrimary: 'Noto Sans Bengali',
    headerStyle: 'standard',
    footerStyle: 'four-column',
    borderRadius: 'lg',
  };

  const [selectedPreset, setSelectedPreset] = useState<ThemePreset>(currentTheme.preset || 'classic-emerald');
  const [primaryColor, setPrimaryColor] = useState(currentTheme.primaryColor || '#047857');
  const [secondaryColor, setSecondaryColor] = useState(currentTheme.secondaryColor || '#D97706');
  const [accentColor, setAccentColor] = useState(currentTheme.accentColor || '#1E3A8A');
  const [fontPrimary, setFontPrimary] = useState<'Noto Sans Bengali' | 'Hind Siliguri' | 'Kalpurush'>(
    (currentTheme.fontPrimary as any) || 'Noto Sans Bengali'
  );
  const [borderRadius, setBorderRadius] = useState<'sm' | 'md' | 'lg' | 'full'>(currentTheme.borderRadius || 'lg');

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSelectPreset = (preset: (typeof PRESETS)[0]) => {
    setSelectedPreset(preset.id);
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
    setAccentColor(preset.accent);
  };

  const handleSaveTheme = async () => {
    if (!can('theme.update')) return;
    try {
      setIsSaving(true);
      const newTheme: ThemeConfig = {
        preset: selectedPreset,
        primaryColor,
        secondaryColor,
        accentColor,
        backgroundColor: '#F8FAFC',
        fontPrimary,
        headerStyle: currentTheme.headerStyle || 'standard',
        footerStyle: currentTheme.footerStyle || 'four-column',
        borderRadius,
      };

      await updateSettings({ theme: newTheme });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Palette className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'থিম, কালার ও ফন্ট কাস্টমাইজার' : 'Theme, Colors & Fonts'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'আপনার প্রতিষ্ঠানের জন্য নান্দনিক রঙের থিম, বাংলা ফন্ট এবং কর্নার স্টাইল নির্বাচন করুন।'
              : 'Choose visual presets, brand colors, typography, and corner styling rules.'}
          </p>
        </div>

        {can('theme.update') && (
          <button
            type="button"
            onClick={handleSaveTheme}
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>
              {isSaving
                ? language === 'bn'
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : savedSuccess
                ? language === 'bn'
                  ? 'সংরক্ষিত!'
                  : 'Saved!'
                : language === 'bn'
                ? 'থিম সংরক্ষণ করুন'
                : 'Save Theme'}
            </span>
          </button>
        )}
      </div>

      {/* Website Settings Sub-Modules Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold">
        <RouterLink
          to="/admin/settings/general"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>{language === 'bn' ? 'সাধারণ সেটিংস' : 'General'}</span>
        </RouterLink>
        <RouterLink
          to="/admin/settings/header"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
        >
          <Layout className="w-3.5 h-3.5 text-emerald-600" />
          <span>{language === 'bn' ? 'হেডার সেটিংস' : 'Header Settings'}</span>
        </RouterLink>
        <RouterLink
          to="/admin/settings/footer"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
        >
          <Layout className="w-3.5 h-3.5 text-sky-600" />
          <span>{language === 'bn' ? 'ফুটার সেটিংস' : 'Footer Settings'}</span>
        </RouterLink>
        <RouterLink
          to="/admin/settings/theme"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white shadow-xs"
        >
          <Palette className="w-3.5 h-3.5 text-purple-400" />
          <span>{language === 'bn' ? 'থিম, কালার ও ফন্ট' : 'Theme & Fonts'}</span>
        </RouterLink>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{language === 'bn' ? 'থিম ও ফন্ট সেটিংস সফলভাবে সংরক্ষিত হয়েছে।' : 'Theme and font settings saved successfully.'}</span>
        </div>
      )}

      {/* Preset Cards */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span>{language === 'bn' ? 'প্রি-সেট থিম কালারসমূহ' : 'Curated Institution Color Presets'}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PRESETS.map((p) => {
            const isSelected = selectedPreset === p.id;
            return (
              <div
                key={p.id}
                onClick={() => handleSelectPreset(p)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected ? 'border-purple-600 bg-purple-50/30 shadow-xs' : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                    {language === 'bn' ? p.nameBangla : p.nameEnglish}
                  </h3>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 mb-3">{p.desc}</p>

                {/* Color Swatch row */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono">
                    <div className="w-6 h-6 rounded-md shadow-2xs border border-black/10" style={{ backgroundColor: p.primary }} />
                    <span>Primary</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono">
                    <div className="w-6 h-6 rounded-md shadow-2xs border border-black/10" style={{ backgroundColor: p.secondary }} />
                    <span>Gold/Secondary</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono">
                    <div className="w-6 h-6 rounded-md shadow-2xs border border-black/10" style={{ backgroundColor: p.accent }} />
                    <span>Accent</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Color Pickers */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
          <Palette className="w-4 h-4 text-emerald-600" />
          <span>{language === 'bn' ? 'কাস্টম কালার প্যালেট' : 'Custom Brand Colors'}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 block">Primary Brand Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-10 h-9 rounded-lg border border-slate-300 p-0.5 cursor-pointer"
              />
              <input
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 block">Secondary Accent Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="w-10 h-9 rounded-lg border border-slate-300 p-0.5 cursor-pointer"
              />
              <input
                type="text"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 block">Highlight / Dark Tone</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-10 h-9 rounded-lg border border-slate-300 p-0.5 cursor-pointer"
              />
              <input
                type="text"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Font & Typography Settings */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
          <Type className="w-4 h-4 text-sky-600" />
          <span>{language === 'bn' ? 'ফন্ট ও টাইপোগ্রাফি নির্বাচন' : 'Font & Typography'}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {FONTS.map((f) => {
            const isSelected = fontPrimary === f.id;
            return (
              <div
                key={f.id}
                onClick={() => setFontPrimary(f.id as any)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected ? 'border-sky-600 bg-sky-50/40 shadow-xs' : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-slate-900 text-sm">{f.name}</h3>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mb-3">{f.descBn}</p>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs font-medium">
                  {f.previewBn}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Border Radius Setting */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <span>{language === 'bn' ? 'বর্ডার ও কার্ড রাউন্ডনেস' : 'Corner Border Radius'}</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {[
            { id: 'sm', label: 'Small (4px)', desc: 'Sharp & Technical' },
            { id: 'md', label: 'Medium (8px)', desc: 'Balanced Standard' },
            { id: 'lg', label: 'Large (12px)', desc: 'Modern Rounded' },
            { id: 'full', label: 'Full Pill', desc: 'Curved Pill Shape' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setBorderRadius(item.id as any)}
              className={`p-3 rounded-xl border text-left transition-all ${
                borderRadius === item.id
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20 font-bold'
                  : 'border-slate-200 hover:border-slate-300 text-slate-700'
              }`}
            >
              <p className="font-bold">{item.label}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
