import {
  AdPlacementZoneId,
  AdSlotConfig,
  AdsModuleConfig,
  AntiTemplateProfileId,
  LegalPagesConfig,
  PageRoute,
  SchoolDatabase,
  SectionBgTone,
  VisitorProtectionConfig
} from '../types/school';
import { defaultAdsConfig, defaultSchoolData } from '../data/defaultSchoolData';

export const SENSITIVE_POLICY_ROUTES: PageRoute[] = [
  '/admission/',
  '/fees/',
  '/contact/',
  '/privacy-policy/',
  '/terms/',
  '/disclaimer/'
];

export const CONFIGURABLE_AD_ROUTES: Array<{ route: PageRoute; labelBn: string }> = [
  { route: '/', labelBn: 'হোম পেজ (/)' },
  { route: '/about/', labelBn: 'প্রতিষ্ঠান পরিচিতি (/about/)' },
  { route: '/notices/', labelBn: 'নোটিশ বোর্ড (/notices/)' },
  { route: '/teachers/', labelBn: 'শিক্ষক ও কর্মচারী (/teachers/)' },
  { route: '/committee/', labelBn: 'পরিচালনা পর্ষদ (/committee/)' },
  { route: '/students/', labelBn: 'শিক্ষার্থী পরিসংখ্যান (/students/)' },
  { route: '/academics/', labelBn: 'একাডেমিক পোর্টাল (/academics/)' },
  { route: '/meritorious/', labelBn: 'বোর্ড ফলাফল ও কৃতি (/meritorious/)' },
  { route: '/facilities/', labelBn: 'অবকাঠামো ও সহশিক্ষা (/facilities/)' },
  { route: '/gallery/', labelBn: 'ফটো গ্যালারি (/gallery/)' },
  { route: '/charter/', labelBn: 'সিটিজেন চার্টার (/charter/)' },
  { route: '/online-school/', labelBn: 'অনলাইন ক্লাস (/online-school/)' },
  { route: '/admission/', labelBn: 'ভর্তি ফর্ম (/admission/) — সংবেদনশীল' },
  { route: '/fees/', labelBn: 'টিউশন ফি (/fees/) — সংবেদনশীল' },
  { route: '/contact/', labelBn: 'যোগাযোগ ফর্ম (/contact/) — সংবেদনশীল' }
];

export const DEFAULT_VISITOR_PROTECTION: VisitorProtectionConfig = {
  maxAdsPerPageDesktop: 3,
  maxAdsPerPageMobile: 2,
  hideHeaderAdOnMobile: true,
  blockOnSensitivePages: true,
  excludedRoutes: [],
  minWordsForAds: 120,
  cookieConsentNoticeEnabled: true
};

export const DEFAULT_LEGAL_PAGES_CONFIG: LegalPagesConfig = {
  enabled: true,
  lastUpdatedDate: new Date().toISOString().slice(0, 10),
  customPrivacyPolicyBn: '',
  customTermsBn: '',
  customDisclaimerBn: '',
  editorialResponsibilityBn: ''
};

export interface ResolvedAdsConfig extends AdsModuleConfig {
  visitorProtection: VisitorProtectionConfig;
  legalPages: LegalPagesConfig;
}

export function resolveAdsConfig(raw?: Partial<AdsModuleConfig> | null): ResolvedAdsConfig {
  const base = defaultAdsConfig;
  const mergedSlots: Record<AdPlacementZoneId, AdSlotConfig> = {
    header_bottom: {
      showOnDesktop: true,
      showOnMobile: false,
      ...base.slots.header_bottom,
      ...(raw?.slots?.header_bottom || {})
    },
    home_infeed: {
      showOnDesktop: true,
      showOnMobile: true,
      ...base.slots.home_infeed,
      ...(raw?.slots?.home_infeed || {})
    },
    page_bottom: {
      showOnDesktop: true,
      showOnMobile: true,
      ...base.slots.page_bottom,
      ...(raw?.slots?.page_bottom || {})
    },
    footer_top: {
      showOnDesktop: true,
      showOnMobile: true,
      ...base.slots.footer_top,
      ...(raw?.slots?.footer_top || {})
    }
  };

  return {
    ...base,
    ...(raw || {}),
    visitorProtection: {
      ...DEFAULT_VISITOR_PROTECTION,
      ...(raw?.visitorProtection || {}),
      excludedRoutes: Array.isArray(raw?.visitorProtection?.excludedRoutes)
        ? raw.visitorProtection!.excludedRoutes
        : []
    },
    legalPages: {
      ...DEFAULT_LEGAL_PAGES_CONFIG,
      ...(raw?.legalPages || {})
    },
    slots: mergedSlots
  };
}

export function isValidAdSensePublisherId(pubId: string | undefined | null): boolean {
  const trimmed = (pubId || '').trim();
  return /^ca-pub-\d{10,20}$/.test(trimmed);
}

export function extractPubIdDigits(pubId: string | undefined | null): string {
  const trimmed = (pubId || '').trim();
  const match = trimmed.match(/^(?:ca-)?(pub-\d{10,20})$/);
  return match ? match[1] : '';
}

export function buildAdsTxtContent(adsConfig: Partial<AdsModuleConfig> | undefined | null): string {
  const custom = (adsConfig?.adsTxtContent || '').trim();
  if (custom) return custom;
  const pubToken = extractPubIdDigits(adsConfig?.adsensePublisherId);
  if (!pubToken) return '';
  return `google.com, ${pubToken}, DIRECT, f08c47fec0942fa0`;
}

export function isMonetizationLive(adsConfig?: Partial<AdsModuleConfig> | null): boolean {
  if (!adsConfig) return false;
  return (
    Boolean(adsConfig.enabled) &&
    (adsConfig.servicePlan !== 'premium_ad_free' || Boolean(adsConfig.selfMonetizationEnabled))
  );
}

export interface ZoneRenderDecision {
  allowed: boolean;
  showDesktop: boolean;
  showMobile: boolean;
  reason?: string;
}

const HOME_ZONE_PRIORITY: AdPlacementZoneId[] = ['home_infeed', 'footer_top', 'header_bottom'];
const SUBPAGE_ZONE_PRIORITY: AdPlacementZoneId[] = ['page_bottom', 'footer_top', 'header_bottom'];

