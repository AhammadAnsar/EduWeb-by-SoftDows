import { SchoolDatabase, PageRoute } from '../types/school';
import {
  inspectPublicBundlePrivacyLeaks,
  PrivacyLeakDetail,
  sanitizeDatabaseForPublicBundle
} from './publicProjection';
import {
  buildAdsTxtContent,
  evaluateAdSensePolicyAudit,
  isValidAdSensePublisherId,
  resolveAdsConfig
} from './monetizationEngine';
import { resolveTypographyConfig } from './typographyEngine';

export interface PrivacyLeakReport {
  passed: boolean;
  leaks: string[];
  details: PrivacyLeakDetail[];
}

export type AuditSeverity = 'pass' | 'warn' | 'fail';

export type AuditPillarId =
  | 'security_privacy'
  | 'seo_links'
  | 'typography_ux'
  | 'adsense_content'
  | 'assets_hygiene'
  | 'github_cicd';

export interface ReleaseAuditCheckItem {
  id: string;
  pillar: AuditPillarId;
  titleBn: string;
  detailBn: string;
  severity: AuditSeverity;
  fixTab?: string;
  fixActionLabelBn?: string;
}

export interface ReleaseAuditPillarSummary {
  id: AuditPillarId;
  titleBn: string;
  score: number;
  passed: number;
  warnings: number;
  failed: number;
}

export interface ReleaseAuditReport {
  overallScore: number;
  isReadyForPublicGitHub: boolean;
  isReadyForHostedCmsGitHub: boolean;
  passCount: number;
  warnCount: number;
  failCount: number;
  customDomain: string | null;
  totalEstimatedBytes: number;
  oversizedDataUrlCount: number;
  privacyReport: PrivacyLeakReport;
  pillars: ReleaseAuditPillarSummary[];
  checks: ReleaseAuditCheckItem[];
}

const DEFAULT_DEMO_DOMAINS = new Set([
  'localhost',
  '127.0.0.1',
  'example.com',
  'examplehighschool.edu.bd',
  'www.examplehighschool.edu.bd'
]);

/**
 * Extracts a clean custom domain hostname suitable for a GitHub Pages CNAME file,
 * returning null if the configured URL is empty, localhost, a demo placeholder, or github.io.
 */
export function extractCustomDomainForCname(data: SchoolDatabase): string | null {
  const candidates = [data.hostingConfig?.siteDomain, data.seo?.canonicalUrl];
  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      const url = new URL(normalized);
      const host = url.hostname.toLowerCase().replace(/\.$/, '');
      if (
        !host ||
        !host.includes('.') ||
        DEFAULT_DEMO_DOMAINS.has(host) ||
        host.endsWith('.github.io') ||
        host.endsWith('.pages.dev') ||
        host.includes('school-portal.edu.bd')
      ) {
        continue;
      }
      return host;
    } catch {
      continue;
    }
  }
  return null;
}

const VALID_STATIC_ROUTES = new Set<string>([
  '/',
  '/about/',
  '/notices/',
  '/teachers/',
  '/committee/',
  '/former-committee/',
  '/students/',
  '/meritorious/',
  '/academics/',
  '/facilities/',
  '/charter/',
  '/gallery/',
  '/admission/',
  '/fees/',
  '/online-school/',
  '/contact/',
  '/academic/overview/',
  '/academic/classes/',
  '/academic/curriculum/',
  '/academic/syllabus/',
  '/academic/routine/',
  '/academic/exam-routine/',
  '/academic/calendar/',
  '/academic/assessment/',
  '/academic/results/',
  '/academic/resources/',
  '/academic/policies/',
  '/academic/documents/',
  '/privacy-policy/',
  '/terms/',
  '/disclaimer/'
]);

function isRouteLinkValid(route?: string): boolean {
  if (!route) return false;
  const trimmed = route.trim();
  if (!trimmed || trimmed === '#') return false;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) {
    return true;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const withTrailing = normalized.endsWith('/') ? normalized : `${normalized}/`;
  return VALID_STATIC_ROUTES.has(withTrailing);
}

