/**
 * Official 5-Page Integrated Upobritti (HSP-MIS) Stipend Application Schema
 * Matches reference PDF `hsp-mis-upobritti-student.pdf` verbatim (all 5 pages & 30 questions).
 * Dynamically populates institution name, EIIN, and geographic fields from CMS (`SchoolDatabase`).
 */

import type { SchoolDatabase } from '../types/school';
import {
  EMPTY_STRUCTURED_ADDRESS,
  type StructuredAddressValue,
} from '../utils/bangladeshAddressService';
import { getDhakaToday, normalizeDigits } from '../utils/dhakaTime';

export interface SocioeconomicQuestionDef {
  id: string; // 'q01'..'q30'
  noBn: string;
  page: 3 | 4;
  questionBn: string;
  noteBn?: string;
  options: { value: string; labelBn: string }[];
  inlineParenOptions?: boolean;
}

export const SOCIOECONOMIC_QUESTIONS: SocioeconomicQuestionDef[] = [
  // Page 3: Questions 01–10 (Exact wording from HSP-MIS reference PDF)
  {
    id: 'q01',
    noBn: '০১',
    page: 3,
    questionBn: 'আবেদনকারীর পড়ালেখার খরচ কে বহন করে?',
    options: [
      { value: 'পিতা', labelBn: 'পিতা' },
      { value: 'মাতা', labelBn: 'মাতা' },
      { value: 'অন্যান্য অভিভাবক', labelBn: 'অন্যান্য অভিভাবক' },
    ],
    noteBn:
      '(অন্যান্য অভিভাবক বলতে কেবল মাত্র পিতা ও মাতার মৃত্যুজনিত কারণে আপন ভাই/বোন/দাদা/দাদী/নানা/নানী-কে বুঝাবে)।',
  },
  {
    id: 'q02',
    noBn: '০২',
    page: 3,
    questionBn: 'আবেদনকারীর পিতা-মাতা কি জীবিত?',
    options: [
      { value: 'দুই জনই জীবিত', labelBn: 'দুই জনই জীবিত' },
      { value: 'শুধু মা জীবিত', labelBn: 'শুধু মা জীবিত' },
      { value: 'শুধু বাবা জীবিত', labelBn: 'শুধু বাবা জীবিত' },
      { value: 'কেউ জীবিত নেই', labelBn: 'কেউ জীবিত নেই' },
    ],
    noteBn: '(পিতা মাতা কেউ জীবিত না থাকলে প্রমাণপত্র সংযুক্ত করতে হবে)।',
  },
  {
    id: 'q03',
    noBn: '০৩',
    page: 3,
    questionBn: 'আবেদনকারীর পিতার শিক্ষাগত যোগ্যতা:',
    options: [
      { value: 'নিরক্ষর', labelBn: 'নিরক্ষর' },
      { value: 'প্রাথমিক', labelBn: 'প্রাথমিক' },
      { value: 'মাধ্যমিক', labelBn: 'মাধ্যমিক' },
      { value: 'উচ্চ মাধ্যমিক', labelBn: 'উচ্চ মাধ্যমিক' },
      { value: 'স্নাতক ও তদূর্ধ্ব', labelBn: 'স্নাতক ও তদূর্ধ্ব' },
    ],
    noteBn: '(পিতা মৃত হলেও শিক্ষাগত যোগ্যতা নির্বাচন করতে হবে)।',
  },
  {
    id: 'q04',
    noBn: '০৪',
    page: 3,
    questionBn: 'আবেদনকারীর মাতার শিক্ষাগত যোগ্যতা:',
    options: [
      { value: 'নিরক্ষর', labelBn: 'নিরক্ষর' },
      { value: 'প্রাথমিক', labelBn: 'প্রাথমিক' },
      { value: 'মাধ্যমিক', labelBn: 'মাধ্যমিক' },
      { value: 'উচ্চ মাধ্যমিক', labelBn: 'উচ্চ মাধ্যমিক' },
      { value: 'স্নাতক ও তদূর্ধ্ব', labelBn: 'স্নাতক ও তদূর্ধ্ব' },
    ],
    noteBn: '(মাতা মৃত হলেও শিক্ষাগত যোগ্যতা নির্বাচন করতে হবে)।',
  },
  {
    id: 'q05',
    noBn: '০৫',
    page: 3,
    questionBn: 'আবেদনকারীর কত জন ভাই/বোন শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত আছে?',
    options: [
      { value: '১ জন', labelBn: '১ জন' },
      { value: '২ জন', labelBn: '২ জন' },
      { value: '২ জনের অধিক', labelBn: '২ জনের অধিক' },
      { value: 'কেউ না', labelBn: 'কেউ না' },
    ],
  },
  {
    id: 'q06',
    noBn: '০৬',
    page: 3,
    questionBn: 'আবেদনকারী কি অন্য কোনো উৎস থেকে উপবৃত্তি/শিক্ষাভাতা পান?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
  },
  {
    id: 'q07',
    noBn: '০৭',
    page: 3,
    questionBn: 'আবেদনকারীর কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।',
  },
  {
    id: 'q08',
    noBn: '০৮',
    page: 3,
    questionBn: 'আবেদনকারী কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।',
  },
  {
    id: 'q09',
    noBn: '০৯',
    page: 3,
    questionBn: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের কি কোনো শারীরিক প্রতিবন্ধিতার কার্ড আছে?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।',
  },
  {
    id: 'q10',
    noBn: '১০',
    page: 3,
    questionBn: 'আবেদনকারীর পিতা/মাতা/অভিভাবক কি জন্মগতভাবে/দীর্ঘমেয়াদী কোনো রোগে ভুগছেন?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।',
  },

  // Page 4: Questions 11–30 (Exact wording from HSP-MIS reference PDF)
  {
    id: 'q11',
    noBn: '১১',
    page: 4,
    questionBn:
      'পিতা-মাতা ব্যতীত পরিবারের অন্য কোনো সদস্য জন্মগতভাবে/দীর্ঘমেয়াদী শারীরিক/মানসিক রোগে ভুগছেন?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে প্রমাণপত্র দিতে হবে)।',
  },
  {
    id: 'q12',
    noBn: '১২',
    page: 4,
    questionBn: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের পেশা কি?',
    inlineParenOptions: true,
    options: [
      { value: 'চাকুরি', labelBn: 'চাকুরি' },
      { value: 'কৃষি', labelBn: 'কৃষি' },
      { value: 'ব্যবসা', labelBn: 'ব্যবসা' },
      { value: 'অন্যান্য', labelBn: 'অন্যান্য' },
      { value: 'কর্মহীন', labelBn: 'কর্মহীন' },
    ],
  },
  {
    id: 'q13',
    noBn: '১৩',
    page: 4,
    questionBn: 'আবেদনকারীর পিতা/মাতা/অভিভাবক বিদেশে কর্মরত কিনা?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
  },
  {
    id: 'q14',
    noBn: '১৪',
    page: 4,
    questionBn: 'আবেদনকারীর পিতা/মাতা/অভিভাবকের আয়ের উৎস কোথায়?',
    inlineParenOptions: true,
    options: [
      { value: 'শহরে', labelBn: 'শহরে' },
      { value: 'গ্রামে', labelBn: 'গ্রামে' },
    ],
  },
  {
    id: 'q15',
    noBn: '১৫',
    page: 4,
    questionBn: 'আবেদনকারীর পরিবারের বার্ষিক আয়ের পরিমাণ কত?',
    inlineParenOptions: true,
    options: [
      { value: '১ লক্ষের নিম্নে', labelBn: '১ লক্ষের নিম্নে' },
      { value: '১ লক্ষ থেকে ২ লক্ষ', labelBn: '১ লক্ষ থেকে ২ লক্ষ' },
      { value: '২ লক্ষ থেকে ৩ লক্ষ', labelBn: '২ লক্ষ থেকে ৩ লক্ষ' },
      { value: '৩ লক্ষের অধিক', labelBn: '৩ লক্ষের অধিক' },
    ],
  },
  {
    id: 'q16',
    noBn: '১৬',
    page: 4,
    questionBn: 'আবেদনকারীর পরিবারের উপার্জনরত সদস্য সংখ্যা কত জন?',
    inlineParenOptions: true,
    options: [
      { value: '০১ জন', labelBn: '০১ জন' },
      { value: '০২ জন', labelBn: '০২ জন' },
      { value: '০৩ জন', labelBn: '০৩ জন' },
      { value: '০৩ জনের অধিক', labelBn: '০৩ জনের অধিক' },
    ],
  },
  {
    id: 'q17',
    noBn: '১৭',
    page: 4,
    questionBn: 'আবেদনকারীর পরিবারের সদস্য সংখ্যা কত জন?',
    inlineParenOptions: true,
    options: [
      { value: '৩ জন', labelBn: '৩ জন' },
      { value: '৪ জন', labelBn: '৪ জন' },
      { value: '৫ জন', labelBn: '৫ জন' },
      { value: '৬ জন', labelBn: '৬ জন' },
    ],
  },
  {
    id: 'q18',
    noBn: '১৮',
    page: 4,
    questionBn: 'আবেদনকারী কোন এলাকার শিক্ষা প্রতিষ্ঠানে অধ্যয়নরত?',
    inlineParenOptions: true,
    options: [
      { value: 'পাহাড়ি', labelBn: 'পাহাড়ি' },
      { value: 'হাওড়', labelBn: 'হাওড়' },
      { value: 'চর', labelBn: 'চর' },
      { value: 'উপকূলীয়', labelBn: 'উপকূলীয়' },
      { value: 'সমতল', labelBn: 'সমতল' },
    ],
  },
  {
    id: 'q19',
    noBn: '১৯',
    page: 4,
    questionBn: 'আবেদনকারী কি বাংলাদেশের ক্ষুদ্র নৃ-গোষ্ঠী পরিবারের সদস্য?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে ক্ষুদ্র নৃ-গোষ্ঠীর নাম ______________)।',
  },
  {
    id: 'q20',
    noBn: '২০',
    page: 4,
    questionBn: 'আবেদনকারীর বসতঘরে কয়টি কক্ষ আছে?',
    inlineParenOptions: true,
    options: [
      { value: 'একটি', labelBn: 'একটি' },
      { value: 'দুইটি', labelBn: 'দুইটি' },
      { value: 'তিনটি', labelBn: 'তিনটি' },
      { value: 'তিনটির অধিক', labelBn: 'তিনটির অধিক' },
    ],
  },
  {
    id: 'q21',
    noBn: '২১',
    page: 4,
    questionBn: 'আবেদনকারীর বসতঘর কি ধরনের?',
    inlineParenOptions: true,
    options: [
      { value: 'পাকা', labelBn: 'পাকা' },
      { value: 'সেমিপাকা', labelBn: 'সেমিপাকা' },
      { value: 'টিন', labelBn: 'টিন' },
      { value: 'কাঁচা', labelBn: 'কাঁচা' },
    ],
  },
  {
    id: 'q22',
    noBn: '২২',
    page: 4,
    questionBn: 'আবেদনকারীর বাড়িতে কোন্ ধরনের টয়লেট আছে?',
    inlineParenOptions: true,
    options: [
      { value: 'পাকা', labelBn: 'পাকা' },
      { value: 'সেমি পাকা', labelBn: 'সেমি পাকা' },
      { value: 'কাঁচা', labelBn: 'কাঁচা' },
    ],
  },
  {
    id: 'q23',
    noBn: '২৩',
    page: 4,
    questionBn: 'বসতঘরে কোন্ ধরনের ইলেকট্রনিক্স দ্রব্য ব্যবহার করে?',
    inlineParenOptions: true,
    options: [
      { value: 'ল্যাপটপ', labelBn: 'ল্যাপটপ' },
      { value: 'কম্পিউটার', labelBn: 'কম্পিউটার' },
      { value: 'টিভি', labelBn: 'টিভি' },
      { value: 'ফ্রিজ', labelBn: 'ফ্রিজ' },
      { value: 'কোনটি না', labelBn: 'কোনটি না' },
    ],
  },
  {
    id: 'q24',
    noBn: '২৪',
    page: 4,
    questionBn: 'আবেদনকারীর পরিবারের খাবার পানির উৎস কি?',
    inlineParenOptions: true,
    options: [
      { value: 'সাপ্লাই', labelBn: 'সাপ্লাই' },
      { value: 'টিউবওয়েল', labelBn: 'টিউবওয়েল' },
      { value: 'অন্যান্য উৎস', labelBn: 'অন্যান্য উৎস' },
    ],
  },
  {
    id: 'q25',
    noBn: '২৫',
    page: 4,
    questionBn: 'আবেদনকারীর পরিবারের বার্ষিক ব্যয় কত?',
    inlineParenOptions: true,
    options: [
      { value: '১ লক্ষের নিম্নে', labelBn: '১ লক্ষের নিম্নে' },
      { value: '১ লক্ষ থেকে ২ লক্ষ', labelBn: '১ লক্ষ থেকে ২ লক্ষ' },
      { value: '২ লক্ষ থেকে ৩ লক্ষ', labelBn: '২ লক্ষ থেকে ৩ লক্ষ' },
      { value: '৩ লক্ষের অধিক', labelBn: '৩ লক্ষের অধিক' },
    ],
  },
  {
    id: 'q26',
    noBn: '২৬',
    page: 4,
    questionBn: 'আবেদনকারীর পিতা/মাতার মোট জমির পরিমাণ কত?',
    inlineParenOptions: true,
    options: [
      { value: 'ভূমিহীন', labelBn: 'ভূমিহীন' },
      { value: '১-৫ শতাংশ', labelBn: '১-৫ শতাংশ' },
      { value: '৬-১০ শতাংশ', labelBn: '৬-১০ শতাংশ' },
      { value: '১০ শতাংশের অধিক', labelBn: '১০ শতাংশের অধিক' },
    ],
  },
  {
    id: 'q27',
    noBn: '২৭',
    page: 4,
    questionBn: 'পিতা/মাতা/অভিভাবকের কি কোন ক্ষুদ্র ঋণ / কিস্তি ঋণ আছে?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
  },
  {
    id: 'q28',
    noBn: '২৮',
    page: 4,
    questionBn: 'আবেদনকারীর পিতা/মাতার কোন্ ধরনের কার্ড আছে?',
    inlineParenOptions: true,
    options: [
      { value: 'ভিজিডি কার্ড', labelBn: 'ভিজিডি কার্ড' },
      { value: 'ভিজিএফ কার্ড', labelBn: 'ভিজিএফ কার্ড' },
      { value: 'বয়স্ক ভাতার কার্ড', labelBn: 'বয়স্ক ভাতার কার্ড' },
      { value: 'বিধবা ভাতার কার্ড', labelBn: 'বিধবা ভাতার কার্ড' },
      { value: 'স্বামী পরিত্যক্তা কার্ড', labelBn: 'স্বামী পরিত্যক্তা কার্ড' },
      { value: 'ফ্যামিলি কার্ড', labelBn: 'ফ্যামিলি কার্ড' },
      { value: 'টিসিবি কার্ড', labelBn: 'টিসিবি কার্ড' },
      { value: 'কৃষক কার্ড', labelBn: 'কৃষক কার্ড' },
      { value: 'কোনো কার্ড নেই', labelBn: 'কোনো কার্ড নেই' },
    ],
    noteBn: '(কার্ড থাকলে প্রমাণপত্র দিতে হবে)।',
  },
  {
    id: 'q29',
    noBn: '২৯',
    page: 4,
    questionBn: 'আবেদনকারী কি বীর মুক্তিযোদ্ধার সন্তান?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে বীর মুক্তিযোদ্ধার প্রমাণপত্র দিতে হবে)।',
  },
  {
    id: 'q30',
    noBn: '৩০',
    page: 4,
    questionBn: 'আবেদনকারী কি জুলাইযোদ্ধা?',
    inlineParenOptions: true,
    options: [
      { value: 'হ্যাঁ', labelBn: 'হ্যাঁ' },
      { value: 'না', labelBn: 'না' },
    ],
    noteBn: '(হ্যাঁ হলে জুলাইযোদ্ধার প্রমাণপত্র দিতে হবে)।',
  },
];