export function evaluateZoneRenderDecision(params: {
  adsConfig?: Partial<AdsModuleConfig> | null;
  zone: AdPlacementZoneId;
  currentRoute: PageRoute;
  isUnknownRoute?: boolean;
  pageEstimatedWords?: number;
}): ZoneRenderDecision {
  const { zone, currentRoute, isUnknownRoute, pageEstimatedWords } = params;
  const cfg = resolveAdsConfig(params.adsConfig);

  if (!isMonetizationLive(cfg)) {
    return { allowed: false, showDesktop: false, showMobile: false, reason: 'monetization_disabled' };
  }

  if (isUnknownRoute) {
    return { allowed: false, showDesktop: false, showMobile: false, reason: '404_policy_block' };
  }

  const vp = cfg.visitorProtection;
  if (vp.blockOnSensitivePages && SENSITIVE_POLICY_ROUTES.includes(currentRoute)) {
    return { allowed: false, showDesktop: false, showMobile: false, reason: 'sensitive_page_block' };
  }

  if (vp.excludedRoutes.includes(currentRoute)) {
    return { allowed: false, showDesktop: false, showMobile: false, reason: 'route_excluded' };
  }

  if (
    typeof pageEstimatedWords === 'number' &&
    vp.minWordsForAds > 0 &&
    pageEstimatedWords < vp.minWordsForAds
  ) {
    return { allowed: false, showDesktop: false, showMobile: false, reason: 'thin_content_guard' };
  }

  const slot = cfg.slots[zone];
  if (!slot || !slot.enabled) {
    return { allowed: false, showDesktop: false, showMobile: false, reason: 'slot_disabled' };
  }

  // Priority-based per-page ad density enforcement (Better Ads Standard)
  const priorityOrder = currentRoute === '/' ? HOME_ZONE_PRIORITY : SUBPAGE_ZONE_PRIORITY;

  const activeDesktopZones = priorityOrder.filter((z) => {
    const s = cfg.slots[z];
    return Boolean(s?.enabled && s.showOnDesktop !== false);
  });

  const activeMobileZones = priorityOrder.filter((z) => {
    const s = cfg.slots[z];
    if (!s?.enabled || s.showOnMobile === false) return false;
    if (z === 'header_bottom' && vp.hideHeaderAdOnMobile) return false;
    return true;
  });

  const desktopRank = activeDesktopZones.indexOf(zone);
  const mobileRank = activeMobileZones.indexOf(zone);

  const showDesktop =
    desktopRank !== -1 && desktopRank < Math.max(1, Math.min(4, vp.maxAdsPerPageDesktop || 3));
  const showMobile =
    mobileRank !== -1 && mobileRank < Math.max(0, Math.min(3, vp.maxAdsPerPageMobile || 2));

  return {
    allowed: showDesktop || showMobile,
    showDesktop,
    showMobile,
    reason: showDesktop || showMobile ? undefined : 'density_or_device_cap'
  };
}

