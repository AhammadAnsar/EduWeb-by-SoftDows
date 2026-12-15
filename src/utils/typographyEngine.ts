import {
  BengaliFontId,
  FontStyleId,
  ThemeConfig,
  TypographyConfig,
  TypographyElementKey,
  TypographyElementRule
} from '../types/school';

export const PUBLIC_GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;500;600;700;800&family=Baloo+Da+2:wght@400;500;600;700;800&family=Galada&family=Hind+Siliguri:wght@400;500;600;700&family=Mina:wght@400;700&family=Noto+Sans+Bengali:wght@400;500;600;700;800&family=Noto+Serif+Bengali:wght@400;500;600;700;800&family=Tiro+Bangla:ital@0;1&display=swap';

export interface BengaliFontOption {
  id: BengaliFontId;
  nameBn: string;
  nameEn: string;
  categoryBn: string;
  cssStack: string;
  sampleBn: string;
  weights: number[];
}

export const BENGALI_FONT_CATALOG: BengaliFontOption[] = [
  {
    id: 'noto_serif_bengali',
    nameBn: 'নোটো সেরিফ বাংলা',
    nameEn: 'Noto Serif Bengali',
    categoryBn: 'এডিটোরিয়াল সেরিফ',
    cssStack: "'Noto Serif Bengali', Georgia, Cambria, serif",
    sampleBn: 'শিক্ষা নিয়ে গড়ব দেশ — প্রাতিষ্ঠানিক মুদ্রণ শৈলী',
    weights: [400, 500, 600, 700, 800]
  },
  {
    id: 'hind_siliguri',
    nameBn: 'হিন্দ শিলিগুড়ি',
    nameEn: 'Hind Siliguri',
    categoryBn: 'আধুনিক সানস',
    cssStack: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
    sampleBn: 'ডিজিটাল শিক্ষা বাতায়ন — পরিচ্ছন্ন ও স্পষ্ট বাংলা',
    weights: [400, 500, 600, 700]
  },
  {
    id: 'noto_sans_bengali',
    nameBn: 'নোটো সানস বাংলা',
    nameEn: 'Noto Sans Bengali',
    categoryBn: 'দাপ্তরিক সানস',
    cssStack: "'Noto Sans Bengali', 'Hind Siliguri', system-ui, sans-serif",
    sampleBn: 'বার্ষিক একাডেমিক প্রতিবেদন ও সরকারি তথ্য বাতায়ন',
    weights: [400, 500, 600, 700, 800]
  },
  {
    id: 'tiro_bangla',
    nameBn: 'তিরো বাংলা',
    nameEn: 'Tiro Bangla',
    categoryBn: 'অভিজাত সাহিত্যিক সেরিফ',
    cssStack: "'Tiro Bangla', 'Noto Serif Bengali', Georgia, serif",
    sampleBn: 'ঐতিহ্যবাহী বিদ্যাপীঠ — ক্লাসিক সাহিত্যিক বাংলা লিপি',
    weights: [400]
  },
  {
    id: 'anek_bangla',
    nameBn: 'অনেক বাংলা',
    nameEn: 'Anek Bangla',
    categoryBn: 'জ্যামিতিক আধুনিক',
    cssStack: "'Anek Bangla', 'Hind Siliguri', sans-serif",
    sampleBn: 'স্মার্ট ক্যাম্পাস ও আধুনিক বিজ্ঞানমনস্ক শিক্ষা ব্যবস্থা',
    weights: [400, 500, 600, 700, 800]
  },
  {
    id: 'baloo_da_2',
    nameBn: 'বালু দা ২',
    nameEn: 'Baloo Da 2',
    categoryBn: 'রাউন্ডেড ডিসপ্লে',
    cssStack: "'Baloo Da 2', 'Hind Siliguri', sans-serif",
    sampleBn: 'আনন্দময় পাঠদান ও প্রাণবন্ত বিদ্যালয় প্রাঙ্গণ',
    weights: [400, 500, 600, 700, 800]
  },
  {
    id: 'mina',
    nameBn: 'মিনা',
    nameEn: 'Mina',
    categoryBn: 'কিউরেটেড মডার্ন',
    cssStack: "'Mina', 'Noto Sans Bengali', sans-serif",
    sampleBn: 'শৃঙ্খলা, জ্ঞান ও নৈতিকতার সমন্বয়ে আদর্শ প্রতিষ্ঠান',
    weights: [400, 700]
  },
  {
    id: 'galada',
    nameBn: 'গ্যালাদা',
    nameEn: 'Galada',
    categoryBn: 'ক্যালিগ্রাফিক ডিসপ্লে',
    cssStack: "'Galada', 'Noto Serif Bengali', cursive, serif",
    sampleBn: 'স্বাগতম — গৌরবোজ্জ্বল শিক্ষা ও সংস্কৃতির মিলনমেলা',
    weights: [400]
  }
];