/**
 * Counts embedded base64 data URLs and flags oversized assets (> 500 KB encoded)
 * so admins can compress photos before pushing to GitHub.
 */
function inspectEmbeddedAssets(data: SchoolDatabase): {
  totalBytes: number;
  oversizedCount: number;
} {
  let totalBytes = 0;
  let oversizedCount = 0;

  const visit = (val: unknown) => {
    if (typeof val === 'string') {
      if (val.startsWith('data:')) {
        const approxBytes = Math.round((val.length * 3) / 4);
        totalBytes += approxBytes;
        if (approxBytes > 500 * 1024) {
          oversizedCount += 1;
        }
      }
      return;
    }
    if (Array.isArray(val)) {
      for (const item of val) visit(item);
      return;
    }
    if (val && typeof val === 'object') {
      for (const v of Object.values(val as Record<string, unknown>)) {
        visit(v);
      }
    }
  };

  visit(data);
  return { totalBytes, oversizedCount };
}

/**
 * Runs a comprehensive 6-pillar Pre-Release QA Audit across security/privacy,
 * SEO & route integrity, typography & mobile UX, AdSense compliance, asset hygiene,
 * and GitHub CI/CD readiness.
 */
export function runPreReleaseQaAudit(data: SchoolDatabase): ReleaseAuditReport {
  const checks: ReleaseAuditCheckItem[] = [];

  // 1. SECURITY & PRIVACY PILLAR
  const sanitizedPublic = sanitizeDatabaseForPublicBundle(data);
  const serializedPublic = JSON.stringify(sanitizedPublic);
  const leakDetails = inspectPublicBundlePrivacyLeaks(serializedPublic, data);
  const detectedLeaks = leakDetails.map((d) => `${d.titleBn} — ${d.reasonBn}`);
  const privacyReport: PrivacyLeakReport = {
    passed: leakDetails.length === 0,
    leaks: detectedLeaks,
    details: leakDetails
  };

  if (privacyReport.passed) {
    checks.push({
      id: 'sec-public-leak-scan',
      pillar: 'security_privacy',
      titleBn: 'পাবলিক বান্ডেল প্রাইভেসি ও লিক স্ক্যান (জিরো লিক)',
      detailBn:
        'পাবলিক রিপো থেকে cms-backup.json, অ্যাডমিন পাসওয়ার্ড, আইডি ডাউনলোড পাসওয়ার্ড, প্রাইভেসি PIN, NID এবং ভর্তি আবেদনকারীদের ব্যক্তিগত তথ্য স্বয়ংক্রিয়ভাবে বাদ দেওয়া হয়েছে।',
      severity: 'pass'
    });
  } else {
    const firstLeak = leakDetails[0];
    checks.push({
      id: 'sec-public-leak-scan',
      pillar: 'security_privacy',
      titleBn: `পাবলিক ডাটায় ${leakDetails.length}টি প্রাইভেট তথ্য লিক শনাক্ত হয়েছে`,
      detailBn: `${firstLeak.titleBn}: ${firstLeak.reasonBn} (${firstLeak.howToFixBn})`,
      severity: 'fail',
      fixTab: firstLeak.fixTab || 'staff',
      fixActionLabelBn: 'সংশ্লিষ্ট সেটিংস খুলুন'
    });
  }

  const weakPin =
    !data.headerFooter?.adminPrivacyPin || data.headerFooter.adminPrivacyPin === '1234';
  checks.push({
    id: 'sec-privacy-pin',
    pillar: 'security_privacy',
    titleBn: 'অ্যাডমিন প্রাইভেসি PIN সুরক্ষা',
    detailBn: weakPin
      ? 'ডিফল্ট বা খালি প্রাইভেসি PIN ব্যবহৃত হচ্ছে। হোস্টেড CMS-এ শক্তিশালী PIN নির্ধারণ করা উচিত।'
      : 'কাস্টম প্রাইভেসি PIN সেট করা আছে (পাবলিক রিপোতে এটি কখনোই এক্সপোর্ট হয় না)।',
    severity: weakPin ? 'warn' : 'pass',
    fixTab: 'header_footer',
    fixActionLabelBn: 'হেডার ও প্রাইভেসি PIN'
  });

  const hasSuperAdmin = (data.cmsUsers || []).some(
    (u) => u.role === 'super_admin' && u.status === 'active'
  );
  checks.push({
    id: 'sec-cms-auth-gate',
    pillar: 'security_privacy',
    titleBn: 'হোস্টেড CMS সার্ভার-সাইড লগইন ও পাসওয়ার্ড সেটআপ গেট',
    detailBn: hasSuperAdmin
      ? 'CMS-সহ GitHub রিপোতে প্রথমবার লগইনে বাধ্যতামূলক ৮+ অক্ষরের সুপার অ্যাডমিন পাসওয়ার্ড সেটআপ ও সেশন-সুরক্ষিত API সক্রিয় থাকবে।'
      : 'অন্তত একজন সক্রিয় সুপার অ্যাডমিন ইউজার যুক্ত করুন।',
    severity: hasSuperAdmin ? 'pass' : 'fail',
    fixTab: 'users_roles',
    fixActionLabelBn: 'ইউজার ও রোল'
  });

  // 2. SEO, ROUTES & LINK INTEGRITY PILLAR
  const hasInstitutionName = Boolean(data.profile.nameBn?.trim() && data.profile.nameEn?.trim());
  const hasEiin = Boolean(data.profile.eiin?.trim());
  checks.push({
    id: 'seo-identity',
    pillar: 'seo_links',
    titleBn: 'প্রতিষ্ঠানের নাম (বাংলা ও ইংরেজি) এবং EIIN নম্বর',
    detailBn:
      hasInstitutionName && hasEiin
        ? `${data.profile.nameBn} (${data.profile.nameEn}) · EIIN: ${data.profile.eiin}`
        : 'প্রতিষ্ঠানের পূর্ণ বাংলা/ইংরেজি নাম ও EIIN নম্বর পূরণ করলে SEO ও স্কিমা ডাটা নির্ভুল হয়।',
    severity: hasInstitutionName && hasEiin ? 'pass' : 'fail',
    fixTab: 'profile',
    fixActionLabelBn: 'পরিচিতি সম্পাদনা'
  });

  const hasSeoMeta = Boolean(
    data.seo?.metaTitle?.trim() &&
      data.seo?.metaDescription?.trim() &&
      data.seo.metaDescription.trim().length >= 50
  );
  checks.push({
    id: 'seo-meta-tags',
    pillar: 'seo_links',
    titleBn: 'SEO মেটা টাইটেল ও মেটা বিবরণ',
    detailBn: hasSeoMeta
      ? 'মেটা টাইটেল এবং সার্চ ইঞ্জিন উপযোগী মেটা বিবরণ সেট করা আছে।'
      : 'মেটা টাইটেল বা ন্যূনতম ৫০ অক্ষরের মেটা বিবরণ সম্পূর্ণ নয়।',
    severity: hasSeoMeta ? 'pass' : 'warn',
    fixTab: 'seo',
    fixActionLabelBn: 'এসইও সেটিংস'
  });

  const brokenMenuLabels: string[] = [];
  (data.menuItems || []).forEach((item) => {
    if (!item.visible) return;
    if (!isRouteLinkValid(item.route)) {
      brokenMenuLabels.push(item.labelBn || item.id);
    }
  });
  checks.push({
    id: 'seo-menu-links',
    pillar: 'seo_links',
    titleBn: 'নেভিগেশন মেনু ও ৪০৪ রাউটার লিংক অখণ্ডতা',
    detailBn:
      brokenMenuLabels.length === 0
        ? 'সকল সক্রিয় মেনু আইটেম এবং আইনি পাতা (/privacy-policy/, /terms/, /disclaimer/) বৈধ রুটে যুক্ত আছে।'
        : `${brokenMenuLabels.length}টি মেনু লিংক খালি বা অবৈধ: ${brokenMenuLabels.slice(0, 3).join(', ')}`,
    severity: brokenMenuLabels.length === 0 ? 'pass' : 'fail',
    fixTab: 'header_footer',
    fixActionLabelBn: 'মেনু ঠিক করুন'
  });

  // 3. TYPOGRAPHY & MOBILE UX PILLAR
  const typo = resolveTypographyConfig(data.theme);
  checks.push({
    id: 'ux-typography',
    pillar: 'typography_ux',
    titleBn: 'বাংলা ফন্ট সিস্টেম ও মোবাইল রেসপনসিভ স্কেলিং',
    detailBn: `হেডিং: ${typo.headingFontId} · বডি: ${typo.bodyFontId} · মোবাইল স্কেল: ${typo.autoScaleMobile ? 'অটো' : 'ম্যানুয়াল'} (সব ৮টি বাংলা ফন্ট উভয় রিপোতে লোড হবে)।`,
    severity: 'pass'
  });

  const hasBrandVisuals = Boolean(data.profile.logoUrl && data.profile.heroBannerUrl);
  checks.push({
    id: 'ux-brand-visuals',
    pillar: 'typography_ux',
    titleBn: 'প্রতিষ্ঠানের লোগো ও হিরো ব্যানার',
    detailBn: hasBrandVisuals
      ? 'অফিশিয়াল লোগো এবং হোম হিরো ব্যানার প্রস্তুত রয়েছে।'
      : 'লোগো অথবা হোম হিরো ব্যানার যুক্ত করা হয়নি—পাবলিশের আগে আপলোড করলে ডিজাইন পূর্ণাঙ্গ দেখাবে।',
    severity: hasBrandVisuals ? 'pass' : 'warn',
    fixTab: 'header_footer',
    fixActionLabelBn: 'হেডার ও ব্যানার'
  });

  const hasCoreContent =
    (data.notices || []).length > 0 && (data.staff || []).length > 0;
  checks.push({
    id: 'ux-core-content',
    pillar: 'typography_ux',
    titleBn: 'প্রাথমিক প্রাতিষ্ঠানিক কন্টেন্ট (নোটিশ ও শিক্ষক তালিকা)',
    detailBn: hasCoreContent
      ? `${data.notices.length}টি নোটিশ ও ${data.staff.length} জন শিক্ষক-কর্মচারীর তথ্য যুক্ত রয়েছে।`
      : 'নোটিশ বোর্ড বা শিক্ষক তালিকা খালি রয়েছে।',
    severity: hasCoreContent ? 'pass' : 'warn',
    fixTab: 'notices',
    fixActionLabelBn: 'নোটিশ ও জনবল'
  });

  // 4. ADSENSE & CONTENT COMPLIANCE PILLAR
  const adsConfig = resolveAdsConfig(data.adsConfig);
  const adsAudit = evaluateAdSensePolicyAudit(data);
  const adsTxt = buildAdsTxtContent(adsConfig);

  if (adsConfig.enabled) {
    const validPub = isValidAdSensePublisherId(adsConfig.adsensePublisherId);
    checks.push({
      id: 'ads-publisher-txt',
      pillar: 'adsense_content',
      titleBn: 'AdSense Publisher ID এবং স্বয়ংক্রিয় ads.txt',
      detailBn:
        validPub && adsTxt
          ? `বৈধ Publisher ID (${adsConfig.adsensePublisherId}) পাওয়া গেছে এবং রিপোর রুটে ads.txt তৈরি হবে।`
          : 'বিজ্ঞাপন চালু আছে কিন্তু বৈধ AdSense Publisher ID (ca-pub-...) সেট করা নেই।',
      severity: validPub && adsTxt ? 'pass' : 'warn',
      fixTab: 'ads_monetization',
      fixActionLabelBn: 'মনিটাইজেশন সেটিংস'
    });

    checks.push({
      id: 'ads-policy-score',
      pillar: 'adsense_content',
      titleBn: 'অ্যান্টি-টেমপ্লেট ও AdSense পলিসি রেডিনেস স্কোর',
      detailBn: `বর্তমান পলিসি স্কোর ${adsAudit.readinessPercent}/100 (ভর্তি/ফর্ম পেইজে বিজ্ঞাপন স্বয়ংক্রিয়ভাবে বন্ধ থাকবে)।`,
      severity:
        adsAudit.readinessPercent >= 80
          ? 'pass'
          : adsAudit.readinessPercent >= 55
          ? 'warn'
          : 'fail',
      fixTab: 'ads_compliance',
      fixActionLabelBn: 'পলিসি অডিট'
    });
  } else {
    checks.push({
      id: 'ads-status',
      pillar: 'adsense_content',
      titleBn: 'বিজ্ঞাপন ও আইনি পাতা প্রস্তুতি',
      detailBn:
        'বিজ্ঞাপন বর্তমানে বন্ধ রয়েছে (জিরো এক্সটার্নাল অ্যাড স্ক্রিপ্ট)। তবুও ইউনিক প্রাইভেসি পলিসি, শর্তাবলি ও ডিসক্লেইমার পাতা স্বয়ংক্রিয়ভাবে তৈরি হবে।',
      severity: 'pass'
    });
  }

  // 5. ASSETS & BUNDLE HYGIENE PILLAR
  const { totalBytes, oversizedCount } = inspectEmbeddedAssets(data);
  checks.push({
    id: 'assets-size',
    pillar: 'assets_hygiene',
    titleBn: 'ইমেজ ও মিডিয়া অপ্টিমাইজেশন চেক',
    detailBn:
      oversizedCount === 0
        ? 'কোনো অতিরিক্ত বড় (>৫০০ KB) আনকম্প্রেসড ইমেজ নেই—রিপো হালকা ও দ্রুত লোড হবে।'
        : `${oversizedCount}টি ইমেজ ৫০০ KB-এর বেশি বড়। মিডিয়া ম্যানেজার দিয়ে অপ্টিমাইজ করলে পেজ লোড স্পিড আরও বাড়বে।`,
    severity: oversizedCount === 0 ? 'pass' : 'warn',
    fixTab: 'media_manager',
    fixActionLabelBn: 'মিডিয়া লাইব্রেরি'
  });

  checks.push({
    id: 'assets-zero-bloat',
    pillar: 'assets_hygiene',
    titleBn: 'স্টুডিও ব্লোট ও অব্যবহৃত কোড বর্জন (Zero-Bloat)',
    detailBn:
      'উভয় GitHub রিপো থেকে মাল্টি-প্রজেক্ট স্টুডিও ফাইল, অব্যবহৃত ডেড কোড, এবং ইন্টারনাল প্রম্পট/এসেট স্বয়ংক্রিয়ভাবে বাদ দেওয়া হবে।',
    severity: 'pass'
  });

  // 6. GITHUB & CI/CD READINESS PILLAR
  const customDomain = extractCustomDomainForCname(data);
  checks.push({
    id: 'gh-cname',
    pillar: 'github_cicd',
    titleBn: 'কাস্টম ডোমেইন ও GitHub Pages CNAME ফাইল',
    detailBn: customDomain
      ? `কাস্টম ডোমেইন (${customDomain}) শনাক্ত হয়েছে—স্ট্যাটিক রিপোতে স্বয়ংক্রিয়ভাবে CNAME ফাইল যুক্ত হবে।`
      : 'কাস্টম ডোমেইন সেট করা নেই—রিপো সরাসরি username.github.io/repo-name ঠিকানায় ডিপ্লয় হবে।',
    severity: 'pass'
  });

  checks.push({
    id: 'gh-cicd-workflows',
    pillar: 'github_cicd',
    titleBn: 'GitHub Actions CI/CD, .gitignore ও .env.example',
    detailBn:
      'CMS-ছাড়া রিপোতে deploy-pages.yml এবং CMS-সহ রিপোতে ci-build.yml + .gitignore + .env.example স্বয়ংক্রিয়ভাবে যুক্ত রয়েছে।',
    severity: 'pass'
  });

  // Pillar summaries
  const pillarMeta: { id: AuditPillarId; titleBn: string }[] = [
    { id: 'security_privacy', titleBn: 'প্রাইভেসি ও সিকিউরিটি' },
    { id: 'seo_links', titleBn: 'SEO ও লিংক অখণ্ডতা' },
    { id: 'typography_ux', titleBn: 'ফন্ট ও মোবাইল UX' },
    { id: 'adsense_content', titleBn: 'অ্যাডসেন্স ও নীতিমালা' },
    { id: 'assets_hygiene', titleBn: 'এসেট ও জিরো-ব্লোট' },
    { id: 'github_cicd', titleBn: 'GitHub ও CI/CD' }
  ];

  const pillars: ReleaseAuditPillarSummary[] = pillarMeta.map((pm) => {
    const pChecks = checks.filter((c) => c.pillar === pm.id);
    const passed = pChecks.filter((c) => c.severity === 'pass').length;
    const warnings = pChecks.filter((c) => c.severity === 'warn').length;
    const failed = pChecks.filter((c) => c.severity === 'fail').length;
    const rawScore =
      pChecks.length === 0
        ? 100
        : Math.round(((passed * 1 + warnings * 0.65) / pChecks.length) * 100);
    return {
      id: pm.id,
      titleBn: pm.titleBn,
      score: rawScore,
      passed,
      warnings,
      failed
    };
  });

  const passCount = checks.filter((c) => c.severity === 'pass').length;
  const warnCount = checks.filter((c) => c.severity === 'warn').length;
  const failCount = checks.filter((c) => c.severity === 'fail').length;
  const overallScore = Math.round(
    pillars.reduce((sum, p) => sum + p.score, 0) / Math.max(1, pillars.length)
  );

  return {
    overallScore,
    isReadyForPublicGitHub: privacyReport.passed && brokenMenuLabels.length === 0 && hasInstitutionName,
    isReadyForHostedCmsGitHub: privacyReport.passed && hasSuperAdmin && hasInstitutionName,
    passCount,
    warnCount,
    failCount,
    customDomain,
    totalEstimatedBytes: totalBytes,
    oversizedDataUrlCount: oversizedCount,
    privacyReport,
    pillars,
    checks
  };
}