export interface UpobrittiFormData {
  // Institution Meta (Auto-bound from SchoolDatabase)
  schoolNameBn: string;
  schoolEiin: string;
  schoolAddressBn: string;
  schoolUpazila: string;
  schoolDistrict: string;
  schoolDivision: string;
  schoolLogoUrl: string;
  headTitleBn: string;
  academicYear: string;
  applicationDate: string;

  // Step 1: Student & Parents (Page 1 exact fields)
  boardRegNo: string;
  studentNameBn: string;
  studentNameEn: string;
  birthRegNo: string;
  dateOfBirth: string;
  gender: 'female' | 'male' | 'other';
  birthPlace: string;
  nationality: string;
  religion: string;
  studentProfession: string;
  maritalStatus: 'অবিবাহিত' | 'বিবাহিত';
  currentClass: string;
  section: string;
  classRoll: string;
  academicGroup: string;
  prevClassAttendancePct: string;
  prevClassResult: string;

  fatherNameBn: string;
  fatherNameEn: string;
  fatherNid: string;
  fatherDob: string;
  fatherMobile: string;
  fatherOccupation: string;
  fatherAlive: boolean;

  motherNameBn: string;
  motherNameEn: string;
  motherNid: string;
  motherDob: string;
  motherMobile: string;
  motherOccupation: string;
  motherAlive: boolean;

