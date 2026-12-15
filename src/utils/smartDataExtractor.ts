import JSZip from 'jszip';

export interface ExtractedProfilePayload {
  nameBn?: string;
  nameEn?: string;
  eiin?: string;
  schoolCode?: string;
  mpoCode?: string;
  mpoStatus?: string;
  estDate?: string;
  type?: string;
  level?: string;
  management?: string;
  mpoDateLowerSecondary?: string;
  mpoDateSecondary?: string;
  recognitionValidUntil?: string;
  // Address & Geolocation
  division?: string;
  district?: string;
  upazila?: string;
  postOffice?: string;
  postCode?: string;
  union?: string;
  ward?: string;
  mouza?: string;
  village?: string;
  constituencyName?: string;
  // Contact & Header/Footer
  phone?: string;
  mobile?: string;
  altMobile?: string;
  email?: string;
  website?: string;
  mottoBn?: string;
  officeHoursBn?: string;
  breakingNews?: string;
  // Narratives & Heritage
  historyBn?: string;
  historyEn?: string;
  missionBn?: string;
  missionEn?: string;
  visionBn?: string;
  visionEn?: string;
  // Headmaster / Principal Info & Message
  headNameBn?: string;
  headNameEn?: string;
  headDesignationBn?: string;
  headDesignationEn?: string;
  headSubRoleBn?: string;
  headQualificationBn?: string;
  headMessageBn?: string;
  headMessageEn?: string;
  // Chairman / President Info & Message
  chairmanNameBn?: string;
  chairmanNameEn?: string;
  chairmanDesignationBn?: string;
  chairmanDesignationEn?: string;
  chairmanSubRoleBn?: string;
  chairmanMessageBn?: string;
  chairmanMessageEn?: string;
  // Land & Physical Infrastructure Counts
  totalLandDecimals?: number;
  khatianNos?: string;
  dagNos?: string;
  buildingCoveragePercent?: number;
  playgroundCoveragePercent?: number;
  shahidMinarCoveragePercent?: number;
  totalBuildings?: number;
  totalClassrooms?: number;
  multimediaClassrooms?: number;
  totalComputers?: number;
  libraryBooks?: number;
}

export interface ExtractedMilestonePayload {
  yearBn: string;
  titleBn: string;
  descriptionBn: string;
  badgeBn?: string;
}

export interface ExtractedServiceBoxPayload {
  titleBn: string;
  itemsBn: string[];
}

export interface ExtractedRecentActivityPayload {
  titleBn: string;
  dateBn: string;
  categoryBn?: string;
  locationBn?: string;
  descriptionBn: string;
}

export interface ExtractedStaffPayload {
  nameBn: string;
  nameEn?: string;
  designationBn: string;
  subjectBn?: string;
  qualificationBn?: string;
  mobile?: string;
  email?: string;
  joiningDate?: string;
  mpoDate?: string;
  pdsId?: string;
  bloodGroup?: string;
  bioBn?: string;
  type?: 'teaching' | 'non-teaching';
}

export interface ExtractedFormerTeacherPayload {
  nameBn: string;
  designationBn: string;
  subjectBn?: string;
  tenureBn: string;
  qualificationBn?: string;
  memoryNoteBn?: string;
}

export interface ExtractedCommitteePayload {
  nameBn: string;
  nameEn?: string;
  roleBn: string;
  categoryBn?: string;
  type?: string;
  approvalDate?: string;
  expireDate?: string;
  occupationBn?: string;
  qualificationBn?: string;
  mobile?: string;
}

export interface ExtractedFormerCommitteePayload {
  nameBn: string;
  roleBn: string;
  tenureBn: string;
  occupationBn?: string;
  contributionBn?: string;
}

export interface ExtractedStudentStatPayload {
  classNameBn: string;
  boys: number;
  girls: number;
  totalStudents: number;
  science?: number;
  humanities?: number;
  business?: number;
  stipendHolders?: number;
  stipendFemale?: number;
  specialNeeds?: number;
}

export interface ExtractedAdmissionConfigPayload {
  academicSessionBn?: string;
  applicationStartDateBn?: string;
  applicationDeadlineBn?: string;
  lotteryOrResultDateBn?: string;
  admissionConfirmDeadlineBn?: string;
  applicationFeeBn?: string;
  helplinePhoneBn?: string;
  officeHoursBn?: string;
  headmasterNoteBn?: string;
  requiredDocuments?: string[];
}

export interface ExtractedAdmissionClassPayload {
  classNameBn: string;
  departmentBn?: string;
  totalSeats: number;
  vacantSeats?: number;
  sessionFeeBn?: string;
  admissionFeeBn?: string;
  monthlyTuitionBn?: string;
  minAgeRuleBn?: string;
  eligibilityNoteBn?: string;
}

export interface ExtractedFeesConfigPayload {
  academicYearBn?: string;
  bankNameBn?: string;
  bankBranchBn?: string;
  bankAccountNameBn?: string;
  bankAccountNoBn?: string;
  bankRoutingNoBn?: string;
  mobileBankingInfoBn?: string;
  accountsOfficerNameBn?: string;
  accountsHelplineBn?: string;
  paymentDeadlineNoteBn?: string;
}

export interface ExtractedFeeRowPayload {
  classNameBn: string;
  departmentBn?: string;
  monthlyTuitionNum: number;
  sessionFeeNum?: number;
  admissionOrRenewalFeeNum?: number;
  halfYearlyExamFeeNum?: number;
  annualExamFeeNum?: number;
}

export interface ExtractedNoticePayload {
  titleBn: string;
  date?: string;
  refNo?: string;
  category?: 'general' | 'admission' | 'exam' | 'academic';
  contentBn: string;
}

export interface ExtractedBoardResultPayload {
  year: string;
  examNameBn: string;
  totalCandidates: number;
  totalPassed: number;
  gpa5Count: number;
  passRate: string;
}

export interface ExtractedMeritoriousPayload {
  nameBn: string;
  nameEn?: string;
  examYearBn: string;
  examNameBn: string;
  groupBn?: string;
  resultBn: string;
  achievementBn?: string;
  currentInstitutionBn?: string;
}

export interface ExtractedAcademicCalendarPayload {
  titleBn: string;
  startDate: string;
  endDate?: string;
  type?: 'holiday' | 'exam' | 'event';
}

export interface ExtractedOnlineClassPayload {
  classNameBn: string;
  subjectBn: string;
  teacherNameBn: string;
  scheduleBn: string;
  platformBn?: string;
  meetingLink?: string;
  topicBn?: string;
}

export interface ExtractedFacilityPayload {
  titleBn: string;
  descriptionBn: string;
}

export interface ExtractedBuildingPayload {
  nameBn: string;
  typeBn: string;
  floorsBn: string;
  yearBuiltBn?: string;
  totalRoomsBn: string;
  conditionBn?: string;
  remarksBn?: string;
}

export interface ExtractedRoomAllocationPayload {
  categoryBn: string;
  countBn: string;
  capacityBn?: string;
  equipmentBn?: string;
}

export interface ExtractedCoCurricularPayload {
  titleBn: string;
  scheduleBn?: string;
  descriptionBn: string;
}

export interface ExtractedInfrastructurePayload {
  buildings?: ExtractedBuildingPayload[];
  roomAllocations?: ExtractedRoomAllocationPayload[];
  coCurricularItems?: ExtractedCoCurricularPayload[];
}

export interface ExtractedCitizenCharterPayload {
  serviceNameBn: string;
  requirementsBn: string;
  feeBn: string;
  timelineBn: string;
  responsiblePersonBn: string;
}

export interface ExtractedSeoPayload {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
}

export interface SmartExtractedSchoolData {
  profile?: ExtractedProfilePayload;
  historyMilestones?: ExtractedMilestonePayload[];
  serviceBoxes?: ExtractedServiceBoxPayload[];
  recentActivities?: ExtractedRecentActivityPayload[];
  staff?: ExtractedStaffPayload[];
  formerTeachers?: ExtractedFormerTeacherPayload[];
  committee?: ExtractedCommitteePayload[];
  formerCommittee?: ExtractedFormerCommitteePayload[];
  studentStats?: ExtractedStudentStatPayload[];
  admissionConfig?: ExtractedAdmissionConfigPayload;
  admissionClasses?: ExtractedAdmissionClassPayload[];
  feesConfig?: ExtractedFeesConfigPayload;
  feeRows?: ExtractedFeeRowPayload[];
  notices?: ExtractedNoticePayload[];
  boardResults?: ExtractedBoardResultPayload[];
  meritoriousStudents?: ExtractedMeritoriousPayload[];
  academicCalendar?: ExtractedAcademicCalendarPayload[];
  onlineClasses?: ExtractedOnlineClassPayload[];
  facilities?: ExtractedFacilityPayload[];
  infrastructure?: ExtractedInfrastructurePayload;
  citizenCharter?: ExtractedCitizenCharterPayload[];
  seo?: ExtractedSeoPayload;
}

