import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  ThemePresetId,
  SectionBgTone,
  SectionConfig
} from '../../types/school';
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Palette,
  GripVertical,
  Type,
  Layers,
  RotateCcw,
  Pencil,
  ChevronDown,
  ChevronUp,
  ArrowRight
} from 'lucide-react';
import {
  resolveTypographyConfig,
  BENGALI_FONT_CATALOG
} from '../../utils/typographyEngine';

interface ThemePresetOption {
  id: ThemePresetId;
  nameBn: string;
  descBn: string;
  primaryColor: string;
  primaryDarkColor: string;
  accentColor: string;
}

const THEME_PRESETS: ThemePresetOption[] = [
  {
    id: 'emerald_gold',
    nameBn: 'সরকারি পান্না সবুজ ও সোনালি',
    descBn: 'বাংলাদেশ জাতীয় পোর্টাল থিম',
    primaryColor: '#006A4E',
    primaryDarkColor: '#004734',
    accentColor: '#D97706'
  },
  {
    id: 'navy_amber',
    nameBn: 'রয়েল নেভি ও অ্যাম্বার',
    descBn: 'আধুনিক নীল-সোনালি থিম',
    primaryColor: '#1E3A8A',
    primaryDarkColor: '#172554',
    accentColor: '#D97706'
  },
  {
    id: 'maroon_gold',
    nameBn: 'হেরিটেজ মেরুন ও গোল্ড',
    descBn: 'ঐতিহ্যবাহী মেরুন থিম',
    primaryColor: '#7F1D1D',
    primaryDarkColor: '#450A0A',
    accentColor: '#B45309'
  },
  {
    id: 'teal_coral',
    nameBn: 'ফরেস্ট টিল ও ব্রোঞ্জ',
    descBn: 'পরিচ্ছন্ন আধুনিক কালার প্যালেট',
    primaryColor: '#0F766E',
    primaryDarkColor: '#134E4A',
    accentColor: '#EA580C'
  },
  {
    id: 'slate_crimson',
    nameBn: 'ডার্ক স্লেট ও ক্রিমসন',
    descBn: 'ডার্ক স্লেট ও লাল অ্যাকসেন্ট',
    primaryColor: '#1E293B',
    primaryDarkColor: '#0F172A',
    accentColor: '#DC2626'
  }
];

const BG_TONE_OPTIONS: { value: SectionBgTone; labelBn: string }[] = [
  { value: 'white', labelBn: 'সাদা' },
  { value: 'slate', labelBn: 'হালকা ধূসর' },
  { value: 'tinted', labelBn: 'থিম টিন্ট' },
  { value: 'dark', labelBn: 'গাঢ় স্লেট' }
];

