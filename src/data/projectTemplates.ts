import {
  CreateProjectPayload,
  InstitutionCategory,
  InstitutionTemplateInfo,
  ThemePresetOption
} from '../types/project';
import { ClassStudentStat, SchoolDatabase } from '../types/school';

export const PROJECT_THEME_PRESETS: ThemePresetOption[] = [
  {
    id: 'emerald_classic',
    nameBn: 'সরকারি এমারেল্ড গ্রিন (ক্লাসিক)',
    nameEn: 'Emerald Classic',
    descriptionBn: 'বাংলাদেশ জাতীয় পোর্টাল ও মাউশি অনুপ্রাণিত প্রাতিষ্ঠানিক সবুজ ও সোনালী থিম',
    theme: {
      presetId: 'emerald_gold',
      primaryColor: '#006A4E',
      primaryDarkColor: '#004734',
      accentColor: '#D97706',
      fontStyle: 'editorial_serif',
      sectionSpacing: 'normal',
      navbarStyle: 'solid',
      containerWidth: 'normal'
    },
    layoutPreset: 'classic_split',
    recommendedFor: ['school', 'madrasah']
  },
  {
    id: 'royal_oxford',
    nameBn: 'রয়্যাল অক্সফোর্ড ব্লু (কলেজ ও একাডেমি)',
    nameEn: 'Royal Oxford Blue',
    descriptionBn: 'উচ্চশিক্ষা ও মহাবিদ্যালয়ের জন্য গম্ভীর নেভি-ব্লু ও গোল্ডেন একাডেমিক থিম',
    theme: {
      presetId: 'navy_amber',
      primaryColor: '#1E3A8A',
      primaryDarkColor: '#172554',
      accentColor: '#D97706',
      fontStyle: 'editorial_serif',
      sectionSpacing: 'normal',
      navbarStyle: 'solid',
      containerWidth: 'wide'
    },
    layoutPreset: 'immersive_banner',
    recommendedFor: ['college', 'school']
  },
  {
    id: 'madrasah_teal',
    nameBn: 'ইসলামিক ফিরোজা ও সোনালী (মাদ্রাসা স্পেশাল)',
    nameEn: 'Madrasah Teal & Gold',
    descriptionBn: 'আলিয়া, দাখিল, ফাজিল ও কামিল মাদ্রাসার জন্য স্নিগ্ধ টিল-গ্রিন ও সোনালী থিম',
    theme: {
      presetId: 'teal_coral',
      primaryColor: '#0F766E',
      primaryDarkColor: '#115E59',
      accentColor: '#B45309',
      fontStyle: 'editorial_serif',
      sectionSpacing: 'normal',
      navbarStyle: 'solid',
      containerWidth: 'normal'
    },
    layoutPreset: 'classic_split',
    recommendedFor: ['madrasah']
  },
  {
    id: 'technical_indigo',
    nameBn: 'টেকনিক্যাল ইন্ডিগো ও সায়ান (ইঞ্জিনিয়ারিং)',
    nameEn: 'Technical Indigo',
    descriptionBn: 'পলিটেকনিক ও কারিগরি ভোকেশনাল ইনস্টিটিউটের জন্য আধুনিক ইন্ডিগো-অরেঞ্জ থিম',
    theme: {
      presetId: 'custom',
      primaryColor: '#312E81',
      primaryDarkColor: '#1E1B4B',
      accentColor: '#EA580C',
      fontStyle: 'modern_sans',
      sectionSpacing: 'compact',
      navbarStyle: 'solid',
      containerWidth: 'wide'
    },
    layoutPreset: 'academic_minimal',
    recommendedFor: ['technical']
  },
  {
    id: 'crimson_heritage',
    nameBn: 'হেরিটেজ মেরুন ও গোল্ড (ঐতিহ্যবাহী বিদ্যাপীঠ)',
    nameEn: 'Crimson Heritage',
    descriptionBn: 'শতবর্ষী স্কুল ও ঐতিহ্যবাহী কলেজের জন্য আভিজাত্যপূর্ণ মেরুন ও অ্যাম্বার থিম',
    theme: {
      presetId: 'maroon_gold',
      primaryColor: '#7F1D1D',
      primaryDarkColor: '#450A0A',
      accentColor: '#D97706',
      fontStyle: 'editorial_serif',
      sectionSpacing: 'normal',
      navbarStyle: 'solid',
      containerWidth: 'normal'
    },
    layoutPreset: 'immersive_banner',
    recommendedFor: ['college', 'school']
  },
  {
    id: 'sunshine_academy',
    nameBn: 'সানশাইন স্কাই ও অ্যাম্বার (কিন্ডারগার্টেন ও প্রাইমারি)',
    nameEn: 'Sunshine Academy',
    descriptionBn: 'শিশুতোষ প্রাইমারি ও কিন্ডারগার্টেন একাডেমির জন্য প্রাণবন্ত ও আনন্দময় রঙের থিম',
    theme: {
      presetId: 'custom',
      primaryColor: '#0369A1',
      primaryDarkColor: '#0C4A6E',
      accentColor: '#F59E0B',
      fontStyle: 'modern_sans',
      sectionSpacing: 'spacious',
      navbarStyle: 'bordered',
      containerWidth: 'normal'
    },
    layoutPreset: 'immersive_banner',
    recommendedFor: ['kindergarten']
  }
];

