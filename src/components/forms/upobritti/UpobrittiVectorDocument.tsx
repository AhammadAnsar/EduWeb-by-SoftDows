/**
 * Official 5-Page Integrated Upobritti (HSP-MIS) A4 Vector Document (794 x 1123 px per sheet)
 * Replicates reference PDF `hsp-mis-upobritti-student.pdf` verbatim on all 5 pages:
 *  - Page 1: BD Govt Seal + PM Trust Emblem + Title + Session + Photo + Student Personal + Father + Mother + Guardian choice
 *  - Page 2: Selected Guardian 4-row table + Payment Options + 3 separate Bank / Agent / MFS tables
 *  - Page 3: Permanent Address + Present Address + Current Academic Info (dynamic CMS school) + Survey Q01–10
 *  - Page 4: Survey Q11–30 + Signatures + School Name & EIIN + Selection Committee Recommendation & 3 Signatures
 *  - Page 5: Mandatory 5-point Stipend Guidelines + Bordered Warning Box
 * Clean footer `পৃষ্ঠা ১ (৫)` .. `পৃষ্ঠা ৫ (৫)` without any third-party watermark.
 */

import React from 'react';
import {
  SOCIOECONOMIC_QUESTIONS,
  type SocioeconomicQuestionDef,
  type UpobrittiFormData,
} from '../../../data/upobrittiSchema';

const PAGE_STYLE: React.CSSProperties = {
  width: '794px',
  height: '1123px',
  padding: '32px 42px 26px 42px',
  fontFamily: "'Noto Serif Bengali', 'SolaimanLipi', Georgia, serif",
  boxSizing: 'border-box',
  backgroundColor: '#FFFFFF',
  color: '#0F172A',
  position: 'relative',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

const BdGovtEmblem: React.FC = () => (
  <svg width="72" height="72" viewBox="0 0 100 100" aria-label="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার">
    <circle cx="50" cy="50" r="46" fill="#006A4E" stroke="#C8102E" strokeWidth="2.5" />
    <circle cx="50" cy="50" r="35" fill="#FFFFFF" stroke="#006A4E" strokeWidth="1.2" />
    <circle cx="50" cy="50" r="24" fill="#C8102E" />
    {/* Stylized map silhouette */}
    <path
      d="M46 34 C51 35 55 39 56 44 C59 46 61 52 58 58 C56 62 54 67 51 67 C48 66 47 61 44 59 C41 56 40 50 42 45 C43 41 43 36 46 34 Z"
      fill="#F4C430"
    />
    <text
      x="50"
      y="20"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="7.2"
      fontWeight="700"
    >
      গণপ্রজাতন্ত্রী বাংলাদেশ
    </text>
    <text
      x="50"
      y="86"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="7.5"
      fontWeight="700"
    >
      ★ সরকার ★
    </text>
  </svg>
);

const PmTrustEmblem: React.FC = () => (
  <svg width="74" height="72" viewBox="0 0 100 96" aria-label="প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট">
    <circle cx="50" cy="36" r="26" fill="#D9232E" />
    <path d="M36 43 Q50 32 64 43 L60 51 Q50 44 40 51 Z" fill="#FFFFFF" />
    <circle cx="50" cy="27" r="6" fill="#FFFFFF" />
    <polygon points="50,10 52,15 57,15 53,18 55,23 50,20 45,23 47,18 43,15 48,15" fill="#F4C430" />
    <text x="50" y="74" textAnchor="middle" fill="#1E293B" fontSize="8" fontWeight="700">
      প্রধানমন্ত্রীর
    </text>
    <text x="50" y="85" textAnchor="middle" fill="#1E293B" fontSize="7.5" fontWeight="700">
      শিক্ষা সহায়তা ট্রাস্ট
    </text>
    <line x1="16" y1="90" x2="84" y2="90" stroke="#006A4E" strokeWidth="1.5" />
  </svg>
);

const CheckBox: React.FC<{ checked?: boolean }> = ({ checked }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '18px',
      height: '18px',
      border: '1px solid #0F172A',
      fontSize: '12px',
      fontWeight: 700,
      lineHeight: 1,
      verticalAlign: 'middle',
      backgroundColor: '#FFFFFF',
    }}
  >
    {checked ? '✓' : ''}
  </span>
);

const FieldBox: React.FC<{
  value?: string;
  placeholder?: string;
  bold?: boolean;
  mono?: boolean;
  height?: string;
  className?: string;
}> = ({ value, placeholder, bold, mono, height = '27px', className = '' }) => {
  const hasVal = Boolean(value && value.trim());
  return (
    <div
      className={`border border-slate-900 px-2 flex items-center text-[11px] ${
        mono ? 'font-mono' : ''
      } ${bold ? 'font-bold' : 'font-semibold'} ${className}`}
      style={{ minHeight: height }}
    >
      {hasVal ? (
        <span className="text-slate-950 truncate">{value}</span>
      ) : placeholder ? (
        <span className="text-slate-400 font-normal w-full text-center text-[10px]">
          {placeholder}
        </span>
      ) : null}
    </div>
  );
};

