/**
 * SoftDows EduWeb - Homepage Section & Layout Manager CMS
 * Fully database-driven section builder: enable/disable, reorder, edit titles,
 * edit contents, edit buttons, and configure images.
 */

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { DEFAULT_HOMEPAGE_LAYOUT } from '@/src/lib/services/defaultData';
import { HomepageSectionConfig, HomepageLayout } from '@/src/types';
import {
  Layout,
  Eye,
  EyeOff,
  Save,
  MoveUp,
  MoveDown,
  Edit3,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Info,
  BarChart3,
  UserCheck,
  Link2,
  PhoneCall,
  Image as ImageIcon,
  ExternalLink,
  RotateCcw,
  X,
} from 'lucide-react';

export const HomepageLayoutPage: React.FC = () => {
  const { language, t, localize } = useLanguage();
  const { user, can, hasRole } = useAuth();

  const [layout, setLayout] = useState<HomepageLayout>(DEFAULT_HOMEPAGE_LAYOUT);
  const [sections, setSections] = useState<HomepageSectionConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit Modal State
  const [editingSection, setEditingSection] = useState<HomepageSectionConfig | null>(null);
  const [editForm, setEditForm] = useState<Partial<HomepageSectionConfig>>({});

  const canEdit = hasRole('editor') || can('settings.update') || can('institution.update');

  const loadHomepageData = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getHomepageLayout();
      setLayout(data);
      const sorted = [...(data.sections || [])].sort((a, b) => a.displayOrder - b.displayOrder);
      setSections(sorted);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load homepage layout configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomepageData();
  }, []);

  const handleToggle = (id: string) => {
    if (!canEdit) return;
    setSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, isEnabled: !sec.isEnabled } : sec))
    );
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (!canEdit) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const newSections = [...sections];
    const [moved] = newSections.splice(index, 1);
    newSections.splice(targetIndex, 0, moved);

    // Reassign displayOrder
    const updated = newSections.map((sec, idx) => ({
      ...sec,
      displayOrder: idx + 1,
    }));

    setSections(updated);
  };

  const handleOpenEdit = (sec: HomepageSectionConfig) => {
    setEditingSection(sec);
    setEditForm({ ...sec });
  };

  const handleSaveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection) return;

    const updatedList = sections.map((sec) =>
      sec.id === editingSection.id ? ({ ...sec, ...editForm } as HomepageSectionConfig) : sec
    );

    setSections(updatedList);
    setEditingSection(null);
  };

  const handleSaveToFirestore = async () => {
    if (!canEdit) return;
    try {
      setIsSaving(true);
      setErrorMessage(null);
      const updatedLayout: HomepageLayout = {
        ...layout,
        sections: sections.map((sec, idx) => ({ ...sec, displayOrder: idx + 1 })),
        updatedAt: new Date().toISOString(),
        updatedBy: user?.id || 'admin',
      };

      await InstitutionService.updateHomepageLayout(updatedLayout, user?.id || 'admin');
      setLayout(updatedLayout);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save homepage layout.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!canEdit) return;
    if (
      !window.confirm(
        language === 'bn'
          ? 'আপনি কি হোমপেজের সমস্ত সেকশনকে প্রাথমিক ডিফল্ট অবস্থায় ফিরিয়ে নিতে চান?'
          : 'Are you sure you want to reset all homepage sections to factory defaults?'
      )
    ) {
      return;
    }

    try {
      setIsSaving(true);
      const resetLayout = {
        ...DEFAULT_HOMEPAGE_LAYOUT,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.id || 'admin',
      };
      await InstitutionService.updateHomepageLayout(resetLayout, user?.id || 'admin');
      setLayout(resetLayout);
      setSections([...resetLayout.sections].sort((a, b) => a.displayOrder - b.displayOrder));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to reset homepage layout.');
    } finally {
      setIsSaving(false);
    }
  };

  const getSectionIcon = (type: string) => {
    switch (type) {
      case 'hero':
      case 'hero_slider':
        return <Sparkles className="w-4 h-4 text-amber-500" />;
      case 'about':
      case 'about_brief':
        return <Info className="w-4 h-4 text-emerald-600" />;
      case 'quick_info':
      case 'institution_quick_info':
        return <Layout className="w-4 h-4 text-blue-600" />;
      case 'statistics':
      case 'student_statistics_summary':
        return <BarChart3 className="w-4 h-4 text-purple-600" />;
      case 'head_message':
      case 'head_of_institution_quote':
        return <UserCheck className="w-4 h-4 text-emerald-700" />;
      case 'important_links':
      case 'important_links_grid':
        return <Link2 className="w-4 h-4 text-teal-600" />;
      case 'contact':
      case 'campus_map_contact':
        return <PhoneCall className="w-4 h-4 text-rose-600" />;
      default:
        return <Layout className="w-4 h-4 text-slate-500" />;
    }
  };

  const getSectionTypeName = (type: string) => {
    switch (type) {
      case 'hero':
      case 'hero_slider':
        return language === 'bn' ? '১. হিরো ব্যানার ও মূল শিরোনাম' : '1. Hero Banner & Headline';
      case 'about':
      case 'about_brief':
        return language === 'bn' ? '২. প্রতিষ্ঠান পরিচিতি (About)' : '2. About Institution Overview';
      case 'quick_info':
      case 'institution_quick_info':
        return language === 'bn' ? '৩. এক নজরে তথ্য (Quick Info)' : '3. Quick Information Card';
      case 'statistics':
      case 'student_statistics_summary':
        return language === 'bn' ? '৪. শিক্ষা পরিসংখ্যান ও মেট্রিক্স' : '4. Academic Statistics';
      case 'head_message':
      case 'head_of_institution_quote':
        return language === 'bn' ? '৫. প্রধান শিক্ষক / অধ্যক্ষের বাণী' : '5. Head of Institution Message';
      case 'important_links':
      case 'important_links_grid':
        return language === 'bn' ? '৬. গুরুত্বপূর্ণ ও সরকারি লিংকসমূহ' : '6. Important Portals & Links';
      case 'contact':
      case 'campus_map_contact':
        return language === 'bn' ? '৭. যোগাযোগ ও ক্যাম্পাস তথ্য' : '7. Contact & Campus Details';
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700">
              <Layout className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'হোমপেজ লেআউট ও সেকশন বিল্ডার' : 'Homepage Section & Layout CMS'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'হোমপেজের ৭টি মূল সেকশন চালু/বন্ধ করুন, ক্রম সাজান, শিরোনাম, বার্তা, বাটন এবং ছবি কাস্টমাইজ করুন।'
              : 'Enable, reorder, and configure all dynamic sections of the public homepage.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-all cursor-pointer"
            title="Preview Public Homepage"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'হোমপেজ লাইভ ভিউ' : 'Live Preview'}</span>
          </a>

          {canEdit && (
            <button
              type="button"
              onClick={handleResetDefaults}
              disabled={isSaving || loading}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
              title="Reset to initial default sections"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ডিফল্ট রিস্টোর' : 'Reset'}</span>
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              onClick={handleSaveToFirestore}
              disabled={isSaving || loading}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md cursor-pointer transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? (language === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : savedSuccess ? (language === 'bn' ? 'সংরক্ষিত!' : 'Saved!') : t('save')}</span>
            </button>
          )}
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2.5 text-xs font-semibold animate-fadeIn">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{language === 'bn' ? 'হোমপেজ লেআউট ও কন্টেন্ট ডাটাবেজে সফলভাবে সংরক্ষিত হয়েছে।' : 'Homepage layout configuration saved successfully to Firestore.'}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-2.5 text-xs font-semibold animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Sections List Card */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 font-semibold">{language === 'bn' ? 'হোমপেজ সেকশন লোড হচ্ছে...' : 'Loading homepage layout...'}</p>
        </div>
      ) : sections.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs space-y-3">
          <Layout className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">{language === 'bn' ? 'কোনো সেকশন পাওয়া যায়নি' : 'No sections found'}</p>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
          >
            {language === 'bn' ? 'ডিফল্ট সেকশনসমূহ লোড করুন' : 'Load Default Sections'}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-100 overflow-hidden">
          {sections.map((sec, index) => (
            <div
              key={sec.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                sec.isEnabled ? 'hover:bg-slate-50/80' : 'bg-slate-50/50 opacity-70'
              }`}
            >
              {/* Left Info */}
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="flex flex-col items-center justify-center shrink-0">
                  <span className="w-7 h-7 rounded-xl bg-slate-100 text-slate-700 font-mono text-xs font-black flex items-center justify-center shadow-2xs">
                    {index + 1}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-100 shrink-0">
                  {getSectionIcon(sec.sectionType)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-bold text-slate-900">
                      {sec.titleBangla || sec.titleEnglish || getSectionTypeName(sec.sectionType)}
                    </h2>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {sec.sectionType}
                    </span>
                    {!sec.isEnabled && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700">
                        {language === 'bn' ? 'লুকানো' : 'Disabled'}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-1">
                    {sec.subtitleBangla || sec.subtitleEnglish || sec.contentBangla || sec.contentEnglish || getSectionTypeName(sec.sectionType)}
                  </p>

                  {(sec.buttonTextBangla || sec.buttonTextEnglish) && (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                      <span className="font-semibold">Button:</span>
                      <span>{sec.buttonTextBangla || sec.buttonTextEnglish}</span>
                      <span className="text-slate-400 font-mono">({sec.buttonUrl || '/'})</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Controls */}
              <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                {/* Reorder Buttons */}
                {canEdit && (
                  <div className="flex items-center bg-slate-100 rounded-xl p-0.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMove(index, 'up')}
                      className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 rounded-lg hover:bg-white transition-all cursor-pointer"
                      title="Move Up"
                    >
                      <MoveUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === sections.length - 1}
                      onClick={() => handleMove(index, 'down')}
                      className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 rounded-lg hover:bg-white transition-all cursor-pointer"
                      title="Move Down"
                    >
                      <MoveDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Edit Button */}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(sec)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    title="Edit Section Content & Settings"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'সম্পাদনা' : 'Edit'}</span>
                  </button>
                )}

                {/* Enable/Disable Toggle */}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => handleToggle(sec.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      sec.isEnabled
                        ? 'bg-emerald-600 text-white shadow-2xs hover:bg-emerald-500'
                        : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                    }`}
                  >
                    {sec.isEnabled ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'সক্রিয়' : 'Active'}</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'বন্ধ' : 'Off'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Section Modal */}
      {editingSection && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 space-y-5 text-xs animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                  {getSectionIcon(editingSection.sectionType)}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {getSectionTypeName(editingSection.sectionType)}
                  </h2>
                  <p className="text-[11px] text-slate-500 font-mono">ID: {editingSection.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingSection(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditModal} className="space-y-4">
              {/* Section Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'সেকশন শিরোনাম (বাংলা)' : 'Section Title (Bangla)'}
                  </label>
                  <input
                    type="text"
                    value={editForm.titleBangla || ''}
                    onChange={(e) => setEditForm({ ...editForm, titleBangla: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    placeholder="যেমন: আমাদের প্রতিষ্ঠান সম্পর্কে"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'সেকশন শিরোনাম (English)' : 'Section Title (English)'}
                  </label>
                  <input
                    type="text"
                    value={editForm.titleEnglish || ''}
                    onChange={(e) => setEditForm({ ...editForm, titleEnglish: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    placeholder="e.g. About Our Institution"
                  />
                </div>
              </div>

              {/* Subtitles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'সাবটাইটেল / সারসংক্ষেপ (বাংলা)' : 'Subtitle / Tagline (Bangla)'}
                  </label>
                  <input
                    type="text"
                    value={editForm.subtitleBangla || ''}
                    onChange={(e) => setEditForm({ ...editForm, subtitleBangla: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    placeholder="সংক্ষিপ্ত ভূমিকা বা ট্যাগলাইন"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'সাবটাইটেল / সারসংক্ষেপ (English)' : 'Subtitle / Tagline (English)'}
                  </label>
                  <input
                    type="text"
                    value={editForm.subtitleEnglish || ''}
                    onChange={(e) => setEditForm({ ...editForm, subtitleEnglish: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    placeholder="Short subtitle or tagline"
                  />
                </div>
              </div>

              {/* Headmaster Specific Fields */}
              {(editingSection.sectionType === 'head_message' ||
                editingSection.sectionType === 'head_of_institution_quote') && (
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-bold text-emerald-900">
                    {language === 'bn' ? 'প্রতিষ্ঠান প্রধানের পরিচিতি তথ্য' : 'Head of Institution Details'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">প্রধানের নাম (বাংলা)</label>
                      <input
                        type="text"
                        value={editForm.authorNameBangla || ''}
                        onChange={(e) => setEditForm({ ...editForm, authorNameBangla: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        placeholder="যেমন: মোহাম্মদ রফিকুল ইসলাম"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">প্রধানের নাম (English)</label>
                      <input
                        type="text"
                        value={editForm.authorNameEnglish || ''}
                        onChange={(e) => setEditForm({ ...editForm, authorNameEnglish: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        placeholder="e.g. Md. Rafiqul Islam"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">পদবি (বাংলা)</label>
                      <input
                        type="text"
                        value={editForm.authorDesignationBangla || ''}
                        onChange={(e) => setEditForm({ ...editForm, authorDesignationBangla: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        placeholder="প্রধান শিক্ষক / অধ্যক্ষ"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">পদবি (English)</label>
                      <input
                        type="text"
                        value={editForm.authorDesignationEnglish || ''}
                        onChange={(e) => setEditForm({ ...editForm, authorDesignationEnglish: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        placeholder="Headmaster / Principal"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Main Content / Narrative / Message */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'মূল বিবরণ / বার্তা (বাংলা)' : 'Main Content / Message (Bangla)'}
                </label>
                <textarea
                  rows={3}
                  value={editForm.contentBangla || ''}
                  onChange={(e) => setEditForm({ ...editForm, contentBangla: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  placeholder="সেকশনের বিস্তারিত বিবরণ বা উদ্ধৃতি..."
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'মূল বিবরণ / বার্তা (English)' : 'Main Content / Message (English)'}
                </label>
                <textarea
                  rows={3}
                  value={editForm.contentEnglish || ''}
                  onChange={(e) => setEditForm({ ...editForm, contentEnglish: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  placeholder="Detailed description or message..."
                />
              </div>

              {/* Image / Photo URL Configuration */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'ছবি / ব্যানার / পোর্ট্রেট URL' : 'Image / Banner / Portrait URL'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={editForm.imageUrl || ''}
                    onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
                    placeholder="https://images.unsplash.com/..."
                  />
                  {editForm.imageUrl && (
                    <div className="w-10 h-9 rounded-lg border border-slate-200 overflow-hidden shrink-0">
                      <img
                        src={editForm.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Primary Button */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-3">
                <h3 className="text-xs font-bold text-slate-800">
                  {language === 'bn' ? 'প্রধান বাটন কনফিগারেশন' : 'Primary Button Configuration'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">বাটন টেক্সট (বাংলা)</label>
                    <input
                      type="text"
                      value={editForm.buttonTextBangla || ''}
                      onChange={(e) => setEditForm({ ...editForm, buttonTextBangla: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                      placeholder="যেমন: বিস্তারিত পড়ুন"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">বাটন টেক্সট (English)</label>
                    <input
                      type="text"
                      value={editForm.buttonTextEnglish || ''}
                      onChange={(e) => setEditForm({ ...editForm, buttonTextEnglish: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                      placeholder="e.g. Learn More"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">গন্তব্য লিংক (URL / Path)</label>
                    <input
                      type="text"
                      value={editForm.buttonUrl || ''}
                      onChange={(e) => setEditForm({ ...editForm, buttonUrl: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                      placeholder="/about or /notices"
                    />
                  </div>
                </div>
              </div>

              {/* Secondary Button for Hero */}
              {(editingSection.sectionType === 'hero' || editingSection.sectionType === 'hero_slider') && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-3">
                  <h3 className="text-xs font-bold text-slate-800">
                    {language === 'bn' ? 'দ্বিতীয় বাটন কনফিগারেশন' : 'Secondary Button Configuration'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">বাটন টেক্সট (বাংলা)</label>
                      <input
                        type="text"
                        value={editForm.secondaryButtonTextBangla || ''}
                        onChange={(e) => setEditForm({ ...editForm, secondaryButtonTextBangla: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                        placeholder="যেমন: নোটিশ বোর্ড"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">বাটন টেক্সট (English)</label>
                      <input
                        type="text"
                        value={editForm.secondaryButtonTextEnglish || ''}
                        onChange={(e) => setEditForm({ ...editForm, secondaryButtonTextEnglish: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                        placeholder="e.g. Notice Board"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">গন্তব্য লিংক (URL / Path)</label>
                      <input
                        type="text"
                        value={editForm.secondaryButtonUrl || ''}
                        onChange={(e) => setEditForm({ ...editForm, secondaryButtonUrl: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                        placeholder="/notices"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  {language === 'bn' ? 'আপডেট প্রয়োগ করুন' : 'Apply Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