export interface PreparedSmartFile {
  name: string;
  size: number;
  mimeType: string;
  base64Data?: string;
  textContent?: string;
}

const bnToEnDigits = (str: string): string => {
  const map: Record<string, string> = {
    '০': '0',
    '১': '1',
    '২': '2',
    '৩': '3',
    '৪': '4',
    '৫': '5',
    '৬': '6',
    '৭': '7',
    '৮': '8',
    '৯': '9'
  };
  return String(str || '').replace(/[০-৯]/g, (d) => map[d] || d);
};

export const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

function decodeXmlEntities(xmlText: string): string {
  return xmlText
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/**
 * 100% Complete Ready-to-Go Master Prompt for collecting EVERY CMS field across all pages & modules
 */
export const MASTER_AI_DATA_COLLECTION_PROMPT = `তুমি একজন অভিজ্ঞ বাংলাদেশী শিক্ষাপ্রতিষ্ঠান (BANBEIS ও শিক্ষা বোর্ড স্ট্যান্ডার্ড) ডাটা অ্যানালিস্ট ও ওয়েবসাইট কন্টেন্ট আর্কিটেক্ট। আমি তোমাকে একটি শিক্ষাপ্রতিষ্ঠানের কিছু তথ্য, ফাইল, ছবি বা সংক্ষিপ্ত বিবরণ দেবো। সেগুলোর ওপর ভিত্তি করে ওয়েবসাইটের সকল পেইজ ও সিএমএস (CMS) মডিউলের জন্য নিচের শতভাগ পূর্ণাঙ্গ ডাটা প্রমিত বাংলায় ও ইংরেজিতে প্রস্তুত করে দাও। কোনো একটি মডিউল বা ডাটা ফিল্ডও যেন বাদ না যায়।

যে তথ্যগুলো আমার দেওয়া ডকুমেন্টে সরাসরি থাকবে সেগুলো হুবহু রাখবে, আর যে প্রাতিষ্ঠানিক বিবরণগুলো (যেমন: প্রধান শিক্ষকের বাণী, ম্যানেজিং কমিটির সভাপতির বাণী, প্রতিষ্ঠানের ইতিহাস, লক্ষ্য ও উদ্দেশ্য, ঐতিহাসিক মাইলফলক, ই-সেবা বক্স, সিটিজেন চার্টার, ভর্তি ও ফি নীতিমালা, ভৌত অবকাঠামো বা এসইও মেটা তথ্য) অনুপস্থিত থাকবে সেগুলো প্রতিষ্ঠানের নাম, অবস্থান ও ধরন অনুযায়ী শতভাগ বাস্তবসম্মত ও মানসম্মতভাবে তৈরি করে দেবে।

### সিএমএস-এর কোন কোন পেইজ ও মডিউলের জন্য কী কী ডাটা লাগবে (১০০% চেকলিস্ট):
১. **প্রতিষ্ঠানের মৌলিক পরিচিতি, ব্যানবেইস ও জমির তথ্য (/ ও /about/)**:
   - বাংলা ও ইংরেজি নাম, EIIN (৬ ডিজিট), বিদ্যালয় কোড, এমপিও কোড ও এমপিও স্ট্যাটাস, স্থাপিত সাল, প্রতিষ্ঠানের ধরন ও স্তর, নিম্ন মাধ্যমিক ও মাধ্যমিক এমপিও তারিখ, স্বীকৃতির মেয়াদ।
   - পূর্ণ ঠিকানা: বিভাগ, জেলা, উপজেলা/থানা, ডাকঘর, পোস্ট কোড, ইউনিয়ন/পৌরসভা, ওয়ার্ড নং, মৌজা, গ্রাম/সড়ক ও সংসদীয় আসন।
   - যোগাযোগ ও হেডার/ফুটার: অফিস ফোন, মোবাইল নম্বর, বিকল্প মোবাইল, অফিশিয়াল ইমেইল, ওয়েবসাইট, প্রতিষ্ঠানের মূলমন্ত্র/স্লোগান (mottoBn), অফিস সময়সূচি (officeHoursBn) ও ব্রেকিং নিউজ।
   - ভূমি ও ভৌত সংখ্যা: মোট জমি (শতাংশ), খতিয়ান নম্বরসমূহ, দাগ নম্বরসমূহ, ভবন/খেলার মাঠ/শহীদ মিনারের আওতাধীন জমির শতাংশ, মোট ভবন, মোট শ্রেণিকক্ষ, মাল্টিমিডিয়া ক্লাসরুম, কম্পিউটার সংখ্যা ও লাইব্রেরির বই সংখ্যা।
২. **ম্যানেজিং কমিটির সভাপতির পূর্ণাঙ্গ তথ্য ও বাণী (Chairman / President Message)**:
   - সভাপতির নাম (বাংলা ও ইংরেজি), পদবী/পরিচয় (যেমন: সভাপতি, পরিচালনা পর্ষদ) এবং শিক্ষার্থী-অভিভাবকদের উদ্দেশ্যে সভাপতির পূর্ণাঙ্গ শুভেচ্ছা বাণী (৩-৫ বাক্য)।
৩. **প্রধান শিক্ষক / প্রতিষ্ঠান প্রধানের পূর্ণাঙ্গ তথ্য ও বাণী (Headmaster / Principal Message)**:
   - প্রধান শিক্ষকের নাম (বাংলা ও ইংরেজি), পদবী (প্রধান শিক্ষক/অধ্যক্ষ), শিক্ষাগত যোগ্যতা এবং পূর্ণাঙ্গ স্বাগত বাণী (৩-৫ বাক্য)।
৪. **প্রতিষ্ঠার ইতিহাস, লক্ষ্য-উদ্দেশ্য ও ঐতিহাসিক মাইলফলক (History, Mission, Vision & Milestones)**:
   - প্রতিষ্ঠানের বিস্তারিত ইতিহাস (৪-৬ বাক্য), আমাদের লক্ষ্য (Mission), আমাদের উদ্দেশ্য (Vision) এবং সালভিত্তিক ঐতিহাসিক মাইলফলকসমূহ (historyMilestones)।
৫. **হোমপেজ ই-সেবা বক্স ও সাম্প্রতিক কার্যক্রম (Home Service Boxes & Recent Activities)**:
   - সরকারি পোর্টাল আদলের ৪টি ই-সেবা বক্স এবং প্রতিষ্ঠানের সাম্প্রতিক কার্যক্রম/ইভেন্টের তালিকা।
৬. **কর্মরত শিক্ষক-কর্মচারী ও প্রাক্তন শিক্ষকবৃন্দ (/teachers/)**:
   - কর্মরত সকল শিক্ষক ও কর্মচারীর নাম (বাংলা ও ইংরেজি), পদবী, পাঠদানের বিষয়, শিক্ষাগত যোগ্যতা, যোগদানের তারিখ, এমপিও তারিখ, পিডিএস আইডি (PDS ID), মোবাইল, ইমেইল, রক্তের গ্রুপ ও ধরন (teaching/non-teaching) এবং প্রাক্তন প্রধান শিক্ষক/শিক্ষকদের তালিকা (formerTeachers)।
৭. **বর্তমান পরিচালনা পর্ষদ ও প্রাক্তন সভাপতি/কমিটি (/committee/)**:
   - বর্তমান কমিটির সভাপতি, সদস্য সচিব ও সদস্যদের নাম, পদবী, ক্যাটাগরি, অনুমোদন ও মেয়াদের তারিখ, পেশা, যোগ্যতা ও মোবাইল এবং প্রাক্তন সভাপতিদের তালিকা (formerCommittee)।
৮. **শ্রেণিভিত্তিক শিক্ষার্থী পরিসংখ্যান (/students/)**:
   - ৬ষ্ঠ থেকে ১০ম শ্রেণি পর্যন্ত ছাত্র, ছাত্রী, মোট শিক্ষার্থী, বিভাগভিত্তিক (বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা), উপবৃত্তিপ্রাপ্ত (মোট ও ছাত্রী) এবং বিশেষ চাহিদাসম্পন্ন শিক্ষার্থীর সংখ্যা।
৯. **বোর্ড ফলাফল, কৃতি শিক্ষার্থী, একাডেমিক ক্যালেন্ডার ও অনলাইন ক্লাস (/meritorious/, /academic/)**:
   - বিগত বছরের এসএসসি/পাবলিক পরীক্ষার ফলাফল, জিপিএ-৫/বৃত্তিপ্রাপ্ত কৃতি শিক্ষার্থীদের তালিকা, বার্ষিক একাডেমিক ক্যালেন্ডার (পরীক্ষা ও ছুটি) এবং অনলাইন ক্লাস রুটিন।
১০. **ভর্তি পোর্টাল ও আসন সংখ্যা (/admission/)**:
    - ভর্তি শিক্ষাবর্ষ, আবেদনের শুরুর ও শেষ তারিখ, লটারি/পরীক্ষার তারিখ, আবেদন ফি, ভর্তি হেল্পলাইন, প্রয়োজনীয় কাগজপত্র এবং শ্রেণিভিত্তিক অনুমোদিত আসন, শূন্য আসন, ভর্তি ফি, সেশন ফি ও মাসিক বেতন।
১১. **টিউশন ফি পোর্টাল ও ব্যাংক হিসাব (/fees/)**:
    - শিক্ষাবর্ষ, ব্যাংক নাম, শাখা, হিসাবের নাম ও নম্বর, মোবাইল ব্যাংকিং তথ্য, হিসাবরক্ষণ কর্মকর্তা ও হেল্পলাইন এবং শ্রেণিভিত্তিক মাসিক বেতন, সেশন ফি, ভর্তি/পুনঃভর্তি ফি ও পরীক্ষার ফি।
১২. **নোটিশ বোর্ড, ভৌত অবকাঠামো ও ভবন, সিটিজেন চার্টার এবং এসইও (/notices/, /facilities/, /charter/)**:
    - দাপ্তরিক নোটিশসমূহ, ক্যাম্পাস সুবিধাসমূহ, ভবনের তালিকা (buildings), কক্ষ বিন্যাস (roomAllocations), সহশিক্ষা কার্যক্রম (coCurricularItems), সিটিজেন চার্টার সেবা প্রতিশ্রুতি (citizenCharter) এবং ওয়েবসাইটের এসইও মেটা টাইটেল, ডেসক্রিপশন ও কিওয়ার্ড (seo)।

---

### আউটপুট দেওয়ার বাধ্যতামূলক নিয়ম (Dual Format — বাংলা টেক্সট টেবিল + পূর্ণাঙ্গ JSON ব্লক):
তোমার উত্তরে অবশ্যই নিচের ২টি অংশ একসাথে দেবে, যাতে আমি পুরো উত্তরটি কপি করে সরাসরি ওয়েবসাইটের **"স্মার্ট ডাটা ইমপোর্ট"** বক্সে পেস্ট করলেই সব মডিউলের ডাটা ১-ক্লিকে স্বয়ংক্রিয়ভাবে এন্ট্রি হয়ে ওয়েবসাইটে ডিপ্লয় হয়ে যায়:

#### অংশ ১: বাংলা টেক্সট ও ট্যাব-সেপারেটেড সারসংক্ষেপ
প্রথমে মানুষের পড়ার সুবিধার্থে \`কি: ভ্যালু\` আকারে প্রতিষ্ঠানের পরিচিতি, সভাপতির বাণী, প্রধান শিক্ষকের বাণী এবং ট্যাব-সেপারেটেড লাইনে শিক্ষক, কমিটি, শিক্ষার্থী ও ফি-এর সারসংক্ষেপ লিখবে।

#### অংশ ২: শতভাগ পূর্ণাঙ্গ স্ট্রাকচার্ড JSON কোড ব্লক (অবশ্যই নিচের কি-নামগুলো হুবহু রাখবে)
\`\`\`json
{
  "profile": {
    "nameBn": "প্রতিষ্ঠানের বাংলা নাম",
    "nameEn": "INSTITUTION NAME IN ENGLISH",
    "eiin": "105876",
    "schoolCode": "1234",
    "mpoCode": "567890",
    "mpoStatus": "এমপিওভুক্ত",
    "estDate": "০১/০১/১৯৯৩",
    "type": "মাধ্যমিক বিদ্যালয়",
    "level": "মাধ্যমিক (৬ষ্ঠ - ১০ম)",
    "management": "বেসরকারি (এমপিও)",
    "mpoDateLowerSecondary": "০১/০৫/১৯৯৫",
    "mpoDateSecondary": "০১/০১/১৯৯৮",
    "recognitionValidUntil": "৩১/১২/২০২৭",
    "division": "চট্টগ্রাম",
    "district": "কুমিল্লা",
    "upazila": "নাঙ্গলকোট",
    "postOffice": "ডাকঘরের নাম",
    "postCode": "3580",
    "union": "ইউনিয়নের নাম",
    "ward": "০৪",
    "mouza": "মৌজার নাম",
    "village": "গ্রাম / সড়কের নাম",
    "constituencyName": "কুমিল্লা-১০",
    "phone": "01700-000000",
    "mobile": "01700-000000",
    "altMobile": "01800-000000",
    "email": "info@school.edu.bd",
    "website": "www.school.edu.bd",
    "mottoBn": "শিক্ষা, শৃঙ্খলা ও নৈতিকতার সমন্বয়ে আলোকিত মানুষ গড়ার প্রত্যয়",
    "officeHoursBn": "রবিবার - বৃহস্পতিবার: সকাল ৯:০০ টা - বিকাল ৪:০০ টা",
    "breakingNews": "২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি কার্যক্রম চলমান রয়েছে।",
    "chairmanNameBn": "ম্যানেজিং কমিটির সভাপতির নাম",
    "chairmanNameEn": "Chairman Name in English",
    "chairmanDesignationBn": "সভাপতি, পরিচালনা পর্ষদ",
    "chairmanDesignationEn": "Chairman, Managing Committee",
    "chairmanSubRoleBn": "পরিচালনা পর্ষদ",
    "chairmanMessageBn": "ঐতিহ্যবাহী এই বিদ্যাপীঠের শিক্ষার মানোন্নয়ন, স্বচ্ছ ব্যবস্থাপনা এবং শিক্ষার্থীদের আধুনিক ও নৈতিক শিক্ষায় শিক্ষিত করে গড়ে তুলতে পরিচালনা পর্ষদ সর্বদা বদ্ধপরিকর। শিক্ষক, অভিভাবক ও এলাকাবাসীর সম্মিলিত প্রচেষ্টায় আমাদের প্রতিষ্ঠানটি জাতীয় পর্যায়ে আরও এগিয়ে যাবে।",
    "headNameBn": "প্রধান শিক্ষকের নাম",
    "headNameEn": "Headmaster Name in English",
    "headDesignationBn": "প্রধান শিক্ষক",
    "headDesignationEn": "Headmaster",
    "headSubRoleBn": "প্রধান শিক্ষক",
    "headQualificationBn": "এম.এসসি, বি.এড",
    "headMessageBn": "আমাদের বিদ্যালয়ে শিক্ষার্থীদের কেবল পাঠ্যপুস্তকের জ্ঞানেই সীমাবদ্ধ না রেখে বিজ্ঞানমনস্ক, তথ্যপ্রযুক্তিতে দক্ষ এবং দেশপ্রেমিক নাগরিক হিসেবে গড়ে তোলা হয়। নিয়মিত পাঠদান, সহশিক্ষা কার্যক্রম ও শৃঙ্খলার মাধ্যমে প্রতিটি শিক্ষার্থীর সুপ্ত প্রতিভার বিকাশই আমাদের মূল লক্ষ্য।",
    "historyBn": "এলাকার শিক্ষানুরাগী ব্যক্তিবর্গের মহতী উদ্যোগে প্রতিষ্ঠিত এই বিদ্যালয়টি শুরু থেকেই অঞ্চলের শিক্ষা বিস্তারে অগ্রণী ভূমিকা পালন করে আসছে। মনোরম পরিবেশ, অভিজ্ঞ শিক্ষক মণ্ডলী ও আধুনিক অবকাঠামোর সমন্বয়ে প্রতিষ্ঠানটি প্রতি বছর পাবলিক পরীক্ষায় ঈর্ষণীয় সাফল্য অর্জন করছে।",
    "missionBn": "মানসম্মত ও যুগোপযোগী শিক্ষার মাধ্যমে শিক্ষার্থীদের মেধা, মনন ও নৈতিক চরিত্রের পরিপূর্ণ বিকাশ সাধন।",
    "visionBn": "তথ্যপ্রযুক্তি ও বিজ্ঞানমনস্ক শিক্ষার সমন্বয়ে জাতীয় পর্যায়ে একটি আদর্শ ও মডেল শিক্ষাপ্রতিষ্ঠান হিসেবে আত্মপ্রকাশ করা।",
    "totalLandDecimals": 120,
    "khatianNos": "সিএস-১৪২, আরএস-২১৫",
    "dagNos": "৪১৫, ৪১৬, ৪১৭",
    "buildingCoveragePercent": 35,
    "playgroundCoveragePercent": 55,
    "shahidMinarCoveragePercent": 10,
    "totalBuildings": 3,
    "totalClassrooms": 15,
    "multimediaClassrooms": 5,
    "totalComputers": 22,
    "libraryBooks": 3800
  },
  "historyMilestones": [
    {
      "yearBn": "১৯৯৩",
      "titleBn": "বিদ্যালয়ের শুভ প্রতিষ্ঠা ও পাঠদান শুরু",
      "descriptionBn": "এলাকাবাসী ও শিক্ষানুরাগী ব্যক্তিবর্গের উদ্যোগে বিদ্যালয়ের আনুষ্ঠানিক যাত্রা শুরু হয়।",
      "badgeBn": "প্রতিষ্ঠা"
    },
    {
      "yearBn": "২০২২",
      "titleBn": "শেখ রাসেল ডিজিটাল ল্যাব ও আধুনিক একাডেমিক ভবন উদ্বোধন",
      "descriptionBn": "তথ্যপ্রযুক্তি শিক্ষার প্রসারে আধুনিক কম্পিউটার ল্যাব ও চারতলা একাডেমিক ভবন স্থাপিত হয়।",
      "badgeBn": "অবকাঠামো"
    }
  ],
  "serviceBoxes": [
    {
      "titleBn": "ভর্তি ও একাডেমিক সেবা",
      "itemsBn": ["ভর্তি বিজ্ঞপ্তি ও আসন সংখ্যা", "ক্লাস রুটিন ও পাঠ্যক্রম", "বার্ষিক একাডেমিক ক্যালেন্ডার", "টিউশন ও সেশন ফি চার্ট"]
    },
    {
      "titleBn": "পরীক্ষা ও ফলাফল সেবা",
      "itemsBn": ["অভ্যন্তরীণ পরীক্ষার ফলাফল", "এসএসসি বোর্ড ফলাফল পরিসংখ্যান", "কৃতি শিক্ষার্থী ও বৃত্তি তালিকা", "পরীক্ষার সময়সূচি ও নির্দেশনা"]
    }
  ],
  "recentActivities": [
    {
      "titleBn": "বার্ষিক ক্রীড়া প্রতিযোগিতা ও পুরস্কার বিতরণী অনুষ্ঠান সম্পন্ন",
      "dateBn": "১৫ ফেব্রুয়ারি ২০২৬",
      "categoryBn": "সহশিক্ষা ও ক্রীড়া",
      "locationBn": "বিদ্যালয় কেন্দ্রীয় খেলার মাঠ",
      "descriptionBn": "উৎসবমুখর পরিবেশে শিক্ষার্থী, শিক্ষক ও অভিভাবকদের অংশগ্রহণে বার্ষিক ক্রীড়া প্রতিযোগিতা ও সাংস্কৃতিক অনুষ্ঠান অনুষ্ঠিত হয়েছে।"
    }
  ],
  "staff": [
    {
      "nameBn": "প্রধান শিক্ষকের নাম",
      "nameEn": "Headmaster Name",
      "designationBn": "প্রধান শিক্ষক",
      "subjectBn": "প্রশাসন ও গণিত",
      "qualificationBn": "এম.এসসি, বি.এড",
      "mobile": "01700-000000",
      "email": "headmaster@school.edu.bd",
      "joiningDate": "০১/০১/২০১০",
      "mpoDate": "০১/০৫/২০১০",
      "pdsId": "20105678",
      "bloodGroup": "B+",
      "type": "teaching"
    },
    {
      "nameBn": "সহকারী শিক্ষকের নাম",
      "nameEn": "Assistant Teacher Name",
      "designationBn": "সহকারী শিক্ষক",
      "subjectBn": "ইংরেজি",
      "qualificationBn": "বি.এ (অনার্স), এম.এ, বি.এড",
      "mobile": "01800-000000",
      "joiningDate": "১৫/০৩/২০১৫",
      "mpoDate": "০১/০৭/২০১৫",
      "pdsId": "20157890",
      "bloodGroup": "O+",
      "type": "teaching"
    }
  ],
  "formerTeachers": [
    {
      "nameBn": "প্রাক্তন প্রধান শিক্ষকের নাম",
      "designationBn": "প্রাক্তন প্রধান শিক্ষক",
      "subjectBn": "প্রশাসন ও বাংলা",
      "tenureBn": "১৯৯৩ - ২০১৮",
      "qualificationBn": "বি.এ, বি.এড",
      "memoryNoteBn": "প্রতিষ্ঠাকালীন প্রধান শিক্ষক হিসেবে বিদ্যালয়ের ভিত্তি স্থাপনে অসামান্য অবদান রেখেছেন।"
    }
  ],
  "committee": [
    {
      "nameBn": "সভাপতির নাম",
      "nameEn": "Chairman Name",
      "roleBn": "সভাপতি",
      "categoryBn": "সভাপতি",
      "type": "নিয়মিত",
      "approvalDate": "০১/০১/২০২৬",
      "expireDate": "৩১/১২/২০২৭",
      "occupationBn": "সমাজসেবক ও শিক্ষানুরাগী",
      "qualificationBn": "স্নাতকোত্তর",
      "mobile": "01700-000000"
    },
    {
      "nameBn": "প্রধান শিক্ষকের নাম",
      "nameEn": "Headmaster Name",
      "roleBn": "সদস্য সচিব",
      "categoryBn": "সদস্য সচিব",
      "type": "নিয়মিত",
      "approvalDate": "০১/০১/২০২৬",
      "expireDate": "৩১/১২/২০২৭",
      "occupationBn": "প্রধান শিক্ষক",
      "qualificationBn": "এম.এসসি, বি.এড",
      "mobile": "01700-000000"
    }
  ],
  "formerCommittee": [
    {
      "nameBn": "প্রাক্তন সভাপতির নাম",
      "roleBn": "প্রাক্তন সভাপতি",
      "tenureBn": "২০২০ - ২০২৫",
      "occupationBn": "বিশিষ্ট শিক্ষানুরাগী",
      "contributionBn": "বিদ্যালয়ের নতুন একাডেমিক ভবন ও সীমানা প্রাচীর নির্মাণে গুরুত্বপূর্ণ ভূমিকা পালন করেন।"
    }
  ],
  "studentStats": [
    { "classNameBn": "৬ষ্ঠ শ্রেণি", "boys": 45, "girls": 52, "totalStudents": 97, "stipendHolders": 42, "stipendFemale": 28, "specialNeeds": 1 },
    { "classNameBn": "৭ম শ্রেণি", "boys": 42, "girls": 48, "totalStudents": 90, "stipendHolders": 38, "stipendFemale": 25, "specialNeeds": 0 },
    { "classNameBn": "৮ম শ্রেণি", "boys": 40, "girls": 45, "totalStudents": 85, "stipendHolders": 35, "stipendFemale": 22, "specialNeeds": 1 },
    { "classNameBn": "৯ম শ্রেণি", "boys": 36, "girls": 42, "totalStudents": 78, "science": 26, "humanities": 30, "business": 22, "stipendHolders": 32, "stipendFemale": 20, "specialNeeds": 0 },
    { "classNameBn": "১০ম শ্রেণি", "boys": 34, "girls": 38, "totalStudents": 72, "science": 24, "humanities": 28, "business": 20, "stipendHolders": 30, "stipendFemale": 19, "specialNeeds": 0 }
  ],
  "admissionConfig": {
    "academicSessionBn": "২০২৬ শিক্ষাবর্ষ",
    "applicationStartDateBn": "০১ ডিসেম্বর ২০২৫",
    "applicationDeadlineBn": "২৫ ডিসেম্বর ২০২৫",
    "lotteryOrResultDateBn": "২৮ ডিসেম্বর ২০২৫",
    "admissionConfirmDeadlineBn": "০৫ জানুয়ারি ২০২৬",
    "applicationFeeBn": "১১০ টাকা",
    "helplinePhoneBn": "01700-000000",
    "officeHoursBn": "রবিবার - বৃহস্পতিবার (সকাল ৯:০০ - বিকাল ৪:০০)",
    "headmasterNoteBn": "সরকারি ভর্তি নীতিমালা অনুযায়ী নির্ধারিত সময়ের মধ্যে প্রয়োজনীয় কাগজপত্রসহ অফিস চলাকালীন সময়ে ভর্তি ফরম সংগ্রহ ও জমা দেওয়ার জন্য অনুরোধ করা হলো।",
    "requiredDocuments": [
      "শিক্ষার্থীর অনলাইন জন্ম নিবন্ধন সনদের ফটোকপি",
      "পাসপোর্ট সাইজের ৪ কপি রঙিন ছবি",
      "পূর্ববর্তী শ্রেণির বার্ষিক পরীক্ষার নম্বরপত্র বা ট্রান্সফার সার্টিফিকেট (টিসি)",
      "পিতা ও মাতার জাতীয় পরিচয়পত্রের (NID) ফটোকপি"
    ]
  },
  "admissionClasses": [
    {
      "classNameBn": "৬ষ্ঠ শ্রেণি",
      "departmentBn": "সাধারণ শাখা",
      "totalSeats": 100,
      "vacantSeats": 35,
      "sessionFeeBn": "৭০০ ৳",
      "admissionFeeBn": "৩০০ ৳",
      "monthlyTuitionBn": "১৫০ ৳",
      "minAgeRuleBn": "১১+ বছর (জাতীয় শিক্ষানীতি অনুযায়ী)",
      "eligibilityNoteBn": "৫ম শ্রেণি উত্তীর্ণ ও অনলাইন জন্ম নিবন্ধন সনদ"
    },
    {
      "classNameBn": "৯ম শ্রেণি",
      "departmentBn": "বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা",
      "totalSeats": 90,
      "vacantSeats": 20,
      "sessionFeeBn": "৮৫০ ৳",
      "admissionFeeBn": "৪০০ ৳",
      "monthlyTuitionBn": "২০০ ৳",
      "minAgeRuleBn": "১৪+ বছর",
      "eligibilityNoteBn": "৮ম শ্রেণি উত্তীর্ণ ও ছাড়পত্র (টিসি)"
    }
  ],
  "feesConfig": {
    "academicYearBn": "২০২৬ শিক্ষাবর্ষ",
    "bankNameBn": "সোনালী ব্যাংক পিএলসি",
    "bankBranchBn": "উপজেলা সদর শাখা",
    "bankAccountNameBn": "বিদ্যালয় তহবিল হিসাব",
    "bankAccountNoBn": "0102345678901",
    "bankRoutingNoBn": "200123456",
    "mobileBankingInfoBn": "বিকাশ / নগদ মার্চেন্ট পেমেন্ট: 01700-000000 (রেফারেন্সে শিক্ষার্থীর রোল ও শ্রেণি উল্লেখ করুন)",
    "accountsOfficerNameBn": "অফিস সহকারী কাম হিসাবরক্ষক",
    "accountsHelplineBn": "01700-000000",
    "paymentDeadlineNoteBn": "প্রতি মাসের ১০ তারিখের মধ্যে জরিমানা ছাড়া মাসিক বেতন পরিশোধ করা যাবে।"
  },
  "feeRows": [
    { "classNameBn": "৬ষ্ঠ শ্রেণি", "departmentBn": "সাধারণ বিভাগ", "monthlyTuitionNum": 150, "sessionFeeNum": 700, "admissionOrRenewalFeeNum": 300, "halfYearlyExamFeeNum": 250, "annualExamFeeNum": 250 },
    { "classNameBn": "৭ম শ্রেণি", "departmentBn": "সাধারণ বিভাগ", "monthlyTuitionNum": 160, "sessionFeeNum": 700, "admissionOrRenewalFeeNum": 300, "halfYearlyExamFeeNum": 250, "annualExamFeeNum": 250 },
    { "classNameBn": "৮ম শ্রেণি", "departmentBn": "সাধারণ বিভাগ", "monthlyTuitionNum": 170, "sessionFeeNum": 750, "admissionOrRenewalFeeNum": 350, "halfYearlyExamFeeNum": 300, "annualExamFeeNum": 300 },
    { "classNameBn": "৯ম শ্রেণি", "departmentBn": "বিজ্ঞান / মানবিক / ব্যবসায় শিক্ষা", "monthlyTuitionNum": 200, "sessionFeeNum": 850, "admissionOrRenewalFeeNum": 400, "halfYearlyExamFeeNum": 350, "annualExamFeeNum": 350 },
    { "classNameBn": "১০ম শ্রেণি", "departmentBn": "বিজ্ঞান / মানবিক / ব্যবসায় শিক্ষা", "monthlyTuitionNum": 200, "sessionFeeNum": 850, "admissionOrRenewalFeeNum": 400, "halfYearlyExamFeeNum": 350, "annualExamFeeNum": 350 }
  ],
  "boardResults": [
    { "year": "২০২৫", "examNameBn": "এসএসসি", "totalCandidates": 72, "totalPassed": 69, "gpa5Count": 12, "passRate": "৯৫.৮৩%" },
    { "year": "২০২৪", "examNameBn": "এসএসসি", "totalCandidates": 68, "totalPassed": 64, "gpa5Count": 9, "passRate": "৯৪.১২%" }
  ],
  "meritoriousStudents": [
    {
      "nameBn": "কৃতি শিক্ষার্থীর নাম",
      "nameEn": "Meritorious Student Name",
      "examYearBn": "২০২৫",
      "examNameBn": "এসএসসি",
      "groupBn": "বিজ্ঞান",
      "resultBn": "জিপিএ ৫.০০",
      "achievementBn": "বোর্ড ট্যালেন্টপুল বৃত্তি প্রাপ্ত",
      "currentInstitutionBn": "ঢাকা কলেজ"
    }
  ],
  "academicCalendar": [
    { "titleBn": "অর্ধ-বার্ষিক পরীক্ষা ও মূল্যায়ন", "startDate": "০১ জুন ২০২৬", "endDate": "১৫ জুন ২০২৬", "type": "exam" },
    { "titleBn": "বার্ষিক পরীক্ষা ২০২৬", "startDate": "২০ নভেম্বর ২০২৬", "endDate": "০৫ ডিসেম্বর ২০২৬", "type": "exam" }
  ],
  "onlineClasses": [
    {
      "classNameBn": "৯ম ও ১০ম শ্রেণি",
      "subjectBn": "উচ্চতর গণিত ও পদার্থবিজ্ঞান",
      "teacherNameBn": "বিষয়ভিত্তিক শিক্ষক",
      "scheduleBn": "প্রতি বৃহস্পতিবার, দুপুর ২:৩০ মিনিট",
      "platformBn": "Google Meet",
      "meetingLink": "https://meet.google.com/",
      "topicBn": "সৃজনশীল প্রশ্ন সমাধান ও রিভিশন ক্লাস"
    }
  ],
  "notices": [
    {
      "titleBn": "নতুন শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি বিজ্ঞপ্তি",
      "date": "১০ জানুয়ারি ২০২৬",
      "refNo": "দপ্তর/নোটিশ/২০২৬/১০১",
      "category": "admission",
      "contentBn": "সকল শিক্ষার্থী ও অভিভাবকদের জানানো যাচ্ছে যে, নতুন শিক্ষাবর্ষে বিদ্যালয়ের অফিশিয়াল নিয়ম অনুযায়ী ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি কার্যক্রম শুরু হয়েছে। অফিস চলাকালীন সময়ে প্রয়োজনীয় কাগজপত্রসহ যোগাযোগ করার জন্য অনুরোধ করা হলো।"
    },
    {
      "titleBn": "শ্রেণিকক্ষে শতভাগ উপস্থিতি ও ইউনিফর্ম পরিধান সংক্রান্ত নোটিশ",
      "date": "১৮ জানুয়ারি ২০২৬",
      "refNo": "দপ্তর/নোটিশ/২০২৬/১০২",
      "category": "academic",
      "contentBn": "বিদ্যালয়ের সকল শিক্ষার্থীর জানানো যাচ্ছে যে, নির্ধারিত সময়ে বিদ্যালয়ের ইউনিফর্ম ও আইডি কার্ড পরিধান করে প্রাত্যহিক সমাবেশে উপস্থিত থাকা বাধ্যতামূলক।"
    }
  ],
  "facilities": [
    {
      "titleBn": "আধুনিক বিজ্ঞানাগার ও শেখ রাসেল ডিজিটাল ল্যাব",
      "descriptionBn": "শিক্ষার্থীদের হাতে-কলমে ব্যবহারিক শিক্ষার জন্য পদার্থ, রসায়ন ও জীববিজ্ঞান ল্যাব এবং ২০টির অধিক কম্পিউটার সমৃদ্ধ আইসিটি ল্যাব রয়েছে।"
    },
    {
      "titleBn": "সমৃদ্ধ গ্রন্থাগার ও মাল্টিমিডিয়া শ্রেণিকক্ষ",
      "descriptionBn": "প্রায় ৪,০০০ বই সমৃদ্ধ গ্রন্থাগার এবং প্রজেক্টর ও ডিজিটাল কন্টেন্টের মাধ্যমে পাঠদানের জন্য মাল্টিমিডিয়া ক্লাসরুম রয়েছে।"
    }
  ],
  "infrastructure": {
    "buildings": [
      {
        "nameBn": "মূল একাডেমিক ভবন (ভবন-১)",
        "typeBn": "৪ তলা পাকা ভবন (RCC)",
        "floorsBn": "৪ তলা",
        "yearBuiltBn": "২০১৮",
        "totalRoomsBn": "১২ টি কক্ষ",
        "conditionBn": "উত্তম ও ঝুঁকিমুক্ত",
        "remarksBn": "প্রশাসনিক দপ্তর, প্রধান শিক্ষকের কক্ষ ও শ্রেণিকক্ষ"
      }
    ],
    "roomAllocations": [
      { "categoryBn": "মাল্টিমিডিয়া ও সাধারণ শ্রেণিকক্ষ", "countBn": "১৫ টি", "capacityBn": "প্রতি কক্ষে ৬০ জন", "equipmentBn": "প্রজেক্টর, হোয়াইটবোর্ড, বৈদ্যুতিক পাখা ও পর্যাপ্ত আলো-বাতাস" },
      { "categoryBn": "আইসিটি ও বিজ্ঞানাগার কক্ষ", "countBn": "২ টি", "capacityBn": "৪০ জন", "equipmentBn": "কম্পিউটার, ইন্টারনেট ও বৈজ্ঞানিক যন্ত্রপাতি" }
    ],
    "coCurricularItems": [
      { "titleBn": "বাংলাদেশ স্কাউটস ও গার্লস ইন স্কাউটিং", "scheduleBn": "প্রতি বৃহস্পতিবার বিকাল ৩:০০ টা", "descriptionBn": "শৃঙ্খলা, মানবসেবা ও নেতৃত্ব বিকাশে নিয়মিত স্কাউট প্রশিক্ষণ ও ক্যাম্পিং।" },
      { "titleBn": "বিতর্ক, বিজ্ঞান ক্লাব ও সাংস্কৃতিক চর্চা", "scheduleBn": "পাক্ষিক বৃহস্পতিবার", "descriptionBn": "জাতীয় দিবস উদযাপন, বিজ্ঞান মেলা ও আন্তঃস্কুল বিতর্ক প্রতিযোগিতায় অংশগ্রহণ।" }
    ]
  },
  "citizenCharter": [
    {
      "serviceNameBn": "নতুন শিক্ষার্থী ভর্তি ও পুনঃভর্তি সেবা",
      "requirementsBn": "পূরণকৃত আবেদন ফরম, জন্ম নিবন্ধন সনদ, ৪ কপি ছবি ও পূর্ববর্তী শ্রেণির সনদ/টিসি",
      "feeBn": "সরকারি নীতিমালা অনুযায়ী নির্ধারিত ফি",
      "timelineBn": "১ - ৩ কার্যদিবস",
      "responsiblePersonBn": "প্রধান শিক্ষক ও ভর্তি কমিটি"
    },
    {
      "serviceNameBn": "প্রশংসাপত্র, প্রত্যয়নপত্র ও ছাড়পত্র (টিসি) প্রদান",
      "requirementsBn": "অভিভাবকের লিখিত আবেদন ও বকেয়া পরিশোধের রশিদ",
      "feeBn": "বিনামূল্যে / বোর্ড নির্ধারিত ফি",
      "timelineBn": "১ - ২ কার্যদিবস",
      "responsiblePersonBn": "প্রধান শিক্ষক ও অফিস সহকারী"
    }
  ],
  "seo": {
    "metaTitle": "প্রতিষ্ঠানের বাংলা নাম | অফিশিয়াল ওয়েবসাইট ও অনলাইন পোর্টাল",
    "metaDescription": "প্রতিষ্ঠানের অফিশিয়াল ওয়েবসাইট — ভর্তি তথ্য, নোটিশ বোর্ড, শিক্ষক তালিকা, বোর্ড ফলাফল ও একাডেমিক সেবা।",
    "keywords": "উচ্চ বিদ্যালয়, ভর্তি বিজ্ঞপ্তি, নোটিশ বোর্ড, এসএসসি ফলাফল, EIIN"
  }
}
\`\`\`

এখন আমার দেওয়া প্রতিষ্ঠানের তথ্য/ফাইল বিশ্লেষণ করে উপরের ফরম্যাটে শতভাগ পূর্ণাঙ্গ ডাটা তৈরি করে দাও:`;

/**
 * Extracts readable text from a Word (.docx) file in the browser using JSZip
 */
async function extractDocxText(file: File): Promise<string> {
  try {
    const zip = await JSZip.loadAsync(file);
    const docXml = await zip.file('word/document.xml')?.async('string');
    if (!docXml) return '';
    const paragraphs = docXml
      .replace(/<\/w:p>/g, '\n')
      .replace(/<\/w:tr>/g, '\n')
      .replace(/<\/w:tc>/g, '\t')
      .replace(/<[^>]+>/g, '');
    return decodeXmlEntities(paragraphs)
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .join('\n');
  } catch {
    return '';
  }
}

/**
 * Extracts tabular rows as TSV text from an Excel (.xlsx) workbook in the browser using JSZip
 */
async function extractXlsxText(file: File): Promise<string> {
  try {
    const zip = await JSZip.loadAsync(file);
    const sharedStringsXml = await zip.file('xl/sharedStrings.xml')?.async('string');
    const sharedStrings: string[] = [];

    if (sharedStringsXml) {
      const siMatches = sharedStringsXml.match(/<si[\s\S]*?<\/si>/g) || [];
      for (const si of siMatches) {
        const texts = (si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map((t) =>
          decodeXmlEntities(t.replace(/<[^>]+>/g, ''))
        );
        sharedStrings.push(texts.join(''));
      }
    }

    const sheetFiles = Object.keys(zip.files)
      .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
      .sort();

    const outputLines: string[] = [];

    for (const sheetPath of sheetFiles) {
      const sheetXml = await zip.file(sheetPath)?.async('string');
      if (!sheetXml) continue;

      const rowMatches = sheetXml.match(/<row[\s\S]*?<\/row>/g) || [];
      for (const rowXml of rowMatches) {
        const cellMatches = rowXml.match(/<c[\s\S]*?(?:<\/c>|\/>)/g) || [];
        const rowValues: string[] = [];

        for (const cellXml of cellMatches) {
          const typeMatch = cellXml.match(/\bt="([^"]+)"/);
          const cellType = typeMatch ? typeMatch[1] : '';
          const vMatch = cellXml.match(/<v>([\s\S]*?)<\/v>/);
          const isMatch = cellXml.match(/<is>[\s\S]*?<\/is>/);

          let cellVal = '';
          if (cellType === 's' && vMatch) {
            const idx = Number(vMatch[1]);
            cellVal = sharedStrings[idx] ?? vMatch[1];
          } else if (isMatch) {
            cellVal = decodeXmlEntities(isMatch[0].replace(/<[^>]+>/g, ''));
          } else if (vMatch) {
            cellVal = decodeXmlEntities(vMatch[1]);
          }
          if (cellVal.trim()) {
            rowValues.push(cellVal.trim());
          }
        }

        if (rowValues.length > 0) {
          outputLines.push(rowValues.join('\t'));
        }
      }
    }

    return outputLines.join('\n');
  } catch {
    return '';
  }
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = res.indexOf(',');
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(new Error('ফাইল রিড করা যায়নি'));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('টেক্সট ফাইল রিড করা যায়নি'));
    reader.readAsText(file);
  });
}

