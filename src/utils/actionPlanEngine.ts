import { SchoolDatabase } from '../types/school';

export interface ActionPlanTask {
  id: string;
  order: number;
  titleBn: string;
  hintBn: string;
  sectionBn: string;
  moduleId: string;
  anchorId: string;
  subTab?: string;
  autoOpenForm?: boolean;
  completed: boolean;
}

export interface ActionPlanSummary {
  tasks: ActionPlanTask[];
  completedCount: number;
  totalCount: number;
  percentage: number;
  isAllComplete: boolean;
  nextTask: ActionPlanTask | null;
}

export interface ActionFocusEventDetail {
  moduleId: string;
  anchorId: string;
  subTab?: string;
  autoOpenForm?: boolean;
}

export const ACTION_FOCUS_EVENT = 'edusite:focus-anchor';

const isNonEmpty = (val: unknown, minLen = 1): boolean =>
  typeof val === 'string' && val.trim().length >= minLen;

const isValidEiin = (val: unknown): boolean => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (trimmed.length < 4) return false;
  if (trimmed === '000000' || trimmed === '০০০০০০') return false;
  return true;
};

const isValidPhone = (val: unknown): boolean => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (trimmed.length < 6) return false;
  if (trimmed.includes('০০০০০০') || trimmed.includes('000000')) return false;
  return true;
};

const isValidEmail = (val: unknown): boolean => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  return trimmed.includes('@') && trimmed.includes('.');
};

const hasValidImage = (url: unknown): boolean => {
  if (typeof url !== 'string') return false;
  return url.trim().length > 10;
};

