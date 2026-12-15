/**
 * 5-Page Bangladesh Secondary School Admission & Registration Form Schema
 * Auto-populates 100% of institution profile fields directly from SchoolContext (`SchoolDatabase`).
 */

import type { SchoolDatabase } from '../types/school';
import {
  EMPTY_STRUCTURED_ADDRESS,
  type StructuredAddressValue,
} from '../utils/bangladeshAddressService';
import { getDhakaToday } from '../utils/dhakaTime';
import type { AcademicGroupKey, AdmissionGradeKey, ReligionKey } from './admissionSubjectRules';
import {
  applyHouseholdPresetSwitch,
  type HouseholdPresetContext,
  type HouseholdUserEditedMap,
  type HouseholdValuesRecord,
} from './admissionHouseholdRules';

export type AcademicBorderStyle =
  | 'double_institutional'
  | 'emerald_ornate'
  | 'classic_fine'
  | 'minimal_hairline'
  | 'none';

export interface AcademicBorderOption {
  id: AcademicBorderStyle;
  labelBn: string;
  labelEn: string;
}

export const ACADEMIC_BORDER_OPTIONS: AcademicBorderOption[] = [
  { id: 'double_institutional', labelBn: 'ডাবল অফিশিয়াল বর্ডার (সুপারিশকৃত)', labelEn: 'Double Official Border (Recommended)' },
  { id: 'emerald_ornate', labelBn: 'একাডেমিক কর্নার ফ্রেম', labelEn: 'Academic Corner Frame' },
  { id: 'classic_fine', labelBn: 'ক্লাসিক সিঙ্গেল লাইন', labelEn: 'Classic Single Line' },
  { id: 'minimal_hairline', labelBn: 'হালকা হেয়ারলাইন ফ্রেম', labelEn: 'Minimal Hairline Frame' },
  { id: 'none', labelBn: 'বর্ডারবিহীন (সাদা কাগজ)', labelEn: 'No Page Border' },
];

export const GRADE_OPTIONS: { value: AdmissionGradeKey; labelBn: string; labelEn: string }[] = [
  { value: '6', labelBn: '৬ষ্ঠ শ্রেণি', labelEn: 'Class 6' },
  { value: '7', labelBn: '৭ম শ্রেণি', labelEn: 'Class 7' },
  { value: '8', labelBn: '৮ম শ্রেণি', labelEn: 'Class 8' },
  { value: '9', labelBn: '৯ম শ্রেণি', labelEn: 'Class 9' },
  { value: '10', labelBn: '১০ম শ্রেণি', labelEn: 'Class 10' },
];

export interface AdmissionSchoolProfile {
  nameBn: string;
  nameEn: string;
  eiin: string;
  schoolCode: string;
  estYear: string;
  addressBn: string;
  phone: string;
  email: string;
  website: string;
  logoDataUrl: string;
  headTitleBn: string;
}

export interface SiblingRecord {
  name: string;
  grade: string;
  roll: string;
}

export interface UidPrevExamRow {
  examName: string;
  passingYear: string;
  boardOrSchool: string;
  rollNo: string;
  gpaOrResult: string;
}

export interface UidSubjectMarkRow {
  subject: string;
  fullMarks: string;
  obtainedMarks: string;
  grade: string;
}

export interface AdmissionFormData {
  // Meta & School
  school: AdmissionSchoolProfile;
  academicBorder: AcademicBorderStyle;
  academicYear: string;
  formNumber: string;
  formNumberMode: 'auto' | 'manual';
  admissionDate: string;
  targetGrade: AdmissionGradeKey;
  section: string;
  shift: 'morning' | 'day';
  version?: 'bn' | 'en';
  academicGroup: AcademicGroupKey;
  studentPhotoDataUrl: string;

  // Step 2: Student Info
  studentNameBn: string;
  studentNameEn: string;
  birthRegNo: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  religion: ReligionKey;
  maritalStatus?: 'unmarried' | 'married';
  bloodGroup: string;
  nationality: string;
  studentMobile: string;
  specialCategories?: string[];
  ethnicMinority: boolean;
  ethnicGroupName: string;
  hasDisability: boolean;
  disabilityType: string;
  hasSubornaCard?: boolean;
  quotaFreedomFighter: boolean;
  quotaJulyFighter?: boolean;
  quotaOrphan: boolean;
  quotaCatchment: boolean;
  quotaSibling: boolean;

