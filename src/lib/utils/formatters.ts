/**
 * SoftDows EduWeb - Bilingual Formatting Utilities
 * Handles Bengali & English number conversions, localized date formatting, and file size helpers.
 */

import { LanguageCode } from '@/src/types';

const BANGLA_NUMERALS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BANGLA_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Converts English digits (0-9) to Bengali Numerals (০-৯)
 */
export function toBanglaNumber(value: number | string | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  return str.replace(/\d/g, (d) => BANGLA_NUMERALS[parseInt(d, 10)]);
}

/**
 * Localizes a number according to the active language
 */
export function formatLocalizedNumber(value: number | string, lang: LanguageCode): string {
  return lang === 'bn' ? toBanglaNumber(value) : String(value);
}

/**
 * Formats an ISO Date string into localized readable format (e.g., "১৫ মার্চ, ২০২৬" or "15 March, 2026")
 */
export function formatLocalizedDate(dateString: string | undefined | null, lang: LanguageCode): string {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const day = date.getDate();
    const monthIndex = date.getMonth();
    const year = date.getFullYear();

    if (lang === 'bn') {
      const bnDay = toBanglaNumber(day);
      const bnMonth = BANGLA_MONTHS[monthIndex];
      const bnYear = toBanglaNumber(year);
      return `${bnDay} ${bnMonth}, ${bnYear}`;
    }

    const enMonth = ENGLISH_MONTHS[monthIndex];
    return `${day} ${enMonth}, ${year}`;
  } catch {
    return dateString;
  }
}

/**
 * Formats byte size into human readable string (e.g. "2.4 MB")
 */
export function formatFileSize(bytes: number, lang: LanguageCode = 'en'): string {
  if (!bytes || bytes === 0) return lang === 'bn' ? '০ বাইট' : '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const bnSizes = ['বাইট', 'কেবি', 'এমবি', 'জিবি'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const val = parseFloat((bytes / Math.pow(k, i)).toFixed(1));

  if (lang === 'bn') {
    return `${toBanglaNumber(val)} ${bnSizes[i]}`;
  }
  return `${val} ${sizes[i]}`;
}
