/**
 * NCTB Secondary School Subject Rules & 40-Subject Inventory (Classes 6–10)
 * Supports compulsory subjects, religion subjects, stream-specific subjects
 * (Science / Humanities / Business Studies), 4th optional subject, and manual
 * user overrides with conflict detection.
 */

export type AdmissionGradeKey = '6' | '7' | '8' | '9' | '10';
export type AcademicGroupKey = 'general' | 'science' | 'humanities' | 'business';
export type ReligionKey = 'islam' | 'hindu' | 'buddhist' | 'christian' | 'other';

export interface SubjectItemDef {
  id: string;
  code: string;
  labelBn: string;
  labelEn: string;
  section: 'compulsory' | 'religion' | 'science' | 'humanities' | 'business' | 'optional';
  grades: AdmissionGradeKey[];
}

export const ADMISSION_SUBJECT_CATALOG: SubjectItemDef[] = [
  // Compulsory (12 slots covering Class 6–10)
  { id: 'bangla', code: '101', labelBn: 'বাংলা (১ম ও ২য় পত্র)', labelEn: 'Bangla (1st & 2nd)', section: 'compulsory', grades: ['6', '7', '8', '9', '10'] },
  { id: 'english', code: '107', labelBn: 'ইংরেজি (১ম ও ২য় পত্র)', labelEn: 'English (1st & 2nd)', section: 'compulsory', grades: ['6', '7', '8', '9', '10'] },
  { id: 'math', code: '109', labelBn: 'গণিত', labelEn: 'Mathematics', section: 'compulsory', grades: ['6', '7', '8', '9', '10'] },
  { id: 'ict', code: '154', labelBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)', labelEn: 'ICT', section: 'compulsory', grades: ['6', '7', '8', '9', '10'] },
  { id: 'gen_science', code: '127', labelBn: 'সাধারণ বিজ্ঞান', labelEn: 'General Science', section: 'compulsory', grades: ['6', '7', '8', '9', '10'] },
  { id: 'bgs', code: '150', labelBn: 'বাংলাদেশ ও বিশ্বপরিচয়', labelEn: 'Bangladesh & Global Studies', section: 'compulsory', grades: ['6', '7', '8', '9', '10'] },
  { id: 'life_livelihood', code: '147', labelBn: 'শারীরিক শিক্ষা ও স্বাস্থ্য', labelEn: 'Physical Education & Health', section: 'compulsory', grades: ['6', '7', '8'] },
  { id: 'career_edu', code: '156', labelBn: 'ক্যারিয়ার ও কর্মমুখী শিক্ষা', labelEn: 'Career & Life Education', section: 'compulsory', grades: ['6', '7', '8', '9', '10'] },
  { id: 'arts_crafts', code: '148', labelBn: 'চারু ও কারুকলা', labelEn: 'Arts & Crafts', section: 'compulsory', grades: ['6', '7', '8'] },
  { id: 'agri_lower', code: '134', labelBn: 'কৃষিশিক্ষা (৬ষ্ঠ–৮ম)', labelEn: 'Agriculture Studies (6–8)', section: 'compulsory', grades: ['6', '7', '8'] },
  { id: 'home_sci_lower', code: '151', labelBn: 'গার্হস্থ্য বিজ্ঞান (৬ষ্ঠ–৮ম)', labelEn: 'Home Science (6–8)', section: 'compulsory', grades: ['6', '7', '8'] },
  { id: 'arabic_lower', code: '121', labelBn: 'আরবি / সংস্কৃত / পালি', labelEn: 'Arabic / Sanskrit / Pali', section: 'compulsory', grades: ['6', '7', '8'] },

  // Religion (4 slots)
  { id: 'rel_islam', code: '111', labelBn: 'ইসলাম ধর্ম ও নৈতিক শিক্ষা', labelEn: 'Islam & Moral Education', section: 'religion', grades: ['6', '7', '8', '9', '10'] },
  { id: 'rel_hindu', code: '112', labelBn: 'হিন্দু ধর্ম ও নৈতিক শিক্ষা', labelEn: 'Hinduism & Moral Education', section: 'religion', grades: ['6', '7', '8', '9', '10'] },
  { id: 'rel_buddhist', code: '113', labelBn: 'বৌদ্ধ ধর্ম ও নৈতিক শিক্ষা', labelEn: 'Buddhism & Moral Education', section: 'religion', grades: ['6', '7', '8', '9', '10'] },
  { id: 'rel_christian', code: '114', labelBn: 'খ্রিস্টধর্ম ও নৈতিক শিক্ষা', labelEn: 'Christianity & Moral Education', section: 'religion', grades: ['6', '7', '8', '9', '10'] },

  // Science Stream (6 slots)
  { id: 'physics', code: '136', labelBn: 'পদার্থবিজ্ঞান', labelEn: 'Physics', section: 'science', grades: ['9', '10'] },
  { id: 'chemistry', code: '137', labelBn: 'রসায়ন', labelEn: 'Chemistry', section: 'science', grades: ['9', '10'] },
  { id: 'biology', code: '138', labelBn: 'জীববিজ্ঞান', labelEn: 'Biology', section: 'science', grades: ['9', '10'] },
  { id: 'higher_math', code: '126', labelBn: 'উচ্চতর গণিত', labelEn: 'Higher Mathematics', section: 'science', grades: ['9', '10'] },
  { id: 'sci_bgs', code: '150', labelBn: 'বাংলাদেশ ও বিশ্বপরিচয় (বিজ্ঞান)', labelEn: 'BGS (Science)', section: 'science', grades: ['9', '10'] },
  { id: 'sci_lab', code: '139', labelBn: 'ব্যবহারিক বিজ্ঞান (ল্যাব)', labelEn: 'Practical Science Lab', section: 'science', grades: ['9', '10'] },

  // Humanities Stream (7 slots)
  { id: 'history', code: '153', labelBn: 'বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা', labelEn: 'History of Bangladesh & World Civ.', section: 'humanities', grades: ['9', '10'] },
  { id: 'geography', code: '110', labelBn: 'ভূগোল ও পরিবেশ', labelEn: 'Geography & Environment', section: 'humanities', grades: ['9', '10'] },
  { id: 'civics', code: '140', labelBn: 'পৌরনীতি ও নাগরিকতা', labelEn: 'Civics & Citizenship', section: 'humanities', grades: ['9', '10'] },
  { id: 'economics', code: '141', labelBn: 'অর্থনীতি', labelEn: 'Economics', section: 'humanities', grades: ['9', '10'] },
  { id: 'hum_science', code: '127', labelBn: 'বিজ্ঞান (মানবিক শাখা)', labelEn: 'General Science (Humanities)', section: 'humanities', grades: ['9', '10'] },
  { id: 'sociology', code: '144', labelBn: 'সমাজবিজ্ঞান / মনোবিজ্ঞান', labelEn: 'Sociology / Psychology', section: 'humanities', grades: ['9', '10'] },
  { id: 'islamic_history', code: '142', labelBn: 'ইসলামের ইতিহাস', labelEn: 'Islamic History', section: 'humanities', grades: ['9', '10'] },

  // Business Studies Stream (5 slots)
  { id: 'accounting', code: '146', labelBn: 'হিসাববিজ্ঞান', labelEn: 'Accounting', section: 'business', grades: ['9', '10'] },
  { id: 'business_ent', code: '143', labelBn: 'ব্যবসায় উদ্যোগ', labelEn: 'Business Entrepreneurship', section: 'business', grades: ['9', '10'] },
  { id: 'finance_banking', code: '152', labelBn: 'ফিন্যান্স ও ব্যাংকিং', labelEn: 'Finance & Banking', section: 'business', grades: ['9', '10'] },
  { id: 'bus_science', code: '127', labelBn: 'বিজ্ঞান (ব্যবসায় শাখা)', labelEn: 'General Science (Business)', section: 'business', grades: ['9', '10'] },
  { id: 'commercial_geo', code: '145', labelBn: 'বাণিজ্যিক ভূগোল', labelEn: 'Commercial Geography', section: 'business', grades: ['9', '10'] },

  // 4th / Optional Subjects (6 slots) -> Total = 12 + 4 + 6 + 7 + 5 + 6 = 40
  { id: 'opt_agri', code: '134', labelBn: 'কৃষিশিক্ষা (৪র্থ / ঐচ্ছিক)', labelEn: 'Agriculture Studies (4th)', section: 'optional', grades: ['9', '10'] },
  { id: 'opt_higher_math', code: '126', labelBn: 'উচ্চতর গণিত (৪র্থ / ঐচ্ছিক)', labelEn: 'Higher Math (4th)', section: 'optional', grades: ['9', '10'] },
  { id: 'opt_biology', code: '138', labelBn: 'জীববিজ্ঞান (৪র্থ / ঐচ্ছিক)', labelEn: 'Biology (4th)', section: 'optional', grades: ['9', '10'] },
  { id: 'opt_home_sci', code: '151', labelBn: 'গার্হস্থ্য বিজ্ঞান (৪র্থ / ঐচ্ছিক)', labelEn: 'Home Science (4th)', section: 'optional', grades: ['9', '10'] },
  { id: 'opt_arts', code: '148', labelBn: 'চারু ও কারুকলা (ঐচ্ছিক)', labelEn: 'Fine Arts (Optional)', section: 'optional', grades: ['9', '10'] },
  { id: 'opt_music', code: '149', labelBn: 'সংগীত / কম্পিউটার শিক্ষা', labelEn: 'Music / Computer Studies', section: 'optional', grades: ['9', '10'] },
];