  // Step 3: Parents & Guardian
  fatherNameBn: string;
  fatherNameEn: string;
  fatherNid: string;
  fatherDob?: string;
  fatherMobile: string;
  fatherEducation?: string;
  fatherOccupation: string;
  fatherWorkplace?: 'domestic' | 'abroad' | '';
  fatherMonthlyIncome: string;
  fatherAlive: boolean;

  motherNameBn: string;
  motherNameEn: string;
  motherNid: string;
  motherDob?: string;
  motherMobile: string;
  motherEducation?: string;
  motherOccupation: string;
  motherWorkplace?: 'homemaker' | 'employed' | '';
  motherMonthlyIncome: string;
  motherAlive: boolean;

  parentDeathYear?: string;
  parentDeathCause?: 'natural' | 'accident' | '';

  guardianRelation: 'father' | 'mother' | 'other';
  guardianNameBn: string;
  guardianNameEn: string;
  guardianNid: string;
  guardianDob?: string;
  guardianMobile: string;
  guardianOccupation: string;
  guardianRelationOtherText: string;

  // Step 4: Addresses
  presentAddress: StructuredAddressValue;
  permanentSameAsPresent: boolean;
  permanentAddress: StructuredAddressValue;

  // Step 5: Previous School & Siblings
  prevSchoolName: string;
  prevSchoolEiin: string;
  prevBoardType?: 'dpe' | 'board';
  prevBoardName?: string;
  prevClass: string;
  prevRoll: string;
  prevRegNo?: string;
  prevPassingYear: string;
  prevResultOrGpa: string;
  tcNumber: string;
  tcDate: string;
  siblings: SiblingRecord[];

  // Step 6: HSP-MIS Stipend, Bank/MFS & 8-Row Household
  specialFacilityType?: 'none' | 'hsp' | 'free' | 'half_free' | 'poor_fund';
  stipendEligible: boolean;
  stipendUserEdited: boolean;
  paymentChannel: 'bank' | 'mfs' | 'agent';
  accountHolderRole: 'mother' | 'father' | 'guardian' | 'student';
  accountHolderNameEn: string;
  accountHolderNid: string;
  bankId: string;
  bankName: string;
  branchName: string;
  routingNumber: string;
  mfsProvider: string;
  accountNumber: string;

  householdPreset: HouseholdPresetContext;
  household: HouseholdValuesRecord;
  householdUserEdited: HouseholdUserEditedMap;

  // Step 7: Fees, Subjects, Attachments, Verification
  admissionFee: string;
  sessionFee: string;
  tuitionFee: string;
  otherFee: string;
  feePaymentMethod?: 'cash' | 'bank' | 'mfs' | '';
  receiptNo: string;
  feePaymentDate: string;

  subjectOverrides: Record<string, boolean>;
  fourthSubjectId: string;

  attachments: {
    birthCertCopy: boolean;
    fatherNidCopy: boolean;
    motherNidCopy: boolean;
    prevMarksheet: boolean;
    transferCert: boolean;
    passportPhotos: boolean;
    stipendBankCopy: boolean;
    quotaDoc: boolean;
  };

  studentSignatureDataUrl: string;
  guardianSignatureDataUrl: string;
  officeClerkRemarks: string;
  committeeDecision: 'approved' | 'pending' | 'conditional';
  assignedRoll: string;

  // Step 8: BANBEIS UID Supplementary & Admit Card (Pages 4–5)
  includeUidSection: boolean;
  uidPrevExams: UidPrevExamRow[];
  uidSubjectMarks: UidSubjectMarkRow[];
  uidCoCurricular: string[];
  uidHobbies: string;
  uidSelectedHobbies?: string[];
  uidHealthNote: string;
  uidTransportMode: string;
  uidDistanceKm: string;
  admitExamDate: string;
  admitExamTime: string;
  admitExamCenter: string;
  admitRollNo: string;
}

const SAVED_SCHOOL_KEY = 'school_admission_custom_profile_v1';