/**
 * Generates clean, copyable GitHub init & push commands for a school repository.
 */
export function buildGitPushCommands(repoSlug: string, schoolNameEn: string): string {
  const safeSlug =
    repoSlug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'school-website';
  const safeMsg = (schoolNameEn || 'School Website').replace(/"/g, "'");
  return `git init
git add .
git commit -m "Initial release: ${safeMsg}"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/${safeSlug}.git
git push -u origin main`;
}

export const STATIC_EXPORT_ROUTES_LIST: PageRoute[] = [
  '/',
  '/about/',
  '/notices/',
  '/teachers/',
  '/committee/',
  '/former-committee/',
  '/students/',
  '/meritorious/',
  '/academics/',
  '/facilities/',
  '/charter/',
  '/gallery/',
  '/admission/',
  '/fees/',
  '/online-school/',
  '/contact/',
  '/academic/overview/',
  '/academic/classes/',
  '/academic/curriculum/',
  '/academic/syllabus/',
  '/academic/routine/',
  '/academic/exam-routine/',
  '/academic/calendar/',
  '/academic/assessment/',
  '/academic/results/',
  '/academic/resources/',
  '/academic/policies/',
  '/academic/documents/',
  '/privacy-policy/',
  '/terms/',
  '/disclaimer/'
];