export async function prepareFileForSmartImport(file: File): Promise<PreparedSmartFile> {
  const lower = file.name.toLowerCase();
  const mime = file.type || '';

  if (lower.endsWith('.docx')) {
    const textContent = await extractDocxText(file);
    return {
      name: file.name,
      size: file.size,
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      textContent
    };
  }

  if (lower.endsWith('.xlsx')) {
    const textContent = await extractXlsxText(file);
    return {
      name: file.name,
      size: file.size,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      textContent
    };
  }

  if (
    lower.endsWith('.csv') ||
    lower.endsWith('.tsv') ||
    lower.endsWith('.txt') ||
    lower.endsWith('.json') ||
    lower.endsWith('.md') ||
    lower.endsWith('.xls')
  ) {
    const textContent = await readFileAsText(file);
    return {
      name: file.name,
      size: file.size,
      mimeType: mime || 'text/plain',
      textContent
    };
  }

  if (lower.endsWith('.pdf') || mime === 'application/pdf') {
    const base64Data = await readFileAsBase64(file);
    return {
      name: file.name,
      size: file.size,
      mimeType: 'application/pdf',
      base64Data
    };
  }

  if (mime.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lower)) {
    const base64Data = await readFileAsBase64(file);
    const detectedMime = lower.endsWith('.png')
      ? 'image/png'
      : lower.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';
    return {
      name: file.name,
      size: file.size,
      mimeType: mime.startsWith('image/') ? mime : detectedMime,
      base64Data
    };
  }

  const fallbackText = await readFileAsText(file);
  return {
    name: file.name,
    size: file.size,
    mimeType: 'text/plain',
    textContent: fallbackText
  };
}