  // Step 2: Guardian & Payment Channel (Page 2 exact fields)
  guardianRelation: 'মাতা' | 'পিতা' | 'অন্যান্য অভিভাবক' | 'বড় ভাই/বোন' | 'চাচা/মামা/অন্যান্য';
  guardianNameBn: string;
  guardianNameEn: string;
  guardianNid: string;
  guardianDob: string;
  guardianMobile: string;
  guardianProfession: string;
  guardianEducation: string;

  accountOwnerType: 'father' | 'mother' | 'self';
  paymentMode: 'mfs' | 'bank' | 'agent';
  accountHolderNameEn: string;
  accountHolderNid: string;
  bankId: string;
  bankName: string;
  branchName: string;
  routingNumber: string;
  mfsProvider: string;
  accountNumber: string;

  // Step 3: Addresses (Page 3 exact fields)
  permanentAddress: StructuredAddressValue;
  presentSameAsPermanent: boolean;
  presentAddress: StructuredAddressValue;

  // Step 4: 30 Socioeconomic Questions & Committee Recommendation (Page 3 & 4)
  survey: Record<string, string>;
  ethnicGroupName?: string;
  includeOfficeSection: boolean;
  officeRecommendation: 'সুপারিশ যোগ্য' | 'সুপারিশের অযোগ্য' | 'অপেক্ষমাণ' | 'সুপারিশকৃত';
  officeRemarks: string;
  classTeacherName: string;

