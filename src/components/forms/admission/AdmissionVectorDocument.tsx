/**
 * Official 5-Page A4 Admission & Registration Vector Document (794 x 1123 logical px per page)
 * Faithfully matches the official 5-page Multipurpose Admission (eSIF + HSP-MIS + UID + Admit/Confirmation)
 * reference PDF, dynamically populated from CMS SchoolContext profile & live form inputs.
 */

import React from 'react';
import type { AdmissionFormData } from '../../../data/admissionFormSchema';
import { GRADE_OPTIONS } from '../../../data/admissionFormSchema';
import {
  ADMISSION_SUBJECT_CATALOG,
  resolveSubjectsWithOverrides,
} from '../../../data/admissionSubjectRules';
import { isValidLogoUrl } from '../../../utils/publicMediaHelper';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBn(val?: string | number | null): string {
  return String(val ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

function toLatinDigits(val?: string | null): string {
  return String(val ?? '').replace(/[০-৯]/g, (ch) => String(BN_DIGITS.indexOf(ch)));
}

const Chk: React.FC<{ checked?: boolean; label?: string }> = ({ checked, label }) => (
  <span className="inline-flex items-center gap-[3px] mr-2 whitespace-nowrap">
    <span
      className={`inline-flex items-center justify-center w-[10px] h-[10px] border border-slate-800 text-[8.5px] leading-none font-bold ${
        checked ? 'bg-[#0B2A4A] text-white' : 'bg-white text-transparent'
      }`}
    >
      ✓
    </span>
    {label ? <span>{label}</span> : null}
  </span>
);

const DigitBoxes: React.FC<{
  count: number;
  value?: string;
  prefill?: string;
  boxClass?: string;
}> = ({ count, value, prefill = '', boxClass = 'h-[18px] text-[10px]' }) => {
  const digits = toLatinDigits(value || '').replace(/\D/g, '');
  const effective = digits || prefill;
  return (
    <div className="flex w-full">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`flex-1 border border-slate-700 ${
            idx > 0 ? '-ml-[1px]' : ''
          } flex items-center justify-center font-mono font-bold text-slate-900 bg-white ${boxClass}`}
        >
          {effective[idx] || ''}
        </div>
      ))}
    </div>
  );
};

const DobBoxes: React.FC<{ value?: string }> = ({ value }) => {
  const clean = toLatinDigits(value || '');
  let dd = '';
  let mm = '';
  let yyyy = '';
  const iso = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const dmy = clean.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
  if (iso) {
    yyyy = iso[1];
    mm = iso[2];
    dd = iso[3];
  } else if (dmy) {
    dd = dmy[1];
    mm = dmy[2];
    yyyy = dmy[3];
  }
  const renderPart = (str: string, len: number) =>
    Array.from({ length: len }).map((_, i) => (
      <span
        key={i}
        className="inline-flex items-center justify-center w-[19px] h-[19px] border border-slate-800 rounded-[2px] font-mono text-[10px] font-bold bg-white"
      >
        {str[i] || ''}
      </span>
    ));
  return (
    <div className="inline-flex items-center gap-[3px]">
      {renderPart(dd, 2)}
      <span className="font-bold text-slate-700">-</span>
      {renderPart(mm, 2)}
      <span className="font-bold text-slate-700">-</span>
      {renderPart(yyyy, 4)}
    </div>
  );
};

const NavyBar: React.FC<{ title: string }> = ({ title }) => (
  <div className="bg-[#0B2A4A] text-white px-2.5 py-[4px] text-[10.5px] font-bold tracking-tight mb-1.5">
    {title}
  </div>
);

const PageShell: React.FC<{
  pageNumber: 1 | 2 | 3 | 4 | 5;
  schoolName: string;
  children: React.ReactNode;
}> = ({ pageNumber, schoolName, children }) => (
  <div
    className="official-print-page bg-white text-slate-900 relative overflow-hidden flex flex-col justify-between"
    style={{
      width: '794px',
      height: '1123px',
      padding: '24px 30px 20px 30px',
      fontFamily: "'Noto Serif Bengali', Georgia, serif",
      boxSizing: 'border-box',
    }}
  >
    <div className="flex-1 flex flex-col overflow-hidden">{children}</div>
    <div className="pt-1.5 mt-1.5 border-t border-slate-700 flex items-center justify-between text-[9px] text-slate-700">
      <span className="truncate max-w-[540px]">
        {schoolName} - নতুন শিক্ষার্থী ভর্তি ফরম
      </span>
      <span className="font-semibold">পাতা: ০৫ এর ০{toBn(pageNumber)}</span>
    </div>
  </div>
);

function parseDateParts(raw?: string): { d: string; m: string; y: string } {
  const clean = toLatinDigits(raw || '');
  const iso = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return { d: iso[3], m: iso[2], y: iso[1] };
  const dmy = clean.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
  if (dmy) return { d: dmy[1], m: dmy[2], y: dmy[3] };
  return { d: '', m: '', y: '' };
}

function getGradeLabel(grade: AdmissionFormData['targetGrade']): string {
  return GRADE_OPTIONS.find((g) => g.value === grade)?.labelBn || `${grade} শ্রেণি`;
}

export interface AdmissionPageProps {
  data: AdmissionFormData;
  page: 1 | 2 | 3 | 4 | 5;
  blankMode?: boolean;
}

