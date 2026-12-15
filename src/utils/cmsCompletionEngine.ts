import { SchoolDatabase } from '../types/school';
import { InstitutionCategory, WebsiteProjectMeta } from '../types/project';
import { DEFAULT_ACADEMIC_PORTAL_DATA } from '../data/academicPortalData';
import { DEFAULT_ADMISSION_PORTAL_DATA } from '../data/admissionPortalData';
import { DEFAULT_FEES_PORTAL_DATA } from '../data/feesPortalData';
import { getCategoryTemplatePack } from '../data/projectTemplates';

export type CmsModuleStatus = 'complete' | 'partial' | 'empty';

export interface CmsCheckItem {
  id: string;
  labelBn: string;
  passed: boolean;
  isPhoto?: boolean;
}

export interface CmsStageEvaluation {
  moduleId: string;
  stepNumberBn: string;
  shortTitleBn: string;
  fullTitleBn: string;
  status: CmsModuleStatus;
  percentage: number;
  passedCount: number;
  totalCount: number;
  checks: CmsCheckItem[];
  missingLabelsBn: string[];
  supportsDemoLoader: boolean;
}

export interface CmsCompletionReport {
  overallPercentage: number;
  isWebsiteComplete: boolean;
  completedStagesCount: number;
  partialStagesCount: number;
  emptyStagesCount: number;
  totalStagesCount: number;
  stages: CmsStageEvaluation[];
  stageMap: Record<string, CmsStageEvaluation>;
  heroBannerUrl: string;
  sloganBn: string;
}

const isNonEmptyStr = (val: unknown, minLen = 1): boolean =>
  typeof val === 'string' && val.trim().length >= minLen;

const isValidPhone = (val: unknown): boolean => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (trimmed.length < 6) return false;
  if (trimmed.includes('০০০০০০') || trimmed.includes('000000')) return false;
  return true;
};

const isValidEmail = (val: unknown): boolean => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed.includes('@') || !trimmed.includes('.')) return false;
  return true;
};

const hasValidImage = (url: unknown): boolean => {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.length > 10;
};

const replaceTokensWithInstitution = (
  text: string,
  nameBn: string,
  nameEn: string,
  upazilaBn?: string,
  districtBn?: string
): string => {
  if (!text) return '';
  let out = text
    .replace(/চৌকুড়ী উচ্চ বিদ্যালয়ের/g, `${nameBn}-এর`)
    .replace(/চৌকুড়ী উচ্চ বিদ্যালয়ে/g, `${nameBn}-এ`)
    .replace(/চৌকুড়ী উচ্চ বিদ্যালয়/g, nameBn)
    .replace(/Chowkuri High School/g, nameEn || 'Educational Institution');
  if (upazilaBn) {
    out = out.replace(/নাঙ্গলকোট/g, upazilaBn);
  }
  if (districtBn) {
    out = out.replace(/কুমিল্লা/g, districtBn);
  }
  return out;
};

function deepReplaceSchoolTokens<T>(
  obj: T,
  nameBn: string,
  nameEn: string,
  upazilaBn?: string,
  districtBn?: string
): T {
  if (typeof obj === 'string') {
    return replaceTokensWithInstitution(obj, nameBn, nameEn, upazilaBn, districtBn) as unknown as T;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) =>
      deepReplaceSchoolTokens(item, nameBn, nameEn, upazilaBn, districtBn)
    ) as unknown as T;
  }
  if (obj && typeof obj === 'object') {
    const result: Record<string, any> = {};
    for (const [k, v] of Object.entries(obj)) {
      result[k] = deepReplaceSchoolTokens(v, nameBn, nameEn, upazilaBn, districtBn);
    }
    return result as T;
  }
  return obj;
}

