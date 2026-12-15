/**
 * Shared Form Controls:
 * - DigitIdInput (preserves leading zeroes, never silently truncates, validates BRN/NID/Account)
 * - ScriptAwareNameInput (Bengali / English uppercase guidance)
 * - ThreePartDateSelect (Day / Month / Year selects with DD/MM/YYYY storage & future guard)
 */

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { normalizeDigits } from '../../utils/dhakaTime';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#005A43] focus:ring-2 focus:ring-[#005A43]/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-900 mb-1';

export interface ValidationFeedback {
  valid: boolean;
  messageBn?: string;
  messageEn?: string;
}

export function validateBirthRegNo(raw: string): ValidationFeedback {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true };
  const ascii = normalizeDigits(trimmed).replace(/\s+/g, '');
  if (!/^\d+$/.test(ascii)) {
    return {
      valid: false,
      messageBn: 'জন্ম নিবন্ধন নম্বরে কেবল সংখ্যা (0–9) ব্যবহার করুন।',
      messageEn: 'Birth Registration Number must contain digits only.',
    };
  }
  if (ascii.length !== 17) {
    return {
      valid: false,
      messageBn: `অনলাইন জন্ম নিবন্ধন নম্বর ঠিক ১৭ ডিজিটের হতে হবে (বর্তমানে ${ascii.length} ডিজিট)।`,
      messageEn: `Online BRN must be exactly 17 digits (currently ${ascii.length}).`,
    };
  }
  return { valid: true };
}

export function validateParentNid(raw: string): ValidationFeedback {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true };
  const ascii = normalizeDigits(trimmed).replace(/\s+/g, '');
  if (!/^\d+$/.test(ascii)) {
    return {
      valid: false,
      messageBn: 'এনআইডি নম্বরে কেবল সংখ্যা ব্যবহার করুন।',
      messageEn: 'NID must contain digits only.',
    };
  }
  if (![10, 13, 17].includes(ascii.length)) {
    return {
      valid: false,
      messageBn: `এনআইডি নম্বর ১০, ১৩ অথবা ১৭ ডিজিটের হতে হবে (বর্তমানে ${ascii.length} ডিজিট)।`,
      messageEn: `NID must be 10, 13, or 17 digits (currently ${ascii.length}).`,
    };
  }
  return { valid: true };
}

export function validateAccountNumber(raw: string): ValidationFeedback {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true };
  const ascii = normalizeDigits(trimmed).replace(/[\s-]+/g, '');
  if (!/^\d+$/.test(ascii)) {
    return {
      valid: false,
      messageBn: 'হিসাব নম্বরে কেবল সংখ্যা লিখুন।',
      messageEn: 'Account number must contain digits only.',
    };
  }
  if (ascii.length < 11 || ascii.length > 17) {
    return {
      valid: false,
      messageBn: `হিসাব নম্বর ১১ থেকে ১৭ ডিজিটের মধ্যে হতে হবে (বর্তমানে ${ascii.length} ডিজিট)।`,
      messageEn: `Account number should be 11–17 digits (currently ${ascii.length}).`,
    };
  }
  return { valid: true };
}

export interface DigitIdInputProps {
  id: string;
  label: string;
  locale: 'bn' | 'en';
  value: string;
  onChange: (val: string) => void;
  validator?: (val: string) => ValidationFeedback;
  placeholder?: string;
  hint?: string;
}

export const DigitIdInput: React.FC<DigitIdInputProps> = ({
  id,
  label,
  locale,
  value,
  onChange,
  validator,
  placeholder,
  hint,
}) => {
  const isBn = locale === 'bn';
  const status = validator ? validator(value) : { valid: true };

  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={!status.valid}
        className={`${INPUT_CLASS} font-mono tabular-nums ${
          !status.valid ? 'border-red-400 focus:border-red-600' : ''
        }`}
      />
      {!status.valid ? (
        <p role="alert" className="mt-1 text-xs text-red-700 flex items-start gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{isBn ? status.messageBn : status.messageEn}</span>
        </p>
      ) : hint ? (
        <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
};

export interface ScriptAwareNameInputProps {
  id: string;
  label: string;
  script: 'bn' | 'en';
  locale: 'bn' | 'en';
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  hint?: string;
  uppercaseHint?: boolean;
}

export const ScriptAwareNameInput: React.FC<ScriptAwareNameInputProps> = ({
  id,
  label,
  script,
  locale,
  value,
  onChange,
  placeholder,
  hint,
  uppercaseHint = false,
}) => {
  const isBn = locale === 'bn';
  const hasLatinInBn = script === 'bn' && /[A-Za-z]/.test(value);
  const hasBnInEn = script === 'en' && /[\u0980-\u09FF]/.test(value);

  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) =>
          onChange(script === 'en' && uppercaseHint ? e.target.value.toUpperCase() : e.target.value)
        }
        placeholder={placeholder}
        className={`${INPUT_CLASS} ${
          hasLatinInBn || hasBnInEn ? 'border-amber-400' : ''
        }`}
      />
      {hasLatinInBn && (
        <p className="mt-1 text-[11px] text-amber-800">
          {isBn ? 'এই ঘরে বাংলায় নাম লিখলে প্রিন্টে সঠিক দেখাবে।' : 'Please enter this name in Bengali script.'}
        </p>
      )}
      {hasBnInEn && (
        <p className="mt-1 text-[11px] text-amber-800">
          {isBn ? 'এই ঘরে ইংরেজি বড় হাতের অক্ষরে নাম লিখুন।' : 'Please enter this name in English letters.'}
        </p>
      )}
      {!hasLatinInBn && !hasBnInEn && hint && (
        <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
      )}
    </div>
  );
};

