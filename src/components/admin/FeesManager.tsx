import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { ACTION_FOCUS_EVENT, ActionFocusEventDetail } from '../../utils/actionPlanEngine';
import {
  DEFAULT_FEES_PORTAL_DATA,
  FeesHeroSlide,
  ClassTuitionFeeRow,
  SessionFeeHeadItem,
  FeePolicyHighlightCard,
  FeeWaiverCategoryItem,
  FeePaymentChannelItem,
  FeeDownloadableDoc,
  FeeFaqItem
} from '../../data/feesPortalData';
import {
  CreditCard,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Layers,
  ShieldCheck,
  HeartHandshake,
  Landmark,
  FileText,
  HelpCircle,
  Sliders,
  ExternalLink
} from 'lucide-react';

export const FeesManager: React.FC = () => {
  const { data, updateFeesPortal, resetFeesPortal, navigateTo } = useSchool();
  const feesPortal = data.feesPortal || DEFAULT_FEES_PORTAL_DATA;

  const [activeSubTab, setActiveSubTab] = useState<
    'general_slides' | 'class_fees' | 'session_heads' | 'policy_waivers' | 'docs_faqs'
  >('general_slides');
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const handleFocusEvent = (e: Event) => {
      const detail = (e as CustomEvent<ActionFocusEventDetail>).detail;
      if (detail?.moduleId === 'fees') {
        if (!feesPortal.academicYearBn?.trim()) {
          setActiveSubTab('general_slides');
        } else {
          setActiveSubTab((detail.subTab as typeof activeSubTab) || 'class_fees');
        }
      }
    };
    window.addEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
    return () => window.removeEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
  }, [feesPortal.academicYearBn]);

  const showToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2600);
  };

  // --- 1. Hero Slides CRUD ---
  const handleAddSlide = () => {
    const newSlide: FeesHeroSlide = {
      id: `fee-slide-${Date.now()}`,
      badgeBn: 'টিউশন ফি নীতিমালা ২০২৬',
      titleBn: 'নতুন ফি নীতিমালা স্লাইড শিরোনাম',
      subtitleBn: 'স্লাইডের সংক্ষিপ্ত বিবরণ এখানে লিখুন।',
      highlightPillBn: 'মাউশি অনুমোদিত ফি কাঠামো',
      imageUrl: feesPortal.heroSlides[0]?.imageUrl || '',
      visible: true
    };
    updateFeesPortal({ heroSlides: [...(feesPortal.heroSlides || []), newSlide] });
    showToast('নতুন হিরো স্লাইড যুক্ত হয়েছে');
  };

  const handleUpdateSlide = (id: string, patch: Partial<FeesHeroSlide>) => {
    updateFeesPortal({
      heroSlides: (feesPortal.heroSlides || []).map((s) =>
        s.id === id ? { ...s, ...patch } : s
      )
    });
  };

  const handleDeleteSlide = (id: string) => {
    updateFeesPortal({
      heroSlides: (feesPortal.heroSlides || []).filter((s) => s.id !== id)
    });
    showToast('স্লাইড মুছে ফেলা হয়েছে');
  };

  // --- 2. Class Fee Rows CRUD ---
  const handleAddClassRow = () => {
    const newRow: ClassTuitionFeeRow = {
      id: `fee-cls-${Date.now()}`,
      classNameBn: 'নতুন শ্রেণি',
      departmentBn: 'সাধারণ বিভাগ',
      monthlyTuitionBn: '১৫০ টাকা',
      monthlyTuitionNum: 150,
      govMaxMonthlyBn: '১৫০ টাকা (মফস্বল সীমা)',
      sessionFeeBn: '৮০০ টাকা',
      sessionFeeNum: 800,
      admissionOrRenewalFeeBn: '২০০ টাকা',
      admissionOrRenewalFeeNum: 200,
      halfYearlyExamFeeBn: '২৫০ টাকা',
      halfYearlyExamFeeNum: 250,
      annualExamFeeBn: '২৫০ টাকা',
      annualExamFeeNum: 250,
      boardRegOrFormFeeBn: 'বোর্ড নির্ধারিত',
      totalAtAdmissionBn: '১,১৫০ টাকা',
      totalAtAdmissionNum: 1150,
      remarksBn: 'সরকারি টিউশন ফি নীতিমালা অনুযায়ী',
      visible: true
    };
    updateFeesPortal({ classFeeRows: [...(feesPortal.classFeeRows || []), newRow] });
    showToast('নতুন শ্রেণি ফি সারি যুক্ত হয়েছে');
  };

  const handleUpdateClassRow = (id: string, patch: Partial<ClassTuitionFeeRow>) => {
    updateFeesPortal({
      classFeeRows: (feesPortal.classFeeRows || []).map((r) =>
        r.id === id ? { ...r, ...patch } : r
      )
    });
  };

  const handleDeleteClassRow = (id: string) => {
    updateFeesPortal({
      classFeeRows: (feesPortal.classFeeRows || []).filter((r) => r.id !== id)
    });
    showToast('শ্রেণি ফি সারি মুছে ফেলা হয়েছে');
  };

  // --- 3. Session Fee Heads CRUD ---
  const handleAddSessionHead = () => {
    const newHead: SessionFeeHeadItem = {
      id: `sh-${Date.now()}`,
      headNameBn: 'নতুন সেশন ফি খাত',
      category: 'academic',
      govCapRateBn: '১০০ টাকা',
      govCapRateNum: 100,
      schoolRateBn: '৮০ টাকা',
      schoolRateNum: 80,
      frequencyBn: 'বার্ষিক (১ বার)',
      descriptionBn: 'খাতের সংক্ষিপ্ত বিবরণ লিখুন',
      iconName: 'BookOpen',
      visible: true
    };
    updateFeesPortal({
      sessionFeeHeads: [...(feesPortal.sessionFeeHeads || []), newHead]
    });
    showToast('নতুন সেশন ফি খাত যুক্ত হয়েছে');
  };

  const handleUpdateSessionHead = (id: string, patch: Partial<SessionFeeHeadItem>) => {
    updateFeesPortal({
      sessionFeeHeads: (feesPortal.sessionFeeHeads || []).map((h) =>
        h.id === id ? { ...h, ...patch } : h
      )
    });
  };

  const handleDeleteSessionHead = (id: string) => {
    updateFeesPortal({
      sessionFeeHeads: (feesPortal.sessionFeeHeads || []).filter((h) => h.id !== id)
    });
    showToast('সেশন ফি খাত মুছে ফেলা হয়েছে');
  };

  // --- 4. Policy Cards, Waivers & Payment Channels CRUD ---
  const handleUpdatePolicyCard = (id: string, patch: Partial<FeePolicyHighlightCard>) => {
    updateFeesPortal({
      policyCards: (feesPortal.policyCards || []).map((c) =>
        c.id === id ? { ...c, ...patch } : c
      )
    });
  };

  const handleAddWaiver = () => {
    const newWaiver: FeeWaiverCategoryItem = {
      id: `waiver-${Date.now()}`,
      titleBn: 'নতুন বৃত্তি / ওয়েভার কোটা',
      badgeBn: '৫০% মওকুফ',
      discountPercent: 50,
      eligibilityBn: 'যোগ্যতার শর্তাবলি লিখুন',
      requiredDocsBn: 'প্রয়োজনীয় কাগজপত্রের তালিকা',
      visible: true
    };
    updateFeesPortal({
      waiverCategories: [...(feesPortal.waiverCategories || []), newWaiver]
    });
    showToast('নতুন ওয়েভার ক্যাটাগরি যুক্ত হয়েছে');
  };

  const handleUpdateWaiver = (id: string, patch: Partial<FeeWaiverCategoryItem>) => {
    updateFeesPortal({
      waiverCategories: (feesPortal.waiverCategories || []).map((w) =>
        w.id === id ? { ...w, ...patch } : w
      )
    });
  };

  const handleDeleteWaiver = (id: string) => {
    updateFeesPortal({
      waiverCategories: (feesPortal.waiverCategories || []).filter((w) => w.id !== id)
    });
    showToast('ওয়েভার ক্যাটাগরি মুছে ফেলা হয়েছে');
  };

  const handleUpdateChannel = (id: string, patch: Partial<FeePaymentChannelItem>) => {
    updateFeesPortal({
      paymentChannels: (feesPortal.paymentChannels || []).map((p) =>
        p.id === id ? { ...p, ...patch } : p
      )
    });
  };

  // --- 5. Downloadable Docs & FAQs CRUD ---
  const handleAddDoc = () => {
    const newDoc: FeeDownloadableDoc = {
      id: `fdoc-${Date.now()}`,
      titleBn: 'নতুন ফি ডকুমেন্ট / ফরম',
      subtitleBn: 'ডকুমেন্টের সংক্ষিপ্ত বিবরণ',
      categoryBn: 'নীতিমালা ডকুমেন্ট',
      fileFormat: 'PDF / A4 Print',
      fileSizeBn: '১ পৃষ্ঠা',
      updatedDateBn: feesPortal.academicYearBn,
      fileUrl: '',
      templateType: 'fee_chart',
      visible: true
    };
    updateFeesPortal({
      downloadableDocs: [...(feesPortal.downloadableDocs || []), newDoc]
    });
    showToast('নতুন ডাউনলোড ডকুমেন্ট যুক্ত হয়েছে');
  };

  const handleUpdateDoc = (id: string, patch: Partial<FeeDownloadableDoc>) => {
    updateFeesPortal({
      downloadableDocs: (feesPortal.downloadableDocs || []).map((d) =>
        d.id === id ? { ...d, ...patch } : d
      )
    });
  };

  const handleDeleteDoc = (id: string) => {
    updateFeesPortal({
      downloadableDocs: (feesPortal.downloadableDocs || []).filter((d) => d.id !== id)
    });
    showToast('ডকুমেন্ট মুছে ফেলা হয়েছে');
  };

  const handleAddFaq = () => {
    const newFaq: FeeFaqItem = {
      id: `ffaq-${Date.now()}`,
      questionBn: 'নতুন প্রশ্ন এখানে লিখুন?',
      answerBn: 'প্রশ্নের উত্তর এখানে লিখুন।',
      visible: true
    };
    updateFeesPortal({ faqs: [...(feesPortal.faqs || []), newFaq] });
    showToast('নতুন প্রশ্নোত্তর যুক্ত হয়েছে');
  };

  const handleUpdateFaq = (id: string, patch: Partial<FeeFaqItem>) => {
    updateFeesPortal({
      faqs: (feesPortal.faqs || []).map((f) => (f.id === id ? { ...f, ...patch } : f))
    });
  };

  const handleDeleteFaq = (id: string) => {
    updateFeesPortal({
      faqs: (feesPortal.faqs || []).filter((f) => f.id !== id)
    });
    showToast('প্রশ্নোত্তর মুছে ফেলা হয়েছে');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded mb-1.5">
            <CreditCard className="w-3.5 h-3.5" />
            <span>বেসরকারি মাধ্যমিক বিদ্যালয় টিউশন ফি নীতিমালা মডিউল</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            শ্রেণিভিত্তিক বেতন ও ফি ব্যবস্থাপনা (/fees/)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            শ্রেণিভিত্তিক টিউশন ফি তালিকা, সেশন ফি খাত, ফিল্টার ও ব্যাংক হিসাব তথ্য এখান থেকে সরাসরি নিয়ন্ত্রণ করুন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateTo('/fees/')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>পাবলিক পেইজ দেখুন (/fees/)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 text-xs font-semibold border border-slate-200 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ডিফল্ট নীতিমালা রিসেট</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-lg">
              <span className="text-xs text-rose-800 font-semibold">রিসেট নিশ্চিত?</span>
              <button
                type="button"
                onClick={() => {
                  resetFeesPortal();
                  setConfirmReset(false);
                  showToast('সরকারি ডিফল্ট টিউশন ফি নীতিমালা পুনঃস্থাপিত হয়েছে');
                }}
                className="px-2 py-1 rounded bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                হ্যাঁ
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded bg-white text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer"
              >
                না
              </button>
            </div>
          )}
        </div>
      </div>

      {savedToast && (
        <div className="bg-emerald-900 text-white px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'general_slides',
            labelBn: '১. সাধারণ তথ্য, প্রকাশনা ও ব্যাংক হিসাব',
            icon: Sliders
          },
          {
            id: 'class_fees',
            labelBn: `২. শ্রেণিভিত্তিক ফি চার্ট (${(feesPortal.classFeeRows || []).length})`,
            icon: CreditCard
          },
          {
            id: 'session_heads',
            labelBn: `৩. সেশন ফি খাতসমূহ (${(feesPortal.sessionFeeHeads || []).length})`,
            icon: Layers
          },
          {
            id: 'policy_waivers',
            labelBn: '৪. নীতিমালা, বৃত্তি ও পেমেন্ট মাধ্যম',
            icon: HeartHandshake
          },
          {
            id: 'docs_faqs',
            labelBn: '৫. ডাউনলোড ফরম ও প্রশ্নোত্তর (FAQ)',
            icon: FileText
          }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                active
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.labelBn}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: GENERAL SETTINGS, BANKING & HERO SLIDES */}
      {activeSubTab === 'general_slides' && (
        <div className="space-y-6">
          <div data-action-anchor="fees-table" className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Landmark className="w-4 h-4 text-emerald-800" />
                <span>ফি তালিকা প্রকাশনা, ব্যাংক হিসাব ও অনলাইন পেমেন্ট সেটিংস</span>
              </h3>

              <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={feesPortal.isPublished !== false}
                  onChange={(e) => updateFeesPortal({ isPublished: e.target.checked })}
                  className="w-4 h-4 accent-emerald-700"
                />
                <span className="text-xs font-bold text-slate-800">
                  {feesPortal.isPublished !== false
                    ? 'পাবলিক /fees/ পাতায় ফি তালিকা প্রকাশিত আছে'
                    : 'অপ্রকাশিত (পাবলিক পাতায় “প্রকাশিত হয়নি” বার্তা দেখাবে)'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  শিক্ষাবর্ষ (বাংলায়)
                </label>
                <input
                  type="text"
                  value={feesPortal.academicYearBn}
                  onChange={(e) => updateFeesPortal({ academicYearBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রতিষ্ঠানের ক্যাটাগরি (সরকারি তফসিল)
                </label>
                <input
                  type="text"
                  value={feesPortal.institutionCategoryBn}
                  onChange={(e) => updateFeesPortal({ institutionCategoryBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নীতিমালা শিরোনাম / ব্যাজ
                </label>
                <input
                  type="text"
                  value={feesPortal.policyMemoTitleBn}
                  onChange={(e) => updateFeesPortal({ policyMemoTitleBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  অনুমোদনকারী কর্তৃপক্ষ বিবরণ
                </label>
                <input
                  type="text"
                  value={feesPortal.policyAuthorityBn}
                  onChange={(e) => updateFeesPortal({ policyAuthorityBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ব্যাংকের নাম
                </label>
                <input
                  type="text"
                  value={feesPortal.bankNameBn}
                  onChange={(e) => updateFeesPortal({ bankNameBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ব্যাংক শাখা
                </label>
                <input
                  type="text"
                  value={feesPortal.bankBranchBn}
                  onChange={(e) => updateFeesPortal({ bankBranchBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ব্যাংক হিসাবের শিরোনাম
                </label>
                <input
                  type="text"
                  value={feesPortal.bankAccountTitleBn}
                  onChange={(e) => updateFeesPortal({ bankAccountTitleBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  হিসাব নম্বর / বিবরণ
                </label>
                <input
                  type="text"
                  value={feesPortal.bankAccountNoBn}
                  onChange={(e) => updateFeesPortal({ bankAccountNoBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  দায়িত্বপ্রাপ্ত হিসাব কর্মকর্তা
                </label>
                <input
                  type="text"
                  value={feesPortal.accountsOfficerNameBn}
                  onChange={(e) => updateFeesPortal({ accountsOfficerNameBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  হিসাব শাখা হেল্পলাইন
                </label>
                <input
                  type="text"
                  value={feesPortal.accountsHelplineBn}
                  onChange={(e) => updateFeesPortal({ accountsHelplineBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  কাউন্টার সময়সূচি
                </label>
                <input
                  type="text"
                  value={feesPortal.officeHoursBn}
                  onChange={(e) => updateFeesPortal({ officeHoursBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মাসিক বেতন পরিশোধের সময়সীমা
                </label>
                <input
                  type="text"
                  value={feesPortal.paymentDeadlineDayBn}
                  onChange={(e) => updateFeesPortal({ paymentDeadlineDayBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  অনলাইন পেমেন্ট বাটনের লেখা (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={feesPortal.onlinePaymentLabelBn || ''}
                  onChange={(e) => updateFeesPortal({ onlinePaymentLabelBn: e.target.value })}
                  placeholder="যেমন: অনলাইনে ফি পরিশোধ করুন"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  অনলাইন পেমেন্ট লিংক URL (ঐচ্ছিক — ফাঁকা রাখলে পাবলিক পাতায় বাটন দেখাবে না)
                </label>
                <input
                  type="url"
                  value={feesPortal.onlinePaymentUrl || ''}
                  onChange={(e) => updateFeesPortal({ onlinePaymentUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বিশেষ দ্রষ্টব্য / বিলম্ব ফি নীতিমালা
                </label>
                <input
                  type="text"
                  value={feesPortal.lateFeePolicyBn}
                  onChange={(e) => updateFeesPortal({ lateFeePolicyBn: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Hero Slides List */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                হিরো ব্যানার অটো-স্লাইডার ({(feesPortal.heroSlides || []).length})
              </h3>
              <button
                type="button"
                onClick={handleAddSlide}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>নতুন স্লাইড</span>
              </button>
            </div>

            <div className="space-y-4">
              {(feesPortal.heroSlides || []).map((slide, idx) => (
                <div
                  key={slide.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900">
                      স্লাইড #{idx + 1}
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={slide.visible !== false}
                          onChange={(e) =>
                            handleUpdateSlide(slide.id, { visible: e.target.checked })
                          }
                        />
                        <span>প্রদর্শিত</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDeleteSlide(slide.id)}
                        className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        শিরোনাম
                      </label>
                      <input
                        type="text"
                        value={slide.titleBn}
                        onChange={(e) =>
                          handleUpdateSlide(slide.id, { titleBn: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        ব্যাজ টেক্সট
                      </label>
                      <input
                        type="text"
                        value={slide.badgeBn}
                        onChange={(e) =>
                          handleUpdateSlide(slide.id, { badgeBn: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        সাবটাইটেল / বিবরণ
                      </label>
                      <input
                        type="text"
                        value={slide.subtitleBn}
                        onChange={(e) =>
                          handleUpdateSlide(slide.id, { subtitleBn: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        হাইলাইট বার্তা
                      </label>
                      <input
                        type="text"
                        value={slide.highlightPillBn}
                        onChange={(e) =>
                          handleUpdateSlide(slide.id, { highlightPillBn: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        ছবির URL / Data URI
                      </label>
                      <input
                        type="text"
                        value={slide.imageUrl}
                        onChange={(e) =>
                          handleUpdateSlide(slide.id, { imageUrl: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CLASS-WISE FEE ROWS */}
      {activeSubTab === 'class_fees' && (
        <div data-action-anchor="fees-table" className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                শ্রেণি ও বিভাগভিত্তিক মাসিক বেতন, সেশন ও পরীক্ষার ফি তালিকা
              </h3>
              <p className="text-xs text-slate-500">
                সংখ্যা (Numeric) পরিবর্তন করলে ক্যালকুলেটরে স্বয়ংক্রিয়ভাবে হিসাব আপডেট হবে
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddClassRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন শ্রেণি যুক্ত করুন</span>
            </button>
          </div>

          <div className="space-y-4">
            {(feesPortal.classFeeRows || []).map((row) => (
              <div
                key={row.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-sm text-emerald-950">
                    {row.classNameBn} — {row.departmentBn}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={row.visible !== false}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, { visible: e.target.checked })
                        }
                      />
                      <span>প্রদর্শিত</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleDeleteClassRow(row.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      শ্রেণির নাম
                    </label>
                    <input
                      type="text"
                      value={row.classNameBn}
                      onChange={(e) =>
                        handleUpdateClassRow(row.id, { classNameBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      বিভাগ / শাখা
                    </label>
                    <input
                      type="text"
                      value={row.departmentBn}
                      onChange={(e) =>
                        handleUpdateClassRow(row.id, { departmentBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      মাসিক বেতন (লেখা ও সংখ্যা)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={row.monthlyTuitionBn}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, { monthlyTuitionBn: e.target.value })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={row.monthlyTuitionNum}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, {
                            monthlyTuitionNum: Number(e.target.value) || 0
                          })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      সেশন ফি (লেখা ও সংখ্যা)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={row.sessionFeeBn}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, { sessionFeeBn: e.target.value })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={row.sessionFeeNum}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, {
                            sessionFeeNum: Number(e.target.value) || 0
                          })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      ভর্তি/পুনঃভর্তি ফি (লেখা ও সংখ্যা)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={row.admissionOrRenewalFeeBn}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, {
                            admissionOrRenewalFeeBn: e.target.value
                          })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={row.admissionOrRenewalFeeNum}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, {
                            admissionOrRenewalFeeNum: Number(e.target.value) || 0
                          })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      পরীক্ষার ফি (লেখা ও সংখ্যা)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={row.halfYearlyExamFeeBn}
                        onChange={(e) =>
                          handleUpdateClassRow(row.id, {
                            halfYearlyExamFeeBn: e.target.value,
                            annualExamFeeBn: e.target.value
                          })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={row.halfYearlyExamFeeNum}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          handleUpdateClassRow(row.id, {
                            halfYearlyExamFeeNum: val,
                            annualExamFeeNum: val
                          });
                        }}
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      বোর্ড রেজিস্ট্রেশন / ফরম পূরণ
                    </label>
                    <input
                      type="text"
                      value={row.boardRegOrFormFeeBn}
                      onChange={(e) =>
                        handleUpdateClassRow(row.id, { boardRegOrFormFeeBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      ভর্তিকালীন মোট দেয় (লেখা)
                    </label>
                    <input
                      type="text"
                      value={row.totalAtAdmissionBn}
                      onChange={(e) =>
                        handleUpdateClassRow(row.id, { totalAtAdmissionBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: ITEMIZED SESSION FEE HEADS */}
      {activeSubTab === 'session_heads' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                বার্ষিক সেশন ফি-এর খাতওয়ারি বিভাজন (সরকারি অনুমোদিত খাতসমূহ)
              </h3>
              <p className="text-xs text-slate-500">
                সরকারি সর্বোচ্চ সীমা এবং বিদ্যালয় নির্ধারিত হার উভয়ই কাস্টমাইজ করতে পারবেন
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddSessionHead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন খাত যুক্ত করুন</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(feesPortal.sessionFeeHeads || []).map((head) => (
              <div
                key={head.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs sm:text-sm text-emerald-950">
                    {head.headNameBn}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteSessionHead(head.id)}
                    className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      খাতের নাম
                    </label>
                    <input
                      type="text"
                      value={head.headNameBn}
                      onChange={(e) =>
                        handleUpdateSessionHead(head.id, { headNameBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      ক্যাটাগরি
                    </label>
                    <select
                      value={head.category}
                      onChange={(e) =>
                        handleUpdateSessionHead(head.id, {
                          category: e.target.value as SessionFeeHeadItem['category']
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="academic">একাডেমিক ও মূল্যায়ন</option>
                      <option value="lab_library">বিজ্ঞানাগার, আইসিটি ও গ্রন্থাগার</option>
                      <option value="cocurricular">ক্রীড়া, স্কাউটস ও সংস্কৃতি</option>
                      <option value="welfare">কল্যাণ তহবিল ও বিবিধ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      বিদ্যালয়ের হার (লেখা ও সংখ্যা)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={head.schoolRateBn}
                        onChange={(e) =>
                          handleUpdateSessionHead(head.id, { schoolRateBn: e.target.value })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={head.schoolRateNum}
                        onChange={(e) =>
                          handleUpdateSessionHead(head.id, {
                            schoolRateNum: Number(e.target.value) || 0
                          })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      সরকারি সর্বোচ্চ সীমা (লেখা ও সংখ্যা)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={head.govCapRateBn}
                        onChange={(e) =>
                          handleUpdateSessionHead(head.id, { govCapRateBn: e.target.value })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={head.govCapRateNum}
                        onChange={(e) =>
                          handleUpdateSessionHead(head.id, {
                            govCapRateNum: Number(e.target.value) || 0
                          })
                        }
                        className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      খাতের বিবরণ
                    </label>
                    <input
                      type="text"
                      value={head.descriptionBn}
                      onChange={(e) =>
                        handleUpdateSessionHead(head.id, { descriptionBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: POLICY CARDS, WAIVERS & PAYMENT CHANNELS */}
      {activeSubTab === 'policy_waivers' && (
        <div className="space-y-6">
          {/* Waiver Categories */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                ফ্রি-স্টুডেন্টশিপ, অর্ধ-বেতন ও বৃত্তি ক্যাটাগরি ({(feesPortal.waiverCategories || []).length})
              </h3>
              <button
                type="button"
                onClick={handleAddWaiver}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>নতুন ওয়েভার ক্যাটাগরি</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(feesPortal.waiverCategories || []).map((w) => (
                <div
                  key={w.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs sm:text-sm text-emerald-950">
                      {w.titleBn}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteWaiver(w.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        শিরোনাম
                      </label>
                      <input
                        type="text"
                        value={w.titleBn}
                        onChange={(e) => handleUpdateWaiver(w.id, { titleBn: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        ছাড়ের হার (%) ও ব্যাজ
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          value={w.discountPercent}
                          onChange={(e) =>
                            handleUpdateWaiver(w.id, {
                              discountPercent: Number(e.target.value) || 0
                            })
                          }
                          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={w.badgeBn}
                          onChange={(e) => handleUpdateWaiver(w.id, { badgeBn: e.target.value })}
                          className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      যোগ্যতার শর্তাবলি
                    </label>
                    <input
                      type="text"
                      value={w.eligibilityBn}
                      onChange={(e) =>
                        handleUpdateWaiver(w.id, { eligibilityBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      প্রয়োজনীয় কাগজপত্র
                    </label>
                    <input
                      type="text"
                      value={w.requiredDocsBn}
                      onChange={(e) =>
                        handleUpdateWaiver(w.id, { requiredDocsBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Pillar Cards */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-800" />
              <span>সরকারি টিউশন ফি নীতিমালার ৪টি মূল স্তম্ভ কার্ড</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(feesPortal.policyCards || []).map((card) => (
                <div
                  key={card.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                >
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      শিরোনাম
                    </label>
                    <input
                      type="text"
                      value={card.titleBn}
                      onChange={(e) =>
                        handleUpdatePolicyCard(card.id, { titleBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      মূল বিবরণ
                    </label>
                    <textarea
                      rows={2}
                      value={card.descriptionBn}
                      onChange={(e) =>
                        handleUpdatePolicyCard(card.id, { descriptionBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Channels */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              অনুমোদিত ফি পরিশোধ মাধ্যমসমূহ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(feesPortal.paymentChannels || []).map((ch) => (
                <div
                  key={ch.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                >
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      মাধ্যমের নাম
                    </label>
                    <input
                      type="text"
                      value={ch.channelNameBn}
                      onChange={(e) =>
                        handleUpdateChannel(ch.id, { channelNameBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      হিসাব বিবরণী
                    </label>
                    <input
                      type="text"
                      value={ch.accountDetailsBn}
                      onChange={(e) =>
                        handleUpdateChannel(ch.id, { accountDetailsBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      নির্দেশনা
                    </label>
                    <textarea
                      rows={2}
                      value={ch.instructionsBn}
                      onChange={(e) =>
                        handleUpdateChannel(ch.id, { instructionsBn: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: DOWNLOADABLE DOCS & FAQS */}
      {activeSubTab === 'docs_faqs' && (
        <div className="space-y-6">
          {/* Downloadable Docs */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                ফি চার্ট, ভাউচার ও ফরম ডাউনলোড তালিকা ({(feesPortal.downloadableDocs || []).length})
              </h3>
              <button
                type="button"
                onClick={handleAddDoc}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>নতুন ডকুমেন্ট</span>
              </button>
            </div>

            <div className="space-y-3">
              {(feesPortal.downloadableDocs || []).map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      ডকুমেন্ট শিরোনাম
                    </label>
                    <input
                      type="text"
                      value={doc.titleBn}
                      onChange={(e) => handleUpdateDoc(doc.id, { titleBn: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      প্রিন্ট টেমপ্লেট ধরন
                    </label>
                    <select
                      value={doc.templateType}
                      onChange={(e) =>
                        handleUpdateDoc(doc.id, {
                          templateType: e.target.value as FeeDownloadableDoc['templateType']
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="fee_chart">শ্রেণিভিত্তিক ফি চার্ট (fee_chart)</option>
                      <option value="waiver_form">
                        ফ্রি-স্টুডেন্টশিপ আবেদন ফরম (waiver_form)
                      </option>
                      <option value="payment_voucher">
                        ব্যাংক ও ক্যাশ জমা ভাউচার (payment_voucher)
                      </option>
                    </select>
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        কাস্টম পিডিএফ লিংক (ঐচ্ছিক)
                      </label>
                      <input
                        type="text"
                        value={doc.fileUrl || ''}
                        onChange={(e) => handleUpdateDoc(doc.id, { fileUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-800" />
                <span>সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর (FAQ)</span>
              </h3>
              <button
                type="button"
                onClick={handleAddFaq}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>নতুন প্রশ্ন</span>
              </button>
            </div>

            <div className="space-y-3">
              {(feesPortal.faqs || []).map((faq) => (
                <div
                  key={faq.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={faq.questionBn}
                      onChange={(e) =>
                        handleUpdateFaq(faq.id, { questionBn: e.target.value })
                      }
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteFaq(faq.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answerBn}
                    onChange={(e) => handleUpdateFaq(faq.id, { answerBn: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
