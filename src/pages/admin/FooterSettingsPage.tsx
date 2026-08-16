/**
 * SoftDows EduWeb - Footer Settings CMS
 * Configures public footer layout, contact columns, quick links, emergency hotlines, and copyright text.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import {
  Layout,
  Save,
  CheckCircle,
  AlertCircle,
  Eye,
  MapPin,
  Phone,
  Mail,
  School,
  ExternalLink,
  Facebook,
  Youtube,
  Twitter,
  ChevronRight,
  Shield,
  HelpCircle,
  Globe,
} from 'lucide-react';

export const FooterSettingsPage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();
  const { can } = useAuth();

  const [contactAddressBn, setContactAddressBn] = useState(institution.contact?.addressBangla || '');
  const [contactAddressEn, setContactAddressEn] = useState(institution.contact?.addressEnglish || '');
  const [phonePrimary, setPhonePrimary] = useState(institution.contact?.phonePrimary || '');
  const [phoneSecondary, setPhoneSecondary] = useState(institution.contact?.phoneSecondary || '');
  const [email, setEmail] = useState(institution.contact?.email || '');
  const [emergencyHotline, setEmergencyHotline] = useState(institution.contact?.emergencyHotline || '333 / 999');
  
  // Footer style
  const [footerStyle, setFooterStyle] = useState(institution.theme?.footerStyle || 'four-column');

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setIsSaving(true);
      setErrorMessage(null);

      await updateSettings({
        contact: {
          ...institution.contact,
          addressBangla: contactAddressBn,
          addressEnglish: contactAddressEn,
          phonePrimary: phonePrimary,
          phoneSecondary: phoneSecondary,
          email: email,
          emergencyHotline: emergencyHotline,
        },
        theme: {
          ...institution.theme,
          footerStyle: footerStyle,
        },
      });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving footer settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl pb-12">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-slate-900 rounded-xl text-white shadow-xs">
              <Layout className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              {language === 'bn' ? 'ফুটার সেটিংস' : 'Footer Settings'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'ওয়েবসাইটের ফুটার লেআউট, যোগাযোগ তথ্য, কুইক লিংক এবং কপিরাইট পরিচালনা করুন।'
              : 'Manage public website footer columns, contact details, and copyright branding.'}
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
            <span>{isSaving ? (language === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : savedSuccess ? (language === 'bn' ? 'সংরক্ষিত!' : 'Saved!') : (language === 'bn' ? 'সংরক্ষণ করুন' : 'Save Changes')}</span>
          </button>
        )}
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{language === 'bn' ? 'ফুটার সেটিংস সফলভাবে সংরক্ষিত হয়েছে।' : 'Footer settings successfully saved.'}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-2.5 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Live Preview Card */}
      <div className="bg-slate-900 text-slate-300 p-6 rounded-2xl border border-slate-800 shadow-md space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {language === 'bn' ? 'লাইভ ফুটার প্রিভিউ (Public Preview)' : 'Live Footer Preview'}
            </span>
          </div>
          <span className="text-[10px] text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2 py-0.5 rounded-full font-mono">
            {footerStyle === 'four-column' ? '4-Column Standard' : '3-Column Accent'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs pt-2 border-t-2 border-emerald-500">
          {/* Col 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-emerald-800 flex items-center justify-center text-white font-bold">
                {institution.nameEnglish ? institution.nameEnglish.charAt(0) : 'S'}
              </div>
              <div>
                <p className="font-bold text-white text-xs">{language === 'bn' ? institution.nameBangla : institution.nameEnglish}</p>
                <p className="text-[10px] text-emerald-400 font-mono">EIIN: {institution.eiin || '123456'}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 italic">
              {language === 'bn' ? (institution.taglineBangla || 'জ্ঞানই আলো') : (institution.taglineEnglish || 'Knowledge is Power')}
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-1.5">
            <p className="font-bold text-white uppercase text-[11px] border-l-2 border-emerald-500 pl-1.5">
              {language === 'bn' ? 'প্রয়োজনীয় লিংক' : 'Quick Links'}
            </p>
            <p className="text-slate-400 text-[11px]">নোটিশ বোর্ড • ভর্তি নির্দেশিকা • ফলাফল • শিক্ষক পরিচিতি</p>
          </div>

          {/* Col 3 */}
          <div className="space-y-1.5">
            <p className="font-bold text-white uppercase text-[11px] border-l-2 border-emerald-500 pl-1.5">
              {language === 'bn' ? 'সরকারি পোর্টাল' : 'Govt Portals'}
            </p>
            <p className="text-slate-400 text-[11px]">শিক্ষা মন্ত্রণালয় • মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর • শিক্ষাবোর্ড</p>
          </div>

          {/* Col 4 */}
          <div className="space-y-1.5">
            <p className="font-bold text-white uppercase text-[11px] border-l-2 border-emerald-500 pl-1.5">
              {language === 'bn' ? 'যোগাযোগ' : 'Contact Us'}
            </p>
            <p className="text-slate-300 text-[11px] flex items-center gap-1">
              <Phone className="w-3 h-3 text-emerald-400" /> {phonePrimary || '০১৭০০-০০০০০০'}
            </p>
            <p className="text-slate-300 text-[11px] flex items-center gap-1">
              <Mail className="w-3 h-3 text-emerald-400" /> {email || 'info@school.edu.bd'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Info in Footer */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Phone className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'bn' ? 'ফুটার যোগাযোগ তথ্য' : 'Footer Contact Information'}
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                {language === 'bn' ? 'প্রাতিষ্ঠানিক ঠিকানা (বাংলা)' : 'Address (Bangla)'}
              </label>
              <textarea
                rows={2}
                value={contactAddressBn}
                onChange={(e) => setContactAddressBn(e.target.value)}
                placeholder="যেমন: ডাকঘর: ধানমন্ডি, থানা: ধানমন্ডি, জেলা: ঢাকা"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                {language === 'bn' ? 'প্রাতিষ্ঠানিক ঠিকানা (English)' : 'Address (English)'}
              </label>
              <textarea
                rows={2}
                value={contactAddressEn}
                onChange={(e) => setContactAddressEn(e.target.value)}
                placeholder="e.g. Dhanmondi, Dhaka-1209, Bangladesh"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  {language === 'bn' ? 'প্রধান ফোন নম্বর' : 'Primary Phone'}
                </label>
                <input
                  type="text"
                  value={phonePrimary}
                  onChange={(e) => setPhonePrimary(e.target.value)}
                  placeholder="01700-000000"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  {language === 'bn' ? 'অফিসিয়াল ইমেইল' : 'Official Email'}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="info@institution.edu.bd"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                {language === 'bn' ? 'জরুরি হেল্পলাইন নম্বর' : 'Emergency Hotline'}
              </label>
              <input
                type="text"
                value={emergencyHotline}
                onChange={(e) => setEmergencyHotline(e.target.value)}
                placeholder="333 / 999"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* Footer Style & Columns */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Layout className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'bn' ? 'ফুটার কলাম ও লেআউট' : 'Footer Columns & Layout'}
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-2">
                {language === 'bn' ? 'ফুটার স্টাইল নির্বাচন' : 'Footer Layout Style'}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFooterStyle('four-column')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    footerStyle === 'four-column'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20 font-bold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold">{language === 'bn' ? '৪-কলাম স্ট্যান্ডার্ড' : '4-Column Standard'}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{language === 'bn' ? 'পরিচিতি, লিংক, পোর্টাল ও যোগাযোগ' : 'Profile, Links, Portals & Contact'}</p>
                </button>

                <button
                  type="button"
                  onClick={() => setFooterStyle('three-column-accent')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    footerStyle === 'three-column-accent'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20 font-bold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold">{language === 'bn' ? '৩-কলাম এক্সেন্ট' : '3-Column Accent'}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{language === 'bn' ? 'সংক্ষিপ্ত ও মার্জিত লেআউট' : 'Compact & Minimalist Accent'}</p>
                </button>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-slate-600">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>{language === 'bn' ? 'সোস্যাল ও কপিরাইট ইন্টিগ্রেশন' : 'Social & Copyright Notice'}</span>
              </div>
              <p className="text-[11px]">
                {language === 'bn'
                  ? 'ফেসবুক, ইউটিউব, টুইটার লিংকসমূহ হেডার সেটিংস ও প্রতিষ্ঠান পরিচিতি থেকে স্বয়ংক্রিয়ভাবে ফুটারে রিয়েল-টাইমে লোড হবে।'
                  : 'Social links are seamlessly synced with institutional profile and header configuration.'}
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
