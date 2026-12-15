import {
  CmsActivityLog,
  CmsUserAccount,
  CmsUserRole,
  HostingSystemConfig,
  MediaAssetItem,
  MediaFolderType,
  SchoolDatabase
} from '../types/school';

export interface RolePermissionMeta {
  role: CmsUserRole;
  labelBn: string;
  labelEn: string;
  badgeColor: string;
  descriptionBn: string;
  defaultModules: string[];
}

export const ALL_CMS_MODULE_IDS: { id: string; labelBn: string; groupBn: string }[] = [
  { id: 'profile', labelBn: 'পরিচিতি ও বাণী', groupBn: 'প্রতিষ্ঠান' },
  { id: 'header_footer', labelBn: 'হেডার ও ব্যানার', groupBn: 'প্রতিষ্ঠান' },
  { id: 'home_portal', labelBn: 'হোম সেবাবক্স ও লিংক', groupBn: 'প্রতিষ্ঠান' },
  { id: 'recent_activities', labelBn: 'সাম্প্রতিক কার্যক্রম', groupBn: 'প্রতিষ্ঠান' },
  { id: 'charter', labelBn: 'সিটিজেন চার্টার', groupBn: 'প্রতিষ্ঠান' },

  { id: 'notices', labelBn: 'নোটিশ বোর্ড', groupBn: 'নোটিশ ও মিডিয়া' },
  { id: 'facilities', labelBn: 'অবকাঠামো ও গ্যালারি', groupBn: 'নোটিশ ও মিডিয়া' },
  { id: 'media_manager', labelBn: 'মিডিয়া লাইব্রেরি', groupBn: 'নোটিশ ও মিডিয়া' },

  { id: 'staff', labelBn: 'শিক্ষক ও কর্মচারী', groupBn: 'জনবল ও কমিটি' },
  { id: 'committee', labelBn: 'পরিচালনা পর্ষদ', groupBn: 'জনবল ও কমিটি' },

  { id: 'students', labelBn: 'শিক্ষার্থী পরিসংখ্যান', groupBn: 'একাডেমিক' },
  { id: 'academic', labelBn: 'একাডেমিক পোর্টাল', groupBn: 'একাডেমিক' },
  { id: 'meritorious', labelBn: 'বোর্ড ফলাফল ও কৃতি', groupBn: 'একাডেমিক' },
  { id: 'online_school', labelBn: 'অনলাইন ক্লাস', groupBn: 'একাডেমিক' },

  { id: 'admission', labelBn: 'ভর্তি ও আবেদন', groupBn: 'ভর্তি ও ফি' },
  { id: 'fees', labelBn: 'টিউশন ফি', groupBn: 'ভর্তি ও ফি' },

  { id: 'customizer', labelBn: 'থিম ও সেকশন', groupBn: 'ডিজাইন ও এসইও' },
  { id: 'typography', labelBn: 'ফন্ট ও টাইপোগ্রাফি', groupBn: 'ডিজাইন ও এসইও' },
  { id: 'seo', labelBn: 'এসইও', groupBn: 'ডিজাইন ও এসইও' },

  { id: 'ads_monetization', labelBn: 'সার্ভিস ও ক্রেডেনশিয়াল', groupBn: 'মনিটাইজেশন ও অ্যাডসেন্স' },
  { id: 'ads_placements', labelBn: 'প্লেসমেন্ট ও ভিজিটর সুরক্ষা', groupBn: 'মনিটাইজেশন ও অ্যাডসেন্স' },
  { id: 'ads_compliance', labelBn: 'পলিসি ও অ্যান্টি-টেমপ্লেট', groupBn: 'মনিটাইজেশন ও অ্যাডসেন্স' },
  { id: 'ads_legal_pages', labelBn: 'আইনি পাতা ও ads.txt', groupBn: 'মনিটাইজেশন ও অ্যাডসেন্স' },

  { id: 'export', labelBn: 'পাবলিশ ও এক্সপোর্ট', groupBn: 'সেটিংস ও পাবলিশ' },
  { id: 'users_roles', labelBn: 'ইউজার ও ডাটাবেজ', groupBn: 'সেটিংস ও পাবলিশ' },
  { id: 'banbeis', labelBn: 'ব্যানবেইস রিপোর্ট', groupBn: 'সেটিংস ও পাবলিশ' },
  { id: 'maintenance', labelBn: 'ডেমো ও রিসেট', groupBn: 'সেটিংস ও পাবলিশ' }
];

