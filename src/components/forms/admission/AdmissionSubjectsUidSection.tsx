/**
 * Step 7 (Fees, 40 NCTB Subject Checkboxes with Conflict Detection, Attachments & Verification)
 * & Step 8 (BANBEIS UID Supplementary Form + Page 5 Admit Card)
 */

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { AdmissionFormData } from '../../../data/admissionFormSchema';
import {
  ADMISSION_SUBJECT_CATALOG,
  PAGE3_CHECKBOX_INVENTORY_COUNTS,
  resolveSubjectsWithOverrides,
} from '../../../data/admissionSubjectRules';
import { SignatureInput } from '../SignatureInput';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#005A43] focus:ring-2 focus:ring-[#005A43]/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-900 mb-1';

interface AdmissionSubjectsSectionProps {
  data: AdmissionFormData;
  locale: 'bn' | 'en';
  onUpdate: (patch: Partial<AdmissionFormData>) => void;
}

export const AdmissionFeesSubjectsSection: React.FC<AdmissionSubjectsSectionProps> = ({
  data,
  locale,
  onUpdate,
}) => {
  const isBn = locale === 'bn';
  const resolved = resolveSubjectsWithOverrides(
    data.targetGrade,
    data.academicGroup,
    data.religion,
    data.subjectOverrides
  );

  const toggleSubject = (subjectId: string) => {
    const currentlyChecked = resolved.effectiveIds.has(subjectId);
    const inPreset = resolved.presetIds.has(subjectId);
    const nextOverrides = { ...data.subjectOverrides };

    if (!currentlyChecked === inPreset) {
      delete nextOverrides[subjectId];
    } else {
      nextOverrides[subjectId] = !currentlyChecked;
    }
    onUpdate({ subjectOverrides: nextOverrides });
  };

  const resetSubjects = () => {
    onUpdate({ subjectOverrides: {} });
  };

  const sections: {
    key: 'compulsory' | 'religion' | 'science' | 'humanities' | 'business' | 'optional';
    titleBn: string;
    titleEn: string;
  }[] = [
    { key: 'compulsory', titleBn: 'আবশ্যিক বিষয়সমূহ', titleEn: 'Compulsory Subjects' },
    { key: 'religion', titleBn: 'ধর্ম ও নৈতিক শিক্ষা', titleEn: 'Religion & Moral Education' },
    { key: 'science', titleBn: 'বিজ্ঞান বিভাগ (৯ম–১০ম)', titleEn: 'Science Group (9–10)' },
    { key: 'humanities', titleBn: 'মানবিক বিভাগ (৯ম–১০ম)', titleEn: 'Humanities Group (9–10)' },
    { key: 'business', titleBn: 'ব্যবসায় শিক্ষা বিভাগ (৯ম–১০ম)', titleEn: 'Business Studies (9–10)' },
    { key: 'optional', titleBn: '৪র্থ / ঐচ্ছিক বিষয়সমূহ', titleEn: '4th / Optional Subjects' },
  ];

  const attachmentDefs: { key: keyof AdmissionFormData['attachments']; bn: string; en: string }[] = [
    { key: 'birthCertCopy', bn: 'অনলাইন জন্ম নিবন্ধন সনদের ফটোকপি', en: 'Online Birth Registration copy' },
    { key: 'fatherNidCopy', bn: 'পিতার জাতীয় পরিচয়পত্রের ফটোকপি', en: "Father's NID copy" },
    { key: 'motherNidCopy', bn: 'মাতার জাতীয় পরিচয়পত্রের ফটোকপি', en: "Mother's NID copy" },
    { key: 'prevMarksheet', bn: 'পূর্ববর্তী শ্রেণির মূল নম্বরপত্র / প্রত্যয়নপত্র', en: 'Previous marksheet / testimonial' },
    { key: 'transferCert', bn: 'ছাড়পত্র (TC) — প্রযোজ্য ক্ষেত্রে', en: 'Transfer Certificate (if applicable)' },
    { key: 'passportPhotos', bn: 'সদ্য তোলা পাসপোর্ট সাইজ রঙিন ছবি (২ কপি)', en: 'Recent passport color photos (2 copies)' },
    { key: 'stipendBankCopy', bn: 'উপবৃত্তির ব্যাংক/MFS হিসাবের প্রমাণপত্র', en: 'Stipend bank/MFS proof' },
    { key: 'quotaDoc', bn: 'কোটা বা প্রতিবন্ধী সনদ (প্রযোজ্য হলে)', en: 'Quota / Disability certificate' },
  ];

  return (
    <div className="space-y-6">
      {/* Fees */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2.5">
          {isBn ? 'ভর্তি ও সেশন ফি বিবরণ' : 'Admission & Session Fee Details'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="fee-adm" className={LABEL_CLASS}>
              {isBn ? 'ভর্তি ফরম / ভর্তি ফি (টাকা)' : 'Admission Fee (BDT)'}
            </label>
            <input
              id="fee-adm"
              type="text"
              value={data.admissionFee}
              onChange={(e) => onUpdate({ admissionFee: e.target.value })}
              className={INPUT_CLASS}
              placeholder="৫০০"
            />
          </div>
          <div>
            <label htmlFor="fee-session" className={LABEL_CLASS}>
              {isBn ? 'সেশন চার্জ (টাকা)' : 'Session Charge (BDT)'}
            </label>
            <input
              id="fee-session"
              type="text"
              value={data.sessionFee}
              onChange={(e) => onUpdate({ sessionFee: e.target.value })}
              className={INPUT_CLASS}
              placeholder="১,২০০"
            />
          </div>
          <div>
            <label htmlFor="fee-tuition" className={LABEL_CLASS}>
              {isBn ? 'মাসিক বেতন (টাকা)' : 'Tuition Fee (BDT)'}
            </label>
            <input
              id="fee-tuition"
              type="text"
              value={data.tuitionFee}
              onChange={(e) => onUpdate({ tuitionFee: e.target.value })}
              className={INPUT_CLASS}
              placeholder="১৫০"
            />
          </div>
          <div>
            <label htmlFor="fee-receipt" className={LABEL_CLASS}>
              {isBn ? 'রশিদ নম্বর (অফিস পূরণ করবে)' : 'Receipt No. (Office)'}
            </label>
            <input
              id="fee-receipt"
              type="text"
              value={data.receiptNo}
              onChange={(e) => onUpdate({ receiptNo: e.target.value })}
              className={`${INPUT_CLASS} font-mono`}
              placeholder="RCP-2026-001"
            />
          </div>
        </div>
      </div>

      {/* 40 NCTB Subjects */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {isBn
                ? `এনসিটিবি বিষয় তালিকা (${PAGE3_CHECKBOX_INVENTORY_COUNTS.totalSubjects}টি বিষয় — নির্বাচিত: ${resolved.effectiveIds.size})`
                : `NCTB Subject Selection (${PAGE3_CHECKBOX_INVENTORY_COUNTS.totalSubjects} subjects — Selected: ${resolved.effectiveIds.size})`}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'শ্রেণি, বিভাগ ও ধর্ম অনুযায়ী স্বয়ংক্রিয়ভাবে নির্ধারিত হয়েছে; প্রয়োজনে ম্যানুয়ালি পরিবর্তন করতে পারবেন।'
                : 'Auto-populated by grade, group & religion; toggle any subject to override.'}
            </p>
          </div>
          {resolved.overrideConflictCount > 0 && (
            <button
              type="button"
              onClick={resetSubjects}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-md hover:bg-amber-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {isBn
                  ? `ম্যানুয়াল পরিবর্তন (${resolved.overrideConflictCount}) রিসেট করুন`
                  : `Reset Overrides (${resolved.overrideConflictCount})`}
              </span>
            </button>
          )}
        </div>

        {resolved.overrideConflictCount > 0 && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              {isBn
                ? `আপনি এনসিটিবি ডিফল্ট থেকে ${resolved.overrideConflictCount}টি বিষয় পরিবর্তন করেছেন। প্রিন্ট করার আগে বিভাগ ও শ্রেণি অনুযায়ী বিষয়গুলো যাচাই করে নিন।`
                : `You have overridden ${resolved.overrideConflictCount} subject(s) from the NCTB default preset. Verify before printing.`}
            </span>
          </div>
        )}

        <div className="space-y-4">
          {sections.map((sec) => {
            const items = ADMISSION_SUBJECT_CATALOG.filter((s) => s.section === sec.key);
            return (
              <div key={sec.key} className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  {isBn ? sec.titleBn : sec.titleEn}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {items.map((subj) => {
                    const checked = resolved.effectiveIds.has(subj.id);
                    const overridden = Object.prototype.hasOwnProperty.call(
                      data.subjectOverrides,
                      subj.id
                    );
                    return (
                      <label
                        key={subj.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#EDF5F2] border-[#005A43] text-slate-900 font-medium'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSubject(subj.id)}
                          className="w-4 h-4 accent-[#005A43] shrink-0"
                        />
                        <span className="truncate">
                          <span className="font-mono text-[11px] text-slate-500 mr-1">
                            [{subj.code}]
                          </span>
                          {isBn ? subj.labelBn : subj.labelEn}
                        </span>
                        {overridden && (
                          <span className="ml-auto text-[10px] font-bold text-amber-700">*</span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Attachments & Signatures */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2.5">
          {isBn ? 'সংযুক্ত কাগজপত্র ও স্বাক্ষর' : 'Attachments & Signatures'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {attachmentDefs.map((att) => (
            <label
              key={att.key}
              className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-xs text-slate-800 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={data.attachments[att.key]}
                onChange={(e) =>
                  onUpdate({
                    attachments: {
                      ...data.attachments,
                      [att.key]: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#005A43]"
              />
              <span>{isBn ? att.bn : att.en}</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <SignatureInput
            label={isBn ? 'শিক্ষার্থীর স্বাক্ষর (ঐচ্ছিক)' : 'Student Signature (Optional)'}
            value={data.studentSignatureDataUrl}
            onChange={(url) => onUpdate({ studentSignatureDataUrl: url })}
          />
          <SignatureInput
            label={isBn ? 'অভিভাবকের স্বাক্ষর (ঐচ্ছিক)' : 'Guardian Signature (Optional)'}
            value={data.guardianSignatureDataUrl}
            onChange={(url) => onUpdate({ guardianSignatureDataUrl: url })}
          />
        </div>
      </div>
    </div>
  );
};

export const AdmissionUidAdmitSection: React.FC<AdmissionSubjectsSectionProps> = ({
  data,
  locale,
  onUpdate,
}) => {
  const isBn = locale === 'bn';

  const coCurricularOptions = [
    'স্কাউটিং / গার্লস গাইড',
    'বিতর্ক ও সাহিত্য',
    'খেলাধুলা ও অ্যাথলেটিক্স',
    'সংগীত ও আবৃত্তি',
    'বিজ্ঞান ক্লাব',
    'কম্পিউটার ও প্রোগ্রামিং',
    'রেড ক্রিসেন্ট',
    'বৃক্ষরোপণ ও পরিবেশ ক্লাব',
  ];

  const toggleCoCurricular = (item: string) => {
    const exists = data.uidCoCurricular.includes(item);
    onUpdate({
      uidCoCurricular: exists
        ? data.uidCoCurricular.filter((x) => x !== item)
        : [...data.uidCoCurricular, item],
    });
  };

  return (
    <div className="space-y-6">
      {/* Page 4: BANBEIS UID Supplementary Info */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {isBn
                ? 'পৃষ্ঠা ৪: ব্যানবেইস (BANBEIS) ইউআইডি সম্পূরক তথ্য'
                : 'Page 4: BANBEIS UID Supplementary Profile'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'পূর্ববর্তী শ্রেণির ফলাফল, সহশিক্ষা কার্যক্রম ও যাতায়াত তথ্য'
                : 'Previous exams, subject marks, co-curricular activities & commute'}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={data.includeUidSection}
              onChange={(e) => onUpdate({ includeUidSection: e.target.checked })}
              className="w-4 h-4 accent-[#005A43]"
            />
            <span>{isBn ? 'ইউআইডি তথ্য প্রিন্টে যুক্ত রাখুন' : 'Include UID Details'}</span>
          </label>
        </div>

        {data.includeUidSection && (
          <div className="space-y-4">
            {/* Previous Exams Table (5 rows) */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-50 text-slate-700">
                    <th className="border border-slate-200 px-2 py-2 text-left">
                      {isBn ? 'পরীক্ষার নাম' : 'Exam'}
                    </th>
                    <th className="border border-slate-200 px-2 py-2 text-left w-24">
                      {isBn ? 'পাসের সাল' : 'Year'}
                    </th>
                    <th className="border border-slate-200 px-2 py-2 text-left">
                      {isBn ? 'প্রতিষ্ঠান / বোর্ড' : 'School / Board'}
                    </th>
                    <th className="border border-slate-200 px-2 py-2 text-left w-24">
                      {isBn ? 'রোল' : 'Roll'}
                    </th>
                    <th className="border border-slate-200 px-2 py-2 text-left w-28">
                      {isBn ? 'জিপিএ / ফল' : 'GPA / Result'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.uidPrevExams.map((row, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-200 p-1">
                        <input
                          type="text"
                          value={row.examName}
                          onChange={(e) => {
                            const next = [...data.uidPrevExams];
                            next[idx] = { ...row, examName: e.target.value };
                            onUpdate({ uidPrevExams: next });
                          }}
                          className="w-full px-2 py-1.5 text-xs bg-white rounded border border-slate-200 focus:border-[#005A43] focus:outline-none"
                        />
                      </td>
                      <td className="border border-slate-200 p-1">
                        <input
                          type="text"
                          value={row.passingYear}
                          onChange={(e) => {
                            const next = [...data.uidPrevExams];
                            next[idx] = { ...row, passingYear: e.target.value };
                            onUpdate({ uidPrevExams: next });
                          }}
                          placeholder="2025"
                          className="w-full px-2 py-1.5 text-xs font-mono bg-white rounded border border-slate-200 focus:border-[#005A43] focus:outline-none"
                        />
                      </td>
                      <td className="border border-slate-200 p-1">
                        <input
                          type="text"
                          value={row.boardOrSchool}
                          onChange={(e) => {
                            const next = [...data.uidPrevExams];
                            next[idx] = { ...row, boardOrSchool: e.target.value };
                            onUpdate({ uidPrevExams: next });
                          }}
                          className="w-full px-2 py-1.5 text-xs bg-white rounded border border-slate-200 focus:border-[#005A43] focus:outline-none"
                        />
                      </td>
                      <td className="border border-slate-200 p-1">
                        <input
                          type="text"
                          value={row.rollNo}
                          onChange={(e) => {
                            const next = [...data.uidPrevExams];
                            next[idx] = { ...row, rollNo: e.target.value };
                            onUpdate({ uidPrevExams: next });
                          }}
                          className="w-full px-2 py-1.5 text-xs font-mono bg-white rounded border border-slate-200 focus:border-[#005A43] focus:outline-none"
                        />
                      </td>
                      <td className="border border-slate-200 p-1">
                        <input
                          type="text"
                          value={row.gpaOrResult}
                          onChange={(e) => {
                            const next = [...data.uidPrevExams];
                            next[idx] = { ...row, gpaOrResult: e.target.value };
                            onUpdate({ uidPrevExams: next });
                          }}
                          placeholder="5.00"
                          className="w-full px-2 py-1.5 text-xs bg-white rounded border border-slate-200 focus:border-[#005A43] focus:outline-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Co-curricular & Commute */}
            <div className="space-y-2">
              <span className={LABEL_CLASS}>
                {isBn ? 'সহশিক্ষা কার্যক্রম (একাধিক নির্বাচন করা যাবে)' : 'Co-curricular Activities'}
              </span>
              <div className="flex flex-wrap gap-2">
                {coCurricularOptions.map((opt) => {
                  const active = data.uidCoCurricular.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleCoCurricular(opt)}
                      className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                        active
                          ? 'bg-[#EDF5F2] border-[#005A43] text-[#005A43] font-semibold'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="uid-transport" className={LABEL_CLASS}>
                  {isBn ? 'বিদ্যালয়ে যাতায়াতের মাধ্যম' : 'Mode of Commute'}
                </label>
                <input
                  id="uid-transport"
                  type="text"
                  value={data.uidTransportMode}
                  onChange={(e) => onUpdate({ uidTransportMode: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="uid-distance" className={LABEL_CLASS}>
                  {isBn ? 'বাড়ি থেকে বিদ্যালয়ের দূরত্ব' : 'Distance from Home'}
                </label>
                <input
                  id="uid-distance"
                  type="text"
                  value={data.uidDistanceKm}
                  onChange={(e) => onUpdate({ uidDistanceKm: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="uid-hobbies" className={LABEL_CLASS}>
                  {isBn ? 'শখ ও বিশেষ দক্ষতা' : 'Hobbies & Special Skills'}
                </label>
                <input
                  id="uid-hobbies"
                  type="text"
                  value={data.uidHobbies}
                  onChange={(e) => onUpdate({ uidHobbies: e.target.value })}
                  placeholder={isBn ? 'বই পড়া, চিত্রাঙ্কন...' : 'Reading, Drawing...'}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Page 5: Admit Card & Admission Confirmation Slip */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2.5">
          {isBn
            ? 'পৃষ্ঠা ৫: ভর্তি পরীক্ষার প্রবেশপত্র ও ভর্তি নিশ্চিতকরণ রশিদ'
            : 'Page 5: Admission Test Admit Card & Confirmation Slip'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="admit-date" className={LABEL_CLASS}>
              {isBn ? 'ভর্তি পরীক্ষার তারিখ' : 'Test Date'}
            </label>
            <input
              id="admit-date"
              type="text"
              value={data.admitExamDate}
              onChange={(e) => onUpdate({ admitExamDate: e.target.value })}
              placeholder="DD/MM/YYYY"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="admit-time" className={LABEL_CLASS}>
              {isBn ? 'পরীক্ষার সময়' : 'Test Time'}
            </label>
            <input
              id="admit-time"
              type="text"
              value={data.admitExamTime}
              onChange={(e) => onUpdate({ admitExamTime: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="admit-roll" className={LABEL_CLASS}>
              {isBn ? 'পরীক্ষার রোল / শ্রেণি রোল' : 'Admit / Class Roll'}
            </label>
            <input
              id="admit-roll"
              type="text"
              value={data.admitRollNo}
              onChange={(e) => onUpdate({ admitRollNo: e.target.value })}
              className={`${INPUT_CLASS} font-mono`}
              placeholder="অফিস পূরণ করবে"
            />
          </div>
          <div>
            <label htmlFor="admit-center" className={LABEL_CLASS}>
              {isBn ? 'পরীক্ষার কেন্দ্র' : 'Exam Center'}
            </label>
            <input
              id="admit-center"
              type="text"
              value={data.admitExamCenter}
              onChange={(e) => onUpdate({ admitExamCenter: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
