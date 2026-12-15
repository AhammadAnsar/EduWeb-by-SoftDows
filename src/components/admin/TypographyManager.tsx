import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  BengaliFontId,
  TypographyConfig,
  TypographyElementKey,
  TypographyElementRule
} from '../../types/school';
import {
  BENGALI_FONT_CATALOG,
  TYPOGRAPHY_PAIRINGS,
  TYPOGRAPHY_ELEMENTS_META,
  DEFAULT_TYPOGRAPHY_CONFIG,
  resolveTypographyConfig,
  getBengaliFontStack,
  computeAutoMobilePx,
  mapBengaliFontToLegacyStyle
} from '../../utils/typographyEngine';
import { CMS_SAVE_EVENT, CmsSaveEventDetail } from '../../utils/cmsSaveBridge';
import {
  Type,
  Monitor,
  Smartphone,
  RotateCcw,
  Bell,
  Check,
  SlidersHorizontal
} from 'lucide-react';

type DeviceEditMode = 'desktop' | 'mobile';
type ElementGroupFilter = 'all' | 'headings' | 'body' | 'ui';

const WEIGHT_OPTIONS: Array<{ value: number; labelBn: string }> = [
  { value: 400, labelBn: '৪০০ · রেগুলার' },
  { value: 500, labelBn: '৫০০ · মিডিয়াম' },
  { value: 600, labelBn: '৬০০ · সেমি-বোল্ড' },
  { value: 700, labelBn: '৭০০ · বোল্ড' },
  { value: 800, labelBn: '৮০০ · এক্সট্রা-বোল্ড' }
];

const LINE_HEIGHT_OPTIONS: number[] = [1.15, 1.25, 1.3, 1.35, 1.4, 1.45, 1.5, 1.6, 1.7, 1.75, 1.82, 1.9, 2.0];

const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