  // Step 5: Photo & Signatures
  studentPhotoDataUrl: string;
  studentSignatureDataUrl: string;
  guardianSignatureDataUrl: string;
}

const UPOBRITTI_DRAFT_KEY = 'school_upobritti_hsp_mis_draft_v2';

export function createInitialUpobrittiData(schoolData?: SchoolDatabase | null): UpobrittiFormData {
  const today = getDhakaToday();
  const p = schoolData?.profile;
  const addressParts = [
    p?.village ? `গ্রাম: ${p.village}` : '',
    p?.postOffice ? `ডাকঘর: ${p.postOffice}${p.postCode ? `-${p.postCode}` : ''}` : '',
    p?.upazila ? `উপজেলা: ${p.upazila}` : '',
    p?.district ? `জেলা: ${p.district}` : '',
  ].filter(Boolean);

  const defaultAddr: StructuredAddressValue = {
    ...EMPTY_STRUCTURED_ADDRESS,
    division: p?.division || '',
    district: p?.district || '',
    upazilaThana: p?.upazila || '',
  };

  const defaultSurvey: Record<string, string> = {};
  for (const q of SOCIOECONOMIC_QUESTIONS) {
    defaultSurvey[q.id] = '';
  }

  return {
    schoolNameBn: p?.nameBn || 'শিক্ষাপ্রতিষ্ঠানের নাম',
    schoolEiin: p?.eiin || '',
    schoolAddressBn: addressParts.join(', '),
    schoolUpazila: p?.upazila || '',
    schoolDistrict: p?.district || '',
    schoolDivision: p?.division || '',
    schoolLogoUrl: p?.logoUrl || '',
    headTitleBn: p?.headDesignationBn || 'প্রধান শিক্ষক',
    academicYear: String(today.year),
    applicationDate: today.formattedDdMmYyyy,

    boardRegNo: '',
    studentNameBn: '',
    studentNameEn: '',
    birthRegNo: '',
    dateOfBirth: '',
    gender: 'female',
    birthPlace: p?.district || '',
    nationality: 'বাংলাদেশী',
    religion: 'ইসলাম',
    studentProfession: 'শিক্ষার্থী',
    maritalStatus: 'অবিবাহিত',
    currentClass: '৬ষ্ঠ শ্রেণি',
    section: 'ক',
    classRoll: '',
    academicGroup: 'সাধারণ',
    prevClassAttendancePct: '',
    prevClassResult: '',

    fatherNameBn: '',
    fatherNameEn: '',
    fatherNid: '',
    fatherDob: '',
    fatherMobile: '',
    fatherOccupation: 'কৃষি',
    fatherAlive: true,

    motherNameBn: '',
    motherNameEn: '',
    motherNid: '',
    motherDob: '',
    motherMobile: '',
    motherOccupation: 'গৃহিণী',
    motherAlive: true,

    guardianRelation: 'মাতা',
    guardianNameBn: '',
    guardianNameEn: '',
    guardianNid: '',
    guardianDob: '',
    guardianMobile: '',
    guardianProfession: 'গৃহিণী',
    guardianEducation: 'মাধ্যমিক',

    accountOwnerType: 'mother',
    paymentMode: 'mfs',
    accountHolderNameEn: '',
    accountHolderNid: '',
    bankId: '',
    bankName: '',
    branchName: '',
    routingNumber: '',
    mfsProvider: 'বিকাশ (bKash)',
    accountNumber: '',

    permanentAddress: { ...defaultAddr },
    presentSameAsPermanent: true,
    presentAddress: { ...defaultAddr },

    survey: defaultSurvey,
    ethnicGroupName: '',
    includeOfficeSection: true,
    officeRecommendation: 'অপেক্ষমাণ',
    officeRemarks: '',
    classTeacherName: '',

    studentPhotoDataUrl: '',
    studentSignatureDataUrl: '',
    guardianSignatureDataUrl: '',
  };
}