export const PageCustomizer: React.FC = () => {
  const {
    data,
    moveSection,
    reorderSections,
    toggleSectionVisibility,
    updateSectionConfig,
    updateTheme,
    setActiveAdminTab,
    language
  } = useSchool();
  const isBn = language === 'bn';
  const resolvedTypo = resolveTypographyConfig(data.theme);
  const activeHeadingFont =
    BENGALI_FONT_CATALOG.find((f) => f.id === resolvedTypo.headingFontId)?.nameBn ||
    'নোটো সেরিফ বাংলা';
  const activeBodyFont =
    BENGALI_FONT_CATALOG.find((f) => f.id === resolvedTypo.bodyFontId)?.nameBn ||
    'নোটো সেরিফ বাংলা';

  const sortedSections = [...data.sections].sort((a, b) => a.order - b.order);
  const visibleCount = sortedSections.filter((s) => s.visible).length;

  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [expandedSecId, setExpandedSecId] = useState<SectionConfig['id'] | null>('hero');

  const handleSelectPreset = (preset: ThemePresetOption) => {
    updateTheme({
      presetId: preset.id,
      primaryColor: preset.primaryColor,
      primaryDarkColor: preset.primaryDarkColor,
      accentColor: preset.accentColor
    });
  };

  const handleDragStart = (idx: number) => {
    setDraggedIdx(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragOverIdx !== idx) {
      setDragOverIdx(idx);
    }
  };

  const handleDrop = (targetIdx: number) => {
    if (draggedIdx === null || draggedIdx === targetIdx) {
      setDraggedIdx(null);
      setDragOverIdx(null);
      return;
    }
    const items = [...sortedSections];
    const [moved] = items.splice(draggedIdx, 1);
    items.splice(targetIdx, 0, moved);
    reorderSections(items);
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const handleResetSectionOrder = () => {
    const resetTone: SectionBgTone[] = [
      'white',
      'slate',
      'white',
      'white',
      'slate',
      'white',
      'slate',
      'white',
      'slate',
      'white',
      'slate',
      'white'
    ];
    const reordered = [...sortedSections].map((s, idx) => ({
      ...s,
      visible: true,
      bgStyle: resetTone[idx % resetTone.length]
    }));
    reorderSections(reordered);
  };

  return (
    <div className="space-y-5 text-xs text-slate-700">
      {/* 1. Section Text, Order & Visibility */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-700" />
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                ১. হোমপেইজের সেকশন টেক্সট, ক্রম ও দৃশ্যমানতা
              </h4>
              <p className="text-[11px] text-slate-500">
                প্রতিটি সেকশনের ব্যাজ, শিরোনাম, সাবটাইটেল ও বাটন টেক্সট এডিট করুন এবং ক্রম সাজান।
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]">
              সক্রিয়: {visibleCount}/{sortedSections.length}
            </span>
            <button
              type="button"
              onClick={handleResetSectionOrder}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-[11px] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>ডিফল্ট টোন</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {sortedSections.map((sec, idx) => {
            const isDragging = draggedIdx === idx;
            const isDragOver = dragOverIdx === idx;
            const isExpanded = expandedSecId === sec.id;
            const hasSecondaryFields =
              sec.id === 'about_summary' ||
              sec.id === 'meritorious_calendar' ||
              sec.id === 'social_media';

            return (
              <div
                key={sec.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={() => handleDrop(idx)}
                onDragEnd={() => {
                  setDraggedIdx(null);
                  setDragOverIdx(null);
                }}
                className={`rounded-xl border transition-all overflow-hidden ${
                  isDragging
                    ? 'opacity-50 border-emerald-600 bg-emerald-50'
                    : isDragOver
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30'
                    : sec.visible
                    ? 'bg-slate-50/80 border-slate-200 hover:border-slate-300'
                    : 'bg-slate-100/60 border-dashed border-slate-300 opacity-65'
                }`}
              >
                <div className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 p-1"
                      title="টেনে ক্রম পরিবর্তন করুন"
                    >
                      <GripVertical className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400 w-6 shrink-0 tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <h5 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                        {isBn ? sec.nameBn : sec.nameEn}
                      </h5>
                      <span className="text-[11px] text-slate-500 truncate block">
                        শিরোনাম: <strong className="text-slate-700">{sec.titleBn || '—'}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedSecId(isExpanded ? null : sec.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                        isExpanded
                          ? 'bg-emerald-900 text-white border-emerald-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Pencil className="w-3 h-3" />
                      <span>টেক্সট এডিট</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>

                    {sec.id !== 'ticker' && (
                      <select
                        value={sec.bgStyle || 'white'}
                        onChange={(e) =>
                          updateSectionConfig(sec.id, {
                            bgStyle: e.target.value as SectionBgTone
                          })
                        }
                        className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 cursor-pointer"
                        title="ব্যাকগ্রাউন্ড টোন"
                      >
                        {BG_TONE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.labelBn}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleSectionVisibility(sec.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        sec.visible
                          ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      {sec.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                      <span>{sec.visible ? 'দৃশ্যমান' : 'লুকায়িত'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, 'up')}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="উপরে নিন"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={idx === sortedSections.length - 1}
                      onClick={() => moveSection(idx, 'down')}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="নিচে নিন"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline Section Text Editor */}
                {isExpanded && (
                  <div className="bg-white border-t border-slate-200 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block font-semibold text-[11px] text-slate-600 mb-1">
                        টপ ব্যাজ / ট্যাগ টেক্সট
                      </label>
                      <input
                        type="text"
                        value={sec.badgeBn ?? ''}
                        onChange={(e) =>
                          updateSectionConfig(sec.id, { badgeBn: e.target.value })
                        }
                        placeholder="যেমন: নোটিশ বোর্ড"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[11px] text-slate-600 mb-1">
                        মূল শিরোনাম (Title)
                      </label>
                      <input
                        type="text"
                        value={sec.titleBn ?? ''}
                        onChange={(e) =>
                          updateSectionConfig(sec.id, { titleBn: e.target.value })
                        }
                        placeholder="সেকশনের মূল শিরোনাম"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[11px] text-slate-600 mb-1">
                        সাবটাইটেল / সংক্ষিপ্ত বিবরণ
                      </label>
                      <input
                        type="text"
                        value={sec.subtitleBn ?? ''}
                        onChange={(e) =>
                          updateSectionConfig(sec.id, { subtitleBn: e.target.value })
                        }
                        placeholder="সেকশনের সাবটাইটেল"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[11px] text-slate-600 mb-1">
                        বাটন টেক্সট (CTA Button)
                      </label>
                      <input
                        type="text"
                        value={sec.ctaTextBn ?? ''}
                        onChange={(e) =>
                          updateSectionConfig(sec.id, { ctaTextBn: e.target.value })
                        }
                        placeholder="যেমন: সকল দেখুন"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>

                    {hasSecondaryFields && (
                      <>
                        <div>
                          <label className="block font-semibold text-[11px] text-slate-600 mb-1">
                            ২য় কলাম ব্যাজ টেক্সট
                          </label>
                          <input
                            type="text"
                            value={sec.secondaryBadgeBn ?? ''}
                            onChange={(e) =>
                              updateSectionConfig(sec.id, {
                                secondaryBadgeBn: e.target.value
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[11px] text-slate-600 mb-1">
                            ২য় কলাম শিরোনাম
                          </label>
                          <input
                            type="text"
                            value={sec.secondaryTitleBn ?? ''}
                            onChange={(e) =>
                              updateSectionConfig(sec.id, {
                                secondaryTitleBn: e.target.value
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Theme Presets & Custom Color Picker */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Palette className="w-4 h-4 text-emerald-700" />
            <h4>২. কালার থিম ও প্রিসেট</h4>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            {data.theme.primaryColor} / {data.theme.accentColor}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEME_PRESETS.map((preset) => {
            const isSelected =
              data.theme.presetId === preset.id ||
              data.theme.primaryColor.toLowerCase() === preset.primaryColor.toLowerCase();
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-emerald-700 ring-2 ring-emerald-600/20 bg-emerald-50/40'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ backgroundColor: preset.primaryColor }}
                      className="w-5 h-5 rounded-lg border border-black/10"
                    />
                    <span
                      style={{ backgroundColor: preset.primaryDarkColor }}
                      className="w-4 h-4 rounded-lg border border-black/10"
                    />
                    <span
                      style={{ backgroundColor: preset.accentColor }}
                      className="w-4 h-4 rounded-full border border-black/10"
                    />
                  </div>
                  {isSelected && (
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      সক্রিয়
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-xs">{preset.nameBn}</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{preset.descBn}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <label className="block font-bold text-slate-800">প্রাইমারি কালার</label>
              <span className="text-[11px] text-slate-500 font-mono">{data.theme.primaryColor}</span>
            </div>
            <input
              type="color"
              value={data.theme.primaryColor || '#006A4E'}
              onChange={(e) =>
                updateTheme({ presetId: 'custom', primaryColor: e.target.value })
              }
              className="w-9 h-8 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
            />
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <label className="block font-bold text-slate-800">টপবার ডার্ক কালার</label>
              <span className="text-[11px] text-slate-500 font-mono">
                {data.theme.primaryDarkColor || '#004734'}
              </span>
            </div>
            <input
              type="color"
              value={data.theme.primaryDarkColor || '#004734'}
              onChange={(e) =>
                updateTheme({ presetId: 'custom', primaryDarkColor: e.target.value })
              }
              className="w-9 h-8 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
            />
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <label className="block font-bold text-slate-800">অ্যাকসেন্ট কালার</label>
              <span className="text-[11px] text-slate-500 font-mono">{data.theme.accentColor}</span>
            </div>
            <input
              type="color"
              value={data.theme.accentColor || '#D97706'}
              onChange={(e) =>
                updateTheme({ presetId: 'custom', accentColor: e.target.value })
              }
              className="w-9 h-8 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
            />
          </div>
        </div>
      </div>

      {/* 3. Direct Shortcut to Dedicated Typography & Font Studio (Zero Duplication) */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
            <Type className="w-4 h-4 text-[#0F4C3A]" />
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-slate-900 text-sm">
              ৩. ফন্ট ও টাইপোগ্রাফি স্টুডিও (H1–H6, Body, Paragraph ও অন্যান্য)
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              হেডিং: <span className="font-semibold text-slate-700">{activeHeadingFont}</span> · বডি:{' '}
              <span className="font-semibold text-slate-700">{activeBodyFont}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveAdminTab('typography')}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F4C3A] hover:bg-[#0B3B2D] text-white text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          <span>ফন্ট ও সাইজ কাস্টমাইজ করুন</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
