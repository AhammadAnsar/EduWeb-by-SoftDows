import type {
  BoardResultStat,
  ClassStudentStat,
  SchoolProfile,
  SeoSettings,
  StaffAnalyticsConfig,
  StaffMember,
} from '../types/school';
import type { ClassTuitionFeeRow } from '../data/feesPortalData';

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/**
 * Converts Bengali digits (০-৯) to standard Latin digits (0-9).
 */
export function normalizeDigitsToLatin(input: string | number | undefined | null): string {
  if (input === undefined || input === null) return '';
  return String(input).replace(/[০-৯]/g, (char) => {
    const idx = BANGLA_DIGITS.indexOf(char);
    return idx >= 0 ? String(idx) : char;
  });
}

/**
 * Converts Latin digits (0-9) to Bengali digits (০-৯).
 */
export function toBanglaDigits(input: string | number | undefined | null): string {
  if (input === undefined || input === null) return '';
  return String(input).replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
}

/**
 * Parses a localized string or number into a non-negative finite number.
 * Preserves explicit 0 values and rejects NaN / Infinity / negative values.
 */
export function parseCanonicalNumber(
  input: string | number | undefined | null,
  fallback = 0
): number {
  if (typeof input === 'number') {
    return Number.isFinite(input) && input >= 0 ? input : fallback;
  }
  if (input === undefined || input === null) return fallback;
  const latin = normalizeDigitsToLatin(String(input)).trim();
  if (!latin) return fallback;
  const cleaned = latin.replace(/[^0-9.-]/g, '');
  if (!cleaned) return fallback;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return parsed;
}

/**
 * Formats a finite number for Bengali or English display.
 */