export function createSampleUpobrittiData(schoolData?: SchoolDatabase | null): UpobrittiFormData {
  const base = createInitialUpobrittiData(schoolData);
  return {
    ...base,
    boardRegNo: '',
    studentNameBn: 'নুসরাত জাহান মিম',
    studentNameEn: 'NUSRAT JAHAN MIM',
    birthRegNo: '20131918704512345',
    dateOfBirth: '14/05/2013',
    gender: 'female',
    birthPlace: base.schoolDistrict || 'কুমিল্লা',
    currentClass: '৭ম শ্রেণি',
    classRoll: '12',
    fatherNameBn: 'মোঃ আবুল কালাম',
    fatherNameEn: 'MD. ABUL KALAM',
    fatherNid: '19801918701234567',
    fatherDob: '10/03/1980',
    fatherMobile: '01711000001',
    fatherOccupation: 'কৃষি',
    motherNameBn: 'মোসাঃ ফাতেমা বেগম',
    motherNameEn: 'MOSA. FATEMA BEGUM',
    motherNid: '19861918709876543',
    motherDob: '05/07/1986',
    motherMobile: '01811000002',
    motherOccupation: 'গৃহিণী',
    guardianRelation: 'মাতা',
    guardianNameBn: 'মোসাঃ ফাতেমা বেগম',
    guardianNameEn: 'MOSA. FATEMA BEGUM',
    guardianNid: '19861918709876543',
    guardianDob: '05/07/1986',
    guardianMobile: '01811000002',
    guardianProfession: 'গৃহিণী',
    accountOwnerType: 'mother',
    paymentMode: 'mfs',
    accountHolderNameEn: 'MOSA. FATEMA BEGUM',
    accountHolderNid: '19861918709876543',
    mfsProvider: 'বিকাশ (bKash)',
    accountNumber: '01811000002',
    survey: {
      q01: 'পিতা',
      q02: 'দুই জনই জীবিত',
      q03: 'মাধ্যমিক',
      q04: 'প্রাথমিক',
      q05: '১ জন',
      q06: 'না',
      q07: 'না',
      q08: 'না',
      q09: 'না',
      q10: 'না',
      q11: 'না',
      q12: 'কৃষি',
      q13: 'না',
      q14: 'গ্রামে',
      q15: '১ লক্ষের নিম্নে',
      q16: '০১ জন',
      q17: '৪ জন',
      q18: 'সমতল',
      q19: 'না',
      q20: 'দুইটি',
      q21: 'টিন',
      q22: 'সেমি পাকা',
      q23: 'কোনটি না',
      q24: 'টিউবওয়েল',
      q25: '১ লক্ষের নিম্নে',
      q26: '১-৫ শতাংশ',
      q27: 'না',
      q28: 'কোনো কার্ড নেই',
      q29: 'না',
      q30: 'না',
    },
  };
}