export function countWords(text: string | undefined | null): number {
  const cleaned = (text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 0;
  return cleaned.split(' ').filter(Boolean).length;
}

export function estimateRouteWordCount(route: PageRoute, data: SchoolDatabase): number {
  const p = data.profile;
  if (route === '/') {
    const noticeText = (data.notices || []).slice(0, 8).map((n) => `${n.titleBn} ${n.contentBn || n.summaryBn || ''}`).join(' ');
    const actText = (data.recentActivities || []).map((a) => `${a.titleBn} ${a.summaryBn || ''}`).join(' ');
    return (
      countWords(p.nameBn) +
      countWords(p.historyBn) +
      countWords(p.headMessageBn) +
      countWords(p.chairmanMessageBn) +
      countWords(noticeText) +
      countWords(actText) +
      160
    );
  }
  if (route === '/about/') {
    return countWords(p.historyBn) + countWords(p.headMessageBn) + countWords(p.chairmanMessageBn) + 140;
  }
  if (route === '/notices/') {
    return (
      (data.notices || []).reduce((sum, n) => sum + countWords(n.titleBn) + countWords(n.contentBn || n.summaryBn), 0) + 100
    );
  }
  if (route === '/teachers/') {
    return (data.staff || []).length * 16 + 80;
  }
  if (route === '/charter/') {
    return (
      (data.citizenCharter || []).reduce((sum, c) => sum + countWords(c.serviceNameBn) + countWords(c.processBn), 0) +
      100
    );
  }
  // Other structured academic/directory pages have substantial institutional tables & guides
  return 260;
}

export type LegalDocKind = 'privacy' | 'terms' | 'disclaimer';

export interface GeneratedLegalSection {
  headingBn: string;
  bodyBn: string;
}

export interface GeneratedLegalDocument {
  kind: LegalDocKind;
  route: PageRoute;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  lastUpdatedBn: string;
  sections: GeneratedLegalSection[];
  plainTextBn: string;
}

const toBnDigits = (val: string | number): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

export function buildUniqueLegalDocument(
  kind: LegalDocKind,
  data: SchoolDatabase
): GeneratedLegalDocument {
  const p = data.profile;
  const ads = resolveAdsConfig(data.adsConfig);
  const schoolName = p.nameBn || 'শিক্ষাপ্রতিষ্ঠান';
  const schoolEn = p.nameEn || 'Educational Institution';
  const address = `${p.village || ''}, ডাকঘর: ${p.postOffice || ''} (${toBnDigits(p.postCode || '')}), ${p.upazila || ''}, ${p.district || ''}`
    .replace(/^,\s*/, '')
    .trim();
  const domain = (data.seo?.canonicalUrl || data.hostingConfig?.siteDomain || 'https://example.edu.bd').replace(/\/$/, '');
  const email = p.email || 'info@school.edu.bd';
  const phone = toBnDigits(p.phone || p.mobile || '');
  const eiin = toBnDigits(p.eiin || '');
  const est = toBnDigits((p.estDate || '1993').split('-')[0]);
  const updated = toBnDigits(ads.legalPages.lastUpdatedDate || new Date().toISOString().slice(0, 10));
  const customEditorial = (ads.legalPages.editorialResponsibilityBn || '').trim();

  if (kind === 'privacy') {
    const customOverride = (ads.legalPages.customPrivacyPolicyBn || '').trim();
    const sections: GeneratedLegalSection[] = customOverride
      ? [
          {
            headingBn: `${schoolName} — গোপনীয়তা নীতিমালা`,
            bodyBn: customOverride
          }
        ]
      : [
          {
            headingBn: '১. পরিচিতি ও অঙ্গীকার',
            bodyBn: `${schoolName} (${schoolEn}, ইআইআইএন: ${eiin}, স্থাপিত: ${est} খ্রি.)-এর অফিশিয়াল ওয়েব পোর্টাল (${domain}) ভিজিট করার জন্য আপনাকে ধন্যবাদ। আমাদের শিক্ষার্থী, অভিভাবক, শিক্ষক ও সকল দর্শনার্থীর ব্যক্তিগত তথ্যের গোপনীয়তা রক্ষা করা আমাদের অগ্রাধিকার। এই নীতিমালায় আমরা কী তথ্য সংগ্রহ করি, কীভাবে তা ব্যবহার করি এবং বিজ্ঞাপন ও কুকি ব্যবস্থাপনা কীভাবে পরিচালিত হয় তা স্পষ্টভাবে উল্লেখ করা হয়েছে।`
          },
          {
            headingBn: '২. আমরা কোন তথ্য সংগ্রহ করি',
            bodyBn: `আমাদের ওয়েবসাইটের সাধারণ একাডেমিক তথ্য, নোটিশ, ফলাফল, সিলেবাস বা রুটিন দেখার জন্য কোনো ব্যক্তিগত তথ্য দেওয়ার প্রয়োজন হয় না। তবে অনলাইন ভর্তি আবেদন বা যোগাযোগ ফর্ম পূরণের সময় শিক্ষার্থী বা অভিভাবকের নাম, মোবাইল নম্বর, ইমেইল ও শিক্ষাগত তথ্য স্বেচ্ছায় প্রদান করা হলে তা কেবল সংশ্লিষ্ট প্রাতিষ্ঠানিক সেবা ও যোগাযোগের কাজে ব্যবহার করা হয়। আমরা কখনোই দর্শনার্থীদের ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা ভাড়া দিই না।`
          },
          {
            headingBn: '৩. গুগল অ্যাডসেন্স (Google AdSense) ও কুকি ব্যবহার',
            bodyBn: `বিনামূল্যে ডিজিটাল শিক্ষাসেবা ও ওয়েবসাইট হোস্টিং রক্ষণাবেক্ষণের সহায়তায় এই পোর্টালে গুগল অ্যাডসেন্স (Google AdSense) বা অনুমোদিত বিজ্ঞাপন নেটওয়ার্কের নন-ইন্ট্রুসিভ বিজ্ঞাপন প্রদর্শিত হতে পারে। গুগলসহ তৃতীয় পক্ষের ভেন্ডররা ব্যবহারকারীর পূর্ববর্তী ভিজিটের ওপর ভিত্তি করে প্রাসঙ্গিক বিজ্ঞাপন দেখাতে কুকি (যেমন DART/Advertising Cookie) ব্যবহার করতে পারে।`
          },
          {
            headingBn: '৪. বিজ্ঞাপন পার্সোনালাইজেশন নিয়ন্ত্রণ (Opt-Out)',
            bodyBn: `যেকোনো দর্শনার্থী চাইলে Google Ads Settings (https://adssettings.google.com/) ভিজিট করে পার্সোনালাইজড বিজ্ঞাপন বন্ধ করতে পারবেন অথবা www.aboutads.info থেকে তৃতীয় পক্ষের কুকি নিয়ন্ত্রণ করতে পারবেন। এছাড়া আপনার ব্রাউজারের সেটিংস থেকেও যেকোনো সময় কুকি নিষ্ক্রিয় বা মুছে ফেলা সম্ভব।`
          },
          {
            headingBn: '৫. শিশু ও শিক্ষার্থীদের অনলাইন নিরাপত্তা',
            bodyBn: `একটি শিক্ষাপ্রতিষ্ঠান হিসেবে আমরা শিক্ষার্থীদের ডিজিটাল নিরাপত্তার প্রতি সর্বোচ্চ শ্রদ্ধাশীল। আমাদের ওয়েবসাইটে কোনো বিভ্রান্তিকর পপআপ, অননুমোদিত ডাউনলোড বা বিরক্তিকর ইন্টারস্টিশিয়াল বিজ্ঞাপন প্রচার করা হয় না। অনলাইন ভর্তি ও টিউশন ফি সংক্রান্ত ফর্ম পেইজগুলো সম্পূর্ণ বিজ্ঞাপনমুক্ত রাখা হয়েছে।`
          },
          {
            headingBn: '৬. যোগাযোগ ও গোপনীয়তা সংক্রান্ত অনুসন্ধান',
            bodyBn: `এই গোপনীয়তা নীতিমালা বা আপনার সংরক্ষিত তথ্য সংশোধন/মুছে ফেলার অনুরোধ করতে সরাসরি ${schoolName}-এর কার্যালয়ে যোগাযোগ করুন — ঠিকানা: ${address}। ফোন: ${phone} এবং ইমেইল: ${email}।`
          }
        ];

    return {
      kind,
      route: '/privacy-policy/',
      titleBn: 'গোপনীয়তা নীতিমালা (Privacy Policy)',
      titleEn: 'Privacy Policy',
      subtitleBn: `${schoolName}-এর ওয়েবসাইট, কুকি ও বিজ্ঞাপন স্বচ্ছতা নীতিমালা`,
      lastUpdatedBn: updated,
      sections,
      plainTextBn: sections.map((s) => `${s.headingBn}\n${s.bodyBn}`).join('\n\n')
    };
  }

  if (kind === 'terms') {
    const customOverride = (ads.legalPages.customTermsBn || '').trim();
    const sections: GeneratedLegalSection[] = customOverride
      ? [
          {
            headingBn: `${schoolName} — ব্যবহারের শর্তাবলি`,
            bodyBn: customOverride
          }
        ]
      : [
          {
            headingBn: '১. শর্তাবলি গ্রহণ',
            bodyBn: `${schoolName} (ইআইআইএন: ${eiin})-এর ওয়েব পোর্টাল (${domain}) ব্যবহার করার মাধ্যমে আপনি এই ব্যবহারের শর্তাবলির সাথে সম্মত হচ্ছেন। এই ওয়েবসাইটের মূল উদ্দেশ্য হলো শিক্ষার্থী, অভিভাবক, শিক্ষক ও প্রাক্তন শিক্ষার্থীদের জন্য প্রাতিষ্ঠানিক নোটিশ, একাডেমিক রুটিন, সিলেবাস, ফলাফল ও ভর্তি সংক্রান্ত নির্ভরযোগ্য তথ্য সহজলভ্য করা।`
          },
          {
            headingBn: '২. প্রাতিষ্ঠানিক তথ্যের মেধাস্বত্ব ও ব্যবহার',
            bodyBn: `এই পোর্টালে প্রকাশিত সকল নোটিশ, ছবি, একাডেমিক ডকুমেন্ট, শিক্ষক-কর্মচারীর তথ্য এবং ইতিহাস ${schoolName}-এর নিজস্ব সম্পদ। ব্যক্তিগত একাডেমিক প্রয়োজনে এগুলো পড়া বা প্রিন্ট করা যাবে, তবে প্রতিষ্ঠানের লিখিত অনুমতি ছাড়া বাণিজ্যিক উদ্দেশ্যে পুনঃপ্রকাশ বা বিকৃত করা নিষিদ্ধ।`
          },
          {
            headingBn: '৩. বিজ্ঞাপন ও স্পন্সরড কন্টেন্ট নীতিমালা',
            bodyBn: `ওয়েবসাইটে প্রদর্শিত কোনো স্পন্সরড ব্যানার বা গুগল অ্যাডসেন্স বিজ্ঞাপন স্পষ্টভাবে "বিজ্ঞাপন" লেবেল দ্বারা চিহ্নিত থাকে। বিজ্ঞাপনে ক্লিক করে আপনি যদি কোনো তৃতীয় পক্ষের ওয়েবসাইটে যান, তবে সেই ওয়েবসাইটের পণ্য, সেবা বা নীতিমালার দায়ভার সংশ্লিষ্ট বিজ্ঞাপনদাতার — ${schoolName}-এর নয়।`
          },
          {
            headingBn: '৪. ব্যবহারকারীর দায়িত্বশীল আচরণ',
            bodyBn: `ভর্তি ফর্ম বা যোগাযোগ ফর্মে অসত্য তথ্য প্রদান, স্প্যামিং, সার্ভারের ক্ষতিসাধন বা অবৈধভাবে ওয়েবসাইটের নিরাপত্তা বিঘ্নিত করার চেষ্টা আইনত দণ্ডনীয়।`
          },
          {
            headingBn: '৫. শর্তাবলি হালনাগাদ ও যোগাযোগ',
            bodyBn: `প্রয়োজন সাপেক্ষে ${schoolName} কর্তৃপক্ষ এই শর্তাবলি হালনাগাদ করার অধিকার সংরক্ষণ করে। যেকোনো প্রশ্নে যোগাযোগ করুন: ${email} অথবা ${phone} (${address})।`
          }
        ];

    return {
      kind,
      route: '/terms/',
      titleBn: 'ব্যবহারের শর্তাবলি (Terms & Conditions)',
      titleEn: 'Terms & Conditions',
      subtitleBn: `${schoolName}-এর ডিজিটাল পোর্টাল ব্যবহারের নীতিমালা`,
      lastUpdatedBn: updated,
      sections,
      plainTextBn: sections.map((s) => `${s.headingBn}\n${s.bodyBn}`).join('\n\n')
    };
  }

  // Disclaimer
  const customOverride = (ads.legalPages.customDisclaimerBn || '').trim();
  const sections: GeneratedLegalSection[] = customOverride
    ? [
        {
          headingBn: `${schoolName} — ডিসক্লেইমার ও তথ্যসূত্র`,
          bodyBn: customOverride
        }
      ]
    : [
        {
          headingBn: '১. প্রাতিষ্ঠানিক তথ্যের যথার্থতা',
          bodyBn: `${schoolName} (ইআইআইএন: ${eiin}, ${p.upazila || ''}, ${p.district || ''})-এর ওয়েব পোর্টালে প্রকাশিত একাডেমিক সময়সূচি, নোটিশ, শিক্ষক তালিকা, শিক্ষার্থী পরিসংখ্যান ও ভর্তি নির্দেশিকা সর্বোচ্চ সতর্কতার সাথে হালনাগাদ করা হয়। তবুও কোনো মুদ্রণজনিত ত্রুটি বা জরুরি পরিবর্তনের ক্ষেত্রে প্রতিষ্ঠানের মূল নোটিশ বোর্ড ও প্রধান শিক্ষকের স্বাক্ষরিত নথি চূড়ান্ত হিসেবে বিবেচিত হবে।`
        },
        {
          headingBn: '২. সম্পাদকীয় দায়িত্ব ও স্বতন্ত্রতা',
          bodyBn:
            customEditorial ||
            `এই ওয়েবসাইটের সকল কন্টেন্ট, নোটিশ ও একাডেমিক নির্দেশনা ${schoolName}-এর নিজস্ব প্রাতিষ্ঠানিক তথ্য ও শিক্ষা মন্ত্রণালয়/বোর্ড নির্দেশিকার আলোকে প্রণীত। এটি কোনো সাধারণ টেমপ্লেট কপি নয় বরং ${p.upazila || ''}, ${p.district || ''} অঞ্চলের শিক্ষার্থীদের জন্য নিবেদিত স্বতন্ত্র প্রাতিষ্ঠানিক তথ্যভাণ্ডার।`
        },
        {
          headingBn: '৩. বহিরাগত ও সরকারি লিংকসমূহ',
          bodyBn: `শিক্ষার্থীদের সুবিধার্থে আমাদের ওয়েবসাইটে শিক্ষা মন্ত্রণালয়, মাউশি, ব্যানবেইস, শিক্ষা বোর্ড ও এনসিটিবি-সহ বিভিন্ন সরকারি ওয়েবসাইটের লিংক যুক্ত করা হয়েছে। বহিরাগত ওয়েবসাইটের কন্টেন্ট বা প্রাপ্যতার ওপর আমাদের সরাসরি নিয়ন্ত্রণ নেই।`
        },
        {
          headingBn: '৪. তথ্য সংশোধন ও অভিযোগ প্রতিকার',
          bodyBn: `পোর্টালের কোনো তথ্যে অসংগতি পরিলক্ষিত হলে তা সংশোধনের জন্য অনুগ্রহ করে ${email} ইমেইলে অথবা ${phone} নম্বরে যোগাযোগ করুন।`
        }
      ];

  return {
    kind,
    route: '/disclaimer/',
    titleBn: 'ডিসক্লেইমার ও সম্পাদকীয় নীতিমালা (Disclaimer)',
    titleEn: 'Disclaimer & Editorial Policy',
    subtitleBn: `${schoolName}-এর তথ্যসূত্র, দায়বদ্ধতা ও সম্পাদকীয় স্বচ্ছতা`,
    lastUpdatedBn: updated,
    sections,
    plainTextBn: sections.map((s) => `${s.headingBn}\n${s.bodyBn}`).join('\n\n')
  };
}

export type AuditCategory = 'anti_template' | 'content_depth' | 'legal_technical' | 'visitor_ux';
export type AuditStatus = 'pass' | 'warn' | 'fail';

export interface PolicyAuditItem {
  id: string;
  category: AuditCategory;
  titleBn: string;
  status: AuditStatus;
  detailBn: string;
  metricBn?: string;
  actionTab?: string;
  actionLabelBn?: string;
}

export interface PolicyAuditReport {
  items: PolicyAuditItem[];
  passCount: number;
  warnCount: number;
  failCount: number;
  totalCount: number;
  readinessPercent: number;
  isReadyForAdSenseReview: boolean;
  totalUniqueWords: number;
  demoOverlapCount: number;
}

export function evaluateAdSensePolicyAudit(data: SchoolDatabase): PolicyAuditReport {
  const ads = resolveAdsConfig(data.adsConfig);
  const vp = ads.visitorProtection;
  const p = data.profile;
  const def = defaultSchoolData;
  const items: PolicyAuditItem[] = [];

  // --- CATEGORY 1: Anti-Template & Originality (Prevents "Template/Scaled Content" rejection) ---
  const sameSchoolName =
    (p.nameBn || '').trim() === def.profile.nameBn.trim() &&
    (p.eiin || '').trim() === def.profile.eiin.trim();
  items.push({
    id: 'unique_identity',
    category: 'anti_template',
    titleBn: 'প্রতিষ্ঠানের নিজস্ব নাম ও ইআইআইএন (EIIN)',
    status: sameSchoolName ? 'warn' : 'pass',
    detailBn: sameSchoolName
      ? 'বর্তমানে ডিফল্ট ডেমো প্রতিষ্ঠানের নাম ও EIIN ব্যবহৃত হচ্ছে। ফ্রি সাইট পাবলিশের আগে প্রতিষ্ঠানের আসল নাম ও EIIN দিন।'
      : `${p.nameBn} (EIIN: ${toBnDigits(p.eiin)}) — স্বতন্ত্র প্রাতিষ্ঠানিক পরিচয় নিশ্চিত।`,
    metricBn: sameSchoolName ? 'ডিফল্ট ডেমো' : `EIIN ${toBnDigits(p.eiin)}`,
    actionTab: 'profile',
    actionLabelBn: 'পরিচিতি আপডেট'
  });

  const historyMatchesDemo =
    (p.historyBn || '').trim() === def.profile.historyBn.trim() || countWords(p.historyBn) < 35;
  items.push({
    id: 'unique_history',
    category: 'anti_template',
    titleBn: 'প্রতিষ্ঠানের নিজস্ব ইতিহাস ও বিবরণী',
    status: historyMatchesDemo ? 'fail' : 'pass',
    detailBn: historyMatchesDemo
      ? 'প্রতিষ্ঠানের ইতিহাস এখনো ডেমো টেক্সট অথবা ৩৫ শব্দের কম। গুগল অ্যাডসেন্স ডুপ্লিকেট ইতিহাসকে টেমপ্লেট সাইট হিসেবে ধরে।'
      : `মৌলিক প্রাতিষ্ঠানিক ইতিহাস যুক্ত আছে (${toBnDigits(countWords(p.historyBn))} শব্দ)।`,
    metricBn: `${toBnDigits(countWords(p.historyBn))} শব্দ`,
    actionTab: 'profile',
    actionLabelBn: 'ইতিহাস লিখুন'
  });

  const headMsgMatchesDemo =
    (p.headMessageBn || '').trim() === def.profile.headMessageBn.trim() ||
    countWords(p.headMessageBn) < 25;
  const chairMsgMatchesDemo =
    (p.chairmanMessageBn || '').trim() === def.profile.chairmanMessageBn.trim() ||
    countWords(p.chairmanMessageBn) < 20;
  const bothMessagesUnique = !headMsgMatchesDemo && !chairMsgMatchesDemo;
  items.push({
    id: 'unique_messages',
    category: 'anti_template',
    titleBn: 'প্রধান শিক্ষক ও সভাপতির মৌলিক বাণী',
    status: bothMessagesUnique ? 'pass' : headMsgMatchesDemo && chairMsgMatchesDemo ? 'fail' : 'warn',
    detailBn: bothMessagesUnique
      ? 'উভয় বাণীই প্রতিষ্ঠানের নিজস্ব ভাষায় কাস্টমাইজ করা হয়েছে।'
      : 'এক বা একাধিক বাণীতে এখনো ডিফল্ট ডেমো লেখা রয়েছে। প্রতিটি ফ্রি ওয়েবসাইটে ইউনিক বাণী থাকলে অ্যাপ্রুভাল হার বহুগুণ বাড়ে।',
    metricBn: bothMessagesUnique ? '২/২ ইউনিক' : !headMsgMatchesDemo || !chairMsgMatchesDemo ? '১/২ ইউনিক' : '০/২ ইউনিক',
    actionTab: 'profile',
    actionLabelBn: 'বাণী সংশোধন'
  });

  const defaultNoticeTitles = new Set((def.notices || []).map((n) => n.titleBn.trim()));
  const originalNoticesCount = (data.notices || []).filter(
    (n) => n.titleBn.trim() && !defaultNoticeTitles.has(n.titleBn.trim())
  ).length;
  items.push({
    id: 'unique_notices',
    category: 'anti_template',
    titleBn: 'প্রতিষ্ঠানের নিজস্ব নোটিশ ও বিজ্ঞপ্তি',
    status: originalNoticesCount >= 3 ? 'pass' : originalNoticesCount >= 1 ? 'warn' : 'fail',
    detailBn:
      originalNoticesCount >= 3
        ? `মোট ${toBnDigits(originalNoticesCount)}টি মৌলিক নোটিশ যুক্ত আছে, যা সাইটটিকে জীবন্ত ও আপডেটেড প্রমাণ করে।`
        : 'কমপক্ষে ৩টি প্রতিষ্ঠানের নিজস্ব আসল নোটিশ প্রকাশ করুন (ডেমো নোটিশ মুছে দিন)।',
    metricBn: `${toBnDigits(originalNoticesCount)}টি মৌলিক`,
    actionTab: 'notices',
    actionLabelBn: 'নোটিশ বোর্ড'
  });

  const seoDescMatchesDemo =
    !(data.seo?.metaDescription || '').trim() ||
    (data.seo?.metaDescription || '').trim() === (def.seo?.metaDescription || '').trim();
  items.push({
    id: 'unique_seo_meta',
    category: 'anti_template',
    titleBn: 'স্বতন্ত্র এসইও (SEO) মেটা বিবরণী ও ডোমেইন',
    status: seoDescMatchesDemo ? 'warn' : 'pass',
    detailBn: seoDescMatchesDemo
      ? 'এসইও সাইট বিবরণী এখনো ডিফল্ট অবস্থায় আছে। প্রতিটি প্রতিষ্ঠানের জন্য ইউনিক মেটা ডেসক্রিপশন ও ক্যানোনিকাল URL দিন।'
      : 'প্রতিষ্ঠানভিত্তিক স্বতন্ত্র এসইও মেটা বিবরণী কনফিগার করা আছে।',
    metricBn: seoDescMatchesDemo ? 'ডিফল্ট' : 'কাস্টমাইজড',
    actionTab: 'seo',
    actionLabelBn: 'এসইও সেটিংস'
  });

  const defaultOrderSig = def.sections.map((s) => `${s.id}:${s.order}:${s.bgStyle || ''}`).join('|');
  const currentOrderSig = (data.sections || []).map((s) => `${s.id}:${s.order}:${s.bgStyle || ''}`).join('|');
  const hasLayoutVariation = Boolean(ads.antiTemplateProfile) || currentOrderSig !== defaultOrderSig;
  items.push({
    id: 'layout_differentiation',
    category: 'anti_template',
    titleBn: 'হোমপেজ স্ট্রাকচারাল লেআউট বৈচিত্র্য',
    status: hasLayoutVariation ? 'pass' : 'warn',
    detailBn: hasLayoutVariation
      ? 'হোমপেজের সেকশন ক্রম ও ভিজ্যুয়াল টোন মূল টেমপ্লেট থেকে স্বতন্ত্রভাবে সাজানো হয়েছে।'
      : 'অন্যান্য ফ্রি সাইট থেকে আলাদা করতে নিচের অ্যান্টি-টেমপ্লেট লেআউট প্রোফাইল থেকে যেকোনো একটি স্ট্রাকচার প্রয়োগ করুন।',
    metricBn: hasLayoutVariation ? 'স্বতন্ত্র লেআউট' : 'ডিফল্ট ক্রম',
    actionTab: 'customizer',
    actionLabelBn: 'থিম ও সেকশন'
  });

  // --- CATEGORY 2: Publisher Content Depth ---
  const totalUniqueWords =
    countWords(p.historyBn) +
    countWords(p.headMessageBn) +
    countWords(p.chairmanMessageBn) +
    (data.notices || []).reduce((s, n) => s + countWords(n.titleBn) + countWords(n.contentBn || n.summaryBn), 0) +
    (data.recentActivities || []).reduce((s, a) => s + countWords(a.titleBn) + countWords(a.summaryBn), 0) +
    (data.citizenCharter || []).reduce((s, c) => s + countWords(c.serviceNameBn) + countWords(c.processBn), 0);

  items.push({
    id: 'content_word_depth',
    category: 'content_depth',
    titleBn: 'সামগ্রিক প্রকাশনা কন্টেন্ট গভীরতা',
    status: totalUniqueWords >= 450 ? 'pass' : totalUniqueWords >= 220 ? 'warn' : 'fail',
    detailBn:
      totalUniqueWords >= 450
        ? `পোর্টালে ${toBnDigits(totalUniqueWords)}টি শব্দের সমৃদ্ধ একাডেমিক ও প্রাতিষ্ঠানিক কন্টেন্ট রয়েছে — "Low Value Content" ঝুঁকি কম।`
        : 'গুগল অ্যাডসেন্সের জন্য ওয়েবসাইটে পর্যাপ্ত মৌলিক লেখা (কমপক্ষে ৪৫০+ শব্দ) থাকা জরুরি। ইতিহাস, কার্যক্রম ও নোটিশ সমৃদ্ধ করুন।',
    metricBn: `${toBnDigits(totalUniqueWords)} শব্দ`,
    actionTab: 'recent_activities',
    actionLabelBn: 'কার্যক্রম যোগ করুন'
  });

  const staffCount = (data.staff || []).length;
  items.push({
    id: 'faculty_directory_depth',
    category: 'content_depth',
    titleBn: 'শিক্ষক-কর্মচারী ও শিক্ষার্থী পরিসংখ্যান',
    status: staffCount >= 5 && (data.studentStats || []).length >= 3 ? 'pass' : 'warn',
    detailBn:
      staffCount >= 5
        ? `${toBnDigits(staffCount)} জন শিক্ষক-কর্মচারী ও ${toBnDigits((data.studentStats || []).length)}টি শ্রেণির পরিসংখ্যান যুক্ত আছে।`
        : 'বাস্তবসম্মত প্রাতিষ্ঠানিক প্রোফাইলের জন্য কমপক্ষে ৫ জন শিক্ষক ও শ্রেণিভিত্তিক পরিসংখ্যান যুক্ত করুন।',
    metricBn: `${toBnDigits(staffCount)} জন`,
    actionTab: 'staff',
    actionLabelBn: 'শিক্ষক তালিকা'
  });

  // --- CATEGORY 3: Legal & Technical AdSense Readiness ---
  const legalEnabled = ads.legalPages.enabled !== false;
  items.push({
    id: 'legal_pages_ready',
    category: 'legal_technical',
    titleBn: 'প্রাইভেসি পলিসি, শর্তাবলি ও ডিসক্লেইমার পাতা',
    status: legalEnabled ? 'pass' : 'fail',
    detailBn: legalEnabled
      ? 'ফুটারে যুক্ত /privacy-policy/, /terms/ ও /disclaimer/ পাতা সক্রিয় আছে (Google AdSense কুকি ডিসক্লোজারসহ)।'
      : 'অ্যাডসেন্স অনুমোদনের জন্য প্রাইভেসি পলিসি, শর্তাবলি ও ডিসক্লেইমার পাতা অবশ্যই চালু রাখতে হবে।',
    metricBn: legalEnabled ? '৩/৩ সক্রিয়' : 'নিষ্ক্রিয়',
    actionTab: 'ads_legal_pages',
    actionLabelBn: 'আইনি পাতা'
  });

  const hasValidContact = Boolean(
    (p.email || '').includes('@') && (p.phone || p.mobile || '').trim().length >= 8 && (p.district || '').trim()
  );
  items.push({
    id: 'contact_transparency',
    category: 'legal_technical',
    titleBn: 'স্বচ্ছ যোগাযোগ তথ্য (ইমেইল, ফোন ও ঠিকানা)',
    status: hasValidContact ? 'pass' : 'fail',
    detailBn: hasValidContact
      ? `বৈধ ইমেইল (${p.email}), ফোন ও পোস্টাল ঠিকানা ফুটার ও যোগাযোগ পেইজে দৃশ্যমান।`
      : 'গুগল রিভিউয়ারদের যাচাইয়ের জন্য বৈধ ইমেইল, ফোন নম্বর এবং পূর্ণ ঠিকানা যুক্ত করুন।',
    metricBn: hasValidContact ? 'যাচাইকৃত' : 'অসম্পূর্ণ',
    actionTab: 'profile',
    actionLabelBn: 'যোগাযোগ তথ্য'
  });

  const needsAdSenseCreds =
    isMonetizationLive(ads) && (ads.monetizationProvider === 'adsense' || !ads.monetizationProvider);
  const pubIdValid = isValidAdSensePublisherId(ads.adsensePublisherId);
  const adsTxtReady = Boolean(buildAdsTxtContent(ads));
  items.push({
    id: 'adsense_id_and_adstxt',
    category: 'legal_technical',
    titleBn: 'Google AdSense পাবলিশার আইডি ও ads.txt',
    status: pubIdValid && adsTxtReady ? 'pass' : needsAdSenseCreds ? 'fail' : 'warn',
    detailBn:
      pubIdValid && adsTxtReady
        ? `বৈধ পাবলিশার আইডি (${ads.adsensePublisherId}) ও ads.txt রুট ফাইল এক্সপোর্টের জন্য প্রস্তুত।`
        : 'বৈধ Google AdSense Publisher ID (ca-pub-XXXXXXXXXXXXXXXX) যুক্ত করলে ads.txt স্বয়ংক্রিয়ভাবে তৈরি হবে।',
    metricBn: pubIdValid ? 'প্রস্তুত' : 'কনফিগার বাকি',
    actionTab: 'ads_monetization',
    actionLabelBn: 'ক্রেডেনশিয়াল'
  });

  // --- CATEGORY 4: Visitor Experience & Better Ads Standard ---
  items.push({
    id: 'sensitive_page_blocking',
    category: 'visitor_ux',
    titleBn: 'ভর্তি, ফি, যোগাযোগ ও ৪0৪ পেইজে অটো-অ্যাড ব্লক',
    status: vp.blockOnSensitivePages ? 'pass' : 'fail',
    detailBn: vp.blockOnSensitivePages
      ? 'ফর্ম ও সংবেদনশীল পেইজগুলোতে স্বয়ংক্রিয়ভাবে বিজ্ঞাপন বন্ধ রাখা হয়েছে (AdSense পলিসি সম্মত)।'
      : 'ভর্তি ফর্ম, টিউশন ফি বা ৪0৪ পেইজে বিজ্ঞাপন দেখানো গুগল পলিসি ও ইউজার এক্সপেরিয়েন্স উভয়ের পরিপন্থী।',
    metricBn: vp.blockOnSensitivePages ? 'সুরক্ষিত' : 'ঝুঁকিপূর্ণ',
    actionTab: 'ads_placements',
    actionLabelBn: 'সুরক্ষা চালু করুন'
  });

  items.push({
    id: 'no_empty_placeholders',
    category: 'visitor_ux',
    titleBn: 'লাইভ সাইটে ফাঁকা অ্যাড বক্স না দেখানো',
    status: !ads.showDemoPreviewWhenEmpty ? 'pass' : 'fail',
    detailBn: !ads.showDemoPreviewWhenEmpty
      ? 'অ্যাড কনফিগার না থাকলে কোনো ফাঁকা বক্স রেন্ডার হয় না — ভিজিটর ও ক্রলার পরিচ্ছন্ন পেইজ দেখবে।'
      : 'ডেমো প্লেসহোল্ডার চালু আছে! লাইভ সাইটে ফাঁকা বিজ্ঞাপন বক্স দেখানো হলে অ্যাডসেন্স রিজেক্ট হতে পারে।',
    metricBn: !ads.showDemoPreviewWhenEmpty ? 'পরিচ্ছন্ন' : 'প্লেসহোল্ডার চালু',
    actionTab: 'ads_placements',
    actionLabelBn: 'প্লেসমেন্ট সেটিংস'
  });

  const densityBalanced =
    vp.maxAdsPerPageDesktop <= 3 && vp.maxAdsPerPageMobile <= 2 && vp.hideHeaderAdOnMobile;
  items.push({
    id: 'visitor_density_balance',
    category: 'visitor_ux',
    titleBn: 'বিরক্তিমুক্ত বিজ্ঞাপন ঘনত্ব ও মোবাইল সুরক্ষা',
    status: densityBalanced ? 'pass' : 'warn',
    detailBn: densityBalanced
      ? `ডেস্কটপে সর্বোচ্চ ${toBnDigits(vp.maxAdsPerPageDesktop)}টি ও মোবাইলে সর্বোচ্চ ${toBnDigits(vp.maxAdsPerPageMobile)}টি স্লট, মোবাইলে হেডার অ্যাড বন্ধ এবং শূন্য পপআপ।`
      : 'মোবাইল ভিজিটরদের স্বাচ্ছন্দ্যের জন্য হেডার অ্যাড মোবাইলে বন্ধ রাখুন এবং পেইজপ্রতি সর্বোচ্চ ২–৩টি স্লট সীমাবদ্ধ রাখুন।',
    metricBn: `D:${toBnDigits(vp.maxAdsPerPageDesktop)} / M:${toBnDigits(vp.maxAdsPerPageMobile)}`,
    actionTab: 'ads_placements',
    actionLabelBn: 'ঘনত্ব সমন্বয়'
  });

  items.push({
    id: 'clear_ad_disclosure',
    category: 'visitor_ux',
    titleBn: 'স্পষ্ট "বিজ্ঞাপন" লেবেল ও কুকি স্বচ্ছতা',
    status: ads.showSponsoredLabel !== false ? 'pass' : 'warn',
    detailBn:
      ads.showSponsoredLabel !== false
        ? 'প্রতিটি বিজ্ঞাপনের উপরে পরিচ্ছন্ন "বিজ্ঞাপন · Sponsored" লেবেল থাকায় ভুল ক্লিক রোধ হয়।'
        : 'ভুল ক্লিক (Accidental Click) রোধ করতে বিজ্ঞাপনের উপরে স্পষ্ট "বিজ্ঞাপন" লেবেল চালু রাখুন।',
    metricBn: ads.showSponsoredLabel !== false ? 'স্বচ্ছ লেবেল' : 'বন্ধ',
    actionTab: 'ads_placements',
    actionLabelBn: 'লেবেল চালু করুন'
  });

  const passCount = items.filter((i) => i.status === 'pass').length;
  const warnCount = items.filter((i) => i.status === 'warn').length;
  const failCount = items.filter((i) => i.status === 'fail').length;
  const totalCount = items.length;
  const readinessPercent = Math.round(((passCount + warnCount * 0.45) / totalCount) * 100);
  const demoOverlapCount = [
    sameSchoolName,
    historyMatchesDemo,
    headMsgMatchesDemo,
    chairMsgMatchesDemo,
    originalNoticesCount < 3,
    seoDescMatchesDemo
  ].filter(Boolean).length;

  return {
    items,
    passCount,
    warnCount,
    failCount,
    totalCount,
    readinessPercent,
    isReadyForAdSenseReview: failCount === 0 && demoOverlapCount <= 1,
    totalUniqueWords,
    demoOverlapCount
  };
}

export interface AntiTemplateLayoutProfile {
  id: AntiTemplateProfileId;
  titleBn: string;
  subtitleBn: string;
  bestForBn: string;
  sectionOrder: string[];
  tones: Record<string, SectionBgTone>;
  infeedAfterOrder: number;
}

export const ANTI_TEMPLATE_LAYOUT_PROFILES: AntiTemplateLayoutProfile[] = [
  {
    id: 'editorial_classic',
    titleBn: 'এডিটোরিয়াল ক্লাসিক আর্কিটেকচার',
    subtitleBn: 'হিরো → বাণী → সেবাবক্স → সাম্প্রতিক কার্যক্রম → পরিচিতি → শিক্ষক → কৃতি',
    bestForBn: 'ঐতিহ্যবাহী উচ্চ বিদ্যালয় ও সরকারি মডেল স্কুল',
    sectionOrder: [
      'ticker',
      'hero',
      'stats',
      'messages',
      'service_boxes',
      'recent_activities',
      'about_summary',
      'teachers_carousel',
      'meritorious_calendar',
      'online_school',
      'students_summary',
      'social_media',
      'gallery_summary'
    ],
    tones: {
      messages: 'white',
      service_boxes: 'slate',
      recent_activities: 'white',
      teachers_carousel: 'tinted',
      online_school: 'white',
      students_summary: 'slate'
    },
    infeedAfterOrder: 5
  },
  {
    id: 'academic_showcase',
    titleBn: 'একাডেমিক ও ফলাফল প্রধান লেআউট',
    subtitleBn: 'হিরো → কৃতি ও ফলাফল → অনলাইন ক্লাস → পরিচিতি → সেবাবক্স → শিক্ষক',
    bestForBn: 'কলেজ ও বোর্ড ফলাফলমুখী শিক্ষাপ্রতিষ্ঠান',
    sectionOrder: [
      'ticker',
      'hero',
      'stats',
      'meritorious_calendar',
      'online_school',
      'about_summary',
      'service_boxes',
      'messages',
      'students_summary',
      'teachers_carousel',
      'recent_activities',
      'gallery_summary',
      'social_media'
    ],
    tones: {
      online_school: 'tinted',
      service_boxes: 'white',
      messages: 'slate',
      students_summary: 'white',
      teachers_carousel: 'slate',
      recent_activities: 'white'
    },
    infeedAfterOrder: 4
  },
  {
    id: 'notice_centric',
    titleBn: 'সেবা ও সাম্প্রতিক কার্যক্রম প্রধান লেআউট',
    subtitleBn: 'হিরো → সেবাবক্স → সাম্প্রতিক কার্যক্রম → শিক্ষক → বাণী → ফলাফল',
    bestForBn: 'ব্যস্ত উপজেলা ও জেলা পর্যায়ের স্কুল-মাদ্রাসা',
    sectionOrder: [
      'ticker',
      'hero',
      'stats',
      'service_boxes',
      'recent_activities',
      'teachers_carousel',
      'messages',
      'about_summary',
      'students_summary',
      'meritorious_calendar',
      'online_school',
      'gallery_summary',
      'social_media'
    ],
    tones: {
      service_boxes: 'tinted',
      recent_activities: 'white',
      teachers_carousel: 'slate',
      messages: 'white',
      students_summary: 'tinted',
      online_school: 'slate'
    },
    infeedAfterOrder: 4
  },
  {
    id: 'community_journal',
    titleBn: 'ক্যাম্পাস জার্নাল ও গ্যালারি প্রধান লেআউট',
    subtitleBn: 'হিরো → পরিচিতি → সাম্প্রতিক কার্যক্রম → গ্যালারি → বাণী → একাডেমিক',
    bestForBn: 'সহশিক্ষা ও সক্রিয় সাংস্কৃতিক কার্যক্রমসমৃদ্ধ প্রতিষ্ঠান',
    sectionOrder: [
      'ticker',
      'hero',
      'stats',
      'about_summary',
      'recent_activities',
      'gallery_summary',
      'messages',
      'service_boxes',
      'meritorious_calendar',
      'teachers_carousel',
      'students_summary',
      'online_school',
      'social_media'
    ],
    tones: {
      recent_activities: 'slate',
      messages: 'tinted',
      service_boxes: 'white',
      teachers_carousel: 'white',
      students_summary: 'slate',
      online_school: 'white'
    },
    infeedAfterOrder: 5
  }
];