export const ROLE_DEFINITIONS: Record<CmsUserRole, RolePermissionMeta> = {
  super_admin: {
    role: 'super_admin',
    labelBn: 'সুপার অ্যাডমিন',
    labelEn: 'Super Admin',
    badgeColor: 'text-slate-900 bg-slate-100 border-slate-200',
    descriptionBn: 'সকল সিএমএস বিভাগ, থিম, ইউজার, মিডিয়া লাইব্রেরি, ডাটাবেজ ও পাবলিশে পূর্ণ নিয়ন্ত্রণ।',
    defaultModules: ALL_CMS_MODULE_IDS.map((m) => m.id)
  },
  office_operator: {
    role: 'office_operator',
    labelBn: 'অফিস অপারেটর',
    labelEn: 'Office Operator',
    badgeColor: 'text-slate-700 bg-slate-50 border-slate-200',
    descriptionBn: 'নোটিশ প্রকাশ, ভর্তি আবেদন, শিক্ষার্থী পরিসংখ্যান, ফি চার্ট, গ্যালারি ও মিডিয়া পরিচালনা।',
    defaultModules: [
      'notices',
      'students',
      'recent_activities',
      'home_portal',
      'staff',
      'meritorious',
      'facilities',
      'academic',
      'admission',
      'fees',
      'charter',
      'media_manager',
      'banbeis'
    ]
  },
  teacher: {
    role: 'teacher',
    labelBn: 'শিক্ষক',
    labelEn: 'Teacher',
    badgeColor: 'text-slate-700 bg-slate-50 border-slate-200',
    descriptionBn: 'অনলাইন ক্লাস, একাডেমিক সিলেবাস ও রুটিন, বোর্ড ফলাফল, নোটিশ এবং ফাইল আপলোড।',
    defaultModules: [
      'notices',
      'online_school',
      'academic',
      'meritorious',
      'students',
      'media_manager'
    ]
  }
};

export const DEFAULT_HOSTING_CONFIG: HostingSystemConfig = {
  deploymentMode: 'studio',
  backendEngine: 'auto',
  requireCmsLogin: false,
  autoCompressImages: true,
  maxImageWidthPx: 1600,
  imageQualityPercent: 82,
  siteDomain: 'https://examplehighschool.edu.bd',
  dbHost: 'localhost',
  dbName: 'edusite_school_db',
  dbUser: 'root',
  dbPrefix: 'edu_',
  enableServerSync: true
};

export function buildDefaultCmsUsers(data: Partial<SchoolDatabase>): CmsUserAccount[] {
  const headName = data.profile?.headNameBn || 'প্রধান শিক্ষক';
  const headDesig = data.profile?.headDesignationBn || 'প্রধান শিক্ষক';
  const schoolEmail = data.profile?.email || 'info@school.edu.bd';
  const schoolPhone = data.profile?.mobile || data.profile?.phone || '';
  const firstTeacher = data.staff?.find((s) => s.type === 'teaching' && s.sl > 1) || data.staff?.[0];

  return [
    {
      id: 'user-super-admin',
      username: 'admin',
      fullNameBn: headName,
      designationBn: `${headDesig} (সুপার অ্যাডমিন)`,
      email: schoolEmail,
      mobile: schoolPhone,
      role: 'super_admin',
      password: '',
      status: 'active',
      allowedModules: ROLE_DEFINITIONS.super_admin.defaultModules,
      createdAt: '2026-01-01T09:00:00.000Z',
      isDemoAccount: true,
      requiresPasswordSetup: true,
    },
    {
      id: 'user-office-operator',
      username: 'operator',
      fullNameBn: 'অফিস ও কম্পিউটার অপারেটর',
      designationBn: 'অফিস সহকারী কাম কম্পিউটার অপারেটর',
      email: `office@${schoolEmail.split('@')[1] || 'school.edu.bd'}`,
      mobile: schoolPhone,
      role: 'office_operator',
      password: '',
      status: 'active',
      allowedModules: ROLE_DEFINITIONS.office_operator.defaultModules,
      createdAt: '2026-01-10T10:00:00.000Z',
      isDemoAccount: true,
      requiresPasswordSetup: true,
    },
    {
      id: 'user-teacher-portal',
      username: 'teacher',
      fullNameBn: firstTeacher?.nameBn || 'সিনিয়র শিক্ষক (একাডেমিক)',
      designationBn: firstTeacher?.designationBn || 'সিনিয়র শিক্ষক ও অনলাইন ক্লাস মডারেটর',
      email: firstTeacher?.email || `teacher@${schoolEmail.split('@')[1] || 'school.edu.bd'}`,
      mobile: firstTeacher?.mobile || schoolPhone,
      role: 'teacher',
      password: '',
      status: 'active',
      allowedModules: ROLE_DEFINITIONS.teacher.defaultModules,
      createdAt: '2026-01-15T11:00:00.000Z',
      isDemoAccount: true,
      requiresPasswordSetup: true,
    }
  ];
}