export const TypographyManager: React.FC = () => {
  const { data, updateTheme } = useSchool();
  const [deviceMode, setDeviceMode] = useState<DeviceEditMode>('desktop');
  const [groupFilter, setGroupFilter] = useState<ElementGroupFilter>('all');
  const [justReset, setJustReset] = useState(false);

  const typo = useMemo(() => resolveTypographyConfig(data.theme), [data.theme]);

  const headingFontStack = getBengaliFontStack(typo.headingFontId);
  const bodyFontStack = getBengaliFontStack(typo.bodyFontId);

  const customizedCount = useMemo(
    () =>
      TYPOGRAPHY_ELEMENTS_META.filter((m) => typo.elements[m.key]?.customized).length,
    [typo.elements]
  );

  const commitTypography = useCallback(
    (nextTypo: TypographyConfig) => {
      updateTheme({
        fontStyle: mapBengaliFontToLegacyStyle(nextTypo.bodyFontId),
        typography: nextTypo
      });
    },
    [updateTheme]
  );

  // Hook Mobile Footer Save button cleanly (all typography edits already save live)
  useEffect(() => {
    const onGlobalSave = (ev: Event) => {
      const custom = ev as CustomEvent<CmsSaveEventDetail>;
      if (custom.detail) custom.detail.handled = true;
      commitTypography(typo);
    };
    window.addEventListener(CMS_SAVE_EVENT, onGlobalSave);
    return () => window.removeEventListener(CMS_SAVE_EVENT, onGlobalSave);
  }, [commitTypography, typo]);

  const handleSelectPairing = (
    headingFontId: BengaliFontId,
    bodyFontId: BengaliFontId,
    letterSpacingEm: number
  ) => {
    commitTypography({
      ...typo,
      headingFontId,
      bodyFontId,
      letterSpacingEm
    });
  };

  const handleHeadingFontChange = (headingFontId: BengaliFontId) => {
    commitTypography({ ...typo, headingFontId });
  };

  const handleBodyFontChange = (bodyFontId: BengaliFontId) => {
    commitTypography({ ...typo, bodyFontId });
  };

  const handleToggleAutoScaleMobile = (enabled: boolean) => {
    const nextElements = { ...typo.elements };
    if (enabled) {
      for (const meta of TYPOGRAPHY_ELEMENTS_META) {
        const cur = nextElements[meta.key];
        nextElements[meta.key] = {
          ...cur,
          mobilePx: computeAutoMobilePx(meta.key, cur.desktopPx, typo.mobileScaleRatio)
        };
      }
    }
    commitTypography({
      ...typo,
      autoScaleMobile: enabled,
      elements: nextElements
    });
  };

  const handleRatioChange = (ratio: number) => {
    const clampedRatio = Math.max(0.7, Math.min(0.96, ratio));
    const nextElements = { ...typo.elements };
    if (typo.autoScaleMobile) {
      for (const meta of TYPOGRAPHY_ELEMENTS_META) {
        const cur = nextElements[meta.key];
        nextElements[meta.key] = {
          ...cur,
          mobilePx: computeAutoMobilePx(meta.key, cur.desktopPx, clampedRatio)
        };
      }
    }
    commitTypography({
      ...typo,
      mobileScaleRatio: clampedRatio,
      elements: nextElements
    });
  };

  const handleLetterSpacingChange = (em: number) => {
    const clamped = Math.max(-0.02, Math.min(0.06, Math.round(em * 1000) / 1000));
    commitTypography({
      ...typo,
      letterSpacingEm: clamped
    });
  };

  const updateElementRule = (
    key: TypographyElementKey,
    patch: Partial<TypographyElementRule>,
    disableAutoScaleIfMobile = false
  ) => {
    const current = typo.elements[key];
    const nextRule: TypographyElementRule = {
      ...current,
      ...patch,
      customized: true
    };

    // If desktopPx changed while autoScaleMobile is enabled, update mobilePx proportionally
    if (
      patch.desktopPx !== undefined &&
      typo.autoScaleMobile &&
      !disableAutoScaleIfMobile
    ) {
      nextRule.mobilePx = computeAutoMobilePx(key, patch.desktopPx, typo.mobileScaleRatio);
    }

    commitTypography({
      ...typo,
      autoScaleMobile: disableAutoScaleIfMobile ? false : typo.autoScaleMobile,
      elements: {
        ...typo.elements,
        [key]: nextRule
      }
    });
  };

  const handleResetSingleElement = (key: TypographyElementKey) => {
    const meta = TYPOGRAPHY_ELEMENTS_META.find((m) => m.key === key);
    if (!meta) return;
    commitTypography({
      ...typo,
      elements: {
        ...typo.elements,
        [key]: { ...meta.defaultRule, customized: false }
      }
    });
  };

  const handleResetAllTypography = () => {
    commitTypography({
      ...DEFAULT_TYPOGRAPHY_CONFIG,
      elements: TYPOGRAPHY_ELEMENTS_META.reduce(
        (acc, meta) => {
          acc[meta.key] = { ...meta.defaultRule, customized: false };
          return acc;
        },
        {} as Record<TypographyElementKey, TypographyElementRule>
      )
    });
    setJustReset(true);
    setTimeout(() => setJustReset(false), 1800);
  };

  const handleApplyFullScaleToAll = () => {
    const nextElements = { ...typo.elements };
    for (const meta of TYPOGRAPHY_ELEMENTS_META) {
      nextElements[meta.key] = {
        ...nextElements[meta.key],
        customized: true
      };
    }
    commitTypography({
      ...typo,
      elements: nextElements
    });
  };

  const visibleElements = useMemo(() => {
    if (groupFilter === 'all') return TYPOGRAPHY_ELEMENTS_META;
    return TYPOGRAPHY_ELEMENTS_META.filter((m) => m.group === groupFilter);
  }, [groupFilter]);

  // Helper to get active specimen px for preview card
  const getSpecimenPx = (key: TypographyElementKey): number => {
    const rule = typo.elements[key];
    return deviceMode === 'mobile' ? rule.mobilePx : rule.desktopPx;
  };

  const activeHeadingMeta =
    BENGALI_FONT_CATALOG.find((f) => f.id === typo.headingFontId) || BENGALI_FONT_CATALOG[0];
  const activeBodyMeta =
    BENGALI_FONT_CATALOG.find((f) => f.id === typo.bodyFontId) || BENGALI_FONT_CATALOG[0];

  return (
    <div className="space-y-6 text-xs text-slate-700 dark:text-slate-300">
      {/* Top Action Header Bar (Single-Elevation, Zero Pill Clutter) */}
      <div className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 text-[#0F4C3A] dark:text-emerald-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              ফন্ট ও টাইপোগ্রাফি স্টুডিও
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            হেডিং ও বডি ফন্ট পেয়ারিং · H1–H6, Body, Paragraph ও UI সাইজ ·{' '}
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {toBnDigits(customizedCount)}/{toBnDigits(TYPOGRAPHY_ELEMENTS_META.length)}
            </span>{' '}
            কাস্টমাইজড
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Desktop / Mobile Scope Switcher */}
          <div
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#0d141d] border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="ডিভাইস সাইজ মোড"
          >
            <button
              type="button"
              onClick={() => setDeviceMode('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                deviceMode === 'desktop'
                  ? 'bg-white dark:bg-[#1a2634] text-slate-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>ডেস্কটপ</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                deviceMode === 'mobile'
                  ? 'bg-white dark:bg-[#1a2634] text-slate-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>মোবাইল</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetAllTypography}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151f2b] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium cursor-pointer transition-colors whitespace-nowrap"
          >
            {justReset ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <RotateCcw className="w-3.5 h-3.5" />
            )}
            <span>{justReset ? 'রিসেট হয়েছে' : 'ডিফল্ট রিসেট'}</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: FONT FAMILY & CURATED PAIRINGS */}
      <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              ১. বাংলা ফন্ট ফ্যামিলি ও পেয়ারিং
            </h4>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
              ৮টি প্রিমিয়াম বাংলা গুগল ফন্ট থেকে হেডিং ও বডির জন্য আলাদা ফন্ট নির্বাচন করুন
            </p>
          </div>
        </div>

        {/* Curated 1-Click Institutional Pairings */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800">
          <div className="text-[11.5px] font-semibold text-slate-600 dark:text-slate-400 mb-2.5">
            কুইক প্রাতিষ্ঠানিক পেয়ারিং প্রিসেট
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {TYPOGRAPHY_PAIRINGS.map((preset) => {
              const isSelected =
                typo.headingFontId === preset.headingFontId &&
                typo.bodyFontId === preset.bodyFontId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    handleSelectPairing(
                      preset.headingFontId,
                      preset.bodyFontId,
                      preset.letterSpacingEm
                    )
                  }
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#0F4C3A] dark:border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#0d141d]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ fontFamily: getBengaliFontStack(preset.headingFontId) }}
                      className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate"
                    >
                      {preset.nameBn}
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#0F4C3A] dark:text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    {preset.descBn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Independent Heading & Body Font Selectors */}
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-5 border-b border-slate-200 dark:border-slate-800">
          {/* Heading Font */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="typo-heading-font"
                className="font-semibold text-slate-900 dark:text-slate-100"
              >
                হেডিং ফন্ট (H1 – H6)
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {activeHeadingMeta.categoryBn}
              </span>
            </div>
            <select
              id="typo-heading-font"
              value={typo.headingFontId}
              onChange={(e) => handleHeadingFontChange(e.target.value as BengaliFontId)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1117] text-slate-900 dark:text-slate-100 text-xs font-medium cursor-pointer"
            >
              {BENGALI_FONT_CATALOG.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.nameBn} ({font.nameEn}) — {font.categoryBn}
                </option>
              ))}
            </select>
            <div
              style={{ fontFamily: headingFontStack }}
              className="px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0d141d] border border-slate-200/80 dark:border-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug"
            >
              {activeHeadingMeta.sampleBn}
            </div>
          </div>

          {/* Body Font */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="typo-body-font"
                className="font-semibold text-slate-900 dark:text-slate-100"
              >
                বডি ও অনুচ্ছেদ ফন্ট (Body, P, Nav, UI)
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {activeBodyMeta.categoryBn}
              </span>
            </div>
            <select
              id="typo-body-font"
              value={typo.bodyFontId}
              onChange={(e) => handleBodyFontChange(e.target.value as BengaliFontId)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1117] text-slate-900 dark:text-slate-100 text-xs font-medium cursor-pointer"
            >
              {BENGALI_FONT_CATALOG.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.nameBn} ({font.nameEn}) — {font.categoryBn}
                </option>
              ))}
            </select>
            <div
              style={{ fontFamily: bodyFontStack }}
              className="px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0d141d] border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
            >
              {activeBodyMeta.sampleBn}
            </div>
          </div>
        </div>

        {/* Global Responsive Scale & Letter Spacing Controls */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 dark:bg-[#0d141d] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={typo.autoScaleMobile}
                onChange={(e) => handleToggleAutoScaleMobile(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0F4C3A] cursor-pointer"
              />
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                অটো মোবাইল স্কেল
              </span>
            </label>

            {typo.autoScaleMobile && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  মোবাইল অনুপাত:
                </span>
                <input
                  type="range"
                  min={0.72}
                  max={0.95}
                  step={0.01}
                  value={typo.mobileScaleRatio}
                  onChange={(e) => handleRatioChange(parseFloat(e.target.value))}
                  className="w-24 accent-[#0F4C3A] cursor-pointer"
                />
                <span className="font-mono tabular-nums text-[11.5px] font-semibold text-slate-800 dark:text-slate-200 w-9 text-right">
                  {Math.round(typo.mobileScaleRatio * 100)}%
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
              লেটার-স্পেসিং:
            </span>
            <input
              type="range"
              min={-0.02}
              max={0.06}
              step={0.005}
              value={typo.letterSpacingEm}
              onChange={(e) => handleLetterSpacingChange(parseFloat(e.target.value))}
              className="w-24 accent-[#0F4C3A] cursor-pointer"
            />
            <span className="font-mono tabular-nums text-[11.5px] font-semibold text-slate-800 dark:text-slate-200 w-14 text-right">
              {typo.letterSpacingEm >= 0 ? `+${typo.letterSpacingEm}` : typo.letterSpacingEm}em
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: LIVE TYPOGRAPHY SPECIMEN PREVIEW CARD */}
      <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <span>২. লাইভ টাইপোগ্রাফি স্পেসিমেন</span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400 font-normal">
              {deviceMode === 'mobile' ? 'মোবাইল ভিউ (৩৯০px)' : 'ডেস্কটপ ভিউ (১২৮০px)'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 hidden sm:inline">
            {activeHeadingMeta.nameEn} / {activeBodyMeta.nameEn}
          </span>
        </div>

        {/* Authentic Public-Light Specimen Canvas */}
        <div className="p-4 sm:p-5 bg-slate-50 dark:bg-[#0b1117]">
          <div
            style={{
              fontFamily: bodyFontStack,
              letterSpacing: `${typo.letterSpacingEm}em`
            }}
            className={`mx-auto bg-white text-slate-800 border border-slate-200 rounded-lg overflow-hidden transition-all ${
              deviceMode === 'mobile' ? 'max-w-[390px]' : 'w-full'
            }`}
          >
            {/* Mini Urgent Notice Ticker Preview (Icon-only on mobile mode!) */}
            <div className="bg-red-700 text-white px-3 py-1.5 flex items-center gap-2">
              <span className="inline-flex items-center justify-center gap-1.5 bg-red-950 px-2 py-1 rounded shrink-0">
                <Bell className="w-3 h-3 text-amber-300" />
                {deviceMode === 'desktop' && (
                  <span className="text-[11px] font-bold">জরুরি নোটিশ</span>
                )}
              </span>
              <span
                style={{
                  fontSize: `${getSpecimenPx('ticker')}px`,
                  fontWeight: typo.elements.ticker.weight,
                  lineHeight: typo.elements.ticker.lineHeight
                }}
                className="truncate"
              >
                [২০২৬] বার্ষিক পরীক্ষা ও ভর্তি বিজ্ঞপ্তি প্রকাশিত হয়েছে
              </span>
            </div>

            {/* Mini Nav Preview */}
            <div
              style={{ backgroundColor: data.theme.primaryColor || '#006A4E' }}
              className="px-4 py-2 text-white flex flex-wrap items-center gap-4"
            >
              {['প্রচ্ছদ', 'পরিচিতি', 'একাডেমিক', 'শিক্ষকবৃন্দ', 'নোটিশ'].map((navLabel) => (
                <span
                  key={navLabel}
                  style={{
                    fontSize: `${getSpecimenPx('nav')}px`,
                    fontWeight: typo.elements.nav.weight,
                    lineHeight: typo.elements.nav.lineHeight
                  }}
                >
                  {navLabel}
                </span>
              ))}
            </div>

            {/* Type Scale Specimen Body */}
            <div className="p-4 sm:p-5 space-y-3">
              <div
                style={{
                  fontFamily: headingFontStack,
                  fontSize: `${getSpecimenPx('h1')}px`,
                  fontWeight: typo.elements.h1.weight,
                  lineHeight: typo.elements.h1.lineHeight
                }}
                className="text-slate-900"
              >
                {data.profile.nameBn || 'আপনার শিক্ষাপ্রতিষ্ঠান'} (H1)
              </div>

              <div
                style={{
                  fontFamily: headingFontStack,
                  fontSize: `${getSpecimenPx('h2')}px`,
                  fontWeight: typo.elements.h2.weight,
                  lineHeight: typo.elements.h2.lineHeight
                }}
                className="text-slate-800"
              >
                প্রতিষ্ঠান পরিচিতি ও একাডেমিক কার্যক্রম (H2)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                <div
                  style={{
                    fontFamily: headingFontStack,
                    fontSize: `${getSpecimenPx('h3')}px`,
                    fontWeight: typo.elements.h3.weight,
                    lineHeight: typo.elements.h3.lineHeight
                  }}
                  className="text-slate-800"
                >
                  সাব-শিরোনাম নমুনা (H3)
                </div>
                <div
                  style={{
                    fontFamily: headingFontStack,
                    fontSize: `${getSpecimenPx('h4')}px`,
                    fontWeight: typo.elements.h4.weight,
                    lineHeight: typo.elements.h4.lineHeight
                  }}
                  className="text-slate-800"
                >
                  কার্ড শিরোনাম নমুনা (H4)
                </div>
                <div
                  style={{
                    fontFamily: headingFontStack,
                    fontSize: `${getSpecimenPx('h5')}px`,
                    fontWeight: typo.elements.h5.weight,
                    lineHeight: typo.elements.h5.lineHeight
                  }}
                  className="text-slate-700"
                >
                  উপ-কার্ড শিরোনাম (H5)
                </div>
                <div
                  style={{
                    fontFamily: headingFontStack,
                    fontSize: `${getSpecimenPx('h6')}px`,
                    fontWeight: typo.elements.h6.weight,
                    lineHeight: typo.elements.h6.lineHeight
                  }}
                  className="text-slate-600"
                >
                  ক্ষুদ্র শিরোনাম লেবেল (H6)
                </div>
              </div>

              <p
                style={{
                  fontSize: `${getSpecimenPx('paragraph')}px`,
                  fontWeight: typo.elements.paragraph.weight,
                  lineHeight: typo.elements.paragraph.lineHeight
                }}
                className="text-slate-700 pt-1 border-t border-slate-100"
              >
                শিক্ষার্থীদের নৈতিক মানোন্নয়ন, বিজ্ঞানমনস্ক চিন্তাধারা এবং ডিজিটাল দক্ষতা বিকাশের লক্ষ্যে আমাদের প্রতিষ্ঠান নিরলসভাবে কাজ করে যাচ্ছে। (Paragraph)
              </p>

              <div
                style={{
                  fontSize: `${getSpecimenPx('body')}px`,
                  fontWeight: typo.elements.body.weight,
                  lineHeight: typo.elements.body.lineHeight
                }}
                className="text-slate-600"
              >
                সাধারণ বডি টেক্সট · শ্রেণিভিত্তিক আসন সংখ্যা ও সময়সূচি (Body)
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                <span
                  style={{
                    backgroundColor: data.theme.primaryColor || '#006A4E',
                    fontSize: `${getSpecimenPx('button')}px`,
                    fontWeight: typo.elements.button.weight,
                    lineHeight: typo.elements.button.lineHeight
                  }}
                  className="inline-flex items-center px-3.5 py-1.5 rounded-md text-white"
                >
                  অনলাইন ভর্তি আবেদন (Button)
                </span>
                <span
                  style={{
                    fontSize: `${getSpecimenPx('caption')}px`,
                    fontWeight: typo.elements.caption.weight,
                    lineHeight: typo.elements.caption.lineHeight
                  }}
                  className="text-slate-500"
                >
                  প্রকাশিত: ২০২৬ · ইআইআইএন {data.profile.eiin} (Caption/Small)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: PRECISION ELEMENT-BY-ELEMENT TYPOGRAPHY MATRIX */}
      <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#0F4C3A] dark:text-emerald-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                ৩. প্রতিটি এলিমেন্টের টেক্সট সাইজ ({deviceMode === 'mobile' ? 'মোবাইল' : 'ডেস্কটপ'})
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {deviceMode === 'mobile' && typo.autoScaleMobile
                  ? 'মোবাইল সাইজ ম্যানুয়ালি বদলালে অটো-স্কেল বন্ধ হয়ে স্বাধীন মোবাইল মোড চালু হবে'
                  : 'যেকোনো স্লাইডার বা px বদলালেই পাবলিক ওয়েবসাইট ও লাইভ প্রিভিউতে তাৎক্ষণিক প্রয়োগ হবে'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Group Filter Segmented Control */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#0d141d] border border-slate-200 dark:border-slate-800">
              {(
                [
                  { id: 'all', label: 'সবগুলো' },
                  { id: 'headings', label: 'H1–H6' },
                  { id: 'body', label: 'Body ও P' },
                  { id: 'ui', label: 'অন্যান্য' }
                ] as Array<{ id: ElementGroupFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGroupFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    groupFilter === tab.id
                      ? 'bg-white dark:bg-[#1a2634] text-slate-900 dark:text-white shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {customizedCount < TYPOGRAPHY_ELEMENTS_META.length && (
              <button
                type="button"
                onClick={handleApplyFullScaleToAll}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151f2b] hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                সবগুলোতে স্কেল সক্রিয় করুন
              </button>
            )}
          </div>
        </div>

        {/* Clean Precision Hairline Rows (Zero Nested Cards) */}
        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {visibleElements.map((meta) => {
            const rule = typo.elements[meta.key];
            const activePx = deviceMode === 'mobile' ? rule.mobilePx : rule.desktopPx;
            const otherPx = deviceMode === 'mobile' ? rule.desktopPx : rule.mobilePx;
            const minVal = deviceMode === 'mobile' ? Math.max(10, meta.minPx - 4) : meta.minPx;
            const maxVal = meta.maxPx;

            return (
              <div
                key={meta.key}
                className="px-4 sm:px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-[#151f2b]/50 transition-colors flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4"
              >
                {/* Col 1: Tag + Bengali Label + Status */}
                <div className="lg:w-52 shrink-0 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded w-12 text-center shrink-0">
                      {meta.tagLabel}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {meta.labelBn}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="truncate">{meta.descBn}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        rule.customized
                          ? 'text-[#0F4C3A] dark:text-emerald-400 font-semibold shrink-0'
                          : 'text-slate-400 dark:text-slate-500 shrink-0'
                      }
                    >
                      {rule.customized ? 'কাস্টম' : 'ডিফল্ট'}
                    </span>
                  </div>
                </div>

                {/* Col 2: Range Slider + Direct px Input + Cross-Device Reference */}
                <div className="flex-1 min-w-0 flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                  <input
                    type="range"
                    min={minVal}
                    max={maxVal}
                    step={1}
                    value={activePx}
                    aria-label={`${meta.labelBn} ফন্ট সাইজ`}
                    onChange={(e) => {
                      const nextPx = Number(e.target.value);
                      if (deviceMode === 'mobile') {
                        updateElementRule(meta.key, { mobilePx: nextPx }, true);
                      } else {
                        updateElementRule(meta.key, { desktopPx: nextPx }, false);
                      }
                    }}
                    className="flex-1 min-w-[110px] accent-[#0F4C3A] cursor-pointer"
                  />

                  <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-[#0b1117] overflow-hidden shrink-0">
                    <input
                      type="number"
                      min={minVal}
                      max={maxVal}
                      value={activePx}
                      aria-label={`${meta.labelBn} পিক্সেল`}
                      onChange={(e) => {
                        const raw = Number(e.target.value);
                        if (Number.isNaN(raw)) return;
                        const clamped = Math.max(minVal, Math.min(maxVal, raw));
                        if (deviceMode === 'mobile') {
                          updateElementRule(meta.key, { mobilePx: clamped }, true);
                        } else {
                          updateElementRule(meta.key, { desktopPx: clamped }, false);
                        }
                      }}
                      className="w-12 px-1.5 py-1 text-center font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none"
                    />
                    <span className="px-1.5 py-1 text-[10.5px] font-mono text-slate-400 bg-slate-50 dark:bg-slate-800/70 border-l border-slate-200 dark:border-slate-700">
                      px
                    </span>
                  </div>

                  <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap w-24 shrink-0">
                    {deviceMode === 'mobile' ? 'ডেস্কটপ' : 'মোবাইল'}: {otherPx}px
                  </span>
                </div>

                {/* Col 3 & 4: Font Weight + Line Height + Row Reset */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  <select
                    value={rule.weight}
                    aria-label={`${meta.labelBn} ফন্ট ওয়েট`}
                    onChange={(e) =>
                      updateElementRule(meta.key, { weight: Number(e.target.value) })
                    }
                    className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1117] text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {WEIGHT_OPTIONS.map((w) => (
                      <option key={w.value} value={w.value}>
                        {w.labelBn}
                      </option>
                    ))}
                  </select>

                  <select
                    value={rule.lineHeight}
                    aria-label={`${meta.labelBn} লাইন-হাইট`}
                    onChange={(e) =>
                      updateElementRule(meta.key, {
                        lineHeight: parseFloat(e.target.value)
                      })
                    }
                    className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1117] text-[11px] font-mono tabular-nums text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {LINE_HEIGHT_OPTIONS.map((lh) => (
                      <option key={lh} value={lh}>
                        LH {lh.toFixed(2)}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={!rule.customized}
                    onClick={() => handleResetSingleElement(meta.key)}
                    title={`${meta.labelBn} ডিফল্টে ফিরিয়ে আনুন`}
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