const PageFooter: React.FC<{
  pageBn: string;
  showSignatures?: boolean;
  studentSig?: string;
  guardianSig?: string;
}> = ({ pageBn, showSignatures = true, studentSig, guardianSig }) => (
  <div className="pt-2">
    {showSignatures && (
      <div className="flex items-end justify-between pb-3 text-[11px] font-bold text-slate-950">
        <div className="flex flex-col items-start">
          <div className="h-7 flex items-end mb-0.5">
            {guardianSig && <img src={guardianSig} alt="" className="max-h-7 object-contain" />}
          </div>
          <span>অভিভাবকের স্বাক্ষর/টিপসই</span>
        </div>
        <div className="flex flex-col items-end">
          <div className="h-7 flex items-end mb-0.5">
            {studentSig && <img src={studentSig} alt="" className="max-h-7 object-contain" />}
          </div>
          <span>আবেদনকারী শিক্ষার্থীর স্বাক্ষর</span>
        </div>
      </div>
    )}
    <div className="text-center text-[11px] font-bold text-slate-900">পৃষ্ঠা {pageBn} (৫)</div>
  </div>
);

const SurveyQuestionRow: React.FC<{
  q: SocioeconomicQuestionDef;
  selected?: string;
  ethnicGroupName?: string;
  compact?: boolean;
}> = ({ q, selected, ethnicGroupName, compact }) => {
  const renderOptions = () =>
    q.options.map((opt, idx) => {
      const isSelected = Boolean(selected && selected === opt.value);
      return (
        <React.Fragment key={opt.value}>
          {idx > 0 && '/'}
          <span
            className={
              isSelected
                ? 'font-bold underline decoration-2 decoration-[#005A43] text-[#004433] bg-[#EDF5F2] px-1 rounded-xs'
                : ''
            }
          >
            {isSelected ? `✓ ${opt.labelBn}` : opt.labelBn}
          </span>
        </React.Fragment>
      );
    });

  const noteText =
    q.id === 'q19' && ethnicGroupName?.trim()
      ? `(হ্যাঁ হলে ক্ষুদ্র নৃ-গোষ্ঠীর নাম ${ethnicGroupName.trim()})।`
      : q.noteBn;

  return (
    <p
      className={`text-slate-900 ${
        compact ? 'text-[10.3px] leading-[1.48] mb-[5px]' : 'text-[10.8px] leading-[1.55] mb-[7px]'
      }`}
    >
      <strong className="font-bold">{q.noBn}।</strong> {q.questionBn}{' '}
      {q.inlineParenOptions ? <>({renderOptions()})</> : renderOptions()}
      {noteText ? ` ${noteText}` : q.inlineParenOptions ? '।' : '।'}
    </p>
  );
};

