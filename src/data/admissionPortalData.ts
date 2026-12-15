export interface CuratedAdmissionImagePreset {
  id: string;
  labelBn: string;
  categoryBn: string;
  imageUrl: string;
}

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const createAdmissionSceneSvg = (
  title: string,
  subtitle: string,
  badge: string,
  c1: string,
  c2: string,
  accent: string
) =>
  svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" width="1200" height="600">
  <defs>
    <linearGradient id="admBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="55%" stop-color="${c2}" />
      <stop offset="100%" stop-color="#021712" />
    </linearGradient>
    <radialGradient id="admGlow" cx="78%" cy="24%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.32" />
      <stop offset="65%" stop-color="${c1}" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
    <pattern id="admGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#ffffff" stroke-width="0.6" stroke-opacity="0.08" />
      <circle cx="22" cy="22" r="1.4" fill="${accent}" fill-opacity="0.22" />
    </pattern>
  </defs>
  <rect width="1200" height="600" fill="url(#admBg)" />
  <rect width="1200" height="600" fill="url(#admGlow)" />
  <rect width="1200" height="600" fill="url(#admGrid)" />

  <!-- Architectural Campus & Admission Portal Graphic -->
  <g transform="translate(650, 80)" opacity="0.95">
    <!-- Main Academic Card Frame -->
    <rect x="0" y="20" width="470" height="330" rx="20" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5" />
    <!-- Top Campus Pediment -->
    <polygon points="235,42 75,105 395,105" fill="${accent}" fill-opacity="0.24" stroke="${accent}" stroke-opacity="0.6" stroke-width="1.5" />
    <circle cx="235" cy="80" r="12" fill="${accent}" fill-opacity="0.9" />
    <!-- Columns & Building Facade -->
    <rect x="95" y="105" width="280" height="120" rx="8" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.2" />
    <rect x="120" y="122" width="45" height="86" rx="4" fill="#ffffff" fill-opacity="0.18" />
    <rect x="182" y="122" width="45" height="86" rx="4" fill="#ffffff" fill-opacity="0.18" />
    <rect x="244" y="122" width="45" height="86" rx="4" fill="#ffffff" fill-opacity="0.18" />
    <rect x="306" y="122" width="45" height="86" rx="4" fill="#ffffff" fill-opacity="0.18" />
    <!-- Digital Verification Badge Strip -->
    <rect x="36" y="245" width="398" height="78" rx="14" fill="#0f172a" fill-opacity="0.55" stroke="${accent}" stroke-opacity="0.4" />
    <circle cx="84" cy="284" r="22" fill="${accent}" fill-opacity="0.9" />
    <path d="M75 284 L82 291 L95 277" fill="none" stroke="#022c22" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="122" y="268" width="210" height="12" rx="6" fill="#ffffff" fill-opacity="0.8" />
    <rect x="122" y="290" width="145" height="9" rx="4.5" fill="${accent}" fill-opacity="0.7" />
  </g>

  <!-- Subtle Horizon Wave -->
  <path d="M0 485 Q 400 445 820 480 T 1200 470 L 1200 600 L 0 600 Z" fill="#02130e" fill-opacity="0.8" />
  <rect x="65" y="512" width="380" height="38" rx="8" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-opacity="0.45" />
  <text x="255" y="537" font-family="'Noto Sans Bengali', sans-serif" font-size="15" font-weight="bold" fill="${accent}" text-anchor="middle">${badge}</text>
