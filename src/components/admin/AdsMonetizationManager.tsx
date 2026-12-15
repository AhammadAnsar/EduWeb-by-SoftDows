import React, { useState, useMemo, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  AdPlacementZoneId,
  AdSlotConfig,
  AdSlotMode,
  AntiTemplateProfileId,
  MonetizationProviderType,
  PageRoute,
  SectionConfig
} from '../../types/school';
import {
  ANTI_TEMPLATE_LAYOUT_PROFILES,
  AuditCategory,
  buildAdsTxtContent,
  buildUniqueLegalDocument,
  CONFIGURABLE_AD_ROUTES,
  evaluateAdSensePolicyAudit,
  isMonetizationLive,
  isValidAdSensePublisherId,
  LegalDocKind,
  resolveAdsConfig,
  SENSITIVE_POLICY_ROUTES
} from '../../utils/monetizationEngine';
import { CMS_SAVE_EVENT } from '../../utils/cmsSaveBridge';
import { ImageUploader } from './ImageUploader';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Monitor,
  Smartphone,
  ShieldCheck,
  Copy,
  Download,
  Check,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  Layers,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';

const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

const ZONE_META: Record<
  AdPlacementZoneId,
  {
    indexBn: string;
    shortTitle: string;
    locationDesc: string;
    policyNote: string;
    recommendedSize: string;
  }
> = {
  header_bottom: {
    indexBn: 'জোন ১',
    shortTitle: 'হেডার ও মেনুর নিচে',
    locationDesc: 'নেভিগেশন মেনু শেষ হওয়ার পর নিরাপদ মার্জিন বজায় রেখে প্রদর্শিত হয়।',
    policyNote: 'মোবাইলে ভিজিটর স্বাচ্ছন্দ্যের জন্য ডিফল্ট বন্ধ রাখা হয়েছে; ডেস্কটপে লিডারবোর্ড সাইজে দেখায়।',
    recommendedSize: '728×90 / 970×90 px'
  },
  home_infeed: {
    indexBn: 'জোন ২',
    shortTitle: 'হোমপেজ সেকশন মধ্যবর্তী (In-Feed)',
    locationDesc: 'হোমপেজের দুটি মূল কন্টেন্ট সেকশনের মাঝে ন্যাচারাল ব্রেক হিসেবে প্রদর্শিত হয়।',
    policyNote: 'স্পষ্ট "বিজ্ঞাপন · Advertisement" ডিসক্লোজার ও পর্যাপ্ত প্যাডিংসহ নিরাপদ ব্যবধান বজায় থাকে।',
    recommendedSize: 'Responsive In-Feed'
  },
  page_bottom: {
    indexBn: 'জোন ৩',
    shortTitle: 'তথ্যবহুল সাব-পেইজের নিচে',
    locationDesc: 'নোটিশ বোর্ড, পরিচিতি, একাডেমিক বা শিক্ষক তালিকার মূল কন্টেন্ট শেষ হওয়ার পর দেখায়।',
    policyNote: 'ভর্তি ফর্ম, টিউশন ফি, যোগাযোগ, আইনি পাতা ও ৪0৪ পেইজে স্বয়ংক্রিয়ভাবে বন্ধ থাকে।',
    recommendedSize: 'Responsive Display'
  },
  footer_top: {
    indexBn: 'জোন ৪',
    shortTitle: 'ফুটারের ঠিক উপরে (সাইট-ওয়াইড)',
    locationDesc: 'পেইজ পড়া শেষ করে নিচে নামলে ফুটার শুরু হওয়ার পূর্বে পরিচ্ছন্ন কন্টেইনারে দেখায়।',
    policyNote: 'মূল কন্টেন্টে কোনো বাধা সৃষ্টি না করে সর্বোচ্চ ভিউয়েবিলিটি নিশ্চিত করে।',
    recommendedSize: '970×90 / 728×90 px'
  }
};

const ZONE_ORDER: AdPlacementZoneId[] = [
  'header_bottom',
  'home_infeed',
  'page_bottom',
  'footer_top'
];

const AUDIT_CATEGORY_META: Record<AuditCategory, { titleBn: string; subtitleBn: string }> = {
  anti_template: {
    titleBn: '০১. অ্যান্টি-টেমপ্লেট ও মৌলিকতা যাচাই',
    subtitleBn: 'ফ্রি ওয়েবসাইট যেন গুগল অ্যাডসেন্সে কপি বা টেমপ্লেট সাইট হিসেবে চিহ্নিত না হয়'
  },
  content_depth: {
    titleBn: '০২. পাবলিশার কন্টেন্ট গভীরতা (Valuable Inventory)',
    subtitleBn: 'প্রতিটি মূল পাতায় পর্যাপ্ত আসল প্রাতিষ্ঠানিক লেখা ও তথ্য নিশ্চিতকরণ'
  },
  legal_technical: {
    titleBn: '০৩. অ্যাডসেন্স আইনি ও প্রযুক্তিগত প্রস্তুতি',
    subtitleBn: 'প্রাইভেসি পলিসি, শর্তাবলি, ডিসক্লেইমার, যোগাযোগ স্বচ্ছতা ও ads.txt'
  },
  visitor_ux: {
    titleBn: '০৪. ভিজিটর স্বাচ্ছন্দ্য ও Better Ads সুরক্ষা',
    subtitleBn: 'বিরক্তিমুক্ত বিজ্ঞাপন ঘনত্ব, জিরো পপআপ ও ফর্ম পেইজে অটো-ব্লক'
  }
};

const AUDIT_CATEGORIES: AuditCategory[] = [
  'anti_template',
  'content_depth',
  'legal_technical',
  'visitor_ux'
];