export function evaluateEssentialActionPlan(
  db: SchoolDatabase,
  allowedModules?: Set<string> | null
): ActionPlanSummary {
  const profile = db?.profile || ({} as SchoolDatabase['profile']);
  const staff = Array.isArray(db?.staff) ? db.staff : [];
  const committee = Array.isArray(db?.committee) ? db.committee : [];
  const notices = Array.isArray(db?.notices) ? db.notices : [];
  const studentStats = Array.isArray(db?.studentStats) ? db.studentStats : [];
  const admission = db?.admissionPortal;
  const fees = db?.feesPortal;

  const hasHeroImage =
    hasValidImage(profile.heroBannerUrl) ||
    (Array.isArray(profile.heroBannerSlides) &&
      profile.heroBannerSlides.some((s) => hasValidImage(s?.imageUrl)));

  const validStaffCount = staff.filter(
    (s) => isNonEmpty(s.nameBn, 2) && isNonEmpty(s.designationBn, 2)
  ).length;

  const validCommitteeCount = committee.filter(
    (c) => isNonEmpty(c.nameBn, 2) && isNonEmpty(c.roleBn, 2)
  ).length;

  const validNoticesCount = notices.filter(
    (n) =>
      isNonEmpty(n.titleBn, 4) &&
      (isNonEmpty(n.contentBn, 8) || isNonEmpty(n.summaryBn, 8))
  ).length;

  const classesWithStudents = studentStats.filter(
    (s) => (Number(s.totalStudents) || 0) > 0 || (Number(s.boys) || 0) + (Number(s.girls) || 0) > 0
  ).length;

  const hasAdmissionConfig =
    Boolean(admission) &&
    isNonEmpty(admission?.academicSessionBn, 2) &&
    Array.isArray(admission?.classSeatFees) &&
    admission.classSeatFees.length >= 1 &&
    admission.classSeatFees.some((r) => isNonEmpty(r.classNameBn, 2) && Number(r.totalSeats) > 0);

  const hasFeesConfig =
    Boolean(fees) &&
    Array.isArray(fees?.classFeeRows) &&
    fees.classFeeRows.length >= 1 &&
    fees.classFeeRows.some(
      (r) => isNonEmpty(r.classNameBn, 2) && (Number(r.monthlyTuitionNum) > 0 || isNonEmpty(r.monthlyTuitionBn, 1))
    );

  const allTasks: ActionPlanTask[] = [
    {
      id: 'task_identity',
      order: 1,
      titleBn: 'প্রতিষ্ঠানের নাম ও EIIN',
      hintBn: !isNonEmpty(profile.nameBn, 3)
        ? 'বাকি: প্রতিষ্ঠানের বাংলা নাম'
        : !isNonEmpty(profile.nameEn, 3)
        ? 'বাকি: প্রতিষ্ঠানের ইংরেজি নাম'
        : !isValidEiin(profile.eiin)
        ? 'বাকি: সঠিক EIIN নম্বর'
        : 'সম্পন্ন',
      sectionBn: 'প্রতিষ্ঠান ও ব্র্যান্ডিং',
      moduleId: 'profile',
      anchorId: 'profile-identity',
      completed:
        isNonEmpty(profile.nameBn, 3) &&
        isNonEmpty(profile.nameEn, 3) &&
        isValidEiin(profile.eiin)
    },
    {
      id: 'task_contact',
      order: 2,
      titleBn: 'ঠিকানা ও যোগাযোগ নম্বর',
      hintBn:
        !isNonEmpty(profile.upazila, 2) || !isNonEmpty(profile.district, 2)
          ? 'বাকি: উপজেলা ও জেলার নাম'
          : !isValidPhone(profile.mobile || profile.phone)
          ? 'বাকি: ভেরিফাইড মোবাইল বা অফিস ফোন'
          : !isValidEmail(profile.email)
          ? 'বাকি: অফিশিয়াল ইমেইল ঠিকানা'
          : 'সম্পন্ন',
      sectionBn: 'প্রতিষ্ঠান ও ব্র্যান্ডিং',
      moduleId: 'profile',
      anchorId: 'profile-contact',
      completed:
        isNonEmpty(profile.upazila, 2) &&
        isNonEmpty(profile.district, 2) &&
        isValidPhone(profile.mobile || profile.phone) &&
        isValidEmail(profile.email)
    },
    {
      id: 'task_history',
      order: 3,
      titleBn: 'প্রতিষ্ঠানের সংক্ষিপ্ত ইতিহাস',
      hintBn: isNonEmpty(profile.historyBn, 40)
        ? 'সম্পন্ন'
        : 'বাকি: কমপক্ষে ৪০ অক্ষরের প্রতিষ্ঠার ইতিহাস',
      sectionBn: 'প্রতিষ্ঠান ও ব্র্যান্ডিং',
      moduleId: 'profile',
      anchorId: 'profile-history',
      completed: isNonEmpty(profile.historyBn, 40)
    },
    {
      id: 'task_chairman',
      order: 4,
      titleBn: 'সভাপতির তথ্য ও বাণী',
      hintBn: !isNonEmpty(profile.chairmanNameBn, 3)
        ? 'বাকি: সভাপতির নাম'
        : !isNonEmpty(profile.chairmanMessageBn, 25)
        ? 'বাকি: সভাপতির শুভেচ্ছা বাণী'
        : 'সম্পন্ন',
      sectionBn: 'প্রতিষ্ঠান ও ব্র্যান্ডিং',
      moduleId: 'profile',
      anchorId: 'profile-chairman',
      completed:
        isNonEmpty(profile.chairmanNameBn, 3) &&
        isNonEmpty(profile.chairmanMessageBn, 25)
    },
    {
      id: 'task_headmaster',
      order: 5,
      titleBn: 'প্রধান শিক্ষকের তথ্য ও বাণী',
      hintBn: !isNonEmpty(profile.headNameBn, 3)
        ? 'বাকি: প্রধান শিক্ষকের নাম'
        : !isNonEmpty(profile.headMessageBn, 25)
        ? 'বাকি: প্রধান শিক্ষকের স্বাগত বাণী'
        : 'সম্পন্ন',
      sectionBn: 'প্রতিষ্ঠান ও ব্র্যান্ডিং',
      moduleId: 'profile',
      anchorId: 'profile-head',
      completed:
        isNonEmpty(profile.headNameBn, 3) &&
        isNonEmpty(profile.headMessageBn, 25)
    },
    {
      id: 'task_branding',
      order: 6,
      titleBn: 'লোগো ও হিরো ব্যানার ছবি',
      hintBn: !hasValidImage(profile.logoUrl)
        ? 'বাকি: প্রতিষ্ঠানের মূল লোগো'
        : !hasHeroImage
        ? 'বাকি: হিরো ব্যানার ছবি'
        : 'সম্পন্ন',
      sectionBn: 'প্রতিষ্ঠান ও ব্র্যান্ডিং',
      moduleId: 'header_footer',
      anchorId: !hasValidImage(profile.logoUrl) ? 'header-logo' : 'header-hero',
      subTab: 'header',
      completed: hasValidImage(profile.logoUrl) && hasHeroImage
    },
    {
      id: 'task_staff',
      order: 7,
      titleBn: 'শিক্ষক ও কর্মচারী তালিকা',
      hintBn:
        validStaffCount >= 2
          ? 'সম্পন্ন'
          : `বাকি: আরও ${2 - validStaffCount} জন শিক্ষকের প্রোফাইল যুক্ত করুন`,
      sectionBn: 'শিক্ষক ও কমিটি',
      moduleId: 'staff',
      anchorId: 'staff-roster',
      subTab: 'list',
      autoOpenForm: validStaffCount < 2,
      completed: validStaffCount >= 2
    },
    {
      id: 'task_committee',
      order: 8,
      titleBn: 'পরিচালনা পর্ষদ (কমিটি)',
      hintBn:
        validCommitteeCount >= 2
          ? 'সম্পন্ন'
          : 'বাকি: সভাপতিসহ কমপক্ষে ২ জন কমিটি সদস্য',
      sectionBn: 'শিক্ষক ও কমিটি',
      moduleId: 'committee',
      anchorId: 'committee-roster',
      subTab: 'current',
      autoOpenForm: validCommitteeCount < 2,
      completed: validCommitteeCount >= 2
    },
    {
      id: 'task_students',
      order: 9,
      titleBn: 'শ্রেণিভিত্তিক শিক্ষার্থী সংখ্যা',
      hintBn:
        classesWithStudents >= 2
          ? 'সম্পন্ন'
          : 'বাকি: কমপক্ষে ২টি শ্রেণির ছাত্র-ছাত্রী সংখ্যা',
      sectionBn: 'শিক্ষার্থী ও একাডেমিক',
      moduleId: 'students',
      anchorId: 'students-table',
      completed: classesWithStudents >= 2
    },
    {
      id: 'task_admission',
      order: 10,
      titleBn: 'ভর্তি তথ্য ও আসন সংখ্যা',
      hintBn: hasAdmissionConfig
        ? 'সম্পন্ন'
        : 'বাকি: ভর্তি শিক্ষাবর্ষ ও শ্রেণিভিত্তিক আসন সংখ্যা',
      sectionBn: 'ভর্তি ও টিউশন ফি',
      moduleId: 'admission',
      anchorId: 'admission-config',
      subTab: 'seats_fees',
      completed: hasAdmissionConfig
    },
    {
      id: 'task_fees',
      order: 11,
      titleBn: 'টিউশন ও ভর্তি ফি চার্ট',
      hintBn: hasFeesConfig
        ? 'সম্পন্ন'
        : 'বাকি: শ্রেণিভিত্তিক মাসিক বেতন ও ভর্তি ফি',
      sectionBn: 'ভর্তি ও টিউশন ফি',
      moduleId: 'fees',
      anchorId: 'fees-table',
      subTab: 'class_fees',
      completed: hasFeesConfig
    },
    {
      id: 'task_notices',
      order: 12,
      titleBn: 'নোটিশ বোর্ড ও ঘোষণা',
      hintBn:
        validNoticesCount >= 1
          ? 'সম্পন্ন'
          : 'বাকি: কমপক্ষে ১টি অফিশিয়াল নোটিশ প্রকাশ করুন',
      sectionBn: 'নোটিশ ও গ্যালারি',
      moduleId: 'notices',
      anchorId: 'notices-list',
      subTab: 'notices',
      autoOpenForm: validNoticesCount < 1,
      completed: validNoticesCount >= 1
    }
  ];

  const tasks =
    allowedModules && allowedModules.size > 0
      ? allTasks.filter((t) => allowedModules.has(t.moduleId))
      : allTasks;

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;
  const nextTask = tasks.find((t) => !t.completed) || null;

  return {
    tasks,
    completedCount,
    totalCount,
    percentage,
    isAllComplete: totalCount > 0 && completedCount === totalCount,
    nextTask
  };
}