/**
 * Extracts embedded JSON block if the user pasted AI output containing ```json ... ``` or raw JSON
 */
function tryExtractJsonBlock(rawText: string): SmartExtractedSchoolData | null {
  const trimmed = rawText.trim();
  const codeBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = codeBlockMatch ? codeBlockMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace <= firstBrace) return null;

  try {
    const jsonSub = candidate.slice(firstBrace, lastBrace + 1);
    const parsed = JSON.parse(jsonSub);
    if (
      parsed &&
      typeof parsed === 'object' &&
      (parsed.profile ||
        parsed.staff ||
        parsed.committee ||
        parsed.studentStats ||
        parsed.feeRows ||
        parsed.admissionClasses ||
        parsed.admissionConfig ||
        parsed.feesConfig ||
        parsed.notices ||
        parsed.boardResults ||
        parsed.meritoriousStudents ||
        parsed.facilities ||
        parsed.infrastructure ||
        parsed.citizenCharter ||
        parsed.serviceBoxes ||
        parsed.recentActivities ||
        parsed.historyMilestones ||
        parsed.formerTeachers ||
        parsed.formerCommittee ||
        parsed.academicCalendar ||
        parsed.onlineClasses ||
        parsed.seo)
    ) {
      return parsed as SmartExtractedSchoolData;
    }
  } catch {
    // Not a valid JSON block; fall through to text parser
  }
  return null;
}

