import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  StaffMember,
  FormerTeacher,
  StaffType,
  GenderType,
  IdCardCustomizerConfig,
} from '../../types/school';
import { ACTION_FOCUS_EVENT, ActionFocusEventDetail } from '../../utils/actionPlanEngine';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  GraduationCap,
  Lock,
  Check,
  Sliders,
  RotateCcw,
  KeyRound,
  MoreHorizontal,
  Download,
  FileText,
  Layers,
  Loader2,
  Image as ImageIcon,
  BarChart3,
  Heart,
  Eye,
  EyeOff,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { TeacherIdCard } from '../public/TeacherIdCard';
import {
  downloadBulkA4SheetPdf,
  downloadSingleA4SheetPdf,
  downloadSingleCr80Pdf,
  resolveEffectiveIdCardConfig,
} from '../../utils/idCardPdfGenerator';

const toBnDigits = (num: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

type StaffSubTab = 'list' | 'former' | 'hero' | 'card_studio' | 'analytics' | 'privacy';

export const StaffManager: React.FC = () => {
  const {
    data,
    updateProfile,
    updateStaffMember,
    addStaffMember,
    deleteStaffMember,
    addFormerTeacher,
    updateFormerTeacher,
    deleteFormerTeacher,
    updateStaffAnalytics,
    updateIdCardConfig,
    updateHeaderFooter,
    language,
  } = useSchool();

  const [subTab, setSubTab] = useState<StaffSubTab>('list');
  const [privacyPinInput, setPrivacyPinInput] = useState(data.headerFooter.adminPrivacyPin || '');
  const [pinSaved, setPinSaved] = useState(false);

  useEffect(() => {
    setPrivacyPinInput(data.headerFooter.adminPrivacyPin || '');
  }, [data.headerFooter.adminPrivacyPin]);

  // Active staff list state
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);

  // Former teachers state
  const [editingFormer, setEditingFormer] = useState<FormerTeacher | null>(null);
  const [isAddingFormer, setIsAddingFormer] = useState(false);
  const [confirmDeleteFormerId, setConfirmDeleteFormerId] = useState<string | null>(null);

  // Faculty Hero state
  const [heroSaved, setHeroSaved] = useState(false);

  // Card Studio state
  const [previewStaffId, setPreviewStaffId] = useState<string>(data.staff[0]?.id || '');

  useEffect(() => {
    if (!data.staff.some((s) => s.id === previewStaffId)) {
      setPreviewStaffId(data.staff[0]?.id || '');
    }
  }, [data.staff, previewStaffId]);
  const [showDownloadPwd, setShowDownloadPwd] = useState(false);
  const [pdfActionState, setPdfActionState] = useState<'idle' | 'single-cr80' | 'single-a4' | 'bulk-a4'>('idle');
  const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number } | null>(null);
  const [studioStatusMsg, setStudioStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Analytics state
  const [analyticsSaved, setAnalyticsSaved] = useState(false);

  const idConfig = resolveEffectiveIdCardConfig(data);
  const formerTeachers = data.formerTeachers || [];
  const analytics = data.staffAnalytics || {
    totalSanctionedPosts: Math.max(data.staff.length, 20),
    teachingSanctioned: Math.max(data.staff.filter((s) => s.type === 'teaching').length, 15),
    nonTeachingSanctioned: Math.max(data.staff.filter((s) => s.type === 'non-teaching').length, 5),
    vacantTeachingPosts: 0,
    vacantNonTeachingPosts: 0,
    trainedTeacherPercent: 100,
    shikkhokBatayonMembers: data.staff.filter((s) => s.type === 'teaching').length,
  };

  const [form, setForm] = useState({
    nameBn: '',
    nameEn: '',
    type: 'teaching' as StaffType,
    designationBn: 'সহকারী শিক্ষক',
    designationEn: 'Assistant Teacher',
    subjectBn: '',
    subjectEn: '',
    status: 'কর্মরত',
    gender: 'male' as GenderType,
    birthDate: '',
    nid: '',
    mobile: '',
    mpoDate: '',
    qualificationBn: 'স্নাতক / বিএড',
    qualificationEn: 'BA, B.Ed',
    photoUrl: '',
    pdsId: '',
    indexNo: '',
    joiningDate: '',
    expiryDate: '',
    appointingAuthority: '',
    headmasterMobile: '',
    email: '',
    bloodGroup: '',
    bioBn: '',
    teachingPhilosophyBn: '',
    educationDetailsBn: '',
    trainingsBn: '',
    classesTaughtBn: '',
    achievementsBn: '',
    publishContactPublicly: false,
    publishPdsPublicly: false,
  });

  const [formerForm, setFormerForm] = useState({
    nameBn: '',
    nameEn: '',
    designationBn: 'সহকারী শিক্ষক',
    subjectBn: '',
    tenureBn: '',
    joiningYearBn: '',
    retirementYearBn: '',
    statusBn: 'অবসরপ্রাপ্ত' as FormerTeacher['statusBn'],
    qualificationBn: '',
    photoUrl: '',
    memoryNoteBn: '',
    lastContactBn: '',
  });

  const handleEdit = (staff: StaffMember) => {
    setEditingStaff(staff);
    setForm({
      nameBn: staff.nameBn,
      nameEn: staff.nameEn,
      type: staff.type,
      designationBn: staff.designationBn,
      designationEn: staff.designationEn,
      subjectBn: staff.subjectBn,
      subjectEn: staff.subjectEn,
      status: staff.status,
      gender: staff.gender,
      birthDate: staff.birthDate,
      nid: staff.nid,
      mobile: staff.mobile,
      mpoDate: staff.mpoDate,
      qualificationBn: staff.qualificationBn,
      qualificationEn: staff.qualificationEn,
      photoUrl: staff.photoUrl || '',
      pdsId: staff.pdsId || '',
      indexNo: staff.indexNo || '',
      joiningDate: staff.joiningDate || '',
      expiryDate: staff.expiryDate || '',
      appointingAuthority: staff.appointingAuthority || '',
      headmasterMobile: staff.headmasterMobile || '',
      email: staff.email || '',
      bloodGroup: staff.bloodGroup || '',
      bioBn: staff.bioBn || '',
      teachingPhilosophyBn: staff.teachingPhilosophyBn || '',
      educationDetailsBn: staff.educationDetailsBn || '',
      trainingsBn: staff.trainingsBn || '',
      classesTaughtBn: staff.classesTaughtBn || '',
      achievementsBn: staff.achievementsBn || '',
      publishContactPublicly: Boolean(staff.publishContactPublicly),
      publishPdsPublicly: Boolean(staff.publishPdsPublicly),
    });
    setIsAddingNew(false);
  };

  const handleAddNew = () => {
    setEditingStaff(null);
    setForm({
      nameBn: '',
      nameEn: '',
      type: 'teaching',
      designationBn: 'সহকারী শিক্ষক',
      designationEn: 'Assistant Teacher',
      subjectBn: '',
      subjectEn: '',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '',
      nid: '',
      mobile: '',
      mpoDate: '',
      qualificationBn: 'স্নাতক / বিএড',
      qualificationEn: 'BA, B.Ed',
      photoUrl: '',
      pdsId: '',
      indexNo: '',
      joiningDate: '',
      expiryDate: '',
      appointingAuthority: '',
      headmasterMobile: '',
      email: '',
      bloodGroup: '',
      bioBn: '',
      teachingPhilosophyBn: '',
      educationDetailsBn: '',
      trainingsBn: '',
      classesTaughtBn: '',
      achievementsBn: '',
      publishContactPublicly: false,
      publishPdsPublicly: false,
    });
    setIsAddingNew(true);
  };

  const handleEditFormer = (teacher: FormerTeacher) => {
    setEditingFormer(teacher);
    setFormerForm({
      nameBn: teacher.nameBn,
      nameEn: teacher.nameEn || '',
      designationBn: teacher.designationBn,
      subjectBn: teacher.subjectBn || '',
      tenureBn: teacher.tenureBn || '',
      joiningYearBn: teacher.joiningYearBn || '',
      retirementYearBn: teacher.retirementYearBn || '',
      statusBn: teacher.statusBn || 'অবসরপ্রাপ্ত',
      qualificationBn: teacher.qualificationBn || '',
      photoUrl: teacher.photoUrl || '',
      memoryNoteBn: teacher.memoryNoteBn || '',
      lastContactBn: teacher.lastContactBn || '',
    });
    setIsAddingFormer(false);
  };

  const handleAddNewFormer = () => {
    setEditingFormer(null);
    setFormerForm({
      nameBn: '',
      nameEn: '',
      designationBn: 'সহকারী শিক্ষক',
      subjectBn: '',
      tenureBn: '',
      joiningYearBn: '',
      retirementYearBn: '',
      statusBn: 'অবসরপ্রাপ্ত',
      qualificationBn: '',
      photoUrl: '',
      memoryNoteBn: '',
      lastContactBn: '',
    });
    setIsAddingFormer(true);
  };

  useEffect(() => {
    const handleFocusEvent = (e: Event) => {
      const detail = (e as CustomEvent<ActionFocusEventDetail>).detail;
      if (detail?.moduleId === 'staff') {
        if (detail.subTab === 'card_studio' || detail.subTab === 'customizer') {
          setSubTab('card_studio');
        } else if (detail.subTab === 'hero') {
          setSubTab('hero');
        } else if (detail.subTab === 'former') {
          setSubTab('former');
        } else {
          setSubTab('list');
        }
        if (detail.autoOpenForm) {
          handleAddNew();
        }
      }
    };
    window.addEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
    return () => window.removeEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStaff) {
      updateStaffMember(editingStaff.id, form);
    } else {
      addStaffMember(form);
    }
    setEditingStaff(null);
    setIsAddingNew(false);
  };

  const handleSubmitFormer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formerForm.nameBn.trim()) return;
    if (editingFormer) {
      updateFormerTeacher(editingFormer.id, formerForm);
    } else {
      addFormerTeacher(formerForm);
    }
    setEditingFormer(null);
    setIsAddingFormer(false);
  };

  const previewStaff = data.staff.find((s) => s.id === previewStaffId) || data.staff[0];

  const handleDownloadSingleCr80 = async (staffTarget?: StaffMember) => {
    const target = staffTarget || previewStaff;
    if (!target) return;
    setPdfActionState('single-cr80');
    setStudioStatusMsg(null);
    try {
      await downloadSingleCr80Pdf(target, data, idConfig);
      setStudioStatusMsg({
        type: 'ok',
        text: `${target.nameBn}-এর একক CR80 আইডি কার্ড PDF ডাউনলোড হয়েছে।`,
      });
    } catch (err) {
      console.error(err);
      setStudioStatusMsg({ type: 'err', text: 'CR80 PDF তৈরি করতে সমস্যা হয়েছে।' });
    } finally {
      setPdfActionState('idle');
    }
  };

  const handleDownloadSingleA4 = async () => {
    if (!previewStaff) return;
    setPdfActionState('single-a4');
    setStudioStatusMsg(null);
    try {
      await downloadSingleA4SheetPdf(previewStaff, data, idConfig);
      setStudioStatusMsg({
        type: 'ok',
        text: `${previewStaff.nameBn}-এর A4 প্রিন্ট শিট PDF ডাউনলোড হয়েছে।`,
      });
    } catch (err) {
      console.error(err);
      setStudioStatusMsg({ type: 'err', text: 'A4 PDF তৈরি করতে সমস্যা হয়েছে।' });
    } finally {
      setPdfActionState('idle');
    }
  };

  const handleDownloadBulkA4 = async () => {
    if (data.staff.length === 0) return;
    setPdfActionState('bulk-a4');
    setBulkProgress({ current: 0, total: data.staff.length });
    setStudioStatusMsg(null);
    try {
      await downloadBulkA4SheetPdf(data.staff, data, idConfig, (current, total) => {
        setBulkProgress({ current, total });
      });
      setStudioStatusMsg({
        type: 'ok',
        text: `সকল ${toBnDigits(data.staff.length)} জন শিক্ষক ও কর্মচারীর বাল্ক A4 প্রিন্ট শিট PDF তৈরি ও ডাউনলোড হয়েছে।`,
      });
    } catch (err) {
      console.error(err);
      setStudioStatusMsg({ type: 'err', text: 'বাল্ক A4 PDF তৈরি করতে সমস্যা হয়েছে।' });
    } finally {
      setPdfActionState('idle');
      setBulkProgress(null);
    }
  };

  const inputCls =
    'w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:border-slate-500';

  const tabs: { id: StaffSubTab; label: string; icon: React.ReactNode }[] = [
    { id: 'list', label: `জনবল তালিকা (${toBnDigits(data.staff.length)})`, icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { id: 'former', label: `সাবেক শিক্ষক (${toBnDigits(formerTeachers.length)})`, icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'hero', label: 'শিক্ষক হিরো', icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { id: 'card_studio', label: 'আইডি কার্ড স্টুডিও', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: 'অনুমোদিত পদ', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'privacy', label: 'গোপনীয়তা পিন', icon: <KeyRound className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
      {/* Sub-Tabs Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#111922] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 overflow-x-auto p-0.5 bg-slate-100 dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 max-w-full">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === t.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {subTab === 'list' && (
          <button
            type="button"
            onClick={handleAddNew}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন শিক্ষক / কর্মচারী</span>
          </button>
        )}

        {subTab === 'former' && (
          <button
            type="button"
            onClick={handleAddNewFormer}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন সাবেক শিক্ষক</span>
          </button>
        )}
      </div>

      {/* ===================== SUB-TAB 1: ACTIVE STAFF LIST ===================== */}
      {subTab === 'list' && (
        <div data-action-anchor="staff-roster" className="space-y-4 rounded-lg">
          {(isAddingNew || editingStaff) && (
            <form
              onSubmit={handleSubmit}
              className="bg-white dark:bg-[#111922] p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2.5">
                <h5 className="font-bold text-sm text-slate-900 dark:text-white">
                  {editingStaff ? `সম্পাদনা: ${editingStaff.nameBn}` : 'নতুন শিক্ষক / কর্মচারী'}
                </h5>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingStaff(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 1. Core Identity */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">পূর্ণ নাম (বাংলায়) *</label>
                  <input
                    type="text"
                    required
                    value={form.nameBn}
                    onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">পূর্ণ নাম (ইংরেজি) *</label>
                  <input
                    type="text"
                    required
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ক্যাটাগরি</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as StaffType })}
                    className={inputCls}
                  >
                    <option value="teaching">শিক্ষক</option>
                    <option value="non-teaching">কর্মচারী</option>
                  </select>
                </div>
              </div>

              {/* 2. Designation & Subject */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">পদবী (বাংলায়) *</label>
                  <input
                    type="text"
                    required
                    value={form.designationBn}
                    onChange={(e) => setForm({ ...form, designationBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">পদবী (ইংরেজি)</label>
                  <input
                    type="text"
                    value={form.designationEn}
                    onChange={(e) => setForm({ ...form, designationEn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">মূল বিষয় (বাংলায়)</label>
                  <input
                    type="text"
                    value={form.subjectBn}
                    onChange={(e) => setForm({ ...form, subjectBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">মূল বিষয় (ইংরেজি)</label>
                  <input
                    type="text"
                    value={form.subjectEn}
                    onChange={(e) => setForm({ ...form, subjectEn: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* 3. Qualifications & Dates */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">শিক্ষাগত যোগ্যতা</label>
                  <input
                    type="text"
                    value={form.qualificationBn}
                    onChange={(e) => setForm({ ...form, qualificationBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">যোগদানের তারিখ (আইডি ফ্রন্ট)</label>
                  <input
                    type="text"
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                    placeholder="০১-০১-২০১৮"
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">এমপিওভুক্তির তারিখ (আইডি ব্যাক)</label>
                  <input
                    type="text"
                    value={form.mpoDate}
                    onChange={(e) => setForm({ ...form, mpoDate: e.target.value })}
                    placeholder="০১-০৫-২০১৯"
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">মোবাইল নম্বর *</label>
                  <input
                    type="text"
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>

              {/* 4. Separate PDS ID, Index No, NID, Birth Date, Blood Group */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block font-semibold mb-1">পিডিএস আইডি (ফ্রন্ট)</label>
                  <input
                    type="text"
                    value={form.pdsId}
                    onChange={(e) => setForm({ ...form, pdsId: e.target.value })}
                    placeholder="PDS ID"
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ইনডেক্স নম্বর (ব্যাক)</label>
                  <input
                    type="text"
                    value={form.indexNo}
                    onChange={(e) => setForm({ ...form, indexNo: e.target.value })}
                    placeholder="Index No"
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">জাতীয় পরিচয়পত্র (NID)</label>
                  <input
                    type="text"
                    value={form.nid}
                    onChange={(e) => setForm({ ...form, nid: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">জন্ম তারিখ</label>
                  <input
                    type="text"
                    value={form.birthDate}
                    onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">রক্তের গ্রুপ</label>
                  <input
                    type="text"
                    value={form.bloodGroup}
                    onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                    placeholder="B+, O+, A+"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* 5. Official ID Card Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block font-semibold mb-1">লিঙ্গ</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value as GenderType })}
                    className={inputCls}
                  >
                    <option value="male">পুরুষ</option>
                    <option value="female">নারী</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">পদের ধরন / স্ট্যাটাস</label>
                  <input
                    type="text"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    placeholder="MPO / খণ্ডকালীন / নিয়মিত"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">নিয়োগকারী কর্তৃপক্ষ</label>
                  <input
                    type="text"
                    value={form.appointingAuthority}
                    onChange={(e) => setForm({ ...form, appointingAuthority: e.target.value })}
                    placeholder="NTRCA / ম্যানেজিং কমিটি"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ইমেইল ঠিকানা</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="teacher@school.edu.bd"
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Public Consent Controls */}
              <div className="bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.publishContactPublicly}
                    onChange={(e) => setForm({ ...form, publishContactPublicly: e.target.checked })}
                    className="w-4 h-4 accent-[#006A4E] rounded"
                  />
                  <span>পাবলিক ওয়েবসাইট ও আইডি কার্ডে ব্যক্তিগত মোবাইল প্রদর্শন করুন</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.publishPdsPublicly}
                    onChange={(e) => setForm({ ...form, publishPdsPublicly: e.target.checked })}
                    className="w-4 h-4 accent-[#006A4E] rounded"
                  />
                  <span>পাবলিক ওয়েবসাইট ও আইডি কার্ডে পিডিএস ও ইনডেক্স নম্বর প্রদর্শন করুন</span>
                </label>
              </div>

              {/* Bio & Portfolio */}
              <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block font-semibold mb-1">সংক্ষিপ্ত পরিচিতি (Bio)</label>
                  <textarea
                    rows={2}
                    value={form.bioBn}
                    onChange={(e) => setForm({ ...form, bioBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-semibold mb-1">প্রশিক্ষণ</label>
                    <input
                      type="text"
                      value={form.trainingsBn}
                      onChange={(e) => setForm({ ...form, trainingsBn: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">পাঠদানকৃত শ্রেণি</label>
                    <input
                      type="text"
                      value={form.classesTaughtBn}
                      onChange={(e) => setForm({ ...form, classesTaughtBn: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">দায়িত্ব ও অর্জন</label>
                    <input
                      type="text"
                      value={form.achievementsBn}
                      onChange={(e) => setForm({ ...form, achievementsBn: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <ImageUploader
                label="প্রোফাইল ছবি"
                value={form.photoUrl}
                onChange={(val) => setForm({ ...form, photoUrl: val })}
                previewShape="circle"
                maxWidth={400}
              />

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingStaff(null);
                  }}
                  className="px-3.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-semibold rounded-md hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          {/* Staff Table */}
          <div className="bg-white dark:bg-[#111922] rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800 text-[11px]">
                <tr>
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">নাম ও পদবী</th>
                  <th className="p-3">পিডিএস / ইনডেক্স</th>
                  <th className="p-3">যোগদান / এমপিও</th>
                  <th className="p-3">ধরন</th>
                  <th className="p-3">মোবাইল</th>
                  <th className="p-3 w-20 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.staff.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="p-3 text-center font-mono tabular-nums text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="p-3 font-medium text-slate-900 dark:text-slate-100">
                      <div className="flex items-center gap-2.5">
                        {s.photoUrl ? (
                          <img
                            src={s.photoUrl}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold shrink-0">
                            {s.nameBn.slice(0, 1)}
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">{s.nameBn}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {s.designationBn}
                            {s.subjectBn && s.subjectBn !== 'প্রযোজ্য নয়' ? ` · ${s.subjectBn}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 font-mono tabular-nums">
                      <div className="text-slate-800 dark:text-slate-200 text-[11px]">
                        PDS: {s.pdsId || '—'}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                        Idx: {s.indexNo || '—'}
                      </div>
                    </td>
                    <td className="p-3 font-mono tabular-nums">
                      <div className="text-slate-800 dark:text-slate-200 text-[11px]">
                        যোগদান: {s.joiningDate || '—'}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                        এমপিও: {s.mpoDate || '—'}
                      </div>
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-300 font-medium">
                      {s.type === 'teaching' ? 'শিক্ষক' : 'কর্মচারী'}
                    </td>
                    <td className="p-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {s.mobile || '—'}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap relative">
                      {confirmDeleteId === s.id ? (
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteStaffMember(s.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 bg-rose-600 text-white rounded text-[10px] font-semibold cursor-pointer"
                          >
                            মুছুন
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] cursor-pointer"
                          >
                            না
                          </button>
                        </div>
                      ) : (
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenActionMenuId((prev) => (prev === s.id ? null : s.id))
                            }
                            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                            title="অ্যাকশন মেনু"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openActionMenuId === s.id && (
                            <div className="absolute right-0 top-full mt-1 z-30 w-40 bg-white dark:bg-[#151f2b] rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg py-1 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  handleEdit(s);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>সম্পাদনা</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  setPreviewStaffId(s.id);
                                  setSubTab('card_studio');
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                              >
                                <Sliders className="w-3.5 h-3.5 text-slate-400" />
                                <span>আইডি কার্ড স্টুডিও</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  void handleDownloadSingleCr80(s);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 flex items-center gap-2 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>CR80 PDF ডাউনলোড</span>
                              </button>
                              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  setConfirmDeleteId(s.id);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>মুছুন</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================== SUB-TAB 2: FORMER TEACHERS CRUD ===================== */}
      {subTab === 'former' && (
        <div className="space-y-4">
          {(isAddingFormer || editingFormer) && (
            <form
              onSubmit={handleSubmitFormer}
              className="bg-white dark:bg-[#111922] p-5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2.5">
                <h5 className="font-bold text-sm text-slate-900 dark:text-white">
                  {editingFormer ? `সম্পাদনা: ${editingFormer.nameBn}` : 'নতুন সাবেক শিক্ষক যুক্ত করুন'}
                </h5>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingFormer(false);
                    setEditingFormer(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">পূর্ণ নাম (বাংলায়) *</label>
                  <input
                    type="text"
                    required
                    value={formerForm.nameBn}
                    onChange={(e) => setFormerForm({ ...formerForm, nameBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">পূর্ণ নাম (ইংরেজি)</label>
                  <input
                    type="text"
                    value={formerForm.nameEn}
                    onChange={(e) => setFormerForm({ ...formerForm, nameEn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">পদবী *</label>
                  <input
                    type="text"
                    required
                    value={formerForm.designationBn}
                    onChange={(e) => setFormerForm({ ...formerForm, designationBn: e.target.value })}
                    placeholder="সাবেক প্রধান শিক্ষক / সহকারী শিক্ষক"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">বিষয়</label>
                  <input
                    type="text"
                    value={formerForm.subjectBn}
                    onChange={(e) => setFormerForm({ ...formerForm, subjectBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">কার্যকাল *</label>
                  <input
                    type="text"
                    required
                    value={formerForm.tenureBn}
                    onChange={(e) => setFormerForm({ ...formerForm, tenureBn: e.target.value })}
                    placeholder="১৯৯৫ – ২০২২"
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">বর্তমান স্ট্যাটাস</label>
                  <select
                    value={formerForm.statusBn}
                    onChange={(e) =>
                      setFormerForm({
                        ...formerForm,
                        statusBn: e.target.value as FormerTeacher['statusBn'],
                      })
                    }
                    className={inputCls}
                  >
                    <option value="অবসরপ্রাপ্ত">অবসরপ্রাপ্ত</option>
                    <option value="বদলিকৃত">বদলিকৃত</option>
                    <option value="প্রয়াত (স্মৃতিতে অমর)">প্রয়াত (স্মৃতিতে অমর)</option>
                    <option value="অন্যান্য">অন্যান্য</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">শিক্ষাগত যোগ্যতা</label>
                  <input
                    type="text"
                    value={formerForm.qualificationBn}
                    onChange={(e) => setFormerForm({ ...formerForm, qualificationBn: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">স্মৃতিকথা ও অবদান</label>
                  <textarea
                    rows={2}
                    value={formerForm.memoryNoteBn}
                    onChange={(e) => setFormerForm({ ...formerForm, memoryNoteBn: e.target.value })}
                    placeholder="প্রতিষ্ঠানে তাঁর উল্লেখযোগ্য অবদান..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">বর্তমান অবস্থান / নোট</label>
                  <input
                    type="text"
                    value={formerForm.lastContactBn}
                    onChange={(e) => setFormerForm({ ...formerForm, lastContactBn: e.target.value })}
                    placeholder="অবসর জীবনযাপন / শ্রদ্ধাঞ্জলি"
                    className={inputCls}
                  />
                </div>
              </div>

              <ImageUploader
                label="সাবেক শিক্ষকের ছবি"
                value={formerForm.photoUrl}
                onChange={(val) => setFormerForm({ ...formerForm, photoUrl: val })}
                previewShape="circle"
                maxWidth={400}
              />

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingFormer(false);
                    setEditingFormer(null);
                  }}
                  className="px-3.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-md cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-semibold rounded-md cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          <div className="bg-white dark:bg-[#111922] rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
            {formerTeachers.length === 0 ? (
              <div className="p-8 text-center text-slate-500 dark:text-slate-400 space-y-2">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  এখনো কোনো সাবেক শিক্ষকের তথ্য যুক্ত করা হয়নি
                </p>
                <p>উপরের "নতুন সাবেক শিক্ষক" বাটনে ক্লিক করে অবসরপ্রাপ্ত বা বদলিকৃত শিক্ষকদের তালিকা যুক্ত করুন।</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800 text-[11px]">
                  <tr>
                    <th className="p-3 w-10 text-center">#</th>
                    <th className="p-3">নাম ও পদবী</th>
                    <th className="p-3">বিষয়</th>
                    <th className="p-3">কার্যকাল</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3 w-28 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {formerTeachers.map((ft, idx) => (
                    <tr key={ft.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="p-3 text-center font-mono tabular-nums text-slate-400">{idx + 1}</td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{ft.nameBn}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{ft.designationBn}</div>
                      </td>
                      <td className="p-3">{ft.subjectBn || '—'}</td>
                      <td className="p-3 font-mono tabular-nums">{ft.tenureBn || '—'}</td>
                      <td className="p-3 font-medium">{ft.statusBn}</td>
                      <td className="p-3 text-right whitespace-nowrap">
                        {confirmDeleteFormerId === ft.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                deleteFormerTeacher(ft.id);
                                setConfirmDeleteFormerId(null);
                              }}
                              className="px-2 py-1 bg-rose-600 text-white rounded text-[10px] font-semibold cursor-pointer"
                            >
                              মুছুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteFormerId(null)}
                              className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-[10px] cursor-pointer"
                            >
                              না
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEditFormer(ft)}
                              className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                              title="সম্পাদনা"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteFormerId(ft.id)}
                              className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 cursor-pointer"
                              title="মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ===================== SUB-TAB 3: TEACHERS PAGE HERO PHOTO & TOGGLE ===================== */}
      {subTab === 'hero' && (
        <div className="bg-white dark:bg-[#111922] rounded-lg border border-slate-200 dark:border-slate-800 p-5 space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                শিক্ষক ও কর্মচারী পাতার (/teachers/) গ্রুপ হিরো ছবি নিয়ন্ত্রণ
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                এখান থেকে শিক্ষকদের সম্মিলিত ছবি পরিবর্তন, ক্যাপশন সম্পাদনা অথবা সেকশনটি চালু/বন্ধ (Active/Inactive) করতে পারবেন।
              </p>
            </div>

            <label className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 cursor-pointer">
              <input
                type="checkbox"
                checked={data.profile.showFacultyHero !== false}
                onChange={(e) => {
                  updateProfile({ showFacultyHero: e.target.checked });
                  setHeroSaved(true);
                  setTimeout(() => setHeroSaved(false), 2000);
                }}
                className="w-4 h-4 accent-[#006A4E] rounded"
              />
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {data.profile.showFacultyHero !== false ? 'সক্রিয় (Active)' : 'নিষ্ক্রিয় (Inactive)'}
              </span>
            </label>
          </div>

          <ImageUploader
            label="শিক্ষক ও কর্মচারী সম্মিলিত হিরো ছবি (প্রস্তাবিত অনুপাত ১৬:৬ / ২৪:৯)"
            value={data.profile.facultyGroupPhotoUrl || ''}
            onChange={(val) => {
              updateProfile({ facultyGroupPhotoUrl: val });
              setHeroSaved(true);
              setTimeout(() => setHeroSaved(false), 2000);
            }}
            maxWidth={1600}
          />

          <div>
            <label className="block font-semibold mb-1 text-slate-800 dark:text-slate-200">
              হিরো ব্যানার ক্যাপশন (বাংলায়)
            </label>
            <input
              type="text"
              value={data.profile.facultyHeroCaptionBn || ''}
              onChange={(e) => updateProfile({ facultyHeroCaptionBn: e.target.value })}
              placeholder={`${data.profile.nameBn} — নিবেদিতপ্রাণ শিক্ষক ও কর্মচারীবৃন্দ`}
              className={inputCls}
            />
          </div>

          {/* Live Preview */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                পাবলিক পাতার লাইভ প্রিভিউ
              </span>
              {heroSaved && (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  সংরক্ষিত হয়েছে
                </span>
              )}
            </div>

            {data.profile.showFacultyHero === false ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-center text-slate-500 dark:text-slate-400">
                শিক্ষক হিরো ব্যানারটি বর্তমানে <strong>নিষ্ক্রিয় (Inactive)</strong> রয়েছে। পাবলিক <code>/teachers/</code> পাতায় এটি প্রদর্শিত হবে না।
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 aspect-[24/9]">
                {data.profile.facultyGroupPhotoUrl || data.profile.heroBannerUrl ? (
                  <img
                    src={data.profile.facultyGroupPhotoUrl || data.profile.heroBannerUrl}
                    alt="Faculty Hero Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    কোনো ছবি নির্ধারিত নেই
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white font-bold text-sm">
                  {(data.profile.facultyHeroCaptionBn || '').trim() ||
                    `${data.profile.nameBn} — নিবেদিতপ্রাণ শিক্ষক ও কর্মচারীবৃন্দ`}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== SUB-TAB 4: FULL-FUNCTIONAL ID CARD STUDIO ===================== */}
      {subTab === 'card_studio' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Controls Panel (Left 6 Cols) */}
          <div className="xl:col-span-6 bg-white dark:bg-[#111922] rounded-lg border border-slate-200 dark:border-slate-800 p-5 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  আইডি কার্ড ডিজাইন, QR ও ডাউনলোড সুরক্ষা
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  সব পরিবর্তন লাইভ প্রিভিউ এবং সরাসরি PDF এক্সপোর্টে প্রযোজ্য হবে।
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateIdCardConfig({
                    fontSizeScale: 105,
                    logoSizePx: 38,
                    photoWidthPx: 86,
                    photoHeightPx: 104,
                    showCardHolderSignature: true,
                    showWatermark: true,
                    primaryColor: data.theme?.primaryColor || '#006A4E',
                    accentColor: data.theme?.accentColor || '#F59E0B',
                    qrMode: 'profile-url',
                    websiteDisplayOverride: '',
                    emergencyContactPhone: data.profile.mobile || data.profile.phone || '',
                    cardReturnInstructionBn: `এই পরিচয়পত্রটি ${data.profile.nameBn}-এর সম্পত্তি। কোথাও পাওয়া গেলে অনুগ্রহপূর্বক বিদ্যালয়ের কার্যালয়ে জমা দেওয়ার অনুরোধ করা হলো।`,
                    issuingAuthorityTitleBn: data.profile.headDesignationBn || 'প্রধান শিক্ষক',
                  })
                }
                className="px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>ডিফল্ট রিসেট</span>
              </button>
            </div>

            {/* Public PDF Download Password Protection */}
            <div className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-900/80 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#006A4E] dark:text-emerald-400 shrink-0" />
                  <span className="font-bold text-slate-900 dark:text-white">
                    পাবলিক ওয়েবসাইটে আইডি PDF ডাউনলোড পাসওয়ার্ড
                  </span>
                </div>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={idConfig.requirePasswordForPublicDownload !== false}
                    onChange={(e) =>
                      updateIdCardConfig({ requirePasswordForPublicDownload: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#006A4E] rounded"
                  />
                  <span>চালু</span>
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  আলাদা আইডি ডাউনলোড পাসওয়ার্ড (খালি রাখলে অ্যাডমিন গোপনীয়তা পিন ফলব্যাক হিসেবে কাজ করবে)
                </label>
                <div className="relative">
                  <input
                    type={showDownloadPwd ? 'text' : 'password'}
                    value={idConfig.downloadPassword || ''}
                    onChange={(e) => updateIdCardConfig({ downloadPassword: e.target.value })}
                    placeholder="যেমন: ID-2026 অথবা আপনার পছন্দমতো পাসওয়ার্ড"
                    className={`${inputCls} pr-9 font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowDownloadPwd((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    aria-label="পাসওয়ার্ড দেখুন বা লুকান"
                  >
                    {showDownloadPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  পাবলিক বান্ডেলে এই পাসওয়ার্ডটি কখনোই প্লেইনটেক্সটে সংরক্ষিত হয় না; কেবল নিরাপদ SHA-256 হ্যাশ যুক্ত থাকে। সিএমএস-এর ভেতর থেকে ডাউনলোডে কোনো পাসওয়ার্ড লাগবে না।
                </p>
              </div>
            </div>

            {/* QR Mode Selector */}
            <div className="space-y-2">
              <label className="block font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-[#006A4E]" />
                <span>QR কোড ধরন (স্পষ্টতা ও দ্রুত স্ক্যানের জন্য)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    {
                      id: 'profile-url' as NonNullable<IdCardCustomizerConfig['qrMode']>,
                      title: 'প্রোফাইল লিংক QR (সুপারিশকৃত)',
                      desc: 'সবচেয়ে কম ঘনত্বের স্পষ্ট QR — স্ক্যান করলে সরাসরি ওয়েবসাইটে প্রোফাইল খুলবে',
                    },
                    {
                      id: 'compact-contact' as NonNullable<IdCardCustomizerConfig['qrMode']>,
                      title: 'কম্প্যাক্ট কন্টাক্ট QR',
                      desc: 'নাম, পদবি, প্রতিষ্ঠান ও যোগাযোগ নম্বর সংক্ষিপ্ত টেক্সট আকারে',
                    },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updateIdCardConfig({ qrMode: mode.id })}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      (idConfig.qrMode || 'profile-url') === mode.id
                        ? 'border-[#006A4E] bg-emerald-50/60 dark:bg-emerald-950/30 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-bold text-xs">{mode.title}</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {mode.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Colors & Website Address Override */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold mb-1">প্রাথমিক রং (Header/Footer)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={idConfig.primaryColor || '#006A4E'}
                    onChange={(e) => updateIdCardConfig({ primaryColor: e.target.value })}
                    className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={idConfig.primaryColor || '#006A4E'}
                    onChange={(e) => updateIdCardConfig({ primaryColor: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">অ্যাকসেন্ট রং (Border/Badge)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={idConfig.accentColor || '#F59E0B'}
                    onChange={(e) => updateIdCardConfig({ accentColor: e.target.value })}
                    className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={idConfig.accentColor || '#F59E0B'}
                    onChange={(e) => updateIdCardConfig({ accentColor: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">বটম লাইন ওয়েবসাইট ঠিকানা</label>
                <input
                  type="text"
                  value={idConfig.websiteDisplayOverride || ''}
                  onChange={(e) => updateIdCardConfig({ websiteDisplayOverride: e.target.value })}
                  placeholder="www.yourschool.edu.bd"
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>

            {/* Sliders Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900 p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <label className="font-semibold">ফন্ট সাইজ স্কেল</label>
                  <span className="font-mono tabular-nums font-bold">{toBnDigits(idConfig.fontSizeScale)}%</span>
                </div>
                <input
                  type="range"
                  min={90}
                  max={130}
                  value={idConfig.fontSizeScale}
                  onChange={(e) => updateIdCardConfig({ fontSizeScale: Number(e.target.value) })}
                  className="w-full accent-[#006A4E] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900 p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <label className="font-semibold">লোগো সাইজ</label>
                  <span className="font-mono tabular-nums font-bold">{toBnDigits(idConfig.logoSizePx)}px</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={56}
                  step={2}
                  value={idConfig.logoSizePx}
                  onChange={(e) => updateIdCardConfig({ logoSizePx: Number(e.target.value) })}
                  className="w-full accent-[#006A4E] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900 p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <label className="font-semibold">ছবির প্রস্থ</label>
                  <span className="font-mono tabular-nums font-bold">{toBnDigits(idConfig.photoWidthPx)}px</span>
                </div>
                <input
                  type="range"
                  min={72}
                  max={112}
                  value={idConfig.photoWidthPx}
                  onChange={(e) => updateIdCardConfig({ photoWidthPx: Number(e.target.value) })}
                  className="w-full accent-[#006A4E] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900 p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <label className="font-semibold">ছবির উচ্চতা</label>
                  <span className="font-mono tabular-nums font-bold">{toBnDigits(idConfig.photoHeightPx)}px</span>
                </div>
                <input
                  type="range"
                  min={88}
                  max={130}
                  value={idConfig.photoHeightPx}
                  onChange={(e) => updateIdCardConfig({ photoHeightPx: Number(e.target.value) })}
                  className="w-full accent-[#006A4E] cursor-pointer"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 p-2.5 rounded-md border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={idConfig.showCardHolderSignature}
                  onChange={(e) => updateIdCardConfig({ showCardHolderSignature: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#006A4E]"
                />
                <span className="font-medium">কার্ডধারীর স্বাক্ষর ঘর দেখান</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-md border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={idConfig.showWatermark}
                  onChange={(e) => updateIdCardConfig({ showWatermark: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#006A4E]"
                />
                <span className="font-medium">লোগো জলছাপ (Watermark)</span>
              </label>
            </div>

            {/* Institutional Back Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block font-semibold mb-1">জরুরি যোগাযোগ নম্বর</label>
                <input
                  type="text"
                  value={idConfig.emergencyContactPhone || ''}
                  onChange={(e) => updateIdCardConfig({ emergencyContactPhone: e.target.value })}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">ইস্যুকারী কর্তৃপক্ষের পদবী</label>
                <input
                  type="text"
                  value={idConfig.issuingAuthorityTitleBn || ''}
                  onChange={(e) => updateIdCardConfig({ issuingAuthorityTitleBn: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">কার্ড ফেরত নির্দেশনা</label>
              <textarea
                rows={2}
                value={idConfig.cardReturnInstructionBn || ''}
                onChange={(e) => updateIdCardConfig({ cardReturnInstructionBn: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          {/* Right Live Dual-Side Preview + Direct PDF Studio (Right 6 Cols) */}
          <div className="xl:col-span-6 bg-white dark:bg-[#111922] rounded-lg border border-slate-200 dark:border-slate-800 p-5 space-y-4 sticky top-16">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white text-sm">
                লাইভ ফ্রন্ট ও ব্যাক প্রিভিউ
              </span>
              <select
                value={previewStaff?.id || ''}
                onChange={(e) => setPreviewStaffId(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md max-w-[230px] truncate"
              >
                {data.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.designationBn})
                  </option>
                ))}
              </select>
            </div>

            {/* Side-by-Side Front + Back Preview */}
            <div className="flex flex-wrap items-center justify-center gap-5 py-4 px-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
              {previewStaff ? (
                <>
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      সম্মুখভাগ (Front)
                    </span>
                    <TeacherIdCard
                      staff={previewStaff}
                      side="front"
                      scale={0.95}
                      idCardConfig={idConfig}
                      language={language}
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      পশ্চাৎভাগ ও QR (Back)
                    </span>
                    <TeacherIdCard
                      staff={previewStaff}
                      side="back"
                      scale={0.95}
                      idCardConfig={idConfig}
                      language={language}
                    />
                  </div>
                </>
              ) : (
                <p className="text-slate-500 py-8">প্রিভিউ দেখার জন্য অন্তত একজন শিক্ষক বা কর্মচারী যুক্ত করুন।</p>
              )}
            </div>

            {/* Direct PDF Export Action Bar (Passwordless for CMS Admin) */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                সরাসরি প্রিন্ট-রেডি PDF ডাউনলোড (সিএমএস অ্যাডমিনের জন্য পাসওয়ার্ড ছাড়া)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!previewStaff || pdfActionState !== 'idle'}
                  onClick={() => void handleDownloadSingleCr80()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006A4E] hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  {pdfActionState === 'single-cr80' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>একক CR80 PDF</span>
                </button>

                <button
                  type="button"
                  disabled={!previewStaff || pdfActionState !== 'idle'}
                  onClick={() => void handleDownloadSingleA4()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-800 dark:text-slate-100 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  {pdfActionState === 'single-a4' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>একক A4 শিট PDF</span>
                </button>

                <button
                  type="button"
                  disabled={data.staff.length === 0 || pdfActionState !== 'idle'}
                  onClick={() => void handleDownloadBulkA4()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white disabled:opacity-50 text-white dark:text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  {pdfActionState === 'bulk-a4' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Layers className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {pdfActionState === 'bulk-a4' && bulkProgress
                      ? `তৈরি হচ্ছে (${toBnDigits(bulkProgress.current)}/${toBnDigits(bulkProgress.total)})...`
                      : `সকল জনবল বাল্ক A4 PDF (${toBnDigits(data.staff.length)})`}
                  </span>
                </button>
              </div>

              {studioStatusMsg && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border ${
                    studioStatusMsg.type === 'ok'
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {studioStatusMsg.type === 'ok' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{studioStatusMsg.text}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================== SUB-TAB 5: SANCTIONED POSTS & STAFF ANALYTICS ===================== */}
      {subTab === 'analytics' && (
        <div className="bg-white dark:bg-[#111922] rounded-lg border border-slate-200 dark:border-slate-800 p-5 max-w-3xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                অনুমোদিত পদ কাঠামো ও জনবল পরিসংখ্যান (BANBEIS)
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                পাবলিক শিক্ষক ডিরেক্টরির শীর্ষ KPI এবং অনুমোদিত পদের ম্যাট্রিক্স এই মান অনুযায়ী প্রদর্শিত হয়।
              </p>
            </div>
            {analyticsSaved && (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                হালনাগাদ হয়েছে
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {(
              [
                { key: 'totalSanctionedPosts', label: 'মোট অনুমোদিত পদ' },
                { key: 'teachingSanctioned', label: 'অনুমোদিত শিক্ষক পদ' },
                { key: 'nonTeachingSanctioned', label: 'অনুমোদিত কর্মচারী পদ' },
                { key: 'vacantTeachingPosts', label: 'শূন্য শিক্ষক পদ' },
                { key: 'vacantNonTeachingPosts', label: 'শূন্য কর্মচারী পদ' },
                { key: 'trainedTeacherPercent', label: 'প্রশিক্ষণপ্রাপ্ত শিক্ষক (%)' },
                { key: 'shikkhokBatayonMembers', label: 'শিক্ষক বাতায়ন সদস্য সংখ্যা' },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label className="block font-semibold mb-1">{field.label}</label>
                <input
                  type="number"
                  min={0}
                  max={field.key === 'trainedTeacherPercent' ? 100 : 500}
                  value={analytics[field.key]}
                  onChange={(e) => {
                    updateStaffAnalytics({ [field.key]: Math.max(0, Number(e.target.value) || 0) });
                    setAnalyticsSaved(true);
                    setTimeout(() => setAnalyticsSaved(false), 1800);
                  }}
                  className={`${inputCls} font-mono tabular-nums font-bold`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================== SUB-TAB 6: PRIVACY PIN MANAGEMENT ===================== */}
      {subTab === 'privacy' && (
        <div className="bg-white dark:bg-[#111922] rounded-lg border border-slate-200 dark:border-slate-800 p-5 max-w-xl space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <KeyRound className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              সংবেদনশীল তথ্য সুরক্ষা পিন (NID, জন্ম তারিখ ও আইডি ডাউনলোড ফলব্যাক)
            </h4>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            এই পিনটি অ্যাডমিন প্রাইভেসি পিন হিসেবে কাজ করে। আলাদা আইডি ডাউনলোড পাসওয়ার্ড সেট না থাকলে পাবলিক ওয়েবসাইটে আইডি কার্ড PDF ডাউনলোডের ক্ষেত্রেও এটি ফলব্যাক পাসওয়ার্ড হিসেবে গ্রহণযোগ্য হবে।
          </p>

          <div className="space-y-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                আনলক পিন (৪–১০ ডিজিট)
              </label>
              <input
                type="password"
                value={privacyPinInput}
                onChange={(e) => setPrivacyPinInput(e.target.value)}
                maxLength={10}
                className="w-full sm:w-56 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50 dark:bg-slate-900 font-mono font-bold text-slate-900 dark:text-white text-sm tracking-widest focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
                placeholder="নতুন গোপন পিন লিখুন"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                updateHeaderFooter({ adminPrivacyPin: privacyPinInput.trim() });
                setPinSaved(true);
                setTimeout(() => setPinSaved(false), 2500);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 font-semibold rounded-md cursor-pointer transition-colors"
            >
              {pinSaved ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{pinSaved ? 'সংরক্ষিত হয়েছে' : 'পিন সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