export interface TypographyPairingPreset {
  id: string;
  nameBn: string;
  descBn: string;
  headingFontId: BengaliFontId;
  bodyFontId: BengaliFontId;
  letterSpacingEm: number;
}

export const TYPOGRAPHY_PAIRINGS: TypographyPairingPreset[] = [
  {
    id: 'govt_editorial',
    nameBn: 'সরকারি এডিটোরিয়াল',
    descBn: 'নোটো সেরিফ হেডিং + নোটো সেরিফ বডি',
    headingFontId: 'noto_serif_bengali',
    bodyFontId: 'noto_serif_bengali',
    letterSpacingEm: 0.01
  },
  {
    id: 'modern_portal',
    nameBn: 'আধুনিক ডিজিটাল পোর্টাল',
    descBn: 'অনেক বাংলা হেডিং + হিন্দ শিলিগুড়ি বডি',
    headingFontId: 'anek_bangla',
    bodyFontId: 'hind_siliguri',
    letterSpacingEm: 0
  },
  {
    id: 'classic_literary',
    nameBn: 'ঐতিহ্যবাহী সাহিত্যিক',
    descBn: 'তিরো বাংলা হেডিং + নোটো সানস বডি',
    headingFontId: 'tiro_bangla',
    bodyFontId: 'noto_sans_bengali',
    letterSpacingEm: 0.01
  },
  {
    id: 'vibrant_campus',
    nameBn: 'স্মার্ট ক্যাম্পাস',
    descBn: 'বালু দা ২ হেডিং + হিন্দ শিলিগুড়ি বডি',
    headingFontId: 'baloo_da_2',
    bodyFontId: 'hind_siliguri',
    letterSpacingEm: 0
  }
];

export interface TypographyElementMeta {
  key: TypographyElementKey;
  tagLabel: string;
  labelBn: string;
  descBn: string;
  group: 'headings' | 'body' | 'ui';
  minPx: number;
  maxPx: number;
  defaultRule: TypographyElementRule;
}