export const AdmissionSingleSheet: React.FC<AdmissionPageProps> = ({
  data,
  page,
  blankMode = false,
}) => {
  const val = (v?: string) => (blankMode ? '' : (v || '').trim());
  const chk = (b?: boolean) => (!blankMode && Boolean(b));
  const showLogo = isValidLogoUrl(data.school.logoDataUrl);
  const admDateParts = parseDateParts(val(data.admissionDate));
  const fDob = parseDateParts(val(data.fatherDob));
  const mDob = parseDateParts(val(data.motherDob));
  const gDob = parseDateParts(val(data.guardianDob));

  const resolvedSubjects = resolveSubjectsWithOverrides(
    data.targetGrade,
    data.academicGroup,
    data.religion,
    data.subjectOverrides
  );
  const hasSubj = (codeOrId: string) =>
    !blankMode &&
    (resolvedSubjects.effectiveIds.has(codeOrId) ||
      ADMISSION_SUBJECT_CATALOG.some(
        (s) => s.code === codeOrId && resolvedSubjects.effectiveIds.has(s.id)
      ));

  // ============================================================================
  // PAGE 1: Header + Meta + Section 1 (Student Info) + Section 2 (Parents/Guardian)
  // ============================================================================
  if (page === 1) {
    const specCats = data.specialCategories || [];
    const bothAlive = !blankMode && data.fatherAlive && data.motherAlive;
    const onlyFather = !blankMode && data.fatherAlive && !data.motherAlive;
    const onlyMother = !blankMode && !data.fatherAlive && data.motherAlive;
    const noneAlive = !blankMode && !data.fatherAlive && !data.motherAlive;

    return (
      <PageShell pageNumber={1} schoolName={data.school.nameBn}>
        {/* Top Masthead Matching Reference PDF Page 1 */}
        <div className="flex items-start justify-between gap-2.5 mb-1.5">
          {/* Left School Logo */}
          <div className="w-[74px] pt-3 flex items-center justify-center shrink-0">
            {showLogo ? (
              <img
                src={data.school.logoDataUrl}
                alt={data.school.nameBn}
                className="w-[64px] h-[64px] object-contain rounded-full"
              />
            ) : (
              <div className="w-[62px] h-[62px] rounded-full border-2 border-[#0B2A4A] flex flex-col items-center justify-center text-center bg-slate-50">
                <span className="text-[8px] font-bold text-[#0B2A4A]">EIIN</span>
                <span className="text-[9.5px] font-mono font-bold text-[#0B2A4A]">
                  {data.school.eiin || '—'}
                </span>
              </div>
            )}
          </div>

          {/* Center Official Title Stack */}
          <div className="flex-1 text-center px-1">
            <h1 className="text-[22px] font-extrabold text-[#0B2A4A] leading-tight tracking-tight">
              {data.school.nameBn}
            </h1>
            <p className="text-[9.5px] text-slate-800 mt-[1px]">
              {data.school.addressBn}
            </p>
            <p className="text-[9px] text-slate-800 font-medium">
              EIIN: {data.school.eiin || '—'}
              {data.school.schoolCode ? `, Institute Code: ${data.school.schoolCode}` : ''}
              {data.school.email ? `, Email: ${data.school.email}` : ''}
              {data.school.website ? `, Web: ${data.school.website}` : ''}
            </p>

            {/* Navy Ribbon Banner with Gold Rules */}
            <div className="mt-1.5 bg-[#0B2A4A] text-white py-[4px] px-4 border-y-2 border-[#C9A227]">
              <div className="text-[13.5px] font-bold leading-none">শিক্ষার্থী ভর্তি ফরম</div>
            </div>
            <p className="text-[9.5px] font-bold text-slate-900 mt-1">
              শিক্ষা বোর্ড রেজিস্ট্রেশন (eSIF), উপবৃত্তি সহ মাল্টিপারপাস ফরম
            </p>
            <p className="text-[8.5px] text-slate-700 leading-snug mt-0.5">
              নির্দেশনা: শিক্ষার্থীর অনলাইন জন্ম নিবন্ধন সনদ, পূর্ববর্তী প্রতিষ্ঠানের প্রত্যয়নপত্র/ছাড়পত্র এবং
              পিতা-মাতার জাতীয় পরিচয়পত্র (NID) অনুযায়ী স্পষ্ট অক্ষরে পূরণ করুন।
            </p>
          </div>

          {/* Right Dashed Photo Frame */}
          <div className="w-[92px] h-[112px] shrink-0 border border-dashed border-slate-600 bg-white flex items-center justify-center overflow-hidden p-0.5">
            {!blankMode && data.studentPhotoDataUrl ? (
              <img
                src={data.studentPhotoDataUrl}
                alt="শিক্ষার্থীর ছবি"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-[8.5px] font-semibold text-slate-700 text-center leading-snug px-1">
                শিক্ষার্থীর
                <br />
                সদ্য তোলা
                <br />
                পাসপোর্ট সাইজ
                <br />
                সত্যায়িত ছবি
                <br />
                (২ কপি)
              </div>
            )}
          </div>
        </div>

        {/* Meta 2-Row Box */}
        <table className="w-full border-collapse border border-slate-500 text-[9.2px] mb-2">
          <tbody>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[3px] w-[26%]">
                <span className="font-bold">ফরম নং:</span>{' '}
                <span className="font-mono font-semibold">{val(data.formNumber) || '..................'}</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px] w-[21%]">
                <span className="font-bold">শিক্ষাবর্ষ:</span>{' '}
                <span className="font-mono font-semibold">{val(data.academicYear) || '২০........'}</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px] w-[25%]">
                <span className="font-bold">ভর্তিচ্ছু শ্রেণি:</span>{' '}
                <span className="font-semibold">{blankMode ? '................' : getGradeLabel(data.targetGrade)}</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px] w-[28%]">
                <span className="font-bold">আবেদনের তারিখ:</span>{' '}
                <span className="font-mono">
                  {admDateParts.d || '__'}/{admDateParts.m || '__'}/{admDateParts.y || '২০__'}
                </span>
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[3px]" colSpan={2}>
                <span className="font-bold mr-1">শিফট:</span>
                <Chk checked={chk(data.shift === 'morning')} label="প্রভাতী (Morning)" />
                <Chk checked={chk(data.shift === 'day')} label="দিবা (Day)" />
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                <span className="font-bold mr-1">ভার্সন:</span>
                <Chk checked={chk((data.version || 'bn') === 'bn')} label="বাংলা" />
                <Chk checked={chk(data.version === 'en')} label="ইংরেজি" />
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                <span className="font-bold">শাখা:</span>{' '}
                <span className="mr-2">{val(data.section) || '........'}</span>
                <span className="font-bold">রোল:</span>{' '}
                <span className="font-mono">{val(data.assignedRoll || data.admitRollNo) || '........'}</span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* SECTION 1: Student Information */}
        <NavyBar title="১. শিক্ষার্থীর মৌলিক ও ব্যক্তিগত তথ্য (Student Information)" />

        <div className="space-y-1.5 text-[9.3px] mb-2">
          {/* Student Names */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="font-bold text-[9px] mb-[2px]">
                শিক্ষার্থীর নাম (বাংলায়) <span className="text-red-600">*</span>
              </div>
              <div className="border border-slate-700 min-h-[22px] px-2 py-[2px] font-semibold text-[10.5px] bg-white">
                {val(data.studentNameBn)}
              </div>
            </div>
            <div>
              <div className="font-bold text-[9px] mb-[2px]">
                শিক্ষার্থীর নাম (ইংরেজি বড় অক্ষরে) <span className="text-red-600">*</span>
              </div>
              <div className="border border-slate-700 min-h-[22px] px-2 py-[2px] font-semibold uppercase tracking-wide text-[10px] bg-white">
                {val(data.studentNameEn)}
              </div>
            </div>
          </div>

          {/* 17-digit BRN + DOB Boxes */}
          <div className="grid grid-cols-12 gap-3 items-end">
            <div className="col-span-7">
              <div className="font-bold text-[9px] mb-[2px]">
                অনলাইন জন্ম নিবন্ধন নম্বর (১৭ ডিজিট) <span className="text-red-600">*</span>
              </div>
              <DigitBoxes count={17} value={val(data.birthRegNo)} boxClass="h-[20px] text-[10px]" />
            </div>
            <div className="col-span-5">
              <div className="font-bold text-[9px] mb-[2px]">
                জন্ম তারিখ (দিন-মাস-বছর) <span className="text-red-600">*</span>
              </div>
              <DobBoxes value={val(data.dateOfBirth)} />
            </div>
          </div>

          {/* Gender, Religion, Nationality */}
          <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5">
            <div>
              <span className="font-bold mr-1">
                লিঙ্গ <span className="text-red-600">*</span>
              </span>
              <Chk checked={chk(data.gender === 'male')} label="ছেলে" />
              <Chk checked={chk(data.gender === 'female')} label="মেয়ে" />
              <Chk checked={chk(data.gender === 'other')} label="তৃতীয় লিঙ্গ" />
            </div>
            <div>
              <span className="font-bold mr-1">
                ধর্ম <span className="text-red-600">*</span>
              </span>
              <Chk checked={chk(data.religion === 'islam')} label="ইসলাম" />
              <Chk checked={chk(data.religion === 'hindu')} label="হিন্দু" />
              <Chk checked={chk(data.religion === 'buddhist')} label="বৌদ্ধ" />
              <Chk checked={chk(data.religion === 'christian')} label="খ্রিস্টান" />
            </div>
            <div>
              <span className="font-bold mr-1">জাতীয়তা:</span>
              <Chk
                checked={chk(!data.nationality || /বাংলাদেশ|bangladesh/i.test(data.nationality))}
                label="বাংলাদেশি"
              />
              <Chk
                checked={chk(Boolean(data.nationality) && !/বাংলাদেশ|bangladesh/i.test(data.nationality))}
                label={
                  !blankMode && data.nationality && !/বাংলাদেশ|bangladesh/i.test(data.nationality)
                    ? data.nationality
                    : '________'
                }
              />
            </div>
          </div>

          {/* Marital Status + Blood Group + Special Category */}
          <div className="grid grid-cols-12 gap-2 items-start">
            <div className="col-span-4 space-y-1">
              <div>
                <span className="font-bold mr-1">বৈবাহিক অবস্থা:</span>
                <Chk checked={chk((data.maritalStatus || 'unmarried') === 'unmarried')} label="অবিবাহিত" />
                <Chk checked={chk(data.maritalStatus === 'married')} label="বিবাহিত" />
              </div>
              <div>
                <span className="font-bold mr-1">রক্তের গ্রুপ:</span>
                <span className="inline-block border-b border-slate-600 min-w-[90px] px-1 font-mono font-semibold">
                  {val(data.bloodGroup)}
                </span>
              </div>
            </div>
            <div className="col-span-8">
              <div className="font-bold mb-[2px]">বিশেষ ক্যাটাগরি:</div>
              <div className="flex flex-wrap gap-y-0.5">
                <Chk checked={chk(specCats.includes('working'))} label="কর্মজীবী" />
                <Chk checked={chk(specCats.includes('landless'))} label="ভূমিহীন অভিভাবকের সন্তান" />
                <Chk
                  checked={chk(data.quotaFreedomFighter || specCats.includes('freedom_fighter'))}
                  label="মুক্তিযোদ্ধা পোষ্য/নাতি-নাতনি"
                />
                <Chk checked={chk(specCats.includes('destitute'))} label="অনাথ" />
                <Chk checked={chk(data.quotaOrphan || specCats.includes('orphan'))} label="এতিম" />
              </div>
            </div>
          </div>

          {/* Disability + Ethnic Minority / Quota */}
          <div className="grid grid-cols-12 gap-2 pt-0.5">
            <div className="col-span-7">
              <div className="font-bold mb-[2px]">শারীরিক/মানসিক প্রতিবন্ধিতা (যদি থাকে):</div>
              <div className="flex flex-wrap items-center">
                <Chk checked={chk(!data.hasDisability)} label="নেই" />
                <Chk
                  checked={chk(data.hasDisability)}
                  label={`হ্যাঁ (ধরন: ${val(data.disabilityType) || '....................'})`}
                />
                <Chk checked={chk(data.hasSubornaCard)} label="সুবর্ণ নাগরিক কার্ড আছে" />
              </div>
            </div>
            <div className="col-span-5">
              <div className="font-bold mb-[2px]">ক্ষুদ্র নৃ-গোষ্ঠী ও বিশেষ কোটা (প্রমাণপত্রসহ)</div>
              <div className="flex flex-wrap items-center">
                <Chk
                  checked={chk(data.ethnicMinority)}
                  label={`ক্ষুদ্র নৃ-গোষ্ঠী (${val(data.ethnicGroupName) || '......'})`}
                />
                <Chk checked={chk(data.quotaFreedomFighter)} label="মুক্তিযোদ্ধা" />
                <Chk checked={chk(data.quotaJulyFighter)} label="জুলাইযোদ্ধা" />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Parents & Guardian Information */}
        <NavyBar title="২. পিতা, মাতা ও আইনানুগ অভিভাবকের তথ্য (Parents & Guardian Information)" />

        <table className="w-full border-collapse border border-slate-500 text-[9px] leading-tight">
          <thead>
            <tr className="bg-slate-100 text-slate-900">
              <th className="border border-slate-500 px-1.5 py-[4px] text-left w-[20%] font-bold">
                তথ্যের বিবরণ
              </th>
              <th className="border border-slate-500 px-1.5 py-[4px] text-center w-[40%] font-bold">
                পিতার তথ্য (Father&apos;s Details)
              </th>
              <th className="border border-slate-500 px-1.5 py-[4px] text-center w-[40%] font-bold">
                মাতার তথ্য (Mother&apos;s Details)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                নাম (বাংলায়) <span className="text-red-600">*</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px] font-semibold">
                {val(data.fatherNameBn)}
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px] font-semibold">
                {val(data.motherNameBn)}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                নাম (ইংরেজিতে - BLOCK) <span className="text-red-600">*</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px] font-semibold uppercase">
                {val(data.fatherNameEn)}
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px] font-semibold uppercase">
                {val(data.motherNameEn)}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold bg-slate-50/70">
                জাতীয় পরিচয়পত্র (NID) <span className="text-red-600">*</span>
                <div className="text-[7.5px] font-normal text-slate-600">(১০ অথবা ১৭ ডিজিট)</div>
              </td>
              <td className="border border-slate-400 px-1 py-[3px]">
                <DigitBoxes count={17} value={val(data.fatherNid)} boxClass="h-[16px] text-[8.5px]" />
              </td>
              <td className="border border-slate-400 px-1 py-[3px]">
                <DigitBoxes count={17} value={val(data.motherNid)} boxClass="h-[16px] text-[8.5px]" />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                জন্ম তারিখ (NID অনুযায়ী)
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px] font-mono">
                দিন: {fDob.d || '_____'} / মাস: {fDob.m || '_____'} / বছর: {fDob.y || '________'}
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px] font-mono">
                দিন: {mDob.d || '_____'} / মাস: {mDob.m || '_____'} / বছর: {mDob.y || '________'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold bg-slate-50/70">
                মোবাইল নম্বর (সচল) <span className="text-red-600">*</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                <div className="max-w-[240px]">
                  <DigitBoxes
                    count={11}
                    value={val(data.fatherMobile)}
                    prefill="01"
                    boxClass="h-[18px] text-[9.5px]"
                  />
                </div>
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                <div className="max-w-[240px]">
                  <DigitBoxes
                    count={11}
                    value={val(data.motherMobile)}
                    prefill="01"
                    boxClass="h-[18px] text-[9.5px]"
                  />
                </div>
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold bg-slate-50/70">
                শিক্ষাগত যোগ্যতা
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                <div className="flex flex-wrap gap-y-[2px]">
                  {['নিরক্ষর', 'প্রাথমিক', 'মাধ্যমিক', 'উচ্চ মাধ্যমিক', 'স্নাতক+'].map((edu) => (
                    <Chk key={edu} checked={chk(data.fatherEducation === edu)} label={edu} />
                  ))}
                </div>
              </td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                <div className="flex flex-wrap gap-y-[2px]">
                  {['নিরক্ষর', 'প্রাথমিক', 'মাধ্যমিক', 'উচ্চ মাধ্যমিক', 'স্নাতক+'].map((edu) => (
                    <Chk key={edu} checked={chk(data.motherEducation === edu)} label={edu} />
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                পেশা ও কর্মস্থল <span className="text-red-600">*</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px]">
                পেশা: <span className="font-semibold">{val(data.fatherOccupation) || '.....................'}</span>{' '}
                (<Chk checked={chk(data.fatherWorkplace === 'domestic')} label="দেশ" />
                <Chk checked={chk(data.fatherWorkplace === 'abroad')} label="বিদেশ" />)
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px]">
                পেশা: <span className="font-semibold">{val(data.motherOccupation) || '..................'}</span>{' '}
                (
                <Chk
                  checked={chk(
                    data.motherWorkplace === 'homemaker' ||
                      /গৃহিণী|homemaker|housewife/i.test(data.motherOccupation || '')
                  )}
                  label="গৃহিণী"
                />
                <Chk checked={chk(data.motherWorkplace === 'employed')} label="কর্মজীবী" />)
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                মাসিক গড় আয় (টাকায়)
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px]">
                <span className="font-mono font-semibold">
                  {val(data.fatherMonthlyIncome) || '.............................................'}
                </span>{' '}
                টাকা
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px]">
                <span className="font-mono font-semibold">
                  {val(data.motherMonthlyIncome) || '..............................'}
                </span>{' '}
                টাকা (আয় না থাকলে ০)
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                জীবিত / মৃত সংক্রান্ত তথ্য <span className="text-red-600">*</span>
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px]" colSpan={2}>
                <div>
                  <Chk checked={bothAlive} label="দুজনেই জীবিত" />
                  <Chk checked={onlyFather} label="শুধু পিতা জীবিত" />
                  <Chk checked={onlyMother} label="শুধু মাতা জীবিত" />
                  <Chk checked={noneAlive} label="কেউ জীবিত নেই" />
                </div>
                <div className="mt-0.5 text-[8.5px]">
                  মৃত হলে সাল:{' '}
                  <span className="font-mono">{val(data.parentDeathYear) || '....................'}</span>{' '}
                  (কারণ:{' '}
                  <Chk checked={chk(data.parentDeathCause === 'natural')} label="স্বাভাবিক" />
                  <Chk checked={chk(data.parentDeathCause === 'accident')} label="দুর্ঘটনা" />)
                </div>
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                অভিভাবক নির্বাচন <span className="text-red-600">*</span>
                <div className="text-[7.5px] font-normal text-slate-600">(পড়ালেখার খরচ বহনকারী)</div>
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px]" colSpan={2}>
                <Chk checked={chk(data.guardianRelation === 'father')} label="পিতা" />
                <Chk checked={chk(data.guardianRelation === 'mother')} label="মাতা" />
                <Chk
                  checked={chk(data.guardianRelation === 'other')}
                  label="অন্যান্য অভিভাবক (পিতা-মাতা উভয়ের অবর্তমানে আপন ভাই/বোন/দাদা-দাদী/নানা-নানী)"
                />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1.5 py-[4px] font-bold bg-slate-50/70">
                অন্যান্য অভিভাবকের তথ্য
                <div className="text-[7.5px] font-normal text-slate-600">(কেবল প্রযোজ্য ক্ষেত্রে)</div>
              </td>
              <td className="border border-slate-400 px-1.5 py-[4px] space-y-1" colSpan={2}>
                <div className="flex items-center justify-between gap-2">
                  <span>
                    নাম:{' '}
                    <span className="font-semibold">
                      {data.guardianRelation === 'other' ? val(data.guardianNameBn) : ''}
                    </span>
                  </span>
                  <span>
                    সম্পর্ক:{' '}
                    <span className="font-semibold">
                      {data.guardianRelation === 'other' ? val(data.guardianRelationOtherText) : ''}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 font-mono text-[8.5px]">
                  <span>
                    NID: {data.guardianRelation === 'other' ? val(data.guardianNid) || '________________' : '________________'}
                  </span>
                  <span>
                    দিন: {gDob.d || '___'} / মাস: {gDob.m || '___'} / বছর: {gDob.y || '_____'}
                  </span>
                  <span>
                    মোবাইল: {data.guardianRelation === 'other' ? val(data.guardianMobile) || '______________' : '______________'}
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </PageShell>
    );
  }

  // ============================================================================
  // PAGE 2: Section 3 (Address) + Section 4 (Academic/Siblings) + Section 5 (Stipend) + Section 6 (Household 8-Row)
  // ============================================================================
  if (page === 2) {
    const perm = data.permanentAddress;
    const pres = data.permanentSameAsPresent ? data.permanentAddress : data.presentAddress;
    const hh = data.household || {};
    const addressRows: { label: string; permVal: string; presVal: string }[] = [
      { label: 'বাড়ি/হোল্ডিং নং ও পাড়া/মহল্লা:', permVal: perm.houseHolding, presVal: pres.houseHolding },
      { label: 'গ্রাম / রাস্তা', permVal: perm.villageRoad, presVal: pres.villageRoad },
      { label: 'ওয়ার্ড নং', permVal: perm.ward, presVal: pres.ward },
      { label: 'ডাকঘর ও পোস্ট কোড', permVal: perm.postOfficeCode, presVal: pres.postOfficeCode },
      { label: 'ইউনিয়ন/পৌরসভা', permVal: perm.unionMunicipality, presVal: pres.unionMunicipality },
      { label: 'উপজেলা/থানা', permVal: perm.upazilaThana, presVal: pres.upazilaThana },
      { label: 'জেলা', permVal: perm.district, presVal: pres.district },
      { label: 'বিভাগ', permVal: perm.division, presVal: pres.division },
    ];

    const facType = data.specialFacilityType || (data.stipendEligible ? 'hsp' : 'none');

    return (
      <PageShell pageNumber={2} schoolName={data.school.nameBn}>
        {/* SECTION 3: Address */}
        <NavyBar title="৩. স্থায়ী ও বর্তমান ঠিকানা (Permanent & Present Address)" />
        <table className="w-full border-collapse border border-slate-500 text-[9px] mb-2.5">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-500 px-2 py-[4px] text-left font-bold w-1/2" colSpan={2}>
                স্থায়ী ঠিকানা (জন্ম নিবন্ধন / NID অনুযায়ী) <span className="text-red-600">*</span>
              </th>
              <th className="border border-slate-500 px-2 py-[4px] text-left font-bold w-1/2" colSpan={2}>
                বর্তমান ঠিকানা (<Chk checked={chk(data.permanentSameAsPresent)} label="স্থায়ী ঠিকানার অনুরূপ হলে টিক দিন" />)
              </th>
            </tr>
          </thead>
          <tbody>
            {addressRows.map((row) => (
              <tr key={row.label}>
                <td className="border border-slate-400 px-1.5 py-[3px] w-[19%] text-slate-800">{row.label}</td>
                <td className="border border-slate-400 px-1.5 py-[3px] w-[31%] font-semibold">{val(row.permVal)}</td>
                <td className="border border-slate-400 px-1.5 py-[3px] w-[19%] text-slate-800">{row.label}</td>
                <td className="border border-slate-400 px-1.5 py-[3px] w-[31%] font-semibold">{val(row.presVal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* SECTION 4: Previous School & Siblings */}
        <NavyBar title="৪. পূর্ববর্তী শিক্ষাগত তথ্য ও সহোদর সংক্রান্ত বিবরণ (Academic & Sibling Details)" />
        <div className="space-y-1.5 text-[9px] mb-2.5">
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-7">
              <div className="font-bold mb-[2px]">
                পূর্ববর্তী শিক্ষা প্রতিষ্ঠানের নাম <span className="text-red-600">*</span>
              </div>
              <div className="border border-slate-700 min-h-[20px] px-2 py-[2px] font-semibold">
                {val(data.prevSchoolName)}
              </div>
            </div>
            <div className="col-span-5">
              <div className="font-bold mb-[2px]">
                বোর্ড / অধিদপ্তর <span className="text-red-600">*</span>
              </div>
              <div className="pt-[2px]">
                <Chk checked={chk((data.prevBoardType || 'dpe') === 'dpe')} label="ডিপিই (প্রাথমিক)" />
                <Chk
                  checked={chk(data.prevBoardType === 'board')}
                  label={`শিক্ষাবোর্ড: ${val(data.prevBoardName) || '________'}`}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span>উত্তীর্ণ শ্রেণি: <strong className="border-b border-slate-500 px-1">{val(data.prevClass) || '________'}</strong></span>
            <span>পাশের সাল: <strong className="border-b border-slate-500 px-1 font-mono">{val(data.prevPassingYear) || '২০____'}</strong></span>
            <span>পরীক্ষার রোল: <strong className="border-b border-slate-500 px-1 font-mono">{val(data.prevRoll) || '________'}</strong></span>
            <span>রেজি. নং: <strong className="border-b border-slate-500 px-1 font-mono">{val(data.prevRegNo) || '________'}</strong></span>
            <span>ছাড়পত্র (TC) / প্রত্যয়ন নম্বর: <strong className="border-b border-slate-500 px-1 font-mono">{val(data.tcNumber) || '___________'}</strong></span>
          </div>

          <div className="pt-0.5">
            <span className="font-bold mr-2">অত্র প্রতিষ্ঠানে অধ্যয়নরত সহোদর (ভাই/বোন) আছে কি?</span>
            <Chk checked={chk((data.siblings || []).length === 0)} label="না" />
            <Chk checked={chk((data.siblings || []).length > 0)} label="হ্যাঁ (হ্যাঁ হলে, তথ্য দিন)" />
          </div>

          <table className="w-full border-collapse border border-slate-400 text-[8.8px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-400 px-1.5 py-[3px] w-[8%]">ক্রম</th>
                <th className="border border-slate-400 px-1.5 py-[3px] w-[38%]">সহোদরের নাম</th>
                <th className="border border-slate-400 px-1.5 py-[3px] w-[14%]">শ্রেণি</th>
                <th className="border border-slate-400 px-1.5 py-[3px] w-[16%]">বিভাগ</th>
                <th className="border border-slate-400 px-1.5 py-[3px] w-[12%]">শাখা</th>
                <th className="border border-slate-400 px-1.5 py-[3px] w-[12%]">রোল</th>
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2].map((idx) => {
                const sib = !blankMode ? data.siblings?.[idx] : undefined;
                return (
                  <tr key={idx}>
                    <td className="border border-slate-400 px-1.5 py-[4px] text-center">{sib ? toBn(idx + 1) : '\u00A0'}</td>
                    <td className="border border-slate-400 px-1.5 py-[4px] font-semibold">{sib?.name || ''}</td>
                    <td className="border border-slate-400 px-1.5 py-[4px] text-center">{sib?.grade || ''}</td>
                    <td className="border border-slate-400 px-1.5 py-[4px] text-center"></td>
                    <td className="border border-slate-400 px-1.5 py-[4px] text-center"></td>
                    <td className="border border-slate-400 px-1.5 py-[4px] text-center font-mono">{sib?.roll || ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* SECTION 5: Stipend & Financial Assistance */}
        <NavyBar title="৫. উপবৃত্তি ও আর্থিক সহায়তা সংক্রান্ত তথ্য (HSP-MIS / প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট)" />
        <div className="space-y-1.5 text-[9px] mb-2.5">
          <div>
            <span className="font-bold mr-1.5">বিশেষ সুবিধার আবেদন:</span>
            <Chk checked={chk(facType === 'none')} label="প্রয়োজন নেই" />
            <Chk checked={chk(facType === 'hsp')} label="সমন্বিত উপবৃত্তি (HSP)" />
            <Chk checked={chk(facType === 'free')} label="বিনা বেতন (ফ্রি-স্টুডেন্টশিপ)" />
            <Chk checked={chk(facType === 'half_free')} label="অর্ধ-বেতন" />
            <Chk checked={chk(facType === 'poor_fund')} label="দরিদ্র তহবিল ভাতা" />
          </div>

          <div className="grid grid-cols-12 border border-slate-400">
            <div className="col-span-5 border-r border-slate-400 p-1.5 space-y-1">
              <div className="font-bold">উপবৃত্তির অর্থ প্রাপক হিসাবধারী:</div>
              <div>
                <Chk checked={chk(data.accountHolderRole === 'father')} label="পিতার নামীয়" />
                <Chk checked={chk(data.accountHolderRole === 'mother')} label="মাতার নামীয়" />
              </div>
              <div>
                <Chk checked={chk(data.accountHolderRole === 'student')} label="শিক্ষার্থীর নিজ নামীয় (স্কুল ব্যাংকিং)" />
              </div>
            </div>
            <div className="col-span-7 p-1.5 space-y-1">
              <div className="font-bold">আর্থিক সেবার ধরন (টিক দিন):</div>
              <div>
                <Chk checked={chk(data.paymentChannel === 'bank')} label="অনলাইন ব্যাংক / স্কুল ব্যাংকিং" />
                <Chk checked={chk(data.paymentChannel === 'agent')} label="এজেন্ট ব্যাংকিং" />
              </div>
              <div>
                <Chk checked={chk(data.paymentChannel === 'mfs')} label="মোবাইল ব্যাংকিং (অভিভাবকের NID-তে নিবন্ধিত সিম)" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="flex-1">
              <strong>ব্যাংক / মোবাইল ব্যাংকিং প্রতিষ্ঠানের নাম:</strong>{' '}
              <span className="border-b border-slate-500 inline-block min-w-[200px] px-1 font-semibold">
                {val(data.paymentChannel === 'mfs' ? data.mfsProvider : data.bankName)}
              </span>
            </span>
            <span>
              <strong>শাখা (প্রযোজ্য ক্ষেত্রে):</strong>{' '}
              <span className="border-b border-slate-500 inline-block min-w-[130px] px-1 font-semibold">
                {val(data.branchName)}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-5">
              <div className="font-bold mb-[2px]">হিসাবধারীর নাম (Account Holder Name):</div>
              <div className="border border-slate-700 min-h-[20px] px-1.5 py-[2px] font-semibold uppercase">
                {val(data.accountHolderNameEn)}
              </div>
            </div>
            <div className="col-span-7">
              <div className="font-bold mb-[2px]">হিসাব নম্বর (১১ থেকে ১৭ ডিজিট):</div>
              <DigitBoxes count={17} value={val(data.accountNumber)} boxClass="h-[20px] text-[9.5px]" />
            </div>
          </div>
        </div>

        {/* SECTION 6: 8-Row Socioeconomic Verification */}
        <NavyBar title="৬. পরিবারের আর্থ-সামাজিক অবস্থা যাচাই তথ্য (উপবৃত্তি আবেদনকারীর জন্য আবশ্যিক)" />
        <table className="w-full border-collapse border border-slate-500 text-[8.5px] leading-snug">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-500 px-1 py-[3px] w-[5%] text-center">ক্র.</th>
              <th className="border border-slate-500 px-1.5 py-[3px] w-[35%] text-left">তথ্যের বিবরণ</th>
              <th className="border border-slate-500 px-1.5 py-[3px] w-[60%] text-left">প্রযোজ্য ঘরে টিক (✓) দিন / তথ্য লিখুন</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০১</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">পরিবারের মোট সদস্য ও উপার্জনরত সদস্য সংখ্যা</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                আয়ের উৎস: <strong className="px-1">{val(hh.incomeSource) || '............'}</strong> | উপার্জনরত:{' '}
                <Chk checked={chk(Boolean(hh.incomeSource))} label="১ জন" />
                <Chk checked={false} label="২ জন" />
                <Chk checked={false} label="৩+ জন" />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০২</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">অধ্যয়নরত ভাই-বোনের সংখ্যা এবং অন্য উৎস থেকে বৃত্তি প্রাপ্তি</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                অধ্যয়নরত:{' '}
                <Chk checked={chk((data.siblings || []).filter((s) => s.name.trim()).length === 0)} label="কেউ না" />
                <Chk checked={chk((data.siblings || []).filter((s) => s.name.trim()).length === 1)} label="১" />
                <Chk checked={chk((data.siblings || []).filter((s) => s.name.trim()).length === 2)} label="২" />
                <Chk checked={chk((data.siblings || []).filter((s) => s.name.trim()).length > 2)} label="২+ জন" /> | অন্য বৃত্তি পান?{' '}
                <Chk checked={chk(Boolean(data.stipendEligible))} label="হ্যাঁ" />
                <Chk checked={chk(!data.stipendEligible)} label="না" />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০৩</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">পরিবারের বার্ষিক মোট আয় ও বার্ষিক মোট ব্যয়</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                আয়:{' '}
                <Chk checked={chk((hh.monthlyIncome || '').includes('১০,০০০') || (hh.monthlyIncome || '').includes('৮,০০০'))} label="১ লক্ষের নিচে" />
                <Chk checked={chk((hh.monthlyIncome || '').includes('১৫,০০০') || (hh.monthlyIncome || '').includes('২০,০০০'))} label="১-২ লক্ষ" />
                <Chk checked={chk((hh.monthlyIncome || '').includes('২৫,০০০') || (hh.monthlyIncome || '').includes('৩০,০০০'))} label="২-৩ লক্ষ" />
                <Chk checked={chk((hh.monthlyIncome || '').includes('৩৫,০০০') || (hh.monthlyIncome || '').includes('৫০,০০০'))} label="৩ লক্ষ+" /> | মাসিক আয়:{' '}
                <strong>{val(hh.monthlyIncome) || '............'}</strong>
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০৪</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">পিতা/মাতার মোট জমির পরিমাণ ও ঋণ সংক্রান্ত তথ্য</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                জমি:{' '}
                <Chk checked={chk((hh.landHolding || '').includes('ভূমিহীন'))} label="ভূমিহীন" />
                <Chk checked={chk((hh.landHolding || '').includes('৫') || (hh.landHolding || '').includes('১০'))} label="১-৫ শতক" />
                <Chk checked={chk((hh.landHolding || '').includes('২০') || (hh.landHolding || '').includes('৫০'))} label="৬-১০ শতক" />
                <Chk checked={chk((hh.landHolding || '').includes('অধিক') || (hh.landHolding || '').includes('একর'))} label="১০+ শতক" /> | জমি:{' '}
                <strong>{val(hh.landHolding) || '.........'}</strong>
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০৫</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">বসতঘরের ধরন, কক্ষ সংখ্যা ও টয়লেটের ব্যবস্থা</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                ঘর:{' '}
                <Chk checked={chk((hh.houseType || '').includes('পাকা') && !(hh.houseType || '').includes('আধাপাকা'))} label="পাকা" />
                <Chk checked={chk((hh.houseType || '').includes('আধাপাকা'))} label="সেমিপাকা" />
                <Chk checked={chk((hh.houseType || '').includes('টিন'))} label="টিন" />
                <Chk checked={chk((hh.houseType || '').includes('কাঁচা'))} label="কাঁচা" /> | টয়লেট:{' '}
                <Chk checked={chk((hh.toilet || '').includes('পাকা') && !(hh.toilet || '').includes('আধাপাকা'))} label="পাকা" />
                <Chk checked={chk((hh.toilet || '').includes('আধাপাকা') || (hh.toilet || '').includes('রিং'))} label="সেমিপাকা" />
                <Chk checked={chk((hh.toilet || '').includes('কাঁচা'))} label="কাঁচা" />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০৬</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">খাবার পানির উৎস ও ব্যবহৃত ইলেকট্রনিক্স সামগ্রী</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                পানি:{' '}
                <Chk checked={chk((hh.waterSource || '').includes('নলকূপ') || (hh.waterSource || '').includes('টিউব'))} label="টিউবওয়েল" />
                <Chk checked={chk((hh.waterSource || '').includes('সাপ্লাই') || (hh.waterSource || '').includes('ওয়াসা'))} label="সাপ্লাই" />
                <Chk checked={chk((hh.waterSource || '').includes('অন্যান্য') || (hh.waterSource || '').includes('পুকুর'))} label="অন্যান্য" /> | সামগ্রী:{' '}
                <Chk checked={chk((hh.householdAssets || '').includes('টিভি'))} label="টিভি" />
                <Chk checked={chk((hh.householdAssets || '').includes('ফ্রিজ'))} label="ফ্রিজ" />
                <Chk checked={chk((hh.householdAssets || '').includes('কম্পিউটার') || (hh.householdAssets || '').includes('ল্যাপটপ'))} label="কম্পিউটার" />
                <Chk checked={chk((hh.householdAssets || '').includes('নেই') || (hh.householdAssets || '').includes('সাধারণ'))} label="কোনোটি না" />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০৭</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">বিদ্যুৎ সংযোগ ও ভৌগোলিক এলাকা</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                বিদ্যুৎ: <strong>{val(hh.electricity) || '............'}</strong> | এলাকা:{' '}
                <Chk checked={chk(data.householdPreset === 'rural' || data.householdPreset === 'urban')} label="সমতল" />
                <Chk checked={false} label="পাহাড়ি" />
                <Chk checked={false} label="হাওড়" />
                <Chk checked={false} label="চর" />
                <Chk checked={false} label="উপকূলীয়" />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-1 py-[3px] text-center font-bold">০৮</td>
              <td className="border border-slate-400 px-1.5 py-[3px] font-bold">সরকারি সামাজিক নিরাপত্তা কার্ড (প্রমাণপত্র সংযুক্ত করতে হবে)</td>
              <td className="border border-slate-400 px-1.5 py-[3px]">
                <Chk checked={false} label="ভিজিডি" />
                <Chk checked={false} label="ভিজিএফ" />
                <Chk checked={false} label="বয়স্ক/বিধবা ভাতা" />
                <Chk checked={false} label="ফ্যামিলি/টিসিবি কার্ড" />
                <Chk checked={false} label="কৃষক কার্ড" />
                <Chk checked={chk(!data.stipendEligible)} label="কোনো কার্ড নেই" />
              </td>
            </tr>
          </tbody>
        </table>
      </PageShell>
    );
  }

  // ============================================================================
  // PAGE 3: Section 7 (Fees) + Section 8 (NCTB Subjects) + Pledge + Verification + Office Use
  // ============================================================================
  if (page === 3) {
    const num = (v?: string) => Number(toLatinDigits(v || '').replace(/[^\d.]/g, '')) || 0;
    const totalFee = num(data.admissionFee) + num(data.sessionFee) + num(data.otherFee);
    const totalFeeStr = !blankMode && totalFee > 0 ? `${toBn(totalFee)} টাকা` : '';

    return (
      <PageShell pageNumber={3} schoolName={data.school.nameBn}>
        {/* SECTION 7: Admission Fees */}
        <NavyBar title="৭. ভর্তি ফি সংক্রান্ত তথ্য" />
        <table className="w-full border-collapse border border-slate-500 text-[9px] mb-2.5">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-500 px-2 py-[3px] text-left w-[25%]">ফি এর ধরণ</th>
              <th className="border border-slate-500 px-2 py-[3px] text-left w-[15%]">ফি এর পরিমাণ</th>
              <td className="border border-slate-500 px-2.5 py-2 align-top bg-white" rowSpan={5}>
                <div className="space-y-1.5 text-[9.2px]">
                  <div>
                    <strong className="underline">ভর্তি ফি বাবদ জমা:</strong>{' '}
                    <span className="inline-block border-b border-slate-600 min-w-[170px] px-1 font-mono font-semibold">
                      {totalFeeStr}
                    </span>{' '}
                    টাকা
                  </div>
                  <div>
                    <strong>পরিশোধের মাধ্যম:</strong>{' '}
                    <Chk checked={chk(data.feePaymentMethod === 'cash')} label="নগদ" />
                    <Chk checked={chk(data.feePaymentMethod === 'bank')} label="ব্যাংক" />
                    <Chk checked={chk(data.feePaymentMethod === 'mfs')} label="মোবাইল ব্যাংকিং" />
                  </div>
                  <div>
                    <strong>রশিদ / ট্রানজেকশন নং:</strong>{' '}
                    <span className="inline-block border-b border-slate-600 min-w-[190px] px-1 font-mono">
                      {val(data.receiptNo)}
                    </span>
                  </div>
                  <div className="pt-5 text-right font-bold underline">
                    হিসাব সহকারী / আদায়কারীর স্বাক্ষর
                  </div>
                </div>
              </td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-400 px-2 py-[3px]">ভর্তি ফরম ফি</td>
              <td className="border border-slate-400 px-2 py-[3px] font-mono">{val(data.sessionFee)}</td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2 py-[3px]">ভর্তি ফি</td>
              <td className="border border-slate-400 px-2 py-[3px] font-mono">{val(data.admissionFee)}</td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2 py-[3px]">আইসিটি, স্কাউটসহ, বিবিধ ফি</td>
              <td className="border border-slate-400 px-2 py-[3px] font-mono">{val(data.otherFee)}</td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2 py-[3px] font-bold">মোট নির্ধারিত ফি</td>
              <td className="border border-slate-400 px-2 py-[3px] font-mono font-bold">{totalFeeStr}</td>
            </tr>
          </tbody>
        </table>

        {/* SECTION 8: NCTB Subjects */}
        <NavyBar title="৮. পঠিতব্য বিষয়সমূহ (বোর্ড কোডসহ) ও ভর্তি ফি সংক্রান্ত তথ্য" />
        <table className="w-full border-collapse border border-slate-500 text-[8.8px] mb-2.5">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-500 px-2 py-[3px] text-center font-bold" colSpan={3}>
                আবশ্যিক বিষয়সমূহ (৬ষ্ঠ শ্রেণি / মাধ্যমিক স্তর):
              </th>
            </tr>
            <tr className="bg-slate-50">
              <th className="border border-slate-500 px-2 py-[3px] text-center w-[31%]">আবশ্যিক বিষয় সমূহ</th>
              <th className="border border-slate-500 px-2 py-[3px] text-center w-[36%]">নৈর্বাচনিক বিষয় সমূহ</th>
              <th className="border border-slate-500 px-2 py-[3px] text-center w-[33%]">ধারাবাহিক মূল্যায়ন / চতুর্থ বিষয় (অপশনাল)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-400 px-2 py-1.5 align-top space-y-[3px]">
                <div><Chk checked={chk(true)} label="বাংলা [১০১]" /></div>
                <div><Chk checked={chk(true)} label="ইংরেজি [১০৭]" /></div>
                <div><Chk checked={chk(true)} label="গণিত [১০৯]" /></div>
                <div><Chk checked={chk(true)} label="তথ্য ও যোগাযোগ প্রযুক্তি [১৫৪]" /></div>
                <div><Chk checked={chk(true)} label="সাধারণ বিজ্ঞান [১২৭]" /></div>
                <div><Chk checked={chk(true)} label="বাংলাদেশ ও বিশ্বপরিচয় [১৫০]" /></div>
                <div className="font-bold pt-1">ধর্ম ও নৈতিক শিক্ষা:</div>
                <div className="pl-2 space-y-[2px]">
                  <div><Chk checked={chk(data.religion === 'islam')} label="ইসলাম [১১১]" /></div>
                  <div><Chk checked={chk(data.religion === 'hindu')} label="হিন্দু [১১২]" /></div>
                  <div><Chk checked={chk(data.religion === 'buddhist')} label="বৌদ্ধ [১১৩]" /></div>
                  <div><Chk checked={chk(data.religion === 'christian')} label="খ্রিস্টান [১১৪]" /></div>
                </div>
              </td>
              <td className="border border-slate-400 px-2 py-1.5 align-top space-y-1">
                <div className="font-bold">বিভাগ ও ঐচ্ছিক বিষয় (৯ম শ্রেণির ক্ষেত্রে):</div>
                <div>
                  <div className="font-bold"><Chk checked={chk(data.academicGroup === 'science')} label="বিজ্ঞান" /></div>
                  <div className="pl-3 grid grid-cols-2 gap-y-[2px]">
                    <Chk checked={hasSubj('136')} label="পদার্থ" />
                    <Chk checked={hasSubj('137')} label="রসায়ন" />
                    <Chk checked={hasSubj('138')} label="জীব" />
                    <Chk checked={hasSubj('150')} label="বাংলাদেশ ও বিশ্বপরিচয়" />
                  </div>
                </div>
                <div>
                  <div className="font-bold"><Chk checked={chk(data.academicGroup === 'humanities')} label="মানবিক" /></div>
                  <div className="pl-3 space-y-[2px]">
                    <div><Chk checked={hasSubj('153')} label="বাংলাদেশ ও বিশ্বসভ্যতার ইতিহাস" /></div>
                    <div>
                      <Chk checked={hasSubj('140')} label="পৌরনীতি" />
                      <Chk checked={hasSubj('141')} label="অর্থনীতি" />
                    </div>
                    <div>
                      <Chk checked={hasSubj('110')} label="ভূগোল ও পরিবেশ" />
                      <Chk checked={hasSubj('127')} label="বিজ্ঞান" />
                    </div>
                  </div>
                </div>
                <div>
                  <div className="font-bold"><Chk checked={chk(data.academicGroup === 'business')} label="ব্যবসায় শিক্ষা" /></div>
                  <div className="pl-3 space-y-[2px]">
                    <div>
                      <Chk checked={hasSubj('146')} label="হিসাব বিজ্ঞান" />
                      <Chk checked={hasSubj('152')} label="ফিন্যান্স ও ব্যাংকিং" />
                    </div>
                    <div>
                      <Chk checked={hasSubj('143')} label="ব্যবসায় পরিচিতি" />
                      <Chk checked={hasSubj('143')} label="ব্যবসায় উদ্যোগ" />
                    </div>
                    <div><Chk checked={hasSubj('127')} label="বিজ্ঞান" /></div>
                  </div>
                </div>
              </td>
              <td className="border border-slate-400 px-2 py-1.5 align-top space-y-[3px]">
                <div><Chk checked={hasSubj('147')} label="শারীরিক শিক্ষা ও স্বাস্থ্য [১৪৭]" /></div>
                <div><Chk checked={hasSubj('155')} label="কর্ম ও জীবনমুখী শিক্ষা [১৫৫]" /></div>
                <div><Chk checked={hasSubj('148')} label="চারু ও কারুকলা [১৪৮]" /></div>
                <div><Chk checked={hasSubj('134')} label="কৃষি শিক্ষা" /></div>
                <div><Chk checked={hasSubj('151')} label="গার্হস্থ্য বিজ্ঞান" /></div>
                <div>
                  <Chk checked={hasSubj('149')} label="সঙ্গীত" />
                  <Chk checked={hasSubj('121')} label="আরবি" />
                  <Chk checked={hasSubj('123')} label="পালি" />
                </div>
                <div className="font-bold underline pt-1">ঐচ্ছিক বিষয় ও কোড:</div>
                <div><Chk checked={hasSubj('134')} label="কৃষি শিক্ষা" /></div>
                <div><Chk checked={hasSubj('151')} label="গার্হস্থ্য বিজ্ঞান" /></div>
                <div><Chk checked={hasSubj('126')} label="উচ্চতর গণিত" /></div>
                <div><Chk checked={hasSubj('146')} label="হিসাব বিজ্ঞান" /></div>
                <div><Chk checked={hasSubj('138')} label="জীব বিজ্ঞান" /></div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Pledge */}
        <div className="mb-2.5 text-[9px] leading-relaxed">
          <div className="font-bold underline mb-0.5">অঙ্গীকারনামা ও প্রত্যয়ন:</div>
          <p>
            আমি এই মর্মে অঙ্গীকার করছি যে, উপরে প্রদত্ত সকল তথ্য সম্পূর্ণ সত্য ও নির্ভুল। কোনো তথ্য মিথ্যা বা অসম্পূর্ণ প্রমাণিত হলে শিক্ষার্থীর ভর্তি, বোর্ড রেজিস্ট্রেশন ও উপবৃত্তি আবেদন বাতিল বলে গণ্য হবে। আমাদের তথ্য সংক্রান্ত কোনো গড়মিলের কারণে বোর্ড রেজিস্ট্রেশন, উপবৃত্তি ও অন্য কোনো প্রশাসনিক জটিলতা তৈরি হলে প্রতিষ্ঠান কর্তৃপক্ষকে দায়ী করবো না এবং আমরা প্রতিষ্ঠানের সকল নিয়ম-শৃঙ্খলা মেনে চলতে বাধ্য থাকব।
          </p>
        </div>

        {/* Attachments + Document Verification Box */}
        <div className="grid grid-cols-12 gap-3 mb-3 text-[8.8px]">
          <div className="col-span-5 space-y-[3px]">
            <div className="font-bold underline">সংযুক্তিসমূহ (টিক দিন):</div>
            <div><Chk checked={chk(data.attachments.birthCertCopy)} label="অনলাইন জন্ম নিবন্ধন সনদ" /></div>
            <div><Chk checked={chk(data.attachments.fatherNidCopy)} label="পিতা NID ফটোকপি" /></div>
            <div><Chk checked={chk(data.attachments.motherNidCopy)} label="মাতার NID ফটোকপি" /></div>
            <div><Chk checked={chk(data.attachments.transferCert || data.attachments.prevMarksheet)} label="পূর্ববর্তী প্রতিষ্ঠানের ছাড়পত্র/প্রত্যয়ন" /></div>
            <div><Chk checked={chk(data.attachments.passportPhotos)} label="পাসপোর্ট সাইজ ছবি (২ কপি)" /></div>
          </div>
          <div className="col-span-7 border border-slate-700 p-2">
            <div className="text-center font-bold underline text-[9.5px] mb-1">
              শিক্ষার্থী ডকুমেন্ট যাচাই ও প্রত্যয়ন প্রতিবেদন
            </div>
            <div className="space-y-1 text-[8.5px]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-0.5">
                <span>১. জন্ম নিবন্ধন বাংলা ও ইংরেজি ভার্সন:</span>
                <span><Chk label="মিল আছে" /><Chk label="মিল নেই" /><Chk label="যাচাই হয়নি" /></span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-0.5">
                <span>২. পিতার এনআইডির সাথে জন্ম নিবন্ধন:</span>
                <span><Chk label="মিল আছে" /><Chk label="মিল নেই" /><Chk label="যাচাই হয়নি" /></span>
              </div>
              <div className="flex items-center justify-between pb-0.5">
                <span>৩. মাতার এনআইডির সাথে জন্ম নিবন্ধন:</span>
                <span><Chk label="মিল আছে" /><Chk label="মিল নেই" /><Chk label="যাচাই হয়নি" /></span>
              </div>
            </div>
            <p className="text-[7.5px] text-slate-600 text-center mt-1 leading-snug">
              শিক্ষার্থী, পিতা, মাতা ও অভিভাবকের তথ্যের সাথে মিল না থাকলে পিতা/মাতা/অভিভাবককে অবহিত করে তাদের অনুরোধক্রমে বোর্ড রেজিস্ট্রেশন, উপবৃত্তি ও অন্যান্য তথ্য এন্ট্রি করতে হবে। এক্ষেত্রে কর্তৃপক্ষকে দায়ী করা যাবেনা।
            </p>
          </div>
        </div>

        {/* Applicant & Guardian Signatures */}
        <div className="grid grid-cols-2 gap-12 mb-3 text-[9px] text-center">
          <div>
            <div className="h-[26px] flex items-end justify-center pb-0.5">
              {!blankMode && data.studentSignatureDataUrl ? (
                <img src={data.studentSignatureDataUrl} alt="" className="max-h-[24px] object-contain" />
              ) : null}
            </div>
            <div className="border-t border-dotted border-slate-700 pt-0.5 font-bold">
              আবেদনকারী শিক্ষার্থীর স্বাক্ষর ও তারিখ
            </div>
          </div>
          <div>
            <div className="h-[26px] flex items-end justify-center pb-0.5">
              {!blankMode && data.guardianSignatureDataUrl ? (
                <img src={data.guardianSignatureDataUrl} alt="" className="max-h-[24px] object-contain" />
              ) : null}
            </div>
            <div className="border-t border-dotted border-slate-700 pt-0.5 font-bold">
              পিতা / মাতা / অভিভাবকের স্বাক্ষর ও তারিখ
            </div>
          </div>
        </div>

        {/* Official Use Only Box */}
        <div className="border border-slate-800 mb-2.5">
          <div className="bg-slate-200 text-center font-bold text-[9.5px] py-[3px] border-b border-slate-800">
            দাপ্তরিক ব্যবহারের জন্য (অফিস ও যাচাই-বাছাই কমিটি কর্তৃক পূরণীয়)
          </div>
          <div className="grid grid-cols-12 p-2 gap-3 text-[8.8px]">
            <div className="col-span-5">
              <div className="font-bold underline mb-1">ভর্তি পরীক্ষা / ভর্তি লটারী ফলাফল:</div>
              <table className="w-full border-collapse border border-slate-500 text-[8.5px]">
                <tbody>
                  <tr>
                    <td className="border border-slate-400 px-1.5 py-[3px] w-[42%] font-semibold">রোল</td>
                    <td className="border border-slate-400 px-1.5 py-[3px] font-mono">{val(data.admitRollNo)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 px-1.5 py-[3px] font-semibold">প্রাপ্ত নম্বর</td>
                    <td className="border border-slate-400 px-1.5 py-[3px]"></td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 px-1.5 py-[3px] font-semibold">মেরিট পজিশন</td>
                    <td className="border border-slate-400 px-1.5 py-[3px]"></td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 px-1.5 py-[3px] font-semibold">রিমার্ক</td>
                    <td className="border border-slate-400 px-1.5 py-[3px]">{val(data.officeClerkRemarks)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="col-span-7 flex flex-col justify-between">
              <div>
                <div className="font-bold underline mb-1">ভর্তি কমিটির সুপারিশ:</div>
                <div className="flex flex-wrap items-center gap-y-1">
                  <span>ভর্তির অনুমোদন:</span>{' '}
                  <Chk checked={chk(data.committeeDecision === 'approved')} label="অনুমোদন যোগ্য" />
                  <Chk label="অনুমোদন অযোগ্য" />
                  <span className="ml-1">
                    শ্রেণি রোল নির্ধারণ: <strong className="border-b border-slate-600 px-2 font-mono">{val(data.assignedRoll)}</strong>
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-8 text-[8.5px] font-bold">
                <span className="border-t border-dotted border-slate-600 pt-0.5 px-2">শ্রেণি শিক্ষক / যাচাইকারীর স্বাক্ষর</span>
                <span className="border-t border-dotted border-slate-600 pt-0.5 px-2">ভর্তি কমিটির প্রধানের স্বাক্ষর</span>
              </div>
            </div>
          </div>
        </div>

        {/* Head of Institution Approval */}
        <div className="text-[9px] leading-relaxed">
          <div className="font-bold underline mb-0.5">প্রতিষ্ঠানের প্রধানের প্রত্যয়ন ও অনুমোদন</div>
          <p>
            ভর্তি পরীক্ষা / লটারীর ফলাফল ও ভর্তি কমিটির সুপারিশ মোতাবেক এবং সকল নথিপত্র পর্যালোচনা করে আবেদনকারী শিক্ষার্থীকে{' '}
            <span className="inline-block border-b border-slate-600 min-w-[55px] text-center font-mono">
              {val(data.academicYear)}
            </span>{' '}
            শিক্ষাবর্ষে{' '}
            <span className="inline-block border-b border-slate-600 min-w-[60px] text-center font-semibold">
              {blankMode ? '' : getGradeLabel(data.targetGrade)}
            </span>{' '}
            শ্রেণিতে{' '}
            <span className="inline-block border-b border-slate-600 min-w-[65px] text-center"></span> বিভাগে{' '}
            <span className="inline-block border-b border-slate-600 min-w-[50px] text-center">{val(data.section)}</span> শাখায় ভর্তির জন্য মনোনীত করা হলো।
          </p>
          <div className="mt-6 flex justify-end">
            <div className="text-center w-[190px]">
              <div className="border-t border-dotted border-slate-700 pt-0.5 font-bold">
                প্রতিষ্ঠান প্রধানের স্বাক্ষর ও সিলমোহর
              </div>
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  // ============================================================================
  // PAGE 4: BANBEIS UID Supplementary Information Form
  // ============================================================================
  if (page === 4) {
    const defaultExamLabels = ['পিইসি/সমমান', '৬ষ্ঠ শ্রেণি', '৭ম শ্রেণি', 'জেএসসি/সমমান', '৯ম / ৯ম ভোক.'];
    const coCurricularItems = [
      'স্কাউট',
      'গার্লস গাইড',
      'বিএনসিসি',
      'রেড ক্রিসেন্ট',
      'স্টুডেন্টস কেবিনেট',
      'স্বাস্থ্যসেবা',
      'কাউন্সেলিং',
      'বার্ষিক ক্রীড়া/সাংস্কৃতিক',
      'ফুটবল/ক্রিকেট/ভলিবল/কাবাডি/হ্যান্ডবল/ইনডোর',
      'বিজ্ঞান মেলা',
      'বৃক্ষরোপণ',
      'রক্তদান',
      'বিতর্ক',
      'হামদ-নাত/কেরাত/আযান',
    ];
    const hobbyItems = [
      'কৃষিকাজ',
      'বইপড়া',
      'চিত্রাঙ্কন',
      'কবিতা/গল্পলেখা',
      'আবৃত্তি',
      'নৃত্য',
      'সঙ্গীত',
      'রচনা',
      'বাগান করা',
      'জনসেবা',
      'অভিনয়',
      'রাইডিং',
      'ভ্রমণ',
      'ট্রেকিং',
      'সাঁতার',
      'অন্যান্য',
    ];
    const selectedCo = data.uidCoCurricular || [];
    const selectedHob = data.uidSelectedHobbies || [];

    return (
      <PageShell pageNumber={4} schoolName={data.school.nameBn}>
        {/* Header */}
        <div className="text-center pb-2 mb-3 border-b-2 border-[#0B2A4A]">
          <h1 className="text-[20px] font-extrabold text-[#0B2A4A]">{data.school.nameBn}</h1>
          <p className="text-[9.5px] text-slate-700">
            {data.school.addressBn} | EIIN: {data.school.eiin || '—'}
            {data.school.schoolCode ? ` | Code: ${data.school.schoolCode}` : ''}
          </p>
          <div className="text-[14px] font-extrabold text-[#0B2A4A] mt-1.5">
            ইউনিক আইডি (UID) সম্পূরক তথ্য ফরম
          </div>
          <p className="text-[9.5px] text-slate-700 mt-0.5">
            (ভর্তি ফরমে অন্তর্ভুক্ত নয় এমন অতিরিক্ত আবশ্যিক তথ্যসমূহ — ব্যানবেইস IEIMS অনুযায়ী)
          </p>
        </div>

        {/* Section 2: Current Institution Study & Special Category */}
        <NavyBar title="২. বর্তমান প্রতিষ্ঠানে অধ্যয়ন, বৃত্তি ও বিশেষ ক্যাটাগরি তথ্য" />
        <table className="w-full border-collapse border border-slate-400 text-[9px] mb-3.5">
          <tbody>
            <tr>
              <td className="border border-slate-400 px-2 py-1.5 font-bold bg-slate-50 w-[26%]">
                বর্তমান প্রতিষ্ঠানে প্রথম ভর্তির তথ্য
              </td>
              <td className="border border-slate-400 px-2 py-1.5">
                প্রথম ভর্তির শ্রেণি:{' '}
                <strong className="px-2">{blankMode ? '........................' : getGradeLabel(data.targetGrade)}</strong>
                প্রথম ভর্তির তারিখ:{' '}
                <span className="font-mono">
                  {admDateParts.d || '........'} / {admDateParts.m || '........'} / {admDateParts.y || '২০........'}
                </span>
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2 py-1.5 font-bold bg-slate-50">
                শিক্ষার্থীর স্ট্যাটাস ও বৃত্তির ধরন
              </td>
              <td className="border border-slate-400 px-2 py-1.5">
                ট্রান্সফার ইন: <Chk label="হ্যাঁ" /><Chk label="না" /> | রিপিটার: <Chk label="হ্যাঁ" /><Chk label="না" /> | মেধাবৃত্তি প্রাপ্ত: <Chk label="হ্যাঁ" /><Chk label="না" /> | অন্যান্য বৃত্তি: <Chk label="হ্যাঁ" /><Chk label="না" />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2 py-1.5 font-bold bg-slate-50">
                অতিরিক্ত শিফট ও গ্রুপ (প্রযোজ্য হলে)
              </td>
              <td className="border border-slate-400 px-2 py-1.5">
                শিফট: <Chk label="সান্ধ্য" /> | গ্রুপ: <Chk label="কারিগরি" /><Chk checked={chk(data.academicGroup === 'general')} label="সাধারণ" /><Chk label="হিফযুল কোরআন" /><Chk label="মুযাব্বিদ" />
              </td>
            </tr>
          </tbody>
        </table>

        {/* Section 3: Previous Class Exam Results & Subject Marks */}
        <NavyBar title="৩. পূর্ববর্তী শ্রেণি পরীক্ষার ফলাফল ও বিষয়ভিত্তিক নম্বর (অধ্যয়নরত শ্রেণির পূর্ববর্তী শ্রেণিসমূহ)" />
        <table className="w-full border-collapse border border-slate-400 text-[8.8px] mb-3">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 px-1.5 py-1 text-left w-[15%]">শ্রেণি/পরীক্ষা</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[11%]">রোল নং</th>
              <th className="border border-slate-400 px-1.5 py-1 text-left w-[30%]">পূর্ববর্তী শিক্ষা প্রতিষ্ঠানের নাম</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[10%]">EIIN</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[12%]">বোর্ড</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[10%]">জিপিএ</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[12%]">পাশের বছর</th>
            </tr>
          </thead>
          <tbody>
            {defaultExamLabels.map((lbl, idx) => {
              const row = !blankMode ? data.uidPrevExams?.[idx] : undefined;
              return (
                <tr key={lbl}>
                  <td className="border border-slate-400 px-1.5 py-1.5 font-bold">{lbl}</td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{row?.rollNo || ''}</td>
                  <td className="border border-slate-400 px-1.5 py-1.5">{row?.boardOrSchool || ''}</td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">
                    {idx === 0 ? val(data.prevSchoolEiin) : ''}
                  </td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center"></td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{row?.gpaOrResult || ''}</td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{row?.passingYear || ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* 10-Subject Marks Table */}
        <table className="w-full border-collapse border border-slate-400 text-[8.8px] mb-4">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 px-1.5 py-1 text-left w-[27%]">পূর্ববর্তী পরীক্ষার বিষয়ের নাম (১-৫)</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[11%]">প্রাপ্ত নম্বর</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[12%]">গ্রেড পয়েন্ট</th>
              <th className="border border-slate-400 px-1.5 py-1 text-left w-[27%]">পূর্ববর্তী পরীক্ষার বিষয়ের নাম (৬-১০/ঐচ্ছিক)</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[11%]">প্রাপ্ত নম্বর</th>
              <th className="border border-slate-400 px-1.5 py-1 text-center w-[12%]">গ্রেড পয়েন্ট</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1, 2, 3, 4].map((i) => {
              const left = !blankMode ? data.uidSubjectMarks?.[i] : undefined;
              const right = !blankMode ? data.uidSubjectMarks?.[i + 5] : undefined;
              return (
                <tr key={i}>
                  <td className="border border-slate-400 px-1.5 py-1.5">
                    {i + 1}. {left?.subject || ''}
                  </td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{left?.obtainedMarks || ''}</td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{left?.grade || ''}</td>
                  <td className="border border-slate-400 px-1.5 py-1.5">
                    {i + 6}. {right?.subject || ''}
                  </td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{right?.obtainedMarks || ''}</td>
                  <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{right?.grade || ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Section 4: Co-curricular, Hobby & Achievements */}
        <NavyBar title="৪. কো-কারিকুলার কার্যক্রম, শখ (Hobby), অর্জন ও উপস্থিতির তথ্য" />
        <table className="w-full border-collapse border border-slate-400 text-[8.8px]">
          <tbody>
            <tr>
              <td className="border border-slate-400 px-2 py-2 font-bold bg-slate-50 w-[25%] align-top">
                কো-কারিকুলার কার্যক্রম (টিক দিন)
              </td>
              <td className="border border-slate-400 px-2 py-2 leading-relaxed">
                {coCurricularItems.map((item) => (
                  <Chk
                    key={item}
                    checked={chk(selectedCo.some((s) => s.includes(item) || item.includes(s)))}
                    label={item}
                  />
                ))}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2 py-2 font-bold bg-slate-50 align-top">
                শিক্ষার্থীর শখ (Hobby - টিক দিন)
              </td>
              <td className="border border-slate-400 px-2 py-2 leading-relaxed">
                {hobbyItems.map((item) => (
                  <Chk
                    key={item}
                    checked={chk(
                      selectedHob.includes(item) || (data.uidHobbies || '').includes(item)
                    )}
                    label={item}
                  />
                ))}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-2 py-2 font-bold bg-slate-50 align-top">
                অংশগ্রহণ ও অর্জনের সর্বোচ্চ স্তর
              </td>
              <td className="border border-slate-400 px-2 py-2 space-y-1.5 leading-relaxed">
                <div>
                  <strong>সাহিত্য ও সংস্কৃতি:</strong>{' '}
                  <Chk label="নিজ প্রতিষ্ঠান" /><Chk label="উপজেলা" /><Chk label="জেলা" /><Chk label="বিভাগ" /><Chk label="জাতীয়" /><Chk label="আন্তর্জাতিক" /> (সনদ/পুরস্কার: <Chk label="হ্যাঁ" /><Chk label="না" />)
                </div>
                <div>
                  <strong>ক্রীড়া ও সৃজনশীলতা:</strong>{' '}
                  <Chk label="নিজ প্রতিষ্ঠান" /><Chk label="উপজেলা" /><Chk label="জেলা" /><Chk label="বিভাগ" /><Chk label="জাতীয়" /><Chk label="আন্তর্জাতিক" /> (সনদ/পুরস্কার: <Chk label="হ্যাঁ" /><Chk label="না" />)
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </PageShell>
    );
  }

  // ============================================================================
  // PAGE 5: Admit Card (Top Half) + Scissors Cut Line + Admission Confirmation Slip (Bottom Half)
  // ============================================================================
  const SlipHeader: React.FC<{ ribbonTitle: string }> = ({ ribbonTitle }) => (
    <div className="flex items-start justify-between gap-2 mb-2">
      <div className="w-[62px] pt-1 flex items-center justify-center shrink-0">
        {showLogo ? (
          <img
            src={data.school.logoDataUrl}
            alt={data.school.nameBn}
            className="w-[54px] h-[54px] object-contain rounded-full"
          />
        ) : (
          <div className="w-[52px] h-[52px] rounded-full border-2 border-[#0B2A4A] flex items-center justify-center text-[8px] font-bold text-[#0B2A4A]">
            {data.school.eiin || 'EIIN'}
          </div>
        )}
      </div>
      <div className="flex-1 text-center">
        <div className="text-[19px] font-extrabold text-[#0B2A4A] leading-tight">
          {data.school.nameBn}
        </div>
        <div className="text-[8.8px] text-slate-700">{data.school.addressBn}</div>
        <div className="text-[8.2px] text-slate-700 font-medium">
          EIIN: {data.school.eiin || '—'}
          {data.school.schoolCode ? `, Institute Code: ${data.school.schoolCode}` : ''}
          {data.school.phone ? `, Mobile: ${data.school.phone}` : ''}
          {data.school.email ? `, Email: ${data.school.email}` : ''}
          {data.school.website ? `, Web: ${data.school.website}` : ''}
        </div>
        <div className="mt-1 bg-[#0B2A4A] text-white py-[3px] text-[12px] font-bold border-y border-[#C9A227]">
          {ribbonTitle}
        </div>
      </div>
      <div className="w-[74px] h-[90px] shrink-0 border border-dashed border-slate-500 flex items-center justify-center overflow-hidden bg-white p-0.5">
        {!blankMode && data.studentPhotoDataUrl ? (
          <img src={data.studentPhotoDataUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-[7.8px] font-semibold text-slate-600 text-center leading-tight">
            শিক্ষার্থীর
            <br />
            পাসপোর্ট সাইজ
            <br />
            সত্যায়িত ছবি
          </span>
        )}
      </div>
    </div>
  );

  return (
    <PageShell pageNumber={5} schoolName={data.school.nameBn}>
      <div className="flex-1 flex flex-col justify-between">
        {/* TOP HALF: Admit Card */}
        <div className="border-[1.8px] border-[#0B2A4A] p-3">
          <SlipHeader ribbonTitle="ভর্তি পরীক্ষার প্রবেশপত্র" />

          <table className="w-full border-collapse border border-slate-400 text-[9px] mb-2">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1 w-1/3">
                  <strong>ভর্তি রোল নং:</strong> <span className="font-mono">{val(data.admitRollNo)}</span>
                </td>
                <td className="border border-slate-400 px-1.5 py-1 w-1/3">
                  <strong>ফরম নং:</strong> <span className="font-mono">{val(data.formNumber)}</span>
                </td>
                <td className="border border-slate-400 px-1.5 py-1 w-1/3">
                  <strong>শিক্ষাবর্ষ:</strong> <span className="font-mono">{val(data.academicYear) || '২০__'}</span>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1" colSpan={2}>
                  <strong>শিক্ষার্থীর নাম (বাংলায়):</strong>{' '}
                  <span className="font-semibold text-[10px]">{val(data.studentNameBn)}</span>
                </td>
                <td className="border border-slate-400 px-1.5 py-1">
                  <strong>ভর্তিচ্ছু শ্রেণি:</strong>{' '}
                  <span className="font-semibold">{blankMode ? '................' : getGradeLabel(data.targetGrade)}</span>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1" colSpan={2}>
                  <strong>শিক্ষার্থীর নাম (ইংরেজি - BLOCK):</strong>{' '}
                  <span className="font-semibold uppercase">{val(data.studentNameEn)}</span>
                </td>
                <td className="border border-slate-400 px-1.5 py-1 text-[8.5px]">
                  <div>
                    <strong>শিফট:</strong>{' '}
                    <Chk checked={chk(data.shift === 'morning')} label="প্রভাতী" />
                    <Chk checked={chk(data.shift === 'day')} label="দিবা" />
                    <Chk label="প্রযোজ্য নয়" />
                  </div>
                  <div className="mt-0.5">
                    <strong>ভার্সন:</strong>{' '}
                    <Chk checked={chk((data.version || 'bn') === 'bn')} label="বাংলা" />
                    <Chk checked={chk(data.version === 'en')} label="ইংরেজি" />
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1">
                  <strong>পিতার নাম:</strong> {val(data.fatherNameBn)}
                </td>
                <td className="border border-slate-400 px-1.5 py-1">
                  <strong>মাতার নাম:</strong> {val(data.motherNameBn)}
                </td>
                <td className="border border-slate-400 px-1.5 py-1">
                  <strong>মোবাইল নং:</strong>{' '}
                  <span className="font-mono font-semibold">{val(data.guardianMobile || data.fatherMobile) || '01'}</span>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1">
                  <strong>পরীক্ষার তারিখ ও বার:</strong> {val(data.admitExamDate)}
                </td>
                <td className="border border-slate-400 px-1.5 py-1">
                  <strong>পরীক্ষার সময়:</strong> {val(data.admitExamTime)}
                </td>
                <td className="border border-slate-400 px-1.5 py-1">
                  <strong>পরীক্ষা কেন্দ্র ও কক্ষ নং:</strong> {val(data.admitExamCenter)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="text-[8.5px] leading-relaxed mb-5">
            <div className="font-bold text-[#9A3412] underline">পরীক্ষার্থীদের জন্য নির্দেশাবলি:</div>
            <div>(১) পরীক্ষা শুরুর অন্তত ৩০ মিনিট পূর্বে প্রবেশপত্রসহ নির্ধারিত আসন গ্রহণ করতে হবে।</div>
            <div>(২) প্রয়োজনীয় কলম, পেন্সিল ও জ্যামিতি বক্স সঙ্গে আনতে হবে; মোবাইল ফোন বা যেকোনো ইলেকট্রনিক ডিভাইস বহন সম্পূর্ণ নিষিদ্ধ।</div>
            <div>(৩) প্রবেশপত্র ব্যতীত পরীক্ষায় অংশগ্রহণ করা যাবে না।</div>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center text-[8.5px] font-bold pt-2">
            <div className="border-t border-dotted border-slate-700 pt-0.5">পরীক্ষার্থীর স্বাক্ষর</div>
            <div className="border-t border-dotted border-slate-700 pt-0.5">পরীক্ষা নিয়ন্ত্রক / আহ্বায়কের স্বাক্ষর</div>
            <div className="border-t border-dotted border-slate-700 pt-0.5">প্রতিষ্ঠান প্রধানের স্বাক্ষর ও সিল</div>
          </div>
        </div>

        {/* SCISSORS CUT LINE */}
        <div className="my-2 flex items-center gap-2 text-[9px] font-bold text-[#9A3412]">
          <span>✂</span>
          <div className="flex-1 border-b border-dashed border-[#9A3412]" />
          <span>মাঝ বরাবর কেটে আলাদা করুন</span>
          <div className="flex-1 border-b border-dashed border-[#9A3412]" />
          <span>✂</span>
        </div>

        {/* BOTTOM HALF: Admission Confirmation Slip */}
        <div className="border-[1.8px] border-[#0B2A4A] p-3">
          <SlipHeader ribbonTitle="ভর্তি নিশ্চায়নপত্র" />

          <p className="text-[9px] leading-relaxed mb-2">
            এই মর্মে নিশ্চিত করা যাচ্ছে যে, নিচে বর্ণিত শিক্ষার্থী অত্র প্রতিষ্ঠানের ভর্তি প্রক্রিয়া ও নির্ধারিত শর্তাবলি সফলভাবে সম্পন্ন করায় তাকে{' '}
            <strong className="font-mono">{val(data.academicYear) || '২০.........'}</strong> শিক্ষাবর্ষে নিয়মিত শিক্ষার্থী হিসেবে চূড়ান্তভাবে ভর্তি করা হলো।
          </p>

          <table className="w-full border-collapse border border-slate-400 text-[9px] mb-2">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1.5 w-1/2">
                  <strong>শিক্ষার্থীর নাম (বাংলায়):</strong>{' '}
                  <span className="font-semibold">{val(data.studentNameBn)}</span>
                </td>
                <td className="border border-slate-400 px-1.5 py-1.5 w-1/2">
                  <strong>শিক্ষার্থীর নাম (ইংরেজি):</strong>{' '}
                  <span className="font-semibold uppercase">{val(data.studentNameEn)}</span>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1.5">
                  <strong>পিতার নাম:</strong> {val(data.fatherNameBn)}
                </td>
                <td className="border border-slate-400 px-1.5 py-1.5">
                  <strong>মাতার নাম:</strong> {val(data.motherNameBn)}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1.5">
                  <strong>ভর্তিকৃত শ্রেণি:</strong> {blankMode ? '____________' : getGradeLabel(data.targetGrade)} |{' '}
                  <strong>শাখা:</strong> {val(data.section) || '________'}
                </td>
                <td className="border border-slate-400 px-1.5 py-1.5">
                  <strong>শ্রেণি রোল নং:</strong> <span className="font-mono">{val(data.assignedRoll) || '__________'}</span> |{' '}
                  <strong>শিফট/ভার্সন:</strong> {blankMode ? '________' : data.shift === 'morning' ? 'প্রভাতী' : 'দিবা'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-1.5 py-1.5">
                  <strong>স্টুডেন্ট আইডি:</strong> ______________ <strong>eSIF নং:</strong> ____________
                </td>
                <td className="border border-slate-400 px-1.5 py-1.5">
                  <strong>পরিশোধিত ভর্তি ফি (টাকা):</strong> <span className="font-mono">{val(data.admissionFee) || '________'}</span>{' '}
                  <strong>রশিদ নং:</strong> <span className="font-mono">{val(data.receiptNo) || '________'}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <p className="text-[8.5px] leading-relaxed mb-6">
            <strong className="text-[#9A3412] underline">বিশেষ দ্রষ্টব্য:</strong> এই ভর্তি নিশ্চিতকরণ পত্রটি শিক্ষার্থীর পরিচয়পত্র (ID Card) ও পাঠ্যপুস্তক গ্রহণের সময় শ্রেণি শিক্ষকের নিকট প্রদর্শন করতে হবে। নির্ধারিত তারিখ থেকে নিয়মিত শ্রেণি কার্যক্রমে উপস্থিত থাকা বাধ্যতামূলক।
          </p>

          <div className="grid grid-cols-3 gap-6 text-center text-[8.5px] font-bold pt-2">
            <div className="border-t border-dotted border-slate-700 pt-0.5">হিসাবরক্ষক / অফিস সহকারী</div>
            <div className="border-t border-dotted border-slate-700 pt-0.5">ভর্তি কমিটির আহ্বায়ক / শ্রেণি শিক্ষক</div>
            <div className="border-t border-dotted border-slate-700 pt-0.5">প্রতিষ্ঠান প্রধানের স্বাক্ষর ও সিলমোহর</div>
          </div>
        </div>
      </div>
    </PageShell>
  );
};

export const AdmissionPrintSheets = React.forwardRef<
  HTMLDivElement,
  { data: AdmissionFormData; blankMode?: boolean; visibleForPrint?: boolean }
>(({ data, blankMode = false, visibleForPrint = true }, ref) => (
  <div
    ref={ref}
    className={visibleForPrint ? 'official-print-sheets' : 'official-pdf-export-only'}
    aria-hidden="true"
  >
    {([1, 2, 3, 4, 5] as const).map((p) => (
      <AdmissionSingleSheet key={p} data={data} page={p} blankMode={blankMode} />
    ))}
  </div>
));

AdmissionPrintSheets.displayName = 'AdmissionPrintSheets';