</svg>
`);

export const CURATED_ADMISSION_IMAGES: CuratedAdmissionImagePreset[] = [
  {
    id: 'adm-preset-campus',
    labelBn: 'চৌকুড়ী উচ্চ বিদ্যালয় মূল ক্যাম্পাস (বাস্তব ছবি)',
    categoryBn: 'ক্যাম্পাস',
    imageUrl: '/assets/aistudio/Untitled-1_copy_feac880a.jpg'
  },
  {
    id: 'adm-preset-session',
    labelBn: 'নতুন শিক্ষাবর্ষ ভর্তি বিজ্ঞপ্তি ও স্বাগতম ব্যানার',
    categoryBn: 'ভর্তি বিজ্ঞপ্তি',
    imageUrl: createAdmissionSceneSvg(
      'নতুন শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি চলছে',
      'শিক্ষা মন্ত্রণালয় ও মাউশি অনুমোদিত নীতিমালা অনুযায়ী স্বচ্ছ ভর্তি প্রক্রিয়া',
      'বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা',
      '#004D38',
      '#064e3b',
      '#fbbf24'
    )
  },
  {
    id: 'adm-preset-digital-lottery',
    labelBn: 'ডিজিটাল অনলাইন আবেদন ও তাৎক্ষণিক প্রবেশপত্র',
    categoryBn: 'অনলাইন আবেদন',
    imageUrl: createAdmissionSceneSvg(
      'অনলাইন ভর্তি আবেদন ও ডিজিটাল প্রবেশপত্র স্লিপ',
      '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ দিয়ে ঘরে বসেই আবেদন সম্পন্ন করুন',
      'স্মার্ট এডমিশন পোর্টাল · মাউশি বিধি',
      '#1e3a8a',
      '#0f172a',
      '#38bdf8'
    )
  },
  {
    id: 'adm-preset-stipend-facilities',
    labelBn: 'সরকারি উপবৃত্তি, বিজ্ঞানাগার ও আধুনিক ক্লাসরুম',
    categoryBn: 'সুযোগ-সুবিধা',
    imageUrl: createAdmissionSceneSvg(
      'সরকারি উপবৃত্তি, বিনামূল্যে পাঠ্যবই ও আধুনিক ল্যাব সুবিধা',
      'বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগে অভিজ্ঞ এমপিওভুক্ত শিক্ষকমণ্ডলীর পাঠদান',
      'শতভাগ বিনা মূল্যে পাঠ্যপুস্তক ও উপবৃত্তি',
      '#134e4a',
      '#042f2e',
      '#34d399'
    )
  },
  {
    id: 'adm-preset-quota-policy',
    labelBn: 'সরকারি কোটা ও বয়সসীমা নীতিমালা ব্যানার',
    categoryBn: 'নীতিমালা',
    imageUrl: createAdmissionSceneSvg(
      'জাতীয় শিক্ষানীতি ২০১০ ও মাউশি ভর্তি বিধিমালা',
      'বীর মুক্তিযোদ্ধা, বিশেষ চাহিদাসম্পন্ন ও সহোদর কোটা সংরক্ষণ',
      'সরকারি ভর্তি নীতিমালা ও বয়স বিধি',
      '#312e81',
      '#1e1b4b',
      '#f59e0b'
    )
  }
];

export interface AdmissionHeroSlide {
  id: string;
  titleBn: string;
  subtitleBn: string;
  badgeBn: string;
  imageUrl: string;
  primaryCtaLabelBn: string;
  secondaryCtaLabelBn?: string;
}

export interface AdmissionRoadmapStep {
  id: string;
  stepNumberBn: string;
  titleBn: string;
  descriptionBn: string;
  timelineNoteBn: string;
  iconName: 'FileEdit' | 'CreditCard' | 'Shuffle' | 'FileCheck2' | 'BadgeCheck';
}

export interface AdmissionPolicyCard {
  id: string;
  badgeBn: string;
  titleBn: string;
  summaryBn: string;
  bulletPointsBn: string[];
  iconName: 'Scale' | 'CalendarClock' | 'Users' | 'ShieldCheck' | 'Award' | 'BookOpen';
  imageUrl?: string;
}

export interface AdmissionQuotaItem {
  id: string;
  titleBn: string;
  quotaBadgeBn: string;
  descriptionBn: string;
  requiredProofBn: string;
}

export interface AdmissionClassSeatFee {
  id: string;
  classNameBn: string;
  departmentBn: string;
  shiftBn: string;
  sectionLimitBn: string;
  totalSeats: number;
  vacantSeats: number;
  sessionFeeBn: string;
  admissionFeeBn: string;
  monthlyTuitionBn: string;
  minAgeRuleBn: string;
  eligibilityNoteBn: string;
}

export interface AdmissionRequiredDocItem {
  id: string;
  titleBn: string;
  detailBn: string;
  isMandatory: boolean;
}

export interface AdmissionDownloadDoc {
  id: string;
  titleBn: string;
  category: 'guideline' | 'prospectus' | 'form' | 'checklist';
  categoryLabelBn: string;
  descriptionBn: string;
  fileSizeBn: string;
  updatedDateBn: string;
  externalPdfUrl?: string;
  documentCode: string;
  highlightsBn: string[];
}

export interface AdmissionFaqItem {
  id: string;
  questionBn: string;
  answerBn: string;
  categoryBn?: string;
}

export interface AdmissionApplicationRecord {
  id: string;
  trackingId: string;
  formNumber?: string;
  submittedAt: string;
  studentNameBn: string;
  studentNameEn: string;
  birthRegNo: string;
  dob: string;
  gender: string;
  religion: string;
  bloodGroup: string;
  applyingClass: string;
  department: string;
  quota: string;
  fatherNameBn: string;
  fatherNid?: string;
  motherNameBn: string;
  guardianMobile: string;
  altMobile?: string;
  prevSchoolName: string;
  prevClassResult: string;
  tcNumber?: string;
  presentAddress: string;
  photoDataUrl?: string;
  status: 'pending' | 'verified' | 'selected' | 'rejected';
  remarksBn?: string;
  fullFormData?: import('./admissionFormSchema').AdmissionFormData;
}

export interface AdmissionPortalConfig {
  academicSessionBn: string;
  heroTitleBn?: string;
  academicYearBn?: string;
  isAdmissionOpen: boolean;
  statusBadgeBn: string;
  policyAuthorityBn: string;
  applicationStartDateBn: string;
  applicationDeadlineBn: string;
  lotteryOrResultDateBn: string;
  admissionConfirmationWindowBn: string;
  classStartDateBn: string;
  applicationFeeBn: string;
  paymentMethodNoteBn: string;
  gsaPortalUrl: string;
  helplinePhoneBn: string;
  helplineEmail: string;
  officeHoursBn: string;
  officeLocationBn: string;
  heroSlides: AdmissionHeroSlide[];
  roadmapSteps: AdmissionRoadmapStep[];
  policyCards: AdmissionPolicyCard[];
  quotaRules: AdmissionQuotaItem[];
  classSeatFees: AdmissionClassSeatFee[];
  requiredDocuments: AdmissionRequiredDocItem[];
  downloadableDocs: AdmissionDownloadDoc[];
  faqs: AdmissionFaqItem[];
  applications: AdmissionApplicationRecord[];
}

export const DEFAULT_ADMISSION_PORTAL_DATA: AdmissionPortalConfig = {
  academicSessionBn: '২০২৬ শিক্ষাবর্ষ',
  isAdmissionOpen: true,
  statusBadgeBn: 'ভর্তি আবেদন চলমান · ২০২৬ শিক্ষাবর্ষ',
  policyAuthorityBn: 'শিক্ষা মন্ত্রণালয় এবং মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি) অনুমোদিত বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা অনুযায়ী পরিচালিত',
  applicationStartDateBn: '১২ নভেম্বর ২০২৫',
  applicationDeadlineBn: '৩০ নভেম্বর ২০২৫ (বিকেল ৫:০০ ঘটিকা)',
  lotteryOrResultDateBn: '১৫ ডিসেম্বর ২০২৫',
  admissionConfirmationWindowBn: '১৭ ডিসেম্বর – ২৮ ডিসেম্বর ২০২৫',
  classStartDateBn: '০১ জানুয়ারি ২০২৬ (বই উৎসব ও ওরিয়েন্টেশন)',
  applicationFeeBn: '১১০ টাকা (সরকারি নীতিমালা নির্ধারিত)',
  paymentMethodNoteBn: 'বিদ্যালয় অফিস কাউন্টার অথবা অনলাইন গেটওয়ে / মোবাইল ব্যাংকিংয়ের মাধ্যমে পরিশোধযোগ্য',
  gsaPortalUrl: 'https://gsa.teletalk.com.bd',
  helplinePhoneBn: '০১৮১৬-২৭৭৫১৩, ০১৭১২-৯৮৭৬৫৪',
  helplineEmail: 'hmchowkuri93@gmail.com',
  officeHoursBn: 'রবিবার – বৃহস্পতিবার (সকাল ৯:০০ ঘটিকা হতে বিকেল ৪:০০ ঘটিকা)',
  officeLocationBn: 'প্রধান শিক্ষকের কার্যালয় (প্রশাসনিক ভবন, নিচতলা), চৌকুড়ী উচ্চ বিদ্যালয়',

  heroSlides: [
    {
      id: 'adm-slide-1',
      badgeBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা ২০২৬',
      titleBn: '২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে শিক্ষার্থী ভর্তি চলছে',
      subtitleBn:
        'শিক্ষা মন্ত্রণালয় ও মাউশি প্রণীত নীতিমালা অনুযায়ী সম্পূর্ণ স্বচ্ছ প্রক্রিয়ায় বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগে নতুন শিক্ষার্থী ভর্তি করা হচ্ছে।',
      imageUrl: '/assets/aistudio/Untitled-1_copy_feac880a.jpg',
      primaryCtaLabelBn: 'অনলাইন ভর্তি ফরম পূরণ করুন',
      secondaryCtaLabelBn: 'ভর্তি নীতিমালা ও প্রসপেক্টাস'
    },
    {
      id: 'adm-slide-2',
      badgeBn: 'ডিজিটাল আবেদন ও তাৎক্ষণিক প্রবেশপত্র স্লিপ',
      titleBn: '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ দিয়ে ঘরে বসেই আবেদন করুন',
      subtitleBn:
        'অনলাইনে আবেদন ফরম সাবমিট করার সাথে সাথে ইউনিক ট্র্যাকিং আইডি সম্বলিত অফিশিয়াল প্রবেশপত্র ও আবেদন স্লিপ ডাউনলোড ও প্রিন্ট করার সুবিধা।',
      imageUrl: CURATED_ADMISSION_IMAGES[2].imageUrl,
      primaryCtaLabelBn: 'এখনই আবেদন করুন',
      secondaryCtaLabelBn: 'আসন ও ফি কাঠামো দেখুন'
    },
    {
      id: 'adm-slide-3',
      badgeBn: 'সরকারি উপবৃত্তি, আধুনিক বিজ্ঞানাগার ও সমৃদ্ধ গ্রন্থাগার',
      titleBn: 'মানসম্মত শিক্ষা, শতভাগ বিনামূল্যে পাঠ্যবই ও মেধাবীদের বিশেষ বৃত্তি',
      subtitleBn:
        'এমপিওভুক্ত অভিজ্ঞ শিক্ষকমণ্ডলীর তত্ত্বাবধানে মাল্টিমিডিয়া ক্লাসরুম, ৩,৭০০ বইয়ের গ্রন্থাগার, বিজ্ঞানাগার ও সহশিক্ষা কার্যক্রমে সমৃদ্ধ ক্যাম্পাস।',
      imageUrl: CURATED_ADMISSION_IMAGES[3].imageUrl,
      primaryCtaLabelBn: 'ভর্তি গাইডলাইন ডাউনলোড',
      secondaryCtaLabelBn: 'প্রয়োজনীয় কাগজপত্র'
    }
  ],

  roadmapSteps: [
    {
      id: 'step-1',
      stepNumberBn: 'ধাপ ০১',
      titleBn: 'অনলাইন বা অফলাইন ফরম পূরণ',
      descriptionBn: 'ওয়েবসাইটের অনলাইন ফরম অথবা বিদ্যালয় অফিস থেকে সংগৃহীত ফরমে ১৭ ডিজিটের জন্ম নিবন্ধন নম্বরসহ সঠিক তথ্য প্রদান করুন।',
      timelineNoteBn: '১২ নভেম্বর – ৩০ নভেম্বর',
      iconName: 'FileEdit'
    },
    {
      id: 'step-2',
      stepNumberBn: 'ধাপ ০২',
      titleBn: 'আবেদন স্লিপ ও ট্র্যাকিং আইডি সংগ্রহ',
      descriptionBn: 'আবেদন সাবমিট করার সাথে সাথে ইউনিক ট্র্যাকিং নম্বরসহ প্রবেশপত্র স্লিপ প্রিন্ট করে সংরক্ষণ করুন।',
      timelineNoteBn: 'তাৎক্ষণিক ডাউনলোড',
      iconName: 'CreditCard'
    },
    {
      id: 'step-3',
      stepNumberBn: 'ধাপ ০৩',
      titleBn: 'লটারি / মেধা যাচাই ও ফলাফল প্রকাশ',
      descriptionBn: 'মাউশি নীতিমালা অনুযায়ী ডিজিটাল লটারি ও বিধি মোতাবেক নির্বাচিত ও অপেক্ষমাণ শিক্ষার্থীদের তালিকা নোটিশ বোর্ডে প্রকাশ।',
      timelineNoteBn: '১৫ ডিসেম্বর ২০২৫',
      iconName: 'Shuffle'
    },
    {
      id: 'step-4',
      stepNumberBn: 'ধাপ ০৪',
      titleBn: 'মূল কাগজপত্র ও জন্ম সনদ যাচাই',
      descriptionBn: 'নির্বাচিত শিক্ষার্থীদের অনলাইন জন্ম সনদ, পূর্ববর্তী শ্রেণির ছাড়পত্র (TC) ও পিতা-মাতার এনআইডি বিদ্যালয় দপ্তরে যাচাই।',
      timelineNoteBn: '১৭ – ২৪ ডিসেম্বর',
      iconName: 'FileCheck2'
    },
    {
      id: 'step-5',
      stepNumberBn: 'ধাপ ০৫',
      titleBn: 'নির্ধারিত ফি জমা ও চূড়ান্ত ভর্তি',
      descriptionBn: 'সরকার নির্ধারিত ভর্তি ও সেশন ফি রশিদের মাধ্যমে জমা দিয়ে শ্রেণি রোল ও ১ জানুয়ারি বিনামূল্যে পাঠ্যবই গ্রহণ।',
      timelineNoteBn: '২৮ ডিসেম্বরের মধ্যে',
      iconName: 'BadgeCheck'
    }
  ],

  policyCards: [
    {
      id: 'pol-age',
      badgeBn: 'জাতীয় শিক্ষানীতি ২০১০ ও মাউশি বিধি',
      titleBn: 'বয়সসীমা ও শ্রেণি নির্ধারণ নীতিমালা',
      summaryBn: 'শিক্ষা মন্ত্রণালয়ের বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা অনুযায়ী শিক্ষার্থীর বয়স ও শ্রেণি নির্ধারণ করা হয়:',
      bulletPointsBn: [
        '১ম শ্রেণিতে ভর্তির ন্যূনতম বয়স ৬+ বছর এবং ৬ষ্ঠ শ্রেণিতে ভর্তির ক্ষেত্রে ন্যূনতম ১১+ বছর হতে হবে।',
        'জন্ম নিবন্ধন সনদ অবশ্যই ১৭ ডিজিটের অনলাইন ভেরিফাইড (BDRIS) হতে হবে।',
        'পরবর্তী শ্রেণিসমূহে (৭ম–৯ম) বয়স নির্ধারণের বিষয়টি ৬ষ্ঠ শ্রেণিতে ভর্তির ধারাবাহিকতায় প্রযোজ্য হবে।'
      ],
      iconName: 'CalendarClock',
      imageUrl: CURATED_ADMISSION_IMAGES[4].imageUrl
    },
    {
      id: 'pol-selection',
      badgeBn: 'স্বচ্ছ নির্বাচন ও শাখা সীমা',
      titleBn: 'ভর্তি নির্বাচন পদ্ধতি ও আসন বণ্টন',
      summaryBn: 'মাউশি (DSHE) ও শিক্ষা বোর্ডের নির্দেশনা অনুযায়ী প্রতিটি শ্রেণি ও শাখায় শিক্ষার্থী ভর্তির নিয়মাবলি:',
      bulletPointsBn: [
        'প্রতিটি শ্রেণির প্রতি শাখায় (Section) সর্বোচ্চ ৫৫ জন শিক্ষার্থী ভর্তি করা যাবে।',
        '৬ষ্ঠ শ্রেণিতে ৫ম শ্রেণি উত্তীর্ণ এবং ৭ম–৯ম শ্রেণিতে শূন্য আসনের বিপরীতে পূর্ববর্তী শ্রেণির উত্তীর্ণ সনদ ও ছাড়পত্র (TC) আবশ্যক।',
        'নির্বাচিত তালিকা থেকে নির্ধারিত সময়ে ভর্তি না হলে অপেক্ষমাণ তালিকা (Waiting List) হতে ক্রমানুসারে ভর্তি করা হবে।'
      ],
      iconName: 'Scale',
      imageUrl: CURATED_ADMISSION_IMAGES[1].imageUrl
    },
    {
      id: 'pol-fee-stipend',
      badgeBn: 'সরকারি ফি প্রজ্ঞাপন ও উপবৃত্তি',
      titleBn: 'ভর্তি ফি সীমা ও আর্থিক সহায়তা নীতিমালা',
      summaryBn: 'এমপিওভুক্ত গ্রামীণ/মফস্বল মাধ্যমিক বিদ্যালয়ের জন্য সরকার নির্ধারিত ফি কাঠামো ও বৃত্তি সুবিধা:',
      bulletPointsBn: [
        'সেশন চার্জ ও ভর্তি ফি শিক্ষা মন্ত্রণালয়ের নির্ধারিত প্রজ্ঞাপন সীমার মধ্যে রশিদের মাধ্যমে গ্রহণ করা হয়।',
        'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের আওতায় সমন্বিত উপবৃত্তি কর্মসূচি (HSP)-তে যোগ্য শিক্ষার্থীদের অন্তর্ভুক্ত করা হয়।',
        'অসচ্ছল, এতিম ও প্রতিবন্ধী মেধাবী শিক্ষার্থীদের জন্য বিদ্যালয় কল্যাণ তহবিল হতে বিশেষ ফি মওকুফ সুবিধা রয়েছে।'
      ],
      iconName: 'ShieldCheck',
      imageUrl: CURATED_ADMISSION_IMAGES[3].imageUrl
    },
    {
      id: 'pol-tc-group',
      badgeBn: 'বিভাগ নির্বাচন ও বদলি বিধি',
      titleBn: '৯ম শ্রেণির বিভাগ নির্বাচন ও ছাড়পত্র (TC) নিয়ম',
      summaryBn: '৯ম শ্রেণিতে বিভাগ পছন্দ এবং অন্য বিদ্যালয় হতে আগত শিক্ষার্থীদের বদলি ভর্তির নিয়মাবলি:',
      bulletPointsBn: [
        '৯ম শ্রেণিতে ভর্তির সময় শিক্ষার্থী তার আগ্রহ ও যোগ্যতা অনুযায়ী বিজ্ঞান, মানবিক অথবা ব্যবসায় শিক্ষা বিভাগ নির্বাচন করতে পারবে।',
        'অন্য বিদ্যালয় থেকে ৭ম, ৮ম বা ৯ম শ্রেণিতে ভর্তির ক্ষেত্রে পূর্ববর্তী বিদ্যালয়ের অনলাইন/অফিশিয়াল ছাড়পত্র (TC) জমা দিতে হবে।',
        'কুমিল্লা শিক্ষা বোর্ডের রেজিস্ট্রেশন নীতিমালা অনুযায়ী ৮ম ও ৯ম শ্রেণির শিক্ষার্থীদের বোর্ড নিবন্ধন সম্পন্ন করা হয়।'
      ],
      iconName: 'BookOpen',
      imageUrl: CURATED_ADMISSION_IMAGES[2].imageUrl
    }
  ],

  quotaRules: [
    {
      id: 'quota-1',
      titleBn: 'বীর মুক্তিযোদ্ধা / শহীদ মুক্তিযোদ্ধার সন্তান',
      quotaBadgeBn: '৫% আসন সংরক্ষিত',
      descriptionBn: 'মুক্তিযোদ্ধা কোটায় ভর্তির ক্ষেত্রে মোট আসনের ৫ শতাংশ সংরক্ষিত থাকবে। আসন শূন্য থাকলে সাধারণ মেধা তালিকা হতে পূরণ করা হবে।',
      requiredProofBn: 'মুক্তিযুদ্ধ বিষয়ক মন্ত্রণালয় প্রদত্ত সনদ ও গেজেটের সত্যায়িত কপি'
    },
    {
      id: 'quota-2',
      titleBn: 'বিশেষ চাহিদাসম্পন্ন ও প্রতিবন্ধী শিক্ষার্থী',
      quotaBadgeBn: '২% আসন সংরক্ষিত',
      descriptionBn: 'একীভূত শিক্ষা নিশ্চিতকরণে বিশেষ চাহিদাসম্পন্ন শিক্ষার্থীদের জন্য ২ শতাংশ আসন সংরক্ষিত এবং ভর্তির বয়সসীমায় সর্বোচ্চ ৫ বছর পর্যন্ত শিথিলযোগ্য।',
      requiredProofBn: 'সমাজসেবা অধিদপ্তর কর্তৃক প্রদত্ত সুবর্ণ নাগরিক / প্রতিবন্ধী পরিচয়পত্র'
    },
    {
      id: 'quota-3',
      titleBn: 'সহোদর বা যমজ (Sibling / Twin) অগ্রাধিকার',
      quotaBadgeBn: 'মাউশি বিধি মোতাবেক',
      descriptionBn: 'অত্র বিদ্যালয়ে অধ্যয়নরত কোনো শিক্ষার্থীর আপন ভাই/বোন বা যমজ সন্তানের আবেদনের ক্ষেত্রে সরকারি সর্বশেষ প্রজ্ঞাপন অনুযায়ী অগ্রাধিকার প্রদান করা হয়।',
      requiredProofBn: 'অধ্যয়নরত ভাই/বোনের বিদ্যালয় আইডি কার্ড, রোল নম্বর ও পিতা-মাতার এনআইডি'
    },
    {
      id: 'quota-4',
      titleBn: 'ক্যাচমেন্ট এরিয়া ও বদলিজনিত সরকারি কর্মকর্তা-কর্মচারী',
      quotaBadgeBn: 'বিধিসম্মত অগ্রাধিকার',
      descriptionBn: 'বিদ্যালয়ের পার্শ্ববর্তী ক্যাচমেন্ট এলাকার স্থায়ী বাসিন্দা এবং সরকারি বদলিজনিত কর্মকর্তা-কর্মচারীদের সন্তানদের জন্য নীতিমালা অনুযায়ী আসন সুবিধা।',
      requiredProofBn: 'স্থায়ী ঠিকানার নাগরিকত্ব সনদ অথবা বদলির সরকারি আদেশনামা'
    }
  ],

  classSeatFees: [
    {
      id: 'csf-6',
      classNameBn: '৬ষ্ঠ শ্রেণি (Class 6)',
      departmentBn: 'সাধারণ (ক ও খ শাখা)',
      shiftBn: 'দিবা শিফট',
      sectionLimitBn: 'প্রতি শাখায় ৫৫ জন (২টি শাখা)',
      totalSeats: 110,
      vacantSeats: 110,
      sessionFeeBn: '৫০০ ৳',
      admissionFeeBn: '৩০০ ৳',
      monthlyTuitionBn: '১২০ ৳',
      minAgeRuleBn: '১১+ বছর (০১ জানুয়ারি ২০২৬ তারিখে)',
      eligibilityNoteBn: '৫ম শ্রেণি উত্তীর্ণ সনদ ও ১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ'
    },
    {
      id: 'csf-7',
      classNameBn: '৭ম শ্রেণি (Class 7)',
      departmentBn: 'সাধারণ শাখা',
      shiftBn: 'দিবা শিফট',
      sectionLimitBn: 'সর্বোচ্চ ৫৫ জন / শাখা',
      totalSeats: 80,
      vacantSeats: 18,
      sessionFeeBn: '৫০০ ৳',
      admissionFeeBn: '৩০০ ৳',
      monthlyTuitionBn: '১৩০ ৳',
      minAgeRuleBn: '১২+ বছর (৬ষ্ঠ শ্রেণির ধারাবাহিকতায়)',
      eligibilityNoteBn: '৬ষ্ঠ শ্রেণি বার্ষিক পরীক্ষায় উত্তীর্ণ ও পূর্ববর্তী বিদ্যালয়ের ছাড়পত্র (TC)'
    },
    {
      id: 'csf-8',
      classNameBn: '৮ম শ্রেণি (Class 8)',
      departmentBn: 'সাধারণ শাখা',
      shiftBn: 'দিবা শিফট',
      sectionLimitBn: 'সর্বোচ্চ ৫৫ জন / শাখা',
      totalSeats: 75,
      vacantSeats: 12,
      sessionFeeBn: '৫০০ ৳',
      admissionFeeBn: '৩৫০ ৳',
      monthlyTuitionBn: '১৪০ ৳',
      minAgeRuleBn: '১৩+ বছর (জেএসসি/বোর্ড রেজিস্ট্রেশন উপযোগী)',
      eligibilityNoteBn: '৭ম শ্রেণি উত্তীর্ণের নম্বরপত্র ও পূর্ববর্তী প্রতিষ্ঠানের ছাড়পত্র (TC)'
    },
    {
      id: 'csf-9-sci',
      classNameBn: '৯ম শ্রেণি (Class 9)',
      departmentBn: 'বিজ্ঞান বিভাগ (Science)',
      shiftBn: 'দিবা শিফট',
      sectionLimitBn: 'সর্বোচ্চ ৫৫ জন',
      totalSeats: 35,
      vacantSeats: 10,
      sessionFeeBn: '৬০০ ৳',
      admissionFeeBn: '৪০০ ৳',
      monthlyTuitionBn: '১৬০ ৳',
      minAgeRuleBn: '১৪+ বছর (এসএসসি বোর্ড রেজিস্ট্রেশন বিধি)',
      eligibilityNoteBn: '৮ম শ্রেণি উত্তীর্ণ সনদ, ছাড়পত্র (TC) ও গণিত/বিজ্ঞানে সন্তোষজনক নম্বর'
    },
    {
      id: 'csf-9-hum',
      classNameBn: '৯ম শ্রেণি (Class 9)',
      departmentBn: 'মানবিক বিভাগ (Humanities)',
      shiftBn: 'দিবা শিফট',
      sectionLimitBn: 'সর্বোচ্চ ৫৫ জন',
      totalSeats: 45,
      vacantSeats: 15,
      sessionFeeBn: '৫৫০ ৳',
      admissionFeeBn: '৩৫০ ৳',
      monthlyTuitionBn: '১৫০ ৳',
      minAgeRuleBn: '১৪+ বছর (এসএসসি বোর্ড রেজিস্ট্রেশন বিধি)',
      eligibilityNoteBn: '৮ম শ্রেণি উত্তীর্ণ সনদ ও পূর্ববর্তী প্রতিষ্ঠানের ছাড়পত্র (TC)'
    },
    {
      id: 'csf-9-bus',
      classNameBn: '৯ম শ্রেণি (Class 9)',
      departmentBn: 'ব্যবসায় শিক্ষা (Business Studies)',
      shiftBn: 'দিবা শিফট',
      sectionLimitBn: 'সর্বোচ্চ ৫৫ জন',
      totalSeats: 40,
      vacantSeats: 14,
      sessionFeeBn: '৫৫০ ৳',
      admissionFeeBn: '৩৫০ ৳',
      monthlyTuitionBn: '১৫০ ৳',
      minAgeRuleBn: '১৪+ বছর (এসএসসি বোর্ড রেজিস্ট্রেশন বিধি)',
      eligibilityNoteBn: '৮ম শ্রেণি উত্তীর্ণ সনদ ও পূর্ববর্তী প্রতিষ্ঠানের ছাড়পত্র (TC)'
    }
  ],

  requiredDocuments: [
    {
      id: 'req-1',
      titleBn: '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ',
      detailBn: 'বাংলা ও ইংরেজি উভয় সংস্করণের ফটোকপি (ভেরিফিকেশনযোগ্য BDRIS কপি)',
      isMandatory: true
    },
    {
      id: 'req-2',
      titleBn: 'শিক্ষার্থীর পাসপোর্ট সাইজের রঙিন ছবি (৪ কপি)',
      detailBn: 'সদ্য তোলা ল্যাব প্রিন্ট ছবি (পেছনে শিক্ষার্থীর নাম ও কাঙ্ক্ষিত শ্রেণি লেখা থাকতে হবে)',
      isMandatory: true
    },
    {
      id: 'req-3',
      titleBn: 'পিতা ও মাতার জাতীয় পরিচয়পত্র (NID) ফটোকপি',
      detailBn: 'পিতা-মাতার অবর্তমানে বৈধ অভিভাবকের এনআইডি ও ১ কপি পাসপোর্ট সাইজ ছবি',
      isMandatory: true
    },
    {
      id: 'req-4',
      titleBn: 'পূর্ববর্তী শ্রেণি উত্তীর্ণের মূল প্রশংসাপত্র / ছাড়পত্র (TC)',
      detailBn: '৬ষ্ঠ শ্রেণির জন্য ৫ম শ্রেণির প্রত্যয়নপত্র এবং ৭ম–৯ম শ্রেণির জন্য পূর্ববর্তী বিদ্যালয়ের ছাড়পত্র ও নম্বরপত্র',
      isMandatory: true
    },
    {
      id: 'req-5',
      titleBn: 'অনলাইন আবেদন স্লিপ / প্রবেশপত্রের প্রিন্ট কপি',
      detailBn: 'ওয়েবসাইট থেকে প্রাপ্ত ট্র্যাকিং আইডি যুক্ত প্রিন্টেড আবেদন কপি',
      isMandatory: true
    },
    {
      id: 'req-6',
      titleBn: 'কোটা সনদপত্র (প্রযোজ্য ক্ষেত্রে)',
      detailBn: 'বীর মুক্তিযোদ্ধা সনদ, সুবর্ণ নাগরিক প্রতিবন্ধী কার্ড বা সহোদর প্রমাণের প্রত্যয়নপত্র',
      isMandatory: false
    }
  ],

  downloadableDocs: [
    {
      id: 'doc-guideline',
      titleBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা ও গাইডলাইন ২০২৬',
      category: 'guideline',
      categoryLabelBn: 'সরকারি নীতিমালা ও নির্দেশিকা',
      descriptionBn: 'শিক্ষা মন্ত্রণালয় ও মাউশি প্রণীত বয়সসীমা, লটারি পদ্ধতি, কোটা সংরক্ষণ ও ভর্তি ফি সংক্রান্ত পূর্ণাঙ্গ নির্দেশিকা।',
      fileSizeBn: 'A4 অফিশিয়াল প্রিন্ট ডকুমেন্ট (২ পৃষ্ঠা)',
      updatedDateBn: 'নভেম্বর ২০২৫',
      externalPdfUrl: '',
      documentCode: 'CHS-ADM-GUIDE-2026',
      highlightsBn: [
        'জাতীয় শিক্ষানীতি ২০১০ অনুযায়ী শ্রেণিভিত্তিক বয়স ও জন্ম সনদ বিধি',
        'মুক্তিযোদ্ধা (৫%), বিশেষ চাহিদাসম্পন্ন (২%) ও সহোদর কোটা নির্দেশিকা',
        'ভর্তি ও সেশন ফি প্রজ্ঞাপন এবং আবেদন প্রক্রিয়ার সময়সূচি'
      ]
    },
    {
      id: 'doc-prospectus',
      titleBn: 'বিদ্যালয় পরিচিতি ও ভর্তি প্রসপেক্টাস ২০২৬ (Prospectus)',
      category: 'prospectus',
      categoryLabelBn: 'প্রাতিষ্ঠানিক প্রসপেক্টাস',
      descriptionBn: 'বিদ্যালয়ের ইতিহাস, বোর্ড ফলাফল, শিক্ষকমণ্ডলী, বিজ্ঞানাগার, গ্রন্থাগার, পোশাকবিধি ও শ্রেণিভিত্তিক আসন বিবরণী।',
      fileSizeBn: 'A4 অফিশিয়াল ব্রোশিওর (প্রিন্ট-রেডি)',
      updatedDateBn: 'নভেম্বর ২০২৫',
      externalPdfUrl: '',
      documentCode: 'CHS-PROSPECTUS-2026',
      highlightsBn: [
        'এক নজরে চৌকুড়ী উচ্চ বিদ্যালয় (EIIN: 105876, স্থাপিত: ১৯৯৩)',
        '৬ষ্ঠ থেকে ৯ম শ্রেণির অনুমোদিত আসন ও সরকার নির্ধারিত ফি চার্ট',
        'একাডেমিক সুবিধাদি, পোশাকবিধি (Uniform) ও শৃঙ্খলা নীতিমালা'
      ]
    },
    {
      id: 'doc-offline-form',
      titleBn: 'অফলাইন ভর্তি আবেদন ফরম ২০২৬ (A4 প্রিন্ট ফরম্যাট)',
      category: 'form',
      categoryLabelBn: 'ভর্তি আবেদন ফরম',
      descriptionBn: 'সরাসরি প্রিন্ট করে হাতে পূরণ করার উপযোগী অফিশিয়াল ভর্তি ফরম এবং অফিস কপি ও প্রবেশপত্র অংশ।',
      fileSizeBn: 'A4 প্রিন্ট ফরম্যাট (১ পৃষ্ঠা)',
      updatedDateBn: 'নভেম্বর ২০২৫',
      externalPdfUrl: '',
      documentCode: 'CHS-FORM-A4-2026',
      highlightsBn: [
        'শিক্ষার্থীর ব্যক্তিগত তথ্য, ১৭ ডিজিট জন্ম নিবন্ধন ও পিতা-মাতার তথ্য ছক',
        'অভিভাবকের অঙ্গীকারনামা ও প্রধান শিক্ষকের অনুমোদন স্বাক্ষর অংশ',
        'নিচের অংশে বিচ্ছিন্নযোগ্য শিক্ষার্থী প্রাপ্তিস্বীকার ও প্রবেশপত্র স্লিপ'
      ]
    },
    {
      id: 'doc-checklist-pledge',
      titleBn: 'অভিভাবক অঙ্গীকারনামা ও প্রয়োজনীয় কাগজপত্রের চেকলিস্ট',
      category: 'checklist',
      categoryLabelBn: 'চেকলিস্ট ও অঙ্গীকারনামা',
      descriptionBn: 'চূড়ান্ত ভর্তির দিন বিদ্যালয় দপ্তরে জমা দেওয়ার জন্য কাগজপত্রের চেকলিস্ট এবং শিক্ষার্থী-অভিভাবক আচরণবিধি অঙ্গীকারনামা।',
      fileSizeBn: 'A4 প্রিন্ট শিট (১ পৃষ্ঠা)',
      updatedDateBn: 'নভেম্বর ২০২৫',
      externalPdfUrl: '',
      documentCode: 'CHS-CHECKLIST-2026',
      highlightsBn: [
        'চূড়ান্ত ভর্তির সময় জমা দেওয়ার ৬টি আবশ্যক কাগজপত্রের যাচাই তালিকা',
        '৭৫% ক্লাস উপস্থিতি, নির্ধারিত ইউনিফর্ম ও মোবাইল ফোন বর্জন অঙ্গীকারনামা',
        'উপবৃত্তি (HSP) ডাটা এন্ট্রির জন্য ব্যাংক/মোবাইল হিসাব তথ্যের নির্দেশনা'
      ]
    }
  ],

  faqs: [
    {
      id: 'faq-1',
      questionBn: '৬ষ্ঠ শ্রেণিতে ভর্তির জন্য শিক্ষার্থীর বয়স কত হতে হবে?',
      answerBn:
        'জাতীয় শিক্ষানীতি ২০১০ এবং মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)-এর বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা অনুযায়ী ১ম শ্রেণিতে ভর্তির ন্যূনতম বয়স ৬+ বছর ধরায় ৬ষ্ঠ শ্রেণিতে ভর্তির ক্ষেত্রে ১ জানুয়ারি তারিখে শিক্ষার্থীর ন্যূনতম বয়স ১১+ বছর হতে হবে। অনলাইন জন্ম নিবন্ধন সনদে উল্লিখিত জন্ম তারিখই চূড়ান্ত বলে গণ্য হবে।',
      categoryBn: 'বয়স ও যোগ্যতা'
    },
    {
      id: 'faq-2',
      questionBn: 'হাতে লেখা জন্ম নিবন্ধন সনদ দিয়ে কি ভর্তি আবেদন করা যাবে?',
      answerBn:
        'না। শিক্ষা মন্ত্রণালয় ও বোর্ড রেজিস্ট্রেশন নীতিমালা অনুযায়ী ১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ (BDRIS সার্ভারে যাচাইযোগ্য) বাধ্যতামূলক। যেসকল শিক্ষার্থীর জন্ম নিবন্ধন এখনো অনলাইন করা হয়নি, তাদের দ্রুত ইউনিয়ন পরিষদ বা পৌরসভা হতে ১৭ ডিজিটের অনলাইন জন্ম সনদ সংগ্রহ করে আবেদন করার অনুরোধ করা হচ্ছে।',
      categoryBn: 'কাগজপত্র'
    },
    {
      id: 'faq-3',
      questionBn: 'অনলাইনে আবেদন করার পর প্রবেশপত্র বা আবেদন স্লিপ কীভাবে পাবো?',
      answerBn:
        'এই পেইজের "অনলাইন ভর্তি আবেদন ফরম" অংশে সঠিক তথ্য দিয়ে "আবেদন সাবমিট করুন" বাটনে ক্লিক করার সাথে সাথেই স্ক্রিনে আপনার ইউনিক ট্র্যাকিং আইডি (যেমন: CHS-2026-XXXX) সম্বলিত অফিশিয়াল প্রবেশপত্র ও আবেদন স্লিপ চলে আসবে। আপনি এক ক্লিকেই সেটি প্রিন্ট বা পিডিএফ হিসেবে মোবাইলে ও কম্পিউটারে সেভ করতে পারবেন।',
      categoryBn: 'অনলাইন আবেদন'
    },
    {
      id: 'faq-4',
      questionBn: '৭ম, ৮ম বা ৯ম শ্রেণিতে অন্য বিদ্যালয় থেকে বদলি (TC) হয়ে ভর্তির নিয়ম কী?',
      answerBn:
        '৭ম থেকে ৯ম শ্রেণিতে শূন্য আসন থাকা সাপেক্ষে আবেদন করা যাবে। চূড়ান্ত ভর্তির সময় পূর্ববর্তী বিদ্যালয়ের প্রধান শিক্ষক কর্তৃক প্রদত্ত মূল ছাড়পত্র (Transfer Certificate - TC) এবং বার্ষিক পরীক্ষায় উত্তীর্ণের নম্বরপত্র (Academic Transcript) অবশ্যই জমা দিতে হবে।',
      categoryBn: 'ছাড়পত্র ও বদলি'
    },
    {
      id: 'faq-5',
      questionBn: 'ভর্তিকৃত শিক্ষার্থীদের জন্য সরকারি উপবৃত্তি ও বিনামূল্যে বইয়ের ব্যবস্থা আছে কি?',
      answerBn:
        'হ্যাঁ। ১ জানুয়ারি বই উৎসবে ৬ষ্ঠ থেকে ১০ম শ্রেণির সকল শিক্ষার্থীকে সরকারের পক্ষ থেকে শতভাগ বিনামূল্যে নতুন পাঠ্যপুস্তক প্রদান করা হয়। এছাড়া প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের আওতায় সমন্বিত উপবৃত্তি কর্মসূচি (HSP)-এর মাধ্যমে যোগ্য শিক্ষার্থীদের নিয়মিত সরকারি উপবৃত্তি ও টিউশন ফি সুবিধা প্রদান করা হয়।',
      categoryBn: 'উপবৃত্তি ও ফি'
    },
    {
      id: 'faq-6',
      questionBn: 'যমজ বা বিদ্যালয়ে অধ্যয়নরত ভাই-বোনের (Sibling) ক্ষেত্রে কী সুবিধা রয়েছে?',
      answerBn:
        'বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালার সর্বশেষ সংশোধনী অনুযায়ী, অত্র বিদ্যালয়ে অধ্যয়নরত কোনো শিক্ষার্থীর আপন ভাই/বোন অথবা যমজ সন্তানের আবেদনের ক্ষেত্রে ফরমে "সহোদর/যমজ কোটা" নির্বাচন করলে এবং অধ্যয়নরত ভাই/বোনের প্রমাণক দাখিল করলে বিধিসম্মত অগ্রাধিকার প্রদান করা হয়।',
      categoryBn: 'কোটা সুবিধা'
    }
  ],

  applications: [
    {
      id: 'app-sample-1',
      trackingId: 'CHS-2026-1042',
      submittedAt: '১৪ নভেম্বর ২০২৫, সকাল ১০:৩০',
      studentNameBn: 'তাসনিম জাহান সারা',
      studentNameEn: 'TASNIM JAHAN SARA',
      birthRegNo: '20141918745102938',
      dob: '2014-03-15',
      gender: 'ছাত্রী (Female)',
      religion: 'ইসলাম',
      bloodGroup: 'B+',
      applyingClass: '৬ষ্ঠ শ্রেণি',
      department: 'সাধারণ শাখা',
      quota: 'সাধারণ (প্রযোজ্য নয়)',
      fatherNameBn: 'মোঃ সাইফুল ইসলাম',
      motherNameBn: 'রোকেয়া বেগম',
      guardianMobile: '01819456789',
      prevSchoolName: 'চৌকুড়ী সরকারি প্রাথমিক বিদ্যালয়',
      prevClassResult: '৫ম শ্রেণি উত্তীর্ণ (১ম বিভাগ)',
      presentAddress: 'গ্রাম: চৌকুড়ী, ডাকঘর: চৌকুড়ী, উপজেলা: নাঙ্গলকোট, জেলা: কুমিল্লা',
      status: 'verified',
      remarksBn: 'জন্ম নিবন্ধন সনদ ও কাগজপত্র যাচাইকৃত'
    },
    {
      id: 'app-sample-2',
      trackingId: 'CHS-2026-1048',
      submittedAt: '১৬ নভেম্বর ২০২৫, দুপুর ১২:১৫',
      studentNameBn: 'মোঃ তানভীর আহমেদ',
      studentNameEn: 'MD. TANVIR AHMED',
      birthRegNo: '20111918745108412',
      dob: '2011-07-22',
      gender: 'ছাত্র (Male)',
      religion: 'ইসলাম',
      bloodGroup: 'O+',
      applyingClass: '৯ম শ্রেণি',
      department: 'বিজ্ঞান বিভাগ (Science)',
      quota: 'সহোদর / যমজ (Sibling)',
      fatherNameBn: 'মোঃ রফিকুল ইসলাম',
      motherNameBn: 'সালমা আক্তার',
      guardianMobile: '01715223344',
      prevSchoolName: 'চৌকুড়ী উচ্চ বিদ্যালয়',
      prevClassResult: 'জিপিএ ৪.৮৫ (৮ম শ্রেণি)',
      presentAddress: 'গ্রাম: ঢালুয়া, ডাকঘর: চৌকুড়ী, উপজেলা: নাঙ্গলকোট, জেলা: কুমিল্লা',
      status: 'selected',
      remarksBn: 'বিজ্ঞান বিভাগে ভর্তির জন্য মনোনীত'
    }
  ]
};
