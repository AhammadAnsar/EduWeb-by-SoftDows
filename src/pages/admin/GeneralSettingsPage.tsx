/**
 * SoftDows EduWeb - General Portal Settings CMS
 * Controls global features, online admission status, notice popups, and portal flags.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { Settings, Save, CheckCircle, AlertCircle, Layout, Palette, Search } from 'lucide-react';
import { RouterLink } from '@/src/lib/router/Router';

export const GeneralSettingsPage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();
  const { can } = useAuth();

  const [admissionOpen, setAdmissionOpen] = useState(institution.features?.enableOnlineAdmission ?? true);
  const [showNoticePopup, setShowNoticePopup] = useState(institution.features?.enableNoticePopup ?? false);
  const [enableResultPortal, setEnableResultPortal] = useState(institution.features?.enableResultPortal ?? true);
  const [maintenanceMode, setMaintenanceMode] = useState(institution.features?.maintenanceMode ?? false);
  const [defaultLanguage, setDefaultLanguage] = useState<'bn' | 'en'>(institution.activeLanguageDefault || 'bn');
  const [notificationEmail, setNotificationEmail] = useState(institution.contact?.email || 'principal@school.edu.bd');

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!can('settings.update')) return;

    try {
      setIsSaving(true);
      setErrorMessage(null);
      await updateSettings({
        activeLanguageDefault: defaultLanguage,
        features: {
          ...institution.features,
          enableOnlineAdmission: admissionOpen,
          enableNoticePopup: showNoticePopup,
          enableResultPortal: enableResultPortal,
          maintenanceMode: maintenanceMode,
        },
        contact: {
          ...institution.contact,
          email: notificationEmail.trim(),
        },
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update settings in Firebase.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800">
              <Settings className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'সাধারণ সেটিংস ও ফিচার কন্ট্রোল' : 'General Portal Settings'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'অনলাইন ভর্তি কার্যক্রম, নোটিশ পপআপ, এবং সিস্টেমের মৌলিক সেটিংস কনফিগার করুন।'
              : 'Configure admission status, emergency alert modals, and system preferences.'}
          </p>
        </div>

        {can('settings.update') && (
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md cursor-pointer transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : savedSuccess ? 'সংরক্ষিত!' : t('save')}</span>
          </button>
        )}
      </div>

      {/* Website Settings Sub-Modules Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold">
        <RouterLink
          to="/admin/settings/general"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white shadow-xs"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>{language === 'bn' ? 'সাধারণ সেটিংস' : 'General Settings'}</span>
        </RouterLink>
        <RouterLink
          to="/admin/settings/header"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
        >
          <Layout className="w-3.5 h-3.5 text-emerald-600" />
          <span>{language === 'bn' ? 'হেডার সেটিংস' : 'Header Settings'}</span>
        </RouterLink>
        <RouterLink
          to="/admin/settings/footer"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
        >
          <Layout className="w-3.5 h-3.5 text-sky-600" />
          <span>{language === 'bn' ? 'ফুটার সেটিংস' : 'Footer Settings'}</span>
        </RouterLink>
        <RouterLink
          to="/admin/settings/theme"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
        >
          <Palette className="w-3.5 h-3.5 text-purple-600" />
          <span>{language === 'bn' ? 'থিম, কালার ও ফন্ট' : 'Theme & Fonts'}</span>
        </RouterLink>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{language === 'bn' ? 'সেটিংস সফলভাবে সংরক্ষিত হয়েছে।' : 'Portal settings successfully saved.'}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-2.5 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6 text-xs">
        {/* Toggle 1: Online Admission */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'bn' ? 'অনলাইন ভর্তি পোর্টাল সক্রিয় রাখুন' : 'Enable Online Admission Portal'}
            </h2>
            <p className="text-slate-500 text-[11px] mt-0.5">
              {language === 'bn'
                ? 'সক্রিয় থাকলে শিক্ষার্থীরা অনলাইনে ভর্তির আবেদন ফরম পূরণ করতে পারবে।'
                : 'Allows prospective students to submit admission applications directly online.'}
            </p>
          </div>
          <button
            type="button"
            disabled={!can('settings.update')}
            onClick={() => setAdmissionOpen(!admissionOpen)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
              admissionOpen ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                admissionOpen ? 'left-6.5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Toggle 2: Notice Popup Alert */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'bn' ? 'জরুরি নোটিশ পপআপ প্রদর্শন' : 'Show Emergency Notice Popup'}
            </h2>
            <p className="text-slate-500 text-[11px] mt-0.5">
              {language === 'bn'
                ? 'প্রথমবার ভিজিট করলে জরুরি নোটিশ বা বিজ্ঞপ্তি স্ক্রিনে মোডাল আকারে প্রদর্শিত হবে।'
                : 'Displays an alert modal for top pinned notices when visitors enter the site.'}
            </p>
          </div>
          <button
            type="button"
            disabled={!can('settings.update')}
            onClick={() => setShowNoticePopup(!showNoticePopup)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
              showNoticePopup ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                showNoticePopup ? 'left-6.5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Toggle 3: Result Portal */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'bn' ? 'অনলাইন ফলাফল সার্চ পোর্টাল' : 'Online Exam Result Search Portal'}
            </h2>
            <p className="text-slate-500 text-[11px] mt-0.5">
              {language === 'bn'
                ? 'শিক্ষার্থী ও অভিভাবকরা রোল নম্বর দিয়ে পরীক্ষার ফলাফল দেখতে পারবেন।'
                : 'Allows students and guardians to look up examination marks with student ID/Roll.'}
            </p>
          </div>
          <button
            type="button"
            disabled={!can('settings.update')}
            onClick={() => setEnableResultPortal(!enableResultPortal)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
              enableResultPortal ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                enableResultPortal ? 'left-6.5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Form fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'bn' ? 'প্রাথমিক ডিফল্ট ভাষা' : 'Default Language'}
            </label>
            <select
              value={defaultLanguage}
              disabled={!can('settings.update')}
              onChange={(e) => setDefaultLanguage(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
            >
              <option value="bn">বাংলা (Bangla)</option>
              <option value="en">English</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'bn' ? 'অ্যাডমিন নোটিফিকেশন ইমেইল' : 'Admin Notification Email'}
            </label>
            <input
              type="email"
              disabled={!can('settings.update')}
              value={notificationEmail}
              onChange={(e) => setNotificationEmail(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
