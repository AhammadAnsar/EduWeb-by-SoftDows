import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SchoolDatabase,
  SchoolProfile,
  HeaderFooterConfig,
  StaffMember,
  FormerTeacher,
  StaffAnalyticsConfig,
  CommitteeMember,
  ClassStudentStat,
  NoticeItem,
  NoticeBoardConfig,
  FacilityItem,
  GalleryItem,
  SeoSettings,
  SectionConfig,
  ThemeConfig,
  PageRoute,
  SliderItem,
  RecentActivityItem,
  ServiceBoxItem,
  SocialMediaConfig,
  SocialMediaPostItem,
  MeritoriousStudent,
  BoardResultStat,
  AcademicCalendarItem,
  MenuItemConfig,
  CitizenCharterService,
  CitizenCharterPageConfig,
  InfrastructureConfig,
  IdCardCustomizerConfig,
  OnlineClassItem,
  OnlineSchoolConfig,
  FormerCommitteeMember,
  CommitteeSliderItem,
  AdsModuleConfig,
  AdPlacementZoneId,
  AdSlotConfig,
  MediaAssetItem,
  CmsUserAccount,
  CmsActivityLog,
  HostingSystemConfig,
  EmergencyHotlineRecord,
  UpobrittiApplicationRecord
} from '../types/school';
import {
  DEFAULT_EMERGENCY_HOTLINES,
  ensureEmergencyHotlines,
  normalizeDialCodeFromNumber
} from '../data/emergencyHotlinesData';
import {
  buildDefaultActivityLogs,
  buildDefaultCmsUsers,
  buildDefaultMediaLibrary,
  DEFAULT_HOSTING_CONFIG,
  detectInitialStandaloneMode,
  ROLE_DEFINITIONS
} from '../utils/hostingSystemDefaults';
import { defaultSchoolData, defaultAdsConfig } from '../data/defaultSchoolData';
import { AcademicPortalConfig, DEFAULT_ACADEMIC_PORTAL_DATA } from '../data/academicPortalData';
import {
  AdmissionPortalConfig,
  AdmissionApplicationRecord,
  DEFAULT_ADMISSION_PORTAL_DATA
} from '../data/admissionPortalData';
import {
  FeesPortalConfig,
  DEFAULT_FEES_PORTAL_DATA
} from '../data/feesPortalData';
import {
  CreateProjectPayload,
  LayoutPresetId,
  ProjectBundleExport,
  ProjectThemePresetId,
  WebsiteProjectMeta,
  WorkspaceBundleExport,
  WorkspaceStorageStats
} from '../types/project';
import {
  buildProjectDatabaseFromTemplate,
  PROJECT_THEME_PRESETS
} from '../data/projectTemplates';
import {
  ACTIVE_PROJECT_ID_KEY,
  calculateWorkspaceStorageStats,
  computeProjectSummaryCounts,
  deleteProjectStorageSync,
  downloadJsonFile,
  loadProjectDatabaseAsync,
  loadProjectDatabaseSync,
  loadProjectFromIndexedDB,
  loadProjectRegistry,
  saveProjectDatabaseSync,
  saveProjectRegistry,
  validateImportPayload
} from '../utils/projectStorage';
import {
  applyModuleDemoData,
  clearModuleData
} from '../utils/cmsCompletionEngine';
import { applyTypographyToRoot } from '../utils/typographyEngine';
import { hashIdCardSecret } from '../utils/publicProjection';

const LOCAL_STORAGE_KEY = 'chowkuri_school_cms_db_v5';

const toBanglaDigits = (num: number | string | undefined | null): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const PAGE_METADATA: Record<
  PageRoute,
  { titleBn: string; titleEn: string; descBn: string; descEn: string }
> = {
  '/': {
    titleBn: 'হোম পেজ',
    titleEn: 'Home',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয় প্রাতিষ্ঠানিক ওয়েব পোর্টাল। নোটিশ, ভর্তি, শিক্ষক ও একাডেমিক তথ্য।',
    descEn: 'Official web portal of Chowkuri High School, Nangalkot, Cumilla.'
  },
  '/about/': {
    titleBn: 'প্রতিষ্ঠান পরিচিতি ও ইতিহাস',
    titleEn: 'About & History',
    descBn: '১৯৯৩ সালে প্রতিষ্ঠিত চৌকুড়ী উচ্চ বিদ্যালয়ের ইতিহাস, লক্ষ্য, উদ্দেশ্য ও ব্যানবেইস স্বীকৃতি ও ভূমির বিবরণী।',
    descEn: 'History, mission, vision, recognition, and 95 decimals land records of Chowkuri High School.'
  },
  '/teachers/': {
    titleBn: 'শিক্ষক ও কর্মচারী ডিরেক্টরি',
    titleEn: 'Teachers & Staff Directory',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের কর্মরত ১৫ জন এমপিওভুক্ত শিক্ষক ও কর্মকর্তা-কর্মচারীদের পূর্ণাঙ্গ তালিকা ও প্রোফাইল।',
    descEn: 'Directory of all 15 approved MPO teachers and support staff at Chowkuri High School.'
  },
  '/committee/': {
    titleBn: 'পরিচালনা পর্ষদ ও ম্যানেজিং কমিটি',
    titleEn: 'Managing Committee & Governance',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের অনুমোদিত এডহক কমিটি ও পরিচালনা পরিষদের বিস্তারিত তথ্য।',
    descEn: 'Managing committee and governance details of Chowkuri High School.'
  },
  '/former-committee/': {
    titleBn: 'সাবেক পরিচালনা পর্ষদ ও সভাপতিবৃন্দ',
    titleEn: 'Former Managing Committee & Chairpersons',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের প্রতিষ্ঠালগ্ন থেকে দায়িত্ব পালনকারী সাবেক সভাপতি ও পরিচালনা কমিটির সম্মানিত সদস্যবৃন্দের তালিকা।',
    descEn: 'Historical directory of former chairpersons and managing committee members since establishment.'
  },
  '/students/': {
    titleBn: 'শিক্ষার্থী পরিসংখ্যান ও উপবৃত্তি তথ্য',
    titleEn: 'Student Statistics & Stipend',
    descBn: '৬ষ্ঠ থেকে ১০ম শ্রেণি পর্যন্ত ৩২১ জন শিক্ষার্থীর শ্রেণি ও বিভাগভিত্তিক পরিসংখ্যান এবং উপবৃত্তির তথ্য।',
    descEn: 'Class-wise enrollment statistics, gender ratio, and stipend records for 321 students.'
  },
  '/meritorious/': {
    titleBn: 'সকল কৃতি শিক্ষার্থীদের তালিকা',
    titleEn: 'Meritorious Students & Board Results Archive',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের এসএসসি ও পাবলিক পরীক্ষায় মেধা অর্জনকারী কৃতি শিক্ষার্থী ও বোর্ড পরীক্ষার ফলাফল।',
    descEn: 'Honoring top academic achievers, GPA 5.00 holders, scholarship recipients, and public board examination statistics.'
  },
  '/academics/': {
    titleBn: 'একাডেমিক কার্যক্রম ও সমন্বিত শিক্ষা বাতায়ন',
    titleEn: 'Academic Portal & Overview',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের একাডেমিক পরিচিতি, শ্রেণি ও বিভাগ, শিক্ষাক্রম, সিলেবাস, রুটিন, ক্যালেন্ডার, মূল্যায়ন, ফলাফল ও ডকুমেন্ট ডাউনলোড বাতায়ন।',
    descEn: 'Comprehensive academic overview, classes, curriculum, syllabus, routine, calendar, assessment, results, and documents of Chowkuri High School.'
  },
  '/academic/overview/': {
    titleBn: 'একাডেমিক পরিচিতি (Academic Overview)',
    titleEn: 'Academic Overview',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের শিক্ষাদর্শন, শিখন পরিবেশ, একাডেমিক লক্ষ্যমাত্রা এবং পাঠদান পদ্ধতির সামগ্রিক চিত্র।',
    descEn: 'Academic philosophy, learning environment, and pedagogical structure of Chowkuri High School.'
  },
  '/academic/classes/': {
    titleBn: 'শ্রেণি ও বিভাগ (Classes & Departments)',
    titleEn: 'Classes & Departments',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের ষষ্ঠ থেকে দশম শ্রেণির স্তরবিন্যাস এবং বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের বিবরণী।',
    descEn: 'Class structure from Class 6 to 10 and Science, Humanities, and Business Studies departments.'
  },
  '/academic/curriculum/': {
    titleBn: 'বিষয় ও শিক্ষাক্রম (Subjects & Curriculum)',
    titleEn: 'Subjects & Curriculum',
    descBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত আবশ্যিক, বিভাগীয় ও ঐচ্ছিক বিষয়ের কাঠামো ও মান বণ্টন।',
    descEn: 'NCTB approved compulsory, departmental, and optional subjects and curriculum framework.'
  },
  '/academic/syllabus/': {
    titleBn: 'সিলেবাস ও পাঠ্যসূচি (Syllabus)',
    titleEn: 'Academic Syllabus',
    descBn: 'ষষ্ঠ থেকে দশম শ্রেণির অর্ধবার্ষিক, বার্ষিক ও নির্বাচনী পরীক্ষার অধ্যায়ভিত্তিক পূর্ণাঙ্গ পাঠ্যসূচি।',
    descEn: 'Class-wise half-yearly, annual, and test examination syllabus for Classes 6 to 10.'
  },
  '/academic/routine/': {
    titleBn: 'ক্লাস রুটিন ও সময়সূচি (Class Routine)',
    titleEn: 'Weekly Class Routine',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের রবিবার থেকে বৃহস্পতিবার শ্রেণি ও পিরিয়ডভিত্তিক সাপ্তাহিক পাঠদান রুটিন।',
    descEn: 'Weekly period-wise class schedule from Sunday to Thursday for Classes 6 to 10.'
  },
  '/academic/exam-routine/': {
    titleBn: 'পরীক্ষার সময়সূচি (Exam Routine)',
    titleEn: 'Examination Schedule',
    descBn: 'অর্ধবার্ষিক, বার্ষিক ও এসএসসি নির্বাচনী পরীক্ষার তারিখ, বিষয় কোড, সময় এবং কক্ষ নির্দেশনা।',
    descEn: 'Half-yearly, annual, and SSC test examination schedule and room instructions.'
  },
  '/academic/calendar/': {
    titleBn: 'একাডেমিক ক্যালেন্ডার ও বর্ষপঞ্জি (Academic Calendar)',
    titleEn: 'Academic Calendar',
    descBn: 'শিক্ষাবর্ষের মোট কর্মদিবস, পরীক্ষা, জাতীয় দিবস এবং সরকারি ছুটির মাসভিত্তিক বর্ষপঞ্জি।',
    descEn: 'Annual academic calendar with working days, examination dates, national events, and holidays.'
  },
  '/academic/assessment/': {
    titleBn: 'পরীক্ষা ও মূল্যায়ন পদ্ধতি (Assessment)',
    titleEn: 'Assessment & Grading System',
    descBn: 'ধারাবাহিক ও সামষ্টিক মূল্যায়ন কাঠামো, নম্বর বণ্টন, ব্যবহারিক পরীক্ষা ও গ্রেডিং পয়েন্ট মানদণ্ড।',
    descEn: 'Formative and summative assessment rules, mark distribution, and GPA 5.00 grading scale.'
  },
  '/academic/results/': {
    titleBn: 'পরীক্ষার ফলাফল ও পরিসংখ্যান (Results)',
    titleEn: 'Academic & Board Examination Results',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের এসএসসি বোর্ড পরীক্ষার ফলাফল পরিসংখ্যান, পাসের হার এবং অভ্যন্তরীণ ফলাফল আর্কাইভ।',
    descEn: 'Public board examination (SSC) statistics, pass rates, GPA-5 achievers, and internal exam results.'
  },
  '/academic/resources/': {
    titleBn: 'পাঠ্যপুস্তক ও শিক্ষা উপকরণ (Learning Resources)',
    titleEn: 'Textbooks & Learning Resources',
    descBn: 'এনসিটিবি পাঠ্যপুস্তক পিডিএফ, মাল্টিমিডিয়া ক্লাস নোট, বিজ্ঞানাগার নির্দেশিকা ও সহায়ক শিক্ষা উপকরণ।',
    descEn: 'NCTB digital textbooks, multimedia lecture notes, science lab manuals, and question banks.'
  },
  '/academic/policies/': {
    titleBn: 'একাডেমিক নীতিমালা ও পোশাকবিধি (Academic Policies)',
    titleEn: 'Academic Policies & Uniform Code',
    descBn: 'শিক্ষার্থীদের ক্লাসে উপস্থিতি, নির্ধারিত পোশাকবিধি (ইউনিফর্ম), আচরণবিধি ও অভিভাবক নির্দেশনা।',
    descEn: 'Student attendance rules, uniform specifications, discipline policy, and promotion criteria.'
  },
  '/academic/documents/': {
    titleBn: 'একাডেমিক ডকুমেন্ট ও ডাউনলোড (Downloads & Documents)',
    titleEn: 'Academic Downloads & Official Forms',
    descBn: 'ভর্তি ফরম, প্রবেশপত্র, প্রশংসাপত্রের আবেদন, সিলেবাস ও রুটিন পিডিএফ ডাউনলোড সেন্টার।',
    descEn: 'Downloadable official forms, admission slips, testimonial applications, routines, and syllabus.'
  },
  '/notices/': {
    titleBn: 'ডিজিটাল নোটিশ বোর্ড ও বিজ্ঞপ্তি',
    titleEn: 'Digital Notice Board',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের সকল জরুরি নোটিশ, ভর্তি বিজ্ঞপ্তি, পরীক্ষার রুটিন ও ফলাফল।',
    descEn: 'All official notices, exam schedules, results, and announcements from Chowkuri High School.'
  },
  '/facilities/': {
    titleBn: 'ক্যাম্পাস অবকাঠামো ও সহশিক্ষা কার্যক্রম',
    titleEn: 'Campus Facilities & Co-Curricular',
    descBn: 'বিজ্ঞানাগার, ৩৭০০ বইয়ের লাইব্রেরি, মাল্টিমিডিয়া ক্লাসরুম, সিসিটিভি, স্কাউট, গার্লস গাইড ও খেলার মাঠের বিবরণ।',
    descEn: 'Science laboratory, 3700-book library, multimedia room, CCTV security, scouts, and sports facilities.'
  },
  '/charter/': {
    titleBn: 'সিটিজেন চার্টার ও তথ্য অধিকার (RTI)',
    titleEn: 'Citizen Charter & Right to Information',
    descBn: 'শিক্ষা মন্ত্রণালয়ের নির্দেশিকা অনুযায়ী চৌকুড়ী উচ্চ বিদ্যালয়ের সেবা প্রদান প্রতিশ্রুতি (সিটিজেন চার্টার) ও অভিযোগ প্রতিকার।',
    descEn: 'Official Citizen Charter, service delivery timelines, RTI, and Grievance Redress System.'
  },
  '/gallery/': {
    titleBn: 'ফটো ও চিত্র গ্যালারি',
    titleEn: 'Campus Photo Gallery',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের একাডেমিক ভবন, ক্লাসরুম, বার্ষিক ক্রীড়া, স্কাউট ও জাতীয় দিবসের স্থিরচিত্র।',
    descEn: 'Photo gallery of Chowkuri High School campus, classrooms, sports, and national events.'
  },
  '/admission/': {
    titleBn: 'ভর্তি তথ্য, নীতিমালা ও অনলাইন আবেদন ২০২৬',
    titleEn: 'Admission Policy, Prospectus & Online Application',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ে বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা অনুযায়ী ৬ষ্ঠ থেকে ৯ম শ্রেণির আসন, ফি, প্রসপেক্টাস ও অনলাইন ভর্তি আবেদন।',
    descEn: 'Official admission policy, seat capacity, prospectus download, and online admission application with instant admit slip.'
  },
  '/admission/form': {
    titleBn: 'অনলাইন ভর্তি ও রেজিস্ট্রেশন ফরম (৫ পৃষ্ঠা PDF)',
    titleEn: 'Official 5-Page Admission & Registration Form',
    descBn: 'এনসিটিবি বিষয় তালিকা, উপবৃত্তি (HSP-MIS), ব্যানবেইস UID ও প্রবেশপত্রসহ পূর্ণাঙ্গ ৫ পৃষ্ঠার অফিশিয়াল ভর্তি আবেদন ফরম ও PDF ডাউনলোড।',
    descEn: 'Complete 5-page official school admission & registration form with NCTB subjects, HSP-MIS stipend, BANBEIS UID, and Admit Card PDF.'
  },
  '/upobritti/form': {
    titleBn: 'সমন্বিত উপবৃত্তি (HSP-MIS) আবেদন ফরম (৫ পৃষ্ঠা PDF)',
    titleEn: 'Integrated Upobritti (HSP-MIS) 5-Page Application Form',
    descBn: 'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের সমন্বিত উপবৃত্তি কর্মসূচির ৩০টি আর্থ-সামাজিক প্রশ্ন ও স্বাক্ষরসহ ৫ পৃষ্ঠার আবেদন ফরম।',
    descEn: 'Official 5-page Integrated Upobritti (HSP-MIS) stipend application form with 30 socioeconomic questions and direct PDF export.'
  },
  '/fees/': {
    titleBn: 'টিউশন ও সেশন ফি নীতিমালা এবং ফ্রি-স্টুডেন্টশিপ বাতায়ন',
    titleEn: 'Tuition & Session Fee Policy, Waivers & Calculator',
    descBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ফি নীতিমালা অনুযায়ী চৌকুড়ী উচ্চ বিদ্যালয়ের শ্রেণিভিত্তিক মাসিক বেতন, সেশন ফি খাত, ক্যালকুলেটর ও বৃত্তি সুবিধা।',
    descEn: 'Official Non-Government Secondary School Tuition Fee Policy, class-wise monthly fees, itemized session fee breakdown, and waiver calculator.'
  },
  '/contact/': {
    titleBn: 'যোগাযোগ ও অবস্থান মানচিত্র',
    titleEn: 'Contact & Location',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের পোস্টাল ঠিকানা, ফোন নম্বর, ইমেইল, জরুরি সরকারি হেল্পলাইন ও অনলাইন বার্তা ফরম।',
    descEn: 'Official contact address, phone, email, and online inquiry form for Chowkuri High School.'
  },
  '/online-school/': {
    titleBn: 'অনলাইন স্কুল ও শিক্ষক বাতায়ন ডিজিটাল কনটেন্ট হাব',
    titleEn: 'Digital Online School & Batayon Content Hub',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের শিক্ষকদের ডিজিটাল ভিডিও ক্লাস এবং জাতীয় শিক্ষক বাতায়নের মাল্টিমিডিয়া প্রেজেন্টেশন ও রিসোর্স লাইব্রেরি।',
    descEn: 'Digital video classes by Chowkuri High School teachers and aggregated multimedia educational contents from Shikkhok Batayon.'
  },
  '/privacy-policy/': {
    titleBn: 'গোপনীয়তা নীতিমালা (Privacy Policy)',
    titleEn: 'Privacy Policy',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের ওয়েব পোর্টালের গোপনীয়তা নীতিমালা, তথ্য সুরক্ষা, কুকি ও বিজ্ঞাপন স্বচ্ছতা নির্দেশিকা।',
    descEn: 'Official Privacy Policy, data protection, cookies, and Google AdSense transparency disclosure of Chowkuri High School.'
  },
  '/terms/': {
    titleBn: 'ব্যবহারের শর্তাবলি (Terms & Conditions)',
    titleEn: 'Terms & Conditions',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের ডিজিটাল পোর্টাল ব্যবহারের শর্তাবলি, মেধাস্বত্ব ও ব্যবহারকারীর দায়িত্বশীলতা।',
    descEn: 'Terms and Conditions governing use of the official web portal of Chowkuri High School.'
  },
  '/disclaimer/': {
    titleBn: 'ডিসক্লেইমার ও সম্পাদকীয় নীতিমালা',
    titleEn: 'Disclaimer & Editorial Policy',
    descBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের প্রাতিষ্ঠানিক তথ্যের উৎস, সম্পাদকীয় দায়বদ্ধতা এবং ডিসক্লেইমার।',
    descEn: 'Editorial responsibility, institutional information disclaimer, and external links policy of Chowkuri High School.'
  },
  '/cms': {
    titleBn: 'EduSite Studio — অফলাইন ওয়েবসাইট বিল্ডার ও সিএমএস',
    titleEn: 'EduSite Studio — Offline Website Builder & CMS',
    descBn: 'অফলাইন-ফার্স্ট এডুকেশনাল কন্টেন্ট ম্যানেজমেন্ট সিস্টেম ও স্ট্যাটিক মাল্টি-পেজ জেনারেটর সফটওয়্যার।',
    descEn: 'Offline-first EduSite Studio desktop & web software for building multi-page school websites.'
  },
  '/studio': {
    titleBn: 'EduSite Creator Engine — মাল্টি-ওয়েবসাইট ক্রিয়েটর ড্যাশবোর্ড',
    titleEn: 'EduSite Creator Engine — Multi-Website Studio Dashboard',
    descBn: 'স্কুল, কলেজ, মাদ্রাসা ও কারিগরি প্রতিষ্ঠানের একাধিক ওয়েবসাইট তৈরি, পরিচালনা ও এক্সপোর্ট করার কেন্দ্রীয় ড্যাশবোর্ড।',
    descEn: 'Central multi-website creator engine and project management dashboard for educational institutions.'
  }
};