export const AdsMonetizationManager: React.FC = () => {
  const {
    data,
    activeAdminTab,
    setActiveAdminTab,
    navigateTo,
    updateAdsConfig,
    updateAdSlot,
    reorderSections
  } = useSchool();

  const adsConfig = useMemo(() => resolveAdsConfig(data.adsConfig), [data.adsConfig]);
  const auditReport = useMemo(() => evaluateAdSensePolicyAudit(data), [data]);

  const [selectedZone, setSelectedZone] = useState<AdPlacementZoneId>('home_infeed');
  const [selectedLegalKind, setSelectedLegalKind] = useState<LegalDocKind>('privacy');
  const [auditFilter, setAuditFilter] = useState<'all' | 'issues' | 'pass'>('all');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copiedAdsTxt, setCopiedAdsTxt] = useState(false);

  const activeSection:
    | 'ads_monetization'
    | 'ads_placements'
    | 'ads_compliance'
    | 'ads_legal_pages' =
    activeAdminTab === 'ads_placements'
      ? 'ads_placements'
      : activeAdminTab === 'ads_compliance'
      ? 'ads_compliance'
      : activeAdminTab === 'ads_legal_pages'
      ? 'ads_legal_pages'
      : 'ads_monetization';

  const flashSaved = (msg = 'সংরক্ষিত') => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice((prev) => (prev === msg ? null : prev)), 2400);
  };

  useEffect(() => {
    const handleGlobalSave = () => {
      flashSaved('মনিটাইজেশন সেটিংস সংরক্ষিত');
    };
    window.addEventListener(CMS_SAVE_EVENT, handleGlobalSave);
    return () => window.removeEventListener(CMS_SAVE_EVENT, handleGlobalSave);
  }, []);

  const isFreePlan = adsConfig.servicePlan !== 'premium_ad_free';
  const isSelfMonetizationActive = Boolean(adsConfig.selfMonetizationEnabled);
  const monetizationLive = isMonetizationLive(adsConfig);
  const activeProvider: MonetizationProviderType = adsConfig.monetizationProvider || 'adsense';
  const activeSlot: AdSlotConfig = adsConfig.slots[selectedZone];
  const vp = adsConfig.visitorProtection;
  const lp = adsConfig.legalPages;

  const enabledSlotsCount = ZONE_ORDER.filter((z) => adsConfig.slots[z]?.enabled).length;
  const sortedHomeSections = useMemo(
    () => [...(data.sections || [])].sort((a, b) => a.order - b.order),
    [data.sections]
  );

  const generatedAdsTxt = useMemo(() => buildAdsTxtContent(adsConfig), [adsConfig]);
  const pubIdValid = isValidAdSensePublisherId(adsConfig.adsensePublisherId);

  const handleSelectServicePackage = (plan: 'free_with_ads' | 'premium_ad_free') => {
    if (plan === 'free_with_ads') {
      updateAdsConfig({
        servicePlan: 'free_with_ads',
        enabled: true
      });
    } else {
      updateAdsConfig({
        servicePlan: 'premium_ad_free',
        enabled: Boolean(adsConfig.selfMonetizationEnabled)
      });
    }
    flashSaved('সার্ভিস প্যাকেজ হালনাগাদ');
  };

  const handleToggleMasterSwitch = (nextActive: boolean) => {
    if (isFreePlan) {
      updateAdsConfig({
        servicePlan: 'free_with_ads',
        enabled: nextActive
      });
    } else {
      updateAdsConfig({
        selfMonetizationEnabled: nextActive,
        enabled: nextActive
      });
    }
    flashSaved(nextActive ? 'মনিটাইজেশন সক্রিয়' : 'বিজ্ঞাপন বন্ধ করা হয়েছে');
  };

  const handleUpdateVisitorProtection = (patch: Partial<typeof vp>) => {
    updateAdsConfig({
      visitorProtection: {
        ...vp,
        ...patch
      }
    });
    flashSaved();
  };

  const handleToggleExcludedRoute = (route: PageRoute) => {
    const exists = vp.excludedRoutes.includes(route);
    const next = exists
      ? vp.excludedRoutes.filter((r) => r !== route)
      : [...vp.excludedRoutes, route];
    handleUpdateVisitorProtection({ excludedRoutes: next });
  };

  const handleSlotChange = (patch: Partial<AdSlotConfig>) => {
    updateAdSlot(selectedZone, patch);
    flashSaved();
  };

  const handleApplyAntiTemplateProfile = (profileId: AntiTemplateProfileId) => {
    const profile = ANTI_TEMPLATE_LAYOUT_PROFILES.find((p) => p.id === profileId);
    if (!profile) return;

    const currentSections = [...(data.sections || [])];
    const rankMap = new Map<string, number>();
    profile.sectionOrder.forEach((id, idx) => rankMap.set(id, idx));

    const reordered: SectionConfig[] = currentSections
      .sort((a, b) => {
        const ra = rankMap.has(a.id) ? rankMap.get(a.id)! : 999 + a.order;
        const rb = rankMap.has(b.id) ? rankMap.get(b.id)! : 999 + b.order;
        return ra - rb;
      })
      .map((sec, idx) => ({
        ...sec,
        order: idx + 1,
        bgStyle: profile.tones[sec.id] ?? sec.bgStyle
      }));

    reorderSections(reordered);
    updateAdsConfig({
      antiTemplateProfile: profileId,
      infeedAfterSectionOrder: profile.infeedAfterOrder
    });
    flashSaved(`"${profile.titleBn}" প্রয়োগ হয়েছে`);
  };

  const handleCopyAdsTxt = async () => {
    const content = generatedAdsTxt || '# প্রথমে বৈধ Google AdSense Publisher ID যুক্ত করুন';
    try {
      await navigator.clipboard.writeText(content);
      setCopiedAdsTxt(true);
      setTimeout(() => setCopiedAdsTxt(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadAdsTxt = () => {
    const content = generatedAdsTxt;
    if (!content) return;
    const blob = new Blob([content + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ads.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUpdateLegalPages = (patch: Partial<typeof lp>) => {
    updateAdsConfig({
      legalPages: {
        ...lp,
        ...patch,
        lastUpdatedDate: patch.lastUpdatedDate ?? new Date().toISOString().slice(0, 10)
      }
    });
    flashSaved('আইনি পাতা হালনাগাদ');
  };

  const handleResetLegalDocToAuto = (kind: LegalDocKind) => {
    if (kind === 'privacy') handleUpdateLegalPages({ customPrivacyPolicyBn: '' });
    if (kind === 'terms') handleUpdateLegalPages({ customTermsBn: '' });
    if (kind === 'disclaimer') handleUpdateLegalPages({ customDisclaimerBn: '' });
    flashSaved('প্রতিষ্ঠানের তথ্য দিয়ে স্বয়ংক্রিয় নথি সক্রিয়');
  };

  const currentLegalDoc = useMemo(
    () => buildUniqueLegalDocument(selectedLegalKind, data),
    [selectedLegalKind, data]
  );

  const currentLegalFieldValue =
    selectedLegalKind === 'privacy'
      ? lp.customPrivacyPolicyBn || ''
      : selectedLegalKind === 'terms'
      ? lp.customTermsBn || ''
      : lp.customDisclaimerBn || '';

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Compact Single-Row Module Summary Bar (Zero Pills, Zero Pulsing Dots) */}
      <div className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {isFreePlan ? 'ফ্রি সার্ভিস প্যাকেজ' : 'পেইড সার্ভিস প্যাকেজ'}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className={monetizationLive ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-slate-500'}>
            {monetizationLive ? 'মনিটাইজেশন চালু' : 'বিজ্ঞাপন বন্ধ'}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            স্লট: {toBnDigits(enabledSlotsCount)}/৪
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            পলিসি চেক: {toBnDigits(auditReport.passCount)}/{toBnDigits(auditReport.totalCount)} সফল
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{savedNotice}</span>
            </span>
          )}
          {activeSection !== 'ads_compliance' && (auditReport.failCount > 0 || auditReport.warnCount > 0) && (
            <button
              type="button"
              onClick={() => setActiveAdminTab('ads_compliance')}
              className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>{toBnDigits(auditReport.failCount + auditReport.warnCount)}টি পলিসি করণীয়</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          VIEW 1: সার্ভিস ও ক্রেডেনশিয়াল (ads_monetization)
      ===================================================================== */}
      {activeSection === 'ads_monetization' && (
        <div className="space-y-5">
          {/* 1A. Service Plan Selection */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  সার্ভিস প্যাকেজ ও মনিটাইজেশন মোড
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  প্রতিষ্ঠানটিকে ফ্রি ওয়েবসাইট (AdSense সমর্থিত) নাকি সম্পূর্ণ বিজ্ঞাপনমুক্ত পেইড সার্ভিস দেওয়া হচ্ছে তা নির্ধারণ করুন।
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={monetizationLive}
                  onChange={(e) => handleToggleMasterSwitch(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                />
                <span>বিজ্ঞাপন প্রদর্শন সক্রিয়</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
              {/* Free Plan */}
              <button
                type="button"
                onClick={() => handleSelectServicePackage('free_with_ads')}
                className={`p-5 text-left transition-colors cursor-pointer ${
                  isFreePlan
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    ফ্রি সার্ভিস (বিজ্ঞাপন সমর্থিত)
                  </span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {isFreePlan ? 'নির্বাচিত' : 'নির্বাচন করুন'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  শিক্ষাপ্রতিষ্ঠানকে বিনামূল্যে ওয়েবসাইট দেওয়ার ক্ষেত্রে Google AdSense পলিসি-সম্মত ও ভিজিটর-বান্ধব বিজ্ঞাপন প্রদর্শন।
                </p>
                <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500">
                  <span>জিরো পপআপ</span>
                  <span aria-hidden="true">·</span>
                  <span>ফর্ম ও ৪0৪ পেইজে অটো-ব্লক</span>
                  <span aria-hidden="true">·</span>
                  <span>অ্যান্টি-টেমপ্লেট সুরক্ষা</span>
                </div>
              </button>

              {/* Paid Plan */}
              <button
                type="button"
                onClick={() => handleSelectServicePackage('premium_ad_free')}
                className={`p-5 text-left transition-colors cursor-pointer ${
                  !isFreePlan
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    পেইড সার্ভিস (বিজ্ঞাপনমুক্ত / নিজস্ব আয়)
                  </span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {!isFreePlan ? 'নির্বাচিত' : 'নির্বাচন করুন'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  ডিফল্টভাবে শতভাগ বিজ্ঞাপনমুক্ত থাকবে। প্রতিষ্ঠান চাইলে নিজেদের AdSense অ্যাকাউন্ট দিয়ে স্বতন্ত্রভাবে মনিটাইজ করতে পারবে।
                </p>
                <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500">
                  <span>শূন্য তৃতীয়-পক্ষ বিজ্ঞাপন</span>
                  <span aria-hidden="true">·</span>
                  <span>ঐচ্ছিক নিজস্ব AdSense</span>
                </div>
              </button>
            </div>

            {!isFreePlan && (
              <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#0d141c] border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>পেইড প্ল্যানে প্রতিষ্ঠানের নিজস্ব AdSense বা স্পন্সর ব্যানার চালু রাখতে চান?</span>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={isSelfMonetizationActive}
                    onChange={(e) => handleToggleMasterSwitch(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 cursor-pointer"
                  />
                  <span>নিজস্ব মনিটাইজেশন চালু</span>
                </label>
              </div>
            )}
          </section>

          {/* 1B. Provider & AdSense Credentials */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  বিজ্ঞাপন নেটওয়ার্ক ও ক্রেডেনশিয়াল
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Google AdSense-এর পাবলিশার আইডি যুক্ত করলে হেডার স্ক্রিপ্ট ও ads.txt স্বয়ংক্রিয়ভাবে প্রস্তুত হয়ে যাবে।
                </p>
              </div>

              {/* Clean Segmented Provider Selector */}
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 w-fit">
                {(
                  [
                    { id: 'adsense', label: 'Google AdSense' },
                    { id: 'other_network', label: 'অন্যান্য নেটওয়ার্ক' },
                    { id: 'custom_model', label: 'ডিরেক্ট স্পন্সর' }
                  ] as const
                ).map((prov) => (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => {
                      updateAdsConfig({ monetizationProvider: prov.id });
                      flashSaved();
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      activeProvider === prov.id
                        ? 'bg-white dark:bg-[#111922] text-slate-900 dark:text-white font-semibold shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
                    }`}
                  >
                    {prov.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 space-y-4">
              {activeProvider === 'adsense' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Google AdSense Publisher ID
                      </label>
                      <input
                        type="text"
                        value={adsConfig.adsensePublisherId || ''}
                        onChange={(e) =>
                          updateAdsConfig({ adsensePublisherId: e.target.value.trim() })
                        }
                        placeholder="ca-pub-1234567890123456"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117] text-slate-900 dark:text-slate-100 focus:border-emerald-700"
                      />
                      <div className="mt-1.5 text-[11px] flex items-center gap-1.5">
                        {!adsConfig.adsensePublisherId ? (
                          <span className="text-slate-500">
                            ফরম্যাট: <code className="font-mono">ca-pub-</code> এর পর ১৬ সংখ্যার আইডি।
                          </span>
                        ) : pubIdValid ? (
                          <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            বৈধ Publisher ID — ads.txt ও স্ক্রিপ্ট প্রস্তুত
                          </span>
                        ) : (
                          <span className="text-rose-700 dark:text-rose-400 inline-flex items-center gap-1 font-medium">
                            <XCircle className="w-3.5 h-3.5" />
                            সঠিক ফরম্যাট নয় (উদাহরণ: ca-pub-1234567890123456)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d141c] p-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            AdSense Auto Ads (সতর্কতার সাথে ব্যবহার করুন)
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            ভিজিটরদের সর্বোচ্চ স্বাচ্ছন্দ্যের জন্য Auto Ads বন্ধ রেখে ম্যানুয়াল ৪টি নিরাপদ স্লট ব্যবহার করাই উত্তম।
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={Boolean(adsConfig.autoAdsEnabled)}
                          onChange={(e) => {
                            updateAdsConfig({ autoAdsEnabled: e.target.checked });
                            flashSaved();
                          }}
                          className="w-4 h-4 accent-emerald-700 mt-0.5 shrink-0 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Next Steps Links */}
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      পরবর্তী ধাপ: প্রতিটি জোনের Ad Slot ID যুক্ত করুন এবং পলিসি অডিট যাচাই করুন।
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveAdminTab('ads_placements')}
                        className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111922] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>প্লেসমেন্ট ও স্লট সেটিংস</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveAdminTab('ads_compliance')}
                        className="px-3.5 py-2 rounded-lg bg-[#0F4C3A] dark:bg-emerald-600 hover:bg-[#0b3c2d] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>পলিসি ও অ্যান্টি-টেমপ্লেট অডিট</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeProvider === 'other_network' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      নেটওয়ার্কের নাম (যেমন: Ezoic, Mediavine, Adsterra)
                    </label>
                    <input
                      type="text"
                      value={adsConfig.otherNetworkName || ''}
                      onChange={(e) => updateAdsConfig({ otherNetworkName: e.target.value })}
                      placeholder="Ezoic / Partner Network"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      গ্লোবাল স্ক্রিপ্ট URL (https://...)
                    </label>
                    <input
                      type="url"
                      value={adsConfig.otherNetworkScriptUrl || ''}
                      onChange={(e) =>
                        updateAdsConfig({ otherNetworkScriptUrl: e.target.value.trim() })
                      }
                      placeholder="https://example-adnetwork.com/loader.js"
                      className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      হেডার ভেরিফিকেশন / এম্বেড কোড (ঐচ্ছিক)
                    </label>
                    <textarea
                      rows={3}
                      value={adsConfig.otherNetworkHeaderCode || ''}
                      onChange={(e) => updateAdsConfig({ otherNetworkHeaderCode: e.target.value })}
                      placeholder="<!-- Third-party ad network verification tag -->"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                    />
                  </div>
                </div>
              )}

              {activeProvider === 'custom_model' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      স্পন্সর / পার্টনারের নাম
                    </label>
                    <input
                      type="text"
                      value={adsConfig.customSponsorName || ''}
                      onChange={(e) => updateAdsConfig({ customSponsorName: e.target.value })}
                      placeholder="উদাহরণ: স্থানীয় লাইব্রেরি / প্রকাশনী"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      স্পন্সর ওয়েবসাইট লিংক (Target URL)
                    </label>
                    <input
                      type="url"
                      value={adsConfig.customDefaultTargetUrl || ''}
                      onChange={(e) => updateAdsConfig({ customDefaultTargetUrl: e.target.value })}
                      placeholder="https://example.com"
                      className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      ডিফল্ট স্পন্সর ব্যানার ছবি
                    </label>
                    <ImageUploader
                      label="ডিফল্ট স্পন্সর ব্যানার"
                      value={adsConfig.customDefaultBannerUrl || ''}
                      onChange={(url) => {
                        updateAdsConfig({ customDefaultBannerUrl: url });
                        flashSaved();
                      }}
                      previewShape="banner"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          VIEW 2: প্লেসমেন্ট ও ভিজিটর সুরক্ষা (ads_placements)
      ===================================================================== */}
      {activeSection === 'ads_placements' && (
        <div className="space-y-5">
          {/* 2A. Visitor Comfort & Better Ads Standard Guardrails */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                ভিজিটর স্বাচ্ছন্দ্য ও Better Ads সুরক্ষা নীতিমালা
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                শিক্ষার্থী ও অভিভাবকরা যেন কোনোভাবেই বিরক্ত না হন — জিরো পপআপ, জিরো ইন্টারস্টিশিয়াল এবং স্বয়ংক্রিয় রুট সুরক্ষা।
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {/* Row 1: Max Ads Density Cap */}
              <div className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      পেইজপ্রতি সর্বোচ্চ বিজ্ঞাপন (ডেস্কটপ)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      আদর্শ সীমা: ২ থেকে ৩টি স্লট
                    </p>
                  </div>
                  <select
                    value={vp.maxAdsPerPageDesktop}
                    onChange={(e) =>
                      handleUpdateVisitorProtection({
                        maxAdsPerPageDesktop: Number(e.target.value)
                      })
                    }
                    className="px-3 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                  >
                    <option value={1}>সর্বোচ্চ ১টি</option>
                    <option value={2}>সর্বোচ্চ ২টি</option>
                    <option value={3}>সর্বোচ্চ ৩টি (প্রস্তাবিত)</option>
                    <option value={4}>সর্বোচ্চ ৪টি</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      পেইজপ্রতি সর্বোচ্চ বিজ্ঞাপন (মোবাইল)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      ছোট স্ক্রিনে বিরক্তি এড়াতে ১–২টি সীমাবদ্ধ রাখুন
                    </p>
                  </div>
                  <select
                    value={vp.maxAdsPerPageMobile}
                    onChange={(e) =>
                      handleUpdateVisitorProtection({
                        maxAdsPerPageMobile: Number(e.target.value)
                      })
                    }
                    className="px-3 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                  >
                    <option value={0}>মোবাইলে সম্পূর্ণ বন্ধ</option>
                    <option value={1}>সর্বোচ্চ ১টি</option>
                    <option value={2}>সর্বোচ্চ ২টি (প্রস্তাবিত)</option>
                    <option value={3}>সর্বোচ্চ ৩টি</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Policy Protection Toggles */}
              <div className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vp.blockOnSensitivePages}
                    onChange={(e) =>
                      handleUpdateVisitorProtection({ blockOnSensitivePages: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-700 mt-0.5 shrink-0 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      ভর্তি, টিউশন ফি, যোগাযোগ, আইনি পাতা ও ৪0৪-এ অটো-ব্লক
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      ফর্ম পূরণ বা এরর পেইজে কখনোই বিজ্ঞাপন লোড হবে না (AdSense বাধ্যতামূলক পলিসি)।
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vp.hideHeaderAdOnMobile}
                    onChange={(e) =>
                      handleUpdateVisitorProtection({ hideHeaderAdOnMobile: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-700 mt-0.5 shrink-0 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      মোবাইলে হেডার-বটম অ্যাড লুকিয়ে রাখুন
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      মোবাইলে ওয়েবসাইট খোলার সাথে সাথেই মূল তথ্য দেখাবে — কোনো অ্যাড স্ক্রিন দখল করবে না।
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adsConfig.showSponsoredLabel !== false}
                    onChange={(e) => {
                      updateAdsConfig({ showSponsoredLabel: e.target.checked });
                      flashSaved();
                    }}
                    className="w-4 h-4 accent-emerald-700 mt-0.5 shrink-0 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      স্পষ্ট "বিজ্ঞাপন · Advertisement" ডিসক্লোজার দেখান
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      ভুল ক্লিক (Invalid Traffic) প্রতিরোধ করে অ্যাডসেন্স অ্যাকাউন্ট নিরাপদ রাখে।
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vp.cookieConsentNoticeEnabled !== false}
                    onChange={(e) =>
                      handleUpdateVisitorProtection({
                        cookieConsentNoticeEnabled: e.target.checked
                      })
                    }
                    className="w-4 h-4 accent-emerald-700 mt-0.5 shrink-0 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      নন-ইন্ট্রুসিভ কুকি ও প্রাইভেসি নোটিশ বার
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      কেবল মনিটাইজেশন চালু থাকলে নিচে ছোট, একবার ক্লিকে বন্ধযোগ্য স্বচ্ছতা বার দেখাবে।
                    </p>
                  </div>
                </label>
              </div>

              {/* Row 3: Thin-Content Guard & Empty Box Suppression */}
              <div className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      থিন-কন্টেন্ট অটো-গার্ড (ন্যূনতম শব্দ)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      নির্ধারিত শব্দের কম তথ্য থাকা পাতায় বিজ্ঞাপন স্বয়ংক্রিয়ভাবে বন্ধ থাকবে
                    </p>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    step={20}
                    value={vp.minWordsForAds}
                    onChange={(e) =>
                      handleUpdateVisitorProtection({
                        minWordsForAds: Math.max(0, Math.min(500, Number(e.target.value) || 0))
                      })
                    }
                    className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums text-right rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                  />
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(adsConfig.showDemoPreviewWhenEmpty)}
                    onChange={(e) => {
                      updateAdsConfig({ showDemoPreviewWhenEmpty: e.target.checked });
                      flashSaved();
                    }}
                    className="w-4 h-4 accent-amber-600 mt-0.5 shrink-0 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      খালি স্লটে লেআউট প্রিভিউ বক্স (কেবল ডিজাইন পরীক্ষার সময়)
                    </p>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400">
                      লাইভ ওয়েবসাইট ও অ্যাডসেন্স রিভিউয়ের সময় অবশ্যই বন্ধ রাখুন।
                    </p>
                  </div>
                </label>
              </div>

              {/* Row 4: Custom Route Exclusion Matrix */}
              <div className="px-5 py-4 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    অতিরিক্ত রুট এক্সক্লুশন (যেসব পাতায় বিজ্ঞাপন দেখাতে চান না)
                  </p>
                  <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                    {toBnDigits(vp.excludedRoutes.length)}টি কাস্টম পাতা বাদ দেওয়া হয়েছে
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {CONFIGURABLE_AD_ROUTES.map((item) => {
                    const autoBlocked =
                      vp.blockOnSensitivePages && SENSITIVE_POLICY_ROUTES.includes(item.route);
                    const manuallyExcluded = vp.excludedRoutes.includes(item.route);
                    const checked = autoBlocked || manuallyExcluded;
                    return (
                      <label
                        key={item.route}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs transition-colors ${
                          checked
                            ? 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d141c] text-slate-700 dark:text-slate-300'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                        } ${autoBlocked ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={autoBlocked}
                          onChange={() => handleToggleExcludedRoute(item.route)}
                          className="w-3.5 h-3.5 accent-emerald-700 shrink-0"
                        />
                        <span className="truncate">{item.labelBn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 2B. 4-Zone Slot Editor */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  বিজ্ঞাপন জোন ও ডিভাইস-ভিত্তিক নিয়ন্ত্রণ
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  প্রতিটি জোনের জন্য ডেস্কটপ ও মোবাইল আলাদাভাবে চালু/বন্ধ এবং Ad Slot ID বা ব্যানার যুক্ত করুন।
                </p>
              </div>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                সক্রিয়: {toBnDigits(enabledSlotsCount)}/৪ জোন
              </span>
            </div>

            {/* Zone Selector Table Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
              {ZONE_ORDER.map((z) => {
                const slot = adsConfig.slots[z];
                const meta = ZONE_META[z];
                const isSelected = selectedZone === z;
                return (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setSelectedZone(z)}
                    className={`p-3.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/25'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono tabular-nums text-slate-500">{meta.indexBn}</span>
                      <span
                        className={
                          slot.enabled
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : 'text-slate-400'
                        }
                      >
                        {slot.enabled ? 'চালু' : 'বন্ধ'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1 truncate">
                      {meta.shortTitle}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Monitor className="w-3 h-3" />
                        {slot.showOnDesktop !== false ? 'চালু' : 'বন্ধ'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Smartphone className="w-3 h-3" />
                        {slot.showOnMobile !== false && !(z === 'header_bottom' && vp.hideHeaderAdOnMobile)
                          ? 'চালু'
                          : 'বন্ধ'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Zone Detail Editor */}
            <div className="p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">{ZONE_META[selectedZone].indexBn}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {ZONE_META[selectedZone].recommendedSize}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {ZONE_META[selectedZone].shortTitle}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {ZONE_META[selectedZone].locationDesc} {ZONE_META[selectedZone].policyNote}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSlotChange({ enabled: !activeSlot.enabled })}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    activeSlot.enabled
                      ? 'bg-[#0F4C3A] dark:bg-emerald-600 text-white'
                      : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {activeSlot.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{activeSlot.enabled ? 'জোনটি চালু আছে' : 'জোনটি বন্ধ আছে'}</span>
                </button>
              </div>

              {/* Device Visibility + In-Feed Position */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Monitor className="w-3.5 h-3.5 text-slate-500" />
                    <span>ডেস্কটপে দেখান</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={activeSlot.showOnDesktop !== false}
                    onChange={(e) => handleSlotChange({ showOnDesktop: e.target.checked })}
                    className="w-4 h-4 accent-emerald-700 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                    <span>মোবাইলে দেখান</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={
                      activeSlot.showOnMobile !== false &&
                      !(selectedZone === 'header_bottom' && vp.hideHeaderAdOnMobile)
                    }
                    disabled={selectedZone === 'header_bottom' && vp.hideHeaderAdOnMobile}
                    onChange={(e) => handleSlotChange({ showOnMobile: e.target.checked })}
                    className="w-4 h-4 accent-emerald-700 cursor-pointer"
                  />
                </label>

                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    CLS উচ্চতা (px)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={50}
                      max={300}
                      value={activeSlot.minHeightPx || 90}
                      onChange={(e) =>
                        handleSlotChange({ minHeightPx: Math.max(50, Number(e.target.value) || 90) })
                      }
                      className="w-16 px-2 py-1 text-xs font-mono tabular-nums text-right rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                      title="ন্যূনতম উচ্চতা"
                    />
                    <span className="text-xs text-slate-400">–</span>
                    <input
                      type="number"
                      min={60}
                      max={360}
                      value={activeSlot.maxHeightPx || 140}
                      onChange={(e) =>
                        handleSlotChange({ maxHeightPx: Math.max(60, Number(e.target.value) || 140) })
                      }
                      className="w-16 px-2 py-1 text-xs font-mono tabular-nums text-right rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                      title="সর্বোচ্চ উচ্চতা"
                    />
                  </div>
                </div>
              </div>

              {selectedZone === 'home_infeed' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-[#0d141c] border border-slate-200 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      হোমপেজের কোন সেকশনের পর ইন-ফিড বিজ্ঞাপন বসবে?
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      স্বাভাবিক পড়ার ছন্দ বজায় রাখতে ৩য় থেকে ৬ষ্ঠ সেকশনের পরে বসানো আদর্শ।
                    </p>
                  </div>
                  <select
                    value={adsConfig.infeedAfterSectionOrder ?? 4}
                    onChange={(e) => {
                      updateAdsConfig({ infeedAfterSectionOrder: Number(e.target.value) });
                      flashSaved();
                    }}
                    className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                  >
                    {sortedHomeSections
                      .filter((s) => s.visible)
                      .map((sec, idx) => (
                        <option key={sec.id} value={idx + 1}>
                          {toBnDigits(idx + 1)} নম্বর সেকশনের পর ({sec.titleBn || sec.nameBn})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Slot Mode Selector */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    এই জোনের বিজ্ঞাপন ধরন
                  </span>
                  <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                    {(
                      [
                        { id: 'adsense' as AdSlotMode, label: 'AdSense Unit' },
                        { id: 'other_network' as AdSlotMode, label: 'অন্যান্য নেটওয়ার্ক' },
                        { id: 'custom_banner' as AdSlotMode, label: 'ছবি ব্যানার' },
                        { id: 'custom_html' as AdSlotMode, label: 'কাস্টম HTML' }
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSlotChange({ mode: m.id })}
                        className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                          activeSlot.mode === m.id
                            ? 'bg-white dark:bg-[#111922] text-slate-900 dark:text-white font-semibold shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeSlot.mode === 'adsense' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        AdSense Slot ID (data-ad-slot)
                      </label>
                      <input
                        type="text"
                        value={activeSlot.adSlotId || ''}
                        onChange={(e) => handleSlotChange({ adSlotId: e.target.value.trim() })}
                        placeholder="যেমন: 8492017462"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        ফরম্যাট (data-ad-format)
                      </label>
                      <select
                        value={activeSlot.adFormat || 'auto'}
                        onChange={(e) =>
                          handleSlotChange({
                            adFormat: e.target.value as 'auto' | 'horizontal' | 'rectangle'
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                      >
                        <option value="auto">Auto Responsive (প্রস্তাবিত)</option>
                        <option value="horizontal">Horizontal Banner</option>
                        <option value="rectangle">Rectangle</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <label className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <span>Full-Width Responsive</span>
                        <input
                          type="checkbox"
                          checked={activeSlot.fullWidthResponsive !== false}
                          onChange={(e) =>
                            handleSlotChange({ fullWidthResponsive: e.target.checked })
                          }
                          className="w-4 h-4 accent-emerald-700 cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {activeSlot.mode === 'other_network' && (
                  <div className="space-y-2 pt-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      নেটওয়ার্ক এম্বেড কোড (স্যান্ডবক্সড iframe-এ নিরাপদভাবে রেন্ডার হবে)
                    </label>
                    <textarea
                      rows={4}
                      value={activeSlot.networkEmbedCode || ''}
                      onChange={(e) => handleSlotChange({ networkEmbedCode: e.target.value })}
                      placeholder="<div id='ad-slot'>...</div>"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                    />
                  </div>
                )}

                {activeSlot.mode === 'custom_banner' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    <div className="md:col-span-2">
                      <ImageUploader
                        label="জোনের ব্যানার ছবি"
                        value={activeSlot.imageUrl || ''}
                        onChange={(url) => handleSlotChange({ imageUrl: url })}
                        previewShape="banner"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        ক্লিক লিংক (Target URL)
                      </label>
                      <input
                        type="url"
                        value={activeSlot.targetUrl || ''}
                        onChange={(e) => handleSlotChange({ targetUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        ছবির বিবরণ (Alt Text)
                      </label>
                      <input
                        type="text"
                        value={activeSlot.altText || ''}
                        onChange={(e) => handleSlotChange({ altText: e.target.value })}
                        placeholder="স্পন্সরড ব্যানার"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                      />
                    </div>
                  </div>
                )}

                {activeSlot.mode === 'custom_html' && (
                  <div className="space-y-2 pt-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      কাস্টম HTML / স্পন্সর উইজেট কোড
                    </label>
                    <textarea
                      rows={4}
                      value={activeSlot.htmlContent || ''}
                      onChange={(e) => handleSlotChange({ htmlContent: e.target.value })}
                      placeholder="<a href='...'>...</a>"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          VIEW 3: পলিসি ও অ্যান্টি-টেমপ্লেট অডিট (ads_compliance)
      ===================================================================== */}
      {activeSection === 'ads_compliance' && (
        <div className="space-y-5">
          {/* 3A. Live Factual Readiness Summary */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Google AdSense পলিসি ও অ্যান্টি-টেমপ্লেট অডিট রিপোর্ট
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  এই প্রতিষ্ঠানের বর্তমান আসল ডেটা বিশ্লেষণ করে টেমপ্লেট সাদৃশ্য, কন্টেন্ট গভীরতা ও আইনি প্রস্তুতি যাচাই করা হয়েছে।
                </p>
              </div>

              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 w-fit">
                {(
                  [
                    { id: 'all', label: `সব (${toBnDigits(auditReport.totalCount)})` },
                    {
                      id: 'issues',
                      label: `করণীয় (${toBnDigits(auditReport.failCount + auditReport.warnCount)})`
                    },
                    { id: 'pass', label: `সফল (${toBnDigits(auditReport.passCount)})` }
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAuditFilter(f.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      auditFilter === f.id
                        ? 'bg-white dark:bg-[#111922] text-slate-900 dark:text-white font-semibold shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Clean 4-Column Hairline KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/60 dark:bg-[#0d141c] border-b border-slate-200 dark:border-slate-800">
              <div className="px-5 py-3.5">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">সফল পলিসি চেক</p>
                <p className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {toBnDigits(auditReport.passCount)} / {toBnDigits(auditReport.totalCount)}
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">জরুরি সংশোধন বাকি</p>
                <p
                  className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${
                    auditReport.failCount > 0
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {toBnDigits(auditReport.failCount)}টি
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">ডেমো টেক্সট অবশিষ্ট</p>
                <p
                  className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${
                    auditReport.demoOverlapCount > 0
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {toBnDigits(auditReport.demoOverlapCount)} জায়গায়
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">মোট মৌলিক কন্টেন্ট</p>
                <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {toBnDigits(auditReport.totalUniqueWords)} শব্দ
                </p>
              </div>
            </div>

            {/* Audit Rows Grouped by 4 Real Categories */}
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {AUDIT_CATEGORIES.map((cat) => {
                const catItems = auditReport.items.filter((i) => {
                  if (i.category !== cat) return false;
                  if (auditFilter === 'issues') return i.status !== 'pass';
                  if (auditFilter === 'pass') return i.status === 'pass';
                  return true;
                });
                if (catItems.length === 0) return null;

                return (
                  <div key={cat} className="p-5 space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {AUDIT_CATEGORY_META[cat].titleBn}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {AUDIT_CATEGORY_META[cat].subtitleBn}
                      </p>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                      {catItems.map((item) => (
                        <div
                          key={item.id}
                          className="px-4 py-3 bg-white dark:bg-[#111922] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            {item.status === 'pass' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            ) : item.status === 'warn' ? (
                              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                  {item.titleBn}
                                </span>
                                {item.metricBn && (
                                  <>
                                    <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                      {item.metricBn}
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                                {item.detailBn}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                            <span
                              className={`text-[11px] font-semibold whitespace-nowrap ${
                                item.status === 'pass'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : item.status === 'warn'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-rose-700 dark:text-rose-400'
                              }`}
                            >
                              {item.status === 'pass'
                                ? 'সফল'
                                : item.status === 'warn'
                                ? 'সংশোধনযোগ্য'
                                : 'জরুরি'}
                            </span>

                            {item.status !== 'pass' && item.actionTab && (
                              <button
                                type="button"
                                onClick={() => setActiveAdminTab(item.actionTab!)}
                                className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <span>{item.actionLabelBn || 'সংশোধন'}</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3B. Anti-Template Structural Layout Differentiation */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  অ্যান্টি-টেমপ্লেট স্ট্রাকচারাল লেআউট বৈচিত্র্য (ফ্রি সাইট স্বতন্ত্রতা)
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                একাধিক শিক্ষাপ্রতিষ্ঠানকে ফ্রি ওয়েবসাইট দেওয়ার সময় প্রতিটি সাইটের জন্য ভিন্ন হোমপেজ সেকশন ক্রম ও টোন প্রয়োগ করুন, যাতে গুগল ক্রলার সাইটগুলোকে একই টেমপ্লেটের ক্লোন হিসেবে চিহ্নিত না করে।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
              {ANTI_TEMPLATE_LAYOUT_PROFILES.map((prof, idx) => {
                const isSelected = adsConfig.antiTemplateProfile === prof.id;
                return (
                  <div
                    key={prof.id}
                    className={`p-4 flex flex-col justify-between gap-3 ${
                      idx >= 2 ? 'border-t border-slate-200 dark:border-slate-800' : ''
                    } ${isSelected ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {prof.titleBn}
                        </h4>
                        {isSelected && (
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            সক্রিয় প্রোফাইল
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        {prof.subtitleBn}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        উপযোগী: {prof.bestForBn}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      <span className="text-[11px] font-mono tabular-nums text-slate-500">
                        ইন-ফিড: {toBnDigits(prof.infeedAfterOrder)}নং সেকশনের পর
                      </span>
                      <button
                        type="button"
                        onClick={() => handleApplyAntiTemplateProfile(prof.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-slate-900 dark:bg-slate-700 text-white'
                            : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1117] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {isSelected ? 'পুনরায় প্রয়োগ' : 'লেআউট প্রয়োগ করুন'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          VIEW 4: আইনি পাতা ও ads.txt (ads_legal_pages)
      ===================================================================== */}
      {activeSection === 'ads_legal_pages' && (
        <div className="space-y-5">
          {/* 4A. Official ads.txt Generator & Validator */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ads.txt ফাইল ম্যানেজার (রুট ডোমেইন ভেরিফিকেশন)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  স্ট্যাটিক ZIP এক্সপোর্ট করলে এই ফাইলটি স্বয়ংক্রিয়ভাবে ডোমেইনের রুটে (<code className="font-mono">/ads.txt</code>) সংযুক্ত হবে।
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyAdsTxt}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1117] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedAdsTxt ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAdsTxt ? 'কপি হয়েছে' : 'কপি'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadAdsTxt}
                  disabled={!generatedAdsTxt}
                  className="px-3 py-1.5 rounded-lg bg-[#0F4C3A] dark:bg-emerald-600 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ads.txt ডাউনলোড</span>
                </button>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
                <span>
                  স্বয়ংক্রিয় জেনারেটেড লাইন (অথবা নিচে কাস্টম লাইন লিখুন):
                </span>
                <span className="font-mono tabular-nums text-[11px] text-slate-500">
                  {generatedAdsTxt ? 'ভ্যালিড IAB ফরম্যাট' : 'Publisher ID যুক্ত করা হয়নি'}
                </span>
              </div>
              <textarea
                rows={3}
                value={adsConfig.adsTxtContent || generatedAdsTxt}
                onChange={(e) => {
                  updateAdsConfig({ adsTxtContent: e.target.value });
                  flashSaved();
                }}
                placeholder="google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0"
                className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1117] text-slate-800 dark:text-slate-100"
              />
              {adsConfig.adsTxtContent && (
                <button
                  type="button"
                  onClick={() => {
                    updateAdsConfig({ adsTxtContent: '' });
                    flashSaved('Publisher ID থেকে স্বয়ংক্রিয় ads.txt রিসেট');
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Publisher ID থেকে অটো-জেনারেটে ফিরুন</span>
                </button>
              )}
            </div>
          </section>

          {/* 4B. Institution-Specific Legal Pages Editor */}
          <section className="bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  প্রতিষ্ঠানভিত্তিক ইউনিক আইনি পাতাসমূহ (Google AdSense বাধ্যতামূলক)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  প্রতিটি ফ্রি ওয়েবসাইটের নিজস্ব নাম, EIIN, ঠিকানা ও ইমেইল দিয়ে স্বতন্ত্র পাতা তৈরি হয় এবং ফুটারে ক্রলেবল লিংক যুক্ত থাকে।
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={lp.enabled !== false}
                  onChange={(e) => handleUpdateLegalPages({ enabled: e.target.checked })}
                  className="w-4 h-4 accent-emerald-700 cursor-pointer"
                />
                <span>আইনি পাতা ও ফুটার লিংক চালু</span>
              </label>
            </div>

            <div className="p-5 space-y-4">
              {/* Legal Doc Sub-Switcher + Direct Preview Link */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  {(
                    [
                      { kind: 'privacy' as LegalDocKind, label: 'গোপনীয়তা নীতিমালা (/privacy-policy/)' },
                      { kind: 'terms' as LegalDocKind, label: 'শর্তাবলি (/terms/)' },
                      { kind: 'disclaimer' as LegalDocKind, label: 'ডিসক্লেইমার (/disclaimer/)' }
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => setSelectedLegalKind(item.kind)}
                      className={`px-3 py-1.5 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                        selectedLegalKind === item.kind
                          ? 'bg-white dark:bg-[#111922] text-slate-900 dark:text-white font-semibold shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo(currentLegalDoc.route)}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>পাবলিক পাতা দেখুন</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Editorial Responsibility Note */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    সম্পাদকীয় দায়বদ্ধতা নোট (ঐচ্ছিক — ডিসক্লেইমার পাতায় যুক্ত হবে)
                  </label>
                  <input
                    type="text"
                    value={lp.editorialResponsibilityBn || ''}
                    onChange={(e) =>
                      handleUpdateLegalPages({ editorialResponsibilityBn: e.target.value })
                    }
                    placeholder="উদাহরণ: এই পোর্টালের সকল একাডেমিক তথ্য বিদ্যালয়ের আইসিটি শিক্ষক প্যানেল দ্বারা যাচাইকৃত।"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    সর্বশেষ হালনাগাদ তারিখ
                  </label>
                  <input
                    type="date"
                    value={lp.lastUpdatedDate || new Date().toISOString().slice(0, 10)}
                    onChange={(e) => handleUpdateLegalPages({ lastUpdatedDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                  />
                </div>
              </div>

              {/* Custom Override Textarea + Auto-Generated Live Preview */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {currentLegalDoc.titleBn} — কাস্টম টেক্সট (খালি রাখলে প্রতিষ্ঠানের তথ্য দিয়ে স্বয়ংক্রিয়ভাবে তৈরি হবে)
                  </label>
                  {currentLegalFieldValue && (
                    <button
                      type="button"
                      onClick={() => handleResetLegalDocToAuto(selectedLegalKind)}
                      className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>অটো-জেনারেটেড নথিতে ফিরুন</span>
                    </button>
                  )}
                </div>
                <textarea
                  rows={8}
                  value={currentLegalFieldValue}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (selectedLegalKind === 'privacy') {
                      handleUpdateLegalPages({ customPrivacyPolicyBn: val });
                    } else if (selectedLegalKind === 'terms') {
                      handleUpdateLegalPages({ customTermsBn: val });
                    } else {
                      handleUpdateLegalPages({ customDisclaimerBn: val });
                    }
                  }}
                  placeholder={currentLegalDoc.plainTextBn}
                  className="w-full px-3.5 py-2.5 text-xs leading-relaxed rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1117]"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {currentLegalFieldValue
                    ? 'কাস্টম নথি সক্রিয় আছে।'
                    : `স্বয়ংক্রিয়ভাবে "${data.profile.nameBn}" (EIIN: ${toBnDigits(data.profile.eiin)}, ${data.profile.email})-এর তথ্য ও Google AdSense কুকি ডিসক্লোজারসহ ইউনিক নথি প্রকাশিত হচ্ছে।`}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
