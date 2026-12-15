import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { ACTION_FOCUS_EVENT, ActionFocusEventDetail } from '../../utils/actionPlanEngine';
import {
  DEFAULT_ADMISSION_PORTAL_DATA,
  CURATED_ADMISSION_IMAGES,
  AdmissionHeroSlide,
  AdmissionClassSeatFee,
  AdmissionRoadmapStep,
  AdmissionPolicyCard,
  AdmissionQuotaItem,
  AdmissionRequiredDocItem,
  AdmissionDownloadDoc,
  AdmissionFaqItem,
  AdmissionApplicationRecord
} from '../../data/admissionPortalData';
import {
  ClipboardEdit,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Image as ImageIcon,
  Upload,
  Users,
  Scale,
  Download,
  HelpCircle,
  Calendar,
  Search,
  ExternalLink,
  Award,
  Eye,
  X,
  Printer
} from 'lucide-react';
import { AdmissionSingleSheet } from '../forms/admission/AdmissionVectorDocument';
import { UpobrittiSingleSheet } from '../forms/upobritti/UpobrittiVectorDocument';
import type { UpobrittiApplicationRecord } from '../../types/school';

type SubTabId =
  | 'general_hero'
  | 'seats_fees'
  | 'policy_quota_roadmap'
  | 'downloads'
  | 'faqs'
  | 'applicants'
  | 'upobritti_applicants';