export function formatLocaleNumber(
  value: number,
  lang: 'bn' | 'en' = 'bn',
  fractionDigits = 0
): string {
  const safeVal = Number.isFinite(value) ? value : 0;
  const formatted = safeVal.toLocaleString('en-IN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
}

/**
 * Formats a currency amount in BDT for Bengali or English display.
 */
export function formatCurrencyBdt(value: number, lang: 'bn' | 'en' = 'bn'): string {
  const formatted = formatLocaleNumber(Math.round(value), lang, 0);
  return lang === 'bn' ? `${formatted} টাকা` : `BDT ${formatted}`;
}

/**
 * Escapes special characters for vCard 3.0 fields (\, ;, ,, and newlines).
 */
export function escapeVCardValue(val: string | undefined | null): string {
  if (!val) return '';
  return String(val)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .trim();
}

export interface ClassFeeSummaryResult {
  monthlyTuition: number;
  sessionFee: number;
  admissionOrRenewalFee: number;
  halfYearlyExamFee: number;
  annualExamFee: number;
  totalExamFee: number;
  totalAtAdmission: number;
  months: number;
  discountPercent: number;
  grossAnnualTuition: number;
  waivedAmount: number;
  netMonthlyTuition: number;
  netAnnualTuition: number;
  totalAnnualPayable: number;
}

/**
 * Single authoritative fee calculator used across FeesPage, FeesManager, and print views.
 * - Distinguishes half-yearly and annual exam fees (e.g. 250 + 400 = 650).
 * - Applies tuition-only waivers strictly to monthly tuition.
 * - Preserves 0 values and rejects negative/non-finite numbers.
 */
export function calculateClassFeeSummary(
  row: Partial<ClassTuitionFeeRow>,
  options?: {
    months?: number;
    discountPercent?: number;
    waiverAppliesTo?: 'tuition_only' | 'all_heads';
    includeSessionAndAdmission?: boolean;
    includeHalfYearlyExam?: boolean;
    includeAnnualExam?: boolean;
  }
): ClassFeeSummaryResult {
  const monthlyTuition = parseCanonicalNumber(
    row.monthlyTuitionNum ?? row.monthlyTuitionBn,
    0
  );
  const rawSessionFee = parseCanonicalNumber(row.sessionFeeNum ?? row.sessionFeeBn, 0);
  const rawAdmissionOrRenewalFee = parseCanonicalNumber(
    row.admissionOrRenewalFeeNum ?? row.admissionOrRenewalFeeBn,
    0
  );
  const rawHalfYearlyExamFee = parseCanonicalNumber(
    row.halfYearlyExamFeeNum ?? row.halfYearlyExamFeeBn,
    0
  );
  const rawAnnualExamFee = parseCanonicalNumber(
    row.annualExamFeeNum ?? row.annualExamFeeBn,
    0
  );

  const includeSession = options?.includeSessionAndAdmission !== false;
  const includeHalfYearly = options?.includeHalfYearlyExam !== false;
  const includeAnnual = options?.includeAnnualExam !== false;

  const sessionFee = includeSession ? rawSessionFee : 0;
  const admissionOrRenewalFee = includeSession ? rawAdmissionOrRenewalFee : 0;
  const halfYearlyExamFee = includeHalfYearly ? rawHalfYearlyExamFee : 0;
  const annualExamFee = includeAnnual ? rawAnnualExamFee : 0;

  const totalExamFee = halfYearlyExamFee + annualExamFee;
  const totalAtAdmission = monthlyTuition + rawSessionFee + rawAdmissionOrRenewalFee;

  const rawMonths = options?.months ?? 12;
  const months = Number.isFinite(rawMonths) && rawMonths >= 1 ? Math.round(rawMonths) : 12;

  const rawDiscount = options?.discountPercent ?? 0;
  const discountPercent = Number.isFinite(rawDiscount)
    ? Math.min(100, Math.max(0, rawDiscount))
    : 0;

  const waiverScope = options?.waiverAppliesTo ?? 'tuition_only';

  const grossAnnualTuition = monthlyTuition * months;
  const netMonthlyTuition = Math.round(monthlyTuition * (1 - discountPercent / 100));
  const tuitionWaivedAmount = Math.max(0, grossAnnualTuition - netMonthlyTuition * months);
  const netAnnualTuition = Math.max(0, grossAnnualTuition - tuitionWaivedAmount);

  const fixedHeadsTotal = sessionFee + admissionOrRenewalFee + totalExamFee;
  const extraWaived =
    waiverScope === 'all_heads'
      ? Math.round(fixedHeadsTotal * (discountPercent / 100))
      : 0;

  const waivedAmount = tuitionWaivedAmount + extraWaived;
  const totalAnnualPayable = Math.max(
    0,
    netAnnualTuition + fixedHeadsTotal - extraWaived
  );

  return {
    monthlyTuition,
    sessionFee,
    admissionOrRenewalFee,
    halfYearlyExamFee,
    annualExamFee,
    totalExamFee,
    totalAtAdmission,
    months,
    discountPercent,
    grossAnnualTuition,
    waivedAmount,
    netMonthlyTuition,
    netAnnualTuition,
    totalAnnualPayable,
  };
}

export interface ValidatedBoardResult extends BoardResultStat {
  canonicalYear: number;
  passRateNumeric: number;
  isValid: boolean;
  validationErrors: string[];
}

/**
 * Validates and derives pass rate for a board examination record.
 * Enforces 0 <= gpa5Count <= passed <= totalExaminees and guards against 0 denominator.
 */
export function validateAndDeriveBoardResult(
  stat: Partial<BoardResultStat>
): ValidatedBoardResult {
  const errors: string[] = [];
  const rawExaminees = parseCanonicalNumber(stat.totalExaminees, 0);
  const rawPassed = parseCanonicalNumber(stat.passed, 0);
  const rawGpa5 = parseCanonicalNumber(stat.gpa5Count, 0);

  if (rawPassed > rawExaminees) {
    errors.push('উত্তীর্ণ শিক্ষার্থীর সংখ্যা মোট পরীক্ষার্থীর চেয়ে বেশি হতে পারে না।');
  }
  if (rawGpa5 > rawPassed) {
    errors.push('জিপিএ-৫ প্রাপ্ত শিক্ষার্থীর সংখ্যা উত্তীর্ণ শিক্ষার্থীর চেয়ে বেশি হতে পারে না।');
  }

  const totalExaminees = Math.round(rawExaminees);
  const passed = Math.min(totalExaminees, Math.round(rawPassed));
  const gpa5Count = Math.min(passed, Math.round(rawGpa5));

  const passRateNumeric =
    totalExaminees > 0 ? Number(((passed / totalExaminees) * 100).toFixed(2)) : 0;

  const passRateBn = `${toBanglaDigits(passRateNumeric.toFixed(2))}%`;
  const yearDigits = normalizeDigitsToLatin(stat.yearBn || '').replace(/[^0-9]/g, '');
  const canonicalYear = yearDigits ? Number(yearDigits.slice(0, 4)) : 0;

  return {
    id: stat.id || `res-${Date.now()}`,
    yearBn: stat.yearBn || toBanglaDigits(canonicalYear || new Date().getFullYear()),
    examNameBn: stat.examNameBn || 'এসএসসি (SSC)',
    totalExaminees,
    passed,
    gpa5Count,
    passRateBn,
    canonicalYear,
    passRateNumeric,
    isValid: errors.length === 0,
    validationErrors: errors,
  };
}

/**
 * Sorts board results deterministically by canonical year descending.
 */
export function sortBoardResultsDescending(results: BoardResultStat[]): ValidatedBoardResult[] {
  return (results || [])
    .map((r) => validateAndDeriveBoardResult(r))
    .sort((a, b) => b.canonicalYear - a.canonicalYear);
}

export interface ValidatedStudentStatRow extends ClassStudentStat {
  maleStudents: number;
  isValid: boolean;
  validationErrors: string[];
}

/**
 * Validates a class student enrollment row while preserving recorded 0 values.
 */
export function validateStudentEnrollmentRow(
  row: Partial<ClassStudentStat>
): ValidatedStudentStatRow {
  const errors: string[] = [];
  const totalStudents = Math.round(parseCanonicalNumber(row.totalStudents, 0));
  const rawFemale = Math.round(parseCanonicalNumber(row.femaleStudents ?? row.girls, 0));

  if (rawFemale > totalStudents) {
    errors.push('ছাত্রী সংখ্যা মোট শিক্ষার্থীর চেয়ে বেশি হতে পারে না।');
  }
  const femaleStudents = Math.min(totalStudents, rawFemale);
  const maleStudents = Math.max(0, totalStudents - femaleStudents);

  const rawStipendTotal = Math.round(parseCanonicalNumber(row.stipendTotal, 0));
  if (rawStipendTotal > totalStudents) {
    errors.push('উপবৃত্তিপ্রাপ্ত শিক্ষার্থী মোট শিক্ষার্থীর চেয়ে বেশি হতে পারে না।');
  }
  const stipendTotal = Math.min(totalStudents, rawStipendTotal);
  const rawStipendFemale = Math.round(parseCanonicalNumber(row.stipendFemale, 0));
  const stipendFemale = Math.min(stipendTotal, femaleStudents, rawStipendFemale);
  const specialNeeds = Math.min(
    totalStudents,
    Math.round(parseCanonicalNumber(row.specialNeeds, 0))
  );

  const science =
    row.science !== undefined ? Math.round(parseCanonicalNumber(row.science, 0)) : undefined;
  const humanities =
    row.humanities !== undefined
      ? Math.round(parseCanonicalNumber(row.humanities, 0))
      : undefined;
  const business =
    row.business !== undefined ? Math.round(parseCanonicalNumber(row.business, 0)) : undefined;

  return {
    gradeBn: row.gradeBn || '',
    gradeEn: row.gradeEn || '',
    totalStudents,
    femaleStudents,
    boys: maleStudents,
    girls: femaleStudents,
    science,
    humanities,
    business,
    stipendTotal,
    stipendFemale,
    specialNeeds,
    maleStudents,
    isValid: errors.length === 0,
    validationErrors: errors,
  };
}

/**
 * Formats an institutional address strictly from the active school's profile.
 * Never falls back to another school's hardcoded location.
 */
export function formatSchoolAddress(
  profile?: Partial<SchoolProfile> | null,
  lang: 'bn' | 'en' = 'bn'
): string {
  if (!profile) return '';
  const parts: string[] = [];
  if (profile.village?.trim()) {
    parts.push(profile.village.trim());
  }
  if (profile.postOffice?.trim()) {
    const po = profile.postOffice.trim();
    const pc = profile.postCode?.trim();
    parts.push(
      lang === 'bn'
        ? `ডাকঘর: ${po}${pc ? ` (${pc})` : ''}`
        : `P.O.: ${po}${pc ? ` (${pc})` : ''}`
    );
  }
  if (profile.upazila?.trim()) {
    parts.push(profile.upazila.trim());
  }
  if (profile.district?.trim()) {
    parts.push(profile.district.trim());
  }
  return parts.join(', ');
}

/**
 * Formats a concise upazila + district location string strictly from the active profile.
 */
export function formatShortLocation(profile?: Partial<SchoolProfile> | null): string {
  if (!profile) return '';
  return [profile.upazila?.trim(), profile.district?.trim()].filter(Boolean).join(', ');
}

/**
 * Resolves the canonical base URL for a school project without hardcoding any default domain.
 */
export function resolveSchoolBaseUrl(
  profile?: Partial<SchoolProfile> | null,
  seo?: Partial<SeoSettings> | null
): string {
  const candidates = [seo?.canonicalUrl, profile?.website];
  for (const candidate of candidates) {
    const raw = candidate?.trim();
    if (!raw) continue;
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const parsed = new URL(normalized);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin + parsed.pathname.replace(/\/+$/, '');
      }
    } catch {
      // Try next candidate
    }
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return '';
}