export interface UpobrittiValidationIssue {
  step: number;
  message: string;
}

export function validateUpobrittiForm(data: UpobrittiFormData): UpobrittiValidationIssue[] {
  const issues: UpobrittiValidationIssue[] = [];
  if (!data.studentNameBn.trim()) {
    issues.push({ step: 1, message: 'শিক্ষার্থীর বাংলা নাম পূরণ করুন।' });
  }
  if (!data.studentNameEn.trim()) {
    issues.push({ step: 1, message: 'শিক্ষার্থীর ইংরেজি নাম পূরণ করুন।' });
  }
  const brn = normalizeDigits(data.birthRegNo).replace(/\D/g, '');
  if (!brn || brn.length !== 17) {
    issues.push({ step: 1, message: '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন নম্বর পূরণ করুন।' });
  }
  if (!data.guardianNameBn.trim() && !data.guardianNameEn.trim()) {
    issues.push({ step: 2, message: 'অভিভাবকের নাম পূরণ করুন।' });
  }
  const gMob = normalizeDigits(data.guardianMobile).replace(/\D/g, '');
  if (!gMob || gMob.length < 11) {
    issues.push({ step: 2, message: 'অভিভাবকের ১১ ডিজিটের সক্রিয় মোবাইল নম্বর পূরণ করুন।' });
  }
  const acc = normalizeDigits(data.accountNumber).replace(/\D/g, '');
  if (data.paymentMode === 'mfs') {
    if (!acc || acc.length !== 11) {
      issues.push({ step: 2, message: 'মোবাইল ব্যাংকিং একাউন্ট নম্বর ঠিক ১১ ডিজিটের হতে হবে।' });
    }
  } else {
    if (!acc || acc.length < 13 || acc.length > 17) {
      issues.push({ step: 2, message: 'ব্যাংক / এজেন্ট ব্যাংকিং একাউন্ট নম্বর ১৩ থেকে ১৭ ডিজিটের হতে হবে।' });
    }
  }
  return issues;
}

