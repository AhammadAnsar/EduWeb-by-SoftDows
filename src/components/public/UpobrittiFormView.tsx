/**
 * Official 5-Page Integrated Upobritti (HSP-MIS) Stipend Application (/upobritti/form)
 * Auto-populates all institution profile data from SchoolContext (`data.profile`),
 * supports 5-step Bengali wizard, localStorage auto-save draft, 30 socioeconomic questions,
 * live 5-page A4 preview, browser print, and direct 5-page PDF download.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Printer,
  RotateCcw,
  Send,
  Smartphone,
  Wand2,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import {
  clearUpobrittiDraft,
  createInitialUpobrittiData,
  createSampleUpobrittiData,
  loadUpobrittiDraft,
  saveUpobrittiDraft,
  SOCIOECONOMIC_QUESTIONS,
  validateUpobrittiForm,
  validateUpobrittiIdentifiers,
  type UpobrittiFormData,
} from '../../data/upobrittiSchema';
import { BANGLADESH_OCCUPATIONS } from '../../data/bangladeshOccupations';
import {
  loadBranchesForBank,
  loadMfsProviders,
  loadScheduledBanks,
  searchBranches,
  validateBeftnRoutingNumber,
  type BdBankBranchRecord,
  type BdMfsProvider,
  type BdScheduledBank,
} from '../../utils/bangladeshBankService';
import {
  exportDomSheetsToA4Pdf,
  triggerBlobDownload,
} from '../../utils/officialSheetPdfExporter';
import {
  DigitIdInput,
  ScriptAwareNameInput,
  ThreePartDateSelect,
  validateAccountNumber,
  validateBirthRegNo,
  validateParentNid,
} from '../forms/SharedFormControls';
import { BangladeshAddressControl } from '../forms/BangladeshAddressControl';
import { PassportPhotoCropper } from '../forms/PassportPhotoCropper';
import { SignatureInput } from '../forms/SignatureInput';
import {
  ExportProgressOverlay,
  INITIAL_EXPORT_OVERLAY,
  type ExportOverlayState,
} from '../forms/ExportProgressOverlay';
import { UpobrittiLivePreview } from '../forms/upobritti/UpobrittiLivePreview';
import { UpobrittiPrintSheets } from '../forms/upobritti/UpobrittiVectorDocument';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#005A43] focus:ring-2 focus:ring-[#005A43]/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-900 mb-1';

const STEPS = [
  { id: 1, title: '১. শিক্ষার্থী ও পিতা-মাতা', previewPage: 1 as const },
  { id: 2, title: '২. অভিভাবক ও ব্যাংক/MFS', previewPage: 2 as const },
  { id: 3, title: '৩. ঠিকানা ও একাডেমিক', previewPage: 3 as const },
  { id: 4, title: '৪. আর্থ-সামাজিক জরিপ (০১–৩০)', previewPage: 3 as const },
  { id: 5, title: '৫. ছবি ও স্বাক্ষর', previewPage: 4 as const },
];

export const UpobrittiFormView: React.FC = () => {
  const { data: schoolData, navigateTo, submitUpobrittiApplication } = useSchool();

  const [formData, setFormData] = useState<UpobrittiFormData>(() => {
    const base = createInitialUpobrittiData(schoolData);
    const saved = loadUpobrittiDraft();
    if (!saved) return base;
    return {
      ...base,
      ...saved,
      // Always keep live institution identity fresh from SchoolContext
      schoolNameBn: base.schoolNameBn,
      schoolEiin: base.schoolEiin,
      schoolAddressBn: base.schoolAddressBn,
      schoolUpazila: base.schoolUpazila,
      schoolDistrict: base.schoolDistrict,
      schoolDivision: base.schoolDivision,
      schoolLogoUrl: base.schoolLogoUrl,
      headTitleBn: base.headTitleBn,
    };
  });

  useEffect(() => {
    const base = createInitialUpobrittiData(schoolData);
    setFormData((prev) => ({
      ...prev,
      schoolNameBn: base.schoolNameBn,
      schoolEiin: base.schoolEiin,
      schoolAddressBn: base.schoolAddressBn,
      schoolUpazila: base.schoolUpazila,
      schoolDistrict: base.schoolDistrict,
      schoolDivision: base.schoolDivision,
      schoolLogoUrl: base.schoolLogoUrl,
      headTitleBn: base.headTitleBn,
    }));
  }, [schoolData]);

  // Auto-save draft to localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => saveUpobrittiDraft(formData), 400);
    return () => window.clearTimeout(timer);
  }, [formData]);

  const [activeStep, setActiveStep] = useState<number>(1);
  const [previewPage, setPreviewPage] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [banks, setBanks] = useState<BdScheduledBank[]>([]);
  const [mfsList, setMfsList] = useState<BdMfsProvider[]>([]);
  const [branches, setBranches] = useState<BdBankBranchRecord[]>([]);
  const [branchSearch, setBranchSearch] = useState('');
  const [exportOverlay, setExportOverlay] = useState<ExportOverlayState>(INITIAL_EXPORT_OVERLAY);
  const [submitState, setSubmitState] = useState<{
    status: 'idle' | 'error' | 'submitted';
    trackingId?: string;
    errors?: { step: number; message: string }[];
  }>({ status: 'idle' });

  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    loadScheduledBanks().then((res) => active && setBanks(res.banks));
    loadMfsProviders().then((res) => active && setMfsList(res.providers));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!formData.bankId) {
      setBranches([]);
      return;
    }
    loadBranchesForBank(formData.bankId).then((sh) => {
      if (active) setBranches(sh?.branches || []);
    });
    return () => {
      active = false;
    };
  }, [formData.bankId]);

  const filteredBranches = useMemo(
    () => searchBranches(branches, branchSearch),
    [branches, branchSearch]
  );

  const routingCheck = validateBeftnRoutingNumber(formData.routingNumber);
  const validationWarnings = useMemo(() => validateUpobrittiIdentifiers(formData), [formData]);

  const updateForm = (patch: Partial<UpobrittiFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleStepSelect = (stepId: number) => {
    setActiveStep(stepId);
    const meta = STEPS.find((s) => s.id === stepId);
    if (meta) setPreviewPage(meta.previewPage);
  };

  const copyParentToGuardian = (parent: 'mother' | 'father') => {
    if (parent === 'mother') {
      updateForm({
        guardianRelation: 'মাতা',
        guardianNameBn: formData.motherNameBn,
        guardianNameEn: formData.motherNameEn,
        guardianNid: formData.motherNid,
        guardianDob: formData.motherDob,
        guardianMobile: formData.motherMobile,
        guardianProfession: formData.motherOccupation || formData.guardianProfession,
        accountOwnerType: 'mother',
        accountHolderNameEn: formData.motherNameEn || formData.accountHolderNameEn,
        accountHolderNid: formData.motherNid || formData.accountHolderNid,
      });
    } else {
      updateForm({
        guardianRelation: 'পিতা',
        guardianNameBn: formData.fatherNameBn,
        guardianNameEn: formData.fatherNameEn,
        guardianNid: formData.fatherNid,
        guardianDob: formData.fatherDob,
        guardianMobile: formData.fatherMobile,
        guardianProfession: formData.fatherOccupation || formData.guardianProfession,
        accountOwnerType: 'father',
        accountHolderNameEn: formData.fatherNameEn || formData.accountHolderNameEn,
        accountHolderNid: formData.fatherNid || formData.accountHolderNid,
      });
    }
  };

  const handleExportPdf = async () => {
    const container = printRef.current;
    if (!container) return;
    const sheets = Array.from(container.querySelectorAll<HTMLElement>('.official-print-page'));
    if (!sheets.length) return;

    const safeName = (formData.studentNameEn || 'student')
      .trim()
      .replace(/[^A-Za-z0-9_-]+/g, '_')
      .toLowerCase();
    const filename = `upobritti-hsp-mis-${formData.schoolEiin || 'school'}-${safeName}.pdf`;

    setExportOverlay({
      status: 'generating',
      format: 'pdf',
      title: 'সমন্বিত উপবৃত্তি ফরম (৫ পৃষ্ঠা A4 PDF)',
      currentPage: 1,
      totalPages: sheets.length,
      stageLabel: 'পৃষ্ঠা প্রস্তুত হচ্ছে...',
    });

    try {
      const result = await exportDomSheetsToA4Pdf(sheets, filename, (cur, total, stageLabel) => {
        setExportOverlay((prev) => ({
          ...prev,
          currentPage: cur,
          totalPages: total,
          stageLabel,
        }));
      });
      const blobUrl = triggerBlobDownload(result.blob, result.filename);
      setExportOverlay({
        status: 'ready',
        format: 'pdf',
        title: 'উপবৃত্তি ফরম PDF প্রস্তুত',
        currentPage: result.pageCount,
        totalPages: result.pageCount,
        stageLabel: 'ডাউনলোড সফল হয়েছে',
        filename: result.filename,
        sizeBytes: result.sizeBytes,
        blobUrl,
      });
    } catch (err) {
      setExportOverlay({
        status: 'error',
        format: 'pdf',
        title: 'PDF তৈরি করা যায়নি',
        currentPage: 0,
        totalPages: 5,
        stageLabel: 'ত্রুটি ঘটেছে',
        errorMessage:
          err instanceof Error
            ? err.message
            : 'PDF রেন্ডার করতে সমস্যা হয়েছে। প্রিন্ট বাটন থেকে Save as PDF করুন।',
      });
    }
  };

  const handleLoadSample = () => {
    setFormData(createSampleUpobrittiData(schoolData));
  };

  const handleClear = () => {
    clearUpobrittiDraft();
    setFormData(createInitialUpobrittiData(schoolData));
    setActiveStep(1);
    setPreviewPage(1);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSubmitUpobritti = () => {
    const errors = validateUpobrittiForm(formData);
    if (errors.length > 0) {
      setSubmitState({ status: 'error', errors });
      handleStepSelect(errors[0].step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      const record = submitUpobrittiApplication({
        studentNameBn: formData.studentNameBn.trim(),
        studentNameEn: formData.studentNameEn.trim(),
        birthRegNo: formData.birthRegNo.trim(),
        currentClass: formData.currentClass,
        section: formData.section.trim() || 'ক',
        classRoll: formData.classRoll.trim(),
        guardianNameBn: formData.guardianNameBn.trim() || formData.guardianNameEn.trim(),
        guardianMobile: formData.guardianMobile.trim(),
        paymentMode: formData.paymentMode,
        formData: { ...formData },
      });

      setSubmitState({
        status: 'submitted',
        trackingId: record.trackingId,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitState({
        status: 'error',
        errors: [
          {
            step: activeStep,
            message:
              'উপবৃত্তির আবেদন সংরক্ষণে ত্রুটি হয়েছে। আপনার তথ্য অক্ষুণ্ণ রয়েছে—পুনরায় চেষ্টা করুন।',
          },
        ],
      });
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      {/* Top Institutional Header */}
      <div className="no-print bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#005A43]">
                <button
                  type="button"
                  onClick={() => navigateTo('/admission/')}
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>ভর্তি ও বৃত্তি</span>
                </button>
                <span className="text-slate-300">/</span>
                <span className="text-slate-600">সমন্বিত উপবৃত্তি (HSP-MIS) ফরম</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {formData.schoolNameBn} — সমন্বিত উপবৃত্তি আবেদন ফরম (৫ পৃষ্ঠা)
              </h1>
              <p className="text-sm text-slate-600 max-w-3xl">
                EIIN {formData.schoolEiin || '—'} • প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের HSP-MIS
                মানদণ্ড অনুযায়ী ৩০টি আর্থ-সামাজিক প্রশ্ন, ব্যাংক/MFS হিসাব ও স্বাক্ষরসহ ৫ পৃষ্ঠার
                A4 আবেদন ফরম। খসড়া স্বয়ংক্রিয়ভাবে ব্রাউজারে সংরক্ষিত থাকে।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSubmitUpobritti}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
              >
                <Send className="w-4 h-4" />
                <span>আবেদন জমা দিন</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                <Download className="w-4 h-4 text-[#005A43]" />
                <span>৫ পৃষ্ঠা PDF</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                <Printer className="w-4 h-4 text-[#005A43]" />
                <span>প্রিন্ট</span>
              </button>
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>নমুনা তথ্য</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 min-h-[42px] px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>মুছুন</span>
              </button>
            </div>
          </div>

          {/* 5-Step Bar */}
          <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStepSelect(s.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap transition-colors ${
                  activeStep === s.id
                    ? 'bg-[#005A43] text-white border-[#005A43]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#005A43]/50 hover:text-[#005A43]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Wizard (7 cols) */}
          <div className="xl:col-span-7 space-y-5">
            {submitState.status === 'submitted' && submitState.trackingId && (
              <div className="p-4 sm:p-5 bg-[#EDF5F2] border border-[#005A43] rounded-xl space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#005A43] shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <h2 className="text-sm font-bold text-[#004433]">
                      উপবৃত্তির আবেদন সফলভাবে জমা ও সংরক্ষিত হয়েছে
                    </h2>
                    <p className="text-xs text-slate-700">
                      ট্র্যাকিং আইডিটি সংরক্ষণ করুন এবং ৫ পৃষ্ঠার আবেদন ফরমটি প্রিন্ট বা PDF
                      ডাউনলোড করে স্বাক্ষরসহ প্রতিষ্ঠানে জমা দিন।
                    </p>
                    <div className="pt-1">
                      <span className="px-3 py-1 bg-white border border-[#005A43]/30 rounded font-mono text-xs font-bold text-[#004433]">
                        ট্র্যাকিং আইডি: {submitState.trackingId}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>৫ পৃষ্ঠা PDF ডাউনলোড</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#005A43]" />
                    <span>প্রিন্ট করুন</span>
                  </button>
                </div>
              </div>
            )}

            {submitState.status === 'error' && submitState.errors && submitState.errors.length > 0 && (
              <div className="p-4 bg-red-50 border border-red-300 rounded-xl flex items-start gap-2.5 text-xs text-red-900">
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="font-bold">
                    আবেদন জমা দেওয়ার আগে নিচের আবশ্যক তথ্যগুলো সঠিকভাবে পূরণ করুন (আপনার পূরণকৃত তথ্য অক্ষুণ্ণ আছে):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {submitState.errors.map((err, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleStepSelect(err.step)}
                        className="px-2.5 py-1 bg-white hover:bg-red-100 border border-red-200 rounded text-[11px] font-semibold text-red-900"
                      >
                        {err.message}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {submitState.status !== 'error' && validationWarnings.length > 0 && (
              <div className="p-3.5 bg-white border border-amber-300 rounded-xl flex items-start gap-2.5 text-xs text-slate-800">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <ul className="space-y-0.5">
                  {validationWarnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* STEP 1: Student & Parents */}
            {activeStep === 1 && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <h2 className="text-sm font-bold text-slate-900">
                      শিক্ষার্থীর ব্যক্তিগত ও শ্রেণি তথ্য
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#005A43]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>EIIN: {formData.schoolEiin || '—'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <ScriptAwareNameInput
                      id="upo-stu-bn"
                      label="শিক্ষার্থীর নাম (বাংলায়) *"
                      script="bn"
                      locale="bn"
                      value={formData.studentNameBn}
                      onChange={(v) => updateForm({ studentNameBn: v })}
                      placeholder="যেমন: নুসরাত জাহান মিম"
                    />
                    <ScriptAwareNameInput
                      id="upo-stu-en"
                      label="শিক্ষার্থীর নাম (ইংরেজি বড় অক্ষরে) *"
                      script="en"
                      locale="bn"
                      uppercaseHint
                      value={formData.studentNameEn}
                      onChange={(v) => updateForm({ studentNameEn: v })}
                      placeholder="NUSRAT JAHAN MIM"
                    />
                    <DigitIdInput
                      id="upo-brn"
                      label="১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন নম্বর"
                      locale="bn"
                      value={formData.birthRegNo}
                      onChange={(v) => updateForm({ birthRegNo: v })}
                      validator={validateBirthRegNo}
                      placeholder="20131918704512345"
                    />
                    <ThreePartDateSelect
                      idPrefix="upo-dob"
                      label="জন্ম তারিখ"
                      locale="bn"
                      value={formData.dateOfBirth}
                      minYear={2005}
                      maxYear={2022}
                      disallowFuture
                      onChange={(v) => updateForm({ dateOfBirth: v })}
                    />
                    <div>
                      <label htmlFor="upo-class" className={LABEL_CLASS}>
                        বর্তমান শ্রেণি
                      </label>
                      <select
                        id="upo-class"
                        value={formData.currentClass}
                        onChange={(e) => updateForm({ currentClass: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        {['৬ষ্ঠ শ্রেণি', '৭ম শ্রেণি', '৮ম শ্রেণি', '৯ম শ্রেণি', '১০ম শ্রেণি'].map(
                          (c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="upo-roll" className={LABEL_CLASS}>
                        শ্রেণি রোল নম্বর
                      </label>
                      <input
                        id="upo-roll"
                        type="text"
                        value={formData.classRoll}
                        onChange={(e) => updateForm({ classRoll: e.target.value })}
                        placeholder="১২"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-year" className={LABEL_CLASS}>
                        ভর্তির শিক্ষাবর্ষ / সেশন
                      </label>
                      <input
                        id="upo-year"
                        type="text"
                        value={formData.academicYear}
                        onChange={(e) => updateForm({ academicYear: e.target.value })}
                        placeholder="২০২৬"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-breg" className={LABEL_CLASS}>
                        শিক্ষার্থীর বোর্ড রেজিস্ট্রেশন নম্বর (প্রযোজ্য হলে)
                      </label>
                      <input
                        id="upo-breg"
                        type="text"
                        value={formData.boardRegNo}
                        onChange={(e) => updateForm({ boardRegNo: e.target.value })}
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-birthplace" className={LABEL_CLASS}>
                        শিক্ষার্থীর জন্মস্থান
                      </label>
                      <input
                        id="upo-birthplace"
                        type="text"
                        value={formData.birthPlace}
                        onChange={(e) => updateForm({ birthPlace: e.target.value })}
                        placeholder="জেলার নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-group-sec" className={LABEL_CLASS}>
                        গ্রুপ/বিভাগ ও শাখা
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          id="upo-group-sec"
                          type="text"
                          value={formData.academicGroup}
                          onChange={(e) => updateForm({ academicGroup: e.target.value })}
                          placeholder="সাধারণ / বিজ্ঞান"
                          className={INPUT_CLASS}
                        />
                        <input
                          type="text"
                          value={formData.section}
                          onChange={(e) => updateForm({ section: e.target.value })}
                          placeholder="শাখা (ক)"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="upo-gender" className={LABEL_CLASS}>
                        জেন্ডার
                      </label>
                      <select
                        id="upo-gender"
                        value={formData.gender}
                        onChange={(e) =>
                          updateForm({ gender: e.target.value as UpobrittiFormData['gender'] })
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="female">মেয়ে</option>
                        <option value="male">ছেলে</option>
                        <option value="other">তৃতীয় লিঙ্গ</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="upo-religion" className={LABEL_CLASS}>
                        ধর্ম
                      </label>
                      <select
                        id="upo-religion"
                        value={formData.religion}
                        onChange={(e) => updateForm({ religion: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        {['ইসলাম', 'হিন্দু', 'বৌদ্ধ', 'খ্রিস্টান', 'অন্যান্য'].map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Father & Mother */}
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
                    পিতা ও মাতার তথ্য (এনআইডি অনুযায়ী)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ScriptAwareNameInput
                      id="upo-f-bn"
                      label="পিতার নাম (বাংলায়)"
                      script="bn"
                      locale="bn"
                      value={formData.fatherNameBn}
                      onChange={(v) => updateForm({ fatherNameBn: v })}
                    />
                    <ScriptAwareNameInput
                      id="upo-f-en"
                      label="পিতার নাম (ইংরেজি)"
                      script="en"
                      locale="bn"
                      uppercaseHint
                      value={formData.fatherNameEn}
                      onChange={(v) => updateForm({ fatherNameEn: v })}
                    />
                    <DigitIdInput
                      id="upo-f-nid"
                      label="পিতার এনআইডি নম্বর"
                      locale="bn"
                      value={formData.fatherNid}
                      onChange={(v) => updateForm({ fatherNid: v })}
                      validator={validateParentNid}
                    />
                    <div>
                      <label htmlFor="upo-f-mob" className={LABEL_CLASS}>
                        পিতার মোবাইল নম্বর
                      </label>
                      <input
                        id="upo-f-mob"
                        type="tel"
                        value={formData.fatherMobile}
                        onChange={(e) => updateForm({ fatherMobile: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <ScriptAwareNameInput
                      id="upo-m-bn"
                      label="মাতার নাম (বাংলায়)"
                      script="bn"
                      locale="bn"
                      value={formData.motherNameBn}
                      onChange={(v) => updateForm({ motherNameBn: v })}
                    />
                    <ScriptAwareNameInput
                      id="upo-m-en"
                      label="মাতার নাম (ইংরেজি)"
                      script="en"
                      locale="bn"
                      uppercaseHint
                      value={formData.motherNameEn}
                      onChange={(v) => updateForm({ motherNameEn: v })}
                    />
                    <DigitIdInput
                      id="upo-m-nid"
                      label="মাতার এনআইডি নম্বর"
                      locale="bn"
                      value={formData.motherNid}
                      onChange={(v) => updateForm({ motherNid: v })}
                      validator={validateParentNid}
                    />
                    <div>
                      <label htmlFor="upo-m-mob" className={LABEL_CLASS}>
                        মাতার মোবাইল নম্বর
                      </label>
                      <input
                        id="upo-m-mob"
                        type="tel"
                        value={formData.motherMobile}
                        onChange={(e) => updateForm({ motherMobile: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-f-dob" className={LABEL_CLASS}>
                        পিতার জন্ম তারিখ
                      </label>
                      <input
                        id="upo-f-dob"
                        type="text"
                        value={formData.fatherDob}
                        onChange={(e) => updateForm({ fatherDob: e.target.value })}
                        placeholder="DD/MM/YYYY"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-m-dob" className={LABEL_CLASS}>
                        মাতার জন্ম তারিখ
                      </label>
                      <input
                        id="upo-m-dob"
                        type="text"
                        value={formData.motherDob}
                        onChange={(e) => updateForm({ motherDob: e.target.value })}
                        placeholder="DD/MM/YYYY"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-f-occ" className={LABEL_CLASS}>
                        পিতার পেশা
                      </label>
                      <select
                        id="upo-f-occ"
                        value={formData.fatherOccupation}
                        onChange={(e) => updateForm({ fatherOccupation: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        {BANGLADESH_OCCUPATIONS.map((o) => (
                          <option key={o.id} value={o.labelBn}>
                            {o.labelBn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="upo-m-occ" className={LABEL_CLASS}>
                        মাতার পেশা
                      </label>
                      <select
                        id="upo-m-occ"
                        value={formData.motherOccupation}
                        onChange={(e) => updateForm({ motherOccupation: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        {BANGLADESH_OCCUPATIONS.map((o) => (
                          <option key={o.id} value={o.labelBn}>
                            {o.labelBn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Guardian & Payment Channel */}
            {activeStep === 2 && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <h2 className="text-sm font-bold text-slate-900">অভিভাবকের তথ্য</h2>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => copyParentToGuardian('mother')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#005A43] bg-[#EDF5F2] border border-[#005A43]/25 rounded-md hover:bg-[#DCECE6]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>মাতার তথ্য কপি করুন</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyParentToGuardian('father')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>পিতার তথ্য কপি করুন</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="upo-g-rel" className={LABEL_CLASS}>
                        সম্পর্ক
                      </label>
                      <select
                        id="upo-g-rel"
                        value={formData.guardianRelation}
                        onChange={(e) =>
                          updateForm({
                            guardianRelation: e.target
                              .value as UpobrittiFormData['guardianRelation'],
                          })
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="পিতা">পিতা</option>
                        <option value="মাতা">মাতা</option>
                        <option value="অন্যান্য অভিভাবক">অন্যান্য অভিভাবক</option>
                      </select>
                    </div>
                    <ScriptAwareNameInput
                      id="upo-g-bn"
                      label="অভিভাবকের নাম (বাংলায়)"
                      script="bn"
                      locale="bn"
                      value={formData.guardianNameBn}
                      onChange={(v) => updateForm({ guardianNameBn: v })}
                    />
                    <ScriptAwareNameInput
                      id="upo-g-en"
                      label="অভিভাবকের নাম (ইংরেজি বড় অক্ষরে)"
                      script="en"
                      locale="bn"
                      uppercaseHint
                      value={formData.guardianNameEn}
                      onChange={(v) => updateForm({ guardianNameEn: v })}
                    />
                    <DigitIdInput
                      id="upo-g-nid"
                      label="অভিভাবকের এনআইডি নম্বর (১০ অথবা ১৭ ডিজিট)"
                      locale="bn"
                      value={formData.guardianNid}
                      onChange={(v) => updateForm({ guardianNid: v })}
                      validator={validateParentNid}
                    />
                    <div>
                      <label htmlFor="upo-g-dob" className={LABEL_CLASS}>
                        অভিভাবকের জন্ম তারিখ
                      </label>
                      <input
                        id="upo-g-dob"
                        type="text"
                        value={formData.guardianDob}
                        onChange={(e) => updateForm({ guardianDob: e.target.value })}
                        placeholder="DD/MM/YYYY"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-g-mob" className={LABEL_CLASS}>
                        অভিভাবকের মোবাইল নম্বর *
                      </label>
                      <input
                        id="upo-g-mob"
                        type="tel"
                        value={formData.guardianMobile}
                        onChange={(e) => updateForm({ guardianMobile: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="upo-g-prof" className={LABEL_CLASS}>
                        অভিভাবকের পেশা
                      </label>
                      <input
                        id="upo-g-prof"
                        type="text"
                        value={formData.guardianProfession}
                        onChange={(e) => updateForm({ guardianProfession: e.target.value })}
                        placeholder="কৃষি / গৃহিণী / ব্যবসা"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Channel */}
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
                    পেমেন্ট সংক্রান্ত তথ্য (হিসাবধারী ও আর্থিক সেবা)
                  </h3>
                  <div>
                    <span className={LABEL_CLASS}>
                      কোন্ হিসাবধারীর নামে উপবৃত্তির অর্থ পেতে ইচ্ছুক:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'father', label: 'পিতার নামীয় হিসাব' },
                          { id: 'mother', label: 'মাতার নামীয় হিসাব' },
                          { id: 'self', label: 'নিজ নামীয় স্কুল ব্যাংকিং হিসাব' },
                        ] as const
                      ).map((ow) => (
                        <button
                          key={ow.id}
                          type="button"
                          onClick={() => updateForm({ accountOwnerType: ow.id })}
                          className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                            formData.accountOwnerType === ow.id
                              ? 'bg-[#EDF5F2] border-[#005A43] text-[#005A43]'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {ow.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'mfs', label: 'মোবাইল ব্যাংকিং (MFS)', icon: Smartphone },
                        { id: 'bank', label: 'অনলাইন ব্যাংক হিসাব', icon: Building2 },
                        { id: 'agent', label: 'এজেন্ট ব্যাংকিং', icon: Building2 },
                      ] as const
                    ).map((mode) => {
                      const Icon = mode.icon;
                      const active = formData.paymentMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => updateForm({ paymentMode: mode.id })}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold ${
                            active
                              ? 'bg-[#EDF5F2] border-[#005A43] text-[#005A43]'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ScriptAwareNameInput
                      id="upo-acc-name"
                      label="হিসাবধারীর নাম (ইংরেজি বড় অক্ষরে)"
                      script="en"
                      locale="bn"
                      uppercaseHint
                      value={formData.accountHolderNameEn}
                      onChange={(v) => updateForm({ accountHolderNameEn: v })}
                    />
                    <DigitIdInput
                      id="upo-acc-nid"
                      label="হিসাবধারীর এনআইডি নম্বর"
                      locale="bn"
                      value={formData.accountHolderNid}
                      onChange={(v) => updateForm({ accountHolderNid: v })}
                      validator={validateParentNid}
                    />
                  </div>

                  {formData.paymentMode === 'mfs' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="upo-mfs" className={LABEL_CLASS}>
                          MFS প্রতিষ্ঠান
                        </label>
                        <select
                          id="upo-mfs"
                          value={formData.mfsProvider}
                          onChange={(e) => updateForm({ mfsProvider: e.target.value })}
                          className={INPUT_CLASS}
                        >
                          {mfsList.map((m) => (
                            <option key={m.id} value={m.nameBn}>
                              {m.nameBn}
                            </option>
                          ))}
                        </select>
                      </div>
                      <DigitIdInput
                        id="upo-mfs-num"
                        label="সক্রিয় মোবাইল হিসাব নম্বর (১১ ডিজিট)"
                        locale="bn"
                        value={formData.accountNumber}
                        onChange={(v) => updateForm({ accountNumber: v })}
                        validator={validateAccountNumber}
                        placeholder="01XXXXXXXXX"
                      />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="upo-bank" className={LABEL_CLASS}>
                            ব্যাংকের নাম
                          </label>
                          <select
                            id="upo-bank"
                            value={formData.bankId}
                            onChange={(e) => {
                              const found = banks.find((b) => b.id === e.target.value);
                              updateForm({
                                bankId: e.target.value,
                                bankName: found?.nameBn || '',
                                branchName: '',
                                routingNumber: '',
                              });
                              setBranchSearch('');
                            }}
                            className={INPUT_CLASS}
                          >
                            <option value="">-- ব্যাংক নির্বাচন করুন --</option>
                            {banks.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.nameBn}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="upo-branch" className={LABEL_CLASS}>
                            শাখার নাম
                          </label>
                          <input
                            id="upo-branch"
                            type="text"
                            value={formData.branchName}
                            onChange={(e) => {
                              updateForm({ branchName: e.target.value });
                              setBranchSearch(e.target.value);
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      {filteredBranches.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {filteredBranches.slice(0, 5).map((br) => (
                            <button
                              key={br.routingNumber}
                              type="button"
                              onClick={() =>
                                updateForm({
                                  branchName: br.branchNameBn,
                                  routingNumber: br.routingNumber,
                                })
                              }
                              className="px-2.5 py-1 text-[11px] bg-slate-50 hover:bg-[#EDF5F2] border border-slate-200 hover:border-[#005A43] rounded-md"
                            >
                              {br.branchNameBn} ({br.routingNumber})
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="upo-rt" className={LABEL_CLASS}>
                            BEFTN রাউটিং নম্বর (৯ ডিজিট)
                          </label>
                          <input
                            id="upo-rt"
                            type="text"
                            inputMode="numeric"
                            value={formData.routingNumber}
                            onChange={(e) => updateForm({ routingNumber: e.target.value })}
                            className={`${INPUT_CLASS} font-mono ${
                              !routingCheck.valid ? 'border-red-400' : ''
                            }`}
                          />
                          {!routingCheck.valid && (
                            <p className="mt-1 text-xs text-red-700">{routingCheck.messageBn}</p>
                          )}
                        </div>
                        <DigitIdInput
                          id="upo-bank-acc"
                          label="ব্যাংক হিসাব নম্বর (১১–১৭ ডিজিট)"
                          locale="bn"
                          value={formData.accountNumber}
                          onChange={(v) => updateForm({ accountNumber: v })}
                          validator={validateAccountNumber}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: Addresses */}
            {activeStep === 3 && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                  <h2 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
                    স্থায়ী ঠিকানা
                  </h2>
                  <BangladeshAddressControl
                    idPrefix="upo-perm"
                    locale="bn"
                    value={formData.permanentAddress}
                    onChange={(next) => updateForm({ permanentAddress: next })}
                    enableGps
                    gpsPurposeLabel="স্থায়ী ঠিকানা শনাক্ত"
                  />
                </div>

                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h2 className="text-sm font-bold text-slate-900">বর্তমান ঠিকানা</h2>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.presentSameAsPermanent}
                        onChange={(e) =>
                          updateForm({ presentSameAsPermanent: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#005A43]"
                      />
                      <span>স্থায়ী ঠিকানার অনুরূপ</span>
                    </label>
                  </div>
                  {!formData.presentSameAsPermanent && (
                    <BangladeshAddressControl
                      idPrefix="upo-pres"
                      locale="bn"
                      value={formData.presentAddress}
                      onChange={(next) => updateForm({ presentAddress: next })}
                    />
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: 30 Socioeconomic Questions & Optional Office Section */}
            {activeStep === 4 && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                  <div className="border-b border-slate-200 pb-2.5">
                    <h2 className="text-sm font-bold text-slate-900">
                      আর্থ-সামাজিক জরিপ (প্রশ্ন ০১ – ৩০)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      প্রশ্ন ০১–১০ প্রিন্টের ৩য় পৃষ্ঠায় এবং প্রশ্ন ১১–৩০ প্রিন্টের ৪র্থ পৃষ্ঠায়
                      যুক্ত হবে।
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {SOCIOECONOMIC_QUESTIONS.map((q) => (
                      <div
                        key={q.id}
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1.5"
                      >
                        <label
                          htmlFor={`survey-${q.id}`}
                          className="block text-xs font-semibold text-slate-900 leading-snug"
                        >
                          {q.noBn}. {q.questionBn}
                        </label>
                        <select
                          id={`survey-${q.id}`}
                          value={formData.survey[q.id] || ''}
                          onChange={(e) =>
                            updateForm({
                              survey: { ...formData.survey, [q.id]: e.target.value },
                            })
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="">-- নির্বাচন করুন --</option>
                          {q.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.labelBn}
                            </option>
                          ))}
                        </select>
                        {q.id === 'q19' && formData.survey.q19 === 'হ্যাঁ' && (
                          <input
                            type="text"
                            value={formData.ethnicGroupName || ''}
                            onChange={(e) => updateForm({ ethnicGroupName: e.target.value })}
                            placeholder="ক্ষুদ্র নৃ-গোষ্ঠীর নাম লিখুন"
                            className={`${INPUT_CLASS} mt-1.5`}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Toggleable Office Section */}
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      প্রতিষ্ঠান প্রধানের প্রত্যয়ন ও সুপারিশ অংশ (পৃষ্ঠা ৪)
                    </h3>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.includeOfficeSection}
                        onChange={(e) =>
                          updateForm({ includeOfficeSection: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#005A43]"
                      />
                      <span>অফিস প্রত্যয়ন অংশ প্রিন্টে রাখুন</span>
                    </label>
                  </div>
                  {formData.includeOfficeSection && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="upo-ct" className={LABEL_CLASS}>
                          শ্রেণি শিক্ষকের নাম (ঐচ্ছিক)
                        </label>
                        <input
                          id="upo-ct"
                          type="text"
                          value={formData.classTeacherName}
                          onChange={(e) => updateForm({ classTeacherName: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="upo-rem" className={LABEL_CLASS}>
                          অফিস মন্তব্য (ঐচ্ছিক)
                        </label>
                        <input
                          id="upo-rem"
                          type="text"
                          value={formData.officeRemarks}
                          onChange={(e) => updateForm({ officeRemarks: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 5: Photo & Signatures */}
            {activeStep === 5 && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                  <h2 className="text-sm font-bold text-slate-900">
                    শিক্ষার্থীর পাসপোর্ট ছবি (৩৫×৪৫ মি.মি.)
                  </h2>
                  <PassportPhotoCropper
                    value={formData.studentPhotoDataUrl}
                    onChange={(url) => updateForm({ studentPhotoDataUrl: url })}
                    labelBn="পাসপোর্ট ছবি আপলোড ও ক্রপ করুন"
                    labelEn="Upload Passport Photo"
                    locale="bn"
                  />
                </div>

                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SignatureInput
                    label="আবেদনকারী শিক্ষার্থীর স্বাক্ষর"
                    value={formData.studentSignatureDataUrl}
                    onChange={(url) => updateForm({ studentSignatureDataUrl: url })}
                  />
                  <SignatureInput
                    label="পিতা / মাতা / অভিভাবকের স্বাক্ষর"
                    value={formData.guardianSignatureDataUrl}
                    onChange={(url) => updateForm({ guardianSignatureDataUrl: url })}
                  />
                </div>
              </div>
            )}

            {/* Bottom Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={activeStep <= 1}
                onClick={() => handleStepSelect(activeStep - 1)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>পূর্ববর্তী ধাপ</span>
              </button>

              {activeStep < 5 ? (
                <button
                  type="button"
                  onClick={() => handleStepSelect(activeStep + 1)}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
                >
                  <span>পরবর্তী ধাপ</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSubmitUpobritti}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
                  >
                    <Send className="w-4 h-4" />
                    <span>আবেদন জমা দিন</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                  >
                    <Download className="w-4 h-4 text-[#005A43]" />
                    <span>৫ পৃষ্ঠা PDF ডাউনলোড</span>
                  </button>
                </div>
              )}
            </div>

            {/* Related Internal Links */}
            <div className="p-4 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#005A43] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    অনলাইন ভর্তি ও রেজিস্ট্রেশন ফরম প্রয়োজন?
                  </p>
                  <p className="text-[11px] text-slate-500">
                    এনসিটিবি বিষয় তালিকা, ব্যানবেইস UID ও প্রবেশপত্রসহ ৫ পৃষ্ঠার ভর্তি ফরম।
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigateTo('/admission/form')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#005A43] bg-[#EDF5F2] border border-[#005A43]/25 rounded-lg hover:bg-[#DCECE6]"
                >
                  <span>ভর্তি ফরম</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/fees/')}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  বেতন ও ফি
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/notices/')}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  নোটিশ বোর্ড
                </button>
              </div>
            </div>
          </div>

          {/* Right Live Preview (5 cols) */}
          <div className="xl:col-span-5 xl:sticky xl:top-6">
            <UpobrittiLivePreview
              data={formData}
              activePage={previewPage}
              onChangePage={setPreviewPage}
            />
          </div>
        </div>
      </div>

      {/* Hidden Print / PDF Sheet Container */}
      <UpobrittiPrintSheets ref={printRef} data={formData} />

      <ExportProgressOverlay
        state={exportOverlay}
        onSaveAgain={() => {
          if (exportOverlay.blobUrl && exportOverlay.filename) {
            const a = document.createElement('a');
            a.href = exportOverlay.blobUrl;
            a.download = exportOverlay.filename;
            a.click();
          }
        }}
        onPrint={handlePrint}
        onRetry={handleExportPdf}
        onClose={() => setExportOverlay(INITIAL_EXPORT_OVERLAY)}
      />
    </div>
  );
};