export interface DynamicStaffPostRow {
  slBn: string;
  designationBn: string;
  subjectBn: string;
  category: 'teaching' | 'non-teaching';
  sanctioned: number;
  active: number;
  vacant: number;
  mpoCount: number;
  femaleCount: number;
  remarksBn: string;
}

/**
 * Dynamically derives the BANBEIS / MPO post distribution matrix from the active project's
 * staff records and staffAnalytics configuration — zero hardcoded school-specific rows.
 */
export function deriveDynamicStaffPostMatrix(
  staff: StaffMember[],
  analytics?: StaffAnalyticsConfig
): {
  rows: DynamicStaffPostRow[];
  totalSanctioned: number;
  totalActive: number;
  totalVacant: number;
  teachingSanctioned: number;
  teachingActive: number;
  teachingVacant: number;
  nonTeachingSanctioned: number;
  nonTeachingActive: number;
  nonTeachingVacant: number;
  femaleTotal: number;
  maleTotal: number;
} {
  const safeStaff = Array.isArray(staff) ? staff : [];
  const grouped = new Map<
    string,
    {
      designationBn: string;
      subjectBn: string;
      category: 'teaching' | 'non-teaching';
      active: number;
      mpoCount: number;
      femaleCount: number;
    }
  >();

  for (const member of safeStaff) {
    const desig = (member.designationBn || 'শিক্ষক/কর্মচারী').trim();
    const subj = (member.subjectBn || 'প্রযোজ্য নয়').trim();
    const category: 'teaching' | 'non-teaching' =
      member.type === 'non-teaching' ? 'non-teaching' : 'teaching';
    const key = `${category}::${desig}::${subj}`;
    const existing = grouped.get(key) || {
      designationBn: desig,
      subjectBn: subj,
      category,
      active: 0,
      mpoCount: 0,
      femaleCount: 0,
    };
    existing.active += 1;
    if ((member.status || '').toUpperCase().includes('MPO') || (member.status || '').includes('এমপিও')) {
      existing.mpoCount += 1;
    }
    if (member.gender === 'female') {
      existing.femaleCount += 1;
    }
    grouped.set(key, existing);
  }

  const teachingActive = safeStaff.filter((s) => s.type !== 'non-teaching').length;
  const nonTeachingActive = safeStaff.filter((s) => s.type === 'non-teaching').length;
  const totalActive = safeStaff.length;

  const teachingVacant = Math.max(0, analytics?.vacantTeachingPosts ?? 0);
  const nonTeachingVacant = Math.max(0, analytics?.vacantNonTeachingPosts ?? 0);
  const teachingSanctioned = Math.max(
    teachingActive + teachingVacant,
    analytics?.teachingSanctioned ?? teachingActive + teachingVacant
  );
  const nonTeachingSanctioned = Math.max(
    nonTeachingActive + nonTeachingVacant,
    analytics?.nonTeachingSanctioned ?? nonTeachingActive + nonTeachingVacant
  );
  const totalSanctioned = teachingSanctioned + nonTeachingSanctioned;
  const totalVacant = Math.max(0, totalSanctioned - totalActive);

  const rows: DynamicStaffPostRow[] = Array.from(grouped.values()).map((g, idx) => ({
    slBn: toBanglaDigits(String(idx + 1).padStart(2, '0')),
    designationBn: g.designationBn,
    subjectBn: g.subjectBn,
    category: g.category,
    sanctioned: g.active,
    active: g.active,
    vacant: 0,
    mpoCount: g.mpoCount,
    femaleCount: g.femaleCount,
    remarksBn:
      g.mpoCount === g.active && g.active > 0
        ? 'এমপিওভুক্ত ও কর্মরত'
        : g.active > 0
        ? 'কর্মরত'
        : 'শূন্য পদ',
  }));

  if (teachingVacant > 0) {
    rows.push({
      slBn: toBanglaDigits(String(rows.length + 1).padStart(2, '0')),
      designationBn: 'শূন্য শিক্ষক পদ (অনুমোদিত কোটা)',
      subjectBn: 'বিভিন্ন বিষয়',
      category: 'teaching',
      sanctioned: teachingVacant,
      active: 0,
      vacant: teachingVacant,
      mpoCount: 0,
      femaleCount: 0,
      remarksBn: 'শূন্য পদ (নিয়োগ প্রক্রিয়াধীন)',
    });
  }

  if (nonTeachingVacant > 0) {
    rows.push({
      slBn: toBanglaDigits(String(rows.length + 1).padStart(2, '0')),
      designationBn: 'শূন্য কর্মচারী পদ (অনুমোদিত কোটা)',
      subjectBn: 'প্রশাসনিক ও সহায়ক',
      category: 'non-teaching',
      sanctioned: nonTeachingVacant,
      active: 0,
      vacant: nonTeachingVacant,
      mpoCount: 0,
      femaleCount: 0,
      remarksBn: 'শূন্য পদ (নিয়োগ প্রক্রিয়াধীন)',
    });
  }

  const femaleTotal = safeStaff.filter((s) => s.gender === 'female').length;
  const maleTotal = safeStaff.length - femaleTotal;

  return {
    rows,
    totalSanctioned,
    totalActive,
    totalVacant,
    teachingSanctioned,
    teachingActive,
    teachingVacant,
    nonTeachingSanctioned,
    nonTeachingActive,
    nonTeachingVacant,
    femaleTotal,
    maleTotal,
  };
}
