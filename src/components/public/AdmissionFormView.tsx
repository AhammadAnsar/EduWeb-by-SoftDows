/**
 * Official 5-Page Secondary School Admission & Registration Form (/admission/form)
 * Auto-populates all institution profile details directly from SchoolContext (`data.profile` & `data.admissionPortal`).
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileDown,
  FileText,
  Printer,
  RotateCcw,
  Send,
  UserPlus,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import {
  ACADEMIC_BORDER_OPTIONS,
  applyGenderStipendDefault,
  createInteractiveAdmissionData,
  createNextStudentForm,
  GRADE_OPTIONS,
  mapSchoolDatabaseToAdmissionProfile,
  recomputeGuardianOnVitalStatusChange,
  validateAdmissionForm,
  type AcademicBorderStyle,
  type AdmissionFormData,
} from '../../data/admissionFormSchema';
import { BANGLADESH_OCCUPATIONS } from '../../data/bangladeshOccupations';
import { browserFormNumberStore } from '../../utils/formNumberAllocator';
import { getDhakaAcademicYearOptions } from '../../utils/dhakaTime';
import {
  exportDomSheetsToA4Pdf,
  triggerBlobDownload,
} from '../../utils/officialSheetPdfExporter';
import { PassportPhotoCropper } from '../forms/PassportPhotoCropper';
import { BangladeshAddressControl } from '../forms/BangladeshAddressControl';
import {
  DigitIdInput,
  ScriptAwareNameInput,
  ThreePartDateSelect,
  validateBirthRegNo,
  validateParentNid,
} from '../forms/SharedFormControls';
import {
  ExportProgressOverlay,
  INITIAL_EXPORT_OVERLAY,
  type ExportOverlayState,
} from '../forms/ExportProgressOverlay';
import { AdmissionStipendHouseholdSection } from '../forms/admission/AdmissionStipendHouseholdSection';
import {
  AdmissionFeesSubjectsSection,
  AdmissionUidAdmitSection,
} from '../forms/admission/AdmissionSubjectsUidSection';
import { AdmissionLivePreview } from '../forms/admission/AdmissionLivePreview';
import { AdmissionPrintSheets } from '../forms/admission/AdmissionVectorDocument';
import type { AcademicGroupKey, AdmissionGradeKey, ReligionKey } from '../../data/admissionSubjectRules';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#005A43] focus:ring-2 focus:ring-[#005A43]/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-900 mb-1';

const STEP_META = [
  { id: 1, bn: '১. বিদ্যালয় ও ছবি', en: '1. School & Photo', previewPage: 1 as const },
  { id: 2, bn: '২. শিক্ষার্থীর তথ্য', en: '2. Student Info', previewPage: 1 as const },
  { id: 3, bn: '৩. পিতা-মাতা ও অভিভাবক', en: '3. Parents & Guardian', previewPage: 1 as const },
  { id: 4, bn: '৪. ঠিকানা', en: '4. Addresses', previewPage: 2 as const },
  { id: 5, bn: '৫. পূর্ববর্তী স্কুল', en: '5. Prior School', previewPage: 2 as const },
  { id: 6, bn: '৬. উপবৃত্তি ও পরিবার', en: '6. Stipend & Family', previewPage: 2 as const },
  { id: 7, bn: '৭. ফি, বিষয় ও স্বাক্ষর', en: '7. Fees & Subjects', previewPage: 3 as const },
  { id: 8, bn: '৮. UID ও প্রবেশপত্র', en: '8. UID & Admit Card', previewPage: 4 as const },
];

export const AdmissionFormView: React.FC = () => {
  const { data: schoolData, language, navigateTo, submitAdmissionApplication } = useSchool();
  const isBn = language === 'bn';
  const locale: 'bn' | 'en' = isBn ? 'bn' : 'en';

  const yearOptions = useMemo(() => getDhakaAcademicYearOptions(), []);

  const draftIdRef = useRef<string>(`adm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  const [formData, setFormData] = useState<AdmissionFormData>(() =>
    createInteractiveAdmissionData(schoolData)
  );

  // Sync sequential form number preview whenever EIIN, academicYear, or auto-mode changes
  useEffect(() => {
    if (formData.formNumberMode !== 'auto') return;
    let active = true;
    browserFormNumberStore
      .peekNext(formData.school.eiin, formData.academicYear, draftIdRef.current)
      .then((res) => {
        if (active && res.formNo) {
          setFormData((prev) =>
            prev.formNumberMode === 'auto' && prev.formNumber !== res.formNo
              ? { ...prev, formNumber: res.formNo }
              : prev
          );
        }
      });
    return () => {
      active = false;
    };
  }, [formData.school.eiin, formData.academicYear, formData.formNumberMode]);

  // Keep school profile synchronized whenever SchoolContext profile loads/changes
  useEffect(() => {
    const mapped = mapSchoolDatabaseToAdmissionProfile(schoolData);
    setFormData((prev) => ({
      ...prev,
      school: {
        ...prev.school,
        ...mapped,
      },
      admitExamCenter: prev.admitExamCenter || mapped.nameBn,
    }));
  }, [schoolData]);

  const [activeStep, setActiveStep] = useState<number>(1);
  const [previewPage, setPreviewPage] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [exportOverlay, setExportOverlay] = useState<ExportOverlayState>(INITIAL_EXPORT_OVERLAY);
  const [lastExportBlank, setLastExportBlank] = useState(false);
  const [submitState, setSubmitState] = useState<{
    status: 'idle' | 'error' | 'submitted';
    trackingId?: string;
    submittedAt?: string;
    errors?: { step: number; message: string }[];
  }>({ status: 'idle' });

  const filledPrintRef = useRef<HTMLDivElement>(null);
  const blankPrintRef = useRef<HTMLDivElement>(null);

  const issues = useMemo(() => validateAdmissionForm(formData), [formData]);

  const updateForm = (patch: Partial<AdmissionFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleStepSelect = (stepId: number) => {
    setActiveStep(stepId);
    const meta = STEP_META.find((s) => s.id === stepId);
    if (meta) setPreviewPage(meta.previewPage);
  };

  const handleAcademicYearChange = (nextYear: string) => {
    updateForm({ academicYear: nextYear });
  };

  const handleVitalChange = (field: 'fatherAlive' | 'motherAlive', alive: boolean) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: alive };
      const guardianPatch = recomputeGuardianOnVitalStatusChange(updated);
      return { ...updated, ...guardianPatch };
    });
  };

  const handleGenderChange = (nextGender: 'male' | 'female' | 'other') => {
    setFormData((prev) => ({
      ...prev,
      ...applyGenderStipendDefault(prev, nextGender),
    }));
  };

  const handleExportPdf = async (blank: boolean) => {
    setLastExportBlank(blank);
    const container = blank ? blankPrintRef.current : filledPrintRef.current;
    if (!container) return;

    const sheets = Array.from(container.querySelectorAll<HTMLElement>('.official-print-page'));
    if (!sheets.length) return;

    const safeStudent = (formData.studentNameEn || 'student')
      .trim()
      .replace(/[^A-Za-z0-9_-]+/g, '_')
      .toLowerCase();
    const filename = blank
      ? `admission-form-blank-${formData.school.eiin || 'school'}-${formData.academicYear}.pdf`
      : `admission-form-${formData.formNumber || safeStudent}.pdf`;

    setExportOverlay({
      status: 'generating',
      format: 'pdf',
      title: blank
        ? 'খালি ভর্তি ফরম (৫ পৃষ্ঠা A4 PDF)'
        : 'পূর্ণাঙ্গ ভর্তি ফরম (৫ পৃষ্ঠা A4 PDF)',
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

      if (!blank) {
        if (formData.formNumberMode === 'auto') {
          const committed = await browserFormNumberStore.commitAuto(
            formData.school.eiin,
            formData.academicYear,
            draftIdRef.current,
            formData.formNumber
          );
          if (committed.formNo && committed.formNo !== formData.formNumber) {
            setFormData((prev) => ({ ...prev, formNumber: committed.formNo }));
          }
        } else if (formData.formNumber.trim()) {
          await browserFormNumberStore.commitManual(
            formData.school.eiin,
            formData.academicYear,
            draftIdRef.current,
            formData.formNumber
          );
        }
      }

      const blobUrl = triggerBlobDownload(result.blob, result.filename);
      setExportOverlay({
        status: 'ready',
        format: 'pdf',
        title: blank ? 'খালি ফরম প্রস্তুত' : 'ভর্তি ফরম PDF প্রস্তুত',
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

  const handleNextStudent = async () => {
    await browserFormNumberStore.commitAuto(
      formData.school.eiin,
      formData.academicYear,
      draftIdRef.current,
      formData.formNumber
    );
    draftIdRef.current = `adm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const nextRes = await browserFormNumberStore.peekNext(
      formData.school.eiin,
      formData.academicYear,
      draftIdRef.current
    );
    setFormData((prev) => createNextStudentForm(prev, nextRes.formNo || prev.formNumber));
    setActiveStep(1);
    setPreviewPage(1);
  };

  const handleResetAll = async () => {
    const fresh = createInteractiveAdmissionData(schoolData);
    draftIdRef.current = `adm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const seq = await browserFormNumberStore.peekNext(
      fresh.school.eiin,
      fresh.academicYear,
      draftIdRef.current
    );
    setFormData({ ...fresh, formNumber: seq.formNo || fresh.formNumber });
    setActiveStep(1);
    setPreviewPage(1);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSubmitApplication = async () => {
    const valIssues = validateAdmissionForm(formData).map((iss) => ({
      step: iss.step,
      message: isBn ? iss.messageBn : iss.messageEn,
    }));

    const contactPhone = (
      formData.guardianRelation === 'father'
        ? formData.fatherMobile
        : formData.guardianRelation === 'mother'
        ? formData.motherMobile
        : formData.guardianMobile || formData.fatherMobile || formData.motherMobile
    ).trim();

    if (!contactPhone) {
      valIssues.push({
        step: 3,
        message: isBn
          ? 'অভিভাবকের সক্রিয় মোবাইল নম্বর পূরণ করুন।'
          : 'Please enter an active guardian mobile number.',
      });
    }

    if (valIssues.length > 0) {
      setSubmitState({ status: 'error', errors: valIssues });
      handleStepSelect(valIssues[0].step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      let committedFormNo = formData.formNumber;
      if (formData.formNumberMode === 'auto') {
        const committed = await browserFormNumberStore.commitAuto(
          formData.school.eiin,
          formData.academicYear,
          draftIdRef.current,
          formData.formNumber
        );
        if (committed.formNo) {
          committedFormNo = committed.formNo;
        }
      } else if (formData.formNumber.trim()) {
        await browserFormNumberStore.commitManual(
          formData.school.eiin,
          formData.academicYear,
          draftIdRef.current,
          formData.formNumber
        );
      }

      const finalSnapshot: AdmissionFormData = {
        ...formData,
        formNumber: committedFormNo,
      };
      if (committedFormNo !== formData.formNumber) {
        setFormData(finalSnapshot);
      }

      const gradeMeta = GRADE_OPTIONS.find((g) => g.value === formData.targetGrade);
      const classLabel = gradeMeta ? gradeMeta.labelBn : `${formData.targetGrade}ম শ্রেণি`;
      const departmentLabel =
        formData.academicGroup === 'science'
          ? 'বিজ্ঞান'
          : formData.academicGroup === 'humanities'
          ? 'মানবিক'
          : formData.academicGroup === 'business'
          ? 'ব্যবসায় শিক্ষা'
          : 'সাধারণ';

      const religionLabel =
        formData.religion === 'islam'
          ? 'ইসলাম'
          : formData.religion === 'hindu'
          ? 'হিন্দু'
          : formData.religion === 'buddhist'
          ? 'বৌদ্ধ'
          : formData.religion === 'christian'
          ? 'খ্রিস্টান'
          : 'অন্যান্য';

      const quotaLabel = formData.quotaFreedomFighter
        ? 'বীর মুক্তিযোদ্ধা কোটা'
        : formData.hasDisability
        ? 'বিশেষ চাহিদাসম্পন্ন'
        : formData.ethnicMinority
        ? 'ক্ষুদ্র নৃগোষ্ঠী'
        : formData.quotaOrphan
        ? 'এতিম'
        : 'সাধারণ';

      const addr = formData.presentAddress;
      const presentAddressSummary = [
        addr.houseHolding,
        addr.villageRoad,
        addr.unionMunicipality,
        addr.upazilaThana,
        addr.district,
      ]
        .filter(Boolean)
        .join(', ');

      const record = submitAdmissionApplication({
        studentNameBn: formData.studentNameBn.trim(),
        studentNameEn: formData.studentNameEn.trim(),
        birthRegNo: formData.birthRegNo.trim(),
        dob: formData.dateOfBirth.trim(),
        gender:
          formData.gender === 'female'
            ? 'ছাত্রী'
            : formData.gender === 'male'
            ? 'ছাত্র'
            : 'অন্যান্য',
        religion: religionLabel,
        bloodGroup: formData.bloodGroup || '—',
        applyingClass: classLabel,
        department: departmentLabel,
        quota: quotaLabel,
        fatherNameBn: formData.fatherNameBn.trim() || formData.fatherNameEn.trim(),
        fatherNid: formData.fatherNid.trim() || undefined,
        motherNameBn: formData.motherNameBn.trim() || formData.motherNameEn.trim(),
        guardianMobile: contactPhone,
        altMobile:
          formData.motherMobile.trim() && formData.motherMobile.trim() !== contactPhone
            ? formData.motherMobile.trim()
            : undefined,
        prevSchoolName: formData.prevSchoolName.trim() || '—',
        prevClassResult: formData.prevResultOrGpa.trim() || '—',
        presentAddress: presentAddressSummary || '—',
        photoDataUrl: formData.studentPhotoDataUrl || undefined,
        formNumber: committedFormNo,
        fullFormData: finalSnapshot,
      });

      setSubmitState({
        status: 'submitted',
        trackingId: record.trackingId,
        submittedAt: record.submittedAt,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitState({
        status: 'error',
        errors: [
          {
            step: activeStep,
            message: isBn
              ? 'আবেদন সংরক্ষণে সাময়িক ত্রুটি হয়েছে। আপনার তথ্য অক্ষুণ্ণ রয়েছে—পুনরায় চেষ্টা করুন।'
              : 'Could not save the application. Your inputs are preserved—please try again.',
          },
        ],
      });
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      {/* Top Institutional Editorial Header */}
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
                  <span>{isBn ? 'ভর্তি নির্দেশিকা' : 'Admission Guide'}</span>
                </button>
                <span className="text-slate-300">/</span>
                <span className="text-slate-600">
                  {isBn ? 'অফিশিয়াল ৫ পৃষ্ঠার ভর্তি ফরম' : 'Official 5-Page Admission Form'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {isBn
                  ? `${formData.school.nameBn} — শিক্ষার্থী ভর্তি ও রেজিস্ট্রেশন ফরম`
                  : `${formData.school.nameEn || formData.school.nameBn} — Official Admission Form`}
              </h1>
              <p className="text-sm text-slate-600 max-w-3xl">
                {isBn
                  ? `EIIN ${formData.school.eiin || '—'} • এনসিটিবি বিষয় তালিকা, উপবৃত্তি (HSP-MIS), ব্যানবেইস UID ও প্রবেশপত্রসহ পূর্ণাঙ্গ ৫ পৃষ্ঠার A4 প্রিন্ট ও PDF ফরম। সকল তথ্য কেবল আপনার ব্রাউজারেই থাকে।`
                  : `EIIN ${formData.school.eiin || '—'} • Complete 5-page A4 official form with NCTB subjects, HSP-MIS stipend, BANBEIS UID & Admit Card. Processed 100% locally.`}
              </p>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSubmitApplication}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isBn ? 'আবেদন জমা দিন' : 'Submit Application'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportPdf(false)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4 text-[#005A43]" />
                <span>{isBn ? '৫ পৃষ্ঠা PDF' : '5-Page PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportPdf(true)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <FileDown className="w-4 h-4 text-[#005A43]" />
                <span>{isBn ? 'খালি ফরম' : 'Blank PDF'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Printer className="w-4 h-4 text-[#005A43]" />
                <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
              </button>
              <button
                type="button"
                onClick={handleNextStudent}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                title={isBn ? 'বর্তমান স্কুলের তথ্য রেখে নতুন শিক্ষার্থীর ফরম শুরু করুন' : 'Start next student'}
              >
                <UserPlus className="w-4 h-4" />
                <span>{isBn ? 'নতুন শিক্ষার্থী' : 'Next Student'}</span>
              </button>
            </div>
          </div>

          {/* Stepper Bar */}
          <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {STEP_META.map((step) => {
              const isCurrent = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleStepSelect(step.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap transition-colors ${
                    isCurrent
                      ? 'bg-[#005A43] text-white border-[#005A43]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#005A43]/50 hover:text-[#005A43]'
                  }`}
                >
                  {isBn ? step.bn : step.en}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Form Wizard (Left 7 cols) + Live A4 Preview (Right 5 cols) */}
      <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Form Column */}
          <div className="xl:col-span-7 space-y-5">
            {/* Submission Success Banner */}
            {submitState.status === 'submitted' && submitState.trackingId && (
              <div className="p-4 sm:p-5 bg-[#EDF5F2] border border-[#005A43] rounded-xl space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#005A43] shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <h2 className="text-sm font-bold text-[#004433]">
                      {isBn
                        ? 'ভর্তি আবেদন সফলভাবে জমা ও সংরক্ষিত হয়েছে'
                        : 'Admission Application Submitted Successfully'}
                    </h2>
                    <p className="text-xs text-slate-700">
                      {isBn
                        ? 'আপনার ট্র্যাকিং নম্বর সংরক্ষণ করুন এবং ৫ পৃষ্ঠার পূর্ণাঙ্গ ফরমটি প্রিন্ট বা PDF ডাউনলোড করে বিদ্যালয়ের অফিসে জমা দিন।'
                        : 'Save your tracking ID and download or print the 5-page official form.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <span className="px-3 py-1 bg-white border border-[#005A43]/30 rounded font-mono text-xs font-bold text-[#004433]">
                        ট্র্যাকিং আইডি: {submitState.trackingId}
                      </span>
                      <span className="px-3 py-1 bg-white border border-slate-200 rounded font-mono text-xs text-slate-700">
                        ফরম নং: {formData.formNumber}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleExportPdf(false)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isBn ? '৫ পৃষ্ঠা PDF ডাউনলোড' : 'Download 5-Page PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#005A43]" />
                    <span>{isBn ? 'প্রিন্ট করুন' : 'Print'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Submission Validation Error Banner */}
            {submitState.status === 'error' && submitState.errors && submitState.errors.length > 0 && (
              <div className="p-4 bg-red-50 border border-red-300 rounded-xl flex items-start gap-2.5 text-xs text-red-900">
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="font-bold">
                    {isBn
                      ? 'আবেদন জমা দেওয়ার আগে নিচের আবশ্যক তথ্যগুলো সঠিকভাবে পূরণ করুন (আপনার পূরণকৃত তথ্য অক্ষুণ্ণ আছে):'
                      : 'Please fix the following required fields before submitting (your inputs are preserved):'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {submitState.errors.map((err, idx) => (
                      <button
                        key={idx}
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

            {/* Validation Notice Strip */}
            {submitState.status !== 'error' && issues.length > 0 && (
              <div className="p-3.5 bg-white border border-amber-300 rounded-xl flex items-start gap-2.5 text-xs text-slate-800">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">
                    {isBn
                      ? `জমা ও প্রিন্টের আগে ${issues.length}টি আবশ্যক তথ্য পূরণ করুন:`
                      : `${issues.length} required field(s) remaining:`}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {issues.map((iss, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleStepSelect(iss.step)}
                        className="px-2 py-0.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded text-[11px] font-medium text-amber-900"
                      >
                        {isBn ? iss.messageBn : iss.messageEn}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 1: School Info, Form Number, Academic Border & Photo */}
            {activeStep === 1 && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        {isBn ? 'বিদ্যালয় পরিচিতি (স্বয়ংক্রিয়ভাবে যুক্ত)' : 'Institution Profile (Auto-Loaded)'}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {isBn
                          ? 'বিদ্যালয়ের ডাটাবেস থেকে নাম, EIIN ও ঠিকানা স্বয়ংক্রিয়ভাবে বসানো হয়েছে।'
                          : 'Loaded directly from this school profile.'}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#005A43]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>EIIN: {formData.school.eiin || '—'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="adm-year" className={LABEL_CLASS}>
                        {isBn ? 'শিক্ষাবর্ষ' : 'Academic Year'}
                      </label>
                      <select
                        id="adm-year"
                        value={formData.academicYear}
                        onChange={(e) => handleAcademicYearChange(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        {yearOptions.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="adm-form-no" className={LABEL_CLASS}>
                        {isBn ? 'ফরম নম্বর (স্বয়ংক্রিয় / ম্যানুয়াল)' : 'Form Number'}
                      </label>
                      <input
                        id="adm-form-no"
                        type="text"
                        value={formData.formNumber}
                        onChange={(e) =>
                          updateForm({ formNumber: e.target.value, formNumberMode: 'manual' })
                        }
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>

                    <div>
                      <label htmlFor="adm-border" className={LABEL_CLASS}>
                        {isBn ? 'পৃষ্ঠার একাডেমিক বর্ডার' : 'Academic Page Border'}
                      </label>
                      <select
                        id="adm-border"
                        value={formData.academicBorder}
                        onChange={(e) =>
                          updateForm({ academicBorder: e.target.value as AcademicBorderStyle })
                        }
                        className={INPUT_CLASS}
                      >
                        {ACADEMIC_BORDER_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {isBn ? opt.labelBn : opt.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="adm-grade" className={LABEL_CLASS}>
                        {isBn ? 'ভর্তিচ্ছু শ্রেণি' : 'Target Grade'}
                      </label>
                      <select
                        id="adm-grade"
                        value={formData.targetGrade}
                        onChange={(e) => {
                          const nextGrade = e.target.value as AdmissionGradeKey;
                          updateForm({
                            targetGrade: nextGrade,
                            academicGroup:
                              nextGrade === '9' || nextGrade === '10'
                                ? formData.academicGroup === 'general'
                                  ? 'science'
                                  : formData.academicGroup
                                : 'general',
                          });
                        }}
                        className={INPUT_CLASS}
                      >
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g.value} value={g.value}>
                            {isBn ? g.labelBn : g.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="adm-group" className={LABEL_CLASS}>
                        {isBn ? 'বিভাগ (৯ম–১০ম শ্রেণির জন্য)' : 'Academic Group'}
                      </label>
                      <select
                        id="adm-group"
                        value={formData.academicGroup}
                        onChange={(e) =>
                          updateForm({ academicGroup: e.target.value as AcademicGroupKey })
                        }
                        disabled={
                          formData.targetGrade !== '9' && formData.targetGrade !== '10'
                        }
                        className={`${INPUT_CLASS} disabled:bg-slate-100 disabled:text-slate-500`}
                      >
                        <option value="general">{isBn ? 'সাধারণ (৬ষ্ঠ–৮ম)' : 'General (6–8)'}</option>
                        <option value="science">{isBn ? 'বিজ্ঞান' : 'Science'}</option>
                        <option value="humanities">{isBn ? 'মানবিক' : 'Humanities'}</option>
                        <option value="business">{isBn ? 'ব্যবসায় শিক্ষা' : 'Business Studies'}</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="adm-shift" className={LABEL_CLASS}>
                        {isBn ? 'শিফট' : 'Shift'}
                      </label>
                      <select
                        id="adm-shift"
                        value={formData.shift}
                        onChange={(e) =>
                          updateForm({ shift: e.target.value as 'morning' | 'day' })
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="day">{isBn ? 'দিবা (Day)' : 'Day'}</option>
                        <option value="morning">{isBn ? 'প্রভাতী (Morning)' : 'Morning'}</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="adm-version" className={LABEL_CLASS}>
                        {isBn ? 'মাধ্যম / ভার্সন' : 'Version'}
                      </label>
                      <select
                        id="adm-version"
                        value={formData.version || 'bn'}
                        onChange={(e) =>
                          updateForm({ version: e.target.value as 'bn' | 'en' })
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="bn">{isBn ? 'বাংলা মাধ্যম' : 'Bangla Version'}</option>
                        <option value="en">{isBn ? 'ইংরেজি ভার্সন' : 'English Version'}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 35:45 Passport Photo Cropper */}
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    {isBn ? 'শিক্ষার্থীর পাসপোর্ট ছবি (৩৫×৪৫ মি.মি.)' : 'Student Passport Photo (35x45mm)'}
                  </h3>
                  <PassportPhotoCropper
                    value={formData.studentPhotoDataUrl}
                    onChange={(url) => updateForm({ studentPhotoDataUrl: url })}
                    labelBn="ছবি আপলোড ও ক্রপ করুন"
                    labelEn="Upload & Crop Photo"
                    locale={locale}
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Student Details */}
            {activeStep === 2 && (
              <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                <h2 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2.5">
                  {isBn
                    ? 'শিক্ষার্থীর ব্যক্তিগত তথ্যাবলি (জন্ম নিবন্ধন অনুযায়ী)'
                    : 'Student Personal Information (As per Birth Registration)'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <ScriptAwareNameInput
                    id="stu-name-bn"
                    label={isBn ? 'শিক্ষার্থীর নাম (বাংলায়) *' : 'Student Name (Bengali) *'}
                    script="bn"
                    locale={locale}
                    value={formData.studentNameBn}
                    onChange={(val) => updateForm({ studentNameBn: val })}
                    placeholder="যেমন: তানজিলা আক্তার"
                  />
                  <ScriptAwareNameInput
                    id="stu-name-en"
                    label={isBn ? 'শিক্ষার্থীর নাম (ইংরেজি বড় অক্ষরে) *' : 'Student Name (UPPERCASE) *'}
                    script="en"
                    locale={locale}
                    uppercaseHint
                    value={formData.studentNameEn}
                    onChange={(val) => updateForm({ studentNameEn: val })}
                    placeholder="TANZILA AKTER"
                  />
                  <DigitIdInput
                    id="stu-brn"
                    label={isBn ? '১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন নম্বর' : '17-Digit Online BRN'}
                    locale={locale}
                    value={formData.birthRegNo}
                    onChange={(val) => updateForm({ birthRegNo: val })}
                    validator={validateBirthRegNo}
                    placeholder="20131918701234567"
                  />
                  <ThreePartDateSelect
                    idPrefix="stu-dob"
                    label={isBn ? 'জন্ম তারিখ' : 'Date of Birth'}
                    locale={locale}
                    value={formData.dateOfBirth}
                    minYear={2005}
                    maxYear={2022}
                    disallowFuture
                    onChange={(val) => updateForm({ dateOfBirth: val })}
                  />
                  <div>
                    <label htmlFor="stu-gender" className={LABEL_CLASS}>
                      {isBn ? 'লিঙ্গ' : 'Gender'}
                    </label>
                    <select
                      id="stu-gender"
                      value={formData.gender}
                      onChange={(e) =>
                        handleGenderChange(e.target.value as 'male' | 'female' | 'other')
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="female">{isBn ? 'ছাত্রী (নারী)' : 'Female'}</option>
                      <option value="male">{isBn ? 'ছাত্র (পুরুষ)' : 'Male'}</option>
                      <option value="other">{isBn ? 'অন্যান্য' : 'Other'}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="stu-religion" className={LABEL_CLASS}>
                      {isBn ? 'ধর্ম' : 'Religion'}
                    </label>
                    <select
                      id="stu-religion"
                      value={formData.religion}
                      onChange={(e) => updateForm({ religion: e.target.value as ReligionKey })}
                      className={INPUT_CLASS}
                    >
                      <option value="islam">{isBn ? 'ইসলাম' : 'Islam'}</option>
                      <option value="hindu">{isBn ? 'হিন্দু' : 'Hinduism'}</option>
                      <option value="buddhist">{isBn ? 'বৌদ্ধ' : 'Buddhism'}</option>
                      <option value="christian">{isBn ? 'খ্রিস্টান' : 'Christianity'}</option>
                      <option value="other">{isBn ? 'অন্যান্য' : 'Other'}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="stu-blood" className={LABEL_CLASS}>
                      {isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}
                    </label>
                    <select
                      id="stu-blood"
                      value={formData.bloodGroup}
                      onChange={(e) => updateForm({ bloodGroup: e.target.value })}
                      className={INPUT_CLASS}
                    >
                      <option value="">{isBn ? 'জানা নেই' : 'Unknown'}</option>
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="stu-nat" className={LABEL_CLASS}>
                      {isBn ? 'জাতীয়তা' : 'Nationality'}
                    </label>
                    <input
                      id="stu-nat"
                      type="text"
                      value={formData.nationality}
                      onChange={(e) => updateForm({ nationality: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="stu-marital" className={LABEL_CLASS}>
                      {isBn ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
                    </label>
                    <select
                      id="stu-marital"
                      value={formData.maritalStatus || 'অবিবাহিত'}
                      onChange={(e) =>
                        updateForm({
                          maritalStatus: e.target.value as AdmissionFormData['maritalStatus'],
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="অবিবাহিত">অবিবাহিত</option>
                      <option value="বিবাহিত">বিবাহিত</option>
                      <option value="বিধবা">বিধবা</option>
                      <option value="তালাকপ্রাপ্ত">তালাকপ্রাপ্ত</option>
                    </select>
                  </div>
                </div>

                {/* Special Categories & Quotas */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <span className={LABEL_CLASS}>
                    {isBn ? 'বিশেষ চাহিদা, শ্রেণিবিভাগ ও কোটা (প্রযোজ্য হলে টিক দিন)' : 'Special Categories & Quotas'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {[
                      { key: 'quotaCatchment', bn: 'ক্যাচমেন্ট এরিয়া (স্থানীয়)' },
                      { key: 'quotaSibling', bn: 'অত্র বিদ্যালয়ে ভাই-বোন আছে' },
                      { key: 'quotaFreedomFighter', bn: 'মুক্তিযোদ্ধা কোটা' },
                      { key: 'quotaJulyFighter', bn: 'জুলাইযোদ্ধা (শহীদ/আহত পরিবার)' },
                      { key: 'quotaOrphan', bn: 'এতিম / পিতৃহীন' },
                      { key: 'hasDisability', bn: 'বিশেষ চাহিদাসম্পন্ন / প্রতিবন্ধী' },
                      { key: 'hasSubornaCard', bn: 'সুবর্ণ নাগরিক কার্ড আছে' },
                      { key: 'ethnicMinority', bn: 'ক্ষুদ্র নৃ-গোষ্ঠী' },
                    ].map((item) => {
                      const k = item.key as keyof AdmissionFormData;
                      return (
                        <label
                          key={item.key}
                          className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/60 text-xs text-slate-800 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(formData[k])}
                            onChange={(e) => updateForm({ [k]: e.target.checked } as Partial<AdmissionFormData>)}
                            className="w-4 h-4 accent-[#005A43]"
                          />
                          <span>{item.bn}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['কর্মজীবী', 'ভূমিহীন', 'নদী ভাঙন', 'দুর্যোগ কবলিত', 'দারিদ্র্য সীমার নিচে'].map(
                      (cat) => {
                        const list = formData.specialCategories || [];
                        const active = list.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              updateForm({
                                specialCategories: active
                                  ? list.filter((x) => x !== cat)
                                  : [...list, cat],
                              })
                            }
                            className={`px-2.5 py-1.5 text-xs rounded-md border ${
                              active
                                ? 'bg-[#EDF5F2] border-[#005A43] text-[#005A43] font-semibold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      }
                    )}
                  </div>
                  {formData.hasDisability && (
                    <input
                      type="text"
                      value={formData.disabilityType}
                      onChange={(e) => updateForm({ disabilityType: e.target.value })}
                      placeholder={isBn ? 'প্রতিবন্ধিতার ধরন উল্লেখ করুন' : 'Specify disability type'}
                      className={INPUT_CLASS}
                    />
                  )}
                  {formData.ethnicMinority && (
                    <input
                      type="text"
                      value={formData.ethnicGroupName}
                      onChange={(e) => updateForm({ ethnicGroupName: e.target.value })}
                      placeholder={isBn ? 'ক্ষুদ্র নৃ-গোষ্ঠীর নাম উল্লেখ করুন' : 'Specify ethnic group'}
                      className={INPUT_CLASS}
                    />
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: Parents & Dynamic Legal Guardian */}
            {activeStep === 3 && (
              <div className="space-y-5">
                {/* Father */}
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <h3 className="text-sm font-bold text-slate-900">
                      {isBn ? 'পিতার তথ্য' : "Father's Information"}
                    </h3>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.fatherAlive}
                        onChange={(e) => handleVitalChange('fatherAlive', e.target.checked)}
                        className="w-4 h-4 accent-[#005A43]"
                      />
                      <span>{isBn ? 'জীবিত' : 'Alive'}</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ScriptAwareNameInput
                      id="f-name-bn"
                      label={isBn ? 'পিতার নাম (বাংলায়)' : "Father's Name (BN)"}
                      script="bn"
                      locale={locale}
                      value={formData.fatherNameBn}
                      onChange={(val) => updateForm({ fatherNameBn: val })}
                    />
                    <ScriptAwareNameInput
                      id="f-name-en"
                      label={isBn ? 'পিতার নাম (ইংরেজি বড় অক্ষরে)' : "Father's Name (EN)"}
                      script="en"
                      locale={locale}
                      uppercaseHint
                      value={formData.fatherNameEn}
                      onChange={(val) => updateForm({ fatherNameEn: val })}
                    />
                    <DigitIdInput
                      id="f-nid"
                      label={isBn ? 'পিতার এনআইডি নম্বর' : "Father's NID"}
                      locale={locale}
                      value={formData.fatherNid}
                      onChange={(val) => updateForm({ fatherNid: val })}
                      validator={validateParentNid}
                    />
                    <div>
                      <label htmlFor="f-mob" className={LABEL_CLASS}>
                        {isBn ? 'পিতার মোবাইল নম্বর' : "Father's Mobile"}
                      </label>
                      <input
                        id="f-mob"
                        type="tel"
                        value={formData.fatherMobile}
                        onChange={(e) => updateForm({ fatherMobile: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-occ" className={LABEL_CLASS}>
                        {isBn ? 'পেশা' : 'Occupation'}
                      </label>
                      <select
                        id="f-occ"
                        value={formData.fatherOccupation}
                        onChange={(e) => updateForm({ fatherOccupation: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        <option value="">{isBn ? '-- নির্বাচন করুন --' : '-- Select --'}</option>
                        {BANGLADESH_OCCUPATIONS.map((o) => (
                          <option key={o.id} value={isBn ? o.labelBn : o.labelEn}>
                            {isBn ? o.labelBn : o.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="f-inc" className={LABEL_CLASS}>
                        {isBn ? 'মাসিক আয় (টাকা)' : 'Monthly Income (BDT)'}
                      </label>
                      <input
                        id="f-inc"
                        type="text"
                        value={formData.fatherMonthlyIncome}
                        onChange={(e) => updateForm({ fatherMonthlyIncome: e.target.value })}
                        placeholder="১৫,০০০"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-dob" className={LABEL_CLASS}>
                        {isBn ? 'পিতার জন্ম তারিখ (ঐচ্ছিক)' : "Father's DOB"}
                      </label>
                      <input
                        id="f-dob"
                        type="text"
                        value={formData.fatherDob || ''}
                        onChange={(e) => updateForm({ fatherDob: e.target.value })}
                        placeholder="DD/MM/YYYY"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-edu" className={LABEL_CLASS}>
                        {isBn ? 'শিক্ষাগত যোগ্যতা ও কর্মস্থল' : 'Education / Workplace'}
                      </label>
                      <input
                        id="f-edu"
                        type="text"
                        value={formData.fatherEducation || ''}
                        onChange={(e) => updateForm({ fatherEducation: e.target.value })}
                        placeholder={isBn ? 'যেমন: এইচএসসি / স্থানীয় বাজার' : 'Education / Workplace'}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                {/* Mother */}
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <h3 className="text-sm font-bold text-slate-900">
                      {isBn ? 'মাতার তথ্য' : "Mother's Information"}
                    </h3>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.motherAlive}
                        onChange={(e) => handleVitalChange('motherAlive', e.target.checked)}
                        className="w-4 h-4 accent-[#005A43]"
                      />
                      <span>{isBn ? 'জীবিত' : 'Alive'}</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ScriptAwareNameInput
                      id="m-name-bn"
                      label={isBn ? 'মাতার নাম (বাংলায়)' : "Mother's Name (BN)"}
                      script="bn"
                      locale={locale}
                      value={formData.motherNameBn}
                      onChange={(val) => updateForm({ motherNameBn: val })}
                    />
                    <ScriptAwareNameInput
                      id="m-name-en"
                      label={isBn ? 'মাতার নাম (ইংরেজি বড় অক্ষরে)' : "Mother's Name (EN)"}
                      script="en"
                      locale={locale}
                      uppercaseHint
                      value={formData.motherNameEn}
                      onChange={(val) => updateForm({ motherNameEn: val })}
                    />
                    <DigitIdInput
                      id="m-nid"
                      label={isBn ? 'মাতার এনআইডি নম্বর' : "Mother's NID"}
                      locale={locale}
                      value={formData.motherNid}
                      onChange={(val) => updateForm({ motherNid: val })}
                      validator={validateParentNid}
                    />
                    <div>
                      <label htmlFor="m-mob" className={LABEL_CLASS}>
                        {isBn ? 'মাতার মোবাইল নম্বর' : "Mother's Mobile"}
                      </label>
                      <input
                        id="m-mob"
                        type="tel"
                        value={formData.motherMobile}
                        onChange={(e) => updateForm({ motherMobile: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="m-occ" className={LABEL_CLASS}>
                        {isBn ? 'পেশা' : 'Occupation'}
                      </label>
                      <select
                        id="m-occ"
                        value={formData.motherOccupation}
                        onChange={(e) => updateForm({ motherOccupation: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        <option value="">{isBn ? '-- নির্বাচন করুন --' : '-- Select --'}</option>
                        {BANGLADESH_OCCUPATIONS.map((o) => (
                          <option key={o.id} value={isBn ? o.labelBn : o.labelEn}>
                            {isBn ? o.labelBn : o.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="m-inc" className={LABEL_CLASS}>
                        {isBn ? 'মাসিক আয় (টাকা)' : 'Monthly Income (BDT)'}
                      </label>
                      <input
                        id="m-inc"
                        type="text"
                        value={formData.motherMonthlyIncome}
                        onChange={(e) => updateForm({ motherMonthlyIncome: e.target.value })}
                        placeholder="প্রযোজ্য হলে"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="m-dob" className={LABEL_CLASS}>
                        {isBn ? 'মাতার জন্ম তারিখ (ঐচ্ছিক)' : "Mother's DOB"}
                      </label>
                      <input
                        id="m-dob"
                        type="text"
                        value={formData.motherDob || ''}
                        onChange={(e) => updateForm({ motherDob: e.target.value })}
                        placeholder="DD/MM/YYYY"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label htmlFor="m-edu" className={LABEL_CLASS}>
                        {isBn ? 'শিক্ষাগত যোগ্যতা ও কর্মস্থল' : 'Education / Workplace'}
                      </label>
                      <input
                        id="m-edu"
                        type="text"
                        value={formData.motherEducation || ''}
                        onChange={(e) => updateForm({ motherEducation: e.target.value })}
                        placeholder={isBn ? 'যেমন: এসএসসি' : 'Education / Workplace'}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  {(!formData.fatherAlive || !formData.motherAlive) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                      <div>
                        <label htmlFor="p-death-yr" className={LABEL_CLASS}>
                          {isBn ? 'পিতা/মাতার মৃত্যুর সাল' : 'Year of Death'}
                        </label>
                        <input
                          id="p-death-yr"
                          type="text"
                          value={formData.parentDeathYear || ''}
                          onChange={(e) => updateForm({ parentDeathYear: e.target.value })}
                          placeholder="২০২০"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="p-death-cause" className={LABEL_CLASS}>
                          {isBn ? 'মৃত্যুর কারণ' : 'Cause of Death'}
                        </label>
                        <select
                          id="p-death-cause"
                          value={formData.parentDeathCause || ''}
                          onChange={(e) =>
                            updateForm({
                              parentDeathCause: e.target.value as '' | 'natural' | 'accident',
                            })
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="">{isBn ? 'নির্বাচন করুন' : 'Select'}</option>
                          <option value="natural">{isBn ? 'স্বাভাবিক মৃত্যু' : 'Natural'}</option>
                          <option value="accident">{isBn ? 'দুর্ঘটনা / অকাল মৃত্যু' : 'Accident'}</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Guardian */}
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <h3 className="text-sm font-bold text-slate-900">
                      {isBn ? 'আইনানুগ অভিভাবক' : 'Legal Guardian'}
                    </h3>
                    <div className="flex gap-1.5">
                      {(
                        [
                          { id: 'father', bn: 'পিতা' },
                          { id: 'mother', bn: 'মাতা' },
                          { id: 'other', bn: 'অন্যান্য' },
                        ] as const
                      ).map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => updateForm({ guardianRelation: rel.id })}
                          className={`px-3 py-1 text-xs font-semibold rounded-md border ${
                            formData.guardianRelation === rel.id
                              ? 'bg-[#005A43] text-white border-[#005A43]'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {rel.bn}
                        </button>
                      ))}
                    </div>
                  </div>
                  {formData.guardianRelation === 'other' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={formData.guardianRelationOtherText}
                        onChange={(e) => updateForm({ guardianRelationOtherText: e.target.value })}
                        placeholder={isBn ? 'সম্পর্ক (যেমন: বড় ভাই, চাচা, মামা)' : 'Relation'}
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={formData.guardianNameBn}
                        onChange={(e) => updateForm({ guardianNameBn: e.target.value })}
                        placeholder={isBn ? 'অভিভাবকের নাম (বাংলা)' : 'Guardian Name (BN)'}
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={formData.guardianNameEn}
                        onChange={(e) =>
                          updateForm({ guardianNameEn: e.target.value.toUpperCase() })
                        }
                        placeholder={isBn ? 'অভিভাবকের নাম (ইংরেজি)' : 'Guardian Name (EN)'}
                        className={INPUT_CLASS}
                      />
                      <input
                        type="tel"
                        value={formData.guardianMobile}
                        onChange={(e) => updateForm({ guardianMobile: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: Addresses */}
            {activeStep === 4 && (
              <div className="space-y-5">
                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                  <h2 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2.5">
                    {isBn ? 'বর্তমান ঠিকানা' : 'Present Address'}
                  </h2>
                  <BangladeshAddressControl
                    idPrefix="adm-present"
                    locale={locale}
                    value={formData.presentAddress}
                    onChange={(next) => updateForm({ presentAddress: next })}
                    enableGps
                    gpsPurposeLabel={isBn ? 'বর্তমান ঠিকানা শনাক্ত' : 'Detect Present Address'}
                  />
                </div>

                <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <h2 className="text-sm font-bold text-slate-900">
                      {isBn ? 'স্থায়ী ঠিকানা' : 'Permanent Address'}
                    </h2>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.permanentSameAsPresent}
                        onChange={(e) =>
                          updateForm({ permanentSameAsPresent: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#005A43]"
                      />
                      <span>{isBn ? 'বর্তমান ঠিকানার অনুরূপ' : 'Same as Present Address'}</span>
                    </label>
                  </div>
                  {!formData.permanentSameAsPresent && (
                    <BangladeshAddressControl
                      idPrefix="adm-perm"
                      locale={locale}
                      value={formData.permanentAddress}
                      onChange={(next) => updateForm({ permanentAddress: next })}
                    />
                  )}
                </div>
              </div>
            )}

            {/* STEP 5: Previous School & Siblings */}
            {activeStep === 5 && (
              <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                <h2 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2.5">
                  {isBn ? 'পূর্ববর্তী বিদ্যালয় ও সহোদর তথ্য' : 'Previous School & Siblings'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="prev-school" className={LABEL_CLASS}>
                      {isBn ? 'পূর্ববর্তী বিদ্যালয়ের নাম' : 'Previous School Name'}
                    </label>
                    <input
                      id="prev-school"
                      type="text"
                      value={formData.prevSchoolName}
                      onChange={(e) => updateForm({ prevSchoolName: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-eiin" className={LABEL_CLASS}>
                      {isBn ? 'পূর্ববর্তী বিদ্যালয়ের EIIN (যদি থাকে)' : 'Previous School EIIN'}
                    </label>
                    <input
                      id="prev-eiin"
                      type="text"
                      value={formData.prevSchoolEiin}
                      onChange={(e) => updateForm({ prevSchoolEiin: e.target.value })}
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-class" className={LABEL_CLASS}>
                      {isBn ? 'সর্বশেষ উত্তীর্ণ শ্রেণি' : 'Last Passed Class'}
                    </label>
                    <input
                      id="prev-class"
                      type="text"
                      value={formData.prevClass}
                      onChange={(e) => updateForm({ prevClass: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-roll" className={LABEL_CLASS}>
                      {isBn ? 'পূর্ববর্তী রোল নম্বর' : 'Previous Roll No.'}
                    </label>
                    <input
                      id="prev-roll"
                      type="text"
                      value={formData.prevRoll}
                      onChange={(e) => updateForm({ prevRoll: e.target.value })}
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-gpa" className={LABEL_CLASS}>
                      {isBn ? 'প্রাপ্ত ফল / জিপিএ / মূল্যায়ন' : 'Result / GPA'}
                    </label>
                    <input
                      id="prev-gpa"
                      type="text"
                      value={formData.prevResultOrGpa}
                      onChange={(e) => updateForm({ prevResultOrGpa: e.target.value })}
                      placeholder="GPA 5.00 / উত্তীর্ণ"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-tc" className={LABEL_CLASS}>
                      {isBn ? 'ছাড়পত্র (TC) নম্বর (প্রযোজ্য ক্ষেত্রে)' : 'Transfer Certificate No.'}
                    </label>
                    <input
                      id="prev-tc"
                      type="text"
                      value={formData.tcNumber}
                      onChange={(e) => updateForm({ tcNumber: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-board" className={LABEL_CLASS}>
                      {isBn ? 'শিক্ষা বোর্ড / ধরন' : 'Education Board'}
                    </label>
                    <input
                      id="prev-board"
                      type="text"
                      value={formData.prevBoardName || ''}
                      onChange={(e) => updateForm({ prevBoardName: e.target.value })}
                      placeholder={isBn ? 'যেমন: কুমিল্লা বোর্ড / প্রাথমিক' : 'Board name'}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="prev-reg" className={LABEL_CLASS}>
                      {isBn ? 'পূর্ববর্তী রেজিস্ট্রেশন নম্বর (যদি থাকে)' : 'Previous Registration No.'}
                    </label>
                    <input
                      id="prev-reg"
                      type="text"
                      value={formData.prevRegNo || ''}
                      onChange={(e) => updateForm({ prevRegNo: e.target.value })}
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: Stipend & 8-Row Household */}
            {activeStep === 6 && (
              <AdmissionStipendHouseholdSection
                data={formData}
                locale={locale}
                onUpdate={updateForm}
              />
            )}

            {/* STEP 7: Fees, 40 NCTB Subjects, Attachments & Signatures */}
            {activeStep === 7 && (
              <AdmissionFeesSubjectsSection
                data={formData}
                locale={locale}
                onUpdate={updateForm}
              />
            )}

            {/* STEP 8: BANBEIS UID & Admit Card */}
            {activeStep === 8 && (
              <AdmissionUidAdmitSection
                data={formData}
                locale={locale}
                onUpdate={updateForm}
              />
            )}

            {/* Bottom Step Navigation & Related School Form Link */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeStep <= 1}
                  onClick={() => handleStepSelect(activeStep - 1)}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isBn ? 'পূর্ববর্তী ধাপ' : 'Previous'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-1 min-h-[42px] px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isBn ? 'রিসেট' : 'Reset'}</span>
                </button>
              </div>

              {activeStep < 8 ? (
                <button
                  type="button"
                  onClick={() => handleStepSelect(activeStep + 1)}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
                >
                  <span>{isBn ? 'পরবর্তী ধাপ' : 'Next Step'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSubmitApplication}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isBn ? 'আবেদন জমা দিন' : 'Submit Application'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportPdf(false)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                  >
                    <Download className="w-4 h-4 text-[#005A43]" />
                    <span>{isBn ? '৫ পৃষ্ঠা PDF ডাউনলোড' : 'Download 5-Page PDF'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Related Internal Form Link */}
            <div className="p-4 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#005A43] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {isBn
                      ? 'সমন্বিত উপবৃত্তি (HSP-MIS) আলাদা আবেদন ফরম প্রয়োজন?'
                      : 'Need the separate Integrated Upobritti (HSP-MIS) Form?'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isBn
                      ? '৩০টি আর্থ-সামাজিক প্রশ্ন ও স্বাক্ষরসহ পূর্ণাঙ্গ ৫ পৃষ্ঠার উপবৃত্তি আবেদন ফরম পূরণ করুন।'
                      : 'Complete the standalone 5-page stipend application with 30 socioeconomic questions.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('/upobritti/form')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#005A43] bg-[#EDF5F2] hover:bg-[#DCECE6] border border-[#005A43]/25 rounded-lg"
              >
                <span>{isBn ? 'উপবৃত্তি ফরম খুলুন' : 'Open Upobritti Form'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Sticky Live Preview Column */}
          <div className="xl:col-span-5 xl:sticky xl:top-6 space-y-3">
            <AdmissionLivePreview
              data={formData}
              activePage={previewPage}
              onChangePage={setPreviewPage}
              locale={locale}
            />
          </div>
        </div>
      </div>

      {/* Print & PDF Export Sheet Containers */}
      <AdmissionPrintSheets ref={filledPrintRef} data={formData} visibleForPrint={true} />
      <AdmissionPrintSheets
        ref={blankPrintRef}
        data={formData}
        blankMode={true}
        visibleForPrint={false}
      />

      {/* Export Progress Overlay */}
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
        onRetry={() => handleExportPdf(lastExportBlank)}
        onClose={() => setExportOverlay(INITIAL_EXPORT_OVERLAY)}
      />
    </div>
  );
};