export const INSTITUTION_TEMPLATES: InstitutionTemplateInfo[] = [
  {
    id: 'school',
    titleBn: 'মাধ্যমিক ও উচ্চ মাধ্যমিক বিদ্যালয়',
    titleEn: 'High School & Secondary Academy',
    badgeBn: 'স্কুল টেমপ্লেট',
    descriptionBn:
      '৬ষ্ঠ থেকে ১০ম শ্রেণি, এসএসসি ফলাফল, প্রধান শিক্ষকের বাণী, ডিজিটাল হাজিরা ও মাউশি/ব্যানবেইস স্ট্যান্ডার্ড পূর্ণাঙ্গ স্কুল পোর্টাল।',
    defaultHeadDesignationBn: 'প্রধান শিক্ষক',
    defaultHeadDesignationEn: 'Headmaster',
    defaultHeadNameBn: 'মোঃ আব্দুল করিম',
    defaultHeadNameEn: 'Md. Abdul Karim',
    defaultSloganBn: 'শিক্ষা নিয়ে গড়ব দেশ, মেধা ও মননে অনন্য বাংলাদেশ',
    defaultBoardBn: 'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড',
    defaultLevelBn: 'মাধ্যমিক',
    defaultClassesSummaryBn: '৬ষ্ঠ থেকে ১০ম শ্রেণি (বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা)',
    defaultThemePresetId: 'emerald_classic',
    featuresBn: [
      '৬ষ্ঠ–১০ম শ্রেণিভিত্তিক শিক্ষার্থী ও শাখা পরিসংখ্যান',
      'এসএসসি ও অভ্যন্তরীণ পরীক্ষার ফলাফল আর্কাইভ',
      'প্রধান শিক্ষক ও সভাপতির বাণী ও ম্যানেজিং কমিটি',
      'অনলাইন ভর্তি, ডিজিটাল রুটিন ও ফি চার্ট'
    ],
    accentColor: '#006A4E'
  },
  {
    id: 'college',
    titleBn: 'মহাবিদ্যালয় ও ডিগ্রি কলেজ',
    titleEn: 'Intermediate & Degree College',
    badgeBn: 'কলেজ টেমপ্লেট',
    descriptionBn:
      'একাদশ-দ্বাদশ ও স্নাতক (পাস/সম্মান) পর্যায়, বিজ্ঞান/মানবিক/ব্যবসায় শিক্ষা বিভাগ, অধ্যক্ষের বাণী ও এইচএসসি ফলাফল পোর্টাল।',
    defaultHeadDesignationBn: 'অধ্যক্ষ',
    defaultHeadDesignationEn: 'Principal',
    defaultHeadNameBn: 'প্রফেসর ড. মাহমুদুল হাসান',
    defaultHeadNameEn: 'Prof. Dr. Mahmudul Hasan',
    defaultSloganBn: 'জ্ঞানই শক্তি — আলোকিত মানুষ গড়ার প্রত্যয়ে অঙ্গীকারবদ্ধ',
    defaultBoardBn: 'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড ও জাতীয় বিশ্ববিদ্যালয়',
    defaultLevelBn: 'উচ্চ মাধ্যমিক ও স্নাতক',
    defaultClassesSummaryBn: 'একাদশ, দ্বাদশ ও স্নাতক (বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগ)',
    defaultThemePresetId: 'royal_oxford',
    featuresBn: [
      'একাদশ-দ্বাদশ ও স্নাতক বর্ষের বিভাগভিত্তিক আসন ও শিক্ষার্থী তথ্য',
      'অধ্যক্ষ ও গভর্নিং বডির সভাপতির বিশেষ প্রোফাইল',
      'এইচএসসি ও স্নাতক পরীক্ষার ফলাফল, সেমিনার ও গবেষণাগার তথ্য',
      'একাদশ শ্রেণি অনলাইন ভর্তি নির্দেশিকা ও বিভাগীয় রুটিন'
    ],
    accentColor: '#1E3A8A'
  },
  {
    id: 'madrasah',
    titleBn: 'আলিয়া / দাখিল / ফাজিল মাদ্রাসা',
    titleEn: 'Dakhil, Alim & Fazil Madrasah',
    badgeBn: 'মাদ্রাসা টেমপ্লেট',
    descriptionBn:
      'ইবতেদায়ী থেকে দাখিল, আলিম ও ফাজিল পর্যায়, সুপারিনটেনডেন্ট/অধ্যক্ষের বাণী, কুরআন-হাদিস ও আধুনিক শিক্ষার সমন্বিত মাদ্রাসা পোর্টাল।',
    defaultHeadDesignationBn: 'সুপারিনটেনডেন্ট / অধ্যক্ষ',
    defaultHeadDesignationEn: 'Superintendent / Principal',
    defaultHeadNameBn: 'মাওলানা মুফতি আবুল কালাম আজাদ',
    defaultHeadNameEn: 'Maulana Mufti Abul Kalam Azad',
    defaultSloganBn: 'দ্বীনি ও আধুনিক শিক্ষার সমন্বয়ে আদর্শ ও নৈতিক চরিত্র গঠন',
    defaultBoardBn: 'বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড, ঢাকা',
    defaultLevelBn: 'দাখিল ও আলিম',
    defaultClassesSummaryBn: 'ইবতেদায়ী ১ম শ্রেণি হতে দাখিল ও আলিম শ্রেণি (সাধারণ ও বিজ্ঞান মুজাব্বিদ)',
    defaultThemePresetId: 'madrasah_teal',
    featuresBn: [
      'ইবতেদায়ী, দাখিল ও আলিম জামাতভিত্তিক ছাত্র-ছাত্রী পরিসংখ্যান',
      'মাদ্রাসা শিক্ষা বোর্ড সিলেবাস, দাখিল/আলিম ফলাফল ও হিফজ/কিরাত কার্যক্রম',
      'সুপারিনটেনডেন্ট / অধ্যক্ষ ও গভর্নিং বডির পরিচিতি',
      'ইসলামিক সংস্কৃতি, দেয়ালিকা ও দাখিল ভর্তি নির্দেশিকা'
    ],
    accentColor: '#0F766E'
  },
  {
    id: 'technical',
    titleBn: 'কারিগরি ও ভোকেশনাল ইনস্টিটিউট',
    titleEn: 'Technical & Polytechnic Institute',
    badgeBn: 'কারিগরি টেমপ্লেট',
    descriptionBn:
      'এসএসসি (ভোকেশনাল), এইচএসসি (বিএমটি) ও ডিপ্লোমা ইঞ্জিনিয়ারিং ট্রেড, আধুনিক ওয়ার্কশপ ল্যাব ও ইন্ডাস্ট্রিয়াল ট্রেনিং পোর্টাল।',
    defaultHeadDesignationBn: 'অধ্যক্ষ (ইঞ্জিনিয়ার)',
    defaultHeadDesignationEn: 'Principal (Engineering)',
    defaultHeadNameBn: 'প্রকৌশলী মোঃ রাশেদুল ইসলাম',
    defaultHeadNameEn: 'Engr. Md. Rashedul Islam',
    defaultSloganBn: 'হাতে-কলমে কারিগরি শিক্ষা — কর্মসংস্থান ও স্বনির্ভর বাংলাদেশ',
    defaultBoardBn: 'বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)',
    defaultLevelBn: 'কারিগরি ও ভোকেশনাল',
    defaultClassesSummaryBn: 'কম্পিউটার, ইলেকট্রিক্যাল, সিভিল ও মেকানিক্যাল টেকনোলজি ট্রেড',
    defaultThemePresetId: 'technical_indigo',
    featuresBn: [
      'ট্রেড ও টেকনোলজিভিত্তিক আসন সংখ্যা ও ল্যাব ওয়ার্কশপ তালিকা',
      'বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB) রুটিন ও ফলাফল',
      'ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট, জব প্লেসমেন্ট সেল ও স্কিল ল্যাব',
      'ভোকেশনাল ও ডিপ্লোমা ট্রেডে ভর্তির অনলাইন আবেদন গাইড'
    ],
    accentColor: '#312E81'
  },
  {
    id: 'kindergarten',
    titleBn: 'প্রাইমারি ও কিন্ডারগার্টেন একাডেমি',
    titleEn: 'Primary & Kindergarten School',
    badgeBn: 'কিন্ডারগার্টেন টেমপ্লেট',
    descriptionBn:
      'প্লে-গ্রুপ, নার্সারি, কেজি থেকে ৫ম শ্রেণি পর্যন্ত আনন্দময় পাঠদান, চিত্রাঙ্কন, সাংস্কৃতিক চর্চা ও অভিভাবক গাইডলাইন পোর্টাল।',
    defaultHeadDesignationBn: 'অধ্যক্ষ / প্রধান শিক্ষক',
    defaultHeadDesignationEn: 'Principal / Head Teacher',
    defaultHeadNameBn: 'সাদিয়া সুলতানা',
    defaultHeadNameEn: 'Sadia Sultana',
    defaultSloganBn: 'আনন্দময় পরিবেশে শিশুর সৃজনশীল মেধা ও নৈতিক বিকাশ',
    defaultBoardBn: 'প্রাথমিক শিক্ষা অধিদপ্তর ও কিন্ডারগার্টেন শিক্ষা কারিকুলাম',
    defaultLevelBn: 'প্রাক-প্রাথমিক ও প্রাথমিক',
    defaultClassesSummaryBn: 'প্লে-গ্রুপ, নার্সারি, কেজি ও ১ম থেকে ৫ম শ্রেণি',
    defaultThemePresetId: 'sunshine_academy',
    featuresBn: [
      'প্লে, নার্সারি, কেজি ও ১ম-৫ম শ্রেণির শিক্ষার্থী ও সেকশন তথ্য',
      'শিশুদের সহশিক্ষা, চিত্রাঙ্কন, সংগীত ও নিরাপদ খেলার মাঠ ফিচার',
      'অভিভাবক কর্নার, টিফিন ও স্বাস্থ্যবিধি গাইডলাইন',
      'নতুন শিক্ষাবর্ষে শিশু শ্রেণিতে ভর্তির সহজ নিয়মাবলি'
    ],
    accentColor: '#0369A1'
  }
];