/**
 * Deterministic local parser for structured JSON blocks, Bengali/English school text, CSVs, and key-value tables
 */
export function parseStructuredTextLocally(rawText: string): SmartExtractedSchoolData {
  const jsonExtracted = tryExtractJsonBlock(rawText);

  const result: SmartExtractedSchoolData = {
    profile: {},
    historyMilestones: [],
    serviceBoxes: [],
    recentActivities: [],
    staff: [],
    formerTeachers: [],
    committee: [],
    formerCommittee: [],
    studentStats: [],
    admissionConfig: {},
    admissionClasses: [],
    feesConfig: {},
    feeRows: [],
    notices: [],
    boardResults: [],
    meritoriousStudents: [],
    academicCalendar: [],
    onlineClasses: [],
    facilities: [],
    infrastructure: {
      buildings: [],
      roomAllocations: [],
      coCurricularItems: []
    },
    citizenCharter: [],
    seo: {}
  };

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    if (line.startsWith('{') || line.startsWith('}') || line.startsWith('"') || line.startsWith('```')) {
      continue;
    }

    const kv = line.split(/[:：\-–]\s*/);
    if (kv.length >= 2) {
      const key = kv[0].trim().toLowerCase();
      const val = kv.slice(1).join(': ').trim();
      if (!val) continue;

      if (
        (key.includes('প্রতিষ্ঠানের নাম') || key.includes('বিদ্যালয়ের নাম') || key === 'নাম') &&
        !key.includes('ইংরেজি') &&
        !key.includes('প্রধান') &&
        !key.includes('সভাপতি')
      ) {
        result.profile!.nameBn = val;
      } else if (key.includes('ইংরেজি নাম') || key.includes('school name') || key.includes('english name')) {
        result.profile!.nameEn = val;
      } else if (key.includes('eiin') || key.includes('ইআইআইএন')) {
        const digits = bnToEnDigits(val).match(/\d{4,8}/);
        result.profile!.eiin = digits ? digits[0] : val;
      } else if (key.includes('বিদ্যালয় কোড') || key.includes('স্কুল কোড') || key.includes('school code')) {
        result.profile!.schoolCode = val;
      } else if (key.includes('এমপিও স্ট্যাটাস') || key.includes('mpo status')) {
        result.profile!.mpoStatus = val;
      } else if (key.includes('এমপিও কোড') || key.includes('mpo code')) {
        result.profile!.mpoCode = val;
      } else if (key.includes('স্থাপিত') || key.includes('প্রতিষ্ঠা সাল') || key.includes('প্রতিষ্ঠার তারিখ') || key.includes('established')) {
        result.profile!.estDate = val;
      } else if (key.includes('বিভাগ') && !key.includes('শ্রেণি')) {
        result.profile!.division = val;
      } else if (key.includes('উপজেলা') || key.includes('থানা') || key.includes('upazila')) {
        result.profile!.upazila = val;
      } else if (key.includes('জেলা') || key.includes('district')) {
        result.profile!.district = val;
      } else if (key.includes('ডাকঘর') || key.includes('পোস্ট অফিস') || key.includes('post office')) {
        result.profile!.postOffice = val;
      } else if (key.includes('পোস্ট কোড') || key.includes('post code')) {
        result.profile!.postCode = val;
      } else if (key.includes('ইউনিয়ন') || key.includes('পৌরসভা') || key.includes('union')) {
        result.profile!.union = val;
      } else if (key.includes('ওয়ার্ড') || key.includes('ward')) {
        result.profile!.ward = val;
      } else if (key.includes('মৌজা') || key.includes('mouza')) {
        result.profile!.mouza = val;
      } else if (key.includes('গ্রাম') || key.includes('ঠিকানা') || key.includes('address')) {
        result.profile!.village = val;
      } else if (key.includes('মোবাইল') || key.includes('ফোন') || key.includes('mobile') || key.includes('phone')) {
        result.profile!.mobile = val;
        result.profile!.phone = val;
      } else if (key.includes('ইমেইল') || key.includes('ই-মেইল') || key.includes('email')) {
        result.profile!.email = val;
      } else if (key.includes('স্লোগান') || key.includes('মূলমন্ত্র') || key.includes('motto')) {
        result.profile!.mottoBn = val;
      } else if (key.includes('অফিস সময়') || key.includes('office hour')) {
        result.profile!.officeHoursBn = val;
      } else if (key.includes('ব্রেকিং নিউজ') || key.includes('জরুরি ঘোষণা') || key.includes('breaking news')) {
        result.profile!.breakingNews = val;
      } else if (key.includes('সভাপতি') || key.includes('chairman') || key.includes('president')) {
        if (key.includes('বাণী') || key.includes('message')) {
          result.profile!.chairmanMessageBn = val;
        } else if (key.includes('পদবী') || key.includes('পরিচয়') || key.includes('designation')) {
          result.profile!.chairmanDesignationBn = val;
        } else {
          result.profile!.chairmanNameBn = val;
        }
      } else if (key.includes('প্রধান শিক্ষক') || key.includes('অধ্যক্ষ') || key.includes('headmaster') || key.includes('principal')) {
        if (key.includes('বাণী') || key.includes('message')) {
          result.profile!.headMessageBn = val;
        } else if (key.includes('যোগ্যতা') || key.includes('qualification')) {
          result.profile!.headQualificationBn = val;
        } else if (key.includes('পদবী') || key.includes('designation')) {
          result.profile!.headDesignationBn = val;
        } else {
          result.profile!.headNameBn = val;
        }
      } else if (key.includes('লক্ষ্য') || key.includes('mission')) {
        result.profile!.missionBn = val;
      } else if (key.includes('উদ্দেশ্য') || key.includes('vision')) {
        result.profile!.visionBn = val;
      } else if (key.includes('ইতিহাস') || key.includes('পরিচিতি') || key.includes('history')) {
        result.profile!.historyBn = val;
      } else if (key.includes('খতিয়ান') || key.includes('khatian')) {
        result.profile!.khatianNos = val;
      } else if (key.includes('দাগ') || key.includes('dag')) {
        result.profile!.dagNos = val;
      } else if (key.includes('মোট জমি') || key.includes('land')) {
        const num = Number(bnToEnDigits(val).replace(/[^\d.]/g, ''));
        if (num > 0) result.profile!.totalLandDecimals = num;
      } else if (key.includes('বাণী') || key.includes('message')) {
        result.profile!.headMessageBn = val;
      }
    }

    // Detect tabular rows (comma or tab separated)
    const cells = line.includes('\t')
      ? line.split('\t').map((c) => c.trim())
      : line.split(',').map((c) => c.trim());

    if (cells.length >= 3) {
      const c0 = cells[0];
      const c1 = cells[1];
      const c2 = cells[2];
      const c3 = cells[3] || '';

      // Staff row detection
      if (
        /শিক্ষক|প্রদর্শক|লাইব্রেরিয়ান|অফিস সহকারী|কর্মচারী|মৌলভী|প্রভাষক/.test(c1) &&
        !c1.includes('প্রাক্তন') &&
        c0.length >= 3
      ) {
        result.staff!.push({
          nameBn: c0,
          designationBn: c1,
          subjectBn: c2,
          mobile: c3,
          type: /কর্মচারী|সহকারী|প্রহরী/.test(c1) && !c1.includes('শিক্ষক') ? 'non-teaching' : 'teaching'
        });
      }

      // Committee row detection
      if (
        /সভাপতি|সদস্য সচিব|অভিভাবক সদস্য|শিক্ষক প্রতিনিধি|দাতা সদস্য|উদ্যোক্তা/.test(c1) &&
        !c1.includes('প্রাক্তন') &&
        c0.length >= 3
      ) {
        result.committee!.push({
          nameBn: c0,
          roleBn: c1,
          occupationBn: c2,
          mobile: c3
        });
      }

      // Student stats / Fee row detection
      if (/৬ষ্ঠ|৭ম|৮ম|৯ম|১০ম|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|একাদশ|দ্বাদশ/.test(c0)) {
        const n1 = Number(bnToEnDigits(c1).replace(/[^\d]/g, '')) || 0;
        const n2 = Number(bnToEnDigits(c2).replace(/[^\d]/g, '')) || 0;
        const n3 = Number(bnToEnDigits(c3).replace(/[^\d]/g, '')) || 0;

        if (line.includes('টাকা') || line.includes('৳') || n1 >= 100) {
          if (n1 <= 400 && n2 <= 400 && !line.includes('টাকা') && !line.includes('৳') && !line.includes('বেতন')) {
            result.studentStats!.push({
              classNameBn: c0,
              boys: n1,
              girls: n2,
              totalStudents: n3 > 0 ? n3 : n1 + n2,
              stipendHolders: Math.round((n1 + n2) * 0.4)
            });
          } else {
            result.feeRows!.push({
              classNameBn: c0,
              departmentBn: 'সাধারণ বিভাগ',
              monthlyTuitionNum: n1 || 150,
              sessionFeeNum: n2 || 800,
              admissionOrRenewalFeeNum: n3 || 300
            });
            result.admissionClasses!.push({
              classNameBn: c0,
              departmentBn: 'সাধারণ শাখা',
              totalSeats: 60,
              vacantSeats: 25,
              monthlyTuitionBn: `${toBnDigits(n1 || 150)} ৳`,
              sessionFeeBn: `${toBnDigits(n2 || 800)} ৳`,
              admissionFeeBn: `${toBnDigits(n3 || 300)} ৳`
            });
          }
        } else if (n1 > 0 || n2 > 0) {
          result.studentStats!.push({
            classNameBn: c0,
            boys: n1,
            girls: n2,
            totalStudents: n3 > 0 ? n3 : n1 + n2,
            stipendHolders: Math.round((n1 + n2) * 0.35)
          });
        }
      }
    }
  }

  if (jsonExtracted) {
    return {
      profile: {
        ...(result.profile || {}),
        ...(jsonExtracted.profile || {})
      },
      historyMilestones: jsonExtracted.historyMilestones?.length
        ? jsonExtracted.historyMilestones
        : result.historyMilestones,
      serviceBoxes: jsonExtracted.serviceBoxes?.length
        ? jsonExtracted.serviceBoxes
        : result.serviceBoxes,
      recentActivities: jsonExtracted.recentActivities?.length
        ? jsonExtracted.recentActivities
        : result.recentActivities,
      staff: jsonExtracted.staff?.length ? jsonExtracted.staff : result.staff,
      formerTeachers: jsonExtracted.formerTeachers?.length
        ? jsonExtracted.formerTeachers
        : result.formerTeachers,
      committee: jsonExtracted.committee?.length ? jsonExtracted.committee : result.committee,
      formerCommittee: jsonExtracted.formerCommittee?.length
        ? jsonExtracted.formerCommittee
        : result.formerCommittee,
      studentStats: jsonExtracted.studentStats?.length ? jsonExtracted.studentStats : result.studentStats,
      admissionConfig: {
        ...(result.admissionConfig || {}),
        ...(jsonExtracted.admissionConfig || {})
      },
      admissionClasses: jsonExtracted.admissionClasses?.length
        ? jsonExtracted.admissionClasses
        : result.admissionClasses,
      feesConfig: {
        ...(result.feesConfig || {}),
        ...(jsonExtracted.feesConfig || {})
      },
      feeRows: jsonExtracted.feeRows?.length ? jsonExtracted.feeRows : result.feeRows,
      notices: jsonExtracted.notices?.length ? jsonExtracted.notices : result.notices,
      boardResults: jsonExtracted.boardResults?.length ? jsonExtracted.boardResults : result.boardResults,
      meritoriousStudents: jsonExtracted.meritoriousStudents?.length
        ? jsonExtracted.meritoriousStudents
        : result.meritoriousStudents,
      academicCalendar: jsonExtracted.academicCalendar?.length
        ? jsonExtracted.academicCalendar
        : result.academicCalendar,
      onlineClasses: jsonExtracted.onlineClasses?.length
        ? jsonExtracted.onlineClasses
        : result.onlineClasses,
      facilities: jsonExtracted.facilities?.length ? jsonExtracted.facilities : result.facilities,
      infrastructure: jsonExtracted.infrastructure || result.infrastructure,
      citizenCharter: jsonExtracted.citizenCharter?.length
        ? jsonExtracted.citizenCharter
        : result.citizenCharter,
      seo: {
        ...(result.seo || {}),
        ...(jsonExtracted.seo || {})
      }
    };
  }

  return result;
}

