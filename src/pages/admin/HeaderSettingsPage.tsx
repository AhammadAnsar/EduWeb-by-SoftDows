/**
 * SoftDows EduWeb - Header Settings CMS
 * Sub-module under Website Settings for configuring TopBar, Main Header, Badges, CTA, Social Links, and Sticky behavior.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { HeaderConfig, InstitutionSocialLinks } from '@/src/types';
import { RouterLink } from '@/src/lib/router/Router';
import {
  Layout,
  Save,
  CheckCircle,
  AlertCircle,
  Sliders,
  Share2,
  BadgeCheck,
  MousePointerClick,
  Sparkles,
  Eye,
  Calendar,
  Sun,
  Globe,
  Shield,
  PhoneCall,
  Search,
  FileText,
  Facebook,
  Youtube,
  Twitter,
  Linkedin,
  Instagram,
  MessageCircle,
  Palette,
  Settings,
} from 'lucide-react';

export const HeaderSettingsPage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();
  const { can } = useAuth();

  const currentHeaderConfig: HeaderConfig = institution.headerConfig || {
    showTopBar: true,
    showDate: true,
    showSocialLinks: true,
    showThemeToggle: true,
    showAdminLink: true,
    showLanguageToggle: true,
    showEiinBadge: true,
    showEstdBadge: true,
    showInstituteCodeBadge: true,
    showTagline: true,
    showSearchButton: true,
    showContactHotline: true,
    showActionButton: true,
    actionButtonType: 'notices',
    actionButtonTextBangla: 'নোটিশ বোর্ড',
    actionButtonTextEnglish: 'Notice Board',
    actionButtonUrl: '/notices',
    isSticky: true,
    smartHideOnScrollDown: true,
    headerVariant: 'standard',
  };

  const currentSocialLinks: InstitutionSocialLinks = institution.socialLinks || {};

  // Form States - TopBar Controls
  const [showTopBar, setShowTopBar] = useState<boolean>(currentHeaderConfig.showTopBar !== false);
  const [showDate, setShowDate] = useState<boolean>(currentHeaderConfig.showDate !== false);
  const [showSocialLinks, setShowSocialLinks] = useState<boolean>(currentHeaderConfig.showSocialLinks !== false);
  const [showThemeToggle, setShowThemeToggle] = useState<boolean>(currentHeaderConfig.showThemeToggle !== false);
  const [showAdminLink, setShowAdminLink] = useState<boolean>(currentHeaderConfig.showAdminLink !== false);
  const [showLanguageToggle, setShowLanguageToggle] = useState<boolean>(currentHeaderConfig.showLanguageToggle !== false);

  // Form States - Main Header Badges & Branding
  const [showEiinBadge, setShowEiinBadge] = useState<boolean>(currentHeaderConfig.showEiinBadge !== false);
  const [showEstdBadge, setShowEstdBadge] = useState<boolean>(currentHeaderConfig.showEstdBadge !== false);
  const [showInstituteCodeBadge, setShowInstituteCodeBadge] = useState<boolean>(currentHeaderConfig.showInstituteCodeBadge !== false);
  const [showTagline, setShowTagline] = useState<boolean>(currentHeaderConfig.showTagline !== false);
  const [showSearchButton, setShowSearchButton] = useState<boolean>(currentHeaderConfig.showSearchButton !== false);
  const [showContactHotline, setShowContactHotline] = useState<boolean>(currentHeaderConfig.showContactHotline !== false);

  // Form States - Action CTA Button
  const [showActionButton, setShowActionButton] = useState<boolean>(currentHeaderConfig.showActionButton !== false);
  const [actionButtonType, setActionButtonType] = useState<HeaderConfig['actionButtonType']>(currentHeaderConfig.actionButtonType || 'notices');
  const [actionButtonTextBangla, setActionButtonTextBangla] = useState<string>(currentHeaderConfig.actionButtonTextBangla || 'নোটিশ বোর্ড');
  const [actionButtonTextEnglish, setActionButtonTextEnglish] = useState<string>(currentHeaderConfig.actionButtonTextEnglish || 'Notice Board');
  const [actionButtonUrl, setActionButtonUrl] = useState<string>(currentHeaderConfig.actionButtonUrl || '/notices');

  // Form States - Sticky & Scroll Behavior
  const [isSticky, setIsSticky] = useState<boolean>(currentHeaderConfig.isSticky !== false);
  const [smartHideOnScrollDown, setSmartHideOnScrollDown] = useState<boolean>(currentHeaderConfig.smartHideOnScrollDown !== false);

  // Form States - Social Links
  const [facebook, setFacebook] = useState<string>(currentSocialLinks.facebook || '');
  const [youtube, setYoutube] = useState<string>(currentSocialLinks.youtube || '');
  const [twitter, setTwitter] = useState<string>(currentSocialLinks.twitter || '');
  const [linkedin, setLinkedin] = useState<string>(currentSocialLinks.linkedin || '');
  const [instagram, setInstagram] = useState<string>(currentSocialLinks.instagram || '');
  const [whatsapp, setWhatsapp] = useState<string>(currentSocialLinks.whatsapp || '');

  // UI States
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Handle Preset Button Type selection
  const handleButtonTypeChange = (type: HeaderConfig['actionButtonType']) => {
    setActionButtonType(type);
    if (type === 'notices') {
      setActionButtonTextBangla('নোটিশ বোর্ড');
      setActionButtonTextEnglish('Notice Board');
      setActionButtonUrl('/notices');
    } else if (type === 'admission') {
      setActionButtonTextBangla('অনলাইন ভর্তি');
      setActionButtonTextEnglish('Online Admission');
      setActionButtonUrl('/academic/admission');
    } else if (type === 'portal') {
      setActionButtonTextBangla('রেজাল্ট পোর্টাল');
      setActionButtonTextEnglish('Result Portal');
      setActionButtonUrl('/results');
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!can('settings.update')) return;

    try {
      setIsSaving(true);
      setErrorMessage(null);

      const updatedHeaderConfig: HeaderConfig = {
        showTopBar,
        showDate,
        showSocialLinks,
        showThemeToggle,
        showAdminLink,
        showLanguageToggle,
        showEiinBadge,
        showEstdBadge,
        showInstituteCodeBadge,
        showTagline,
        showSearchButton,
        showContactHotline,
        showActionButton,
        actionButtonType,
        actionButtonTextBangla: actionButtonTextBangla.trim(),
        actionButtonTextEnglish: actionButtonTextEnglish.trim(),
        actionButtonUrl: actionButtonUrl.trim() || '/notices',
        isSticky,
        smartHideOnScrollDown,
        headerVariant: 'standard',
      };

      const updatedSocialLinks: InstitutionSocialLinks = {
        facebook: facebook.trim(),
        youtube: youtube.trim(),
        twitter: twitter.trim(),
        linkedin: linkedin.trim(),
        instagram: instagram.trim(),
        whatsapp: whatsapp.trim(),
      };

      await updateSettings({
        headerConfig: updatedHeaderConfig,
        socialLinks: updatedSocialLinks,
      });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save header settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Layout className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'হেডার সেটিংস ও কাস্টমাইজেশন' : 'Header Settings & Controls'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'টপবার (তারিখ, সোস্যাল আইকন, থিম, এডমিন, ভাষা), মূল হেডার ও স্টিকি স্ক্রল আচরণ পরিচালনা করুন।'
              : 'Configure TopBar components, institution badges, quick action CTA, social media URLs, and sticky behavior.'}
          </p>
        </div>

        {can('settings.update') && (
          <button
            id="btn-save-header-settings"
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md cursor-pointer transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? (language === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : savedSuccess ? (language === 'bn' ? 'সংরক্ষিত!' : 'Saved!') : t('save')}</span>
          </button>
        )}
      </div>

      {/* Website Settings Sub-Modules Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold">
        <RouterLink
          to="/admin/settings/general"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>{language === 'bn' ? 'সাধারণ সেটিংস' : 'General'}</span>
        </RouterLink>
        <RouterLink
          to="/admin/settings/header"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white shadow-xs"
        >
          <Layout className="w-3.5 h-3.5 text-emerald-400" />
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
          <span>{language === 'bn' ? 'হেডার সেটিংস সফলভাবে সংরক্ষিত হয়েছে এবং ওয়েবসাইটে কার্যকর হয়েছে।' : 'Header settings successfully saved and applied.'}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-2.5 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Live Preview Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
            <Eye className="w-4 h-4 text-emerald-600" />
            <span>{language === 'bn' ? 'হেডারের লাইভ প্রিভিউ (Desktop View Preview)' : 'Live Header Preview'}</span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            {language === 'bn' ? 'নিচের ফর্ম পরিবর্তনের সাথে সাথে পরিবর্তিত হবে' : 'Updates dynamically'}
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-inner text-xs bg-slate-50">
          {/* TopBar Preview */}
          {showTopBar ? (
            <div className="bg-slate-900 text-slate-300 px-4 py-2 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                {showDate && (
                  <span className="flex items-center gap-1.5 bg-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-300">
                    <Calendar className="w-3 h-3 text-emerald-400" />
                    <span>{language === 'bn' ? 'শনিবার, ১৫ আগস্ট ২০২৬' : 'Saturday, August 15, 2026'}</span>
                  </span>
                )}
              </div>

              {showSocialLinks && (
                <div className="flex items-center gap-1.5">
                  {facebook && <Facebook className="w-3.5 h-3.5 text-[#1877F2]" />}
                  {youtube && <Youtube className="w-3.5 h-3.5 text-[#FF0000]" />}
                  {twitter && <Twitter className="w-3.5 h-3.5 text-[#1DA1F2]" />}
                  {linkedin && <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />}
                  {instagram && <Instagram className="w-3.5 h-3.5 text-[#E4405F]" />}
                  {whatsapp && <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />}
                  {!facebook && !youtube && !twitter && !linkedin && !instagram && !whatsapp && (
                    <span className="text-[10px] text-slate-500">(সোস্যাল আইকনসমূহ)</span>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2">
                {showThemeToggle && (
                  <span className="flex items-center gap-1 bg-slate-800 px-1.5 py-0.5 rounded text-[10px] text-amber-300">
                    <Sun className="w-3 h-3" />
                    <span>{language === 'bn' ? 'থিম' : 'Theme'}</span>
                  </span>
                )}
                {showAdminLink && (
                  <span className="flex items-center gap-1 bg-emerald-800 text-white px-1.5 py-0.5 rounded text-[10px]">
                    <Shield className="w-3 h-3" />
                    <span>{language === 'bn' ? 'এডমিন' : 'Admin'}</span>
                  </span>
                )}
                {showLanguageToggle && (
                  <span className="flex items-center gap-1 bg-slate-800 text-slate-200 px-1.5 py-0.5 rounded text-[10px]">
                    <Globe className="w-3 h-3 text-amber-400" />
                    <span>বাংলা / EN</span>
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-slate-200 text-slate-500 text-center py-1 text-[10px] font-mono">
              [ টপবার নিষ্ক্রিয় করা আছে ]
            </div>
          )}

          {/* Main Header Preview */}
          <div className="bg-white p-3 sm:p-4 flex items-center justify-between border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center p-1">
                {institution.logoUrl ? (
                  <img src={institution.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <Layout className="w-5 h-5 text-emerald-600" />
                )}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">{institution.nameBangla || 'প্রতিষ্ঠানের নাম'}</h3>
                {showTagline && (
                  <p className="text-[10px] text-slate-500">{institution.taglineBangla || 'প্রতিষ্ঠানের মূল স্লোগান'}</p>
                )}
                <div className="flex items-center gap-1.5 mt-1 text-[9px]">
                  {showEiinBadge && (
                    <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-mono">
                      EIIN: {institution.eiin || '123456'}
                    </span>
                  )}
                  {showEstdBadge && (
                    <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-mono">
                      স্থাপিত: {institution.estdYear || 1985}
                    </span>
                  )}
                  {showInstituteCodeBadge && (
                    <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-mono">
                      কোড: {institution.instituteCode || '4501'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {showContactHotline && (
                <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-1 rounded-lg text-[10px] font-semibold">
                  <PhoneCall className="w-3 h-3 text-emerald-600" />
                  <span>{institution.contact?.emergencyHotline || institution.contact?.phonePrimary || '333 / 999'}</span>
                </div>
              )}
              {showActionButton && (
                <div className="bg-amber-500 text-slate-950 px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  <span>{language === 'bn' ? actionButtonTextBangla : actionButtonTextEnglish}</span>
                </div>
              )}
              {showSearchButton && (
                <div className="p-1.5 bg-slate-100 rounded-lg text-slate-600 border border-slate-200">
                  <Search className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          </div>

          {/* Navigation Bar Preview */}
          <div className="bg-emerald-900 text-emerald-100 px-4 py-2 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-3">
              <span className="font-bold text-amber-300">হোম</span>
              <span>পরিচিতি</span>
              <span>একাডেমিক</span>
              <span>প্রশাসন</span>
              <span>নোটিশ</span>
              <span>ফলাফল</span>
              <span>যোগাযোগ</span>
            </div>
            <span className="text-[10px] bg-emerald-950/80 px-2 py-0.5 rounded text-amber-300 font-semibold">
              সর্বশেষ নোটিশ
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1: TopBar Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">
            {language === 'bn' ? '১. টপবার সেটিংস ও নিয়ন্ত্রণ (TopBar Elements)' : '1. TopBar Elements & Controls'}
          </h2>
        </div>

        {/* Master Toggle: Show TopBar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 bg-slate-50/70 p-3 rounded-xl">
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              {language === 'bn' ? 'টপবার সম্পূর্ণ প্রদর্শন করুন' : 'Enable TopBar'}
            </h3>
            <p className="text-slate-500 text-[11px] mt-0.5">
              {language === 'bn'
                ? 'বন্ধ করলে ওয়েবসাইটের সর্বউপরে থাকা টপবার সম্পূর্ণরূপে অদৃশ্য থাকবে।'
                : 'When turned off, the topbar will be completely hidden.'}
            </p>
          </div>
          <button
            type="button"
            disabled={!can('settings.update')}
            onClick={() => setShowTopBar(!showTopBar)}
            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
              showTopBar ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <div className={`w-4.5 h-4.5 bg-white rounded-full absolute top-0.75 transition-transform ${showTopBar ? 'left-5.5' : 'left-0.75'}`} />
          </button>
        </div>

        {showTopBar && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* Toggle: Date & Day */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
              <div>
                <h4 className="font-bold text-slate-800">{language === 'bn' ? 'তারিখ ও দিন প্রদর্শন' : 'Show Date & Day'}</h4>
                <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'টপবারের বাম পাশে লাইভ তারিখ ও বার' : 'Displays live calendar date and day'}</p>
              </div>
              <button
                type="button"
                disabled={!can('settings.update')}
                onClick={() => setShowDate(!showDate)}
                className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                  showDate ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showDate ? 'left-5' : 'left-0.75'}`} />
              </button>
            </div>

            {/* Toggle: Social Links */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
              <div>
                <h4 className="font-bold text-slate-800">{language === 'bn' ? 'সোস্যাল মিডিয়া আইকন প্রদর্শন' : 'Show Social Media Icons'}</h4>
                <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'মাঝখানে ফেসবুক, ইউটিউব ইত্যাদি আইকন' : 'Displays centered social links'}</p>
              </div>
              <button
                type="button"
                disabled={!can('settings.update')}
                onClick={() => setShowSocialLinks(!showSocialLinks)}
                className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                  showSocialLinks ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showSocialLinks ? 'left-5' : 'left-0.75'}`} />
              </button>
            </div>

            {/* Toggle: Theme Switcher */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
              <div>
                <h4 className="font-bold text-slate-800">{language === 'bn' ? 'থিম সুইচ বাটন (Dark/Light)' : 'Theme Mode Switcher'}</h4>
                <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'ভিজিটরদের জন্য ডার্ক ও লাইট মোড টগল' : 'Allows visitors to toggle dark & light mode'}</p>
              </div>
              <button
                type="button"
                disabled={!can('settings.update')}
                onClick={() => setShowThemeToggle(!showThemeToggle)}
                className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                  showThemeToggle ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showThemeToggle ? 'left-5' : 'left-0.75'}`} />
              </button>
            </div>

            {/* Toggle: Admin Link */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
              <div>
                <h4 className="font-bold text-slate-800">{language === 'bn' ? 'এডমিন প্যানেল লিঙ্ক' : 'Admin Portal Link'}</h4>
                <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'এডমিন লগইন / ড্যাশবোর্ড শর্টকাট' : 'Fast link to CMS login/dashboard'}</p>
              </div>
              <button
                type="button"
                disabled={!can('settings.update')}
                onClick={() => setShowAdminLink(!showAdminLink)}
                className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                  showAdminLink ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showAdminLink ? 'left-5' : 'left-0.75'}`} />
              </button>
            </div>

            {/* Toggle: Language Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
              <div>
                <h4 className="font-bold text-slate-800">{language === 'bn' ? 'ভাষা পরিবর্তন বাটন (বাংলা/English)' : 'Language Toggle Switch'}</h4>
                <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'বাংলা ও ইংরেজি ভাষা সুইচার বাটন' : 'Bilingual language selector'}</p>
              </div>
              <button
                type="button"
                disabled={!can('settings.update')}
                onClick={() => setShowLanguageToggle(!showLanguageToggle)}
                className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                  showLanguageToggle ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showLanguageToggle ? 'left-5' : 'left-0.75'}`} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: Social Media URLs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Share2 className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">
            {language === 'bn' ? '২. সোস্যাল মিডিয়া লিঙ্কসমূহ (Social Media Channels)' : '2. Social Media URLs'}
          </h2>
        </div>
        <p className="text-slate-500 text-[11px]">
          {language === 'bn'
            ? 'যে যে সোস্যাল নেটওয়ার্কের লিঙ্ক প্রদান করবেন কেবল সেগুলোর আইকনই টপবারে প্রদর্শিত হবে।'
            : 'Only networks with valid URLs will display on the top header.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Facebook */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Facebook className="w-3.5 h-3.5 text-[#1877F2]" />
              <span>Facebook Page / Group URL</span>
            </label>
            <input
              type="url"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              placeholder="https://facebook.com/yourschool"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* YouTube */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Youtube className="w-3.5 h-3.5 text-[#FF0000]" />
              <span>YouTube Channel URL</span>
            </label>
            <input
              type="url"
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              placeholder="https://youtube.com/@yourschool"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Twitter / X */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Twitter className="w-3.5 h-3.5 text-[#1DA1F2]" />
              <span>X (Twitter) Profile URL</span>
            </label>
            <input
              type="url"
              value={twitter}
              onChange={(e) => setTwitter(e.target.value)}
              placeholder="https://twitter.com/yourschool"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* LinkedIn */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />
              <span>LinkedIn Page URL</span>
            </label>
            <input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://linkedin.com/school/yourschool"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Instagram */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <Instagram className="w-3.5 h-3.5 text-[#E4405F]" />
              <span>Instagram Profile URL</span>
            </label>
            <input
              type="url"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="https://instagram.com/yourschool"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* WhatsApp */}
          <div>
            <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp Number / wa.me link</span>
            </label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+8801700000000 or https://wa.me/8801700000000"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: Main Header Branding & Badges */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <BadgeCheck className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">
            {language === 'bn' ? '৩. মূল হেডার ব্র্যান্ডিং ও ব্যাজ (Main Header Branding & Badges)' : '3. Main Header Branding & Badges'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* EIIN Badge */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'EIIN ব্যাজ প্রদর্শন' : 'Show EIIN Badge'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'নামের নিচে ইআইআইএন নম্বর সম্বলিত ব্যাজ' : 'Displays institution EIIN code'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update')}
              onClick={() => setShowEiinBadge(!showEiinBadge)}
              className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                showEiinBadge ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showEiinBadge ? 'left-5' : 'left-0.75'}`} />
            </button>
          </div>

          {/* Established Year Badge */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'স্থাপিত সাল ব্যাজ প্রদর্শন' : 'Show Established Year'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'প্রতিষ্ঠানের প্রতিষ্ঠা সন প্রদর্শন' : 'Displays Estd Year badge'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update')}
              onClick={() => setShowEstdBadge(!showEstdBadge)}
              className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                showEstdBadge ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showEstdBadge ? 'left-5' : 'left-0.75'}`} />
            </button>
          </div>

          {/* Institute Code Badge */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'প্রতিষ্ঠান কোড ব্যাজ প্রদর্শন' : 'Show Institute Code'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'বোর্ড / প্রতিষ্ঠান কোড প্রদর্শন' : 'Displays Institute Code badge'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update')}
              onClick={() => setShowInstituteCodeBadge(!showInstituteCodeBadge)}
              className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                showInstituteCodeBadge ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showInstituteCodeBadge ? 'left-5' : 'left-0.75'}`} />
            </button>
          </div>

          {/* Tagline */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'মূল স্লোগান / নীতিবাক্য' : 'Show Tagline / Motto'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'প্রতিষ্ঠানের নামের নিচে স্লোগান প্রদর্শন' : 'Displays motto under title'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update')}
              onClick={() => setShowTagline(!showTagline)}
              className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                showTagline ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showTagline ? 'left-5' : 'left-0.75'}`} />
            </button>
          </div>

          {/* Search Button */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'সার্চ (অনুসন্ধান) বাটন' : 'Show Search Button'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'হেডারে দ্রুত অনুসন্ধান আইকন বাটন' : 'Fast search trigger button'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update')}
              onClick={() => setShowSearchButton(!showSearchButton)}
              className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                showSearchButton ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showSearchButton ? 'left-5' : 'left-0.75'}`} />
            </button>
          </div>

          {/* Contact Helpline */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'জরুরি হেল্পলাইন / ফোন পিল' : 'Show Hotline Pill'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'ডেস্কটপ হেডারে জরুরি হেল্পলাইন ও ফোন' : 'Contact hotline pill in header'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update')}
              onClick={() => setShowContactHotline(!showContactHotline)}
              className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                showContactHotline ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.75 transition-transform ${showContactHotline ? 'left-5' : 'left-0.75'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 4: Primary Action Button (CTA) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <MousePointerClick className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">
            {language === 'bn' ? '৪. হেডারের প্রধান অ্যাকশন বাটন (Action CTA Button)' : '4. Header Primary Action CTA'}
          </h2>
        </div>

        {/* Master Toggle */}
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
          <div>
            <h3 className="font-bold text-slate-800">{language === 'bn' ? 'হেডারে অ্যাকশন বাটন প্রদর্শন করুন' : 'Enable Header Action Button'}</h3>
            <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'হেডারের ডানপাশে হাইলাইটেড গোল্ডেন বাটন' : 'Highlighted CTA button in header'}</p>
          </div>
          <button
            type="button"
            disabled={!can('settings.update')}
            onClick={() => setShowActionButton(!showActionButton)}
            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
              showActionButton ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <div className={`w-4.5 h-4.5 bg-white rounded-full absolute top-0.75 transition-transform ${showActionButton ? 'left-5.5' : 'left-0.75'}`} />
          </button>
        </div>

        {showActionButton && (
          <div className="space-y-4 pt-2">
            <div>
              <label className="block font-bold text-slate-700 mb-2">
                {language === 'bn' ? 'বাটন টাইপ প্রিসেট নির্বাচন করুন:' : 'Select Button Preset Type:'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => handleButtonTypeChange('notices')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                    actionButtonType === 'notices'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {language === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board'}
                </button>
                <button
                  type="button"
                  onClick={() => handleButtonTypeChange('admission')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                    actionButtonType === 'admission'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {language === 'bn' ? 'অনলাইন ভর্তি' : 'Online Admission'}
                </button>
                <button
                  type="button"
                  onClick={() => handleButtonTypeChange('portal')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                    actionButtonType === 'portal'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {language === 'bn' ? 'রেজাল্ট পোর্টাল' : 'Result Portal'}
                </button>
                <button
                  type="button"
                  onClick={() => handleButtonTypeChange('custom')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                    actionButtonType === 'custom'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {language === 'bn' ? 'কাস্টম লিংক' : 'Custom URL'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'বাটন টেক্সট (বাংলা)' : 'Button Text (Bangla)'}
                </label>
                <input
                  type="text"
                  value={actionButtonTextBangla}
                  onChange={(e) => setActionButtonTextBangla(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'বাটন টেক্সট (English)' : 'Button Text (English)'}
                </label>
                <input
                  type="text"
                  value={actionButtonTextEnglish}
                  onChange={(e) => setActionButtonTextEnglish(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'টার্গেট লিংক / URL' : 'Target URL / Path'}
                </label>
                <input
                  type="text"
                  value={actionButtonUrl}
                  onChange={(e) => setActionButtonUrl(e.target.value)}
                  placeholder="/notices or https://..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 5: Sticky & Smart Scroll Behavior */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">
            {language === 'bn' ? '৫. স্ক্রলিং ও স্টিকি আচরণ (Sticky & Scroll Dynamics)' : '5. Sticky & Scroll Dynamics'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Sticky Header Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'স্টিকি হেডার সক্রিয় রাখুন' : 'Enable Sticky Header'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'স্ক্রল করার সময় হেডার স্ক্রিনের শীর্ষে অবস্থান করবে' : 'Keeps header fixed on top'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update')}
              onClick={() => setIsSticky(!isSticky)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                isSticky ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4.5 h-4.5 bg-white rounded-full absolute top-0.75 transition-transform ${isSticky ? 'left-5.5' : 'left-0.75'}`} />
            </button>
          </div>

          {/* Smart Hide on Scroll Down */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <h4 className="font-bold text-slate-800">{language === 'bn' ? 'স্মার্ট অটো-হাইড (Down Scrolling)' : 'Smart Scroll-Aware Reveal'}</h4>
              <p className="text-slate-500 text-[11px]">{language === 'bn' ? 'নিচে স্ক্রল করলে হেডার অদৃশ্য হবে এবং উপরে স্ক্রল করলে দৃশ্যমান হবে' : 'Hides on down-scroll, reveals on up-scroll'}</p>
            </div>
            <button
              type="button"
              disabled={!can('settings.update') || !isSticky}
              onClick={() => setSmartHideOnScrollDown(!smartHideOnScrollDown)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-50 ${
                smartHideOnScrollDown && isSticky ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4.5 h-4.5 bg-white rounded-full absolute top-0.75 transition-transform ${smartHideOnScrollDown && isSticky ? 'left-5.5' : 'left-0.75'}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
