import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { AcademicCalendarItem, BoardResultStat, PageRoute } from '../../types/school';
import {
  DEFAULT_ACADEMIC_PORTAL_DATA,
  CURATED_ACADEMIC_IMAGES,
  AcademicHeroSlide,
  ClassDepartmentItem,
  SubjectCurriculumItem,
  SyllabusModuleItem,
  WeeklyRoutineRow,
  ExamRoutineEntry,
  LearningResourceEntry,
  AcademicDocumentEntry
} from '../../data/academicPortalData';
import {
  Compass,
  Layers,
  BookOpen,
  FileText,
  Clock,
  CalendarCheck,
  CalendarDays,
  ClipboardCheck,
  Award,
  Library,
  ShieldCheck,
  FolderDown,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  ExternalLink,
  RotateCcw
} from 'lucide-react';

type AcademicAdminTabId =
  | 'overview'
  | 'classes'
  | 'curriculum'
  | 'syllabus'
  | 'routine'
  | 'exam-routine'
  | 'calendar'
  | 'assessment'
  | 'results'
  | 'resources'
  | 'policies'
  | 'documents';

const ADMIN_SUBTABS: {
  id: AcademicAdminTabId;
  sl: string;
  labelBn: string;
  route: PageRoute;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'overview', sl: '০১', labelBn: 'হিরো স্লাইডার ও একাডেমিক পরিচিতি', route: '/academic/overview/', icon: Compass },
  { id: 'classes', sl: '০২', labelBn: 'শ্রেণি ও বিভাগ', route: '/academic/classes/', icon: Layers },
  { id: 'curriculum', sl: '০৩', labelBn: 'বিষয় ও শিক্ষাক্রম', route: '/academic/curriculum/', icon: BookOpen },
  { id: 'syllabus', sl: '০৪', labelBn: 'সিলেবাস', route: '/academic/syllabus/', icon: FileText },
  { id: 'routine', sl: '০৫', labelBn: 'ক্লাস রুটিন ও ঘণ্টা', route: '/academic/routine/', icon: Clock },
  { id: 'exam-routine', sl: '০৬', labelBn: 'পরীক্ষার সময়সূচি', route: '/academic/exam-routine/', icon: CalendarCheck },
  { id: 'calendar', sl: '০৭', labelBn: 'একাডেমিক ক্যালেন্ডার', route: '/academic/calendar/', icon: CalendarDays },
  { id: 'assessment', sl: '০৮', labelBn: 'পরীক্ষা ও মূল্যায়ন', route: '/academic/assessment/', icon: ClipboardCheck },
  { id: 'results', sl: '০৯', labelBn: 'পরীক্ষার ফলাফল', route: '/academic/results/', icon: Award },
  { id: 'resources', sl: '১০', labelBn: 'পাঠ্যপুস্তক ও শিক্ষা উপকরণ', route: '/academic/resources/', icon: Library },
  { id: 'policies', sl: '১১', labelBn: 'একাডেমিক নীতিমালা ও পোশাকবিধি', route: '/academic/policies/', icon: ShieldCheck },
  { id: 'documents', sl: '১২', labelBn: 'একাডেমিক ডকুমেন্ট ও ফরম', route: '/academic/documents/', icon: FolderDown }
];

/**
 * Dual-Mode Image Picker: Curated Educational Presets + Custom URL + Local File Upload (Base64)
 */