function createInstitutionLogoSvg(
  nameBn: string,
  establishedYear: string,
  primaryColor: string,
  accentColor: string
): string {
  const shortName = nameBn.slice(0, 24);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${primaryColor}" />
        <stop offset="100%" stop-color="#0f172a" />
      </linearGradient>
    </defs>
    <circle cx="100" cy="100" r="95" fill="url(#bg)" stroke="${accentColor}" stroke-width="5"/>
    <circle cx="100" cy="100" r="82" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.7"/>
    <path d="M62 118 L100 96 L138 118 L138 140 L100 120 L62 140 Z" fill="${accentColor}"/>
    <path d="M68 90 L100 72 L132 90 L100 108 Z" fill="#ffffff"/>
    <circle cx="100" cy="52" r="12" fill="#fde047"/>
    <text x="100" y="162" font-family="sans-serif" font-size="11.5" font-weight="bold" fill="#ffffff" text-anchor="middle">${shortName}</text>
    <text x="100" y="178" font-family="sans-serif" font-size="10" fill="#fde047" text-anchor="middle">স্থাপিত: ${establishedYear}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getCategoryStudentStats(category: InstitutionCategory): ClassStudentStat[] {
  switch (category) {
    case 'college':
      return [
        { gradeBn: 'একাদশ শ্রেণি (বিজ্ঞান)', gradeEn: 'Class XI (Science)', totalStudents: 180, femaleStudents: 85, science: 180, stipendTotal: 65, stipendFemale: 40, specialNeeds: 1 },
        { gradeBn: 'একাদশ শ্রেণি (মানবিক)', gradeEn: 'Class XI (Humanities)', totalStudents: 240, femaleStudents: 135, humanities: 240, stipendTotal: 95, stipendFemale: 60, specialNeeds: 2 },
        { gradeBn: 'একাদশ শ্রেণি (ব্যবসায় শিক্ষা)', gradeEn: 'Class XI (Business)', totalStudents: 160, femaleStudents: 72, business: 160, stipendTotal: 50, stipendFemale: 28, specialNeeds: 0 },
        { gradeBn: 'দ্বাদশ শ্রেণি (বিজ্ঞান)', gradeEn: 'Class XII (Science)', totalStudents: 172, femaleStudents: 82, science: 172, stipendTotal: 60, stipendFemale: 38, specialNeeds: 1 },
        { gradeBn: 'দ্বাদশ শ্রেণি (মানবিক ও ব্যবসায়)', gradeEn: 'Class XII (Arts & Commerce)', totalStudents: 365, femaleStudents: 195, humanities: 215, business: 150, stipendTotal: 120, stipendFemale: 75, specialNeeds: 1 },
        { gradeBn: 'স্নাতক (পাস ও সম্মান) পর্যায়', gradeEn: 'Degree & Honours', totalStudents: 335, femaleStudents: 175, stipendTotal: 90, stipendFemale: 55, specialNeeds: 2 }
      ];
    case 'madrasah':
      return [
        { gradeBn: 'ইবতেদায়ী শাখা (১ম–৫ম শ্রেণি)', gradeEn: 'Ebtedayee (1st–5th)', totalStudents: 260, femaleStudents: 130, stipendTotal: 140, stipendFemale: 75, specialNeeds: 2 },
        { gradeBn: 'দাখিল ৬ষ্ঠ শ্রেণি', gradeEn: 'Dakhil Class 6', totalStudents: 115, femaleStudents: 58, stipendTotal: 52, stipendFemale: 30, specialNeeds: 1 },
        { gradeBn: 'দাখিল ৭ম শ্রেণি', gradeEn: 'Dakhil Class 7', totalStudents: 108, femaleStudents: 54, stipendTotal: 48, stipendFemale: 28, specialNeeds: 0 },
        { gradeBn: 'দাখিল ৮ম শ্রেণি', gradeEn: 'Dakhil Class 8', totalStudents: 102, femaleStudents: 50, stipendTotal: 45, stipendFemale: 25, specialNeeds: 1 },
        { gradeBn: 'দাখিল ৯ম শ্রেণি (সাধারণ ও বিজ্ঞান)', gradeEn: 'Dakhil Class 9', totalStudents: 96, femaleStudents: 47, science: 36, humanities: 60, stipendTotal: 42, stipendFemale: 24, specialNeeds: 0 },
        { gradeBn: 'দাখিল ১০ম শ্রেণি (পরীক্ষার্থী)', gradeEn: 'Dakhil Class 10', totalStudents: 92, femaleStudents: 44, science: 34, humanities: 58, stipendTotal: 40, stipendFemale: 22, specialNeeds: 0 },
        { gradeBn: 'আলিম ১ম ও ২য় বর্ষ', gradeEn: 'Alim 1st & 2nd Year', totalStudents: 135, femaleStudents: 65, stipendTotal: 55, stipendFemale: 32, specialNeeds: 1 }
      ];
    case 'technical':
      return [
        { gradeBn: 'কম্পিউটার ও তথ্য প্রযুক্তি ট্রেড (৯ম–১০ম)', gradeEn: 'Computer & IT Trade', totalStudents: 145, femaleStudents: 65, science: 145, stipendTotal: 70, stipendFemale: 35, specialNeeds: 1 },
        { gradeBn: 'ইলেকট্রিক্যাল ওয়ার্কস অ্যান্ড মেইনটেন্যান্স', gradeEn: 'Electrical Technology', totalStudents: 120, femaleStudents: 25, science: 120, stipendTotal: 58, stipendFemale: 16, specialNeeds: 0 },
        { gradeBn: 'সিভিল কনস্ট্রাকশন ও ড্রাফটিং ট্রেড', gradeEn: 'Civil Technology', totalStudents: 115, femaleStudents: 30, science: 115, stipendTotal: 52, stipendFemale: 18, specialNeeds: 1 },
        { gradeBn: 'জেনারেল মেকানিক্স ও অটোমোবাইল', gradeEn: 'Mechanical & Auto', totalStudents: 108, femaleStudents: 18, science: 108, stipendTotal: 48, stipendFemale: 12, specialNeeds: 0 },
        { gradeBn: 'এইচএসসি (বিএমটি) ডিজিটাল টেকনোলজি', gradeEn: 'HSC BMT Program', totalStudents: 140, femaleStudents: 68, business: 140, stipendTotal: 60, stipendFemale: 34, specialNeeds: 1 }
      ];
    case 'kindergarten':
      return [
        { gradeBn: 'প্লে-গ্রুপ (প্রভাতী ও দিবা)', gradeEn: 'Play Group', totalStudents: 72, femaleStudents: 37, stipendTotal: 15, stipendFemale: 8, specialNeeds: 1 },
        { gradeBn: 'নার্সারি শ্রেণি', gradeEn: 'Nursery', totalStudents: 82, femaleStudents: 42, stipendTotal: 18, stipendFemale: 10, specialNeeds: 0 },
        { gradeBn: 'কেজি (কিন্ডারগার্টেন)', gradeEn: 'KG Class', totalStudents: 86, femaleStudents: 44, stipendTotal: 20, stipendFemale: 11, specialNeeds: 1 },
        { gradeBn: 'প্রথম শ্রেণি', gradeEn: 'Class 1', totalStudents: 78, femaleStudents: 40, stipendTotal: 22, stipendFemale: 12, specialNeeds: 0 },
        { gradeBn: 'দ্বিতীয় শ্রেণি', gradeEn: 'Class 2', totalStudents: 75, femaleStudents: 39, stipendTotal: 22, stipendFemale: 12, specialNeeds: 0 },
        { gradeBn: 'তৃতীয় শ্রেণি', gradeEn: 'Class 3', totalStudents: 72, femaleStudents: 37, stipendTotal: 24, stipendFemale: 13, specialNeeds: 1 },
        { gradeBn: 'চতুর্থ শ্রেণি', gradeEn: 'Class 4', totalStudents: 70, femaleStudents: 36, stipendTotal: 25, stipendFemale: 14, specialNeeds: 0 },
        { gradeBn: 'পঞ্চম শ্রেণি (বৃত্তি ব্যাচ)', gradeEn: 'Class 5', totalStudents: 68, femaleStudents: 35, stipendTotal: 28, stipendFemale: 15, specialNeeds: 0 }
      ];
    case 'school':
    default:
      return [
        { gradeBn: 'ষষ্ঠ শ্রেণি', gradeEn: 'Class 6', totalStudents: 138, femaleStudents: 74, stipendTotal: 58, stipendFemale: 35, specialNeeds: 1 },
        { gradeBn: 'সপ্তম শ্রেণি', gradeEn: 'Class 7', totalStudents: 132, femaleStudents: 70, stipendTotal: 54, stipendFemale: 32, specialNeeds: 1 },
        { gradeBn: 'অষ্টম শ্রেণি', gradeEn: 'Class 8', totalStudents: 125, femaleStudents: 65, stipendTotal: 50, stipendFemale: 29, specialNeeds: 0 },
        { gradeBn: 'নবম শ্রেণি', gradeEn: 'Class 9', totalStudents: 120, femaleStudents: 62, science: 42, humanities: 48, business: 30, stipendTotal: 48, stipendFemale: 28, specialNeeds: 1 },
        { gradeBn: 'দশম শ্রেণি', gradeEn: 'Class 10', totalStudents: 115, femaleStudents: 60, science: 40, humanities: 45, business: 30, stipendTotal: 46, stipendFemale: 27, specialNeeds: 0 }
      ];
  }
}

export function getCategoryTemplatePack(category: InstitutionCategory) {
  const tmpl =
    INSTITUTION_TEMPLATES.find((t) => t.id === category) || INSTITUTION_TEMPLATES[0];
  const stats = getCategoryStudentStats(category);
  return {
    defaultHeadDesignationBn: tmpl.defaultHeadDesignationBn,
    defaultHeadDesignationEn: tmpl.defaultHeadDesignationEn,
    sloganBn: tmpl.defaultSloganBn,
    sloganEn: tmpl.titleEn,
    studentStats: stats.map((s) => ({
      ...s,
      boys: Math.max(0, (s.totalStudents || 0) - (s.femaleStudents || 0)),
      girls: s.femaleStudents || 0,
      stipendHolders: s.stipendTotal || 0
    })),
    headMessageBn: (nameBn: string) =>
      `${nameBn}-এর অফিসিয়াল ওয়েব পোর্টালে আপনাকে স্বাগতম। "${tmpl.defaultSloganBn}"—এই মহান ব্রতকে সামনে রেখে আমাদের অভিজ্ঞ শিক্ষকমণ্ডলী শিক্ষার্থীদের আধুনিক, নৈতিক ও যুগোপযোগী শিক্ষায় গড়ে তুলতে নিরলসভাবে কাজ করে যাচ্ছেন। অভিভাবক, শিক্ষার্থী ও শুভানুধ্যায়ীদের সমন্বিত প্রচেষ্টায় আমাদের প্রতিষ্ঠানটি একটি আদর্শ বিদ্যাপীঠ হিসেবে অগ্রণী ভূমিকা পালন করছে।`,
    historyBn: (nameBn: string, estYear: string, locationBn: string) =>
      `${nameBn} (${locationBn}) ${estYear} সালে প্রতিষ্ঠিত একটি স্বনামধন্য শিক্ষাপ্রতিষ্ঠান। প্রতিষ্ঠালগ্ন থেকেই প্রতিষ্ঠানটি ${tmpl.defaultClassesSummaryBn} পর্যায়ে মানসম্মত পাঠদান, সহশিক্ষা কার্যক্রম এবং পাবলিক পরীক্ষায় কৃতিত্বপূর্ণ ফলাফল অর্জন করে আসছে।`
  };
}

export function buildProjectDatabaseFromTemplate(
  payload: CreateProjectPayload,
  baseDefaultData: SchoolDatabase
): SchoolDatabase {
  const cloned: SchoolDatabase = JSON.parse(JSON.stringify(baseDefaultData));
  (cloned as any)._isCleanProject = true;

  const templateInfo =
    INSTITUTION_TEMPLATES.find((t) => t.id === payload.category) || INSTITUTION_TEMPLATES[0];
  const presetOption =
    PROJECT_THEME_PRESETS.find((p) => p.id === payload.themePresetId) || PROJECT_THEME_PRESETS[0];

  const upazilaPart = payload.upazilaDistrictBn.split(',')[0]?.trim() || 'সদর';
  const districtPart = payload.upazilaDistrictBn.split(',')[1]?.trim() || 'ঢাকা';
  const headNameBn = payload.headNameBn?.trim() || (payload.seedDemoData ? templateInfo.defaultHeadNameBn : '');
  const headDesignationBn =
    payload.headDesignationBn?.trim() || templateInfo.defaultHeadDesignationBn;

  // Apply chosen theme
  cloned.theme = {
    ...presetOption.theme
  };

  if (!payload.seedDemoData) {
    // BLANK PROJECT SKELETON: Only basic identity is set; all modules & photos start empty
    cloned.profile = {
      ...cloned.profile,
      nameBn: payload.nameBn.trim(),
      nameEn: payload.nameEn.trim() || 'Educational Institution Portal',
      eiin: payload.eiin || '',
      schoolCode: payload.eiin ? payload.eiin.slice(-4) : '',
      estDate: `${payload.establishedYear || '1995'}-01-01`,
      level: templateInfo.defaultLevelBn,
      upazila: upazilaPart,
      district: districtPart,
      village: upazilaPart,
      postOffice: upazilaPart,
      phone: payload.mobile?.trim() || '',
      mobile: payload.mobile?.trim() || '',
      email: payload.email?.trim() || '',
      website: `https://www.${payload.slug || 'institution'}.edu.bd`,
      logoUrl: '',
      faviconUrl: '',
      heroBannerUrl: '',
      heroBannerSlides: [],
      headNameBn,
      headNameEn: '',
      headDesignationBn,
      headDesignationEn: templateInfo.defaultHeadDesignationEn,
      headMessageBn: '',
      headMessageEn: '',
      headPhoto: '',
      chairmanNameBn: '',
      chairmanNameEn: '',
      chairmanMessageBn: '',
      chairmanPhoto: '',
      historyBn: '',
      historyEn: '',
      historyMilestones: [],
      breakingNews: '',
      breakingNewsEn: '',
      totalLandDecimals: 0,
      totalBuildings: 0,
      totalClassrooms: 0,
      multimediaClassrooms: 0,
      totalComputers: 0,
      libraryBooks: 0,
      heroBannerFitMode:
        payload.layoutPreset === 'immersive_banner' ? 'cover_balanced' : 'smart_contain'
    };

    cloned.headerFooter = {
      ...cloned.headerFooter,
      topBarSloganBn: '',
      topBarSloganEn: '',
      copyrightBn: `© ${new Date().getFullYear()} ${payload.nameBn.trim()}। সর্বস্বত্ব সংরক্ষিত।`,
      copyrightEn: `© ${new Date().getFullYear()} ${payload.nameEn.trim() || 'Institution'}. All rights reserved.`
    };

    cloned.studentStats = getCategoryStudentStats(payload.category).map((s) => ({
      ...s,
      boys: 0,
      girls: 0,
      totalStudents: 0,
      femaleStudents: 0,
      stipendHolders: 0,
      stipendTotal: 0,
      stipendFemale: 0
    }));

    cloned.notices = [];
    cloned.recentActivities = [];
    cloned.serviceBoxes = [];
    cloned.sliderItems = [];
    if (cloned.socialMedia) {
      cloned.socialMedia = {
        ...cloned.socialMedia,
        pageNameBn: `${payload.nameBn.trim()} — অফিসিয়াল ফেসবুক পেজ`,
        posts: []
      };
    }
    cloned.onlineClasses = [];
    cloned.staff = [];
    cloned.meritoriousStudents = [];
    cloned.boardResults = [];
    cloned.facilities = [];
    cloned.gallery = [];
    cloned.academicCalendar = [];
    if (cloned.academicPortal) {
      cloned.academicPortal = {
        ...cloned.academicPortal,
        classes: [],
        routines: [],
        examRoutines: [],
        syllabuses: [],
        resources: [],
        documents: []
      };
    }
    if (cloned.admissionPortal) {
      cloned.admissionPortal = {
        ...cloned.admissionPortal,
        heroTitleBn: '',
        classSeatFees: [],
        requiredDocuments: [],
        roadmapSteps: [],
        applications: []
      };
    }
    if (cloned.feesPortal) {
      cloned.feesPortal = {
        ...cloned.feesPortal,
        classFeeRows: [],
        sessionFeeHeads: []
      };
    }
    cloned.committee = [];
    cloned.formerCommittee = [];
    cloned.citizenCharter = [];
    if (cloned.charterConfig) {
      cloned.charterConfig = {
        ...cloned.charterConfig,
        focalPointNameBn: ''
      };
    }
    cloned.seo = {
      ...cloned.seo,
      metaTitle: `${payload.nameBn.trim()}`,
      metaDescription: '',
      keywords: '',
      canonicalUrl: `https://www.${payload.slug || 'institution'}.edu.bd`
    };

    return cloned;
  }

  // SEED DEMO DATA MODE: Pre-fill full realistic category-tailored data
  const logoUrl = createInstitutionLogoSvg(
    payload.nameBn,
    payload.establishedYear || '১৯৯৫',
    presetOption.theme.primaryColor,
    presetOption.theme.accentColor
  );

  const studentStats = getCategoryStudentStats(payload.category).map((s) => ({
    ...s,
    boys: Math.max(0, (s.totalStudents || 0) - (s.femaleStudents || 0)),
    girls: s.femaleStudents || 0,
    stipendHolders: s.stipendTotal || 0
  }));

  cloned.profile = {
    ...cloned.profile,
    nameBn: payload.nameBn.trim(),
    nameEn: payload.nameEn.trim() || 'Educational Institution Portal',
    eiin: payload.eiin || '123456',
    schoolCode: payload.eiin ? payload.eiin.slice(-4) : '4501',
    estDate: `${payload.establishedYear || '1995'}-01-01`,
    level: templateInfo.defaultLevelBn,
    upazila: upazilaPart,
    district: districtPart,
    village: upazilaPart,
    postOffice: upazilaPart,
    phone: payload.mobile || '০১৭১১-২৩৪৫৬৭',
    mobile: payload.mobile || '০১৭১১-২৩৪৫৬৭',
    email: payload.email || `info@${payload.slug || 'institution'}.edu.bd`,
    website: `https://www.${payload.slug || 'institution'}.edu.bd`,
    logoUrl,
    faviconUrl: logoUrl,
    headNameBn,
    headNameEn: templateInfo.defaultHeadNameEn,
    headDesignationBn,
    headDesignationEn: templateInfo.defaultHeadDesignationEn,
    headMessageBn: `${payload.nameBn}-এর অফিসিয়াল ওয়েব পোর্টালে আপনাকে স্বাগতম। "${templateInfo.defaultSloganBn}"—এই মহান ব্রতকে সামনে রেখে আমাদের অভিজ্ঞ শিক্ষকমণ্ডলী শিক্ষার্থীদের আধুনিক, নৈতিক ও যুগোপযোগী শিক্ষায় গড়ে তুলতে নিরলসভাবে কাজ করে যাচ্ছেন। অভিভাবক, শিক্ষার্থী ও শুভানুধ্যায়ীদের সমন্বিত প্রচেষ্টায় আমাদের প্রতিষ্ঠানটি একটি আদর্শ বিদ্যাপীঠ হিসেবে অগ্রণী ভূমিকা পালন করছে।`,
    historyBn: `${payload.nameBn} (${payload.nameEn}) ${payload.establishedYear || '১৯৯৫'} সালে প্রতিষ্ঠিত একটি স্বনামধন্য শিক্ষাপ্রতিষ্ঠান। প্রতিষ্ঠালগ্ন থেকেই প্রতিষ্ঠানটি ${templateInfo.defaultClassesSummaryBn} পর্যায়ে মানসম্মত পাঠদান, সহশিক্ষা কার্যক্রম এবং পাবলিক পরীক্ষায় কৃতিত্বপূর্ণ ফলাফল অর্জন করে আসছে।`,
    heroBannerFitMode:
      payload.layoutPreset === 'immersive_banner' ? 'cover_balanced' : 'smart_contain'
  };

  if (Array.isArray(cloned.profile.heroBannerSlides)) {
    cloned.profile.heroBannerSlides = cloned.profile.heroBannerSlides.map((slide, idx) => ({
      ...slide,
      titleBn:
        idx === 0
          ? `${payload.nameBn} — মূল ক্যাম্পাস ও একাডেমিক ভবন`
          : idx === 1
            ? `${payload.nameBn}-এর শিক্ষার্থীদের প্রাত্যহিক সমাবেশ ও সহশিক্ষা কার্যক্রম`
            : `${templateInfo.titleBn} — ডিজিটাল ক্লাসরুম ও সমৃদ্ধ শিক্ষাঙ্গন`,
      subtitleBn: `${templateInfo.defaultBoardBn} অধিভুক্ত · ইআইআইএন: ${payload.eiin || '১২৩৪৫৬'} · স্থাপিত: ${payload.establishedYear || '১৯৯৫'}`
    }));
  }

  if (Array.isArray(cloned.staff) && cloned.staff.length > 0) {
    cloned.staff[0] = {
      ...cloned.staff[0],
      nameBn: headNameBn,
      nameEn: templateInfo.defaultHeadNameEn,
      designationBn: headDesignationBn,
      designationEn: templateInfo.defaultHeadDesignationEn,
      mobile: payload.mobile || cloned.staff[0].mobile,
      email: payload.email || cloned.staff[0].email
    };
  }

  if (Array.isArray(cloned.committee) && cloned.committee.length > 1) {
    cloned.committee[1] = {
      ...cloned.committee[1],
      nameBn: headNameBn,
      nameEn: templateInfo.defaultHeadNameEn
    };
  }

  cloned.studentStats = studentStats;

  if (Array.isArray(cloned.notices) && cloned.notices.length > 0) {
    cloned.notices = cloned.notices.map((notice, idx) => ({
      ...notice,
      refNo: `${payload.slug.toUpperCase().slice(0, 6)}/২০২৬/${101 + idx}`,
      titleBn:
        idx === 0
          ? `${payload.nameBn}-এ ২০২৬ শিক্ষাবর্ষে (${templateInfo.defaultClassesSummaryBn}) ভর্তি বিজ্ঞপ্তি`
          : notice.titleBn.replace(/চৌকুড়ী উচ্চ বিদ্যালয়/g, payload.nameBn),
      contentBn: notice.contentBn.replace(/চৌকুড়ী উচ্চ বিদ্যালয়/g, payload.nameBn),
      summaryBn: (notice.summaryBn || '').replace(/চৌকুড়ী উচ্চ বিদ্যালয়/g, payload.nameBn)
    }));
  }

  if (cloned.socialMedia) {
    cloned.socialMedia = {
      ...cloned.socialMedia,
      pageNameBn: `${payload.nameBn} — অফিসিয়াল ফেসবুক পেজ`
    };
  }

  cloned.seo = {
    ...cloned.seo,
    metaTitle: `${payload.nameBn} | অফিসিয়াল ওয়েবসাইট (EIIN: ${payload.eiin || '123456'})`,
    metaDescription: `${payload.nameBn} (${payload.nameEn}) — ${templateInfo.descriptionBn}`,
    keywords: `${payload.nameBn}, ${payload.nameEn}, EIIN ${payload.eiin}, ${templateInfo.titleEn}, Bangladesh Education Portal`,
    canonicalUrl: `https://www.${payload.slug || 'institution'}.edu.bd`
  };

  return cloned;
}
