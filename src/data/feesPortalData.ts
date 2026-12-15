const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const createFeesSceneSvg = (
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
    <linearGradient id="feeBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="58%" stop-color="${c2}" />
      <stop offset="100%" stop-color="#021712" />
    </linearGradient>
    <radialGradient id="feeGlow" cx="76%" cy="26%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.30" />
      <stop offset="65%" stop-color="${c1}" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
    <pattern id="feeGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#ffffff" stroke-width="0.6" stroke-opacity="0.08" />
      <circle cx="22" cy="22" r="1.4" fill="${accent}" fill-opacity="0.22" />
    </pattern>
  </defs>
  <rect width="1200" height="600" fill="url(#feeBg)" />
  <rect width="1200" height="600" fill="url(#feeGlow)" />
  <rect width="1200" height="600" fill="url(#feeGrid)" />

  <!-- Financial Transparency & Official Gazette Ledger Graphic -->
  <g transform="translate(650, 75)" opacity="0.95">
    <rect x="0" y="20" width="470" height="335" rx="20" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5" />
    <!-- Top Header Bar -->
    <rect x="28" y="48" width="414" height="54" rx="12" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.2" />
    <circle cx="62" cy="75" r="14" fill="${accent}" fill-opacity="0.9" />
    <rect x="90" y="68" width="210" height="14" rx="7" fill="#ffffff" fill-opacity="0.85" />
    <!-- Structured Fee Table Rows Illustration -->
    <rect x="28" y="120" width="414" height="36" rx="8" fill="#ffffff" fill-opacity="0.12" />
    <rect x="44" y="133" width="140" height="10" rx="5" fill="#ffffff" fill-opacity="0.7" />
    <rect x="340" y="131" width="80" height="14" rx="7" fill="${accent}" fill-opacity="0.8" />

    <rect x="28" y="168" width="414" height="36" rx="8" fill="#ffffff" fill-opacity="0.09" />
    <rect x="44" y="181" width="165" height="10" rx="5" fill="#ffffff" fill-opacity="0.65" />
    <rect x="340" y="179" width="80" height="14" rx="7" fill="${accent}" fill-opacity="0.75" />

    <rect x="28" y="216" width="414" height="36" rx="8" fill="#ffffff" fill-opacity="0.12" />
    <rect x="44" y="229" width="130" height="10" rx="5" fill="#ffffff" fill-opacity="0.7" />
    <rect x="340" y="227" width="80" height="14" rx="7" fill="${accent}" fill-opacity="0.8" />

    <!-- Bottom Verified Seal Strip -->
    <rect x="28" y="268" width="414" height="64" rx="12" fill="#0f172a" fill-opacity="0.55" stroke="${accent}" stroke-opacity="0.4" />
    <circle cx="68" cy="300" r="18" fill="${accent}" fill-opacity="0.9" />
    <path d="M60 300 L66 306 L77 294" fill="none" stroke="#022c22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="100" y="288" width="230" height="11" rx="5.5" fill="#ffffff" fill-opacity="0.85" />
    <rect x="100" y="307" width="160" height="8" rx="4" fill="${accent}" fill-opacity="0.7" />
  </g>

  <path d="M0 485 Q 400 445 820 480 T 1200 470 L 1200 600 L 0 600 Z" fill="#02130e" fill-opacity="0.8" />
  <rect x="65" y="512" width="410" height="38" rx="8" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-opacity="0.45" />
  <text x="270" y="537" font-family="'Noto Sans Bengali', sans-serif" font-size="15" font-weight="bold" fill="${accent}" text-anchor="middle">${badge}</text>
</svg>
`);

export interface CuratedFeesImagePreset {
  id: string;
  labelBn: string;
  categoryBn: string;
  imageUrl: string;
}

export const CURATED_FEES_IMAGES: CuratedFeesImagePreset[] = [
  {
    id: 'fees-preset-policy',
    labelBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ফি নীতিমালা ব্যানার',
    categoryBn: 'সরকারি নীতিমালা',
    imageUrl: createFeesSceneSvg(
      'বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ফি নীতিমালা',
      'শিক্ষা মন্ত্রণালয় ও মাউশি নির্ধারিত মফস্বল এমপিওভুক্ত বিদ্যালয়ের স্বচ্ছ ফি কাঠামো',
      'টিউশন ও সেশন ফি নীতিমালা · শিক্ষা মন্ত্রণালয়',
      '#004D38',
      '#064e3b',
      '#fbbf24'
    )
  },
  {
    id: 'fees-preset-banking',
    labelBn: 'ব্যাংকিং চ্যানেল ও ডিজিটাল রশিদে শতভাগ স্বচ্ছ লেনদেন',
    categoryBn: 'ব্যাংকিং ও পেমেন্ট',
    imageUrl: createFeesSceneSvg(
      'ব্যাংকিং চ্যানেল ও ডিজিটাল রশিদে ফি পরিশোধ ব্যবস্থা',
      'সরকারি প্রজ্ঞাপন অনুযায়ী নির্ধারিত ব্যাংক হিসাব ও অফিশিয়াল রশিদের মাধ্যমে ফি গ্রহণ',
      'স্বচ্ছ আর্থিক ব্যবস্থাপনা · ডিজিটাল রশিদ',
      '#1e3a8a',
      '#0f172a',
      '#38bdf8'
    )
  },
  {
    id: 'fees-preset-stipend',
    labelBn: 'সরকারি উপবৃত্তি (HSP) ও দরিদ্র মেধাবী কল্যাণ তহবিল',
    categoryBn: 'উপবৃত্তি ও মওকুফ',
    imageUrl: createFeesSceneSvg(
      'সমন্বিত উপবৃত্তি ও দরিদ্র মেধাবী কল্যাণ তহবিল সুবিধা',
      'অসচ্ছল, এতিম ও বিশেষ চাহিদাসম্পন্ন শিক্ষার্থীদের জন্য অর্ধ-বেতন ও বিনা-বেতনে অধ্যয়ন',
      'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট · কল্যাণ তহবিল',
      '#134e4a',
      '#042f2e',
      '#34d399'
    )
  },
  {
    id: 'fees-preset-campus',
    labelBn: 'চৌকুড়ী উচ্চ বিদ্যালয় ক্যাম্পাস (বাস্তব ছবি)',
    categoryBn: 'ক্যাম্পাস',
    imageUrl: '/assets/aistudio/Untitled-1_copy_feac880a.jpg'
  }
];

export interface FeesHeroSlide {
  id: string;
  badgeBn: string;
  titleBn: string;
  subtitleBn: string;
  highlightPillBn: string;
  imageUrl: string;
  visible?: boolean;
}

export interface ClassTuitionFeeRow {
  id: string;
  classNameBn: string;
  departmentBn: string;
  monthlyTuitionBn: string;
  monthlyTuitionNum: number;
  govMaxMonthlyBn: string;
  sessionFeeBn: string;
  sessionFeeNum: number;
  admissionOrRenewalFeeBn: string;
  admissionOrRenewalFeeNum: number;
  halfYearlyExamFeeBn: string;
  halfYearlyExamFeeNum: number;
  annualExamFeeBn: string;
  annualExamFeeNum: number;
  boardRegOrFormFeeBn: string;
  totalAtAdmissionBn: string;
  totalAtAdmissionNum: number;
  remarksBn?: string;
  visible?: boolean;
}

export interface SessionFeeHeadItem {
  id: string;
  headNameBn: string;
  category: 'academic' | 'lab_library' | 'cocurricular' | 'welfare';
  govCapRateBn: string;
  govCapRateNum: number;
  schoolRateBn: string;
  schoolRateNum: number;
  frequencyBn: string;
  descriptionBn: string;
  iconName:
    | 'BookOpen'
    | 'IdCard'
    | 'Library'
    | 'Laptop'
    | 'FlaskConical'
    | 'Trophy'
    | 'Sparkles'
    | 'Compass'
    | 'Flag'
    | 'HeartHandshake'
    | 'ShieldCheck';
  visible?: boolean;
}

export interface FeePolicyHighlightCard {
  id: string;
  badgeBn: string;
  titleBn: string;
  descriptionBn: string;
  bulletPointsBn: string[];
  iconName: 'Scale' | 'Landmark' | 'HeartHandshake' | 'Clock';
  imageUrl?: string;
  visible?: boolean;
}

export interface FeeWaiverCategoryItem {
  id: string;
  titleBn: string;
  badgeBn: string;
  discountPercent: number;
  eligibilityBn: string;
  requiredDocsBn: string;
  visible?: boolean;
}

export interface FeePaymentChannelItem {
  id: string;
  channelNameBn: string;
  badgeBn: string;
  accountDetailsBn: string;
  instructionsBn: string;
  iconName: 'Landmark' | 'Building2' | 'Smartphone';
  visible?: boolean;
}

export interface FeeDownloadableDoc {
  id: string;
  titleBn: string;
  subtitleBn: string;
  categoryBn: string;
  fileFormat: string;
  fileSizeBn: string;
  updatedDateBn: string;
  fileUrl?: string;
  templateType: 'fee_chart' | 'waiver_form' | 'payment_voucher';
  visible?: boolean;
}

export interface FeeFaqItem {
  id: string;
  questionBn: string;
  answerBn: string;
  visible?: boolean;
}

export interface FeesPortalConfig {
  isPublished?: boolean;
  onlinePaymentUrl?: string;
  onlinePaymentLabelBn?: string;
  academicYearBn: string;
  institutionCategoryBn: string;
  policyMemoTitleBn: string;
  policyAuthorityBn: string;
  paymentDeadlineDayBn: string;
  lateFeePolicyBn: string;
  bankNameBn: string;
  bankBranchBn: string;
  bankAccountTitleBn: string;
  bankAccountNoBn: string;
  accountsOfficerNameBn: string;
  accountsHelplineBn: string;
  officeHoursBn: string;
  heroSlides: FeesHeroSlide[];
  classFeeRows: ClassTuitionFeeRow[];
  sessionFeeHeads: SessionFeeHeadItem[];
  policyCards: FeePolicyHighlightCard[];
  waiverCategories: FeeWaiverCategoryItem[];
  paymentChannels: FeePaymentChannelItem[];
  downloadableDocs: FeeDownloadableDoc[];
  faqs: FeeFaqItem[];
}

export const DEFAULT_FEES_PORTAL_DATA: FeesPortalConfig = {
  isPublished: true,
  onlinePaymentUrl: '',
  onlinePaymentLabelBn: '',
  academicYearBn: '২০২৬',
  institutionCategoryBn: 'মফস্বল এমপিওভুক্ত মাধ্যমিক বিদ্যালয়',
  policyMemoTitleBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ফি নীতিমালা (মাউশি ও শিক্ষা মন্ত্রণালয়)',
  policyAuthorityBn:
    'শিক্ষা মন্ত্রণালয়ের মাধ্যমিক ও উচ্চ শিক্ষা বিভাগ প্রণীত "বেসরকারি শিক্ষা প্রতিষ্ঠান (স্কুল ও কলেজ) এর টিউশন ফি নীতিমালা" এবং উপজেলা টিউশন ফি নির্ধারণ কমিটি কর্তৃক অনুমোদিত।',
  paymentDeadlineDayBn: 'প্রতি মাসের ১৫ তারিখ',
  lateFeePolicyBn:
    'প্রতি মাসের ১ থেকে ১৫ তারিখের মধ্যে বিনা জরিমানায় মাসিক বেতন পরিশোধযোগ্য; অভিভাবকের যৌক্তিক আবেদনে বিলম্ব ফি ১০০% মওকুফযোগ্য।',
  bankNameBn: 'সোনালী ব্যাংক পিএলসি / অগ্রণী ব্যাংক পিএলসি',
  bankBranchBn: 'নাঙ্গলকোট শাখা, কুমিল্লা',
  bankAccountTitleBn: 'চৌকুড়ী উচ্চ বিদ্যালয় সাধারণ ও টিউশন তহবিল (General & Tuition Fund)',
  bankAccountNoBn: 'নির্ধারিত ব্যাংক ভাউচার / হিসাব শাখা হতে সংগৃহীত',
  accountsOfficerNameBn: 'অফিস সহকারী কাম হিসাব সহকারী (হিসাব শাখা)',
  accountsHelplineBn: '০১৮১৬-২৭৭৫১৩, ০১৭১৫-XXXXXX',
  officeHoursBn: 'রবিবার – বৃহস্পতিবার (সকাল ৯:০০টা হতে বিকাল ৪:০০টা)',

  heroSlides: [
    {
      id: 'fee-slide-1',
      badgeBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ফি নীতিমালা ২০২৬',
      titleBn: 'শ্রেণিভিত্তিক টিউশন ফি, সেশন চার্জ ও খাতওয়ারি স্বচ্ছ বিবরণী',
      subtitleBn:
        'শিক্ষা মন্ত্রণালয় ও মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি) নির্ধারিত মফস্বল এমপিওভুক্ত মাধ্যমিক বিদ্যালয়ের নীতিমালা অনুযায়ী প্রণীত শতভাগ স্বচ্ছ ফি কাঠামো।',
      highlightPillBn: 'নির্ধারিত খাতের বাইরে অতিরিক্ত কোনো ফি বা চাঁদা আদায় সম্পূর্ণ নিষিদ্ধ',
      imageUrl: CURATED_FEES_IMAGES[0].imageUrl,
      visible: true
    },
    {
      id: 'fee-slide-2',
      badgeBn: 'ব্যাংকিং চ্যানেল ও অফিশিয়াল মানি রিসিট',
      titleBn: 'তফসিলি ব্যাংক হিসাব ও ছাপানো রশিদের মাধ্যমে শতভাগ স্বচ্ছ লেনদেন',
      subtitleBn:
        'সরকারি নীতিমালা মোতাবেক শিক্ষার্থীদের সকল প্রকার টিউশন, সেশন ও পরীক্ষার ফি অফিশিয়াল মানি রিসিট বা ব্যাংক ভাউচারের মাধ্যমে গ্রহণ করা হয়।',
      highlightPillBn: 'প্রতি মাসের ১ হতে ১৫ তারিখের মধ্যে বিনা জরিমানায় বেতন পরিশোধের সুবিধা',
      imageUrl: CURATED_FEES_IMAGES[1].imageUrl,
      visible: true
    },
    {
      id: 'fee-slide-3',
      badgeBn: 'ফ্রি-স্টুডেন্টশিপ, দরিদ্র তহবিল ও উপবৃত্তি সুবিধা',
      titleBn: 'দরিদ্র, মেধাবী, এতিম ও বিশেষ চাহিদাসম্পন্ন শিক্ষার্থীদের বিশেষ ফি মওকুফ',
      subtitleBn:
        'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের সমন্বিত উপবৃত্তি (HSP) এবং বিদ্যালয়ের শিক্ষার্থী কল্যাণ তহবিল হতে অর্ধ-বেতন (৫০%) ও বিনা-বেতন (১০০%) সুবিধা।',
      highlightPillBn: 'অসচ্ছল পরিবারের মেধাবী শিক্ষার্থীদের জন্য বিশেষ ফ্রি-স্টুডেন্টশিপ কোটা',
      imageUrl: CURATED_FEES_IMAGES[2].imageUrl,
      visible: true
    }
  ],

  classFeeRows: [
    {
      id: 'fee-cls-6',
      classNameBn: '৬ষ্ঠ শ্রেণি',
      departmentBn: 'সাধারণ বিভাগ (নিম্ন মাধ্যমিক স্তর)',
      monthlyTuitionBn: '১৫০ টাকা',
      monthlyTuitionNum: 150,
      govMaxMonthlyBn: '১৫০ টাকা (মফস্বল সীমা)',
      sessionFeeBn: '৮০০ টাকা',
      sessionFeeNum: 800,
      admissionOrRenewalFeeBn: '২০০ টাকা',
      admissionOrRenewalFeeNum: 200,
      halfYearlyExamFeeBn: '২৫০ টাকা',
      halfYearlyExamFeeNum: 250,
      annualExamFeeBn: '২৫০ টাকা',
      annualExamFeeNum: 250,
      boardRegOrFormFeeBn: 'কুমিল্লা শিক্ষা বোর্ড নির্ধারিত ESIF রেজিস্ট্রেশন ফি',
      totalAtAdmissionBn: '১,১৫০ টাকা',
      totalAtAdmissionNum: 1150,
      remarksBn: 'নতুন ভর্তি + বার্ষিক সেশন ফি + জানুয়ারি মাসের বেতনসহ',
      visible: true
    },
    {
      id: 'fee-cls-7',
      classNameBn: '৭ম শ্রেণি',
      departmentBn: 'সাধারণ বিভাগ (নিম্ন মাধ্যমিক স্তর)',
      monthlyTuitionBn: '১৬০ টাকা',
      monthlyTuitionNum: 160,
      govMaxMonthlyBn: '১৬০ টাকা (মফস্বল সীমা)',
      sessionFeeBn: '৮০০ টাকা',
      sessionFeeNum: 800,
      admissionOrRenewalFeeBn: '২০০ টাকা',
      admissionOrRenewalFeeNum: 200,
      halfYearlyExamFeeBn: '২৫০ টাকা',
      halfYearlyExamFeeNum: 250,
      annualExamFeeBn: '২৫০ টাকা',
      annualExamFeeNum: 250,
      boardRegOrFormFeeBn: 'প্রযোজ্য নয় (পূর্ববর্তী রেজিস্ট্রেশন বহাল)',
      totalAtAdmissionBn: '১,১৬০ টাকা',
      totalAtAdmissionNum: 1160,
      remarksBn: 'বার্ষিক সেশন ফি + পুনঃভর্তি + জানুয়ারি মাসের বেতনসহ',
      visible: true
    },
    {
      id: 'fee-cls-8',
      classNameBn: '৮ম শ্রেণি',
      departmentBn: 'সাধারণ বিভাগ (নিম্ন মাধ্যমিক স্তর)',
      monthlyTuitionBn: '১৭০ টাকা',
      monthlyTuitionNum: 170,
      govMaxMonthlyBn: '১৭০ টাকা (মফস্বল সীমা)',
      sessionFeeBn: '৮০০ টাকা',
      sessionFeeNum: 800,
      admissionOrRenewalFeeBn: '২০০ টাকা',
      admissionOrRenewalFeeNum: 200,
      halfYearlyExamFeeBn: '৩০০ টাকা',
      halfYearlyExamFeeNum: 300,
      annualExamFeeBn: '৩০০ টাকা',
      annualExamFeeNum: 300,
      boardRegOrFormFeeBn: 'বোর্ড নির্ধারিত রেজিস্ট্রেশন নবায়ন ফি (প্রযোজ্য ক্ষেত্রে)',
      totalAtAdmissionBn: '১,১৭০ টাকা',
      totalAtAdmissionNum: 1170,
      remarksBn: 'বার্ষিক সেশন ফি + পুনঃভর্তি + জানুয়ারি মাসের বেতনসহ',
      visible: true
    },
    {
      id: 'fee-cls-9-sci',
      classNameBn: '৯ম শ্রেণি (বিজ্ঞান)',
      departmentBn: 'বিজ্ঞান বিভাগ (ব্যবহারিক বিজ্ঞানাগার ফিসহ)',
      monthlyTuitionBn: '২২০ টাকা',
      monthlyTuitionNum: 220,
      govMaxMonthlyBn: '২২০ টাকা (বিজ্ঞান ল্যাবসহ)',
      sessionFeeBn: '৯০০ টাকা',
      sessionFeeNum: 900,
      admissionOrRenewalFeeBn: '২৫০ টাকা',
      admissionOrRenewalFeeNum: 250,
      halfYearlyExamFeeBn: '৩৫০ টাকা',
      halfYearlyExamFeeNum: 350,
      annualExamFeeBn: '৩৫০ টাকা',
      annualExamFeeNum: 350,
      boardRegOrFormFeeBn: 'কুমিল্লা বোর্ড নির্ধারিত ৯ম শ্রেণি রেজিস্ট্রেশন ফি',
      totalAtAdmissionBn: '১,৩৭০ টাকা',
      totalAtAdmissionNum: 1370,
      remarksBn: 'পদার্থ, রসায়ন ও জীববিজ্ঞান ব্যবহারিক ল্যাব চার্জ অন্তর্ভুক্ত',
      visible: true
    },
    {
      id: 'fee-cls-9-hum-bus',
      classNameBn: '৯ম শ্রেণি (মানবিক ও ব্যবসায় শিক্ষা)',
      departmentBn: 'মানবিক ও ব্যবসায় শিক্ষা বিভাগ',
      monthlyTuitionBn: '২০০ টাকা',
      monthlyTuitionNum: 200,
      govMaxMonthlyBn: '২০০ টাকা (মফস্বল সীমা)',
      sessionFeeBn: '৮৫০ টাকা',
      sessionFeeNum: 850,
      admissionOrRenewalFeeBn: '২৫০ টাকা',
      admissionOrRenewalFeeNum: 250,
      halfYearlyExamFeeBn: '৩২০ টাকা',
      halfYearlyExamFeeNum: 320,
      annualExamFeeBn: '৩২০ টাকা',
      annualExamFeeNum: 320,
      boardRegOrFormFeeBn: 'কুমিল্লা বোর্ড নির্ধারিত ৯ম শ্রেণি রেজিস্ট্রেশন ফি',
      totalAtAdmissionBn: '১,৩০০ টাকা',
      totalAtAdmissionNum: 1300,
      remarksBn: 'বার্ষিক সেশন ফি + পুনঃভর্তি + জানুয়ারি মাসের বেতনসহ',
      visible: true
    },
    {
      id: 'fee-cls-10-sci',
      classNameBn: '১০ম শ্রেণি (বিজ্ঞান)',
      departmentBn: 'বিজ্ঞান বিভাগ (এসএসসি পরীক্ষার্থী ব্যাচ)',
      monthlyTuitionBn: '২২০ টাকা',
      monthlyTuitionNum: 220,
      govMaxMonthlyBn: '২২০ টাকা (বিজ্ঞান ল্যাবসহ)',
      sessionFeeBn: '৯০০ টাকা',
      sessionFeeNum: 900,
      admissionOrRenewalFeeBn: '২৫০ টাকা',
      admissionOrRenewalFeeNum: 250,
      halfYearlyExamFeeBn: '৩৫০ টাকা (প্রাক-নির্বাচনী)',
      halfYearlyExamFeeNum: 350,
      annualExamFeeBn: '৩৫০ টাকা (নির্বাচনী পরীক্ষা)',
      annualExamFeeNum: 350,
      boardRegOrFormFeeBn: 'বোর্ড নির্ধারিত এসএসসি ফরম পূরণ ফি (কেন্দ্র ও ব্যবহারিক ফিসহ)',
      totalAtAdmissionBn: '১,৩৭০ টাকা',
      totalAtAdmissionNum: 1370,
      remarksBn: 'এসএসসি ফরম পূরণে বোর্ড নির্ধারিত হারের অতিরিক্ত ফি আদায় নিষিদ্ধ',
      visible: true
    },
    {
      id: 'fee-cls-10-hum-bus',
      classNameBn: '১০ম শ্রেণি (মানবিক ও ব্যবসায় শিক্ষা)',
      departmentBn: 'মানবিক ও ব্যবসায় শিক্ষা বিভাগ (এসএসসি ব্যাচ)',
      monthlyTuitionBn: '২০০ টাকা',
      monthlyTuitionNum: 200,
      govMaxMonthlyBn: '২০০ টাকা (মফস্বল সীমা)',
      sessionFeeBn: '৮৫০ টাকা',
      sessionFeeNum: 850,
      admissionOrRenewalFeeBn: '২৫০ টাকা',
      admissionOrRenewalFeeNum: 250,
      halfYearlyExamFeeBn: '৩২০ টাকা (প্রাক-নির্বাচনী)',
      halfYearlyExamFeeNum: 320,
      annualExamFeeBn: '৩২০ টাকা (নির্বাচনী পরীক্ষা)',
      annualExamFeeNum: 320,
      boardRegOrFormFeeBn: 'বোর্ড নির্ধারিত এসএসসি ফরম পূরণ ফি (কেন্দ্র ফিসহ)',
      totalAtAdmissionBn: '১,৩০০ টাকা',
      totalAtAdmissionNum: 1300,
      remarksBn: 'বোর্ড প্রজ্ঞাপন অনুযায়ী এসএসসি ফরম পূরণ ফি রশিদ মূলে গৃহীত হয়',
      visible: true
    }
  ],

  sessionFeeHeads: [
    {
      id: 'sh-1',
      headNameBn: 'ভর্তি / পুনঃভর্তি ও একাডেমিক নথি ব্যবস্থাপনা',
      category: 'academic',
      govCapRateBn: '২০০ টাকা',
      govCapRateNum: 200,
      schoolRateBn: '১৫০ টাকা',
      schoolRateNum: 150,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'শিক্ষাবর্ষের শুরুতে শ্রেণি উত্তীর্ণ নথিভুক্তি, হাজিরা খাতা ও একাডেমিক রেকর্ড সংরক্ষণ।',
      iconName: 'BookOpen',
      visible: true
    },
    {
      id: 'sh-2',
      headNameBn: 'ডিজিটাল আইডি কার্ড, একাডেমিক ডায়েরি ও সিলেবাস',
      category: 'academic',
      govCapRateBn: '১২০ টাকা',
      govCapRateNum: 120,
      schoolRateBn: '১০০ টাকা',
      schoolRateNum: 100,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'ফিতা ও হোল্ডারসহ রঙিন স্টুডেন্ট আইডি কার্ড, বার্ষিক পাঠপরিকল্পনা ও একাডেমিক বর্ষপঞ্জি।',
      iconName: 'IdCard',
      visible: true
    },
    {
      id: 'sh-3',
      headNameBn: 'কেন্দ্রীয় গ্রন্থাগার ও পাঠকক্ষ উন্নয়ন (৩,৭০০+ বই)',
      category: 'lab_library',
      govCapRateBn: '৮০ টাকা',
      govCapRateNum: 80,
      schoolRateBn: '৬০ টাকা',
      schoolRateNum: 60,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'বিদ্যালয়ের ৩,৭০০+ বইয়ের গ্রন্থাগার কার্ড ইস্যু, নতুন রেফারেন্স বই ও পত্রিকা সংযোজন।',
      iconName: 'Library',
      visible: true
    },
    {
      id: 'sh-4',
      headNameBn: 'আইসিটি, মাল্টিমিডিয়া ক্লাসরুম ও কম্পিউটার রক্ষণাবেক্ষণ',
      category: 'lab_library',
      govCapRateBn: '১৫০ টাকা',
      govCapRateNum: 150,
      schoolRateBn: '১২০ টাকা',
      schoolRateNum: 120,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'মাল্টিমিডিয়া প্রজেক্টর, ইন্টারনেট সংযোগ, ওয়েবসাইট ও ডিজিটাল হাজিরা ব্যবস্থাপনা।',
      iconName: 'Laptop',
      visible: true
    },
    {
      id: 'sh-5',
      headNameBn: 'বিজ্ঞানাগার (পদার্থ, রসায়ন ও জীববিজ্ঞান ল্যাব উপকরণ)',
      category: 'lab_library',
      govCapRateBn: '১২০ টাকা',
      govCapRateNum: 120,
      schoolRateBn: '৮০ টাকা',
      schoolRateNum: 80,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'বিজ্ঞান ব্যবহারিক ক্লাসের রাসায়নিক দ্রব্য, কাঁচের যন্ত্রপাতি ও অনুবীক্ষণ যন্ত্র সংরক্ষণ।',
      iconName: 'FlaskConical',
      visible: true
    },
    {
      id: 'sh-6',
      headNameBn: 'বার্ষিক ক্রীড়া প্রতিযোগিতা ও শরীরচর্চা (৪১.৫ শতক মাঠ)',
      category: 'cocurricular',
      govCapRateBn: '১০০ টাকা',
      govCapRateNum: 100,
      schoolRateBn: '৮০ টাকা',
      schoolRateNum: 80,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'বার্ষিক ক্রীড়া প্রতিযোগিতা, আন্তঃস্কুল টুর্নামেন্ট এবং ফুটবল/ক্রিকেট/ভলিবল ক্রীড়া সামগ্রী।',
      iconName: 'Trophy',
      visible: true
    },
    {
      id: 'sh-7',
      headNameBn: 'সাহিত্য, সংস্কৃতি, দেয়ালিকা ও বার্ষিক ম্যাগাজিন',
      category: 'cocurricular',
      govCapRateBn: '৮০ টাকা',
      govCapRateNum: 80,
      schoolRateBn: '৫০ টাকা',
      schoolRateNum: 50,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'বিতর্ক প্রতিযোগিতা, রচনা ও চিত্রাঙ্কন, দেয়ালিকা প্রকাশ এবং সাংস্কৃতিক অনুষ্ঠান।',
      iconName: 'Sparkles',
      visible: true
    },
    {
      id: 'sh-8',
      headNameBn: 'বাংলাদেশ স্কাউটস, গার্লস গাইড ও রেড ক্রিসেন্ট কার্যক্রম',
      category: 'cocurricular',
      govCapRateBn: '৬০ টাকা',
      govCapRateNum: 60,
      schoolRateBn: '৪০ টাকা',
      schoolRateNum: 40,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'স্কাউট ও গার্লস গাইড দল পরিচালনা, ক্যাম্পুরি এবং মানবিক স্বেচ্ছাসেবী প্রশিক্ষণ।',
      iconName: 'Compass',
      visible: true
    },
    {
      id: 'sh-9',
      headNameBn: 'জাতীয় ও ধর্মীয় দিবস উদযাপন (নিজস্ব শহিদ মিনার প্রাঙ্গণ)',
      category: 'cocurricular',
      govCapRateBn: '৬০ টাকা',
      govCapRateNum: 60,
      schoolRateBn: '৪০ টাকা',
      schoolRateNum: 40,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: '২১শে ফেব্রুয়ারি, ২৬শে মার্চ, ১৬ই ডিসেম্বর, বার্ষিক মিলাদ ও ধর্মীয় অনুষ্ঠান উদযাপন।',
      iconName: 'Flag',
      visible: true
    },
    {
      id: 'sh-10',
      headNameBn: 'শিক্ষার্থী কল্যাণ ও দরিদ্র মেধাবী সহায়তা তহবিল',
      category: 'welfare',
      govCapRateBn: '৫০ টাকা',
      govCapRateNum: 50,
      schoolRateBn: '৪০ টাকা',
      schoolRateNum: 40,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'অসচ্ছল, এতিম ও দুর্যোগগ্রস্ত শিক্ষার্থীদের শিক্ষা উপকরণ ও জরুরি চিকিৎসা সহায়তা তহবিল।',
      iconName: 'HeartHandshake',
      visible: true
    },
    {
      id: 'sh-11',
      headNameBn: 'প্রাথমিক চিকিৎসা, বিশুদ্ধ পানীয় জল ও স্যানিটেশন (WASH)',
      category: 'welfare',
      govCapRateBn: '৬০ টাকা',
      govCapRateNum: 60,
      schoolRateBn: '৪০ টাকা',
      schoolRateNum: 40,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'ফার্স্ট এইড বক্স, আর্সেনিকমুক্ত নিরাপদ পানি, ছাত্রীদের হাইজিন কর্নার ও পরিচ্ছন্নতা।',
      iconName: 'ShieldCheck',
      visible: true
    }
  ],

  policyCards: [
    {
      id: 'fpol-1',
      badgeBn: 'ধারা ১: সরকারি ফি সীমা ও অনুমোদন',
      titleBn: 'মফস্বল এমপিওভুক্ত বিদ্যালয়ের অনুমোদিত টিউশন ও সেশন ফি কাঠামো',
      descriptionBn:
        'শিক্ষা মন্ত্রণালয়ের টিউশন ফি নীতিমালা অনুযায়ী মফস্বল এলাকার এমপিওভুক্ত মাধ্যমিক বিদ্যালয়ে নির্ধারিত খাতের বাইরে কোনো প্রকার অতিরিক্ত উন্নয়ন ফি বা চাঁদা আদায় সম্পূর্ণ নিষিদ্ধ।',
      bulletPointsBn: [
        'উপজেলা টিউশন ফি নির্ধারণ কমিটি ও পরিচালনা পর্ষদ কর্তৃক অনুমোদিত ফি তফসিল।',
        'বছরের শুরুতে শুধুমাত্র একবারই বার্ষিক সেশন চার্জ গ্রহণ করা হয়।',
        'বোর্ড রেজিস্ট্রেশন ও এসএসসি ফরম পূরণে শিক্ষা বোর্ডের নির্ধারিত হারই চূড়ান্ত।'
      ],
      iconName: 'Scale',
      imageUrl: CURATED_FEES_IMAGES[0].imageUrl,
      visible: true
    },
    {
      id: 'fpol-2',
      badgeBn: 'ধারা ২: ব্যাংকিং ও রশিদ বাধ্যবাধকতা',
      titleBn: 'তফসিলি ব্যাংক হিসাব ও অফিশিয়াল মানি রিসিটের মাধ্যমে লেনদেন',
      descriptionBn:
        'সরকারি আর্থিক বিধি মোতাবেক শিক্ষার্থীদের নিকট হতে আদায়কৃত সকল প্রকার ফি বিদ্যালয়ের নির্ধারিত ব্যাংক হিসাবে জমা হয় এবং প্রতিটি লেনদেনের বিপরীতে ছাপানো রশিদ প্রদান বাধ্যতামূলক।',
      bulletPointsBn: [
        'রশিদ ব্যতীত কোনো প্রকার নগদ অর্থ লেনদেন গ্রহণযোগ্য নয়।',
        'শিক্ষার্থীর বেতন কার্ডে (Fee Book) আদায়কারীর স্বাক্ষর ও সিল সংরক্ষণ।',
        'অভ্যন্তরীণ ও সরকারি অডিট টিম কর্তৃক বার্ষিক আয়-ব্যয় নিরীক্ষণ।'
      ],
      iconName: 'Landmark',
      imageUrl: CURATED_FEES_IMAGES[1].imageUrl,
      visible: true
    },
    {
      id: 'fpol-3',
      badgeBn: 'ধারা ৩: ফ্রি-স্টুডেন্টশিপ ও উপবৃত্তি',
      titleBn: 'দরিদ্র তহবিল, অর্ধ-বেতন, বিনা-বেতন ও সরকারি উপবৃত্তি (HSP)',
      descriptionBn:
        'অসচ্ছল ও মেধাবী শিক্ষার্থীদের ঝরে পড়া রোধে বিদ্যালয়ের দরিদ্র তহবিল হতে বিশেষ ফি মওকুফ এবং প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের উপবৃত্তি সুবিধা চালু রয়েছে।',
      bulletPointsBn: [
        'এতিম, প্রতিবন্ধী ও অতি দরিদ্র শিক্ষার্থীদের ১০০% পর্যন্ত টিউশন ফি মওকুফ।',
        'মেধাবী ও অসচ্ছল শিক্ষার্থীদের আবেদনের প্রেক্ষিতে ৫০% অর্ধ-বেতন সুবিধা।',
        'একই পিতা/মাতার একাধিক সন্তান অধ্যয়নরত থাকলে বিশেষ সহোদর ছাড়।'
      ],
      iconName: 'HeartHandshake',
      imageUrl: CURATED_FEES_IMAGES[2].imageUrl,
      visible: true
    },
    {
      id: 'fpol-4',
      badgeBn: 'ধারা ৪: পরিশোধ সময়সীমা ও মানবিক বিধি',
      titleBn: 'মাসিক বেতন পরিশোধের সময়সীমা ও বিলম্ব ফি মওকুফ নীতিমালা',
      descriptionBn:
        'প্রতি মাসের ১ থেকে ১৫ তারিখের মধ্যে বিনা জরিমানায় মাসিক টিউশন ফি পরিশোধ করা যায়। কোনো কারণে বিলম্ব হলে অভিভাবকের আবেদনে জরিমানা সম্পূর্ণ মওকুফ করা হয়।',
      bulletPointsBn: [
        'ফি বকেয়া থাকার কারণে কোনো শিক্ষার্থীকে ক্লাস বা পরীক্ষা থেকে বঞ্চিত করা হয় না।',
        'অর্ধবার্ষিক ও বার্ষিক পরীক্ষার পূর্বে বকেয়া বেতন সমন্বয়ের মানবিক সুযোগ।',
        'কিস্তিতে সেশন ফি পরিশোধের জন্য প্রধান শিক্ষকের বিশেষ অনুমোদন সুবিধা।'
      ],
      iconName: 'Clock',
      imageUrl: CURATED_FEES_IMAGES[3].imageUrl,
      visible: true
    }
  ],

  waiverCategories: [
    {
      id: 'waiver-regular',
      titleBn: 'সাধারণ শিক্ষার্থী (নিয়মিত হার)',
      badgeBn: 'নিয়মিত ফি',
      discountPercent: 0,
      eligibilityBn: 'সকল শ্রেণির সাধারণ শিক্ষার্থীদের জন্য সরকারি নীতিমালা অনুযায়ী নির্ধারিত নিয়মিত মাসিক টিউশন ফি।',
      requiredDocsBn: 'ভর্তি রশিদ ও শিক্ষার্থী আইডি কার্ড / বেতন বই',
      visible: true
    },
    {
      id: 'waiver-half-free',
      titleBn: 'দরিদ্র ও মেধাবী কোটা (অর্ধ-বেতন / Half-Free)',
      badgeBn: '৫০% বেতন মওকুফ',
      discountPercent: 50,
      eligibilityBn: 'অসচ্ছল পরিবারের মেধাবী শিক্ষার্থী যাদের শ্রেণি উপস্থিতি ন্যূনতম ৮০% এবং পূর্ববর্তী পরীক্ষায় সন্তোষজনক ফলাফল রয়েছে।',
      requiredDocsBn: 'প্রধান শিক্ষক বরাবর আবেদন, পূর্ববর্তী ফলাফল ও ইউপি চেয়ারম্যান/মেম্বার প্রত্যয়ন',
      visible: true
    },
    {
      id: 'waiver-full-free',
      titleBn: 'এতিম, বিশেষ চাহিদাসম্পন্ন ও অতি দরিদ্র (Full-Free)',
      badgeBn: '১০০% বিনা-বেতন',
      discountPercent: 100,
      eligibilityBn: 'পিতৃহীন/এতিম, বিশেষ চাহিদাসম্পন্ন (প্রতিবন্ধী) এবং চরম আর্থিক সংকটাপন্ন পরিবারের শিক্ষার্থীদের জন্য শতভাগ টিউশন ফি মওকুফ।',
      requiredDocsBn: 'সমাজসেবা সনদ / মৃত্যু সনদ বা বিশেষ চাহিদা সনদ ও নির্ধারিত ফরমে আবেদন',
      visible: true
    },
    {
      id: 'waiver-sibling',
      titleBn: 'সহোদর / ভাই-বোন অধ্যয়ন কোটা (Sibling Waiver)',
      badgeBn: '২৫% বিশেষ ছাড়',
      discountPercent: 25,
      eligibilityBn: 'একই পিতা-মাতার দুই বা ততোধিক সন্তান অত্র বিদ্যালয়ে একযোগে অধ্যয়নরত থাকলে দ্বিতীয় ও পরবর্তী সন্তানের মাসিক বেতনে বিশেষ ছাড়।',
      requiredDocsBn: 'উভয় শিক্ষার্থীর আইডি কার্ড/বেতন রশিদের কপি ও অভিভাবকের এনআইডি',
      visible: true
    }
  ],

  paymentChannels: [
    {
      id: 'pay-bank',
      channelNameBn: 'নির্ধারিত ব্যাংক কাউন্টার ও ভাউচার পেমেন্ট',
      badgeBn: 'ব্যাংকিং চ্যানেল',
      accountDetailsBn: 'সোনালী ব্যাংক পিএলসি / অগ্রণী ব্যাংক পিএলসি, নাঙ্গলকোট শাখা, কুমিল্লা',
      instructionsBn:
        'ওয়েবসাইট বা অফিস কক্ষ থেকে ৩ কপি বিশিষ্ট ব্যাংক জমা ভাউচার সংগ্রহ করে ব্যাংকে ফি জমা দিন এবং বিদ্যালয় কপিটি হিসাব শাখায় প্রদর্শন করুন।',
      iconName: 'Landmark',
      visible: true
    },
    {
      id: 'pay-counter',
      channelNameBn: 'বিদ্যালয় হিসাব শাখা (অফিশিয়াল মানি রিসিট)',
      badgeBn: 'সরাসরি রশিদ কাউন্টার',
      accountDetailsBn: 'প্রশাসনিক ভবন (নিচতলা), হিসাব রক্ষণ কক্ষ, চৌকুড়ী উচ্চ বিদ্যালয়',
      instructionsBn:
        'রবিবার থেকে বৃহস্পতিবার (সকাল ৯:০০টা – বিকাল ৪:০০টা) সরাসরি হিসাব শাখায় ফি জমা দিয়ে তাৎক্ষণিক সিল ও স্বাক্ষরযুক্ত ছাপানো রশিদ ও বেতন কার্ডে এন্ট্রি বুঝে নিন।',
      iconName: 'Building2',
      visible: true
    },
    {
      id: 'pay-mfs',
      channelNameBn: 'মোবাইল ব্যাংকিং (বিকাশ / নগদ) ও উপবৃত্তি হিসাব',
      badgeBn: 'ডিজিটাল পেমেন্ট ও HSP',
      accountDetailsBn: 'বোর্ড রেজিস্ট্রেশন ও অনলাইন ফরম ফি (সোনালী ই-সেবা / অনুমোদিত গেটওয়ে)',
      instructionsBn:
        'বোর্ড রেজিস্ট্রেশন ও পাবলিক পরীক্ষার ফি সোনালী সেবা বা অনুমোদিত মোবাইল ব্যাংকিংয়ের মাধ্যমে পরিশোধ করে ট্রানজেকশন স্লিপ অফিসে জমা দিন।',
      iconName: 'Smartphone',
      visible: true
    }
  ],

  downloadableDocs: [
    {
      id: 'fdoc-1',
      titleBn: 'শ্রেণিভিত্তিক অনুমোদিত টিউশন ও সেশন ফি চার্ট ২০২৬',
      subtitleBn:
        '৬ষ্ঠ থেকে ১০ম শ্রেণি পর্যন্ত মাসিক বেতন, সেশন ফি-এর ১১টি খাত এবং পরীক্ষার ফি-এর পূর্ণাঙ্গ সরকারি অনুমোদিত তালিকা।',
      categoryBn: 'অফিশিয়াল ফি তফসিল',
      fileFormat: 'PDF / A4 Print',
      fileSizeBn: '১ পৃষ্ঠা',
      updatedDateBn: 'জানুয়ারি ২০২৬',
      fileUrl: '',
      templateType: 'fee_chart',
      visible: true
    },
    {
      id: 'fdoc-2',
      titleBn: 'অর্ধ-বেতন (Half-Free) ও বিনা-বেতন (Full-Free) আবেদন ফরম',
      subtitleBn:
        'দরিদ্র ও মেধাবী তহবিল হতে মাসিক টিউশন ফি মওকুফ বা আর্থিক সহায়তার জন্য প্রধান শিক্ষক বরাবর নির্ধারিত আবেদন ফরম।',
      categoryBn: 'বৃত্তি ও ওয়েভার ফরম',
      fileFormat: 'PDF / A4 Print',
      fileSizeBn: '১ পৃষ্ঠা',
      updatedDateBn: 'জানুয়ারি ২০২৬',
      fileUrl: '',
      templateType: 'waiver_form',
      visible: true
    },
    {
      id: 'fdoc-3',
      titleBn: 'শিক্ষার্থী টিউশন ও সেশন ফি জমা ভাউচার (ডুয়াল কপি)',
      subtitleBn:
        'ব্যাংক ও বিদ্যালয়ের হিসাব শাখায় টিউশন, সেশন ও পরীক্ষার ফি জমা দেওয়ার অফিশিয়াল প্রিন্ট-রেডি ডুয়াল কপি ভাউচার।',
      categoryBn: 'পেমেন্ট ভাউচার',
      fileFormat: 'PDF / A4 Print',
      fileSizeBn: '১ পৃষ্ঠা',
      updatedDateBn: 'জানুয়ারি ২০২৬',
      fileUrl: '',
      templateType: 'payment_voucher',
      visible: true
    }
  ],

  faqs: [
    {
      id: 'ffaq-1',
      questionBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ফি নীতিমালা অনুযায়ী চৌকুড়ী উচ্চ বিদ্যালয় কোন ক্যাটাগরির অন্তর্ভুক্ত?',
      answerBn:
        'শিক্ষা মন্ত্রণালয়ের মাধ্যমিক ও উচ্চ শিক্ষা বিভাগ প্রণীত টিউশন ফি নীতিমালা অনুযায়ী চৌকুড়ী উচ্চ বিদ্যালয় "মফস্বল এলাকার এমপিওভুক্ত মাধ্যমিক বিদ্যালয়" ক্যাটাগরির অন্তর্ভুক্ত এবং এই তফসিলের নির্ধারিত হার অনুযায়ীই সকল ফি পরিচালিত হয়।',
      visible: true
    },
    {
      id: 'ffaq-2',
      questionBn: 'বার্ষিক সেশন ফি কি বছরে একাধিকবার দিতে হয়?',
      answerBn:
        'না। সরকারি নীতিমালা অনুযায়ী বার্ষিক সেশন ফি শিক্ষাবর্ষের শুরুতে (নতুন ভর্তি বা পরবর্তী শ্রেণিতে উত্তীর্ণ হয়ে পুনঃভর্তির সময়) বছরে শুধুমাত্র একবারই আদায় করা হয়।',
      visible: true
    },
    {
      id: 'ffaq-3',
      questionBn: 'দরিদ্র, মেধাবী বা এতিম শিক্ষার্থীদের জন্য বেতন মওকুফের আবেদন কীভাবে করতে হবে?',
      answerBn:
        'এই পেইজের "ফ্রি-স্টুডেন্টশিপ ও উপবৃত্তি" সেকশন থেকে "ফ্রি-স্টুডেন্টশিপ আবেদন ফরম" প্রিন্ট করে প্রয়োজনীয় তথ্য ও প্রত্যয়নপত্রসহ শ্রেণি শিক্ষকের মাধ্যমে প্রধান শিক্ষক বরাবর জমা দিলে যাচাই-বাছাই সাপেক্ষে ৫০% থেকে ১০০% পর্যন্ত বেতন মওকুফ করা হয়।',
      visible: true
    },
    {
      id: 'ffaq-4',
      questionBn: 'মাসিক বেতন পরিশোধের শেষ তারিখ কবে এবং বিলম্ব ফি মওকুফ হয় কি?',
      answerBn:
        'প্রতি মাসের ১ থেকে ১৫ তারিখের মধ্যে বিনা জরিমানায় মাসিক বেতন পরিশোধ করা যায়। কোনো অভিভাবকের যৌক্তিক অসুবিধার কারণে বিলম্ব হলে প্রধান শিক্ষক বরাবর আবেদনের প্রেক্ষিতে বিলম্ব ফি শতভাগ মওকুফ করা হয়।',
      visible: true
    },
    {
      id: 'ffaq-5',
      questionBn: 'সরকারি সমন্বিত উপবৃত্তি (HSP) প্রাপ্ত শিক্ষার্থীদের টিউশন ফি কীভাবে সমন্বয় হয়?',
      answerBn:
        'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের আওতায় উপবৃত্তিপ্রাপ্ত শিক্ষার্থীদের টিউশন ফি সরকারি নির্দেশিকা অনুযায়ী বিদ্যালয়ের নির্ধারিত ব্যাংক হিসাবে জমা হয় এবং উপবৃত্তির ভাতা সরাসরি অভিভাবকের সচল মোবাইল ব্যাংকিং বা ব্যাংক হিসাবে প্রেরিত হয়।',
      visible: true
    }
  ]
};