export function buildDefaultMediaLibrary(data: Partial<SchoolDatabase>): MediaAssetItem[] {
  const items: MediaAssetItem[] = [];
  const seenUrls = new Set<string>();

  const pushAsset = (
    id: string,
    fileName: string,
    titleBn: string,
    url: string | undefined,
    folder: MediaFolderType,
    mimeType = 'image/webp',
    sizeBytes = 68400,
    dimensions = '1280×720'
  ) => {
    if (!url || !url.trim() || seenUrls.has(url)) return;
    seenUrls.add(url);
    items.push({
      id,
      fileName,
      titleBn,
      url,
      mimeType,
      folder,
      sizeBytes,
      originalSizeBytes: Math.round(sizeBytes * 2.4),
      dimensions,
      uploadedBy: data.profile?.headNameBn || 'সুপার অ্যাডমিন',
      createdAt: '2026-02-01T10:00:00.000Z'
    });
  };

  pushAsset(
    'media-school-logo',
    'school-logo.png',
    `${data.profile?.nameBn || 'প্রতিষ্ঠান'} অফিশিয়াল লোগো`,
    data.profile?.logoUrl,
    'banners',
    'image/png',
    32400,
    '512×512'
  );

  pushAsset(
    'media-hero-banner-main',
    'campus-hero-banner.webp',
    'মূল ক্যাম্পাস টপ হিরো ব্যানার',
    data.profile?.heroBannerUrl,
    'banners',
    'image/webp',
    94200,
    '1600×500'
  );

  (data.profile?.heroBannerSlides || []).slice(0, 3).forEach((sl, idx) => {
    pushAsset(
      `media-hero-slide-${idx + 1}`,
      `hero-banner-slide-${idx + 1}.webp`,
      sl.titleBn || `হিরো ব্যানার স্লাইড ${idx + 1}`,
      sl.imageUrl,
      'banners',
      'image/webp',
      88500,
      '1600×500'
    );
  });

  pushAsset(
    'media-headmaster-photo',
    'headmaster-portrait.webp',
    `${data.profile?.headNameBn || 'প্রধান শিক্ষক'} — অফিশিয়াল ছবি`,
    data.profile?.headPhoto,
    'staff',
    'image/webp',
    45200,
    '600×720'
  );

  pushAsset(
    'media-chairman-photo',
    'chairman-portrait.webp',
    `${data.profile?.chairmanNameBn || 'সভাপতি'} — অফিশিয়াল ছবি`,
    data.profile?.chairmanPhoto,
    'staff',
    'image/webp',
    46800,
    '600×720'
  );

  (data.gallery || []).slice(0, 4).forEach((g, idx) => {
    pushAsset(
      `media-gallery-${idx + 1}`,
      `campus-gallery-${idx + 1}.webp`,
      g.titleBn || `ক্যাম্পাস গ্যালারি ছবি ${idx + 1}`,
      g.imageUrl,
      'gallery',
      'image/webp',
      76300,
      '1280×853'
    );
  });

  (data.notices || []).slice(0, 3).forEach((n, idx) => {
    if (n.fileAttachment) {
      pushAsset(
        `media-notice-doc-${idx + 1}`,
        n.attachmentFileName || `official-notice-${idx + 1}.pdf`,
        n.titleBn,
        n.fileAttachment,
        'notices',
        n.fileAttachment.startsWith('data:application/pdf') ? 'application/pdf' : 'image/png',
        54200,
        'A4 Document'
      );
    }
  });

  return items;
}

