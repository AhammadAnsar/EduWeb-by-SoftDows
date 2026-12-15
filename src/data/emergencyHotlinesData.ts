import type { EmergencyHotlineRecord } from '../types/school';

export const DEFAULT_EMERGENCY_HOTLINES: EmergencyHotlineRecord[] = [
  { id: 'hl-999', numberBn: '৯৯৯', dialCode: '999', titleBn: 'জাতীয় জরুরি সেবা', urgent: true, order: 1, published: true },
  { id: 'hl-333', numberBn: '৩৩৩', dialCode: '333', titleBn: 'সরকারি তথ্য ও সেবা', urgent: false, order: 2, published: true },
  { id: 'hl-109', numberBn: '১০৯', dialCode: '109', titleBn: 'নারী ও শিশু নির্যাতন প্রতিরোধ', urgent: true, order: 3, published: true },
  { id: 'hl-1098', numberBn: '১০৯৮', dialCode: '1098', titleBn: 'শিশু সহায়তা (চাইল্ড হেল্পলাইন)', urgent: false, order: 4, published: true },
  { id: 'hl-102', numberBn: '১০২', dialCode: '102', titleBn: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স', urgent: true, order: 5, published: true },
  { id: 'hl-16263', numberBn: '১৬২৬৩', dialCode: '16263', titleBn: 'স্বাস্থ্য বাতায়ন', urgent: false, order: 6, published: true },
  { id: 'hl-106', numberBn: '১০৬', dialCode: '106', titleBn: 'দুদক হটলাইন', urgent: true, order: 7, published: true },
  { id: 'hl-1090', numberBn: '১০৯০', dialCode: '1090', titleBn: 'দুর্যোগের আগাম বার্তা', urgent: false, order: 8, published: true },
  { id: 'hl-105', numberBn: '১০৫', dialCode: '105', titleBn: 'জাতীয় পরিচয়পত্র (এনআইডি)', urgent: false, order: 9, published: true },
  { id: 'hl-16430', numberBn: '১৬৪৩০', dialCode: '16430', titleBn: 'সরকারি আইনগত সহায়তা', urgent: false, order: 10, published: true },
  { id: 'hl-16122', numberBn: '১৬১২২', dialCode: '16122', titleBn: 'ভূমি সেবা হটলাইন', urgent: false, order: 11, published: true },
  { id: 'hl-16123', numberBn: '১৬১২৩', dialCode: '16123', titleBn: 'কৃষি কল সেন্টার', urgent: false, order: 12, published: true },
  { id: 'hl-3331', numberBn: '৩৩৩১', dialCode: '3331', titleBn: 'কৃষক বন্ধু ফোন সেবা', urgent: false, order: 13, published: true },
  { id: 'hl-16108', numberBn: '১৬১০৮', dialCode: '16108', titleBn: 'মানবাধিকার সহায়তা', urgent: false, order: 14, published: true },
  { id: 'hl-16107', numberBn: '১৬১০৭', dialCode: '16107', titleBn: 'বিআরটিএ সার্ভিস পোর্টাল', urgent: false, order: 15, published: true },
  { id: 'hl-16445', numberBn: '১৬৪৪৫', dialCode: '16445', titleBn: 'প্রবাসী কল্যাণ হেল্পলাইন', urgent: false, order: 16, published: true },
  { id: 'hl-16135', numberBn: '১৬১৩৫', dialCode: '16135', titleBn: 'প্রবাস বন্ধু কল সেন্টার', urgent: false, order: 17, published: true },
  { id: 'hl-16162', numberBn: '১৬১৬২', dialCode: '16162', titleBn: 'বিটিআরসি অভিযোগ কেন্দ্র', urgent: false, order: 18, published: true },
  { id: 'hl-16256', numberBn: '১৬২৫৬', dialCode: '16256', titleBn: 'ইউনিয়ন পরিষদ হেল্পলাইন', urgent: false, order: 19, published: true },
  { id: 'hl-16109', numberBn: '১৬১০৯', dialCode: '16109', titleBn: 'বিটিসিএল কল সেন্টার', urgent: false, order: 20, published: true },
  { id: 'hl-16120', numberBn: '১৬১২০', dialCode: '16120', titleBn: 'তিতাস গ্যাস জরুরি সেবা', urgent: true, order: 21, published: true },
  { id: 'hl-16113', numberBn: '১৬১১৩', dialCode: '16113', titleBn: 'ঢাকা ওয়াসা হেল্পলাইন', urgent: false, order: 22, published: true },
  { id: 'hl-16999', numberBn: '১৬৯৯৯', dialCode: '16999', titleBn: 'বিদ্যুৎ জরুরি সেবা', urgent: true, order: 23, published: true }
];

const BN_DIGIT_MAP: Record<string, string> = {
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

/**
 * Normalizes a Bangla or Latin hotline number into a valid RFC-3966 tel: dial code.
 * Ensures screen display and tel: href stay strictly synchronized from one record.
 */
export function normalizeDialCodeFromNumber(input: string): string {
  const converted = String(input || '').replace(/[০-৯]/g, (d) => BN_DIGIT_MAP[d] || d);
  return converted.replace(/[^+\d*#]/g, '');
}

/**
 * Idempotent migration helper: preserves existing CMS records (even if edited or empty),
 * and seeds defaults only when the array has never been initialized.
 */
export function ensureEmergencyHotlines(
  existing?: EmergencyHotlineRecord[]
): EmergencyHotlineRecord[] {
  if (Array.isArray(existing)) {
    return existing
      .map((item, idx) => ({
        ...item,
        dialCode: normalizeDialCodeFromNumber(item.dialCode || item.numberBn),
        order: typeof item.order === 'number' ? item.order : idx + 1,
        published: item.published !== false
      }))
      .sort((a, b) => a.order - b.order);
  }
  return DEFAULT_EMERGENCY_HOTLINES.map((h) => ({ ...h }));
}

export function getPublishedEmergencyHotlines(
  records?: EmergencyHotlineRecord[]
): EmergencyHotlineRecord[] {
  return ensureEmergencyHotlines(records).filter((h) => h.published !== false && h.numberBn.trim());
}