export function getDynamicPageMetadata(
  route: PageRoute,
  data: SchoolDatabase
): { titleBn: string; titleEn: string; descBn: string; descEn: string } {
  const base = PAGE_METADATA[route] || PAGE_METADATA['/'];
  const nameBn = data.profile?.nameBn || 'চৌকুড়ী উচ্চ বিদ্যালয়';
  const nameEn = data.profile?.nameEn || 'Chowkuri High School';
  const estYearRaw = (data.profile?.estDate || '1993').split('-')[0];
  const estYearBn = toBanglaDigits(estYearRaw);
  const landDecBn = toBanglaDigits(data.profile?.totalLandDecimals || 95);
  const landDecEn = String(data.profile?.totalLandDecimals || 95);
  const staffCountNum = (data.staff || []).length || 15;
  const staffCountBn = toBanglaDigits(staffCountNum);
  const staffCountEn = String(staffCountNum);
  const totalStudentsNum =
    (data.studentStats || []).reduce((acc, s) => acc + (Number(s.totalStudents) || 0), 0) || 321;
  const totalStudentsBn = toBanglaDigits(totalStudentsNum);
  const totalStudentsEn = String(totalStudentsNum);

  const replaceDynamicTokens = (str: string) =>
    str
      .replace(/চৌকুড়ী উচ্চ বিদ্যালয়ের/g, `${nameBn}-এর`)
      .replace(/চৌকুড়ী উচ্চ বিদ্যালয়ে/g, `${nameBn}-এ`)
      .replace(/চৌকুড়ী উচ্চ বিদ্যালয়/g, nameBn)
      .replace(/Chowkuri High School/g, nameEn)
      .replace(/১৯৯৩/g, estYearBn)
      .replace(/৯৫/g, landDecBn)
      .replace(/95/g, landDecEn)
      .replace(/১৫/g, staffCountBn)
      .replace(/15/g, staffCountEn)
      .replace(/৩২১/g, totalStudentsBn)
      .replace(/321/g, totalStudentsEn);

  const customPageSeo = data.seo?.pageSeo?.[route];

  return {
    titleBn: customPageSeo?.titleBn || replaceDynamicTokens(base.titleBn),
    titleEn: customPageSeo?.titleEn || replaceDynamicTokens(base.titleEn),
    descBn: customPageSeo?.descriptionBn || replaceDynamicTokens(base.descBn),
    descEn: customPageSeo?.descriptionEn || replaceDynamicTokens(base.descEn)
  };
}

export const VALID_PUBLIC_ROUTES: PageRoute[] = [
  '/',
  '/about/',
  '/teachers/',
  '/committee/',
  '/former-committee/',
  '/students/',
  '/meritorious/',
  '/academics/',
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
  '/notices/',
  '/facilities/',
  '/charter/',
  '/gallery/',
  '/admission/',
  '/admission/form',
  '/upobritti/form',
  '/fees/',
  '/contact/',
  '/online-school/',
  '/privacy-policy/',
  '/terms/',
  '/disclaimer/'
];

