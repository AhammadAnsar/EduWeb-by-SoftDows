/**
 * Centralized Public Website Design System Tokens
 *
 * Crisp White + Deep Institutional Emerald (#005A43)
 * Primary Editorial Face: Noto Serif Bengali
 * Zero Purple/Violet/Indigo gradients, Zero decorative chrome.
 */

export const PUBLIC_DESIGN_TOKENS = {
  colors: {
    canvas: '#FFFFFF',
    subtle: '#F8FAFC',
    muted: '#F1F5F9',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    inkPrimary: '#0F172A',
    inkSecondary: '#334155',
    inkMuted: '#64748B',
    accent: '#005A43',
    accentDark: '#004433',
    accentSoft: '#EDF5F2',
    accentBorder: '#C7DFD7',
    warning: '#B45309',
    danger: '#B91C1C',
  },
  typography: {
    serifBengali: `'Noto Serif Bengali', Georgia, Cambria, "Times New Roman", Times, serif`,
    sansUi: `'Plus Jakarta Sans', 'Noto Serif Bengali', system-ui, -apple-system, sans-serif`,
    monoData: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`,
  },
  layout: {
    maxContainerWidth: '1280px',
    proseMaxWidth: '68ch',
    sectionPaddingY: 'py-10 md:py-14',
    cardSurface: 'bg-white border border-slate-200 rounded-xl',
    subtleSurface: 'bg-slate-50 border border-slate-200 rounded-xl',
    hairlineDivider: 'border-slate-200',
  },
  motion: {
    fastMs: 160,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
} as const;

export const toBanglaDigits = (val: number | string | null | undefined): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};