export const TYPOGRAPHY_ELEMENTS_META: TypographyElementMeta[] = [
  {
    key: 'h1',
    tagLabel: 'H1',
    labelBn: 'মূল শিরোনাম',
    descBn: 'প্রতিষ্ঠানের প্রধান শিরোনাম ও পেইজ হিরো',
    group: 'headings',
    minPx: 20,
    maxPx: 60,
    defaultRule: { desktopPx: 34, mobilePx: 24, weight: 800, lineHeight: 1.25 }
  },
  {
    key: 'h2',
    tagLabel: 'H2',
    labelBn: 'সেকশন শিরোনাম',
    descBn: 'পেইজ ব্যানার ও প্রধান সেকশন হেডিং',
    group: 'headings',
    minPx: 16,
    maxPx: 48,
    defaultRule: { desktopPx: 26, mobilePx: 20, weight: 700, lineHeight: 1.3 }
  },
  {
    key: 'h3',
    tagLabel: 'H3',
    labelBn: 'সাব-শিরোনাম',
    descBn: 'উপ-বিভাগ ও ফিচার বক্স হেডিং',
    group: 'headings',
    minPx: 14,
    maxPx: 38,
    defaultRule: { desktopPx: 20, mobilePx: 17, weight: 700, lineHeight: 1.35 }
  },
  {
    key: 'h4',
    tagLabel: 'H4',
    labelBn: 'কার্ড শিরোনাম',
    descBn: 'তথ্য কার্ড, নোটিশ ও সার্ভিস বক্স টাইটেল',
    group: 'headings',
    minPx: 13,
    maxPx: 30,
    defaultRule: { desktopPx: 17, mobilePx: 15, weight: 700, lineHeight: 1.4 }
  },
  {
    key: 'h5',
    tagLabel: 'H5',
    labelBn: 'উপ-কার্ড শিরোনাম',
    descBn: 'ফুটার কলাম ও তালিকা হেডিং',
    group: 'headings',
    minPx: 12,
    maxPx: 26,
    defaultRule: { desktopPx: 15, mobilePx: 14, weight: 600, lineHeight: 1.45 }
  },
  {
    key: 'h6',
    tagLabel: 'H6',
    labelBn: 'ক্ষুদ্র শিরোনাম',
    descBn: 'ছোট লেবেল ও সাব-হেডার',
    group: 'headings',
    minPx: 11,
    maxPx: 22,
    defaultRule: { desktopPx: 13, mobilePx: 12, weight: 600, lineHeight: 1.45 }
  },
  {
    key: 'body',
    tagLabel: 'Body',
    labelBn: 'মূল বেস টেক্সট',
    descBn: 'ওয়েবসাইটের সাধারণ লেখা, টেবিল ও তালিকা',
    group: 'body',
    minPx: 12,
    maxPx: 22,
    defaultRule: { desktopPx: 15, mobilePx: 14, weight: 400, lineHeight: 1.75 }
  },
  {
    key: 'paragraph',
    tagLabel: 'P',
    labelBn: 'অনুচ্ছেদ (Paragraph)',
    descBn: 'ইতিহাস, বাণী, বিবরণ ও নোটিশের মূল পাঠ্য',
    group: 'body',
    minPx: 12,
    maxPx: 24,
    defaultRule: { desktopPx: 15, mobilePx: 14, weight: 400, lineHeight: 1.82 }
  },
  {
    key: 'nav',
    tagLabel: 'Nav',
    labelBn: 'মেনু ও নেভিগেশন',
    descBn: 'প্রধান নেভিগেশন বার ও ড্রপডাউন লিংক',
    group: 'ui',
    minPx: 11,
    maxPx: 20,
    defaultRule: { desktopPx: 14, mobilePx: 13, weight: 600, lineHeight: 1.4 }
  },
  {
    key: 'button',
    tagLabel: 'Btn',
    labelBn: 'বাটন টেক্সট',
    descBn: 'সকল অ্যাকশন বাটন ও সিটিএ লিংক',
    group: 'ui',
    minPx: 11,
    maxPx: 20,
    defaultRule: { desktopPx: 13, mobilePx: 12, weight: 600, lineHeight: 1.35 }
  },
  {
    key: 'caption',
    tagLabel: 'Small',
    labelBn: 'ক্যাপশন ও মেটাডেটা',
    descBn: 'তারিখ, ছবির ক্যাপশন ও ক্ষুদ্র টীকা',
    group: 'ui',
    minPx: 10,
    maxPx: 16,
    defaultRule: { desktopPx: 12, mobilePx: 11, weight: 500, lineHeight: 1.5 }
  },
  {
    key: 'ticker',
    tagLabel: 'Notice',
    labelBn: 'জরুরি নোটিশ স্ট্রিপ',
    descBn: 'স্ক্রলিং জরুরি নোটিশ শিরোনাম',
    group: 'ui',
    minPx: 11,
    maxPx: 20,
    defaultRule: { desktopPx: 14, mobilePx: 12, weight: 500, lineHeight: 1.4 }
  }
];

export const DEFAULT_TYPOGRAPHY_ELEMENTS: Record<
  TypographyElementKey,
  TypographyElementRule
> = TYPOGRAPHY_ELEMENTS_META.reduce(
  (acc, item) => {
    acc[item.key] = { ...item.defaultRule, customized: false };
    return acc;
  },
  {} as Record<TypographyElementKey, TypographyElementRule>
);

