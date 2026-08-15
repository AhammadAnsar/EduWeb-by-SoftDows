/**
 * SoftDows EduWeb - Theme & Visual Customizer CMS
 * Provides palette presets, primary/accent color pickers, font options, and header/footer configurations.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { ThemePreset, ThemeConfig } from '@/src/types';
import { Palette, Check, Save, Sparkles, RefreshCw, Eye } from 'lucide-react';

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

export const ThemeStylerPage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();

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

  const [selectedPreset, setSelectedPreset] = useState<ThemePreset>(currentTheme.preset);
  const [primaryColor, setPrimaryColor] = useState(currentTheme.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(currentTheme.secondaryColor);
  const [accentColor, setAccentColor] = useState(currentTheme.accentColor);
  const [headerStyle, setHeaderStyle] = useState(currentTheme.headerStyle);
  const [borderRadius, setBorderRadius] = useState(currentTheme.borderRadius);

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSelectPreset = (preset: (typeof PRESETS)[0]) => {
    setSelectedPreset(preset.id);
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
    setAccentColor(preset.accent);
  };

  const handleSaveTheme = async () => {
    try {
      setIsSaving(true);
      const newTheme: ThemeConfig = {
        preset: selectedPreset,
        primaryColor,
        secondaryColor,
        accentColor,
        backgroundColor: '#F8FAFC',
        fontPrimary: 'Noto Sans Bengali',
        headerStyle,
        footerStyle: 'four-column',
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
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Palette className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'থিম ও কালার কাস্টমাইজার' : 'Theme & Visual Styling'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'আপনার প্রতিষ্ঠানের জন্য নান্দনিক রঙের থিম, ফন্ট এবং লেআউট স্টাইল নির্বাচন করুন।'
              : 'Choose visual presets, brand colors, and styling rules for the live portal.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveTheme}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{savedSuccess ? (language === 'bn' ? 'সংরক্ষিত!' : 'Saved!') : language === 'bn' ? 'থিম সংরক্ষণ করুন' : 'Save Theme'}</span>
        </button>
      </div>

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
    </div>
  );
};
