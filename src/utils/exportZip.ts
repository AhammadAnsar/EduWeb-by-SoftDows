import JSZip from 'jszip';
import { SchoolDatabase, PageRoute } from '../types/school';
import { PAGE_METADATA, getDynamicPageMetadata } from '../context/SchoolContext';
import { defaultMenuItems } from '../data/defaultSchoolData';
import { DEFAULT_ACADEMIC_PORTAL_DATA } from '../data/academicPortalData';
import { DEFAULT_ADMISSION_PORTAL_DATA } from '../data/admissionPortalData';
import { DEFAULT_FEES_PORTAL_DATA } from '../data/feesPortalData';
import {
  sanitizeDatabaseForPublicBundle,
  scanPublicOutputForPrivateLeaks
} from './publicProjection';
import {
  buildGitPushCommands,
  extractCustomDomainForCname
} from './releaseAuditEngine';
import { sortBoardResultsDescending } from './schoolCalculators';
import {
  PUBLIC_GOOGLE_FONTS_HREF,
  buildStaticTypographyCss
} from './typographyEngine';
import {
  buildAdsTxtContent,
  buildUniqueLegalDocument,
  estimateRouteWordCount,
  evaluateZoneRenderDecision,
  isValidAdSensePublisherId,
  resolveAdsConfig
} from './monetizationEngine';

let currentRelPrefix = './';

// Eagerly load all source files in /src/ so Vite Source Repo ZIP is 100% complete and ready to push to GitHub
const rawSourceFiles = import.meta.glob('/src/**/*.{ts,tsx,css}', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const toBanglaDigits = (num: number | string | undefined | null): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

const escapeHtml = (str: string | undefined | null): string => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

export const exportJsonBackup = (data: SchoolDatabase) => {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const filename = `${(data.profile.nameEn || 'school_portal')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')}_cms_backup_${new Date().toISOString().slice(0, 10)}.json`;
  downloadBlob(blob, filename);
};

/**
 * Generates a standalone SVG icon string for service boxes or facilities when a custom icon is not uploaded.
 */
function createServiceBoxSvg(iconName: string, colorHex: string = '#006A4E'): string {
  const paths: Record<string, string> = {
    Building2: `<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>`,
    GraduationCap: `<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>`,
    Users: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
    Award: `<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>`,
    BookOpen: `<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>`,
    FileCheck: `<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/>`
  };
  const innerPath = paths[iconName] || paths.Building2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="${colorHex}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${innerPath}</svg>`;
}

/**
 * Extracts a Data URL (base64 or utf8 SVG) into the JSZip instance and returns its relative path inside the repo.
 */
function saveAssetToZip(
  zip: JSZip,
  sourceUrl: string | undefined,
  folder: string,
  baseName: string
): string {
  if (!sourceUrl) return '';

  // Handle data:image/svg+xml;utf8,...
  if (sourceUrl.startsWith('data:image/svg+xml;utf8,')) {
    const svgContent = decodeURIComponent(sourceUrl.replace('data:image/svg+xml;utf8,', ''));
    const filePath = `${folder}/${baseName}.svg`;
    zip.file(filePath, svgContent);
    return filePath;
  }

  // Handle data:image/...;base64,... or data:application/pdf;base64,...
  if (sourceUrl.startsWith('data:')) {
    const match = sourceUrl.match(/^data:([a-zA-Z0-9+.-]+\/[a-zA-Z0-9+.-]+);base64,(.*)$/);
    if (match) {
      const mime = match[1];
      const base64Data = match[2];
      let ext = 'png';
      if (mime.includes('jpeg') || mime.includes('jpg')) ext = 'jpg';
      else if (mime.includes('webp')) ext = 'webp';
      else if (mime.includes('gif')) ext = 'gif';
      else if (mime.includes('svg')) ext = 'svg';
      else if (mime.includes('ico') || mime.includes('icon')) ext = 'ico';
      else if (mime.includes('pdf')) ext = 'pdf';

      const filePath = `${folder}/${baseName}.${ext}`;
      zip.file(filePath, base64Data, { base64: true });
      return filePath;
    }
  }

  // Fallback if user provided an external http(s) URL or local relative path
  return sourceUrl;
}

function resolveRelPath(assetPath: string, isRootPage: boolean): string {
  if (!assetPath) return '';
  if (
    assetPath.startsWith('http://') ||
    assetPath.startsWith('https://') ||
    assetPath.startsWith('data:')
  ) {
    return assetPath;
  }
  const clean = assetPath.replace(/^\.?\//, '');
  const prefix = isRootPage ? './' : currentRelPrefix;
  return `${prefix}${clean}`;
}

function resolveRouteHref(targetRoute: PageRoute | string, isRootPage: boolean): string {
  const prefix = isRootPage ? './' : currentRelPrefix;
  if (!targetRoute || targetRoute === '/') {
    return `${prefix}index.html`;
  }
  if (targetRoute.startsWith('http://') || targetRoute.startsWith('https://')) {
    return targetRoute;
  }
  const cleanDir = targetRoute.replace(/^\/|\/$/g, '');
  return `${prefix}${cleanDir}/index.html`;
}

// All 23 National Emergency Hotlines (8 primary shown on desktop sidebar, 4 on mobile, all 23 in modal)
const EMERGENCY_HOTLINES = [
  { codeBn: '৩৩৩', dial: '333', titleBn: 'সরকারি তথ্য ও সেবা', color: 'from-emerald-600 to-teal-700' },
  { codeBn: '৯৯৯', dial: '999', titleBn: 'জরুরি সেবা (পুলিশ, ফায়ার ও অ্যাম্বুলেন্স)', color: 'from-red-600 to-rose-700' },
  { codeBn: '১০২', dial: '102', titleBn: 'ফায়ার সার্ভিস হটলাইন', color: 'from-orange-500 to-red-600' },
  { codeBn: '১৬১০৭', dial: '16107', titleBn: 'বিআরটিএ সার্ভিস পোর্টাল (বিএসপি)', color: 'from-blue-600 to-indigo-700' },
  { codeBn: '১০৯', dial: '109', titleBn: 'নারী ও শিশু নির্যাতন প্রতিরোধ', color: 'from-purple-600 to-fuchsia-700' },
  { codeBn: '১০৯৮', dial: '1098', titleBn: 'চাইল্ড হেল্পলাইন (শিশু সহায়তা)', color: 'from-sky-500 to-blue-600' },
  { codeBn: '১৬২৬৩', dial: '16263', titleBn: 'স্বাস্থ্য বাতায়ন', color: 'from-teal-600 to-emerald-700' },
  { codeBn: '১৬১২২', dial: '16122', titleBn: 'ভূমি সেবা হটলাইন', color: 'from-green-600 to-emerald-700' },
  { codeBn: '১০৬', dial: '106', titleBn: 'দুদক (দুর্নীতি দমন কমিশন)', color: 'from-slate-700 to-slate-900' },
  { codeBn: '১০৯০', dial: '1090', titleBn: 'দুর্যোগের আগাম বার্তা', color: 'from-amber-600 to-orange-700' },
  { codeBn: '১৬৪৩০', dial: '16430', titleBn: 'সরকারি আইনি সহায়তা', color: 'from-indigo-600 to-blue-800' },
  { codeBn: '১৬১২৩', dial: '16123', titleBn: 'কৃষি কল সেন্টার', color: 'from-lime-600 to-green-700' },
  { codeBn: '১৬৫৬', dial: '16256', titleBn: 'ইউনিয়ন পরিষদ হেল্পলাইন', color: 'from-cyan-600 to-teal-700' },
  { codeBn: '১০৫', dial: '105', titleBn: 'জাতীয় পরিচয়পত্র তথ্য', color: 'from-emerald-700 to-green-800' },
  { codeBn: '১৬১৩৫', dial: '16135', titleBn: 'প্রবাসী কল্যাণ হেল্পলাইন', color: 'from-blue-700 to-indigo-800' },
  { codeBn: '১৬৪৪৫', dial: '16445', titleBn: 'ই-পাসপোর্ট ও ইমিগ্রেশন সেবা', color: 'from-teal-700 to-emerald-900' },
  { codeBn: '১৬৯৯৯', dial: '16999', titleBn: 'বিটিসিএল (BTCL) কল সেন্টার', color: 'from-sky-600 to-blue-800' },
  { codeBn: '১৬১২১', dial: '16121', titleBn: 'ভোক্তা অধিকার সংরক্ষণ হটলাইন', color: 'from-amber-600 to-red-700' },
  { codeBn: '১৬২৬৭', dial: '16267', titleBn: 'নগদ (ডিজিটাল লেনদেন সহায়তা)', color: 'from-orange-600 to-red-600' },
  { codeBn: '১৬২৪৭', dial: '16247', titleBn: 'বিকাশ (উপবৃত্তি ও লেনদেন সহায়তা)', color: 'from-pink-600 to-rose-700' },
  { codeBn: '১০০', dial: '100', titleBn: 'বিটিআরসি (টেলিযোগাযোগ অভিযোগ)', color: 'from-violet-600 to-purple-800' },
  { codeBn: '১০১', dial: '101', titleBn: 'র‍্যাব (RAB) জরুরি সহায়তা', color: 'from-slate-800 to-black' },
  { codeBn: '১৩১', dial: '131', titleBn: 'বাংলাদেশ রেলওয়ে তথ্য সেবা', color: 'from-emerald-600 to-green-800' }
];

/**
 * Bundles all images/icons from the CMS database into the provided JSZip instance
 * under `${assetPrefix}assets/icons` and `${assetPrefix}assets/images`, and returns
 * both the lookup maps and a clean clone of `SchoolDatabase` where all asset URLs point to `/assets/...`.
 */
async function bundleAllCmsAssets(zip: JSZip, data: SchoolDatabase, assetPrefix: string = '') {
  const iconsDir = `${assetPrefix}assets/icons`;
  const imagesDir = `${assetPrefix}assets/images`;
  const docsDir = `${assetPrefix}assets/docs`;

  const stripPrefix = (p: string) => (assetPrefix && p.startsWith(assetPrefix) ? p.slice(assetPrefix.length) : p);

  const logoRel = stripPrefix(saveAssetToZip(zip, data.profile.logoUrl, iconsDir, 'logo'));
  const faviconRel = stripPrefix(
    saveAssetToZip(zip, data.profile.faviconUrl || data.profile.logoUrl, iconsDir, 'favicon')
  );
  const heroBannerRel = stripPrefix(
    saveAssetToZip(zip, data.profile.heroBannerUrl, imagesDir, 'hero-banner')
  );
  const headPhotoRel = stripPrefix(
    saveAssetToZip(zip, data.profile.headPhoto || data.profile.logoUrl, imagesDir, 'headmaster')
  );
  const chairmanPhotoRel = stripPrefix(
    saveAssetToZip(zip, data.profile.chairmanPhoto || data.profile.logoUrl, imagesDir, 'chairman')
  );
  const heritageBgRel = data.profile.heritageBgImageUrl
    ? stripPrefix(saveAssetToZip(zip, data.profile.heritageBgImageUrl, imagesDir, 'heritage-bg'))
    : '';
  const historyBannerRel = data.profile.historyImageUrl
    ? stripPrefix(saveAssetToZip(zip, data.profile.historyImageUrl, imagesDir, 'history-banner'))
    : heroBannerRel;
  const facultyGroupPhotoRel = data.profile.facultyGroupPhotoUrl
    ? stripPrefix(saveAssetToZip(zip, data.profile.facultyGroupPhotoUrl, imagesDir, 'faculty-group-photo'))
    : heroBannerRel;
  const footerCustomLogoRel = data.headerFooter?.footerCustomLogoUrl
    ? stripPrefix(saveAssetToZip(zip, data.headerFooter.footerCustomLogoUrl, iconsDir, 'footer-logo'))
    : '';
  const ogImageRel = data.seo?.ogImage
    ? stripPrefix(saveAssetToZip(zip, data.seo.ogImage, imagesDir, 'og-image'))
    : logoRel;

  const heroBannerSlideMap: Record<string, string> = {};
  (data.profile.heroBannerSlides || []).forEach((sl, idx) => {
    if (sl.imageUrl) {
      heroBannerSlideMap[sl.id || `hb-${idx}`] = stripPrefix(
        saveAssetToZip(zip, sl.imageUrl, imagesDir, `hero-banner-slide-${idx + 1}`)
      );
    }
  });

  // Bundle Citizen Charter PDF (either base64 data URL or fetched from local /assets/... path)
  let charterPdfRel = '';
  const rawCharterPdfUrl =
    data.charterConfig?.pdfUrl || '/assets/aistudio/High_School_Citizen_Charter_6.5_x3__05c34a79.pdf';
  if (rawCharterPdfUrl) {
    if (rawCharterPdfUrl.startsWith('data:')) {
      charterPdfRel = stripPrefix(
        saveAssetToZip(zip, rawCharterPdfUrl, docsDir, 'citizen-charter')
      );
    } else if (rawCharterPdfUrl.startsWith('/') || rawCharterPdfUrl.startsWith('./')) {
      try {
        const resp = await fetch(rawCharterPdfUrl);
        if (resp.ok) {
          const buf = await resp.arrayBuffer();
          const pdfZipPath = `${docsDir}/citizen-charter.pdf`;
          zip.file(pdfZipPath, buf);
          charterPdfRel = stripPrefix(pdfZipPath);
        } else {
          charterPdfRel = rawCharterPdfUrl;
        }
      } catch {
        charterPdfRel = rawCharterPdfUrl;
      }
    } else {
      charterPdfRel = rawCharterPdfUrl;
    }
  }

  const slidePhotoMap: Record<string, string> = {};
  (data.sliderItems || []).forEach((sl, idx) => {
    slidePhotoMap[sl.id] = stripPrefix(
      saveAssetToZip(zip, sl.imageUrl || data.profile.heroBannerUrl, imagesDir, `slide-${idx + 1}`)
    );
  });

  const activityPhotoMap: Record<string, string> = {};
  (data.recentActivities || []).forEach((act, idx) => {
    activityPhotoMap[act.id] = stripPrefix(
      saveAssetToZip(zip, act.imageUrl || data.profile.heroBannerUrl, imagesDir, `activity-${idx + 1}`)
    );
  });

  const socialPhotoMap: Record<string, string> = {};
  (data.socialMedia?.posts || []).forEach((post, idx) => {
    socialPhotoMap[post.id] = stripPrefix(
      saveAssetToZip(zip, post.imageUrl || data.profile.heroBannerUrl, imagesDir, `social-post-${idx + 1}`)
    );
  });

  const facilityPhotoMap: Record<string, string> = {};
  (data.facilities || []).forEach((fac, idx) => {
    facilityPhotoMap[fac.id] = stripPrefix(
      saveAssetToZip(zip, fac.imageUrl || data.profile.heroBannerUrl, imagesDir, `facility-${idx + 1}`)
    );
  });

  const buildingPhotoMap: Record<string, string> = {};
  (data.infrastructureConfig?.buildings || []).forEach((bld, idx) => {
    buildingPhotoMap[bld.id] = stripPrefix(
      saveAssetToZip(zip, bld.imageUrl || data.profile.heroBannerUrl, imagesDir, `building-${idx + 1}`)
    );
  });

  const coCurricularPhotoMap: Record<string, string> = {};
  (data.infrastructureConfig?.coCurricularItems || []).forEach((cc, idx) => {
    coCurricularPhotoMap[cc.id] = stripPrefix(
      saveAssetToZip(zip, cc.imageUrl || data.profile.heroBannerUrl, imagesDir, `cocurricular-${idx + 1}`)
    );
  });

  const serviceIconMap: Record<string, string> = {};
  (data.serviceBoxes || []).forEach((box, idx) => {
    if (box.customIconUrl) {
      serviceIconMap[box.id] = stripPrefix(
        saveAssetToZip(zip, box.customIconUrl, iconsDir, `service-icon-${idx + 1}`)
      );
    } else {
      const svgStr = createServiceBoxSvg(box.iconType, box.headerColor || '#006A4E');
      const filePath = `${iconsDir}/service-icon-${idx + 1}.svg`;
      zip.file(filePath, svgStr);
      serviceIconMap[box.id] = stripPrefix(filePath);
    }
  });

  const staffPhotoMap: Record<string, string> = {};
  (data.staff || []).forEach((s, idx) => {
    staffPhotoMap[s.id] = stripPrefix(
      saveAssetToZip(zip, s.photoUrl || data.profile.logoUrl, imagesDir, `staff-${idx + 1}`)
    );
  });

  const galleryPhotoMap: Record<string, string> = {};
  (data.gallery || []).forEach((g, idx) => {
    galleryPhotoMap[g.id] = stripPrefix(
      saveAssetToZip(zip, g.imageUrl || data.profile.heroBannerUrl, imagesDir, `gallery-${idx + 1}`)
    );
  });

  const meritoriousPhotoMap: Record<string, string> = {};
  (data.meritoriousStudents || []).forEach((m, idx) => {
    meritoriousPhotoMap[m.id] = stripPrefix(
      saveAssetToZip(zip, m.photoUrl || data.profile.logoUrl, imagesDir, `meritorious-${idx + 1}`)
    );
  });

  const noticeAttachmentMap: Record<string, string> = {};
  (data.notices || []).forEach((n, idx) => {
    if (n.fileAttachment) {
      noticeAttachmentMap[n.id] = stripPrefix(
        saveAssetToZip(zip, n.fileAttachment, imagesDir, `notice-attachment-${idx + 1}`)
      );
    }
  });

  const committeePhotoMap: Record<string, string> = {};
  (data.committee || []).forEach((c, idx) => {
    const isPres = c.sl === 1 || (c.roleBn && c.roleBn.includes('সভাপতি'));
    const isSec = c.sl === 2 || (c.roleBn && c.roleBn.includes('সদস্য সচিব'));
    const fallbackPhoto = isPres
      ? data.profile.chairmanPhoto || data.profile.logoUrl
      : isSec
      ? data.profile.headPhoto || data.profile.logoUrl
      : data.profile.logoUrl;
    committeePhotoMap[c.id] = stripPrefix(
      saveAssetToZip(zip, c.photoUrl || fallbackPhoto, imagesDir, `committee-${idx + 1}`)
    );
  });

  const formerCommitteePhotoMap: Record<string, string> = {};
  (data.formerCommittee || []).forEach((fc, idx) => {
    formerCommitteePhotoMap[fc.id] = stripPrefix(
      saveAssetToZip(zip, fc.photoUrl || data.profile.logoUrl, imagesDir, `former-committee-${idx + 1}`)
    );
  });

  const committeeSlidePhotoMap: Record<string, string> = {};
  (data.committeeSlides || []).forEach((cs, idx) => {
    if (cs.imageUrl) {
      committeeSlidePhotoMap[cs.id] = stripPrefix(
        saveAssetToZip(zip, cs.imageUrl, imagesDir, `committee-slide-${idx + 1}`)
      );
    }
  });

  const formerTeacherPhotoMap: Record<string, string> = {};
  (data.formerTeachers || []).forEach((ft, idx) => {
    if (ft.photoUrl) {
      formerTeacherPhotoMap[ft.id] = stripPrefix(
        saveAssetToZip(zip, ft.photoUrl, imagesDir, `former-teacher-${idx + 1}`)
      );
    }
  });

  const onlineClassThumbMap: Record<string, string> = {};
  (data.onlineClasses || []).forEach((oc, idx) => {
    onlineClassThumbMap[oc.id] = stripPrefix(
      saveAssetToZip(zip, oc.thumbnailUrl || data.profile.heroBannerUrl, imagesDir, `online-class-${idx + 1}`)
    );
  });

  // Bundle custom ad banners if present
  const adBannerRelMap: Record<string, string> = {};
  const defaultAdBannerRel = data.adsConfig?.customDefaultBannerUrl
    ? stripPrefix(saveAssetToZip(zip, data.adsConfig.customDefaultBannerUrl, imagesDir, 'ad-default-banner'))
    : '';
  const slotsList: any[] = Array.isArray(data.adsConfig?.slots)
    ? data.adsConfig?.slots
    : Object.values(data.adsConfig?.slots || {});
  slotsList.forEach((slot: any) => {
    const zoneKey = slot.id || slot.zone;
    if (slot.imageUrl && zoneKey) {
      adBannerRelMap[zoneKey] = stripPrefix(
        saveAssetToZip(zip, slot.imageUrl, imagesDir, `ad-banner-${zoneKey}`)
      );
    }
  });

  // Build a clean SchoolDatabase object with relative asset paths (/assets/...)
  const cleanDatabase: SchoolDatabase = {
    ...data,
    profile: {
      ...data.profile,
      logoUrl: `/${logoRel}`,
      faviconUrl: `/${faviconRel}`,
      heroBannerUrl: `/${heroBannerRel}`,
      heroBannerSlides: (data.profile.heroBannerSlides || []).map((sl, idx) => {
        const mapped = heroBannerSlideMap[sl.id || `hb-${idx}`];
        return {
          ...sl,
          imageUrl: mapped ? `/${mapped}` : sl.imageUrl
        };
      }),
      headPhoto: `/${headPhotoRel}`,
      chairmanPhoto: `/${chairmanPhotoRel}`,
      heritageBgImageUrl: heritageBgRel ? `/${heritageBgRel}` : data.profile.heritageBgImageUrl,
      historyImageUrl: data.profile.historyImageUrl ? `/${historyBannerRel}` : data.profile.historyImageUrl,
      facultyGroupPhotoUrl: data.profile.facultyGroupPhotoUrl ? `/${facultyGroupPhotoRel}` : data.profile.facultyGroupPhotoUrl
    },
    headerFooter: data.headerFooter
      ? {
          ...data.headerFooter,
          footerCustomLogoUrl: footerCustomLogoRel ? `/${footerCustomLogoRel}` : data.headerFooter.footerCustomLogoUrl
        }
      : data.headerFooter,
    charterConfig: data.charterConfig
      ? {
          ...data.charterConfig,
          pdfUrl: charterPdfRel
            ? charterPdfRel.startsWith('http') || charterPdfRel.startsWith('/')
              ? charterPdfRel
              : `/${charterPdfRel}`
            : data.charterConfig.pdfUrl
        }
      : undefined,
    seo: {
      ...data.seo,
      ogImage: ogImageRel
        ? ogImageRel.startsWith('http') || ogImageRel.startsWith('/')
          ? ogImageRel
          : `/${ogImageRel}`
        : data.seo.ogImage
    },
    sliderItems: (data.sliderItems || []).map((sl) => ({
      ...sl,
      imageUrl: `/${slidePhotoMap[sl.id] || heroBannerRel}`
    })),
    recentActivities: (data.recentActivities || []).map((act) => ({
      ...act,
      imageUrl: `/${activityPhotoMap[act.id] || heroBannerRel}`
    })),
    socialMedia: data.socialMedia
      ? {
          ...data.socialMedia,
          posts: (data.socialMedia.posts || []).map((p) => ({
            ...p,
            imageUrl: `/${socialPhotoMap[p.id] || heroBannerRel}`
          }))
        }
      : undefined,
    facilities: (data.facilities || []).map((f) => ({
      ...f,
      imageUrl: `/${facilityPhotoMap[f.id] || heroBannerRel}`
    })),
    infrastructureConfig: data.infrastructureConfig
      ? {
          ...data.infrastructureConfig,
          buildings: (data.infrastructureConfig.buildings || []).map((b) => ({
            ...b,
            imageUrl: `/${buildingPhotoMap[b.id] || heroBannerRel}`
          })),
          coCurricularItems: (data.infrastructureConfig.coCurricularItems || []).map((c) => ({
            ...c,
            imageUrl: `/${coCurricularPhotoMap[c.id] || heroBannerRel}`
          }))
        }
      : undefined,
    serviceBoxes: (data.serviceBoxes || []).map((box) => ({
      ...box,
      customIconUrl: box.customIconUrl ? `/${serviceIconMap[box.id]}` : box.customIconUrl
    })),
    staff: (data.staff || []).map((s) => ({
      ...s,
      photoUrl: `/${staffPhotoMap[s.id] || logoRel}`
    })),
    formerTeachers: (data.formerTeachers || []).map((ft) => ({
      ...ft,
      photoUrl: ft.photoUrl ? `/${formerTeacherPhotoMap[ft.id] || logoRel}` : ft.photoUrl
    })),
    committee: (data.committee || []).map((c) => ({
      ...c,
      photoUrl: `/${committeePhotoMap[c.id] || logoRel}`
    })),
    formerCommittee: (data.formerCommittee || []).map((fc) => ({
      ...fc,
      photoUrl: `/${formerCommitteePhotoMap[fc.id] || logoRel}`
    })),
    committeeSlides: (data.committeeSlides || []).map((cs) => ({
      ...cs,
      imageUrl: cs.imageUrl ? `/${committeeSlidePhotoMap[cs.id] || heroBannerRel}` : cs.imageUrl
    })),
    onlineClasses: (data.onlineClasses || []).map((oc) => ({
      ...oc,
      thumbnailUrl: `/${onlineClassThumbMap[oc.id] || heroBannerRel}`
    })),
    meritoriousStudents: (data.meritoriousStudents || []).map((m) => ({
      ...m,
      photoUrl: `/${meritoriousPhotoMap[m.id] || logoRel}`
    })),
    gallery: (data.gallery || []).map((g) => ({
      ...g,
      imageUrl: `/${galleryPhotoMap[g.id] || heroBannerRel}`
    })),
    notices: (data.notices || []).map((n) => ({
      ...n,
      fileAttachment: n.fileAttachment ? `/${noticeAttachmentMap[n.id]}` : undefined
    })),
    adsConfig: data.adsConfig
      ? {
          ...data.adsConfig,
          customDefaultBannerUrl: defaultAdBannerRel ? `/${defaultAdBannerRel}` : data.adsConfig.customDefaultBannerUrl,
          slots: Array.isArray(data.adsConfig.slots)
            ? data.adsConfig.slots.map((slot: any) => ({
                ...slot,
                imageUrl: adBannerRelMap[slot.id || slot.zone] ? `/${adBannerRelMap[slot.id || slot.zone]}` : slot.imageUrl
              }))
            : (Object.fromEntries(
                Object.entries(data.adsConfig.slots || {}).map(([key, slot]: [string, any]) => [
                  key,
                  {
                    ...slot,
                    imageUrl: adBannerRelMap[key] ? `/${adBannerRelMap[key]}` : slot.imageUrl
                  }
                ])
              ) as any)
        }
      : undefined
  };

  return {
    logoRel,
    faviconRel,
    heroBannerRel,
    heroBannerSlideMap,
    facultyGroupPhotoRel,
    footerCustomLogoRel,
    headPhotoRel,
    chairmanPhotoRel,
    heritageBgRel,
    historyBannerRel,
    ogImageRel,
    charterPdfRel,
    slidePhotoMap,
    activityPhotoMap,
    socialPhotoMap,
    facilityPhotoMap,
    buildingPhotoMap,
    coCurricularPhotoMap,
    serviceIconMap,
    staffPhotoMap,
    formerTeacherPhotoMap,
    committeePhotoMap,
    formerCommitteePhotoMap,
    committeeSlidePhotoMap,
    onlineClassThumbMap,
    meritoriousPhotoMap,
    galleryPhotoMap,
    noticeAttachmentMap,
    defaultAdBannerRel,
    adBannerRelMap,
    cleanDatabase
  };
}

/**
 * Generates an offline-capable, standalone CSS stylesheet containing resets, responsive layouts,
 * color variables, typography, keyframe animations, tables, and modal styles.
 * Ensures the exported static site renders completely even when opened offline or without CDN access.
 */
function generateStandaloneCss(data: SchoolDatabase): string {
  const activeThemePrimary = data.theme?.primaryColor || '#006A4E';
  const activeThemeDark = data.theme?.primaryDarkColor || '#004734';
  const activeThemeAccent = data.theme?.accentColor || '#D97706';
  const tickerSpeed = (data.noticeBoardConfig || (data as any).noticeConfig)?.tickerSpeedSeconds || 34;
  const heroNoticeSpeed = (data.noticeBoardConfig || (data as any).noticeConfig)?.heroNoticeSpeedSeconds || 28;

  return `
/* ==========================================================================
   EduSite Studio — Standalone Offline CSS Core
   Full offline rendering bundle for static export without CDN dependence
   ========================================================================== */

:root {
  --theme-primary: ${activeThemePrimary};
  --theme-primary-dark: ${activeThemeDark};
  --theme-accent: ${activeThemeAccent};
  --theme-font: 'Hind Siliguri', 'Noto Serif Bengali', 'Noto Sans Bengali', 'SolaimanLipi', 'Kalpurush', 'Nikosh', 'Vrinda', sans-serif;
}

*, ::before, ::after {
  box-sizing: border-box;
  border-width: 0;
  border-style: solid;
  border-color: #e2e8f0;
}

html {
  line-height: 1.6;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-family: var(--theme-font);
  scroll-behavior: smooth;
  overflow-x: hidden;
  max-width: 100vw;
}

body {
  margin: 0;
  line-height: inherit;
  background-color: #f8fafc;
  color: #1e293b;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--theme-font);
  font-weight: 700;
  margin: 0;
  overflow-wrap: break-word;
  word-break: break-word;
}

p, span, a, li, td, th, div {
  overflow-wrap: break-word;
}

p { line-height: 1.82; margin: 0 0 0.65em 0; }
p:last-child { margin-bottom: 0; }

a { color: inherit; text-decoration: inherit; cursor: pointer; }
b, strong { font-weight: 700; }
small { font-size: 80%; }
sub, sup { font-size: 75%; line-height: 0; position: relative; vertical-align: baseline; }
sub { bottom: -0.25em; }
sup { top: -0.5em; }

table { text-indent: 0; border-color: inherit; border-collapse: collapse; width: 100%; }
th, td { padding: 0.75rem; vertical-align: middle; }

button, input, optgroup, select, textarea {
  font-family: inherit;
  font-size: 100%;
  font-weight: inherit;
  line-height: inherit;
  color: inherit;
  margin: 0;
}
button, select { text-transform: none; }
button, [type='button'], [type='reset'], [type='submit'] {
  -webkit-appearance: button;
  background-color: transparent;
  background-image: none;
  cursor: pointer;
}

img, svg, video, canvas, audio, iframe, embed, object {
  display: block;
  vertical-align: middle;
  max-width: 100%;
  height: auto;
}

/* Layout Utilities */
.w-full { width: 100%; }
.h-full { height: 100%; }
.min-h-screen { min-height: 100vh; }
.max-w-7xl { max-width: 80rem; margin-left: auto; margin-right: auto; }
.max-w-6xl { max-width: 72rem; margin-left: auto; margin-right: auto; }
.max-w-5xl { max-width: 64rem; margin-left: auto; margin-right: auto; }
.max-w-4xl { max-width: 56rem; margin-left: auto; margin-right: auto; }
.max-w-3xl { max-width: 48rem; margin-left: auto; margin-right: auto; }
.max-w-2xl { max-width: 42rem; margin-left: auto; margin-right: auto; }
.max-w-xl { max-width: 36rem; margin-left: auto; margin-right: auto; }
.max-w-lg { max-width: 32rem; margin-left: auto; margin-right: auto; }
.max-w-md { max-width: 28rem; margin-left: auto; margin-right: auto; }
.max-w-sm { max-width: 24rem; margin-left: auto; margin-right: auto; }
.mx-auto { margin-left: auto; margin-right: auto; }

.block { display: block; }
.inline-block { display: inline-block; }
.inline { display: inline; }
.flex { display: flex; }
.inline-flex { display: inline-flex; }
.grid { display: grid; }
.hidden { display: none !important; }

.flex-col { flex-direction: column; }
.flex-row { flex-direction: row; }
.flex-wrap { flex-wrap: wrap; }
.items-center { align-items: center; }
.items-start { align-items: flex-start; }
.items-end { align-items: flex-end; }
.items-stretch { align-items: stretch; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.justify-start { justify-content: flex-start; }
.justify-end { justify-content: flex-end; }
.shrink-0 { flex-shrink: 0; }
.grow { flex-grow: 1; }
.flex-1 { flex: 1 1 0%; }

.grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
.grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.grid-cols-5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.grid-cols-6 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.grid-cols-12 { grid-template-columns: repeat(12, minmax(0, 1fr)); }

.col-span-1 { grid-column: span 1 / span 1; }
.col-span-2 { grid-column: span 2 / span 2; }
.col-span-3 { grid-column: span 3 / span 3; }
.col-span-4 { grid-column: span 4 / span 4; }
.col-span-5 { grid-column: span 5 / span 5; }
.col-span-6 { grid-column: span 6 / span 6; }
.col-span-7 { grid-column: span 7 / span 7; }
.col-span-8 { grid-column: span 8 / span 8; }
.col-span-12 { grid-column: span 12 / span 12; }

/* Spacing */
.gap-1 { gap: 0.25rem; }
.gap-1.5 { gap: 0.375rem; }
.gap-2 { gap: 0.5rem; }
.gap-2.5 { gap: 0.625rem; }
.gap-3 { gap: 0.75rem; }
.gap-3.5 { gap: 0.875rem; }
.gap-4 { gap: 1rem; }
.gap-6 { gap: 1.5rem; }
.gap-8 { gap: 2rem; }

.p-1 { padding: 0.25rem; }
.p-2 { padding: 0.5rem; }
.p-2.5 { padding: 0.625rem; }
.p-3 { padding: 0.75rem; }
.p-3.5 { padding: 0.875rem; }
.p-4 { padding: 1rem; }
.p-5 { padding: 1.25rem; }
.p-6 { padding: 1.5rem; }
.p-8 { padding: 2rem; }

.px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
.px-2.5 { padding-left: 0.625rem; padding-right: 0.625rem; }
.px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
.px-3.5 { padding-left: 0.875rem; padding-right: 0.875rem; }
.px-4 { padding-left: 1rem; padding-right: 1rem; }
.px-5 { padding-left: 1.25rem; padding-right: 1.25rem; }
.px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }

.py-0.5 { padding-top: 0.125rem; padding-bottom: 0.125rem; }
.py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
.py-1.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.py-2.5 { padding-top: 0.625rem; padding-bottom: 0.625rem; }
.py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
.py-3.5 { padding-top: 0.875rem; padding-bottom: 0.875rem; }
.py-4 { padding-top: 1rem; padding-bottom: 1rem; }
.py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; }
.py-8 { padding-top: 2rem; padding-bottom: 2rem; }
.py-10 { padding-top: 2.5rem; padding-bottom: 2.5rem; }
.py-12 { padding-top: 3rem; padding-bottom: 3rem; }

.mb-1 { margin-bottom: 0.25rem; }
.mb-2 { margin-bottom: 0.5rem; }
.mb-3 { margin-bottom: 0.75rem; }
.mb-4 { margin-bottom: 1rem; }
.mb-6 { margin-bottom: 1.5rem; }
.mt-1 { margin-top: 0.25rem; }
.mt-2 { margin-top: 0.5rem; }
.mt-3 { margin-top: 0.75rem; }
.mt-4 { margin-top: 1rem; }
.mt-6 { margin-top: 1.5rem; }
.mt-8 { margin-top: 2rem; }

.space-y-1 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.25rem; }
.space-y-1.5 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.375rem; }
.space-y-2 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.5rem; }
.space-y-2.5 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.625rem; }
.space-y-3 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.75rem; }
.space-y-4 > :not([hidden]) ~ :not([hidden]) { margin-top: 1rem; }
.space-y-6 > :not([hidden]) ~ :not([hidden]) { margin-top: 1.5rem; }
.space-y-8 > :not([hidden]) ~ :not([hidden]) { margin-top: 2rem; }

/* Typography Classes */
.text-xs { font-size: 0.75rem; line-height: 1rem; }
.text-sm { font-size: 0.875rem; line-height: 1.25rem; }
.text-base { font-size: 1rem; line-height: 1.5rem; }
.text-lg { font-size: 1.125rem; line-height: 1.75rem; }
.text-xl { font-size: 1.25rem; line-height: 1.75rem; }
.text-2xl { font-size: 1.5rem; line-height: 2rem; }
.text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
.text-4xl { font-size: 2.25rem; line-height: 2.5rem; }

.font-normal { font-weight: 400; }
.font-medium { font-weight: 500; }
.font-semibold { font-weight: 600; }
.font-bold { font-weight: 700; }
.font-extrabold { font-weight: 800; }
.font-black { font-weight: 900; }
.font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

.text-left { text-align: left; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.uppercase { text-transform: uppercase; }
.tracking-wide { letter-spacing: 0.025em; }
.tracking-tight { letter-spacing: -0.025em; }
.leading-none { line-height: 1; }
.leading-tight { line-height: 1.25; }
.leading-snug { line-height: 1.375; }
.leading-normal { line-height: 1.5; }
.leading-relaxed { line-height: 1.625; }
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.break-words { overflow-wrap: break-word; word-break: break-word; }

/* Colors & Tones */
.bg-white { background-color: #ffffff; }
.bg-slate-50 { background-color: #f8fafc; }
.bg-slate-100 { background-color: #f1f5f9; }
.bg-slate-200 { background-color: #e2e8f0; }
.bg-slate-700 { background-color: #334155; }
.bg-slate-800 { background-color: #1e293b; }
.bg-slate-900 { background-color: #0f172a; }
.bg-slate-950 { background-color: #020617; }

.bg-emerald-50 { background-color: #f0fdf4; }
.bg-emerald-100 { background-color: #dcfce7; }
.bg-emerald-600 { background-color: #059669; }
.bg-emerald-700 { background-color: #047857; }
.bg-emerald-800 { background-color: #065f46; }
.bg-emerald-900 { background-color: #064e3b; }
.bg-emerald-950 { background-color: #022c22; }

.bg-amber-50 { background-color: #fffbeb; }
.bg-amber-100 { background-color: #fef3c7; }
.bg-amber-200 { background-color: #fde68a; }
.bg-amber-300 { background-color: #fcd34d; }
.bg-amber-400 { background-color: #fbbf24; }
.bg-amber-500 { background-color: #f59e0b; }
.bg-amber-600 { background-color: #d97706; }

.bg-red-600 { background-color: #dc2626; }
.bg-red-800 { background-color: #991b1b; }
.bg-red-950 { background-color: #450a0a; }

.text-white { color: #ffffff; }
.text-slate-950 { color: #020617; }
.text-slate-900 { color: #0f172a; }
.text-slate-800 { color: #1e293b; }
.text-slate-700 { color: #334155; }
.text-slate-600 { color: #475569; }
.text-slate-500 { color: #64748b; }
.text-slate-400 { color: #94a3b8; }
.text-slate-300 { color: #cbd5e1; }
.text-slate-200 { color: #e2e8f0; }

.text-emerald-950 { color: #022c22; }
.text-emerald-900 { color: #064e3b; }
.text-emerald-800 { color: #065f46; }
.text-emerald-700 { color: #047857; }
.text-emerald-600 { color: #059669; }
.text-emerald-400 { color: #34d399; }
.text-emerald-300 { color: #6ee7b7; }
.text-emerald-200 { color: #a7f3d0; }
.text-emerald-100 { color: #d1fae5; }
.text-emerald-50 { color: #f0fdf4; }

.text-amber-950 { color: #451a03; }
.text-amber-900 { color: #78350f; }
.text-amber-800 { color: #92400e; }
.text-amber-700 { color: #b45309; }
.text-amber-400 { color: #fbbf24; }
.text-amber-300 { color: #fcd34d; }
.text-amber-200 { color: #fde68a; }

/* Borders & Rounded */
.border { border-width: 1px; }
.border-2 { border-width: 2px; }
.border-t { border-top-width: 1px; }
.border-b { border-bottom-width: 1px; }
.border-l { border-left-width: 1px; }
.border-r { border-right-width: 1px; }

.border-slate-100 { border-color: #f1f5f9; }
.border-slate-200 { border-color: #e2e8f0; }
.border-slate-300 { border-color: #cbd5e1; }
.border-slate-700 { border-color: #334155; }
.border-slate-800 { border-color: #1e293b; }
.border-emerald-200 { border-color: #a7f3d0; }
.border-emerald-300 { border-color: #6ee7b7; }
.border-emerald-700 { border-color: #047857; }
.border-emerald-800 { border-color: #065f46; }
.border-amber-200 { border-color: #fde68a; }
.border-amber-300 { border-color: #fcd34d; }
.border-amber-400 { border-color: #fbbf24; }
.border-red-800 { border-color: #991b1b; }

.rounded { border-radius: 0.25rem; }
.rounded-md { border-radius: 0.375rem; }
.rounded-lg { border-radius: 0.5rem; }
.rounded-xl { border-radius: 0.75rem; }
.rounded-2xl { border-radius: 1rem; }
.rounded-3xl { border-radius: 1.5rem; }
.rounded-full { border-radius: 9999px; }

/* Shadows */
.shadow-2xs { box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05); }
.shadow-xs { box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05); }
.shadow-sm { box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1); }
.shadow-md { box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); }
.shadow-lg { box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); }
.shadow-2xl { box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25); }

/* Positions */
.relative { position: relative; }
.absolute { position: absolute; }
.fixed { position: fixed; }
.sticky { position: sticky; }
.top-0 { top: 0; }
.bottom-0 { bottom: 0; }
.left-0 { left: 0; }
.right-0 { right: 0; }
.inset-0 { inset: 0; }
.z-0 { z-index: 0; }
.z-10 { z-index: 10; }
.z-20 { z-index: 20; }
.z-30 { z-index: 30; }
.z-40 { z-index: 40; }
.z-50 { z-index: 50; }

.overflow-hidden { overflow: hidden; }
.overflow-x-auto { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.overflow-y-auto { overflow-y: auto; -webkit-overflow-scrolling: touch; }

/* Section Tones */
.section-tone-white { background-color: #ffffff; }
.section-tone-slate { background-color: #f8fafc; }
.section-tone-emerald { background-color: #f0fdf4; }
.section-tone-amber { background-color: #fffbeb; }

/* Dropdowns & Modals */
.group { position: relative; }
.group:hover .group-hover\\:block { display: block !important; }
.cursor-pointer { cursor: pointer; }
.backdrop-blur-xs { backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }

/* Animations */
@keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
.animate-marquee { display: inline-block; white-space: nowrap; animation: marquee ${tickerSpeed}s linear infinite; }

@keyframes marqueeInfinite { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.animate-marquee-infinite { display: inline-flex; width: max-content; white-space: nowrap; animation: marqueeInfinite ${tickerSpeed}s linear infinite; }
.animate-marquee-infinite:hover { animation-play-state: paused; }

@keyframes verticalNoticeScroll { 0% { transform: translateY(0); } 100% { transform: translateY(-50%); } }
.animate-vertical-notice { animation: verticalNoticeScroll ${heroNoticeSpeed}s linear infinite; }
.animate-vertical-notice:hover { animation-play-state: paused; }

@keyframes staffScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.animate-staff-scroll { display: flex; width: max-content; animation: staffScroll 42s linear infinite; }
.animate-staff-scroll:hover { animation-play-state: paused; }

/* 3D Flip Cards */
.preserve-3d { transform-style: preserve-3d; }
.backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.rotate-y-180 { transform: rotateY(180deg); }

/* Responsive Media Queries */
@media (min-width: 640px) {
  .sm\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .sm\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .sm\\:grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .sm\\:flex-row { flex-direction: row; }
  .sm\\:inline { display: inline; }
  .sm\\:block { display: block; }
  .sm\\:hidden { display: none; }
  .sm\\:p-6 { padding: 1.5rem; }
  .sm\\:p-8 { padding: 2rem; }
  .sm\\:text-base { font-size: 1rem; line-height: 1.5rem; }
  .sm\\:text-lg { font-size: 1.125rem; line-height: 1.75rem; }
  .sm\\:text-xl { font-size: 1.25rem; line-height: 1.75rem; }
  .sm\\:text-2xl { font-size: 1.5rem; line-height: 2rem; }
  .sm\\:text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
}

@media (min-width: 768px) {
  .md\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .md\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .md\\:flex { display: flex; }
  .md\\:block { display: block; }
  .md\\:hidden { display: none; }
  .md\\:flex-row { flex-direction: row; }
  .md\\:text-left { text-align: left; }
  .md\\:py-12 { padding-top: 3rem; padding-bottom: 3rem; }
  .md\\:text-2xl { font-size: 1.5rem; line-height: 2rem; }
  .md\\:text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
  .md\\:text-4xl { font-size: 2.25rem; line-height: 2.5rem; }
}

@media (min-width: 1024px) {
  .lg\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lg\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .lg\\:grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .lg\\:grid-cols-6 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .lg\\:grid-cols-12 { grid-template-columns: repeat(12, minmax(0, 1fr)); }
  .lg\\:col-span-4 { grid-column: span 4 / span 4; }
  .lg\\:col-span-5 { grid-column: span 5 / span 5; }
  .lg\\:col-span-7 { grid-column: span 7 / span 7; }
  .lg\\:col-span-8 { grid-column: span 8 / span 8; }
  .lg\\:block { display: block; }
  .lg\\:hidden { display: none; }
  .lg\\:text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
}

@media (min-width: 1280px) {
  .xl\\:grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media print {
  header, footer, button, .no-print { display: none !important; }
  body { background-color: #fff !important; color: #000 !important; }
}
`;
}

/**
 * 1. READY-TO-PUSH MULTI-PAGE STATIC WEBSITE REPO (.ZIP)
 * Generates all 15 static HTML pages, extracts all CMS images & icons into /assets/,
 * adds .nojekyll, .gitignore, GitHub Actions workflow (.github/workflows/deploy-pages.yml),
 * sitemap.xml, robots.txt, and interactive modals/sliders in /assets/main.js.
 */
export const exportStaticSiteZip = async (data: SchoolDatabase) => {
  const zip = new JSZip();

  // 1. Extract all CMS photos, logos, PDFs, and icons into /assets/icons/, /assets/images/, and /assets/docs/
  const {
    logoRel,
    faviconRel,
    heroBannerRel,
    heroBannerSlideMap,
    facultyGroupPhotoRel,
    footerCustomLogoRel,
    headPhotoRel,
    chairmanPhotoRel,
    heritageBgRel,
    historyBannerRel,
    ogImageRel,
    charterPdfRel,
    slidePhotoMap,
    activityPhotoMap,
    socialPhotoMap,
    facilityPhotoMap,
    buildingPhotoMap,
    coCurricularPhotoMap,
    serviceIconMap,
    staffPhotoMap,
    committeePhotoMap,
    formerCommitteePhotoMap,
    onlineClassThumbMap,
    meritoriousPhotoMap,
    galleryPhotoMap,
    noticeAttachmentMap,
    defaultAdBannerRel,
    adBannerRelMap,
    cleanDatabase
  } = await bundleAllCmsAssets(zip, data, '');

  // 2. Sanitize public data & enforce zero-leak gate (NEVER include cms-backup.json in public repos!)
  const publicSanitizedDb = sanitizeDatabaseForPublicBundle(cleanDatabase);
  const publicJsonSerialized = JSON.stringify(publicSanitizedDb, null, 2);
  const staticLeaks = scanPublicOutputForPrivateLeaks(publicJsonSerialized, data);
  if (staticLeaks.length > 0) {
    throw new Error(
      `পাবলিক এক্সপোর্টে প্রাইভেসি লিক শনাক্ত হওয়ায় রিলিজ বন্ধ করা হয়েছে: ${staticLeaks.join('; ')}`
    );
  }
  zip.file('assets/data/school-data.json', publicJsonSerialized);

  // 3. Create shared interactive script /assets/main.js (Up-scroll Sticky Header, Sliders, Modals, Filters, Forms)
  const mainJsContent = `
document.addEventListener('DOMContentLoaded', function() {
  // 1. Up-Scroll Sticky Header (hides on scroll down, shows on scroll up)
  var siteHeader = document.getElementById('site-sticky-header');
  var lastScrollY = window.scrollY || 0;
  if (siteHeader) {
    window.addEventListener('scroll', function() {
      var currentY = window.scrollY || 0;
      if (currentY < 90) {
        siteHeader.style.transform = 'translateY(0)';
      } else if (currentY < lastScrollY - 4) {
        siteHeader.style.transform = 'translateY(0)';
      } else if (currentY > lastScrollY + 8 && currentY > 150) {
        siteHeader.style.transform = 'translateY(-100%)';
      }
      lastScrollY = currentY;
    }, { passive: true });
  }

  // 2. Mobile Menu Drawer Toggle & Folder Accordions
  var menuBtn = document.getElementById('mobile-menu-btn');
  var mobileNav = document.getElementById('mobile-nav-drawer');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function() {
      mobileNav.classList.toggle('hidden');
    });
  }
  document.querySelectorAll('[data-mobile-folder-toggle]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var folderId = btn.getAttribute('data-mobile-folder-toggle');
      var panel = document.querySelector('[data-mobile-folder-panel="' + folderId + '"]');
      if (panel) panel.classList.toggle('hidden');
    });
  });

  // 2B. Top Hero Banner Multi-Slide Carousel (Up to 5 slides with transition effects)
  var topBannerSlides = document.querySelectorAll('[data-top-banner-slide]');
  var topBannerDots = document.querySelectorAll('[data-top-banner-dot]');
  var topBannerPrev = document.getElementById('top-banner-prev-btn');
  var topBannerNext = document.getElementById('top-banner-next-btn');
  var currentTopBanner = 0;

  function showTopBanner(index) {
    if (!topBannerSlides.length) return;
    currentTopBanner = (index + topBannerSlides.length) % topBannerSlides.length;
    topBannerSlides.forEach(function(s, i) {
      if (i === currentTopBanner) {
        s.classList.remove('opacity-0', 'pointer-events-none', 'scale-95');
        s.classList.add('opacity-100', 'z-10', 'scale-100');
      } else {
        s.classList.remove('opacity-100', 'z-10', 'scale-100');
        s.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
      }
    });
    topBannerDots.forEach(function(d, i) {
      if (i === currentTopBanner) {
        d.className = 'h-2 w-6 rounded-full bg-amber-400 transition-all cursor-pointer';
      } else {
        d.className = 'h-2 w-2 rounded-full bg-white/60 hover:bg-white transition-all cursor-pointer';
      }
    });
  }

  if (topBannerSlides.length > 1) {
    var topBannerInterval = parseInt((topBannerSlides[0] && topBannerSlides[0].getAttribute('data-banner-interval')) || '${data.profile.heroBannerIntervalMs || 5000}', 10) || 5000;
    setInterval(function() { showTopBanner(currentTopBanner + 1); }, Math.max(2500, topBannerInterval));
    if (topBannerPrev) topBannerPrev.addEventListener('click', function() { showTopBanner(currentTopBanner - 1); });
    if (topBannerNext) topBannerNext.addEventListener('click', function() { showTopBanner(currentTopBanner + 1); });
    topBannerDots.forEach(function(dot, idx) {
      dot.addEventListener('click', function() { showTopBanner(idx); });
    });
  }

  // 2C. Notice Ticker Step-Slide Mode
  var tickerStepItems = document.querySelectorAll('[data-ticker-step-item]');
  var tickerPrevBtn = document.getElementById('ticker-prev-btn');
  var tickerNextBtn = document.getElementById('ticker-next-btn');
  var currentTickerStep = 0;

  function showTickerStep(index) {
    if (!tickerStepItems.length) return;
    currentTickerStep = (index + tickerStepItems.length) % tickerStepItems.length;
    tickerStepItems.forEach(function(item, i) {
      if (i === currentTickerStep) {
        item.classList.remove('hidden');
        item.classList.add('inline-flex');
      } else {
        item.classList.remove('inline-flex');
        item.classList.add('hidden');
      }
    });
  }

  if (tickerStepItems.length > 1) {
    setInterval(function() { showTickerStep(currentTickerStep + 1); }, 4500);
    if (tickerPrevBtn) tickerPrevBtn.addEventListener('click', function() { showTickerStep(currentTickerStep - 1); });
    if (tickerNextBtn) tickerNextBtn.addEventListener('click', function() { showTickerStep(currentTickerStep + 1); });
  }

  // 3. Hero Photo Slider (Auto-Carousel)
  var slides = document.querySelectorAll('[data-hero-slide]');
  var dots = document.querySelectorAll('[data-hero-dot]');
  var prevBtn = document.getElementById('hero-prev-btn');
  var nextBtn = document.getElementById('hero-next-btn');
  var currentSlide = 0;

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach(function(s, i) {
      if (i === currentSlide) {
        s.classList.remove('opacity-0', 'pointer-events-none');
        s.classList.add('opacity-100', 'z-10');
      } else {
        s.classList.remove('opacity-100', 'z-10');
        s.classList.add('opacity-0', 'pointer-events-none');
      }
    });
    dots.forEach(function(d, i) {
      if (i === currentSlide) {
        d.className = 'h-2 w-6 rounded-full bg-amber-400 transition-all cursor-pointer';
      } else {
        d.className = 'h-2 w-2 rounded-full bg-white/50 hover:bg-white transition-all cursor-pointer';
      }
    });
  }

  if (slides.length > 1) {
    setInterval(function() { showSlide(currentSlide + 1); }, 4500);
    if (prevBtn) prevBtn.addEventListener('click', function() { showSlide(currentSlide - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function() { showSlide(currentSlide + 1); });
    dots.forEach(function(dot, idx) {
      dot.addEventListener('click', function() { showSlide(idx); });
    });
  }

  // 4. Recent Activities Full-Page Auto Carousel
  var actSlides = document.querySelectorAll('[data-activity-slide]');
  var actMobileCaptions = document.querySelectorAll('[data-activity-mobile-caption]');
  var actDots = document.querySelectorAll('[data-activity-dot]');
  var actMobileDots = document.querySelectorAll('[data-activity-mobile-dot]');
  var actPrev = document.getElementById('act-prev-btn');
  var actNext = document.getElementById('act-next-btn');
  var currentAct = 0;

  function showActSlide(idx) {
    if (!actSlides.length) return;
    currentAct = (idx + actSlides.length) % actSlides.length;
    actSlides.forEach(function(s, i) {
      if (i === currentAct) {
        s.classList.remove('opacity-0', 'pointer-events-none');
        s.classList.add('opacity-100', 'z-10');
      } else {
        s.classList.remove('opacity-100', 'z-10');
        s.classList.add('opacity-0', 'pointer-events-none');
      }
    });
    actMobileCaptions.forEach(function(c, i) {
      if (i === currentAct) {
        c.classList.remove('hidden');
        c.classList.add('block');
      } else {
        c.classList.remove('block');
        c.classList.add('hidden');
      }
    });
    actDots.forEach(function(d, i) {
      if (i === currentAct) {
        d.className = 'h-2 w-8 rounded-full bg-amber-400 transition-all cursor-pointer';
      } else {
        d.className = 'h-2 w-2 rounded-full bg-white/45 hover:bg-white transition-all cursor-pointer';
      }
    });
    actMobileDots.forEach(function(d, i) {
      if (i === currentAct) {
        d.className = 'h-1.5 w-6 rounded-full bg-emerald-800 transition-all cursor-pointer';
      } else {
        d.className = 'h-1.5 w-1.5 rounded-full bg-slate-300 transition-all cursor-pointer';
      }
    });
  }

  if (actSlides.length > 1) {
    setInterval(function() { showActSlide(currentAct + 1); }, 4800);
    if (actPrev) actPrev.addEventListener('click', function() { showActSlide(currentAct - 1); });
    if (actNext) actNext.addEventListener('click', function() { showActSlide(currentAct + 1); });
    actDots.forEach(function(dot, idx) {
      dot.addEventListener('click', function() { showActSlide(idx); });
    });
    actMobileDots.forEach(function(dot, idx) {
      dot.addEventListener('click', function() { showActSlide(idx); });
    });
  }

  // 5. Horizontal Social Media Scroll Buttons & Live Feed Modal
  var socialTrack = document.getElementById('social-cards-track');
  var socialLeft = document.getElementById('social-scroll-left');
  var socialRight = document.getElementById('social-scroll-right');
  if (socialTrack) {
    if (socialLeft) socialLeft.addEventListener('click', function() { socialTrack.scrollBy({ left: -340, behavior: 'smooth' }); });
    if (socialRight) socialRight.addEventListener('click', function() { socialTrack.scrollBy({ left: 340, behavior: 'smooth' }); });
  }

  // Generic Modal Open/Close Triggers
  document.querySelectorAll('[data-open-modal]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      var targetId = btn.getAttribute('data-open-modal');
      var modal = document.getElementById(targetId);
      if (modal) modal.classList.remove('hidden');
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var targetId = btn.getAttribute('data-close-modal');
      var modal = document.getElementById(targetId);
      if (modal) modal.classList.add('hidden');
    });
  });

  // Emergency Hotline Search inside Modal
  var hotlineSearch = document.getElementById('hotline-search-input');
  var hotlineItems = document.querySelectorAll('[data-hotline-item]');
  if (hotlineSearch) {
    hotlineSearch.addEventListener('input', function() {
      var q = hotlineSearch.value.trim().toLowerCase();
      hotlineItems.forEach(function(item) {
        var txt = (item.getAttribute('data-hotline-item') || '').toLowerCase();
        if (!q || txt.indexOf(q) !== -1) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  }

  // Notice Detail Modal Trigger (with optional File Attachment download/preview)
  var noticeModal = document.getElementById('static-notice-modal');
  document.querySelectorAll('[data-notice-title]').forEach(function(el) {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      if (!noticeModal) return;
      document.getElementById('modal-notice-title').textContent = el.getAttribute('data-notice-title') || '';
      document.getElementById('modal-notice-date').textContent = el.getAttribute('data-notice-date') || '';
      document.getElementById('modal-notice-cat').textContent = el.getAttribute('data-notice-cat-label') || '';
      document.getElementById('modal-notice-content').textContent = el.getAttribute('data-notice-content') || '';
      var attachUrl = el.getAttribute('data-notice-attachment') || '';
      var attachWrap = document.getElementById('modal-notice-attachment-wrap');
      var attachLink = document.getElementById('modal-notice-attachment-link');
      if (attachWrap && attachLink) {
        if (attachUrl) {
          attachLink.setAttribute('href', attachUrl);
          attachWrap.classList.remove('hidden');
        } else {
          attachWrap.classList.add('hidden');
        }
      }
      noticeModal.classList.remove('hidden');
    });
  });

  // Leadership Full Message Modal Trigger (Chairman & Headmaster Read-More)
  var leaderModal = document.getElementById('static-leadership-modal');
  document.querySelectorAll('[data-leadership-modal]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      if (!leaderModal) return;
      document.getElementById('modal-leader-role').textContent = btn.getAttribute('data-leader-role') || '';
      document.getElementById('modal-leader-subrole').textContent = btn.getAttribute('data-leader-subrole') || '';
      document.getElementById('modal-leader-name').textContent = btn.getAttribute('data-leader-name') || '';
      document.getElementById('modal-leader-desig').textContent = btn.getAttribute('data-leader-desig') || '';
      document.getElementById('modal-leader-photo').setAttribute('src', btn.getAttribute('data-leader-photo') || '');
      document.getElementById('modal-leader-msg').textContent = btn.getAttribute('data-leader-msg') || '';
      var linkEl = document.getElementById('modal-leader-link');
      if (linkEl) {
        linkEl.setAttribute('href', btn.getAttribute('data-leader-link') || '#');
        linkEl.textContent = (btn.getAttribute('data-leader-link-text') || 'বিস্তারিত দেখুন') + ' →';
      }
      leaderModal.classList.remove('hidden');
    });
  });

  // Touch/Click 3D ID Card Flip Trigger on /teachers/
  document.querySelectorAll('[data-flip-card]').forEach(function(cardInner) {
    cardInner.addEventListener('click', function() {
      if (cardInner.style.transform === 'rotateY(180deg)') {
        cardInner.style.transform = '';
      } else {
        cardInner.style.transform = 'rotateY(180deg)';
      }
    });
  });

  // Staff Detail Modal Trigger
  var staffModal = document.getElementById('static-staff-modal');
  document.querySelectorAll('[data-staff-card]').forEach(function(el) {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      if (!staffModal) return;
      document.getElementById('modal-staff-photo').setAttribute('src', el.getAttribute('data-staff-photo') || '');
      document.getElementById('modal-staff-name').textContent = el.getAttribute('data-staff-name') || '';
      document.getElementById('modal-staff-desig').textContent = el.getAttribute('data-staff-desig') || '';
      document.getElementById('modal-staff-subject').textContent = el.getAttribute('data-staff-subject') || '';
      document.getElementById('modal-staff-qual').textContent = el.getAttribute('data-staff-qual') || '';
      document.getElementById('modal-staff-mpo').textContent = el.getAttribute('data-staff-mpo') || '';
      document.getElementById('modal-staff-mobile').textContent = el.getAttribute('data-staff-mobile') || '';
      document.getElementById('modal-staff-bio').textContent = el.getAttribute('data-staff-bio') || '';
      staffModal.classList.remove('hidden');
    });
  });

  // Meritorious Student Detail Modal Trigger & Filter
  var meritModal = document.getElementById('static-merit-modal');
  document.querySelectorAll('[data-merit-card]').forEach(function(el) {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      if (!meritModal) return;
      document.getElementById('modal-merit-photo').setAttribute('src', el.getAttribute('data-merit-photo') || '');
      document.getElementById('modal-merit-name').textContent = el.getAttribute('data-merit-name') || '';
      document.getElementById('modal-merit-gpa').textContent = '★ ' + (el.getAttribute('data-merit-gpa') || '');
      document.getElementById('modal-merit-exam').textContent = (el.getAttribute('data-merit-exam') || '') + ' · ' + (el.getAttribute('data-merit-year') || '');
      document.getElementById('modal-merit-group').textContent = el.getAttribute('data-merit-group') || '';
      document.getElementById('modal-merit-year').textContent = (el.getAttribute('data-merit-year') || '') + ' খ্রি.';
      document.getElementById('modal-merit-inst').textContent = el.getAttribute('data-merit-inst') || 'উল্লেখ নেই';
      document.getElementById('modal-merit-achv').textContent = el.getAttribute('data-merit-achv') || '';
      meritModal.classList.remove('hidden');
    });
  });

  var meritYearBtns = document.querySelectorAll('[data-merit-year-btn]');
  var meritSearchInput = document.getElementById('merit-search-input');
  var meritItems = document.querySelectorAll('[data-merit-item-year]');
  var activeMeritYear = 'all';

  function filterMeritItems() {
    var q = meritSearchInput ? meritSearchInput.value.trim().toLowerCase() : '';
    meritItems.forEach(function(item) {
      var yr = item.getAttribute('data-merit-item-year') || '';
      var hay = (item.getAttribute('data-merit-search') || '').toLowerCase();
      var matchYear = activeMeritYear === 'all' || yr === activeMeritYear;
      var matchQuery = !q || hay.indexOf(q) !== -1;
      if (matchYear && matchQuery) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  }

  meritYearBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      activeMeritYear = btn.getAttribute('data-merit-year-btn') || 'all';
      meritYearBtns.forEach(function(b) {
        b.className = 'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer';
      });
      btn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors bg-emerald-900 text-white shadow-2xs cursor-pointer';
      filterMeritItems();
    });
  });
  if (meritSearchInput) {
    meritSearchInput.addEventListener('input', filterMeritItems);
  }

  // Academic Page Sub-Tabs
  var acadBtns = document.querySelectorAll('[data-acad-tab-btn]');
  var acadPanels = document.querySelectorAll('[data-acad-tab-panel]');
  acadBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var target = btn.getAttribute('data-acad-tab-btn');
      acadBtns.forEach(function(b) {
        b.className = 'px-3 py-1.5 rounded-md font-semibold transition-colors text-slate-600 hover:text-slate-900 cursor-pointer';
      });
      btn.className = 'px-3 py-1.5 rounded-md font-semibold transition-colors bg-white text-emerald-950 shadow-xs cursor-pointer';
      acadPanels.forEach(function(p) {
        if (p.getAttribute('data-acad-tab-panel') === target) {
          p.classList.remove('hidden');
        } else {
          p.classList.add('hidden');
        }
      });
    });
  });

  // Notice category filter on /notices/ page
  var filterBtns = document.querySelectorAll('[data-notice-filter]');
  var noticeCards = document.querySelectorAll('[data-notice-cat]');
  filterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var cat = btn.getAttribute('data-notice-filter');
      filterBtns.forEach(function(b) {
        b.classList.remove('bg-emerald-900', 'text-white');
        b.classList.add('bg-white', 'text-slate-700');
      });
      btn.classList.remove('bg-white', 'text-slate-700');
      btn.classList.add('bg-emerald-900', 'text-white');

      noticeCards.forEach(function(card) {
        if (cat === 'all' || card.getAttribute('data-notice-cat') === cat) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Staff filter on /teachers/ page
  var staffBtns = document.querySelectorAll('[data-staff-filter]');
  var staffCards = document.querySelectorAll('[data-staff-type]');
  staffBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var stype = btn.getAttribute('data-staff-filter');
      staffBtns.forEach(function(b) {
        b.classList.remove('bg-emerald-900', 'text-white');
        b.classList.add('bg-white', 'text-slate-700');
      });
      btn.classList.remove('bg-white', 'text-slate-700');
      btn.classList.add('bg-emerald-900', 'text-white');

      staffCards.forEach(function(card) {
        if (stype === 'all' || card.getAttribute('data-staff-type') === stype) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Admission form handler on /admission/ page
  var admForm = document.getElementById('static-admission-form');
  var admResult = document.getElementById('static-admission-slip');
  if (admForm && admResult) {
    admForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var name = document.getElementById('adm-name').value;
      var grade = document.getElementById('adm-grade').value;
      var father = document.getElementById('adm-father').value;
      var mobile = document.getElementById('adm-mobile').value;
      document.getElementById('slip-id').textContent = '${escapeHtml((data.profile.schoolCode || data.profile.eiin || 'EDU').trim())}-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
      document.getElementById('slip-name').textContent = name;
      document.getElementById('slip-grade').textContent = grade;
      document.getElementById('slip-father').textContent = father;
      document.getElementById('slip-mobile').textContent = mobile;
      admForm.classList.add('hidden');
      admResult.classList.remove('hidden');
    });
  }

  // Contact form handler on /contact/ page
  var contactForm = document.getElementById('static-contact-form');
  var contactSuccess = document.getElementById('static-contact-success');
  if (contactForm && contactSuccess) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      contactForm.classList.add('hidden');
      contactSuccess.classList.remove('hidden');
    });
  }

  // About Page Campus Showcase Slider
  var aboutSlides = document.querySelectorAll('[data-about-slide]');
  var aboutDots = document.querySelectorAll('[data-about-dot]');
  var aboutPrev = document.getElementById('about-prev-btn');
  var aboutNext = document.getElementById('about-next-btn');
  var currentAboutSlide = 0;

  function showAboutSlide(index) {
    if (!aboutSlides.length) return;
    currentAboutSlide = (index + aboutSlides.length) % aboutSlides.length;
    aboutSlides.forEach(function(sl, i) {
      if (i === currentAboutSlide) {
        sl.classList.remove('opacity-0', 'pointer-events-none');
        sl.classList.add('opacity-100', 'z-10');
      } else {
        sl.classList.remove('opacity-100', 'z-10');
        sl.classList.add('opacity-0', 'pointer-events-none');
      }
    });
    aboutDots.forEach(function(dot, i) {
      if (i === currentAboutSlide) {
        dot.className = 'h-1.5 w-5 bg-amber-400 rounded-full transition-all cursor-pointer';
      } else {
        dot.className = 'h-1.5 w-1.5 bg-white/50 rounded-full transition-all cursor-pointer';
      }
    });
  }

  if (aboutSlides.length > 1) {
    setInterval(function() {
      showAboutSlide(currentAboutSlide + 1);
    }, 5000);
    if (aboutPrev) {
      aboutPrev.addEventListener('click', function() {
        showAboutSlide(currentAboutSlide - 1);
      });
    }
    if (aboutNext) {
      aboutNext.addEventListener('click', function() {
        showAboutSlide(currentAboutSlide + 1);
      });
    }
    aboutDots.forEach(function(dot) {
      dot.addEventListener('click', function() {
        var idx = parseInt(dot.getAttribute('data-about-dot') || '0', 10);
        showAboutSlide(idx);
      });
    });
  }

  // About Page BANBEIS Dossier 4-Tab Switcher
  var dossierTabBtns = document.querySelectorAll('[data-dossier-tab]');
  var dossierPanels = document.querySelectorAll('[data-dossier-panel]');
  dossierTabBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var target = btn.getAttribute('data-dossier-tab');
      dossierTabBtns.forEach(function(b) {
        if (b.getAttribute('data-dossier-tab') === target) {
          b.className = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#004D38] text-white shadow-2xs cursor-pointer';
        } else {
          b.className = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer';
        }
      });
      dossierPanels.forEach(function(panel) {
        if (panel.getAttribute('data-dossier-panel') === target) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

  // Facilities Page Hero Photo Carousel
  var facSlides = document.querySelectorAll('[data-fac-slide]');
  var facDots = document.querySelectorAll('[data-fac-dot]');
  var facPrev = document.getElementById('fac-prev-btn');
  var facNext = document.getElementById('fac-next-btn');
  var currentFacSlide = 0;

  function showFacSlide(index) {
    if (!facSlides.length) return;
    currentFacSlide = (index + facSlides.length) % facSlides.length;
    facSlides.forEach(function(sl, i) {
      if (i === currentFacSlide) {
        sl.classList.remove('opacity-0', 'pointer-events-none');
        sl.classList.add('opacity-100', 'z-10');
      } else {
        sl.classList.remove('opacity-100', 'z-10');
        sl.classList.add('opacity-0', 'pointer-events-none');
      }
    });
    facDots.forEach(function(dot, i) {
      if (i === currentFacSlide) {
        dot.className = 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-400 text-slate-950 shadow-2xs transition-all cursor-pointer';
      } else {
        dot.className = 'px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white transition-all cursor-pointer';
      }
    });
  }

  if (facSlides.length > 1) {
    setInterval(function() {
      showFacSlide(currentFacSlide + 1);
    }, 6000);
    if (facPrev) {
      facPrev.addEventListener('click', function() {
        showFacSlide(currentFacSlide - 1);
      });
    }
    if (facNext) {
      facNext.addEventListener('click', function() {
        showFacSlide(currentFacSlide + 1);
      });
    }
    facDots.forEach(function(dot) {
      dot.addEventListener('click', function() {
        var idx = parseInt(dot.getAttribute('data-fac-dot') || '0', 10);
        showFacSlide(idx);
      });
    });
  }

  // Anti-Inspect & Source Code Protection Guard
  document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
  });
  document.addEventListener('keydown', function(e) {
    var key = (e.key || '').toUpperCase();
    if (
      e.keyCode === 123 || // F12
      (e.ctrlKey && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) ||
      (e.metaKey && e.altKey && (key === 'I' || key === 'J' || key === 'C' || key === 'U')) ||
      ((e.ctrlKey || e.metaKey) && (key === 'U' || key === 'S'))
    ) {
      e.preventDefault();
      return false;
    }
  });
});
`;
  zip.file('assets/main.js', mainJsContent.trim());

  // Standalone Offline-Ready CSS Core: renders cleanly even with zero internet or CDN block
  const standaloneCss = generateStandaloneCss(data);
  zip.file('assets/style.css', standaloneCss.trim());

  const publicRoutes: { route: PageRoute; filePath: string; labelBn: string }[] = [
    { route: '/', filePath: 'index.html', labelBn: 'হোম' },
    { route: '/about/', filePath: 'about/index.html', labelBn: 'পরিচিতি' },
    { route: '/notices/', filePath: 'notices/index.html', labelBn: 'নোটিশ বোর্ড' },
    { route: '/teachers/', filePath: 'teachers/index.html', labelBn: 'শিক্ষক ও কর্মচারী' },
    { route: '/committee/', filePath: 'committee/index.html', labelBn: 'পরিচালনা পর্ষদ' },
    { route: '/former-committee/', filePath: 'former-committee/index.html', labelBn: 'সাবেক পরিচালনা পর্ষদ' },
    { route: '/students/', filePath: 'students/index.html', labelBn: 'শিক্ষার্থী তথ্য' },
    { route: '/meritorious/', filePath: 'meritorious/index.html', labelBn: 'কৃতি শিক্ষার্থী' },
    { route: '/academics/', filePath: 'academics/index.html', labelBn: 'একাডেমিক' },
    { route: '/academic/overview/', filePath: 'academic/overview/index.html', labelBn: 'একাডেমিক পরিচিতি' },
    { route: '/academic/classes/', filePath: 'academic/classes/index.html', labelBn: 'শ্রেণি ও বিভাগ' },
    { route: '/academic/curriculum/', filePath: 'academic/curriculum/index.html', labelBn: 'বিষয় ও শিক্ষাক্রম' },
    { route: '/academic/syllabus/', filePath: 'academic/syllabus/index.html', labelBn: 'সিলেবাস' },
    { route: '/academic/routine/', filePath: 'academic/routine/index.html', labelBn: 'ক্লাস রুটিন' },
    { route: '/academic/exam-routine/', filePath: 'academic/exam-routine/index.html', labelBn: 'পরীক্ষার সময়সূচি' },
    { route: '/academic/calendar/', filePath: 'academic/calendar/index.html', labelBn: 'একাডেমিক ক্যালেন্ডার' },
    { route: '/academic/assessment/', filePath: 'academic/assessment/index.html', labelBn: 'পরীক্ষা ও মূল্যায়ন' },
    { route: '/academic/results/', filePath: 'academic/results/index.html', labelBn: 'পরীক্ষার ফলাফল' },
    { route: '/academic/resources/', filePath: 'academic/resources/index.html', labelBn: 'পাঠ্যপুস্তক ও শিক্ষা উপকরণ' },
    { route: '/academic/policies/', filePath: 'academic/policies/index.html', labelBn: 'একাডেমিক নীতিমালা' },
    { route: '/academic/documents/', filePath: 'academic/documents/index.html', labelBn: 'একাডেমিক ডকুমেন্ট' },
    { route: '/facilities/', filePath: 'facilities/index.html', labelBn: 'অবকাঠামো ও সহশিক্ষা' },
    { route: '/charter/', filePath: 'charter/index.html', labelBn: 'সিটিজেন চার্টার' },
    { route: '/gallery/', filePath: 'gallery/index.html', labelBn: 'গ্যালারি' },
    { route: '/admission/', filePath: 'admission/index.html', labelBn: 'ভর্তি আবেদন' },
    { route: '/fees/', filePath: 'fees/index.html', labelBn: 'ফি ও বেতন নীতিমালা' },
    { route: '/online-school/', filePath: 'online-school/index.html', labelBn: 'অনলাইন স্কুল' },
    { route: '/contact/', filePath: 'contact/index.html', labelBn: 'যোগাযোগ' },
    { route: '/privacy-policy/', filePath: 'privacy-policy/index.html', labelBn: 'গোপনীয়তা নীতিমালা' },
    { route: '/terms/', filePath: 'terms/index.html', labelBn: 'ব্যবহারের শর্তাবলি' },
    { route: '/disclaimer/', filePath: 'disclaimer/index.html', labelBn: 'ডিসক্লেইমার' }
  ];

  const baseUrl = (data.seo?.canonicalUrl || 'https://chowkurihs.edu.bd').replace(/\/$/, '');

  // Helper to render any of the 4 monetization ad zones in static HTML with full AdSense policy & visitor safety
  const renderStaticAdSlot = (
    zone: 'header_bottom' | 'home_infeed' | 'page_bottom' | 'footer_top',
    isRoot: boolean,
    route: PageRoute = '/'
  ): string => {
    const adsCfg = resolveAdsConfig(data.adsConfig);
    const decision = evaluateZoneRenderDecision({
      adsConfig: adsCfg,
      zone,
      currentRoute: route,
      isUnknownRoute: false,
      pageEstimatedWords: estimateRouteWordCount(route, data)
    });
    if (!decision.allowed) return '';

    const slot = adsCfg.slots[zone];
    if (!slot || !slot.enabled) return '';

    const mode = slot.mode || adsCfg.monetizationProvider || 'adsense';
    const pubId = (adsCfg.adsensePublisherId || '').trim();
    const slotId = (slot.adSlotId || '').trim();
    const networkEmbed = (slot.networkEmbedCode || '').trim();
    const rawImg = adBannerRelMap[zone] || slot.imageUrl || defaultAdBannerRel || adsCfg.customDefaultBannerUrl || '';
    const imgSrc = rawImg ? resolveRelPath(rawImg, isRoot) : '';
    const targetUrl = slot.targetUrl || adsCfg.customDefaultTargetUrl || '#';
    const htmlCode = (slot.htmlContent || '').trim();
    const minHeightPx = slot.minHeightPx || 90;
    const maxHeightPx = slot.maxHeightPx || 140;

    let innerAdHtml = '';
    if (mode === 'adsense' && isValidAdSensePublisherId(pubId) && slotId) {
      innerAdHtml = `<ins class="adsbygoogle" style="display:block;width:100%;min-height:${minHeightPx}px;max-height:${maxHeightPx + 40}px" data-ad-client="${escapeHtml(pubId)}" data-ad-slot="${escapeHtml(slotId)}" data-ad-format="${escapeHtml(slot.adFormat || 'auto')}" data-full-width-responsive="${slot.fullWidthResponsive !== false ? 'true' : 'false'}"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script>`;
    } else if (mode === 'other_network' && networkEmbed) {
      innerAdHtml = `<div class="w-full flex items-center justify-center overflow-hidden" style="min-height:${minHeightPx}px">${networkEmbed}</div>`;
    } else if (mode === 'custom_banner' && imgSrc) {
      innerAdHtml = `<a href="${escapeHtml(targetUrl)}" ${slot.openInNewTab !== false ? 'target="_blank" rel="noopener noreferrer sponsored"' : ''} class="block w-full text-center"><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(slot.altText || 'স্পন্সরড বিজ্ঞাপন')}" style="max-height:${maxHeightPx}px" class="w-auto h-auto max-w-full object-contain mx-auto rounded-lg" /></a>`;
    } else if (mode === 'custom_html' && htmlCode) {
      innerAdHtml = `<div class="w-full text-center overflow-hidden">${htmlCode}</div>`;
    }

    if (!innerAdHtml) return '';

    const visibilityClass =
      decision.showDesktop && decision.showMobile
        ? 'block'
        : decision.showDesktop
        ? 'hidden md:block'
        : 'block md:hidden';

    const wrapperClass =
      zone === 'header_bottom'
        ? `w-full ${visibilityClass} bg-slate-50/90 border-b border-slate-200/80 py-3 px-4`
        : zone === 'footer_top'
        ? `w-full ${visibilityClass} bg-slate-100/80 border-t border-slate-200/80 py-5 px-4 mt-6`
        : `max-w-7xl mx-auto ${visibilityClass} px-4 my-5`;

    return `
    <aside class="${wrapperClass}" aria-label="বিজ্ঞাপন জোন">
      <div class="max-w-7xl mx-auto flex flex-col items-center justify-center">
        ${adsCfg.showSponsoredLabel !== false ? '<span class="text-[10px] tracking-wide text-slate-400 font-medium mb-1.5">বিজ্ঞাপন · Advertisement</span>' : ''}
        <div class="w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 flex items-center justify-center overflow-hidden" style="min-height:${minHeightPx}px">
          ${innerAdHtml}
        </div>
      </div>
    </aside>`;
  };

  const getNoticeCatLabelBn = (cat: string): string => {
    if (cat === 'admission') return 'ভর্তি';
    if (cat === 'exam') return 'পরীক্ষা';
    if (cat === 'academic') return 'একাডেমিক';
    if (cat === 'general') return 'সাধারণ';
    return cat || 'সাধারণ';
  };

  const rawBannerSlides =
    data.profile.heroBannerSlides && data.profile.heroBannerSlides.length > 0
      ? data.profile.heroBannerSlides.filter((s) => Boolean(s.imageUrl)).slice(0, 5)
      : data.profile.heroBannerUrl
      ? [{ id: 'hb-default', imageUrl: data.profile.heroBannerUrl }]
      : [];
  const showTopBanner = data.profile.showHeroBanner !== false && rawBannerSlides.length > 0;

  // Reusable 6-Card BANBEIS Verified StatsCounter (matching StatsCounter.tsx 100%)
  const renderBanbeisStatsGrid = (embeddedInHero: boolean, isRoot: boolean): string => {
    const statsSec = (data.sections || []).find((s) => s.id === 'stats');
    const totalStudents = (data.studentStats || []).reduce((acc, s) => acc + (Number(s.totalStudents) || 0), 0);
    const totalFemales = (data.studentStats || []).reduce((acc, s) => acc + (Number(s.femaleStudents) || 0), 0);
    const totalBoys = Math.max(0, totalStudents - totalFemales);
    const femalePct = totalStudents > 0 ? Math.round((totalFemales / totalStudents) * 100) : 0;
    const totalStipend = (data.studentStats || []).reduce((acc, s) => acc + (Number(s.stipendTotal) || 0), 0);
    const totalTeachers = (data.staff || []).filter((s) => s.type === 'teaching').length;
    const totalStaff = (data.staff || []).filter((s) => s.type === 'non-teaching').length;
    const totalPersonnel = totalTeachers + totalStaff;
    const estYearRaw = (data.profile.estDate || '1993').split('-')[0];
    const currentYear = new Date().getFullYear();
    const yearsOfGlory = Math.max(1, currentYear - (parseInt(estYearRaw, 10) || 1993));
    const estYearBn = toBanglaDigits(estYearRaw);
    const yearsOfGloryBn = toBanglaDigits(yearsOfGlory);
    const landDecBn = toBanglaDigits(data.profile.totalLandDecimals || 143);
    const landAcresBn = toBanglaDigits(((Number(data.profile.totalLandDecimals || 143) / 100)).toFixed(2));
    const eiinBn = toBanglaDigits(data.profile.eiin);
    const codeBn = toBanglaDigits(data.profile.schoolCode);

    const innerHtml = `
      <div class="relative flex flex-col sm:flex-row sm:items-end justify-between gap-2 ${
        embeddedInHero ? 'mb-3 pb-2.5' : 'mb-5 pb-3.5'
      } border-b border-slate-200/80">
        <div>
          <div class="inline-flex items-center gap-1.5 text-[#006A4E] text-[11px] font-bold tracking-wide uppercase mb-0.5">
            <span>🛡️</span>
            <span>${escapeHtml(statsSec?.badgeBn || 'ব্যানবেইস (BANBEIS) জরিপের ভেরিফাইড ডাটা')}</span>
          </div>
          <h2 class="${
            embeddedInHero ? 'text-base sm:text-lg md:text-xl' : 'text-lg sm:text-xl md:text-2xl'
          } font-bold text-slate-900 tracking-tight leading-snug">
            ${escapeHtml(statsSec?.titleBn || `এক নজরে ${data.profile.nameBn}`)}
          </h2>
        </div>
        <div class="flex items-center gap-2 text-xs text-slate-500 font-medium self-start sm:self-auto">
          <span class="px-2.5 py-1 rounded-md bg-white border border-slate-200/90 text-slate-700 font-semibold shadow-2xs">
            EIIN: <strong class="text-[#006A4E] font-mono">${eiinBn}</strong>
          </span>
          <span class="px-2.5 py-1 rounded-md bg-white border border-slate-200/90 text-slate-700 font-semibold shadow-2xs">
            কোড: <strong class="text-amber-700 font-mono">${codeBn}</strong>
          </span>
        </div>
      </div>

      <div class="relative grid grid-cols-2 lg:grid-cols-3 ${
        embeddedInHero ? 'gap-2.5 sm:gap-3 flex-1 items-stretch' : 'gap-2.5 sm:gap-3.5'
      }">
        <!-- Card 1: Establishment -->
        <a href="${resolveRouteHref('/about/', isRoot)}" class="group relative bg-white hover:bg-emerald-50/20 rounded-xl border border-slate-200/90 hover:border-emerald-300 ${
      embeddedInHero ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4'
    } shadow-2xs hover:shadow-md transition-all text-left flex flex-col justify-between overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#006A4E] to-emerald-500"></div>
          <div>
            <div class="flex items-start justify-between gap-1.5 mb-2">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0 text-sm">📅</div>
              <span class="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold border bg-emerald-50 text-emerald-800 border-emerald-200/80 truncate max-w-[125px]">গৌরবের ${yearsOfGloryBn} বছর</span>
            </div>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-500 leading-snug">প্রতিষ্ঠাকাল ও ঐতিহ্য</p>
            <h3 class="text-base sm:text-lg md:text-xl font-extrabold text-slate-900 mt-0.5 leading-tight">${estYearBn} খ্রি.</h3>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-700 mt-1 line-clamp-1">স্থাপিত: ০১ জানুয়ারি ${estYearBn}</p>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <span class="truncate">এমপিওভুক্ত মাধ্যমিক বিদ্যাপীঠ</span>
            <span class="text-slate-400 group-hover:text-[#006A4E] font-bold">↗</span>
          </div>
        </a>

        <!-- Card 2: Total Students -->
        <a href="${resolveRouteHref('/students/', isRoot)}" class="group relative bg-white hover:bg-emerald-50/20 rounded-xl border border-slate-200/90 hover:border-emerald-300 ${
      embeddedInHero ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4'
    } shadow-2xs hover:shadow-md transition-all text-left flex flex-col justify-between overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-600 to-emerald-600"></div>
          <div>
            <div class="flex items-start justify-between gap-1.5 mb-2">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-teal-50 border border-teal-200/80 flex items-center justify-center shrink-0 text-sm">👥</div>
              <span class="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold border bg-teal-50 text-teal-800 border-teal-200/80 truncate max-w-[125px]">ছাত্রী হার ${toBanglaDigits(femalePct)}%</span>
            </div>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-500 leading-snug">মোট অধ্যয়নরত শিক্ষার্থী</p>
            <h3 class="text-base sm:text-lg md:text-xl font-extrabold text-slate-900 mt-0.5 leading-tight">${toBanglaDigits(totalStudents)} জন</h3>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-700 mt-1 line-clamp-1">ছাত্রী: ${toBanglaDigits(totalFemales)} জন • ছাত্র: ${toBanglaDigits(totalBoys)} জন</p>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <span class="truncate">উপবৃত্তিপ্রাপ্ত: ${toBanglaDigits(totalStipend)} জন শিক্ষার্থী</span>
            <span class="text-slate-400 group-hover:text-[#006A4E] font-bold">↗</span>
          </div>
        </a>

        <!-- Card 3: Teachers & Staff -->
        <a href="${resolveRouteHref('/teachers/', isRoot)}" class="group relative bg-white hover:bg-emerald-50/20 rounded-xl border border-slate-200/90 hover:border-emerald-300 ${
      embeddedInHero ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4'
    } shadow-2xs hover:shadow-md transition-all text-left flex flex-col justify-between overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500"></div>
          <div>
            <div class="flex items-start justify-between gap-1.5 mb-2">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center shrink-0 text-sm">🎓</div>
              <span class="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold border bg-amber-50 text-amber-800 border-amber-200/80 truncate max-w-[125px]">এমপিও নিবন্ধিত</span>
            </div>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-500 leading-snug">শিক্ষক ও কর্মচারী</p>
            <h3 class="text-base sm:text-lg md:text-xl font-extrabold text-slate-900 mt-0.5 leading-tight">${toBanglaDigits(totalPersonnel)} জন</h3>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-700 mt-1 line-clamp-1">শিক্ষক: ${toBanglaDigits(totalTeachers)} জন • কর্মচারী: ${toBanglaDigits(totalStaff)} জন</p>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <span class="truncate">অভিজ্ঞ ও প্রশিক্ষণপ্রাপ্ত শিক্ষকমণ্ডলী</span>
            <span class="text-slate-400 group-hover:text-[#006A4E] font-bold">↗</span>
          </div>
        </a>

        <!-- Card 4: Academic Level & Streams -->
        <a href="${resolveRouteHref('/academics/', isRoot)}" class="group relative bg-white hover:bg-emerald-50/20 rounded-xl border border-slate-200/90 hover:border-emerald-300 ${
      embeddedInHero ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4'
    } shadow-2xs hover:shadow-md transition-all text-left flex flex-col justify-between overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
          <div>
            <div class="flex items-start justify-between gap-1.5 mb-2">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-50 border border-blue-200/80 flex items-center justify-center shrink-0 text-sm">📖</div>
              <span class="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold border bg-blue-50 text-blue-800 border-blue-200/80 truncate max-w-[125px]">${escapeHtml(data.profile.type || 'সহশিক্ষা')}</span>
            </div>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-500 leading-snug">পাঠদান স্তর ও বিভাগ</p>
            <h3 class="text-base sm:text-lg md:text-xl font-extrabold text-slate-900 mt-0.5 leading-tight">৬ষ্ঠ – ১০ম শ্রেণি</h3>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-700 mt-1 line-clamp-1">বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা</p>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <span class="truncate">কুমিল্লা শিক্ষা বোর্ড অনুমোদিত</span>
            <span class="text-slate-400 group-hover:text-[#006A4E] font-bold">↗</span>
          </div>
        </a>

        <!-- Card 5: Total Land & Campus -->
        <a href="${resolveRouteHref('/facilities/', isRoot)}" class="group relative bg-white hover:bg-emerald-50/20 rounded-xl border border-slate-200/90 hover:border-emerald-300 ${
      embeddedInHero ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4'
    } shadow-2xs hover:shadow-md transition-all text-left flex flex-col justify-between overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-700 to-green-600"></div>
          <div>
            <div class="flex items-start justify-between gap-1.5 mb-2">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0 text-sm">📍</div>
              <span class="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold border bg-emerald-50 text-emerald-800 border-emerald-200/80 truncate max-w-[125px]">অখণ্ড ক্যাম্পাস</span>
            </div>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-500 leading-snug">ক্যাম্পাসের নিজস্ব জমি</p>
            <h3 class="text-base sm:text-lg md:text-xl font-extrabold text-slate-900 mt-0.5 leading-tight">${landDecBn} শতক</h3>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-700 mt-1 line-clamp-1">প্রায় ${landAcresBn} একর নিজস্ব ভূমি</p>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <span class="truncate">পাকা ভবন, খেলার মাঠ ও শহিদ মিনার</span>
            <span class="text-slate-400 group-hover:text-[#006A4E] font-bold">↗</span>
          </div>
        </a>

        <!-- Card 6: Official Registration & EIIN -->
        <a href="${resolveRouteHref('/about/', isRoot)}" class="group relative bg-white hover:bg-emerald-50/20 rounded-xl border border-slate-200/90 hover:border-emerald-300 ${
      embeddedInHero ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4'
    } shadow-2xs hover:shadow-md transition-all text-left flex flex-col justify-between overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-600 to-yellow-500"></div>
          <div>
            <div class="flex items-start justify-between gap-1.5 mb-2">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center shrink-0 text-sm">🏛️</div>
              <span class="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold border bg-amber-50 text-amber-800 border-amber-200/80 truncate max-w-[125px]">ব্যানবেইস ভেরিফাইড</span>
            </div>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-500 leading-snug">সরকারি নিবন্ধন ও কোড</p>
            <h3 class="text-base sm:text-lg md:text-xl font-extrabold text-slate-900 mt-0.5 leading-tight">EIIN ${eiinBn}</h3>
            <p class="text-[11px] sm:text-xs font-semibold text-slate-700 mt-1 line-clamp-1">বিদ্যালয় কোড: ${codeBn}</p>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <span class="truncate">${escapeHtml(data.profile.upazila)}, ${escapeHtml(data.profile.district)}</span>
            <span class="text-slate-400 group-hover:text-[#006A4E] font-bold">↗</span>
          </div>
        </a>
      </div>`;

    if (embeddedInHero) {
      return `
      <div class="relative h-full rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50 via-emerald-50/20 to-slate-50 p-3.5 sm:p-4 md:p-5 overflow-hidden shadow-xs flex flex-col justify-between">
        ${innerHtml}
      </div>`;
    }

    return `
      <!-- BANBEIS Verified 6-Card Stats Section -->
      <section class="relative py-6 md:py-8 bg-gradient-to-b from-slate-50 via-emerald-50/20 to-slate-50 border-b border-slate-200/80 overflow-hidden">
        <div class="relative max-w-7xl mx-auto px-4">
          ${innerHtml}
        </div>
      </section>`;
  };

  // Helper to render each individual Home Page section block in the exact CMS order
  const renderHomeSectionBlock = (secId: string, isRoot: boolean): string => {
    const logoImg = resolveRelPath(logoRel, isRoot);
    const heroImg = resolveRelPath(heroBannerRel, isRoot);
    const headImg = resolveRelPath(headPhotoRel, isRoot);
    const chairmanImg = resolveRelPath(chairmanPhotoRel, isRoot);
    const sortedNotices = [...(data.notices || [])].sort((a, b) =>
      a.isPinned === b.isPinned ? 0 : a.isPinned ? -1 : 1
    );

    switch (secId) {
      case 'ticker': {
        const tickerSec = (data.sections || []).find((s) => s.id === 'ticker');
        const boardCfg = data.noticeBoardConfig || (data as any).noticeConfig;
        const scrollMode = boardCfg?.tickerScrollMode || 'continuous';
        const tickerInfinite = (data as any).noticeConfig?.tickerInfiniteLoop !== false;

        if (sortedNotices.length === 0) return '';

        const tickerItemsHtml = sortedNotices
          .map((n) => {
            const attachHref = n.fileAttachment
              ? resolveRelPath(noticeAttachmentMap[n.id] || n.fileAttachment, isRoot)
              : '';
            return `<a href="#" data-notice-title="${escapeHtml(n.titleBn)}" data-notice-date="${escapeHtml(
              n.date
            )}" data-notice-cat-label="${escapeHtml(getNoticeCatLabelBn(n.category))}" data-notice-content="${escapeHtml(
              n.contentBn
            )}" data-notice-attachment="${escapeHtml(attachHref)}" class="hover:text-amber-200 mr-10 inline-flex items-center gap-1.5"><span class="text-amber-300 font-bold">[${escapeHtml(
              n.date
            )}]</span> <span>${escapeHtml(n.titleBn)}</span></a>`;
          })
          .join(' • ');

        const stepItemsHtml = sortedNotices
          .map((n, idx) => {
            const attachHref = n.fileAttachment
              ? resolveRelPath(noticeAttachmentMap[n.id] || n.fileAttachment, isRoot)
              : '';
            return `<a href="#" data-ticker-step-item="${idx}" data-notice-title="${escapeHtml(
              n.titleBn
            )}" data-notice-date="${escapeHtml(n.date)}" data-notice-cat-label="${escapeHtml(
              getNoticeCatLabelBn(n.category)
            )}" data-notice-content="${escapeHtml(n.contentBn)}" data-notice-attachment="${escapeHtml(
              attachHref
            )}" class="${
              idx === 0 ? 'inline-flex' : 'hidden'
            } items-center gap-1.5 hover:text-amber-200 text-xs md:text-sm font-medium truncate"><span class="text-amber-300 font-bold shrink-0">[${escapeHtml(
              n.date
            )}]</span> <span class="truncate">${escapeHtml(n.titleBn)}</span></a>`;
          })
          .join('');

        return `
      <!-- Auto-Scrolling Notice Ticker -->
      <div class="bg-red-700 text-white py-2 px-3 sm:px-4 border-b border-red-800 overflow-hidden">
        <div class="max-w-7xl mx-auto flex items-center gap-2.5 sm:gap-3">
          <span aria-label="${escapeHtml(
            tickerSec?.badgeBn || 'জরুরি নোটিশ'
          )}" title="${escapeHtml(
            tickerSec?.badgeBn || 'জরুরি নোটিশ'
          )}" class="bg-red-950 text-white text-xs font-bold px-2 py-1.5 sm:px-3 sm:py-1 rounded shrink-0 flex items-center justify-center sm:gap-1.5"><span class="text-amber-300">🔔</span> <span class="hidden sm:inline">${escapeHtml(
            tickerSec?.badgeBn || 'জরুরি নোটিশ'
          )}</span></span>
          <div data-typo="ticker" class="overflow-hidden w-full flex items-center justify-between gap-2 min-h-[24px]">
            ${
              scrollMode === 'step_slide'
                ? `<div class="truncate flex-1">${stepItemsHtml}</div>
                   ${
                     sortedNotices.length > 1
                       ? `<div class="flex items-center gap-1 shrink-0"><button id="ticker-prev-btn" type="button" class="px-1.5 py-0.5 rounded bg-red-800 hover:bg-red-900 text-white text-xs cursor-pointer">❮</button><button id="ticker-next-btn" type="button" class="px-1.5 py-0.5 rounded bg-red-800 hover:bg-red-900 text-white text-xs cursor-pointer">❯</button></div>`
                       : ''
                   }`
                : `<div class="${
                    tickerInfinite ? 'animate-marquee-infinite' : 'animate-marquee'
                  } text-xs md:text-sm font-medium">
                    ${
                      tickerInfinite
                        ? `<span class="pr-10">${tickerItemsHtml}</span><span class="pr-10" aria-hidden="true">${tickerItemsHtml}</span>`
                        : tickerItemsHtml
                    }
                  </div>`
            }
          </div>
          <a href="${resolveRouteHref('/notices/', isRoot)}" class="text-xs text-red-100 hover:text-white font-semibold underline shrink-0 hidden sm:inline">${escapeHtml(
            tickerSec?.ctaTextBn || 'সকল নোটিশ'
          )}</a>
        </div>
      </div>`;
      }

      case 'hero': {
        const heroSec = (data.sections || []).find((s) => s.id === 'hero');
        const boardCfg = data.noticeBoardConfig || (data as any).noticeConfig;
        const heroAutoScroll =
          (boardCfg?.heroNoticeAutoScroll ?? (data as any).noticeConfig?.heroNoticeInfiniteLoop) !== false;
        const bannerFitMode = data.profile.heroBannerFitMode || 'smart_contain';
        const bannerIntervalMs = data.profile.heroBannerIntervalMs || 5000;

        const topBannerSlidesHtml = rawBannerSlides
          .map((rawSl, idx) => {
            const sl = rawSl as {
              id?: string;
              imageUrl?: string;
              titleBn?: string;
              subtitleBn?: string;
              badgeBn?: string;
              textPosition?: 'top' | 'bottom';
            };
            const mappedRel = heroBannerSlideMap[sl.id || `hb-${idx}`];
            const bImg = mappedRel
              ? resolveRelPath(mappedRel, isRoot)
              : sl.imageUrl?.startsWith('http') || sl.imageUrl?.startsWith('data:')
              ? sl.imageUrl
              : heroImg;
            const textPos = sl.textPosition || data.profile.heroBannerTextPosition || 'bottom';
            const hasOverlayText = Boolean(sl.titleBn || sl.subtitleBn || sl.badgeBn);

            return `
            <div data-top-banner-slide="${idx}" data-banner-interval="${bannerIntervalMs}" class="transition-all duration-700 ${
              bannerFitMode === 'natural_auto'
                ? idx === 0
                  ? 'relative opacity-100 z-10'
                  : 'absolute inset-0 opacity-0 pointer-events-none'
                : idx === 0
                ? 'absolute inset-0 opacity-100 z-10 scale-100'
                : 'absolute inset-0 opacity-0 pointer-events-none scale-95'
            }">
              ${
                bannerFitMode === 'smart_contain'
                  ? `<img src="${bImg}" alt="" aria-hidden="true" class="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-xl opacity-55 select-none pointer-events-none" />
                     <div class="absolute inset-0 bg-slate-950/30 pointer-events-none"></div>
                     <img src="${bImg}" alt="${escapeHtml(sl.titleBn || data.profile.nameBn)}" class="relative z-10 w-full h-full object-contain object-center select-none mx-auto" />`
                  : bannerFitMode === 'natural_auto'
                  ? `<img src="${bImg}" alt="${escapeHtml(sl.titleBn || data.profile.nameBn)}" class="w-full h-auto max-h-[540px] object-contain mx-auto block select-none" />`
                  : `<img src="${bImg}" alt="${escapeHtml(sl.titleBn || data.profile.nameBn)}" class="w-full h-full object-cover object-center select-none" />`
              }
              ${
                hasOverlayText && textPos === 'top'
                  ? `<div class="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-4 z-20 max-w-[75%] sm:max-w-xs pointer-events-none">
                       <div class="bg-slate-950/55 backdrop-blur-md border border-white/15 rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-2 text-right shadow-md">
                         ${sl.badgeBn ? `<span class="inline-block px-1.5 py-0.5 rounded bg-amber-400/90 text-slate-950 text-[9px] sm:text-[10px] font-extrabold mb-0.5">${escapeHtml(sl.badgeBn)}</span>` : ''}
                         ${sl.titleBn ? `<h3 class="text-white font-bold text-[11px] sm:text-xs md:text-sm leading-snug line-clamp-1">${escapeHtml(sl.titleBn)}</h3>` : ''}
                         ${sl.subtitleBn ? `<p class="text-slate-200/90 text-[9.5px] sm:text-[11px] line-clamp-1">${escapeHtml(sl.subtitleBn)}</p>` : ''}
                       </div>
                     </div>`
                  : hasOverlayText
                  ? `<div class="absolute inset-0 z-20 flex flex-col justify-end p-3.5 sm:p-5 md:p-6 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none">
                       <div class="max-w-2xl space-y-0.5">
                         ${sl.badgeBn ? `<span class="inline-block px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[9.5px] sm:text-[10.5px] font-extrabold">${escapeHtml(sl.badgeBn)}</span>` : ''}
                         ${sl.titleBn ? `<h2 class="text-white font-extrabold text-xs sm:text-base md:text-lg leading-snug drop-shadow">${escapeHtml(sl.titleBn)}</h2>` : ''}
                         ${sl.subtitleBn ? `<p class="text-slate-200 text-[10px] sm:text-xs line-clamp-1">${escapeHtml(sl.subtitleBn)}</p>` : ''}
                       </div>
                     </div>`
                  : ''
              }
            </div>`;
          })
          .join('');

        const topBannerDotsHtml = rawBannerSlides
          .map(
            (_, idx) =>
              `<button data-top-banner-dot="${idx}" class="${
                idx === 0 ? 'h-2 w-6 bg-amber-400' : 'h-2 w-2 bg-white/60 hover:bg-white'
              } rounded-full transition-all cursor-pointer"></button>`
          )
          .join('');

        const slides = data.sliderItems || [];
        const slidesHtml = slides
          .map((sl, idx) => {
            const slImg = resolveRelPath(slidePhotoMap[sl.id] || heroBannerRel, isRoot);
            return `
            <div data-hero-slide="${idx}" class="absolute inset-0 transition-opacity duration-700 ${
              idx === 0 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
            }">
              <img src="${slImg}" alt="${escapeHtml(sl.titleBn)}" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-transparent"></div>
              <div class="absolute inset-0 flex flex-col justify-end p-6 sm:p-8 text-white">
                <span class="inline-block bg-emerald-700 text-amber-200 text-xs font-bold px-3 py-1 rounded w-max mb-2">${escapeHtml(
                  sl.badgeBn
                )}</span>
                <h2 class="text-xl sm:text-3xl font-bold leading-snug mb-2">${escapeHtml(sl.titleBn)}</h2>
                <p class="text-xs sm:text-sm text-slate-200 mb-4 max-w-2xl">${escapeHtml(sl.subtitleBn)}</p>
                <div class="flex flex-wrap gap-3">
                  <a href="${resolveRouteHref(sl.ctaRoute || '/about/', isRoot)}" class="px-4 py-2 bg-amber-500 text-slate-950 font-bold text-xs rounded-lg">${escapeHtml(
              sl.ctaTextBn
            )} →</a>
                  <a href="${resolveRouteHref('/admission/', isRoot)}" class="px-4 py-2 bg-white/15 border border-white/25 text-white font-semibold text-xs rounded-lg">অনলাইন ভর্তি আবেদন</a>
                </div>
              </div>
            </div>`;
          })
          .join('');

        const dotsHtml = slides
          .map(
            (_, idx) =>
              `<button data-hero-dot="${idx}" class="${
                idx === 0 ? 'h-2 w-6 bg-amber-400' : 'h-2 w-2 bg-white/50'
              } rounded-full transition-all cursor-pointer"></button>`
          )
          .join('');

        return `
      <!-- Top Hero Banner + 8/4 Split (Embedded StatsCounter or Main Carousel + Notice Board) -->
      <section class="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        ${
          showTopBanner
            ? `
        <div class="group relative mb-5 sm:mb-6 rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200/90 shadow-md bg-slate-950">
          <div class="relative w-full overflow-hidden ${
            bannerFitMode === 'natural_auto'
              ? 'min-h-[160px]'
              : 'aspect-[16/7] sm:aspect-[21/8] md:aspect-[24/8] max-h-[380px]'
          }">
            ${topBannerSlidesHtml}
            ${
              rawBannerSlides.length > 1
                ? `<button id="top-banner-prev-btn" type="button" class="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white border border-white/25 flex items-center justify-center cursor-pointer">❮</button>
                   <button id="top-banner-next-btn" type="button" class="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white border border-white/25 flex items-center justify-center cursor-pointer">❯</button>
                   <div class="absolute bottom-3 right-4 z-30 flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1 rounded-full border border-white/15">
                     ${topBannerDotsHtml}
                   </div>`
                : ''
            }
          </div>
        </div>`
            : ''
        }
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          <div class="lg:col-span-8 flex flex-col">
            ${
              showTopBanner
                ? renderBanbeisStatsGrid(true, isRoot)
                : `<div class="relative rounded-2xl overflow-hidden bg-slate-950 min-h-[320px] sm:min-h-[410px] h-full shadow-sm">
                     ${slidesHtml}
                     <button id="hero-prev-btn" class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/60 text-white cursor-pointer">❮</button>
                     <button id="hero-next-btn" class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-950/60 text-white cursor-pointer">❯</button>
                     <div class="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-slate-950/60 px-3 py-1.5 rounded-full">
                       ${dotsHtml}
                     </div>
                   </div>`
            }
          </div>

          <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200 flex flex-col justify-between overflow-hidden shadow-2xs">
            <div style="background-color: var(--theme-primary-dark)" class="text-white px-4 py-3.5 flex items-center justify-between border-b-2 border-amber-500">
              <div>
                <h3 class="font-bold text-sm sm:text-base">${escapeHtml(heroSec?.titleBn || 'নোটিশ বোর্ড')}</h3>
                <p class="text-[11px] text-emerald-200">সর্বশেষ বিজ্ঞপ্তি সবার উপরে</p>
              </div>
              <span class="bg-white/10 text-amber-300 text-xs font-bold px-2.5 py-0.5 rounded border border-white/15">${toBanglaDigits(
                sortedNotices.length
              )}টি</span>
            </div>
            <div class="flex-1 max-h-[340px] ${
              heroAutoScroll && sortedNotices.length > 1
                ? 'overflow-hidden relative'
                : 'overflow-y-auto divide-y divide-slate-100'
            }">
              <div class="${
                heroAutoScroll && sortedNotices.length > 1
                  ? 'animate-vertical-notice divide-y divide-slate-100'
                  : 'divide-y divide-slate-100'
              }">
              ${(
                heroAutoScroll && sortedNotices.length > 1
                  ? [...sortedNotices, ...sortedNotices]
                  : sortedNotices
              )
                .map((n, i) => {
                  const catLabel = getNoticeCatLabelBn(n.category);
                  const attachHref = n.fileAttachment
                    ? resolveRelPath(noticeAttachmentMap[n.id] || n.fileAttachment, isRoot)
                    : '';
                  return `
                <a href="#" data-notice-title="${escapeHtml(n.titleBn)}" data-notice-date="${escapeHtml(
                    n.date
                  )}" data-notice-cat-label="${escapeHtml(catLabel)}" data-notice-content="${escapeHtml(
                    n.contentBn
                  )}" data-notice-attachment="${escapeHtml(
                    attachHref
                  )}" class="block p-3.5 hover:bg-emerald-50/60 transition-colors">
                  <div class="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span class="font-bold text-emerald-800">#${toBanglaDigits(
                      (i % Math.max(1, sortedNotices.length)) + 1
                    )} · ${escapeHtml(catLabel)}${
                    n.isPinned
                      ? ' <span class="ml-1 px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[9.5px] font-extrabold">পিনকৃত</span>'
                      : ''
                  }</span>
                    <span class="font-mono">${escapeHtml(n.date)}</span>
                  </div>
                  <h4 class="font-bold text-xs sm:text-sm text-slate-800 line-clamp-2">${escapeHtml(n.titleBn)}</h4>
                </a>`;
                })
                .join('')}
              </div>
            </div>
            <div class="p-3 bg-slate-50 border-t border-slate-200 grid grid-cols-2 gap-2">
              <button data-open-modal="static-hotlines-modal" class="px-2.5 py-2 bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 text-xs font-bold rounded-xl cursor-pointer text-center">📞 জরুরি হটলাইন</button>
              <a href="${resolveRouteHref('/notices/', isRoot)}" class="px-2.5 py-2 bg-[#006A4E] hover:bg-[#00523B] text-white text-xs font-bold rounded-xl text-center inline-block">${escapeHtml(
          heroSec?.ctaTextBn || 'সকল নোটিশ'
        )} →</a>
            </div>
          </div>
        </div>
      </section>`;
      }

      case 'stats': {
        if (showTopBanner) return '';
        return renderBanbeisStatsGrid(false, isRoot);
      }

      case 'messages': {
        const msgSec = (data.sections || []).find((s) => s.id === 'messages');
        const chairmanTitle = msgSec?.titleBn || 'সভাপতির বাণী';
        const headTitle = msgSec?.secondaryTitleBn || 'প্রতিষ্ঠান প্রধানের বাণী';
        return `
      <!-- Chairman & Headmaster Messages -->
      <section class="relative py-8 md:py-12 bg-gradient-to-b from-slate-50 via-emerald-50/25 to-slate-50 border-b border-slate-200 overflow-hidden">
        <!-- Vector Background: Islamic/Bengali Geometric Medallion Lattice Pattern -->
        <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-40" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <defs>
            <pattern id="static-leadership-lattice" width="72" height="72" patternUnits="userSpaceOnUse">
              <path d="M36 0 L72 36 L36 72 L0 36 Z" fill="none" stroke="#004D38" stroke-width="0.8" stroke-opacity="0.14" />
              <circle cx="36" cy="36" r="14" fill="none" stroke="#004D38" stroke-width="0.7" stroke-opacity="0.12" />
              <circle cx="36" cy="36" r="4" fill="#004D38" fill-opacity="0.18" />
              <circle cx="0" cy="0" r="5" fill="#d97706" fill-opacity="0.12" />
              <circle cx="72" cy="72" r="5" fill="#d97706" fill-opacity="0.12" />
              <path d="M36 10 L44 28 L62 36 L44 44 L36 62 L28 44 L10 36 L28 28 Z" fill="none" stroke="#d97706" stroke-width="0.5" stroke-opacity="0.12" />
            </pattern>
          </defs>
          <rect width="1440" height="600" fill="url(#static-leadership-lattice)" />
          <circle cx="80" cy="80" r="220" fill="none" stroke="#004D38" stroke-width="1" stroke-opacity="0.06" stroke-dasharray="6 6" />
          <circle cx="1360" cy="520" r="260" fill="none" stroke="#d97706" stroke-width="1" stroke-opacity="0.07" stroke-dasharray="8 8" />
        </svg>

        <div class="relative max-w-7xl mx-auto px-4">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <!-- Chairman Card -->
            <article class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div class="bg-[#004D38] text-white px-5 py-3 flex items-center justify-between border-b border-[#003B2B]">
                  <div class="flex items-center gap-2">
                    <span class="text-amber-300 font-bold">🛡️</span>
                    <h3 class="font-bold text-sm sm:text-base text-white">${escapeHtml(chairmanTitle)}</h3>
                  </div>
                  <span class="text-xs text-amber-100 font-medium">${escapeHtml(data.profile.chairmanSubRoleBn || 'পরিচালনা পর্ষদ')}</span>
                </div>
                <div class="flex flex-col sm:flex-row items-stretch">
                  <div class="p-3.5 sm:p-4 shrink-0 flex items-center justify-center">
                    <div class="w-full max-w-[260px] sm:max-w-none sm:w-[180px] md:w-[195px] lg:w-[210px] h-[260px] sm:h-full min-h-[220px] rounded-xl sm:rounded-2xl border-2 border-[#004D38]/25 bg-slate-50 overflow-hidden shadow-sm relative">
                      <img src="${chairmanImg}" alt="${escapeHtml(data.profile.chairmanNameBn)}" class="w-full h-full object-contain sm:object-cover object-top" />
                    </div>
                  </div>
                  <div class="p-4 sm:py-4 sm:pr-5 sm:pl-0 flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 class="font-bold text-base sm:text-lg text-slate-900 leading-snug">${escapeHtml(data.profile.chairmanNameBn)}</h4>
                      <p class="text-xs sm:text-[13px] font-bold text-[#006A4E] mt-0.5">${escapeHtml(data.profile.chairmanDesignationBn)}</p>
                      <p class="text-[11px] text-slate-500 mt-1">${escapeHtml(data.profile.nameBn)}</p>
                      <p class="text-xs sm:text-[12.5px] text-slate-700 leading-relaxed text-justify mt-3 line-clamp-4">${escapeHtml(data.profile.chairmanMessageBn)}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="px-4 sm:px-5 py-3 bg-white border-t border-slate-100 flex items-center justify-between gap-3">
                <button type="button" data-leadership-modal="true" data-leader-role="${escapeHtml(
                  chairmanTitle
                )}" data-leader-subrole="${escapeHtml(
          data.profile.chairmanSubRoleBn || 'পরিচালনা পর্ষদ'
        )}" data-leader-name="${escapeHtml(data.profile.chairmanNameBn)}" data-leader-desig="${escapeHtml(
          data.profile.chairmanDesignationBn
        )}" data-leader-photo="${chairmanImg}" data-leader-msg="${escapeHtml(
          data.profile.chairmanMessageBn
        )}" data-leader-link="${resolveRouteHref('/committee/', isRoot)}" data-leader-link-text="${escapeHtml(
          data.profile.chairmanLinkTextBn || 'পরিচালনা পর্ষদ দেখুন'
        )}" class="bg-[#98e29a] hover:bg-[#86dc88] text-[#064e3b] font-bold px-4 sm:px-5 py-1.5 rounded-lg text-xs transition-colors shadow-2xs cursor-pointer">বিস্তারিত পড়ুন</button>
                <a href="${resolveRouteHref('/committee/', isRoot)}" class="text-xs font-bold text-[#006A4E] hover:underline flex items-center gap-1"><span>${escapeHtml(data.profile.chairmanLinkTextBn || 'পরিচালনা পর্ষদ দেখুন')}</span> →</a>
              </div>
            </article>

            <!-- Headmaster Card -->
            <article class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div class="bg-[#004D38] text-white px-5 py-3 flex items-center justify-between border-b border-[#003B2B]">
                  <div class="flex items-center gap-2">
                    <span class="text-amber-300 font-bold">🏅</span>
                    <h3 class="font-bold text-sm sm:text-base text-white">${escapeHtml(headTitle)}</h3>
                  </div>
                  <span class="text-xs text-amber-100 font-medium">${escapeHtml(data.profile.headSubRoleBn || 'প্রধান শিক্ষক')}</span>
                </div>
                <div class="flex flex-col sm:flex-row items-stretch">
                  <div class="p-3.5 sm:p-4 shrink-0 flex items-center justify-center">
                    <div class="w-full max-w-[260px] sm:max-w-none sm:w-[180px] md:w-[195px] lg:w-[210px] h-[260px] sm:h-full min-h-[220px] rounded-xl sm:rounded-2xl border-2 border-[#004D38]/25 bg-slate-50 overflow-hidden shadow-sm relative">
                      <img src="${headImg}" alt="${escapeHtml(data.profile.headNameBn)}" class="w-full h-full object-contain sm:object-cover object-top" />
                    </div>
                  </div>
                  <div class="p-4 sm:py-4 sm:pr-5 sm:pl-0 flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 class="font-bold text-base sm:text-lg text-slate-900 leading-snug">${escapeHtml(data.profile.headNameBn)}</h4>
                      <p class="text-xs sm:text-[13px] font-bold text-[#006A4E] mt-0.5">${escapeHtml(data.profile.headDesignationBn)}</p>
                      <p class="text-[11px] text-slate-500 mt-1">${escapeHtml(data.profile.nameBn)}</p>
                      <p class="text-xs sm:text-[12.5px] text-slate-700 leading-relaxed text-justify mt-3 line-clamp-4">${escapeHtml(data.profile.headMessageBn)}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="px-4 sm:px-5 py-3 bg-white border-t border-slate-100 flex items-center justify-between gap-3">
                <button type="button" data-leadership-modal="true" data-leader-role="${escapeHtml(
                  headTitle
                )}" data-leader-subrole="${escapeHtml(
          data.profile.headSubRoleBn || 'প্রধান শিক্ষক'
        )}" data-leader-name="${escapeHtml(data.profile.headNameBn)}" data-leader-desig="${escapeHtml(
          data.profile.headDesignationBn
        )}" data-leader-photo="${headImg}" data-leader-msg="${escapeHtml(
          data.profile.headMessageBn
        )}" data-leader-link="${resolveRouteHref('/about/', isRoot)}" data-leader-link-text="${escapeHtml(
          data.profile.headLinkTextBn || 'বিস্তারিত পরিচিতি দেখুন'
        )}" class="bg-[#98e29a] hover:bg-[#86dc88] text-[#064e3b] font-bold px-4 sm:px-5 py-1.5 rounded-lg text-xs transition-colors shadow-2xs cursor-pointer">বিস্তারিত পড়ুন</button>
                <a href="${resolveRouteHref('/about/', isRoot)}" class="text-xs font-bold text-[#006A4E] hover:underline flex items-center gap-1"><span>${escapeHtml(data.profile.headLinkTextBn || 'বিস্তারিত পরিচিতি দেখুন')}</span> →</a>
              </div>
            </article>
          </div>
        </div>
      </section>`;
      }

      case 'recent_activities': {
        if (!data.recentActivities || data.recentActivities.length === 0) return '';
        const actSec = (data.sections || []).find((s) => s.id === 'recent_activities');
        return `
      <!-- Recent Activities Full-Page Auto Photo Slider -->
      <section class="max-w-7xl mx-auto px-4 py-8">
        <div class="flex items-center justify-between gap-4 mb-5">
          <div class="flex items-center gap-3">
            <span class="w-1.5 h-7 rounded-full bg-emerald-800"></span>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">${escapeHtml(
              actSec?.titleBn || 'সাম্প্রতিক কার্যক্রম'
            )}</h2>
          </div>
          <div class="flex items-center gap-1.5">
            <button id="act-prev-btn" class="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-emerald-700 cursor-pointer">❮</button>
            <button id="act-next-btn" class="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-emerald-700 cursor-pointer">❯</button>
          </div>
        </div>
        <div class="w-full rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-md">
          <div class="relative w-full bg-slate-950 h-[210px] sm:h-[290px] md:h-[450px] overflow-hidden">
            ${(data.recentActivities || [])
              .map((act, idx) => {
                const actImg = resolveRelPath(activityPhotoMap[act.id] || heroBannerRel, isRoot);
                return `
              <div data-activity-slide="${idx}" class="absolute inset-0 transition-opacity duration-700 ${
                  idx === 0 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }">
                <img src="${actImg}" alt="${escapeHtml(act.titleBn)}" class="w-full h-full object-cover" />
                <div class="hidden md:block absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent"></div>
                <div class="hidden md:flex absolute inset-x-0 bottom-0 p-8 items-end justify-between gap-4 text-white">
                  <div class="max-w-3xl space-y-1.5">
                    ${act.dateBn ? `<div class="text-xs text-amber-300 font-medium">${escapeHtml(act.dateBn)}</div>` : ''}
                    <h3 class="text-2xl lg:text-3xl font-extrabold leading-snug">${escapeHtml(act.titleBn)}</h3>
                    <p class="text-sm text-slate-200 max-w-2xl">${escapeHtml(act.summaryBn)}</p>
                  </div>
                </div>
              </div>`;
              })
              .join('')}
            <div class="hidden md:flex absolute bottom-6 right-8 z-20 items-center gap-1.5">
              ${(data.recentActivities || [])
                .map(
                  (_, idx) =>
                    `<button data-activity-dot="${idx}" class="${
                      idx === 0 ? 'h-2 w-8 bg-amber-400' : 'h-2 w-2 bg-white/45'
                    } rounded-full transition-all cursor-pointer"></button>`
                )
                .join('')}
            </div>
          </div>

          <div class="md:hidden bg-white px-4 py-4 text-center border-t border-slate-100">
            ${(data.recentActivities || [])
              .map(
                (act, idx) => `
              <div data-activity-mobile-caption="${idx}" class="${idx === 0 ? 'block' : 'hidden'}">
                ${act.dateBn ? `<div class="text-[11px] text-emerald-800 font-semibold mb-1">${escapeHtml(act.dateBn)}</div>` : ''}
                <h3 class="text-[15px] sm:text-base font-bold text-slate-900 leading-snug">${escapeHtml(act.titleBn)}</h3>
                <p class="text-xs text-slate-600 leading-relaxed mt-1 max-w-md mx-auto">${escapeHtml(act.summaryBn)}</p>
              </div>`
              )
              .join('')}
            <div class="flex items-center justify-center gap-1.5 mt-3 pt-1">
              ${(data.recentActivities || [])
                .map(
                  (_, idx) =>
                    `<button data-activity-mobile-dot="${idx}" class="${
                      idx === 0 ? 'h-1.5 w-6 bg-emerald-800' : 'h-1.5 w-1.5 bg-slate-300'
                    } rounded-full transition-all cursor-pointer"></button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>`;
      }

      case 'social_media': {
        const socialSec = (data.sections || []).find((s) => s.id === 'social_media');
        const posts = data.socialMedia?.posts || [];
        const pageUrl = data.socialMedia?.pageUrl || 'https://www.facebook.com/chowkurihighschool';
        const pageNameBn = data.socialMedia?.pageNameBn || data.profile.nameBn;
        const followersBn = data.socialMedia?.followersBn || '২.৮ হাজার অনুসারী';
        if (posts.length === 0 && !pageUrl) return '';
        const encodedPageUrl = encodeURIComponent(pageUrl);
        return `
      <!-- Official Facebook Page Live Timeline & Authentic Post Cards -->
      <section class="max-w-7xl mx-auto px-4 py-10 border-t border-slate-200/80">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1877F2] text-xs font-bold mb-1.5 shadow-2xs">
              <span class="w-4 h-4 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-bold text-[10px]">f</span>
              <span>${escapeHtml(socialSec?.badgeBn || 'অফিশিয়াল ফেসবুক পেজ ও লাইভ পোস্ট ফিড')}</span>
            </div>
            <h2 class="text-xl md:text-3xl font-bold text-slate-900 mt-1">${escapeHtml(
              socialSec?.titleBn || 'সামাজিক যোগাযোগ মাধ্যমে আমাদের কার্যক্রম'
            )}</h2>
            <p class="text-xs sm:text-sm text-slate-600 mt-0.5">${escapeHtml(
              socialSec?.subtitleBn || 'অফিশিয়াল পেজের লাইভ পোস্ট, সর্বশেষ নোটিশ ও কার্যক্রম সরাসরি ফেসবুক স্টাইলে দেখুন'
            )}</p>
          </div>
          <div class="flex items-center gap-2 self-start sm:self-auto">
            <a href="${escapeHtml(pageUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-2xs">${escapeHtml(
          socialSec?.ctaTextBn || 'অফিশিয়াল পেইজ'
        )} ↗</a>
            <div class="hidden sm:flex items-center gap-1.5">
              <button id="social-scroll-left" class="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-[#1877F2] hover:text-white text-slate-700 cursor-pointer shadow-2xs">❮</button>
              <button id="social-scroll-right" class="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-[#1877F2] hover:text-white text-slate-700 cursor-pointer shadow-2xs">❯</button>
            </div>
          </div>
        </div>
        <div id="social-cards-track" class="flex items-stretch gap-5 overflow-x-auto pb-4">
          <!-- Card #1: Official Facebook Page Live Feed Card -->
          <article class="w-[310px] sm:w-[350px] md:w-[370px] h-[520px] shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
            <div class="bg-gradient-to-r from-[#1877F2] to-[#0d5ac1] px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-full bg-white p-0.5 border border-white/50 shrink-0 overflow-hidden flex items-center justify-center">
                  <img src="${logoImg}" alt="${escapeHtml(pageNameBn)}" class="w-full h-full object-contain" />
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <h3 class="text-xs sm:text-sm font-bold truncate leading-tight">${escapeHtml(pageNameBn)}</h3>
                    <span class="text-amber-300 text-xs">✓</span>
                  </div>
                  <span class="text-[10px] text-blue-100 block">লাইভ পেজ টাইমলাইন · ${escapeHtml(followersBn)}</span>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-white/20 text-white font-bold text-[10px]">LIVE</span>
            </div>
            <div class="flex-1 bg-slate-50 flex items-center justify-center overflow-hidden border-t border-b border-slate-100">
              <iframe
                title="Live Facebook Page Feed"
                src="https://www.facebook.com/plugins/page.php?href=${encodedPageUrl}&tabs=timeline&width=330&height=410&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false"
                width="330"
                height="410"
                style="border:none;overflow:hidden;width:330px;height:410px;max-width:100%"
                scrolling="no"
                frameborder="0"
                allowfullscreen="true"
              ></iframe>
            </div>
            <div class="px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-xs shrink-0">
              <span class="text-[11px] text-slate-500 font-medium">নতুন পোস্ট স্বয়ংক্রিয়ভাবে সিঙ্ক হয়</span>
              <a href="${escapeHtml(pageUrl)}" target="_blank" rel="noopener noreferrer" class="font-bold text-[#1877F2] hover:underline text-[11px]">পেইজে যান ↗</a>
            </div>
          </article>

          <!-- Cards #2..N: Authentic Facebook Post Cards -->
          ${posts
            .map((post) => {
              const pImg = resolveRelPath(socialPhotoMap[post.id] || heroBannerRel, isRoot);
              const postLink = escapeHtml(post.postUrl || pageUrl);
              return `
          <article class="w-[310px] sm:w-[350px] md:w-[370px] h-[520px] shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden">
            <div>
              <div class="px-3.5 py-3 flex items-center justify-between gap-2 border-b border-slate-100">
                <div class="flex items-center gap-2.5 min-w-0">
                  <a href="${escapeHtml(pageUrl)}" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full object-contain bg-slate-50 border border-slate-200 p-0.5 shrink-0 block overflow-hidden">
                    <img src="${logoImg}" alt="${escapeHtml(pageNameBn)}" class="w-full h-full object-contain" />
                  </a>
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <a href="${escapeHtml(pageUrl)}" target="_blank" rel="noopener noreferrer" class="text-xs sm:text-[13px] font-bold text-slate-900 truncate hover:text-[#1877F2] hover:underline">${escapeHtml(pageNameBn)}</a>
                      <span class="text-[#1877F2] text-xs">✓</span>
                    </div>
                    <div class="text-[10.5px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span>${escapeHtml(post.dateBn)}</span>
                      <span>•</span>
                      <span>🌐 পাবলিক</span>
                    </div>
                  </div>
                </div>
                <span class="w-5 h-5 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-bold text-[11px]">f</span>
              </div>

              <div class="px-3.5 py-2.5">
                ${post.titleBn ? `<h4 class="font-bold text-slate-900 text-xs sm:text-[13px] leading-snug line-clamp-1 mb-1">${escapeHtml(post.titleBn)}</h4>` : ''}
                <p class="text-[11.5px] sm:text-xs text-slate-700 leading-relaxed line-clamp-2">${escapeHtml(post.contentBn)}</p>
                <span class="text-[11px] font-semibold text-[#1877F2] mt-1 inline-block">#${escapeHtml(pageNameBn.replace(/\s+/g, '_'))} #শিক্ষা_কার্যক্রম</span>
              </div>

              <div class="h-48 bg-slate-100 overflow-hidden relative">
                <a href="${postLink}" target="_blank" rel="noopener noreferrer" class="block w-full h-full">
                  <img src="${pImg}" alt="${escapeHtml(post.titleBn)}" class="w-full h-full object-cover" />
                </a>
              </div>
            </div>

            <div>
              <div class="px-3.5 py-2 bg-white flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                <span class="font-semibold text-slate-700">👍 ❤️ ${escapeHtml(post.likesBn || '১৫০')}</span>
                <span>${escapeHtml(post.commentsBn || '২০')} টি মন্তব্য · ${escapeHtml(post.sharesBn || '৭')} টি শেয়ার</span>
              </div>

              <div class="px-2 py-1.5 bg-slate-50/70 border-t border-slate-100 grid grid-cols-3 gap-1 text-center text-xs font-bold text-slate-600">
                <a href="${postLink}" target="_blank" rel="noopener noreferrer" class="py-1.5 rounded-lg hover:bg-slate-100 flex items-center justify-center gap-1">👍 লাইক</a>
                <a href="${postLink}" target="_blank" rel="noopener noreferrer" class="py-1.5 rounded-lg hover:bg-slate-100 flex items-center justify-center gap-1">💬 মন্তব্য</a>
                <a href="${postLink}" target="_blank" rel="noopener noreferrer" class="py-1.5 rounded-lg hover:bg-slate-100 flex items-center justify-center gap-1">↗ শেয়ার</a>
              </div>
            </div>
          </article>`;
            })
            .join('')}
        </div>
      </section>`;
      }

      case 'service_boxes': {
        const serviceSec = (data.sections || []).find((s) => s.id === 'service_boxes');
        const serviceBoxesHtml = (data.serviceBoxes || [])
          .map((box) => {
            const boxIcon = resolveRelPath(serviceIconMap[box.id], isRoot);
            return `
          <div class="bg-[#f4fbf9] rounded-xl border border-slate-300 shadow-xs overflow-hidden flex flex-col justify-between">
            <div>
              <div style="background-color: ${box.headerColor || '#047857'}" class="px-4 py-3 text-white font-bold text-sm sm:text-base flex items-center gap-2">
                <span>☰</span>
                <span>${escapeHtml(box.titleBn)}</span>
              </div>
              <div class="p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5">
                <div class="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-2xs p-2">
                  <img src="${boxIcon}" alt="${escapeHtml(box.titleBn)}" class="w-full h-full object-contain" />
                </div>
                <ul class="flex-1 space-y-2 text-xs sm:text-sm">
                  ${(box.links || [])
                    .map(
                      (lnk) => `
                    <li>
                      <a href="${resolveRouteHref(lnk.route, isRoot)}" class="flex items-start gap-2 text-slate-800 hover:text-emerald-800 hover:underline font-medium">
                        <span class="font-bold text-emerald-800">✓</span>
                        <span>${escapeHtml(lnk.labelBn)}</span>
                      </a>
                    </li>`
                    )
                    .join('')}
                </ul>
              </div>
            </div>
            <div class="px-4 py-2.5 bg-white border-t border-slate-200 text-right">
              <a href="${resolveRouteHref(
                box.footerRoute || '/',
                isRoot
              )}" class="inline-block px-3.5 py-1.5 rounded bg-slate-100 hover:bg-emerald-900 text-slate-800 hover:text-white text-xs font-bold border border-slate-300">${escapeHtml(
              box.footerBtnTextBn
            )} →</a>
            </div>
          </div>`;
          })
          .join('');

        return `
      <!-- Smart Portal Service Boxes + National Emergency Hotlines Right Sidebar -->
      <section class="max-w-7xl mx-auto px-4 py-8">
        <div class="text-center max-w-2xl mx-auto mb-7">
          <span class="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">${escapeHtml(
            serviceSec?.badgeBn || 'ডিজিটাল ই-সেবা ও তথ্য বাতায়ন'
          )}</span>
          <h2 class="text-2xl md:text-3xl font-bold text-slate-900 mt-2">${escapeHtml(
            serviceSec?.titleBn || 'প্রাতিষ্ঠানিক সকল সেবা ও তথ্য বাতায়ন'
          )}</h2>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div class="lg:col-span-8 grid grid-cols-2 gap-3 sm:gap-5">
            ${serviceBoxesHtml}
          </div>
          <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div class="bg-gradient-to-r from-[#004734] to-[#006A4E] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <div>
                <h3 class="font-bold text-sm sm:text-base text-white">${escapeHtml(
                  serviceSec?.secondaryTitleBn || 'জরুরি সেবা নম্বরসমূহ'
                )}</h3>
                <p class="text-[11px] text-emerald-200">জাতীয় হেল্পলাইন ও সরকারি জরুরি সেবা</p>
              </div>
              <button data-open-modal="static-hotlines-modal" class="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-extrabold text-[11px] cursor-pointer">এক নজরে সব নম্বর</button>
            </div>
            <div class="p-3 flex-1 flex flex-col justify-between gap-2">
              ${EMERGENCY_HOTLINES.slice(0, 8)
                .map(
                  (h, idx) => `
                <a href="tel:${h.dial}" class="${
                    idx >= 4 ? 'hidden lg:flex' : 'flex'
                  } lg:flex-1 items-center justify-between gap-3 px-2.5 py-2 rounded-xl border border-slate-200 hover:border-emerald-600 bg-slate-50/60 hover:bg-white transition-all">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="min-w-[64px] h-10 px-2 rounded-xl bg-gradient-to-br ${h.color} text-white flex flex-col items-center justify-center shrink-0">
                      <span class="text-[8px] text-white/80 font-semibold leading-none">হটলাইন</span>
                      <span class="text-sm font-extrabold leading-tight">${h.codeBn}</span>
                    </div>
                    <div class="min-w-0">
                      <h4 class="text-xs font-bold text-slate-900 leading-snug line-clamp-1">${h.titleBn}</h4>
                      <span class="text-[10px] text-slate-500">সরাসরি কল করতে ট্যাপ করুন</span>
                    </div>
                  </div>
                  <span class="text-xs font-bold text-emerald-800">📞</span>
                </a>`
                )
                .join('')}
            </div>
            <div class="px-3.5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span class="text-[11px] text-slate-500 font-medium">মোট ২৩টি সরকারি হেল্পলাইন নম্বর</span>
              <button data-open-modal="static-hotlines-modal" class="px-3 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-bold cursor-pointer">এক নজরে সব নম্বর ↗</button>
            </div>
          </div>
        </div>
      </section>`;
      }

      case 'about_summary':
      case 'about': {
        const aboutSec = (data.sections || []).find(
          (s) => s.id === 'about_summary' || s.id === 'about'
        );
        const hBgMode = data.profile.heritageBgMode || 'vector';
        const hBgImg = heritageBgRel
          ? resolveRelPath(heritageBgRel, isRoot)
          : heroImg;
        const showHImg = hBgMode === 'image' || hBgMode === 'image_with_vector';
        const hOpacity = (data.profile.heritageOverlayOpacity ?? 85) / 100;
        return `
      <!-- Home About Summary (Glorious Education & Heritage with Background/Vector) -->
      <section class="relative py-12 md:py-16 bg-gradient-to-br from-emerald-50/70 via-slate-50 to-amber-50/40 border-t border-b border-slate-200/80 overflow-hidden">
        ${
          showHImg
            ? `<div class="absolute inset-0 bg-cover bg-center" style="background-image:url('${hBgImg}')"></div>
               <div class="absolute inset-0 bg-gradient-to-r from-white via-slate-50/95 to-emerald-50/90" style="opacity:${hOpacity}"></div>`
            : ''
        }
        <div class="relative z-10 max-w-7xl mx-auto px-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7 space-y-4">
              <span class="inline-block px-3.5 py-1.5 rounded-full bg-emerald-100 text-[#006A4E] text-xs font-bold">${escapeHtml(
                aboutSec?.badgeBn || `গৌরবময় শিক্ষা ও ঐতিহ্য (${toBanglaDigits(data.profile.estDate)})`
              )}</span>
              <h2 class="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">${escapeHtml(
                aboutSec?.titleBn || `পরিচিতি ও সংক্ষিপ্ত ইতিহাস — ${data.profile.nameBn}`
              )}</h2>
              <p class="text-slate-700 text-sm md:text-base leading-relaxed bg-white/80 p-4 rounded-2xl border border-emerald-900/10">${escapeHtml(
                data.profile.historyBn
              )}</p>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div class="bg-white p-3.5 rounded-xl border border-slate-200">
                  <p class="text-xs text-slate-500">প্রতিষ্ঠাকাল</p>
                  <p class="text-base font-bold text-slate-900 mt-0.5">${toBanglaDigits(data.profile.estDate)}</p>
                </div>
                <div class="bg-white p-3.5 rounded-xl border border-slate-200">
                  <p class="text-xs text-slate-500">ইআইআইএন ও বিদ্যালয় কোড</p>
                  <p class="text-base font-bold text-[#006A4E] mt-0.5">${toBanglaDigits(
                    data.profile.eiin
                  )} / ${toBanglaDigits(data.profile.schoolCode)}</p>
                </div>
                <div class="bg-white p-3.5 rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                  <p class="text-xs text-slate-500">ব্যবস্থাপনা ও স্তর</p>
                  <p class="text-base font-bold text-slate-900 mt-0.5">${escapeHtml(data.profile.management)}</p>
                </div>
              </div>
              <div class="pt-2">
                <a href="${resolveRouteHref('/about/', isRoot)}" class="px-5 py-2.5 rounded-xl bg-[#006A4E] hover:bg-[#00523B] text-white font-semibold text-sm inline-block">${escapeHtml(
          aboutSec?.ctaTextBn || 'বিস্তারিত ইতিহাস ও লক্ষ্য পড়ুন'
        )} →</a>
              </div>
            </div>
            <div class="lg:col-span-5 bg-white/95 rounded-3xl border border-emerald-900/15 p-6 shadow-md space-y-3 text-sm">
              <h3 class="font-bold text-slate-900 text-base border-b pb-2">প্রাতিষ্ঠানিক মৌলিক তথ্য (ব্যানবেইস নিবন্ধিত)</h3>
              <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">প্রতিষ্ঠানের ধরন ও স্তর:</span><span class="font-semibold">${escapeHtml(
                data.profile.type
              )} (${escapeHtml(data.profile.level)})</span></div>
              <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">এমপিওভুক্তির তারিখ:</span><span class="font-semibold">নিম্ন: ${escapeHtml(
                data.profile.mpoDateLowerSecondary
              )} · মাধ্য: ${escapeHtml(data.profile.mpoDateSecondary)}</span></div>
              <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">স্বীকৃতির মেয়াদ:</span><span class="font-semibold">${escapeHtml(
                data.profile.recognitionValidUntil
              )}</span></div>
              <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">মোট নিজস্ব জমি:</span><span class="font-semibold text-[#006A4E]">${toBanglaDigits(
                data.profile.totalLandDecimals
              )} শতাংশ (খতিয়ান: ${escapeHtml(data.profile.khatianNos)})</span></div>
              <div class="flex justify-between py-1.5"><span class="text-slate-500">অবস্থান:</span><span class="font-semibold">${escapeHtml(
                data.profile.village
              )}, ${escapeHtml(data.profile.upazila)}, ${escapeHtml(data.profile.district)}</span></div>
            </div>
          </div>
        </div>
      </section>`;
      }

      case 'teachers_carousel':
      case 'teachers': {
        const teachSec = (data.sections || []).find(
          (s) => s.id === 'teachers_carousel' || s.id === 'teachers'
        );
        const loopStaff = [...(data.staff || []), ...(data.staff || [])];
        const staffLoopHtml = loopStaff
          .map((s) => {
            const sImg = resolveRelPath(staffPhotoMap[s.id], isRoot);
            return `
          <div data-staff-card="true" data-staff-photo="${sImg}" data-staff-name="${escapeHtml(
              s.nameBn
            )}" data-staff-desig="${escapeHtml(s.designationBn)}" data-staff-subject="${escapeHtml(
              s.subjectBn
            )}" data-staff-qual="${escapeHtml(s.qualificationBn)}" data-staff-mpo="${escapeHtml(
              s.mpoDate
            )}" data-staff-mobile="${escapeHtml(s.mobile)}" data-staff-bio="${escapeHtml(
              s.bioBn || ''
            )}" class="w-56 shrink-0 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center text-center cursor-pointer hover:border-[#006A4E] transition-all">
            <img src="${sImg}" alt="${escapeHtml(
              s.nameBn
            )}" class="w-24 h-24 rounded-full object-cover border-2 border-[#006A4E] mb-3" />
            <h3 class="font-bold text-base text-slate-900 line-clamp-1">${escapeHtml(s.nameBn)}</h3>
            <p class="text-xs font-semibold text-[#006A4E] mt-1 line-clamp-1">${escapeHtml(
              s.designationBn
            )} (${escapeHtml(s.subjectBn)})</p>
            <div class="w-10 h-0.5 rounded-full bg-emerald-200 my-2"></div>
            <p class="text-xs text-slate-600 line-clamp-1">${escapeHtml(s.qualificationBn)}</p>
          </div>`;
          })
          .join('');

        return `
      <!-- Boxed Auto-Scrolling Teachers & Staff Photo Cards -->
      <section class="py-10 bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4">
          <div class="rounded-3xl border border-slate-200/90 bg-slate-50/50 p-6 md:p-8 overflow-hidden">
            <div class="mb-6 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
              <div>
                <span class="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#006A4E] text-xs font-semibold mb-2">${escapeHtml(
                  teachSec?.badgeBn || 'শ্রদ্ধেয় শিক্ষকমণ্ডলী'
                )}</span>
                <h2 class="text-2xl font-bold text-slate-900">${escapeHtml(
                  teachSec?.titleBn || 'আমাদের অভিজ্ঞ শিক্ষকমণ্ডলী'
                )}</h2>
              </div>
              <a href="${resolveRouteHref('/teachers/', isRoot)}" class="px-4 py-2 bg-[#006A4E] text-white text-xs font-bold rounded-xl self-start sm:self-auto">${escapeHtml(
          teachSec?.ctaTextBn || `সকল শিক্ষক ও কর্মচারী (${toBanglaDigits((data.staff || []).length)} জন)`
        )} →</a>
            </div>
            <div class="overflow-hidden w-full py-2">
              <div class="animate-staff-scroll gap-5 px-2">
                ${staffLoopHtml}
              </div>
            </div>
          </div>
        </div>
      </section>`;
      }

      case 'students_summary':
      case 'students': {
        const studSec = (data.sections || []).find(
          (s) => s.id === 'students_summary' || s.id === 'students'
        );
        const studentStats = data.studentStats || [];
        const totalStudents = studentStats.reduce((acc, s) => acc + (Number(s.totalStudents) || 0), 0);
        return `
      <!-- Class-wise Student Enrollment Summary -->
      <section class="py-12 bg-white border-b border-slate-200/80">
        <div class="max-w-7xl mx-auto px-4">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span class="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-2">${escapeHtml(
                studSec?.badgeBn || 'ব্যানবেইস শিক্ষার্থী পরিসংখ্যান'
              )}</span>
              <h2 class="text-xl md:text-3xl font-bold text-slate-900">${escapeHtml(
                studSec?.titleBn || `শ্রেণিভিত্তিক শিক্ষার্থী ও আসন (মোট ${toBanglaDigits(totalStudents)} জন)`
              )}</h2>
            </div>
            <div class="flex flex-wrap gap-2">
              <a href="${resolveRouteHref('/students/', isRoot)}" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs md:text-sm">${escapeHtml(
          studSec?.ctaTextBn || 'পূর্ণাঙ্গ পরিসংখ্যান'
        )} →</a>
              <a href="${resolveRouteHref('/admission/', isRoot)}" class="px-4 py-2 rounded-xl bg-[#006A4E] text-white font-semibold text-xs md:text-sm">ভর্তি আবেদন করুন</a>
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
            ${studentStats
              .map((stat) => {
                const total = Number(stat.totalStudents) || 0;
                const girls = Number(stat.femaleStudents) || 0;
                const boys = Math.max(0, total - girls);
                return `
              <a href="${resolveRouteHref('/students/', isRoot)}" class="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-[#006A4E]/40 transition-all text-center block">
                <span class="inline-block px-3 py-1 rounded-full bg-[#006A4E]/10 text-[#006A4E] text-xs font-bold mb-2">${escapeHtml(
                  stat.gradeBn
                )}</span>
                <p class="text-xl md:text-2xl font-extrabold text-slate-900">${toBanglaDigits(total)} জন</p>
                <div class="flex justify-center gap-2.5 mt-2 text-xs text-slate-600">
                  <span>ছাত্র: ${toBanglaDigits(boys)}</span>
                  <span>•</span>
                  <span>ছাত্রী: ${toBanglaDigits(girls)}</span>
                </div>
              </a>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
      }

      case 'gallery_summary':
      case 'gallery': {
        const galSec = (data.sections || []).find(
          (s) => s.id === 'gallery_summary' || s.id === 'gallery'
        );
        const topFacilities = (data.facilities || []).slice(0, 4);
        const bentoGallery = (data.gallery || []).slice(0, 6);
        const firstFac = topFacilities[0];
        const firstFacImg = firstFac
          ? resolveRelPath(facilityPhotoMap[firstFac.id] || heroBannerRel, isRoot)
          : heroImg;
        return `
      <!-- Campus & Lab Facilities Spotlight + Bento Photo Gallery -->
      <section class="py-12 bg-slate-50 border-b border-slate-200/80">
        <div class="max-w-7xl mx-auto px-4 space-y-14">
          <div>
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span class="inline-block px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#006A4E] text-xs font-bold mb-2">${escapeHtml(
                  galSec?.badgeBn || 'ক্যাম্পাস ও ল্যাব সুবিধা'
                )}</span>
                <h2 class="text-xl md:text-3xl font-bold text-slate-900">${escapeHtml(
                  galSec?.titleBn || 'ভৌত অবকাঠামো ও একাডেমিক সুবিধাদি'
                )}</h2>
              </div>
              <a href="${resolveRouteHref('/facilities/', isRoot)}" class="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#006A4E] text-slate-800 font-semibold text-xs md:text-sm self-start sm:self-auto">সকল অবকাঠামো দেখুন →</a>
            </div>
            ${
              firstFac
                ? `<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
                      <div class="relative aspect-video bg-slate-900 overflow-hidden">
                        <img src="${firstFacImg}" alt="${escapeHtml(firstFac.titleBn)}" class="w-full h-full object-cover" />
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent"></div>
                        <div class="absolute bottom-4 left-5 right-5 text-white">
                          <h3 class="text-lg sm:text-2xl font-bold">${escapeHtml(firstFac.titleBn)}</h3>
                        </div>
                      </div>
                      <div class="p-5 flex items-center justify-between gap-4">
                        <p class="text-xs sm:text-sm text-slate-600">${escapeHtml(firstFac.descriptionBn)}</p>
                        <a href="${resolveRouteHref('/facilities/', isRoot)}" class="px-4 py-2 rounded-xl bg-emerald-50 text-[#006A4E] font-bold text-xs shrink-0">বিস্তারিত →</a>
                      </div>
                    </div>
                    <div class="lg:col-span-5 flex flex-col justify-between gap-3">
                      ${topFacilities
                        .map((fac, idx) => {
                          const fImg = resolveRelPath(facilityPhotoMap[fac.id] || heroBannerRel, isRoot);
                          return `
                        <a href="${resolveRouteHref('/facilities/', isRoot)}" class="p-3 rounded-2xl border bg-white border-slate-200 hover:border-[#006A4E] flex items-center gap-3.5 transition-all">
                          <img src="${fImg || heroImg}" alt="${escapeHtml(fac.titleBn)}" class="w-20 h-16 rounded-xl object-cover shrink-0" />
                          <div class="min-w-0 flex-1">
                            <h4 class="text-xs sm:text-sm font-bold text-slate-900 truncate">${toBanglaDigits(idx + 1)}. ${escapeHtml(fac.titleBn)}</h4>
                            ${fac.countBadge ? `<span class="inline-block text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded mt-0.5">${escapeHtml(fac.countBadge)}</span>` : ''}
                            <p class="text-[11px] text-slate-500 line-clamp-1 mt-0.5">${escapeHtml(fac.descriptionBn)}</p>
                          </div>
                        </a>`;
                        })
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>

          <div>
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span class="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold mb-2">${escapeHtml(
                  galSec?.secondaryBadgeBn || 'ক্যাম্পাস স্থিরচিত্র · বেন্টো গ্যালারি'
                )}</span>
                <h2 class="text-xl md:text-3xl font-bold text-slate-900">${escapeHtml(
                  galSec?.secondaryTitleBn || 'ফটো ও ইভেন্ট গ্যালারি'
                )}</h2>
              </div>
              <a href="${resolveRouteHref('/gallery/', isRoot)}" class="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs md:text-sm self-start sm:self-auto">${escapeHtml(
          galSec?.ctaTextBn || `পূর্ণাঙ্গ ফটো গ্যালারি (${toBanglaDigits((data.gallery || []).length)}টি)`
        )} →</a>
            </div>
            <div class="grid grid-cols-2 lg:grid-cols-4 auto-rows-[185px] gap-3 md:gap-4">
              ${bentoGallery
                .map((item, idx) => {
                  const gImg = resolveRelPath(galleryPhotoMap[item.id] || heroBannerRel, isRoot);
                  const spanCls =
                    idx === 0
                      ? 'col-span-2 row-span-2'
                      : idx === 3 && bentoGallery.length >= 4
                      ? 'col-span-2 row-span-1'
                      : 'col-span-1 row-span-1';
                  return `
                <a href="${resolveRouteHref('/gallery/', isRoot)}" class="${spanCls} group relative rounded-2xl overflow-hidden border border-slate-200 shadow-2xs block bg-slate-900">
                  <img src="${gImg}" alt="${escapeHtml(
                    item.titleBn
                  )}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent"></div>
                  <div class="absolute bottom-3 left-3.5 right-3.5 text-white">
                    <h4 class="font-bold text-xs sm:text-sm line-clamp-1">${escapeHtml(item.titleBn)}</h4>
                    ${item.captionBn ? `<p class="text-[11px] text-slate-300 mt-0.5 line-clamp-1">${escapeHtml(item.captionBn)}</p>` : ''}
                  </div>
                </a>`;
                })
                .join('')}
            </div>
          </div>
        </div>
      </section>`;
      }

      case 'meritorious_calendar': {
        const meritSec = (data.sections || []).find((s) => s.id === 'meritorious_calendar');
        const meritoriousList = data.meritoriousStudents || [];
        if (meritoriousList.length === 0) return '';
        const topStudents = meritoriousList.slice(0, 8);
        return `
      <!-- Meritorious Students Golden Accent Section (Desktop 4-Col × 8 Cards + Mobile Smart List) -->
      <section class="relative py-12 md:py-16 bg-gradient-to-br from-amber-500/10 via-amber-50/50 to-emerald-50/30 border-t border-b border-amber-200/70 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 md:mb-9">
            <div>
              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/90 border border-amber-300 text-amber-900 text-xs font-bold mb-2">
                <span>🏆 ${escapeHtml(meritSec?.badgeBn || 'একাডেমিক সাফল্য ও মেধার স্বীকৃতি')}</span>
              </div>
              <h2 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">${escapeHtml(
                meritSec?.titleBn || 'আমাদের গৌরবোজ্জ্বল কৃতি শিক্ষার্থীবৃন্দ'
              )}</h2>
              <p class="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">${escapeHtml(
                meritSec?.subtitleBn ||
                  `পাবলিক পরীক্ষায় জিপিএ ৫.০০ ও বোর্ড মেধা তালিকায় কৃতিত্বের স্বাক্ষর রাখা ${data.profile.nameBn}-এর গর্বিত কৃতি শিক্ষার্থীবৃন্দ`
              )}</p>
            </div>
            <a href="${resolveRouteHref('/meritorious/', isRoot)}" class="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm shadow-2xs self-start md:self-auto shrink-0">
              <span>${escapeHtml(meritSec?.ctaTextBn || 'সকল কৃতিদের তালিকা দেখুন')} (${toBanglaDigits(meritoriousList.length)})</span> →
            </a>
          </div>

          <!-- Desktop 4-Column Grid (8 Students, Newest First) -->
          <div class="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
            ${topStudents
              .map((st, idx) => {
                const stImg = resolveRelPath(meritoriousPhotoMap[st.id] || logoRel, isRoot);
                return `
            <div data-merit-card="1" data-merit-photo="${stImg}" data-merit-name="${escapeHtml(st.nameBn)}" data-merit-gpa="${escapeHtml(st.gpaBn)}" data-merit-exam="${escapeHtml(st.examNameBn)}" data-merit-year="${escapeHtml(st.passingYearBn)}" data-merit-group="${escapeHtml(st.groupBn)}" data-merit-inst="${escapeHtml(st.currentInstitutionBn || '')}" data-merit-achv="${escapeHtml(st.achievementBn)}" class="bg-white/95 rounded-2xl border border-amber-200/80 hover:border-amber-400 shadow-xs hover:shadow-md transition-all p-4 lg:p-5 flex flex-col justify-between group relative overflow-hidden cursor-pointer">
              <div>
                <div class="flex items-center justify-between gap-1.5 mb-3.5">
                  <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold truncate">
                    ★ ${escapeHtml(st.gpaBn)}
                  </span>
                  <span class="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full shrink-0">
                    ${escapeHtml(st.passingYearBn)}
                  </span>
                </div>
                <div class="relative w-24 h-24 mx-auto mb-3.5">
                  <div class="w-full h-full rounded-2xl overflow-hidden ring-4 ring-amber-400/40 shadow-sm bg-slate-100 p-0.5">
                    <img src="${stImg}" alt="${escapeHtml(st.nameBn)}" class="w-full h-full object-cover rounded-[14px]" />
                  </div>
                  <div class="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-white flex items-center justify-center shadow-xs border-2 border-white text-[10px] font-extrabold">${toBanglaDigits(idx + 1)}</div>
                </div>
                <div class="text-center space-y-1">
                  <h3 class="font-bold text-sm lg:text-base text-slate-900 line-clamp-1">${escapeHtml(st.nameBn)}</h3>
                  <div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10.5px] font-semibold">
                    📖 ${escapeHtml(st.groupBn)}
                  </div>
                  <p class="text-[11.5px] text-slate-600 line-clamp-2 leading-relaxed mt-1.5 text-center font-normal px-0.5">${escapeHtml(st.achievementBn)}</p>
                </div>
              </div>
              <div class="mt-3.5 pt-2.5 border-t border-slate-100/90 text-center">
                ${st.currentInstitutionBn ? `<span class="text-[11px] text-emerald-900 font-semibold truncate block">🏛️ ${escapeHtml(st.currentInstitutionBn)}</span>` : `<span class="text-[11px] text-amber-800 font-semibold">${escapeHtml(st.examNameBn)} · ${escapeHtml(st.passingYearBn)}</span>`}
              </div>
            </div>`;
              })
              .join('')}
          </div>

          <!-- Mobile Compact Smart List with Large Student Photos -->
          <div class="md:hidden flex flex-col gap-2.5">
            ${topStudents
              .map((st, idx) => {
                const stImg = resolveRelPath(meritoriousPhotoMap[st.id] || logoRel, isRoot);
                return `
            <div data-merit-card="1" data-merit-photo="${stImg}" data-merit-name="${escapeHtml(st.nameBn)}" data-merit-gpa="${escapeHtml(st.gpaBn)}" data-merit-exam="${escapeHtml(st.examNameBn)}" data-merit-year="${escapeHtml(st.passingYearBn)}" data-merit-group="${escapeHtml(st.groupBn)}" data-merit-inst="${escapeHtml(st.currentInstitutionBn || '')}" data-merit-achv="${escapeHtml(st.achievementBn)}" class="bg-white/95 rounded-2xl border border-amber-200/85 shadow-2xs p-2.5 flex items-center gap-3.5 relative overflow-hidden cursor-pointer">
              <div class="relative w-20 h-20 shrink-0">
                <div class="w-full h-full rounded-2xl overflow-hidden ring-2 ring-amber-400/60 bg-slate-100 p-0.5 shadow-2xs">
                  <img src="${stImg}" alt="${escapeHtml(st.nameBn)}" class="w-full h-full object-cover rounded-[13px]" />
                </div>
                <span class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-white text-[10px] font-extrabold flex items-center justify-center shadow-2xs border-2 border-white">${toBanglaDigits(idx + 1)}</span>
              </div>
              <div class="min-w-0 flex-1 py-0.5">
                <div class="flex items-center flex-wrap gap-1.5 mb-1">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10.5px] font-extrabold leading-none">★ ${escapeHtml(st.gpaBn)}</span>
                  <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[10px] font-bold leading-none">${escapeHtml(st.passingYearBn)}</span>
                  <span class="text-[10px] font-semibold text-slate-500 truncate">• ${escapeHtml(st.groupBn)}</span>
                </div>
                <h3 class="font-bold text-sm sm:text-base text-slate-900 truncate leading-snug">${escapeHtml(st.nameBn)}</h3>
                ${st.currentInstitutionBn ? `<div class="text-[11px] text-emerald-800 font-semibold truncate mt-0.5">🏛️ ${escapeHtml(st.currentInstitutionBn)}</div>` : `<p class="text-[11px] text-slate-600 truncate mt-0.5">${escapeHtml(st.achievementBn)}</p>`}
              </div>
              <div class="w-7 h-7 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200/60 text-xs font-bold">❯</div>
            </div>`;
              })
              .join('')}
          </div>

          <div class="mt-8 md:mt-10 text-center">
            <a href="${resolveRouteHref('/meritorious/', isRoot)}" class="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm shadow-xs w-full sm:w-auto">
              <span>🏆 ${escapeHtml(meritSec?.ctaTextBn || 'সকল কৃতিদের তালিকা দেখুন')} (${toBanglaDigits(meritoriousList.length)} জন)</span> →
            </a>
          </div>
        </div>
      </section>`;
      }

      case 'online_school': {
        const onlineSec = (data.sections || []).find((s) => s.id === 'online_school');
        const osCfg = data.onlineSchoolConfig;
        if (osCfg && osCfg.enabled === false) return '';
        const clsList = (data.onlineClasses || []).filter((c) => c.visible !== false).slice(0, 4);
        return `
      <!-- Online School & Batayon Hub Section -->
      <section class="py-12 px-4 max-w-7xl mx-auto">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div class="text-emerald-800 font-bold text-xs uppercase tracking-wider mb-1.5">${escapeHtml(
              onlineSec?.badgeBn || 'স্মার্ট ক্লাসরুম ও ই-লার্নিং প্ল্যাটফর্ম'
            )}</div>
            <h2 class="text-2xl md:text-3xl font-extrabold text-slate-900">${escapeHtml(
              osCfg?.heroTitleBn || onlineSec?.titleBn || 'অনলাইন স্কুল ও শিক্ষক বাতায়ন হাব'
            )}</h2>
            <p class="text-slate-600 text-xs md:text-sm mt-1 max-w-2xl">${escapeHtml(
              osCfg?.heroSubtitleBn || onlineSec?.subtitleBn || 'আমাদের অভিজ্ঞ শিক্ষকদের ধারণকৃত ভিডিও ক্লাস এবং জাতীয় শিক্ষক বাতায়নের ডিজিটাল কনটেন্ট এক ঠিকানায়।'
            )}</p>
          </div>
          <a href="${resolveRouteHref('/online-school/', isRoot)}" class="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold text-xs rounded-xl shrink-0">${escapeHtml(
          onlineSec?.ctaTextBn || 'সকল ক্লাস ও বাতায়ন রিসোর্স'
        )} →</a>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          ${clsList
            .map((c) => {
              const ocThumb = resolveRelPath(onlineClassThumbMap[c.id] || heroBannerRel, isRoot);
              return `
          <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col justify-between">
            <div>
              <div class="relative aspect-video bg-slate-950 overflow-hidden">
                <img src="${ocThumb}" alt="${escapeHtml(c.titleBn)}" class="w-full h-full object-cover" />
              </div>
              <div class="p-3 sm:p-4 space-y-2">
                <div class="text-[11px] text-slate-500 font-medium">
                  <span class="text-emerald-800 font-bold">${escapeHtml(c.gradeBn)}</span> · <span>${escapeHtml(c.subjectBn)}</span>
                </div>
                <h3 class="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2">${escapeHtml(c.titleBn)}</h3>
                <p class="text-[11px] sm:text-xs text-slate-600">শিক্ষক: <strong>${escapeHtml(c.teacherNameBn)}</strong></p>
              </div>
            </div>
            <div class="px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-emerald-800">
              <a href="${escapeHtml(c.videoUrl)}" target="_blank" rel="noopener noreferrer" class="hover:underline">▶ ক্লাসটি দেখুন</a>
              <span class="text-[10px] sm:text-[11px] text-slate-400 font-mono">${escapeHtml(c.dateBn || '২০২৬')}</span>
            </div>
          </div>`;
            })
            .join('')}
        </div>
      </section>`;
      }

      default:
        return '';
    }
  };

  // Helper to build each page's unique body content
  const renderPageBody = (route: PageRoute, isRoot: boolean): string => {
    const dynMeta = getDynamicPageMetadata(route, data);
    const breadcrumbHtml =
      route === '/'
        ? ''
        : route === '/teachers/'
        ? `
      <div class="bg-emerald-950 text-white py-3 px-4 border-b border-emerald-900">
        <div class="max-w-7xl mx-auto flex items-center justify-between text-xs text-emerald-300">
          <div>
            <a href="${resolveRouteHref('/', isRoot)}" class="hover:underline">হোম</a> &nbsp;/&nbsp; <span class="text-amber-300 font-semibold">জনবল</span>
          </div>
          <span class="text-[11px] font-mono text-emerald-400 hidden sm:inline">ইআইআইএন: ${escapeHtml(data.profile.eiin)}</span>
        </div>
      </div>`
        : `
      <div class="bg-emerald-950 text-white py-6 px-4 border-b border-emerald-900">
        <div class="max-w-7xl mx-auto">
          <div class="text-xs text-emerald-300 mb-1">
            <a href="${resolveRouteHref('/', isRoot)}" class="hover:underline">হোম</a> &nbsp;/&nbsp; <span class="text-amber-300 font-semibold">${escapeHtml(
            dynMeta.titleBn
          )}</span>
          </div>
          <h2 class="text-xl md:text-2xl font-bold">${escapeHtml(dynMeta.titleBn)}</h2>
          <p class="text-xs text-emerald-200 mt-1">${escapeHtml(dynMeta.descBn)}</p>
        </div>
      </div>`;

    if (route === '/') {
      const orderedSections = [...(data.sections || [])]
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order);

      const infeedAfterIdx = Math.max(
        1,
        Math.min(
          orderedSections.length - 1,
          (data.adsConfig?.infeedAfterSectionOrder ?? 4) - 1
        )
      );

      return orderedSections
        .map((sec, idx) => {
          if (sec.id === 'stats' && showTopBanner) return '';
          const blockHtml = renderHomeSectionBlock(sec.id, isRoot);
          if (!blockHtml) return '';
          const bgToneClass = `section-tone-${sec.bgStyle || 'white'}`;
          const infeedAd = idx === infeedAfterIdx ? renderStaticAdSlot('home_infeed', isRoot, '/') : '';
          return `<div class="${bgToneClass}">${blockHtml}</div>${infeedAd}`;
        })
        .filter(Boolean)
        .join('\n');
    }

    if (route === '/about/') {
      const totalStudents = (data.studentStats || []).reduce((acc, s) => acc + (Number(s.totalStudents) || 0), 0);
      const totalGirls = (data.studentStats || []).reduce((acc, s) => acc + (Number(s.femaleStudents) || 0), 0);
      const totalStaff = (data.staff || []).length;
      const extractYr = (str: string | undefined, fb: string) => {
        if (!str) return fb;
        const m = str.match(/\b(19\d{2}|20\d{2})\b/);
        return m ? m[1] : str;
      };
      const estYearRaw = extractYr(data.profile.estDate, '1993');
      const lowerMpoYearRaw = extractYr(data.profile.mpoDateLowerSecondary, '1995');
      const secMpoYearRaw = extractYr(data.profile.mpoDateSecondary, '2000');
      const recValidYearRaw = extractYr(data.profile.recognitionValidUntil, '2026');

      const aboutSlides = [
        ...(data.sliderItems || []).map((s) => ({
          img: resolveRelPath(slidePhotoMap[s.id] || heroBannerRel, isRoot),
          title: s.titleBn,
          subtitle: s.subtitleBn,
          badge: s.badgeBn || 'ক্যাম্পাস পরিচিতি'
        })),
        ...(data.gallery || []).slice(0, 4).map((g) => ({
          img: resolveRelPath(galleryPhotoMap[g.id] || heroBannerRel, isRoot),
          title: g.titleBn,
          subtitle: g.captionBn || data.profile.nameBn,
          badge: 'ক্যাম্পাস স্থিরচিত্র'
        }))
      ].slice(0, 6);

      const timelineList = [
        {
          yearBn: toBanglaDigits(estYearRaw),
          titleBn: 'বিদ্যালয় প্রতিষ্ঠা ও শিক্ষা কার্যক্রমের সূচনা',
          descriptionBn: `${toBanglaDigits(data.profile.estDate)} তারিখে স্থানীয় শিক্ষানুরাগী ব্যক্তিবর্গের উদ্যোগে ${data.profile.village} গ্রামে প্রতিষ্ঠানের আনুষ্ঠানিক যাত্রা শুরু হয়।`,
          badgeBn: `স্থাপিত: ${toBanglaDigits(data.profile.estDate)}`
        },
        {
          yearBn: toBanglaDigits(lowerMpoYearRaw),
          titleBn: 'নিম্ন মাধ্যমিক স্তর এমপিওভুক্তি',
          descriptionBn: `${toBanglaDigits(data.profile.mpoDateLowerSecondary)} তারিখে প্রতিষ্ঠানটি নিম্ন মাধ্যমিক স্তর হিসেবে সরকারি এমপিওভুক্তি লাভ করে।`,
          badgeBn: 'সরকারি এমপিও (নিম্ন মাধ্যমিক)'
        },
        {
          yearBn: toBanglaDigits(secMpoYearRaw),
          titleBn: 'পূর্ণাঙ্গ মাধ্যমিক স্তর এমপিওভুক্তি',
          descriptionBn: `${toBanglaDigits(data.profile.mpoDateSecondary)} তারিখে মাধ্যমিক স্তরে এমপিওভুক্তি অর্জনের মাধ্যমে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগ সম্প্রসারিত হয়।`,
          badgeBn: 'সরকারি এমপিও (মাধ্যমিক)'
        },
        ...(data.profile.historyMilestones || []).map((m) => ({
          yearBn: m.yearBn,
          titleBn: m.titleBn,
          descriptionBn: m.descriptionBn,
          badgeBn: m.badgeBn || 'মাইলফলক'
        })),
        {
          yearBn: toBanglaDigits(recValidYearRaw),
          titleBn: 'সরকারি স্বীকৃতি নবায়ন ও একাডেমিক অগ্রযাত্রা',
          descriptionBn: `শিক্ষা বোর্ড কর্তৃক ${toBanglaDigits(data.profile.recognitionValidUntil)} তারিখ পর্যন্ত মাধ্যমিক স্তরের সর্বশেষ সরকারি স্বীকৃতি নবায়নকৃত এবং বর্তমানে ${toBanglaDigits(totalStudents)} জন শিক্ষার্থী অধ্যয়নরত।`,
          badgeBn: `মেয়াদ: ${toBanglaDigits(data.profile.recognitionValidUntil)}`
        }
      ];

      return `
      ${breadcrumbHtml}
      <!-- Section 1: Editorial Split Hero & Reused Campus Showcase Slider -->
      <section class="bg-white border-b border-slate-200 py-8 md:py-12">
        <div class="max-w-7xl mx-auto px-4 space-y-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7 space-y-5">
              <div class="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span class="px-3 py-1 rounded-md bg-emerald-950 text-amber-300 font-bold">স্থাপিত: ${toBanglaDigits(estYearRaw)}</span>
                <span class="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">EIIN: ${toBanglaDigits(data.profile.eiin)}</span>
                <span class="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-semibold">বিদ্যালয় কোড: ${toBanglaDigits(data.profile.schoolCode)}</span>
                <span class="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-semibold">${escapeHtml(data.profile.mpoStatus)}</span>
              </div>
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-[#006A4E] mb-1">${escapeHtml(data.profile.type)} · ${escapeHtml(data.profile.level)} · ${escapeHtml(data.profile.management)}</p>
                <h1 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">${escapeHtml(data.profile.nameBn)}</h1>
                <p class="text-xs sm:text-sm font-mono font-semibold text-slate-500 mt-1">${escapeHtml(data.profile.nameEn)} — ${escapeHtml(data.profile.village)}, ${escapeHtml(data.profile.upazila)}, ${escapeHtml(data.profile.district)}</p>
              </div>
              <p class="text-slate-600 text-sm sm:text-base leading-relaxed text-justify">${escapeHtml(data.profile.historyBn)}</p>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span class="text-[11px] text-slate-500 block">নিম্ন মাধ্যমিক এমপিও</span>
                  <strong class="text-xs sm:text-sm font-bold text-slate-900 font-mono mt-0.5 block">${toBanglaDigits(data.profile.mpoDateLowerSecondary)}</strong>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span class="text-[11px] text-slate-500 block">মাধ্যমিক স্তর এমপিও</span>
                  <strong class="text-xs sm:text-sm font-bold text-slate-900 font-mono mt-0.5 block">${toBanglaDigits(data.profile.mpoDateSecondary)}</strong>
                </div>
                <div class="col-span-2 sm:col-span-1 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <span class="text-[11px] text-emerald-800 block">সর্বশেষ স্বীকৃতির মেয়াদ</span>
                  <strong class="text-xs sm:text-sm font-bold text-emerald-950 font-mono mt-0.5 block">${toBanglaDigits(data.profile.recognitionValidUntil)}</strong>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-3 pt-1">
                <a href="#banbeis-dossier-section" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004D38] hover:bg-[#003B2B] text-white font-bold text-xs sm:text-sm">ব্যানবেইস প্রাতিষ্ঠানিক ডসিয়ার দেখুন</a>
                <a href="${resolveRouteHref('/teachers/', isRoot)}" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm">শিক্ষক ও কর্মচারী (${toBanglaDigits(totalStaff)} জন) →</a>
              </div>
            </div>

            <div class="lg:col-span-5">
              <div class="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-sm aspect-4/3">
                ${aboutSlides
                  .map(
                    (sl, idx) => `
                  <div data-about-slide="${idx}" class="absolute inset-0 transition-opacity duration-700 ${
                      idx === 0 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                    }">
                    <img src="${sl.img}" alt="${escapeHtml(sl.title)}" class="w-full h-full object-cover" />
                    <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent"></div>
                    <div class="absolute top-3.5 left-3.5">
                      <span class="px-2.5 py-1 rounded-md bg-emerald-950/90 border border-emerald-700/60 text-amber-300 text-[11px] font-bold">${escapeHtml(sl.badge)}</span>
                    </div>
                    <div class="absolute bottom-4 left-4 right-4 text-white">
                      <h3 class="font-bold text-sm sm:text-base leading-snug line-clamp-1">${escapeHtml(sl.title)}</h3>
                      <p class="text-xs text-slate-300 line-clamp-1 mt-0.5">${escapeHtml(sl.subtitle)}</p>
                    </div>
                  </div>`
                  )
                  .join('')}
                <button id="about-prev-btn" class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-slate-950/60 text-white cursor-pointer">❮</button>
                <button id="about-next-btn" class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-slate-950/60 text-white cursor-pointer">❯</button>
                <div class="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 bg-slate-950/65 px-2.5 py-1 rounded-full">
                  ${aboutSlides
                    .map(
                      (_, idx) =>
                        `<button data-about-dot="${idx}" class="${
                          idx === 0 ? 'h-1.5 w-5 bg-amber-400' : 'h-1.5 w-1.5 bg-white/50'
                        } rounded-full transition-all cursor-pointer"></button>`
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
            <div class="bg-slate-50 rounded-xl border border-slate-200 p-4">
              <div class="text-lg sm:text-xl font-extrabold text-slate-900 font-mono">${toBanglaDigits(estYearRaw)} খ্রি.</div>
              <div class="text-xs text-slate-500">প্রতিষ্ঠার তারিখ: ${toBanglaDigits(data.profile.estDate)}</div>
            </div>
            <div class="bg-slate-50 rounded-xl border border-slate-200 p-4">
              <div class="text-lg sm:text-xl font-extrabold text-slate-900 font-mono">${toBanglaDigits(data.profile.totalLandDecimals)} শতক</div>
              <div class="text-xs text-slate-500">১০০% নিজস্ব নামজারিকৃত জমি</div>
            </div>
            <div class="bg-slate-50 rounded-xl border border-slate-200 p-4">
              <div class="text-lg sm:text-xl font-extrabold text-slate-900 font-mono">${toBanglaDigits(totalStudents)} জন</div>
              <div class="text-xs text-slate-500">ছাত্রী: ${toBanglaDigits(totalGirls)} জন (৬ষ্ঠ–১০ম)</div>
            </div>
            <div class="bg-slate-50 rounded-xl border border-slate-200 p-4">
              <div class="text-lg sm:text-xl font-extrabold text-slate-900 font-mono">${toBanglaDigits(totalStaff)} জন</div>
              <div class="text-xs text-slate-500">অনুমোদিত শিক্ষক ও কর্মচারী</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Historical Narrative & Auto-Mapped Milestone Timeline -->
      <section class="py-10 md:py-14 border-b border-slate-200 bg-slate-50">
        <div class="max-w-7xl mx-auto px-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div class="lg:col-span-7 space-y-6">
              <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-5">
                <div class="border-b border-slate-100 pb-4">
                  <span class="text-xs font-bold uppercase tracking-wider text-[#006A4E]">প্রতিষ্ঠার পটভূমি ও গৌরবময় অভিযাত্রা</span>
                  <h2 class="text-xl sm:text-2xl font-bold text-slate-900 mt-1">বিদ্যালয়ের প্রতিষ্ঠার ইতিহাস ও পটভূমি</h2>
                </div>
                <figure class="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 shadow-2xs">
                  <div class="relative h-52 sm:h-64 md:h-72 overflow-hidden">
                    <img src="${resolveRelPath(historyBannerRel || heroBannerRel, isRoot)}" alt="${escapeHtml(data.profile.historyImageCaptionBn || `${data.profile.nameBn} ক্যাম্পাস প্রাঙ্গণ`)}" class="w-full h-full object-cover" />
                    <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                    <figcaption class="absolute bottom-0 inset-x-0 px-4 py-2.5 text-xs text-slate-100 flex items-center justify-between gap-2">
                      <span class="font-medium truncate">${escapeHtml(data.profile.historyImageCaptionBn || `${data.profile.nameBn} মূল একাডেমিক ভবন ও সবুজ ক্যাম্পাস প্রাঙ্গণ`)}</span>
                      <span class="px-2 py-0.5 rounded bg-emerald-900/90 border border-emerald-700/70 text-amber-300 font-mono text-[11px] font-bold shrink-0">স্থাপিত: ${toBanglaDigits(estYearRaw)}</span>
                    </figcaption>
                  </div>
                </figure>
                <div class="text-slate-700 text-sm sm:text-[15px] leading-relaxed text-justify space-y-4">
                  <p>${escapeHtml(data.profile.historyBn)}</p>
                  <p class="text-slate-600 text-xs sm:text-sm leading-relaxed">ব্যানবেইস (BANBEIS) জরিপের দাপ্তরিক তথ্য অনুযায়ী, ${escapeHtml(data.profile.nameBn)} একটি ${escapeHtml(data.profile.type)} ও ${escapeHtml(data.profile.management)} মাধ্যমিক শিক্ষাপ্রতিষ্ঠান। বিদ্যালয়টি ${escapeHtml(data.profile.division)} বিভাগের অন্তর্গত ${escapeHtml(data.profile.district)} জেলার ${escapeHtml(data.profile.upazila)} উপজেলার ${escapeHtml(data.profile.union)} ইউনিয়নের ${toBanglaDigits(data.profile.ward)} নং ওয়ার্ডে (${escapeHtml(data.profile.mouza)} মৌজা) অবস্থিত। মোট ${toBanglaDigits(data.profile.totalLandDecimals)} শতক নিজস্ব অখণ্ড জমির ওপর প্রতিষ্ঠিত এই ক্যাম্পাসে শিক্ষার্থীদের জন্য রয়েছে সুপরিসর শ্রেণিকক্ষ, বিজ্ঞানাগার, সমৃদ্ধ পাঠাগার ও প্রশস্ত খেলার মাঠ।</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-white p-5 rounded-2xl border border-slate-200">
                  <h3 class="font-bold text-sm sm:text-base text-slate-900 mb-2">আমাদের লক্ষ্য (Mission)</h3>
                  <p class="text-xs text-slate-600 leading-relaxed text-justify">${escapeHtml(data.profile.missionBn)}</p>
                </div>
                <div class="bg-white p-5 rounded-2xl border border-slate-200">
                  <h3 class="font-bold text-sm sm:text-base text-slate-900 mb-2">আমাদের উদ্দেশ্য (Vision)</h3>
                  <p class="text-xs text-slate-600 leading-relaxed text-justify">${escapeHtml(data.profile.visionBn)}</p>
                </div>
                <div class="bg-white p-5 rounded-2xl border border-slate-200">
                  <h3 class="font-bold text-sm sm:text-base text-slate-900 mb-2">শিক্ষাদর্শন ও মূল্যবোধ</h3>
                  <p class="text-xs text-slate-600 leading-relaxed text-justify">বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের সমন্বয়ে আধুনিক পাঠদান, স্কাউটিং, গার্লস গাইড ও ক্রীড়া চর্চার মাধ্যমে শিক্ষার্থীদের মেধা ও মননের পূর্ণ বিকাশ।</p>
                </div>
              </div>
            </div>

            <div class="lg:col-span-5 bg-white p-6 sm:p-7 rounded-2xl border border-slate-200">
              <div class="border-b border-slate-100 pb-4 mb-5 flex items-center justify-between">
                <div>
                  <span class="text-xs font-bold uppercase tracking-wider text-amber-700">কালানুক্রমিক মাইলফলক</span>
                  <h3 class="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">ক্রমবিকাশ ও ঐতিহাসিক টাইমলাইন</h3>
                </div>
                <span class="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[#006A4E] font-mono text-xs font-bold">${toBanglaDigits(estYearRaw)} – বর্তমান</span>
              </div>
              <div class="relative pl-6 border-l-2 border-emerald-800/25 space-y-6">
                ${timelineList
                  .map(
                    (ms) => `
                  <div class="relative">
                    <div class="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white bg-[#004D38] ring-4 ring-emerald-50"></div>
                    <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span class="font-mono text-xs font-extrabold text-[#004D38] bg-emerald-100/80 px-2.5 py-0.5 rounded">${escapeHtml(ms.yearBn)}</span>
                        <span class="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-mono">${escapeHtml(ms.badgeBn)}</span>
                      </div>
                      <h4 class="font-bold text-sm text-slate-900">${escapeHtml(ms.titleBn)}</h4>
                      <p class="text-xs text-slate-600 leading-relaxed mt-1">${escapeHtml(ms.descriptionBn)}</p>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: Interactive 4-Tab BANBEIS Institutional Dossier -->
      <section id="banbeis-dossier-section" class="py-10 md:py-14 bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 space-y-6">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-[#006A4E]">ব্যানবেইস (BANBEIS) প্রাতিষ্ঠানিক ডসিয়ার</span>
              <h2 class="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 mt-0.5">সরকারি স্বীকৃতি, অবস্থান, ভূমি তফসিল ও অবকাঠামো তথ্য</h2>
            </div>
            <div class="flex flex-wrap gap-2">
              <button data-dossier-tab="accreditation" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#004D38] text-white shadow-2xs cursor-pointer">১. স্বীকৃতি ও নিবন্ধন</button>
              <button data-dossier-tab="location" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">২. অবস্থান ও প্রশাসন</button>
              <button data-dossier-tab="land" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">৩. ভূমি ও তফসিল</button>
              <button data-dossier-tab="infrastructure" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">৪. অবকাঠামো ও সুবিধাদি</button>
            </div>
          </div>

          <div data-dossier-panel="accreditation" class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 text-xs sm:text-sm">
              <h3 class="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5">মৌলিক প্রাতিষ্ঠানিক পরিচিতি</h3>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>প্রতিষ্ঠানের নাম (বাংলায়):</span><strong>${escapeHtml(data.profile.nameBn)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>প্রতিষ্ঠানের নাম (ইংরেজিতে):</span><strong class="font-mono">${escapeHtml(data.profile.nameEn)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>ইআইআইএন (EIIN):</span><strong class="font-mono">${escapeHtml(data.profile.eiin)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>বিদ্যালয় কোড:</span><strong class="font-mono">${escapeHtml(data.profile.schoolCode)}</strong></div>
              <div class="py-2 flex justify-between"><span>প্রতিষ্ঠার তারিখ:</span><strong class="font-mono">${escapeHtml(data.profile.estDate)}</strong></div>
            </div>
            <div class="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 text-xs sm:text-sm">
              <h3 class="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5">সরকারি স্বীকৃতি ও এমপিওভুক্তির বিবরণ</h3>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>ধরন ও স্তর:</span><strong>${escapeHtml(data.profile.type)} (${escapeHtml(data.profile.level)})</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>এমপিও স্ট্যাটাস:</span><strong class="text-emerald-800">${escapeHtml(data.profile.mpoStatus)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>নিম্ন মাধ্যমিক এমপিও তারিখ:</span><strong class="font-mono">${escapeHtml(data.profile.mpoDateLowerSecondary)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>মাধ্যমিক স্তর এমপিও তারিখ:</span><strong class="font-mono">${escapeHtml(data.profile.mpoDateSecondary)}</strong></div>
              <div class="py-2 flex justify-between"><span>স্বীকৃতির মেয়াদ:</span><strong class="text-amber-800 font-mono">${escapeHtml(data.profile.recognitionValidUntil)}</strong></div>
            </div>
          </div>

          <div data-dossier-panel="location" class="hidden grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 text-xs sm:text-sm">
              <h3 class="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5">প্রশাসনিক ও ভৌগোলিক অবস্থান</h3>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>বিভাগ ও জেলা:</span><strong>${escapeHtml(data.profile.division)} · ${escapeHtml(data.profile.district)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>উপজেলা / থানা:</span><strong>${escapeHtml(data.profile.upazila)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>ইউনিয়ন ও ওয়ার্ড নং:</span><strong>${escapeHtml(data.profile.union)} (ওয়ার্ড: ${toBanglaDigits(data.profile.ward)})</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>মৌজা ও গ্রাম:</span><strong>${escapeHtml(data.profile.mouza)} · ${escapeHtml(data.profile.village)}</strong></div>
              <div class="py-2 flex justify-between"><span>ডাকঘর ও পোস্ট কোড:</span><strong class="font-mono">${escapeHtml(data.profile.postOffice)} - ${escapeHtml(data.profile.postCode)}</strong></div>
            </div>
            <div class="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 text-xs sm:text-sm">
              <h3 class="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5">সংসদীয় আসন ও দাপ্তরিক যোগাযোগ</h3>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>জাতীয় সংসদ নির্বাচনী এলাকা:</span><strong>${escapeHtml(data.profile.constituencyName)} (${toBanglaDigits(data.profile.constituencyNo)})</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>দাপ্তরিক মোবাইল:</span><strong class="font-mono">${escapeHtml(data.profile.mobile)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>বিকল্প ফোন:</span><strong class="font-mono">${escapeHtml(data.profile.phone)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>অফিসিয়াল ই-মেইল:</span><strong class="font-mono">${escapeHtml(data.profile.email)}</strong></div>
              <div class="py-2 flex justify-between"><span>ওয়েব পোর্টাল:</span><strong class="font-mono">${escapeHtml(data.profile.website)}</strong></div>
            </div>
          </div>

          <div data-dossier-panel="land" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 text-xs sm:text-sm">
              <h3 class="font-bold text-sm sm:text-base text-slate-900 border-b border-slate-200 pb-2.5">ব্যানবেইস ভূমি তফসিল ও মালিকানা বিবরণী</h3>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>মালিকানার ধরন:</span><strong class="text-emerald-900">১০০% নিজস্ব ও নামজারিকৃত (দখলস্বত্বে)</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>মোট অখণ্ড জমি:</span><strong class="font-mono">${toBanglaDigits(data.profile.totalLandDecimals)} শতক (শতাংশ)</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>মৌজার নাম:</span><strong>${escapeHtml(data.profile.mouza)}</strong></div>
              <div class="py-2 flex justify-between border-b border-slate-200/70"><span>খতিয়ান নম্বরসমূহ:</span><strong class="font-mono">${escapeHtml(data.profile.khatianNos)}</strong></div>
              <div class="py-2 flex justify-between"><span>দাগ নম্বরসমূহ:</span><strong class="font-mono">${escapeHtml(data.profile.dagNos)}</strong></div>
            </div>
            <div class="lg:col-span-5 bg-emerald-950 text-white rounded-2xl p-6 space-y-4">
              <h4 class="font-bold text-base text-amber-300 border-b border-emerald-800 pb-2">জমির ব্যবহার বণ্টন (${toBanglaDigits(data.profile.totalLandDecimals)} শতক)</h4>
              <div class="w-full bg-emerald-900 rounded-full h-4 overflow-hidden flex">
                <div style="width: ${data.profile.buildingCoveragePercent}%" class="bg-emerald-400 h-full"></div>
                <div style="width: ${data.profile.playgroundCoveragePercent}%" class="bg-amber-400 h-full"></div>
                <div style="width: ${Math.max(2, data.profile.shahidMinarCoveragePercent)}%" class="bg-rose-400 h-full"></div>
              </div>
              <div class="grid grid-cols-3 gap-2 text-center text-xs">
                <div class="p-2.5 rounded-xl bg-emerald-900/70"><span>ভবন</span><strong class="block text-sm mt-0.5">${toBanglaDigits(data.profile.buildingCoveragePercent)}%</strong></div>
                <div class="p-2.5 rounded-xl bg-emerald-900/70"><span>খেলার মাঠ</span><strong class="block text-sm text-amber-300 mt-0.5">${toBanglaDigits(data.profile.playgroundCoveragePercent)}%</strong></div>
                <div class="p-2.5 rounded-xl bg-emerald-900/70"><span>শহিদ মিনার</span><strong class="block text-sm mt-0.5">${toBanglaDigits(data.profile.shahidMinarCoveragePercent)}%</strong></div>
              </div>
            </div>
          </div>

          <div data-dossier-panel="infrastructure" class="hidden space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              ${(data.facilities || [])
                .map(
                  (fac) => `
                <div class="bg-slate-50 rounded-xl border border-slate-200 p-4">
                  <div class="flex items-center justify-between mb-2">
                    <span class="w-2 h-2 rounded-full bg-[#006A4E]"></span>
                    ${fac.countBadge ? `<span class="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[10.5px] font-bold">${escapeHtml(fac.countBadge)}</span>` : ''}
                  </div>
                  <h4 class="font-bold text-sm text-slate-900">${escapeHtml(fac.titleBn)}</h4>
                  <p class="text-xs text-slate-600 mt-1">${escapeHtml(fac.descriptionBn)}</p>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Section 4: Direct Reuse of Leadership Messages Block -->
      ${renderHomeSectionBlock('messages', isRoot)}`;
    }

    if (route === '/teachers/') {
      const allStaff = data.staff || [];
      const teachingStaff = allStaff.filter((s) => s.type === 'teaching');
      const nonTeachingStaff = allStaff.filter((s) => s.type === 'non-teaching');
      const formerList = data.formerTeachers || [];
      const idConfig = data.idCardConfig || {
        fontSizeScale: 115,
        logoSizePx: 46,
        photoWidthPx: 92,
        photoHeightPx: 108,
        showCardHolderSignature: true,
        showWatermark: true,
        emergencyContactPhone: data.profile.mobile || '01816277513',
        cardReturnInstructionBn: `কার্ডটি পাওয়া গেলে ${data.profile.nameBn}, ডাকঘর: চৌকুড়ী, নাঙ্গলকোট, কুমিল্লা-তে প্রেরণের অনুরোধ করা হলো।`,
        issuingAuthorityTitleBn: 'ভারপ্রাপ্ত প্রধান শিক্ষক',
        issueDateBn: '০৭-০৪-২০২৬'
      };

      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-8">
        <!-- 1. Top Institutional Header & Circular Compliance Banner -->
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xs space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="space-y-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-extrabold uppercase tracking-wide">
                  🛡️ মাউশি ও ব্যানবেইস নির্দেশিকা অনুযায়ী প্রস্তুতকৃত
                </span>
                <span class="text-xs font-mono text-slate-500">
                  স্মারক: ৩৭.০২.০০০০.০০০.১১০.২৯.০০০১.২৫.৩০২
                </span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                কর্মরত শিক্ষক-কর্মচারী ডিজিটাল পরিচয়পত্র ও জনবল পোর্টাল
              </h1>
              <p class="text-xs sm:text-sm text-slate-600 max-w-4xl leading-relaxed">
                শিক্ষা মন্ত্রণালয়, মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর (DSHE) সার্কুলার এবং ব্যানবেইস (BANBEIS) মাস্টার জরিপ মোতাবেক ${escapeHtml(
                  data.profile.nameBn
                )}-এর কর্মরত ${toBanglaDigits(allStaff.length)} জন শিক্ষক-কর্মচারীর প্রাতিষ্ঠানিক পরিচয়পত্র (আইডি কার্ড), অনুমোদিত ও শূন্য পদের সরকারি বিবরণী।
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3 shrink-0">
              <button onclick="document.getElementById('former-teachers-modal').classList.remove('hidden')" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold text-xs shadow-xs transition-all cursor-pointer">
                🎓 সাবেক শিক্ষকগণের তালিকা
              </button>
              <button onclick="window.print()" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs transition-all cursor-pointer">
                🖨️ জনবল তালিকা প্রিন্ট (PDF)
              </button>
            </div>
          </div>

          <!-- 6 Executive KPI Strip -->
          <div class="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
            <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <span class="block text-[10px] text-slate-500 font-bold uppercase">অনুমোদিত পদ</span>
              <span class="font-mono font-black text-slate-900 text-lg">২২টি</span>
              <span class="block text-[10px] text-slate-400 font-medium">শিক্ষক ১৬ + স্টাফ ৬</span>
            </div>
            <div class="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-200">
              <span class="block text-[10px] text-emerald-800 font-bold uppercase">মোট কর্মরত</span>
              <span class="font-mono font-black text-emerald-900 text-lg">${toBanglaDigits(
                allStaff.length
              )} জন</span>
              <span class="block text-[10px] text-emerald-700 font-medium">পুরুষ ১১, নারী ৪</span>
            </div>
            <div class="bg-teal-50/60 p-3 rounded-2xl border border-teal-200">
              <span class="block text-[10px] text-teal-800 font-bold uppercase">শিক্ষকমণ্ডলী</span>
              <span class="font-mono font-black text-teal-900 text-lg">${toBanglaDigits(
                teachingStaff.length
              )} জন</span>
              <span class="block text-[10px] text-teal-700 font-medium">শতভাগ এমপিওভুক্ত</span>
            </div>
            <div class="bg-blue-50/60 p-3 rounded-2xl border border-blue-200">
              <span class="block text-[10px] text-blue-800 font-bold uppercase">সহায়ক কর্মচারী</span>
              <span class="font-mono font-black text-blue-900 text-lg">${toBanglaDigits(
                nonTeachingStaff.length
              )} জন</span>
              <span class="block text-[10px] text-blue-700 font-medium">পুরুষ ৩, নারী ৩</span>
            </div>
            <div class="bg-amber-50/60 p-3 rounded-2xl border border-amber-200">
              <span class="block text-[10px] text-amber-800 font-bold uppercase">শিক্ষক প্রশিক্ষণ</span>
              <span class="font-mono font-black text-amber-900 text-lg">১০০%</span>
              <span class="block text-[10px] text-amber-700 font-medium">বিএড/বিএজিএড/ডিপ্লোমা</span>
            </div>
            <div class="bg-rose-50/60 p-3 rounded-2xl border border-rose-200">
              <span class="block text-[10px] text-rose-800 font-bold uppercase">বর্তমান শূন্য পদ</span>
              <span class="font-mono font-black text-rose-900 text-lg">৭টি</span>
              <span class="block text-[10px] text-rose-700 font-medium">টিচিং স্টাফ শূন্য</span>
            </div>
          </div>
        </div>

        <!-- 2. Faculty Group Photo Banner (Respects CMS Active/Inactive Toggle) -->
        ${
          data.profile.showFacultyHero !== false && (facultyGroupPhotoRel || heroBannerRel)
            ? `<div class="group relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-emerald-900/30 shadow-md bg-slate-900">
          <div class="relative sm:aspect-[24/9] md:aspect-[28/9] w-full overflow-hidden">
            <img src="${resolveRelPath(
              facultyGroupPhotoRel || heroBannerRel,
              isRoot
            )}" alt="Faculty Assembly" class="w-full h-auto sm:h-full object-cover block transition-transform duration-700 ease-out group-hover:scale-105" />
            <div class="hidden sm:block absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent pointer-events-none"></div>
            <div class="hidden sm:flex absolute bottom-4 left-6 right-6 items-center justify-between gap-3 text-white">
              <h2 class="text-base sm:text-xl font-black text-white tracking-tight drop-shadow-md">
                ${escapeHtml(
                  (data.profile.facultyHeroCaptionBn || '').trim() ||
                    `${data.profile.nameBn} — নিবেদিতপ্রাণ শিক্ষক ও কর্মচারীবৃন্দ`
                )}
              </h2>
            </div>
          </div>
        </div>`
            : ''
        }

        <!-- Filter Toolbar -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button data-staff-filter="all" class="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-900 text-white cursor-pointer">সকল জনবল (${toBanglaDigits(
              allStaff.length
            )})</button>
            <button data-staff-filter="teaching" class="px-4 py-2 text-xs font-bold rounded-lg bg-white text-slate-700 hover:text-slate-900 cursor-pointer">শিক্ষকমণ্ডলী (${toBanglaDigits(
              teachingStaff.length
            )})</button>
            <button data-staff-filter="non-teaching" class="px-4 py-2 text-xs font-bold rounded-lg bg-white text-slate-700 hover:text-slate-900 cursor-pointer">সহায়ক কর্মচারী (${toBanglaDigits(
              nonTeachingStaff.length
            )})</button>
          </div>
          <div class="text-xs text-slate-500 flex items-center gap-1.5">
            <span>✨ কার্ডের ওপর মাউস নিয়ে গেলে বা ট্যাপ করলে পেছনের পাতা ইন-প্লেস দেখা যাবে</span>
          </div>
        </div>

        <!-- 3D Flip CR80 ID Card Grid (4 Columns Desktop, Strict Sequence Preserved) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">
          ${allStaff
            .map((s) => {
              const sImg = resolveRelPath(staffPhotoMap[s.id], isRoot);
              const isTeaching = s.type === 'teaching';
              const cardTitle = isTeaching ? 'শিক্ষক পরিচয়পত্র' : 'কর্মচারী পরিচয়পত্র';
              const defaultJoining =
                s.joiningDate || (s.mpoDate ? `০১-${s.mpoDate.slice(3)}` : '০১-০১-১৯৯৮');
              const defaultExpiry = s.expiryDate || '৩০-০৬-২০৩৫';
              const appointingAuth =
                s.appointingAuthority ||
                (isTeaching
                  ? s.mpoDate?.includes('2026')
                    ? 'এনটিআরসিএ (NTRCA)'
                    : 'ম্যানেজিং কমিটি'
                  : 'ম্যানেজিং কমিটি');
              const headMobile = idConfig.emergencyContactPhone || s.headmasterMobile || data.profile.mobile || '01816277513';
              const maskedNid = s.nid ? `••••••••${s.nid.slice(-4)}` : 'সংরক্ষিত';
              const logoSize = idConfig.logoSizePx || 46;

              return `
            <div data-staff-type="${s.type}" class="w-full max-w-[320px] flex flex-col items-center">
              <div class="w-full max-w-[320px] aspect-[54/86] relative group rounded-2xl shadow-lg bg-white overflow-visible cursor-pointer" style="perspective:1200px;">
                <div data-flip-card="1" class="w-full h-full relative transition-transform duration-500 ease-in-out group-hover:[transform:rotateY(180deg)]" style="transform-style:preserve-3d; transform-origin:50% 50%;">
                  <!-- Front Side -->
                  <div class="absolute inset-0 w-full h-full bg-white rounded-2xl border-2 border-emerald-800/40 shadow-md flex flex-col justify-between overflow-hidden" style="backface-visibility:hidden; -webkit-backface-visibility:hidden; transform:rotateY(0deg);">
                    <div class="pt-2 pb-1 flex justify-center bg-emerald-950">
                      <div class="w-14 h-2.5 rounded-full bg-slate-900 border border-slate-400 shadow-inner"></div>
                    </div>
                    <div class="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white px-2.5 py-2 border-b-2 border-amber-400">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <img src="${resolveRelPath(
                          logoRel,
                          isRoot
                        )}" alt="Logo" style="width:${logoSize}px; height:${logoSize}px;" class="rounded-full bg-white p-0.5 border border-amber-300 shrink-0 object-contain ml-0.5" />
                        <div class="leading-tight text-left min-w-0 flex-1">
                          <h4 class="font-black text-sm text-white truncate">${escapeHtml(
                            data.profile.nameBn
                          )}</h4>
                          <p class="text-[10px] text-amber-200 font-mono font-bold truncate">EIIN: ${escapeHtml(
                            data.profile.eiin
                          )} · কোড: ${escapeHtml(data.profile.schoolCode)}</p>
                        </div>
                      </div>
                    </div>
                    <div class="px-3 py-1.5 flex-1 flex flex-col items-center justify-center text-center">
                      <!-- Badge Directly Above Photo -->
                      <div class="mb-1.5 inline-block bg-amber-400 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded shadow-2xs border border-amber-500/50">${cardTitle}</div>
                      <img src="${sImg}" alt="${escapeHtml(
                s.nameBn
              )}" style="width:${idConfig.photoWidthPx || 92}px; height:${idConfig.photoHeightPx || 108}px;" class="rounded-xl object-cover border-2 border-emerald-700 shadow-sm bg-slate-900 mb-1.5" />
                      <h3 class="font-black text-slate-900 text-base sm:text-lg leading-tight line-clamp-1">${escapeHtml(
                        s.nameBn
                      )}</h3>
                      <p class="text-xs font-bold text-slate-600 uppercase tracking-wider font-mono mt-0.5">${escapeHtml(
                        s.nameEn
                      )}</p>
                      <div class="mt-1 px-3 py-0.5 rounded-md bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs sm:text-sm font-extrabold line-clamp-1">${escapeHtml(
                        s.designationBn
                      )}</div>
                      ${
                        isTeaching
                          ? `<div class="mt-0.5 text-xs text-slate-800 font-bold line-clamp-1"><span class="text-slate-500 font-medium">বিষয়: </span><span>${escapeHtml(
                              s.subjectBn
                            )}</span></div>`
                          : ''
                      }
                      <div class="mt-1.5 w-full grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-200 text-left text-xs">
                        <div class="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          <span class="block text-[8.5px] text-slate-500 font-bold uppercase">পিডিএস আইডি</span>
                          <span class="font-mono font-black text-slate-900 text-xs sm:text-sm">${escapeHtml(
                            s.publishPdsPublicly && s.pdsId ? s.pdsId : 'সংরক্ষিত'
                          )}</span>
                        </div>
                        <div class="bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          <span class="block text-[8.5px] text-slate-500 font-bold uppercase">যোগদানের তারিখ</span>
                          <span class="font-mono font-black text-slate-900 text-xs sm:text-sm">${escapeHtml(
                            s.joiningDate || 'সংরক্ষিত'
                          )}</span>
                        </div>
                      </div>
                      ${
                        idConfig.showCardHolderSignature !== false
                          ? `<div class="mt-1 w-full flex items-center justify-between pt-0.5 border-t border-dashed border-slate-200 text-slate-500 text-xs">
                              <span class="text-[9px] text-emerald-800 font-bold">${escapeHtml(
                                idConfig.issuingAuthorityTitleBn || data.profile.headDesignationBn || 'প্রধান শিক্ষক'
                              )}</span>
                              <div class="text-center">
                                <div class="w-20 border-b border-slate-400 border-dotted mb-0.5"></div>
                                <span class="text-[9px] font-bold block">কার্ডধারীর স্বাক্ষর</span>
                              </div>
                            </div>`
                          : ''
                      }
                    </div>
                    <div class="bg-emerald-950 text-white text-[10px] py-1 px-3 flex items-center justify-center border-t border-amber-400">
                      <span class="text-amber-200 font-mono font-bold truncate">${escapeHtml(
                        (idConfig.websiteDisplayOverride ||
                          data.seo?.canonicalUrl ||
                          data.hostingConfig?.siteDomain ||
                          data.profile.nameBn)
                          .replace(/^https?:\/\//i, '')
                          .replace(/\/+$/, '')
                      )}</span>
                    </div>
                  </div>

                  <!-- Back Side (Light Vector Design) -->
                  <div class="absolute inset-0 w-full h-full bg-white text-slate-900 rounded-2xl border-2 border-emerald-800/50 shadow-md flex flex-col justify-between overflow-hidden" style="backface-visibility:hidden; -webkit-backface-visibility:hidden; transform:rotateY(180deg);">
                    <div class="pt-2 pb-1 flex justify-center bg-emerald-950">
                      <div class="w-14 h-2.5 rounded-full bg-slate-900 border border-slate-400"></div>
                    </div>
                    <div class="bg-emerald-900 text-white px-3 py-1.5 border-b border-amber-400 text-center text-xs font-black text-amber-300 uppercase tracking-wider">
                      দাপ্তরিক পরিচয় ও ভেরিফিকেশন তথ্য
                    </div>
                    <div class="p-3 flex-1 flex flex-col justify-between text-xs space-y-1.5 text-slate-800">
                      <div class="grid grid-cols-2 gap-2 bg-slate-50 p-1.5 rounded border border-slate-200">
                        <div>
                          <span class="block text-[8.5px] text-slate-500 font-bold uppercase">ইনডেক্স নম্বর</span>
                          <span class="font-mono font-black text-slate-900 text-xs sm:text-sm">${escapeHtml(
                            s.publishPdsPublicly && (s.indexNo || s.pdsId)
                              ? s.indexNo || s.pdsId || 'প্রযোজ্য নয়'
                              : 'সংরক্ষিত'
                          )}</span>
                        </div>
                        <div>
                          <span class="block text-[8.5px] text-slate-500 font-bold uppercase">এমপিও তারিখ</span>
                          <span class="font-mono font-black text-emerald-800 text-xs sm:text-sm">${escapeHtml(
                            s.mpoDate || 'প্রযোজ্য নয়'
                          )}</span>
                        </div>
                      </div>
                      <div class="grid grid-cols-2 gap-2 bg-slate-50 p-1.5 rounded border border-slate-200">
                        <div>
                          <span class="block text-[8.5px] text-slate-500 font-bold uppercase">নিয়োগকারী কর্তৃপক্ষ</span>
                          <span class="font-bold text-slate-900 text-xs truncate block">${escapeHtml(
                            appointingAuth
                          )}</span>
                        </div>
                        <div>
                          <span class="block text-[8.5px] text-slate-500 font-bold uppercase">মেয়াদোত্তীর্ণ / অবসর</span>
                          <span class="font-mono font-black text-amber-900 text-xs sm:text-sm">${escapeHtml(
                            defaultExpiry
                          )}</span>
                        </div>
                      </div>
                      <div class="bg-slate-50 p-1.5 rounded border border-slate-200 space-y-1 text-xs">
                        <div class="flex justify-between"><span class="text-[9px] text-slate-500 font-bold uppercase">ব্যক্তিগত মোবাইল:</span><span class="font-mono font-black text-slate-900 text-xs sm:text-sm">${escapeHtml(
                          s.mobile
                        )}</span></div>
                        <div class="flex justify-between"><span class="text-[9px] text-slate-500 font-bold uppercase">প্রধান শিক্ষকের মোবাইল:</span><span class="font-mono font-black text-amber-900 text-xs sm:text-sm">${escapeHtml(
                          headMobile
                        )}</span></div>
                        <div class="flex justify-between"><span class="text-[9px] text-slate-500 font-bold uppercase">এনআইডি নম্বর (মাস্কড):</span><span class="font-mono font-bold text-slate-700 text-xs">${maskedNid}</span></div>
                      </div>
                      <div class="pt-1 border-t border-slate-200 text-[9px] text-slate-600 leading-tight">
                        ${escapeHtml(
                          idConfig.cardReturnInstructionBn || `কার্ডটি পাওয়া গেলে ${data.profile.nameBn}, ডাকঘর: চৌকুড়ী, নাঙ্গলকোট, কুমিল্লা-তে প্রেরণের অনুরোধ করা হলো।`
                        )}
                      </div>
                      <div class="flex items-end justify-between pt-1 border-t border-slate-200 text-xs">
                        <span class="text-[9.5px] text-emerald-800 font-mono font-bold">ইস্যু: ${escapeHtml(idConfig.issueDateBn || '০৭-০৪-২০২৬')}</span>
                        <div class="text-center">
                          <div class="w-20 border-b border-emerald-900 border-dotted mb-0.5"></div>
                          <span class="text-[10px] text-emerald-950 font-black block">${escapeHtml(idConfig.issuingAuthorityTitleBn || 'ভারপ্রাপ্ত প্রধান শিক্ষক')}</span>
                          <span class="text-[8.5px] text-slate-500">${escapeHtml(data.profile.nameBn)}</span>
                        </div>
                      </div>
                    </div>
                    <div class="bg-slate-100 py-1 px-3 text-center text-[9px] font-bold text-slate-600 border-t border-slate-200">
                      মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর (DSHE) সার্কুলার মোতাবেক প্রস্তুতকৃত
                    </div>
                  </div>
                </div>
              </div>
              <div class="w-full max-w-[320px] mt-3">
                <button onclick="window.print()" class="w-full py-2 px-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer">
                  🖨️ আইডি কার্ড প্রিন্ট (PDF)
                </button>
              </div>
            </div>`;
            })
            .join('')}
        </div>
      </section>

      <!-- Former Teachers Modal in Static Export -->
      <div id="former-teachers-modal" class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto hidden" onclick="if(event.target===this)this.classList.add('hidden')">
        <div class="bg-white rounded-3xl max-w-4xl w-full p-4 sm:p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto my-auto">
          <div class="flex items-center justify-between border-b pb-4">
            <h3 class="text-xl font-bold text-slate-900">🎓 সাবেক ও অবসরপ্রাপ্ত শিক্ষকগণের তালিকা</h3>
            <button onclick="document.getElementById('former-teachers-modal').classList.add('hidden')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-600 hover:text-white text-slate-700 text-xs font-bold transition-colors cursor-pointer">✕ বন্ধ করুন</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${formerList
              .map(
                (t) => `
              <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div class="flex justify-between items-start">
                  <div>
                    <h4 class="font-bold text-slate-900 text-base">${escapeHtml(t.nameBn)}</h4>
                    <p class="text-xs text-emerald-800 font-semibold">${escapeHtml(
                      t.designationBn
                    )}</p>
                    <p class="text-xs text-slate-500">বিষয়: ${escapeHtml(t.subjectBn)}</p>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">${escapeHtml(
                    t.statusBn
                  )}</span>
                </div>
                <div class="text-xs text-slate-600 font-mono">কার্যকাল: ${escapeHtml(
                  t.tenureBn
                )}</div>
                ${
                  t.memoryNoteBn
                    ? `<p class="text-[11px] text-slate-600 italic bg-white p-2.5 rounded-xl border border-slate-100">"${escapeHtml(
                        t.memoryNoteBn
                      )}"</p>`
                    : ''
                }
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>`;
    }

    if (route === '/committee/') {
      const committeeList = data.committee || [];
      const firstMember = committeeList[0];
      const committeeTypeBn = firstMember?.type ? `${firstMember.type} কমিটি` : 'এডহক কমিটি';
      const approvalDate = firstMember?.approvalDate || '০৪/০৬/২০২৬';
      const expireDate = firstMember?.expireDate || '০৩/১২/২০২৬';
      const totalMembers = committeeList.length;
      const femaleCount = committeeList.filter((m) => m.gender === 'female').length;
      const estYearBn = toBanglaDigits((data.profile.estDate || '1993').split('-')[0]);
      const presidentMember =
        committeeList.find((m) => m.sl === 1 || (m.roleBn && m.roleBn.includes('সভাপতি'))) ||
        committeeList[0];
      const secretaryMember =
        committeeList.find((m) => m.sl === 2 || (m.roleBn && m.roleBn.includes('সদস্য সচিব'))) ||
        committeeList[1];

      const cardVectorSvg = (strokeHex: string, accentHex: string) => `
      <svg class="absolute inset-0 w-full h-full pointer-events-none select-none" viewBox="0 0 400 480" fill="none" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <g opacity="0.08">
          <circle cx="200" cy="110" r="95" stroke="${strokeHex}" stroke-width="1.5" stroke-dasharray="4 4" />
          <circle cx="200" cy="110" r="78" stroke="${accentHex}" stroke-width="1" />
          <path d="M200 10 L230 80 L300 110 L230 140 L200 210 L170 140 L100 110 L170 80 Z" stroke="${strokeHex}" stroke-width="1.2" />
          <path d="M0 0 Q200 90 400 0" stroke="${strokeHex}" stroke-width="2" />
        </g>
        <g opacity="0.12" stroke="${strokeHex}" stroke-width="1.5">
          <path d="M16 40 V16 H40" /><path d="M384 40 V16 H360" /><path d="M16 440 V464 H40" /><path d="M384 440 V464 H360" />
        </g>
      </svg>`;

      return `
      <!-- 1. Hero Banner -->
      <section class="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-950 to-emerald-900 text-white pt-8 pb-12 border-b-4 border-amber-500">
        <div class="relative max-w-7xl mx-auto px-4">
          <div class="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10 mb-6 text-xs">
            <div class="flex items-center gap-2 text-emerald-200">
              <a href="${resolveRouteHref('/', isRoot)}" class="hover:text-amber-300">প্রচ্ছদ</a>
              <span>/</span>
              <span class="text-white font-semibold">পরিচালনা পর্ষদ</span>
            </div>
            <div class="flex items-center gap-2.5">
              <button onclick="window.print()" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-medium cursor-pointer">🖨️ তালিকা প্রিন্ট</button>
              <a href="${resolveRouteHref('/former-committee/', isRoot)}" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold">সাবেক পরিচালনা পর্ষদ →</a>
            </div>
          </div>
          <div class="rounded-2xl bg-slate-900/75 border border-white/15 p-6 md:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-8 space-y-3">
              <p class="text-xs font-bold uppercase tracking-widest text-amber-400">ব্যানবেইস অনুমোদিত গভর্ন্যান্স</p>
              <h1 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-tight">সুশাসন ও মেধার সমন্বয়ে ${escapeHtml(data.profile.nameBn)} পরিচালনা পর্ষদ</h1>
              <p class="text-slate-300 text-sm md:text-base leading-relaxed">ব্যানবেইস নীতিমালা ও শিক্ষা বোর্ডের নিয়মানুযায়ী নিয়মিত সভা ও সম্পূর্ণ স্বচ্ছতার সাথে পরিচালিত হচ্ছে প্রতিষ্ঠান।</p>
            </div>
            <div class="lg:col-span-4 bg-emerald-950/60 border border-emerald-500/25 rounded-xl p-4 text-xs space-y-2.5">
              <div class="flex justify-between border-b border-white/10 pb-2"><span class="text-emerald-200">কমিটির ধরন</span><span class="font-bold text-amber-300">${escapeHtml(committeeTypeBn)}</span></div>
              <div class="flex justify-between border-b border-white/10 pb-2"><span class="text-emerald-200">মেয়াদকাল</span><span class="font-mono text-white">${escapeHtml(approvalDate)} – ${escapeHtml(expireDate)}</span></div>
              <div class="flex justify-between border-b border-white/10 pb-2"><span class="text-emerald-200">মোট সদস্য</span><span class="font-bold text-white">${toBanglaDigits(totalMembers)} জন (${toBanglaDigits(femaleCount)} জন নারী)</span></div>
              <div class="flex justify-between"><span class="text-emerald-200">ইআইআইএন ও কোড</span><span class="font-mono font-bold text-emerald-300">${toBanglaDigits(data.profile.eiin)} / ${toBanglaDigits(data.profile.schoolCode)}</span></div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Executive Leadership (President & Member Secretary) -->
      <section class="py-12 md:py-16 bg-gradient-to-b from-white to-slate-100/80 border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4">
          <div class="text-center max-w-2xl mx-auto mb-10">
            <p class="text-xs font-bold uppercase tracking-widest text-emerald-800">শীর্ষ নেতৃত্ব · পরিচালনা পর্ষদ</p>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">সভাপতি ও সদস্য সচিব</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            ${[
              { member: presidentMember, isGold: true, fallbackRel: chairmanPhotoRel },
              { member: secretaryMember, isGold: false, fallbackRel: headPhotoRel }
            ]
              .map(({ member, isGold, fallbackRel }) => {
                if (!member) return '';
                const imgSrc = resolveRelPath(committeePhotoMap[member.id] || fallbackRel, isRoot);
                return `
              <div class="relative rounded-3xl bg-white border ${isGold ? 'border-amber-300/90' : 'border-emerald-300/90'} p-6 sm:p-8 shadow-md flex flex-col items-center text-center justify-between overflow-hidden">
                ${cardVectorSvg(isGold ? '#d97706' : '#047857', isGold ? '#f59e0b' : '#10b981')}
                <div class="absolute top-0 inset-x-0 h-2 ${isGold ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600' : 'bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-900'}"></div>
                <div class="relative z-10 w-full flex flex-col items-center">
                  <div class="relative mb-5">
                    <div class="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl p-1.5 shadow-lg ${isGold ? 'bg-gradient-to-tr from-amber-600 via-amber-300 to-emerald-800' : 'bg-gradient-to-tr from-emerald-900 via-emerald-500 to-amber-400'}">
                      <div class="w-full h-full rounded-[20px] p-1 bg-white overflow-hidden">
                        <img src="${imgSrc}" alt="${escapeHtml(member.nameBn)}" class="w-full h-full rounded-2xl object-cover" />
                      </div>
                    </div>
                  </div>
                  <p class="text-xs sm:text-sm font-bold uppercase ${isGold ? 'text-amber-800' : 'text-emerald-800'}">${escapeHtml(member.roleBn)}</p>
                  <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">${escapeHtml(member.nameBn)}</h3>
                  <p class="text-sm sm:text-base text-slate-600 font-medium mt-1.5">${escapeHtml(member.occupationBn || '')}${member.qualificationBn ? ` · ${escapeHtml(member.qualificationBn)}` : ''}</p>
                </div>
              </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- 3. All Committee Members (Mobile Horizontal List + Desktop Minimal Large-Photo Grid) -->
      <section class="py-12 md:py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4">
          <div class="mb-8 pb-4 border-b border-slate-200">
            <p class="text-xs font-bold uppercase tracking-wider text-emerald-800">ব্যানবেইস তালিকাভুক্ত পর্ষদ</p>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">পরিচালনা পর্ষদের সম্মানিত সদস্যবৃন্দ (${toBanglaDigits(totalMembers)} জন)</h2>
          </div>

          <!-- Mobile Horizontal List View (sm:hidden) -->
          <div class="sm:hidden space-y-3">
            ${committeeList
              .map((m) => {
                const isPres = m.sl === 1 || (m.roleBn && m.roleBn.includes('সভাপতি'));
                const isSec = m.sl === 2 || (m.roleBn && m.roleBn.includes('সদস্য সচিব'));
                const mImg = resolveRelPath(
                  committeePhotoMap[m.id] || (isPres ? chairmanPhotoRel : isSec ? headPhotoRel : logoRel),
                  isRoot
                );
                return `
              <div class="relative bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-xs flex items-center gap-3.5 overflow-hidden">
                <div class="w-1.5 self-stretch rounded-full shrink-0 ${isPres ? 'bg-amber-500' : 'bg-emerald-700'}"></div>
                <div class="w-20 h-20 rounded-2xl p-0.5 shadow-sm shrink-0 ${isPres ? 'bg-gradient-to-tr from-amber-500 to-emerald-700' : 'bg-gradient-to-tr from-emerald-800 to-amber-400'}">
                  <img src="${mImg}" alt="${escapeHtml(m.nameBn)}" class="w-full h-full rounded-[14px] object-cover bg-white border border-white" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-[11px] font-bold ${isPres ? 'text-amber-700' : 'text-emerald-800'} truncate">${escapeHtml(m.roleBn)}</p>
                  <h3 class="text-lg font-extrabold text-slate-900 leading-snug truncate">${escapeHtml(m.nameBn)}</h3>
                  <p class="text-xs text-slate-500 truncate mt-0.5">${escapeHtml(m.occupationBn || 'পরিচালনা পর্ষদ সদস্য')}</p>
                </div>
              </div>`;
              })
              .join('')}
          </div>

          <!-- Desktop Minimal Large-Photo Portrait Cards (hidden sm:grid) -->
          <div class="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            ${committeeList
              .map((m) => {
                const isPres = m.sl === 1 || (m.roleBn && m.roleBn.includes('সভাপতি'));
                const isSec = m.sl === 2 || (m.roleBn && m.roleBn.includes('সদস্য সচিব'));
                const mImg = resolveRelPath(
                  committeePhotoMap[m.id] || (isPres ? chairmanPhotoRel : isSec ? headPhotoRel : logoRel),
                  isRoot
                );
                return `
              <div class="relative bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500/80 p-6 shadow-xs hover:shadow-xl transition-all flex flex-col items-center text-center justify-between overflow-hidden">
                ${cardVectorSvg(isPres ? '#d97706' : '#047857', isPres ? '#f59e0b' : '#10b981')}
                <div class="absolute top-0 inset-x-0 h-1.5 ${isPres ? 'bg-gradient-to-r from-amber-500 to-amber-300' : 'bg-gradient-to-r from-emerald-800 to-emerald-500'}"></div>
                <div class="relative z-10 w-full flex flex-col items-center pt-2">
                  <div class="w-32 h-32 md:w-36 md:h-36 rounded-3xl p-1 shadow-md mb-4 ${isPres ? 'bg-gradient-to-tr from-amber-500 via-amber-300 to-emerald-700' : 'bg-gradient-to-tr from-emerald-800 via-emerald-500 to-amber-400'}">
                    <div class="w-full h-full rounded-[20px] p-1 bg-white overflow-hidden">
                      <img src="${mImg}" alt="${escapeHtml(m.nameBn)}" class="w-full h-full rounded-2xl object-cover" />
                    </div>
                  </div>
                  <p class="text-xs font-bold ${isPres ? 'text-amber-700' : 'text-emerald-800'}">${escapeHtml(m.roleBn)}</p>
                  <h3 class="text-xl md:text-2xl font-extrabold text-slate-900 mt-1 leading-snug">${escapeHtml(m.nameBn)}</h3>
                  <p class="text-xs md:text-sm text-slate-500 mt-1">${escapeHtml(m.occupationBn || 'পরিচালনা পর্ষদ সদস্য')}</p>
                </div>
              </div>`;
              })
              .join('')}
          </div>

          <div class="mt-10 p-6 bg-gradient-to-r from-emerald-950 to-slate-900 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 class="font-bold text-lg text-amber-300">সাবেক পরিচালনা পর্ষদ ও সভাপতিবৃন্দের তালিকা</h3>
              <p class="text-xs text-slate-300 mt-1">${estYearBn} সালে প্রতিষ্ঠার পর থেকে দায়িত্ব পালনকারী সাবেক সম্মানিত সভাপতি ও সদস্যবৃন্দের ছবিসহ তালিকা দেখুন।</p>
            </div>
            <a href="${resolveRouteHref('/former-committee/', isRoot)}" class="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shrink-0">সাবেক পরিচালনা পর্ষদ দেখুন →</a>
          </div>
        </div>
      </section>`;
    }

    if (route === '/former-committee/') {
      const formerList = data.formerCommittee || [];
      const formerChairmen = formerList.filter((m) => m.category === 'chairman');
      const formerMembers = formerList.filter((m) => m.category === 'member');
      const estYearBn = toBanglaDigits((data.profile.estDate || '1993').split('-')[0]);

      const renderFormerRow = (m: typeof formerList[0], idx: number) => {
        const fcImg = resolveRelPath(formerCommitteePhotoMap[m.id] || logoRel, isRoot);
        const isChairman = m.category === 'chairman';
        return `
        <div class="relative bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 overflow-hidden">
          <div class="hidden sm:block w-1.5 self-stretch rounded-full shrink-0 ${isChairman ? 'bg-amber-500' : 'bg-emerald-700'}"></div>
          <div class="flex items-center gap-4 w-full sm:w-auto">
            <div class="relative shrink-0">
              <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-1 shadow-sm ${isChairman ? 'bg-gradient-to-tr from-amber-500 via-amber-300 to-emerald-800' : 'bg-gradient-to-tr from-emerald-800 via-emerald-500 to-amber-400'}">
                <img src="${fcImg}" alt="${escapeHtml(m.nameBn)}" class="w-full h-full rounded-[14px] object-cover bg-white border border-white" />
              </div>
              <span class="absolute -bottom-1.5 -right-1.5 bg-slate-900 text-amber-400 font-bold text-[10px] px-2 py-0.5 rounded-md shadow">#${toBanglaDigits(idx + 1)}</span>
            </div>
            <div class="sm:hidden flex-1 min-w-0">
              <p class="text-xs font-bold text-emerald-800">${escapeHtml(m.roleBn)} · <span class="font-mono text-amber-700">${escapeHtml(m.tenureBn)}</span></p>
              <h3 class="text-xl font-extrabold text-slate-900 leading-snug mt-0.5">${escapeHtml(m.nameBn)}</h3>
              ${m.occupationBn ? `<p class="text-xs text-slate-500 mt-0.5">${escapeHtml(m.occupationBn)}</p>` : ''}
            </div>
          </div>
          <div class="flex-1 min-w-0 space-y-1.5">
            <div class="hidden sm:flex items-center justify-between gap-4">
              <div>
                <p class="text-xs font-bold text-emerald-800">${escapeHtml(m.roleBn)}${m.statusBn ? ` · ${escapeHtml(m.statusBn)}` : ''}</p>
                <h3 class="text-xl md:text-2xl font-extrabold text-slate-900 leading-snug mt-0.5">${escapeHtml(m.nameBn)}</h3>
              </div>
              <div class="text-right shrink-0">
                <span class="text-xs text-slate-400 block">কার্যকাল</span>
                <span class="text-base font-bold font-mono text-emerald-900">${escapeHtml(m.tenureBn)}</span>
              </div>
            </div>
            ${m.occupationBn ? `<p class="hidden sm:block text-xs text-slate-500">${escapeHtml(m.occupationBn)}${m.qualificationBn ? ` · ${escapeHtml(m.qualificationBn)}` : ''}</p>` : ''}
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1 border-t border-slate-100">${escapeHtml(m.contributionBn)}</p>
          </div>
        </div>`;
      };

      return `
      <section class="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white py-10 border-b-4 border-amber-500">
        <div class="relative max-w-7xl mx-auto px-4">
          <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10 mb-6 text-xs text-emerald-200">
            <div class="flex items-center gap-2">
              <a href="${resolveRouteHref('/', isRoot)}" class="hover:text-amber-300">প্রচ্ছদ</a>
              <span>/</span>
              <a href="${resolveRouteHref('/committee/', isRoot)}" class="hover:text-amber-300">পরিচালনা পর্ষদ</a>
              <span>/</span>
              <span class="text-amber-400 font-bold">সাবেক পরিচালনা পর্ষদ</span>
            </div>
            <div class="flex items-center gap-2.5">
              <button onclick="window.print()" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 cursor-pointer">🖨️ তালিকা প্রিন্ট</button>
              <a href="${resolveRouteHref('/committee/', isRoot)}" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold">← বর্তমান কমিটি</a>
            </div>
          </div>
          <div class="max-w-3xl space-y-2">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-400">ঐতিহাসিক স্মরণিকা ও নেতৃত্ব (${estYearBn}–বর্তমান)</p>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-white leading-tight">সাবেক সভাপতি ও পরিচালনা পর্ষদ সদস্যবৃন্দ</h1>
            <p class="text-slate-300 text-xs sm:text-sm leading-relaxed">${estYearBn} সালে প্রতিষ্ঠার পর থেকে ${escapeHtml(data.profile.nameBn)}-এর শিক্ষা বিস্তার ও অবকাঠামো বিনির্মাণে যেসকল শ্রদ্ধেয় ব্যক্তিত্ব ঐতিহাসিক ভূমিকা রেখেছেন তাঁদের ছবিসহ তালিকা।</p>
          </div>
        </div>
      </section>

      <section class="max-w-5xl mx-auto px-4 py-10 space-y-10">
        <div class="space-y-4">
          <h3 class="text-xl font-extrabold text-slate-900 border-b border-slate-200 pb-2">সাবেক সভাপতিবৃন্দ (${toBanglaDigits(formerChairmen.length)} জন)</h3>
          <div class="space-y-4">
            ${formerChairmen.map((m, idx) => renderFormerRow(m, idx)).join('')}
          </div>
        </div>

        <div class="space-y-4 pt-4">
          <h3 class="text-xl font-extrabold text-slate-900 border-b border-slate-200 pb-2">সাবেক পরিচালনা পর্ষদ সদস্যবৃন্দ (${toBanglaDigits(formerMembers.length)} জন)</h3>
          <div class="space-y-4">
            ${formerMembers.map((m, idx) => renderFormerRow(m, idx)).join('')}
          </div>
        </div>
      </section>`;
    }

    if (route === '/students/') {
      const stats = data.studentStats || [];
      const total = stats.reduce((a, b) => a + (Number(b.totalStudents) || 0), 0);
      const girls = stats.reduce((a, b) => a + (Number(b.femaleStudents) || 0), 0);
      const boys = Math.max(0, total - girls);
      const femalePct = total > 0 ? Math.round((girls / total) * 100) : 0;
      const totalStipend = stats.reduce((a, b) => a + (Number(b.stipendTotal) || 0), 0);
      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-4 py-10 space-y-8">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <span class="text-xs font-medium text-slate-500">মোট শিক্ষার্থী</span>
            <div class="text-3xl font-extrabold text-emerald-950 mt-1">${toBanglaDigits(total)} জন</div>
            <p class="text-xs text-slate-500 mt-1">৬ষ্ঠ হতে ১০ম শ্রেণি পর্যন্ত</p>
          </div>
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <span class="text-xs font-medium text-slate-500">ছাত্র ও ছাত্রী অনুপাত</span>
            <div class="text-2xl font-extrabold text-slate-900 mt-1">ছাত্রী: ${toBanglaDigits(girls)} (${toBanglaDigits(
        femalePct
      )}%)</div>
            <div class="w-full bg-slate-200 rounded-full h-2 mt-2 overflow-hidden flex">
              <div style="width: ${femalePct}%" class="bg-emerald-600 h-full"></div>
              <div style="width: ${100 - femalePct}%" class="bg-blue-600 h-full"></div>
            </div>
            <div class="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>ছাত্রী ${toBanglaDigits(girls)} জন</span>
              <span>ছাত্র ${toBanglaDigits(boys)} জন</span>
            </div>
          </div>
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <span class="text-xs font-medium text-slate-500">উপবৃত্তি ও বিশেষ সহায়তা</span>
            <div class="text-3xl font-extrabold text-amber-600 mt-1">${toBanglaDigits(totalStipend)} জন</div>
            <p class="text-xs text-slate-500 mt-1">ব্যানবেইস জরিপ প্রতিবেদন অনুযায়ী</p>
          </div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-emerald-900 text-white uppercase font-semibold">
                <tr>
                  <th class="py-3 px-4">শ্রেণি</th>
                  <th class="py-3 px-4 text-center">মোট শিক্ষার্থী</th>
                  <th class="py-3 px-4 text-center">ছাত্রী সংখ্যা</th>
                  <th class="py-3 px-4 text-center">মানবিক</th>
                  <th class="py-3 px-4 text-center">ব্যবসায় শিক্ষা</th>
                  <th class="py-3 px-4 text-center">বিজ্ঞান</th>
                  <th class="py-3 px-4 text-center">উপবৃত্তি</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${stats
                  .map(
                    (r) => `
                  <tr>
                    <td class="py-3 px-4 font-bold text-slate-900">${escapeHtml(r.gradeBn)}</td>
                    <td class="py-3 px-4 text-center font-mono font-bold text-emerald-900">${toBanglaDigits(
                      r.totalStudents
                    )}</td>
                    <td class="py-3 px-4 text-center font-mono text-emerald-700">${toBanglaDigits(
                      r.femaleStudents
                    )}</td>
                    <td class="py-3 px-4 text-center font-mono">${
                      r.humanities != null ? toBanglaDigits(r.humanities) : '—'
                    }</td>
                    <td class="py-3 px-4 text-center font-mono">${
                      r.business != null ? toBanglaDigits(r.business) : '—'
                    }</td>
                    <td class="py-3 px-4 text-center font-mono">${
                      r.science != null ? toBanglaDigits(r.science) : '—'
                    }</td>
                    <td class="py-3 px-4 text-center font-mono font-bold text-amber-700">${toBanglaDigits(
                      r.stipendTotal
                    )}</td>
                  </tr>`
                  )
                  .join('')}
                <tr class="bg-emerald-50 font-bold">
                  <td class="py-3 px-4">সর্বমোট</td>
                  <td class="py-3 px-4 text-center font-mono">${toBanglaDigits(total)}</td>
                  <td class="py-3 px-4 text-center font-mono">${toBanglaDigits(girls)}</td>
                  <td colspan="4" class="py-3 px-4 text-right text-emerald-900">ব্যানবেইস জরিপ প্রতিবেদন অনুযায়ী</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>`;
    }

    if (route === '/meritorious/') {
      const meritoriousList = data.meritoriousStudents || [];
      const boardResults = sortBoardResultsDescending(data.boardResults || []);
      const totalGpa5 = boardResults.reduce((acc, r) => acc + (Number(r.gpa5Count) || 0), 0);
      const totalPassed = boardResults.reduce((acc, r) => acc + (Number(r.passed) || 0), 0);
      const latestResult = boardResults[0];
      const uniqueYears = Array.from(new Set(meritoriousList.map((s) => s.passingYearBn).filter(Boolean)));

      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-8 md:space-y-10">
        <!-- Highlights & Board KPI Strip -->
        <div class="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 rounded-3xl p-5 sm:p-8 text-white relative overflow-hidden border border-emerald-800/40 shadow-md">
          <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="space-y-2 max-w-2xl">
              <span class="inline-block bg-amber-400/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-300/30">🏆 একাডেমিক সাফল্য ও মেধার স্বীকৃতি</span>
              <h3 class="text-2xl sm:text-3xl font-extrabold">সকল কৃতি শিক্ষার্থীদের তালিকা</h3>
              <p class="text-xs sm:text-sm text-slate-300">${escapeHtml(data.profile.nameBn)}-এর এসএসসি ও পাবলিক পরীক্ষায় জিপিএ ৫.০০, মেধাবৃত্তি এবং সহশিক্ষা কার্যক্রমে কৃতিত্ব অর্জনকারী কৃতি শিক্ষার্থীদের পূর্ণাঙ্গ তালিকা (সর্বশেষ যোগ করা ক্রমানুসারে)।</p>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 shrink-0 text-center">
              <div class="bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/15">
                <span class="block text-amber-300 font-extrabold text-lg sm:text-2xl">${toBanglaDigits(meritoriousList.length)} জন</span>
                <span class="text-[11px] text-slate-300">কৃতি শিক্ষার্থী</span>
              </div>
              <div class="bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/15">
                <span class="block text-emerald-300 font-extrabold text-lg sm:text-2xl">${toBanglaDigits(totalGpa5)} জন</span>
                <span class="text-[11px] text-slate-300">মোট জিপিএ ৫.০০</span>
              </div>
              <div class="bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/15">
                <span class="block text-white font-extrabold text-lg sm:text-2xl">${latestResult && latestResult.passRateBn ? escapeHtml(latestResult.passRateBn) : '—'}</span>
                <span class="text-[11px] text-slate-300">সর্বশেষ পাসের হার</span>
              </div>
              <div class="bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/15">
                <span class="block text-emerald-200 font-extrabold text-lg sm:text-2xl">${toBanglaDigits(totalPassed)} জন</span>
                <span class="text-[11px] text-slate-300">মোট উত্তীর্ণ</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Year Filter & Search Bar -->
        <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-xs font-bold text-slate-500 mr-1">পাশের সন:</span>
            <button data-merit-year-btn="all" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-colors bg-emerald-900 text-white shadow-2xs cursor-pointer">সকল সন (${toBanglaDigits(meritoriousList.length)})</button>
            ${uniqueYears.map((yr) => `<button data-merit-year-btn="${escapeHtml(yr)}" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-colors bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer">${escapeHtml(yr)}</button>`).join('')}
          </div>
          <div class="w-full md:w-64">
            <input id="merit-search-input" type="text" placeholder="শিক্ষার্থীর নাম বা কলেজ দিয়ে খুঁজুন..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs" />
          </div>
        </div>

        <!-- Desktop 4-Column Grid -->
        <div class="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          ${meritoriousList.map((st, idx) => {
            const stImg = resolveRelPath(meritoriousPhotoMap[st.id] || logoRel, isRoot);
            const searchStr = `${st.nameBn} ${st.nameEn || ''} ${st.groupBn} ${st.passingYearBn} ${st.currentInstitutionBn || ''} ${st.achievementBn}`;
            return `
            <div data-merit-item-year="${escapeHtml(st.passingYearBn)}" data-merit-search="${escapeHtml(searchStr)}" data-merit-card="1" data-merit-photo="${stImg}" data-merit-name="${escapeHtml(st.nameBn)}" data-merit-gpa="${escapeHtml(st.gpaBn)}" data-merit-exam="${escapeHtml(st.examNameBn)}" data-merit-year="${escapeHtml(st.passingYearBn)}" data-merit-group="${escapeHtml(st.groupBn)}" data-merit-inst="${escapeHtml(st.currentInstitutionBn || '')}" data-merit-achv="${escapeHtml(st.achievementBn)}" class="bg-white rounded-2xl border border-amber-200/80 hover:border-amber-400 shadow-xs hover:shadow-md transition-all p-4 lg:p-5 flex flex-col justify-between group relative overflow-hidden cursor-pointer">
              <div class="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-200/20 to-transparent rounded-bl-full pointer-events-none"></div>
              <div>
                <div class="flex items-center justify-between gap-1.5 mb-3.5">
                  <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold truncate">★ ${escapeHtml(st.gpaBn)}</span>
                  <span class="text-[10.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full shrink-0">${escapeHtml(st.passingYearBn)}</span>
                </div>
                <div class="relative w-24 h-24 mx-auto mb-3.5">
                  <div class="w-full h-full rounded-2xl overflow-hidden ring-4 ring-amber-400/40 shadow-sm bg-slate-100 p-0.5">
                    <img src="${stImg}" alt="${escapeHtml(st.nameBn)}" class="w-full h-full object-cover rounded-[14px]" />
                  </div>
                  <div class="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-white flex items-center justify-center shadow-xs border-2 border-white text-[10px] font-extrabold">${toBanglaDigits(idx + 1)}</div>
                </div>
                <div class="text-center space-y-1">
                  <h4 class="font-bold text-sm lg:text-base text-slate-900 line-clamp-1">${escapeHtml(st.nameBn)}</h4>
                  <div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10.5px] font-semibold">
                    <span>📖 ${escapeHtml(st.groupBn)}</span>
                  </div>
                  <p class="text-[11.5px] text-slate-600 line-clamp-2 leading-relaxed mt-1.5 text-center font-normal px-0.5">${escapeHtml(st.achievementBn)}</p>
                </div>
              </div>
              <div class="mt-3.5 pt-2.5 border-t border-slate-100 text-center">
                ${st.currentInstitutionBn ? `<span class="text-[11px] text-emerald-900 font-semibold truncate block">🏛️ ${escapeHtml(st.currentInstitutionBn)}</span>` : `<span class="text-[11px] text-amber-800 font-semibold">${escapeHtml(st.examNameBn)} · ${escapeHtml(st.passingYearBn)}</span>`}
              </div>
            </div>`;
          }).join('')}
        </div>

        <!-- Mobile Smart List View with Large Student Photos -->
        <div class="md:hidden flex flex-col gap-2.5">
          ${meritoriousList.map((st, idx) => {
            const stImg = resolveRelPath(meritoriousPhotoMap[st.id] || logoRel, isRoot);
            const searchStr = `${st.nameBn} ${st.nameEn || ''} ${st.groupBn} ${st.passingYearBn} ${st.currentInstitutionBn || ''} ${st.achievementBn}`;
            return `
            <div data-merit-item-year="${escapeHtml(st.passingYearBn)}" data-merit-search="${escapeHtml(searchStr)}" data-merit-card="1" data-merit-photo="${stImg}" data-merit-name="${escapeHtml(st.nameBn)}" data-merit-gpa="${escapeHtml(st.gpaBn)}" data-merit-exam="${escapeHtml(st.examNameBn)}" data-merit-year="${escapeHtml(st.passingYearBn)}" data-merit-group="${escapeHtml(st.groupBn)}" data-merit-inst="${escapeHtml(st.currentInstitutionBn || '')}" data-merit-achv="${escapeHtml(st.achievementBn)}" class="bg-white rounded-2xl border border-amber-200/85 shadow-2xs p-2.5 flex items-center gap-3.5 relative overflow-hidden cursor-pointer">
              <div class="relative w-20 h-20 shrink-0">
                <div class="w-full h-full rounded-2xl overflow-hidden ring-2 ring-amber-400/60 bg-slate-100 p-0.5 shadow-2xs">
                  <img src="${stImg}" alt="${escapeHtml(st.nameBn)}" class="w-full h-full object-cover rounded-[13px]" />
                </div>
                <span class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-white text-[10px] font-extrabold flex items-center justify-center shadow-2xs border-2 border-white">${toBanglaDigits(idx + 1)}</span>
              </div>
              <div class="min-w-0 flex-1 py-0.5">
                <div class="flex items-center flex-wrap gap-1.5 mb-1">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10.5px] font-extrabold leading-none">★ ${escapeHtml(st.gpaBn)}</span>
                  <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[10px] font-bold leading-none">${escapeHtml(st.passingYearBn)}</span>
                  <span class="text-[10px] font-semibold text-slate-500 truncate">• ${escapeHtml(st.groupBn)}</span>
                </div>
                <h4 class="font-bold text-sm sm:text-base text-slate-900 truncate leading-snug">${escapeHtml(st.nameBn)}</h4>
                ${st.currentInstitutionBn ? `<div class="text-[11px] text-emerald-800 font-semibold truncate mt-0.5">🏛️ ${escapeHtml(st.currentInstitutionBn)}</div>` : `<p class="text-[11px] text-slate-600 truncate mt-0.5">${escapeHtml(st.achievementBn)}</p>`}
              </div>
              <div class="w-7 h-7 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200/60 text-xs font-bold">❯</div>
            </div>`;
          }).join('')}
        </div>

        ${boardResults.length > 0 ? `
        <!-- Board Exam Results Archive Table -->
        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div class="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gradient-to-r from-emerald-950 to-emerald-900 text-white">
            <div>
              <h3 class="font-bold text-base sm:text-lg">বোর্ড পরীক্ষার ফলাফল আর্কাইভ (SSC / দাখিল / সমমান)</h3>
              <p class="text-xs text-emerald-200">কুমিল্লা মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড এবং ব্যানবেইস রেকর্ড অনুযায়ী বিগত বছরসমূহের ফলাফল</p>
            </div>
            <span class="text-xs font-bold bg-amber-400 text-slate-950 px-3 py-1 rounded-full self-start sm:self-auto">মোট ${toBanglaDigits(boardResults.length)}টি শিক্ষাবর্ষ</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs sm:text-sm text-left">
              <thead class="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th class="py-3.5 px-4">পরীক্ষার সন</th>
                  <th class="py-3.5 px-4">পাবলিক পরীক্ষা</th>
                  <th class="py-3.5 px-4 text-center">মোট পরীক্ষার্থী</th>
                  <th class="py-3.5 px-4 text-center">মোট উত্তীর্ণ</th>
                  <th class="py-3.5 px-4 text-center">জিপিএ ৫.০০</th>
                  <th class="py-3.5 px-4 text-center">পাসের হার</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 font-mono">
                ${boardResults.map((r) => `
                  <tr class="hover:bg-emerald-50/40">
                    <td class="py-3.5 px-4 font-bold text-slate-900">${escapeHtml(r.yearBn)}</td>
                    <td class="py-3.5 px-4 font-sans font-semibold text-slate-700">${escapeHtml(r.examNameBn)}</td>
                    <td class="py-3.5 px-4 text-center text-slate-700">${toBanglaDigits(r.totalExaminees)} জন</td>
                    <td class="py-3.5 px-4 text-center font-bold text-emerald-800">${toBanglaDigits(r.passed)} জন</td>
                    <td class="py-3.5 px-4 text-center"><span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs">★ ${toBanglaDigits(r.gpa5Count)} জন</span></td>
                    <td class="py-3.5 px-4 text-center"><span class="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-extrabold text-xs">${escapeHtml(r.passRateBn)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>` : ''}
      </section>`;
    }

    if (route === '/academics/' || route.startsWith('/academic/')) {
      const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
      const subpages = portal.subpages?.length ? portal.subpages : DEFAULT_ACADEMIC_PORTAL_DATA.subpages;
      const overview = portal.overview || DEFAULT_ACADEMIC_PORTAL_DATA.overview;
      const classes = portal.classDepartments?.length ? portal.classDepartments : DEFAULT_ACADEMIC_PORTAL_DATA.classDepartments;
      const subjects = portal.curriculumSubjects?.length ? portal.curriculumSubjects : DEFAULT_ACADEMIC_PORTAL_DATA.curriculumSubjects;
      const syllabus = portal.syllabusItems?.length ? portal.syllabusItems : DEFAULT_ACADEMIC_PORTAL_DATA.syllabusItems;
      const classRoutine = portal.classRoutines?.length ? portal.classRoutines : DEFAULT_ACADEMIC_PORTAL_DATA.classRoutines;
      const examRoutine = portal.examRoutines?.length ? portal.examRoutines : DEFAULT_ACADEMIC_PORTAL_DATA.examRoutines;
      const gradingScale = portal.gradingScale?.length ? portal.gradingScale : DEFAULT_ACADEMIC_PORTAL_DATA.gradingScale;
      const resources = portal.learningResources?.length ? portal.learningResources : DEFAULT_ACADEMIC_PORTAL_DATA.learningResources;
      const uniform = portal.uniformPolicy || DEFAULT_ACADEMIC_PORTAL_DATA.uniformPolicy;
      const policyCards = portal.disciplinePolicies?.length ? portal.disciplinePolicies : DEFAULT_ACADEMIC_PORTAL_DATA.disciplinePolicies;
      const documents = portal.academicDocuments?.length ? portal.academicDocuments : DEFAULT_ACADEMIC_PORTAL_DATA.academicDocuments;

      const subNavLinksHtml = `
        <div class="bg-slate-950 border-b border-slate-800 px-4 py-2.5">
          <div class="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
            <a href="${resolveRouteHref('/academics/', isRoot)}" class="px-3 py-1.5 rounded-md font-bold whitespace-nowrap ${
              route === '/academics/' ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-white'
            }">মূল একাডেমিক হাব</a>
            ${subpages
              .map(
                (sub) => `
              <a href="${resolveRouteHref(sub.route, isRoot)}" class="px-3 py-1.5 rounded-md font-semibold whitespace-nowrap ${
                route === sub.route ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-900 text-slate-300 hover:text-white'
              }">${escapeHtml(sub.titleBn)}</a>`
              )
              .join('')}
          </div>
        </div>`;

      if (route === '/academics/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10 space-y-10">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700">একাডেমিক মেনু কাঠামো · ১২টি স্বতন্ত্র মডিউল</span>
            <h2 class="text-2xl font-extrabold text-slate-900 mt-0.5">একাডেমিক বিভাগসমূহের পূর্ণাঙ্গ ডিরেক্টরি (Academic Directory)</h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            ${subpages
              .map(
                (item) => `
              <a href="${resolveRouteHref(item.route, isRoot)}" class="bg-white p-5 rounded-xl border border-slate-200 hover:border-emerald-600 shadow-2xs flex flex-col justify-between">
                <div>
                  <span class="text-xs font-bold text-emerald-700">${escapeHtml(item.badgeBn)}</span>
                  <h3 class="text-base font-bold text-slate-900 mt-1">${escapeHtml(item.titleBn)}</h3>
                  <p class="text-[11px] font-semibold text-slate-400 mb-2">${escapeHtml(item.titleEn)}</p>
                  <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(item.shortDescBn)}</p>
                </div>
                <div class="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-emerald-700">ডেডিকেটেড পেইজ দেখুন →</div>
              </a>`
              )
              .join('')}
          </div>
        </section>`;
      }

      if (route === '/academic/overview/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10 space-y-8">
          <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <span class="text-xs font-bold text-emerald-700">${escapeHtml(overview.badgeBn)}</span>
            <h2 class="text-2xl font-extrabold text-slate-900">${escapeHtml(overview.headlineBn)}</h2>
            <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(overview.descriptionBn)}</p>
          </div>
        </section>`;
      }

      if (route === '/academic/classes/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10 space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${classes
              .map(
                (cls) => `
              <div class="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                <div class="flex justify-between items-center">
                  <h3 class="text-xl font-extrabold text-slate-900">${escapeHtml(cls.gradeBn)} (${escapeHtml(cls.gradeEn)})</h3>
                  <span class="px-3 py-1 rounded bg-emerald-50 text-emerald-800 text-xs font-bold">শিক্ষার্থী: ${escapeHtml(cls.enrolledBn)}</span>
                </div>
                <p class="text-xs text-slate-600">${escapeHtml(cls.keyFocusBn)}</p>
                <div class="text-xs text-slate-700"><strong>বিভাগ/শাখা:</strong> ${escapeHtml(cls.groupsBn.join(', '))} | <strong>কক্ষ:</strong> ${escapeHtml(cls.roomNoBn)}</div>
              </div>`
              )
              .join('')}
          </div>
        </section>`;
      }

      if (route === '/academic/curriculum/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10">
          <div class="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead><tr class="bg-slate-900 text-white"><th class="p-3.5">বিষয় কোড</th><th class="p-3.5">বিষয়ের নাম</th><th class="p-3.5">শ্রেণি/বিভাগ</th><th class="p-3.5">পূর্ণমান</th><th class="p-3.5">ব্যবহারিক</th></tr></thead>
              <tbody class="divide-y divide-slate-200">
                ${subjects
                  .map(
                    (s) => `<tr><td class="p-3.5 font-mono font-bold text-emerald-800">${escapeHtml(s.codeBn)}</td><td class="p-3.5 font-bold">${escapeHtml(s.nameBn)}</td><td class="p-3.5">${escapeHtml(s.gradesBn)}</td><td class="p-3.5">${escapeHtml(s.marksBn)}</td><td class="p-3.5">${escapeHtml(s.practicalBn)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>`;
      }

      if (route === '/academic/syllabus/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10 space-y-5">
          ${syllabus
            .map(
              (syl) => `
            <div class="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
              <div class="flex justify-between items-center border-b pb-2">
                <h3 class="font-bold text-lg text-slate-900">${escapeHtml(syl.gradeBn)} — ${escapeHtml(syl.subjectBn)}</h3>
                <span class="text-xs font-bold text-amber-800">${escapeHtml(syl.markDistributionBn)}</span>
              </div>
              <p class="text-xs text-slate-700"><strong>অর্ধবার্ষিক:</strong> ${escapeHtml(syl.halfYearlyChaptersBn)}</p>
              <p class="text-xs text-slate-700"><strong>বার্ষিক / নির্বাচনী:</strong> ${escapeHtml(syl.annualChaptersBn)}</p>
            </div>`
            )
            .join('')}
        </section>`;
      }

      if (route === '/academic/routine/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10">
          <div class="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead><tr class="bg-slate-900 text-white"><th class="p-3">শ্রেণি</th><th class="p-3">বার</th><th class="p-3">১ম</th><th class="p-3">২য়</th><th class="p-3">৩য়</th><th class="p-3">৪র্থ</th><th class="p-3">৫ম</th><th class="p-3">৬ষ্ঠ</th><th class="p-3">৭ম</th></tr></thead>
              <tbody class="divide-y divide-slate-200">
                ${classRoutine
                  .map(
                    (r) => `<tr><td class="p-3 font-bold text-emerald-800">${escapeHtml(r.gradeBn)}</td><td class="p-3 font-bold">${escapeHtml(r.dayBn)}</td><td class="p-3">${escapeHtml(r.p1)}</td><td class="p-3">${escapeHtml(r.p2)}</td><td class="p-3">${escapeHtml(r.p3)}</td><td class="p-3">${escapeHtml(r.p4)}</td><td class="p-3">${escapeHtml(r.p5)}</td><td class="p-3">${escapeHtml(r.p6)}</td><td class="p-3">${escapeHtml(r.p7)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>`;
      }

      if (route === '/academic/exam-routine/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10">
          <div class="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead><tr class="bg-slate-900 text-white"><th class="p-3.5">তারিখ ও বার</th><th class="p-3.5">সময়</th><th class="p-3.5">৬ষ্ঠ–৮ম শ্রেণি</th><th class="p-3.5">৯ম–১০ম শ্রেণি</th></tr></thead>
              <tbody class="divide-y divide-slate-200">
                ${examRoutine
                  .map(
                    (ex) => `<tr><td class="p-3.5 font-bold">${escapeHtml(ex.dateBn)} (${escapeHtml(ex.dayBn)})</td><td class="p-3.5 font-mono">${escapeHtml(ex.timeBn)}</td><td class="p-3.5">${escapeHtml(ex.juniorSubjectsBn)}</td><td class="p-3.5 font-bold">${escapeHtml(ex.seniorSubjectsBn)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>`;
      }

      if (route === '/academic/calendar/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            ${(data.academicCalendar || [])
              .map(
                (c) => `
              <div class="bg-white p-5 rounded-xl border border-slate-200">
                <h4 class="font-bold text-slate-900 text-sm mb-1">${escapeHtml(c.titleBn)}</h4>
                <div class="text-xs font-mono text-slate-600">শুরু: ${escapeHtml(c.startDate)} | শেষ: ${escapeHtml(c.endDate)}</div>
              </div>`
              )
              .join('')}
          </div>
        </section>`;
      }

      if (route === '/academic/assessment/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10">
          <div class="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead><tr class="bg-slate-900 text-white"><th class="p-3.5">নম্বর পরিসর</th><th class="p-3.5">লেটার গ্রেড</th><th class="p-3.5">জিপিএ (GPA)</th><th class="p-3.5">মন্তব্য</th></tr></thead>
              <tbody class="divide-y divide-slate-200">
                ${gradingScale
                  .map(
                    (g) => `<tr><td class="p-3.5 font-bold">${escapeHtml(g.rangeBn)}</td><td class="p-3.5 font-extrabold text-emerald-700">${escapeHtml(g.letterGrade)}</td><td class="p-3.5 font-mono font-bold">${escapeHtml(g.gpaBn)}</td><td class="p-3.5">${escapeHtml(g.remarksBn)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>`;
      }

      if (route === '/academic/results/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10">
          <div class="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead><tr class="bg-slate-900 text-white"><th class="p-3.5">পাশের সন</th><th class="p-3.5">পরীক্ষা</th><th class="p-3.5">পরীক্ষার্থী</th><th class="p-3.5">উত্তীর্ণ</th><th class="p-3.5">জিপিএ-৫</th><th class="p-3.5">পাসের হার</th></tr></thead>
              <tbody class="divide-y divide-slate-200">
                ${(data.boardResults || [])
                  .map(
                    (r) => `<tr><td class="p-3.5 font-bold">${escapeHtml(r.yearBn)}</td><td class="p-3.5">${escapeHtml(r.examNameBn)}</td><td class="p-3.5">${toBanglaDigits(r.totalExaminees)} জন</td><td class="p-3.5 font-bold text-emerald-700">${toBanglaDigits(r.passed)} জন</td><td class="p-3.5 font-bold text-amber-700">${toBanglaDigits(r.gpa5Count)} জন</td><td class="p-3.5 font-extrabold text-emerald-800">${escapeHtml(r.passRateBn)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>`;
      }

      if (route === '/academic/resources/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          ${resources
            .map(
              (res) => `
            <div class="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <span class="text-xs font-bold text-sky-700">${escapeHtml(res.categoryBn)} · ${escapeHtml(res.gradeBn)}</span>
              <h3 class="font-bold text-slate-900">${escapeHtml(res.titleBn)}</h3>
              <p class="text-xs text-slate-600">${escapeHtml(res.descriptionBn)}</p>
            </div>`
            )
            .join('')}
        </section>`;
      }

      if (route === '/academic/policies/') {
        return `
        ${breadcrumbHtml}
        ${subNavLinksHtml}
        <section class="max-w-7xl mx-auto px-4 py-10 space-y-6 text-xs sm:text-sm">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <h3 class="text-lg font-bold text-slate-900">${escapeHtml(uniform.boysTitleBn)}</h3>
              <ul class="list-disc pl-4 space-y-1 text-slate-600">
                ${uniform.boysRulesBn.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
              </ul>
            </div>
            <div class="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <h3 class="text-lg font-bold text-slate-900">${escapeHtml(uniform.girlsTitleBn)}</h3>
              <ul class="list-disc pl-4 space-y-1 text-slate-600">
                ${uniform.girlsRulesBn.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${policyCards
              .map(
                (pc) => `
              <div class="bg-white p-5 rounded-xl border border-slate-200 space-y-1.5">
                <h4 class="font-bold text-slate-900">${escapeHtml(pc.titleBn)}</h4>
                <p class="text-slate-600">${escapeHtml(pc.descriptionBn)}</p>
              </div>`
              )
              .join('')}
          </div>
        </section>`;
      }

      return `
      ${breadcrumbHtml}
      ${subNavLinksHtml}
      <section class="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-5">
        ${documents
          .map(
            (doc) => `
          <div class="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
            <span class="text-xs font-mono font-bold text-emerald-700">${escapeHtml(doc.fileCodeBn)}</span>
            <h3 class="font-bold text-slate-900">${escapeHtml(doc.titleBn)}</h3>
            <p class="text-xs text-slate-600">${escapeHtml(doc.summaryBn)}</p>
          </div>`
          )
          .join('')}
      </section>`;
    }

    if (route === '/notices/') {
      const sortedNotices = [...(data.notices || [])].sort(
        (a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)
      );
      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-4 py-10">
        <div class="flex flex-wrap gap-2 mb-6">
          <button data-notice-filter="all" class="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-900 text-white cursor-pointer">সকল নোটিশ (${toBanglaDigits(
            sortedNotices.length
          )})</button>
          <button data-notice-filter="admission" class="px-4 py-2 text-xs font-bold rounded-lg bg-white text-slate-700 border border-slate-200 cursor-pointer">ভর্তি বিজ্ঞপ্তি</button>
          <button data-notice-filter="exam" class="px-4 py-2 text-xs font-bold rounded-lg bg-white text-slate-700 border border-slate-200 cursor-pointer">পরীক্ষা ও ফলাফল</button>
          <button data-notice-filter="academic" class="px-4 py-2 text-xs font-bold rounded-lg bg-white text-slate-700 border border-slate-200 cursor-pointer">একাডেমিক</button>
          <button data-notice-filter="general" class="px-4 py-2 text-xs font-bold rounded-lg bg-white text-slate-700 border border-slate-200 cursor-pointer">সাধারণ</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${sortedNotices
            .map((n) => {
              const catBn = getNoticeCatLabelBn(n.category);
              const attachHref = noticeAttachmentMap[n.id]
                ? resolveRelPath(noticeAttachmentMap[n.id], isRoot)
                : (n as any).attachmentUrl || '';
              return `
            <div data-notice-cat="${n.category}" data-notice-title="${escapeHtml(
                n.titleBn
              )}" data-notice-date="${escapeHtml(n.date)}" data-notice-cat-label="${escapeHtml(
                catBn
              )}" data-notice-content="${escapeHtml(
                n.contentBn
              )}" data-notice-attachment="${escapeHtml(
                attachHref
              )}" class="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs cursor-pointer hover:border-emerald-600 transition-all">
              <div class="flex justify-between items-center text-xs text-slate-500 mb-2">
                <div class="flex items-center gap-1.5">
                  <span class="font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">${escapeHtml(
                    catBn
                  )}</span>
                  ${
                    n.isPinned
                      ? '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px]">📌 পিন করা</span>'
                      : ''
                  }
                  ${
                    attachHref
                      ? '<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">📎 সংযুক্তি</span>'
                      : ''
                  }
                </div>
                <span class="font-mono">${escapeHtml(n.date)}</span>
              </div>
              <h3 class="font-bold text-slate-900 text-base mb-2">${escapeHtml(n.titleBn)}</h3>
              <p class="text-xs text-slate-600 leading-relaxed line-clamp-3">${escapeHtml(
                n.contentBn
              )}</p>
            </div>`;
            })
            .join('')}
        </div>
      </section>`;
    }

    if (route === '/facilities/') {
      const infra = data.infrastructureConfig;
      const buildings = infra?.buildings || [
        {
          id: 'b-1',
          nameBn: 'ভবন-০১ (প্রধান একাডেমিক ও প্রশাসনিক ভবন)',
          typeBn: 'পাকা (RCC)',
          foundationBn: '৩ তলা ভিত',
          floorsBn: '১ তলা',
          roomsCountBn: '০৮টি কক্ষ',
          agencyBn: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)',
          conditionBn: 'উত্তম ও সচল'
        },
        {
          id: 'b-2',
          nameBn: 'ভবন-০২ (একাডেমিক ও ল্যাবরেটরি ভবন)',
          typeBn: 'পাকা (RCC)',
          foundationBn: '১ তলা ভিত',
          floorsBn: '১ তলা',
          roomsCountBn: '০৪টি কক্ষ',
          agencyBn: 'বিদ্যালয় ও সরকারি অনুদান',
          conditionBn: 'উত্তম ও সচল'
        }
      ];
      const roomAllocations = infra?.roomAllocations || [];
      const wash = infra?.washAndUtility || {
        totalToiletsBn: '০৬টি স্বাস্থ্যসম্মত স্যানিটারি টয়লেট',
        boysToiletsBn: '০২টি (ছাত্রদের জন্য পৃথক)',
        girlsToiletsBn: '০২টি (ছাত্রীদের জন্য বিশেষ হাইজিন সুবিধাসহ পৃথক ওয়াশ ব্লক)',
        staffToiletsBn: '০২টি (শিক্ষক ও কর্মচারীদের জন্য সংরক্ষিত)',
        handwashStationsBn: '০৩টি রানিং ওয়াটার হ্যান্ডওয়াশ স্টেশন ও সাবান সুবিধা',
        waterSourceBn: 'গভীর নলকূপ (Deep Tube-well) ও বৈদ্যুতিক মোটর পাম্প ওভারহেড ট্যাংক',
        arsenicStatusBn: '১০০% আর্সেনিক ও আয়রনমুক্ত পরীক্ষিত নিরাপদ খাবার পানি',
        computersCountBn: '১০টি ডেস্কটপ পিসি ও ল্যাপটপ',
        multimediaRoomsBn: '০২টি স্মার্ট মাল্টিমিডিয়া প্রজেক্টর ও সাউন্ড সিস্টেম যুক্ত শ্রেণিকক্ষ',
        internetSpeedBn: 'উচ্চগতির ব্রডব্যান্ড ও ওয়াই-ফাই রাউটার সংযোগ',
        cctvCountBn: 'সার্বক্ষণিক সিসিটিভি (CCTV) ক্যামেরা মনিটরিং আওতাভুক্ত',
        powerSourceBn: 'পল্লী বিদ্যুৎ সংযোগ ও আইপিএস/সোলার পাওয়ার ব্যাকআপ',
        boundaryWallBn: 'চতুর্দিকে সুরক্ষিত পাকা সীমানা প্রাচীর ও প্রধান ফটক'
      };
      const coItems = infra?.coCurricularItems || [];

      const facSlides = (data.facilities || []).slice(0, 5).map((f) => ({
        img: resolveRelPath(facilityPhotoMap[f.id] || heroBannerRel, isRoot),
        titleBn: f.titleBn,
        badgeBn: f.countBadge || 'ক্যাম্পাস অবকাঠামো',
        descBn: f.descriptionBn
      }));

      const facSlidesHtml = facSlides
        .map(
          (sl, idx) => `
          <div data-fac-slide="${idx}" class="absolute inset-0 transition-opacity duration-700 ${
            idx === 0 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
          }">
            <img src="${sl.img}" alt="${escapeHtml(sl.titleBn)}" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent"></div>
            <div class="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
              <div class="space-y-1 max-w-xl">
                <div class="text-[11px] font-mono text-amber-300 tracking-wide">${toBanglaDigits(idx + 1)} / ${toBanglaDigits(
            facSlides.length
          )} · ${escapeHtml(sl.badgeBn)}</div>
                <h2 class="text-lg sm:text-xl font-extrabold leading-snug">${escapeHtml(sl.titleBn)}</h2>
                <p class="text-xs text-slate-200 line-clamp-2 leading-relaxed">${escapeHtml(sl.descBn)}</p>
              </div>
            </div>
          </div>`
        )
        .join('');

      const facThumbnailsHtml = facSlides
        .map(
          (sl, idx) => `
          <button data-fac-dot="${idx}" class="px-2.5 py-1 rounded-md text-[11px] ${
            idx === 0
              ? 'font-bold bg-amber-400 text-slate-950 shadow-2xs'
              : 'font-semibold bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white'
          } transition-all cursor-pointer">
            ${toBanglaDigits(idx + 1)}. ${escapeHtml(sl.titleBn.split(' ')[0])}
          </button>`
        )
        .join('');

      const bldGridCols =
        buildings.length === 1
          ? 'md:grid-cols-1'
          : buildings.length === 3 || (buildings.length > 4 && buildings.length % 3 === 0)
          ? 'md:grid-cols-3'
          : 'md:grid-cols-2';
      const useThreeBldCols =
        buildings.length === 3 || (buildings.length > 4 && buildings.length % 3 === 0);

      const buildingsHtml = buildings
        .map((b, idx) => {
          const isFullWidthBld =
            buildings.length === 1 ||
            (!useThreeBldCols &&
              buildings.length > 2 &&
              buildings.length % 2 === 1 &&
              idx === buildings.length - 1);
          const bImg = resolveRelPath(buildingPhotoMap[b.id] || heroBannerRel, isRoot);
          return `
              <div class="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden ${
                isFullWidthBld
                  ? 'md:col-span-2 grid grid-cols-1 lg:grid-cols-12 items-stretch'
                  : 'flex flex-col justify-between'
              }">
                <div class="relative bg-slate-950 overflow-hidden ${
                  isFullWidthBld ? 'lg:col-span-5 min-h-[230px]' : 'aspect-16/9 w-full'
                }">
                  <img src="${bImg}" alt="${escapeHtml(b.nameBn)}" class="w-full h-full object-cover" />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"></div>
                  <div class="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-md bg-slate-950/80 border border-amber-400/40 text-amber-300 font-mono text-xs font-extrabold">ভবন - ০${toBanglaDigits(
                      idx + 1
                    )}</span>
                    <span class="px-2.5 py-1 rounded-md bg-emerald-950/85 border border-emerald-500/30 text-emerald-200 text-[11px] font-semibold">${escapeHtml(
                      b.conditionBn
                    )}</span>
                  </div>
                </div>
                <div class="flex flex-col justify-between ${isFullWidthBld ? 'lg:col-span-7' : 'flex-1'}">
                  <div class="bg-gradient-to-r from-slate-900 via-[#0E2A23] to-slate-900 text-white px-5 py-4 flex items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex flex-col items-center justify-center shrink-0 font-mono">
                        <span class="text-[8px] uppercase tracking-wider text-amber-200/80">BLDG</span>
                        <span class="text-xs font-extrabold">০${toBanglaDigits(idx + 1)}</span>
                      </div>
                      <div>
                        <div class="text-[11px] text-emerald-300 font-medium">${escapeHtml(b.agencyBn)}</div>
                        <h3 class="text-base sm:text-lg font-extrabold text-white mt-0.5">${escapeHtml(b.nameBn)}</h3>
                      </div>
                    </div>
                  </div>
                  <div class="p-5 grid grid-cols-2 ${
                    useThreeBldCols ? 'sm:grid-cols-2' : 'sm:grid-cols-4'
                  } gap-3.5 text-xs bg-white">
                    <div class="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70"><span class="text-slate-500 block text-[11px]">নির্মাণ প্রকৃতি</span><strong class="text-slate-900 font-bold mt-0.5 block">${escapeHtml(
                      b.typeBn
                    )}</strong></div>
                    <div class="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70"><span class="text-slate-500 block text-[11px]">ফাউন্ডেশন (ভিত)</span><strong class="text-slate-900 font-bold mt-0.5 block">${escapeHtml(
                      b.foundationBn
                    )}</strong></div>
                    <div class="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70"><span class="text-slate-500 block text-[11px]">বর্তমান তলা</span><strong class="text-slate-900 font-bold mt-0.5 block">${escapeHtml(
                      b.floorsBn
                    )}</strong></div>
                    <div class="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70"><span class="text-emerald-800 block text-[11px]">মোট কক্ষ সংখ্যা</span><strong class="text-emerald-950 font-extrabold font-mono mt-0.5 block">${escapeHtml(
                      b.roomsCountBn
                    )}</strong></div>
                  </div>
                  <div class="px-5 py-3 bg-stone-50 border-t border-stone-200/80 flex items-center justify-between text-xs text-slate-600">
                    <span>কাঠামোগত অবস্থা: <strong class="text-emerald-800">${escapeHtml(
                      b.conditionBn
                    )}</strong></span>
                    <span class="font-mono text-[11px] text-slate-500">ব্যানবেইস জরিপ ভেরিফাইড</span>
                  </div>
                </div>
              </div>`;
        })
        .join('');

      const coItemsHtml = coItems
        .map((item, idx) => {
          const isLastOdd =
            coItems.length > 1 && coItems.length % 2 === 1 && idx === coItems.length - 1;
          const ccImg = resolveRelPath(coCurricularPhotoMap[item.id] || heroBannerRel, isRoot);
          return `
              <article class="bg-white rounded-2xl border border-emerald-900/12 shadow-2xs overflow-hidden flex flex-col ${
                isLastOdd || coItems.length === 1 ? 'lg:col-span-2 md:flex-row' : 'sm:flex-row'
              } items-stretch">
                <div class="relative bg-slate-950 overflow-hidden shrink-0 ${
                  isLastOdd || coItems.length === 1
                    ? 'w-full md:w-2/5 min-h-[210px]'
                    : 'w-full sm:w-48 md:w-52 min-h-[190px]'
                }">
                  <img src="${ccImg}" alt="${escapeHtml(item.titleBn)}" class="w-full h-full object-cover" />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span class="px-2 py-0.5 rounded-md bg-slate-950/75 border border-white/15 font-mono text-[11px] font-extrabold text-amber-300">০${toBanglaDigits(
                      idx + 1
                    )}</span>
                  </div>
                  <div class="absolute bottom-3 left-3 right-3">
                    <span class="inline-block px-2.5 py-0.5 rounded-md bg-emerald-950/85 border border-emerald-500/30 text-emerald-200 text-[11px] font-bold">${escapeHtml(
                      item.badgeBn
                    )}</span>
                  </div>
                </div>
                <div class="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-2.5">
                  <div class="space-y-2">
                    <div class="text-xs font-bold text-[#006A4E]">${escapeHtml(
                      item.badgeBn
                    )} · ব্যানবেইস নিবন্ধিত সহশিক্ষা</div>
                    <h3 class="text-lg font-extrabold text-slate-900">${escapeHtml(item.titleBn)}</h3>
                    <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${escapeHtml(
                      item.descriptionBn
                    )}</p>
                  </div>
                  ${
                    item.highlightsBn && item.highlightsBn.length > 0
                      ? `<div class="pt-3 mt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          ${item.highlightsBn
                            .map((hl) => `<div class="text-slate-700 font-medium">✓ ${escapeHtml(hl)}</div>`)
                            .join('')}
                        </div>`
                      : ''
                  }
                </div>
              </article>`;
        })
        .join('');

      return `
      ${breadcrumbHtml}
      <!-- Section 1: Architectural Masterplan Panorama Stage (No Duplicate Header & No Horizontal Scrollbar) -->
      <section class="relative bg-[#0B221C] text-white overflow-hidden py-10 md:py-14 border-b border-emerald-900/80">
        <div class="max-w-7xl mx-auto px-4 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-800/60">
            <div class="flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium">
              <span>ব্যানবেইস ভৌত অবকাঠামো ও ক্যাম্পাস মাস্টারপ্ল্যান</span>
              <span>·</span>
              <span class="text-amber-300 font-semibold">মোট অখণ্ড জমি: ${toBanglaDigits(
                data.profile.totalLandDecimals
              )} শতক</span>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <a href="#buildings-rooms-section" class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15">ভবন ও কক্ষ ছক</a>
              <a href="#facility-cards-section" class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15">ল্যাব ও পাঠাগার</a>
              <a href="#wash-ict-section" class="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold">ওয়াশ ব্লক ও আইসিটি</a>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <!-- Left 8 Cols: Panorama Viewer (Zero Horizontal Scrollbar) -->
            <div class="lg:col-span-8 flex flex-col justify-between bg-slate-950/70 rounded-2xl border border-white/15 overflow-hidden shadow-xl">
              <div class="relative aspect-16/9 lg:aspect-auto lg:flex-1 min-h-[280px] sm:min-h-[360px] w-full bg-slate-950 overflow-hidden">
                ${facSlidesHtml}
                <button id="fac-prev-btn" class="absolute right-14 bottom-5 z-20 w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer">❮</button>
                <button id="fac-next-btn" class="absolute right-4 bottom-5 z-20 w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer">❯</button>
              </div>
              <div class="px-4 py-3 bg-slate-950 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                ${facThumbnailsHtml}
              </div>
            </div>

            <!-- Right 4 Cols: Architectural Land Masterplan Panel -->
            <div class="lg:col-span-4 bg-white/6 backdrop-blur-xs rounded-2xl border border-white/15 p-5 sm:p-6 flex flex-col justify-between space-y-6">
              <div class="space-y-4">
                <div class="flex items-center justify-between border-b border-white/15 pb-3">
                  <div>
                    <span class="text-[11px] text-amber-300 font-semibold block">ভূমি ও জরিপ খতিয়ান (Auto-Mapped)</span>
                    <h3 class="text-base font-extrabold text-white mt-0.5">ক্যাম্পাস ভূমি ব্যবহারের নকশা</h3>
                  </div>
                  <div class="text-right font-mono">
                    <span class="text-xl font-extrabold text-amber-300">${toBanglaDigits(
                      data.profile.totalLandDecimals
                    )}</span>
                    <span class="text-xs text-emerald-200 block">শতক অখণ্ড জমি</span>
                  </div>
                </div>
                <div class="space-y-2">
                  <div class="w-full h-4 rounded-lg overflow-hidden flex bg-slate-950/70 p-0.5 gap-0.5">
                    <div style="width: 58%" class="bg-emerald-400 h-full rounded-l-md"></div>
                    <div style="width: 41%" class="bg-amber-400 h-full"></div>
                    <div style="width: 1%" class="bg-rose-400 h-full rounded-r-md"></div>
                  </div>
                  <div class="space-y-2 pt-2 text-xs">
                    <div class="flex items-center justify-between py-1.5 border-b border-white/10">
                      <span class="text-emerald-100">একাডেমিক ও প্রশাসনিক ভবন</span>
                      <strong class="font-mono text-white">${toBanglaDigits(
                        data.profile.buildingCoveragePercent
                      )}%</strong>
                    </div>
                    <div class="flex items-center justify-between py-1.5 border-b border-white/10">
                      <span class="text-emerald-100">উন্মুক্ত খেলার মাঠ ও প্রাঙ্গণ</span>
                      <strong class="font-mono text-white">${toBanglaDigits(
                        data.profile.playgroundCoveragePercent
                      )}%</strong>
                    </div>
                    <div class="flex items-center justify-between py-1.5 border-b border-white/10">
                      <span class="text-emerald-100">শহিদ মিনার ও সবুজ চত্বর</span>
                      <strong class="font-mono text-white">${toBanglaDigits(
                        data.profile.shahidMinarCoveragePercent
                      )}%</strong>
                    </div>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div class="p-3 rounded-xl bg-slate-950/45 border border-white/10">
                    <span class="text-emerald-300/80 text-[11px] block">মৌজা ও ইউনিয়ন</span>
                    <strong class="text-white font-semibold mt-0.5 block">${escapeHtml(
                      data.profile.mouza
                    )}, ${escapeHtml(data.profile.union)}</strong>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-950/45 border border-white/10">
                    <span class="text-emerald-300/80 text-[11px] block">খতিয়ান নং</span>
                    <strong class="text-amber-300 font-mono mt-0.5 block">${toBanglaDigits(
                      data.profile.khatianNos
                    )}</strong>
                  </div>
                  <div class="col-span-2 p-3 rounded-xl bg-slate-950/45 border border-white/10">
                    <span class="text-emerald-300/80 text-[11px] block">দাগ নম্বরসমূহ (ব্যানবেইস রেকর্ড)</span>
                    <strong class="text-white font-mono text-[11px] mt-0.5 block leading-relaxed">${toBanglaDigits(
                      data.profile.dagNos
                    )}</strong>
                  </div>
                </div>
              </div>
              <div class="pt-3 border-t border-white/15 grid grid-cols-3 gap-2 text-center">
                <div><div class="text-base font-extrabold text-white font-mono">${toBanglaDigits(
                  buildings.length
                )}টি</div><div class="text-[11px] text-emerald-200/80">ভবন</div></div>
                <div class="border-x border-white/15"><div class="text-base font-extrabold text-amber-300 font-mono">১২টি</div><div class="text-[11px] text-emerald-200/80">মোট কক্ষ</div></div>
                <div><div class="text-base font-extrabold text-emerald-300 font-mono">১০০%</div><div class="text-[11px] text-emerald-200/80">নিজস্ব ভূমি</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Warm Stone Architectural Building Blueprint & Room Allocation Register -->
      <section id="buildings-rooms-section" class="py-12 md:py-16 bg-[#F6F5F0] border-b border-stone-200/90">
        <div class="max-w-7xl mx-auto px-4 space-y-10">
          <div class="border-b border-stone-300/80 pb-4">
            <span class="text-xs font-semibold text-emerald-900">ব্যানবেইস ভবন ও কক্ষ বিন্যাস প্রতিবেদন</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">ভবন কাঠামো ও কক্ষভিত্তিক ব্যবহারিক রেজিস্টার</h2>
          </div>

          <div class="grid grid-cols-1 ${bldGridCols} gap-6">
            ${buildingsHtml}
          </div>

          ${
            roomAllocations.length > 0
              ? `
          <div class="bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-2xs">
            <div class="p-5 border-b border-stone-200 flex items-center justify-between bg-white">
              <h3 class="font-extrabold text-base sm:text-lg text-slate-900">কক্ষভিত্তিক বরাদ্দ ও সুবিধাদি রেজিস্টার</h3>
              <span class="text-xs font-mono text-emerald-900 font-bold">ব্যানবেইস ভেরিফাইড</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-xs sm:text-sm text-left border-collapse">
                <thead>
                  <tr class="bg-stone-100/80 text-slate-700 font-bold border-b border-stone-200 text-xs">
                    <th class="py-3.5 px-5">কক্ষের ধরন ও নাম</th>
                    <th class="py-3.5 px-4 text-center">বরাদ্দকৃত কক্ষ</th>
                    <th class="py-3.5 px-5">প্রধান ব্যবহার</th>
                    <th class="py-3.5 px-5">আসবাবপত্র, ধারণক্ষমতা ও সরঞ্জাম বিবরণী</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-200/70 text-xs">
                  ${roomAllocations
                    .map(
                      (r) => `
                    <tr class="hover:bg-emerald-50/35">
                      <td class="py-3.5 px-5 font-extrabold text-slate-900">${escapeHtml(r.roomTypeBn)}</td>
                      <td class="py-3.5 px-4 text-center font-mono font-extrabold text-[#004D38]">${escapeHtml(
                        r.countBn
                      )}</td>
                      <td class="py-3.5 px-5 text-slate-700 font-medium">${escapeHtml(r.usageBn)}</td>
                      <td class="py-3.5 px-5 text-slate-600">${escapeHtml(r.capacityOrNoteBn)}</td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>`
              : ''
          }
        </div>
      </section>

      <!-- Section 3: Crisp Editorial White Laboratories & Campus Amenities Showcase -->
      <section id="facility-cards-section" class="py-12 md:py-16 bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 space-y-8">
          <div class="border-b border-slate-200 pb-4">
            <span class="text-xs font-semibold text-[#006A4E]">বিশেষায়িত ল্যাবরেটরি, পাঠাগার ও একাডেমিক সুবিধাদি</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">ছবিসহ ল্যাবরেটরি ও ক্যাম্পাস সুবিধা প্রদর্শনী</h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${(data.facilities || [])
              .map((f, idx) => {
                const fImg = resolveRelPath(facilityPhotoMap[f.id] || heroBannerRel, isRoot);
                return `
              <article class="rounded-2xl overflow-hidden border border-slate-200 bg-white flex flex-col justify-between">
                <div>
                  <div class="aspect-16/9 bg-slate-100 relative overflow-hidden">
                    <img src="${fImg}" alt="${escapeHtml(f.titleBn)}" class="w-full h-full object-cover" />
                    <div class="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"></div>
                    <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                      <span class="text-xs font-mono text-amber-300 font-bold">০${toBanglaDigits(idx + 1)}. ${escapeHtml(
                  f.countBadge || ''
                )}</span>
                    </div>
                  </div>
                  <div class="p-5">
                    <h4 class="font-bold text-slate-900 text-base mb-1.5">${escapeHtml(f.titleBn)}</h4>
                    <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(f.descriptionBn)}</p>
                  </div>
                </div>
              </article>`;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- Section 4: Dual-Tone Aqua WASH Sanctuary & Deep Emerald Smart ICT Grid -->
      <section id="wash-ict-section" class="py-12 md:py-16 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 space-y-8">
          <div class="max-w-3xl">
            <span class="text-xs font-semibold text-sky-800">ব্যানবেইস স্বাস্থ্যবিধি, স্যানিটেশন ও ডিজিটাল ইউটিলিটি মানদণ্ড</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">ওয়াশ ব্লক, নিরাপদ পানীয় জল এবং আইসিটি ও ক্যাম্পাস নিরাপত্তা</h2>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <!-- Left 6 Cols: Aqua WASH Sanctuary -->
            <div class="lg:col-span-6 rounded-2xl border border-sky-200/90 bg-gradient-to-br from-sky-50/90 via-white to-teal-50/60 p-6 sm:p-7 space-y-6">
              <div class="flex items-start justify-between gap-4 border-b border-sky-200/70 pb-4">
                <div>
                  <span class="text-[11px] font-semibold text-sky-800">স্বাস্থ্যসম্মত স্যানিটেশন ও সুপেয় পানি</span>
                  <h3 class="text-lg sm:text-xl font-extrabold text-slate-900">ওয়াশ ব্লক, টয়লেট ও নিরাপদ পানীয় জল</h3>
                </div>
                <div class="text-right font-mono">
                  <span class="text-sm font-extrabold text-sky-900 block">${escapeHtml(
                    wash.totalToiletsBn
                  )}</span>
                  <span class="text-[11px] text-emerald-700 font-semibold">১০০% সচল</span>
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div class="p-4 rounded-xl bg-white/90 border border-sky-200/80"><span class="text-slate-500 block">ছাত্রদের পৃথক টয়লেট</span><strong class="font-extrabold text-slate-900 mt-1 block">${escapeHtml(
                  wash.boysToiletsBn
                )}</strong></div>
                <div class="p-4 rounded-xl bg-white/90 border border-teal-300/80"><span class="text-teal-800 font-semibold block">ছাত্রীদের ওয়াশ ব্লক</span><strong class="font-extrabold text-teal-950 mt-1 block">${escapeHtml(
                  wash.girlsToiletsBn
                )}</strong></div>
                <div class="p-4 rounded-xl bg-white/90 border border-sky-200/80"><span class="text-slate-500 block">শিক্ষক ও স্টাফ টয়লেট</span><strong class="font-extrabold text-slate-900 mt-1 block">${escapeHtml(
                  wash.staffToiletsBn
                )}</strong></div>
              </div>
              <div class="space-y-3 text-xs sm:text-sm">
                <div class="flex justify-between py-2 border-b border-sky-200/60"><span class="text-slate-600">হাত ধোয়ার স্টেশন:</span><strong class="text-slate-900">${escapeHtml(
                  wash.handwashStationsBn
                )}</strong></div>
                <div class="flex justify-between py-2 border-b border-sky-200/60"><span class="text-slate-600">খাবার পানির উৎস:</span><strong class="text-slate-900">${escapeHtml(
                  wash.waterSourceBn
                )}</strong></div>
                <div class="flex justify-between py-2"><span class="text-slate-600">আর্সেনিক পরীক্ষা ও মান:</span><strong class="text-emerald-800">✓ ${escapeHtml(
                  wash.arsenicStatusBn
                )}</strong></div>
              </div>
            </div>

            <!-- Right 6 Cols: Deep Emerald Smart ICT Grid -->
            <div class="lg:col-span-6 rounded-2xl border border-emerald-900 bg-gradient-to-br from-[#07211B] via-[#0B3128] to-slate-950 text-white p-6 sm:p-7 space-y-6">
              <div class="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
                <div>
                  <span class="text-[11px] font-semibold text-amber-300">ব্যানবেইস সেকশন ৪: তথ্যপ্রযুক্তি ও নিরাপত্তা</span>
                  <h3 class="text-lg sm:text-xl font-extrabold text-white">আইসিটি, মাল্টিমিডিয়া, সিসিটিভি ও বিদ্যুৎ</h3>
                </div>
                <span class="font-mono text-xs text-emerald-300 font-semibold">স্মার্ট ক্যাম্পাস</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div class="p-3.5 rounded-xl bg-white/8 border border-white/12"><span class="text-amber-300 font-semibold block mb-1">মাল্টিমিডিয়া শ্রেণিকক্ষ</span><strong class="text-white">${escapeHtml(
                  wash.multimediaRoomsBn
                )}</strong></div>
                <div class="p-3.5 rounded-xl bg-white/8 border border-white/12"><span class="text-emerald-300 font-semibold block mb-1">সিসিটিভি নিরাপত্তা</span><strong class="text-white">${escapeHtml(
                  wash.cctvCountBn
                )}</strong></div>
                <div class="p-3.5 rounded-xl bg-white/8 border border-white/12"><span class="text-sky-300 font-semibold block mb-1">ইন্টারনেট ও নেটওয়ার্ক</span><strong class="text-white">${escapeHtml(
                  wash.internetSpeedBn
                )}</strong></div>
                <div class="p-3.5 rounded-xl bg-white/8 border border-white/12"><span class="text-amber-300 font-semibold block mb-1">বিদ্যুৎ ও পাওয়ার ব্যাকআপ</span><strong class="text-white">${escapeHtml(
                  wash.powerSourceBn
                )}</strong></div>
              </div>
              <div class="space-y-2.5 text-xs sm:text-sm">
                <div class="flex justify-between py-2 border-b border-white/12"><span class="text-emerald-200/80">কম্পিউটার ও আইসিটি ডিভাইস:</span><strong class="text-white">${escapeHtml(
                  wash.computersCountBn
                )}</strong></div>
                <div class="flex justify-between py-2"><span class="text-emerald-200/80">সীমানা প্রাচীর ও প্রধান ফটক:</span><strong class="text-amber-300">${escapeHtml(
                  wash.boundaryWallBn
                )}</strong></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 5: Soft Botanical 2x2 Co-Curricular Editorial Strips with Photos -->
      <section class="bg-[#F2F7F4] py-14 md:py-16 border-b border-emerald-900/10">
        <div class="max-w-7xl mx-auto px-4 space-y-8">
          <div class="border-b border-emerald-900/15 pb-5">
            <span class="text-xs font-semibold text-[#006A4E]">সহশিক্ষা, ক্রীড়া ও সামাজিক দায়বদ্ধতা কার্যক্রম</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">স্কাউটিং, খেলাধুলা, সবুজ ক্যাম্পাস ও নিরাপদ শিক্ষাঙ্গন</h2>
          </div>
          <div class="grid grid-cols-1 ${
            coItems.length === 1 ? 'lg:grid-cols-1' : 'lg:grid-cols-2'
          } gap-6">
            ${coItemsHtml}
          </div>
        </div>
      </section>`;
    }

    if (route === '/charter/') {
      const cfg = data.charterConfig;
      const charterCategories = [
        {
          id: 'admission_academic',
          titleBn: cfg?.categoryTitles?.admission_academic || 'ভর্তি ও একাডেমিক কার্যক্রম'
        },
        {
          id: 'hr_management',
          titleBn: cfg?.categoryTitles?.hr_management || 'মানব সম্পদ ব্যবস্থাপনা'
        },
        {
          id: 'managing_committee',
          titleBn: cfg?.categoryTitles?.managing_committee || 'ম্যানেজিং কমিটি সংক্রান্ত'
        },
        { id: 'others', titleBn: cfg?.categoryTitles?.others || 'অন্যান্য' }
      ];
      const allCharter = data.citizenCharter || [];

      const categoryTableBlocksHtml = charterCategories
        .map((cat) => {
          const items = allCharter.filter(
            (c) => (c.category || 'admission_academic') === cat.id
          );
          if (items.length === 0) return '';
          const rowsHtml = items
            .map((c, idx) => {
              const docLines = (c.documentsBn || '')
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean);
              const slPad = String(c.sl).padStart(2, '0');
              return `
                <tr class="border-b border-slate-300 ${idx % 2 === 0 ? 'bg-white' : 'bg-[#f4f9fb]'}">
                  <td class="py-3 px-2.5 text-center font-extrabold text-slate-800 border-r border-slate-300">${toBanglaDigits(slPad)}</td>
                  <td class="py-3 px-3 font-bold text-slate-900 border-r border-slate-300">${escapeHtml(c.serviceNameBn)}</td>
                  <td class="py-3 px-3 border-r border-slate-300">
                    ${
                      c.locationBn
                        ? `<div class="mb-1"><span class="inline-block bg-amber-300 text-slate-950 font-extrabold px-2 py-0.5 rounded text-[11px]">${escapeHtml(c.locationBn)}</span></div>`
                        : ''
                    }
                    <div class="space-y-0.5 text-slate-700 font-medium">
                      ${docLines.map((line) => `<div>${escapeHtml(line)}</div>`).join('')}
                    </div>
                  </td>
                  <td class="py-3 px-3 text-center font-semibold text-slate-800 border-r border-slate-300">${escapeHtml(c.recipientBn || 'শিক্ষার্থী ও অভিভাবক')}</td>
                  <td class="py-3 px-3 text-slate-800 font-medium border-r border-slate-300">${escapeHtml(c.processBn || '')}</td>
                  <td class="py-3 px-3 text-center font-bold text-[#0b3b49] border-r border-slate-300">${escapeHtml(c.responsibleOfficerBn)}</td>
                  <td class="py-3 px-3 text-center font-semibold text-emerald-950">${escapeHtml(c.requiredTimeBn)}</td>
                </tr>`;
            })
            .join('');

          return `
            <tr class="bg-[#124e5e] text-white">
              <td colspan="7" class="py-2.5 px-4 text-center font-extrabold text-sm tracking-wide border-y border-[#0b3b49]">${escapeHtml(cat.titleBn)}</td>
            </tr>
            ${rowsHtml}`;
        })
        .join('');

      const categoryMobileCardsHtml = charterCategories
        .map((cat) => {
          const items = allCharter.filter(
            (c) => (c.category || 'admission_academic') === cat.id
          );
          if (items.length === 0) return '';
          const cardsHtml = items
            .map((c) => {
              const docLines = (c.documentsBn || '')
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean);
              const slPad = String(c.sl).padStart(2, '0');
              return `
                <div class="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                  <div class="bg-[#0b3b49]/5 px-3.5 py-3 border-b border-slate-200 flex items-start gap-2.5">
                    <div class="w-8 h-8 rounded-lg bg-[#0b3b49] text-amber-300 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">${toBanglaDigits(slPad)}</div>
                    <div class="flex-1 min-w-0">
                      <div class="text-[10px] font-bold uppercase tracking-wider text-[#124e5e]">সেবার নাম</div>
                      <h3 class="font-extrabold text-slate-900 text-sm leading-snug">${escapeHtml(c.serviceNameBn)}</h3>
                    </div>
                  </div>
                  <div class="p-3.5 space-y-2.5 text-xs">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div class="bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                        <div class="text-[10px] font-bold text-amber-900 mb-1">প্রাপ্তিস্থান</div>
                        <span class="inline-block bg-amber-300 text-slate-950 font-extrabold px-2 py-0.5 rounded text-xs">${escapeHtml(c.locationBn || 'অফিস কক্ষ')}</span>
                      </div>
                      <div class="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                        <div class="text-[10px] font-bold text-emerald-900 mb-1">সময়সীমা</div>
                        <div class="font-extrabold text-emerald-950">${escapeHtml(c.requiredTimeBn)}</div>
                      </div>
                    </div>
                    <div class="bg-slate-50 rounded-lg border border-slate-200 p-2.5">
                      <div class="text-[11px] font-extrabold text-[#0b3b49] mb-1">প্রয়োজনীয় কাগজপত্র:</div>
                      <div class="space-y-1 text-slate-700 font-medium">
                        ${docLines.map((line) => `<div>• ${escapeHtml(line)}</div>`).join('')}
                      </div>
                    </div>
                    <div class="bg-slate-50 rounded-lg border border-slate-200 p-2.5">
                      <div class="text-[11px] font-extrabold text-[#0b3b49] mb-1">সেবা প্রাপ্তির পদ্ধতি:</div>
                      <p class="text-slate-800 font-medium leading-relaxed">${escapeHtml(c.processBn || '')}</p>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <div class="bg-slate-50 rounded-lg border border-slate-200 p-2">
                        <div class="text-[10px] font-bold text-slate-500">সেবা গ্রহীতা</div>
                        <div class="font-bold text-slate-900 mt-0.5">${escapeHtml(c.recipientBn || 'শিক্ষার্থী ও অভিভাবক')}</div>
                      </div>
                      <div class="bg-[#0b3b49]/5 rounded-lg border border-[#0b3b49]/20 p-2">
                        <div class="text-[10px] font-bold text-[#124e5e]">সেবা প্রদানকারী</div>
                        <div class="font-extrabold text-[#0b3b49] mt-0.5">${escapeHtml(c.responsibleOfficerBn)}</div>
                      </div>
                    </div>
                  </div>
                </div>`;
            })
            .join('');

          return `
            <div class="border-b-2 border-[#0b3b49] last:border-b-0">
              <div class="bg-[#124e5e] text-white py-2.5 px-4 flex items-center justify-between border-b border-[#0b3b49]">
                <span class="font-extrabold text-xs sm:text-sm">${escapeHtml(cat.titleBn)}</span>
                <span class="bg-white/15 text-amber-300 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">${toBanglaDigits(String(items.length).padStart(2, '0'))}টি সেবা</span>
              </div>
              <div class="p-3 space-y-3 bg-slate-50">${cardsHtml}</div>
            </div>`;
        })
        .join('');

      const pdfDownloadHref = charterPdfRel ? resolveRelPath(charterPdfRel, isRoot) : '';

      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-3 sm:px-4 py-6 md:py-10 space-y-6">
        <div>
          <div class="bg-gradient-to-b from-[#e8f4f8] via-[#f0f9ff] to-white rounded-t-2xl border-2 border-[#0b3b49] p-4 sm:p-6 text-center">
            <p class="text-[11px] sm:text-xs font-bold text-emerald-900">${escapeHtml(cfg?.topSubtitleBn || 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার ও মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড অনুমোদিত')}</p>
            <h1 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#1a237e] mt-1">${escapeHtml(data.profile.nameBn)}</h1>
            <p class="text-xs font-bold text-slate-700 mt-1">ডাকঘর: ${escapeHtml(data.profile.postOffice || 'গুণবতী')}, উপজেলা: ${escapeHtml(data.profile.upazila)}, জেলা: ${escapeHtml(data.profile.district)}। EIIN: ${escapeHtml(data.profile.eiin)} | মোবাইল: ${escapeHtml(data.profile.mobile)}</p>
            <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
              <div class="inline-block bg-red-800 text-amber-300 border-2 border-amber-400 px-4 sm:px-6 py-1 rounded-full font-extrabold text-sm sm:text-base">${escapeHtml(cfg?.badgeTitleBn || 'সিটিজেন চার্টার (সেবা প্রদান প্রতিশ্রুতি)')}</div>
              ${
                pdfDownloadHref
                  ? `<a href="${pdfDownloadHref}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#0b3b49] border border-[#0b3b49] text-xs font-bold hover:bg-slate-50">📄 ${escapeHtml(cfg?.pdfButtonLabelBn || 'মূল চার্টার পিডিএফ')}</a>`
                  : ''
              }
              <button onclick="window.print()" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0b3b49] text-white text-xs font-bold cursor-pointer">🖨️ প্রিন্ট করুন</button>
            </div>
          </div>
          <!-- Mobile Responsive Cards View -->
          <div class="block md:hidden bg-white border-x-2 border-b-2 border-[#0b3b49] rounded-b-2xl overflow-hidden shadow-md">
            ${categoryMobileCardsHtml}
          </div>
          <!-- Desktop 7-Column Table View -->
          <div class="hidden md:block bg-white border-x-2 border-b-2 border-[#0b3b49] rounded-b-2xl overflow-hidden shadow-md">
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left border-collapse">
                <thead>
                  <tr class="bg-[#0b3b49] text-white font-bold text-center border-b-2 border-[#072630]">
                    <th class="py-3.5 px-2.5 border-r border-white/20 w-14">ক্র. নং.</th>
                    <th class="py-3.5 px-3 border-r border-white/20 w-44">সেবাসমূহ</th>
                    <th class="py-3.5 px-3 border-r border-white/20 min-w-[220px]">প্রাপ্তিস্থান ও প্রয়োজনীয় কাগজপত্র</th>
                    <th class="py-3.5 px-3 border-r border-white/20 w-36">সেবা গ্রহীতা</th>
                    <th class="py-3.5 px-3 border-r border-white/20 min-w-[200px]">সেবা প্রাপ্তির পদ্ধতি</th>
                    <th class="py-3.5 px-3 border-r border-white/20 w-40">সেবা প্রদানকারী</th>
                    <th class="py-3.5 px-3 w-44">সময়সীমা</th>
                  </tr>
                </thead>
                <tbody>
                  ${categoryTableBlocksHtml}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        ${
          cfg?.showGrsBox !== false
            ? `
        <div class="bg-[#0b3b49] text-white rounded-2xl p-5 sm:p-6 shadow-md border border-[#124e5e] flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div class="space-y-1.5">
            <h3 class="font-bold text-amber-300 text-sm sm:text-base">${escapeHtml(cfg?.grsTitleBn || 'অভিযোগ নিষ্পত্তি কর্মকর্তা (GRS) ও তথ্য অধিকার (RTI) ফোকাল পয়েন্ট')}</h3>
            <p class="text-xs text-slate-200 max-w-2xl leading-relaxed">${escapeHtml(cfg?.grsDescriptionBn || 'নির্ধারিত সময়ের মধ্যে কাঙ্ক্ষিত সেবা পাওয়া না গেলে বা কোনো অভিযোগ থাকলে সরাসরি প্রধান শিক্ষক (অভিযোগ নিষ্পত্তি কর্মকর্তা) অথবা উপজেলা মাধ্যমিক শিক্ষা অফিসারের কার্যালয়ে যোগাযোগ করার জন্য অনুরোধ করা হলো।')}</p>
          </div>
          <div class="bg-white/10 rounded-xl p-3.5 border border-white/15 text-xs space-y-1 shrink-0 w-full md:w-auto">
            <div><span class="text-slate-300">দায়িত্বপ্রাপ্ত কর্মকর্তা:</span> <strong class="text-amber-300">${escapeHtml(data.profile.headNameBn)} (${escapeHtml(data.profile.headDesignationBn || 'প্রধান শিক্ষক')})</strong></div>
            <div><span class="text-slate-300">হটলাইন / মোবাইল:</span> <strong class="font-mono text-white">${escapeHtml(data.profile.mobile)}</strong></div>
            <div><span class="text-slate-300">ইমেইল:</span> <strong class="font-mono text-white">${escapeHtml(data.profile.email)}</strong></div>
            <div class="pt-1.5"><a href="${resolveRouteHref('/contact/', isRoot)}" class="inline-block px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-[11px]">${escapeHtml(cfg?.grsButtonTextBn || 'অনলাইন অভিযোগ ও যোগাযোগ')}</a></div>
          </div>
        </div>`
            : ''
        }
      </section>`;
    }

    if (route === '/gallery/') {
      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-4 py-10">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          ${(data.gallery || [])
            .map((g) => {
              const gImg = resolveRelPath(galleryPhotoMap[g.id] || heroBannerRel, isRoot);
              return `
            <div class="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-2xs">
              <img src="${gImg}" alt="${escapeHtml(g.titleBn)}" class="w-full h-56 object-cover" />
              <div class="p-4">
                <h4 class="font-bold text-sm text-slate-900">${escapeHtml(g.titleBn)}</h4>
                ${g.captionBn ? `<p class="text-xs text-slate-500 mt-1">${escapeHtml(g.captionBn)}</p>` : ''}
              </div>
            </div>`;
            })
            .join('')}
        </div>
      </section>`;
    }

    if (route === '/admission/') {
      const adm = data.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
      const totalSeats = (adm.classSeatFees || []).reduce((s, r) => s + (Number(r.totalSeats) || 0), 0);
      const vacantSeats = (adm.classSeatFees || []).reduce((s, r) => s + (Number(r.vacantSeats) || 0), 0);
      const firstSlide = (adm.heroSlides && adm.heroSlides[0]) || DEFAULT_ADMISSION_PORTAL_DATA.heroSlides[0];

      return `
      ${breadcrumbHtml}
      <section class="bg-emerald-950 text-white py-10 px-4">
        <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-8 space-y-3">
            <span class="text-xs font-bold uppercase tracking-wider text-amber-300">${escapeHtml(firstSlide.badgeBn)}</span>
            <h1 class="text-2xl sm:text-4xl font-extrabold">${escapeHtml(firstSlide.titleBn)}</h1>
            <p class="text-xs sm:text-sm text-emerald-100 leading-relaxed">${escapeHtml(firstSlide.subtitleBn)}</p>
            <p class="text-[11px] text-emerald-300">${escapeHtml(adm.policyAuthorityBn)}</p>
          </div>
          <div class="lg:col-span-4 bg-slate-900/90 border border-emerald-700/50 rounded-2xl p-5 space-y-2 text-xs">
            <h3 class="font-extrabold text-amber-300 text-sm border-b border-slate-800 pb-2">${escapeHtml(adm.academicSessionBn)} — সময়সূচি</h3>
            <div class="flex justify-between"><span>আবেদন শুরু:</span><strong>${escapeHtml(adm.applicationStartDateBn)}</strong></div>
            <div class="flex justify-between"><span>শেষ সময়:</span><strong class="text-amber-300">${escapeHtml(adm.applicationDeadlineBn)}</strong></div>
            <div class="flex justify-between"><span>লটারি/ফলাফল:</span><strong class="text-emerald-300">${escapeHtml(adm.lotteryOrResultDateBn)}</strong></div>
            <div class="flex justify-between"><span>মোট শূন্য আসন:</span><strong>${toBanglaDigits(vacantSeats)} টি (মোট ${toBanglaDigits(totalSeats)})</strong></div>
          </div>
        </div>
      </section>

      <section class="max-w-7xl mx-auto px-4 py-10 space-y-10">
        <!-- Roadmap -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          ${(adm.roadmapSteps || [])
            .map(
              (st) => `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-2xs">
              <div class="text-xs font-extrabold text-emerald-800">${escapeHtml(st.stepNumberBn)} · ${escapeHtml(st.timelineNoteBn)}</div>
              <h3 class="text-sm font-extrabold text-slate-900">${escapeHtml(st.titleBn)}</h3>
              <p class="text-xs text-slate-600">${escapeHtml(st.descriptionBn)}</p>
            </div>`
            )
            .join('')}
        </div>

        <!-- Policy Cards & Quotas -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${(adm.policyCards || [])
            .map(
              (pol) => `
            <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-2xs">
              <span class="text-[11px] font-bold text-emerald-800">${escapeHtml(pol.badgeBn)}</span>
              <h3 class="text-base font-extrabold text-slate-900">${escapeHtml(pol.titleBn)}</h3>
              <p class="text-xs text-slate-600">${escapeHtml(pol.summaryBn)}</p>
              <ul class="list-disc pl-4 space-y-1 text-xs text-slate-700">
                ${(pol.bulletPointsBn || []).map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
              </ul>
            </div>`
            )
            .join('')}
        </div>

        <!-- Class-wise Seats & Fees -->
        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div class="bg-emerald-950 text-white px-5 py-4">
            <h2 class="text-base sm:text-lg font-extrabold">শ্রেণিভিত্তিক অনুমোদিত আসন, বয়সসীমা ও ফি কাঠামো</h2>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                  <th class="p-3">শ্রেণি ও বিভাগ</th>
                  <th class="p-3 text-center">মোট আসন</th>
                  <th class="p-3 text-center">শূন্য আসন</th>
                  <th class="p-3 text-right">সেশন ফি</th>
                  <th class="p-3 text-right">ভর্তি ফি</th>
                  <th class="p-3 text-right">মাসিক বেতন</th>
                  <th class="p-3">বয়স ও যোগ্যতা</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${(adm.classSeatFees || [])
                  .map(
                    (r) => `
                  <tr>
                    <td class="p-3 font-bold text-slate-900">${escapeHtml(r.classNameBn)} (${escapeHtml(r.departmentBn)})</td>
                    <td class="p-3 text-center">${toBanglaDigits(r.totalSeats)}</td>
                    <td class="p-3 text-center font-extrabold text-emerald-800">${toBanglaDigits(r.vacantSeats)} টি</td>
                    <td class="p-3 text-right">${escapeHtml(r.sessionFeeBn)}</td>
                    <td class="p-3 text-right">${escapeHtml(r.admissionFeeBn)}</td>
                    <td class="p-3 text-right font-bold">${escapeHtml(r.monthlyTuitionBn)}</td>
                    <td class="p-3">${escapeHtml(r.minAgeRuleBn)} — ${escapeHtml(r.eligibilityNoteBn)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Online Admission Form & Slip -->
        <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs max-w-3xl mx-auto">
          <h3 class="font-bold text-base text-slate-900 mb-4">অনলাইন ভর্তি আবেদন ফরম (${escapeHtml(adm.academicSessionBn)})</h3>
          <form id="static-admission-form" class="space-y-4 text-xs">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold mb-1">শিক্ষার্থীর নাম (বাংলায়) *</label>
                <input id="adm-name" type="text" required class="w-full px-3 py-2 border rounded-lg bg-slate-50" />
              </div>
              <div>
                <label class="block font-semibold mb-1">ভর্তির শ্রেণি *</label>
                <select id="adm-grade" class="w-full px-3 py-2 border rounded-lg bg-slate-50">
                  <option value="৬ষ্ঠ শ্রেণি">৬ষ্ঠ শ্রেণি</option>
                  <option value="৭ম শ্রেণি">৭ম শ্রেণি</option>
                  <option value="৮ম শ্রেণি">৮ম শ্রেণি</option>
                  <option value="৯ম শ্রেণি">৯ম শ্রেণি</option>
                </select>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold mb-1">পিতার নাম *</label>
                <input id="adm-father" type="text" required class="w-full px-3 py-2 border rounded-lg bg-slate-50" />
              </div>
              <div>
                <label class="block font-semibold mb-1">অভিভাবকের মোবাইল নম্বর *</label>
                <input id="adm-mobile" type="tel" required class="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono" />
              </div>
            </div>
            <button type="submit" class="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg cursor-pointer">ভর্তি আবেদন দাখিল করুন ও প্রবেশপত্র স্লিপ নিন</button>
          </form>

          <div id="static-admission-slip" class="hidden space-y-4 text-xs">
            <div class="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 font-bold text-center">ভর্তি আবেদন সফলভাবে গৃহীত হয়েছে!</div>
            <div class="border-2 border-slate-800 p-5 rounded-xl space-y-2">
              <div class="text-center border-b pb-2 font-bold text-sm">${escapeHtml(
                data.profile.nameBn
              )} — ভর্তি আবেদন ও প্রবেশপত্র স্লিপ</div>
              <div>আবেদন আইডি: <strong id="slip-id" class="font-mono"></strong></div>
              <div>শিক্ষার্থীর নাম: <strong id="slip-name"></strong></div>
              <div>শ্রেণি: <strong id="slip-grade"></strong></div>
              <div>পিতার নাম: <strong id="slip-father"></strong></div>
              <div>মোবাইল: <strong id="slip-mobile" class="font-mono"></strong></div>
            </div>
            <button onclick="window.print()" class="px-4 py-2 bg-emerald-800 text-white font-bold rounded-lg cursor-pointer">স্লিপ প্রিন্ট করুন</button>
          </div>
        </div>
      </section>`;
    }

    if (route === '/online-school/') {
      const cfg = data.onlineSchoolConfig || {
        enabled: true,
        heroTitleBn: 'অনলাইন স্কুল ও ডিজিটাল ক্লাসরুম',
        heroSubtitleBn: 'প্রতিষ্ঠানের নিজস্ব মাল্টিমিডিয়া ক্লাস এবং জাতীয় শিক্ষক বাতায়নের লাইভ শিক্ষা উপকরণ',
        enableBatayonLiveFeed: true,
        batayonSections: {
          videos: true,
          presentations: true,
          pictures: true,
          blogs: true
        },
        cacheDurationMinutes: 45
      };
      const schoolClasses = (data.onlineClasses || [])
        .filter((c) => c.visible !== false)
        .sort((a, b) => a.order - b.order);

      const classesHtml = schoolClasses
        .map((item) => {
          const thumbSrc = resolveRelPath(onlineClassThumbMap[item.id] || heroBannerRel, isRoot);
          return `
          <article class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
            <div class="relative aspect-video bg-slate-900 overflow-hidden">
              <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(item.titleBn)}" class="w-full h-full object-cover" />
            </div>
            <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <p class="text-[11px] font-semibold text-emerald-800 mb-1">${escapeHtml(item.gradeBn)} · ${escapeHtml(item.subjectBn)}</p>
                <h3 class="text-sm font-bold text-slate-900 line-clamp-2">${escapeHtml(item.titleBn)}</h3>
                ${item.descriptionBn ? `<p class="text-xs text-slate-600 mt-1 line-clamp-2">${escapeHtml(item.descriptionBn)}</p>` : ''}
              </div>
              <div class="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>${escapeHtml(item.teacherNameBn)}${item.teacherDesignationBn ? ` · ${escapeHtml(item.teacherDesignationBn)}` : ''}</span>
                <a href="${escapeHtml(item.videoUrl)}" target="_blank" rel="noopener noreferrer" class="font-bold text-emerald-800 hover:underline">ক্লাস দেখুন ↗</a>
              </div>
            </div>
          </article>`;
        })
        .join('');

      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-4 py-10 space-y-10">
        <div class="bg-emerald-950 text-white rounded-2xl p-6 md:p-8 border border-emerald-800">
          <p class="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-2">ডিজিটাল শিক্ষা কার্যক্রম · শিক্ষক বাতায়ন লাইভ এগ্রিগেশন</p>
          <h2 class="text-2xl md:text-3xl font-extrabold">${escapeHtml(cfg.heroTitleBn)}</h2>
          <p class="text-xs md:text-sm text-emerald-100/90 mt-2 max-w-3xl">${escapeHtml(cfg.heroSubtitleBn)}</p>
        </div>

        <div class="space-y-4">
          <h3 class="text-lg font-extrabold text-slate-900 border-b border-slate-200 pb-2">প্রতিষ্ঠানের নিজস্ব অনলাইন ক্লাস (${toBanglaDigits(schoolClasses.length)}টি)</h3>
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            ${classesHtml || `<div class="col-span-full p-8 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">কোনো ক্লাস পাওয়া যায়নি।</div>`}
          </div>
        </div>

        ${
          cfg.enableBatayonLiveFeed
            ? `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <div>
              <h3 class="text-lg font-extrabold text-slate-900">জাতীয় শিক্ষক বাতায়ন (teachers.gov.bd) লাইভ কনটেন্ট</h3>
              <p class="text-xs text-slate-500">স্বয়ংক্রিয়ভাবে ব্রাউজারে শিক্ষক বাতায়নের সর্বশেষ ভিডিও, প্রেজেন্টেশন, ছবি ও ব্লগ লোড হয়</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <a href="https://www.teachers.gov.bd/contents/videos" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold">ভিডিও কনটেন্ট ↗</a>
              <a href="https://www.teachers.gov.bd/contents/presentation" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold">প্রেজেন্টেশন ↗</a>
              <a href="https://www.teachers.gov.bd/contents/pictures" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-bold">ছবি গ্যালারি ↗</a>
              <a href="https://www.teachers.gov.bd/blogs" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-amber-800 text-white text-xs font-bold">ব্লগ ↗</a>
            </div>
          </div>
          <div id="batayon-live-feed-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            <div class="col-span-full p-6 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">শিক্ষক বাতায়ন থেকে সর্বশেষ কনটেন্ট লোড হচ্ছে...</div>
          </div>
          <script>
            (function() {
              const grid = document.getElementById('batayon-live-feed-grid');
              if (!grid) return;
              const targetUrl = 'https://www.teachers.gov.bd/contents/videos';
              fetch('https://api.allorigins.win/get?url=' + encodeURIComponent(targetUrl))
                .then(r => r.json())
                .then(data => {
                  if (!data || !data.contents) throw new Error('Empty');
                  const doc = new DOMParser().parseFromString(data.contents, 'text/html');
                  const links = Array.from(doc.querySelectorAll('a[href*="/content/details/"]')).slice(0, 8);
                  if (!links.length) throw new Error('No links');
                  grid.innerHTML = links.map(a => {
                    const title = (a.textContent || 'শিক্ষক বাতায়ন কনটেন্ট').trim();
                    const href = a.getAttribute('href') || '';
                    const fullUrl = href.startsWith('http') ? href : 'https://www.teachers.gov.bd' + (href.startsWith('/') ? '' : '/') + href;
                    return '<article class="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between space-y-3"><div class="space-y-1"><p class="text-[11px] font-semibold text-emerald-800">জাতীয় শিক্ষক বাতায়ন · লাইভ কনটেন্ট</p><h4 class="text-sm font-bold text-slate-900 line-clamp-2">' + title + '</h4></div><div class="pt-2 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-500"><span>teachers.gov.bd</span><a href="' + fullUrl + '" target="_blank" rel="noopener noreferrer" class="font-bold text-emerald-800 hover:underline">বাতায়নে দেখুন ↗</a></div></article>';
                  }).join('');
                })
                .catch(() => {
                  grid.innerHTML = '<div class="col-span-full p-6 text-center text-xs text-slate-600 bg-white rounded-xl border border-slate-200">সরাসরি শিক্ষক বাতায়ন পোর্টাল থেকে ভিডিও, প্রেজেন্টেশন, ছবি ও ব্লগ দেখতে উপরের বাটনগুলোতে ক্লিক করুন।</div>';
                });
            })();
          </script>
        </div>`
            : ''
        }
      </section>`;
    }

    if (route === '/fees/') {
      const fp = data.feesPortal || DEFAULT_FEES_PORTAL_DATA;
      const feeRows = (fp.classFeeRows || []).filter((r) => r.visible !== false);
      const sessionHeads = (fp.sessionFeeHeads || []).filter((h) => h.visible !== false);
      const waivers = (fp.waiverCategories || []).filter((w) => w.visible !== false);
      const channels = (fp.paymentChannels || []).filter((c) => c.visible !== false);
      return `
      ${breadcrumbHtml}
      <section class="max-w-7xl mx-auto px-4 py-8 space-y-10">
        <div class="bg-emerald-950 text-white rounded-2xl p-6 sm:p-8 border-b-4 border-amber-500">
          <span class="inline-block px-3 py-1 rounded bg-amber-500/20 text-amber-300 text-xs font-bold mb-2">${escapeHtml(fp.policyMemoTitleBn)}</span>
          <h2 class="text-2xl sm:text-3xl font-bold">${escapeHtml(fp.heroSlides?.[0]?.titleBn || 'বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ও সেশন ফি নীতিমালা')}</h2>
          <p class="text-xs sm:text-sm text-emerald-100 mt-1">${escapeHtml(fp.policyAuthorityBn)}</p>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div class="p-5 border-b border-slate-200">
            <h3 class="text-lg font-bold text-slate-900">শ্রেণি ও বিভাগভিত্তিক অনুমোদিত টিউশন ও সেশন ফি চার্ট (${escapeHtml(fp.academicYearBn)})</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="bg-emerald-950 text-white">
                  <th class="p-3">শ্রেণি ও বিভাগ</th>
                  <th class="p-3 text-right">মাসিক বেতন</th>
                  <th class="p-3 text-right">বার্ষিক সেশন ফি</th>
                  <th class="p-3 text-right">ভর্তি/পুনঃভর্তি ফি</th>
                  <th class="p-3 text-right">পরীক্ষার ফি</th>
                  <th class="p-3 text-right">ভর্তিকালীন মোট দেয়</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${feeRows
                  .map(
                    (r) => `
                  <tr>
                    <td class="p-3 font-bold text-slate-900">${escapeHtml(r.classNameBn)} (${escapeHtml(r.departmentBn)})</td>
                    <td class="p-3 text-right font-bold text-emerald-800">${escapeHtml(r.monthlyTuitionBn)}</td>
                    <td class="p-3 text-right">${escapeHtml(r.sessionFeeBn)}</td>
                    <td class="p-3 text-right">${escapeHtml(r.admissionOrRenewalFeeBn)}</td>
                    <td class="p-3 text-right">${escapeHtml(r.halfYearlyExamFeeBn)}</td>
                    <td class="p-3 text-right font-bold text-emerald-950 bg-amber-50/60">${escapeHtml(r.totalAtAdmissionBn)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h3 class="text-lg font-bold text-slate-900">বার্ষিক সেশন ফি-এর খাতওয়ারি বিভাজন (সরকারি অনুমোদিত খাত)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            ${sessionHeads
              .map(
                (h) => `
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                <div class="flex justify-between text-[11px] text-slate-500">
                  <span>${escapeHtml(h.frequencyBn)}</span>
                  <span>সরকারি সীমা: ${escapeHtml(h.govCapRateBn)}</span>
                </div>
                <h4 class="font-bold text-sm text-slate-900">${escapeHtml(h.headNameBn)}</h4>
                <p class="text-slate-600">${escapeHtml(h.descriptionBn)}</p>
                <div class="pt-2 border-t border-slate-200 flex justify-between font-bold text-emerald-900">
                  <span>বিদ্যালয় নির্ধারিত হার:</span>
                  <span>${escapeHtml(h.schoolRateBn)}</span>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h3 class="text-base font-bold text-slate-900">ফ্রি-স্টুডেন্টশিপ ও বৃত্তি সুবিধা</h3>
            ${waivers
              .map(
                (w) => `
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                <div class="flex justify-between font-bold text-emerald-900">
                  <span>${escapeHtml(w.titleBn)}</span>
                  <span>${escapeHtml(w.badgeBn)}</span>
                </div>
                <p class="text-slate-600 mt-1">${escapeHtml(w.eligibilityBn)}</p>
              </div>`
              )
              .join('')}
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h3 class="text-base font-bold text-slate-900">ফি পরিশোধের অনুমোদিত মাধ্যম</h3>
            ${channels
              .map(
                (c) => `
              <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                <div class="font-bold text-slate-900">${escapeHtml(c.channelNameBn)} (${escapeHtml(c.badgeBn)})</div>
                <p class="text-emerald-900 font-semibold mt-0.5">${escapeHtml(c.accountDetailsBn)}</p>
                <p class="text-slate-600 mt-1">${escapeHtml(c.instructionsBn)}</p>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    if (route === '/privacy-policy/' || route === '/terms/' || route === '/disclaimer/') {
      const kind =
        route === '/privacy-policy/' ? 'privacy' : route === '/terms/' ? 'terms' : 'disclaimer';
      const legalDoc = buildUniqueLegalDocument(kind, data);
      return `
      ${breadcrumbHtml}
      <section class="py-10 px-4 bg-slate-50">
        <div class="max-w-4xl mx-auto space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 text-xs">
            <div class="flex flex-wrap items-center gap-3">
              <a href="${resolveRouteHref('/privacy-policy/', isRoot)}" class="${kind === 'privacy' ? 'font-bold text-slate-900 underline' : 'text-slate-600 hover:text-slate-900'}">গোপনীয়তা নীতিমালা</a>
              <span class="text-slate-300">·</span>
              <a href="${resolveRouteHref('/terms/', isRoot)}" class="${kind === 'terms' ? 'font-bold text-slate-900 underline' : 'text-slate-600 hover:text-slate-900'}">ব্যবহারের শর্তাবলি</a>
              <span class="text-slate-300">·</span>
              <a href="${resolveRouteHref('/disclaimer/', isRoot)}" class="${kind === 'disclaimer' ? 'font-bold text-slate-900 underline' : 'text-slate-600 hover:text-slate-900'}">ডিসক্লেইমার</a>
            </div>
            <span class="text-slate-500 font-mono">সর্বশেষ হালনাগাদ: ${escapeHtml(legalDoc.lastUpdatedBn)}</span>
          </div>
          <article class="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <header class="border-b border-slate-200 pb-5 space-y-1.5">
              <h1 class="text-xl sm:text-2xl font-bold text-slate-900">${escapeHtml(legalDoc.titleBn)}</h1>
              <p class="text-sm text-slate-600">${escapeHtml(legalDoc.subtitleBn)}</p>
              <p class="text-xs text-slate-500">${escapeHtml(data.profile.nameBn)} · ইআইআইএন: ${toBanglaDigits(data.profile.eiin)} · ${escapeHtml(data.profile.upazila)}, ${escapeHtml(data.profile.district)}</p>
            </header>
            <div class="space-y-6">
              ${legalDoc.sections
                .map(
                  (sec) => `
                <div class="space-y-2">
                  <h2 class="text-base sm:text-lg font-bold text-slate-900">${escapeHtml(sec.headingBn)}</h2>
                  <p class="text-sm text-slate-700 leading-relaxed whitespace-pre-line">${escapeHtml(sec.bodyBn)}</p>
                </div>`
                )
                .join('')}
            </div>
            <footer class="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <span>যোগাযোগ: ${escapeHtml(data.profile.email)} · ${toBanglaDigits(data.profile.phone || data.profile.mobile)}</span>
              <a href="${resolveRouteHref('/', isRoot)}" class="px-3.5 py-2 rounded-lg bg-slate-900 text-white font-semibold">মূল পাতায় ফিরুন</a>
            </footer>
          </article>
        </div>
      </section>`;
    }

    // Contact page
    return `
    ${breadcrumbHtml}
    <section class="max-w-7xl mx-auto px-4 py-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs items-start">
        <div class="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
          <h3 class="font-bold text-base text-slate-900">বিদ্যালয়ের ঠিকানা ও যোগাযোগ</h3>
          <p><strong>${escapeHtml(data.profile.nameBn)} (${escapeHtml(data.profile.nameEn)})</strong></p>
          <p>গ্রাম: ${escapeHtml(data.profile.village)}, মৌজা: ${escapeHtml(
      data.profile.mouza
    )}, ওয়ার্ড নং: ${escapeHtml(data.profile.ward)}</p>
          <p>ডাকঘর: ${escapeHtml(data.profile.postOffice)} (${escapeHtml(
      data.profile.postCode
    )}), ইউনিয়ন: ${escapeHtml(data.profile.union)}</p>
          <p>উপজেলা: ${escapeHtml(data.profile.upazila)}, জেলা: ${escapeHtml(data.profile.district)}</p>
          <p>ফোন: <strong class="font-mono">${escapeHtml(
            data.profile.phone
          )}</strong>, মোবাইল: <strong class="font-mono">${escapeHtml(data.profile.mobile)}</strong></p>
          <p>ইমেইল: <strong class="font-mono">${escapeHtml(data.profile.email)}</strong></p>
          <div class="pt-3 border-t border-slate-100">
            <button data-open-modal="static-hotlines-modal" class="w-full py-2 rounded-xl bg-emerald-900 text-white font-bold cursor-pointer">এক নজরে ২৩টি সরকারি জরুরি সেবা নম্বর দেখুন</button>
          </div>
        </div>
        <div class="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
          <h3 class="font-bold text-base text-slate-900">অনলাইন বার্তা ও অনুসন্ধান</h3>
          <form id="static-contact-form" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold mb-1">আপনার নাম *</label>
                <input type="text" required class="w-full px-3 py-2 border rounded-lg bg-slate-50" />
              </div>
              <div>
                <label class="block font-semibold mb-1">মোবাইল নম্বর *</label>
                <input type="tel" required class="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono" />
              </div>
            </div>
            <div>
              <label class="block font-semibold mb-1">আপনার বার্তা *</label>
              <textarea rows="4" required class="w-full px-3 py-2 border rounded-lg bg-slate-50"></textarea>
            </div>
            <button type="submit" class="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg cursor-pointer">বার্তা পাঠান</button>
          </form>
          <div id="static-contact-success" class="hidden p-6 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-center font-bold">
            আপনার বার্তা সফলভাবে গৃহীত হয়েছে! বিদ্যালয় প্রশাসন শীঘ্রই আপনার সাথে যোগাযোগ করবে।
          </div>
        </div>
      </div>
    </section>`;
  };

  // 4. Generate all standalone HTML pages with Noto Serif Bengali & Shared Modals
  publicRoutes.forEach(({ route, filePath }) => {
    const isRoot = route === '/';
    const depth = filePath.split('/').length - 1;
    currentRelPrefix = depth === 0 ? './' : '../'.repeat(depth);
    const meta = getDynamicPageMetadata(route, data);
    const pageTitle =
      route === '/'
        ? data.seo.metaTitle
        : `${meta.titleBn} | ${data.profile.nameBn} (${data.profile.nameEn})`;
    const pageDesc = route === '/' ? data.seo.metaDescription : meta.descBn;
    const canonicalHref = `${baseUrl}${route}`;
    const logoImg = resolveRelPath(logoRel, isRoot);
    const ogImg = resolveRelPath(ogImageRel || logoRel, isRoot);
    const favImg = resolveRelPath(faviconRel, isRoot);
    const scriptPath = `${currentRelPrefix}assets/main.js`;
    const hf = data.headerFooter;

    const desktopTitleSizeClass = {
      md: 'md:text-2xl lg:text-3xl',
      lg: 'md:text-2xl lg:text-[34px]',
      xl: 'md:text-3xl lg:text-[40px]',
      '2xl': 'md:text-4xl lg:text-[46px]'
    }[hf?.titleSizeDesktop || 'xl'] || 'md:text-3xl lg:text-[40px]';

    const mobileTitleSizeClass = {
      xs: 'text-sm sm:text-base',
      sm: 'text-base sm:text-lg',
      md: 'text-lg sm:text-xl',
      lg: 'text-xl sm:text-2xl',
      xl: 'text-2xl sm:text-3xl'
    }[hf?.titleSizeMobile || 'md'] || 'text-lg sm:text-xl';

    const rawMenuItems =
      data.menuItems && data.menuItems.length > 0 ? data.menuItems : defaultMenuItems;
    const visibleMenuItems = [...rawMenuItems]
      .filter((m) => m.visible !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const customFolders =
      data.headerFooter?.customMenuFolders && data.headerFooter.customMenuFolders.length > 0
        ? data.headerFooter.customMenuFolders
        : [
            { id: 'folder-about', labelBn: 'প্রতিষ্ঠান পরিচিতি', order: 1 },
            { id: 'folder-academic', labelBn: 'একাডেমিক ও ভর্তি', order: 2 },
            { id: 'folder-students', labelBn: 'শিক্ষার্থী কর্নার', order: 3 },
            { id: 'folder-more', labelBn: 'অন্যান্য তথ্য', order: 4 }
          ];

    const folderMap = new Map<string, string>();
    customFolders.forEach((f) => {
      folderMap.set(f.id, f.labelBn);
      if (f.id.startsWith('folder-')) {
        folderMap.set(f.id.replace('folder-', ''), f.labelBn);
      }
    });

    type StaticNavItem =
      | { type: 'link'; route: PageRoute; labelBn: string }
      | {
          type: 'dropdown';
          targetRoute?: PageRoute;
          labelBn: string;
          children: { route: PageRoute; labelBn: string }[];
        };

    const desktopNavCategories: StaticNavItem[] = [];
    const seenStaticIds = new Set<string>();

    visibleMenuItems.forEach((item) => {
      if (seenStaticIds.has(item.id)) return;

      const isChildOfAnotherItem = Boolean(item.parentId);
      const isAssignedToFolder = Boolean(
        item.folderId || (item.parentGroup && item.parentGroup !== 'none')
      );

      if (!isChildOfAnotherItem && !isAssignedToFolder) {
        seenStaticIds.add(item.id);

        const directChildren = visibleMenuItems.filter((c) => c.parentId === item.id);
        if (directChildren.length > 0) {
          desktopNavCategories.push({
            type: 'dropdown',
            labelBn: item.labelBn,
            targetRoute: item.route as PageRoute,
            children: directChildren.map((c) => {
              seenStaticIds.add(c.id);
              return {
                route: c.route as PageRoute,
                labelBn: c.labelBn
              };
            })
          });
        } else {
          desktopNavCategories.push({
            type: 'link',
            route: item.route as PageRoute,
            labelBn: item.labelBn
          });
        }
      } else if (isAssignedToFolder && !isChildOfAnotherItem) {
        const folderKey = item.folderId || item.parentGroup || '';
        const folderTitle =
          folderMap.get(folderKey) || item.parentGroupLabelBn || 'মেন্যু';

        const folderChildren = visibleMenuItems.filter(
          (c) =>
            !seenStaticIds.has(c.id) &&
            ((c.folderId && c.folderId === folderKey) ||
              (c.parentGroup && c.parentGroup === folderKey) ||
              (folderKey.startsWith('folder-') &&
                c.parentGroup === folderKey.replace('folder-', '')) ||
              (!folderKey.startsWith('folder-') && c.folderId === `folder-${folderKey}`))
        );

        if (folderChildren.length > 0) {
          folderChildren.forEach((c) => seenStaticIds.add(c.id));
          desktopNavCategories.push({
            type: 'dropdown',
            labelBn: folderTitle,
            targetRoute: folderChildren[0]?.route as PageRoute,
            children: folderChildren.map((c) => ({
              route: c.route as PageRoute,
              labelBn: c.labelBn
            }))
          });
        }
      }
    });

    const activeThemePrimary = data.theme?.primaryColor || '#006A4E';
    const activeThemeDark = data.theme?.primaryDarkColor || '#004734';
    const activeThemeAccent = data.theme?.accentColor || '#D97706';
    const fontFamilies: Record<string, string> = {
      editorial_serif: "'Noto Serif Bengali', Georgia, serif",
      modern_sans: "'Noto Sans Bengali', sans-serif",
      classic_bangla: "'Hind Siliguri', sans-serif"
    };
    const activeFontFamily = (data.theme?.fontStyle && fontFamilies[data.theme.fontStyle]) || fontFamilies.editorial_serif;

    const menuFontSizeClass = {
      sm: 'text-xs lg:text-sm',
      base: 'text-sm lg:text-[15px]',
      lg: 'text-base lg:text-[17px]'
    }[hf?.menuFontSize || 'base'] || 'text-sm lg:text-[15px]';

    const headerPaddingClass = {
      compact: 'py-2 md:py-2.5',
      normal: 'py-3 md:py-3.5',
      spacious: 'py-4 md:py-5'
    }[hf?.headerPadding || 'normal'] || 'py-3 md:py-3.5';

    const menuBarStyles = {
      emerald_solid: {
        barBg: `style="background-color: ${activeThemePrimary}" class="hidden md:block text-white shadow-xs"`,
        activeBtn: 'bg-amber-400 text-slate-950 font-bold shadow-xs',
        idleBtn: 'text-white/95 hover:bg-white/15 hover:text-white',
        dropdownBg: 'bg-slate-900/95 backdrop-blur-md text-white border-white/10',
        dropdownIdle: 'text-slate-200 hover:bg-white/15 hover:text-white'
      },
      crimson_accent: {
        barBg: `style="background-color: ${activeThemePrimary}" class="hidden md:block text-white border-b-4 border-rose-700 shadow-xs"`,
        activeBtn: 'bg-rose-700 text-white font-bold shadow-xs',
        idleBtn: 'text-white/95 hover:bg-white/15 hover:text-white',
        dropdownBg: 'bg-slate-900/95 backdrop-blur-md text-white border-white/10',
        dropdownIdle: 'text-slate-200 hover:bg-white/15 hover:text-white'
      },
      dark_slate: {
        barBg: `class="hidden md:block bg-slate-900 text-white border-b-2 border-amber-500 shadow-xs"`,
        activeBtn: 'bg-amber-400 text-slate-950 font-bold shadow-xs',
        idleBtn: 'text-slate-200 hover:bg-slate-800 hover:text-white',
        dropdownBg: 'bg-slate-900/95 backdrop-blur-md text-white border-slate-700',
        dropdownIdle: 'text-slate-200 hover:bg-slate-800 hover:text-white'
      },
      white_bordered: {
        barBg: `class="hidden md:block bg-white text-slate-800 border-b-2 border-emerald-700/20 shadow-2xs"`,
        activeBtn: 'bg-[#006A4E] text-white font-bold shadow-xs',
        idleBtn: 'text-slate-700 hover:bg-emerald-50 hover:text-[#006A4E]',
        dropdownBg: 'bg-white text-slate-800 border-slate-200',
        dropdownIdle: 'text-slate-700 hover:bg-emerald-50 hover:text-[#006A4E]'
      }
    }[hf?.menuStyle || 'emerald_solid'] || {
      barBg: `style="background-color: ${activeThemePrimary}" class="hidden md:block text-white shadow-xs"`,
      activeBtn: 'bg-amber-400 text-slate-950 font-bold shadow-xs',
      idleBtn: 'text-white/95 hover:bg-white/15 hover:text-white',
      dropdownBg: 'bg-slate-900/95 backdrop-blur-md text-white border-white/10',
      dropdownIdle: 'text-slate-200 hover:bg-white/15 hover:text-white'
    };

    const navLinksHtml = desktopNavCategories
      .map((item) => {
        if (item.type === 'link') {
          const active = item.route === route;
          return `<a href="${resolveRouteHref(item.route, isRoot)}" class="px-3 py-1.5 ${menuFontSizeClass} font-bold rounded-lg whitespace-nowrap transition-colors ${
            active ? menuBarStyles.activeBtn : menuBarStyles.idleBtn
          }">${escapeHtml(item.labelBn)}</a>`;
        }

        const isChildActive = item.children?.some((c) => c.route === route);
        return `
        <div class="relative group">
          <a href="${resolveRouteHref(item.targetRoute || item.children[0]?.route || '/', isRoot)}" class="flex items-center gap-1 px-3 py-1.5 ${menuFontSizeClass} font-bold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
            isChildActive ? menuBarStyles.activeBtn : menuBarStyles.idleBtn
          }">
            <span>${escapeHtml(item.labelBn)}</span>
            <span class="text-xs">▾</span>
          </a>
          <div class="absolute left-0 top-full hidden group-hover:block pt-1 z-50">
            <div class="w-56 ${menuBarStyles.dropdownBg} rounded-xl shadow-2xl border p-1.5 space-y-0.5">
              ${(item.children || [])
                .map((child) => {
                  const active = child.route === route;
                  return `<a href="${resolveRouteHref(child.route, isRoot)}" class="block px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                    active ? menuBarStyles.activeBtn : menuBarStyles.dropdownIdle
                  }">${escapeHtml(child.labelBn)}</a>`;
                })
                .join('\n              ')}
            </div>
          </div>
        </div>`;
      })
      .join('\n            ');

    const mobileNavLinksHtml = desktopNavCategories
      .map((item, idx) => {
        if (item.type === 'link') {
          const active = item.route === route;
          return `<a href="${resolveRouteHref(item.route, isRoot)}" class="block px-3.5 py-2.5 text-xs font-bold rounded-xl ${
            active ? 'bg-emerald-900 text-white' : 'text-slate-800 hover:bg-slate-100'
          }">${escapeHtml(item.labelBn)}</a>`;
        }
        const isChildActive = item.children?.some((c) => c.route === route);
        const folderId = `mob-folder-${idx}`;
        return `
        <div class="rounded-xl border border-slate-200/80 overflow-hidden bg-slate-50/50">
          <button type="button" data-mobile-folder-toggle="${folderId}" class="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold cursor-pointer ${
            isChildActive ? 'bg-emerald-900 text-white' : 'text-slate-800 hover:bg-slate-100'
          }">
            <span>${escapeHtml(item.labelBn)}</span>
            <span data-mobile-folder-arrow class="transition-transform ${isChildActive ? 'rotate-180' : ''}">▾</span>
          </button>
          <div data-mobile-folder-panel="${folderId}" class="${isChildActive ? '' : 'hidden'} px-2 py-1.5 space-y-1 bg-white border-t border-slate-100">
            ${(item.children || [])
              .map((child) => {
                const active = child.route === route;
                return `<a href="${resolveRouteHref(child.route, isRoot)}" class="block px-3 py-2 text-xs font-semibold rounded-lg ${
                  active ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-700 hover:bg-slate-100'
                }">↳ ${escapeHtml(child.labelBn)}</a>`;
              })
              .join('\n            ')}
          </div>
        </div>`;
      })
      .join('\n          ');

    const legalDisclaimer =
      hf?.legalDisclaimerBn ||
      'এই ওয়েবসাইটটি গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের শিক্ষা মন্ত্রণালয় ও বাংলাদেশ শিক্ষাতথ্য ও পরিসংখ্যান ব্যুরো (ব্যানবেইস)-এর পাবলিক ডোমেইনে প্রকাশিত প্রাতিষ্ঠানিক তথ্যের ভিত্তিতে জনস্বার্থে ও শিক্ষাপ্রতিষ্ঠানের ডিজিটাল প্রদর্শনের উদ্দেশ্যে তৈরি করা হয়েছে।';
    const legalTermsPoints = hf?.legalTermsPointsBn || [];
    const todayBanglaDate = new Intl.DateTimeFormat('bn-BD', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());

    const pageHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(pageDesc)}" />
  <meta name="keywords" content="${escapeHtml(data.seo.keywords)}" />
  <link rel="canonical" href="${canonicalHref}" />
  <link rel="icon" href="${favImg}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(pageDesc)}" />
  <meta property="og:url" content="${canonicalHref}" />
  <meta property="og:image" content="${ogImg}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${PUBLIC_GOOGLE_FONTS_HREF}" rel="stylesheet" />
  <link rel="stylesheet" href="${currentRelPrefix}assets/style.css" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {
      --theme-primary: ${activeThemePrimary};
      --theme-primary-dark: ${activeThemeDark};
      --theme-accent: ${activeThemeAccent};
      --theme-font: ${activeFontFamily};
    }
    ${buildStaticTypographyCss(data.theme)}
    html, body {
      overflow-x: hidden;
      max-width: 100vw;
      font-family: var(--pub-font-body, var(--theme-font));
      line-height: 1.75;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: var(--pub-font-heading, var(--theme-font));
      overflow-wrap: break-word;
      word-break: break-word;
    }
    p, span, a, li, td, th, div {
      overflow-wrap: break-word;
    }
    p { line-height: 1.82; margin-bottom: 0.65em; }
    p:last-child { margin-bottom: 0; }
    img, svg, video, canvas, iframe { max-width: 100%; }
    .smart-table-scroll {
      width: 100%;
      max-width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .section-tone-white { background-color: #ffffff; }
    .section-tone-slate { background-color: #f8fafc; }
    .section-tone-emerald { background-color: #f0fdf4; }
    .section-tone-amber { background-color: #fffbeb; }
    @keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
    .animate-marquee { display: inline-block; white-space: nowrap; animation: marquee ${(data.noticeBoardConfig || (data as any).noticeConfig)?.tickerSpeedSeconds || 34}s linear infinite; }
    @keyframes marqueeInfinite { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
    .animate-marquee-infinite { display: inline-flex; width: max-content; white-space: nowrap; animation: marqueeInfinite ${(data.noticeBoardConfig || (data as any).noticeConfig)?.tickerSpeedSeconds || 34}s linear infinite; }
    .animate-marquee-infinite:hover { animation-play-state: paused; }
    @keyframes verticalNoticeScroll { 0% { transform: translateY(0); } 100% { transform: translateY(-50%); } }
    .animate-vertical-notice { animation: verticalNoticeScroll ${(data.noticeBoardConfig || (data as any).noticeConfig)?.heroNoticeSpeedSeconds || 28}s linear infinite; }
    .animate-vertical-notice:hover { animation-play-state: paused; }
    @keyframes staffScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
    .animate-staff-scroll { display: flex; width: max-content; animation: staffScroll 42s linear infinite; }
    .animate-staff-scroll:hover { animation-play-state: paused; }
  </style>
  ${
    (data.adsConfig?.servicePlan === 'free_with_ads' || data.adsConfig?.selfMonetizationEnabled) &&
    ((data.adsConfig as any)?.globalMode === 'adsense' || data.adsConfig?.monetizationProvider === 'adsense') &&
    data.adsConfig?.adsensePublisherId?.trim()
      ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escapeHtml(
          data.adsConfig.adsensePublisherId.trim()
        )}" crossorigin="anonymous"></script>`
      : (data.adsConfig?.servicePlan === 'free_with_ads' || data.adsConfig?.selfMonetizationEnabled) &&
        ((data.adsConfig as any)?.globalMode === 'other_network' || data.adsConfig?.monetizationProvider === 'other_network') &&
        data.adsConfig?.otherNetworkHeaderCode?.trim()
      ? data.adsConfig.otherNetworkHeaderCode
      : ''
  }
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "${escapeHtml(data.profile.nameBn)}",
    "alternateName": "${escapeHtml(data.profile.nameEn)}",
    "url": "${canonicalHref}",
    "foundingDate": "${escapeHtml(data.profile.estDate || '1993-01-01')}",
    "email": "${escapeHtml(data.profile.email)}",
    "telephone": "${escapeHtml(data.profile.phone)}",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "${escapeHtml(data.profile.village)}, ${escapeHtml(data.profile.union)}, Ward ${escapeHtml(
      data.profile.ward
    )}",
      "addressLocality": "${escapeHtml(data.profile.upazila)}",
      "addressRegion": "${escapeHtml(data.profile.district)}",
      "postalCode": "${escapeHtml(data.profile.postCode)}",
      "addressCountry": "BD"
    }
  }
  </script>
</head>
<body class="public-website-root bg-slate-50 text-slate-800 min-h-screen flex flex-col antialiased">
  <!-- Up-Scroll Sticky Header -->
  <header id="site-sticky-header" class="w-full bg-white border-b border-slate-200 sticky top-0 z-40 transition-transform duration-300">
    <!-- Mobile Top Bar (Date Left, EMS Right) -->
    <div style="background-color: ${activeThemeDark}" class="md:hidden text-emerald-50 text-[11px] py-1.5 px-3 border-b border-emerald-800/60">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-2">
        <span class="truncate text-emerald-100 font-medium">📅 ${todayBanglaDate}</span>
        ${
          hf?.showEmsBtn ?? true
            ? `<a href="${escapeHtml(
                hf?.emsBtnUrl || 'https://biddalok.nicetrix.com/app'
              )}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-bold text-[10.5px] shrink-0">🔒 ${escapeHtml(
                hf?.emsBtnLabelBn || 'ইএমএস লগইন'
              )}</a>`
            : ''
        }
      </div>
    </div>

    <!-- Desktop Top Bar -->
    <div style="background-color: ${activeThemeDark}" class="hidden md:block text-emerald-50 text-xs py-1.5 px-4 border-b border-emerald-800/60">
      <div class="max-w-7xl mx-auto flex justify-between items-center">
        <div class="flex items-center gap-3.5">
          <span>ইআইআইএন: <strong class="text-white">${toBanglaDigits(data.profile.eiin)}</strong></span>
          <span>|</span>
          <span>বিদ্যালয় কোড: <strong class="text-white">${toBanglaDigits(data.profile.schoolCode)}</strong></span>
          <span>|</span>
          <span>স্থাপিত: <strong class="text-white">${toBanglaDigits(data.profile.estDate)} খ্রি.</strong></span>
          ${
            data.profile.mpoStatus
              ? `<span>|</span><span class="px-2 py-0.5 rounded bg-emerald-800/80 text-amber-300 font-semibold">${escapeHtml(
                  data.profile.mpoStatus
                )}</span>`
              : ''
          }
        </div>
        <div class="flex items-center gap-4">
          ${
            hf?.showTopMenu !== false &&
            (hf?.topMenuItems || []).filter((t) => t.visible !== false).length > 0
              ? `<div class="flex items-center gap-3 border-r border-white/20 pr-3">
              ${(hf?.topMenuItems || [])
                .filter((t) => t.visible !== false)
                .map(
                  (t) =>
                    `<a href="${escapeHtml(t.url)}" ${
                      t.openInNewTab ? 'target="_blank" rel="noopener noreferrer"' : ''
                    } class="text-white hover:text-amber-300 transition-colors">${escapeHtml(
                      t.labelBn
                    )}</a>`
                )
                .join(' · ')}
            </div>`
              : ''
          }
          <span class="text-emerald-200 hidden xl:inline">📅 ${todayBanglaDate}</span>
          <span>ফোন: ${toBanglaDigits(data.profile.phone)}</span>
          <span>ইমেইল: ${escapeHtml(data.profile.email)}</span>
        </div>
      </div>
    </div>

    <!-- Main Identity Header with Academic Vector Pattern -->
    <div class="relative bg-gradient-to-r from-emerald-50/70 via-slate-50/90 to-amber-50/50 ${headerPaddingClass} px-4 border-b border-emerald-900/10 overflow-hidden">
      <!-- Traditional Bengali/Islamic Geometric Medallion Lattice Vector Pattern -->
      <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-30 z-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 300" preserveAspectRatio="none">
        <defs>
          <pattern id="static-header-lattice" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M30 0 L60 30 L30 60 L0 30 Z" fill="none" stroke="${activeThemePrimary}" stroke-width="0.8" stroke-opacity="0.18" />
            <circle cx="30" cy="30" r="12" fill="none" stroke="${activeThemePrimary}" stroke-width="0.6" stroke-opacity="0.15" />
            <circle cx="30" cy="30" r="3" fill="${activeThemePrimary}" fill-opacity="0.22" />
            <circle cx="0" cy="0" r="4" fill="${activeThemeAccent}" fill-opacity="0.18" />
            <circle cx="60" cy="60" r="4" fill="${activeThemeAccent}" fill-opacity="0.18" />
            <path d="M30 8 L37 23 L52 30 L37 37 L30 52 L23 37 L8 30 L23 23 Z" fill="none" stroke="${activeThemeAccent}" stroke-width="0.5" stroke-opacity="0.15" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#static-header-lattice)" />
      </svg>
      <div class="relative z-10 max-w-7xl mx-auto flex items-center justify-between gap-4">
        <a href="${resolveRouteHref('/', isRoot)}" class="flex items-center gap-3.5 md:gap-4 min-w-0 flex-1">
          <div style="width:${hf?.logoSizePx || 72}px;height:${hf?.logoSizePx || 72}px" class="${
      hf?.logoDisplayMode === 'transparent'
        ? 'flex items-center justify-center shrink-0 overflow-hidden'
        : 'rounded-full bg-emerald-50 border-2 border-[#006A4E]/30 p-1 flex items-center justify-center shrink-0 overflow-hidden'
    }">
            <img src="${logoImg}" alt="${escapeHtml(data.profile.nameBn)}" class="w-full h-full object-contain ${
      hf?.logoDisplayMode === 'transparent' ? '' : 'rounded-full'
    }" />
          </div>
          <div class="min-w-0 flex-1 text-center md:text-left py-0.5">
            <h1 class="${mobileTitleSizeClass} ${desktopTitleSizeClass} font-extrabold text-[#00523B] pt-1.5 pb-1 leading-[1.35] tracking-tight break-words">${escapeHtml(
      data.profile.nameBn
    )}</h1>
            <p class="text-[11px] sm:text-xs md:text-sm text-slate-600 font-medium leading-snug break-words">ডাকঘর: ${escapeHtml(
              data.profile.postOffice
            )} (${toBanglaDigits(data.profile.postCode)}), ${escapeHtml(data.profile.upazila)}, ${escapeHtml(
      data.profile.district
    )}</p>
          </div>
        </a>

        <div class="hidden md:flex items-center gap-2.5 shrink-0">
          <a href="${resolveRouteHref(
            '/admission/',
            isRoot
          )}" class="px-4 py-2.5 bg-[#006A4E] hover:bg-[#00523B] text-white text-xs lg:text-sm font-bold rounded-xl">অনলাইন ভর্তি আবেদন</a>
          ${
            hf?.showEmsBtn ?? true
              ? `<a href="${escapeHtml(
                  hf?.emsBtnUrl || 'https://biddalok.nicetrix.com/app'
                )}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs lg:text-sm font-extrabold rounded-xl shrink-0">🔒 ${escapeHtml(
                  hf?.emsBtnLabelBn || 'ইএমএস লগইন'
                )}</a>`
              : ''
          }
        </div>

        <button id="mobile-menu-btn" class="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer" aria-label="মেন্যু">
          ☰
        </button>
      </div>
    </div>

    <!-- Desktop Navigation Bar -->
    <div ${menuBarStyles.barBg}>
      <div class="max-w-7xl mx-auto px-4 py-1.5">
        <nav class="flex flex-wrap items-center justify-start gap-1 lg:gap-2">
          ${navLinksHtml}
        </nav>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div id="mobile-nav-drawer" class="hidden md:hidden bg-white border-t border-slate-200 px-4 py-3 shadow-lg space-y-2 max-h-[80vh] overflow-y-auto">
      <div class="space-y-1.5">
        ${mobileNavLinksHtml}
      </div>
      <div class="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
        <a href="${resolveRouteHref('/admission/', isRoot)}" class="block w-full text-center py-2.5 bg-[#006A4E] text-white font-bold text-xs rounded-xl">অনলাইন ভর্তি আবেদন</a>
        ${
          hf?.showEmsBtn ?? true
            ? `<a href="${escapeHtml(
                hf?.emsBtnUrl || 'https://biddalok.nicetrix.com/app'
              )}" target="_blank" rel="noopener noreferrer" class="block w-full text-center py-2.5 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl">🔒 ${escapeHtml(
                hf?.emsBtnLabelBn || 'ইএমএস লগইন'
              )} ↗</a>`
            : ''
        }
      </div>
    </div>
  </header>

  ${renderStaticAdSlot('header_bottom', isRoot, route)}

  <!-- Main Page Content -->
  <main class="flex-1">
    ${renderPageBody(route, isRoot)}
    ${route !== '/' ? renderStaticAdSlot('page_bottom', isRoot, route) : ''}
  </main>

  ${renderStaticAdSlot('footer_top', isRoot, route)}

  <!-- Public Footer -->
  <footer class="bg-slate-900 text-slate-300 border-t-4 border-[#006A4E] mt-12">
    <div class="max-w-7xl mx-auto px-4 py-10 md:py-12">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div class="space-y-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-full bg-white p-1 flex items-center justify-center shrink-0">
              <img src="${resolveRelPath(footerCustomLogoRel || logoRel, isRoot)}" alt="${escapeHtml(data.profile.nameBn)}" class="w-full h-full object-contain rounded-full" />
            </div>
            <div>
              <h3 class="text-base font-bold text-white leading-snug">${escapeHtml(data.profile.nameBn)}</h3>
              <p class="text-xs text-emerald-400 font-medium">${escapeHtml(data.profile.upazila)}, ${escapeHtml(
      data.profile.district
    )}</p>
            </div>
          </div>
          <p class="text-xs text-slate-400 leading-relaxed line-clamp-3">${escapeHtml(hf?.footerAboutTextBn || data.profile.historyBn)}</p>
          <div class="pt-1 flex flex-wrap gap-2 text-[11px]">
            ${(
              hf?.footerBadges && hf.footerBadges.length > 0
                ? hf.footerBadges
                : [
                    { id: 'b-eiin', labelBn: 'ইআইআইএন', valueBn: data.profile.eiin },
                    { id: 'b-code', labelBn: 'কোড', valueBn: data.profile.schoolCode },
                    { id: 'b-est', labelBn: 'প্রতিষ্ঠাকাল', valueBn: data.profile.estDate }
                  ]
            )
              .map(
                (b) =>
                  `<span class="px-2.5 py-1 rounded bg-slate-800 text-emerald-300 font-medium border border-slate-700">${escapeHtml(
                    b.labelBn
                  )}: ${toBanglaDigits(b.valueBn)}</span>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <h4 class="text-sm font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-800">গুরুত্বপূর্ণ পাতা</h4>
          <ul class="grid grid-cols-2 gap-2 text-xs">
            ${(
              hf?.footerQuickLinks && hf.footerQuickLinks.length > 0
                ? hf.footerQuickLinks.filter((q) => q.visible !== false)
                : publicRoutes.map((r) => ({ route: r.route, titleBn: r.labelBn, labelBn: r.labelBn }))
            )
              .map((r) => {
                const title = ('labelBn' in r && r.labelBn) || r.titleBn || 'পাতা';
                return `<li><a href="${resolveRouteHref(r.route, isRoot)}" class="hover:text-emerald-400 transition-colors">${escapeHtml(
                  title
                )}</a></li>`;
              })
              .join('')}
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-800">সরকারি শিক্ষা বাতায়ন লিংক</h4>
          <ul class="space-y-2 text-xs">
            ${(
              hf?.footerGovLinks && hf.footerGovLinks.length > 0
                ? hf.footerGovLinks.filter((g) => g.visible !== false)
                : [
                    { titleBn: 'শিক্ষা মন্ত্রণালয়', url: 'https://moedu.gov.bd/' },
                    { titleBn: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', url: 'https://dshe.gov.bd/' },
                    { titleBn: 'বাংলাদেশ শিক্ষাতথ্য ও পরিসংখ্যান ব্যুরো (ব্যানবেইস)', url: 'https://banbeis.gov.bd/' },
                    { titleBn: 'কুমিল্লা শিক্ষা বোর্ড', url: 'https://comillaboard.portal.gov.bd/' },
                    { titleBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)', url: 'https://nctb.gov.bd/' },
                    { titleBn: 'শিক্ষক বাতায়ন', url: 'https://www.teachers.gov.bd/' }
                  ]
            )
              .map(
                (g) =>
                  `<li><a href="${escapeHtml(
                    g.url
                  )}" target="_blank" rel="noopener noreferrer" class="hover:text-emerald-400">↗ ${escapeHtml(
                    g.titleBn
                  )}</a></li>`
              )
              .join('')}
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-800">যোগাযোগ ও অবস্থান</h4>
          <div class="bg-slate-800/80 rounded-xl p-3.5 border border-slate-700/80 space-y-2 text-xs">
            <p class="text-slate-300"><span class="text-slate-400">ঠিকানা:</span> ${escapeHtml(
              data.profile.village
            )}, ডাকঘর: ${escapeHtml(data.profile.postOffice)} (${toBanglaDigits(
      data.profile.postCode
    )}), ${escapeHtml(data.profile.upazila)}, ${escapeHtml(data.profile.district)}</p>
            <p class="text-slate-300"><span class="text-slate-400">মোবাইল:</span> ${toBanglaDigits(
              data.profile.phone
            )}, ${toBanglaDigits(data.profile.mobile)}</p>
            <p class="text-slate-300 break-all"><span class="text-slate-400">ইমেইল:</span> ${escapeHtml(
              data.profile.email
            )}</p>
            <div class="pt-1.5 border-t border-slate-700/70 text-emerald-400 font-semibold">✓ ব্যানবেইস ভেরিফাইড প্রতিষ্ঠান</div>
          </div>
        </div>
      </div>

      ${
        hf?.enableClaimSection ?? true
          ? `<div class="mt-8 pt-6 border-t border-slate-800/90">
        <div class="rounded-xl bg-slate-800/50 border border-slate-700/70 px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <div class="flex flex-col sm:flex-row items-center gap-2.5 text-xs text-slate-300">
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shrink-0">✨ সৌজন্য উপহার</span>
            <p class="leading-relaxed">
              ${escapeHtml(
                data.profile.nameBn
              )}-এর ডিজিটাল প্রদর্শনের লক্ষ্যে উন্মুক্ত সরকারি তথ্যের আলোকে পোর্টালটি নির্মিত। প্রতিষ্ঠান প্রধান বা কর্তৃপক্ষ বিনামূল্যে অফিশিয়াল ডোমেইন ও পূর্ণ অ্যাডমিন নিয়ন্ত্রণ গ্রহণ করতে পারেন।
              <button data-open-modal="static-legal-modal" class="ml-1.5 text-emerald-400 hover:text-emerald-300 underline font-medium cursor-pointer">[তথ্যসূত্র ও নীতিমালা]</button>
            </p>
          </div>
          <a href="${escapeHtml(
            hf?.claimUrl || 'https://softdows.com'
          )}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shrink-0">${escapeHtml(
              hf?.claimButtonLabelBn || 'অফিশিয়াল নিয়ন্ত্রণ বুঝে নিন'
            )} ↗</a>
        </div>
      </div>`
          : ''
      }
    </div>

    <div class="bg-slate-950 py-3.5 px-4 text-xs text-slate-400 border-t border-slate-800/80">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-center md:text-left">
        <p>© ${toBanglaDigits(new Date().getFullYear())} ${escapeHtml(data.profile.nameBn)}। সর্বস্বত্ব সংরক্ষিত।</p>
        <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          ${
            data.adsConfig?.legalPages?.enabled !== false
              ? `<a href="${resolveRouteHref('/privacy-policy/', isRoot)}" class="hover:text-emerald-400 transition-colors">গোপনীয়তা নীতিমালা</a>
                 <span class="text-slate-700">·</span>
                 <a href="${resolveRouteHref('/terms/', isRoot)}" class="hover:text-emerald-400 transition-colors">ব্যবহারের শর্তাবলি</a>
                 <span class="text-slate-700">·</span>
                 <a href="${resolveRouteHref('/disclaimer/', isRoot)}" class="hover:text-emerald-400 transition-colors">ডিসক্লেইমার</a>`
              : ''
          }
          ${
            (hf?.downFooterMode === 'both' || hf?.downFooterMode === 'footer_menu') &&
            hf?.footerMenuItems &&
            hf.footerMenuItems.length > 0
              ? hf.footerMenuItems
                  .filter((m) => m.visible !== false)
                  .map(
                    (m) =>
                      `<span class="text-slate-700">·</span><a href="${escapeHtml(m.url)}" ${
                        m.openInNewTab ? 'target="_blank" rel="noopener noreferrer"' : ''
                      } class="hover:text-emerald-400 transition-colors">${escapeHtml(m.labelBn)}</a>`
                  )
                  .join('')
              : ''
          }
        </div>
        ${
          hf?.downFooterMode === 'both' || hf?.downFooterMode === 'developer' || !hf?.downFooterMode
            ? `<p>কারিগরি পরিকল্পনা, ডিজাইন ও সৌজন্যে: <a href="${escapeHtml(
                hf?.developerUrl || 'https://softdows.com'
              )}" target="_blank" rel="noopener noreferrer" class="text-emerald-400 hover:text-amber-300 font-bold">${escapeHtml(
                hf?.developerBrandName || 'Softdows'
              )}</a></p>`
            : ''
        }
      </div>
    </div>
  </footer>

  <!-- Interactive Modal 1: All 23 National Emergency Hotlines -->
  <div id="static-hotlines-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
      <div class="bg-gradient-to-r from-[#004734] to-[#006A4E] text-white px-5 py-4 flex items-center justify-between">
        <div>
          <h3 class="font-bold text-base sm:text-lg">জাতীয় জরুরি সেবা ও সরকারি হটলাইন ডিরেক্টরি (২৩টি)</h3>
          <p class="text-xs text-emerald-200">যেকোনো নম্বরে ক্লিক করলে সরাসরি কল ডায়াল হবে</p>
        </div>
        <button data-close-modal="static-hotlines-modal" class="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer">✕</button>
      </div>
      <div class="p-4 bg-slate-50 border-b border-slate-200">
        <input id="hotline-search-input" type="text" placeholder="সেবার নাম বা নম্বর দিয়ে খুঁজুন (যেমন: ৯৯৯, ৩৩৩, ফায়ার সার্ভিস)..." class="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm" />
      </div>
      <div class="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        ${EMERGENCY_HOTLINES.map(
          (h) => `
          <a href="tel:${h.dial}" data-hotline-item="${h.codeBn} ${h.dial} ${escapeHtml(
            h.titleBn
          )}" class="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:border-emerald-600 bg-white transition-all">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="min-w-[58px] h-10 px-2 rounded-lg bg-gradient-to-br ${
                h.color
              } text-white flex flex-col items-center justify-center shrink-0">
                <span class="text-[8px] text-white/80 font-medium leading-none">হটলাইন</span>
                <span class="text-xs sm:text-sm font-extrabold leading-tight">${h.codeBn}</span>
              </div>
              <div class="min-w-0">
                <h4 class="text-xs font-bold text-slate-900 break-words leading-snug">${escapeHtml(h.titleBn)}</h4>
                <span class="text-[10px] text-slate-500">কল করুন: ${h.codeBn}</span>
              </div>
            </div>
            <span class="text-xs text-emerald-800">📞</span>
          </a>`
        ).join('')}
      </div>
    </div>
  </div>

  <!-- Interactive Modal 2: Notice Detail -->
  <div id="static-notice-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200">
      <div class="bg-emerald-950 text-white px-5 py-4 flex items-center justify-between">
        <div>
          <span id="modal-notice-cat" class="text-[11px] bg-emerald-800 text-amber-300 px-2 py-0.5 rounded font-bold uppercase"></span>
          <h3 id="modal-notice-title" class="font-bold text-base mt-1"></h3>
        </div>
        <button data-close-modal="static-notice-modal" class="w-8 h-8 rounded-lg bg-white/15 text-white cursor-pointer">✕</button>
      </div>
      <div class="p-6 space-y-3 text-xs sm:text-sm max-h-[65vh] overflow-y-auto">
        <div class="text-xs text-slate-500 font-mono">প্রকাশের তারিখ: <span id="modal-notice-date"></span></div>
        <p id="modal-notice-content" class="text-slate-700 leading-relaxed whitespace-pre-line"></p>
        <div id="modal-notice-attachment-wrap" class="hidden pt-3 border-t border-slate-200">
          <a id="modal-notice-attachment-link" href="#" target="_blank" rel="noopener noreferrer" download class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs transition-colors">
            📎 সংযুক্ত নোটিশ ফাইল দেখুন / ডাউনলোড করুন ↗
          </a>
        </div>
      </div>
      <div class="px-6 py-3 bg-slate-50 border-t text-right">
        <button data-close-modal="static-notice-modal" class="px-4 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer">বন্ধ করুন</button>
      </div>
    </div>
  </div>

  <!-- Interactive Modal 2B: Leadership Full Message Modal -->
  <div id="static-leadership-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
      <div class="bg-gradient-to-r from-[#004D38] to-[#006A4E] text-white px-5 py-4 flex items-center justify-between shrink-0">
        <div>
          <span id="modal-leader-subrole" class="text-[11px] bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded font-extrabold uppercase"></span>
          <h3 id="modal-leader-role" class="font-bold text-base sm:text-lg mt-1"></h3>
        </div>
        <button data-close-modal="static-leadership-modal" class="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer">✕</button>
      </div>
      <div class="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
        <div class="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-4 border-b border-slate-200">
          <img id="modal-leader-photo" src="" alt="" class="w-24 h-28 rounded-xl object-cover border-2 border-emerald-700 shadow-xs shrink-0 bg-slate-100" />
          <div class="text-center sm:text-left space-y-1">
            <h4 id="modal-leader-name" class="text-lg font-extrabold text-slate-900"></h4>
            <p id="modal-leader-desig" class="text-xs font-bold text-[#006A4E]"></p>
            <p class="text-xs text-slate-500">${escapeHtml(data.profile.nameBn)} (EIIN: ${toBanglaDigits(data.profile.eiin)})</p>
          </div>
        </div>
        <div class="relative bg-slate-50/90 rounded-2xl p-5 border border-slate-200/80">
          <p id="modal-leader-msg" class="text-slate-700 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line text-justify"></p>
        </div>
      </div>
      <div class="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
        <a id="modal-leader-link" href="${resolveRouteHref('/about/', isRoot)}" class="text-xs font-bold text-[#006A4E] hover:underline">পূর্ণাঙ্গ প্রোফাইল ও পাতায় যান →</a>
        <button data-close-modal="static-leadership-modal" class="px-5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer">বন্ধ করুন</button>
      </div>
    </div>
  </div>

  <!-- Interactive Modal 3: Staff Profile Detail -->
  <div id="static-staff-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
      <div class="bg-emerald-950 text-white px-5 py-4 flex items-center justify-between">
        <h3 class="font-bold text-sm">শিক্ষক / কর্মচারী বিস্তারিত প্রোফাইল</h3>
        <button data-close-modal="static-staff-modal" class="w-8 h-8 rounded-lg bg-white/15 text-white cursor-pointer">✕</button>
      </div>
      <div class="p-6 space-y-4 text-xs">
        <div class="flex items-center gap-4">
          <img id="modal-staff-photo" src="" alt="" class="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-700" />
          <div>
            <h4 id="modal-staff-name" class="font-bold text-base text-slate-900"></h4>
            <p id="modal-staff-desig" class="text-emerald-800 font-semibold"></p>
          </div>
        </div>
        <div class="space-y-1.5 pt-3 border-t border-slate-100">
          <div class="flex justify-between"><span>বিষয়:</span><strong id="modal-staff-subject"></strong></div>
          <div class="flex justify-between"><span>শিক্ষাগত যোগ্যতা:</span><strong id="modal-staff-qual"></strong></div>
          <div class="flex justify-between"><span>এমপিওভুক্তির তারিখ:</span><strong id="modal-staff-mpo" class="font-mono"></strong></div>
          <div class="flex justify-between"><span>মোবাইল নম্বর:</span><strong id="modal-staff-mobile" class="font-mono"></strong></div>
        </div>
        <p id="modal-staff-bio" class="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100"></p>
      </div>
    </div>
  </div>

  <!-- Interactive Modal 3B: Meritorious Student Detail -->
  <div id="static-merit-modal" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-amber-200">
      <div class="relative bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 text-white px-5 pt-5 pb-12">
        <div class="flex items-center justify-between">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-[11px] font-bold">🏆 কৃতি শিক্ষার্থী প্রোফাইল</span>
          <button data-close-modal="static-merit-modal" class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer">✕</button>
        </div>
      </div>
      <div class="px-6 pb-6 -mt-10 relative text-xs">
        <div class="flex flex-col items-center text-center">
          <div class="w-24 h-24 rounded-2xl overflow-hidden ring-4 ring-amber-400 bg-white p-0.5 shadow-lg">
            <img id="modal-merit-photo" src="" alt="" class="w-full h-full object-cover rounded-[14px]" />
          </div>
          <div class="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <span id="modal-merit-gpa" class="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold"></span>
            <span id="modal-merit-exam" class="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold"></span>
          </div>
          <h4 id="modal-merit-name" class="text-lg font-extrabold text-slate-900 mt-2"></h4>
        </div>
        <div class="mt-4 space-y-2.5">
          <div class="grid grid-cols-2 gap-2.5">
            <div class="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              <span class="text-[10.5px] text-slate-500 block">📖 বিভাগ / শাখা</span>
              <strong id="modal-merit-group" class="text-slate-900 mt-0.5 block"></strong>
            </div>
            <div class="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              <span class="text-[10.5px] text-slate-500 block">📅 উত্তীর্ণের সন</span>
              <strong id="modal-merit-year" class="text-slate-900 mt-0.5 block"></strong>
            </div>
          </div>
          <div class="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200/80">
            <span class="text-[10.5px] text-emerald-700 block font-medium">🏛️ বর্তমান অধ্যয়নরত প্রতিষ্ঠান</span>
            <strong id="modal-merit-inst" class="text-emerald-950 mt-0.5 block"></strong>
          </div>
          <div class="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/70">
            <span class="text-[10.5px] text-amber-800 font-bold block mb-1">🏅 সাফল্য ও বিশেষ অর্জন</span>
            <p id="modal-merit-achv" class="text-slate-700 leading-relaxed"></p>
          </div>
        </div>
        <div class="mt-5 text-right pt-3 border-t border-slate-100">
          <button data-close-modal="static-merit-modal" class="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">বন্ধ করুন</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Interactive Modal 4: Legal Disclaimer -->
  <div id="static-legal-modal" class="hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white text-slate-800 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200">
      <div class="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
        <h3 class="font-bold text-sm">তথ্যসূত্র ও প্রাতিষ্ঠানিক হস্তান্তর নীতিমালা</h3>
        <button data-close-modal="static-legal-modal" class="w-8 h-8 rounded-lg bg-white/10 text-white cursor-pointer">✕</button>
      </div>
      <div class="p-5 space-y-3 text-xs md:text-sm text-slate-600 leading-relaxed max-h-[70vh] overflow-y-auto">
        <p class="font-medium text-slate-800">${escapeHtml(legalDisclaimer)}</p>
        ${legalTermsPoints.map((pt) => `<p class="flex items-start gap-2"><span>✓</span><span>${escapeHtml(pt)}</span></p>`).join('')}
      </div>
      <div class="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <a href="${escapeHtml(hf?.claimUrl || 'https://softdows.com')}" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-[#006A4E] hover:underline">${escapeHtml(
      hf?.developerBrandName || 'Softdows'
    )}-এর সাথে যোগাযোগ করুন ↗</a>
        <button data-close-modal="static-legal-modal" class="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer">বন্ধ করুন</button>
      </div>
    </div>
  </div>

  <script src="${scriptPath}"></script>
</body>
</html>`;

    // Strip HTML comments so zero developer/technology notes appear in browser View-Source
    const sanitizedPageHtml = pageHtml.replace(/<!--[\s\S]*?-->/g, '');
    zip.file(filePath, sanitizedPageHtml);
  });

  // 5. Generate sitemap.xml for Google Search Console crawling of all 13 pages
  const todayIso = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes
  .map(
    (p) => `  <url>
    <loc>${baseUrl}${p.route}</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>${p.route === '/' || p.route === '/notices/' ? 'daily' : 'weekly'}</changefreq>
    <priority>${p.route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
  zip.file('sitemap.xml', sitemapXml);

  // 6. Generate robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
  zip.file('robots.txt', robotsTxt);

  // 6b. Generate ads.txt automatically from Publisher ID or custom override
  const resolvedAdsTxt = buildAdsTxtContent(data.adsConfig);
  if (resolvedAdsTxt) {
    zip.file('ads.txt', resolvedAdsTxt + '\n');
  }

  // 7. GitHub Pages Ready-to-Push Files (.nojekyll, CNAME if custom domain, .gitignore, GitHub Actions workflow, 404.html, README.md)
  zip.file('.nojekyll', '');
  const customDomain = extractCustomDomainForCname(data);
  if (customDomain) {
    zip.file('CNAME', `${customDomain}\n`);
  }
  zip.file(
    '.gitignore',
    `.DS_Store
Thumbs.db
*.log
.env
`
  );

  zip.file(
    '.github/workflows/deploy-pages.yml',
    `name: Deploy Clean Static Website to GitHub Pages

on:
  push:
    branches: ["main", "master"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
      - name: Configure GitHub Pages
        uses: actions/configure-pages@v5
      - name: Upload Static Site Artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`
  );

  // Smart Multi-Page Direct URL Router & Lightweight 404 Page (synced with all public + legal routes)
  const validStaticRoutePrefixes = publicRoutes
    .map((r) => r.route.replace(/\/$/, ''))
    .filter((r) => r.length > 0);
  const smart404Html = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>পাতাটি খুঁজছেন... | ${escapeHtml(data.profile.nameBn)}</title>
  <script>
    (function() {
      var validRoutes = ${JSON.stringify(validStaticRoutePrefixes)};
      var path = window.location.pathname.replace(/\\/index\\.html$/i, '').replace(/\\/+$/, '');
      for (var i = 0; i < validRoutes.length; i++) {
        if (path.endsWith(validRoutes[i])) {
          window.location.replace(window.location.origin + path + '/index.html' + window.location.search + window.location.hash);
          break;
        }
      }
    })();
  </script>
  <link rel="stylesheet" href="./assets/style.css" />
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex items-center justify-center p-4 font-sans">
  <div class="max-w-lg w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg space-y-5">
    <div class="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-extrabold text-2xl border border-emerald-200">404</div>
    <h1 class="text-2xl font-bold text-slate-900">${escapeHtml(data.profile.nameBn)}</h1>
    <p class="text-sm text-slate-600">আপনি যে ইউআরএলটি টাইপ করেছেন সেটি পাওয়া যায়নি। নিচের যেকোনো নির্দিষ্ট পাতায় সরাসরি যান:</p>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-bold">
      ${publicRoutes
        .map(
          (r) =>
            `<a href="${r.route === '/' ? './index.html' : `.${r.route}index.html`}" class="p-2.5 rounded-xl bg-slate-100 hover:bg-emerald-800 hover:text-white text-slate-700 transition-colors">${escapeHtml(
              r.labelBn
            )}</a>`
        )
        .join('\n      ')}
    </div>
  </div>
</body>
</html>`;
  zip.file('404.html', smart404Html);

  const staticRepoSlug = `${(data.profile.nameEn || 'school-website')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-static`;
  const gitCommands = buildGitPushCommands(staticRepoSlug, data.profile.nameEn || data.profile.nameBn);

  const readmeMd = `# ${data.profile.nameBn} (${data.profile.nameEn}) — ক্লিন স্ট্যাটিক ওয়েবসাইট রিপোজিটোরি (CMS ছাড়া)

এই রিপোজিটোরিতে **${data.profile.nameBn}** (EIIN: ${data.profile.eiin})-এর সম্পূর্ণ **Zero-Bloat, Ready-to-Push** মাল্টি-পেজ স্ট্যাটিক HTML/CSS/JS ওয়েবসাইট সংরক্ষিত রয়েছে। এতে কোনো সিএমএস লগইন প্যানেল, স্টুডিও কোড, পাসওয়ার্ড বা ব্যক্তিগত ডাটা ব্যাকআপ যুক্ত নেই।

---

## GitHub-এ পুশ ও লাইভ করার নিয়ম (Ready-to-Push Commands)

জিপ ফাইলটি আনজিপ করে ফোল্ডারের ভেতর টার্মিনাল খুলে নিচের কমান্ডগুলো চালান:

\`\`\`bash
${gitCommands}
\`\`\`

### অটো ডিপ্লয়মেন্ট (GitHub Pages / Cloudflare Pages):
1. **GitHub Pages:** রিপোজিটোরির \`Settings > Pages\`-এ গিয়ে **Source** হিসেবে \`GitHub Actions\` সিলেক্ট করুন। \`.github/workflows/deploy-pages.yml\` স্বয়ংক্রিয়ভাবে সাইটটি বিল্ড ও লাইভ করে দেবে।${
    customDomain
      ? `\n2. **Custom Domain:** এই রিপোতে স্বয়ংক্রিয়ভাবে \`CNAME\` (\`${customDomain}\`) যুক্ত রয়েছে—DNS রেকর্ড পয়েন্ট করলেই কাস্টম ডোমেইন সক্রিয় হবে।`
      : ''
  }
3. **Cloudflare Pages / Netlify:** সরাসরি এই GitHub রিপোজিটোরি কানেক্ট করুন (Build Command খালি রাখুন, Output Directory: \`.\`)।

---

## অন্তর্ভুক্ত পাতাসমূহ (${publicRoutes.length}টি স্ট্যাটিক HTML রুট):
${publicRoutes.map((r) => `- \`${r.filePath}\` — ${r.labelBn}`).join('\n')}
- \`assets/data/school-data.json\` — ১০০% প্রাইভেসি-ফিল্টারকৃত পাবলিক ডাটা (জিরো পাসওয়ার্ড/PIN/NID)
- \`sitemap.xml\`, \`robots.txt\`${resolvedAdsTxt ? ', `ads.txt`' : ''}${customDomain ? ', `CNAME`' : ''}, \`404.html\`, \`.nojekyll\`
- \`.github/workflows/deploy-pages.yml\` — স্বয়ংক্রিয় GitHub Pages CI/CD ওয়ার্কফ্লো
`;
  zip.file('README.md', readmeMd);

  const content = await zip.generateAsync({ type: 'blob' });
  const filename = `${(data.profile.nameEn || 'school_website')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')}_static_github_repo.zip`;
  downloadBlob(content, filename);
};

/**
 * 2. READY-TO-PUSH FULL VITE + REACT GITHUB SOURCE REPOSITORY (.ZIP)
 * Bundles the entire React + TypeScript + Tailwind application source code,
 * extracts all CMS images and icons into /public/assets/icons/ and /public/assets/images/,
 * writes the current CMS state into src/data/defaultSchoolData.ts, and includes
 * GitHub Actions workflow (.github/workflows/deploy.yml) so `git push` builds and deploys automatically.
 */
export const exportViteProjectZip = async (data: SchoolDatabase) => {
  const zip = new JSZip();

  // 1. Extract all CMS uploaded images, PDFs & icons into /public/assets/icons/, /public/assets/images/, and /public/assets/docs/
  const { cleanDatabase, logoRel, faviconRel } = await bundleAllCmsAssets(zip, data, 'public/');

  // 2. Include all project source files (/src/**/*.{ts,tsx,css})
  Object.entries(rawSourceFiles).forEach(([filePath, fileContent]) => {
    const relativePath = filePath.replace(/^\//, '');
    // We will replace src/data/defaultSchoolData.ts with the live CMS data below
    if (relativePath === 'src/data/defaultSchoolData.ts') return;
    zip.file(relativePath, fileContent);
  });

  // 3. Generate src/data/defaultSchoolData.ts baked with the user's current CMS data & extracted asset paths
  const publicViteSanitized = sanitizeDatabaseForPublicBundle(cleanDatabase);
  const generatedDefaultDataTs = `import { SchoolDatabase } from '../types/school';

// Auto-generated from CMS Studio with sanitized public defaults & extracted asset paths
export const defaultSchoolData: SchoolDatabase = ${JSON.stringify(publicViteSanitized, null, 2)};
export const defaultMenuItems = defaultSchoolData.menuItems || [];
export const defaultCitizenCharter = defaultSchoolData.citizenCharter || [];
export const defaultAdsConfig = defaultSchoolData.adsConfig!;
`;
  zip.file('src/data/defaultSchoolData.ts', generatedDefaultDataTs);
  zip.file('public/assets/data/school-data.json', JSON.stringify(publicViteSanitized, null, 2));
  zip.file('public/.nojekyll', '');
  const resolvedSourceAdsTxt = buildAdsTxtContent(data.adsConfig);
  if (resolvedSourceAdsTxt) {
    zip.file('public/ads.txt', resolvedSourceAdsTxt + '\n');
  }

  // Bundle official EduSite Studio Desktop Software Icons (.ico & .png) into /public/
  const studioIconAssets = [
    { url: '/edusite-studio-icon.ico', zipPath: 'public/edusite-studio-icon.ico' },
    { url: '/edusite-studio-icon.png', zipPath: 'public/edusite-studio-icon.png' },
    {
      url: '/assets/aistudio/EduSite_Icon_6a20a1df.png',
      zipPath: 'public/assets/aistudio/EduSite_Icon_6a20a1df.png'
    }
  ];
  for (const iconAsset of studioIconAssets) {
    try {
      const resp = await fetch(iconAsset.url);
      if (resp.ok) {
        const buf = await resp.arrayBuffer();
        zip.file(iconAsset.zipPath, buf);
      }
    } catch {
      // Ignore fetch errors in non-browser context
    }
  }

  // 4. Root index.html synced with EduSite Studio icon & institution identity
  const indexHtmlContent = `<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>EduSite Studio — Offline Website Builder & CMS</title>
    <meta name="description" content="${escapeHtml(data.seo.metaDescription)}" />
    <meta name="keywords" content="${escapeHtml(data.seo.keywords)}" />
    <link rel="icon" type="image/png" href="/edusite-studio-icon.png" />
    <link rel="shortcut icon" href="/edusite-studio-icon.ico" />
    <link rel="apple-touch-icon" href="/edusite-studio-icon.png" />
    <link rel="manifest" href="/manifest.json" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escapeHtml(data.seo.metaTitle)}" />
    <meta property="og:description" content="${escapeHtml(data.seo.metaDescription)}" />
    <meta property="og:image" content="/edusite-studio-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased selection:bg-emerald-700 selection:text-white">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
  zip.file('index.html', indexHtmlContent);

  // 5. PWA Manifest & Offline Service Worker for EduSite Studio Desktop Mode
  zip.file(
    'public/manifest.json',
    JSON.stringify(
      {
        name: 'EduSite Studio',
        short_name: 'EduSite Studio',
        description: 'Offline-First Educational Website Builder, CMS & Static Multi-Page Generator Desktop Software',
        start_url: '/studio',
        scope: '/',
        display: 'standalone',
        background_color: '#022c22',
        theme_color: '#004D38',
        icons: [
          {
            src: '/edusite-studio-icon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/assets/aistudio/EduSite_Icon_6a20a1df.png',
            sizes: '1254x1254',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/edusite-studio-icon.ico',
            sizes: '256x256 128x128 64x64 48x48 32x32 16x16',
            type: 'image/x-icon'
          }
        ]
      },
      null,
      2
    )
  );

  zip.file(
    'public/sw.js',
    `const CACHE_NAME = 'edusite-studio-offline-v2';
const CORE_ASSETS = ['/', '/studio', '/cms', '/index.html', '/manifest.json', '/edusite-studio-icon.png', '/edusite-studio-icon.ico'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networked = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached || caches.match('/index.html'));
      return cached || networked;
    })
  );
});
`
  );

  // 6. .npmrc to permanently prevent npm ERESOLVE peer-dependency errors on Windows/macOS/Linux
  zip.file(
    '.npmrc',
    `legacy-peer-deps=true
fund=false
audit=false
`
  );

  // 7. Electron Offline PC Desktop Wrapper (electron/main.cjs)
  zip.file(
    'electron/main.cjs',
    `const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

let serverInstance = null;
let serverOrigin = '';

function startOfflineStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
        let pathname = decodeURIComponent(parsedUrl.pathname);

        const assetsIdx = pathname.indexOf('/assets/');
        if (assetsIdx > 0) {
          pathname = pathname.slice(assetsIdx);
        }

        const safeRelPath = path
          .normalize(pathname)
          .replace(/^(\\.\\.(\\/|\\\\|$))+/, '')
          .replace(/^[/\\\\]+/, '');
        let filePath = path.join(distDir, safeRelPath);

        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }

        const reqExt = path.extname(safeRelPath).toLowerCase();
        const isStaticAssetRequest =
          reqExt !== '' && reqExt !== '.html' && reqExt !== '.htm';

        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          if (isStaticAssetRequest) {
            res.writeHead(404, {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store'
            });
            res.end('Asset Not Found');
            return;
          }
          filePath = path.join(distDir, 'index.html');
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const data = fs.readFileSync(filePath);
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': data.length,
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
        });
        res.end(data);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Offline Server Error');
      }
    });

    const preferredPorts = [45678, 45679, 45680, 0];
    let portIdx = 0;

    const tryListen = () => {
      const port = preferredPorts[portIdx];
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && portIdx < preferredPorts.length - 1) {
          portIdx++;
          tryListen();
        } else {
          reject(err);
        }
      });
      server.listen(port, '127.0.0.1', () => {
        const address = server.address();
        serverInstance = server;
        serverOrigin = \`http://127.0.0.1:\${address.port}\`;
        resolve(serverOrigin);
      });
    };

    tryListen();
  });
}

function resolveWindowIcon(distDir) {
  const { nativeImage } = require('electron');
  const candidates = [
    path.join(distDir, 'edusite-studio-icon.png'),
    path.join(distDir, 'edusite-studio-icon.ico'),
    path.join(distDir, 'assets', 'aistudio', 'EduSite_Icon_6a20a1df.png')
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const img = nativeImage.createFromPath(candidate);
        if (!img.isEmpty()) {
          return img;
        }
      }
    } catch {
      // ignore invalid icon candidate
    }
  }
  return undefined;
}

let mainWindow = null;

async function createWindow() {
  const distDir = path.join(__dirname, '../dist');
  const origin = serverOrigin || (await startOfflineStaticServer(distDir));
  const windowIcon = resolveWindowIcon(distDir);

  if (process.platform === 'win32') {
    app.setAppUserModelId('com.softdows.edusitestudio');
  }

  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: true,
    title: 'EduSite Studio — Offline Website Builder & CMS',
    ...(windowIcon ? { icon: windowIcon } : {}),
    backgroundColor: '#f8fafc',
    autoHideMenuBar: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow = win;

  try {
    await win.webContents.session.clearStorageData({
      storages: ['serviceworkers', 'cachestorage']
    });
    await win.webContents.session.clearCache();
  } catch {
    // ignore cache clear errors
  }

  const menuTemplate = [
    {
      label: 'EduSite Studio',
      submenu: [
        {
          label: 'EduSite Studio ওয়ার্কস্পেস (Studio)',
          accelerator: 'CmdOrCtrl+1',
          click: () => {
            win.loadURL(\`\${origin}/studio\`);
          }
        },
        {
          label: 'প্রজেক্ট এডিটর ড্যাশবোর্ড (CMS)',
          accelerator: 'CmdOrCtrl+2',
          click: () => {
            win.loadURL(\`\${origin}/cms\`);
          }
        },
        {
          label: 'ওয়েবসাইট লাইভ প্রিভিউ (Home)',
          accelerator: 'CmdOrCtrl+3',
          click: () => {
            win.loadURL(\`\${origin}/\`);
          }
        },
        { type: 'separator' },
        {
          label: 'রিলোড (Reload)',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            win.webContents.reloadIgnoringCache();
          }
        },
        {
          label: 'ডেভেলপার টুলস (DevTools)',
          accelerator: 'CmdOrCtrl+Shift+I',
          click: () => {
            win.webContents.toggleDevTools();
          }
        },
        { type: 'separator' },
        {
          label: 'প্রস্থান (Exit)',
          accelerator: 'Alt+F4',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  win.loadURL(\`\${origin}/studio\`);

  win.webContents.on('did-fail-load', (_event, errorCode, _errorDescription, validatedURL) => {
    if (errorCode !== -3 && validatedURL && !validatedURL.endsWith('/studio')) {
      win.loadURL(\`\${origin}/studio\`);
    }
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (
      (url.startsWith('http://') || url.startsWith('https://')) &&
      !url.startsWith(origin)
    ) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (
      (url.startsWith('http://') || url.startsWith('https://')) &&
      !url.startsWith(origin)
    ) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  win.on('closed', () => {
    if (mainWindow === win) {
      mainWindow = null;
    }
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (serverInstance) {
    try {
      serverInstance.close();
    } catch {}
  }
  if (process.platform !== 'darwin') app.quit();
});
`
  );

  // 8. Automated Desktop Builder Script (scripts/build-desktop.mjs) & One-Click Windows Batch Launchers
  zip.file(
    'scripts/build-desktop.mjs',
    `import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const mode = args.includes('--start')
  ? 'start'
  : args.includes('--portable')
  ? 'portable'
  : 'installer';

function run(cmd, cwd = rootDir) {
  console.log(\`\\n> \${cmd}\`);
  const cleanEnv = {
    ...process.env,
    CSC_IDENTITY_AUTO_DISCOVERY: 'false'
  };
  delete cleanEnv.ELECTRON_RUN_AS_NODE;
  execSync(cmd, {
    cwd,
    stdio: 'inherit',
    env: cleanEnv
  });
}

function hasPackage(pkgName) {
  try {
    const pkgPath = path.join(rootDir, 'node_modules', ...pkgName.split('/'), 'package.json');
    return fs.existsSync(pkgPath);
  } catch {
    return false;
  }
}

function getInstalledElectronVersion() {
  try {
    const electronPkgPath = path.join(rootDir, 'node_modules', 'electron', 'package.json');
    if (fs.existsSync(electronPkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(electronPkgPath, 'utf8'));
      if (pkg && pkg.version) return pkg.version;
    }
  } catch {
    // fallback below
  }
  return '35.0.0';
}

function ensureWinCodeSignCacheReady() {
  if (process.platform !== 'win32') return;
  try {
    const localAppData =
      process.env.LOCALAPPDATA ||
      path.join(process.env.USERPROFILE || '', 'AppData', 'Local');
    if (!localAppData) return;

    const winCodeSignCacheDir = path.join(
      localAppData,
      'electron-builder',
      'Cache',
      'winCodeSign'
    );
    const targetDir = path.join(winCodeSignCacheDir, 'winCodeSign-2.6.0');
    const rceditCheck = path.join(targetDir, 'rcedit-x64.exe');

    if (fs.existsSync(rceditCheck)) {
      return;
    }

    console.log('      Preparing Windows CodeSign & Icon Resource tools (excluding macOS symlinks)...');
    fs.mkdirSync(winCodeSignCacheDir, { recursive: true });

    const entries = fs.readdirSync(winCodeSignCacheDir);
    for (const entry of entries) {
      const fullPath = path.join(winCodeSignCacheDir, entry);
      if (
        entry !== 'winCodeSign-2.6.0' &&
        fs.statSync(fullPath).isDirectory() &&
        fs.existsSync(path.join(fullPath, 'rcedit-x64.exe'))
      ) {
        fs.cpSync(fullPath, targetDir, { recursive: true });
        if (fs.existsSync(rceditCheck)) {
          console.log('      Windows CodeSign cache ready.');
          return;
        }
      }
    }

    const sevenZipExe = path.join(
      rootDir,
      'node_modules',
      '7zip-bin',
      'win',
      'x64',
      '7za.exe'
    );
    if (!fs.existsSync(sevenZipExe)) return;

    let archivePath = entries
      .filter((e) => e.endsWith('.7z'))
      .map((e) => path.join(winCodeSignCacheDir, e))[0];

    if (!archivePath || !fs.existsSync(archivePath)) {
      archivePath = path.join(winCodeSignCacheDir, 'winCodeSign-2.6.0.7z');
      const downloadUrl =
        'https://github.com/electron-userland/electron-builder-binaries/releases/download/winCodeSign-2.6.0/winCodeSign-2.6.0.7z';
      execSync(
        \`powershell -NoProfile -Command "Invoke-WebRequest -Uri '\${downloadUrl}' -OutFile '\${archivePath}'"\`,
        { stdio: 'inherit' }
      );
    }

    fs.mkdirSync(targetDir, { recursive: true });
    execSync(
      \`"\${sevenZipExe}" x -bd -y -xr!darwin "\${archivePath}" "-o\${targetDir}"\`,
      { stdio: 'ignore' }
    );
    console.log('      Windows CodeSign cache ready.');
  } catch (err) {
    console.warn('      [Warning] Could not pre-populate winCodeSign cache:', err?.message || err);
  }
}

async function main() {
  console.log('==========================================================');
  console.log('  EduSite Studio — Complete Windows PC Software Builder');
  console.log('==========================================================');

  const icoPath = path.join(rootDir, 'public', 'edusite-studio-icon.ico');
  const hasIco = fs.existsSync(icoPath);

  console.log('\\n[1/4] Building EduSite Studio production bundle (dist)...');
  run('npx vite build --base=./');

  const missingPkgs = [];
  if (!hasPackage('electron')) missingPkgs.push('electron@^35.0.0');
  if (mode === 'installer' && !hasPackage('electron-builder')) {
    missingPkgs.push('electron-builder@^26.0.12');
  }
  if (mode === 'portable' && !hasPackage('@electron/packager')) {
    missingPkgs.push('@electron/packager@^18.3.6');
  }

  if (missingPkgs.length > 0) {
    console.log(\`\\n[2/4] Installing required desktop build tools (\${missingPkgs.join(', ')})...\`);
    run(\`npm install -D \${missingPkgs.join(' ')} --legacy-peer-deps\`);
  } else {
    console.log('\\n[2/4] Desktop build tools already installed.');
  }

  if (mode === 'start') {
    console.log('\\n[3/4] Launching EduSite Studio Desktop Application...');
    run('npx electron electron/main.cjs');
    return;
  }

  const electronVersion = getInstalledElectronVersion();
  console.log(\`      Detected installed Electron runtime version: v\${electronVersion}\`);

  if (mode === 'installer') {
    ensureWinCodeSignCacheReady();
  }

  const stageDir = path.join(rootDir, '.desktop-stage');
  console.log('\\n[3/4] Preparing clean desktop staging directory...');
  if (fs.existsSync(stageDir)) {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
  fs.mkdirSync(stageDir, { recursive: true });

  fs.cpSync(path.join(rootDir, 'dist'), path.join(stageDir, 'dist'), { recursive: true });
  fs.cpSync(path.join(rootDir, 'electron'), path.join(stageDir, 'electron'), { recursive: true });

  if (hasIco) {
    fs.copyFileSync(icoPath, path.join(stageDir, 'icon.ico'));
  }

  const stagePkg = {
    name: 'edusite-studio',
    productName: 'EduSite Studio',
    version: '2.5.0',
    description: 'EduSite Studio — Offline Educational Website Builder & Static Multi-Page Generator',
    main: 'electron/main.cjs',
    author: {
      name: 'EduSite Studio',
      email: 'support@softdows.com'
    },
    homepage: 'https://softdows.com',
    license: 'MIT',
    devDependencies: {
      electron: electronVersion
    },
    build: {
      appId: 'com.softdows.edusitestudio',
      productName: 'EduSite Studio',
      copyright: 'Copyright © 2026 EduSite Studio',
      asar: false,
      directories: {
        output: path.join(rootDir, 'release')
      },
      files: ['dist/**/*', 'electron/**/*'],
      win: {
        target: [
          {
            target: 'nsis',
            arch: ['x64']
          }
        ],
        artifactName: 'EduSite-Studio-Setup-\${version}.\${ext}',
        ...(hasIco ? { icon: 'icon.ico' } : {})
      },
      nsis: {
        oneClick: false,
        perMachine: false,
        allowElevation: true,
        allowToChangeInstallationDirectory: true,
        createDesktopShortcut: true,
        createStartMenuShortcut: true,
        shortcutName: 'EduSite Studio',
        uninstallDisplayName: 'EduSite Studio',
        runAfterFinish: true,
        ...(hasIco
          ? {
              installerIcon: 'icon.ico',
              uninstallerIcon: 'icon.ico',
              installerHeaderIcon: 'icon.ico'
            }
          : {})
      }
    }
  };
  fs.writeFileSync(path.join(stageDir, 'package.json'), JSON.stringify(stagePkg, null, 2), 'utf8');

  try {
    if (mode === 'portable') {
      console.log('\\n[4/4] Packaging Portable Windows Application Folder...');
      const iconArg = hasIco ? \` --icon="\${icoPath}"\` : '';
      run(
        \`npx @electron/packager .desktop-stage "EduSite Studio" --platform=win32 --arch=x64 --electron-version=\${electronVersion} --no-prune\${iconArg} --out=release --overwrite\`
      );
      const portablePath = path.join(rootDir, 'release', 'EduSite Studio-win32-x64', 'EduSite Studio.exe');
      console.log('\\n==========================================================');
      console.log('  SUCCESS! Portable App Built!');
      console.log(\`  Location: \${portablePath}\`);
      console.log('==========================================================\\n');
    } else {
      console.log('\\n[4/4] Building Complete Windows Setup Installer (EduSite-Studio-Setup-2.5.0.exe)...');
      run('npx electron-builder --projectDir .desktop-stage --win nsis --x64 --publish never');
      const setupPath = path.join(rootDir, 'release', 'EduSite-Studio-Setup-2.5.0.exe');
      console.log('\\n==========================================================');
      console.log('  SUCCESS! Complete Windows PC Software Installer Built!');
      console.log(\`  Installer Location: \${setupPath}\`);
      console.log('==========================================================\\n');
    }
  } finally {
    if (fs.existsSync(stageDir)) {
      fs.rmSync(stageDir, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error('\\n[ERROR] Desktop build failed:', err?.message || err);
  process.exit(1);
});
`
  );

  zip.file(
    'Build-EduSite-Studio-EXE.bat',
    `@echo off
title EduSite Studio - Complete Windows Setup Installer Builder
echo ==========================================================
echo   EduSite Studio - Complete PC Software Setup Builder
echo ==========================================================
echo.
echo [Step 1] Installing project dependencies...
call npm install --legacy-peer-deps
if %errorlevel% neq 0 (
  echo [Error] npm install failed. Please check Node.js installation.
  pause
  exit /b %errorlevel%
)
echo.
echo [Step 2] Building Complete Windows Installer (EduSite-Studio-Setup-2.5.0.exe)...
call npm run desktop:installer
echo.
echo Done! Check the "release\\EduSite-Studio-Setup-2.5.0.exe" installer file.
pause
`
  );

  zip.file(
    'Start-EduSite-Studio.bat',
    `@echo off
title EduSite Studio - Launch Desktop App
echo ==========================================================
echo   EduSite Studio - Launching Desktop Application...
echo ==========================================================
echo.
if not exist "node_modules" (
  echo Installing dependencies first...
  call npm install --legacy-peer-deps
)
call npm run desktop:start
pause
`
  );

  // 9. Vite, TypeScript & Package Configuration Files (Branded strictly as EduSite Studio, zero peer conflicts)
  zip.file(
    'package.json',
    JSON.stringify(
      {
        name: 'edusite-studio',
        productName: 'EduSite Studio',
        description: 'EduSite Studio — Offline-First Educational Website Builder & Static Multi-Page Generator',
        private: true,
        version: '2.5.0',
        type: 'module',
        main: 'electron/main.cjs',
        scripts: {
          dev: 'vite --port=3000 --host=0.0.0.0',
          build: 'vite build',
          preview: 'vite preview',
          lint: 'tsc --noEmit',
          'desktop:start': 'node scripts/build-desktop.mjs --start',
          'desktop:installer': 'node scripts/build-desktop.mjs --installer',
          'desktop:exe': 'node scripts/build-desktop.mjs --installer',
          'desktop:portable': 'node scripts/build-desktop.mjs --portable'
        },
        dependencies: {
          '@tailwindcss/vite': '^4.3.3',
          '@vitejs/plugin-react': '^6.1.1',
          jspdf: '^4.2.1',
          jszip: '^3.10.2',
          'lucide-react': '^0.546.0',
          motion: '^12.23.24',
          qrcode: '^1.5.4',
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          recharts: '^3.11.1',
          vite: '^8.3.0'
        },
        devDependencies: {
          '@types/node': '^22.14.0',
          '@types/qrcode': '^1.5.6',
          '@types/react': '^19.0.0',
          '@types/react-dom': '^19.0.0',
          autoprefixer: '^10.4.21',
          esbuild: '^0.27.0',
          tailwindcss: '^4.3.3',
          typescript: '^7.0.2'
        }
      },
      null,
      2
    )
  );

  zip.file(
    'vite.config.ts',
    `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  build: {
    chunkSizeWarningLimit: 10000,
  },
});
`
  );

  zip.file(
    'tsconfig.json',
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          experimentalDecorators: true,
          useDefineForClassFields: false,
          module: 'ESNext',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          skipLibCheck: true,
          moduleResolution: 'bundler',
          isolatedModules: true,
          moduleDetection: 'force',
          allowJs: true,
          jsx: 'react-jsx',
          paths: {
            '@/*': ['./*']
          },
          allowImportingTsExtensions: true,
          noEmit: true
        }
      },
      null,
      2
    )
  );

  zip.file(
    '.gitignore',
    `node_modules
dist
dist-ssr
release
.desktop-stage
*.local
.DS_Store
.env
`
  );

  zip.file(
    '.github/workflows/deploy.yml',
    `name: Build and Deploy Portal to GitHub Pages

on:
  push:
    branches: ["main", "master"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build-and-deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
      - name: Install Dependencies & Build
        run: |
          npm install
          npm run build
      - name: Configure GitHub Pages
        uses: actions/configure-pages@v5
      - name: Upload Build Artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`
  );

  zip.file(
    'README.md',
    `# EduSite Studio — Complete Offline PC Software & Full Source Repository

এই প্রজেক্টটিতে **EduSite Studio** (অফলাইন ওয়েবসাইট বিল্ডার ও সিএমএস সফটওয়্যার)-এর সম্পূর্ণ সোর্স কোড, অটোমেটেড ডেক্সটপ সেটাপ বিল্ডার (\`scripts/build-desktop.mjs\`, \`electron/main.cjs\` ও ওয়ান-ক্লিক \`.bat\` লঞ্চার), এবং আপনার বর্তমান প্রজেক্টের সকল ছবি, আইকন ও টেক্সট \`public/assets/\` ও \`src/data/defaultSchoolData.ts\` ফাইলে সংরক্ষিত রয়েছে।

## ১. কমপ্লিট উইন্ডোজ পিসি সফটওয়্যার ইনস্টলার (Setup .EXE) তৈরি করার নিয়ম:

### পদ্ধতি ক (এক ক্লিকে ফাইল ডাবল-ক্লিক করে):
- প্রজেক্ট ফোল্ডারের ভেতরে থাকা **\`Build-EduSite-Studio-EXE.bat\`** ফাইলে ডাবল-ক্লিক করলেই অটোমেটিক ডিপেন্ডেন্সি ইন্সটল হয়ে \`release/EduSite-Studio-Setup-2.5.0.exe\` কমপ্লিট সেটাপ ইনস্টলার তৈরি হয়ে যাবে।

### পদ্ধতি খ (PowerShell বা Command Prompt থেকে):
\`\`\`bash
npm install
npm run desktop:installer
\`\`\`
*(অথবা \`npm run desktop:exe\` দিলেও একই কমপ্লিট সেটাপ ইনস্টলার তৈরি হবে)*
বিল্ড শেষ হলে \`release\\EduSite-Studio-Setup-2.5.0.exe\` ফাইলে ডাবল-ক্লিক করে যেকোনো পিসিতে সফটওয়্যারটি ইনস্টল করুন (Desktop Shortcut, Start Menu এবং Control Panel Uninstaller সহ)।

## ২. গিটহাবে পুশ করার কমান্ড (Ready to Push):
\`\`\`bash
git init
git add .
git commit -m "Initial commit: EduSite Studio Project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
\`\`\`
`
  );

  const content = await zip.generateAsync({ type: 'blob' });
  const filename = `edusite_studio_source_and_desktop_package.zip`;
  downloadBlob(content, filename);
};

/**
 * 3. COMPLETE HOSTED WEBSITE + DEDICATED SCHOOL CMS + DATABASE + MEDIA MANAGER (.ZIP)
 * Bundles the school's standalone Public Website + Protected /cms Admin Panel (WITHOUT Multi-Project Studio),
 * Dual Backend (cPanel PHP/MySQL/SQLite REST API + 1-Click Installer AND Node.js Full-Stack Server),
 * Media Upload Manager (/uploads/media/), and Multi-Role User System (Super Admin, Office Operator, Teacher).
 */
export const exportHostedCmsZip = async (data: SchoolDatabase) => {
  const zip = new JSZip();

  // 1. Extract all CMS uploaded images, PDFs & icons into /public/assets/
  const { cleanDatabase, logoRel, faviconRel } = await bundleAllCmsAssets(zip, data, 'public/');

  // Strip plaintext passwords from initial exported seed; super admin sets a hashed password on first /cms login
  const sanitizedUsersForSeed = (cleanDatabase.cmsUsers || []).map((u) => ({
    ...u,
    password: '',
    passwordHash: '',
    requiresPasswordSetup: u.role === 'super_admin' ? true : Boolean(u.requiresPasswordSetup)
  }));

  // Ensure standalone_cms mode & login gate are enabled in exported database
  const standaloneDb: SchoolDatabase = {
    ...cleanDatabase,
    cmsUsers: sanitizedUsersForSeed,
    hostingConfig: {
      deploymentMode: 'standalone_cms',
      backendEngine: data.hostingConfig?.backendEngine || 'auto',
      requireCmsLogin: true,
      requiresPasswordSetup: true,
      revision: data.hostingConfig?.revision || 1,
      autoCompressImages: data.hostingConfig?.autoCompressImages ?? true,
      maxImageWidthPx: data.hostingConfig?.maxImageWidthPx || 1600,
      imageQualityPercent: data.hostingConfig?.imageQualityPercent || 82,
      siteDomain:
        data.hostingConfig?.siteDomain ||
        `https://www.school-${data.profile.eiin || 'portal'}.edu.bd`,
      dbHost: data.hostingConfig?.dbHost || 'localhost',
      dbName: data.hostingConfig?.dbName || 'edusite_school_db',
      dbUser: data.hostingConfig?.dbUser || 'root',
      dbPrefix: data.hostingConfig?.dbPrefix || 'edu_',
      enableServerSync: true
    }
  };

  const publicProjectedDb = sanitizeDatabaseForPublicBundle(standaloneDb);
  const publicProjectedJson = JSON.stringify(publicProjectedDb, null, 2);

  // Enforce privacy leak gate on client-side public bundle before generating ZIP
  const hostedLeaks = scanPublicOutputForPrivateLeaks(publicProjectedJson, data);
  if (hostedLeaks.length > 0) {
    throw new Error(
      `হোস্টেড CMS রিপোর পাবলিক ডাটায় প্রাইভেসি লিক শনাক্ত হয়েছে: ${hostedLeaks.join('; ')}`
    );
  }

  // 2. Include ONLY clean single-school source files — strip Multi-Project Studio & 510KB Studio exporter!
  const EXCLUDED_STUDIO_FILES = new Set([
    'src/data/defaultSchoolData.ts',
    'src/App.tsx',
    'src/utils/exportZip.ts',
    'src/utils/projectReadiness.ts',
    'src/components/admin/DeployExportManager.tsx'
  ]);

  Object.entries(rawSourceFiles).forEach(([filePath, fileContent]) => {
    const relativePath = filePath.replace(/^\//, '');
    if (relativePath.startsWith('src/components/studio/')) return;
    if (EXCLUDED_STUDIO_FILES.has(relativePath)) return;
    zip.file(relativePath, fileContent);
  });

  // 2b. Clean Standalone App.tsx (Zero Studio imports, direct Public Website + /cms router)
  const standaloneAppTsx = `import React from 'react';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { PublicWebsiteView } from './components/public/PublicWebsiteView';
import { AdminDashboard } from './components/admin/AdminDashboard';

const StandaloneSchoolApp: React.FC = () => {
  const { currentRoute, isLivePreviewFrame } = useSchool();

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip flex flex-col bg-slate-50 text-slate-800 print:bg-white">
      {!isLivePreviewFrame && currentRoute === '/cms' ? (
        <AdminDashboard />
      ) : (
        <PublicWebsiteView />
      )}
    </div>
  );
};

export default function App() {
  return (
    <SchoolProvider>
      <StandaloneSchoolApp />
    </SchoolProvider>
  );
}
`;
  zip.file('src/App.tsx', standaloneAppTsx);

  // 2c. Lightweight Standalone exportZip.ts (Zero import.meta.glob, Zero Studio bloat)
  const standaloneExportZipTs = `import { SchoolDatabase } from '../types/school';

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportJsonBackup = (data: SchoolDatabase) => {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const filename = \`\${(data.profile.nameEn || 'school_portal')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')}_private_cms_backup_\${new Date().toISOString().slice(0, 10)}.json\`;
  downloadBlob(blob, filename);
};
`;
  zip.file('src/utils/exportZip.ts', standaloneExportZipTs);

  // 2d. Clean Standalone DeployExportManager.tsx (QA Audit + Server Sync + Private JSON Backup/Restore)
  const standaloneDeployManagerTsx = `import React, { useMemo, useRef, useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { exportJsonBackup } from '../../utils/exportZip';
import { runPreReleaseQaAudit } from '../../utils/releaseAuditEngine';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  Upload,
  ShieldCheck,
  Server
} from 'lucide-react';

export const DeployExportManager: React.FC = () => {
  const { data, importDatabase, serverSyncStatus, setActiveAdminTab } = useSchool();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const audit = useMemo(() => runPreReleaseQaAudit(data), [data]);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const ok = importDatabase(parsed);
        setImportMsg({
          type: ok ? 'ok' : 'err',
          text: ok
            ? 'ব্যাকআপ ফাইল থেকে ডাটাবেজ সফলভাবে রিস্টোর করা হয়েছে।'
            : 'ব্যাকআপ ফাইলটির ফরম্যাট সঠিক নয়।'
        });
      } catch {
        setImportMsg({
          type: 'err',
          text: 'অবৈধ JSON ফাইল। সঠিক সিএমএস ব্যাকআপ ফাইল নির্বাচন করুন।'
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            সিস্টেম অডিট, ব্যাকআপ ও সার্ভার সিঙ্ক
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            হোস্টেড সিএমএস-এর স্বাস্থ্য যাচাই এবং ব্যক্তিগত ডাটাবেজ ব্যাকআপ/রিস্টোর ব্যবস্থাপনা।
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">সার্ভার সিঙ্ক</div>
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 justify-end">
              <Server className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {serverSyncStatus === 'synced'
                  ? 'লাইভ সার্ভারে সংরক্ষিত'
                  : serverSyncStatus === 'syncing'
                  ? 'সিঙ্ক হচ্ছে...'
                  : 'লোকাল ক্যাশ'}
              </span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div className="text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">QA স্কোর</div>
            <div className="text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {audit.overallScore}/100
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
        <div className="px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>সিস্টেম হেলথ ও প্রাইভেসি চেকলিস্ট</span>
          </div>
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            পাস {audit.passCount} · সতর্কতা {audit.warnCount} · ত্রুটি {audit.failCount}
          </span>
        </div>
        {audit.checks.map((chk) => (
          <div key={chk.id} className="px-5 py-3 flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5 min-w-0">
              {chk.severity === 'pass' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : chk.severity === 'warn' ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                  {chk.titleBn}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {chk.detailBn}
                </p>
              </div>
            </div>
            {chk.fixTab && chk.severity !== 'pass' && (
              <button
                type="button"
                onClick={() => setActiveAdminTab(chk.fixTab!)}
                className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
              >
                {chk.fixActionLabelBn || 'সংশোধন'}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            ব্যক্তিগত CMS ব্যাকআপ ডাউনলোড (.json)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            সম্পূর্ণ ওয়েবসাইটের ডাটাবেজ নিরাপদ JSON ফাইল হিসেবে সংরক্ষণ করুন। এই ফাইলটি কখনোই পাবলিক ফোল্ডারে বা পাবলিক GitHub রিপোতে রাখবেন না।
          </p>
          <button
            type="button"
            onClick={() => exportJsonBackup(data)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ব্যাকআপ ডাউনলোড করুন</span>
          </button>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            ব্যাকআপ থেকে ডাটা রিস্টোর (.json)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            আগে সংরক্ষিত JSON ব্যাকআপ আপলোড করে তাৎক্ষণিকভাবে সম্পূর্ণ ডাটা পুনরুদ্ধার করুন।
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>JSON ব্যাকআপ আপলোড করুন</span>
          </button>
          {importMsg && (
            <p
              className={\`text-xs font-medium \${
                importMsg.type === 'ok' ? 'text-emerald-600' : 'text-rose-600'
              }\`}
            >
              {importMsg.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
`;
  zip.file('src/components/admin/DeployExportManager.tsx', standaloneDeployManagerTsx);

  // 3. Write standalone src/data/defaultSchoolData.ts (100% sanitized public projection baked into client bundle)
  const generatedDefaultDataTs = `import { SchoolDatabase } from '../types/school';

// Standalone Hosted School Website & Dedicated CMS Public Seed (EIIN: ${data.profile.eiin})
export const defaultSchoolData: SchoolDatabase = ${publicProjectedJson};
export const defaultMenuItems = defaultSchoolData.menuItems || [];
export const defaultCitizenCharter = defaultSchoolData.citizenCharter || [];
export const defaultAdsConfig = defaultSchoolData.adsConfig!;
`;
  zip.file('src/data/defaultSchoolData.ts', generatedDefaultDataTs);
  zip.file('public/assets/data/school-data.json', publicProjectedJson);
  // Seed file is kept inside protected database/ folder (gitignored runtime site-db.json is created automatically on first run)
  zip.file('database/site-db.seed.json', JSON.stringify(standaloneDb, null, 2));
  zip.file('database/.htaccess', 'Require all denied\nDeny from all\n');

  // Create media library upload directories + disable script execution inside uploads/
  zip.file('public/uploads/media/banners/.gitkeep', '');
  zip.file('public/uploads/media/staff/.gitkeep', '');
  zip.file('public/uploads/media/gallery/.gitkeep', '');
  zip.file('public/uploads/media/notices/.gitkeep', '');
  zip.file('public/uploads/media/documents/.gitkeep', '');
  zip.file(
    'public/uploads/.htaccess',
    `<IfModule mod_php.c>
  php_flag engine off
</IfModule>
<FilesMatch "\\.(php|phtml|php3|php4|php5|phar|pl|py|jsp|asp|sh|cgi|html|htm)$">
  Require all denied
</FilesMatch>
Options -Indexes
`
  );

  const resolvedStandaloneAdsTxt = buildAdsTxtContent(data.adsConfig);
  if (resolvedStandaloneAdsTxt) {
    zip.file('public/ads.txt', resolvedStandaloneAdsTxt + '\n');
  }

  // 4. Standalone School index.html (with ALL 8 Bengali Google Fonts & NO Studio branding)
  const standaloneIndexHtml = `<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(data.seo.metaTitle || `${data.profile.nameBn} | অফিশিয়াল ওয়েবসাইট`)}</title>
    <meta name="description" content="${escapeHtml(data.seo.metaDescription)}" />
    <meta name="keywords" content="${escapeHtml(data.seo.keywords)}" />
    <link rel="icon" type="image/png" href="/${faviconRel}" />
    <link rel="apple-touch-icon" href="/${logoRel}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escapeHtml(data.seo.metaTitle || data.profile.nameBn)}" />
    <meta property="og:description" content="${escapeHtml(data.seo.metaDescription)}" />
    <meta property="og:image" content="/${logoRel}" />
    <script>
      window.__EDUSITE_STANDALONE_CMS__ = true;
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="${PUBLIC_GOOGLE_FONTS_HREF}" rel="stylesheet" />
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased selection:bg-emerald-700 selection:text-white">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
  zip.file('index.html', standaloneIndexHtml);

  // 5. MySQL / MariaDB Database Schema (database/schema.sql)
  const usersSqlRows = (standaloneDb.cmsUsers || [])
    .map(
      (u) =>
        `(${JSON.stringify(u.id)}, ${JSON.stringify(u.username)}, '', ${JSON.stringify(
          u.fullNameBn
        )}, ${JSON.stringify(u.designationBn)}, ${JSON.stringify(u.role)}, ${JSON.stringify(
          u.mobile
        )}, ${JSON.stringify(u.email)}, ${JSON.stringify(
          JSON.stringify(u.allowedModules || [])
        )}, ${u.status === 'active' ? 1 : 0})`
    )
    .join(',\n');

  const schemaSql = `-- ============================================================================
-- ${data.profile.nameBn} (EIIN: ${data.profile.eiin}) — Standalone Hosted CMS Schema
-- Compatible with MySQL 5.7+ / MariaDB 10.3+ (cPanel phpMyAdmin)
-- ============================================================================

CREATE TABLE IF NOT EXISTS \`edu_site_state\` (
  \`id\` INT PRIMARY KEY DEFAULT 1,
  \`eiin\` VARCHAR(32) NOT NULL,
  \`school_name_bn\` VARCHAR(255) NOT NULL,
  \`revision\` INT NOT NULL DEFAULT 1,
  \`site_json\` LONGTEXT NOT NULL,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`edu_cms_users\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`username\` VARCHAR(64) NOT NULL UNIQUE,
  \`password_hash\` VARCHAR(255) NOT NULL DEFAULT '',
  \`name_bn\` VARCHAR(150) NOT NULL,
  \`designation_bn\` VARCHAR(150) DEFAULT '',
  \`role\` ENUM('super_admin', 'office_operator', 'teacher') NOT NULL DEFAULT 'teacher',
  \`mobile\` VARCHAR(40) DEFAULT '',
  \`email\` VARCHAR(150) DEFAULT '',
  \`allowed_modules_json\` TEXT NOT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`edu_media_assets\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`title_bn\` VARCHAR(255) NOT NULL,
  \`file_name\` VARCHAR(255) NOT NULL,
  \`folder\` VARCHAR(50) NOT NULL DEFAULT 'gallery',
  \`mime_type\` VARCHAR(100) NOT NULL,
  \`size_bytes\` INT NOT NULL DEFAULT 0,
  \`file_url\` TEXT NOT NULL,
  \`uploaded_by_bn\` VARCHAR(150) DEFAULT '',
  \`uploaded_at\` VARCHAR(64) DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`edu_activity_logs\` (
  \`id\` VARCHAR(64) PRIMARY KEY,
  \`actor_name_bn\` VARCHAR(150) NOT NULL,
  \`actor_role_bn\` VARCHAR(100) NOT NULL,
  \`action_bn\` TEXT NOT NULL,
  \`module_id\` VARCHAR(64) NOT NULL,
  \`timestamp_bn\` VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`edu_cms_users\` (\`id\`, \`username\`, \`password_hash\`, \`name_bn\`, \`designation_bn\`, \`role\`, \`mobile\`, \`email\`, \`allowed_modules_json\`, \`active\`)
VALUES
${usersSqlRows}
ON DUPLICATE KEY UPDATE \`name_bn\` = VALUES(\`name_bn\`);
`;
  zip.file('database/schema.sql', schemaSql);

  // 6. Hardened cPanel PHP + MySQL / JSON Fallback REST API (api/index.php)
  const phpApiCode = `<?php
/**
 * ${data.profile.nameBn} (EIIN: ${data.profile.eiin})
 * Hardened Standalone School CMS REST API v1 (Session Auth + Strict Upload Allowlist)
 */
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['SERVER_PORT'] ?? '') == 443);
session_set_cookie_params([
    'lifetime' => 86400 * 7,
    'path' => '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Lax'
]);
session_start();

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$configFile = __DIR__ . '/db-config.php';
$jsonDbFile = dirname(__DIR__) . '/database/site-db.json';
$seedDbFile = dirname(__DIR__) . '/database/site-db.seed.json';
$publicJsonFile = dirname(__DIR__) . '/assets/data/school-data.json';

function getPdoConnection($configFile) {
    if (!file_exists($configFile)) return null;
    $cfg = include $configFile;
    if (empty($cfg['host']) || empty($cfg['dbname']) || empty($cfg['user'])) return null;
    try {
        $dsn = "mysql:host={$cfg['host']};dbname={$cfg['dbname']};charset=utf8mb4";
        return new PDO($dsn, $cfg['user'], $cfg['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]);
    } catch (Exception $e) {
        return null;
    }
}

function loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile) {
    if ($pdo) {
        try {
            $stmt = $pdo->query("SELECT site_json FROM edu_site_state WHERE id = 1 LIMIT 1");
            $row = $stmt->fetch();
            if ($row && !empty($row['site_json'])) {
                $decoded = json_decode($row['site_json'], true);
                if (is_array($decoded)) return $decoded;
            }
        } catch (Exception $e) {}
    }
    if (file_exists($jsonDbFile)) {
        $decoded = json_decode(file_get_contents($jsonDbFile), true);
        if (is_array($decoded)) return $decoded;
    }
    if (file_exists($seedDbFile)) {
        $decoded = json_decode(file_get_contents($seedDbFile), true);
        if (is_array($decoded)) return $decoded;
    }
    if (file_exists($publicJsonFile)) {
        $decoded = json_decode(file_get_contents($publicJsonFile), true);
        if (is_array($decoded)) return $decoded;
    }
    return null;
}

function sanitizeForPublic(array $db) {
    unset($db['cmsUsers'], $db['activityLogs']);
    if (isset($db['profile']['adminPrivacyPin'])) unset($db['profile']['adminPrivacyPin']);
    if (isset($db['admissionPortal']['applications'])) $db['admissionPortal']['applications'] = [];
    if (isset($db['hostingConfig'])) {
        unset($db['hostingConfig']['dbHost'], $db['hostingConfig']['dbName'], $db['hostingConfig']['dbUser'], $db['hostingConfig']['dbPrefix']);
    }
    if (!empty($db['staff']) && is_array($db['staff'])) {
        foreach ($db['staff'] as &$st) {
            unset($st['nid'], $st['birthDate'], $st['headmasterMobile']);
            if (isset($st['publishContactPublicly']) && $st['publishContactPublicly'] === false) {
                $st['mobile'] = '';
                $st['email'] = '';
            }
            if (isset($st['publishPdsPublicly']) && $st['publishPdsPublicly'] === false) {
                $st['pdsId'] = '';
            }
        }
    }
    if (!empty($db['committee']) && is_array($db['committee'])) {
        foreach ($db['committee'] as &$cm) {
            if (isset($cm['publishContactPublicly']) && $cm['publishContactPublicly'] === false) {
                $cm['mobile'] = '';
            }
        }
    }
    return $db;
}

function sanitizeUserForSession(array $user) {
    unset($user['password'], $user['passwordHash']);
    return $user;
}

function stateRequiresSetup(array $state) {
    $users = $state['cmsUsers'] ?? [];
    foreach ($users as $u) {
        if (($u['role'] ?? '') === 'super_admin' && ($u['status'] ?? 'active') === 'active') {
            if (!empty($u['passwordHash']) && empty($u['requiresPasswordSetup'])) {
                return false;
            }
            return true;
        }
    }
    return true;
}

function requireCmsAuth() {
    if (empty($_SESSION['cms_user_id'])) {
        http_response_code(401);
        echo json_encode(['error' => 'অননুমোদিত অনুরোধ। প্রথমে সিএমএস-এ লগইন করুন।'], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

function saveFullState($pdo, $jsonDbFile, $publicJsonFile, array $decoded) {
    if (!isset($decoded['hostingConfig'])) $decoded['hostingConfig'] = [];
    $nextRev = intval($decoded['hostingConfig']['revision'] ?? 1) + 1;
    $decoded['hostingConfig']['revision'] = $nextRev;

    $rawJson = json_encode($decoded, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!is_dir(dirname($jsonDbFile))) {
        @mkdir(dirname($jsonDbFile), 0750, true);
    }
    @file_put_contents($jsonDbFile, $rawJson, LOCK_EX);

    $publicSanitized = sanitizeForPublic($decoded);
    if (is_dir(dirname($publicJsonFile))) {
        @file_put_contents($publicJsonFile, json_encode($publicSanitized, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    }

    if ($pdo) {
        try {
            $eiin = $decoded['profile']['eiin'] ?? '';
            $nameBn = $decoded['profile']['nameBn'] ?? '';
            $stmt = $pdo->prepare("INSERT INTO edu_site_state (id, eiin, school_name_bn, revision, site_json) VALUES (1, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE eiin = VALUES(eiin), school_name_bn = VALUES(school_name_bn), revision = VALUES(revision), site_json = VALUES(site_json)");
            $stmt->execute([$eiin, $nameBn, $nextRev, $rawJson]);
        } catch (Exception $e) {}
    }
    return $nextRev;
}

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];
$pdo = getPdoConnection($configFile);

// A. GET /api/v1/auth/me — Current authenticated session & setup status
if ($method === 'GET' && strpos($uri, '/api/v1/auth/me') !== false) {
    $state = loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile);
    $requiresSetup = $state ? stateRequiresSetup($state) : true;
    $sessionUser = null;
    if (!empty($_SESSION['cms_user_id']) && $state && !empty($state['cmsUsers'])) {
        foreach ($state['cmsUsers'] as $u) {
            if (($u['id'] ?? '') === $_SESSION['cms_user_id'] && ($u['status'] ?? 'active') === 'active') {
                $sessionUser = sanitizeUserForSession($u);
                break;
            }
        }
    }
    echo json_encode([
        'authenticated' => $sessionUser !== null,
        'requiresSetup' => $requiresSetup,
        'user' => $sessionUser
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// B. POST /api/v1/auth/setup — One-time initial Super Admin password claim
if ($method === 'POST' && strpos($uri, '/api/v1/auth/setup') !== false) {
    $state = loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile);
    if (!$state || !stateRequiresSetup($state)) {
        http_response_code(403);
        echo json_encode(['error' => 'সুপার অ্যাডমিন সেটআপ আগেই সম্পন্ন হয়েছে।'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $body = json_decode(file_get_contents('php://input'), true);
    $username = trim($body['username'] ?? '');
    $fullNameBn = trim($body['fullNameBn'] ?? '');
    $password = (string)($body['password'] ?? '');
    if ($username === '' || $fullNameBn === '' || strlen($password) < 8) {
        http_response_code(400);
        echo json_encode(['error' => 'ইউজারনেম, পূর্ণ নাম এবং ন্যূনতম ৮ অক্ষরের পাসওয়ার্ড আবশ্যক।'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $claimedUser = null;
    if (!isset($state['cmsUsers']) || !is_array($state['cmsUsers'])) {
        $state['cmsUsers'] = [];
    }
    foreach ($state['cmsUsers'] as &$u) {
        if (($u['role'] ?? '') === 'super_admin') {
            $u['username'] = $username;
            $u['fullNameBn'] = $fullNameBn;
            $u['password'] = '';
            $u['passwordHash'] = $hash;
            $u['requiresPasswordSetup'] = false;
            $u['isDemoAccount'] = false;
            $u['status'] = 'active';
            $claimedUser = $u;
            break;
        }
    }
    unset($u);
    if (!$claimedUser) {
        http_response_code(500);
        echo json_encode(['error' => 'সুপার অ্যাডমিন রেকর্ড পাওয়া যায়নি।'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $state['hostingConfig']['requiresPasswordSetup'] = false;
    saveFullState($pdo, $jsonDbFile, $publicJsonFile, $state);
    session_regenerate_id(true);
    $_SESSION['cms_user_id'] = $claimedUser['id'];
    echo json_encode(['ok' => true, 'user' => sanitizeUserForSession($claimedUser)], JSON_UNESCAPED_UNICODE);
    exit;
}

// C. POST /api/v1/auth/login — Authenticate CMS user with password_verify
if ($method === 'POST' && strpos($uri, '/api/v1/auth/login') !== false) {
    $body = json_decode(file_get_contents('php://input'), true);
    $username = strtolower(trim($body['username'] ?? ''));
    $password = (string)($body['password'] ?? '');
    $state = loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile);
    if (!$state || $username === '' || $password === '') {
        http_response_code(401);
        echo json_encode(['error' => 'ভুল ইউজারনেম অথবা পাসওয়ার্ড।'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    foreach (($state['cmsUsers'] ?? []) as $u) {
        $matchUser = strtolower($u['username'] ?? '') === $username || strtolower($u['email'] ?? '') === $username;
        if ($matchUser && ($u['status'] ?? 'active') === 'active' && !empty($u['passwordHash']) && password_verify($password, $u['passwordHash'])) {
            session_regenerate_id(true);
            $_SESSION['cms_user_id'] = $u['id'];
            echo json_encode(['ok' => true, 'user' => sanitizeUserForSession($u)], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }
    http_response_code(401);
    echo json_encode(['error' => 'ভুল ইউজারনেম অথবা পাসওয়ার্ড।'], JSON_UNESCAPED_UNICODE);
    exit;
}

// D. POST /api/v1/auth/logout — Destroy CMS session
if ($method === 'POST' && strpos($uri, '/api/v1/auth/logout') !== false) {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    echo json_encode(['ok' => true]);
    exit;
}

// 1. GET /api/v1/public-site — Sanitized public projection (Public Read-Only)
if ($method === 'GET' && strpos($uri, '/api/v1/public-site') !== false) {
    $state = loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile);
    if (!$state) {
        http_response_code(404);
        echo json_encode(['error' => 'Database not initialized']);
        exit;
    }
    echo json_encode(sanitizeForPublic($state), JSON_UNESCAPED_UNICODE);
    exit;
}

// 2. GET /api/v1/cms/state — Protected CMS full state (Requires Auth)
if ($method === 'GET' && (strpos($uri, '/api/v1/cms/state') !== false || strpos($uri, '/api/site-data') !== false)) {
    requireCmsAuth();
    $state = loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile);
    if (!$state) {
        http_response_code(404);
        echo json_encode(['error' => 'Database not initialized']);
        exit;
    }
    if (!empty($state['cmsUsers']) && is_array($state['cmsUsers'])) {
        foreach ($state['cmsUsers'] as &$u) {
            unset($u['passwordHash']);
            $u['password'] = '';
        }
        unset($u);
    }
    echo json_encode($state, JSON_UNESCAPED_UNICODE);
    exit;
}

// 3. PUT/POST /api/v1/cms/state — Save updated CMS database (Requires Auth + Preserves Password Hashes)
if (($method === 'POST' || $method === 'PUT') && (strpos($uri, '/api/v1/cms/state') !== false || strpos($uri, '/api/site-data') !== false)) {
    requireCmsAuth();
    $rawBody = file_get_contents('php://input');
    $decoded = json_decode($rawBody, true);
    if (!$decoded || !isset($decoded['profile'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid payload']);
        exit;
    }

    $current = loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile);
    if ($current && isset($decoded['expectedRevision'])) {
        $currentRev = intval($current['hostingConfig']['revision'] ?? 1);
        if (intval($decoded['expectedRevision']) !== $currentRev) {
            http_response_code(409);
            echo json_encode(['error' => 'Revision conflict', 'currentRevision' => $currentRev]);
            exit;
        }
    }

    // Preserve existing password hashes and hash any newly entered user passwords server-side
    $existingHashes = [];
    if ($current && !empty($current['cmsUsers']) && is_array($current['cmsUsers'])) {
        foreach ($current['cmsUsers'] as $eu) {
            if (!empty($eu['id']) && !empty($eu['passwordHash'])) {
                $existingHashes[$eu['id']] = $eu['passwordHash'];
            }
        }
    }
    if (!empty($decoded['cmsUsers']) && is_array($decoded['cmsUsers'])) {
        foreach ($decoded['cmsUsers'] as &$nu) {
            $uid = $nu['id'] ?? '';
            if (!empty($nu['password']) && is_string($nu['password']) && strlen($nu['password']) >= 6) {
                $nu['passwordHash'] = password_hash($nu['password'], PASSWORD_DEFAULT);
                $nu['requiresPasswordSetup'] = false;
            } elseif (isset($existingHashes[$uid])) {
                $nu['passwordHash'] = $existingHashes[$uid];
            }
            $nu['password'] = '';
        }
        unset($nu);
    }
    unset($decoded['expectedRevision']);

    $rev = saveFullState($pdo, $jsonDbFile, $publicJsonFile, $decoded);
    echo json_encode(['ok' => true, 'revision' => $rev, 'savedAt' => date('c')]);
    exit;
}

// 4. POST /api/v1/intake/admissions — Public online admission intake (Validated)
if ($method === 'POST' && strpos($uri, '/api/v1/intake/admissions') !== false) {
    $rawBody = file_get_contents('php://input');
    $app = json_decode($rawBody, true);
    if (!$app || empty($app['studentNameBn']) || empty($app['birthRegNo']) || !preg_match('/^\\d{17}$/', $app['birthRegNo'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid admission application']);
        exit;
    }
    $state = loadRawState($pdo, $jsonDbFile, $seedDbFile, $publicJsonFile);
    if (!$state) {
        http_response_code(404);
        echo json_encode(['error' => 'Database not initialized']);
        exit;
    }
    if (!isset($state['admissionPortal']['applications']) || !is_array($state['admissionPortal']['applications'])) {
        $state['admissionPortal']['applications'] = [];
    }
    array_unshift($state['admissionPortal']['applications'], $app);
    saveFullState($pdo, $jsonDbFile, $publicJsonFile, $state);
    echo json_encode(['ok' => true, 'trackingId' => $app['trackingId'] ?? '']);
    exit;
}

// 5. POST /api/v1/media/upload — Authenticated & Allowlisted Media Upload Only
if ($method === 'POST' && (strpos($uri, '/api/v1/media/upload') !== false || strpos($uri, '/api/media-upload') !== false)) {
    requireCmsAuth();
    $allowedFolders = ['banners', 'staff', 'gallery', 'notices', 'documents'];
    $allowedMimeToExt = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
        'application/pdf' => 'pdf'
    ];
    $maxBytes = 10 * 1024 * 1024; // 10 MB max

    if (isset($_FILES['file'])) {
        $file = $_FILES['file'];
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || ($file['size'] ?? 0) > $maxBytes) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid file size or upload error']);
            exit;
        }
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $detectedMime = $finfo->file($file['tmp_name']);
        if (!isset($allowedMimeToExt[$detectedMime])) {
            http_response_code(415);
            echo json_encode(['error' => 'Unsupported file type. Only JPG, PNG, WebP, GIF, and PDF are allowed.']);
            exit;
        }
        $folder = preg_replace('/[^a-z0-9_-]/i', '', $_POST['folder'] ?? 'gallery');
        if (!in_array($folder, $allowedFolders, true)) $folder = 'gallery';
        $uploadDir = dirname(__DIR__) . '/uploads/media/' . $folder . '/';
        if (!is_dir($uploadDir)) @mkdir($uploadDir, 0755, true);
        $ext = $allowedMimeToExt[$detectedMime];
        $safeName = time() . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
        $targetPath = $uploadDir . $safeName;
        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            echo json_encode([
                'ok' => true,
                'url' => '/uploads/media/' . $folder . '/' . $safeName,
                'fileName' => $safeName,
                'sizeBytes' => filesize($targetPath)
            ]);
            exit;
        }
    } else {
        $body = json_decode(file_get_contents('php://input'), true);
        if ($body && !empty($body['dataUrl']) && preg_match('/^data:([a-zA-Z0-9+.-]+\\/[a-zA-Z0-9+.-]+);base64,(.*)$/', $body['dataUrl'], $m)) {
            $declaredMime = strtolower($m[1]);
            $rawBytes = base64_decode($m[2], true);
            if ($rawBytes === false || strlen($rawBytes) > $maxBytes) {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid or oversized upload payload']);
                exit;
            }
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $detectedMime = $finfo->buffer($rawBytes) ?: $declaredMime;
            if (!isset($allowedMimeToExt[$detectedMime])) {
                http_response_code(415);
                echo json_encode(['error' => 'Unsupported file type. Only JPG, PNG, WebP, GIF, and PDF are allowed.']);
                exit;
            }
            $folder = preg_replace('/[^a-z0-9_-]/i', '', $body['folder'] ?? 'gallery');
            if (!in_array($folder, $allowedFolders, true)) $folder = 'gallery';
            $uploadDir = dirname(__DIR__) . '/uploads/media/' . $folder . '/';
            if (!is_dir($uploadDir)) @mkdir($uploadDir, 0755, true);
            $ext = $allowedMimeToExt[$detectedMime];
            $safeName = time() . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
            $targetPath = $uploadDir . $safeName;
            if (@file_put_contents($targetPath, $rawBytes) !== false) {
                echo json_encode([
                    'ok' => true,
                    'url' => '/uploads/media/' . $folder . '/' . $safeName,
                    'fileName' => $safeName,
                    'sizeBytes' => strlen($rawBytes)
                ]);
                exit;
            }
        }
    }
    http_response_code(400);
    echo json_encode(['error' => 'File upload failed']);
    exit;
}

echo json_encode([
    'service' => 'Standalone School CMS API v1',
    'school' => ${JSON.stringify(data.profile.nameBn)},
    'eiin' => ${JSON.stringify(data.profile.eiin)},
    'status' => 'active'
]);
`;
  zip.file('api/index.php', phpApiCode);
  zip.file('public/api/index.php', phpApiCode);

  // 7. 1-Click Bangla cPanel Installer Wizard (install.php)
  const phpInstallerCode = `<?php
/**
 * ${data.profile.nameBn} — ১-ক্লিক সিপ্যানেল ওয়েবসাইট ও ডাটাবেজ ইনস্টলার (install.php)
 */
$lockFile = __DIR__ . '/database/install.lock';
if (file_exists($lockFile)) {
    http_response_code(403);
    exit('Installer is locked after initial setup. Remove database/install.lock via cPanel File Manager if you need to re-run setup.');
}
$msg = '';
$err = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $host = trim($_POST['db_host'] ?? 'localhost');
    $dbname = trim($_POST['db_name'] ?? '');
    $user = trim($_POST['db_user'] ?? '');
    $pass = $_POST['db_pass'] ?? '';

    try {
        $dsn = "mysql:host={$host};dbname={$dbname};charset=utf8mb4";
        $pdo = new PDO($dsn, $user, $pass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

        $schemaFile = __DIR__ . '/database/schema.sql';
        if (file_exists($schemaFile)) {
            $sql = file_get_contents($schemaFile);
            $pdo->exec($sql);
        }

        $seedDbFile = __DIR__ . '/database/site-db.seed.json';
        $jsonDbFile = __DIR__ . '/database/site-db.json';
        $sourceFile = file_exists($jsonDbFile) ? $jsonDbFile : $seedDbFile;
        if (file_exists($sourceFile)) {
            $rawJson = file_get_contents($sourceFile);
            $stmt = $pdo->prepare("INSERT INTO edu_site_state (id, eiin, school_name_bn, revision, site_json) VALUES (1, ?, ?, 1, ?) ON DUPLICATE KEY UPDATE site_json = VALUES(site_json)");
            $stmt->execute([${JSON.stringify(data.profile.eiin)}, ${JSON.stringify(data.profile.nameBn)}, $rawJson]);
        }

        $cfgContent = "<?php\\nreturn " . var_export([
            'host' => $host,
            'dbname' => $dbname,
            'user' => $user,
            'pass' => $pass
        ], true) . ";\\n";
        @file_put_contents(__DIR__ . '/api/db-config.php', $cfgContent);
        @file_put_contents($lockFile, date('c'));

        $msg = 'অভিনন্দন! মাইএসকিউএল ডাটাবেজ ও সিএমএস সফলভাবে ইনস্টল হয়েছে এবং ইনস্টলার লক করা হয়েছে। এখন /cms এ গিয়ে সুপার অ্যাডমিন পাসওয়ার্ড সেটআপ করুন।';
    } catch (Exception $e) {
        $err = 'ডাটাবেজ সংযোগ ত্রুটি: ' . htmlspecialchars($e->getMessage());
    }
}
?>
<!doctype html>
<html lang="bn">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>১-ক্লিক হোস্টিং ইনস্টলার — ${escapeHtml(data.profile.nameBn)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex items-center justify-center p-4">
  <div class="max-w-md w-full bg-white rounded-xl border border-slate-200 p-6 space-y-4">
    <div class="border-b border-slate-200 pb-3">
      <h1 class="text-base font-bold text-slate-900">${escapeHtml(data.profile.nameBn)}</h1>
      <p class="text-xs text-slate-500 mt-0.5">সিপ্যানেল মাইএসকিউএল ডাটাবেজ ও সিএমএস ১-ক্লিক সেটআপ উইজার্ড</p>
    </div>
    <?php if ($msg): ?>
      <div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
        <?php echo $msg; ?>
        <div class="mt-2 flex gap-2">
          <a href="/" class="px-3 py-1.5 rounded bg-slate-900 text-white">ওয়েবসাইট দেখুন</a>
          <a href="/cms" class="px-3 py-1.5 rounded bg-emerald-700 text-white">সিএমএস সেটআপ (/cms)</a>
        </div>
      </div>
    <?php endif; ?>
    <?php if ($err): ?>
      <div class="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"><?php echo $err; ?></div>
    <?php endif; ?>
    <form method="post" class="space-y-3 text-xs">
      <div>
        <label class="block font-semibold text-slate-700 mb-1">Database Host</label>
        <input name="db_host" value="localhost" required class="w-full px-3 py-2 rounded border border-slate-300 font-mono" />
      </div>
      <div>
        <label class="block font-semibold text-slate-700 mb-1">Database Name (cPanel MySQL)</label>
        <input name="db_name" placeholder="cpaneluser_schooldb" required class="w-full px-3 py-2 rounded border border-slate-300 font-mono" />
      </div>
      <div>
        <label class="block font-semibold text-slate-700 mb-1">Database Username</label>
        <input name="db_user" placeholder="cpaneluser_admin" required class="w-full px-3 py-2 rounded border border-slate-300 font-mono" />
      </div>
      <div>
        <label class="block font-semibold text-slate-700 mb-1">Database Password</label>
        <input type="password" name="db_pass" class="w-full px-3 py-2 rounded border border-slate-300 font-mono" />
      </div>
      <button type="submit" class="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-md cursor-pointer">
        ডাটাবেজ সংযোগ ও ইনস্টল সম্পন্ন করুন
      </button>
    </form>
    <p class="text-[11px] text-slate-500 border-t border-slate-100 pt-3">
      নোট: MySQL ছাড়াই ফাইল-ভিত্তিক ডাটাবেজ ব্যবহার করতে চাইলে সরাসরি <a href="/cms" class="text-emerald-700 font-semibold underline">/cms</a> এ প্রবেশ করে সুপার অ্যাডমিন পাসওয়ার্ড সেটআপ করুন।
    </p>
  </div>
</body>
</html>
`;
  zip.file('install.php', phpInstallerCode);
  zip.file('public/install.php', phpInstallerCode);

  // 8. Apache / LiteSpeed cPanel .htaccess (blocks direct access to database/ and db-config.php)
  const htaccessContent = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Block direct web access to private database folder and config files
  RewriteRule ^database/ - [F,L]
  RewriteRule ^api/db-config\\.php$ - [F,L]

  # Route /api/* requests to api/index.php
  RewriteRule ^api/(.*)$ api/index.php [QSA,L]

  # Serve existing files and directories directly
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # Route all SPA and /cms routes to index.html
  RewriteRule ^ index.html [L]
</IfModule>
`;
  zip.file('.htaccess', htaccessContent);
  zip.file('public/.htaccess', htaccessContent);

  // 9. Hardened Node.js Full-Stack Production Server (server/index.mjs)
  const nodeServerCode = `import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const dbFile = path.resolve(rootDir, 'database', 'site-db.json');
const seedDbFile = path.resolve(rootDir, 'database', 'site-db.seed.json');
const PORT = Number(process.env.PORT || 3000);
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true';
const SESSION_COOKIE_NAME = 'school_cms_sid';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_JSON_BODY_BYTES = 15 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const sessions = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const ALLOWED_UPLOAD_MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf'
};

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return \`scrypt:\${salt}:\${derived}\`;
}

function verifyPassword(plain, stored) {
  if (!stored || !stored.startsWith('scrypt:')) return false;
  const parts = stored.split(':');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(plain, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function parseCookies(req) {
  const out = {};
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function createSessionCookie(userId) {
  const sid = crypto.randomBytes(32).toString('hex');
  sessions.set(sid, { userId, expiresAt: Date.now() + SESSION_TTL_MS });
  const parts = [
    \`\${SESSION_COOKIE_NAME}=\${sid}\`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    \`Max-Age=\${Math.floor(SESSION_TTL_MS / 1000)}\`
  ];
  if (COOKIE_SECURE) parts.push('Secure');
  return parts.join('; ');
}

function getAuthenticatedUserId(req) {
  const cookies = parseCookies(req);
  const sid = cookies[SESSION_COOKIE_NAME];
  if (!sid) return null;
  const sess = sessions.get(sid);
  if (!sess) return null;
  if (Date.now() > sess.expiresAt) {
    sessions.delete(sid);
    return null;
  }
  return sess.userId;
}

function readJsonBody(req, maxBytes = MAX_JSON_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function loadRawState() {
  if (fs.existsSync(dbFile)) {
    return JSON.parse(fs.readFileSync(dbFile, 'utf8'));
  }
  if (fs.existsSync(seedDbFile)) {
    const seed = JSON.parse(fs.readFileSync(seedDbFile, 'utf8'));
    fs.mkdirSync(path.dirname(dbFile), { recursive: true });
    fs.writeFileSync(dbFile, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  return null;
}

function stateRequiresSetup(state) {
  const users = Array.isArray(state?.cmsUsers) ? state.cmsUsers : [];
  const superAdmin = users.find((u) => u.role === 'super_admin' && u.status === 'active');
  if (!superAdmin) return true;
  return !superAdmin.passwordHash || Boolean(superAdmin.requiresPasswordSetup);
}

function sanitizeUser(u) {
  if (!u) return null;
  const copy = { ...u };
  delete copy.password;
  delete copy.passwordHash;
  return copy;
}

function sanitizeForPublic(rawDb) {
  const db = JSON.parse(JSON.stringify(rawDb));
  delete db.cmsUsers;
  delete db.activityLogs;
  if (db.profile) delete db.profile.adminPrivacyPin;
  if (db.admissionPortal) db.admissionPortal.applications = [];
  if (db.hostingConfig) {
    delete db.hostingConfig.dbHost;
    delete db.hostingConfig.dbName;
    delete db.hostingConfig.dbUser;
    delete db.hostingConfig.dbPrefix;
  }
  if (Array.isArray(db.staff)) {
    db.staff = db.staff.map((st) => {
      const copy = { ...st };
      delete copy.nid;
      delete copy.birthDate;
      delete copy.headmasterMobile;
      if (copy.publishContactPublicly === false) {
        copy.mobile = '';
        copy.email = '';
      }
      if (copy.publishPdsPublicly === false) {
        copy.pdsId = '';
      }
      return copy;
    });
  }
  if (Array.isArray(db.committee)) {
    db.committee = db.committee.map((cm) => ({
      ...cm,
      mobile: cm.publishContactPublicly === false ? '' : cm.mobile
    }));
  }
  return db;
}

function saveDatabaseState(parsed) {
  parsed.hostingConfig = parsed.hostingConfig || {};
  const nextRevision = Number(parsed.hostingConfig.revision || 1) + 1;
  parsed.hostingConfig.revision = nextRevision;

  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  fs.writeFileSync(dbFile, JSON.stringify(parsed, null, 2), 'utf8');

  const publicSanitized = sanitizeForPublic(parsed);
  const distJson = path.join(distDir, 'assets', 'data', 'school-data.json');
  if (fs.existsSync(path.dirname(distJson))) {
    fs.writeFileSync(distJson, JSON.stringify(publicSanitized, null, 2), 'utf8');
  }
  return nextRevision;
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', \`http://localhost:\${PORT}\`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // A. GET /api/v1/auth/me
  if (req.method === 'GET' && pathname === '/api/v1/auth/me') {
    const state = loadRawState();
    const uid = getAuthenticatedUserId(req);
    const matched =
      uid && Array.isArray(state?.cmsUsers)
        ? state.cmsUsers.find((u) => u.id === uid && u.status === 'active')
        : null;
    sendJson(res, 200, {
      authenticated: Boolean(matched),
      requiresSetup: state ? stateRequiresSetup(state) : true,
      user: sanitizeUser(matched)
    });
    return;
  }

  // B. POST /api/v1/auth/setup (One-time Super Admin claim)
  if (req.method === 'POST' && pathname === '/api/v1/auth/setup') {
    const state = loadRawState();
    if (!state || !stateRequiresSetup(state)) {
      sendJson(res, 403, { error: 'সুপার অ্যাডমিন সেটআপ আগেই সম্পন্ন হয়েছে।' });
      return;
    }
    try {
      const body = await readJsonBody(req, 64 * 1024);
      const username = String(body.username || '').trim();
      const fullNameBn = String(body.fullNameBn || '').trim();
      const password = String(body.password || '');
      if (!username || !fullNameBn || password.length < 8) {
        sendJson(res, 400, { error: 'ইউজারনেম, পূর্ণ নাম এবং ন্যূনতম ৮ অক্ষরের পাসওয়ার্ড আবশ্যক।' });
        return;
      }
      const superAdmin = (state.cmsUsers || []).find((u) => u.role === 'super_admin');
      if (!superAdmin) {
        sendJson(res, 500, { error: 'সুপার অ্যাডমিন রেকর্ড পাওয়া যায়নি।' });
        return;
      }
      superAdmin.username = username;
      superAdmin.fullNameBn = fullNameBn;
      superAdmin.password = '';
      superAdmin.passwordHash = hashPassword(password);
      superAdmin.requiresPasswordSetup = false;
      superAdmin.isDemoAccount = false;
      superAdmin.status = 'active';
      state.hostingConfig = { ...(state.hostingConfig || {}), requiresPasswordSetup: false };
      saveDatabaseState(state);
      sendJson(
        res,
        200,
        { ok: true, user: sanitizeUser(superAdmin) },
        { 'Set-Cookie': createSessionCookie(superAdmin.id) }
      );
      return;
    } catch {
      sendJson(res, 400, { error: 'Invalid setup payload' });
      return;
    }
  }

  // C. POST /api/v1/auth/login
  if (req.method === 'POST' && pathname === '/api/v1/auth/login') {
    try {
      const body = await readJsonBody(req, 64 * 1024);
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const state = loadRawState();
      const matched = (state?.cmsUsers || []).find(
        (u) =>
          (String(u.username || '').toLowerCase() === username ||
            String(u.email || '').toLowerCase() === username) &&
          u.status === 'active' &&
          verifyPassword(password, u.passwordHash)
      );
      if (!matched) {
        sendJson(res, 401, { error: 'ভুল ইউজারনেম অথবা পাসওয়ার্ড।' });
        return;
      }
      sendJson(
        res,
        200,
        { ok: true, user: sanitizeUser(matched) },
        { 'Set-Cookie': createSessionCookie(matched.id) }
      );
      return;
    } catch {
      sendJson(res, 400, { error: 'Invalid login payload' });
      return;
    }
  }

  // D. POST /api/v1/auth/logout
  if (req.method === 'POST' && pathname === '/api/v1/auth/logout') {
    const cookies = parseCookies(req);
    if (cookies[SESSION_COOKIE_NAME]) {
      sessions.delete(cookies[SESSION_COOKIE_NAME]);
    }
    sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': \`\${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0\` }
    );
    return;
  }

  // 1. GET /api/v1/public-site (Public Read-Only Sanitized)
  if (req.method === 'GET' && pathname === '/api/v1/public-site') {
    const state = loadRawState();
    if (!state) {
      sendJson(res, 404, { error: 'Database file not found' });
      return;
    }
    sendJson(res, 200, sanitizeForPublic(state));
    return;
  }

  // 2. GET /api/v1/cms/state (Protected — Requires Authenticated CMS Session)
  if (req.method === 'GET' && (pathname === '/api/v1/cms/state' || pathname === '/api/site-data')) {
    if (!getAuthenticatedUserId(req)) {
      sendJson(res, 401, { error: 'অননুমোদিত অনুরোধ। প্রথমে সিএমএস-এ লগইন করুন।' });
      return;
    }
    const state = loadRawState();
    if (!state) {
      sendJson(res, 404, { error: 'Database file not found' });
      return;
    }
    const safeForCms = JSON.parse(JSON.stringify(state));
    if (Array.isArray(safeForCms.cmsUsers)) {
      safeForCms.cmsUsers = safeForCms.cmsUsers.map((u) => {
        const copy = { ...u, password: '' };
        delete copy.passwordHash;
        return copy;
      });
    }
    sendJson(res, 200, safeForCms);
    return;
  }

  // 3. PUT/POST /api/v1/cms/state (Protected — Requires Authenticated CMS Session)
  if ((req.method === 'POST' || req.method === 'PUT') && (pathname === '/api/v1/cms/state' || pathname === '/api/site-data')) {
    if (!getAuthenticatedUserId(req)) {
      sendJson(res, 401, { error: 'অননুমোদিত অনুরোধ। প্রথমে সিএমএস-এ লগইন করুন।' });
      return;
    }
    try {
      const parsed = await readJsonBody(req);
      if (!parsed || !parsed.profile) {
        sendJson(res, 400, { error: 'Invalid JSON payload' });
        return;
      }
      const current = loadRawState();
      if (parsed.expectedRevision && current) {
        const currentRev = Number(current?.hostingConfig?.revision || 1);
        if (Number(parsed.expectedRevision) !== currentRev) {
          sendJson(res, 409, { error: 'Revision conflict', currentRevision: currentRev });
          return;
        }
      }
      const existingHashes = new Map();
      for (const eu of current?.cmsUsers || []) {
        if (eu?.id && eu?.passwordHash) existingHashes.set(eu.id, eu.passwordHash);
      }
      if (Array.isArray(parsed.cmsUsers)) {
        parsed.cmsUsers = parsed.cmsUsers.map((nu) => {
          const copy = { ...nu };
          if (typeof copy.password === 'string' && copy.password.length >= 6) {
            copy.passwordHash = hashPassword(copy.password);
            copy.requiresPasswordSetup = false;
          } else if (existingHashes.has(copy.id)) {
            copy.passwordHash = existingHashes.get(copy.id);
          }
          copy.password = '';
          return copy;
        });
      }
      delete parsed.expectedRevision;
      const revision = saveDatabaseState(parsed);
      sendJson(res, 200, { ok: true, revision, savedAt: new Date().toISOString() });
      return;
    } catch (err) {
      const code = err?.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      sendJson(res, code, { error: 'Invalid or oversized payload' });
      return;
    }
  }

  // 4. POST /api/v1/intake/admissions (Public Validated Intake)
  if (req.method === 'POST' && pathname === '/api/v1/intake/admissions') {
    try {
      const app = await readJsonBody(req, 512 * 1024);
      if (!app || !app.studentNameBn || !/^\\d{17}$/.test(String(app.birthRegNo || ''))) {
        sendJson(res, 400, { error: 'Invalid admission payload' });
        return;
      }
      const current = loadRawState();
      if (current) {
        current.admissionPortal = current.admissionPortal || {};
        current.admissionPortal.applications = Array.isArray(current.admissionPortal.applications)
          ? [app, ...current.admissionPortal.applications]
          : [app];
        saveDatabaseState(current);
      }
      sendJson(res, 200, { ok: true, trackingId: app.trackingId || '' });
      return;
    } catch {
      sendJson(res, 400, { error: 'Invalid admission payload' });
      return;
    }
  }

  // 5. POST /api/v1/media/upload (Protected + Strict MIME Allowlist)
  if (req.method === 'POST' && (pathname === '/api/v1/media/upload' || pathname === '/api/media-upload')) {
    if (!getAuthenticatedUserId(req)) {
      sendJson(res, 401, { error: 'অননুমোদিত অনুরোধ। প্রথমে সিএমএস-এ লগইন করুন।' });
      return;
    }
    try {
      const payload = await readJsonBody(req, MAX_JSON_BODY_BYTES);
      const match = String(payload.dataUrl || '').match(/^data:([a-zA-Z0-9+.-]+\\/[a-zA-Z0-9+.-]+);base64,(.*)$/);
      if (!match) {
        sendJson(res, 400, { error: 'Invalid media payload' });
        return;
      }
      const mime = match[1].toLowerCase();
      const ext = ALLOWED_UPLOAD_MIME_TO_EXT[mime];
      if (!ext) {
        sendJson(res, 415, { error: 'Unsupported file type. Only JPG, PNG, WebP, GIF, and PDF are allowed.' });
        return;
      }
      const buf = Buffer.from(match[2], 'base64');
      if (buf.length > MAX_UPLOAD_BYTES) {
        sendJson(res, 413, { error: 'File exceeds 10 MB maximum limit.' });
        return;
      }
      const allowedFolders = new Set(['banners', 'staff', 'gallery', 'notices', 'documents']);
      const folder = allowedFolders.has(payload.folder) ? payload.folder : 'gallery';
      const safeName = \`\${Date.now()}_\${crypto.randomBytes(6).toString('hex')}.\${ext}\`;
      const uploadDir = path.resolve(distDir, 'uploads', 'media', folder);
      fs.mkdirSync(uploadDir, { recursive: true });
      const targetPath = path.resolve(uploadDir, safeName);
      if (!targetPath.startsWith(uploadDir + path.sep)) {
        sendJson(res, 400, { error: 'Invalid upload destination' });
        return;
      }
      fs.writeFileSync(targetPath, buf);
      sendJson(res, 200, {
        ok: true,
        url: \`/uploads/media/\${folder}/\${safeName}\`,
        fileName: safeName,
        sizeBytes: buf.length
      });
      return;
    } catch {
      sendJson(res, 400, { error: 'Media upload failed' });
      return;
    }
  }

  // 6. Serve static files strictly confined inside dist/
  const cleanRel = pathname.replace(/^[/\\\\]+/, '');
  let filePath = path.resolve(distDir, cleanRel);
  if (filePath !== distDir && !filePath.startsWith(distDir + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    filePath = path.join(distDir, 'index.html');
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(fs.readFileSync(filePath));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Run "npm run build" first to generate dist/ folder.');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(\`[${data.profile.nameEn}] Standalone School Website & CMS Server running on http://localhost:\${PORT}\`);
});
`;
  zip.file('server/index.mjs', nodeServerCode);

  // 10. Clean Package, Env, GitIgnore & GitHub Actions CI/CD Configs (Zero Unused Studio Dependencies)
  zip.file(
    'package.json',
    JSON.stringify(
      {
        name: `school-cms-${(data.profile.eiin || 'portal').replace(/[^a-z0-9]/gi, '').toLowerCase()}`,
        description: `${data.profile.nameBn} — Clean Standalone Website & Protected School CMS`,
        private: true,
        version: '3.0.0',
        type: 'module',
        scripts: {
          dev: 'vite --port=3000 --host=0.0.0.0',
          build: 'vite build',
          lint: 'tsc --noEmit',
          start: 'node server/index.mjs',
          preview: 'vite preview'
        },
        dependencies: {
          '@tailwindcss/vite': '^4.3.3',
          '@vitejs/plugin-react': '^6.1.1',
          jspdf: '^4.2.1',
          'lucide-react': '^0.546.0',
          motion: '^12.23.24',
          qrcode: '^1.5.4',
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          recharts: '^3.11.1',
          vite: '^8.3.0'
        },
        devDependencies: {
          '@types/node': '^22.14.0',
          '@types/qrcode': '^1.5.6',
          '@types/react': '^19.0.0',
          '@types/react-dom': '^19.0.0',
          autoprefixer: '^10.4.21',
          tailwindcss: '^4.3.3',
          typescript: '^7.0.2'
        }
      },
      null,
      2
    )
  );

  zip.file(
    '.gitignore',
    `# Dependencies & Build Output
node_modules/
dist/
.vite/

# Private Runtime Secrets & Live Database Files (NEVER commit!)
.env
.env.local
api/db-config.php
public/api/db-config.php
database/site-db.json
database/install.lock

# Runtime Uploaded Media (keep .gitkeep placeholders)
public/uploads/media/*/*
!public/uploads/media/*/.gitkeep

# OS & Logs
.DS_Store
Thumbs.db
*.log
`
  );

  zip.file(
    '.env.example',
    `# Standalone School Website & CMS — Environment Variables
# Copy to .env for Node.js VPS / Railway / Render deployments
PORT=3000
COOKIE_SECURE=true
`
  );

  zip.file(
    '.github/workflows/ci-build.yml',
    `name: Verify & Build Standalone School CMS

on:
  push:
    branches: ["main", "master"]
  pull_request:
    branches: ["main", "master"]
  workflow_dispatch:

jobs:
  build-and-verify:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
      - name: Install Dependencies
        run: npm install
      - name: TypeScript Type Check
        run: npm run lint
      - name: Production Build
        run: npm run build
      - name: Upload Production Dist Artifact
        uses: actions/upload-artifact@v4
        with:
          name: school-cms-production-dist
          path: |
            dist/
            database/schema.sql
            database/site-db.seed.json
            database/.htaccess
            server/index.mjs
`
  );

  zip.file(
    'vite.config.ts',
    `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  build: {
    chunkSizeWarningLimit: 10000,
  },
});
`
  );

  zip.file(
    'tsconfig.json',
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          skipLibCheck: true,
          moduleResolution: 'bundler',
          isolatedModules: true,
          jsx: 'react-jsx',
          allowImportingTsExtensions: true,
          noEmit: true
        },
        include: ['src']
      },
      null,
      2
    )
  );

  // 11. Step-by-Step Bangla GitHub & Hosting Setup Guide (README.md)
  const cmsRepoSlug = `${(data.profile.nameEn || 'school-portal')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-cms`;
  const cmsGitCommands = buildGitPushCommands(cmsRepoSlug, `${data.profile.nameEn || data.profile.nameBn} Website + CMS`);

  const guideBn = `# ${data.profile.nameBn} (${data.profile.nameEn}) — ক্লিন ওয়েবসাইট + ডেডিকেটেড CMS রিপোজিটোরি

এই রিপোজিটোরিতে **${data.profile.nameBn}** (EIIN: ${data.profile.eiin})-এর সম্পূর্ণ **Studio-Free, Ready-to-Push** ওয়েবসাইট, সুরক্ষিত \`/cms\` অ্যাডমিন প্যানেল, সেশন-অথেনটিকেটেড PHP/MySQL ও Node.js ব্যাকএন্ড এবং GitHub Actions CI/CD সংযুক্ত রয়েছে।

---

## ১. GitHub-এ পুশ করার নিয়ম (Ready-to-Push Commands)

\`\`\`bash
${cmsGitCommands}
\`\`\`

- \`.gitignore\` স্বয়ংক্রিয়ভাবে \`node_modules/\`, \`dist/\`, \`.env\`, \`api/db-config.php\` এবং লাইভ \`database/site-db.json\` ফাইলকে Git থেকে সুরক্ষিত রাখবে।
- প্রতিটি পুশে \`.github/workflows/ci-build.yml\` স্বয়ংক্রিয়ভাবে TypeScript যাচাই ও প্রোডাকশন বিল্ড তৈরি করবে।

---

## ২. প্রথমবার সিএমএস সুপার অ্যাডমিন পাসওয়ার্ড সেটআপ (\`/cms\`)
- হোস্টিংয়ে ডিপ্লয় করার পর প্রথমবার \`https://yourdomain.com/cms\` ঠিকানায় প্রবেশ করলে **সুপার অ্যাডমিন** অ্যাকাউন্টের জন্য নতুন নিরাপদ পাসওয়ার্ড (ন্যূনতম ৮ অক্ষর) নির্ধারণ করতে বলা হবে।
- পাসওয়ার্ড সার্ভারে নিরাপদে হ্যাশ করে সংরক্ষণ করা হয় এবং প্রতিটি CMS রাইট ও মিডিয়া আপলোড সার্ভার-সাইড সেশন কুকি দিয়ে সুরক্ষিত।

---

## ৩. ডিপ্লয়মেন্ট পদ্ধতি ক: cPanel শেয়ার্ড হোস্টিং (PHP + MySQL / Auto File DB)
1. লোকালি অথবা GitHub Actions Artifact থেকে \`npm install && npm run build\` চালিয়ে \`dist/\` তৈরি করুন।
2. \`dist/\` ফোল্ডারের সব ফাইল এবং \`database/\` ফোল্ডার আপনার সিপ্যানেলের \`public_html/\` ফোল্ডারে আপলোড করুন।
3. **মাইএসকিউএল ডাটাবেজ সংযোগ (ঐচ্ছিক):** ব্রাউজারে \`https://yourdomain.com/install.php\` ওপেন করে MySQL তথ্য দিন (ইনস্টল শেষ হলে ইনস্টলার স্বয়ংক্রিয়ভাবে লক হয়ে যাবে)। MySQL ছাড়াও সুরক্ষিত ফাইল-ভিত্তিক ডাটাবেজে সরাসরি চলবে।

---

## ৪. ডিপ্লয়মেন্ট পদ্ধতি খ: Node.js সার্ভার / VPS / Railway / Render
\`\`\`bash
cp .env.example .env
npm install
npm run build
npm start
\`\`\`
- সার্ভারটি \`PORT=3000\`-এ চালু হবে এবং \`/api/v1/public-site\`, \`/api/v1/auth/*\` ও \`/api/v1/cms/state\` এন্ডপয়েন্টের মাধ্যমে পূর্ণাঙ্গ CMS পরিচালনা করবে।
`;
  zip.file('README.md', guideBn);

  const content = await zip.generateAsync({ type: 'blob' });
  const filename = `${(data.profile.nameEn || 'school_cms')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')}_cms_github_repo.zip`;
  downloadBlob(content, filename);
};