export const DEFAULT_TYPOGRAPHY_CONFIG: TypographyConfig = {
  headingFontId: 'noto_serif_bengali',
  bodyFontId: 'noto_serif_bengali',
  autoScaleMobile: true,
  mobileScaleRatio: 0.84,
  letterSpacingEm: 0.01,
  elements: DEFAULT_TYPOGRAPHY_ELEMENTS
};

export function mapLegacyFontStyleToBengaliFont(fontStyle?: FontStyleId): BengaliFontId {
  if (fontStyle === 'modern_sans') return 'hind_siliguri';
  if (fontStyle === 'classic_bangla') return 'noto_sans_bengali';
  return 'noto_serif_bengali';
}

export function mapBengaliFontToLegacyStyle(fontId: BengaliFontId): FontStyleId {
  if (fontId === 'hind_siliguri' || fontId === 'anek_bangla' || fontId === 'baloo_da_2') {
    return 'modern_sans';
  }
  if (fontId === 'noto_sans_bengali' || fontId === 'mina') {
    return 'classic_bangla';
  }
  return 'editorial_serif';
}

export function getBengaliFontStack(fontId?: BengaliFontId): string {
  const found = BENGALI_FONT_CATALOG.find((f) => f.id === fontId);
  return found ? found.cssStack : BENGALI_FONT_CATALOG[0].cssStack;
}

export function computeAutoMobilePx(
  key: TypographyElementKey,
  desktopPx: number,
  ratio = 0.84
): number {
  const meta = TYPOGRAPHY_ELEMENTS_META.find((m) => m.key === key);
  const minVal = meta ? Math.max(10, meta.minPx - 2) : 11;
  const maxVal = meta ? meta.maxPx : 48;
  // Body/UI text scales more gently than display headings so mobile stays legible
  const effectiveRatio =
    meta?.group === 'headings' ? ratio : Math.min(0.95, ratio + 0.09);
  const scaled = Math.round(desktopPx * effectiveRatio);
  return Math.max(minVal, Math.min(maxVal, Math.min(desktopPx, scaled)));
}

export function resolveTypographyConfig(theme?: Partial<ThemeConfig>): TypographyConfig {
  const fallbackFont = mapLegacyFontStyleToBengaliFont(theme?.fontStyle);
  const saved = theme?.typography;

  const elements = {} as Record<TypographyElementKey, TypographyElementRule>;
  for (const meta of TYPOGRAPHY_ELEMENTS_META) {
    const raw = saved?.elements?.[meta.key];
    elements[meta.key] = {
      desktopPx: Number(raw?.desktopPx) || meta.defaultRule.desktopPx,
      mobilePx: Number(raw?.mobilePx) || meta.defaultRule.mobilePx,
      weight: Number(raw?.weight) || meta.defaultRule.weight,
      lineHeight: Number(raw?.lineHeight) || meta.defaultRule.lineHeight,
      customized: Boolean(raw?.customized)
    };
  }

  return {
    headingFontId: saved?.headingFontId || fallbackFont,
    bodyFontId: saved?.bodyFontId || fallbackFont,
    autoScaleMobile: saved?.autoScaleMobile !== false,
    mobileScaleRatio:
      typeof saved?.mobileScaleRatio === 'number' && saved.mobileScaleRatio > 0.5
        ? saved.mobileScaleRatio
        : 0.84,
    letterSpacingEm:
      typeof saved?.letterSpacingEm === 'number' ? saved.letterSpacingEm : 0.01,
    elements
  };
}

/**
 * Applies all public-website typography CSS custom properties onto a target document root
 * (both live public DOM and every In-Memory Live Browser Tab) without touching CMS UI.
 */
export function applyTypographyToRoot(rootEl: HTMLElement, theme?: Partial<ThemeConfig>): void {
  const typo = resolveTypographyConfig(theme);
  const headingStack = getBengaliFontStack(typo.headingFontId);
  const bodyStack = getBengaliFontStack(typo.bodyFontId);

  rootEl.style.setProperty('--theme-font', bodyStack);
  rootEl.style.setProperty('--pub-font-heading', headingStack);
  rootEl.style.setProperty('--pub-font-body', bodyStack);
  rootEl.style.setProperty('--pub-letter-spacing', `${typo.letterSpacingEm}em`);

  for (const meta of TYPOGRAPHY_ELEMENTS_META) {
    const rule = typo.elements[meta.key];
    rootEl.style.setProperty(`--pub-${meta.key}-size`, `${rule.desktopPx}px`);
    rootEl.style.setProperty(`--pub-${meta.key}-size-mobile`, `${rule.mobilePx}px`);
    rootEl.style.setProperty(`--pub-${meta.key}-weight`, String(rule.weight));
    rootEl.style.setProperty(`--pub-${meta.key}-lh`, String(rule.lineHeight));
  }
}