export const SAMPLE_SMART_IMPORT_DOCUMENT = `প্রতিষ্ঠানের নাম: আদর্শ বিদ্যানিকেতন উচ্চ বিদ্যালয়
ইংরেজি নাম: Adarsha Bidyaniketan High School
ইআইআইএন: 105892
বিদ্যালয় কোড: 4521
এমপিও স্ট্যাটাস: এমপিওভুক্ত
স্থাপিত: ১৯৯৫
ডাকঘর: আদর্শনগর
উপজেলা: নাঙ্গলকোট
জেলা: কুমিল্লা
মোবাইল: 01711-234567
ইমেইল: info@adarshahighschool.edu.bd
মূলমন্ত্র: শিক্ষা, শৃঙ্খলা ও নৈতিকতার সমন্বয়ে আলোকিত মানুষ গড়ার প্রত্যয়
সভাপতি: আলহাজ্ব মো. রফিকুল ইসলাম
সভাপতির পদবী: সভাপতি, পরিচালনা পর্ষদ
সভাপতির বাণী: আদর্শ বিদ্যানিকেতন উচ্চ বিদ্যালয়ের শিক্ষার মানোন্নয়ন, স্বচ্ছ একাডেমিক ব্যবস্থাপনা এবং শিক্ষার্থীদের আধুনিক ও নৈতিক শিক্ষায় শিক্ষিত করে গড়ে তুলতে পরিচালনা পর্ষদ সর্বদা অঙ্গীকারবদ্ধ।
প্রধান শিক্ষক: মো. আবদুল করিম
প্রধান শিক্ষকের যোগ্যতা: এম.এসসি, বি.এড
প্রধান শিক্ষকের বাণী: আদর্শ বিদ্যানিকেতন উচ্চ বিদ্যালয়ে শিক্ষার্থীদের নৈতিক শিক্ষা, বিজ্ঞানমনস্ক চিন্তা ও আধুনিক প্রযুক্তির সমন্বয়ে দক্ষ নাগরিক হিসেবে গড়ে তোলা আমাদের মূল লক্ষ্য।
প্রতিষ্ঠানের ইতিহাস: ১৯৯৫ সালে এলাকার শিক্ষানুরাগী ব্যক্তিবর্গের উদ্যোগে আদর্শ বিদ্যানিকেতন উচ্চ বিদ্যালয় প্রতিষ্ঠিত হয়। প্রতিষ্ঠালগ্ন থেকেই বিদ্যালয়টি মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড, কুমিল্লার অধীনে জেএসসি ও এসএসসি পরীক্ষায় ধারাবাহিক সাফল্য অর্জন করে আসছে।
আমাদের লক্ষ্য: মানসম্মত ও যুগোপযোগী শিক্ষার মাধ্যমে শিক্ষার্থীদের মেধা ও নৈতিক চরিত্রের পরিপূর্ণ বিকাশ সাধন।
আমাদের উদ্দেশ্য: তথ্যপ্রযুক্তি ও বিজ্ঞানমনস্ক শিক্ষার সমন্বয়ে জাতীয় পর্যায়ে একটি আদর্শ শিক্ষাপ্রতিষ্ঠান হিসেবে গড়ে তোলা।
মোট জমি: 115
খতিয়ান: সিএস-১২০, আরএস-২৪৫
দাগ: ৩১০, ৩১১, ৩১২

শিক্ষক ও কর্মচারী তালিকা:
মো. আবদুল করিম	প্রধান শিক্ষক	গণিত	01711-234567
রোকেয়া সুলতানা	সহকারী প্রধান শিক্ষক	বাংলা	01812-345678
মো. মাহবুবুর রহমান	সহকারী শিক্ষক	ইংরেজি	01913-456789
নাজমুল হাসান	সহকারী শিক্ষক	পদার্থবিজ্ঞান	01614-567890
ফারজানা আক্তার	সহকারী শিক্ষক	তথ্য ও যোগাযোগ প্রযুক্তি	01515-678901

পরিচালনা পর্ষদ:
আলহাজ্ব মো. রফিকুল ইসলাম	সভাপতি	সমাজসেবক ও শিক্ষানুরাগী	01711-998877
মো. আবদুল করিম	সদস্য সচিব	প্রধান শিক্ষক	01711-234567
মো. জহিরুল হক	অভিভাবক সদস্য	ব্যবসায়ী	01819-112233

শ্রেণিভিত্তিক শিক্ষার্থী সংখ্যা:
৬ষ্ঠ শ্রেণি	45	50	95
৭ম শ্রেণি	42	48	90
৮ম শ্রেণি	38	44	82
৯ম শ্রেণি	35	40	75
১০ম শ্রেণি	32	36	68

টিউশন ও ভর্তি ফি তালিকা:
৬ষ্ঠ শ্রেণি	150 টাকা	700 টাকা	300 টাকা
৭ম শ্রেণি	160 টাকা	700 টাকা	300 টাকা
৮ম শ্রেণি	170 টাকা	750 টাকা	350 টাকা
৯ম শ্রেণি	200 টাকা	850 টাকা	400 টাকা
১০ম শ্রেণি	200 টাকা	850 টাকা	400 টাকা`;
