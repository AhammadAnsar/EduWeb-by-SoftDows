import { PageRoute } from '../types/school';

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const createAcademicSceneSvg = (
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
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="60%" stop-color="${c2}" />
      <stop offset="100%" stop-color="#021712" />
    </linearGradient>
    <radialGradient id="glow" cx="75%" cy="25%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28" />
      <stop offset="70%" stop-color="${c1}" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#ffffff" stroke-width="0.6" stroke-opacity="0.08" />
      <circle cx="24" cy="24" r="1.5" fill="${accent}" fill-opacity="0.2" />
    </pattern>
  </defs>
  <rect width="1200" height="600" fill="url(#bg)" />
  <rect width="1200" height="600" fill="url(#glow)" />
  <rect width="1200" height="600" fill="url(#grid)" />

  <!-- Architectural / Academic Geometric Illustration -->
  <g transform="translate(680, 95)" opacity="0.92">
    <rect x="0" y="30" width="440" height="310" rx="18" fill="#ffffff" fill-opacity="0.07" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.5" />
    <rect x="28" y="60" width="175" height="115" rx="10" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.2" />
    <rect x="225" y="60" width="185" height="50" rx="8" fill="#ffffff" fill-opacity="0.12" />
    <rect x="225" y="125" width="140" height="50" rx="8" fill="#ffffff" fill-opacity="0.09" />
    <rect x="28" y="195" width="382" height="110" rx="12" fill="#0f172a" fill-opacity="0.45" stroke="#ffffff" stroke-opacity="0.14" />
    <circle cx="85" cy="250" r="26" fill="${accent}" fill-opacity="0.85" />
    <path d="M75 250 L83 258 L98 242" fill="none" stroke="#022c22" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="132" y="232" width="190" height="14" rx="7" fill="#ffffff" fill-opacity="0.7" />
    <rect x="132" y="256" width="130" height="10" rx="5" fill="${accent}" fill-opacity="0.6" />
  </g>

  <!-- Subtle Bottom Wave -->
  <path d="M0 490 Q 420 450 840 485 T 1200 475 L 1200 600 L 0 600 Z" fill="#02130e" fill-opacity="0.75" />
  <rect x="70" y="515" width="340" height="36" rx="8" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-opacity="0.45" />
  <text x="240" y="539" font-family="'Noto Sans Bengali', sans-serif" font-size="15" font-weight="bold" fill="${accent}" text-anchor="middle">${badge}</text>
</svg>
`);

export interface CuratedAcademicImagePreset {
  id: string;
  labelBn: string;
  categoryBn: string;
  imageUrl: string;
}

export const CURATED_ACADEMIC_IMAGES: CuratedAcademicImagePreset[] = [
  {
    id: 'preset-smart-classroom',
    labelBn: 'মাল্টিমিডিয়া স্মার্ট ক্লাসরুম ও পাঠদান',
    categoryBn: 'ক্লাসরুম',
    imageUrl: createAcademicSceneSvg(
      'মাল্টিমিডিয়া ও ডিজিটাল শ্রেণিকক্ষ',
      'প্রজেক্টর ও অ্যানিমেশনের মাধ্যমে আধুনিক পাঠদান',
      'স্মার্ট ক্লাসরুম · এনসিটিবি কারিকুলাম',
      '#004D38',
      '#064e3b',
      '#fbbf24'
    )
  },
  {
    id: 'preset-science-lab',
    labelBn: 'আধুনিক বিজ্ঞানাগার ও ব্যবহারিক পরীক্ষণ',
    categoryBn: 'ল্যাবরেটরি',
    imageUrl: createAcademicSceneSvg(
      'পদার্থ, রসায়ন ও জীববিজ্ঞান গবেষণাগার',
      'হাতে-কলমে বৈজ্ঞানিক পরীক্ষণ ও অনুসন্ধানমূলক শিক্ষা',
      'বিজ্ঞানাগার · ব্যবহারিক ক্লাস',
      '#0f4c5c',
      '#083344',
      '#38bdf8'
    )
  },
  {
    id: 'preset-ict-computer-lab',
    labelBn: 'শেখ রাসেল ডিজিটাল আইসিটি ও কম্পিউটার ল্যাব',
    categoryBn: 'আইসিটি ল্যাব',
    imageUrl: createAcademicSceneSvg(
      'তথ্য ও যোগাযোগ প্রযুক্তি (ICT) ল্যাব',
      'প্রোগ্রামিং, স্প্রেডশিট ও ডিজিটাল সাক্ষরতা অনুশীলন',
      'ডিজিটাল প্রযুক্তি ল্যাব',
      '#1e1b4b',
      '#1e3a8a',
      '#a78bfa'
    )
  },
  {
    id: 'preset-central-library',
    labelBn: 'সমৃদ্ধ কেন্দ্রীয় গ্রন্থাগার ও পাঠচক্র',
    categoryBn: 'গ্রন্থাগার',
    imageUrl: createAcademicSceneSvg(
      'কেন্দ্রীয় গ্রন্থাগার ও বিশ্বসাহিত্য পাঠচক্র',
      '৩,৭০০+ পাঠ্যবই, রেফারেন্স গ্রন্থ ও সৃজনশীল সাহিত্য ভান্ডার',
      'কেন্দ্রীয় গ্রন্থাগার · জ্ঞানচর্চা',
      '#3f2e21',
      '#451a03',
      '#f59e0b'
    )
  },
  {
    id: 'preset-exam-evaluation',
    labelBn: 'শৃঙ্খলাপূর্ণ পরীক্ষা কেন্দ্র ও মূল্যায়ন ব্যবস্থা',
    categoryBn: 'পরীক্ষা ও ফলাফল',
    imageUrl: createAcademicSceneSvg(
      'সিসিটিভি আওতাভুক্ত পরীক্ষা হল ও মূল্যায়ন',
      'স্বচ্ছ, নকলমুক্ত ও মানসম্মত সামষ্টিক মূল্যায়ন পরিবেশ',
      'পরীক্ষা ও মূল্যায়ন · কুমিল্লা বোর্ড',
      '#134e4a',
      '#0f172a',
      '#34d399'
    )
  },
  {
    id: 'preset-cocurricular-assembly',
    labelBn: 'প্রাত্যহিক সমাবেশ, স্কাউটিং ও সহশিক্ষা কার্যক্রম',
    categoryBn: 'সহশিক্ষা ও শৃঙ্খলা',
    imageUrl: createAcademicSceneSvg(
      'প্রাত্যহিক সমাবেশ ও সহশিক্ষা অঙ্গন',
      'জাতীয় সংগীত, শপথ পাঠ, স্কাউটিং ও নেতৃত্বের বিকাশ',
      'শৃঙ্খলা ও নৈতিক শিক্ষা',
      '#065f46',
      '#1e293b',
      '#fde047'
    )
  }
];

export interface AcademicHeroSlide {
  id: string;
  titleBn: string;
  subtitleBn: string;
  badgeBn: string;
  imageUrl: string;
  ctaLabelBn: string;
  ctaRoute: PageRoute;
}

export interface AcademicStatMetric {
  id: string;
  labelBn: string;
  valueBn: string;
  subtextBn: string;
}

export interface AcademicPillarItem {
  id: string;
  badgeBn: string;
  titleBn: string;
  descriptionBn: string;
  imageUrl?: string;
}

export interface DailyWorkflowStep {
  id: string;
  timeBn: string;
  titleBn: string;
  descriptionBn: string;
}

export interface AcademicOverviewConfig {
  badgeBn: string;
  headlineBn: string;
  descriptionBn: string;
  boardNameBn: string;
  mediumBn: string;
  levelSpanBn: string;
  classHoursBn: string;
  weeklyDaysBn: string;
  headmasterQuoteBn: string;
  bannerImageUrl: string;
}

export interface AcademicSubPageMeta {
  id: string;
  sl: number;
  route: PageRoute;
  titleBn: string;
  titleEn: string;
  badgeBn: string;
  shortDescBn: string;
  iconName: string;
  accentColor: string;
  category: 'curriculum' | 'schedule' | 'evaluation' | 'resources';
  bannerImageUrl?: string;
}

export interface ClassDepartmentItem {
  id: string;
  gradeBn: string;
  gradeEn: string;
  levelBn: 'নিম্ন মাধ্যমিক স্তর' | 'মাধ্যমিক স্তর';
  sectionBn: string;
  groupsBn: string[];
  classTeacherBn: string;
  roomNoBn: string;
  seatCapacityBn: string;
  enrolledBn: string;
  shiftBn: string;
  keyFocusBn: string;
  imageUrl?: string;
}

export interface SecondaryDepartmentCard {
  id: string;
  titleBn: string;
  descriptionBn: string;
  coreSubjectsBn: string;
  theme: 'emerald' | 'amber' | 'sky';
}

export interface SubjectCurriculumItem {
  id?: string;
  codeBn: string;
  nameBn: string;
  nameEn: string;
  category: 'compulsory' | 'science' | 'humanities' | 'business' | 'optional';
  gradesBn: string;
  marksBn: string;
  practicalBn: string;
  weeklyPeriodsBn: string;
}

export interface SyllabusModuleItem {
  id: string;
  gradeBn: string;
  subjectBn: string;
  subjectCodeBn: string;
  halfYearlyChaptersBn: string;
  annualChaptersBn: string;
  markDistributionBn: string;
  updatedAtBn: string;
}

export interface BellScheduleSlot {
  id: string;
  labelBn: string;
  timeBn: string;
  variant?: 'assembly' | 'period' | 'break';
}

export interface WeeklyRoutineRow {
  id?: string;
  gradeBn: string;
  dayBn: string;
  p1: string;
  p2: string;
  p3: string;
  p4: string;
  p5: string;
  p6: string;
  p7: string;
}

export interface ExamRoutineEntry {
  id: string;
  examTerm: 'half_yearly' | 'annual' | 'test';
  dateBn: string;
  dayBn: string;
  timeBn: string;
  juniorSubjectsBn: string;
  seniorSubjectsBn: string;
  roomInstructionBn: string;
}

export interface AssessmentRuleItem {
  id: string;
  titleBn: string;
  badgeBn: string;
  descriptionBn: string;
}

export interface GradingScaleRow {
  id?: string;
  rangeBn: string;
  letterGrade: string;
  gpaBn: string;
  remarksBn: string;
}

export interface LearningResourceEntry {
  id: string;
  titleBn: string;
  gradeBn: string;
  categoryBn: 'এনসিটিবি পাঠ্যবই' | 'মাল্টিমিডিয়া লেকচার নোট' | 'বিজ্ঞানাগার ম্যানুয়াল' | 'মডেল প্রশ্ন ব্যাংক';
  subjectBn: string;
  format: string;
  externalUrl: string;
  descriptionBn: string;
  imageUrl?: string;
}

export interface AcademicUniformPolicyConfig {
  boysBadgeBn: string;
  boysTitleBn: string;
  boysRulesBn: string[];
  boysImageUrl?: string;
  girlsBadgeBn: string;
  girlsTitleBn: string;
  girlsRulesBn: string[];
  girlsImageUrl?: string;
}

export interface AcademicPolicyRuleCard {
  id: string;
  titleBn: string;
  descriptionBn: string;
}

export interface AcademicDocumentEntry {
  id: string;
  titleBn: string;
  titleEn: string;
  categoryBn: 'ভর্তি ও রেজিস্ট্রেশন' | 'পরীক্ষা ও রুটিন' | 'সিলেবাস ও বুকলিস্ট' | 'সনদ ও আবেদন ফরম';
  fileCodeBn: string;
  updatedDateBn: string;
  summaryBn: string;
  printableBodyBn: string[];
}

export interface AcademicCalendarSummary {
  workingDaysBn: string;
  holidaysBn: string;
  examDaysBn: string;
  eventsCountBn: string;
}

export interface AcademicPortalConfig {
  heroSlides: AcademicHeroSlide[];
  overview: AcademicOverviewConfig;
  pillars: AcademicPillarItem[];
  dailyWorkflow: DailyWorkflowStep[];
  subpages: AcademicSubPageMeta[];
  classDepartments: ClassDepartmentItem[];
  classes?: ClassDepartmentItem[];
  secondaryDepartments: SecondaryDepartmentCard[];
  curriculumSubjects: SubjectCurriculumItem[];
  syllabusItems: SyllabusModuleItem[];
  syllabuses?: SyllabusModuleItem[];
  bellSchedule: BellScheduleSlot[];
  classRoutines: WeeklyRoutineRow[];
  routines?: WeeklyRoutineRow[];
  examTermLabels: {
    half_yearly: string;
    annual: string;
    test: string;
  };
  examRoutines: ExamRoutineEntry[];
  calendarSummary: AcademicCalendarSummary;
  assessmentHeadlineBn: string;
  assessmentIntroBn: string;
  assessmentRules: AssessmentRuleItem[];
  gradingScale: GradingScaleRow[];
  learningResources: LearningResourceEntry[];
  resources?: LearningResourceEntry[];
  uniformPolicy: AcademicUniformPolicyConfig;
  disciplinePolicies: AcademicPolicyRuleCard[];
  academicDocuments: AcademicDocumentEntry[];
  documents?: AcademicDocumentEntry[];
}

export const ACADEMIC_SUBPAGES: AcademicSubPageMeta[] = [
  {
    id: 'overview',
    sl: 1,
    route: '/academic/overview/',
    titleBn: 'একাডেমিক পরিচিতি',
    titleEn: 'Academic Overview',
    badgeBn: 'শিক্ষাদর্শন ও কাঠামো',
    shortDescBn: 'বিদ্যালয়ের শিক্ষাদর্শন, শিখন পরিবেশ, একাডেমিক লক্ষ্যমাত্রা এবং পাঠদান পদ্ধতির সামগ্রিক চিত্র।',
    iconName: 'Compass',
    accentColor: '#006A4E',
    category: 'curriculum',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  },
  {
    id: 'classes',
    sl: 2,
    route: '/academic/classes/',
    titleBn: 'শ্রেণি ও বিভাগ',
    titleEn: 'Classes & Departments',
    badgeBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    shortDescBn: 'নিম্ন মাধ্যমিক ও মাধ্যমিক স্তরের শ্রেণিবিন্যাস, বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের বিবরণী।',
    iconName: 'Layers',
    accentColor: '#0284c7',
    category: 'curriculum',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  },
  {
    id: 'curriculum',
    sl: 3,
    route: '/academic/curriculum/',
    titleBn: 'বিষয় ও শিক্ষাক্রম',
    titleEn: 'Subjects & Curriculum',
    badgeBn: 'এনসিটিবি শিক্ষাক্রম',
    shortDescBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত আবশ্যিক, বিভাগীয় ও ঐচ্ছিক বিষয়ের কাঠামো।',
    iconName: 'BookOpen',
    accentColor: '#7c3aed',
    category: 'curriculum',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[3].imageUrl
  },
  {
    id: 'syllabus',
    sl: 4,
    route: '/academic/syllabus/',
    titleBn: 'সিলেবাস',
    titleEn: 'Syllabus',
    badgeBn: 'পাঠ্যসূচি ও অধ্যায় বিভাজন',
    shortDescBn: 'ষষ্ঠ থেকে দশম শ্রেণির অর্ধবার্ষিক, বার্ষিক ও নির্বাচনী পরীক্ষার অধ্যায়ভিত্তিক পূর্ণাঙ্গ পাঠ্যসূচি।',
    iconName: 'FileText',
    accentColor: '#d97706',
    category: 'curriculum',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[3].imageUrl
  },
  {
    id: 'routine',
    sl: 5,
    route: '/academic/routine/',
    titleBn: 'ক্লাস রুটিন',
    titleEn: 'Class Routine',
    badgeBn: 'দৈনিক ঘণ্টা ও সময়সূচি',
    shortDescBn: 'রবিবার থেকে বৃহস্পতিবার শ্রেণি ও পিরিয়ডভিত্তিক সাপ্তাহিক পাঠদান রুটিন ও বিষয় শিক্ষক তালিকা।',
    iconName: 'Clock',
    accentColor: '#059669',
    category: 'schedule',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[5].imageUrl
  },
  {
    id: 'exam-routine',
    sl: 6,
    route: '/academic/exam-routine/',
    titleBn: 'পরীক্ষার সময়সূচি',
    titleEn: 'Exam Routine',
    badgeBn: 'অর্ধবার্ষিক ও বার্ষিক পরীক্ষা',
    shortDescBn: 'অভ্যন্তরীণ ও পাবলিক পরীক্ষার তারিখ, বিষয় কোড, সময় এবং পরীক্ষার্থীদের কক্ষ নির্দেশনা।',
    iconName: 'CalendarCheck',
    accentColor: '#dc2626',
    category: 'schedule',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[4].imageUrl
  },
  {
    id: 'calendar',
    sl: 7,
    route: '/academic/calendar/',
    titleBn: 'একাডেমিক ক্যালেন্ডার',
    titleEn: 'Academic Calendar',
    badgeBn: 'বার্ষিক শিক্ষা বর্ষপঞ্জি',
    shortDescBn: 'শিক্ষাবর্ষের মোট কর্মদিবস, পরীক্ষা, জাতীয় দিবস এবং সরকারি ছুটির মাসভিত্তিক বর্ষপঞ্জি।',
    iconName: 'CalendarDays',
    accentColor: '#0d9488',
    category: 'schedule',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[5].imageUrl
  },
  {
    id: 'assessment',
    sl: 8,
    route: '/academic/assessment/',
    titleBn: 'পরীক্ষা ও মূল্যায়ন',
    titleEn: 'Assessment',
    badgeBn: 'গ্রেডিং ও মূল্যায়ন পদ্ধতি',
    shortDescBn: 'ধারাবাহিক ও সামষ্টিক মূল্যায়ন কাঠামো, নম্বর বণ্টন, ব্যবহারিক পরীক্ষা ও গ্রেডিং পয়েন্ট মানদণ্ড।',
    iconName: 'ClipboardCheck',
    accentColor: '#4f46e5',
    category: 'evaluation',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[4].imageUrl
  },
  {
    id: 'results',
    sl: 9,
    route: '/academic/results/',
    titleBn: 'পরীক্ষার ফলাফল',
    titleEn: 'Results',
    badgeBn: 'বোর্ড ও অভ্যন্তরীণ ফলাফল',
    shortDescBn: 'এসএসসি বোর্ড পরীক্ষার ফলাফল পরিসংখ্যান, জিপিএ-৫ অর্জনকারী এবং বিদ্যালয়ের অভ্যন্তরীণ ফলাফল আর্কাইভ।',
    iconName: 'Award',
    accentColor: '#b45309',
    category: 'evaluation',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[4].imageUrl
  },
  {
    id: 'resources',
    sl: 10,
    route: '/academic/resources/',
    titleBn: 'পাঠ্যপুস্তক ও শিক্ষা উপকরণ',
    titleEn: 'Learning Resources',
    badgeBn: 'ই-বুক ও ডিজিটাল উপকরণ',
    shortDescBn: 'এনসিটিবি পাঠ্যপুস্তক পিডিএফ, মাল্টিমিডিয়া ক্লাস নোট, বিজ্ঞানাগার নির্দেশিকা ও সহায়ক শিক্ষা উপকরণ।',
    iconName: 'Library',
    accentColor: '#0369a1',
    category: 'resources',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[1].imageUrl
  },
  {
    id: 'policies',
    sl: 11,
    route: '/academic/policies/',
    titleBn: 'একাডেমিক নীতিমালা',
    titleEn: 'Academic Policies',
    badgeBn: 'শৃঙ্খলা, পোশাক ও আচরণবিধি',
    shortDescBn: 'শিক্ষার্থীদের ক্লাসে উপস্থিতি, নির্ধারিত পোশাকবিধি (ইউনিফর্ম), আচরণবিধি ও অভিভাবক নির্দেশনা।',
    iconName: 'ShieldCheck',
    accentColor: '#15803d',
    category: 'resources',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[5].imageUrl
  },
  {
    id: 'documents',
    sl: 12,
    route: '/academic/documents/',
    titleBn: 'একাডেমিক ডকুমেন্ট',
    titleEn: 'Downloads & Documents',
    badgeBn: 'ফরম ও অফিশিয়াল ডাউনলোড',
    shortDescBn: 'ভর্তি ফরম, প্রবেশপত্র, প্রশংসাপত্রের আবেদন, সিলেবাস ও রুটিন পিডিএফ ডাউনলোড সেন্টার।',
    iconName: 'FolderDown',
    accentColor: '#334155',
    category: 'resources',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[2].imageUrl
  }
];

export const CLASS_DEPARTMENTS_DATA: ClassDepartmentItem[] = [
  {
    id: 'cls-6',
    gradeBn: 'ষষ্ঠ শ্রেণি',
    gradeEn: 'Class VI',
    levelBn: 'নিম্ন মাধ্যমিক স্তর',
    sectionBn: 'ক শাখা (প্রাতঃ ও দিবা সমন্বিত)',
    groupsBn: ['সাধারণ (সমন্বিত শিক্ষাক্রম)'],
    classTeacherBn: 'মোসাঃ তাসলিমা আক্তার',
    roomNoBn: 'কক্ষ নং ১০১ (একাডেমিক ভবন-১)',
    seatCapacityBn: '৭০ জন',
    enrolledBn: '৬২ জন',
    shiftBn: 'সকাল ১০:০০ – বিকাল ৪:০০',
    keyFocusBn: 'বুনিয়াদি ভাষা দক্ষতা, গণিতের মৌলিক ধারণা, বিজ্ঞানমনস্কতা ও ডিজিটাল সাক্ষরতা গঠন।',
    imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  },
  {
    id: 'cls-7',
    gradeBn: 'সপ্তম শ্রেণি',
    gradeEn: 'Class VII',
    levelBn: 'নিম্ন মাধ্যমিক স্তর',
    sectionBn: 'ক শাখা',
    groupsBn: ['সাধারণ (সমন্বিত শিক্ষাক্রম)'],
    classTeacherBn: 'মোঃ সাইফুল ইসলাম',
    roomNoBn: 'কক্ষ নং ১০২ (একাডেমিক ভবন-১)',
    seatCapacityBn: '৭০ জন',
    enrolledBn: '৬৫ জন',
    shiftBn: 'সকাল ১০:০০ – বিকাল ৪:০০',
    keyFocusBn: 'বিশ্লেষণাত্মক চিন্তন, ইংরেজি কথোপকথন অনুশীলন ও হাতে-কলমে বিজ্ঞান প্রজেক্ট।',
    imageUrl: CURATED_ACADEMIC_IMAGES[2].imageUrl
  },
  {
    id: 'cls-8',
    gradeBn: 'অষ্টম শ্রেণি',
    gradeEn: 'Class VIII',
    levelBn: 'নিম্ন মাধ্যমিক স্তর',
    sectionBn: 'ক শাখা',
    groupsBn: ['সাধারণ ও জুনিয়র বৃত্তি প্রস্তুতি'],
    classTeacherBn: 'সুব্রত কুমার দাস',
    roomNoBn: 'কক্ষ নং ১০৩ (একাডেমিক ভবন-১)',
    seatCapacityBn: '৭৫ জন',
    enrolledBn: '৬৮ জন',
    shiftBn: 'সকাল ১০:০০ – বিকাল ৪:০০',
    keyFocusBn: 'মাধ্যমিক স্তরের বিভাগ নির্বাচনের প্রস্তুতি, সৃজনশীল প্রশ্ন অনুশীলন ও জুনিয়র মেধা বৃত্তি প্রস্তুতি।',
    imageUrl: CURATED_ACADEMIC_IMAGES[3].imageUrl
  },
  {
    id: 'cls-9',
    gradeBn: 'নবম শ্রেণি',
    gradeEn: 'Class IX',
    levelBn: 'মাধ্যমিক স্তর',
    sectionBn: 'বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখা',
    groupsBn: ['বিজ্ঞান বিভাগ', 'মানবিক বিভাগ', 'ব্যবসায় শিক্ষা বিভাগ'],
    classTeacherBn: 'মোঃ আব্দুল করিম',
    roomNoBn: 'কক্ষ নং ২০১ ও ২০২ (একাডেমিক ভবন-২)',
    seatCapacityBn: '৮০ জন',
    enrolledBn: '৬৪ জন',
    shiftBn: 'সকাল ১০:০০ – বিকাল ৪:১৫',
    keyFocusBn: 'বোর্ড রেজিস্ট্রেশন, বিভাগভিত্তিক বিশেষায়িত পাঠদান এবং বিজ্ঞানাগার ও আইসিটি ল্যাব ব্যবহারিক ক্লাস।',
    imageUrl: CURATED_ACADEMIC_IMAGES[1].imageUrl
  },
  {
    id: 'cls-10',
    gradeBn: 'দশম শ্রেণি (এসএসসি পরীক্ষার্থী)',
    gradeEn: 'Class X (SSC Batch)',
    levelBn: 'মাধ্যমিক স্তর',
    sectionBn: 'বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখা',
    groupsBn: ['বিজ্ঞান বিভাগ', 'মানবিক বিভাগ', 'ব্যবসায় শিক্ষা বিভাগ'],
    classTeacherBn: 'ফারজানা আক্তার',
    roomNoBn: 'কক্ষ নং ২০৩ ও ২০৪ (একাডেমিক ভবন-২)',
    seatCapacityBn: '৮০ জন',
    enrolledBn: '৬২ জন',
    shiftBn: 'সকাল ১০:০০ – বিকাল ৪:১৫',
    keyFocusBn: 'এসএসসি বোর্ড পরীক্ষার নিবিড় প্রস্তুতি, বিশেষ মডেল টেস্ট ও দুর্বল শিক্ষার্থীদের অতিরিক্ত তত্ত্বাবধান।',
    imageUrl: CURATED_ACADEMIC_IMAGES[4].imageUrl
  }
];

export const SECONDARY_DEPARTMENTS_DATA: SecondaryDepartmentCard[] = [
  {
    id: 'dept-science',
    titleBn: '১. বিজ্ঞান বিভাগ (Science Group)',
    descriptionBn:
      'ভবিষ্যতে প্রকৌশল, চিকিৎসা ও বিজ্ঞান গবেষণায় আগ্রহী শিক্ষার্থীদের জন্য পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান ও উচ্চতর গণিতের সমন্বিত পাঠ্যক্রম।',
    coreSubjectsBn: 'প্রধান বিষয়: পদার্থ (১৩৬), রসায়ন (১৩৭), জীববিজ্ঞান (১৩৮), উচ্চতর গণিত (১২৬)',
    theme: 'emerald'
  },
  {
    id: 'dept-humanities',
    titleBn: '২. মানবিক বিভাগ (Humanities Group)',
    descriptionBn:
      'ইতিহাস, ভূগোল, রাষ্ট্রবিজ্ঞান, সমাজকল্যাণ ও প্রশাসনিক পেশায় আগ্রহী শিক্ষার্থীদের জন্য বিশ্লেষণধর্মী মানবিক শিক্ষাক্রম।',
    coreSubjectsBn: 'প্রধান বিষয়: ইতিহাস (১৫৩), ভূগোল ও পরিবেশ (১১০), পৌরনীতি ও নাগরিকতা (১৪০)',
    theme: 'amber'
  },
  {
    id: 'dept-business',
    titleBn: '৩. ব্যবসায় শিক্ষা বিভাগ (Business Studies)',
    descriptionBn:
      'ব্যাংকিং, হিসাবরক্ষণ, কর্পোরেট ব্যবস্থাপনা ও উদ্যোক্তা উন্নয়নে আগ্রহী শিক্ষার্থীদের জন্য বাণিজ্যিক শিক্ষাক্রম।',
    coreSubjectsBn: 'প্রধান বিষয়: হিসাববিজ্ঞান (১৪৬), ফিন্যান্স ও ব্যাংকিং (১৫২), ব্যবসায় উদ্যোগ (১৪৩)',
    theme: 'sky'
  }
];

export const CURRICULUM_SUBJECTS_DATA: SubjectCurriculumItem[] = [
  {
    id: 'sub-1',
    codeBn: '১০১-১০২',
    nameBn: 'বাংলা (১ম ও ২য় পত্র)',
    nameEn: 'Bangla 1st & 2nd Paper',
    category: 'compulsory',
    gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    marksBn: '২০০ (১০০+১০০)',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৬টি পিরিয়ড'
  },
  {
    id: 'sub-2',
    codeBn: '১০৭-১০৮',
    nameBn: 'ইংরেজি (১ম ও ২য় পত্র)',
    nameEn: 'English 1st & 2nd Paper',
    category: 'compulsory',
    gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    marksBn: '২০০ (১০০+১০০)',
    practicalBn: 'লিসেনিং ও স্পিকিং অনুশীলন',
    weeklyPeriodsBn: '৬টি পিরিয়ড'
  },
  {
    id: 'sub-3',
    codeBn: '১০৯',
    nameBn: 'সাধারণ গণিত',
    nameEn: 'General Mathematics',
    category: 'compulsory',
    gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    marksBn: '১০০ নম্বর',
    practicalBn: 'জ্যামিতিক অঙ্কন ও গ্রাফ',
    weeklyPeriodsBn: '৫টি পিরিয়ড'
  },
  {
    id: 'sub-4',
    codeBn: '১৫৪',
    nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)',
    nameEn: 'Information & Communication Technology',
    category: 'compulsory',
    gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    marksBn: '৫০ নম্বর',
    practicalBn: '২৫ নম্বর (কম্পিউটার ল্যাব)',
    weeklyPeriodsBn: '৩টি পিরিয়ড'
  },
  {
    id: 'sub-5',
    codeBn: '১১১ / ১১২',
    nameBn: 'ধর্ম ও নৈতিক শিক্ষা (ইসলাম / হিন্দু)',
    nameEn: 'Religion & Moral Education',
    category: 'compulsory',
    gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    marksBn: '১০০ নম্বর',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৩টি পিরিয়ড'
  },
  {
    id: 'sub-6',
    codeBn: '১৩৬',
    nameBn: 'পদার্থবিজ্ঞান (Physics)',
    nameEn: 'Physics',
    category: 'science',
    gradesBn: '৯ম – ১০ম শ্রেণি (বিজ্ঞান)',
    marksBn: '১০০ নম্বর (তত্ত্বীয় ৭৫ + ব্যবহারিক ২৫)',
    practicalBn: '২৫ নম্বর (বিজ্ঞানাগার)',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-7',
    codeBn: '১৩৭',
    nameBn: 'রসায়ন (Chemistry)',
    nameEn: 'Chemistry',
    category: 'science',
    gradesBn: '৯ম – ১০ম শ্রেণি (বিজ্ঞান)',
    marksBn: '১০০ নম্বর (তত্ত্বীয় ৭৫ + ব্যবহারিক ২৫)',
    practicalBn: '২৫ নম্বর (বিজ্ঞানাগার)',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-8',
    codeBn: '১৩৮',
    nameBn: 'জীববিজ্ঞান (Biology)',
    nameEn: 'Biology',
    category: 'science',
    gradesBn: '৯ম – ১০ম শ্রেণি (বিজ্ঞান)',
    marksBn: '১০০ নম্বর (তত্ত্বীয় ৭৫ + ব্যবহারিক ২৫)',
    practicalBn: '২৫ নম্বর (বিজ্ঞানাগার)',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-9',
    codeBn: '১৫০',
    nameBn: 'বাংলাদেশ ও বিশ্বপরিচয়',
    nameEn: 'Bangladesh & Global Studies',
    category: 'compulsory',
    gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি (বিজ্ঞান ও ব্যবসায়)',
    marksBn: '১০০ নম্বর',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৩টি পিরিয়ড'
  },
  {
    id: 'sub-10',
    codeBn: '১১০',
    nameBn: 'ভূগোল ও পরিবেশ',
    nameEn: 'Geography & Environment',
    category: 'humanities',
    gradesBn: '৯ম – ১০ম শ্রেণি (মানবিক)',
    marksBn: '১০০ নম্বর',
    practicalBn: 'মানচিত্র অঙ্কন অনুশীলন',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-11',
    codeBn: '১৫৩',
    nameBn: 'বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা',
    nameEn: 'History of Bangladesh & World Civilization',
    category: 'humanities',
    gradesBn: '৯ম – ১০ম শ্রেণি (মানবিক)',
    marksBn: '১০০ নম্বর',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-12',
    codeBn: '১৪০',
    nameBn: 'পৌরনীতি ও নাগরিকতা',
    nameEn: 'Civics & Citizenship',
    category: 'humanities',
    gradesBn: '৯ম – ১০ম শ্রেণি (মানবিক)',
    marksBn: '১০০ নম্বর',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-13',
    codeBn: '১৪৬',
    nameBn: 'হিসাববিজ্ঞান (Accounting)',
    nameEn: 'Accounting',
    category: 'business',
    gradesBn: '৯ম – ১০ম শ্রেণি (ব্যবসায় শিক্ষা)',
    marksBn: '১০০ নম্বর',
    practicalBn: 'আর্থিক বিবরণী অনুশীলন',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-14',
    codeBn: '১৫২',
    nameBn: 'ফিন্যান্স ও ব্যাংকিং',
    nameEn: 'Finance & Banking',
    category: 'business',
    gradesBn: '৯ম – ১০ম শ্রেণি (ব্যবসায় শিক্ষা)',
    marksBn: '১০০ নম্বর',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-15',
    codeBn: '১৪৩',
    nameBn: 'ব্যবসায় উদ্যোগ',
    nameEn: 'Business Entrepreneurship',
    category: 'business',
    gradesBn: '৯ম – ১০ম শ্রেণি (ব্যবসায় শিক্ষা)',
    marksBn: '১০০ নম্বর',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  },
  {
    id: 'sub-16',
    codeBn: '১২৬ / ১৩৪',
    nameBn: 'উচ্চতর গণিত / কৃষিশিক্ষা (৪র্থ বিষয়)',
    nameEn: 'Higher Math / Agriculture Studies (Optional)',
    category: 'optional',
    gradesBn: '৯ম – ১০ম শ্রেণি',
    marksBn: '১০০ নম্বর (৭৫ + ২৫ ব্যবহারিক)',
    practicalBn: '২৫ নম্বর ব্যবহারিক',
    weeklyPeriodsBn: '৩টি পিরিয়ড'
  }
];

export const SYLLABUS_DATA: SyllabusModuleItem[] = [
  {
    id: 'syl-6-bn',
    gradeBn: '৬ষ্ঠ শ্রেণি',
    subjectBn: 'বাংলা ১ম ও ২য় পত্র',
    subjectCodeBn: '১০১-১০২',
    halfYearlyChaptersBn: 'গদ্য: সততার পুরস্কার, মিনু, নীলনদ আর পিরামিডের দেশ; পদ্য: জন্মভূমি, সুখ; ব্যাকরণ: ভাষা, ধ্বনি ও বর্ণ, সন্ধি, অনুচ্ছেদ ও পত্র লিখন।',
    annualChaptersBn: 'গদ্য: তোলপাড়, অমর একুশে, মাদার তেরেসা; পদ্য: মানুষ জাতি, ঝিঙে ফুল; ব্যাকরণ: শব্দ ও পদ, বাগধারা, সারাংশ ও প্রবন্ধ রচনা।',
    markDistributionBn: 'সৃজনশীল ৭০ নম্বর + বহুনির্বাচনি ৩০ নম্বর = ১০০ নম্বর',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  },
  {
    id: 'syl-6-en',
    gradeBn: '৬ষ্ঠ শ্রেণি',
    subjectBn: 'ইংরেজি ১ম ও ২য় পত্র',
    subjectCodeBn: '১০৭-১০৮',
    halfYearlyChaptersBn: 'Lessons 1–18: Going to a new school, Congratulations, Remedies; Grammar: Parts of Speech, Tense, Articles, Paragraph & Formal Letter.',
    annualChaptersBn: 'Lessons 19–35: Make your snacks, Wonders of the world, Hassan Raja; Grammar: Prepositions, Right form of verbs, Dialogue & E-mail writing.',
    markDistributionBn: 'Reading & Writing 60 + Grammar 40 = 100 Marks',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  },
  {
    id: 'syl-6-math',
    gradeBn: '৬ষ্ঠ শ্রেণি',
    subjectBn: 'সাধারণ গণিত',
    subjectCodeBn: '১০৯',
    halfYearlyChaptersBn: 'পাটিগণিত: স্বাভাবিক সংখ্যা ও ভগ্নাংশ, অনুপাত ও শতকরা; বীজগণিত: পূর্ণসংখ্যা, বীজগণিতীয় রাশি; জ্যামিতি: জ্যামিতির মৌলিক ধারণা (উপপাদ্য ১-২)।',
    annualChaptersBn: 'পাটিগণিত: ঐকিক নিয়ম; বীজগণিত: সরল সমীকরণ; জ্যামিতি: ব্যবহারিক জ্যামিতি ও সম্পাদ্য; তথ্য ও উপাত্ত (অধ্যায় ৮)।',
    markDistributionBn: 'সৃজনশীল ৭০ (৭টি প্রশ্ন) + এমসিকিউ ৩০ = ১০০ নম্বর',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  },
  {
    id: 'syl-7-math',
    gradeBn: '৭ম শ্রেণি',
    subjectBn: 'সাধারণ গণিত ও বিজ্ঞান',
    subjectCodeBn: '১০৯ / ১২৭',
    halfYearlyChaptersBn: 'গণিত: মূলদ ও অমূলদ সংখ্যা, সমানুপাত ও লাভ-ক্ষতি, বীজগণিতীয় রাশির গুণ ও ভাগ; বিজ্ঞান: নিম্নশ্রেণির জীব, উদ্ভিদ ও প্রাণীর কোষীয় সংগঠন, পরিপাকতন্ত্র।',
    annualChaptersBn: 'গণিত: বীজগণিতীয় ভগ্নাংশ, সরল সমীকরণ, ত্রিভুজ ও চতুর্ভুজ সংক্রান্ত উপপাদ্য, তথ্য ও উপাত্ত; বিজ্ঞান: পদার্থের গঠন, শক্তির ব্যবহার, তাপ ও তাপমাত্রা, আবহাওয়া ও জলবায়ু।',
    markDistributionBn: 'সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০ নম্বর',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  },
  {
    id: 'syl-8-core',
    gradeBn: '৮ম শ্রেণি',
    subjectBn: 'গণিত, ইংরেজি ও সাধারণ বিজ্ঞান',
    subjectCodeBn: '১০৭ / ১০৯ / ১২৭',
    halfYearlyChaptersBn: 'গণিত: প্যাটার্ন, মুনাফা ও পরিমাপ, বীজগণিতীয় সূত্রাবলি ও প্রয়োগ, চতুর্ভুজ; বিজ্ঞান: প্রাণিজগতের শ্রেণিবিন্যাস, জীবের বৃদ্ধি ও বংশগতি, ব্যাপন ও অভিস্রবণ, পরমাণুর গঠন।',
    annualChaptersBn: 'গণিত: বৃত্ত ও পিথাগোরাসের উপপাদ্য, লেখচিত্র, তথ্য ও উপাত্ত; বিজ্ঞান: রাসায়নিক বিক্রিয়া, বর্তনী ও চলবিদ্যুৎ, অম্ল-ক্ষারক ও লবণ, আলো এবং মহাকাশ ও উপগ্রহ।',
    markDistributionBn: 'সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০ নম্বর',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  },
  {
    id: 'syl-9-sci',
    gradeBn: '৯ম শ্রেণি',
    subjectBn: 'পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞান (বিজ্ঞান বিভাগ)',
    subjectCodeBn: '১৩৬ / ১৩৭ / ১৩৮',
    halfYearlyChaptersBn: 'পদার্থ: ভৌত রাশি ও পরিমাপ, গতি, বল, কাজ-ক্ষমতা ও শক্তি; রসায়ন: পদার্থের অবস্থা ও গঠন, পর্যায় সারণি, রাসায়নিক বন্ধন; জীববিজ্ঞান: জীবন পাঠ, জীবকোষ ও টিস্যু, কোষ বিভাজন, জীবনীশক্তি।',
    annualChaptersBn: 'পদার্থ: পদার্থের অবস্থা ও চাপ, বস্তুর ওপর তাপের প্রভাব, তরঙ্গ ও শব্দ; রসায়ন: মোলের ধারণা ও রাসায়নিক গণনা, রাসায়নিক বিক্রিয়া; জীববিজ্ঞান: খাদ্য, পুষ্টি ও পরিপাক, জীবে পরিবহন ও শ্বসন।',
    markDistributionBn: 'সৃজনশীল ৫০ + বহুনির্বাচনি ২৫ + ব্যবহারিক ২৫ = ১০০ নম্বর',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  },
  {
    id: 'syl-9-hum',
    gradeBn: '৯ম শ্রেণি',
    subjectBn: 'ইতিহাস, ভূগোল ও পৌরনীতি (মানবিক বিভাগ)',
    subjectCodeBn: '১১০ / ১৪০ / ১৫৩',
    halfYearlyChaptersBn: 'ইতিহাস: বিশ্বসভ্যতা (মিশর, সিন্ধু, গ্রিক, রোমান), প্রাচীন বাংলার জনপদ ও মৌর্য-গুপ্ত যুগ; ভূগোল: মহাবিশ্ব ও আমাদের পৃথিবী, পৃথিবীর অভ্যন্তরীণ ও বাহ্যিক গঠন, বায়ুমণ্ডল; পৌরনীতি: রাষ্ট্র, নাগরিকতা ও সংবিধান।',
    annualChaptersBn: 'ইতিহাস: মধ্যযুগের বাংলা, ইংরেজ শাসন ও স্বাধিকার আন্দোলন; ভূগোল: বারিমণ্ডল, জনসংখ্যা, বাংলাদেশের ভৌগোলিক বিবরণ ও সম্পদ; পৌরনীতি: সরকার ব্যবস্থা, রাজনৈতিক দল ও নির্বাচন।',
    markDistributionBn: 'সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০ নম্বর',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  },
  {
    id: 'syl-10-ssc',
    gradeBn: '১০ম শ্রেণি',
    subjectBn: 'এসএসসি বোর্ড নির্বাচনী ও চূড়ান্ত সিলেবাস (সকল বিভাগ)',
    subjectCodeBn: 'সকল কোড',
    halfYearlyChaptersBn: 'প্রাক-নির্বাচনী পরীক্ষা: নবম ও দশম শ্রেণির নির্ধারিত পাঠ্যসূচির প্রথম ৭০% অধ্যায় এবং পূর্ববর্তী বোর্ড প্রশ্নের সমাধান ও ব্যবহারিক ল্যাব সম্পন্নকরণ।',
    annualChaptersBn: 'নির্বাচনী (Test) পরীক্ষা: মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, কুমিল্লা কর্তৃক নির্ধারিত এসএসসি পরীক্ষার পূর্ণাঙ্গ পাঠ্যসূচি (১০০% সিলেবাস) ও মডেল টেস্ট।',
    markDistributionBn: 'বোর্ড মানদণ্ড অনুযায়ী ১০০ নম্বর (ব্যবহারিক বিষয়সমূহে ৭৫+২৫)',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  }
];

export const BELL_SCHEDULE_DATA: BellScheduleSlot[] = [
  { id: 'bell-1', labelBn: 'সমাবেশ', timeBn: '১০:০০–১০:১৫', variant: 'assembly' },
  { id: 'bell-2', labelBn: '১ম ঘণ্টা', timeBn: '১০:১৫–১১:০০', variant: 'period' },
  { id: 'bell-3', labelBn: '২য় ঘণ্টা', timeBn: '১১:০০–১১:৪৫', variant: 'period' },
  { id: 'bell-4', labelBn: '৩য় ঘণ্টা', timeBn: '১১:৪৫–১২:৩০', variant: 'period' },
  { id: 'bell-5', labelBn: '৪র্থ ঘণ্টা', timeBn: '১২:৩০–০১:১৫', variant: 'period' },
  { id: 'bell-6', labelBn: 'টিফিন বিরতি', timeBn: '০১:১৫–০২:০০', variant: 'break' },
  { id: 'bell-7', labelBn: '৫ম ও ৬ষ্ঠ ঘণ্টা', timeBn: '০২:০০–০৩:৩০', variant: 'period' },
  { id: 'bell-8', labelBn: '৭ম ঘণ্টা', timeBn: '০৩:৩০–০৪:০০', variant: 'period' }
];

export const CLASS_ROUTINE_DATA: WeeklyRoutineRow[] = [
  {
    id: 'rtn-6-1',
    gradeBn: '৬ষ্ঠ শ্রেণি',
    dayBn: 'রবিবার – সোমবার',
    p1: 'বাংলা ১ম পত্র',
    p2: 'ইংরেজি ১ম পত্র',
    p3: 'সাধারণ গণিত',
    p4: 'সাধারণ বিজ্ঞান',
    p5: 'বাংলাদেশ ও বিশ্বপরিচয়',
    p6: 'ধর্ম ও নৈতিক শিক্ষা',
    p7: 'ডিজিটাল প্রযুক্তি (ICT)'
  },
  {
    id: 'rtn-6-2',
    gradeBn: '৬ষ্ঠ শ্রেণি',
    dayBn: 'মঙ্গলবার – বৃহস্পতিবার',
    p1: 'ইংরেজি ২য় পত্র',
    p2: 'সাধারণ গণিত',
    p3: 'বাংলা ২য় পত্র',
    p4: 'সাধারণ বিজ্ঞান',
    p5: 'কৃষিশিক্ষা / গার্হস্থ্য',
    p6: 'শারীরিক শিক্ষা ও স্বাস্থ্য',
    p7: 'গ্রন্থাগার ও সহশিক্ষা'
  },
  {
    id: 'rtn-7-1',
    gradeBn: '৭ম শ্রেণি',
    dayBn: 'রবিবার – সোমবার',
    p1: 'ইংরেজি ১ম পত্র',
    p2: 'সাধারণ গণিত',
    p3: 'বাংলা ১ম পত্র',
    p4: 'সাধারণ বিজ্ঞান',
    p5: 'ডিজিটাল প্রযুক্তি (ICT)',
    p6: 'বাংলাদেশ ও বিশ্বপরিচয়',
    p7: 'ধর্ম ও নৈতিক শিক্ষা'
  },
  {
    id: 'rtn-7-2',
    gradeBn: '৭ম শ্রেণি',
    dayBn: 'মঙ্গলবার – বৃহস্পতিবার',
    p1: 'সাধারণ গণিত',
    p2: 'ইংরেজি ২য় পত্র',
    p3: 'সাধারণ বিজ্ঞান',
    p4: 'বাংলা ২য় পত্র',
    p5: 'কৃষিশিক্ষা',
    p6: 'চারু ও কারুকলা',
    p7: 'খেলাধুলা ও স্কাউটিং'
  },
  {
    id: 'rtn-8-1',
    gradeBn: '৮ম শ্রেণি',
    dayBn: 'রবিবার – সোমবার',
    p1: 'সাধারণ গণিত',
    p2: 'ইংরেজি ১ম পত্র',
    p3: 'সাধারণ বিজ্ঞান',
    p4: 'বাংলা ১ম পত্র',
    p5: 'বাংলাদেশ ও বিশ্বপরিচয়',
    p6: 'তথ্য ও যোগাযোগ প্রযুক্তি',
    p7: 'ধর্ম ও নৈতিক শিক্ষা'
  },
  {
    id: 'rtn-8-2',
    gradeBn: '৮ম শ্রেণি',
    dayBn: 'মঙ্গলবার – বৃহস্পতিবার',
    p1: 'ইংরেজি ২য় পত্র',
    p2: 'সাধারণ বিজ্ঞান',
    p3: 'সাধারণ গণিত',
    p4: 'বাংলা ২য় পত্র',
    p5: 'কৃষিশিক্ষা',
    p6: 'সৃজনশীল অনুশীলন ক্লাস',
    p7: 'বিতর্ক ও সহশিক্ষা'
  },
  {
    id: 'rtn-9-1',
    gradeBn: '৯ম শ্রেণি',
    dayBn: 'রবিবার – সোমবার',
    p1: 'ইংরেজি ১ম পত্র',
    p2: 'সাধারণ গণিত',
    p3: 'পদার্থ / ইতিহাস / হিসাববিজ্ঞান',
    p4: 'রসায়ন / ভূগোল / ফিন্যান্স',
    p5: 'বাংলা ১ম পত্র',
    p6: 'জীববিজ্ঞান / পৌরনীতি / উদ্যোগ',
    p7: 'আইসিটি ও ল্যাব অনুশীলন'
  },
  {
    id: 'rtn-9-2',
    gradeBn: '৯ম শ্রেণি',
    dayBn: 'মঙ্গলবার – বৃহস্পতিবার',
    p1: 'সাধারণ গণিত',
    p2: 'ইংরেজি ২য় পত্র',
    p3: 'রসায়ন / ভূগোল / ফিন্যান্স',
    p4: 'পদার্থ / ইতিহাস / হিসাববিজ্ঞান',
    p5: 'বাংলা ২য় পত্র',
    p6: 'উচ্চতর গণিত / কৃষিশিক্ষা',
    p7: 'বিজ্ঞানাগার / কম্পিউটার ল্যাব'
  },
  {
    id: 'rtn-10-1',
    gradeBn: '১০ম শ্রেণি',
    dayBn: 'রবিবার – সোমবার',
    p1: 'সাধারণ গণিত (বিশেষ অনুশীলন)',
    p2: 'ইংরেজি ১ম ও ২য় পত্র',
    p3: 'পদার্থ / ভূগোল / হিসাববিজ্ঞান',
    p4: 'রসায়ন / ইতিহাস / ফিন্যান্স',
    p5: 'জীববিজ্ঞান / পৌরনীতি / উদ্যোগ',
    p6: 'বাংলা ১ম ও ২য় পত্র',
    p7: 'বোর্ড প্রশ্ন সমাধান সেশন'
  },
  {
    id: 'rtn-10-2',
    gradeBn: '১০ম শ্রেণি',
    dayBn: 'মঙ্গলবার – বৃহস্পতিবার',
    p1: 'ইংরেজি গ্রামার ও রাইটিং',
    p2: 'সাধারণ গণিত (জ্যামিতি ও ত্রিকোণমিতি)',
    p3: 'রসায়ন / ইতিহাস / ফিন্যান্স',
    p4: 'পদার্থ / ভূগোল / হিসাববিজ্ঞান',
    p5: 'উচ্চতর গণিত / কৃষিশিক্ষা',
    p6: 'বাংলাদেশ ও বিশ্বপরিচয় / বিজ্ঞান',
    p7: 'ব্যবহারিক ল্যাব ও মডেল টেস্ট'
  }
];

export const EXAM_ROUTINE_DATA: ExamRoutineEntry[] = [
  {
    id: 'ex-1',
    examTerm: 'half_yearly',
    dateBn: '০৪ জুন ২০২৬',
    dayBn: 'বৃহস্পতিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'বাংলা ১ম পত্র (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'বাংলা ১ম পত্র (১০১)',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  },
  {
    id: 'ex-2',
    examTerm: 'half_yearly',
    dateBn: '০৭ জুন ২০২৬',
    dayBn: 'রবিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'বাংলা ২য় পত্র (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'বাংলা ২য় পত্র (১০২)',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  },
  {
    id: 'ex-3',
    examTerm: 'half_yearly',
    dateBn: '০৯ জুন ২০২৬',
    dayBn: 'মঙ্গলবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'ইংরেজি ১ম পত্র (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'ইংরেজি ১ম পত্র (১০৭)',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  },
  {
    id: 'ex-4',
    examTerm: 'half_yearly',
    dateBn: '১১ জুন ২০২৬',
    dayBn: 'বৃহস্পতিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'ইংরেজি ২য় পত্র (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'ইংরেজি ২য় পত্র (১০৮)',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  },
  {
    id: 'ex-5',
    examTerm: 'half_yearly',
    dateBn: '১৪ জুন ২০২৬',
    dayBn: 'রবিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'সাধারণ গণিত (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'সাধারণ গণিত (১০৯)',
    roomInstructionBn: 'সকল নির্ধারিত হলরুম'
  },
  {
    id: 'ex-6',
    examTerm: 'half_yearly',
    dateBn: '১৬ জুন ২০২৬',
    dayBn: 'মঙ্গলবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'সাধারণ বিজ্ঞান (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'পদার্থবিজ্ঞান (১৩৬) / ইতিহাস (১৫৩) / হিসাববিজ্ঞান (১৪৬)',
    roomInstructionBn: 'বিভাগভিত্তিক কক্ষ বিন্যাস'
  },
  {
    id: 'ex-7',
    examTerm: 'half_yearly',
    dateBn: '১৮ জুন ২০২৬',
    dayBn: 'বৃহস্পতিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'বাংলাদেশ ও বিশ্বপরিচয় (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'রসায়ন (১৩৭) / ভূগোল ও পরিবেশ (১১০) / ফিন্যান্স (১৫২)',
    roomInstructionBn: 'বিভাগভিত্তিক কক্ষ বিন্যাস'
  },
  {
    id: 'ex-8',
    examTerm: 'half_yearly',
    dateBn: '২১ জুন ২০২৬',
    dayBn: 'রবিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'ধর্ম ও নৈতিক শিক্ষা (৬ষ্ঠ – ৮ম)',
    seniorSubjectsBn: 'জীববিজ্ঞান (১৩৮) / পৌরনীতি (১৪০) / ব্যবসায় উদ্যোগ (১৪৩)',
    roomInstructionBn: 'বিভাগভিত্তিক কক্ষ বিন্যাস'
  },
  {
    id: 'ex-9',
    examTerm: 'half_yearly',
    dateBn: '২৩ জুন ২০২৬',
    dayBn: 'মঙ্গলবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১২:০০',
    juniorSubjectsBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)',
    seniorSubjectsBn: 'উচ্চতর গণিত (১২৬) / কৃষিশিক্ষা (১৩৪) ও আইসিটি (১৫৪)',
    roomInstructionBn: 'কম্পিউটার ল্যাব ও হলরুম'
  },
  {
    id: 'ex-ann-1',
    examTerm: 'annual',
    dateBn: '১৯ নভেম্বর ২০২৬',
    dayBn: 'বৃহস্পতিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'বাংলা ১ম ও ২য় পত্র',
    seniorSubjectsBn: 'বাংলা ১ম পত্র (নবম শ্রেণি বার্ষিক)',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  },
  {
    id: 'ex-ann-2',
    examTerm: 'annual',
    dateBn: '২২ নভেম্বর ২০২৬',
    dayBn: 'রবিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'ইংরেজি ১ম ও ২য় পত্র',
    seniorSubjectsBn: 'ইংরেজি ১ম পত্র (নবম শ্রেণি বার্ষিক)',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  },
  {
    id: 'ex-ann-3',
    examTerm: 'annual',
    dateBn: '২৫ নভেম্বর ২০২৬',
    dayBn: 'বুধবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'সাধারণ গণিত',
    seniorSubjectsBn: 'সাধারণ গণিত (১০৯)',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  },
  {
    id: 'ex-ann-4',
    examTerm: 'annual',
    dateBn: '২৯ নভেম্বর ২০২৬',
    dayBn: 'রবিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'সাধারণ বিজ্ঞান ও বিশ্বপরিচয়',
    seniorSubjectsBn: 'বিভাগীয় প্রধান বিষয়সমূহ (পদার্থ / ইতিহাস / হিসাববিজ্ঞান)',
    roomInstructionBn: 'বিভাগভিত্তিক কক্ষ বিন্যাস'
  },
  {
    id: 'ex-test-1',
    examTerm: 'test',
    dateBn: '১৫ অক্টোবর ২০২৬',
    dayBn: 'বৃহস্পতিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'প্রযোজ্য নয় (শুধুমাত্র ১০ম শ্রেণি)',
    seniorSubjectsBn: 'এসএসসি নির্বাচনী পরীক্ষা: বাংলা ১ম ও ২য় পত্র',
    roomInstructionBn: 'কেন্দ্রীয় হলরুম (সিসিটিভি আওতাভুক্ত)'
  },
  {
    id: 'ex-test-2',
    examTerm: 'test',
    dateBn: '১৮ অক্টোবর ২০২৬',
    dayBn: 'রবিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'প্রযোজ্য নয় (শুধুমাত্র ১০ম শ্রেণি)',
    seniorSubjectsBn: 'এসএসসি নির্বাচনী পরীক্ষা: ইংরেজি ১ম ও ২য় পত্র',
    roomInstructionBn: 'কেন্দ্রীয় হলরুম (সিসিটিভি আওতাভুক্ত)'
  },
  {
    id: 'ex-test-3',
    examTerm: 'test',
    dateBn: '২০ অক্টোবর ২০২৬',
    dayBn: 'মঙ্গলবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'প্রযোজ্য নয় (শুধুমাত্র ১০ম শ্রেণি)',
    seniorSubjectsBn: 'এসএসসি নির্বাচনী পরীক্ষা: সাধারণ গণিত (১০৯)',
    roomInstructionBn: 'কেন্দ্রীয় হলরুম (সিসিটিভি আওতাভুক্ত)'
  },
  {
    id: 'ex-test-4',
    examTerm: 'test',
    dateBn: '২২ অক্টোবর ২০২৬',
    dayBn: 'বৃহস্পতিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: 'প্রযোজ্য নয় (শুধুমাত্র ১০ম শ্রেণি)',
    seniorSubjectsBn: 'এসএসসি নির্বাচনী পরীক্ষা: বিভাগীয় আবশ্যিক ও ঐচ্ছিক বিষয়সমূহ',
    roomInstructionBn: 'বিজ্ঞানাগার ও হলরুম'
  }
];

export const ASSESSMENT_RULES_DATA: AssessmentRuleItem[] = [
  {
    id: 'as-rule-1',
    titleBn: '১. ব্যবহারিকবিহীন বিষয়সমূহ (১০০ নম্বর)',
    badgeBn: 'পাশ নম্বর: ৩৩%',
    descriptionBn: 'সৃজনশীল রচনামূলক (CQ): ৭০ নম্বর (১১টি প্রশ্ন থেকে ৭টির উত্তর) + বহুনির্বাচনি (MCQ): ৩০ নম্বর (৩০টি প্রশ্ন)।'
  },
  {
    id: 'as-rule-2',
    titleBn: '২. ব্যবহারিকযুক্ত বিজ্ঞান ও ৪র্থ বিষয়সমূহ (১০০ নম্বর)',
    badgeBn: 'পৃথক পাশ আবশ্যক',
    descriptionBn: 'সৃজনশীল রচনামূলক (CQ): ৫০ নম্বর (৮টি থেকে ৫টির উত্তর) + বহুনির্বাচনি (MCQ): ২৫ নম্বর + বিজ্ঞানাগার ব্যবহারিক: ২৫ নম্বর।'
  },
  {
    id: 'as-rule-3',
    titleBn: '৩. তথ্য ও যোগাযোগ প্রযুক্তি — ICT (৫০ নম্বর)',
    badgeBn: 'ল্যাব প্র্যাকটিক্যালসহ',
    descriptionBn: 'বহুনির্বাচনি (MCQ): ২৫ নম্বর + কম্পিউটার ল্যাব ব্যবহারিক ও যন্ত্রপাতি প্রদর্শনী: ২৫ নম্বর।'
  }
];

export const GRADING_SCALE_DATA: GradingScaleRow[] = [
  { id: 'gr-1', rangeBn: '৮০% – ১০০%', letterGrade: 'A+', gpaBn: '৫.০০', remarksBn: 'অতি উত্তম (Outstanding)' },
  { id: 'gr-2', rangeBn: '৭০% – ৭৯%', letterGrade: 'A', gpaBn: '৪.০০', remarksBn: 'উত্তম (Very Good)' },
  { id: 'gr-3', rangeBn: '৬০% – ৬৯%', letterGrade: 'A-', gpaBn: '৩.৫০', remarksBn: 'ভালো (Good)' },
  { id: 'gr-4', rangeBn: '৫০% – ৫৯%', letterGrade: 'B', gpaBn: '৩.০০', remarksBn: 'সন্তোষজনক (Satisfactory)' },
  { id: 'gr-5', rangeBn: '৪০% – ৪৯%', letterGrade: 'C', gpaBn: '২.০০', remarksBn: 'চলনসই (Average)' },
  { id: 'gr-6', rangeBn: '৩৩% – ৩৯%', letterGrade: 'D', gpaBn: '১.০০', remarksBn: 'কৃতকার্য (Pass)' },
  { id: 'gr-7', rangeBn: '০০% – ৩২%', letterGrade: 'F', gpaBn: '০.০০', remarksBn: 'অকৃতকার্য (Unsuccessful)' }
];

export const LEARNING_RESOURCES_DATA: LearningResourceEntry[] = [
  {
    id: 'res-1',
    titleBn: 'ষষ্ঠ থেকে দশম শ্রেণির সকল সরকারি পাঠ্যপুস্তক (ই-বুক সংকলন)',
    gradeBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    categoryBn: 'এনসিটিবি পাঠ্যবই',
    subjectBn: 'সকল আবশ্যিক ও বিভাগীয় বিষয়',
    format: 'NCTB Official PDF',
    externalUrl: 'https://nctb.gov.bd',
    descriptionBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) কর্তৃক প্রকাশিত বাংলা ও ইংরেজি ভার্সনের মূল পাঠ্যবই।',
    imageUrl: CURATED_ACADEMIC_IMAGES[3].imageUrl
  },
  {
    id: 'res-2',
    titleBn: 'মাধ্যমিক পদার্থ, রসায়ন ও জীববিজ্ঞান ব্যবহারিক ল্যাব নির্দেশিকা',
    gradeBn: '৯ম – ১০ম শ্রেণি',
    categoryBn: 'বিজ্ঞানাগার ম্যানুয়াল',
    subjectBn: 'বিজ্ঞান বিভাগ',
    format: 'Lab Manual / Sheet',
    externalUrl: '/online-school/',
    descriptionBn: 'এসএসসি ব্যবহারিক পরীক্ষার ২৫ নম্বরের পরীক্ষণ পদ্ধতি, যন্ত্রপাতির তালিকা ও খাতা তৈরির নিয়মাবলি।',
    imageUrl: CURATED_ACADEMIC_IMAGES[1].imageUrl
  },
  {
    id: 'res-3',
    titleBn: 'ইংরেজি ২য় পত্র গ্রামার ও রাইটিং স্কিল হ্যান্ডবুক',
    gradeBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    categoryBn: 'মাল্টিমিডিয়া লেকচার নোট',
    subjectBn: 'ইংরেজি ২য় পত্র',
    format: 'Lecture Guide',
    externalUrl: '/online-school/',
    descriptionBn: 'Right Form of Verbs, Transformation of Sentences, Narration, CV এবং Formal Letter লেখার সহজ কৌশল।',
    imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  },
  {
    id: 'res-4',
    titleBn: 'সাধারণ গণিত জ্যামিতি, বীজগণিত ও ত্রিকোণমিতি সূত্র সংকলন',
    gradeBn: '৮ম – ১০ম শ্রেণি',
    categoryBn: 'মাল্টিমিডিয়া লেকচার নোট',
    subjectBn: 'সাধারণ গণিত',
    format: 'Formula Sheet',
    externalUrl: '/online-school/',
    descriptionBn: 'সৃজনশীল ও বহুনির্বাচনি প্রশ্নের দ্রুত সমাধানের জন্য অধ্যায়ভিত্তিক প্রয়োজনীয় সকল গাণিতিক সূত্র ও উপপাদ্য।',
    imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  },
  {
    id: 'res-5',
    titleBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT) কম্পিউটার ল্যাব প্র্যাকটিক্যাল শিট',
    gradeBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    categoryBn: 'বিজ্ঞানাগার ম্যানুয়াল',
    subjectBn: 'আইসিটি',
    format: 'Practical Guide',
    externalUrl: '/online-school/',
    descriptionBn: 'ওয়ার্ড প্রসেসিং, স্প্রেডশিট বিশ্লেষণ, পাওয়ারপয়েন্ট প্রেজেন্টেশন এবং নিরাপদ ইন্টারনেট ব্যবহারের নির্দেশিকা।',
    imageUrl: CURATED_ACADEMIC_IMAGES[2].imageUrl
  },
  {
    id: 'res-6',
    titleBn: 'কুমিল্লা বোর্ড বিগত ৫ বছরের এসএসসি সৃজনশীল প্রশ্ন ব্যাংক ও সমাধান',
    gradeBn: '১০ম শ্রেণি',
    categoryBn: 'মডেল প্রশ্ন ব্যাংক',
    subjectBn: 'সকল বিভাগ',
    format: 'Question Bank',
    externalUrl: '/academics/',
    descriptionBn: 'এসএসসি পরীক্ষার্থীদের চূড়ান্ত প্রস্তুতির জন্য বোর্ড প্রশ্ন বিশ্লেষণ ও উত্তর লেখার কৌশল।',
    imageUrl: CURATED_ACADEMIC_IMAGES[4].imageUrl
  }
];

export const ACADEMIC_DOCUMENTS_DATA: AcademicDocumentEntry[] = [
  {
    id: 'doc-admission-form',
    titleBn: 'নতুন শিক্ষার্থী ভর্তি ও তথ্য নিবন্ধন ফরম ২০২৬',
    titleEn: 'Student Admission & Registration Form',
    categoryBn: 'ভর্তি ও রেজিস্ট্রেশন',
    fileCodeBn: 'CHS-ADM-2026-01',
    updatedDateBn: '০১ জানুয়ারি ২০২৬',
    summaryBn: 'ষষ্ঠ থেকে নবম শ্রেণিতে নতুন ভর্তির জন্য অফিশিয়াল আবেদনপত্র ও প্রয়োজনীয় কাগজপত্রের চেকলিস্ট।',
    printableBodyBn: [
      'শিক্ষার্থীর নাম (বাংলা ও ইংরেজি বড় হাতের অক্ষরে): ..............................................................................',
      'পিতার নাম ও এনআইডি নম্বর: ........................................................................................................',
      'মাতার নাম ও এনআইডি নম্বর: ........................................................................................................',
      'অনলাইন জন্ম নিবন্ধন নম্বর (১৭ ডিজিট): ................................................ জন্ম তারিখ: ........................',
      'ভর্তিচ্ছু শ্রেণি: ........................ পূর্ববর্তী বিদ্যালয়ের নাম ও ছাড়পত্র নম্বর: .............................................',
      'স্থায়ী ঠিকানা (গ্রাম, ডাকঘর, উপজেলা, জেলা): ....................................................................................',
      'অভিভাবকের সচল মোবাইল নম্বর (উপবৃত্তি নিবন্ধিত): .........................................................................',
      'সংযুক্তি: ১) জন্ম নিবন্ধনের ফটোকপি ২) পিতা-মাতার এনআইডি কপি ৩) পাসপোর্ট সাইজ ছবি ২ কপি ৪) পূর্ববর্তী শ্রেণির ছাড়পত্র।'
    ]
  },
  {
    id: 'doc-routine-pdf',
    titleBn: 'সমন্বিত সাপ্তাহিক ক্লাস রুটিন ২০২৬ (৬ষ্ঠ – ১০ম শ্রেণি)',
    titleEn: 'Master Weekly Class Schedule 2026',
    categoryBn: 'পরীক্ষা ও রুটিন',
    fileCodeBn: 'CHS-RTN-2026-02',
    updatedDateBn: '০৫ জানুয়ারি ২০২৬',
    summaryBn: 'প্রাত্যহিক সমাবেশ, ৭টি পিরিয়ডের সময়সূচি, টিফিন বিরতি ও শ্রেণিভিত্তিক বিষয় বণ্টনের প্রিন্টযোগ্য কপি।',
    printableBodyBn: [
      'প্রাত্যহিক সমাবেশ (Assembly): সকাল ১০:০০ – ১০:১৫ মিনিট',
      '১ম ঘণ্টা: ১০:১৫ – ১১:০০ | ২য় ঘণ্টা: ১১:০০ – ১১:৪৫ | ৩য় ঘণ্টা: ১১:৪৫ – ১২:৩০ | ৪র্থ ঘণ্টা: ১২:৩০ – ০১:১৫',
      'টিফিন ও জোহরের নামাজ বিরতি: দুপুর ০১:১৫ – ০২:০০ মিনিট',
      '৫ম ঘণ্টা: ০২:০০ – ০২:৪৫ | ৬ষ্ঠ ঘণ্টা: ০২:৪৫ – ০৩:৩০ | ৭ম ঘণ্টা: ০৩:৩০ – ০৪:০০ মিনিট',
      'বিশেষ দ্রষ্টব্য: প্রতি বৃহস্পতিবার ৭ম ঘণ্টায় গ্রন্থাগার চর্চা, বিতর্ক, স্কাউটিং ও সহশিক্ষা কার্যক্রম পরিচালিত হয়।'
    ]
  },
  {
    id: 'doc-syllabus-booklist',
    titleBn: 'বার্ষিক পাঠ্যসূচি ও এনসিটিবি অনুমোদিত বুকলিস্ট ২০২৬',
    titleEn: 'Annual Syllabus & NCTB Booklist 2026',
    categoryBn: 'সিলেবাস ও বুকলিস্ট',
    fileCodeBn: 'CHS-SYL-2026-03',
    updatedDateBn: '১০ জানুয়ারি ২০২৬',
    summaryBn: 'ষষ্ঠ থেকে দশম শ্রেণির অর্ধবার্ষিক ও বার্ষিক পরীক্ষার অধ্যায় বিভাজন এবং সহায়ক শিক্ষা উপকরণের তালিকা।',
    printableBodyBn: [
      '১. অর্ধবার্ষিক পরীক্ষা (জুন ২০২৬): নির্ধারিত পাঠ্যবইয়ের প্রথম ৫০% অধ্যায় ও ধারাবাহিক শ্রেণি মূল্যায়ন।',
      '২. বার্ষিক পরীক্ষা (নভেম্বর ২০২৬): নির্ধারিত পাঠ্যবইয়ের অবশিষ্ট ৫০% অধ্যায় ও সমন্বিত পুনরালোচনা।',
      '৩. দশম শ্রেণির প্রাক-নির্বাচনী ও নির্বাচনী পরীক্ষা: কুমিল্লা শিক্ষা বোর্ডের পূর্ণাঙ্গ এসএসসি সিলেবাস।',
      '৪. সকল শিক্ষার্থীকে বছরের শুরুতে এনসিটিবি কর্তৃক বিনামূল্যে বিতরণকৃত পাঠ্যপুস্তক প্রদান করা হয়।'
    ]
  },
  {
    id: 'doc-testimonial-app',
    titleBn: 'প্রশংসাপত্র, প্রত্যয়নপত্র ও ছাড়পত্র (TC) গ্রহণের আবেদন ফরম',
    titleEn: 'Testimonial, Studentship Certificate & TC Application Form',
    categoryBn: 'সনদ ও আবেদন ফরম',
    fileCodeBn: 'CHS-CRT-2026-04',
    updatedDateBn: '১৫ জানুয়ারি ২০২৬',
    summaryBn: 'অধ্যয়নরত বা উত্তীর্ণ শিক্ষার্থীদের প্রাতিষ্ঠানিক প্রত্যয়নপত্র, প্রশংসাপত্র কিংবা টিসি গ্রহণের অফিশিয়াল ফরম।',
    printableBodyBn: [
      'বরাবর, প্রধান শিক্ষক, চৌকুড়ী উচ্চ বিদ্যালয়, নাঙ্গলকোট, কুমিল্লা।',
      'বিষয়: [ ] প্রশংসাপত্র  [ ] অধ্যয়ন প্রত্যয়নপত্র  [ ] বিদ্যালয় ছাড়পত্র (TC) প্রদানের জন্য আবেদন।',
      'শিক্ষার্থীর নাম: ...................................................... শ্রেণি/বিভাগ: ...................... রোল নং: .............',
      'এসএসসি পাশের সন (প্রশংসাপত্রের ক্ষেত্রে): ................... রোল: ........................ রেজিঃ নং: .....................',
      'প্রাপ্ত জিপিএ: .................. পিতার নাম: ....................................... মাতার নাম: ....................................',
      'হিসাব শাখার ছাড়পত্র (বকেয়া নেই মর্মে স্বাক্ষর): .................................. গ্রন্থাগার ছাড়পত্র: ..............................',
      'শ্রেণি শিক্ষকের সুপারিশ: ................................................... প্রধান শিক্ষকের অনুমোদন: .............................'
    ]
  },
  {
    id: 'doc-stipend-form',
    titleBn: 'সমন্বিত উপবৃত্তি (HSP) ও দরিদ্র তহবিল সহায়তা তথ্য ফরম',
    titleEn: 'Harmonized Stipend Program (HSP) & Poor Fund Form',
    categoryBn: 'ভর্তি ও রেজিস্ট্রেশন',
    fileCodeBn: 'CHS-STP-2026-05',
    updatedDateBn: '২০ জানুয়ারি ২০২৬',
    summaryBn: 'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের আওতায় সমন্বিত উপবৃত্তি ও বিদ্যালয়ের অর্ধবেতন/বিনাবেতন সুবিধার আবেদন ফরম।',
    printableBodyBn: [
      'শিক্ষার্থীর নাম (জন্ম সনদ অনুযায়ী): ...................................................... শ্রেণি: .............. রোল: ..........',
      '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন নম্বর: ...............................................................................................',
      'পিতার এনআইডি নম্বর: ................................................ মাতার এনআইডি নম্বর: ........................................',
      'অভিভাবকের সক্রিয় ব্যাংক / মোবাইল ব্যাংকিং (বিকাশ/নগদ/রকেট) নম্বর: .......................................................',
      'শর্তাবলি: উপবৃত্তি বহাল রাখতে ক্লাসে ন্যূনতম ৭৫% উপস্থিতি, সকল পরীক্ষায় উত্তীর্ণ হওয়া এবং বাল্যবিবাহ মুক্ত থাকা আবশ্যক।'
    ]
  },
  {
    id: 'doc-exam-admit-instructions',
    titleBn: 'পরীক্ষার প্রবেশপত্র সংগ্রহ ও পরীক্ষার্থীদের কক্ষ আচরণবিধি',
    titleEn: 'Exam Admit Card & Examination Hall Guidelines',
    categoryBn: 'পরীক্ষা ও রুটিন',
    fileCodeBn: 'CHS-EXM-2026-06',
    updatedDateBn: '০১ ফেব্রুয়ারি ২০২৬',
    summaryBn: 'অর্ধবার্ষিক, বার্ষিক ও নির্বাচনী পরীক্ষায় অংশগ্রহণের নিয়মাবলি এবং পরীক্ষার হলের আবশ্যিক নির্দেশনা।',
    printableBodyBn: [
      '১. পরীক্ষা শুরুর অন্তত ২০ মিনিট পূর্বে নির্ধারিত পোশাক (ইউনিফর্ম) ও প্রবেশপত্রসহ কক্ষে আসন গ্রহণ করতে হবে।',
      '২. পরীক্ষার হলে কোনো প্রকার মোবাইল ফোন, স্মার্ট ঘড়ি বা প্রোগ্রামেবল ক্যালকুলেটর বহন সম্পূর্ণ নিষিদ্ধ।',
      '৩. উত্তরপত্রের কভার পৃষ্ঠায় রোল নম্বর, শ্রেণি, বিভাগ ও বিষয় কোড স্পষ্ট অক্ষরে লিখতে হবে।',
      '৪. অসুস্থতা বা জরুরি প্রয়োজনে কক্ষ পরিদর্শকের অনুমতি ব্যতীত আসন ত্যাগ করা যাবে না।'
    ]
  }
];

export const DEFAULT_ACADEMIC_PORTAL_DATA: AcademicPortalConfig = {
  heroSlides: [
    {
      id: 'acad-slide-1',
      titleBn: 'মাল্টিমিডিয়া স্মার্ট ক্লাসরুম ও সৃজনশীল পাঠদান পদ্ধতি',
      subtitleBn: 'ষষ্ঠ থেকে দশম শ্রেণি পর্যন্ত প্রজেক্টর ও ডিজিটাল কনটেন্টের মাধ্যমে প্রতিটি বিষয় সহজবোধ্য ও আনন্দময়ভাবে উপস্থাপন করা হয়।',
      badgeBn: 'স্মার্ট শিক্ষা কার্যক্রম · এনসিটিবি শিক্ষাক্রম',
      imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl,
      ctaLabelBn: 'বিষয় ও শিক্ষাক্রম দেখুন',
      ctaRoute: '/academic/curriculum/'
    },
    {
      id: 'acad-slide-2',
      titleBn: 'সমৃদ্ধ বিজ্ঞানাগার ও শেখ রাসেল ডিজিটাল আইসিটি ল্যাব',
      subtitleBn: 'পদার্থ, রসায়ন, জীববিজ্ঞান ও তথ্যপ্রযুক্তি বিষয়ে তাত্ত্বিক শিক্ষার পাশাপাশি নিয়মিত হাতে-কলমে ব্যবহারিক পরীক্ষণ পরিচালনা।',
      badgeBn: 'ব্যবহারিক বিজ্ঞান ও প্রযুক্তি শিক্ষা',
      imageUrl: CURATED_ACADEMIC_IMAGES[1].imageUrl,
      ctaLabelBn: 'শ্রেণি ও বিভাগ দেখুন',
      ctaRoute: '/academic/classes/'
    },
    {
      id: 'acad-slide-3',
      titleBn: 'কেন্দ্রীয় গ্রন্থাগার, বিশ্বসাহিত্য পাঠচক্র ও সহশিক্ষা অঙ্গন',
      subtitleBn: '৩,৭০০+ বইসমৃদ্ধ গ্রন্থাগার, বিতর্ক, স্কাউটিং ও ধারাবাহিক মূল্যায়নের মাধ্যমে শিক্ষার্থীদের মেধা ও নৈতিকতার পূর্ণাঙ্গ বিকাশ।',
      badgeBn: 'গ্রন্থাগার ও সহশিক্ষা কার্যক্রম',
      imageUrl: CURATED_ACADEMIC_IMAGES[3].imageUrl,
      ctaLabelBn: 'পাঠ্যপুস্তক ও উপকরণ দেখুন',
      ctaRoute: '/academic/resources/'
    },
    {
      id: 'acad-slide-4',
      titleBn: 'শৃঙ্খলাপূর্ণ পরীক্ষা ব্যবস্থা ও গৌরবোজ্জ্বল বোর্ড ফলাফল',
      subtitleBn: 'কুমিল্লা শিক্ষা বোর্ডের অধীনে এসএসসি পরীক্ষায় ধারাবাহিক সাফল্য, জিপিএ-৫ অর্জন এবং শতভাগ স্বচ্ছ মূল্যায়ন পদ্ধতি।',
      badgeBn: 'পরীক্ষা, মূল্যায়ন ও বোর্ড ফলাফল',
      imageUrl: CURATED_ACADEMIC_IMAGES[4].imageUrl,
      ctaLabelBn: 'পরীক্ষার ফলাফল দেখুন',
      ctaRoute: '/academic/results/'
    }
  ],
  overview: {
    badgeBn: 'প্রাতিষ্ঠানিক শিক্ষাদর্শন ও একাডেমিক রূপকল্প',
    headlineBn: 'মেধা, নৈতিকতা ও আধুনিক প্রযুক্তির সমন্বয়ে একবিংশ শতাব্দীর উপযোগী নাগরিক গঠন',
    descriptionBn:
      '১৯৯৩ সালে প্রতিষ্ঠার পর থেকে চৌকুড়ী উচ্চ বিদ্যালয় নাঙ্গলকোট ও পার্শ্ববর্তী অঞ্চলের শিক্ষার্থীদের মানসম্মত মাধ্যমিক শিক্ষা নিশ্চিত করে আসছে। আমাদের একাডেমিক কার্যক্রমের মূল ভিত্তি হলো পাঠ্যপুস্তকের তাত্ত্বিক জ্ঞানের পাশাপাশি বিজ্ঞানাগার, কম্পিউটার ল্যাব, গ্রন্থাগার চর্চা এবং সহশিক্ষা কার্যক্রমের মাধ্যমে প্রতিটি শিক্ষার্থীর সুপ্ত প্রতিভার বিকাশ ঘটানো।',
    boardNameBn: 'কুমিল্লা শিক্ষা বোর্ড',
    mediumBn: 'বাংলা (জাতীয় শিক্ষাক্রম)',
    levelSpanBn: '৬ষ্ঠ – ১০ম শ্রেণি (মাধ্যমিক)',
    classHoursBn: 'সকাল ১০:০০ – বিকাল ৪:১৫',
    weeklyDaysBn: 'রবিবার – বৃহস্পতিবার',
    headmasterQuoteBn:
      'প্রতিটি শিক্ষার্থীর মেধা ও মননের বিকাশে আমরা নিয়মিত ক্লাস মনিটরিং, দুর্বল শিক্ষার্থীদের জন্য বিশেষ কেয়ার ক্লাস এবং অভিভাবক-শিক্ষক মতবিনিময় সভার আয়োজন করে থাকি। আমাদের লক্ষ্য শতভাগ পাস নয়, বরং শতভাগ মানসম্মত ও নৈতিক শিক্ষা নিশ্চিত করা।',
    bannerImageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  },
  pillars: [
    {
      id: 'pil-1',
      badgeBn: 'স্মার্ট ক্লাসরুম',
      titleBn: 'মাল্টিমিডিয়া ও ডিজিটাল পাঠদান',
      descriptionBn: 'প্রজেক্টর ও ডিজিটাল কনটেন্টের মাধ্যমে জটিল বিষয়গুলো চিত্র ও অ্যানিমেশনের সাহায্যে সহজবোধ্যভাবে উপস্থাপন।',
      imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
    },
    {
      id: 'pil-2',
      badgeBn: 'ব্যবহারিক শিক্ষা',
      titleBn: 'হাতে-কলমে বিজ্ঞানাগার ও আইসিটি ল্যাব',
      descriptionBn: 'পদার্থ, রসায়ন, জীববিজ্ঞান ও আইসিটি বিষয়ে নিয়মিত ব্যবহারিক ক্লাস ও ল্যাবরেটরি পরীক্ষণ পরিচালনা।',
      imageUrl: CURATED_ACADEMIC_IMAGES[1].imageUrl
    },
    {
      id: 'pil-3',
      badgeBn: 'মান নিয়ন্ত্রণ',
      titleBn: 'ধারাবাহিক মূল্যায়ন ও ফিডব্যাক',
      descriptionBn: 'সাপ্তাহিক ও মাসিক ক্লাস টেস্ট, কুইজ এবং অ্যাসাইনমেন্টের মাধ্যমে শিক্ষার্থীদের অগ্রগতি নিয়মিত যাচাই।',
      imageUrl: CURATED_ACADEMIC_IMAGES[4].imageUrl
    },
    {
      id: 'pil-4',
      badgeBn: 'পূর্ণাঙ্গ বিকাশ',
      titleBn: 'সহশিক্ষা ও মানবিক মূল্যবোধ',
      descriptionBn: 'স্কাউটিং, গার্লস গাইড, বিতর্ক, ক্রীড়া ও সাংস্কৃতিক চর্চার মাধ্যমে নেতৃত্ব ও দেশপ্রেম জাগ্রতকরণ।',
      imageUrl: CURATED_ACADEMIC_IMAGES[5].imageUrl
    }
  ],
  dailyWorkflow: [
    {
      id: 'wf-1',
      timeBn: 'সকাল ১০:০০ – ১০:১৫',
      titleBn: 'প্রাত্যহিক সমাবেশ',
      descriptionBn: 'পবিত্র ধর্মগ্রন্থ পাঠ, জাতীয় সংগীত, শপথ বাক্য পাঠ ও শরীরচর্চা।'
    },
    {
      id: 'wf-2',
      timeBn: 'সকাল ১০:১৫ – ০১:১৫',
      titleBn: '১ম – ৪র্থ ঘণ্টা পাঠদান',
      descriptionBn: 'গণিত, ইংরেজি, বাংলা ও বিজ্ঞান বিষয়ের মূল তাত্ত্বিক ক্লাস।'
    },
    {
      id: 'wf-3',
      timeBn: 'দুপুর ০১:১৫ – ০২:০০',
      titleBn: 'টিফিন ও নামাজ বিরতি',
      descriptionBn: 'মধ্যাহ্ন বিরতি, জোহরের নামাজ আদায় ও বিশ্রাম।'
    },
    {
      id: 'wf-4',
      timeBn: 'দুপুর ০২:০০ – ০৩:৩০',
      titleBn: '৫ম – ৬ষ্ঠ ঘণ্টা ও ল্যাব',
      descriptionBn: 'বিভাগীয় বিষয়, আইসিটি ও বিজ্ঞানাগার ব্যবহারিক ক্লাস।'
    },
    {
      id: 'wf-5',
      timeBn: 'বিকাল ০৩:৩০ – ০৪:১৫',
      titleBn: '৭ম ঘণ্টা ও সহশিক্ষা',
      descriptionBn: 'গ্রন্থাগার চর্চা, বিশেষ কোচিং ও ক্রীড়া/স্কাউটিং অনুশীলন।'
    }
  ],
  subpages: ACADEMIC_SUBPAGES,
  classDepartments: CLASS_DEPARTMENTS_DATA,
  secondaryDepartments: SECONDARY_DEPARTMENTS_DATA,
  curriculumSubjects: CURRICULUM_SUBJECTS_DATA,
  syllabusItems: SYLLABUS_DATA,
  bellSchedule: BELL_SCHEDULE_DATA,
  classRoutines: CLASS_ROUTINE_DATA,
  examTermLabels: {
    half_yearly: 'অর্ধবার্ষিক পরীক্ষা (জুন ২০২৬)',
    annual: 'বার্ষিক পরীক্ষা (নভেম্বর ২০২৬)',
    test: 'এসএসসি নির্বাচনী পরীক্ষা (অক্টোবর ২০২৬)'
  },
  examRoutines: EXAM_ROUTINE_DATA,
  calendarSummary: {
    workingDaysBn: '২২০ দিন',
    holidaysBn: '৭৬ দিন',
    examDaysBn: '৩৬ দিন',
    eventsCountBn: '১২টি ইভেন্ট'
  },
  assessmentHeadlineBn: 'ধারাবাহিক (Formative) ও সামষ্টিক (Summative) মূল্যায়ন পদ্ধতি',
  assessmentIntroBn:
    'শিক্ষার্থীদের মুখস্থবিদ্যার পরিবর্তে সৃজনশীল দক্ষতা, বিশ্লেষণী ক্ষমতা এবং ব্যবহারিক প্রয়োগ যাচাইয়ের লক্ষ্যে প্রতিটি বিষয়ে বছরজুড়ে ধারাবাহিক মূল্যায়ন এবং দুই পর্বে (অর্ধবার্ষিক ও বার্ষিক) সামষ্টিক পরীক্ষা গ্রহণ করা হয়।',
  assessmentRules: ASSESSMENT_RULES_DATA,
  gradingScale: GRADING_SCALE_DATA,
  learningResources: LEARNING_RESOURCES_DATA,
  uniformPolicy: {
    boysBadgeBn: 'ছাত্রদের নির্ধারিত পোশাকবিধি (Boys Uniform)',
    boysTitleBn: 'ছাত্রদের ইউনিফর্ম ও পরিচয়পত্র নির্দেশনা',
    boysRulesBn: [
      'শার্ট: সাদা রঙের হাফ হাতা (গ্রীষ্মকালীন) বা ফুল হাতা (শীতকালীন) শার্ট এবং বাম পকেটে বিদ্যালয়ের নির্ধারিত মনোগ্রাম ব্যাজ।',
      'প্যান্ট ও জুতা: নেভি ব্লু বা কালো রঙের ফুল প্যান্ট, কালো বেল্ট এবং সাদা কেডস (সাদা মোজাসহ)।',
      'পরিচ্ছন্নতা ও আইডি কার্ড: মার্জিত চুলের ছাঁট এবং গলায় ফিতাসহ বিদ্যালয়ের অফিশিয়াল আইডি কার্ড পরিধান আবশ্যক।'
    ],
    boysImageUrl: CURATED_ACADEMIC_IMAGES[5].imageUrl,
    girlsBadgeBn: 'ছাত্রীদের নির্ধারিত পোশাকবিধি (Girls Uniform)',
    girlsTitleBn: 'ছাত্রীদের ইউনিফর্ম ও পরিচয়পত্র নির্দেশনা',
    girlsRulesBn: [
      'কামিজ ও সালোয়ার: বিদ্যালয় নির্ধারিত বটল গ্রিন/নেভি ব্লু কামিজ, সাদা সালোয়ার এবং সাদা ওড়না বা স্কার্ফ।',
      'মনোগ্রাম ও জুতা: বাহুতে বিদ্যালয়ের মনোগ্রাম ব্যাজ এবং সাদা কেডস ও সাদা মোজা।',
      'শীতকালীন পোশাক: শীতকালে উভয় (ছাত্র-ছাত্রী) ক্ষেত্রে নেভি ব্লু রঙের সোয়েটার বা ব্লেজার অনুমোদিত।'
    ],
    girlsImageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  },
  disciplinePolicies: [
    {
      id: 'pol-1',
      titleBn: '১. ক্লাসে উপস্থিতির শর্ত (Attendance Policy)',
      descriptionBn:
        'প্রত্যেক শিক্ষার্থীকে শিক্ষাবর্ষে মোট কর্মদিবসের ন্যূনতম ৭৫% দিন উপস্থিত থাকতে হবে। সরকারি উপবৃত্তি (HSP) বহাল রাখা এবং বোর্ড পরীক্ষায় অংশগ্রহণের জন্য এটি বাধ্যতামূলক।'
    },
    {
      id: 'pol-2',
      titleBn: '২. মোবাইল ফোন ও ইলেকট্রনিক ডিভাইস বিধি',
      descriptionBn:
        'শ্রেণিকক্ষে ও পরীক্ষার হলে শিক্ষার্থীদের যেকোনো প্রকার মোবাইল ফোন, স্মার্ট ওয়াচ বা অনুমোদনহীন ইলেকট্রনিক ডিভাইস বহন সম্পূর্ণ নিষিদ্ধ।'
    },
    {
      id: 'pol-3',
      titleBn: '৩. পরবর্তী শ্রেণিতে উত্তীর্ণের নিয়ম (Promotion)',
      descriptionBn:
        'বার্ষিক ও নির্বাচনী পরীক্ষায় প্রতিটি বিষয়ে পৃথকভাবে (তত্ত্বীয়, বহুনির্বাচনি ও ব্যবহারিক) ন্যূনতম ৩৩% নম্বর অর্জন সাপেক্ষে পরবর্তী শ্রেণিতে উত্তীর্ণ ঘোষণা করা হয়।'
    }
  ],
  academicDocuments: ACADEMIC_DOCUMENTS_DATA
};