export const PAGE3_CHECKBOX_INVENTORY_COUNTS = {
  totalSubjects: ADMISSION_SUBJECT_CATALOG.length, // 40
  compulsory: ADMISSION_SUBJECT_CATALOG.filter((s) => s.section === 'compulsory').length,
  religion: ADMISSION_SUBJECT_CATALOG.filter((s) => s.section === 'religion').length,
  science: ADMISSION_SUBJECT_CATALOG.filter((s) => s.section === 'science').length,
  humanities: ADMISSION_SUBJECT_CATALOG.filter((s) => s.section === 'humanities').length,
  business: ADMISSION_SUBJECT_CATALOG.filter((s) => s.section === 'business').length,
  optional: ADMISSION_SUBJECT_CATALOG.filter((s) => s.section === 'optional').length,
};

export interface SubjectPresetResult {
  checkedIds: string[];
  fourthSubjectId: string;
}

export function computeSubjectPreset(
  grade: AdmissionGradeKey,
  group: AcademicGroupKey,
  religion: ReligionKey
): SubjectPresetResult {
  const checked = new Set<string>();

  // Core compulsory for all grades
  checked.add('bangla');
  checked.add('english');
  checked.add('math');
  checked.add('ict');

  // Religion
  if (religion === 'hindu') checked.add('rel_hindu');
  else if (religion === 'buddhist') checked.add('rel_buddhist');
  else if (religion === 'christian') checked.add('rel_christian');
  else checked.add('rel_islam');

  if (grade === '6' || grade === '7' || grade === '8') {
    checked.add('gen_science');
    checked.add('bgs');
    checked.add('life_livelihood');
    checked.add('career_edu');
    checked.add('arts_crafts');
    checked.add('agri_lower');
    return { checkedIds: Array.from(checked), fourthSubjectId: '' };
  }

  // Class 9 & 10 streams
  let fourthSubjectId = 'opt_agri';
  if (group === 'science') {
    checked.add('physics');
    checked.add('chemistry');
    checked.add('biology');
    checked.add('sci_bgs');
    checked.add('opt_higher_math');
    fourthSubjectId = 'opt_higher_math';
  } else if (group === 'humanities') {
    checked.add('history');
    checked.add('geography');
    checked.add('civics');
    checked.add('hum_science');
    checked.add('opt_agri');
    fourthSubjectId = 'opt_agri';
  } else if (group === 'business') {
    checked.add('accounting');
    checked.add('business_ent');
    checked.add('finance_banking');
    checked.add('bus_science');
    checked.add('opt_agri');
    fourthSubjectId = 'opt_agri';
  } else {
    checked.add('gen_science');
    checked.add('bgs');
    checked.add('opt_agri');
  }

  return { checkedIds: Array.from(checked), fourthSubjectId };
}

export interface SubjectResolution {
  effectiveIds: Set<string>;
  presetIds: Set<string>;
  overrideConflictCount: number;
}

export function resolveSubjectsWithOverrides(
  grade: AdmissionGradeKey,
  group: AcademicGroupKey,
  religion: ReligionKey,
  overrides: Record<string, boolean>
): SubjectResolution {
  const preset = computeSubjectPreset(grade, group, religion);
  const presetIds = new Set(preset.checkedIds);
  const effectiveIds = new Set(preset.checkedIds);
  let overrideConflictCount = 0;

  for (const [id, forced] of Object.entries(overrides)) {
    const inPreset = presetIds.has(id);
    if (forced) {
      effectiveIds.add(id);
      if (!inPreset) overrideConflictCount++;
    } else {
      effectiveIds.delete(id);
      if (inPreset) overrideConflictCount++;
    }
  }

  return { effectiveIds, presetIds, overrideConflictCount };
}