let activeHighlightTimeout: number | null = null;

/**
 * Scrolls smoothly to `[data-action-anchor="<anchorId>"]`, focuses the first
 * interactive empty or primary input inside it, and applies a quiet 2-second highlight ring.
 */
export function triggerActionFieldFocus(detail: ActionFocusEventDetail): void {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent<ActionFocusEventDetail>(ACTION_FOCUS_EVENT, { detail })
  );

  let attempts = 0;
  const maxAttempts = 18;

  const tryLocateAndFocus = () => {
    attempts += 1;
    const anchorEl = document.querySelector<HTMLElement>(
      `[data-action-anchor="${detail.anchorId}"]`
    );

    if (!anchorEl) {
      if (attempts < maxAttempts) {
        window.setTimeout(tryLocateAndFocus, 55);
      }
      return;
    }

    anchorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    anchorEl.classList.add(
      'ring-2',
      'ring-slate-900',
      'ring-offset-2',
      'transition-shadow',
      'duration-200'
    );

    if (activeHighlightTimeout) {
      window.clearTimeout(activeHighlightTimeout);
    }
    activeHighlightTimeout = window.setTimeout(() => {
      anchorEl.classList.remove('ring-2', 'ring-slate-900', 'ring-offset-2');
    }, 2200);

    // Prefer focusing the first empty text input/textarea, or fall back to the first interactive input/button
    const inputs = Array.from(
      anchorEl.querySelectorAll<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement
      >(
        'input:not([type="hidden"]):not([type="file"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])'
      )
    );

    const emptyTextControl = inputs.find((el) => {
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        const val = (el.value || '').trim();
        return (
          val === '' ||
          val === '0' ||
          val === '000000' ||
          val === '০০০০০০' ||
          val.includes('000000') ||
          val.includes('০০০০০০')
        );
      }
      return false;
    });

    const targetControl = emptyTextControl || inputs[0];
    if (targetControl) {
      window.setTimeout(() => {
        targetControl.focus({ preventScroll: true });
        if (
          targetControl instanceof HTMLInputElement &&
          (targetControl.type === 'text' || targetControl.type === 'email' || targetControl.type === 'number')
        ) {
          targetControl.select?.();
        }
      }, 180);
    }
  };

  window.setTimeout(tryLocateAndFocus, 60);
}