export function validateUpobrittiIdentifiers(data: UpobrittiFormData): string[] {
  const errs: string[] = [];
  if (!data.studentNameBn.trim()) errs.push('শিক্ষার্থীর বাংলা নাম পূরণ করুন।');
  const brn = normalizeDigits(data.birthRegNo).replace(/\D/g, '');
  if (data.birthRegNo.trim() && brn.length !== 17) {
    errs.push('জন্ম নিবন্ধন নম্বর ঠিক ১৭ ডিজিটের হতে হবে।');
  }
  const acc = normalizeDigits(data.accountNumber).replace(/\D/g, '');
  if (data.accountNumber.trim() && (acc.length < 11 || acc.length > 17)) {
    errs.push('ব্যাংক/MFS হিসাব নম্বর ১১–১৭ ডিজিটের হতে হবে।');
  }
  return errs;
}

export function loadUpobrittiDraft(): Partial<UpobrittiFormData> | null {
  try {
    const raw = localStorage.getItem(UPOBRITTI_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<UpobrittiFormData>;
  } catch {
    return null;
  }
}

export function saveUpobrittiDraft(data: UpobrittiFormData): void {
  try {
    localStorage.setItem(UPOBRITTI_DRAFT_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota
  }
}

export function clearUpobrittiDraft(): void {
  try {
    localStorage.removeItem(UPOBRITTI_DRAFT_KEY);
  } catch {
    // ignore
  }
}