export function buildDefaultActivityLogs(_data?: Partial<SchoolDatabase>): CmsActivityLog[] {
  // Never fabricate fictional audit/activity logs
  return [];
}

/**
 * Client-side Auto Image Optimizer using HTML5 Canvas.
 * Compresses large camera photos (5MB-10MB) down to crisp WebP/JPEG (~60KB-140KB)
 * so hosted websites and databases stay lightning-fast.
 */
export async function optimizeUploadedFile(
  file: File,
  options: { autoCompress: boolean; maxWidthPx: number; qualityPercent: number }
): Promise<{
  dataUrl: string;
  mimeType: string;
  sizeBytes: number;
  originalSizeBytes: number;
  dimensions?: string;
}> {
  const originalSizeBytes = file.size;

  // Non-image files (PDFs, SVGs, Documents) or when compression is disabled
  if (
    !file.type.startsWith('image/') ||
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif' ||
    !options.autoCompress
  ) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        resolve({
          dataUrl: result,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: originalSizeBytes,
          originalSizeBytes,
          dimensions: file.type === 'application/pdf' ? 'PDF Document' : undefined
        });
      };
      reader.onerror = () => reject(new Error('ফাইল রিড করতে সমস্যা হয়েছে'));
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = Math.max(400, options.maxWidthPx || 1600);
        let targetW = img.naturalWidth || img.width;
        let targetH = img.naturalHeight || img.height;

        if (targetW > maxW) {
          const ratio = maxW / targetW;
          targetW = Math.round(targetW * ratio);
          targetH = Math.round(targetH * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            dataUrl: String(reader.result || ''),
            mimeType: file.type,
            sizeBytes: originalSizeBytes,
            originalSizeBytes,
            dimensions: `${targetW}×${targetH}`
          });
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        const quality = Math.min(0.95, Math.max(0.4, (options.qualityPercent || 82) / 100));
        // Prefer WebP for best compression & transparency preservation
        const outMime = 'image/webp';
        let compressedDataUrl = canvas.toDataURL(outMime, quality);
        if (!compressedDataUrl.startsWith('data:image/webp')) {
          compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        const approxBytes = Math.round((compressedDataUrl.length * 3) / 4);
        resolve({
          dataUrl: compressedDataUrl,
          mimeType: compressedDataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg',
          sizeBytes: Math.min(approxBytes, originalSizeBytes),
          originalSizeBytes,
          dimensions: `${targetW}×${targetH}`
        });
      };
      img.onerror = () => reject(new Error('ইমেজ প্রসেস করা সম্ভব হয়নি'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('ফাইল রিড করতে সমস্যা হয়েছে'));
    reader.readAsDataURL(file);
  });
}

export function formatBytesBn(bytes: number): string {
  const toBn = (str: string) =>
    str.replace(/\d/g, (d) => ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'][Number(d)]);
  if (!bytes || bytes <= 0) return '০ KB';
  if (bytes < 1024) return `${toBn(String(bytes))} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${toBn(kb.toFixed(1))} KB`;
  const mb = kb / 1024;
  return `${toBn(mb.toFixed(2))} MB`;
}

/**
 * Detects whether the application is running as a Standalone Hosted School Website + CMS
 * (without the multi-project EduSite Studio builder).
 */
export function detectInitialStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  if ((window as any).__EDUSITE_STANDALONE_CMS__ === true) return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'standalone' || params.get('standalone') === '1') {
      return true;
    }
    const savedFlag = sessionStorage.getItem('edusite_preview_standalone_mode');
    if (savedFlag === 'true') return true;
  } catch {
    // ignore
  }
  return false;
}