export function generateDefaultLogoSvgDataUrl(nameBn: string, primaryColor = '#006A4E'): string {
  const firstLetter = (nameBn || 'বি').trim().slice(0, 1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${primaryColor}" />
        <stop offset="100%" stop-color="#0f172a" />
      </linearGradient>
    </defs>
    <circle cx="80" cy="80" r="76" fill="url(#bg)" stroke="#f59e0b" stroke-width="5"/>
    <circle cx="80" cy="80" r="64" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="80" y="96" font-family="sans-serif" font-size="56" font-weight="bold" fill="#ffffff" text-anchor="middle">${firstLetter}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function evaluateCmsCompletion(db: SchoolDatabase): CmsCompletionReport {
  const profile = db?.profile || ({} as SchoolDatabase['profile']);
  const hf = db?.headerFooter || ({} as SchoolDatabase['headerFooter']);

  const firstSlideUrl = profile.heroBannerSlides?.[0]?.imageUrl || '';
  const heroBannerUrl = (profile.heroBannerUrl || firstSlideUrl || '').trim();

  const buildStage = (
    moduleId: string,
    stepNumberBn: string,
    shortTitleBn: string,
    fullTitleBn: string,
    checks: CmsCheckItem[],
    hasAnyRawData = false
  ): CmsStageEvaluation => {
    const passedCount = checks.filter((c) => c.passed).length;
    const totalCount = checks.length;
    const percentage = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;
    let status: CmsModuleStatus = 'empty';
    if (passedCount === totalCount && totalCount > 0) {
      status = 'complete';
    } else if (passedCount > 0 || hasAnyRawData) {
      status = 'partial';
    }
    return {
      moduleId,
      stepNumberBn,
      shortTitleBn,
      fullTitleBn,
      status,
      percentage,
      passedCount,
      totalCount,
      checks,
      missingLabelsBn: checks.filter((c) => !c.passed).map((c) => c.labelBn),
      supportsDemoLoader: true
    };
  };

  // Stage 1: Header, Menu & Hero Banner
  const validHeroSlidesCount = (profile.heroBannerSlides || []).filter((s) =>
    hasValidImage(s.imageUrl)
  ).length;
  const stage1 = buildStage(
    'header_footer',
    '১',
    'হেডার ও ব্যানার',
    '১. হেডার, মেন্যু ও হিরো ব্যানার',
    [
      {
        id: 'logo_img',
        labelBn: 'প্রতিষ্ঠানের লোগো ছবি আপলোড',
        passed: hasValidImage(profile.logoUrl),
        isPhoto: true
      },
      {
        id: 'hero_banner_img',
        labelBn: 'হিরো ব্যানার স্লাইড ছবি (কমপক্ষে ১টি)',
        passed: validHeroSlidesCount >= 1 || hasValidImage(profile.heroBannerUrl),
        isPhoto: true
      },
      {
        id: 'topbar_slogan',
        labelBn: 'টপবার স্লোগান ও ফুটার কপিরাইট টেক্সট',
        passed: isNonEmptyStr(hf.topBarSloganBn, 4) && isNonEmptyStr(hf.copyrightBn, 5)
      },
      {
        id: 'menu_items',
        labelBn: 'নেভিগেশন মেন্যু সক্রিয় (৫+ মেন্যু)',
        passed: Array.isArray(db.menuItems) && db.menuItems.filter((m) => m.visible !== false).length >= 5
      }
    ]
  );

  // Stage 2: Notice Board & Scrolling Ticker
  const noticesList = Array.isArray(db.notices) ? db.notices : [];
  const validNotices = noticesList.filter(
    (n) => isNonEmptyStr(n.titleBn, 5) && (isNonEmptyStr(n.contentBn, 10) || isNonEmptyStr(n.summaryBn, 10))
  );
  const stage2 = buildStage(
    'notices',
    '২',
    'নোটিশ বোর্ড',
    '২. নোটিশ বোর্ড ও স্ক্রলিং টিকার',
    [
      {
        id: 'notice_items',
        labelBn: 'কমপক্ষে ২টি বিস্তারিত নোটিশ প্রকাশ',
        passed: validNotices.length >= 2
      },
      {
        id: 'breaking_ticker',
        labelBn: 'স্ক্রলিং ব্রেকিং নিউজ টিকার টেক্সট',
        passed: isNonEmptyStr(profile.breakingNews, 10)
      }
    ],
    noticesList.length > 0
  );

  // Stage 3: Student Statistics
  const statsList = Array.isArray(db.studentStats) ? db.studentStats : [];
  const totalBoysGirls = statsList.reduce(
    (sum, s) => sum + (Number(s.boys) || 0) + (Number(s.girls) || 0) + (Number(s.totalStudents) || 0),
    0
  );
  const activeClassesWithStudents = statsList.filter(
    (s) => (Number(s.boys) || 0) + (Number(s.girls) || 0) > 0 || (Number(s.totalStudents) || 0) > 0
  ).length;
  const stage3 = buildStage(
    'students',
    '৩',
    'শিক্ষার্থী পরিসংখ্যান',
    '৩. এক নজরে ও শিক্ষার্থী পরিসংখ্যান',
    [
      {
        id: 'student_counts',
        labelBn: 'শ্রেণিভিত্তিক ছাত্র-ছাত্রী সংখ্যা ইনপুট',
        passed: totalBoysGirls > 0 && activeClassesWithStudents >= 2
      },
      {
        id: 'land_buildings',
        labelBn: 'মোট জমি ও ভবন সংক্রান্ত এক নজরে তথ্য',
        passed: Number(profile.totalLandDecimals) > 0 && Number(profile.totalBuildings) > 0
      }
    ],
    totalBoysGirls > 0
  );

  // Stage 4: Profile, History & Leadership Message
  const stage4 = buildStage(
    'profile',
    '৪',
    'পরিচিতি ও বাণী',
    '৪. পরিচিতি, ইতিহাস ও নেতৃত্বের বাণী',
    [
      {
        id: 'basic_identity',
        labelBn: 'প্রতিষ্ঠানের নাম, EIIN ও ঠিকানা',
        passed:
          isNonEmptyStr(profile.nameBn, 3) &&
          isNonEmptyStr(profile.eiin, 4) &&
          isNonEmptyStr(profile.upazila, 2) &&
          isNonEmptyStr(profile.district, 2)
      },
      {
        id: 'history_text',
        labelBn: 'প্রতিষ্ঠানের সংক্ষিপ্ত ইতিহাস (কমপক্ষে ৪০ অক্ষর)',
        passed: isNonEmptyStr(profile.historyBn, 40)
      },
      {
        id: 'head_message',
        labelBn: 'প্রতিষ্ঠান প্রধানের নাম ও বাণী',
        passed: isNonEmptyStr(profile.headNameBn, 3) && isNonEmptyStr(profile.headMessageBn, 30)
      },
      {
        id: 'head_photo',
        labelBn: 'প্রতিষ্ঠান প্রধানের অফিসিয়াল ছবি',
        passed: hasValidImage(profile.headPhoto),
        isPhoto: true
      },
      {
        id: 'verified_contact',
        labelBn: 'ভেরিফাইড মোবাইল নম্বর ও ইমেইল',
        passed: isValidPhone(profile.mobile || profile.phone) && isValidEmail(profile.email)
      }
    ]
  );

  // Stage 5: Recent Activities Slider
  const activities = Array.isArray(db.recentActivities) ? db.recentActivities : [];
  const activitiesWithPhoto = activities.filter(
    (a) => isNonEmptyStr(a.titleBn, 4) && hasValidImage(a.imageUrl)
  );
  const stage5 = buildStage(
    'recent_activities',
    '৫',
    'সাম্প্রতিক কার্যক্রম',
    '৫. সাম্প্রতিক কার্যক্রম স্লাইডার',
    [
      {
        id: 'activities_count',
        labelBn: 'কমপক্ষে ২টি সাম্প্রতিক কার্যক্রম যুক্ত',
        passed: activities.length >= 2
      },
      {
        id: 'activities_photos',
        labelBn: 'কার্যক্রমের ছবি ও বিবরণ সম্পন্ন',
        passed: activitiesWithPhoto.length >= 2,
        isPhoto: true
      }
    ],
    activities.length > 0
  );

  // Stage 6: Service Boxes, Slider & Facebook Page
  const sBoxes = Array.isArray(db.serviceBoxes) ? db.serviceBoxes : [];
  const sliders = Array.isArray(db.sliderItems) ? db.sliderItems : [];
  const slidersWithPhoto = sliders.filter((s) => hasValidImage(s.imageUrl));
  const socialPosts = Array.isArray(db.socialMedia?.posts) ? db.socialMedia!.posts : [];
  const stage6 = buildStage(
    'home_portal',
    '৬',
    'সেবাবক্স ও পোর্টাল',
    '৬. সেবাবক্স, স্লাইডার ও ফেসবুক পেইজ',
    [
      {
        id: 'service_boxes',
        labelBn: 'ই-সেবাবক্স কার্ড (কমপক্ষে ২টি)',
        passed: sBoxes.filter((b) => isNonEmptyStr(b.titleBn, 2) && ((b.items?.length || 0) > 0 || (b.links?.length || 0) > 0)).length >= 2
      },
      {
        id: 'portal_sliders',
        labelBn: 'পোর্টাল স্লাইডার ছবি (কমপক্ষে ২টি)',
        passed: slidersWithPhoto.length >= 2,
        isPhoto: true
      },
      {
        id: 'social_feed',
        labelBn: 'ফেসবুক পেইজ আপডেট পোস্ট (কমপক্ষে ১টি)',
        passed: socialPosts.length >= 1
      }
    ],
    sBoxes.length > 0 || sliders.length > 0 || socialPosts.length > 0
  );

  // Stage 7: Online School & Digital Classes
  const onlineClasses = Array.isArray(db.onlineClasses) ? db.onlineClasses : [];
  const validOnlineClasses = onlineClasses.filter(
    (c) => isNonEmptyStr(c.titleBn, 4) && isNonEmptyStr(c.teacherNameBn, 3)
  );
  const stage7 = buildStage(
    'online_school',
    '৭',
    'অনলাইন স্কুল',
    '৭. অনলাইন স্কুল ও ডিজিটাল ক্লাস',
    [
      {
        id: 'online_classes',
        labelBn: 'কমপক্ষে ২টি ডিজিটাল ক্লাস/কনটেন্ট যুক্ত',
        passed: validOnlineClasses.length >= 2
      },
      {
        id: 'batayon_config',
        labelBn: 'অনলাইন স্কুল ও বাতায়ন প্রোফাইল কনফিগ',
        passed: isNonEmptyStr(db.onlineSchoolConfig?.sectionTitleBn, 4)
      }
    ],
    onlineClasses.length > 0
  );

  // Stage 8: Teachers & Staff + ID Card
  const staffList = Array.isArray(db.staff) ? db.staff : [];
  const staffWithPhoto = staffList.filter(
    (s) => isNonEmptyStr(s.nameBn, 3) && hasValidImage(s.photoUrl)
  );
  const stage8 = buildStage(
    'staff',
    '৮',
    'শিক্ষক ও কর্মচারী',
    '৮. শিক্ষক ও কর্মচারী তালিকা',
    [
      {
        id: 'staff_min_count',
        labelBn: 'কমপক্ষে ৩ জন শিক্ষক/কর্মচারী প্রোফাইল যুক্ত',
        passed: staffList.length >= 3
      },
      {
        id: 'staff_all_photos',
        labelBn: 'সকল শিক্ষকের ছবি সংযুক্ত (৩+ জন ছবিসহ)',
        passed: staffList.length >= 3 && staffWithPhoto.length === staffList.length,
        isPhoto: true
      }
    ],
    staffList.length > 0
  );

  // Stage 9: Meritorious Students & Board Results
  const meritList = Array.isArray(db.meritoriousStudents) ? db.meritoriousStudents : [];
  const meritWithPhoto = meritList.filter(
    (m) => isNonEmptyStr(m.nameBn, 3) && hasValidImage(m.photoUrl)
  );
  const boardResults = Array.isArray(db.boardResults) ? db.boardResults : [];
  const stage9 = buildStage(
    'meritorious',
    '৯',
    'কৃতি শিক্ষার্থী ও ফলাফল',
    '৯. কৃতি শিক্ষার্থী ও বোর্ড ফলাফল',
    [
      {
        id: 'merit_students_photo',
        labelBn: 'কৃতি শিক্ষার্থী প্রোফাইল ও ছবি (কমপক্ষে ১ জন)',
        passed: meritList.length >= 1 && meritWithPhoto.length >= 1,
        isPhoto: true
      },
      {
        id: 'board_results',
        labelBn: 'পাবলিক/বোর্ড পরীক্ষার ফলাফল পরিসংখ্যান',
        passed: boardResults.length >= 1
      }
    ],
    meritList.length > 0 || boardResults.length > 0
  );

  // Stage 10: Infrastructure & Photo Gallery
  const facilitiesList = Array.isArray(db.facilities) ? db.facilities : [];
  const facilitiesWithPhoto = facilitiesList.filter(
    (f) => isNonEmptyStr(f.titleBn, 3) && hasValidImage(f.imageUrl)
  );
  const galleryList = Array.isArray(db.gallery) ? db.gallery : [];
  const galleryWithPhoto = galleryList.filter((g) => hasValidImage(g.imageUrl));
  const stage10 = buildStage(
    'facilities',
    '১০',
    'অবকাঠামো ও গ্যালারি',
    '১০. অবকাঠামো ও ফটো গ্যালারি',
    [
      {
        id: 'facilities_items',
        labelBn: 'ক্যাম্পাস সুবিধা ও ছবি (কমপক্ষে ২টি)',
        passed: facilitiesWithPhoto.length >= 2,
        isPhoto: true
      },
      {
        id: 'gallery_photos',
        labelBn: 'ফটো গ্যালারিতে ছবি সংযুক্ত (কমপক্ষে ৩টি ছবি)',
        passed: galleryWithPhoto.length >= 3,
        isPhoto: true
      }
    ],
    facilitiesList.length > 0 || galleryList.length > 0
  );

  // Stage 11: Academic Portal
  const acad = db.academicPortal;
  const acadClasses = Array.isArray(acad?.classes) ? acad!.classes : [];
  const acadRoutines = Array.isArray(acad?.routines) ? acad!.routines : [];
  const acadCalendar = Array.isArray(db.academicCalendar) ? db.academicCalendar : [];
  const stage11 = buildStage(
    'academic',
    '১১',
    'একাডেমিক পোর্টাল',
    '১১. একাডেমিক পোর্টাল',
    [
      {
        id: 'acad_classes',
        labelBn: 'শ্রেণি ও বিভাগ কাঠামো (কমপক্ষে ২টি শ্রেণি)',
        passed: acadClasses.length >= 2
      },
      {
        id: 'acad_routine',
        labelBn: 'ক্লাস রুটিন ও সিলেবাস তথ্য',
        passed: acadRoutines.length >= 1 && (acad?.syllabuses?.length || 0) >= 1
      },
      {
        id: 'acad_calendar',
        labelBn: 'বার্ষিক একাডেমিক ক্যালেন্ডার ইভেন্ট (২+টি)',
        passed: acadCalendar.length >= 2
      }
    ],
    acadClasses.length > 0 || acadCalendar.length > 0
  );

  // Stage 12: Admission Portal
  const adm = db.admissionPortal;
  const seatFees = Array.isArray(adm?.classSeatFees) ? adm!.classSeatFees : [];
  const reqDocs = Array.isArray(adm?.requiredDocuments) ? adm!.requiredDocuments : [];
  const stage12 = buildStage(
    'admission',
    '১২',
    'ভর্তি পোর্টাল',
    '১২. ভর্তি তথ্য ও অনলাইন আবেদন',
    [
      {
        id: 'adm_headline',
        labelBn: 'ভর্তি বিজ্ঞপ্তি শিরোনাম ও শিক্ষাবর্ষ',
        passed: isNonEmptyStr(adm?.heroTitleBn, 5) && isNonEmptyStr(adm?.academicYearBn, 2)
      },
      {
        id: 'adm_seat_fees',
        labelBn: 'শ্রেণিভিত্তিক আসন সংখ্যা ও ভর্তি ফি তালিকা',
        passed: seatFees.length >= 1
      },
      {
        id: 'adm_req_docs',
        labelBn: 'ভর্তির প্রয়োজনীয় কাগজপত্র নির্দেশিকা',
        passed: reqDocs.length >= 2
      }
    ],
    seatFees.length > 0 || reqDocs.length > 0
  );

  // Stage 13: Tuition Fees & Policy
  const fees = db.feesPortal;
  const feeRows = Array.isArray(fees?.classFeeRows) ? fees!.classFeeRows : [];
  const sessionHeads = Array.isArray(fees?.sessionFeeHeads) ? fees!.sessionFeeHeads : [];
  const stage13 = buildStage(
    'fees',
    '১৩',
    'টিউশন ও বেতন',
    '১৩. টিউশন ফি ও বেতন নীতিমালা',
    [
      {
        id: 'fees_class_rows',
        labelBn: 'শ্রেণিভিত্তিক মাসিক বেতন ও সেশন ফি তালিকা',
        passed: feeRows.length >= 1
      },
      {
        id: 'fees_session_heads',
        labelBn: 'সেশন ফি খাতসমূহ ও উপবৃত্তি নীতিমালা',
        passed: sessionHeads.length >= 1
      }
    ],
    feeRows.length > 0 || sessionHeads.length > 0
  );

  // Stage 14: Managing Committee
  const committeeList = Array.isArray(db.committee) ? db.committee : [];
  const committeeWithPhoto = committeeList.filter(
    (c) => isNonEmptyStr(c.nameBn, 3) && hasValidImage(c.photoUrl)
  );
  const stage14 = buildStage(
    'committee',
    '১৪',
    'পরিচালনা পর্ষদ',
    '১৪. পরিচালনা পর্ষদ (কমিটি)',
    [
      {
        id: 'committee_members',
        labelBn: 'পরিচালনা পর্ষদের সদস্য তালিকা (কমপক্ষে ৩ জন)',
        passed: committeeList.length >= 3
      },
      {
        id: 'committee_photos',
        labelBn: 'সভাপতি ও সদস্যদের ছবি সংযুক্ত',
        passed: committeeList.length >= 3 && committeeWithPhoto.length >= 2,
        isPhoto: true
      }
    ],
    committeeList.length > 0
  );

  // Stage 15: Citizen Charter
  const charterList = Array.isArray(db.citizenCharter) ? db.citizenCharter : [];
  const stage15 = buildStage(
    'charter',
    '১৫',
    'সিটিজেন চার্টার',
    '১৫. সিটিজেন চার্টার',
    [
      {
        id: 'charter_services',
        labelBn: 'নাগরিক সেবা প্রদান প্রতিশ্রুতি (কমপক্ষে ৩টি সেবা)',
        passed: charterList.length >= 3
      },
      {
        id: 'charter_focal',
        labelBn: 'তথ্য অধিকার ফোকাল পয়েন্ট কর্মকর্তা নির্ধারণ',
        passed: isNonEmptyStr(db.charterConfig?.focalPointNameBn, 3)
      }
    ],
    charterList.length > 0
  );

  // Stage 16: Section Text, Order & Theme
  const visibleSections = Array.isArray(db.sections)
    ? db.sections.filter((s) => s.visible !== false)
    : [];
  const stage16 = buildStage(
    'customizer',
    '১৬',
    'থিম ও লেআউট',
    '১৬. সেকশন টেক্সট, ক্রম ও থিম',
    [
      {
        id: 'theme_colors',
        labelBn: 'ব্র্যান্ড প্রাইমারি ও অ্যাকসেন্ট কালার নির্ধারণ',
        passed: isNonEmptyStr(db.theme?.primaryColor, 4) && isNonEmptyStr(db.theme?.accentColor, 4)
      },
      {
        id: 'sections_order',
        labelBn: 'হোমপেজ সেকশন বিন্যাস (কমপক্ষে ৫টি সেকশন সক্রিয়)',
        passed: visibleSections.length >= 5
      }
    ],
    visibleSections.length > 0
  );

  // Stage 17: Page Title & SEO
  const seo = db.seo;
  const stage17 = buildStage(
    'seo',
    '১৭',
    'এসইও সেটিংস',
    '১৭. পেইজ শিরোনাম ও এসইও',
    [
      {
        id: 'seo_meta_title',
        labelBn: 'ওয়েবসাইট মেটা টাইটেল ও বিবরণ',
        passed: isNonEmptyStr(seo?.metaTitle, 8) && isNonEmptyStr(seo?.metaDescription, 20)
      },
      {
        id: 'seo_keywords',
        labelBn: 'সার্চ ইঞ্জিন কীওয়ার্ড ও ক্যানোনিকাল লিংক',
        passed: isNonEmptyStr(seo?.keywords, 5)
      }
    ],
    isNonEmptyStr(seo?.metaTitle, 3)
  );

  const stages: CmsStageEvaluation[] = [
    stage1,
    stage2,
    stage3,
    stage4,
    stage5,
    stage6,
    stage7,
    stage8,
    stage9,
    stage10,
    stage11,
    stage12,
    stage13,
    stage14,
    stage15,
    stage16,
    stage17
  ];

  const stageMap: Record<string, CmsStageEvaluation> = {};
  for (const s of stages) {
    stageMap[s.moduleId] = s;
  }

  const completedStagesCount = stages.filter((s) => s.status === 'complete').length;
  const partialStagesCount = stages.filter((s) => s.status === 'partial').length;
  const emptyStagesCount = stages.filter((s) => s.status === 'empty').length;
  const totalStagesCount = stages.length;

  const totalChecks = stages.reduce((sum, s) => sum + s.totalCount, 0);
  const passedChecks = stages.reduce((sum, s) => sum + s.passedCount, 0);
  const rawPct = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 0;

  // Strict 100% Completion Rule: Website is ONLY 100% complete when ALL 17 stages are 100% complete (including all photos)
  const isWebsiteComplete = completedStagesCount === totalStagesCount;
  const overallPercentage = isWebsiteComplete ? 100 : Math.min(99, rawPct);

  return {
    overallPercentage,
    isWebsiteComplete,
    completedStagesCount,
    partialStagesCount,
    emptyStagesCount,
    totalStagesCount,
    stages,
    stageMap,
    heroBannerUrl,
    sloganBn: hf.topBarSloganBn || 'শিক্ষা · চরিত্র · শৃঙ্খলা'
  };
}

/**
 * Loads smart, institution-category-aware demo data for a single CMS module
 */
export function applyModuleDemoData(
  moduleId: string,
  currentDb: SchoolDatabase,
  defaultDb: SchoolDatabase,
  projectMeta?: WebsiteProjectMeta
): { nextDb: SchoolDatabase; labelBn: string } {
  const category: InstitutionCategory = projectMeta?.category || 'school';
  const pack = getCategoryTemplatePack(category);
  const nameBn = currentDb.profile?.nameBn || projectMeta?.nameBn || 'আদর্শ শিক্ষা প্রতিষ্ঠান';
  const nameEn = currentDb.profile?.nameEn || projectMeta?.nameEn || 'Ideal Educational Institution';
  const upazilaBn = currentDb.profile?.upazila || 'সদর';
  const districtBn = currentDb.profile?.district || 'ঢাকা';
  const primaryColor = currentDb.theme?.primaryColor || projectMeta?.primaryColor || '#006A4E';

  const adapt = <T,>(val: T): T =>
    deepReplaceSchoolTokens(
      JSON.parse(JSON.stringify(val)) as T,
      nameBn,
      nameEn,
      upazilaBn,
      districtBn
    );

  const normalizedModule =
    moduleId === 'meritorious_academic' ? 'meritorious' : moduleId;

  switch (normalizedModule) {
    case 'header_footer': {
      const demoSlides = adapt(defaultDb.profile.heroBannerSlides || []);
      return {
        labelBn: 'হেডার, মেন্যু ও হিরো ব্যানার',
        nextDb: {
          ...currentDb,
          profile: {
            ...currentDb.profile,
            logoUrl:
              currentDb.profile.logoUrl ||
              generateDefaultLogoSvgDataUrl(nameBn, primaryColor),
            heroBannerUrl: defaultDb.profile.heroBannerUrl,
            heroBannerSlides: demoSlides,
            showHeroBanner: true
          },
          headerFooter: {
            ...adapt(defaultDb.headerFooter),
            topBarSloganBn: pack.sloganBn,
            topBarSloganEn: pack.sloganEn,
            copyrightBn: `© ${new Date().getFullYear()} ${nameBn}। সর্বস্বত্ব সংরক্ষিত।`,
            copyrightEn: `© ${new Date().getFullYear()} ${nameEn}. All rights reserved.`
          },
          menuItems: adapt(defaultDb.menuItems)
        }
      };
    }

    case 'notices': {
      return {
        labelBn: 'নোটিশ বোর্ড ও স্ক্রলিং টিকার',
        nextDb: {
          ...currentDb,
          profile: {
            ...currentDb.profile,
            breakingNews: `${nameBn}-এ নতুন শিক্ষাবর্ষের ভর্তি ও একাডেমিক কার্যক্রম পুরোদমে চলমান রয়েছে। বিস্তারিত নোটিশ বোর্ডে দেখুন।`,
            breakingNewsEn: `Academic and admission activities at ${nameEn} are underway.`
          },
          notices: adapt(defaultDb.notices),
          noticeBoardConfig: adapt(defaultDb.noticeBoardConfig)
        }
      };
    }

    case 'students': {
      const demoStats = pack.studentStats.map((s) => ({
        ...s,
        totalStudents: s.boys + s.girls
      }));
      return {
        labelBn: 'এক নজরে ও শিক্ষার্থী পরিসংখ্যান',
        nextDb: {
          ...currentDb,
          studentStats: demoStats,
          profile: {
            ...currentDb.profile,
            totalLandDecimals: currentDb.profile.totalLandDecimals || 95,
            totalBuildings: currentDb.profile.totalBuildings || 3,
            totalClassrooms: currentDb.profile.totalClassrooms || 14,
            multimediaClassrooms: currentDb.profile.multimediaClassrooms || 4,
            totalComputers: currentDb.profile.totalComputers || 18,
            libraryBooks: currentDb.profile.libraryBooks || 3700
          }
        }
      };
    }

    case 'profile': {
      const demoProfile = adapt(defaultDb.profile);
      return {
        labelBn: 'পরিচিতি, ইতিহাস ও নেতৃত্বের বাণী',
        nextDb: {
          ...currentDb,
          profile: {
            ...demoProfile,
            nameBn,
            nameEn,
            eiin: currentDb.profile.eiin || '105992',
            upazila: upazilaBn,
            district: districtBn,
            headNameBn:
              currentDb.profile.headNameBn ||
              demoProfile.headNameBn ||
              'মোঃ আবদুর রহমান',
            headDesignationBn:
              currentDb.profile.headDesignationBn || pack.defaultHeadDesignationBn,
            headDesignationEn:
              currentDb.profile.headDesignationEn || pack.defaultHeadDesignationEn,
            headMessageBn: pack.headMessageBn(nameBn),
            historyBn: pack.historyBn(
              nameBn,
              currentDb.profile.estDate || '১৯৯৩',
              `${upazilaBn}, ${districtBn}`
            ),
            headPhoto: demoProfile.headPhoto,
            chairmanPhoto: demoProfile.chairmanPhoto,
            mobile:
              isValidPhone(currentDb.profile.mobile)
                ? currentDb.profile.mobile
                : '০১৭১১-২৩৪৫৬৭',
            phone:
              isValidPhone(currentDb.profile.phone)
                ? currentDb.profile.phone
                : '০১৭১১-২৩৪৫৬৭',
            email:
              isValidEmail(currentDb.profile.email)
                ? currentDb.profile.email
                : `info@${(projectMeta?.slug || 'institution').replace(/[^a-z0-9]/g, '')}.edu.bd`
          }
        }
      };
    }

    case 'recent_activities': {
      return {
        labelBn: 'সাম্প্রতিক কার্যক্রম স্লাইডার',
        nextDb: {
          ...currentDb,
          recentActivities: adapt(defaultDb.recentActivities)
        }
      };
    }

    case 'home_portal': {
      return {
        labelBn: 'সেবাবক্স, স্লাইডার ও ফেসবুক পেইজ',
        nextDb: {
          ...currentDb,
          serviceBoxes: adapt(defaultDb.serviceBoxes),
          sliderItems: adapt(defaultDb.sliderItems),
          socialMedia: adapt(defaultDb.socialMedia)
        }
      };
    }

    case 'online_school': {
      return {
        labelBn: 'অনলাইন স্কুল ও ডিজিটাল ক্লাস',
        nextDb: {
          ...currentDb,
          onlineSchoolConfig: adapt(defaultDb.onlineSchoolConfig),
          onlineClasses: adapt(defaultDb.onlineClasses)
        }
      };
    }

    case 'staff': {
      const adaptedStaff = adapt(defaultDb.staff).map((s, idx) =>
        idx === 0
          ? {
              ...s,
              nameBn: currentDb.profile.headNameBn || s.nameBn,
              designationBn:
                currentDb.profile.headDesignationBn || pack.defaultHeadDesignationBn,
              designationEn:
                currentDb.profile.headDesignationEn || pack.defaultHeadDesignationEn
            }
          : s
      );
      return {
        labelBn: 'শিক্ষক ও কর্মচারী তালিকা',
        nextDb: {
          ...currentDb,
          staff: adaptedStaff,
          idCardConfig: adapt(defaultDb.idCardConfig)
        }
      };
    }

    case 'meritorious': {
      return {
        labelBn: 'কৃতি শিক্ষার্থী ও বোর্ড ফলাফল',
        nextDb: {
          ...currentDb,
          meritoriousStudents: adapt(defaultDb.meritoriousStudents),
          boardResults: adapt(defaultDb.boardResults)
        }
      };
    }

    case 'facilities': {
      return {
        labelBn: 'অবকাঠামো ও ফটো গ্যালারি',
        nextDb: {
          ...currentDb,
          facilities: adapt(defaultDb.facilities),
          gallery: adapt(defaultDb.gallery),
          infrastructureConfig: adapt(defaultDb.infrastructureConfig)
        }
      };
    }

    case 'academic': {
      return {
        labelBn: 'একাডেমিক পোর্টাল',
        nextDb: {
          ...currentDb,
          academicPortal: adapt(DEFAULT_ACADEMIC_PORTAL_DATA),
          academicCalendar: adapt(defaultDb.academicCalendar)
        }
      };
    }

    case 'admission': {
      return {
        labelBn: 'ভর্তি তথ্য ও অনলাইন আবেদন',
        nextDb: {
          ...currentDb,
          admissionPortal: adapt(DEFAULT_ADMISSION_PORTAL_DATA)
        }
      };
    }

    case 'fees': {
      return {
        labelBn: 'টিউশন ফি ও বেতন নীতিমালা',
        nextDb: {
          ...currentDb,
          feesPortal: adapt(DEFAULT_FEES_PORTAL_DATA)
        }
      };
    }

    case 'committee': {
      const adaptedCommittee = adapt(defaultDb.committee).map((c, idx) =>
        idx === 1
          ? {
              ...c,
              nameBn: currentDb.profile.headNameBn || c.nameBn
            }
          : c
      );
      return {
        labelBn: 'পরিচালনা পর্ষদ (কমিটি)',
        nextDb: {
          ...currentDb,
          committee: adaptedCommittee,
          formerCommittee: adapt(defaultDb.formerCommittee),
          committeeSlides: adapt(defaultDb.committeeSlides)
        }
      };
    }

    case 'charter': {
      return {
        labelBn: 'সিটিজেন চার্টার',
        nextDb: {
          ...currentDb,
          citizenCharter: adapt(defaultDb.citizenCharter),
          charterConfig: adapt(defaultDb.charterConfig)
        }
      };
    }

    case 'customizer': {
      return {
        labelBn: 'সেকশন টেক্সট, ক্রম ও থিম',
        nextDb: {
          ...currentDb,
          sections: adapt(defaultDb.sections),
          theme: {
            ...defaultDb.theme,
            ...currentDb.theme
          }
        }
      };
    }

    case 'seo': {
      return {
        labelBn: 'পেইজ শিরোনাম ও এসইও',
        nextDb: {
          ...currentDb,
          seo: {
            ...adapt(defaultDb.seo),
            metaTitle: `${nameBn} (${nameEn}) | EIIN ${currentDb.profile.eiin || '105992'} | ${upazilaBn}, ${districtBn}`,
            metaDescription: `${nameBn} (${nameEn}) প্রাতিষ্ঠানিক ওয়েব পোর্টাল। নোটিশ বোর্ড, অনলাইন ভর্তি, শিক্ষক ডিরেক্টরি, একাডেমিক রুটিন ও ফলাফল।`,
            keywords: `${nameBn}, ${nameEn}, EIIN ${currentDb.profile.eiin || ''}, ${upazilaBn}, ${districtBn}`
          }
        }
      };
    }

    default:
      return { labelBn: 'মডিউল', nextDb: currentDb };
  }
}

/**
 * Clears/resets only the active CMS module so the user can input fresh custom data
 */
export function clearModuleData(
  moduleId: string,
  currentDb: SchoolDatabase
): { nextDb: SchoolDatabase; labelBn: string } {
  const normalizedModule =
    moduleId === 'meritorious_academic' ? 'meritorious' : moduleId;

  switch (normalizedModule) {
    case 'header_footer':
      return {
        labelBn: 'হেডার, মেন্যু ও হিরো ব্যানার',
        nextDb: {
          ...currentDb,
          profile: {
            ...currentDb.profile,
            logoUrl: '',
            heroBannerUrl: '',
            heroBannerSlides: []
          },
          headerFooter: {
            ...currentDb.headerFooter,
            topBarSloganBn: '',
            topBarSloganEn: ''
          }
        }
      };

    case 'notices':
      return {
        labelBn: 'নোটিশ বোর্ড ও স্ক্রলিং টিকার',
        nextDb: {
          ...currentDb,
          profile: {
            ...currentDb.profile,
            breakingNews: '',
            breakingNewsEn: ''
          },
          notices: []
        }
      };

    case 'students':
      return {
        labelBn: 'এক নজরে ও শিক্ষার্থী পরিসংখ্যান',
        nextDb: {
          ...currentDb,
          studentStats: currentDb.studentStats.map((s) => ({
            ...s,
            boys: 0,
            girls: 0,
            totalStudents: 0,
            stipendHolders: 0
          })),
          profile: {
            ...currentDb.profile,
            totalLandDecimals: 0,
            totalBuildings: 0
          }
        }
      };

    case 'profile':
      return {
        labelBn: 'পরিচিতি, ইতিহাস ও নেতৃত্বের বাণী',
        nextDb: {
          ...currentDb,
          profile: {
            ...currentDb.profile,
            historyBn: '',
            historyEn: '',
            headMessageBn: '',
            headMessageEn: '',
            headPhoto: '',
            chairmanMessageBn: '',
            chairmanPhoto: '',
            mobile: '',
            phone: '',
            email: '',
            historyMilestones: []
          }
        }
      };

    case 'recent_activities':
      return {
        labelBn: 'সাম্প্রতিক কার্যক্রম স্লাইডার',
        nextDb: {
          ...currentDb,
          recentActivities: []
        }
      };

    case 'home_portal':
      return {
        labelBn: 'সেবাবক্স, স্লাইডার ও ফেসবুক পেইজ',
        nextDb: {
          ...currentDb,
          serviceBoxes: [],
          sliderItems: [],
          socialMedia: currentDb.socialMedia
            ? { ...currentDb.socialMedia, posts: [] }
            : undefined
        }
      };

    case 'online_school':
      return {
        labelBn: 'অনলাইন স্কুল ও ডিজিটাল ক্লাস',
        nextDb: {
          ...currentDb,
          onlineClasses: []
        }
      };

    case 'staff':
      return {
        labelBn: 'শিক্ষক ও কর্মচারী তালিকা',
        nextDb: {
          ...currentDb,
          staff: []
        }
      };

    case 'meritorious':
      return {
        labelBn: 'কৃতি শিক্ষার্থী ও বোর্ড ফলাফল',
        nextDb: {
          ...currentDb,
          meritoriousStudents: [],
          boardResults: []
        }
      };

    case 'facilities':
      return {
        labelBn: 'অবকাঠামো ও ফটো গ্যালারি',
        nextDb: {
          ...currentDb,
          facilities: [],
          gallery: []
        }
      };

    case 'academic':
      return {
        labelBn: 'একাডেমিক পোর্টাল',
        nextDb: {
          ...currentDb,
          academicCalendar: [],
          academicPortal: currentDb.academicPortal
            ? {
                ...currentDb.academicPortal,
                classes: [],
                routines: [],
                examRoutines: [],
                syllabuses: [],
                resources: [],
                documents: []
              }
            : undefined
        }
      };

    case 'admission':
      return {
        labelBn: 'ভর্তি তথ্য ও অনলাইন আবেদন',
        nextDb: {
          ...currentDb,
          admissionPortal: currentDb.admissionPortal
            ? {
                ...currentDb.admissionPortal,
                heroTitleBn: '',
                classSeatFees: [],
                requiredDocuments: [],
                roadmapSteps: [],
                applications: currentDb.admissionPortal.applications || []
              }
            : undefined
        }
      };

    case 'fees':
      return {
        labelBn: 'টিউশন ফি ও বেতন নীতিমালা',
        nextDb: {
          ...currentDb,
          feesPortal: currentDb.feesPortal
            ? {
                ...currentDb.feesPortal,
                classFeeRows: [],
                sessionFeeHeads: []
              }
            : undefined
        }
      };

    case 'committee':
      return {
        labelBn: 'পরিচালনা পর্ষদ (কমিটি)',
        nextDb: {
          ...currentDb,
          committee: [],
          formerCommittee: []
        }
      };

    case 'charter':
      return {
        labelBn: 'সিটিজেন চার্টার',
        nextDb: {
          ...currentDb,
          citizenCharter: []
        }
      };

    case 'seo':
      return {
        labelBn: 'পেইজ শিরোনাম ও এসইও',
        nextDb: {
          ...currentDb,
          seo: {
            ...currentDb.seo,
            metaTitle: '',
            metaDescription: '',
            keywords: ''
          }
        }
      };

    default:
      return { labelBn: 'মডিউল', nextDb: currentDb };
  }
}