export const UpobrittiSingleSheet: React.FC<{
  data: UpobrittiFormData;
  page: 1 | 2 | 3 | 4 | 5;
}> = ({ data, page }) => {
  const isGuardianFather = data.guardianRelation === 'পিতা';
  const isGuardianMother = data.guardianRelation === 'মাতা';
  const isGuardianOther = !isGuardianFather && !isGuardianMother;

  if (page === 1) {
    return (
      <div className="official-print-page" style={PAGE_STYLE}>
        <div>
          {/* Top Header Row: BD Seal | 5-line Official Title | PM Trust Logo */}
          <div className="flex items-start justify-between gap-2">
            <div className="w-[82px] flex justify-start pt-0.5">
              <BdGovtEmblem />
            </div>
            <div className="flex-1 text-center leading-snug">
              <p className="text-[13.5px] font-bold text-slate-950">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</p>
              <p className="text-[13px] font-bold text-slate-950">
                প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট
              </p>
              <p className="text-[12px] font-bold text-slate-900">সমন্বিত উপবৃত্তি কর্মসূচি</p>
              <p className="text-[10.5px] text-slate-800">বাড়ি-৪৪, সড়ক-১২/এ, ধানমন্ডি, ঢাকা</p>
              <div className="inline-block mt-1.5 border-b-2 border-slate-900 pb-0.5 px-4">
                <h1 className="text-[15px] font-bold text-slate-950">উপবৃত্তির আবেদন ফরম</h1>
              </div>
            </div>
            <div className="w-[96px] flex flex-col items-end">
              <PmTrustEmblem />
            </div>
          </div>

          {/* Session + Photo Box Row */}
          <div className="flex items-end justify-between mt-1 mb-2">
            <div className="flex items-baseline gap-2 pb-4 text-[11.5px] font-semibold">
              <span>ভর্তির শিক্ষাবর্ষ/সেশন:</span>
              <span className="inline-block min-w-[190px] border-b border-dotted border-slate-700 text-center font-bold px-2">
                {data.academicYear || ''}
              </span>
            </div>
            <div className="w-[96px] h-[110px] border border-slate-900 bg-white flex items-center justify-center overflow-hidden shrink-0">
              {data.studentPhotoDataUrl ? (
                <img
                  src={data.studentPhotoDataUrl}
                  alt="আবেদনকারী শিক্ষার্থীর ছবি"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[10px] text-slate-500 text-center leading-snug px-2">
                  আবেদনকারী
                  <br />
                  শিক্ষার্থীর ছবি
                </span>
              )}
            </div>
          </div>

          {/* Section: শিক্ষার্থীর ব্যক্তিগত তথ্য */}
          <div className="text-center -mt-4 mb-3">
            <span className="inline-block text-[13px] font-bold text-slate-950 border-b border-slate-900 pb-0.5">
              শিক্ষার্থীর ব্যক্তিগত তথ্য
            </span>
          </div>

          <div className="space-y-2 text-[11px]">
            {/* Board Reg No */}
            <div className="grid grid-cols-[185px_1fr] items-center gap-2">
              <span className="font-semibold">শিক্ষার্থীর বোর্ড রেজিস্ট্রেশন নম্বর:</span>
              <FieldBox value={data.boardRegNo} mono />
            </div>

            {/* Current Class */}
            <div className="grid grid-cols-[140px_190px_1fr] items-center gap-2">
              <span className="font-semibold">শিক্ষার্থীর বর্তমান শ্রেণি:</span>
              <FieldBox value={data.currentClass} />
              <div />
            </div>

            {/* BRN + DOB */}
            <div className="grid grid-cols-[95px_1fr_75px_195px] items-center gap-2">
              <span className="font-semibold leading-tight">শিক্ষার্থীর জন্ম সনদ নম্বর:</span>
              <FieldBox value={data.birthRegNo} placeholder="(১৭ ডিজিট)" mono />
              <span className="font-semibold leading-tight">শিক্ষার্থীর জন্ম তারিখ:</span>
              <FieldBox value={data.dateOfBirth} mono />
            </div>

            {/* Name Bn + En */}
            <div className="grid grid-cols-[80px_1fr_80px_1fr] items-center gap-2">
              <span className="font-semibold leading-tight">শিক্ষার্থীর নাম (বাংলা):</span>
              <FieldBox value={data.studentNameBn} />
              <span className="font-semibold leading-tight">শিক্ষার্থীর নাম (ইংরেজি):</span>
              <FieldBox value={data.studentNameEn} />
            </div>

            {/* Gender */}
            <div className="pt-0.5 space-y-1">
              <div className="font-bold">শিক্ষার্থীর জেন্ডার (টিক চিহ্ন দিন):</div>
              <div className="flex flex-wrap items-center gap-4 text-[11px]">
                <span className="inline-flex items-center gap-2">
                  <span>ছেলে</span>
                  <CheckBox checked={data.gender === 'male'} />
                </span>
                <span className="inline-flex items-center gap-2">
                  <span>মেয়ে</span>
                  <CheckBox checked={data.gender === 'female'} />
                </span>
                <span className="inline-flex items-center gap-2">
                  <span>তৃতীয় লিঙ্গ</span>
                  <CheckBox checked={data.gender === 'other'} />
                  <span className="text-[10px] text-slate-700">
                    (তৃতীয় লিঙ্গ হলে প্রমাণপত্র সংযুক্ত করতে হবে)
                  </span>
                </span>
              </div>
            </div>

            {/* Birthplace + Nationality */}
            <div className="grid grid-cols-[100px_1fr_98px_210px] items-center gap-2">
              <span className="font-semibold">শিক্ষার্থীর জন্মস্থান:</span>
              <FieldBox value={data.birthPlace} />
              <span className="font-semibold">শিক্ষার্থীর জাতীয়তা:</span>
              <FieldBox value={data.nationality || 'বাংলাদেশী'} bold />
            </div>

            {/* Religion + Profession */}
            <div className="grid grid-cols-[85px_1fr_45px_268px] items-center gap-2">
              <span className="font-semibold">শিক্ষার্থীর ধর্ম:</span>
              <FieldBox value={data.religion} />
              <span className="font-semibold">পেশা:</span>
              <FieldBox value={data.studentProfession || 'শিক্ষার্থী'} bold />
            </div>
          </div>

          {/* Section: পিতার তথ্য */}
          <div className="mt-3.5 space-y-2 text-[11px]">
            <div className="font-bold text-[11.5px]">পিতার তথ্য:</div>
            <div className="grid grid-cols-[90px_1fr_70px_200px] items-center gap-2">
              <span className="font-semibold">পিতার এনআইডি:</span>
              <FieldBox value={data.fatherNid} placeholder="(১০ অথবা ১৭ ডিজিট)" mono />
              <span className="font-semibold leading-tight">পিতার জন্ম তারিখ:</span>
              <FieldBox value={data.fatherDob} mono />
            </div>
            <div className="grid grid-cols-[75px_1fr_75px_1fr] items-center gap-2">
              <span className="font-semibold leading-tight">পিতার নাম (বাংলা):</span>
              <FieldBox value={data.fatherNameBn} />
              <span className="font-semibold leading-tight">পিতার নাম (ইংরেজি):</span>
              <FieldBox value={data.fatherNameEn} />
            </div>
          </div>

          {/* Section: মাতার তথ্য */}
          <div className="mt-3.5 space-y-2 text-[11px]">
            <div className="font-bold text-[11.5px]">মাতার তথ্য:</div>
            <div className="grid grid-cols-[90px_1fr_70px_200px] items-center gap-2">
              <span className="font-semibold">মাতার এনআইডি:</span>
              <FieldBox value={data.motherNid} placeholder="(১০ অথবা ১৭ ডিজিট)" mono />
              <span className="font-semibold leading-tight">মাতার জন্ম তারিখ:</span>
              <FieldBox value={data.motherDob} mono />
            </div>
            <div className="grid grid-cols-[75px_1fr_75px_1fr] items-center gap-2">
              <span className="font-semibold leading-tight">মাতার নাম (বাংলা):</span>
              <FieldBox value={data.motherNameBn} />
              <span className="font-semibold leading-tight">মাতার নাম (ইংরেজি):</span>
              <FieldBox value={data.motherNameEn} />
            </div>
          </div>

          {/* Section: অভিভাবকের তথ্য */}
          <div className="mt-3.5 space-y-1.5 text-[11px]">
            <div>
              <span className="font-bold text-[11.5px] border-b border-slate-900">
                অভিভাবকের তথ্য:
              </span>
            </div>
            <div className="font-semibold">শিক্ষার্থীর অভিভাবক কে (টিক চিহ্ন দিন):</div>
            <div className="flex items-center gap-8 pt-0.5">
              <span className="inline-flex items-center gap-2.5">
                <span>পিতা</span>
                <CheckBox checked={isGuardianFather} />
              </span>
              <span className="inline-flex items-center gap-2.5">
                <span>মাতা</span>
                <CheckBox checked={isGuardianMother} />
              </span>
              <span className="inline-flex items-center gap-2.5">
                <span>অন্যান্য অভিভাবক</span>
                <CheckBox checked={isGuardianOther} />
              </span>
            </div>
            <p className="text-[10px] leading-snug text-slate-800 pt-0.5">
              (অন্যান্য অভিভাবক বলতে কেবল মাত্র পিতা ও মাতার মৃত্যুজনিত কারণে আপন
              ভাই/বোন/দাদা/দাদী/নানা/নানী-কে বুঝাবে এবং সে ক্ষেত্রে শিক্ষার্থীর নিজ নামীয় স্কুল
              ব্যাংকিং হিসাব খুলতে হবে)।
            </p>
          </div>
        </div>

        <PageFooter
          pageBn="১"
          studentSig={data.studentSignatureDataUrl}
          guardianSig={data.guardianSignatureDataUrl}
        />
      </div>
    );
  }

  if (page === 2) {
    const isBank = data.paymentMode === 'bank';
    const isAgent = data.paymentMode === 'agent';
    const isMfs = data.paymentMode === 'mfs';

    return (
      <div className="official-print-page" style={PAGE_STYLE}>
        <div className="space-y-3.5 text-[11px]">
          <p className="font-bold text-[11.5px]">
            উপবৃত্তির অর্থ প্রাপ্তির জন্য অভিভাবক হিসাবে যাকে নির্বাচিত করা হয়েছে তার তথ্য নিম্নে
            প্রদান করুন
          </p>

          {/* 4-Row Guardian Table */}
          <table className="w-full border-collapse border border-slate-900 text-[11px]">
            <tbody>
              <tr>
                <td className="border border-slate-900 px-2.5 py-2 w-[25%] font-semibold leading-tight">
                  অভিভাবকের এনআইডি:
                  <div className="text-[9.5px] font-normal">(১০ অথবা ১৭ ডিজিট)</div>
                </td>
                <td className="border border-slate-900 px-2.5 py-2 w-[33%] font-mono font-semibold">
                  {data.guardianNid || ''}
                </td>
                <td className="border border-slate-900 px-2.5 py-2 w-[14%] font-semibold">
                  জন্ম তারিখ:
                </td>
                <td className="border border-slate-900 px-2.5 py-2 w-[28%] font-mono font-semibold">
                  {data.guardianDob || ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-900 px-2.5 py-2 font-semibold">নাম (বাংলা):</td>
                <td colSpan={3} className="border border-slate-900 px-2.5 py-2 font-semibold">
                  {data.guardianNameBn || ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                  নাম (ইংরেজি):
                </td>
                <td colSpan={3} className="border border-slate-900 px-2.5 py-2 font-semibold">
                  {data.guardianNameEn || ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-900 px-2.5 py-2 font-semibold">মোবাইল নম্বর</td>
                <td className="border border-slate-900 px-2.5 py-2 font-mono font-semibold">
                  {data.guardianMobile || ''}
                </td>
                <td className="border border-slate-900 px-2.5 py-2 font-semibold">পেশা:</td>
                <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                  {data.guardianProfession || ''}
                </td>
              </tr>
            </tbody>
          </table>

          {/* পেমেন্ট সংক্রান্ত তথ্য */}
          <div className="space-y-2 pt-1">
            <div className="font-bold text-[12px]">পেমেন্ট সংক্রান্ত তথ্য:</div>
            <div className="space-y-1.5">
              <div className="font-semibold">
                শিক্ষার্থী নিম্নোক্ত কোন্ হিসাবধারীর নামে উপবৃত্তির অর্থ পেতে ইচ্ছুক (টিক চিহ্ন
                দিন):
              </div>
              <div className="flex flex-wrap items-center gap-8">
                <span className="inline-flex items-center gap-2.5">
                  <span>পিতার নামীয় হিসাব</span>
                  <CheckBox checked={data.accountOwnerType === 'father'} />
                </span>
                <span className="inline-flex items-center gap-2.5">
                  <span>মাতার নামীয় হিসাব</span>
                  <CheckBox checked={data.accountOwnerType === 'mother'} />
                </span>
                <span className="inline-flex items-center gap-2.5">
                  <span>নিজ নামীয় স্কুল ব্যাংকিং হিসাব</span>
                  <CheckBox checked={data.accountOwnerType === 'self'} />
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-semibold">
                শিক্ষার্থী নিম্নোক্ত কোন্ আর্থিক সেবার মাধ্যমে উপবৃত্তির অর্থ পেতে ইচ্ছুক (টিক চিহ্ন
                দিন):
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <span className="inline-flex items-center gap-2">
                  <span>ব্যাংক একাউন্ট/স্কুল ব্যাংকিং একাউন্ট</span>
                  <CheckBox checked={isBank} />
                </span>
                <span className="inline-flex items-center gap-2">
                  <span>এজেন্ট ব্যাংকিং একাউন্ট</span>
                  <CheckBox checked={isAgent} />
                </span>
                <span className="inline-flex items-center gap-2">
                  <span>মোবাইল ব্যাংকিং একাউন্ট</span>
                  <CheckBox checked={isMfs} />
                </span>
              </div>
            </div>
          </div>

          {/* Table 1: Online Bank Account */}
          <div className="space-y-1">
            <div className="font-bold">অনলাইন ব্যাংক একাউন্ট (জেনারেল ব্যাংকিং/স্কুল ব্যাংকিং):</div>
            <table className="w-full border-collapse border border-slate-900 text-[11px]">
              <tbody>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 w-[45%] font-semibold">
                    ব্যাংকের নাম:
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isBank ? data.bankName : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">শাখার নাম:</td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isBank
                      ? [data.branchName, data.routingNumber ? `(রাউটিং: ${data.routingNumber})` : '']
                          .filter(Boolean)
                          .join(' ')
                      : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    একাউন্টধারীর নাম:
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isBank ? data.accountHolderNameEn : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    ব্যাংক একাউন্ট নম্বর (১৩ থেকে ১৭ সংখ্যা):
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-mono font-semibold">
                    {isBank ? data.accountNumber : ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Table 2: Agent Banking Account */}
          <div className="space-y-1">
            <div className="font-bold">অথবা</div>
            <div className="font-bold">এজেন্ট ব্যাংকিং একাউন্ট,</div>
            <table className="w-full border-collapse border border-slate-900 text-[11px]">
              <tbody>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 w-[45%] font-semibold">
                    ব্যাংকের নাম:
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isAgent ? data.bankName : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    শাখার নাম (স্ব স্ব ব্যাংকের এজেন্ট ব্যাংকিং):
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isAgent
                      ? [data.branchName, data.routingNumber ? `(রাউটিং: ${data.routingNumber})` : '']
                          .filter(Boolean)
                          .join(' ')
                      : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    একাউন্টধারীর নাম:
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isAgent ? data.accountHolderNameEn : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    এজেন্ট ব্যাংকিং একাউন্ট নম্বর (১৩ থেকে ১৭ সংখ্যা):
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-mono font-semibold">
                    {isAgent ? data.accountNumber : ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Table 3: Mobile Banking Account */}
          <div className="space-y-1">
            <div className="font-bold">অথবা</div>
            <div className="font-bold">মোবাইল ব্যাংকিং একাউন্ট,</div>
            <table className="w-full border-collapse border border-slate-900 text-[11px]">
              <tbody>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 w-[45%] font-semibold">
                    মোবাইল ব্যাংকিং এর নাম:
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isMfs ? data.mfsProvider : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold leading-snug">
                    মোবাইল ব্যাংকিং একাউন্ট নম্বর (১১ সংখ্যা):
                    <div className="text-[9.5px] font-normal">
                      (অভিভাবকের এনআইডি দিয়ে একাউন্ট খুলতে হবে)
                    </div>
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-mono font-semibold">
                    {isMfs ? data.accountNumber : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    একাউন্টধারীর নাম:
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold">
                    {isMfs ? data.accountHolderNameEn : ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <PageFooter
          pageBn="২"
          studentSig={data.studentSignatureDataUrl}
          guardianSig={data.guardianSignatureDataUrl}
        />
      </div>
    );
  }

  if (page === 3) {
    const perm = data.permanentAddress;
    const pres = data.presentSameAsPermanent ? data.permanentAddress : data.presentAddress;
    const page3Qs = SOCIOECONOMIC_QUESTIONS.filter((q) => q.page === 3);

    return (
      <div className="official-print-page" style={PAGE_STYLE}>
        <div className="space-y-2.5 text-[11px]">
          {/* Permanent Address */}
          <div className="space-y-1">
            <div className="font-bold">শিক্ষার্থীর স্থায়ী ঠিকানা:</div>
            <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
              <tbody>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 w-[18%] font-semibold">
                    বিভাগ
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[29%] font-semibold">
                    {perm.division || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[23%] font-semibold leading-tight">
                    ইউনিয়ন/ পৌরসভা/ সিটি কর্পোরেশন
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[30%] font-semibold">
                    {perm.unionMunicipality || ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">জেলা</td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {perm.district || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">ওয়ার্ড নং</td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {perm.ward || ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    উপজেলা/থানা
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {perm.upazilaThana || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    গ্রাম/বাসার নম্বর
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {[perm.villageRoad, perm.houseHolding].filter(Boolean).join(', ')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Present Address */}
          <div className="space-y-1">
            <div className="font-bold">শিক্ষার্থীর বর্তমান ঠিকানা:</div>
            <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
              <tbody>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 w-[18%] font-semibold">
                    বিভাগ
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[29%] font-semibold">
                    {pres.division || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[23%] font-semibold leading-tight">
                    ইউনিয়ন/ পৌরসভা/ সিটি কর্পোরেশন
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[30%] font-semibold">
                    {pres.unionMunicipality || ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">জেলা</td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {pres.district || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">ওয়ার্ড নং</td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {pres.ward || ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    উপজেলা/থানা
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {pres.upazilaThana || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    গ্রাম/বাসার নম্বর
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {[pres.villageRoad, pres.houseHolding].filter(Boolean).join(', ')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Current Educational Information */}
          <div className="space-y-1">
            <div className="font-bold">শিক্ষার্থীর বর্তমান শিক্ষাগত তথ্য:</div>
            <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
              <tbody>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 w-[18%] font-semibold">
                    বিভাগ
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[29%] font-semibold">
                    {data.schoolDivision || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[23%] font-semibold">
                    গ্রুপ/বিভাগ
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 w-[30%] font-semibold">
                    {data.academicGroup || ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">জেলা</td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {data.schoolDistrict || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">শাখা</td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {data.section || ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    উপজেলা/থানা
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">
                    {data.schoolUpazila || ''}
                  </td>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold">শ্রেণি রোল</td>
                  <td className="border border-slate-900 px-2 py-1.5 font-mono font-semibold">
                    {data.classRoll || ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1.5 font-semibold leading-tight">
                    বর্তমান শিক্ষা প্রতিষ্ঠানের নাম
                  </td>
                  <td colSpan={3} className="border border-slate-900 px-2 py-1.5 font-bold">
                    {data.schoolNameBn}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Socioeconomic Survey Questions 01–10 */}
          <div className="pt-1">
            <div className="text-center font-bold text-[12px] mb-2">
              “আবেদনকারীর পরিবারের আর্থিক অবস্থা সংক্রান্ত তথ্য”
            </div>
            <div>
              {page3Qs.map((q) => (
                <SurveyQuestionRow key={q.id} q={q} selected={data.survey[q.id]} />
              ))}
            </div>
          </div>
        </div>

        <PageFooter
          pageBn="৩"
          studentSig={data.studentSignatureDataUrl}
          guardianSig={data.guardianSignatureDataUrl}
        />
      </div>
    );
  }

  if (page === 4) {
    const page4Qs = SOCIOECONOMIC_QUESTIONS.filter((q) => q.page === 4);
    const isEligible =
      data.officeRecommendation === 'সুপারিশ যোগ্য' || data.officeRecommendation === 'সুপারিশকৃত';
    const isIneligible = data.officeRecommendation === 'সুপারিশের অযোগ্য';

    return (
      <div className="official-print-page" style={PAGE_STYLE}>
        <div>
          {/* Questions 11–30 */}
          <div>
            {page4Qs.map((q) => (
              <SurveyQuestionRow
                key={q.id}
                q={q}
                selected={data.survey[q.id]}
                ethnicGroupName={data.ethnicGroupName}
                compact
              />
            ))}
          </div>
        </div>

        {/* Bottom Block: Signatures + School Name/EIIN + Selection Committee Recommendation */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-end justify-between text-[11px] font-bold text-slate-950">
            <div className="flex flex-col items-start">
              <div className="h-6 flex items-end">
                {data.guardianSignatureDataUrl && (
                  <img
                    src={data.guardianSignatureDataUrl}
                    alt=""
                    className="max-h-6 object-contain"
                  />
                )}
              </div>
              <span>অভিভাবকের স্বাক্ষর/টিপসই</span>
            </div>
            <div className="flex flex-col items-end">
              <div className="h-6 flex items-end">
                {data.studentSignatureDataUrl && (
                  <img
                    src={data.studentSignatureDataUrl}
                    alt=""
                    className="max-h-6 object-contain"
                  />
                )}
              </div>
              <span>আবেদনকারী শিক্ষার্থীর স্বাক্ষর</span>
            </div>
          </div>

          {/* School Name & EIIN Table */}
          <table className="w-full border-collapse border border-slate-900 text-[11px]">
            <tbody>
              <tr>
                <td className="border border-slate-900 px-2.5 py-1.5 w-[24%] font-semibold">
                  শিক্ষা প্রতিষ্ঠানের নাম:
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 font-bold">
                  {data.schoolNameBn}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-900 px-2.5 py-1.5 font-semibold">EIIN নম্বর:</td>
                <td className="border border-slate-900 px-2.5 py-1.5 font-mono font-bold">
                  {data.schoolEiin || ''}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Committee Recommendation */}
          {data.includeOfficeSection && (
            <div className="space-y-2 text-[11px]">
              <div className="font-bold">
                শিক্ষা প্রতিষ্ঠান পর্যায়ে আবেদনপত্র যাচাই বাছাই কমিটির সুপারিশ ও স্বাক্ষর:
              </div>
              <div className="pl-3 space-y-1.5">
                <div className="grid grid-cols-[270px_28px_1fr] items-center gap-2">
                  <span className="font-semibold">ক) HSP-MIS এ এন্ট্রির জন্য সুপারিশ যোগ্য</span>
                  <CheckBox checked={isEligible} />
                  <span className="text-[10px]">টিক চিহ্ন দিন</span>
                </div>
                <div className="grid grid-cols-[270px_28px_1fr] items-center gap-2">
                  <span className="font-semibold">খ) HSP-MIS এ এন্ট্রির জন্য সুপারিশের অযোগ্য</span>
                  <CheckBox checked={isIneligible} />
                  <span className="text-[10px]">টিক চিহ্ন দিন</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-9 text-center text-[10px] leading-snug">
                <div>
                  <div className="font-bold">সভাপতি (শিক্ষা প্রতিষ্ঠান প্রধান)</div>
                  <div className="text-slate-700">আবেদনপত্র যাচাই বাছাই কমিটি</div>
                </div>
                <div>
                  <div className="font-bold">সদস্য (অভিভাবক/ শিক্ষক প্রতিনিধি)</div>
                  <div className="text-slate-700">আবেদনপত্র যাচাই বাছাই কমিটি</div>
                </div>
                <div>
                  <div className="font-bold">সদস্য সচিব (শ্রেণি শিক্ষক)</div>
                  <div className="text-slate-700">
                    {data.classTeacherName?.trim()
                      ? `${data.classTeacherName} • আবেদনপত্র যাচাই বাছাই কমিটি`
                      : 'আবেদনপত্র যাচাই বাছাই কমিটি'}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="text-center text-[11px] font-bold text-slate-900 pt-1">পৃষ্ঠা ৪ (৫)</div>
        </div>
      </div>
    );
  }

  // Page 5: Exact Mandatory Instructions & Bordered Warning Box from reference PDF 2
  return (
    <div className="official-print-page" style={PAGE_STYLE}>
      <div className="pt-4">
        <div className="text-center mb-8">
          <h2 className="inline-block text-[15px] font-bold text-slate-950 border-b-2 border-slate-900 pb-1">
            উপবৃত্তির অর্থ প্রাপ্তির লক্ষ্যে নিম্নবর্ণিত নির্দেশনাবলী আবশ্যিকভাবে অনুসরণ করতে হবে
          </h2>
        </div>

        <div className="space-y-6 text-[13px] leading-[1.85] text-slate-900 px-2">
          <div className="flex items-start gap-3">
            <span className="font-bold shrink-0">১।</span>
            <p>
              জেনারেল ব্যাংকিং এর ক্ষেত্রে পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর
              নামে একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে অভিভাবকের নাম দিতে হবে। স্কুল
              ব্যাংকিং একাউন্ট এর ক্ষেত্রে শিক্ষার্থীর নামে একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম
              হিসাবে শিক্ষার্থীর নিজের নাম দিতে হবে।
            </p>
          </div>

          <div className="flex items-start gap-3">
            <span className="font-bold shrink-0">২।</span>
            <p>
              পিতা ও মাতা কেউ জীবিত না থাকলে অন্যান্য অভিভাবক হিসাবে আপন
              ভাই/বোন/দাদা/দাদী/নানা/নানী-কে নির্বাচন করলে শিক্ষার্থীর নিজ নামীয় একাউন্ট হিসাবে
              অনলাইন স্কুল ব্যাংকিং একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম হিসাবে শিক্ষার্থীর নিজের
              নাম দিতে হবে।
            </p>
          </div>

          <div className="flex items-start gap-3">
            <span className="font-bold shrink-0">৩।</span>
            <p>
              এজেন্ট ব্যাংকিং এর ক্ষেত্রে শিক্ষার্থীর নামে একাউন্ট খুললে একাউন্টধারীর নাম হিসাবে
              শিক্ষার্থীর নাম লিখতে হবে অথবা পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে
              তাঁর নামে একাউন্ট খুললে পিতা/মাতার নাম একাউন্টধারীর নাম হিসাবে লিখতে হবে।
            </p>
          </div>

          <div className="flex items-start gap-3">
            <span className="font-bold shrink-0">৪।</span>
            <p>
              মোবাইল ব্যাংকিং এর ক্ষেত্রে পিতা/মাতার মধ্যে যাকে অভিভাবক হিসাবে নির্বাচন করা হবে তাঁর
              এনআইডি দিয়ে সংশ্লিষ্ট সিম রেজিস্ট্রেশন এবং একাউন্ট খুলতে হবে এবং একাউন্টধারীর নাম
              হিসাবে পিতা/মাতার নাম লিখতে হবে।
            </p>
          </div>

          <div className="flex items-start gap-3">
            <span className="font-bold shrink-0">৫।</span>
            <p>
              “৯ম শ্রেণিতে বিশেষ ক্ষেত্রে” বলতে সমন্বিত উপবৃত্তি কর্মসূচির আওতাবহির্ভূত প্রতিষ্ঠান
              থেকে ৮ম শ্রেণি উত্তীর্ণ হয়ে ৯ম শ্রেণিতে ভর্তি হওয়া শিক্ষার্থী অথবা ৬ষ্ঠ শ্রেণিতে এন্ট্রি
              না হওয়া শিক্ষার্থী কিংবা ৬ষ্ঠ শ্রেণিতে এন্ট্রি করা সত্ত্বেও উপবৃত্তির জন্য নির্বাচিত না
              হওয়া শিক্ষার্থী যারা ৮ম শ্রেণি উত্তীর্ণ হয়ে ৯ম শ্রেণিতে ভর্তি হয়েছে তাদের বোঝাবে।
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Warning Box + Page Number */}
      <div className="space-y-8 pb-2">
        <div className="mx-4 border-[1.5px] border-slate-900 px-5 py-4 text-center text-[13px] font-bold text-slate-950">
          উপবৃত্তির জন্য শিক্ষার্থীর তথ্য HSP-MIS এ এন্ট্রি/আবেদন করলেই উপবৃত্তি প্রাপ্তির নিশ্চয়তা
          প্রদান করে না
        </div>
        <div className="text-center text-[11px] font-bold text-slate-900">পৃষ্ঠা ৫ (৫)</div>
      </div>
    </div>
  );
};

export const UpobrittiPrintSheets = React.forwardRef<HTMLDivElement, { data: UpobrittiFormData }>(
  ({ data }, ref) => (
    <div ref={ref} className="official-print-sheets" aria-hidden="true">
      {([1, 2, 3, 4, 5] as const).map((p) => (
        <UpobrittiSingleSheet key={p} data={data} page={p} />
      ))}
    </div>
  )
);

UpobrittiPrintSheets.displayName = 'UpobrittiPrintSheets';