export const AdmissionManager: React.FC = () => {
  const {
    data,
    updateAdmissionPortal,
    resetAdmissionPortal,
    updateAdmissionApplicationStatus,
    deleteAdmissionApplication,
    updateUpobrittiApplicationStatus,
    deleteUpobrittiApplication,
    navigateTo
  } = useSchool();

  const adm = data.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
  const upobrittiApps = data.upobrittiApplications || [];
  const [activeSubTab, setActiveSubTab] = useState<SubTabId>('general_hero');
  const [confirmReset, setConfirmReset] = useState(false);
  const [appFilter, setAppFilter] = useState<string>('all');
  const [appSearch, setAppSearch] = useState<string>('');
  const [upFilter, setUpFilter] = useState<string>('all');
  const [upSearch, setUpSearch] = useState<string>('');
  const [previewAdmissionApp, setPreviewAdmissionApp] =
    useState<AdmissionApplicationRecord | null>(null);
  const [previewAdmissionPage, setPreviewAdmissionPage] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [previewUpobrittiApp, setPreviewUpobrittiApp] =
    useState<UpobrittiApplicationRecord | null>(null);
  const [previewUpobrittiPage, setPreviewUpobrittiPage] = useState<1 | 2 | 3 | 4 | 5>(1);

  useEffect(() => {
    const handleFocusEvent = (e: Event) => {
      const detail = (e as CustomEvent<ActionFocusEventDetail>).detail;
      if (detail?.moduleId === 'admission') {
        if (!adm.academicSessionBn?.trim()) {
          setActiveSubTab('general_hero');
        } else {
          setActiveSubTab((detail.subTab as SubTabId) || 'seats_fees');
        }
      }
    };
    window.addEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
    return () => window.removeEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
  }, [adm.academicSessionBn]);

  const subTabs: { id: SubTabId; label: string; icon: React.ElementType; count?: number }[] = [
    { id: 'general_hero', label: 'ভর্তি সময়সূচি ও সাধারণ তথ্য', icon: Calendar },
    { id: 'seats_fees', label: 'আসন ও ফি কাঠামো', icon: Users, count: adm.classSeatFees?.length },
    { id: 'policy_quota_roadmap', label: 'নীতিমালা, কোটা ও রোডম্যাপ', icon: Scale },
    { id: 'downloads', label: 'প্রসপেক্টাস ও ফরম ডাউনলোড', icon: Download, count: adm.downloadableDocs?.length },
    { id: 'faqs', label: 'ভর্তি প্রশ্নোত্তর (FAQ)', icon: HelpCircle, count: adm.faqs?.length },
    {
      id: 'applicants',
      label: 'অনলাইন ভর্তি আবেদন',
      icon: ClipboardEdit,
      count: adm.applications?.length || 0
    },
    {
      id: 'upobritti_applicants',
      label: 'উপবৃত্তি আবেদন তালিকা',
      icon: Award,
      count: upobrittiApps.length
    }
  ];

  const handleSlideImageUpload = (slideId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const updated = (adm.heroSlides || []).map((s) =>
          s.id === slideId ? { ...s, imageUrl: reader.result as string } : s
        );
        updateAdmissionPortal({ heroSlides: updated });
      }
    };
    reader.readAsDataURL(file);
  };

  // --- HERO SLIDES HELPERS ---
  const addSlide = () => {
    const newSlide: AdmissionHeroSlide = {
      id: `adm-slide-${Date.now()}`,
      badgeBn: 'ভর্তি বিজ্ঞপ্তি ২০২৬',
      titleBn: 'নতুন শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি চলছে',
      subtitleBn: 'সরকারি ভর্তি নীতিমালা অনুযায়ী অনলাইনে অথবা বিদ্যালয় দপ্তর হতে ফরম সংগ্রহ করুন।',
      imageUrl: CURATED_ADMISSION_IMAGES[1].imageUrl,
      primaryCtaLabelBn: 'অনলাইন আবেদন করুন',
      secondaryCtaLabelBn: 'প্রসপেক্টাস ডাউনলোড'
    };
    updateAdmissionPortal({ heroSlides: [...(adm.heroSlides || []), newSlide] });
  };

  const updateSlide = (id: string, patch: Partial<AdmissionHeroSlide>) => {
    updateAdmissionPortal({
      heroSlides: (adm.heroSlides || []).map((s) => (s.id === id ? { ...s, ...patch } : s))
    });
  };

  const removeSlide = (id: string) => {
    updateAdmissionPortal({
      heroSlides: (adm.heroSlides || []).filter((s) => s.id !== id)
    });
  };

  // --- CLASS SEATS & FEES HELPERS ---
  const addClassSeatRow = () => {
    const newRow: AdmissionClassSeatFee = {
      id: `csf-${Date.now()}`,
      classNameBn: 'নতুন শ্রেণি',
      departmentBn: 'সাধারণ শাখা',
      shiftBn: 'দিবা শিফট',
      sectionLimitBn: 'সর্বোচ্চ ৫৫ জন',
      totalSeats: 55,
      vacantSeats: 20,
      sessionFeeBn: '৫০০ ৳',
      admissionFeeBn: '৩০০ ৳',
      monthlyTuitionBn: '১২০ ৳',
      minAgeRuleBn: '১১+ বছর',
      eligibilityNoteBn: 'পূর্ববর্তী শ্রেণি উত্তীর্ণ ও অনলাইন জন্ম নিবন্ধন সনদ'
    };
    updateAdmissionPortal({ classSeatFees: [...(adm.classSeatFees || []), newRow] });
  };

  const updateClassSeatRow = (id: string, patch: Partial<AdmissionClassSeatFee>) => {
    updateAdmissionPortal({
      classSeatFees: (adm.classSeatFees || []).map((r) => (r.id === id ? { ...r, ...patch } : r))
    });
  };

  const removeClassSeatRow = (id: string) => {
    updateAdmissionPortal({
      classSeatFees: (adm.classSeatFees || []).filter((r) => r.id !== id)
    });
  };

  // --- ROADMAP, POLICY, QUOTA & REQUIRED DOCS HELPERS ---
  const updateRoadmapStep = (id: string, patch: Partial<AdmissionRoadmapStep>) => {
    updateAdmissionPortal({
      roadmapSteps: (adm.roadmapSteps || []).map((st) => (st.id === id ? { ...st, ...patch } : st))
    });
  };

  const addPolicyCard = () => {
    const newCard: AdmissionPolicyCard = {
      id: `pol-${Date.now()}`,
      badgeBn: 'মাউশি ভর্তি বিধি',
      titleBn: 'নতুন ভর্তি নীতিমালা সেকশন',
      summaryBn: 'বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা অনুযায়ী নির্দেশনা:',
      bulletPointsBn: ['প্রথম নির্দেশনা পয়েন্ট', 'দ্বিতীয় নির্দেশনা পয়েন্ট'],
      iconName: 'Scale',
      imageUrl: CURATED_ADMISSION_IMAGES[1].imageUrl
    };
    updateAdmissionPortal({ policyCards: [...(adm.policyCards || []), newCard] });
  };

  const updatePolicyCard = (id: string, patch: Partial<AdmissionPolicyCard>) => {
    updateAdmissionPortal({
      policyCards: (adm.policyCards || []).map((c) => (c.id === id ? { ...c, ...patch } : c))
    });
  };

  const removePolicyCard = (id: string) => {
    updateAdmissionPortal({
      policyCards: (adm.policyCards || []).filter((c) => c.id !== id)
    });
  };

  const addQuotaRule = () => {
    const newQ: AdmissionQuotaItem = {
      id: `quota-${Date.now()}`,
      titleBn: 'নতুন সংরক্ষিত কোটা',
      quotaBadgeBn: 'বিধিসম্মত সংরক্ষণ',
      descriptionBn: 'সরকারি ভর্তি নীতিমালা অনুযায়ী সংরক্ষিত আসনের বিবরণ।',
      requiredProofBn: 'প্রয়োজনীয় সনদপত্রের সত্যায়িত কপি'
    };
    updateAdmissionPortal({ quotaRules: [...(adm.quotaRules || []), newQ] });
  };

  const updateQuotaRule = (id: string, patch: Partial<AdmissionQuotaItem>) => {
    updateAdmissionPortal({
      quotaRules: (adm.quotaRules || []).map((q) => (q.id === id ? { ...q, ...patch } : q))
    });
  };

  const removeQuotaRule = (id: string) => {
    updateAdmissionPortal({
      quotaRules: (adm.quotaRules || []).filter((q) => q.id !== id)
    });
  };

  const addRequiredDoc = () => {
    const newDoc: AdmissionRequiredDocItem = {
      id: `req-${Date.now()}`,
      titleBn: 'নতুন প্রয়োজনীয় কাগজপত্র',
      detailBn: 'কাগজপত্রের বিবরণ ও কপি সংখ্যা',
      isMandatory: true
    };
    updateAdmissionPortal({ requiredDocuments: [...(adm.requiredDocuments || []), newDoc] });
  };

  const updateRequiredDoc = (id: string, patch: Partial<AdmissionRequiredDocItem>) => {
    updateAdmissionPortal({
      requiredDocuments: (adm.requiredDocuments || []).map((d) =>
        d.id === id ? { ...d, ...patch } : d
      )
    });
  };

  const removeRequiredDoc = (id: string) => {
    updateAdmissionPortal({
      requiredDocuments: (adm.requiredDocuments || []).filter((d) => d.id !== id)
    });
  };

  // --- DOWNLOADABLE DOCUMENTS HELPERS ---
  const addDownloadDoc = () => {
    const newDoc: AdmissionDownloadDoc = {
      id: `doc-${Date.now()}`,
      titleBn: 'নতুন ভর্তি ডকুমেন্ট / ফরম',
      category: 'guideline',
      categoryLabelBn: 'ভর্তি ডকুমেন্ট',
      descriptionBn: 'ডকুমেন্টের সংক্ষিপ্ত বিবরণ লিখুন।',
      fileSizeBn: 'A4 প্রিন্ট ফরম্যাট',
      updatedDateBn: 'নভেম্বর ২০২৫',
      externalPdfUrl: '',
      documentCode: `CHS-DOC-${Math.floor(100 + Math.random() * 900)}`,
      highlightsBn: ['মূল পয়েন্ট ১', 'মূল পয়েন্ট ২']
    };
    updateAdmissionPortal({ downloadableDocs: [...(adm.downloadableDocs || []), newDoc] });
  };

  const updateDownloadDoc = (id: string, patch: Partial<AdmissionDownloadDoc>) => {
    updateAdmissionPortal({
      downloadableDocs: (adm.downloadableDocs || []).map((d) =>
        d.id === id ? { ...d, ...patch } : d
      )
    });
  };

  const removeDownloadDoc = (id: string) => {
    updateAdmissionPortal({
      downloadableDocs: (adm.downloadableDocs || []).filter((d) => d.id !== id)
    });
  };

  // --- FAQ HELPERS ---
  const addFaq = () => {
    const newFaq: AdmissionFaqItem = {
      id: `faq-${Date.now()}`,
      questionBn: 'নতুন প্রশ্ন লিখুন?',
      answerBn: 'এখানে বিস্তারিত উত্তর লিখুন।',
      categoryBn: 'ভর্তি তথ্য'
    };
    updateAdmissionPortal({ faqs: [...(adm.faqs || []), newFaq] });
  };

  const updateFaq = (id: string, patch: Partial<AdmissionFaqItem>) => {
    updateAdmissionPortal({
      faqs: (adm.faqs || []).map((f) => (f.id === id ? { ...f, ...patch } : f))
    });
  };

  const removeFaq = (id: string) => {
    updateAdmissionPortal({
      faqs: (adm.faqs || []).filter((f) => f.id !== id)
    });
  };

  const filteredApplications = (adm.applications || []).filter((app) => {
    const matchesStatus = appFilter === 'all' || app.status === appFilter;
    const q = appSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      app.studentNameBn.toLowerCase().includes(q) ||
      app.studentNameEn.toLowerCase().includes(q) ||
      app.trackingId.toLowerCase().includes(q) ||
      app.guardianMobile.includes(q) ||
      app.applyingClass.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা সিএমএস
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
            ভর্তি পোর্টাল (`/admission/`) ও অনলাইন আবেদন ব্যবস্থাপনা
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            হিরো স্লাইডার, আসন ও ফি, মাউশি নীতিমালা, কোটা, প্রসপেক্টাস ডাউনলোড ও অনলাইন আবেদনকারীদের পূর্ণাঙ্গ নিয়ন্ত্রণ।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('/admission/')}
            className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
            <span>ভর্তি পেইজ লাইভ দেখুন</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3 py-2 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ডিফল্ট নীতিমালা রিসেট</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-xl">
              <span className="text-xs font-bold text-rose-800">রিসেট করবেন?</span>
              <button
                type="button"
                onClick={() => {
                  resetAdmissionPortal();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 bg-rose-600 text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                হ্যাঁ
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 bg-white text-slate-700 text-xs font-bold rounded-lg border border-slate-200 cursor-pointer"
              >
                না
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap gap-1.5 shadow-2xs">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-amber-300' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                    active ? 'bg-emerald-800 text-amber-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: GENERAL SETTINGS, DATES & HERO SLIDER */}
      {activeSubTab === 'general_hero' && (
        <div className="space-y-6">
          <div data-action-anchor="admission-config" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-extrabold text-slate-900">
                ভর্তি শিক্ষাবর্ষ, সময়সূচি ও হেল্পডেস্ক তথ্য
              </h4>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adm.isAdmissionOpen}
                  onChange={(e) => updateAdmissionPortal({ isAdmissionOpen: e.target.checked })}
                  className="w-4 h-4 accent-emerald-800 rounded"
                />
                <span className="text-xs font-bold text-emerald-900">ভর্তি কার্যক্রম উন্মুক্ত</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">শিক্ষাবর্ষ</label>
                <input
                  type="text"
                  value={adm.academicSessionBn}
                  onChange={(e) => updateAdmissionPortal({ academicSessionBn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  স্ট্যাটাস ব্যানার টেক্সট
                </label>
                <input
                  type="text"
                  value={adm.statusBadgeBn}
                  onChange={(e) => updateAdmissionPortal({ statusBadgeBn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  আবেদন ফরম মূল্য
                </label>
                <input
                  type="text"
                  value={adm.applicationFeeBn}
                  onChange={(e) => updateAdmissionPortal({ applicationFeeBn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  আবেদন শুরুর তারিখ
                </label>
                <input
                  type="text"
                  value={adm.applicationStartDateBn}
                  onChange={(e) =>
                    updateAdmissionPortal({ applicationStartDateBn: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  আবেদনের শেষ সময়
                </label>
                <input
                  type="text"
                  value={adm.applicationDeadlineBn}
                  onChange={(e) =>
                    updateAdmissionPortal({ applicationDeadlineBn: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  লটারি / ফলাফল প্রকাশের তারিখ
                </label>
                <input
                  type="text"
                  value={adm.lotteryOrResultDateBn}
                  onChange={(e) =>
                    updateAdmissionPortal({ lotteryOrResultDateBn: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  চূড়ান্ত ভর্তি সময়সীমা
                </label>
                <input
                  type="text"
                  value={adm.admissionConfirmationWindowBn}
                  onChange={(e) =>
                    updateAdmissionPortal({ admissionConfirmationWindowBn: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ভর্তি হেল্পলাইন নম্বর
                </label>
                <input
                  type="text"
                  value={adm.helplinePhoneBn}
                  onChange={(e) => updateAdmissionPortal({ helplinePhoneBn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  কেন্দ্রীয় GSA পোর্টাল লিংক
                </label>
                <input
                  type="text"
                  value={adm.gsaPortalUrl}
                  onChange={(e) => updateAdmissionPortal({ gsaPortalUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  নীতিমালা কর্তৃপক্ষ ঘোষণা লাইন
                </label>
                <input
                  type="text"
                  value={adm.policyAuthorityBn}
                  onChange={(e) => updateAdmissionPortal({ policyAuthorityBn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Hero Slides Editor */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  অটো-স্লাইডার হিরো ব্যানার ব্যবস্থাপনা ({adm.heroSlides?.length || 0}টি স্লাইড)
                </h4>
                <p className="text-xs text-slate-500">
                  কিউরেটেড ভিজ্যুয়াল থিম নির্বাচন করুন অথবা কম্পিউটার থেকে কাস্টম ব্যানার ছবি আপলোড করুন
                </p>
              </div>
              <button
                type="button"
                onClick={addSlide}
                className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>নতুন স্লাইড যোগ করুন</span>
              </button>
            </div>

            <div className="space-y-4">
              {(adm.heroSlides || []).map((slide, idx) => (
                <div
                  key={slide.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-900">
                      হিরো স্লাইড #{idx + 1}
                    </span>
                    {adm.heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSlide(slide.id)}
                        className="text-xs text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ডিলিট</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-4 space-y-2">
                      <div className="h-36 rounded-xl overflow-hidden border border-slate-300 bg-slate-900 relative">
                        <img
                          src={slide.imageUrl}
                          alt={slide.titleBn}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <label className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-emerald-700" />
                          <span>ছবি আপলোড</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleSlideImageUpload(slide.id, e)}
                            className="hidden"
                          />
                        </label>
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              updateSlide(slide.id, { imageUrl: e.target.value });
                            }
                          }}
                          className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] font-semibold"
                        >
                          <option value="">প্রিসেট ব্যানার নির্বাচন...</option>
                          {CURATED_ADMISSION_IMAGES.map((pr) => (
                            <option key={pr.id} value={pr.imageUrl}>
                              {pr.labelBn}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          স্লাইড ব্যাজ / নীতিমালা ট্যাগ
                        </label>
                        <input
                          type="text"
                          value={slide.badgeBn}
                          onChange={(e) => updateSlide(slide.id, { badgeBn: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          প্রধান শিরোনাম (Headline)
                        </label>
                        <input
                          type="text"
                          value={slide.titleBn}
                          onChange={(e) => updateSlide(slide.id, { titleBn: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          সাবটাইটেল / সংক্ষিপ্ত বিবরণ
                        </label>
                        <textarea
                          rows={2}
                          value={slide.subtitleBn}
                          onChange={(e) => updateSlide(slide.id, { subtitleBn: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          প্রাইমারি বাটন টেক্সট
                        </label>
                        <input
                          type="text"
                          value={slide.primaryCtaLabelBn}
                          onChange={(e) =>
                            updateSlide(slide.id, { primaryCtaLabelBn: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          কাস্টম ছবি URL
                        </label>
                        <input
                          type="text"
                          value={slide.imageUrl}
                          onChange={(e) => updateSlide(slide.id, { imageUrl: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CLASS-WISE SEATS, AGE RULES & FEE STRUCTURE */}
      {activeSubTab === 'seats_fees' && (
        <div data-action-anchor="admission-config" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">
                শ্রেণিভিত্তিক অনুমোদিত আসন, বয়সসীমা ও ফি কাঠামো
              </h4>
              <p className="text-xs text-slate-500">
                মাউশি নীতিমালা অনুযায়ী প্রতিটি শ্রেণি ও বিভাগের শূন্য আসন, ভর্তি ফি ও যোগ্যতা সম্পাদনা করুন
              </p>
            </div>
            <button
              type="button"
              onClick={addClassSeatRow}
              className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              <span>নতুন শ্রেণি/বিভাগ যোগ করুন</span>
            </button>
          </div>

          <div className="space-y-4">
            {(adm.classSeatFees || []).map((row) => (
              <div
                key={row.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-950">
                    {row.classNameBn} — {row.departmentBn}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeClassSeatRow(row.id)}
                    className="text-xs text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>মুছে ফেলুন</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      শ্রেণির নাম
                    </label>
                    <input
                      type="text"
                      value={row.classNameBn}
                      onChange={(e) => updateClassSeatRow(row.id, { classNameBn: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      বিভাগ / শাখা
                    </label>
                    <input
                      type="text"
                      value={row.departmentBn}
                      onChange={(e) => updateClassSeatRow(row.id, { departmentBn: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      শাখা সীমা নোট (যেমন: ৫৫ জন/শাখা)
                    </label>
                    <input
                      type="text"
                      value={row.sectionLimitBn}
                      onChange={(e) =>
                        updateClassSeatRow(row.id, { sectionLimitBn: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        মোট আসন
                      </label>
                      <input
                        type="number"
                        value={row.totalSeats}
                        onChange={(e) =>
                          updateClassSeatRow(row.id, { totalSeats: Number(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        শূন্য আসন
                      </label>
                      <input
                        type="number"
                        value={row.vacantSeats}
                        onChange={(e) =>
                          updateClassSeatRow(row.id, { vacantSeats: Number(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold text-emerald-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      সেশন চার্জ
                    </label>
                    <input
                      type="text"
                      value={row.sessionFeeBn}
                      onChange={(e) => updateClassSeatRow(row.id, { sessionFeeBn: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      ভর্তি ফি
                    </label>
                    <input
                      type="text"
                      value={row.admissionFeeBn}
                      onChange={(e) =>
                        updateClassSeatRow(row.id, { admissionFeeBn: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      মাসিক বেতন
                    </label>
                    <input
                      type="text"
                      value={row.monthlyTuitionBn}
                      onChange={(e) =>
                        updateClassSeatRow(row.id, { monthlyTuitionBn: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      ন্যূনতম বয়স বিধি
                    </label>
                    <input
                      type="text"
                      value={row.minAgeRuleBn}
                      onChange={(e) => updateClassSeatRow(row.id, { minAgeRuleBn: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      আবেদনের যোগ্যতা ও শর্তাবলি
                    </label>
                    <input
                      type="text"
                      value={row.eligibilityNoteBn}
                      onChange={(e) =>
                        updateClassSeatRow(row.id, { eligibilityNoteBn: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: POLICY CARDS, QUOTA RULES, ROADMAP & REQUIRED DOCS */}
      {activeSubTab === 'policy_quota_roadmap' && (
        <div className="space-y-6">
          {/* Policy Cards */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা কার্ডসমূহ
                </h4>
                <p className="text-xs text-slate-500">
                  বয়সসীমা, নির্বাচন পদ্ধতি, ফি নীতিমালা ও ছাড়পত্র বিধি কার্ড সম্পাদনা করুন
                </p>
              </div>
              <button
                type="button"
                onClick={addPolicyCard}
                className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>নতুন নীতিমালা কার্ড</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(adm.policyCards || []).map((card) => (
                <div
                  key={card.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-900">{card.titleBn}</span>
                    <button
                      type="button"
                      onClick={() => removePolicyCard(card.id)}
                      className="text-xs text-rose-600 hover:text-rose-800 font-bold cursor-pointer"
                    >
                      ডিলিট
                    </button>
                  </div>
                  <input
                    type="text"
                    value={card.badgeBn}
                    onChange={(e) => updatePolicyCard(card.id, { badgeBn: e.target.value })}
                    placeholder="ব্যাজ টেক্সট"
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={card.titleBn}
                    onChange={(e) => updatePolicyCard(card.id, { titleBn: e.target.value })}
                    placeholder="নীতিমালা শিরোনাম"
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={card.summaryBn}
                    onChange={(e) => updatePolicyCard(card.id, { summaryBn: e.target.value })}
                    placeholder="সংক্ষিপ্ত সারাংশ"
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs"
                  />
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      নীতিমালার পয়েন্টসমূহ (প্রতি লাইনে ১টি পয়েন্ট)
                    </label>
                    <textarea
                      rows={3}
                      value={(card.bulletPointsBn || []).join('\n')}
                      onChange={(e) =>
                        updatePolicyCard(card.id, {
                          bulletPointsBn: e.target.value.split('\n').filter((Boolean))
                        })
                      }
                      className="w-full px-3 py-2 bg-white rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Government Quota Rules */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-extrabold text-slate-900">
                সরকারি সংরক্ষিত কোটা ও অগ্রাধিকার বিধিমালা
              </h4>
              <button
                type="button"
                onClick={addQuotaRule}
                className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>নতুন কোটা যোগ করুন</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(adm.quotaRules || []).map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-900">{q.titleBn}</span>
                    <button
                      type="button"
                      onClick={() => removeQuotaRule(q.id)}
                      className="text-xs text-rose-600 font-bold cursor-pointer"
                    >
                      ডিলিট
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={q.titleBn}
                      onChange={(e) => updateQuotaRule(q.id, { titleBn: e.target.value })}
                      placeholder="কোটার নাম"
                      className="px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={q.quotaBadgeBn}
                      onChange={(e) => updateQuotaRule(q.id, { quotaBadgeBn: e.target.value })}
                      placeholder="শতাংশ (যেমন: ৫% সংরক্ষিত)"
                      className="px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={q.descriptionBn}
                    onChange={(e) => updateQuotaRule(q.id, { descriptionBn: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={q.requiredProofBn}
                    onChange={(e) => updateQuotaRule(q.id, { requiredProofBn: e.target.value })}
                    placeholder="প্রয়োজনীয় প্রমাণক সনদ"
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Required Documents Checklist & Roadmap */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h4 className="text-base font-extrabold text-slate-900">
                  ভর্তির প্রয়োজনীয় কাগজপত্রের তালিকা
                </h4>
                <button
                  type="button"
                  onClick={addRequiredDoc}
                  className="px-3 py-1.5 bg-emerald-900 text-white font-bold rounded-lg text-xs cursor-pointer"
                >
                  + নতুন কাগজপত্র
                </button>
              </div>
              <div className="space-y-3">
                {(adm.requiredDocuments || []).map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={doc.titleBn}
                        onChange={(e) => updateRequiredDoc(doc.id, { titleBn: e.target.value })}
                        className="flex-1 px-2.5 py-1 bg-white rounded border border-slate-300 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => removeRequiredDoc(doc.id)}
                        className="text-xs text-rose-600 font-bold cursor-pointer"
                      >
                        ডিলিট
                      </button>
                    </div>
                    <input
                      type="text"
                      value={doc.detailBn}
                      onChange={(e) => updateRequiredDoc(doc.id, { detailBn: e.target.value })}
                      className="w-full px-2.5 py-1 bg-white rounded border border-slate-300 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div className="border-b border-slate-200 pb-3">
                <h4 className="text-base font-extrabold text-slate-900">
                  ভর্তি রোডম্যাপ (৫টি ধাপ)
                </h4>
              </div>
              <div className="space-y-3">
                {(adm.roadmapSteps || []).map((st) => (
                  <div
                    key={st.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                  >
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={st.stepNumberBn}
                        onChange={(e) => updateRoadmapStep(st.id, { stepNumberBn: e.target.value })}
                        className="px-2.5 py-1 bg-white rounded border border-slate-300 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={st.titleBn}
                        onChange={(e) => updateRoadmapStep(st.id, { titleBn: e.target.value })}
                        className="col-span-2 px-2.5 py-1 bg-white rounded border border-slate-300 text-xs font-bold"
                      />
                    </div>
                    <input
                      type="text"
                      value={st.descriptionBn}
                      onChange={(e) => updateRoadmapStep(st.id, { descriptionBn: e.target.value })}
                      className="w-full px-2.5 py-1 bg-white rounded border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      value={st.timelineNoteBn}
                      onChange={(e) => updateRoadmapStep(st.id, { timelineNoteBn: e.target.value })}
                      placeholder="সময়কাল নোট"
                      className="w-full px-2.5 py-1 bg-white rounded border border-slate-300 text-xs text-emerald-900 font-semibold"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: DOWNLOAD CENTER (GUIDELINE, PROSPECTUS, FORMS) */}
      {activeSubTab === 'downloads' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">
                ডাউনলোড সেন্টার (গাইডলাইন, প্রসপেক্টাস ও অফলাইন ভর্তি ফরম)
              </h4>
              <p className="text-xs text-slate-500">
                প্রতিটি কার্ডে অফিশিয়াল প্রিন্ট-রেডি জেনারেটর স্বয়ংক্রিয়ভাবে কাজ করে; চাইলে কাস্টম PDF লিংকও যুক্ত করতে পারেন
              </p>
            </div>
            <button
              type="button"
              onClick={addDownloadDoc}
              className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              <span>নতুন ডকুমেন্ট যোগ করুন</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(adm.downloadableDocs || []).map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-900">
                    {doc.categoryLabelBn} ({doc.documentCode})
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDownloadDoc(doc.id)}
                    className="text-xs text-rose-600 font-bold cursor-pointer"
                  >
                    ডিলিট
                  </button>
                </div>

                <input
                  type="text"
                  value={doc.titleBn}
                  onChange={(e) => updateDownloadDoc(doc.id, { titleBn: e.target.value })}
                  placeholder="ডকুমেন্টের শিরোনাম"
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold"
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={doc.category}
                    onChange={(e) =>
                      updateDownloadDoc(doc.id, {
                        category: e.target.value as AdmissionDownloadDoc['category']
                      })
                    }
                    className="px-3 py-1.5 bg-white rounded-xl border border-slate-300 text-xs"
                  >
                    <option value="guideline">ভর্তি নীতিমালা ও গাইডলাইন</option>
                    <option value="prospectus">ভর্তি প্রসপেক্টাস</option>
                    <option value="form">অফলাইন ভর্তি ফরম</option>
                    <option value="checklist">অঙ্গীকারনামা ও চেকলিস্ট</option>
                  </select>
                  <input
                    type="text"
                    value={doc.updatedDateBn}
                    onChange={(e) => updateDownloadDoc(doc.id, { updatedDateBn: e.target.value })}
                    placeholder="হালনাগাদ তারিখ"
                    className="px-3 py-1.5 bg-white rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <textarea
                  rows={2}
                  value={doc.descriptionBn}
                  onChange={(e) => updateDownloadDoc(doc.id, { descriptionBn: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white rounded-xl border border-slate-300 text-xs"
                />

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    কাস্টম পিডিএফ ডাউনলোড লিংক / Google Drive PDF URL (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={doc.externalPdfUrl || ''}
                    onChange={(e) => updateDownloadDoc(doc.id, { externalPdfUrl: e.target.value })}
                    placeholder="https://... (ফাঁকা রাখলে অফিশিয়াল প্রিন্ট-রেডি মোডাল কাজ করবে)"
                    className="w-full px-3 py-1.5 bg-white rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: ADMISSION FAQ */}
      {activeSubTab === 'faqs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h4 className="text-base font-extrabold text-slate-900">
              ভর্তি সংক্রান্ত সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর (FAQ)
            </h4>
            <button
              type="button"
              onClick={addFaq}
              className="px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              <span>নতুন প্রশ্ন যোগ করুন</span>
            </button>
          </div>

          <div className="space-y-3">
            {(adm.faqs || []).map((faq, idx) => (
              <div
                key={faq.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-900">
                    প্রশ্ন #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFaq(faq.id)}
                    className="text-xs text-rose-600 font-bold cursor-pointer"
                  >
                    ডিলিট
                  </button>
                </div>
                <input
                  type="text"
                  value={faq.questionBn}
                  onChange={(e) => updateFaq(faq.id, { questionBn: e.target.value })}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-bold"
                />
                <textarea
                  rows={2}
                  value={faq.answerBn}
                  onChange={(e) => updateFaq(faq.id, { answerBn: e.target.value })}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 6: ONLINE APPLICANTS CRM */}
      {activeSubTab === 'applicants' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">
                অনলাইন ভর্তি আবেদনকারী তালিকা ({adm.applications?.length || 0} জন)
              </h4>
              <p className="text-xs text-slate-500">
                পাবলিক ওয়েবসাইটে সাবমিটকৃত আবেদনসমূহ যাচাই ও স্ট্যাটাস পরিবর্তন করুন
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="নাম, ট্র্যাকিং আইডি বা মোবাইল..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <select
                value={appFilter}
                onChange={(e) => setAppFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
              >
                <option value="all">সকল আবেদন</option>
                <option value="pending">অপেক্ষমাণ (Pending)</option>
                <option value="verified">যাচাইকৃত (Verified)</option>
                <option value="selected">ভর্তির জন্য মনোনীত (Selected)</option>
                <option value="rejected">বাতিল (Rejected)</option>
              </select>
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500">
              কোনো অনলাইন আবেদন পাওয়া যায়নি।
            </div>
          ) : (
            <div className="space-y-3">
              {filteredApplications.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-extrabold text-emerald-950 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded">
                        {app.trackingId}
                      </span>
                      <strong className="text-sm text-slate-900">{app.studentNameBn}</strong>
                      <span className="text-slate-500">({app.studentNameEn})</span>
                      <span className="text-emerald-800 font-bold">
                        · {app.applyingClass} ({app.department})
                      </span>
                    </div>
                    <div className="text-slate-600">
                      জন্ম সনদ: <span className="font-mono">{app.birthRegNo}</span> · জন্ম তারিখ:{' '}
                      {app.dob} · কোটা: {app.quota}
                    </div>
                    <div className="text-slate-600">
                      পিতা: {app.fatherNameBn} · মাতা: {app.motherNameBn} · মোবাইল:{' '}
                      <strong className="text-slate-900">{app.guardianMobile}</strong> · পূর্ববর্তী
                      বিদ্যালয়: {app.prevSchoolName}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewAdmissionApp(app);
                        setPreviewAdmissionPage(1);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer"
                      title="বিস্তারিত ফরম দেখুন"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{app.fullFormData ? '৫ পাতার ফরম' : 'বিস্তারিত'}</span>
                    </button>

                    <select
                      value={app.status}
                      onChange={(e) =>
                        updateAdmissionApplicationStatus(
                          app.id,
                          e.target.value as AdmissionApplicationRecord['status']
                        )
                      }
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                    >
                      <option value="pending">অপেক্ষমাণ (Pending)</option>
                      <option value="verified">যাচাইকৃত (Verified)</option>
                      <option value="selected">মনোনীত (Selected)</option>
                      <option value="rejected">বাতিল (Rejected)</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => deleteAdmissionApplication(app.id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="আবেদন মুছে ফেলুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 7: UPOBRITTI (HSP-MIS) APPLICATIONS */}
      {activeSubTab === 'upobritti_applicants' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">
                সমন্বিত উপবৃত্তি (HSP-MIS) আবেদন তালিকা ({upobrittiApps.length} জন)
              </h4>
              <p className="text-xs text-slate-500">
                /upobritti/form থেকে জমা দেওয়া আবেদনসমূহ যাচাই, ৫ পাতার ফরম প্রিভিউ ও সুপারিশ স্ট্যাটাস নির্ধারণ করুন
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={upSearch}
                  onChange={(e) => setUpSearch(e.target.value)}
                  placeholder="নাম, ট্র্যাকিং আইডি বা মোবাইল..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <select
                value={upFilter}
                onChange={(e) => setUpFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
              >
                <option value="all">সকল আবেদন</option>
                <option value="pending">অপেক্ষমাণ (Pending)</option>
                <option value="recommended">সুপারিশকৃত (Recommended)</option>
                <option value="not_recommended">সুপারিশকৃত নয়</option>
              </select>
            </div>
          </div>

          {(() => {
            const q = upSearch.trim().toLowerCase();
            const list = upobrittiApps.filter((item) => {
              const statusOk = upFilter === 'all' || item.status === upFilter;
              if (!statusOk) return false;
              if (!q) return true;
              return (
                item.studentNameBn.toLowerCase().includes(q) ||
                item.studentNameEn.toLowerCase().includes(q) ||
                item.trackingId.toLowerCase().includes(q) ||
                item.guardianMobile.toLowerCase().includes(q) ||
                item.birthRegNo.toLowerCase().includes(q)
              );
            });

            if (list.length === 0) {
              return (
                <div className="text-center py-10 text-xs text-slate-500">
                  কোনো উপবৃত্তি আবেদন পাওয়া যায়নি।
                </div>
              );
            }

            return (
              <div className="space-y-3">
                {list.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-extrabold text-emerald-950 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded">
                          {app.trackingId}
                        </span>
                        <strong className="text-sm text-slate-900">{app.studentNameBn}</strong>
                        <span className="text-slate-500">({app.studentNameEn})</span>
                        <span className="text-emerald-800 font-bold">
                          · {app.currentClass} (শাখা: {app.section || '—'}, রোল: {app.classRoll || '—'})
                        </span>
                      </div>
                      <div className="text-slate-600">
                        জন্ম সনদ: <span className="font-mono">{app.birthRegNo}</span> · অভিভাবক:{' '}
                        {app.guardianNameBn} · মোবাইল:{' '}
                        <strong className="text-slate-900">{app.guardianMobile}</strong>
                      </div>
                      <div className="text-slate-500">
                        পেমেন্ট মাধ্যম:{' '}
                        <strong>
                          {app.paymentMode === 'bank'
                            ? 'ব্যাংকিং'
                            : app.paymentMode === 'agent'
                            ? 'এজেন্ট ব্যাংকিং'
                            : 'মোবাইল ব্যাংকিং (MFS)'}
                        </strong>{' '}
                        · জমার সময়: {new Date(app.submittedAt).toLocaleString('bn-BD')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewUpobrittiApp(app);
                          setPreviewUpobrittiPage(1);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>৫ পাতার ফরম</span>
                      </button>

                      <select
                        value={app.status}
                        onChange={(e) =>
                          updateUpobrittiApplicationStatus(
                            app.id,
                            e.target.value as UpobrittiApplicationRecord['status']
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                      >
                        <option value="pending">অপেক্ষমাণ (Pending)</option>
                        <option value="recommended">সুপারিশকৃত (Recommended)</option>
                        <option value="not_recommended">সুপারিশকৃত নয়</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteUpobrittiApplication(app.id)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="আবেদন মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* ADMISSION APPLICATION 5-PAGE PREVIEW MODAL */}
      {previewAdmissionApp && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
              <div className="text-xs sm:text-sm font-bold text-slate-900">
                ভর্তি আবেদন: {previewAdmissionApp.studentNameBn} ({previewAdmissionApp.trackingId})
              </div>
              <div className="flex items-center gap-2">
                {previewAdmissionApp.fullFormData &&
                  ([1, 2, 3, 4, 5] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPreviewAdmissionPage(p)}
                      className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                        previewAdmissionPage === p
                          ? 'bg-[#005A43] text-white'
                          : 'bg-white border border-slate-300 text-slate-700'
                      }`}
                    >
                      পৃষ্ঠা {p}
                    </button>
                  ))}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>প্রিন্ট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewAdmissionApp(null)}
                  className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 bg-slate-100 flex justify-center">
              {previewAdmissionApp.fullFormData ? (
                <div className="shadow-lg bg-white">
                  <AdmissionSingleSheet
                    data={previewAdmissionApp.fullFormData}
                    page={previewAdmissionPage}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-6 w-full max-w-xl text-xs space-y-2 h-fit">
                  <h5 className="text-sm font-bold text-slate-900 border-b pb-2">
                    আবেদনকারীর সংরক্ষিত তথ্য
                  </h5>
                  <div>
                    <strong>শিক্ষার্থীর নাম:</strong> {previewAdmissionApp.studentNameBn} (
                    {previewAdmissionApp.studentNameEn})
                  </div>
                  <div>
                    <strong>শ্রেণি ও বিভাগ:</strong> {previewAdmissionApp.applyingClass} (
                    {previewAdmissionApp.department})
                  </div>
                  <div>
                    <strong>জন্ম নিবন্ধন নং:</strong> {previewAdmissionApp.birthRegNo}
                  </div>
                  <div>
                    <strong>জন্ম তারিখ:</strong> {previewAdmissionApp.dob} ·{' '}
                    <strong>লিঙ্গ:</strong> {previewAdmissionApp.gender} ·{' '}
                    <strong>ধর্ম:</strong> {previewAdmissionApp.religion}
                  </div>
                  <div>
                    <strong>পিতা:</strong> {previewAdmissionApp.fatherNameBn} ·{' '}
                    <strong>মাতা:</strong> {previewAdmissionApp.motherNameBn}
                  </div>
                  <div>
                    <strong>অভিভাবকের মোবাইল:</strong> {previewAdmissionApp.guardianMobile}
                  </div>
                  <div>
                    <strong>পূর্ববর্তী বিদ্যালয় ও ফলাফল:</strong>{' '}
                    {previewAdmissionApp.prevSchoolName} ({previewAdmissionApp.prevClassResult})
                  </div>
                  <div>
                    <strong>বর্তমান ঠিকানা:</strong> {previewAdmissionApp.presentAddress}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* UPOBRITTI APPLICATION 5-PAGE PREVIEW MODAL */}
      {previewUpobrittiApp && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
              <div className="text-xs sm:text-sm font-bold text-slate-900">
                উপবৃত্তি ফরম: {previewUpobrittiApp.studentNameBn} ({previewUpobrittiApp.trackingId})
              </div>
              <div className="flex items-center gap-2">
                {([1, 2, 3, 4, 5] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPreviewUpobrittiPage(p)}
                    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                      previewUpobrittiPage === p
                        ? 'bg-[#005A43] text-white'
                        : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    পৃষ্ঠা {p}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>প্রিন্ট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewUpobrittiApp(null)}
                  className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 bg-slate-100 flex justify-center">
              <div className="shadow-lg bg-white">
                <UpobrittiSingleSheet
                  data={previewUpobrittiApp.formData}
                  page={previewUpobrittiPage}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