export function mapSchoolDatabaseToAdmissionProfile(data?: SchoolDatabase | null): AdmissionSchoolProfile {
  const p = data?.profile;
  if (!p) {
    return {
      nameBn: 'শিক্ষাপ্রতিষ্ঠানের নাম',
      nameEn: 'SCHOOL NAME',
      eiin: '000000',
      schoolCode: '',
      estYear: '',
      addressBn: '',
      phone: '',
      email: '',
      website: '',
      logoDataUrl: '',
      headTitleBn: 'প্রধান শিক্ষক',
    };
  }

  const addressParts = [
    p.village ? `গ্রাম: ${p.village}` : '',
    p.postOffice ? `ডাকঘর: ${p.postOffice}${p.postCode ? `-${p.postCode}` : ''}` : '',
    p.upazila ? `উপজেলা: ${p.upazila}` : '',
    p.district ? `জেলা: ${p.district}` : '',
  ].filter(Boolean);

  return {
    nameBn: p.nameBn || 'শিক্ষাপ্রতিষ্ঠানের নাম',
    nameEn: p.nameEn || '',
    eiin: p.eiin || '',
    schoolCode: p.schoolCode || '',
    estYear: p.estDate || '',
    addressBn: addressParts.join(', '),
    phone: p.mobile || p.phone || '',
    email: p.email || '',
    website: p.website || '',
    logoDataUrl: p.logoUrl || '',
    headTitleBn: p.headDesignationBn || 'প্রধান শিক্ষক',
  };
}