const AcademicImageField: React.FC<{
  label: string;
  value: string;
  onChange: (newUrl: string) => void;
}> = ({ label, value, onChange }) => {
  const [showPresets, setShowPresets] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
          <span>{label}</span>
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPresets(!showPresets)}
            className="px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-[11px] cursor-pointer transition-colors"
          >
            {showPresets ? 'প্রিসেট গ্যালারি লুকান' : 'কিউরেটেড শিক্ষা ছবি বাছাই করুন'}
          </button>
          <label className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] cursor-pointer inline-flex items-center gap-1">
            <Upload className="w-3 h-3" />
            <span>ছবি আপলোড</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {value && (
          <img
            src={value}
            alt="Preview"
            className="w-20 h-12 rounded-lg object-cover border border-slate-300 shrink-0 bg-slate-900"
          />
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="ছবির কাস্টম URL দিন অথবা উপরে প্রিসেট / আপলোড বাটন ব্যবহার করুন..."
          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white text-xs font-mono"
        />
      </div>

      {showPresets && (
        <div className="pt-2 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CURATED_ACADEMIC_IMAGES.map((preset) => {
            const isSelected = value === preset.imageUrl;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onChange(preset.imageUrl);
                  setShowPresets(false);
                }}
                className={`p-1.5 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white hover:border-emerald-400'
                }`}
              >
                <img
                  src={preset.imageUrl}
                  alt={preset.labelBn}
                  className="w-12 h-8 rounded object-cover shrink-0 bg-slate-900"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-emerald-800">{preset.categoryBn}</div>
                  <div className="text-[11px] font-semibold text-slate-800 truncate">{preset.labelBn}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AcademicManager: React.FC = () => {
  const {
    data,
    navigateTo,
    setActiveAdminTab,
    updateAcademicPortal,
    resetAcademicPortal,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    addBoardResult,
    updateBoardResult,
    deleteBoardResult
  } = useSchool();

  const portal = data.academicPortal || DEFAULT_ACADEMIC_PORTAL_DATA;
  const [activeTab, setActiveTab] = useState<AcademicAdminTabId>('overview');

  // --- STATE FOR TAB 1: HERO SLIDES ---
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideForm, setSlideForm] = useState<Omit<AcademicHeroSlide, 'id'>>({
    titleBn: '',
    subtitleBn: '',
    badgeBn: 'স্মার্ট শিক্ষা কার্যক্রম',
    imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl,
    ctaLabelBn: 'বিস্তারিত দেখুন',
    ctaRoute: '/academic/overview/'
  });

  // --- STATE FOR TAB 2: CLASSES & DEPARTMENTS ---
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [classForm, setClassForm] = useState<Omit<ClassDepartmentItem, 'id'>>({
    gradeBn: '',
    gradeEn: '',
    levelBn: 'নিম্ন মাধ্যমিক স্তর',
    sectionBn: 'ক শাখা',
    groupsBn: ['সাধারণ (সমন্বিত শিক্ষাক্রম)'],
    classTeacherBn: '',
    roomNoBn: '',
    seatCapacityBn: '৭০ জন',
    enrolledBn: '৬০ জন',
    shiftBn: 'সকাল ১০:০০ – বিকাল ৪:০০',
    keyFocusBn: '',
    imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
  });

  // --- STATE FOR TAB 3: CURRICULUM SUBJECTS ---
  const [editingSubjectCode, setEditingSubjectCode] = useState<string | null>(null);
  const [subjectForm, setSubjectForm] = useState<SubjectCurriculumItem>({
    codeBn: '',
    nameBn: '',
    nameEn: '',
    category: 'compulsory',
    gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    marksBn: '১০০ নম্বর',
    practicalBn: 'প্রযোজ্য নয়',
    weeklyPeriodsBn: '৪টি পিরিয়ড'
  });

  // --- STATE FOR TAB 4: SYLLABUS ---
  const [editingSylId, setEditingSylId] = useState<string | null>(null);
  const [sylForm, setSylForm] = useState<Omit<SyllabusModuleItem, 'id'>>({
    gradeBn: '৬ষ্ঠ শ্রেণি',
    subjectBn: '',
    subjectCodeBn: '',
    halfYearlyChaptersBn: '',
    annualChaptersBn: '',
    markDistributionBn: 'সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০ নম্বর',
    updatedAtBn: 'জানুয়ারি ২০২৬'
  });

  // --- STATE FOR TAB 5: CLASS ROUTINE ---
  const [editingRoutineIdx, setEditingRoutineIdx] = useState<number | null>(null);
  const [routineForm, setRoutineForm] = useState<WeeklyRoutineRow>({
    gradeBn: '৬ষ্ঠ শ্রেণি',
    dayBn: 'রবিবার – সোমবার',
    p1: '',
    p2: '',
    p3: '',
    p4: '',
    p5: '',
    p6: '',
    p7: ''
  });

  // --- STATE FOR TAB 6: EXAM ROUTINE ---
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examForm, setExamForm] = useState<Omit<ExamRoutineEntry, 'id'>>({
    examTerm: 'half_yearly',
    dateBn: '',
    dayBn: 'রবিবার',
    timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
    juniorSubjectsBn: '',
    seniorSubjectsBn: '',
    roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
  });

  // --- STATE FOR TAB 7: ACADEMIC CALENDAR ---
  const [editingCalId, setEditingCalId] = useState<string | null>(null);
  const [calForm, setCalForm] = useState<Omit<AcademicCalendarItem, 'id'>>({
    titleBn: '',
    titleEn: '',
    startDate: '০১-০১-২০২৬',
    endDate: '০১-০১-২০২৬',
    type: 'event'
  });

  // --- STATE FOR TAB 9: BOARD RESULTS ---
  const [editingResultId, setEditingResultId] = useState<string | null>(null);
  const [resultForm, setResultForm] = useState<Omit<BoardResultStat, 'id'>>({
    yearBn: '২০২৬',
    examNameBn: 'এসএসসি (SSC)',
    totalExaminees: 60,
    passed: 58,
    gpa5Count: 12,
    passRateBn: '৯৬.৬৭%'
  });

  // --- STATE FOR TAB 10: LEARNING RESOURCES ---
  const [editingResId, setEditingResId] = useState<string | null>(null);
  const [resForm, setResForm] = useState<Omit<LearningResourceEntry, 'id'>>({
    titleBn: '',
    gradeBn: '৬ষ্ঠ – ১০ম শ্রেণি',
    categoryBn: 'এনসিটিবি পাঠ্যবই',
    subjectBn: '',
    format: 'PDF / Guide',
    externalUrl: 'https://nctb.gov.bd',
    descriptionBn: '',
    imageUrl: CURATED_ACADEMIC_IMAGES[3].imageUrl
  });

  // --- STATE FOR TAB 12: ACADEMIC DOCUMENTS ---
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docForm, setDocForm] = useState<{
    titleBn: string;
    titleEn: string;
    categoryBn: AcademicDocumentEntry['categoryBn'];
    fileCodeBn: string;
    updatedDateBn: string;
    summaryBn: string;
    printableBodyText: string;
  }>({
    titleBn: '',
    titleEn: '',
    categoryBn: 'ভর্তি ও রেজিস্ট্রেশন',
    fileCodeBn: 'CHS-DOC-2026',
    updatedDateBn: '১০ জানুয়ারি ২০২৬',
    summaryBn: '',
    printableBodyText: ''
  });

  const currentTabMeta = ADMIN_SUBTABS.find((t) => t.id === activeTab) || ADMIN_SUBTABS[0];

  // Handlers for Hero Slides
  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.titleBn.trim()) return;
    const list = [...(portal.heroSlides || [])];
    if (editingSlideId) {
      updateAcademicPortal({
        heroSlides: list.map((s) => (s.id === editingSlideId ? { ...slideForm, id: editingSlideId } : s))
      });
      setEditingSlideId(null);
    } else {
      updateAcademicPortal({
        heroSlides: [...list, { ...slideForm, id: `acad-slide-${Date.now()}` }]
      });
    }
    setSlideForm({
      titleBn: '',
      subtitleBn: '',
      badgeBn: 'স্মার্ট শিক্ষা কার্যক্রম',
      imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl,
      ctaLabelBn: 'বিস্তারিত দেখুন',
      ctaRoute: '/academic/overview/'
    });
  };

  // Handlers for Classes
  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classForm.gradeBn.trim()) return;
    const list = [...(portal.classDepartments || [])];
    if (editingClassId) {
      updateAcademicPortal({
        classDepartments: list.map((c) => (c.id === editingClassId ? { ...classForm, id: editingClassId } : c))
      });
      setEditingClassId(null);
    } else {
      updateAcademicPortal({
        classDepartments: [...list, { ...classForm, id: `cls-${Date.now()}` }]
      });
    }
    setClassForm({
      gradeBn: '',
      gradeEn: '',
      levelBn: 'নিম্ন মাধ্যমিক স্তর',
      sectionBn: 'ক শাখা',
      groupsBn: ['সাধারণ (সমন্বিত শিক্ষাক্রম)'],
      classTeacherBn: '',
      roomNoBn: '',
      seatCapacityBn: '৭০ জন',
      enrolledBn: '৬০ জন',
      shiftBn: 'সকাল ১০:০০ – বিকাল ৪:০০',
      keyFocusBn: '',
      imageUrl: CURATED_ACADEMIC_IMAGES[0].imageUrl
    });
  };

  // Handlers for Curriculum Subjects
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.nameBn.trim()) return;
    const list = [...(portal.curriculumSubjects || [])];
    if (editingSubjectCode) {
      updateAcademicPortal({
        curriculumSubjects: list.map((s) => (s.codeBn === editingSubjectCode ? subjectForm : s))
      });
      setEditingSubjectCode(null);
    } else {
      updateAcademicPortal({
        curriculumSubjects: [...list, { ...subjectForm, id: `sub-${Date.now()}` }]
      });
    }
    setSubjectForm({
      codeBn: '',
      nameBn: '',
      nameEn: '',
      category: 'compulsory',
      gradesBn: '৬ষ্ঠ – ১০ম শ্রেণি',
      marksBn: '১০০ নম্বর',
      practicalBn: 'প্রযোজ্য নয়',
      weeklyPeriodsBn: '৪টি পিরিয়ড'
    });
  };

  // Handlers for Syllabus
  const handleSaveSyllabus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sylForm.subjectBn.trim()) return;
    const list = [...(portal.syllabusItems || [])];
    if (editingSylId) {
      updateAcademicPortal({
        syllabusItems: list.map((s) => (s.id === editingSylId ? { ...sylForm, id: editingSylId } : s))
      });
      setEditingSylId(null);
    } else {
      updateAcademicPortal({
        syllabusItems: [...list, { ...sylForm, id: `syl-${Date.now()}` }]
      });
    }
    setSylForm({
      gradeBn: '৬ষ্ঠ শ্রেণি',
      subjectBn: '',
      subjectCodeBn: '',
      halfYearlyChaptersBn: '',
      annualChaptersBn: '',
      markDistributionBn: 'সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০ নম্বর',
      updatedAtBn: 'জানুয়ারি ২০২৬'
    });
  };

  // Handlers for Class Routine
  const handleSaveRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineForm.gradeBn.trim()) return;
    const list = [...(portal.classRoutines || [])];
    if (editingRoutineIdx !== null) {
      list[editingRoutineIdx] = routineForm;
      updateAcademicPortal({ classRoutines: list });
      setEditingRoutineIdx(null);
    } else {
      updateAcademicPortal({
        classRoutines: [...list, { ...routineForm, id: `rtn-${Date.now()}` }]
      });
    }
    setRoutineForm({
      gradeBn: '৬ষ্ঠ শ্রেণি',
      dayBn: 'রবিবার – সোমবার',
      p1: '',
      p2: '',
      p3: '',
      p4: '',
      p5: '',
      p6: '',
      p7: ''
    });
  };

  // Handlers for Exam Routine
  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.dateBn.trim()) return;
    const list = [...(portal.examRoutines || [])];
    if (editingExamId) {
      updateAcademicPortal({
        examRoutines: list.map((ex) => (ex.id === editingExamId ? { ...examForm, id: editingExamId } : ex))
      });
      setEditingExamId(null);
    } else {
      updateAcademicPortal({
        examRoutines: [...list, { ...examForm, id: `ex-${Date.now()}` }]
      });
    }
    setExamForm({
      examTerm: 'half_yearly',
      dateBn: '',
      dayBn: 'রবিবার',
      timeBn: 'সকাল ১০:০০ – দুপুর ১:০০',
      juniorSubjectsBn: '',
      seniorSubjectsBn: '',
      roomInstructionBn: 'একাডেমিক ভবন ১ ও ২'
    });
  };

  // Handlers for Calendar
  const handleSaveCalendar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!calForm.titleBn.trim()) return;
    if (editingCalId) {
      updateCalendarEvent(editingCalId, calForm);
      setEditingCalId(null);
    } else {
      addCalendarEvent(calForm);
    }
    setCalForm({
      titleBn: '',
      titleEn: '',
      startDate: '০১-০১-২০২৬',
      endDate: '০১-০১-২০২৬',
      type: 'event'
    });
  };

  // Handlers for Board Results
  const handleSaveBoardResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultForm.yearBn.trim()) return;
    if (editingResultId) {
      updateBoardResult(editingResultId, resultForm);
      setEditingResultId(null);
    } else {
      addBoardResult(resultForm);
    }
    setResultForm({
      yearBn: '২০২৬',
      examNameBn: 'এসএসসি (SSC)',
      totalExaminees: 60,
      passed: 58,
      gpa5Count: 12,
      passRateBn: '৯৬.৬৭%'
    });
  };

  // Handlers for Learning Resources
  const handleSaveResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resForm.titleBn.trim()) return;
    const list = [...(portal.learningResources || [])];
    if (editingResId) {
      updateAcademicPortal({
        learningResources: list.map((r) => (r.id === editingResId ? { ...resForm, id: editingResId } : r))
      });
      setEditingResId(null);
    } else {
      updateAcademicPortal({
        learningResources: [...list, { ...resForm, id: `res-${Date.now()}` }]
      });
    }
    setResForm({
      titleBn: '',
      gradeBn: '৬ষ্ঠ – ১০ম শ্রেণি',
      categoryBn: 'এনসিটিবি পাঠ্যবই',
      subjectBn: '',
      format: 'PDF / Guide',
      externalUrl: 'https://nctb.gov.bd',
      descriptionBn: '',
      imageUrl: CURATED_ACADEMIC_IMAGES[3].imageUrl
    });
  };

  // Handlers for Documents
  const handleSaveDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.titleBn.trim()) return;
    const bodyLines = docForm.printableBodyText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const payload: Omit<AcademicDocumentEntry, 'id'> = {
      titleBn: docForm.titleBn,
      titleEn: docForm.titleEn,
      categoryBn: docForm.categoryBn,
      fileCodeBn: docForm.fileCodeBn,
      updatedDateBn: docForm.updatedDateBn,
      summaryBn: docForm.summaryBn,
      printableBodyBn: bodyLines.length > 0 ? bodyLines : ['অফিশিয়াল একাডেমিক ডকুমেন্ট']
    };
    const list = [...(portal.academicDocuments || [])];
    if (editingDocId) {
      updateAcademicPortal({
        academicDocuments: list.map((d) => (d.id === editingDocId ? { ...payload, id: editingDocId } : d))
      });
      setEditingDocId(null);
    } else {
      updateAcademicPortal({
        academicDocuments: [...list, { ...payload, id: `doc-${Date.now()}` }]
      });
    }
    setDocForm({
      titleBn: '',
      titleEn: '',
      categoryBn: 'ভর্তি ও রেজিস্ট্রেশন',
      fileCodeBn: 'CHS-DOC-2026',
      updatedDateBn: '১০ জানুয়ারি ২০২৬',
      summaryBn: '',
      printableBodyText: ''
    });
  };

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {/* Top Suite Banner & Quick Actions */}
      <div className="bg-[#005A43] text-white p-5 rounded-xl border border-[#004433] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-emerald-100 text-[11px] font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>সমন্বিত একাডেমিক সিএমএস স্যুট · ১২টি ডেডিকেটেড পেইজ ও মূল হাব</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            একাডেমিক পোর্টাল, হিরো স্লাইডার, রুটিন, সিলেবাস ও ডকুমেন্ট কন্ট্রোল সেন্টার
          </h3>
          <p className="text-emerald-100/80 text-xs">
            এখান থেকে পরিবর্তন করলে মূল ‘একাডেমিক’ হাব পেইজ, ১২টি স্বতন্ত্র সাব-পেইজ এবং অফলাইন গিটহাব জিপ এক্সপোর্ট সব জায়গায় স্বয়ংক্রিয়ভাবে আপডেট হবে।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('/academics/')}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>মূল একাডেমিক হাব দেখুন</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo(currentTabMeta.route)}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
            <span>{currentTabMeta.labelBn} পেইজ প্রিভিউ</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm('আপনি কি নিশ্চিতভাবে সকল একাডেমিক মডিউলের তথ্য ডিফল্ট অবস্থায় ফিরিয়ে নিতে চান?')) {
                resetAcademicPortal();
              }
            }}
            className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/30 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ডিফল্ট রিসেট</span>
          </button>
        </div>
      </div>

      {/* 12-Module Unified Sub-Tab Grid */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {ADMIN_SUBTABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl font-bold text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs'
                    : 'bg-slate-50/80 text-slate-700 border-slate-200/80 hover:bg-emerald-50/50 hover:border-emerald-300'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-emerald-700'}`} />
                <div className="min-w-0">
                  <span className={`text-[10px] font-mono block ${isActive ? 'text-emerald-200' : 'text-slate-400'}`}>
                    মডিউল {tab.sl}
                  </span>
                  <span className="truncate block text-xs">{tab.labelBn}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          MODULE 01: হিরো স্লাইডার ও একাডেমিক পরিচিতি (HERO SLIDER & OVERVIEW)
         ===================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 1A: Dynamic Hero Slider Editor */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
            <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  ১. একাডেমিক পোর্টাল অটো-হিরো স্লাইডার ({portal.heroSlides?.length || 0}টি স্লাইড)
                </h4>
                <p className="text-slate-500 text-xs">
                  একাডেমিক হাব ও সাব-পেইজের উপরে প্রদর্শিত ডায়নামিক স্লাইডার ও কল-টু-অ্যাকশন বাটন নিয়ন্ত্রণ করুন
                </p>
              </div>
              {editingSlideId && (
                <button
                  type="button"
                  onClick={() => setEditingSlideId(null)}
                  className="text-red-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>সম্পাদনা বাতিল</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSaveSlide} className="space-y-4 bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1">স্লাইডের প্রধান শিরোনাম (বাংলায়) *</label>
                  <input
                    type="text"
                    required
                    value={slideForm.titleBn}
                    onChange={(e) => setSlideForm({ ...slideForm, titleBn: e.target.value })}
                    placeholder="যেমন: মাল্টিমিডিয়া স্মার্ট ক্লাসরুম ও সৃজনশীল পাঠদান পদ্ধতি"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">টপ ব্যাজ টেক্সট</label>
                  <input
                    type="text"
                    value={slideForm.badgeBn}
                    onChange={(e) => setSlideForm({ ...slideForm, badgeBn: e.target.value })}
                    placeholder="যেমন: স্মার্ট শিক্ষা কার্যক্রম"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block font-bold mb-1">স্লাইডের সংক্ষিপ্ত বিবরণ (সাবটাইটেল)</label>
                  <textarea
                    rows={2}
                    value={slideForm.subtitleBn}
                    onChange={(e) => setSlideForm({ ...slideForm, subtitleBn: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">বাটন টেক্সট (CTA Label)</label>
                  <input
                    type="text"
                    value={slideForm.ctaLabelBn}
                    onChange={(e) => setSlideForm({ ...slideForm, ctaLabelBn: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1">বাটনের গন্তব্য পেইজ</label>
                  <select
                    value={slideForm.ctaRoute}
                    onChange={(e) => setSlideForm({ ...slideForm, ctaRoute: e.target.value as PageRoute })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {ADMIN_SUBTABS.map((t) => (
                      <option key={t.route} value={t.route}>
                        {t.labelBn} ({t.route})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <AcademicImageField
                label="স্লাইডের ব্যাকগ্রাউন্ড ছবি / ব্যানার"
                value={slideForm.imageUrl}
                onChange={(newUrl) => setSlideForm({ ...slideForm, imageUrl: newUrl })}
              />

              <div className="text-right">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingSlideId ? 'স্লাইড আপডেট করুন' : 'নতুন স্লাইড যোগ করুন'}</span>
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(portal.heroSlides || []).map((slide, idx) => (
                <div
                  key={slide.id}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col justify-between shadow-2xs"
                >
                  <div>
                    <div className="h-32 bg-slate-900 relative overflow-hidden">
                      <img src={slide.imageUrl} alt={slide.titleBn} className="w-full h-full object-cover opacity-85" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px]">
                        স্লাইড ০{idx + 1} · {slide.badgeBn}
                      </span>
                    </div>
                    <div className="p-4 space-y-1">
                      <h5 className="font-bold text-slate-900 text-sm">{slide.titleBn}</h5>
                      <p className="text-slate-600 line-clamp-2">{slide.subtitleBn}</p>
                    </div>
                  </div>
                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-800">
                      বাটন: {slide.ctaLabelBn} ({slide.ctaRoute})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlideId(slide.id);
                          setSlideForm({
                            titleBn: slide.titleBn,
                            subtitleBn: slide.subtitleBn,
                            badgeBn: slide.badgeBn,
                            imageUrl: slide.imageUrl,
                            ctaLabelBn: slide.ctaLabelBn,
                            ctaRoute: slide.ctaRoute
                          });
                        }}
                        className="p-1.5 rounded bg-white border border-slate-200 text-slate-700 hover:text-emerald-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if ((portal.heroSlides || []).length <= 1) {
                            alert('অন্তত ১টি হিরো স্লাইড থাকা আবশ্যক।');
                            return;
                          }
                          updateAcademicPortal({
                            heroSlides: (portal.heroSlides || []).filter((s) => s.id !== slide.id)
                          });
                        }}
                        className="p-1.5 rounded bg-white border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 1B: Academic Overview Vision & Philosophy Editor */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm sm:text-base border-b border-slate-200 pb-3">
              ২. একাডেমিক পরিচিতি ও শিক্ষাদর্শন (Academic Overview Content)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold mb-1">ব্যাজ শিরোনাম</label>
                <input
                  type="text"
                  value={portal.overview.badgeBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, badgeBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">প্রধান শিরোনাম (Headline)</label>
                <input
                  type="text"
                  value={portal.overview.headlineBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, headlineBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">একাডেমিক পরিচিতির মূল অনুচ্ছেদ</label>
                <textarea
                  rows={3}
                  value={portal.overview.descriptionBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, descriptionBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">শিক্ষা বোর্ড</label>
                <input
                  type="text"
                  value={portal.overview.boardNameBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, boardNameBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">পাঠদানের মাধ্যম</label>
                <input
                  type="text"
                  value={portal.overview.mediumBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, mediumBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">একাডেমিক স্তর</label>
                <input
                  type="text"
                  value={portal.overview.levelSpanBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, levelSpanBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ক্লাস সময়সূচি</label>
                <input
                  type="text"
                  value={portal.overview.classHoursBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, classHoursBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">সাপ্তাহিক কর্মদিবস</label>
                <input
                  type="text"
                  value={portal.overview.weeklyDaysBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, weeklyDaysBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">প্রধান শিক্ষকের একাডেমিক প্রত্যয় / উদ্ধৃতি</label>
                <textarea
                  rows={2}
                  value={portal.overview.headmasterQuoteBn}
                  onChange={(e) =>
                    updateAcademicPortal({ overview: { ...portal.overview, headmasterQuoteBn: e.target.value } })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <AcademicImageField
              label="একাডেমিক পরিচিতি সেকশন ফিচার ব্যানার ছবি"
              value={portal.overview.bannerImageUrl}
              onChange={(url) => updateAcademicPortal({ overview: { ...portal.overview, bannerImageUrl: url } })}
            />
          </div>

          {/* 1C: 4 Pedagogical Pillars Editor */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm sm:text-base border-b border-slate-200 pb-3">
              ৩. পাঠদান পদ্ধতির ৪টি মূল স্তম্ভ (Pedagogical Pillars)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(portal.pillars || []).map((pillar, idx) => (
                <div key={pillar.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-bold mb-1 text-[11px]">ব্যাজ</label>
                      <input
                        type="text"
                        value={pillar.badgeBn}
                        onChange={(e) => {
                          const next = [...portal.pillars];
                          next[idx] = { ...pillar, badgeBn: e.target.value };
                          updateAcademicPortal({ pillars: next });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block font-bold mb-1 text-[11px]">শিরোনাম</label>
                      <input
                        type="text"
                        value={pillar.titleBn}
                        onChange={(e) => {
                          const next = [...portal.pillars];
                          next[idx] = { ...pillar, titleBn: e.target.value };
                          updateAcademicPortal({ pillars: next });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-[11px]">বিবরণ</label>
                    <textarea
                      rows={2}
                      value={pillar.descriptionBn}
                      onChange={(e) => {
                        const next = [...portal.pillars];
                        next[idx] = { ...pillar, descriptionBn: e.target.value };
                        updateAcademicPortal({ pillars: next });
                      }}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 1D: 12 Subpages Directory Cards Metadata */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm sm:text-base border-b border-slate-200 pb-3">
              ৪. ১২টি একাডেমিক সাব-পেইজের কার্ড শিরোনাম, ব্যাজ ও সংক্ষিপ্ত বিবরণ কাস্টমাইজেশন
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(portal.subpages || []).map((sub, idx) => (
                <div key={sub.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-emerald-800">
                      {sub.sl}. {sub.route}
                    </span>
                    <input
                      type="text"
                      value={sub.badgeBn}
                      onChange={(e) => {
                        const next = [...portal.subpages];
                        next[idx] = { ...sub, badgeBn: e.target.value };
                        updateAcademicPortal({ subpages: next });
                      }}
                      className="px-2 py-1 border border-slate-300 rounded bg-white text-[11px] font-bold w-44"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={sub.titleBn}
                      onChange={(e) => {
                        const next = [...portal.subpages];
                        next[idx] = { ...sub, titleBn: e.target.value };
                        updateAcademicPortal({ subpages: next });
                      }}
                      placeholder="বাংলা শিরোনাম"
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                    />
                    <input
                      type="text"
                      value={sub.titleEn}
                      onChange={(e) => {
                        const next = [...portal.subpages];
                        next[idx] = { ...sub, titleEn: e.target.value };
                        updateAcademicPortal({ subpages: next });
                      }}
                      placeholder="English Title"
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={sub.shortDescBn}
                    onChange={(e) => {
                      const next = [...portal.subpages];
                      next[idx] = { ...sub, shortDescBn: e.target.value };
                      updateAcademicPortal({ subpages: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 02: শ্রেণি ও বিভাগ (CLASSES & DEPARTMENTS)
         ===================================================================== */}
      {activeTab === 'classes' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveClass}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {editingClassId ? 'শ্রেণি ও শাখার তথ্য সম্পাদনা' : 'নতুন শ্রেণি / শাখা যোগ করুন'}
              </h4>
              {editingClassId && (
                <button
                  type="button"
                  onClick={() => setEditingClassId(null)}
                  className="text-red-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold mb-1">শ্রেণির নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={classForm.gradeBn}
                  onChange={(e) => setClassForm({ ...classForm, gradeBn: e.target.value })}
                  placeholder="যেমন: ষষ্ঠ শ্রেণি"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">শ্রেণির নাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={classForm.gradeEn}
                  onChange={(e) => setClassForm({ ...classForm, gradeEn: e.target.value })}
                  placeholder="যেমন: Class VI"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">শিক্ষা স্তর *</label>
                <select
                  value={classForm.levelBn}
                  onChange={(e) =>
                    setClassForm({ ...classForm, levelBn: e.target.value as ClassDepartmentItem['levelBn'] })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="নিম্ন মাধ্যমিক স্তর">নিম্ন মাধ্যমিক স্তর</option>
                  <option value="মাধ্যমিক স্তর">মাধ্যমিক স্তর</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">দায়িত্বপ্রাপ্ত শ্রেণি শিক্ষক</label>
                <input
                  type="text"
                  value={classForm.classTeacherBn}
                  onChange={(e) => setClassForm({ ...classForm, classTeacherBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">নির্ধারিত কক্ষ নং</label>
                <input
                  type="text"
                  value={classForm.roomNoBn}
                  onChange={(e) => setClassForm({ ...classForm, roomNoBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">অধ্যয়নরত শিক্ষার্থী সংখ্যা</label>
                <input
                  type="text"
                  value={classForm.enrolledBn}
                  onChange={(e) => setClassForm({ ...classForm, enrolledBn: e.target.value })}
                  placeholder="যেমন: ৬২ জন"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">আসন ধারণক্ষমতা</label>
                <input
                  type="text"
                  value={classForm.seatCapacityBn}
                  onChange={(e) => setClassForm({ ...classForm, seatCapacityBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ক্লাসের সময় / শিফট</label>
                <input
                  type="text"
                  value={classForm.shiftBn}
                  onChange={(e) => setClassForm({ ...classForm, shiftBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">অনুমোদিত বিভাগসমূহ (কমা দিয়ে লিখুন)</label>
                <input
                  type="text"
                  value={classForm.groupsBn.join(', ')}
                  onChange={(e) =>
                    setClassForm({
                      ...classForm,
                      groupsBn: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    })
                  }
                  placeholder="বিজ্ঞান বিভাগ, মানবিক বিভাগ, ব্যবসায় শিক্ষা বিভাগ"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">পাঠদান লক্ষ্যমাত্রা ও মূল ফোকাস</label>
                <input
                  type="text"
                  value={classForm.keyFocusBn}
                  onChange={(e) => setClassForm({ ...classForm, keyFocusBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <AcademicImageField
              label="শ্রেণির ব্যানার / কভার ছবি"
              value={classForm.imageUrl || CURATED_ACADEMIC_IMAGES[0].imageUrl}
              onChange={(url) => setClassForm({ ...classForm, imageUrl: url })}
            />

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingClassId ? 'শ্রেণির তথ্য আপডেট করুন' : 'শ্রেণি যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(portal.classDepartments || []).map((cls) => (
              <div key={cls.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-sky-700">{cls.levelBn}</span>
                    <h5 className="text-base font-extrabold text-slate-900">
                      {cls.gradeBn} ({cls.gradeEn})
                    </h5>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 font-bold">
                      {cls.enrolledBn}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingClassId(cls.id);
                        setClassForm({
                          gradeBn: cls.gradeBn,
                          gradeEn: cls.gradeEn,
                          levelBn: cls.levelBn,
                          sectionBn: cls.sectionBn,
                          groupsBn: cls.groupsBn,
                          classTeacherBn: cls.classTeacherBn,
                          roomNoBn: cls.roomNoBn,
                          seatCapacityBn: cls.seatCapacityBn,
                          enrolledBn: cls.enrolledBn,
                          shiftBn: cls.shiftBn,
                          keyFocusBn: cls.keyFocusBn,
                          imageUrl: cls.imageUrl || CURATED_ACADEMIC_IMAGES[0].imageUrl
                        });
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`"${cls.gradeBn}" মুছে ফেলতে চান?`)) {
                          updateAcademicPortal({
                            classDepartments: (portal.classDepartments || []).filter((c) => c.id !== cls.id)
                          });
                        }
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-slate-600">{cls.keyFocusBn}</p>
                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex flex-wrap justify-between gap-2">
                  <span>শ্রেণি শিক্ষক: {cls.classTeacherBn}</span>
                  <span>কক্ষ: {cls.roomNoBn}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Secondary 3 Departments Editor */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm sm:text-base border-b border-slate-200 pb-3">
              মাধ্যমিক স্তরের ৩টি বিশেষায়িত বিভাগ (বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(portal.secondaryDepartments || []).map((dept, idx) => (
                <div key={dept.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <label className="block font-bold text-slate-900">বিভাগের নাম</label>
                  <input
                    type="text"
                    value={dept.titleBn}
                    onChange={(e) => {
                      const next = [...(portal.secondaryDepartments || [])];
                      next[idx] = { ...dept, titleBn: e.target.value };
                      updateAcademicPortal({ secondaryDepartments: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                  />
                  <label className="block font-bold text-slate-700">বিবরণ</label>
                  <textarea
                    rows={3}
                    value={dept.descriptionBn}
                    onChange={(e) => {
                      const next = [...(portal.secondaryDepartments || [])];
                      next[idx] = { ...dept, descriptionBn: e.target.value };
                      updateAcademicPortal({ secondaryDepartments: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                  />
                  <label className="block font-bold text-slate-700">প্রধান বিষয়সমূহ</label>
                  <input
                    type="text"
                    value={dept.coreSubjectsBn}
                    onChange={(e) => {
                      const next = [...(portal.secondaryDepartments || [])];
                      next[idx] = { ...dept, coreSubjectsBn: e.target.value };
                      updateAcademicPortal({ secondaryDepartments: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 03: বিষয় ও শিক্ষাক্রম (SUBJECTS & CURRICULUM)
         ===================================================================== */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSubject}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {editingSubjectCode ? 'পাঠ্যবিষয় সম্পাদনা' : 'নতুন পাঠ্যবিষয় (NCTB Subject) যোগ করুন'}
              </h4>
              {editingSubjectCode && (
                <button
                  type="button"
                  onClick={() => setEditingSubjectCode(null)}
                  className="text-red-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold mb-1">বিষয় কোড *</label>
                <input
                  type="text"
                  required
                  value={subjectForm.codeBn}
                  onChange={(e) => setSubjectForm({ ...subjectForm, codeBn: e.target.value })}
                  placeholder="যেমন: ১০৯"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">বিষয়ের নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={subjectForm.nameBn}
                  onChange={(e) => setSubjectForm({ ...subjectForm, nameBn: e.target.value })}
                  placeholder="যেমন: সাধারণ গণিত"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">বিষয়ের নাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={subjectForm.nameEn}
                  onChange={(e) => setSubjectForm({ ...subjectForm, nameEn: e.target.value })}
                  placeholder="General Mathematics"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">বিভাগ / ক্যাটাগরি</label>
                <select
                  value={subjectForm.category}
                  onChange={(e) =>
                    setSubjectForm({
                      ...subjectForm,
                      category: e.target.value as SubjectCurriculumItem['category']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="compulsory">আবশ্যিক বিষয়</option>
                  <option value="science">বিজ্ঞান বিভাগ</option>
                  <option value="humanities">মানবিক বিভাগ</option>
                  <option value="business">ব্যবসায় শিক্ষা</option>
                  <option value="optional">ঐচ্ছিক (৪র্থ বিষয়)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">প্রযোজ্য শ্রেণি</label>
                <input
                  type="text"
                  value={subjectForm.gradesBn}
                  onChange={(e) => setSubjectForm({ ...subjectForm, gradesBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">পূর্ণমান ও নম্বর বণ্টন</label>
                <input
                  type="text"
                  value={subjectForm.marksBn}
                  onChange={(e) => setSubjectForm({ ...subjectForm, marksBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ব্যবহারিক ও সাপ্তাহিক পিরিয়ড</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={subjectForm.practicalBn}
                    onChange={(e) => setSubjectForm({ ...subjectForm, practicalBn: e.target.value })}
                    placeholder="ব্যবহারিক"
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-slate-50"
                  />
                  <input
                    type="text"
                    value={subjectForm.weeklyPeriodsBn}
                    onChange={(e) => setSubjectForm({ ...subjectForm, weeklyPeriodsBn: e.target.value })}
                    placeholder="পিরিয়ড"
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-slate-50"
                  />
                </div>
              </div>
            </div>

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingSubjectCode ? 'বিষয় আপডেট করুন' : 'বিষয় যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-3 px-4">কোড</th>
                    <th className="py-3 px-4">বিষয়ের নাম</th>
                    <th className="py-3 px-4">শ্রেণি/বিভাগ</th>
                    <th className="py-3 px-4">পূর্ণমান</th>
                    <th className="py-3 px-4">ব্যবহারিক</th>
                    <th className="py-3 px-4 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(portal.curriculumSubjects || []).map((sub) => (
                    <tr key={sub.codeBn} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-emerald-800">{sub.codeBn}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {sub.nameBn} <span className="text-slate-400 font-normal">({sub.nameEn})</span>
                      </td>
                      <td className="py-3 px-4">{sub.gradesBn}</td>
                      <td className="py-3 px-4 font-semibold">{sub.marksBn}</td>
                      <td className="py-3 px-4 text-slate-600">{sub.practicalBn}</td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSubjectCode(sub.codeBn);
                            setSubjectForm(sub);
                          }}
                          className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateAcademicPortal({
                              curriculumSubjects: (portal.curriculumSubjects || []).filter(
                                (s) => s.codeBn !== sub.codeBn
                              )
                            });
                          }}
                          className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 04: সিলেবাস (SYLLABUS)
         ===================================================================== */}
      {activeTab === 'syllabus' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSyllabus}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {editingSylId ? 'সিলেবাস মডিউল সম্পাদনা' : 'নতুন শ্রেণির সিলেবাস ও অধ্যায় বিভাজন যোগ করুন'}
              </h4>
              {editingSylId && (
                <button
                  type="button"
                  onClick={() => setEditingSylId(null)}
                  className="text-red-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold mb-1">শ্রেণি *</label>
                <select
                  value={sylForm.gradeBn}
                  onChange={(e) => setSylForm({ ...sylForm, gradeBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="৬ষ্ঠ শ্রেণি">৬ষ্ঠ শ্রেণি</option>
                  <option value="৭ম শ্রেণি">৭ম শ্রেণি</option>
                  <option value="৮ম শ্রেণি">৮ম শ্রেণি</option>
                  <option value="৯ম শ্রেণি">৯ম শ্রেণি</option>
                  <option value="১০ম শ্রেণি">১০ম শ্রেণি</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">বিষয়ের নাম *</label>
                <input
                  type="text"
                  required
                  value={sylForm.subjectBn}
                  onChange={(e) => setSylForm({ ...sylForm, subjectBn: e.target.value })}
                  placeholder="যেমন: সাধারণ গণিত ও বিজ্ঞান"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">বিষয় কোড</label>
                <input
                  type="text"
                  value={sylForm.subjectCodeBn}
                  onChange={(e) => setSylForm({ ...sylForm, subjectCodeBn: e.target.value })}
                  placeholder="১০৯"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">অর্ধবার্ষিক / প্রাক-নির্বাচনী পরীক্ষার অধ্যায়সমূহ *</label>
                <textarea
                  rows={3}
                  required
                  value={sylForm.halfYearlyChaptersBn}
                  onChange={(e) => setSylForm({ ...sylForm, halfYearlyChaptersBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">বার্ষিক / নির্বাচনী পরীক্ষার অধ্যায়সমূহ *</label>
                <textarea
                  rows={3}
                  required
                  value={sylForm.annualChaptersBn}
                  onChange={(e) => setSylForm({ ...sylForm, annualChaptersBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">মান বণ্টন বিবরণ</label>
                <input
                  type="text"
                  value={sylForm.markDistributionBn}
                  onChange={(e) => setSylForm({ ...sylForm, markDistributionBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">হালনাগাদ মাস/সন</label>
                <input
                  type="text"
                  value={sylForm.updatedAtBn}
                  onChange={(e) => setSylForm({ ...sylForm, updatedAtBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingSylId ? 'সিলেবাস আপডেট করুন' : 'সিলেবাস যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {(portal.syllabusItems || []).map((syl) => (
              <div key={syl.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold">{syl.gradeBn}</span>
                    <h5 className="font-extrabold text-slate-900 text-sm">{syl.subjectBn}</h5>
                    <span className="text-slate-400 font-mono">({syl.subjectCodeBn})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-800 font-bold">{syl.markDistributionBn}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSylId(syl.id);
                        setSylForm({
                          gradeBn: syl.gradeBn,
                          subjectBn: syl.subjectBn,
                          subjectCodeBn: syl.subjectCodeBn,
                          halfYearlyChaptersBn: syl.halfYearlyChaptersBn,
                          annualChaptersBn: syl.annualChaptersBn,
                          markDistributionBn: syl.markDistributionBn,
                          updatedAtBn: syl.updatedAtBn
                        });
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateAcademicPortal({
                          syllabusItems: (portal.syllabusItems || []).filter((s) => s.id !== syl.id)
                        });
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70">
                    <div className="font-bold text-emerald-800 mb-1">অর্ধবার্ষিক পাঠ্যসূচি:</div>
                    <p className="text-slate-600">{syl.halfYearlyChaptersBn}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70">
                    <div className="font-bold text-sky-800 mb-1">বার্ষিক / নির্বাচনী পাঠ্যসূচি:</div>
                    <p className="text-slate-600">{syl.annualChaptersBn}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 05: ক্লাস রুটিন ও ঘণ্টা সূচি (CLASS ROUTINE & BELL SCHEDULE)
         ===================================================================== */}
      {activeTab === 'routine' && (
        <div className="space-y-6">
          {/* Bell Schedule Editor */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm sm:text-base border-b border-slate-200 pb-3">
              ১. প্রাত্যহিক সমাবেশ, পিরিয়ড ও টিফিন বিরতির ঘণ্টা সূচি (Bell Schedule Strip)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(portal.bellSchedule || []).map((slot, idx) => (
                <div key={slot.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <input
                    type="text"
                    value={slot.labelBn}
                    onChange={(e) => {
                      const next = [...(portal.bellSchedule || [])];
                      next[idx] = { ...slot, labelBn: e.target.value };
                      updateAcademicPortal({ bellSchedule: next });
                    }}
                    className="w-full px-2.5 py-1 border border-slate-300 rounded bg-white font-bold"
                  />
                  <input
                    type="text"
                    value={slot.timeBn}
                    onChange={(e) => {
                      const next = [...(portal.bellSchedule || [])];
                      next[idx] = { ...slot, timeBn: e.target.value };
                      updateAcademicPortal({ bellSchedule: next });
                    }}
                    className="w-full px-2.5 py-1 border border-slate-300 rounded bg-white font-mono text-emerald-800"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Class Routine Editor */}
          <form
            onSubmit={handleSaveRoutine}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {editingRoutineIdx !== null ? 'ক্লাস রুটিন সারি সম্পাদনা' : 'নতুন ক্লাস রুটিন সারি যোগ করুন'}
              </h4>
              {editingRoutineIdx !== null && (
                <button
                  type="button"
                  onClick={() => setEditingRoutineIdx(null)}
                  className="text-red-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">শ্রেণি *</label>
                <select
                  value={routineForm.gradeBn}
                  onChange={(e) => setRoutineForm({ ...routineForm, gradeBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="৬ষ্ঠ শ্রেণি">৬ষ্ঠ শ্রেণি</option>
                  <option value="৭ম শ্রেণি">৭ম শ্রেণি</option>
                  <option value="৮ম শ্রেণি">৮ম শ্রেণি</option>
                  <option value="৯ম শ্রেণি">৯ম শ্রেণি</option>
                  <option value="১০ম শ্রেণি">১০ম শ্রেণি</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">বার (Days) *</label>
                <input
                  type="text"
                  required
                  value={routineForm.dayBn}
                  onChange={(e) => setRoutineForm({ ...routineForm, dayBn: e.target.value })}
                  placeholder="যেমন: রবিবার – সোমবার"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              {(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'] as const).map((pKey, i) => (
                <div key={pKey}>
                  <label className="block font-bold mb-1">{i + 1}ম পিরিয়ড বিষয়</label>
                  <input
                    type="text"
                    value={routineForm[pKey]}
                    onChange={(e) => setRoutineForm({ ...routineForm, [pKey]: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                  />
                </div>
              ))}
            </div>

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingRoutineIdx !== null ? 'রুটিন আপডেট করুন' : 'রুটিন সারি যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-3 px-3">শ্রেণি</th>
                    <th className="py-3 px-3">বার</th>
                    <th className="py-3 px-3">১ম</th>
                    <th className="py-3 px-3">২য়</th>
                    <th className="py-3 px-3">৩য়</th>
                    <th className="py-3 px-3">৪র্থ</th>
                    <th className="py-3 px-3">৫ম</th>
                    <th className="py-3 px-3">৬ষ্ঠ</th>
                    <th className="py-3 px-3">৭ম</th>
                    <th className="py-3 px-3 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(portal.classRoutines || []).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-bold text-emerald-800 whitespace-nowrap">{row.gradeBn}</td>
                      <td className="py-3 px-3 font-bold whitespace-nowrap">{row.dayBn}</td>
                      <td className="py-3 px-3">{row.p1}</td>
                      <td className="py-3 px-3">{row.p2}</td>
                      <td className="py-3 px-3">{row.p3}</td>
                      <td className="py-3 px-3">{row.p4}</td>
                      <td className="py-3 px-3">{row.p5}</td>
                      <td className="py-3 px-3">{row.p6}</td>
                      <td className="py-3 px-3">{row.p7}</td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRoutineIdx(idx);
                            setRoutineForm(row);
                          }}
                          className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateAcademicPortal({
                              classRoutines: (portal.classRoutines || []).filter((_, i) => i !== idx)
                            });
                          }}
                          className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 06: পরীক্ষার সময়সূচি (EXAM ROUTINE)
         ===================================================================== */}
      {activeTab === 'exam-routine' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveExam}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {editingExamId ? 'পরীক্ষার রুটিন সম্পাদনা' : 'নতুন পরীক্ষার তারিখ ও বিষয় যোগ করুন'}
              </h4>
              {editingExamId && (
                <button
                  type="button"
                  onClick={() => setEditingExamId(null)}
                  className="text-red-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold mb-1">পরীক্ষার পর্ব *</label>
                <select
                  value={examForm.examTerm}
                  onChange={(e) =>
                    setExamForm({ ...examForm, examTerm: e.target.value as ExamRoutineEntry['examTerm'] })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="half_yearly">অর্ধবার্ষিক পরীক্ষা</option>
                  <option value="annual">বার্ষিক পরীক্ষা</option>
                  <option value="test">এসএসসি নির্বাচনী পরীক্ষা</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">তারিখ *</label>
                <input
                  type="text"
                  required
                  value={examForm.dateBn}
                  onChange={(e) => setExamForm({ ...examForm, dateBn: e.target.value })}
                  placeholder="যেমন: ০৪ জুন ২০২৬"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">বার</label>
                <input
                  type="text"
                  value={examForm.dayBn}
                  onChange={(e) => setExamForm({ ...examForm, dayBn: e.target.value })}
                  placeholder="বৃহস্পতিবার"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">সময়</label>
                <input
                  type="text"
                  value={examForm.timeBn}
                  onChange={(e) => setExamForm({ ...examForm, timeBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">নিম্ন মাধ্যমিক বিষয় (৬ষ্ঠ – ৮ম শ্রেণি)</label>
                <input
                  type="text"
                  value={examForm.juniorSubjectsBn}
                  onChange={(e) => setExamForm({ ...examForm, juniorSubjectsBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">মাধ্যমিক বিষয় (৯ম – ১০ম শ্রেণি)</label>
                <input
                  type="text"
                  value={examForm.seniorSubjectsBn}
                  onChange={(e) => setExamForm({ ...examForm, seniorSubjectsBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">কক্ষ নির্দেশনা</label>
                <input
                  type="text"
                  value={examForm.roomInstructionBn}
                  onChange={(e) => setExamForm({ ...examForm, roomInstructionBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingExamId ? 'আপডেট সংরক্ষণ করুন' : 'পরীক্ষার রুটিনে যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-3 px-4">পর্ব</th>
                    <th className="py-3 px-4">তারিখ ও বার</th>
                    <th className="py-3 px-4">৬ষ্ঠ–৮ম শ্রেণি</th>
                    <th className="py-3 px-4">৯ম–১০ম শ্রেণি</th>
                    <th className="py-3 px-4">কক্ষ</th>
                    <th className="py-3 px-4 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(portal.examRoutines || []).map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-emerald-800">
                        {ex.examTerm === 'half_yearly'
                          ? 'অর্ধবার্ষিক'
                          : ex.examTerm === 'annual'
                          ? 'বার্ষিক'
                          : 'নির্বাচনী'}
                      </td>
                      <td className="py-3 px-4 font-bold">
                        {ex.dateBn} ({ex.dayBn})
                      </td>
                      <td className="py-3 px-4">{ex.juniorSubjectsBn}</td>
                      <td className="py-3 px-4 font-semibold">{ex.seniorSubjectsBn}</td>
                      <td className="py-3 px-4 text-slate-500">{ex.roomInstructionBn}</td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingExamId(ex.id);
                            setExamForm({
                              examTerm: ex.examTerm,
                              dateBn: ex.dateBn,
                              dayBn: ex.dayBn,
                              timeBn: ex.timeBn,
                              juniorSubjectsBn: ex.juniorSubjectsBn,
                              seniorSubjectsBn: ex.seniorSubjectsBn,
                              roomInstructionBn: ex.roomInstructionBn
                            });
                          }}
                          className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateAcademicPortal({
                              examRoutines: (portal.examRoutines || []).filter((item) => item.id !== ex.id)
                            });
                          }}
                          className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 07: একাডেমিক ক্যালেন্ডার (ACADEMIC CALENDAR - ZERO DUPLICATION)
         ===================================================================== */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          {/* Calendar Summary Metrics */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <h4 className="font-extrabold text-slate-900 text-sm">বার্ষিক বর্ষপঞ্জি সারসংক্ষেপ কাউন্টার</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold mb-1">মোট কর্মদিবস</label>
                <input
                  type="text"
                  value={portal.calendarSummary.workingDaysBn}
                  onChange={(e) =>
                    updateAcademicPortal({
                      calendarSummary: { ...portal.calendarSummary, workingDaysBn: e.target.value }
                    })
                  }
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">সরকারি ও পর্বভিত্তিক ছুটি</label>
                <input
                  type="text"
                  value={portal.calendarSummary.holidaysBn}
                  onChange={(e) =>
                    updateAcademicPortal({
                      calendarSummary: { ...portal.calendarSummary, holidaysBn: e.target.value }
                    })
                  }
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">পরীক্ষা ও মূল্যায়ন দিবস</label>
                <input
                  type="text"
                  value={portal.calendarSummary.examDaysBn}
                  onChange={(e) =>
                    updateAcademicPortal({
                      calendarSummary: { ...portal.calendarSummary, examDaysBn: e.target.value }
                    })
                  }
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">জাতীয় দিবস ও ইভেন্ট</label>
                <input
                  type="text"
                  value={portal.calendarSummary.eventsCountBn}
                  onChange={(e) =>
                    updateAcademicPortal({
                      calendarSummary: { ...portal.calendarSummary, eventsCountBn: e.target.value }
                    })
                  }
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-bold"
                />
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSaveCalendar}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-bold text-slate-900 text-sm">
                {editingCalId ? 'ক্যালেন্ডার ইভেন্ট সম্পাদনা' : 'নতুন শিক্ষাবর্ষের ইভেন্ট / ছুটি যোগ করুন'}
              </h4>
              {editingCalId && (
                <button
                  type="button"
                  onClick={() => setEditingCalId(null)}
                  className="inline-flex items-center gap-1 text-red-600 font-semibold hover:underline cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">ইভেন্ট বা ছুটির শিরোনাম (বাংলায়) *</label>
                <input
                  type="text"
                  required
                  value={calForm.titleBn}
                  onChange={(e) => setCalForm({ ...calForm, titleBn: e.target.value })}
                  placeholder="যেমন: অর্ধ-বার্ষিক পরীক্ষা ২০২৬"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">ইংরেজি শিরোনাম</label>
                <input
                  type="text"
                  value={calForm.titleEn}
                  onChange={(e) => setCalForm({ ...calForm, titleEn: e.target.value })}
                  placeholder="Half-Yearly Exam 2026"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">ইভেন্টের ধরন *</label>
                <select
                  value={calForm.type}
                  onChange={(e) => setCalForm({ ...calForm, type: e.target.value as AcademicCalendarItem['type'] })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="exam">পরীক্ষা ও মূল্যায়ন</option>
                  <option value="holiday">সরকারি বা প্রাতিষ্ঠানিক ছুটি</option>
                  <option value="event">একাডেমিক অনুষ্ঠান / জাতীয় দিবস</option>
                  <option value="admission">ভর্তি কার্যক্রম</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">শুরুর তারিখ *</label>
                <input
                  type="text"
                  required
                  value={calForm.startDate}
                  onChange={(e) => setCalForm({ ...calForm, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">সমাপ্তির তারিখ</label>
                <input
                  type="text"
                  value={calForm.endDate}
                  onChange={(e) => setCalForm({ ...calForm, endDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{editingCalId ? 'আপডেট সংরক্ষণ করুন' : 'ইভেন্ট যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data.academicCalendar || []).map((c) => (
              <div
                key={c.id}
                className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-200">
                      {c.type === 'exam'
                        ? 'পরীক্ষা'
                        : c.type === 'holiday'
                        ? 'ছুটি'
                        : c.type === 'admission'
                        ? 'ভর্তি'
                        : 'অনুষ্ঠান'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {c.startDate} {c.endDate && c.endDate !== c.startDate ? `– ${c.endDate}` : ''}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{c.titleBn}</h4>
                  <p className="text-[11px] text-slate-400">{c.titleEn}</p>
                </div>

                <div className="flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2.5 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCalId(c.id);
                      setCalForm({
                        titleBn: c.titleBn,
                        titleEn: c.titleEn,
                        startDate: c.startDate,
                        endDate: c.endDate,
                        type: c.type
                      });
                    }}
                    className="p-1 rounded text-slate-600 hover:text-emerald-900 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`"${c.titleBn}" ইভেন্টটি মুছে ফেলতে চান?`)) {
                        deleteCalendarEvent(c.id);
                      }
                    }}
                    className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 08: পরীক্ষা ও মূল্যায়ন (ASSESSMENT & GRADING SCALE)
         ===================================================================== */}
      {activeTab === 'assessment' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm sm:text-base border-b border-slate-200 pb-3">
              ১. মূল্যায়ন কাঠামো ও নম্বর বিভাজন নির্দেশিকা
            </h4>
            <div className="space-y-3">
              <div>
                <label className="block font-bold mb-1">মূল্যায়ন পদ্ধতির শিরোনাম</label>
                <input
                  type="text"
                  value={portal.assessmentHeadlineBn}
                  onChange={(e) => updateAcademicPortal({ assessmentHeadlineBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">মূল্যায়ন ভূমিকা অনুচ্ছেদ</label>
                <textarea
                  rows={2}
                  value={portal.assessmentIntroBn}
                  onChange={(e) => updateAcademicPortal({ assessmentIntroBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {(portal.assessmentRules || []).map((rule, idx) => (
                <div key={rule.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <input
                    type="text"
                    value={rule.titleBn}
                    onChange={(e) => {
                      const next = [...(portal.assessmentRules || [])];
                      next[idx] = { ...rule, titleBn: e.target.value };
                      updateAcademicPortal({ assessmentRules: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-bold"
                  />
                  <input
                    type="text"
                    value={rule.badgeBn}
                    onChange={(e) => {
                      const next = [...(portal.assessmentRules || [])];
                      next[idx] = { ...rule, badgeBn: e.target.value };
                      updateAcademicPortal({ assessmentRules: next });
                    }}
                    className="w-full px-2.5 py-1 border border-slate-300 rounded bg-white text-emerald-800 font-bold"
                  />
                  <textarea
                    rows={3}
                    value={rule.descriptionBn}
                    onChange={(e) => {
                      const next = [...(portal.assessmentRules || [])];
                      next[idx] = { ...rule, descriptionBn: e.target.value };
                      updateAcademicPortal({ assessmentRules: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm sm:text-base border-b border-slate-200 pb-3">
              ২. শিক্ষা বোর্ড অনুমোদিত গ্রেডিং স্কেল (GPA 5.00 Scale)
            </h4>
            <div className="space-y-2">
              {(portal.gradingScale || []).map((row, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-3 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <input
                    type="text"
                    value={row.rangeBn}
                    onChange={(e) => {
                      const next = [...(portal.gradingScale || [])];
                      next[idx] = { ...row, rangeBn: e.target.value };
                      updateAcademicPortal({ gradingScale: next });
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded bg-white font-semibold"
                  />
                  <input
                    type="text"
                    value={row.letterGrade}
                    onChange={(e) => {
                      const next = [...(portal.gradingScale || [])];
                      next[idx] = { ...row, letterGrade: e.target.value };
                      updateAcademicPortal({ gradingScale: next });
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded bg-white font-extrabold text-[#005A43]"
                  />
                  <input
                    type="text"
                    value={row.gpaBn}
                    onChange={(e) => {
                      const next = [...(portal.gradingScale || [])];
                      next[idx] = { ...row, gpaBn: e.target.value };
                      updateAcademicPortal({ gradingScale: next });
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono font-bold"
                  />
                  <input
                    type="text"
                    value={row.remarksBn}
                    onChange={(e) => {
                      const next = [...(portal.gradingScale || [])];
                      next[idx] = { ...row, remarksBn: e.target.value };
                      updateAcademicPortal({ gradingScale: next });
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 09: পরীক্ষার ফলাফল (RESULTS - UNIFIED WITH BOARD RESULTS)
         ===================================================================== */}
      {activeTab === 'results' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-amber-950 text-sm">
                কৃতি শিক্ষার্থী ও বোর্ড ফলাফল সমন্বিত ডাটাবেস (Zero Duplication)
              </h4>
              <p className="text-amber-900/80 text-xs">
                এখানে যোগ করা বা সম্পাদনা করা বোর্ড ফলাফল সরাসরি হোমপেজ, কৃতি শিক্ষার্থী পাতা এবং একাডেমিক ফলাফল পাতায় একসাথে আপডেট হয়।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveAdminTab('meritorious')}
              className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              কৃতি শিক্ষার্থীদের ছবিসহ তালিকা ব্যবস্থাপনায় যান →
            </button>
          </div>

          <form
            onSubmit={handleSaveBoardResult}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm">
                {editingResultId ? 'বোর্ড ফলাফল সম্পাদনা' : 'নতুন শিক্ষাবর্ষের বোর্ড ফলাফল যোগ করুন'}
              </h4>
              {editingResultId && (
                <button
                  type="button"
                  onClick={() => setEditingResultId(null)}
                  className="text-red-600 font-bold hover:underline cursor-pointer"
                >
                  বাতিল
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              <div>
                <label className="block font-bold mb-1">পাশের সন *</label>
                <input
                  type="text"
                  required
                  value={resultForm.yearBn}
                  onChange={(e) => setResultForm({ ...resultForm, yearBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">পরীক্ষার নাম *</label>
                <input
                  type="text"
                  required
                  value={resultForm.examNameBn}
                  onChange={(e) => setResultForm({ ...resultForm, examNameBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">মোট পরীক্ষার্থী</label>
                <input
                  type="number"
                  value={resultForm.totalExaminees}
                  onChange={(e) => setResultForm({ ...resultForm, totalExaminees: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">উত্তীর্ণ</label>
                <input
                  type="number"
                  value={resultForm.passed}
                  onChange={(e) => setResultForm({ ...resultForm, passed: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">জিপিএ-৫.০০</label>
                <input
                  type="number"
                  value={resultForm.gpa5Count}
                  onChange={(e) => setResultForm({ ...resultForm, gpa5Count: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">পাসের হার</label>
                <input
                  type="text"
                  value={resultForm.passRateBn}
                  onChange={(e) => setResultForm({ ...resultForm, passRateBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-emerald-800"
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingResultId ? 'ফলাফল আপডেট করুন' : 'ফলাফল যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="py-3 px-4">পাশের সন</th>
                  <th className="py-3 px-4">পরীক্ষা</th>
                  <th className="py-3 px-4">পরীক্ষার্থী</th>
                  <th className="py-3 px-4">উত্তীর্ণ</th>
                  <th className="py-3 px-4">জিপিএ-৫</th>
                  <th className="py-3 px-4">পাসের হার</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(data.boardResults || []).map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold">{r.yearBn}</td>
                    <td className="py-3 px-4">{r.examNameBn}</td>
                    <td className="py-3 px-4">{r.totalExaminees}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">{r.passed}</td>
                    <td className="py-3 px-4 font-bold text-amber-700">{r.gpa5Count}</td>
                    <td className="py-3 px-4 font-extrabold text-emerald-800">{r.passRateBn}</td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingResultId(r.id);
                          setResultForm({
                            yearBn: r.yearBn,
                            examNameBn: r.examNameBn,
                            totalExaminees: r.totalExaminees,
                            passed: r.passed,
                            gpa5Count: r.gpa5Count,
                            passRateBn: r.passRateBn
                          });
                        }}
                        className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBoardResult(r.id)}
                        className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 10: পাঠ্যপুস্তক ও শিক্ষা উপকরণ (LEARNING RESOURCES)
         ===================================================================== */}
      {activeTab === 'resources' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveResource}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {editingResId ? 'শিক্ষা উপকরণ সম্পাদনা' : 'নতুন পাঠ্যপুস্তক / ডিজিটাল শিক্ষা উপকরণ যোগ করুন'}
              </h4>
              {editingResId && (
                <button
                  type="button"
                  onClick={() => setEditingResId(null)}
                  className="text-red-600 font-bold hover:underline cursor-pointer"
                >
                  বাতিল
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">উপকরণের শিরোনাম *</label>
                <input
                  type="text"
                  required
                  value={resForm.titleBn}
                  onChange={(e) => setResForm({ ...resForm, titleBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ক্যাটাগরি *</label>
                <select
                  value={resForm.categoryBn}
                  onChange={(e) =>
                    setResForm({
                      ...resForm,
                      categoryBn: e.target.value as LearningResourceEntry['categoryBn']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="এনসিটিবি পাঠ্যবই">এনসিটিবি পাঠ্যবই</option>
                  <option value="মাল্টিমিডিয়া লেকচার নোট">মাল্টিমিডিয়া লেকচার নোট</option>
                  <option value="বিজ্ঞানাগার ম্যানুয়াল">বিজ্ঞানাগার ম্যানুয়াল</option>
                  <option value="মডেল প্রশ্ন ব্যাংক">মডেল প্রশ্ন ব্যাংক</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">প্রযোজ্য শ্রেণি</label>
                <input
                  type="text"
                  value={resForm.gradeBn}
                  onChange={(e) => setResForm({ ...resForm, gradeBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">বিষয়</label>
                <input
                  type="text"
                  value={resForm.subjectBn}
                  onChange={(e) => setResForm({ ...resForm, subjectBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">লিংক / গন্তব্য URL</label>
                <input
                  type="text"
                  value={resForm.externalUrl}
                  onChange={(e) => setResForm({ ...resForm, externalUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">সংক্ষিপ্ত বিবরণ</label>
                <textarea
                  rows={2}
                  value={resForm.descriptionBn}
                  onChange={(e) => setResForm({ ...resForm, descriptionBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <AcademicImageField
              label="শিক্ষা উপকরণের কভার ব্যানার ছবি"
              value={resForm.imageUrl || CURATED_ACADEMIC_IMAGES[3].imageUrl}
              onChange={(url) => setResForm({ ...resForm, imageUrl: url })}
            />

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingResId ? 'উপকরণ আপডেট করুন' : 'উপকরণ যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(portal.learningResources || []).map((res) => (
              <div key={res.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-bold text-[11px]">
                      {res.categoryBn}
                    </span>
                    <span className="text-slate-400 font-mono">{res.gradeBn}</span>
                  </div>
                  <h5 className="font-bold text-slate-900 text-sm mb-1">{res.titleBn}</h5>
                  <p className="text-slate-600">{res.descriptionBn}</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-emerald-800">{res.subjectBn}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingResId(res.id);
                        setResForm({
                          titleBn: res.titleBn,
                          gradeBn: res.gradeBn,
                          categoryBn: res.categoryBn,
                          subjectBn: res.subjectBn,
                          format: res.format,
                          externalUrl: res.externalUrl,
                          descriptionBn: res.descriptionBn,
                          imageUrl: res.imageUrl || CURATED_ACADEMIC_IMAGES[3].imageUrl
                        });
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateAcademicPortal({
                          learningResources: (portal.learningResources || []).filter((r) => r.id !== res.id)
                        });
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 11: একাডেমিক নীতিমালা ও পোশাকবিধি (ACADEMIC POLICIES & UNIFORM)
         ===================================================================== */}
      {activeTab === 'policies' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Boys Uniform */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <h4 className="font-extrabold text-slate-900 text-sm border-b border-slate-200 pb-2.5">
                ছাত্রদের নির্ধারিত পোশাকবিধি (Boys Uniform)
              </h4>
              <div>
                <label className="block font-bold mb-1">শিরোনাম</label>
                <input
                  type="text"
                  value={portal.uniformPolicy.boysTitleBn}
                  onChange={(e) =>
                    updateAcademicPortal({
                      uniformPolicy: { ...portal.uniformPolicy, boysTitleBn: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">নির্দেশনাবলি (প্রতি লাইনে ১টি নিয়ম)</label>
                <textarea
                  rows={4}
                  value={(portal.uniformPolicy.boysRulesBn || []).join('\n')}
                  onChange={(e) =>
                    updateAcademicPortal({
                      uniformPolicy: {
                        ...portal.uniformPolicy,
                        boysRulesBn: e.target.value.split('\n').filter((l) => l.trim().length > 0)
                      }
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            {/* Girls Uniform */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <h4 className="font-extrabold text-slate-900 text-sm border-b border-slate-200 pb-2.5">
                ছাত্রীদের নির্ধারিত পোশাকবিধি (Girls Uniform)
              </h4>
              <div>
                <label className="block font-bold mb-1">শিরোনাম</label>
                <input
                  type="text"
                  value={portal.uniformPolicy.girlsTitleBn}
                  onChange={(e) =>
                    updateAcademicPortal({
                      uniformPolicy: { ...portal.uniformPolicy, girlsTitleBn: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">নির্দেশনাবলি (প্রতি লাইনে ১টি নিয়ম)</label>
                <textarea
                  rows={4}
                  value={(portal.uniformPolicy.girlsRulesBn || []).join('\n')}
                  onChange={(e) =>
                    updateAcademicPortal({
                      uniformPolicy: {
                        ...portal.uniformPolicy,
                        girlsRulesBn: e.target.value.split('\n').filter((l) => l.trim().length > 0)
                      }
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Discipline Policies */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm border-b border-slate-200 pb-2.5">
              একাডেমিক শৃঙ্খলা, উপস্থিতি ও প্রমোশন নীতিমালা
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(portal.disciplinePolicies || []).map((pol, idx) => (
                <div key={pol.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <input
                    type="text"
                    value={pol.titleBn}
                    onChange={(e) => {
                      const next = [...(portal.disciplinePolicies || [])];
                      next[idx] = { ...pol, titleBn: e.target.value };
                      updateAcademicPortal({ disciplinePolicies: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-bold"
                  />
                  <textarea
                    rows={4}
                    value={pol.descriptionBn}
                    onChange={(e) => {
                      const next = [...(portal.disciplinePolicies || [])];
                      next[idx] = { ...pol, descriptionBn: e.target.value };
                      updateAcademicPortal({ disciplinePolicies: next });
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 12: একাডেমিক ডকুমেন্ট ও ফরম (ACADEMIC DOCUMENTS)
         ===================================================================== */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveDocument}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {editingDocId ? 'একাডেমিক ফরম / ডকুমেন্ট সম্পাদনা' : 'নতুন প্রিন্টযোগ্য একাডেমিক ফরম / ডকুমেন্ট যোগ করুন'}
              </h4>
              {editingDocId && (
                <button
                  type="button"
                  onClick={() => setEditingDocId(null)}
                  className="text-red-600 font-bold hover:underline cursor-pointer"
                >
                  বাতিল
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">ডকুমেন্ট / ফরমের শিরোনাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={docForm.titleBn}
                  onChange={(e) => setDocForm({ ...docForm, titleBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ইংরেজি শিরোনাম</label>
                <input
                  type="text"
                  value={docForm.titleEn}
                  onChange={(e) => setDocForm({ ...docForm, titleEn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ক্যাটাগরি</label>
                <select
                  value={docForm.categoryBn}
                  onChange={(e) =>
                    setDocForm({
                      ...docForm,
                      categoryBn: e.target.value as AcademicDocumentEntry['categoryBn']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                >
                  <option value="ভর্তি ও রেজিস্ট্রেশন">ভর্তি ও রেজিস্ট্রেশন</option>
                  <option value="পরীক্ষা ও রুটিন">পরীক্ষা ও রুটিন</option>
                  <option value="সিলেবাস ও বুকলিস্ট">সিলেবাস ও বুকলিস্ট</option>
                  <option value="সনদ ও আবেদন ফরম">সনদ ও আবেদন ফরম</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">স্মারক / ফাইল কোড</label>
                <input
                  type="text"
                  value={docForm.fileCodeBn}
                  onChange={(e) => setDocForm({ ...docForm, fileCodeBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">হালনাগাদ তারিখ</label>
                <input
                  type="text"
                  value={docForm.updatedDateBn}
                  onChange={(e) => setDocForm({ ...docForm, updatedDateBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">সংক্ষিপ্ত সারসংক্ষেপ</label>
                <input
                  type="text"
                  value={docForm.summaryBn}
                  onChange={(e) => setDocForm({ ...docForm, summaryBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">
                  প্রিন্টযোগ্য অফিশিয়াল লেটারহেড বডি টেক্সট (প্রতি লাইনে ১টি অনুচ্ছেদ বা ফিল্ড) *
                </label>
                <textarea
                  rows={5}
                  required
                  value={docForm.printableBodyText}
                  onChange={(e) => setDocForm({ ...docForm, printableBodyText: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingDocId ? 'ডকুমেন্ট আপডেট করুন' : 'ডকুমেন্ট যোগ করুন'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(portal.academicDocuments || []).map((doc) => (
              <div key={doc.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[11px]">
                      {doc.categoryBn}
                    </span>
                    <span className="font-mono font-bold text-emerald-700">{doc.fileCodeBn}</span>
                  </div>
                  <h5 className="font-bold text-slate-900 text-sm mb-1">{doc.titleBn}</h5>
                  <p className="text-slate-500 mb-2">{doc.summaryBn}</p>
                </div>
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{doc.updatedDateBn}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDocId(doc.id);
                        setDocForm({
                          titleBn: doc.titleBn,
                          titleEn: doc.titleEn,
                          categoryBn: doc.categoryBn,
                          fileCodeBn: doc.fileCodeBn,
                          updatedDateBn: doc.updatedDateBn,
                          summaryBn: doc.summaryBn,
                          printableBodyText: (doc.printableBodyBn || []).join('\n')
                        });
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-emerald-800 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateAcademicPortal({
                          academicDocuments: (portal.academicDocuments || []).filter((d) => d.id !== doc.id)
                        });
                      }}
                      className="p-1.5 rounded border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