/**
 * Computes data attributes for `.public-website-root` so only explicitly customized
 * element overrides take precedence over component Tailwind utilities, while Heading/Body
 * fonts and letter-spacing apply cleanly site-wide immediately.
 */
export function getPublicTypographyDataAttrs(
  theme?: Partial<ThemeConfig>
): Record<string, string | undefined> {
  const typo = resolveTypographyConfig(theme);
  const attrs: Record<string, string | undefined> = {};
  for (const meta of TYPOGRAPHY_ELEMENTS_META) {
    if (typo.elements[meta.key]?.customized) {
      attrs[`data-typo-${meta.key}`] = '1';
    }
  }
  return attrs;
}

/**
 * Generates deterministic standalone CSS rules for Static Site ZIP Export (`exportZip.ts`)
 * so exported HTML matches live preview 1:1.
 */
export function buildStaticTypographyCss(theme?: Partial<ThemeConfig>): string {
  const typo = resolveTypographyConfig(theme);
  const headingStack = getBengaliFontStack(typo.headingFontId);
  const bodyStack = getBengaliFontStack(typo.bodyFontId);

  const varLines = TYPOGRAPHY_ELEMENTS_META.map((m) => {
    const r = typo.elements[m.key];
    return `  --pub-${m.key}-size: ${r.desktopPx}px;
  --pub-${m.key}-size-mobile: ${r.mobilePx}px;
  --pub-${m.key}-weight: ${r.weight};
  --pub-${m.key}-lh: ${r.lineHeight};`;
  }).join('\n');

  const selectorMap: Record<TypographyElementKey, string> = {
    h1: '.public-website-root h1',
    h2: '.public-website-root h2',
    h3: '.public-website-root h3',
    h4: '.public-website-root h4',
    h5: '.public-website-root h5',
    h6: '.public-website-root h6',
    body: '.public-website-root',
    paragraph: '.public-website-root p',
    nav: '.public-website-root header nav a, .public-website-root header nav button',
    button: '.public-website-root main button, .public-website-root main a[role="button"]',
    caption: '.public-website-root small, .public-website-root figcaption',
    ticker: '.public-website-root [data-typo="ticker"], .public-website-root [data-typo="ticker"] button, .public-website-root [data-typo="ticker"] a'
  };

  const activeDesktopRules: string[] = [];
  const activeMobileRules: string[] = [];

  for (const m of TYPOGRAPHY_ELEMENTS_META) {
    if (!typo.elements[m.key]?.customized) continue;
    const sel = selectorMap[m.key];
    activeDesktopRules.push(
      `${sel} { font-size: var(--pub-${m.key}-size) !important; font-weight: var(--pub-${m.key}-weight) !important; line-height: var(--pub-${m.key}-lh) !important; }`
    );
    activeMobileRules.push(
      `  ${sel} { font-size: var(--pub-${m.key}-size-mobile) !important; }`
    );
  }

  return `:root {
  --theme-font: ${bodyStack};
  --pub-font-heading: ${headingStack};
  --pub-font-body: ${bodyStack};
  --pub-letter-spacing: ${typo.letterSpacingEm}em;
${varLines}
}
.public-website-root {
  font-family: var(--pub-font-body);
  letter-spacing: var(--pub-letter-spacing);
}
.public-website-root h1,
.public-website-root h2,
.public-website-root h3,
.public-website-root h4,
.public-website-root h5,
.public-website-root h6 {
  font-family: var(--pub-font-heading) !important;
}
${activeDesktopRules.join('\n')}
${activeMobileRules.length > 0 ? `@media (max-width: 767px) {\n${activeMobileRules.join('\n')}\n}` : ''}`;
}