export interface ThreePartDateSelectProps {
  idPrefix: string;
  label: string;
  locale: 'bn' | 'en';
  value: string; // 'DD/MM/YYYY'
  minYear: number;
  maxYear: number;
  disallowFuture?: boolean;
  onChange: (formatted: string) => void;
}

const MONTHS_BN = [
  'জানুয়ারি (০১)',
  'ফেব্রুয়ারি (০২)',
  'মার্চ (০৩)',
  'এপ্রিল (০৪)',
  'মে (০৫)',
  'জুন (০৬)',
  'জুলাই (০৭)',
  'আগস্ট (০৮)',
  'সেপ্টেম্বর (০৯)',
  'অক্টোবর (১০)',
  'নভেম্বর (১১)',
  'ডিসেম্বর (১২)',
];

const MONTHS_EN = [
  'Jan (01)',
  'Feb (02)',
  'Mar (03)',
  'Apr (04)',
  'May (05)',
  'Jun (06)',
  'Jul (07)',
  'Aug (08)',
  'Sep (09)',
  'Oct (10)',
  'Nov (11)',
  'Dec (12)',
];

function parseDateParts(val: string): { day: string; month: string; year: string } {
  const clean = normalizeDigits(val || '').trim();
  const match = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return { day: '', month: '', year: '' };
  return {
    day: match[1].padStart(2, '0'),
    month: match[2].padStart(2, '0'),
    year: match[3],
  };
}

export const ThreePartDateSelect: React.FC<ThreePartDateSelectProps> = ({
  idPrefix,
  label,
  locale,
  value,
  minYear,
  maxYear,
  disallowFuture = false,
  onChange,
}) => {
  const isBn = locale === 'bn';
  const parts = parseDateParts(value);

  const years: number[] = [];
  for (let y = maxYear; y >= minYear; y--) {
    years.push(y);
  }

  const updatePart = (field: 'day' | 'month' | 'year', nextVal: string) => {
    const next = { ...parts, [field]: nextVal };
    if (!next.day && !next.month && !next.year) {
      onChange('');
      return;
    }
    const d = next.day || '01';
    const m = next.month || '01';
    const y = next.year || String(maxYear);
    onChange(`${d}/${m}/${y}`);
  };

  let futureError = false;
  if (disallowFuture && parts.day && parts.month && parts.year) {
    const dt = new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (dt.getTime() > today.getTime()) {
      futureError = true;
    }
  }

  return (
    <div>
      <span className={LABEL_CLASS}>{label}</span>
      <div className="grid grid-cols-3 gap-2">
        <select
          id={`${idPrefix}-day`}
          aria-label={isBn ? `${label} দিন` : `${label} day`}
          value={parts.day}
          onChange={(e) => updatePart('day', e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">{isBn ? 'দিন' : 'Day'}</option>
          {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          id={`${idPrefix}-month`}
          aria-label={isBn ? `${label} মাস` : `${label} month`}
          value={parts.month}
          onChange={(e) => updatePart('month', e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">{isBn ? 'মাস' : 'Month'}</option>
          {(isBn ? MONTHS_BN : MONTHS_EN).map((mLabel, i) => {
            const mVal = String(i + 1).padStart(2, '0');
            return (
              <option key={mVal} value={mVal}>
                {mLabel}
              </option>
            );
          })}
        </select>

        <select
          id={`${idPrefix}-year`}
          aria-label={isBn ? `${label} বছর` : `${label} year`}
          value={parts.year}
          onChange={(e) => updatePart('year', e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">{isBn ? 'বছর' : 'Year'}</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </select>
      </div>
      {futureError && (
        <p role="alert" className="mt-1 text-xs text-red-700 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{isBn ? 'ভবিষ্যতের তারিখ গ্রহণযোগ্য নয়।' : 'Future date is not allowed.'}</span>
        </p>
      )}
    </div>
  );
};