export function loadSavedSchoolProfile(): AdmissionSchoolProfile | null {
  try {
    const raw = localStorage.getItem(SAVED_SCHOOL_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdmissionSchoolProfile;
  } catch {
    return null;
  }
}

export function saveSchoolProfile(profile: AdmissionSchoolProfile): void {
  try {
    localStorage.setItem(SAVED_SCHOOL_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function deleteSavedSchoolProfile(): void {
  try {
    localStorage.removeItem(SAVED_SCHOOL_KEY);
  } catch {
    // ignore
  }
}

function defaultUidExams(): UidPrevExamRow[] {
  return [
    { examName: 'প্রাথমিক সমাপনী / ৫ম শ্রেণি', passingYear: '', boardOrSchool: '', rollNo: '', gpaOrResult: '' },
    { examName: '৬ষ্ঠ শ্রেণি বার্ষিক', passingYear: '', boardOrSchool: '', rollNo: '', gpaOrResult: '' },
    { examName: '৭ম শ্রেণি বার্ষিক', passingYear: '', boardOrSchool: '', rollNo: '', gpaOrResult: '' },
    { examName: '৮ম শ্রেণি / জেএসসি', passingYear: '', boardOrSchool: '', rollNo: '', gpaOrResult: '' },
    { examName: '৯ম শ্রেণি বার্ষিক', passingYear: '', boardOrSchool: '', rollNo: '', gpaOrResult: '' },
  ];
}

function defaultUidMarks(): UidSubjectMarkRow[] {
  const subjects = [
    'বাংলা',
    'ইংরেজি',
    'গণিত',
    'বিজ্ঞান',
    'বাংলাদেশ ও বিশ্বপরিচয়',
    'ধর্ম ও নৈতিক শিক্ষা',
    'তথ্য ও যোগাযোগ প্রযুক্তি',
    'কৃষি / গার্হস্থ্য',
    'পদার্থ / ইতিহাস / হিসাববিজ্ঞান',
    'রসায়ন / ভূগোল / ব্যবসায় উদ্যোগ',
  ];
  return subjects.map((subject) => ({ subject, fullMarks: '100', obtainedMarks: '', grade: '' }));
}

export function createEmptyAdmissionData(schoolData?: SchoolDatabase | null): AdmissionFormData {
  const today = getDhakaToday();
  const school = mapSchoolDatabaseToAdmissionProfile(schoolData);
  const defaultAddress: StructuredAddressValue = {
    ...EMPTY_STRUCTURED_ADDRESS,
    division: schoolData?.profile?.division || '',
    district: schoolData?.profile?.district || '',
    upazilaThana: schoolData?.profile?.upazila || '',
  };

  const defaultFee =
    schoolData?.feesPortal?.classFeeRows?.[0]?.sessionFeeBn?.replace(/[^\d০-৯]/g, '') || '৫০০';

  return {
    school,
    academicBorder: 'double_institutional',
    academicYear: String(today.year),
    formNumber: `${school.eiin || '000000'}-${today.year}-001`,
    formNumberMode: 'auto',
    admissionDate: today.formattedDdMmYyyy,
    targetGrade: '6',
    section: 'ক',
    shift: 'day',
    academicGroup: 'general',
    studentPhotoDataUrl: '',

    studentNameBn: '',
    studentNameEn: '',
    birthRegNo: '',
    dateOfBirth: '',
    gender: 'female',
    religion: 'islam',
    bloodGroup: '',
    nationality: 'বাংলাদেশি',
    studentMobile: '',
    ethnicMinority: false,
    ethnicGroupName: '',
    hasDisability: false,
    disabilityType: '',
    quotaFreedomFighter: false,
    quotaOrphan: false,
    quotaCatchment: true,
    quotaSibling: false,

    fatherNameBn: '',
    fatherNameEn: '',
    fatherNid: '',
    fatherMobile: '',
    fatherOccupation: '',
    fatherMonthlyIncome: '',
    fatherAlive: true,

    motherNameBn: '',
    motherNameEn: '',
    motherNid: '',
    motherMobile: '',
    motherOccupation: '',
    motherMonthlyIncome: '',
    motherAlive: true,

    guardianRelation: 'father',
    guardianNameBn: '',
    guardianNameEn: '',
    guardianNid: '',
    guardianMobile: '',
    guardianOccupation: '',
    guardianRelationOtherText: '',

    presentAddress: { ...defaultAddress },
    permanentSameAsPresent: true,
    permanentAddress: { ...defaultAddress },

    prevSchoolName: '',
    prevSchoolEiin: '',
    prevClass: '৫ম শ্রেণি',
    prevRoll: '',
    prevPassingYear: String(today.year - 1),
    prevResultOrGpa: '',
    tcNumber: '',
    tcDate: '',
    siblings: [{ name: '', grade: '', roll: '' }],

    stipendEligible: true,
    stipendUserEdited: false,
    paymentChannel: 'mfs',
    accountHolderRole: 'mother',
    accountHolderNameEn: '',
    accountHolderNid: '',
    bankId: '',
    bankName: '',
    branchName: '',
    routingNumber: '',
    mfsProvider: 'বিকাশ (bKash)',
    accountNumber: '',

    householdPreset: 'rural',
    household: applyHouseholdPresetSwitch(
      {
        houseType: '',
        electricity: '',
        toilet: '',
        waterSource: '',
        landHolding: '',
        incomeSource: '',
        monthlyIncome: '',
        householdAssets: '',
      },
      {},
      'rural'
    ),
    householdUserEdited: {},

    admissionFee: defaultFee,
    sessionFee: '',
    tuitionFee: '',
    otherFee: '',
    receiptNo: '',
    feePaymentDate: today.formattedDdMmYyyy,

    subjectOverrides: {},
    fourthSubjectId: '',

    attachments: {
      birthCertCopy: true,
      fatherNidCopy: true,
      motherNidCopy: true,
      prevMarksheet: true,
      transferCert: false,
      passportPhotos: true,
      stipendBankCopy: false,
      quotaDoc: false,
    },

    studentSignatureDataUrl: '',
    guardianSignatureDataUrl: '',
    officeClerkRemarks: '',
    committeeDecision: 'pending',
    assignedRoll: '',

    includeUidSection: true,
    uidPrevExams: defaultUidExams(),
    uidSubjectMarks: defaultUidMarks(),
    uidCoCurricular: ['স্কাউটিং / গার্লস গাইড', 'বিতর্ক ও সাহিত্য'],
    uidHobbies: '',
    uidHealthNote: 'স্বাভাবিক',
    uidTransportMode: 'পায়ে হেঁটে',
    uidDistanceKm: '১.৫ কি.মি.',
    admitExamDate: '',
    admitExamTime: 'সকাল ১০:০০ ঘটিকা',
    admitExamCenter: school.nameBn,
    admitRollNo: '',
  };
}

export function createInteractiveAdmissionData(
  schoolData?: SchoolDatabase | null,
  nextFormNumber?: string
): AdmissionFormData {
  const base = createEmptyAdmissionData(schoolData);
  if (nextFormNumber) {
    base.formNumber = nextFormNumber;
  }
  return base;
}

export function createNextStudentForm(
  current: AdmissionFormData,
  nextFormNumber: string
): AdmissionFormData {
  const fresh = createEmptyAdmissionData();
  return {
    ...fresh,
    school: { ...current.school },
    academicBorder: current.academicBorder,
    academicYear: current.academicYear,
    targetGrade: current.targetGrade,
    shift: current.shift,
    formNumber: nextFormNumber,
    formNumberMode: 'auto',
    presentAddress: {
      ...EMPTY_STRUCTURED_ADDRESS,
      division: current.presentAddress.division,
      divisionId: current.presentAddress.divisionId,
      district: current.presentAddress.district,
      districtId: current.presentAddress.districtId,
      upazilaThana: current.presentAddress.upazilaThana,
      upazilaId: current.presentAddress.upazilaId,
    },
    permanentAddress: {
      ...EMPTY_STRUCTURED_ADDRESS,
      division: current.presentAddress.division,
      divisionId: current.presentAddress.divisionId,
      district: current.presentAddress.district,
      districtId: current.presentAddress.districtId,
      upazilaThana: current.presentAddress.upazilaThana,
      upazilaId: current.presentAddress.upazilaId,
    },
    admissionFee: current.admissionFee,
    sessionFee: current.sessionFee,
    admitExamCenter: current.school.nameBn,
  };
}

export function recomputeGuardianOnVitalStatusChange(
  data: AdmissionFormData
): Partial<AdmissionFormData> {
  if (!data.fatherAlive && data.motherAlive && data.guardianRelation === 'father') {
    return {
      guardianRelation: 'mother',
      guardianNameBn: data.motherNameBn,
      guardianNameEn: data.motherNameEn,
      guardianNid: data.motherNid,
      guardianMobile: data.motherMobile,
      guardianOccupation: data.motherOccupation,
    };
  }
  if (!data.fatherAlive && !data.motherAlive && data.guardianRelation !== 'other') {
    return {
      guardianRelation: 'other',
      guardianNameBn: '',
      guardianNameEn: '',
      guardianNid: '',
      guardianMobile: '',
      guardianOccupation: '',
    };
  }
  return {};
}

export function applyGenderStipendDefault(
  data: AdmissionFormData,
  nextGender: 'male' | 'female' | 'other'
): Partial<AdmissionFormData> {
  if (data.stipendUserEdited) {
    return { gender: nextGender };
  }
  return {
    gender: nextGender,
    stipendEligible: nextGender === 'female',
  };
}

export function resolveAccountOwnerEnglishName(data: AdmissionFormData): string {
  if (data.accountHolderRole === 'mother') return data.motherNameEn;
  if (data.accountHolderRole === 'father') return data.fatherNameEn;
  if (data.accountHolderRole === 'student') return data.studentNameEn;
  return data.guardianNameEn;
}

export interface AdmissionValidationIssue {
  step: number;
  field: string;
  messageBn: string;
  messageEn: string;
}

export function validateAdmissionForm(data: AdmissionFormData): AdmissionValidationIssue[] {
  const issues: AdmissionValidationIssue[] = [];
  if (!data.school.nameBn.trim()) {
    issues.push({
      step: 1,
      field: 'school.nameBn',
      messageBn: 'প্রতিষ্ঠানের নাম (বাংলা) প্রদান করুন।',
      messageEn: 'Enter school name in Bengali.',
    });
  }
  if (!data.studentNameBn.trim()) {
    issues.push({
      step: 2,
      field: 'studentNameBn',
      messageBn: 'শিক্ষার্থীর নাম (বাংলা) আবশ্যক।',
      messageEn: 'Student name (Bengali) is required.',
    });
  }
  if (!data.studentNameEn.trim()) {
    issues.push({
      step: 2,
      field: 'studentNameEn',
      messageBn: 'শিক্ষার্থীর নাম (ইংরেজি বড় অক্ষরে) আবশ্যক।',
      messageEn: 'Student name (English) is required.',
    });
  }
  const brnDigits = data.birthRegNo.replace(/\D/g, '');
  if (data.birthRegNo.trim() && brnDigits.length !== 17) {
    issues.push({
      step: 2,
      field: 'birthRegNo',
      messageBn: 'জন্ম নিবন্ধন নম্বর ঠিক ১৭ ডিজিটের হতে হবে।',
      messageEn: 'Birth Registration Number must be 17 digits.',
    });
  }
  if (!data.fatherNameBn.trim() && !data.motherNameBn.trim()) {
    issues.push({
      step: 3,
      field: 'fatherNameBn',
      messageBn: 'অন্তত পিতা বা মাতার নাম পূরণ করুন।',
      messageEn: 'Enter at least father or mother name.',
    });
  }
  return issues;
}