export function resolvePublicRoute(rawInput: string): {
  route: PageRoute;
  isUnknown: boolean;
  displayPath: string;
} {
  let cleaned = (rawInput || '').trim();
  if (!cleaned) {
    return { route: '/', isUnknown: false, displayPath: '/' };
  }
  // Strip protocol + domain if user pasted a full URL
  cleaned = cleaned.replace(/^https?:\/\/[^/]+/i, '');
  // Strip query string and hash for route matching
  const pathOnly = cleaned.split(/[?#]/)[0].trim().replace(/\/index\.html$/i, '');
  if (!pathOnly || pathOnly === '/') {
    return { route: '/', isUnknown: false, displayPath: '/' };
  }
  const withLeading = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
  const withoutTrailing = withLeading.replace(/\/+$/, '').toLowerCase() as PageRoute;
  if (VALID_PUBLIC_ROUTES.includes(withoutTrailing)) {
    return { route: withoutTrailing, isUnknown: false, displayPath: withoutTrailing };
  }
  const withTrailing = withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  const lowerCandidate = withTrailing.toLowerCase() as PageRoute;
  if (VALID_PUBLIC_ROUTES.includes(lowerCandidate)) {
    return { route: lowerCandidate, isUnknown: false, displayPath: lowerCandidate };
  }
  return { route: '/', isUnknown: true, displayPath: withLeading };
}

function normalizePathToRoute(pathname: string): PageRoute {
  const validRoutes: PageRoute[] = [
    ...VALID_PUBLIC_ROUTES,
    '/cms',
    '/studio'
  ];

  // Check URL query param (?page=...) or hash (#/...) for direct routing fallback
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const pageParam = searchParams.get('page') || searchParams.get('route');
    if (pageParam) {
      const cleanParam = pageParam.trim().replace(/^\/+|\/+$/g, '');
      if (!cleanParam) return '/';
      if (cleanParam === 'cms') return '/cms';
      if (cleanParam === 'studio') return '/studio';
      const bareCandidate = `/${cleanParam}` as PageRoute;
      if (validRoutes.includes(bareCandidate)) return bareCandidate;
      const candidate = `/${cleanParam}/` as PageRoute;
      if (validRoutes.includes(candidate)) return candidate;
    }
    if (window.location.hash && window.location.hash.startsWith('#/')) {
      const cleanHash = window.location.hash.slice(1).trim().replace(/\/index\.html$/i, '');
      if (cleanHash === '/cms' || cleanHash.startsWith('/cms/')) return '/cms';
      if (cleanHash === '/studio' || cleanHash.startsWith('/studio/')) return '/studio';
      const hashBare = cleanHash.replace(/\/+$/, '') as PageRoute;
      if (validRoutes.includes(hashBare)) return hashBare;
      const hashTrailing = cleanHash.endsWith('/') ? cleanHash : `${cleanHash}/`;
      if (validRoutes.includes(hashTrailing as PageRoute)) return hashTrailing as PageRoute;
    }
  } catch {
    // Ignore URL parsing errors
  }

  const clean = pathname.trim().replace(/\/index\.html$/i, '');
  if (!clean || clean === '/') return '/';
  if (clean === '/cms' || clean.startsWith('/cms/')) return '/cms';
  if (clean === '/studio' || clean.startsWith('/studio/')) return '/studio';
  const bare = clean.replace(/\/+$/, '') as PageRoute;
  if (validRoutes.includes(bare)) {
    return bare;
  }
  const withTrailing = clean.endsWith('/') ? clean : `${clean}/`;
  if (validRoutes.includes(withTrailing as PageRoute)) {
    return withTrailing as PageRoute;
  }
  return '/';
}

function normalizeMenuItemsList(savedMenuItems?: MenuItemConfig[]): MenuItemConfig[] {
  if (!Array.isArray(savedMenuItems) || savedMenuItems.length === 0) {
    return defaultSchoolData.menuItems || [];
  }

  // Upgrade 'academics' to root parent menu item 'একাডেমিক' with 12 dedicated sub-pages
  const items: MenuItemConfig[] = savedMenuItems.map((m) => {
    if (m.id === 'academics' || m.route === '/academics/') {
      return {
        ...m,
        id: 'academics',
        route: '/academics/',
        labelBn: 'একাডেমিক',
        labelEn: 'Academic',
        iconName: 'BookOpen',
        parentGroup: 'none',
        parentGroupLabelBn: undefined,
        folderId: undefined,
        parentId: undefined,
        visible: m.visible !== false
      };
    }
    if (m.id === 'admission' || m.route === '/admission/') {
      return {
        ...m,
        id: 'admission',
        route: '/admission/',
        labelBn: m.labelBn || 'ভর্তি তথ্য',
        labelEn: m.labelEn || 'Admission',
        iconName: m.iconName || 'ClipboardEdit',
        parentGroup: 'none',
        parentGroupLabelBn: undefined,
        folderId: undefined,
        parentId: undefined,
        visible: m.visible !== false
      };
    }
    if (m.id === 'online_school' || m.route === '/online-school/') {
      return {
        ...m,
        id: 'online_school',
        route: '/online-school/',
        labelBn: m.labelBn || 'অনলাইন স্কুল',
        labelEn: m.labelEn || 'Online School',
        iconName: m.iconName || 'Laptop',
        parentGroup: 'none',
        parentGroupLabelBn: undefined,
        folderId: undefined,
        parentId: undefined,
        visible: m.visible !== false
      };
    }
    return m;
  });

  const requiredAcademicChildren: MenuItemConfig[] = [
    { id: 'acad_overview', route: '/academic/overview/', labelBn: 'একাডেমিক পরিচিতি', labelEn: 'Academic Overview', iconName: 'Compass', parentId: 'academics', parentGroup: 'none', visible: true, order: 1 },
    { id: 'acad_classes', route: '/academic/classes/', labelBn: 'শ্রেণি ও বিভাগ', labelEn: 'Classes & Departments', iconName: 'Layers', parentId: 'academics', parentGroup: 'none', visible: true, order: 2 },
    { id: 'acad_curriculum', route: '/academic/curriculum/', labelBn: 'বিষয় ও শিক্ষাক্রম', labelEn: 'Subjects & Curriculum', iconName: 'BookOpen', parentId: 'academics', parentGroup: 'none', visible: true, order: 3 },
    { id: 'acad_syllabus', route: '/academic/syllabus/', labelBn: 'সিলেবাস', labelEn: 'Syllabus', iconName: 'FileText', parentId: 'academics', parentGroup: 'none', visible: true, order: 4 },
    { id: 'acad_routine', route: '/academic/routine/', labelBn: 'ক্লাস রুটিন', labelEn: 'Class Routine', iconName: 'Clock', parentId: 'academics', parentGroup: 'none', visible: true, order: 5 },
    { id: 'acad_exam_routine', route: '/academic/exam-routine/', labelBn: 'পরীক্ষার সময়সূচি', labelEn: 'Exam Routine', iconName: 'CalendarCheck', parentId: 'academics', parentGroup: 'none', visible: true, order: 6 },
    { id: 'acad_calendar', route: '/academic/calendar/', labelBn: 'একাডেমিক ক্যালেন্ডার', labelEn: 'Academic Calendar', iconName: 'CalendarDays', parentId: 'academics', parentGroup: 'none', visible: true, order: 7 },
    { id: 'acad_assessment', route: '/academic/assessment/', labelBn: 'পরীক্ষা ও মূল্যায়ন', labelEn: 'Assessment', iconName: 'ClipboardCheck', parentId: 'academics', parentGroup: 'none', visible: true, order: 8 },
    { id: 'acad_results', route: '/academic/results/', labelBn: 'পরীক্ষার ফলাফল', labelEn: 'Results', iconName: 'Award', parentId: 'academics', parentGroup: 'none', visible: true, order: 9 },
    { id: 'acad_resources', route: '/academic/resources/', labelBn: 'পাঠ্যপুস্তক ও শিক্ষা উপকরণ', labelEn: 'Learning Resources', iconName: 'Library', parentId: 'academics', parentGroup: 'none', visible: true, order: 10 },
    { id: 'acad_policies', route: '/academic/policies/', labelBn: 'একাডেমিক নীতিমালা', labelEn: 'Academic Policies', iconName: 'ShieldCheck', parentId: 'academics', parentGroup: 'none', visible: true, order: 11 },
    { id: 'acad_documents', route: '/academic/documents/', labelBn: 'একাডেমিক ডকুমেন্ট', labelEn: 'Downloads & Documents', iconName: 'FolderDown', parentId: 'academics', parentGroup: 'none', visible: true, order: 12 }
  ];

  const acadIdx = items.findIndex((m) => m.id === 'academics');
  const missingAcadChildren = requiredAcademicChildren.filter(
    (rc) => !items.some((m) => m.id === rc.id || m.route === rc.route)
  );
  if (missingAcadChildren.length > 0) {
    if (acadIdx !== -1) {
      items.splice(acadIdx + 1, 0, ...missingAcadChildren);
    } else {
      items.push(...missingAcadChildren);
    }
  }

  if (!items.some((m) => m.id === 'fees' || m.route === '/fees/')) {
    const feesMenu: MenuItemConfig = {
      id: 'fees',
      route: '/fees/',
      labelBn: 'ফি ও বেতন',
      labelEn: 'Tuition & Fees',
      iconName: 'CreditCard',
      parentGroup: 'none',
      visible: true,
      order: 20
    };
    const admissionIdx = items.findIndex((m) => m.id === 'admission' || m.route === '/admission/');
    if (admissionIdx !== -1) {
      items.splice(admissionIdx + 1, 0, feesMenu);
    } else {
      items.push(feesMenu);
    }
  }

  if (!items.some((m) => m.id === 'online_school' || m.route === '/online-school/')) {
    const onlineMenu: MenuItemConfig = {
      id: 'online_school',
      route: '/online-school/',
      labelBn: 'অনলাইন স্কুল',
      labelEn: 'Online School',
      iconName: 'Laptop',
      parentGroup: 'none',
      visible: true,
      order: 21
    };
    const noticesIdx = items.findIndex((m) => m.id === 'notices');
    if (noticesIdx !== -1) {
      items.splice(noticesIdx, 0, onlineMenu);
    } else {
      items.push(onlineMenu);
    }
  }

  return items.map((m, idx) => ({ ...m, order: idx + 1 }));
}

function normalizeSectionsList(savedSections?: SectionConfig[]): SectionConfig[] {
  if (!Array.isArray(savedSections) || savedSections.length === 0) {
    return defaultSchoolData.sections;
  }
  // Deduplicate by section id so no section ever renders twice
  const seenIds = new Set<string>();
  const deduped = savedSections.filter((s) => {
    if (!s || !s.id || seenIds.has(s.id)) return false;
    seenIds.add(s.id);
    return true;
  });
  const sorted = [...deduped].sort((a, b) => a.order - b.order);

  if (!sorted.some((s) => s.id === 'online_school')) {
    const onlineSec: SectionConfig = {
      id: 'online_school',
      nameBn: 'অনলাইন স্কুল ও শিক্ষক বাতায়ন হাব',
      nameEn: 'Online School & Batayon Hub',
      visible: true,
      order: 9,
      bgStyle: 'tinted'
    };
    const recentIdx = sorted.findIndex((s) => s.id === 'recent_activities');
    if (recentIdx !== -1) {
      sorted.splice(recentIdx + 1, 0, onlineSec);
    } else {
      sorted.push(onlineSec);
    }
  }

  if (!sorted.some((s) => s.id === 'recent_activities')) {
    const serviceIdx = sorted.findIndex((s) => s.id === 'service_boxes');
    const recentSec: SectionConfig = {
      id: 'recent_activities',
      nameBn: 'সাম্প্রতিক কার্যক্রম (ফুল-পেইজ ফটো স্লাইডার)',
      nameEn: 'Recent Activities Photo Slider',
      visible: true,
      order: 5,
      bgStyle: 'slate'
    };
    if (serviceIdx !== -1) {
      sorted.splice(serviceIdx, 0, recentSec);
    } else {
      sorted.push(recentSec);
    }
  }

  if (!sorted.some((s) => s.id === 'social_media')) {
    const recentIdx = sorted.findIndex((s) => s.id === 'recent_activities');
    const socialSec: SectionConfig = {
      id: 'social_media',
      nameBn: 'সোস্যাল মিডিয়া অ্যাকটিভিটি (মোবাইল ফ্রেম ক্যারোসেল)',
      nameEn: 'Social Media Activity Cards',
      visible: true,
      order: 6,
      bgStyle: 'white'
    };
    if (recentIdx !== -1) {
      sorted.splice(recentIdx + 1, 0, socialSec);
    } else {
      sorted.push(socialSec);
    }
  }

  if (!sorted.some((s) => s.id === 'meritorious_calendar')) {
    const teachersIdx = sorted.findIndex(
      (s) => s.id === 'teachers_carousel' || s.id === 'teachers'
    );
    const meritSec: SectionConfig = {
      id: 'meritorious_calendar',
      nameBn: 'কৃতি শিক্ষার্থী ও একাডেমিক বর্ষপঞ্জি',
      nameEn: 'Meritorious Students & Academic Calendar',
      visible: true,
      order: 10,
      bgStyle: 'white'
    };
    if (teachersIdx !== -1) {
      sorted.splice(teachersIdx + 1, 0, meritSec);
    } else {
      sorted.push(meritSec);
    }
  }

  return sorted.map((s, idx) => {
    const defSec = defaultSchoolData.sections.find((d) => d.id === s.id);
    return {
      ...defSec,
      ...s,
      nameBn: s.nameBn || defSec?.nameBn || s.id,
      bgStyle: s.bgStyle || defSec?.bgStyle || 'white',
      badgeBn: s.badgeBn !== undefined ? s.badgeBn : defSec?.badgeBn,
      titleBn: s.titleBn !== undefined ? s.titleBn : defSec?.titleBn,
      subtitleBn: s.subtitleBn !== undefined ? s.subtitleBn : defSec?.subtitleBn,
      ctaTextBn: s.ctaTextBn !== undefined ? s.ctaTextBn : defSec?.ctaTextBn,
      secondaryTitleBn: s.secondaryTitleBn !== undefined ? s.secondaryTitleBn : defSec?.secondaryTitleBn,
      secondaryBadgeBn: s.secondaryBadgeBn !== undefined ? s.secondaryBadgeBn : defSec?.secondaryBadgeBn,
      order: idx + 1
    };
  });
}

function sanitizeHeroBannerSvgUrl(url?: string): string {
  if (!url || !url.startsWith('data:image/svg+xml;utf8,')) return url || '';
  try {
    const rawSvg = decodeURIComponent(url.slice('data:image/svg+xml;utf8,'.length));
    if (rawSvg.includes('viewBox="0 0 1280 360"') && rawSvg.includes('<text')) {
      const cleanedSvg = rawSvg.replace(/<text[\s\S]*?<\/text>/g, '').trim();
      return `data:image/svg+xml;utf8,${encodeURIComponent(cleanedSvg)}`;
    }
  } catch {
    // ignore decode errors
  }
  return url;
}

interface SchoolContextType {
  data: SchoolDatabase;
  language: 'bn' | 'en';
  setLanguage: (lang: 'bn' | 'en') => void;
  currentRoute: PageRoute;
  isUnknownRoute: boolean;
  isLivePreviewFrame: boolean;
  navigateTo: (route: PageRoute) => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  activeAdminTab: string;
  setActiveAdminTab: (tab: string) => void;

  // Actions
  updateProfile: (profile: Partial<SchoolProfile>) => void;
  updateHeaderFooter: (config: Partial<HeaderFooterConfig>) => void;
  updateMenuItems: (items: MenuItemConfig[]) => void;

  addSliderItem: (slide: Omit<SliderItem, 'id'>) => void;
  updateSliderItem: (id: string, slide: Partial<SliderItem>) => void;
  deleteSliderItem: (id: string) => void;

  addRecentActivity: (activity: Omit<RecentActivityItem, 'id'>) => void;
  updateRecentActivity: (id: string, activity: Partial<RecentActivityItem>) => void;
  deleteRecentActivity: (id: string) => void;
  moveRecentActivity: (index: number, direction: 'up' | 'down') => void;

  updateSocialMediaConfig: (config: Partial<SocialMediaConfig>) => void;
  addSocialMediaPost: (post: Omit<SocialMediaPostItem, 'id'>) => void;
  updateSocialMediaPost: (id: string, post: Partial<SocialMediaPostItem>) => void;
  deleteSocialMediaPost: (id: string) => void;

  addServiceBox: (box: Omit<ServiceBoxItem, 'id'>) => void;
  updateServiceBox: (id: string, box: Partial<ServiceBoxItem>) => void;
  deleteServiceBox: (id: string) => void;

  addEmergencyHotline: (item: Omit<EmergencyHotlineRecord, 'id' | 'order'>) => void;
  updateEmergencyHotline: (id: string, patch: Partial<EmergencyHotlineRecord>) => void;
  deleteEmergencyHotline: (id: string) => void;
  moveEmergencyHotline: (index: number, direction: 'up' | 'down') => void;

  updateStaffMember: (id: string, staff: Partial<StaffMember>) => void;
  addStaffMember: (staff: Omit<StaffMember, 'id' | 'sl'>) => void;
  deleteStaffMember: (id: string) => void;
  addFormerTeacher: (teacher: Omit<FormerTeacher, 'id' | 'sl'>) => void;
  updateFormerTeacher: (id: string, patch: Partial<FormerTeacher>) => void;
  deleteFormerTeacher: (id: string) => void;
  updateStaffAnalytics: (analytics: Partial<StaffAnalyticsConfig>) => void;
  updateIdCardConfig: (config: Partial<IdCardCustomizerConfig>) => void;

  updateCommitteeMember: (id: string, member: Partial<CommitteeMember>) => void;
  addCommitteeMember: (member: Omit<CommitteeMember, 'id' | 'sl'>) => void;
  deleteCommitteeMember: (id: string) => void;

  updateFormerCommitteeMember: (id: string, member: Partial<FormerCommitteeMember>) => void;
  addFormerCommitteeMember: (member: Omit<FormerCommitteeMember, 'id' | 'sl'>) => void;
  deleteFormerCommitteeMember: (id: string) => void;

  addCommitteeSlide: (slide: Omit<CommitteeSliderItem, 'id'>) => void;
  updateCommitteeSlide: (id: string, patch: Partial<CommitteeSliderItem>) => void;
  deleteCommitteeSlide: (id: string) => void;

  updateStudentStats: (stats: ClassStudentStat[]) => void;

  addNotice: (notice: Omit<NoticeItem, 'id'>) => void;
  updateNotice: (id: string, notice: Partial<NoticeItem>) => void;
  deleteNotice: (id: string) => void;
  updateNoticeBoardConfig: (config: Partial<NoticeBoardConfig>) => void;

  updateFacility: (id: string, facility: Partial<FacilityItem>) => void;
  addFacility: (facility: Omit<FacilityItem, 'id'>) => void;
  deleteFacility: (id: string) => void;
  updateInfrastructureConfig: (config: Partial<InfrastructureConfig>) => void;

  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  deleteGalleryItem: (id: string) => void;

  // Meritorious Students, Board Results & Academic Calendar
  addMeritoriousStudent: (student: Omit<MeritoriousStudent, 'id'>) => void;
  updateMeritoriousStudent: (id: string, student: Partial<MeritoriousStudent>) => void;
  deleteMeritoriousStudent: (id: string) => void;
  moveMeritoriousStudent: (index: number, direction: 'up' | 'down') => void;

  addBoardResult: (result: Omit<BoardResultStat, 'id'>) => void;
  updateBoardResult: (id: string, result: Partial<BoardResultStat>) => void;
  deleteBoardResult: (id: string) => void;

  addCalendarEvent: (item: Omit<AcademicCalendarItem, 'id'>) => void;
  updateCalendarEvent: (id: string, item: Partial<AcademicCalendarItem>) => void;
  deleteCalendarEvent: (id: string) => void;

  // Unified Academic Portal Suite CRUD
  updateAcademicPortal: (configUpdate: Partial<AcademicPortalConfig>) => void;
  resetAcademicPortal: () => void;

  // Admission Portal & Online Applicant CRM CRUD
  updateAdmissionPortal: (configUpdate: Partial<AdmissionPortalConfig>) => void;
  resetAdmissionPortal: () => void;
  submitAdmissionApplication: (
    app: Omit<AdmissionApplicationRecord, 'id' | 'trackingId' | 'submittedAt' | 'status'>
  ) => AdmissionApplicationRecord;
  updateAdmissionApplicationStatus: (
    id: string,
    status: AdmissionApplicationRecord['status'],
    remarksBn?: string
  ) => void;
  deleteAdmissionApplication: (id: string) => void;

  // Integrated Upobritti (HSP-MIS) Applications CRM
  submitUpobrittiApplication: (
    app: Omit<UpobrittiApplicationRecord, 'id' | 'trackingId' | 'submittedAt' | 'status'>
  ) => UpobrittiApplicationRecord;
  updateUpobrittiApplicationStatus: (
    id: string,
    status: UpobrittiApplicationRecord['status'],
    remarksBn?: string
  ) => void;
  deleteUpobrittiApplication: (id: string) => void;

  // Tuition & Fees Policy Portal CRUD
  updateFeesPortal: (configUpdate: Partial<FeesPortalConfig>) => void;
  resetFeesPortal: () => void;

  // Citizen Charter CRUD
  updateCharterConfig: (config: Partial<CitizenCharterPageConfig>) => void;
  addCharterService: (service: Omit<CitizenCharterService, 'id' | 'sl'>) => void;
  updateCharterService: (id: string, service: Partial<CitizenCharterService>) => void;
  deleteCharterService: (id: string) => void;
  moveCharterService: (index: number, direction: 'up' | 'down') => void;
  resetCitizenCharter: () => void;
  // Online School & Batayon Aggregator
  updateOnlineSchoolConfig: (config: Partial<OnlineSchoolConfig>) => void;
  addOnlineClass: (item: Omit<OnlineClassItem, 'id'>) => void;
  updateOnlineClass: (id: string, patch: Partial<OnlineClassItem>) => void;
  deleteOnlineClass: (id: string) => void;
  moveOnlineClass: (index: number, direction: 'up' | 'down') => void;

  updateSeo: (seo: Partial<SeoSettings>) => void;
  updateTheme: (theme: Partial<ThemeConfig>) => void;
  updateAdsConfig: (config: Partial<AdsModuleConfig>) => void;
  updateAdSlot: (slotId: AdPlacementZoneId, patch: Partial<AdSlotConfig>) => void;

  reorderSections: (newSections: SectionConfig[]) => void;
  toggleSectionVisibility: (id: string) => void;
  moveSection: (index: number, direction: 'up' | 'down') => void;
  updateSectionConfig: (id: string, patch: Partial<SectionConfig>) => void;

  resetToDefault: () => void;
  importDatabase: (importedData: SchoolDatabase) => boolean;

  // Multi-Website Creator Engine State & Actions
  projects: WebsiteProjectMeta[];
  activeProjectId: string;
  activeProjectMeta: WebsiteProjectMeta;
  storageStats: WorkspaceStorageStats;
  switchProject: (projectId: string, navigateTarget?: PageRoute) => void;
  createProject: (
    payload: CreateProjectPayload,
    openTarget?: 'preview' | 'cms' | 'studio'
  ) => WebsiteProjectMeta;
  cloneProject: (sourceProjectId: string) => WebsiteProjectMeta | null;
  deleteProject: (projectId: string) => boolean;
  updateProjectMeta: (projectId: string, patch: Partial<WebsiteProjectMeta>) => void;
  applyProjectThemePreset: (
    projectId: string,
    presetId: ProjectThemePresetId,
    layoutPreset?: LayoutPresetId
  ) => void;
  exportProjectJson: (projectId: string) => void;
  importProjectJson: (rawJson: string) => { success: boolean; message: string };
  exportAllWorkspaceJson: () => void;
  importAllWorkspaceJson: (rawJson: string) => { success: boolean; message: string };
  loadModuleDemoData: (moduleId: string) => string;
  clearModuleContent: (moduleId: string) => string;
  getProjectUsersAndGate: (
    projectId: string
  ) => Promise<{ users: CmsUserAccount[]; requireCmsLogin: boolean }>;
  updateProjectUsers: (
    projectId: string,
    users: CmsUserAccount[],
    requireCmsLogin: boolean
  ) => Promise<void>;

  // Standalone Hosted CMS, Media Library & Multi-Role User System
  isStandaloneMode: boolean;
  setPreviewStandaloneMode: (standalone: boolean) => void;
  currentCmsUser: CmsUserAccount | null;
  isCmsAuthenticated: boolean;
  loginCmsUser: (username: string, password: string) => { success: boolean; message: string };
  logoutCmsUser: () => void;
  switchCmsUserQuick: (userId: string) => void;
  addMediaAsset: (asset: Omit<MediaAssetItem, 'id' | 'createdAt'>) => MediaAssetItem;
  updateMediaAsset: (id: string, patch: Partial<MediaAssetItem>) => void;
  deleteMediaAsset: (id: string) => void;
  addCmsUser: (user: Omit<CmsUserAccount, 'id' | 'createdAt'>) => void;
  updateCmsUser: (id: string, patch: Partial<CmsUserAccount>) => void;
  deleteCmsUser: (id: string) => void;
  logCmsActivity: (actionBn: string, moduleId: string) => void;
  clearActivityLogs: () => void;
  updateHostingConfig: (patch: Partial<HostingSystemConfig>) => void;
  serverSyncStatus: 'local' | 'syncing' | 'synced' | 'error';
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

function parseAndNormalizeSchoolDb(parsed: any): SchoolDatabase {
  if (parsed && parsed._isCleanProject) {
    const cleanRes = {
      ...defaultSchoolData,
      ...parsed,
      _isCleanProject: true,
      profile: {
        ...defaultSchoolData.profile,
        ...(parsed.profile || {}),
        heroBannerSlides: Array.isArray(parsed.profile?.heroBannerSlides)
          ? parsed.profile.heroBannerSlides
          : [],
        historyMilestones: Array.isArray(parsed.profile?.historyMilestones)
          ? parsed.profile.historyMilestones
          : []
      },
      headerFooter: {
        ...defaultSchoolData.headerFooter,
        ...(parsed.headerFooter || {})
      },
      menuItems: normalizeMenuItemsList(parsed.menuItems),
      sliderItems: Array.isArray(parsed.sliderItems) ? parsed.sliderItems : [],
      recentActivities: Array.isArray(parsed.recentActivities) ? parsed.recentActivities : [],
      socialMedia: {
        ...defaultSchoolData.socialMedia!,
        ...(parsed.socialMedia || {}),
        posts: Array.isArray(parsed.socialMedia?.posts) ? parsed.socialMedia.posts : []
      },
      serviceBoxes: Array.isArray(parsed.serviceBoxes) ? parsed.serviceBoxes : [],
      notices: Array.isArray(parsed.notices) ? parsed.notices : [],
      staff: Array.isArray(parsed.staff) ? parsed.staff : [],
      studentStats: Array.isArray(parsed.studentStats) ? parsed.studentStats : [],
      meritoriousStudents: Array.isArray(parsed.meritoriousStudents)
        ? parsed.meritoriousStudents
        : [],
      boardResults: Array.isArray(parsed.boardResults) ? parsed.boardResults : [],
      academicCalendar: Array.isArray(parsed.academicCalendar) ? parsed.academicCalendar : [],
      facilities: Array.isArray(parsed.facilities) ? parsed.facilities : [],
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      committee: Array.isArray(parsed.committee) ? parsed.committee : [],
      formerCommittee: Array.isArray(parsed.formerCommittee) ? parsed.formerCommittee : [],
      citizenCharter: Array.isArray(parsed.citizenCharter) ? parsed.citizenCharter : [],
      onlineClasses: Array.isArray(parsed.onlineClasses) ? parsed.onlineClasses : [],
      sections: normalizeSectionsList(parsed.sections),
      seo: { ...defaultSchoolData.seo, ...(parsed.seo || {}) },
      theme: { ...defaultSchoolData.theme, ...(parsed.theme || {}) },
      mediaLibrary: Array.isArray(parsed.mediaLibrary)
        ? parsed.mediaLibrary
        : buildDefaultMediaLibrary(parsed),
      cmsUsers:
        Array.isArray(parsed.cmsUsers) && parsed.cmsUsers.length > 0
          ? parsed.cmsUsers
          : buildDefaultCmsUsers(parsed),
      activityLogs: Array.isArray(parsed.activityLogs)
        ? parsed.activityLogs
        : buildDefaultActivityLogs(parsed),
      hostingConfig: {
        ...DEFAULT_HOSTING_CONFIG,
        ...(parsed.hostingConfig || {})
      }
    } as SchoolDatabase;
    return cleanRes;
  }
  const mergedFacilities =
    Array.isArray(parsed.facilities) && parsed.facilities.length > 0
      ? parsed.facilities.map((f: FacilityItem, idx: number) => ({
          ...f,
          imageUrl:
            f.imageUrl ||
            defaultSchoolData.facilities.find((df) => df.id === f.id)?.imageUrl ||
            defaultSchoolData.facilities[idx % defaultSchoolData.facilities.length]?.imageUrl
        }))
      : defaultSchoolData.facilities;

  return {
    ...defaultSchoolData,
    ...parsed,
    profile: {
      ...defaultSchoolData.profile,
      ...parsed.profile,
      heroBannerUrl: sanitizeHeroBannerSvgUrl(
        parsed.profile?.heroBannerUrl || defaultSchoolData.profile.heroBannerUrl
      ),
      heroBannerFitMode:
        parsed.profile?.heroBannerFitMode || defaultSchoolData.profile.heroBannerFitMode || 'smart_contain',
      heroBannerTransition:
        !parsed.profile?.heroBannerTransition ||
        parsed.profile?.heroBannerTransition === 'cinematic_fade' ||
        parsed.profile?.heroBannerTransition === 'silk_glide' ||
        parsed.profile?.heroBannerTransition === 'soft_reveal'
          ? 'random'
          : parsed.profile.heroBannerTransition,
      heroBannerTextPosition:
        parsed.profile?.heroBannerTextPosition || defaultSchoolData.profile.heroBannerTextPosition || 'top',
      showHeroBanner:
        parsed.profile?.showHeroBanner !== undefined ? parsed.profile.showHeroBanner : true,
      heroBannerSlides:
        Array.isArray(parsed.profile?.heroBannerSlides) &&
        parsed.profile.heroBannerSlides.length > 0
          ? parsed.profile.heroBannerSlides.map((s: any, idx: number) => {
              const defSlide = defaultSchoolData.profile.heroBannerSlides?.[idx];
              const rawImg = s.imageUrl || defSlide?.imageUrl || '';
              const isLegacyBuiltInSvg =
                rawImg.startsWith('data:image/svg+xml;utf8,') &&
                !decodeURIComponent(rawImg).includes('Scene ');
              return {
                ...defSlide,
                ...s,
                imageUrl: isLegacyBuiltInSvg
                  ? defSlide?.imageUrl || sanitizeHeroBannerSvgUrl(rawImg)
                  : sanitizeHeroBannerSvgUrl(rawImg),
                subtitleBn: s.subtitleBn !== undefined ? s.subtitleBn : (defSlide?.subtitleBn || ''),
                textPosition: s.textPosition || 'inherit'
              };
            })
          : defaultSchoolData.profile.heroBannerSlides,
      historyMilestones: Array.isArray(parsed.profile?.historyMilestones)
        ? parsed.profile.historyMilestones
        : defaultSchoolData.profile.historyMilestones
    },
    headerFooter: { ...defaultSchoolData.headerFooter, ...(parsed.headerFooter || {}) },
    menuItems: normalizeMenuItemsList(parsed.menuItems),
    sliderItems:
      Array.isArray(parsed.sliderItems) && parsed.sliderItems.length > 0
        ? parsed.sliderItems
        : defaultSchoolData.sliderItems,
    recentActivities:
      Array.isArray(parsed.recentActivities) && parsed.sliderItems && parsed.recentActivities.length > 0
        ? parsed.recentActivities
        : defaultSchoolData.recentActivities,
    socialMedia: {
      ...defaultSchoolData.socialMedia!,
      ...(parsed.socialMedia || {}),
      posts:
        Array.isArray(parsed.socialMedia?.posts) && parsed.socialMedia.posts.length > 0
          ? parsed.socialMedia.posts
          : defaultSchoolData.socialMedia!.posts
    },
    serviceBoxes:
      Array.isArray(parsed.serviceBoxes) && parsed.serviceBoxes.length > 0
        ? parsed.serviceBoxes
        : defaultSchoolData.serviceBoxes,
    notices: (() => {
      const savedNotices: NoticeItem[] = Array.isArray(parsed.notices) ? parsed.notices : [];
      if (savedNotices.length === 0) {
        return defaultSchoolData.notices;
      }
      const isLegacyFourNotices =
        savedNotices.length <= 4 &&
        savedNotices.every((n) =>
          ['notice-1', 'notice-2', 'notice-3', 'notice-4'].includes(n.id)
        ) &&
        !savedNotices[0]?.endDate;
      if (isLegacyFourNotices) {
        return defaultSchoolData.notices;
      }
      return savedNotices.map((n, idx) => {
        const defMatch = defaultSchoolData.notices.find((d) => d.id === n.id);
        return {
          ...defMatch,
          ...n,
          endDate: n.endDate || defMatch?.endDate || 'চলমান',
          refNo: n.refNo || defMatch?.refNo || `চৌউবি/নোটিশ/২০২৬/${100 + idx + 1}`,
          summaryBn:
            n.summaryBn ||
            defMatch?.summaryBn ||
            (n.contentBn ? n.contentBn.slice(0, 180) : '')
        };
      });
    })(),
    noticeBoardConfig: {
      ...defaultSchoolData.noticeBoardConfig!,
      ...(parsed.noticeBoardConfig || {}),
      heroNoticeAutoScroll:
        parsed.noticeBoardConfig?.heroNoticeAutoScroll !== undefined &&
        (parsed.noticeBoardConfig as any)?.infiniteScrollInitialized
          ? parsed.noticeBoardConfig.heroNoticeAutoScroll
          : true,
      fallbackNews:
        Array.isArray(parsed.noticeBoardConfig?.fallbackNews) &&
        parsed.noticeBoardConfig.fallbackNews.length > 0
          ? parsed.noticeBoardConfig.fallbackNews
          : defaultSchoolData.noticeBoardConfig!.fallbackNews
    },
    meritoriousStudents: (() => {
      const savedMerit: MeritoriousStudent[] = Array.isArray(parsed.meritoriousStudents)
        ? parsed.meritoriousStudents
        : [];
      if (savedMerit.length === 0) {
        return defaultSchoolData.meritoriousStudents;
      }
      const isLegacyFourDefaults =
        savedMerit.length <= 4 &&
        savedMerit.every((m) => ['merit-1', 'merit-2', 'merit-3', 'merit-4'].includes(m.id));
      if (isLegacyFourDefaults) {
        return defaultSchoolData.meritoriousStudents;
      }
      return savedMerit;
    })(),
    boardResults:
      Array.isArray(parsed.boardResults) && parsed.boardResults.length > 0
        ? parsed.boardResults
        : defaultSchoolData.boardResults,
    academicCalendar:
      Array.isArray(parsed.academicCalendar) && parsed.academicCalendar.length > 0
        ? parsed.academicCalendar
        : defaultSchoolData.academicCalendar,
    academicPortal: {
      ...DEFAULT_ACADEMIC_PORTAL_DATA,
      ...(parsed.academicPortal || {}),
      overview: {
        ...DEFAULT_ACADEMIC_PORTAL_DATA.overview,
        ...(parsed.academicPortal?.overview || {})
      },
      examTermLabels: {
        ...DEFAULT_ACADEMIC_PORTAL_DATA.examTermLabels,
        ...(parsed.academicPortal?.examTermLabels || {})
      },
      calendarSummary: {
        ...DEFAULT_ACADEMIC_PORTAL_DATA.calendarSummary,
        ...(parsed.academicPortal?.calendarSummary || {})
      },
      uniformPolicy: {
        ...DEFAULT_ACADEMIC_PORTAL_DATA.uniformPolicy,
        ...(parsed.academicPortal?.uniformPolicy || {})
      }
    },
    admissionPortal: {
      ...DEFAULT_ADMISSION_PORTAL_DATA,
      ...(parsed.admissionPortal || {}),
      heroSlides:
        Array.isArray(parsed.admissionPortal?.heroSlides) &&
        parsed.admissionPortal.heroSlides.length > 0
          ? parsed.admissionPortal.heroSlides
          : DEFAULT_ADMISSION_PORTAL_DATA.heroSlides,
      roadmapSteps:
        Array.isArray(parsed.admissionPortal?.roadmapSteps) &&
        parsed.admissionPortal.roadmapSteps.length > 0
          ? parsed.admissionPortal.roadmapSteps
          : DEFAULT_ADMISSION_PORTAL_DATA.roadmapSteps,
      policyCards:
        Array.isArray(parsed.admissionPortal?.policyCards) &&
        parsed.admissionPortal.policyCards.length > 0
          ? parsed.admissionPortal.policyCards
          : DEFAULT_ADMISSION_PORTAL_DATA.policyCards,
      quotaRules:
        Array.isArray(parsed.admissionPortal?.quotaRules) &&
        parsed.admissionPortal.quotaRules.length > 0
          ? parsed.admissionPortal.quotaRules
          : DEFAULT_ADMISSION_PORTAL_DATA.quotaRules,
      classSeatFees: Array.isArray(parsed.admissionPortal?.classSeatFees)
        ? parsed.admissionPortal.classSeatFees
        : DEFAULT_ADMISSION_PORTAL_DATA.classSeatFees,
      requiredDocuments: Array.isArray(parsed.admissionPortal?.requiredDocuments)
        ? parsed.admissionPortal.requiredDocuments
        : DEFAULT_ADMISSION_PORTAL_DATA.requiredDocuments,
      downloadableDocs: Array.isArray(parsed.admissionPortal?.downloadableDocs)
        ? parsed.admissionPortal.downloadableDocs
        : DEFAULT_ADMISSION_PORTAL_DATA.downloadableDocs,
      faqs: Array.isArray(parsed.admissionPortal?.faqs)
        ? parsed.admissionPortal.faqs
        : DEFAULT_ADMISSION_PORTAL_DATA.faqs,
      applications: Array.isArray(parsed.admissionPortal?.applications)
        ? parsed.admissionPortal.applications
        : DEFAULT_ADMISSION_PORTAL_DATA.applications
    },
    emergencyHotlines: ensureEmergencyHotlines(parsed.emergencyHotlines),
    upobrittiApplications: Array.isArray(parsed.upobrittiApplications)
      ? parsed.upobrittiApplications
      : [],
    feesPortal: {
      ...DEFAULT_FEES_PORTAL_DATA,
      ...(parsed.feesPortal || {}),
      heroSlides: Array.isArray(parsed.feesPortal?.heroSlides)
        ? parsed.feesPortal.heroSlides
        : DEFAULT_FEES_PORTAL_DATA.heroSlides,
      classFeeRows: Array.isArray(parsed.feesPortal?.classFeeRows)
        ? parsed.feesPortal.classFeeRows
        : DEFAULT_FEES_PORTAL_DATA.classFeeRows,
      sessionFeeHeads: Array.isArray(parsed.feesPortal?.sessionFeeHeads)
        ? parsed.feesPortal.sessionFeeHeads
        : DEFAULT_FEES_PORTAL_DATA.sessionFeeHeads,
      policyCards: Array.isArray(parsed.feesPortal?.policyCards)
        ? parsed.feesPortal.policyCards
        : DEFAULT_FEES_PORTAL_DATA.policyCards,
      waiverCategories: Array.isArray(parsed.feesPortal?.waiverCategories)
        ? parsed.feesPortal.waiverCategories
        : DEFAULT_FEES_PORTAL_DATA.waiverCategories,
      paymentChannels: Array.isArray(parsed.feesPortal?.paymentChannels)
        ? parsed.feesPortal.paymentChannels
        : DEFAULT_FEES_PORTAL_DATA.paymentChannels,
      downloadableDocs:
        Array.isArray(parsed.feesPortal?.downloadableDocs) &&
        parsed.feesPortal.downloadableDocs.length > 0
          ? parsed.feesPortal.downloadableDocs
          : DEFAULT_FEES_PORTAL_DATA.downloadableDocs,
      faqs:
        Array.isArray(parsed.feesPortal?.faqs) &&
        parsed.feesPortal.faqs.length > 0
          ? parsed.feesPortal.faqs
          : DEFAULT_FEES_PORTAL_DATA.faqs
    },
    citizenCharter:
      Array.isArray(parsed.citizenCharter) &&
      parsed.citizenCharter.length > 4 &&
      parsed.citizenCharter[0]?.locationBn
        ? parsed.citizenCharter.map((item: CitizenCharterService, idx: number) => ({
            ...item,
            id: item.id || `cc-${idx + 1}`,
            sl: idx + 1,
            category: item.category || 'admission_academic'
          }))
        : defaultSchoolData.citizenCharter,
    charterConfig: {
      ...defaultSchoolData.charterConfig!,
      ...(parsed.charterConfig || {}),
      categoryTitles: {
        ...defaultSchoolData.charterConfig!.categoryTitles,
        ...(parsed.charterConfig?.categoryTitles || {})
      }
    },
    facilities: mergedFacilities,
    infrastructureConfig: {
      ...defaultSchoolData.infrastructureConfig!,
      ...(parsed.infrastructureConfig || {}),
      buildings:
        Array.isArray(parsed.infrastructureConfig?.buildings) &&
        parsed.infrastructureConfig.buildings.length > 0
          ? parsed.infrastructureConfig.buildings
          : defaultSchoolData.infrastructureConfig!.buildings,
      roomAllocations:
        Array.isArray(parsed.infrastructureConfig?.roomAllocations) &&
        parsed.infrastructureConfig.roomAllocations.length > 0
          ? parsed.infrastructureConfig.roomAllocations
          : defaultSchoolData.infrastructureConfig!.roomAllocations,
      washAndUtility: {
        ...defaultSchoolData.infrastructureConfig!.washAndUtility,
        ...(parsed.infrastructureConfig?.washAndUtility || {})
      },
      coCurricularItems:
        Array.isArray(parsed.infrastructureConfig?.coCurricularItems) &&
        parsed.infrastructureConfig.coCurricularItems.length > 0
          ? parsed.infrastructureConfig.coCurricularItems
          : defaultSchoolData.infrastructureConfig!.coCurricularItems
    },
    committee:
      Array.isArray(parsed.committee) && parsed.committee.length >= 4 && parsed.committee[0]?.photoUrl
        ? parsed.committee
        : defaultSchoolData.committee,
    formerCommittee:
      Array.isArray(parsed.formerCommittee) && parsed.formerCommittee.length > 0
        ? parsed.formerCommittee
        : defaultSchoolData.formerCommittee,
    committeeSlides:
      Array.isArray(parsed.committeeSlides) && parsed.committeeSlides.length > 0
        ? parsed.committeeSlides
        : defaultSchoolData.committeeSlides,
    sections: normalizeSectionsList(parsed.sections),
    onlineSchoolConfig: {
      ...defaultSchoolData.onlineSchoolConfig!,
      ...(parsed.onlineSchoolConfig || {})
    },
    onlineClasses:
      Array.isArray(parsed.onlineClasses) && parsed.onlineClasses.length > 0
        ? parsed.onlineClasses
        : defaultSchoolData.onlineClasses,
    seo: { ...defaultSchoolData.seo, ...parsed.seo },
    theme: { ...defaultSchoolData.theme, ...parsed.theme },
    adsConfig: (() => {
      const savedAds: Partial<AdsModuleConfig> | undefined = parsed.adsConfig;
      const legacyHeaderAd = parsed.headerFooter?.headerAds;
      const mergedSlots = {
        header_bottom: {
          ...defaultAdsConfig.slots.header_bottom,
          ...(savedAds?.slots?.header_bottom || {})
        },
        home_infeed: {
          ...defaultAdsConfig.slots.home_infeed,
          ...(savedAds?.slots?.home_infeed || {})
        },
        page_bottom: {
          ...defaultAdsConfig.slots.page_bottom,
          ...(savedAds?.slots?.page_bottom || {})
        },
        footer_top: {
          ...defaultAdsConfig.slots.footer_top,
          ...(savedAds?.slots?.footer_top || {})
        }
      };

      if (!savedAds && legacyHeaderAd) {
        mergedSlots.header_bottom = {
          ...mergedSlots.header_bottom,
          enabled: Boolean(legacyHeaderAd.enabled),
          mode: legacyHeaderAd.type === 'custom_html' ? 'custom_html' : 'custom_banner',
          imageUrl: legacyHeaderAd.imageUrl || '',
          targetUrl: legacyHeaderAd.targetUrl || '',
          openInNewTab: legacyHeaderAd.openInNewTab ?? true,
          htmlContent: legacyHeaderAd.htmlContent || '',
          maxHeightPx: legacyHeaderAd.bannerHeightPx || 100
        };
      }

      const isEnabled =
        savedAds?.enabled !== undefined
          ? savedAds.enabled
          : Boolean(legacyHeaderAd?.enabled);

      const showDemoPreview =
        (savedAds as any)?.demoPreviewExplicitlySet !== undefined
          ? Boolean(savedAds?.showDemoPreviewWhenEmpty)
          : false;

      return {
        ...defaultAdsConfig,
        ...(savedAds || {}),
        enabled: isEnabled,
        showDemoPreviewWhenEmpty: showDemoPreview,
        servicePlan:
          savedAds?.servicePlan || (isEnabled ? 'free_with_ads' : 'free_with_ads'),
        slots: mergedSlots
      };
    })(),
    mediaLibrary:
      Array.isArray(parsed.mediaLibrary) && parsed.mediaLibrary.length > 0
        ? parsed.mediaLibrary
        : buildDefaultMediaLibrary({ ...defaultSchoolData, ...parsed }),
    cmsUsers:
      Array.isArray(parsed.cmsUsers) && parsed.cmsUsers.length > 0
        ? parsed.cmsUsers
        : buildDefaultCmsUsers({ ...defaultSchoolData, ...parsed }),
    activityLogs:
      Array.isArray(parsed.activityLogs) && parsed.activityLogs.length > 0
        ? parsed.activityLogs
        : buildDefaultActivityLogs({ ...defaultSchoolData, ...parsed }),
    hostingConfig: {
      ...DEFAULT_HOSTING_CONFIG,
      ...(parsed.hostingConfig || {})
    }
  };
}

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Load Master Default DB first so migration has the user's exact existing data
  const initialMasterDb = (): SchoolDatabase => {
    try {
      const saved =
        localStorage.getItem(LOCAL_STORAGE_KEY) ||
        localStorage.getItem('chowkuri_school_cms_db_v4');
      if (saved) {
        return parseAndNormalizeSchoolDb(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to parse saved school data, falling back to default:', e);
    }
    return parseAndNormalizeSchoolDb(defaultSchoolData);
  };

  const isLivePreviewFrame = (() => {
    try {
      return new URLSearchParams(window.location.search).get('livePreview') === '1';
    } catch {
      return false;
    }
  })();

  const [isStandaloneMode, setIsStandaloneMode] = useState<boolean>(() =>
    detectInitialStandaloneMode()
  );
  const [serverSyncStatus, setServerSyncStatus] = useState<
    'local' | 'syncing' | 'synced' | 'error'
  >('local');

  const setPreviewStandaloneMode = (standalone: boolean) => {
    setIsStandaloneMode(standalone);
    try {
      sessionStorage.setItem('edusite_preview_standalone_mode', standalone ? 'true' : 'false');
    } catch {
      // ignore
    }
  };

  // 2. Initialize Project Registry (seeds default school project on fresh install)
  const [projects, setProjects] = useState<WebsiteProjectMeta[]>(() =>
    loadProjectRegistry(initialMasterDb())
  );

  // 3. Determine initial activeProjectId
  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    try {
      const currentRegistry = loadProjectRegistry(initialMasterDb());
      if (currentRegistry.length === 0) return '';
      const searchParams = new URLSearchParams(window.location.search);
      const siteSlug = searchParams.get('site');
      if (siteSlug) {
        const matched = currentRegistry.find((p) => p.slug === siteSlug);
        if (matched) return matched.id;
      }
      const savedActiveId = localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
      if (savedActiveId && currentRegistry.some((p) => p.id === savedActiveId)) {
        return savedActiveId;
      }
      return currentRegistry[0]?.id || '';
    } catch {
      return '';
    }
  });

  // 4. Initialize active project's SchoolDatabase
  const [data, setData] = useState<SchoolDatabase>(() => {
    try {
      if (activeProjectId) {
        const projDb = loadProjectDatabaseSync(activeProjectId);
        if (projDb) {
          return parseAndNormalizeSchoolDb(projDb);
        }
      }
    } catch (e) {
      console.warn('Failed to load project DB, falling back:', e);
    }
    return initialMasterDb();
  });

  const [isProjectHydrating, setIsProjectHydrating] = useState<boolean>(false);
  const [isUnknownRoute, setIsUnknownRoute] = useState<boolean>(false);

  const [language, setLanguageState] = useState<'bn' | 'en'>(() => {
    try {
      if (activeProjectId) {
        const savedLang = localStorage.getItem(`edusite_lang_${activeProjectId}`);
        if (savedLang === 'bn' || savedLang === 'en') return savedLang;
      }
    } catch {
      // ignore
    }
    return data.profile?.defaultLanguage === 'en' ? 'en' : 'bn';
  });

  const setLanguage = (lang: 'bn' | 'en') => {
    setLanguageState(lang);
    try {
      if (activeProjectId) {
        localStorage.setItem(`edusite_lang_${activeProjectId}`, lang);
      }
      document.documentElement.lang = lang;
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language]);

  const checkIsUnknownPath = (pathname: string): boolean => {
    const validRoutes: string[] = [
      '/',
      '/about/',
      '/teachers/',
      '/committee/',
      '/former-committee/',
      '/students/',
      '/meritorious/',
      '/academics/',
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
      '/notices/',
      '/facilities/',
      '/charter/',
      '/gallery/',
      '/admission/',
      '/admission/form',
      '/upobritti/form',
      '/fees/',
      '/contact/',
      '/online-school/',
      '/privacy-policy/',
      '/terms/',
      '/disclaimer/',
      '/cms',
      '/studio'
    ];
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const pageParam = searchParams.get('page') || searchParams.get('route');
      if (pageParam) {
        const cleanParam = pageParam.trim().replace(/^\/+|\/+$/g, '');
        if (!cleanParam) return false;
        if (cleanParam === 'cms' || cleanParam === 'studio') return false;
        if (validRoutes.includes(`/${cleanParam}`)) return false;
        const candidate = `/${cleanParam}/`;
        return !validRoutes.includes(candidate);
      }
    } catch {
      // ignore
    }
    const clean = pathname.trim().replace(/\/index\.html$/i, '');
    if (!clean || clean === '/') return false;
    if (clean === '/cms' || clean.startsWith('/cms/')) return false;
    if (clean === '/studio' || clean.startsWith('/studio/')) return false;
    const bare = clean.replace(/\/+$/, '');
    if (validRoutes.includes(bare)) return false;
    const withTrailing = clean.endsWith('/') ? clean : `${clean}/`;
    return !validRoutes.includes(withTrailing);
  };

  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => {
    const initialRoute = normalizePathToRoute(window.location.pathname);
    if (isLivePreviewFrame) {
      return initialRoute === '/cms' || initialRoute === '/studio' ? '/' : initialRoute;
    }
    const standalone = detectInitialStandaloneMode();
    if (standalone && initialRoute === '/studio') {
      return '/';
    }
    const currentRegistry = loadProjectRegistry(initialMasterDb());
    if (!standalone && currentRegistry.length === 0) {
      return '/studio';
    }
    return initialRoute;
  });

  useEffect(() => {
    setIsUnknownRoute(checkIsUnknownPath(window.location.pathname));
  }, []);

  const [activeAdminTab, setActiveAdminTab] = useState<string>('overview');

  // CMS Multi-Role Authentication State
  const [currentCmsUser, setCurrentCmsUser] = useState<CmsUserAccount | null>(() => {
    const users = data.cmsUsers && data.cmsUsers.length > 0 ? data.cmsUsers : buildDefaultCmsUsers(data);
    try {
      const savedUserId = sessionStorage.getItem('edusite_cms_active_user_id');
      if (savedUserId) {
        const found = users.find((u) => u.id === savedUserId && u.status === 'active');
        if (found) return found;
      }
    } catch {
      // ignore
    }
    // In Studio mode (when login lock is not explicitly required), default to Super Admin so editing is immediate
    if (!detectInitialStandaloneMode() && !data.hostingConfig?.requireCmsLogin) {
      return users[0] || null;
    }
    return null;
  });

  const isCmsAuthenticated = Boolean(currentCmsUser);

  const isAdminOpen = currentRoute === '/cms';
  const setIsAdminOpen = (open: boolean) => {
    navigateTo(open ? '/cms' : '/');
  };

  const navigateTo = (route: PageRoute) => {
    if (isLivePreviewFrame) {
      const safeRoute = route === '/cms' || route === '/studio' ? '/' : route;
      setIsUnknownRoute(false);
      setCurrentRoute(safeRoute);
      try {
        window.parent?.postMessage(
          { type: 'EDUSITE_PREVIEW_ROUTE_CHANGED', route: safeRoute },
          window.location.origin
        );
      } catch {
        // ignore cross-origin postMessage errors
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetRoute = isStandaloneMode && route === '/studio' ? '/' : route;
    setIsUnknownRoute(false);
    setCurrentRoute(targetRoute);
    try {
      if (window.location.protocol === 'file:') {
        window.location.hash = `#${targetRoute}`;
      } else if (window.location.pathname !== targetRoute) {
        window.history.pushState({ route: targetRoute }, '', targetRoute);
      }
    } catch {
      // Fallback if pushState restricted in sandboxed iframe
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setIsUnknownRoute(checkIsUnknownPath(window.location.pathname));
      setCurrentRoute(normalizePathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  // Inject CSS Theme & Typography Custom Properties onto :root dynamically
  useEffect(() => {
    const root = document.documentElement;
    const primary = data.theme?.primaryColor || '#006A4E';
    const primaryDark = data.theme?.primaryDarkColor || '#004734';
    const accent = data.theme?.accentColor || '#D97706';

    root.style.setProperty('--theme-primary', primary);
    root.style.setProperty('--theme-primary-dark', primaryDark);
    root.style.setProperty('--theme-accent', accent);
    applyTypographyToRoot(root, data.theme);
  }, [data.theme]);

  // Update per-page SEO tags and Favicon dynamically
  useEffect(() => {
    const pageMeta = getDynamicPageMetadata(currentRoute, data);
    const isBn = language === 'bn';
    const isStudioOrCms =
      currentRoute === '/cms' || currentRoute === '/studio' || projects.length === 0;
    const schoolTitleBn = data.profile?.nameBn || '';
    const schoolTitleEn = data.profile?.nameEn || '';
    const schoolDisplayTitle =
      isBn
        ? `${schoolTitleBn}${schoolTitleEn ? ` (${schoolTitleEn})` : ''}`
        : `${schoolTitleEn || schoolTitleBn}`;
    const pageTitle = isStudioOrCms
      ? 'EduSite Studio — Offline Website Builder & Static Site Generator'
      : isUnknownRoute
        ? `${isBn ? 'পাতাটি পাওয়া যায়নি (404)' : 'Page Not Found (404)'} | ${schoolDisplayTitle}`
        : currentRoute === '/'
          ? data.seo.metaTitle || schoolDisplayTitle
          : `${isBn ? pageMeta.titleBn : pageMeta.titleEn} | ${schoolDisplayTitle}`;
    const pageDesc = isStudioOrCms
      ? pageMeta.descBn
      : currentRoute === '/'
        ? data.seo.metaDescription
        : isBn
          ? pageMeta.descBn
          : pageMeta.descEn;

    document.title = pageTitle;

    const setMeta = (selector: string, attr: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          el.setAttribute('property', selector.split('"')[1]);
        } else {
          el.setAttribute('name', selector.split('"')[1]);
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, content);
    };

    setMeta('meta[name="description"]', 'content', pageDesc);
    setMeta('meta[name="keywords"]', 'content', data.seo.keywords);
    setMeta('meta[property="og:title"]', 'content', pageTitle);
    setMeta('meta[property="og:description"]', 'content', pageDesc);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    const baseUrl = (
      data.seo.canonicalUrl ||
      data.profile?.website ||
      (typeof window !== 'undefined' ? window.location.origin : '')
    ).replace(/\/$/, '');
    canonical.href = `${baseUrl}${isStudioOrCms ? '/' : currentRoute}`;

    let iconLink = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      document.head.appendChild(iconLink);
    }
    iconLink.href = isStudioOrCms
      ? '/edusite-studio-icon.png'
      : data.profile.faviconUrl || data.profile.logoUrl || '/edusite-studio-icon.png';
  }, [currentRoute, data, language, projects.length, isUnknownRoute]);

  // Save active project's database to localStorage + IndexedDB and sync project registry summary
  useEffect(() => {
    if (!activeProjectId || isProjectHydrating || isLivePreviewFrame) return;
    try {
      const counts = computeProjectSummaryCounts(data);
      const estYearRaw = (data.profile?.estDate || '').split('-')[0];
      setProjects((prev) => {
        if (!prev.some((p) => p.id === activeProjectId)) return prev;
        const next = prev.map((p) =>
          p.id === activeProjectId
            ? {
                ...p,
                nameBn: data.profile?.nameBn || p.nameBn,
                nameEn: data.profile?.nameEn || p.nameEn,
                eiin: data.profile?.eiin || p.eiin,
                establishedYear: estYearRaw || p.establishedYear,
                upazilaDistrictBn: `${data.profile?.upazila || ''}, ${data.profile?.district || ''}`
                  .replace(/^,\s*|,\s*$/g, '') || p.upazilaDistrictBn,
                headNameBn: data.profile?.headNameBn || p.headNameBn,
                headDesignationBn: data.profile?.headDesignationBn || p.headDesignationBn,
                primaryColor: data.theme?.primaryColor || p.primaryColor,
                primaryDarkColor: data.theme?.primaryDarkColor || p.primaryDarkColor,
                accentColor: data.theme?.accentColor || p.accentColor,
                fontStyle: data.theme?.fontStyle || p.fontStyle,
                logoUrl: data.profile?.logoUrl ?? p.logoUrl,
                updatedAt: new Date().toISOString(),
                ...counts
              }
            : p
        );
        saveProjectRegistry(next);
        return next;
      });
      saveProjectDatabaseSync(activeProjectId, data);
      try {
        localStorage.setItem(ACTIVE_PROJECT_ID_KEY, activeProjectId);
      } catch {
        // ignore quota error on active project id
      }
    } catch {
      // Storage sync is backed by IndexedDB
    }
  }, [data, activeProjectId, isProjectHydrating, isLivePreviewFrame]);

  // Live Preview Window Real-Time Sync Bridge (postMessage + BroadcastChannel)
  useEffect(() => {
    if (isLivePreviewFrame) {
      const handleMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        const payload = event.data;
        if (!payload || typeof payload !== 'object') return;
        if (payload.type === 'EDUSITE_PREVIEW_SYNC_DATA' && payload.data) {
          setData(payload.data as SchoolDatabase);
          if (payload.language === 'bn' || payload.language === 'en') {
            setLanguageState(payload.language);
          }
        } else if (payload.type === 'EDUSITE_PREVIEW_NAVIGATE' && typeof payload.route === 'string') {
          const safeRoute =
            payload.route === '/cms' || payload.route === '/studio'
              ? '/'
              : (payload.route as PageRoute);
          setIsUnknownRoute(false);
          setCurrentRoute(safeRoute);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      };

      window.addEventListener('message', handleMessage);

      let bc: BroadcastChannel | null = null;
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          bc = new BroadcastChannel('edusite_live_preview_channel');
          bc.onmessage = (ev: MessageEvent) => {
            const payload = ev.data;
            if (payload?.type === 'EDUSITE_PREVIEW_SYNC_DATA' && payload.data) {
              setData(payload.data as SchoolDatabase);
              if (payload.language === 'bn' || payload.language === 'en') {
                setLanguageState(payload.language);
              }
            }
          };
        }
      } catch {
        // ignore BroadcastChannel errors
      }

      try {
        window.parent?.postMessage({ type: 'EDUSITE_PREVIEW_READY' }, window.location.origin);
      } catch {
        // ignore
      }

      return () => {
        window.removeEventListener('message', handleMessage);
        bc?.close();
      };
    }

    // Parent CMS side: broadcast live edits to any open preview tabs/windows
    let bc: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('edusite_live_preview_channel');
        bc.postMessage({
          type: 'EDUSITE_PREVIEW_SYNC_DATA',
          projectId: activeProjectId,
          data,
          language
        });
      }
    } catch {
      // ignore
    }
    return () => {
      bc?.close();
    };
  }, [isLivePreviewFrame, data, language, activeProjectId]);

  // Also hydrate from IndexedDB on initial mount if localStorage missed a large project payload
  useEffect(() => {
    if (!activeProjectId) return;
    let cancelled = false;
    const syncIdb = async () => {
      const localDb = loadProjectDatabaseSync(activeProjectId);
      if (!localDb) {
        setIsProjectHydrating(true);
        const idbData = await loadProjectFromIndexedDB(activeProjectId);
        if (!cancelled) {
          if (idbData) {
            setData(parseAndNormalizeSchoolDb(idbData));
          }
          setIsProjectHydrating(false);
        }
      }
    };
    void syncIdb();
    return () => {
      cancelled = true;
    };
  }, [activeProjectId]);

  const isExactHeadStaffRecord = (s: StaffMember, profile: SchoolProfile): boolean => {
    if (profile.headStaffId) {
      return s.id === profile.headStaffId;
    }
    const desig = (s.designationBn || '').trim();
    if (desig.includes('সহকারী')) return false;
    return (
      s.sl === 1 ||
      desig === 'প্রধান শিক্ষক' ||
      desig === 'অধ্যক্ষ' ||
      desig.startsWith('প্রধান শিক্ষক') ||
      desig.startsWith('অধ্যক্ষ') ||
      desig.startsWith('সুপারিনটেনডেন্ট')
    );
  };

  const isExactPresidentRecord = (c: CommitteeMember, profile: SchoolProfile): boolean => {
    if (profile.chairmanCommitteeId) {
      return c.id === profile.chairmanCommitteeId;
    }
    const role = (c.roleBn || '').trim();
    if (role.includes('সহ-সভাপতি') || role.includes('সহ সভাপতি')) return false;
    return c.sl === 1 || role === 'সভাপতি' || role.startsWith('সভাপতি');
  };

  const isExactSecretaryRecord = (c: CommitteeMember, profile: SchoolProfile): boolean => {
    if (profile.secretaryCommitteeId) {
      return c.id === profile.secretaryCommitteeId;
    }
    const role = (c.roleBn || '').trim();
    return c.sl === 2 || role.includes('সদস্য সচিব') || role.includes('সদস্য-সচিব');
  };

  const updateProfile = (profileUpdate: Partial<SchoolProfile>) => {
    setData((prev) => {
      const oldNameBn = prev.profile.nameBn;
      const oldNameEn = prev.profile.nameEn;
      const nextProfile: SchoolProfile = { ...prev.profile, ...profileUpdate };

      // 1. Sync Headmaster info ONLY to the exact Headmaster staff record (never assistant headmaster)
      const nextStaff = (prev.staff || []).map((s) => {
        if (!isExactHeadStaffRecord(s, nextProfile)) return s;
        return {
          ...s,
          nameBn: profileUpdate.headNameBn !== undefined ? nextProfile.headNameBn : s.nameBn,
          nameEn: profileUpdate.headNameEn !== undefined ? nextProfile.headNameEn : s.nameEn,
          designationBn:
            profileUpdate.headDesignationBn !== undefined
              ? nextProfile.headDesignationBn
              : s.designationBn,
          designationEn:
            profileUpdate.headDesignationEn !== undefined
              ? nextProfile.headDesignationEn
              : s.designationEn,
          photoUrl: profileUpdate.headPhoto !== undefined ? nextProfile.headPhoto : s.photoUrl
        };
      });

      // 2. Sync Chairman & Headmaster info to Managing Committee (President & Member Secretary)
      const nextCommittee = (prev.committee || []).map((c) => {
        if (isExactPresidentRecord(c, nextProfile)) {
          return {
            ...c,
            nameBn:
              profileUpdate.chairmanNameBn !== undefined ? nextProfile.chairmanNameBn : c.nameBn,
            nameEn:
              profileUpdate.chairmanNameEn !== undefined ? nextProfile.chairmanNameEn : c.nameEn
          };
        }
        if (isExactSecretaryRecord(c, nextProfile)) {
          return {
            ...c,
            nameBn: profileUpdate.headNameBn !== undefined ? nextProfile.headNameBn : c.nameBn,
            nameEn: profileUpdate.headNameEn !== undefined ? nextProfile.headNameEn : c.nameEn
          };
        }
        return c;
      });

      // 3. Sync Institution Name across SEO and Social Media pageNameBn if changed
      let nextSeo = prev.seo;
      let nextSocialMedia = prev.socialMedia;

      if (
        (profileUpdate.nameBn && profileUpdate.nameBn !== oldNameBn) ||
        (profileUpdate.nameEn && profileUpdate.nameEn !== oldNameEn)
      ) {
        const replaceSchoolName = (str: string | undefined) => {
          if (!str) return '';
          let res = str;
          if (oldNameBn) res = res.split(oldNameBn).join(nextProfile.nameBn);
          if (oldNameEn) res = res.split(oldNameEn).join(nextProfile.nameEn);
          return res;
        };

        nextSeo = {
          ...prev.seo,
          metaTitle: replaceSchoolName(prev.seo.metaTitle),
          metaDescription: replaceSchoolName(prev.seo.metaDescription),
          keywords: replaceSchoolName(prev.seo.keywords)
        };

        if (prev.socialMedia) {
          nextSocialMedia = {
            ...prev.socialMedia,
            pageNameBn: replaceSchoolName(prev.socialMedia.pageNameBn)
          };
        }
      }

      return {
        ...prev,
        revision: (prev.revision || 0) + 1,
        profile: nextProfile,
        staff: nextStaff,
        committee: nextCommittee,
        seo: nextSeo,
        socialMedia: nextSocialMedia
      };
    });
  };

  const updateHeaderFooter = (configUpdate: Partial<HeaderFooterConfig>) => {
    setData((prev) => ({
      ...prev,
      headerFooter: { ...prev.headerFooter, ...configUpdate }
    }));
  };

  const updateMenuItems = (items: MenuItemConfig[]) => {
    setData((prev) => ({
      ...prev,
      menuItems: items
    }));
  };

  const addSliderItem = (newSlide: Omit<SliderItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      sliderItems: [...prev.sliderItems, { ...newSlide, id: `slide-${Date.now()}` }]
    }));
  };

  const updateSliderItem = (id: string, slideUpdate: Partial<SliderItem>) => {
    setData((prev) => ({
      ...prev,
      sliderItems: prev.sliderItems.map((s) => (s.id === id ? { ...s, ...slideUpdate } : s))
    }));
  };

  const deleteSliderItem = (id: string) => {
    setData((prev) => ({
      ...prev,
      sliderItems: prev.sliderItems.filter((s) => s.id !== id)
    }));
  };

  const addRecentActivity = (newActivity: Omit<RecentActivityItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      recentActivities: [
        { ...newActivity, id: `act-${Date.now()}` },
        ...(prev.recentActivities || [])
      ]
    }));
  };

  const updateRecentActivity = (id: string, activityUpdate: Partial<RecentActivityItem>) => {
    setData((prev) => ({
      ...prev,
      recentActivities: (prev.recentActivities || []).map((a) =>
        a.id === id ? { ...a, ...activityUpdate } : a
      )
    }));
  };

  const deleteRecentActivity = (id: string) => {
    setData((prev) => ({
      ...prev,
      recentActivities: (prev.recentActivities || []).filter((a) => a.id !== id)
    }));
  };

  const moveRecentActivity = (index: number, direction: 'up' | 'down') => {
    setData((prev) => {
      const items = [...(prev.recentActivities || [])];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= items.length) return prev;
      const [moved] = items.splice(index, 1);
      items.splice(targetIndex, 0, moved);
      return {
        ...prev,
        recentActivities: items
      };
    });
  };

  const updateSocialMediaConfig = (configUpdate: Partial<SocialMediaConfig>) => {
    setData((prev) => ({
      ...prev,
      socialMedia: {
        ...(prev.socialMedia || defaultSchoolData.socialMedia!),
        ...configUpdate
      }
    }));
  };

  const addSocialMediaPost = (newPost: Omit<SocialMediaPostItem, 'id'>) => {
    setData((prev) => {
      const current = prev.socialMedia || defaultSchoolData.socialMedia!;
      return {
        ...prev,
        socialMedia: {
          ...current,
          posts: [{ ...newPost, id: `soc-${Date.now()}` }, ...(current.posts || [])]
        }
      };
    });
  };

  const updateSocialMediaPost = (id: string, postUpdate: Partial<SocialMediaPostItem>) => {
    setData((prev) => {
      const current = prev.socialMedia || defaultSchoolData.socialMedia!;
      return {
        ...prev,
        socialMedia: {
          ...current,
          posts: (current.posts || []).map((p) => (p.id === id ? { ...p, ...postUpdate } : p))
        }
      };
    });
  };

  const deleteSocialMediaPost = (id: string) => {
    setData((prev) => {
      const current = prev.socialMedia || defaultSchoolData.socialMedia!;
      return {
        ...prev,
        socialMedia: {
          ...current,
          posts: (current.posts || []).filter((p) => p.id !== id)
        }
      };
    });
  };

  const addServiceBox = (newBox: Omit<ServiceBoxItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      serviceBoxes: [...prev.serviceBoxes, { ...newBox, id: `sbox-${Date.now()}` }]
    }));
  };

  const updateServiceBox = (id: string, boxUpdate: Partial<ServiceBoxItem>) => {
    setData((prev) => ({
      ...prev,
      serviceBoxes: prev.serviceBoxes.map((b) => (b.id === id ? { ...b, ...boxUpdate } : b))
    }));
  };

  const deleteServiceBox = (id: string) => {
    setData((prev) => ({
      ...prev,
      serviceBoxes: prev.serviceBoxes.filter((b) => b.id !== id)
    }));
  };

  const updateStaffMember = (id: string, staffUpdate: Partial<StaffMember>) => {
    setData((prev) => {
      const targetStaff = prev.staff.find((s) => s.id === id);
      const nextStaff = prev.staff.map((s) => (s.id === id ? { ...s, ...staffUpdate } : s));
      const updatedMember = nextStaff.find((s) => s.id === id);

      let nextProfile = prev.profile;
      let nextCommittee = prev.committee;

      if (
        targetStaff &&
        updatedMember &&
        isExactHeadStaffRecord(updatedMember, prev.profile)
      ) {
        nextProfile = {
          ...prev.profile,
          headStaffId: updatedMember.id,
          headNameBn: updatedMember.nameBn || prev.profile.headNameBn,
          headNameEn: updatedMember.nameEn || prev.profile.headNameEn,
          headDesignationBn: updatedMember.designationBn || prev.profile.headDesignationBn,
          headDesignationEn: updatedMember.designationEn || prev.profile.headDesignationEn,
          headPhoto: updatedMember.photoUrl || prev.profile.headPhoto
        };

        nextCommittee = (prev.committee || []).map((c) => {
          if (!isExactSecretaryRecord(c, nextProfile)) return c;
          return {
            ...c,
            nameBn: updatedMember.nameBn || c.nameBn,
            nameEn: updatedMember.nameEn || c.nameEn
          };
        });
      }

      return {
        ...prev,
        revision: (prev.revision || 0) + 1,
        staff: nextStaff,
        profile: nextProfile,
        committee: nextCommittee
      };
    });
  };

  const addStaffMember = (newStaff: Omit<StaffMember, 'id' | 'sl'>) => {
    setData((prev) => {
      const newId = `staff-${Date.now()}`;
      const sl = prev.staff.length + 1;
      return {
        ...prev,
        staff: [...prev.staff, { ...newStaff, id: newId, sl }]
      };
    });
  };

  const deleteStaffMember = (id: string) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.filter((s) => s.id !== id)
    }));
  };

  const addFormerTeacher = (teacher: Omit<FormerTeacher, 'id' | 'sl'>) => {
    setData((prev) => {
      const existing = prev.formerTeachers || [];
      return {
        ...prev,
        revision: (prev.revision || 0) + 1,
        formerTeachers: [
          ...existing,
          {
            ...teacher,
            id: `ft-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            sl: existing.length + 1
          }
        ]
      };
    });
  };

  const updateFormerTeacher = (id: string, patch: Partial<FormerTeacher>) => {
    setData((prev) => ({
      ...prev,
      revision: (prev.revision || 0) + 1,
      formerTeachers: (prev.formerTeachers || []).map((t) =>
        t.id === id ? { ...t, ...patch } : t
      )
    }));
  };

  const deleteFormerTeacher = (id: string) => {
    setData((prev) => ({
      ...prev,
      revision: (prev.revision || 0) + 1,
      formerTeachers: (prev.formerTeachers || []).filter((t) => t.id !== id)
    }));
  };

  const updateStaffAnalytics = (analyticsPatch: Partial<StaffAnalyticsConfig>) => {
    setData((prev) => ({
      ...prev,
      revision: (prev.revision || 0) + 1,
      staffAnalytics: {
        totalSanctionedPosts: prev.staffAnalytics?.totalSanctionedPosts ?? 20,
        teachingSanctioned: prev.staffAnalytics?.teachingSanctioned ?? 15,
        nonTeachingSanctioned: prev.staffAnalytics?.nonTeachingSanctioned ?? 5,
        vacantTeachingPosts: prev.staffAnalytics?.vacantTeachingPosts ?? 0,
        vacantNonTeachingPosts: prev.staffAnalytics?.vacantNonTeachingPosts ?? 0,
        trainedTeacherPercent: prev.staffAnalytics?.trainedTeacherPercent ?? 100,
        shikkhokBatayonMembers: prev.staffAnalytics?.shikkhokBatayonMembers ?? 0,
        femaleStaffCount:
          prev.staffAnalytics?.femaleStaffCount ??
          prev.staff.filter((s) => s.gender === 'female').length,
        maleStaffCount:
          prev.staffAnalytics?.maleStaffCount ??
          prev.staff.filter((s) => s.gender === 'male').length,
        ...(prev.staffAnalytics || {}),
        ...analyticsPatch
      }
    }));
  };

  const updateIdCardConfig = (configUpdate: Partial<IdCardCustomizerConfig>) => {
    setData((prev) => {
      const nextPatch: Partial<IdCardCustomizerConfig> = { ...configUpdate };
      if (Object.prototype.hasOwnProperty.call(configUpdate, 'downloadPassword')) {
        const rawSecret = (configUpdate.downloadPassword || '').trim();
        nextPatch.downloadPassword = rawSecret;
        nextPatch.downloadPasswordHash = rawSecret ? hashIdCardSecret(rawSecret) : '';
      }
      return {
        ...prev,
        revision: (prev.revision || 0) + 1,
        idCardConfig: {
          ...(prev.idCardConfig || defaultSchoolData.idCardConfig!),
          ...nextPatch
        }
      };
    });
  };

  const updateCommitteeMember = (id: string, memberUpdate: Partial<CommitteeMember>) => {
    setData((prev) => {
      const nextCommittee = prev.committee.map((c) => (c.id === id ? { ...c, ...memberUpdate } : c));
      const updatedMember = nextCommittee.find((c) => c.id === id);

      let nextProfile = prev.profile;
      let nextStaff = prev.staff;

      if (updatedMember) {
        const isPresident = isExactPresidentRecord(updatedMember, prev.profile);
        const isSecretary = isExactSecretaryRecord(updatedMember, prev.profile);

        if (isPresident) {
          nextProfile = {
            ...prev.profile,
            chairmanCommitteeId: updatedMember.id,
            chairmanNameBn: updatedMember.nameBn || prev.profile.chairmanNameBn,
            chairmanNameEn: updatedMember.nameEn || prev.profile.chairmanNameEn
          };
        } else if (isSecretary) {
          nextProfile = {
            ...prev.profile,
            secretaryCommitteeId: updatedMember.id,
            headNameBn: updatedMember.nameBn || prev.profile.headNameBn,
            headNameEn: updatedMember.nameEn || prev.profile.headNameEn
          };
          nextStaff = (prev.staff || []).map((s) => {
            if (!isExactHeadStaffRecord(s, nextProfile)) return s;
            return {
              ...s,
              nameBn: updatedMember.nameBn || s.nameBn,
              nameEn: updatedMember.nameEn || s.nameEn
            };
          });
        }
      }

      return {
        ...prev,
        revision: (prev.revision || 0) + 1,
        committee: nextCommittee,
        profile: nextProfile,
        staff: nextStaff
      };
    });
  };

  const addCommitteeMember = (newMember: Omit<CommitteeMember, 'id' | 'sl'>) => {
    setData((prev) => {
      const newId = `com-${Date.now()}`;
      const sl = prev.committee.length + 1;
      return {
        ...prev,
        committee: [...prev.committee, { ...newMember, id: newId, sl }]
      };
    });
  };

  const deleteCommitteeMember = (id: string) => {
    setData((prev) => ({
      ...prev,
      committee: prev.committee.filter((c) => c.id !== id)
    }));
  };

  const addFormerCommitteeMember = (newMember: Omit<FormerCommitteeMember, 'id' | 'sl'>) => {
    setData((prev) => {
      const newId = `fcom-${Date.now()}`;
      const existing = prev.formerCommittee || defaultSchoolData.formerCommittee || [];
      const sl = existing.length + 1;
      return {
        ...prev,
        formerCommittee: [...existing, { ...newMember, id: newId, sl }]
      };
    });
  };

  const updateFormerCommitteeMember = (id: string, memberUpdate: Partial<FormerCommitteeMember>) => {
    setData((prev) => {
      const existing = prev.formerCommittee || defaultSchoolData.formerCommittee || [];
      return {
        ...prev,
        formerCommittee: existing.map((m) => (m.id === id ? { ...m, ...memberUpdate } : m))
      };
    });
  };

  const deleteFormerCommitteeMember = (id: string) => {
    setData((prev) => {
      const existing = prev.formerCommittee || defaultSchoolData.formerCommittee || [];
      return {
        ...prev,
        formerCommittee: existing.filter((m) => m.id !== id)
      };
    });
  };

  const addCommitteeSlide = (slide: Omit<CommitteeSliderItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      revision: (prev.revision || 0) + 1,
      committeeSlides: [
        ...(prev.committeeSlides || []),
        { ...slide, id: `cslide-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` }
      ]
    }));
  };

  const updateCommitteeSlide = (id: string, patch: Partial<CommitteeSliderItem>) => {
    setData((prev) => ({
      ...prev,
      revision: (prev.revision || 0) + 1,
      committeeSlides: (prev.committeeSlides || []).map((s) =>
        s.id === id ? { ...s, ...patch } : s
      )
    }));
  };

  const deleteCommitteeSlide = (id: string) => {
    setData((prev) => ({
      ...prev,
      revision: (prev.revision || 0) + 1,
      committeeSlides: (prev.committeeSlides || []).filter((s) => s.id !== id)
    }));
  };

  const updateStudentStats = (newStats: ClassStudentStat[]) => {
    setData((prev) => ({
      ...prev,
      studentStats: newStats
    }));
  };

  const addNotice = (newNotice: Omit<NoticeItem, 'id'>) => {
    setData((prev) => {
      const newId = `notice-${Date.now()}`;
      return {
        ...prev,
        notices: [{ ...newNotice, id: newId }, ...prev.notices]
      };
    });
  };

  const updateNotice = (id: string, noticeUpdate: Partial<NoticeItem>) => {
    setData((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => (n.id === id ? { ...n, ...noticeUpdate } : n))
    }));
  };

  const deleteNotice = (id: string) => {
    setData((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== id)
    }));
  };

  const updateNoticeBoardConfig = (configUpdate: Partial<NoticeBoardConfig>) => {
    setData((prev) => ({
      ...prev,
      noticeBoardConfig: {
        ...(prev.noticeBoardConfig || defaultSchoolData.noticeBoardConfig!),
        ...configUpdate,
        infiniteScrollInitialized: true
      } as NoticeBoardConfig
    }));
  };

  const updateFacility = (id: string, facilityUpdate: Partial<FacilityItem>) => {
    setData((prev) => ({
      ...prev,
      facilities: prev.facilities.map((f) => (f.id === id ? { ...f, ...facilityUpdate } : f))
    }));
  };

  const addFacility = (newFacility: Omit<FacilityItem, 'id'>) => {
    setData((prev) => {
      const newId = `fac-${Date.now()}`;
      return {
        ...prev,
        facilities: [...prev.facilities, { ...newFacility, id: newId }]
      };
    });
  };

  const deleteFacility = (id: string) => {
    setData((prev) => ({
      ...prev,
      facilities: prev.facilities.filter((f) => f.id !== id)
    }));
  };

  const updateInfrastructureConfig = (configUpdate: Partial<InfrastructureConfig>) => {
    setData((prev) => ({
      ...prev,
      infrastructureConfig: {
        ...(prev.infrastructureConfig || defaultSchoolData.infrastructureConfig!),
        ...configUpdate
      }
    }));
  };

  const addGalleryItem = (newItem: Omit<GalleryItem, 'id'>) => {
    setData((prev) => {
      const newId = `gal-${Date.now()}`;
      return {
        ...prev,
        gallery: [{ ...newItem, id: newId }, ...prev.gallery]
      };
    });
  };

  const deleteGalleryItem = (id: string) => {
    setData((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id)
    }));
  };

  const addMeritoriousStudent = (student: Omit<MeritoriousStudent, 'id'>) => {
    setData((prev) => ({
      ...prev,
      meritoriousStudents: [
        { ...student, id: `merit-${Date.now()}` },
        ...(prev.meritoriousStudents || defaultSchoolData.meritoriousStudents || [])
      ]
    }));
  };

  const updateMeritoriousStudent = (id: string, studentUpdate: Partial<MeritoriousStudent>) => {
    setData((prev) => ({
      ...prev,
      meritoriousStudents: (
        prev.meritoriousStudents ||
        defaultSchoolData.meritoriousStudents ||
        []
      ).map((m) => (m.id === id ? { ...m, ...studentUpdate } : m))
    }));
  };

  const deleteMeritoriousStudent = (id: string) => {
    setData((prev) => ({
      ...prev,
      meritoriousStudents: (
        prev.meritoriousStudents ||
        defaultSchoolData.meritoriousStudents ||
        []
      ).filter((m) => m.id !== id)
    }));
  };

  const moveMeritoriousStudent = (index: number, direction: 'up' | 'down') => {
    setData((prev) => {
      const list = [...(prev.meritoriousStudents || defaultSchoolData.meritoriousStudents || [])];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;
      const temp = list[index];
      list[index] = list[targetIndex];
      list[targetIndex] = temp;
      return {
        ...prev,
        meritoriousStudents: list
      };
    });
  };

  const addBoardResult = (result: Omit<BoardResultStat, 'id'>) => {
    setData((prev) => ({
      ...prev,
      boardResults: [
        { ...result, id: `res-${Date.now()}` },
        ...(prev.boardResults || defaultSchoolData.boardResults || [])
      ]
    }));
  };

  const updateBoardResult = (id: string, resultUpdate: Partial<BoardResultStat>) => {
    setData((prev) => ({
      ...prev,
      boardResults: (prev.boardResults || defaultSchoolData.boardResults || []).map((r) =>
        r.id === id ? { ...r, ...resultUpdate } : r
      )
    }));
  };

  const deleteBoardResult = (id: string) => {
    setData((prev) => ({
      ...prev,
      boardResults: (prev.boardResults || defaultSchoolData.boardResults || []).filter(
        (r) => r.id !== id
      )
    }));
  };

  const addCalendarEvent = (item: Omit<AcademicCalendarItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      academicCalendar: [
        ...(prev.academicCalendar || []),
        { ...item, id: `cal-${Date.now()}` }
      ]
    }));
  };

  const updateCalendarEvent = (id: string, itemUpdate: Partial<AcademicCalendarItem>) => {
    setData((prev) => ({
      ...prev,
      academicCalendar: (prev.academicCalendar || []).map((c) =>
        c.id === id ? { ...c, ...itemUpdate } : c
      )
    }));
  };

  const deleteCalendarEvent = (id: string) => {
    setData((prev) => ({
      ...prev,
      academicCalendar: (prev.academicCalendar || []).filter((c) => c.id !== id)
    }));
  };

  const updateAcademicPortal = (configUpdate: Partial<AcademicPortalConfig>) => {
    setData((prev) => {
      const current = prev.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
      return {
        ...prev,
        academicPortal: {
          ...current,
          ...configUpdate,
          overview: configUpdate.overview
            ? { ...current.overview, ...configUpdate.overview }
            : current.overview,
          examTermLabels: configUpdate.examTermLabels
            ? { ...current.examTermLabels, ...configUpdate.examTermLabels }
            : current.examTermLabels,
          calendarSummary: configUpdate.calendarSummary
            ? { ...current.calendarSummary, ...configUpdate.calendarSummary }
            : current.calendarSummary,
          uniformPolicy: configUpdate.uniformPolicy
            ? { ...current.uniformPolicy, ...configUpdate.uniformPolicy }
            : current.uniformPolicy
        }
      };
    });
  };

  const resetAcademicPortal = () => {
    setData((prev) => ({
      ...prev,
      academicPortal: DEFAULT_ACADEMIC_PORTAL_DATA,
      academicCalendar: defaultSchoolData.academicCalendar
    }));
  };

  const updateAdmissionPortal = (configUpdate: Partial<AdmissionPortalConfig>) => {
    setData((prev) => {
      const current = prev.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
      return {
        ...prev,
        admissionPortal: {
          ...current,
          ...configUpdate
        }
      };
    });
  };

  const resetAdmissionPortal = () => {
    setData((prev) => ({
      ...prev,
      admissionPortal: DEFAULT_ADMISSION_PORTAL_DATA
    }));
  };

  const submitAdmissionApplication = (
    app: Omit<AdmissionApplicationRecord, 'id' | 'trackingId' | 'submittedAt' | 'status'>
  ): AdmissionApplicationRecord => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const schoolPrefix = (data.profile.schoolCode || data.profile.eiin || 'EDU')
      .toString()
      .trim()
      .replace(/[^a-zA-Z0-9]/g, '') || 'EDU';
    const trackingId = `${schoolPrefix}-${new Date().getFullYear()}-${randomSuffix}`;
    const now = new Date();
    const submittedAt = now.toLocaleDateString('bn-BD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const newRecord: AdmissionApplicationRecord = {
      ...app,
      id: `adm-app-${Date.now()}`,
      trackingId,
      submittedAt,
      status: 'pending'
    };

    setData((prev) => {
      const current = prev.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
      return {
        ...prev,
        admissionPortal: {
          ...current,
          applications: [newRecord, ...(current.applications || [])]
        }
      };
    });

    return newRecord;
  };

  const updateAdmissionApplicationStatus = (
    id: string,
    status: AdmissionApplicationRecord['status'],
    remarksBn?: string
  ) => {
    setData((prev) => {
      const current = prev.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
      return {
        ...prev,
        admissionPortal: {
          ...current,
          applications: (current.applications || []).map((a) =>
            a.id === id ? { ...a, status, ...(remarksBn !== undefined ? { remarksBn } : {}) } : a
          )
        }
      };
    });
  };

  const deleteAdmissionApplication = (id: string) => {
    setData((prev) => {
      const current = prev.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
      return {
        ...prev,
        admissionPortal: {
          ...current,
          applications: (current.applications || []).filter((a) => a.id !== id)
        }
      };
    });
  };

  // Emergency Hotlines CRUD (Single Record -> Display + tel: Link)
  const addEmergencyHotline = (item: Omit<EmergencyHotlineRecord, 'id' | 'order'>) => {
    setData((prev) => {
      const current = ensureEmergencyHotlines(prev.emergencyHotlines);
      const nextOrder = current.length > 0 ? Math.max(...current.map((h) => h.order)) + 1 : 1;
      const numberBn = item.numberBn.trim();
      const dialCode = normalizeDialCodeFromNumber(item.dialCode || numberBn);
      const next: EmergencyHotlineRecord = {
        ...item,
        id: `hl-${Date.now()}`,
        numberBn,
        dialCode,
        order: nextOrder,
        published: item.published !== false
      };
      return { ...prev, emergencyHotlines: [...current, next] };
    });
  };

  const updateEmergencyHotline = (id: string, patch: Partial<EmergencyHotlineRecord>) => {
    setData((prev) => {
      const current = ensureEmergencyHotlines(prev.emergencyHotlines);
      return {
        ...prev,
        emergencyHotlines: current.map((h) => {
          if (h.id !== id) return h;
          const mergedNumber = patch.numberBn !== undefined ? patch.numberBn : h.numberBn;
          const syncedDial =
            patch.dialCode !== undefined
              ? normalizeDialCodeFromNumber(patch.dialCode)
              : patch.numberBn !== undefined
              ? normalizeDialCodeFromNumber(mergedNumber)
              : h.dialCode;
          return {
            ...h,
            ...patch,
            numberBn: mergedNumber,
            dialCode: syncedDial
          };
        })
      };
    });
  };

  const deleteEmergencyHotline = (id: string) => {
    setData((prev) => {
      const current = ensureEmergencyHotlines(prev.emergencyHotlines);
      return {
        ...prev,
        emergencyHotlines: current
          .filter((h) => h.id !== id)
          .map((h, idx) => ({ ...h, order: idx + 1 }))
      };
    });
  };

  const moveEmergencyHotline = (index: number, direction: 'up' | 'down') => {
    setData((prev) => {
      const list = [...ensureEmergencyHotlines(prev.emergencyHotlines)];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;
      [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
      return {
        ...prev,
        emergencyHotlines: list.map((h, idx) => ({ ...h, order: idx + 1 }))
      };
    });
  };

  // Integrated Upobritti (HSP-MIS) Applications CRUD
  const submitUpobrittiApplication = (
    app: Omit<UpobrittiApplicationRecord, 'id' | 'trackingId' | 'submittedAt' | 'status'>
  ): UpobrittiApplicationRecord => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const schoolPrefix = (data.profile.eiin || data.profile.schoolCode || 'HSP')
      .toString()
      .trim()
      .replace(/[^a-zA-Z0-9]/g, '') || 'HSP';
    const trackingId = `HSP-${schoolPrefix}-${new Date().getFullYear()}-${randomSuffix}`;
    const submittedAt = new Date().toLocaleDateString('bn-BD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const newRecord: UpobrittiApplicationRecord = {
      ...app,
      id: `hsp-app-${Date.now()}`,
      trackingId,
      submittedAt,
      status: 'pending'
    };
    setData((prev) => ({
      ...prev,
      upobrittiApplications: [newRecord, ...(prev.upobrittiApplications || [])]
    }));
    return newRecord;
  };

  const updateUpobrittiApplicationStatus = (
    id: string,
    status: UpobrittiApplicationRecord['status'],
    remarksBn?: string
  ) => {
    setData((prev) => ({
      ...prev,
      upobrittiApplications: (prev.upobrittiApplications || []).map((a) =>
        a.id === id ? { ...a, status, ...(remarksBn !== undefined ? { remarksBn } : {}) } : a
      )
    }));
  };

  const deleteUpobrittiApplication = (id: string) => {
    setData((prev) => ({
      ...prev,
      upobrittiApplications: (prev.upobrittiApplications || []).filter((a) => a.id !== id)
    }));
  };

  const updateFeesPortal = (configUpdate: Partial<FeesPortalConfig>) => {
    setData((prev) => {
      const current = prev.feesPortal || DEFAULT_FEES_PORTAL_DATA;
      return {
        ...prev,
        feesPortal: {
          ...current,
          ...configUpdate
        }
      };
    });
  };

  const resetFeesPortal = () => {
    setData((prev) => ({
      ...prev,
      feesPortal: DEFAULT_FEES_PORTAL_DATA
    }));
  };

  const addCharterService = (newService: Omit<CitizenCharterService, 'id' | 'sl'>) => {
    setData((prev) => {
      const currentList = prev.citizenCharter || [];
      const nextSl = currentList.length + 1;
      const newItem: CitizenCharterService = {
        ...newService,
        id: `cc-${Date.now()}`,
        sl: nextSl
      };
      return {
        ...prev,
        citizenCharter: [...currentList, newItem]
      };
    });
  };

  const updateCharterService = (id: string, serviceUpdate: Partial<CitizenCharterService>) => {
    setData((prev) => ({
      ...prev,
      citizenCharter: (prev.citizenCharter || []).map((item) =>
        item.id === id || `cc-${item.sl}` === id ? { ...item, ...serviceUpdate } : item
      )
    }));
  };

  const deleteCharterService = (id: string) => {
    setData((prev) => {
      const filtered = (prev.citizenCharter || []).filter(
        (item) => item.id !== id && `cc-${item.sl}` !== id
      );
      return {
        ...prev,
        citizenCharter: filtered.map((item, idx) => ({ ...item, sl: idx + 1 }))
      };
    });
  };

  const moveCharterService = (index: number, direction: 'up' | 'down') => {
    setData((prev) => {
      const items = [...(prev.citizenCharter || [])];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= items.length) return prev;
      const [moved] = items.splice(index, 1);
      items.splice(targetIndex, 0, moved);
      return {
        ...prev,
        citizenCharter: items.map((item, idx) => ({ ...item, sl: idx + 1 }))
      };
    });
  };

  const updateCharterConfig = (configUpdate: Partial<CitizenCharterPageConfig>) => {
    setData((prev) => ({
      ...prev,
      charterConfig: {
        ...(prev.charterConfig || defaultSchoolData.charterConfig!),
        ...configUpdate,
        categoryTitles: {
          ...(prev.charterConfig?.categoryTitles ||
            defaultSchoolData.charterConfig!.categoryTitles),
          ...(configUpdate.categoryTitles || {})
        }
      }
    }));
  };

  const resetCitizenCharter = () => {
    setData((prev) => ({
      ...prev,
      citizenCharter: defaultSchoolData.citizenCharter,
      charterConfig: defaultSchoolData.charterConfig
    }));
  };

  const updateSeo = (seoUpdate: Partial<SeoSettings>) => {
    setData((prev) => ({
      ...prev,
      seo: { ...prev.seo, ...seoUpdate }
    }));
  };

  const updateTheme = (themeUpdate: Partial<ThemeConfig>) => {
    setData((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...themeUpdate }
    }));
  };

  const updateAdsConfig = (configUpdate: Partial<AdsModuleConfig>) => {
    setData((prev) => {
      const currentAds = prev.adsConfig || defaultAdsConfig;
      const nextAds: AdsModuleConfig = {
        ...currentAds,
        ...configUpdate,
        ...(configUpdate.showDemoPreviewWhenEmpty !== undefined
          ? ({ demoPreviewExplicitlySet: true } as any)
          : {}),
        slots: configUpdate.slots
          ? {
              header_bottom: {
                ...currentAds.slots.header_bottom,
                ...(configUpdate.slots.header_bottom || {})
              },
              home_infeed: {
                ...currentAds.slots.home_infeed,
                ...(configUpdate.slots.home_infeed || {})
              },
              page_bottom: {
                ...currentAds.slots.page_bottom,
                ...(configUpdate.slots.page_bottom || {})
              },
              footer_top: {
                ...currentAds.slots.footer_top,
                ...(configUpdate.slots.footer_top || {})
              }
            }
          : currentAds.slots
      };

      // Sync header_bottom back to legacy headerFooter.headerAds for backward compatibility
      const hb = nextAds.slots.header_bottom;
      const syncedHeaderAds = {
        ...(prev.headerFooter.headerAds || { type: 'image_link' }),
        enabled: Boolean(nextAds.enabled && hb.enabled),
        type: (hb.mode === 'custom_html' ? 'custom_html' : 'image_link') as 'image_link' | 'custom_html',
        imageUrl: hb.imageUrl || '',
        targetUrl: hb.targetUrl || '',
        openInNewTab: hb.openInNewTab ?? true,
        htmlContent: hb.htmlContent || '',
        bannerHeightPx: hb.maxHeightPx || 90
      };

      return {
        ...prev,
        adsConfig: nextAds,
        headerFooter: {
          ...prev.headerFooter,
          headerAds: syncedHeaderAds
        }
      };
    });
  };

  const updateAdSlot = (slotId: AdPlacementZoneId, patch: Partial<AdSlotConfig>) => {
    setData((prev) => {
      const currentAds = prev.adsConfig || defaultAdsConfig;
      const updatedSlot: AdSlotConfig = {
        ...currentAds.slots[slotId],
        ...patch
      };
      const nextAds: AdsModuleConfig = {
        ...currentAds,
        slots: {
          ...currentAds.slots,
          [slotId]: updatedSlot
        }
      };

      const hb = nextAds.slots.header_bottom;
      const syncedHeaderAds = {
        ...(prev.headerFooter.headerAds || { type: 'image_link' }),
        enabled: Boolean(nextAds.enabled && hb.enabled),
        type: (hb.mode === 'custom_html' ? 'custom_html' : 'image_link') as 'image_link' | 'custom_html',
        imageUrl: hb.imageUrl || '',
        targetUrl: hb.targetUrl || '',
        openInNewTab: hb.openInNewTab ?? true,
        htmlContent: hb.htmlContent || '',
        bannerHeightPx: hb.maxHeightPx || 90
      };

      return {
        ...prev,
        adsConfig: nextAds,
        headerFooter: {
          ...prev.headerFooter,
          headerAds: syncedHeaderAds
        }
      };
    });
  };

  const reorderSections = (newSections: SectionConfig[]) => {
    setData((prev) => ({
      ...prev,
      sections: newSections.map((s, idx) => ({ ...s, order: idx + 1 }))
    }));
  };

  const toggleSectionVisibility = (id: string) => {
    setData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
    }));
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    setData((prev) => {
      const items = [...prev.sections].sort((a, b) => a.order - b.order);
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= items.length) return prev;
      const [moved] = items.splice(index, 1);
      items.splice(targetIndex, 0, moved);
      return {
        ...prev,
        sections: items.map((sec, idx) => ({ ...sec, order: idx + 1 }))
      };
    });
  };

  const updateSectionConfig = (id: string, patch: Partial<SectionConfig>) => {
    setData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }));
  };

  const resetToDefault = () => {
    setData(defaultSchoolData);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem('chowkuri_school_cms_db_v4');
  };

  const importDatabase = (importedData: SchoolDatabase): boolean => {
    try {
      if (!importedData.profile || !importedData.staff) {
        throw new Error('Invalid school data format');
      }
      setData({
        ...defaultSchoolData,
        ...importedData,
        profile: { ...defaultSchoolData.profile, ...importedData.profile },
        headerFooter: { ...defaultSchoolData.headerFooter, ...(importedData.headerFooter || {}) },
        sliderItems: importedData.sliderItems || defaultSchoolData.sliderItems,
        recentActivities: importedData.recentActivities || defaultSchoolData.recentActivities,
        serviceBoxes: importedData.serviceBoxes || defaultSchoolData.serviceBoxes,
        meritoriousStudents:
          importedData.meritoriousStudents || defaultSchoolData.meritoriousStudents,
        boardResults: importedData.boardResults || defaultSchoolData.boardResults,
        citizenCharter:
          Array.isArray(importedData.citizenCharter) && importedData.citizenCharter.length > 0
            ? importedData.citizenCharter
            : defaultSchoolData.citizenCharter,
        charterConfig: {
          ...defaultSchoolData.charterConfig!,
          ...(importedData.charterConfig || {})
        },
        sections: normalizeSectionsList(importedData.sections),
        onlineSchoolConfig: importedData.onlineSchoolConfig || defaultSchoolData.onlineSchoolConfig,
        onlineClasses: importedData.onlineClasses || defaultSchoolData.onlineClasses,
        academicPortal: {
          ...DEFAULT_ACADEMIC_PORTAL_DATA,
          ...(importedData.academicPortal || {})
        },
        admissionPortal: {
          ...DEFAULT_ADMISSION_PORTAL_DATA,
          ...(importedData.admissionPortal || {})
        },
        feesPortal: {
          ...DEFAULT_FEES_PORTAL_DATA,
          ...(importedData.feesPortal || {})
        },
        adsConfig: {
          ...defaultAdsConfig,
          ...(importedData.adsConfig || {}),
          slots: {
            header_bottom: {
              ...defaultAdsConfig.slots.header_bottom,
              ...(importedData.adsConfig?.slots?.header_bottom || {})
            },
            home_infeed: {
              ...defaultAdsConfig.slots.home_infeed,
              ...(importedData.adsConfig?.slots?.home_infeed || {})
            },
            page_bottom: {
              ...defaultAdsConfig.slots.page_bottom,
              ...(importedData.adsConfig?.slots?.page_bottom || {})
            },
            footer_top: {
              ...defaultAdsConfig.slots.footer_top,
              ...(importedData.adsConfig?.slots?.footer_top || {})
            }
          }
        }
      });
      return true;
    } catch (e) {
      console.error('Import failed:', e);
      return false;
    }
  };

  const updateOnlineSchoolConfig = (cfg: Partial<OnlineSchoolConfig>) => {
    setData((prev) => ({
      ...prev,
      onlineSchoolConfig: {
        ...(prev.onlineSchoolConfig || defaultSchoolData.onlineSchoolConfig!),
        ...cfg
      }
    }));
  };

  const addOnlineClass = (item: Omit<OnlineClassItem, 'id'>) => {
    const newId = `cls-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      onlineClasses: [...(prev.onlineClasses || []), { ...item, id: newId }]
    }));
  };

  const updateOnlineClass = (id: string, patch: Partial<OnlineClassItem>) => {
    setData((prev) => ({
      ...prev,
      onlineClasses: (prev.onlineClasses || []).map((cls) =>
        cls.id === id ? { ...cls, ...patch } : cls
      )
    }));
  };

  const deleteOnlineClass = (id: string) => {
    setData((prev) => ({
      ...prev,
      onlineClasses: (prev.onlineClasses || []).filter((cls) => cls.id !== id)
    }));
  };

  const moveOnlineClass = (index: number, direction: 'up' | 'down') => {
    setData((prev) => {
      const list = [...(prev.onlineClasses || [])];
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= list.length) return prev;
      const temp = list[index];
      list[index] = list[target];
      list[target] = temp;
      return { ...prev, onlineClasses: list };
    });
  };

  // Multi-Website Creator Engine Methods
  const activeProjectMeta: WebsiteProjectMeta =
    projects.find((p) => p.id === activeProjectId) || projects[0];

  const storageStats: WorkspaceStorageStats = calculateWorkspaceStorageStats(projects);

  const switchProject = (projectId: string, navigateTarget?: PageRoute) => {
    const targetMeta = projects.find((p) => p.id === projectId);
    if (!targetMeta) return;

    // Save current before switching (only if activeProjectId exists and is not currently hydrating)
    if (activeProjectId && !isProjectHydrating) {
      saveProjectDatabaseSync(activeProjectId, data);
    }

    setIsProjectHydrating(true);

    const finalizeSwitch = (loadedDb: SchoolDatabase) => {
      const normalized = parseAndNormalizeSchoolDb(loadedDb);
      setData(normalized);
      setActiveProjectId(projectId);
      try {
        localStorage.setItem(ACTIVE_PROJECT_ID_KEY, projectId);
        const savedLang = localStorage.getItem(`edusite_lang_${projectId}`);
        if (savedLang === 'bn' || savedLang === 'en') {
          setLanguageState(savedLang);
        } else {
          setLanguageState(normalized.profile?.defaultLanguage === 'en' ? 'en' : 'bn');
        }
      } catch {
        // ignore
      }
      // Re-validate or reset active CMS user session against target project's cmsUsers
      const targetUsers =
        normalized.cmsUsers && normalized.cmsUsers.length > 0
          ? normalized.cmsUsers
          : buildDefaultCmsUsers(normalized);
      if (isStandaloneMode || normalized.hostingConfig?.requireCmsLogin) {
        setCurrentCmsUser(null);
      } else {
        setCurrentCmsUser(targetUsers[0] || null);
      }
      setIsProjectHydrating(false);
    };

    const syncLoaded = loadProjectDatabaseSync(projectId);
    if (syncLoaded) {
      finalizeSwitch(syncLoaded);
      // Also check IndexedDB in case large media was offloaded
      void loadProjectFromIndexedDB(projectId).then((idbLoaded) => {
        if (idbLoaded) {
          setData(parseAndNormalizeSchoolDb(idbLoaded));
        }
      });
    } else {
      void loadProjectDatabaseAsync(projectId).then((asyncLoaded) => {
        finalizeSwitch(asyncLoaded || defaultSchoolData);
      });
    }

    if (navigateTarget) {
      navigateTo(navigateTarget);
    }
  };

  const createProject = (
    payload: CreateProjectPayload,
    openTarget: 'preview' | 'cms' | 'studio' = 'cms'
  ): WebsiteProjectMeta => {
    // Save current project first if one is active
    if (activeProjectId && !isProjectHydrating) {
      saveProjectDatabaseSync(activeProjectId, data);
    }

    const newProjectId = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const uniqueSlug = projects.some((p) => p.slug === payload.slug)
      ? `${payload.slug}-${projects.length + 1}`
      : payload.slug;

    const newDatabase = buildProjectDatabaseFromTemplate(
      { ...payload, slug: uniqueSlug },
      defaultSchoolData
    );
    const counts = computeProjectSummaryCounts(newDatabase);
    const nowIso = new Date().toISOString();

    const newMeta: WebsiteProjectMeta = {
      id: newProjectId,
      slug: uniqueSlug,
      nameBn: payload.nameBn,
      nameEn: payload.nameEn,
      category: payload.category,
      eiin: payload.eiin,
      establishedYear: payload.establishedYear,
      upazilaDistrictBn: payload.upazilaDistrictBn,
      headNameBn: payload.headNameBn,
      headDesignationBn: payload.headDesignationBn,
      status: payload.seedDemoData ? 'active' : 'draft',
      themePresetId: payload.themePresetId,
      layoutPreset: payload.layoutPreset,
      primaryColor: newDatabase.theme.primaryColor,
      primaryDarkColor: newDatabase.theme.primaryDarkColor || '#004734',
      accentColor: newDatabase.theme.accentColor,
      fontStyle: newDatabase.theme.fontStyle || 'editorial_serif',
      logoUrl: newDatabase.profile.logoUrl,
      createdAt: nowIso,
      updatedAt: nowIso,
      ...counts
    };

    saveProjectDatabaseSync(newProjectId, newDatabase);
    const nextProjects = [newMeta, ...projects];
    setProjects(nextProjects);
    saveProjectRegistry(nextProjects);

    setActiveProjectId(newProjectId);
    setData(newDatabase);
    try {
      localStorage.setItem(ACTIVE_PROJECT_ID_KEY, newProjectId);
    } catch {
      // ignore
    }

    if (openTarget === 'preview') {
      navigateTo('/');
    } else if (openTarget === 'cms') {
      setActiveAdminTab('profile');
      navigateTo('/cms');
    } else {
      navigateTo('/studio');
    }

    return newMeta;
  };

  const cloneProject = (sourceProjectId: string): WebsiteProjectMeta | null => {
    const sourceMeta = projects.find((p) => p.id === sourceProjectId);
    if (!sourceMeta) return null;

    const sourceDb =
      sourceProjectId === activeProjectId
        ? data
        : loadProjectDatabaseSync(sourceProjectId) || defaultSchoolData;

    const clonedDb: SchoolDatabase = JSON.parse(JSON.stringify(sourceDb));
    const newProjectId = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newSlug = `${sourceMeta.slug}-copy-${projects.length + 1}`;
    const newNameBn = `${sourceMeta.nameBn} (কপি)`;
    const newNameEn = `${sourceMeta.nameEn} (Copy)`;

    clonedDb.profile.nameBn = newNameBn;
    clonedDb.profile.nameEn = newNameEn;
    clonedDb.revision = 1;

    const counts = computeProjectSummaryCounts(clonedDb);
    const nowIso = new Date().toISOString();

    const clonedMeta: WebsiteProjectMeta = {
      ...sourceMeta,
      id: newProjectId,
      slug: newSlug,
      nameBn: newNameBn,
      nameEn: newNameEn,
      status: 'draft',
      isDefaultMaster: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      ...counts
    };

    saveProjectDatabaseSync(newProjectId, clonedDb);

    // If cloning an inactive project whose full media was in IndexedDB, hydrate and save asynchronously
    if (sourceProjectId !== activeProjectId) {
      void loadProjectFromIndexedDB(sourceProjectId).then((idbSource) => {
        if (idbSource) {
          const fullClone: SchoolDatabase = JSON.parse(JSON.stringify(idbSource));
          fullClone.profile.nameBn = newNameBn;
          fullClone.profile.nameEn = newNameEn;
          fullClone.revision = 1;
          saveProjectDatabaseSync(newProjectId, fullClone);
        }
      });
    }

    const nextProjects = [clonedMeta, ...projects];
    setProjects(nextProjects);
    saveProjectRegistry(nextProjects);
    return clonedMeta;
  };

  const deleteProject = (projectId: string): boolean => {
    const nextProjects = projects.filter((p) => p.id !== projectId);
    setProjects(nextProjects);
    saveProjectRegistry(nextProjects);
    deleteProjectStorageSync(projectId);

    if (nextProjects.length === 0) {
      setIsProjectHydrating(true);
      setActiveProjectId('');
      try {
        localStorage.removeItem(ACTIVE_PROJECT_ID_KEY);
      } catch {
        // ignore
      }
      navigateTo('/studio');
      return true;
    }

    if (activeProjectId === projectId) {
      const fallback = nextProjects[0];
      if (fallback) {
        switchProject(fallback.id);
      }
    }
    return true;
  };

  const loadModuleDemoData = (moduleId: string): string => {
    const res = applyModuleDemoData(moduleId, data, defaultSchoolData, activeProjectMeta);
    (res.nextDb as any)._isCleanProject = true;
    res.nextDb.revision = (data.revision || 0) + 1;
    setData(res.nextDb);
    return res.labelBn;
  };

  const clearModuleContent = (moduleId: string): string => {
    const res = clearModuleData(moduleId, data);
    (res.nextDb as any)._isCleanProject = true;
    res.nextDb.revision = (data.revision || 0) + 1;
    setData(res.nextDb);
    return res.labelBn;
  };

  const updateProjectMeta = (projectId: string, patch: Partial<WebsiteProjectMeta>) => {
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      );
      saveProjectRegistry(next);
      return next;
    });
  };

  const applyProjectThemePreset = (
    projectId: string,
    presetId: ProjectThemePresetId,
    layoutPreset?: LayoutPresetId
  ) => {
    const presetObj =
      PROJECT_THEME_PRESETS.find((p) => p.id === presetId) || PROJECT_THEME_PRESETS[0];
    const resolvedLayout = layoutPreset || presetObj.layoutPreset;

    if (projectId === activeProjectId) {
      setData((prev) => ({
        ...prev,
        revision: (prev.revision || 0) + 1,
        theme: {
          ...prev.theme,
          ...presetObj.theme
        },
        profile: {
          ...prev.profile,
          heroBannerFitMode:
            resolvedLayout === 'immersive_banner' ? 'cover_balanced' : 'smart_contain'
        }
      }));
    } else {
      void loadProjectDatabaseAsync(projectId).then((targetDb) => {
        if (targetDb) {
          targetDb.theme = {
            ...targetDb.theme,
            ...presetObj.theme
          };
          targetDb.profile.heroBannerFitMode =
            resolvedLayout === 'immersive_banner' ? 'cover_balanced' : 'smart_contain';
          saveProjectDatabaseSync(projectId, targetDb);
        }
      });
    }

    updateProjectMeta(projectId, {
      themePresetId: presetId,
      layoutPreset: resolvedLayout,
      primaryColor: presetObj.theme.primaryColor,
      primaryDarkColor: presetObj.theme.primaryDarkColor || '#004734',
      accentColor: presetObj.theme.accentColor,
      fontStyle: presetObj.theme.fontStyle || 'editorial_serif'
    });
  };

  const exportProjectJson = (projectId: string) => {
    const meta = projects.find((p) => p.id === projectId);
    if (!meta) return;
    if (projectId === activeProjectId) {
      const bundle: ProjectBundleExport = {
        bundleType: 'edusite_single_project_v1',
        exportedAt: new Date().toISOString(),
        meta,
        database: data
      };
      downloadJsonFile(`edusite-project-${meta.slug}.json`, bundle);
      return;
    }

    void loadProjectDatabaseAsync(projectId).then((asyncDb) => {
      const bundle: ProjectBundleExport = {
        bundleType: 'edusite_single_project_v1',
        exportedAt: new Date().toISOString(),
        meta,
        database: asyncDb || defaultSchoolData
      };
      downloadJsonFile(`edusite-project-${meta.slug}.json`, bundle);
    });
  };

  const importProjectJson = (rawJson: string): { success: boolean; message: string } => {
    const validation = validateImportPayload(rawJson);
    if (!validation.valid) {
      return {
        success: false,
        message: validation.errorMessageBn || 'অবৈধ প্রজেক্ট JSON ফাইল ফরম্যাট।'
      };
    }

    try {
      const parsed = validation.parsed;
      if (parsed.bundleType === 'edusite_single_project_v1' && parsed.meta && parsed.database) {
        const importedMeta: WebsiteProjectMeta = parsed.meta;
        const importedDb = parseAndNormalizeSchoolDb(parsed.database);
        const newId = projects.some((p) => p.id === importedMeta.id)
          ? `proj-${Date.now()}`
          : importedMeta.id;
        const newSlug = projects.some((p) => p.slug === importedMeta.slug)
          ? `${importedMeta.slug}-imported`
          : importedMeta.slug;

        const finalMeta: WebsiteProjectMeta = {
          ...importedMeta,
          id: newId,
          slug: newSlug,
          isDefaultMaster: false,
          updatedAt: new Date().toISOString(),
          ...computeProjectSummaryCounts(importedDb)
        };

        saveProjectDatabaseSync(newId, importedDb);
        const nextProjects = [finalMeta, ...projects];
        setProjects(nextProjects);
        saveProjectRegistry(nextProjects);
        return {
          success: true,
          message: `"${finalMeta.nameBn}" ওয়েবসাইট প্রজেক্টটি সফলভাবে ইমপোর্ট করা হয়েছে!`
        };
      }

      // Also support raw SchoolDatabase JSON import as a new project
      if (parsed.profile) {
        const importedDb = parseAndNormalizeSchoolDb(parsed);
        const newId = `proj-${Date.now()}`;
        const slug = (importedDb.profile.nameEn || 'imported-school')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const counts = computeProjectSummaryCounts(importedDb);
        const nowIso = new Date().toISOString();

        const newMeta: WebsiteProjectMeta = {
          id: newId,
          slug: `${slug}-${projects.length + 1}`,
          nameBn: importedDb.profile.nameBn || 'ইমপোর্টকৃত শিক্ষাপ্রতিষ্ঠান',
          nameEn: importedDb.profile.nameEn || 'Imported Institution',
          category: 'school',
          eiin: importedDb.profile.eiin || '123456',
          establishedYear: (importedDb.profile.estDate || '1995').split('-')[0],
          upazilaDistrictBn: `${importedDb.profile.upazila || ''}, ${importedDb.profile.district || ''}`,
          headNameBn: importedDb.profile.headNameBn || 'প্রধান শিক্ষক',
          headDesignationBn: importedDb.profile.headDesignationBn || 'প্রধান শিক্ষক',
          status: 'active',
          themePresetId: 'emerald_classic',
          layoutPreset: 'classic_split',
          primaryColor: importedDb.theme?.primaryColor || '#006A4E',
          primaryDarkColor: importedDb.theme?.primaryDarkColor || '#004734',
          accentColor: importedDb.theme?.accentColor || '#D97706',
          fontStyle: importedDb.theme?.fontStyle || 'editorial_serif',
          logoUrl: importedDb.profile.logoUrl || '',
          createdAt: nowIso,
          updatedAt: nowIso,
          ...counts
        };

        saveProjectDatabaseSync(newId, importedDb);
        const nextProjects = [newMeta, ...projects];
        setProjects(nextProjects);
        saveProjectRegistry(nextProjects);
        return {
          success: true,
          message: `"${newMeta.nameBn}" নতুন প্রজেক্ট হিসেবে যুক্ত করা হয়েছে!`
        };
      }

      return { success: false, message: 'অবৈধ প্রজেক্ট JSON ফাইল ফরম্যাট।' };
    } catch {
      return { success: false, message: 'JSON ফাইলটি পার্স করা সম্ভব হয়নি।' };
    }
  };

  const exportAllWorkspaceJson = () => {
    if (activeProjectId && !isProjectHydrating) {
      saveProjectDatabaseSync(activeProjectId, data);
    }
    void Promise.all(
      projects.map(async (meta) => ({
        meta,
        database:
          meta.id === activeProjectId
            ? data
            : (await loadProjectDatabaseAsync(meta.id)) || defaultSchoolData
      }))
    ).then((projectEntries) => {
      const bundle: WorkspaceBundleExport = {
        bundleType: 'edusite_workspace_v1',
        exportedAt: new Date().toISOString(),
        activeProjectId,
        projects: projectEntries
      };
      downloadJsonFile(
        `edusite-creator-workspace-${new Date().toISOString().slice(0, 10)}.json`,
        bundle
      );
    });
  };

  const importAllWorkspaceJson = (rawJson: string): { success: boolean; message: string } => {
    const validation = validateImportPayload(rawJson);
    if (!validation.valid) {
      return {
        success: false,
        message: validation.errorMessageBn || 'ওয়ার্কস্পেস ব্যাকআপ ফাইলটি সঠিক নয়।'
      };
    }

    try {
      const parsed = validation.parsed as WorkspaceBundleExport;
      if (parsed.bundleType !== 'edusite_workspace_v1' || !Array.isArray(parsed.projects)) {
        return importProjectJson(rawJson);
      }

      const restoredMetas: WebsiteProjectMeta[] = [];
      for (const item of parsed.projects) {
        if (item.meta && item.database) {
          const normalized = parseAndNormalizeSchoolDb(item.database);
          saveProjectDatabaseSync(item.meta.id, normalized);
          restoredMetas.push({
            ...item.meta,
            ...computeProjectSummaryCounts(normalized)
          });
        }
      }

      if (restoredMetas.length === 0) {
        return { success: false, message: 'ওয়ার্কস্পেস ফাইলে কোনো প্রজেক্ট পাওয়া যায়নি।' };
      }

      setProjects(restoredMetas);
      saveProjectRegistry(restoredMetas);
      const nextActive =
        restoredMetas.find((m) => m.id === parsed.activeProjectId) || restoredMetas[0];
      switchProject(nextActive.id);

      return {
        success: true,
        message: `মোট ${restoredMetas.length}টি ওয়েবসাইট প্রজেক্ট সফলভাবে রিস্টোর করা হয়েছে!`
      };
    } catch {
      return { success: false, message: 'ওয়ার্কস্পেস ব্যাকআপ ফাইলটি সঠিক নয়।' };
    }
  };

  // Hosted Server Bootstrap & Live Database Sync (cPanel PHP / Node.js API v1)
  useEffect(() => {
    if (!(window as any).__EDUSITE_STANDALONE_CMS__) return;
    let cancelled = false;
    const fetchServerData = async () => {
      try {
        setServerSyncStatus('syncing');

        // 1. Check whether an authenticated CMS session exists on the server
        let isServerAuthenticated = false;
        try {
          const authRes = await fetch('/api/v1/auth/me', {
            credentials: 'same-origin',
            headers: { Accept: 'application/json' }
          });
          if (authRes.ok) {
            const authInfo = await authRes.json();
            if (!cancelled && authInfo?.authenticated && authInfo?.user) {
              isServerAuthenticated = true;
              setCurrentCmsUser(authInfo.user);
            }
          }
        } catch {
          // Offline / local fallback
        }

        // 2. Load full private state only if authenticated, otherwise load sanitized public projection
        const stateEndpoint = isServerAuthenticated
          ? '/api/v1/cms/state'
          : '/api/v1/public-site';
        const res = await fetch(stateEndpoint, {
          credentials: 'same-origin',
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          const payload = await res.json();
          const candidateDb = payload?.database || payload;
          if (candidateDb && candidateDb.profile && !cancelled) {
            setData(parseAndNormalizeSchoolDb(candidateDb));
            setServerSyncStatus('synced');
            return;
          }
        }
        if (!cancelled) setServerSyncStatus('local');
      } catch {
        if (!cancelled) setServerSyncStatus('local');
      }
    };
    void fetchServerData();
    return () => {
      cancelled = true;
    };
  }, []);

  // Push database updates to Hosted Backend API ONLY when authenticated in standalone CMS
  useEffect(() => {
    if (!(window as any).__EDUSITE_STANDALONE_CMS__) return;
    if (!currentCmsUser) return;
    const timer = setTimeout(async () => {
      try {
        setServerSyncStatus('syncing');
        const res = await fetch('/api/v1/cms/state', {
          method: 'PUT',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...data,
            expectedRevision: data.hostingConfig?.revision || 1
          })
        });
        if (res.ok) {
          const result = await res.json().catch(() => null);
          if (result && typeof result.revision === 'number') {
            setData((prev) =>
              prev.hostingConfig?.revision === result.revision
                ? prev
                : {
                    ...prev,
                    hostingConfig: {
                      ...(prev.hostingConfig || DEFAULT_HOSTING_CONFIG),
                      revision: result.revision
                    }
                  }
            );
          }
          setServerSyncStatus('synced');
        } else {
          setServerSyncStatus('local');
        }
      } catch {
        setServerSyncStatus('local');
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [data, currentCmsUser]);

  const logCmsActivity = (actionBn: string, moduleId: string) => {
    const actor = currentCmsUser || {
      id: 'user-super-admin',
      fullNameBn: data.profile?.headNameBn || 'সুপার অ্যাডমিন',
      role: 'super_admin' as const
    };
    const newLog: CmsActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: actor.id,
      userNameBn: actor.fullNameBn,
      userRole: actor.role,
      actionBn,
      moduleId,
      timestamp: new Date().toISOString()
    };
    setData((prev) => ({
      ...prev,
      activityLogs: [newLog, ...(prev.activityLogs || [])].slice(0, 100)
    }));
  };

  const clearActivityLogs = () => {
    setData((prev) => ({
      ...prev,
      activityLogs: []
    }));
  };

  const loginCmsUser = (
    usernameInput: string,
    passwordInput: string
  ): { success: boolean; message: string } => {
    const users =
      data.cmsUsers && data.cmsUsers.length > 0 ? data.cmsUsers : buildDefaultCmsUsers(data);
    const cleanUser = usernameInput.trim().toLowerCase();
    const matched = users.find(
      (u) =>
        (u.username.toLowerCase() === cleanUser || u.email.toLowerCase() === cleanUser) &&
        u.password === passwordInput.trim()
    );

    if (!matched) {
      return {
        success: false,
        message: 'ভুল ইউজারনেম অথবা পাসওয়ার্ড! সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।'
      };
    }

    if (matched.status === 'suspended') {
      return {
        success: false,
        message: 'এই ইউজার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত করা হয়েছে। সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।'
      };
    }

    const updatedUser: CmsUserAccount = {
      ...matched,
      lastLoginAt: new Date().toISOString()
    };

    setCurrentCmsUser(updatedUser);
    try {
      sessionStorage.setItem('edusite_cms_active_user_id', updatedUser.id);
    } catch {
      // ignore
    }

    // Ensure activeAdminTab is allowed for this user's role (respect explicit empty allowedModules)
    const allowed = Array.isArray(updatedUser.allowedModules)
      ? updatedUser.allowedModules
      : ROLE_DEFINITIONS[updatedUser.role].defaultModules;
    if (!allowed.includes(activeAdminTab) && allowed.length > 0) {
      setActiveAdminTab(allowed[0]);
    }

    setData((prev) => ({
      ...prev,
      cmsUsers: (prev.cmsUsers || users).map((u) => (u.id === updatedUser.id ? updatedUser : u)),
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          userId: updatedUser.id,
          userNameBn: updatedUser.fullNameBn,
          userRole: updatedUser.role,
          actionBn: 'সিএমএস প্যানেলে লগইন করেছেন',
          moduleId: 'users_roles',
          timestamp: new Date().toISOString()
        },
        ...(prev.activityLogs || [])
      ].slice(0, 100)
    }));

    return {
      success: true,
      message: `স্বাগতম, ${updatedUser.fullNameBn}!`
    };
  };

  const logoutCmsUser = () => {
    if (typeof window !== 'undefined' && (window as any).__EDUSITE_STANDALONE_CMS__) {
      void fetch('/api/v1/auth/logout', {
        method: 'POST',
        credentials: 'same-origin'
      }).catch(() => {});
    }
    setCurrentCmsUser(null);
    try {
      sessionStorage.removeItem('edusite_cms_active_user_id');
    } catch {
      // ignore
    }
    setData((prev) => ({
      ...prev,
      hostingConfig: {
        ...(prev.hostingConfig || DEFAULT_HOSTING_CONFIG),
        requireCmsLogin: true
      }
    }));
  };

  const switchCmsUserQuick = (userId: string) => {
    const users =
      data.cmsUsers && data.cmsUsers.length > 0 ? data.cmsUsers : buildDefaultCmsUsers(data);
    const target = users.find((u) => u.id === userId);
    if (!target || target.status === 'suspended') return;
    setCurrentCmsUser(target);
    try {
      sessionStorage.setItem('edusite_cms_active_user_id', target.id);
    } catch {
      // ignore
    }
    const allowed = Array.isArray(target.allowedModules)
      ? target.allowedModules
      : ROLE_DEFINITIONS[target.role].defaultModules;
    if (!allowed.includes(activeAdminTab) && allowed.length > 0) {
      setActiveAdminTab(allowed[0]);
    }
  };

  const addMediaAsset = (
    asset: Omit<MediaAssetItem, 'id' | 'createdAt'>
  ): MediaAssetItem => {
    const newItem: MediaAssetItem = {
      ...asset,
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString()
    };
    setData((prev) => ({
      ...prev,
      mediaLibrary: [newItem, ...(prev.mediaLibrary || [])]
    }));
    logCmsActivity(`মিডিয়া লাইব্রেরিতে "${asset.titleBn}" আপলোড করেছেন`, 'media_manager');
    return newItem;
  };

  const updateMediaAsset = (id: string, patch: Partial<MediaAssetItem>) => {
    setData((prev) => ({
      ...prev,
      mediaLibrary: (prev.mediaLibrary || []).map((m) =>
        m.id === id ? { ...m, ...patch } : m
      )
    }));
  };

  const deleteMediaAsset = (id: string) => {
    const target = (data.mediaLibrary || []).find((m) => m.id === id);
    setData((prev) => ({
      ...prev,
      mediaLibrary: (prev.mediaLibrary || []).filter((m) => m.id !== id)
    }));
    if (target) {
      logCmsActivity(`মিডিয়া ফাইল "${target.titleBn}" মুছে ফেলেছেন`, 'media_manager');
    }
  };

  const addCmsUser = (user: Omit<CmsUserAccount, 'id' | 'createdAt'>) => {
    const newUser: CmsUserAccount = {
      ...user,
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toISOString()
    };
    setData((prev) => ({
      ...prev,
      cmsUsers: [...(prev.cmsUsers || buildDefaultCmsUsers(prev)), newUser]
    }));
    logCmsActivity(`নতুন সিএমএস ইউজার "${user.fullNameBn}" যুক্ত করেছেন`, 'users_roles');
  };

  const updateCmsUser = (id: string, patch: Partial<CmsUserAccount>) => {
    setData((prev) => {
      const nextUsers = (prev.cmsUsers || buildDefaultCmsUsers(prev)).map((u) =>
        u.id === id ? { ...u, ...patch } : u
      );
      if (currentCmsUser && currentCmsUser.id === id) {
        const updatedCurrent = nextUsers.find((u) => u.id === id) || null;
        if (!updatedCurrent || updatedCurrent.status === 'suspended') {
          setCurrentCmsUser(null);
          try {
            sessionStorage.removeItem('edusite_cms_active_user_id');
          } catch {
            // ignore
          }
        } else {
          setCurrentCmsUser(updatedCurrent);
        }
      }
      return {
        ...prev,
        revision: (prev.revision || 0) + 1,
        cmsUsers: nextUsers
      };
    });
    logCmsActivity('সিএমএস ইউজারের তথ্য/পারমিশন হালনাগাদ করেছেন', 'users_roles');
  };

  const deleteCmsUser = (id: string) => {
    setData((prev) => {
      const existingUsers = prev.cmsUsers || [];
      const target = existingUsers.find((u) => u.id === id);
      if (!target) return prev;
      const activeSuperAdmins = existingUsers.filter(
        (u) => u.role === 'super_admin' && u.status === 'active'
      );
      if (target.role === 'super_admin' && activeSuperAdmins.length <= 1) {
        return prev;
      }
      if (currentCmsUser && currentCmsUser.id === id) {
        setCurrentCmsUser(null);
        try {
          sessionStorage.removeItem('edusite_cms_active_user_id');
        } catch {
          // ignore
        }
      }
      return {
        ...prev,
        revision: (prev.revision || 0) + 1,
        cmsUsers: existingUsers.filter((u) => u.id !== id)
      };
    });
    logCmsActivity('একজন সিএমএস ইউজার অ্যাকাউন্ট মুছে ফেলেছেন', 'users_roles');
  };

  const updateHostingConfig = (patch: Partial<HostingSystemConfig>) => {
    setData((prev) => ({
      ...prev,
      hostingConfig: {
        ...(prev.hostingConfig || DEFAULT_HOSTING_CONFIG),
        ...patch
      }
    }));
    logCmsActivity('হোস্টিং ও সার্ভার কনফিগারেশন আপডেট করেছেন', 'users_roles');
  };

  const getProjectUsersAndGate = async (
    projectId: string
  ): Promise<{ users: CmsUserAccount[]; requireCmsLogin: boolean }> => {
    if (projectId === activeProjectId) {
      const users =
        data.cmsUsers && data.cmsUsers.length > 0
          ? data.cmsUsers
          : buildDefaultCmsUsers(data);
      const requireCmsLogin = Boolean(data.hostingConfig?.requireCmsLogin);
      return { users, requireCmsLogin };
    }

    const stored =
      (await loadProjectDatabaseAsync(projectId)) ||
      loadProjectDatabaseSync(projectId) ||
      defaultSchoolData;
    const users =
      stored.cmsUsers && stored.cmsUsers.length > 0
        ? stored.cmsUsers
        : buildDefaultCmsUsers(stored);
    const requireCmsLogin = Boolean(stored.hostingConfig?.requireCmsLogin);
    return { users, requireCmsLogin };
  };

  const updateProjectUsers = async (
    projectId: string,
    users: CmsUserAccount[],
    requireCmsLogin: boolean
  ): Promise<void> => {
    const safeUsers = users.length > 0 ? users : buildDefaultCmsUsers(data);

    if (projectId === activeProjectId) {
      setData((prev) => ({
        ...prev,
        revision: (prev.revision || 0) + 1,
        cmsUsers: safeUsers,
        hostingConfig: {
          ...(prev.hostingConfig || DEFAULT_HOSTING_CONFIG),
          requireCmsLogin
        }
      }));
      logCmsActivity('স্টুডিও অ্যাডমিন থেকে প্রজেক্টের ইউজার ও অ্যাক্সেস হালনাগাদ করা হয়েছে', 'users_roles');
      return;
    }

    const stored =
      (await loadProjectDatabaseAsync(projectId)) ||
      loadProjectDatabaseSync(projectId);
    if (!stored) return;

    const updatedDb: SchoolDatabase = {
      ...stored,
      revision: (stored.revision || 0) + 1,
      cmsUsers: safeUsers,
      hostingConfig: {
        ...(stored.hostingConfig || DEFAULT_HOSTING_CONFIG),
        requireCmsLogin
      }
    };
    saveProjectDatabaseSync(projectId, updatedDb);
  };

  return (
    <SchoolContext.Provider
      value={{
        data,
        language,
        setLanguage,
        currentRoute,
        isUnknownRoute,
        isLivePreviewFrame,
        navigateTo,
        isAdminOpen,
        setIsAdminOpen,
        activeAdminTab,
        setActiveAdminTab,
        updateProfile,
        updateHeaderFooter,
        updateMenuItems,
        updateOnlineSchoolConfig,
        addOnlineClass,
        updateOnlineClass,
        deleteOnlineClass,
        moveOnlineClass,
        addSliderItem,
        updateSliderItem,
        deleteSliderItem,
        addRecentActivity,
        updateRecentActivity,
        deleteRecentActivity,
        moveRecentActivity,
        updateSocialMediaConfig,
        addSocialMediaPost,
        updateSocialMediaPost,
        deleteSocialMediaPost,
        addServiceBox,
        updateServiceBox,
        deleteServiceBox,
        addEmergencyHotline,
        updateEmergencyHotline,
        deleteEmergencyHotline,
        moveEmergencyHotline,
        updateStaffMember,
        addStaffMember,
        deleteStaffMember,
        addFormerTeacher,
        updateFormerTeacher,
        deleteFormerTeacher,
        updateStaffAnalytics,
        updateIdCardConfig,
        updateCommitteeMember,
        addCommitteeMember,
        deleteCommitteeMember,
        updateFormerCommitteeMember,
        addFormerCommitteeMember,
        deleteFormerCommitteeMember,
        addCommitteeSlide,
        updateCommitteeSlide,
        deleteCommitteeSlide,
        updateStudentStats,
        addNotice,
        updateNotice,
        deleteNotice,
        updateNoticeBoardConfig,
        updateFacility,
        addFacility,
        deleteFacility,
        updateInfrastructureConfig,
        addGalleryItem,
        deleteGalleryItem,
        addMeritoriousStudent,
        updateMeritoriousStudent,
        deleteMeritoriousStudent,
        moveMeritoriousStudent,
        addBoardResult,
        updateBoardResult,
        deleteBoardResult,
        addCalendarEvent,
        updateCalendarEvent,
        deleteCalendarEvent,
        updateAcademicPortal,
        resetAcademicPortal,
        updateAdmissionPortal,
        resetAdmissionPortal,
        submitAdmissionApplication,
        updateAdmissionApplicationStatus,
        deleteAdmissionApplication,
        submitUpobrittiApplication,
        updateUpobrittiApplicationStatus,
        deleteUpobrittiApplication,
        updateFeesPortal,
        resetFeesPortal,
        updateCharterConfig,
        addCharterService,
        updateCharterService,
        deleteCharterService,
        moveCharterService,
        resetCitizenCharter,
        updateSeo,
        updateTheme,
        updateAdsConfig,
        updateAdSlot,
        reorderSections,
        toggleSectionVisibility,
        moveSection,
        updateSectionConfig,
        resetToDefault,
        importDatabase,
        projects,
        activeProjectId,
        activeProjectMeta,
        storageStats,
        switchProject,
        createProject,
        cloneProject,
        deleteProject,
        updateProjectMeta,
        applyProjectThemePreset,
        exportProjectJson,
        importProjectJson,
        exportAllWorkspaceJson,
        importAllWorkspaceJson,
        loadModuleDemoData,
        clearModuleContent,
        getProjectUsersAndGate,
        updateProjectUsers,
        isStandaloneMode,
        setPreviewStandaloneMode,
        currentCmsUser,
        isCmsAuthenticated,
        loginCmsUser,
        logoutCmsUser,
        switchCmsUserQuick,
        addMediaAsset,
        updateMediaAsset,
        deleteMediaAsset,
        addCmsUser,
        updateCmsUser,
        deleteCmsUser,
        logCmsActivity,
        clearActivityLogs,
        updateHostingConfig,
        serverSyncStatus
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};

export interface SchoolPreviewContextOverrideProps {
  route: PageRoute;
  isUnknownRoute: boolean;
  languageOverride?: 'bn' | 'en';
  onLanguageChange?: (lang: 'bn' | 'en') => void;
  onNavigate: (route: PageRoute) => void;
  children: React.ReactNode;
}

/**
 * Isolated per-tab context override for the In-Memory Multi-Tab Live Browser.
 * Shares 100% live in-memory CMS `data` and mutations while keeping route,
 * history, 404 state, and language completely scoped to each browser tab.
 */
export const SchoolPreviewContextOverride: React.FC<SchoolPreviewContextOverrideProps> = ({
  route,
  isUnknownRoute,
  languageOverride,
  onLanguageChange,
  onNavigate,
  children
}) => {
  const parentCtx = useSchool();
  const effectiveLang = languageOverride ?? parentCtx.language;

  const value: SchoolContextType = {
    ...parentCtx,
    currentRoute: route,
    isUnknownRoute,
    isLivePreviewFrame: true,
    isAdminOpen: false,
    language: effectiveLang,
    setLanguage: onLanguageChange ?? parentCtx.setLanguage,
    navigateTo: (targetRoute: PageRoute) => {
      const safeRoute = targetRoute === '/cms' || targetRoute === '/studio' ? '/' : targetRoute;
      onNavigate(safeRoute);
    }
  };

  return <SchoolContext.Provider value={value}>{children}</SchoolContext.Provider>;
};

