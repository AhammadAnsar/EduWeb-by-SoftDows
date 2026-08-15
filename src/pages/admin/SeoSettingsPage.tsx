/**
 * SoftDows EduWeb - SEO & Social Sharing Settings CMS
 * Configure search engine meta tags, OpenGraph previews, keywords, and analytics IDs.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { Globe, Search, Save, CheckCircle, Share2 } from 'lucide-react';

export const SeoSettingsPage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();

  const [metaTitle, setMetaTitle] = useState(
    `${institution.nameBangla} | EIIN: ${institution.eiin} - অফিশিয়াল ওয়েব পোর্টাল`
  );
  const [metaDescription, setMetaDescription] = useState(
    `${institution.nameBangla} এর অফিশিয়াল ওয়েবসাইট। নোটিশ বোর্ড, ভর্তি তথ্য, শিক্ষক তালিকা, ফলাফল ও প্রাতিষ্ঠানিক সকল তথ্য।`
  );
  const [metaKeywords, setMetaKeywords] = useState('school, college, education board, dhaka, bangladesh, admission, result');
  const [ogImageUrl, setOgImageUrl] = useState(institution.logoUrl || '');
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState('G-XXXXXXXXXX');

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <Search className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'এসইও ও মেটাট্যাগ কনফিগারেশন' : 'SEO & Social Meta Configuration'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'গুগল সার্চ ইঞ্জিন অপ্টিমাইজেশন (SEO), সোশ্যাল মিডিয়া প্রিভিউ এবং অ্যানালিটিক্স কোড কনফিগার করুন।'
              : 'Configure search engine title, description, keywords, Open Graph previews, and tracking.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{savedSuccess ? 'সংরক্ষিত!' : t('save')}</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            {language === 'bn' ? 'মেটা শিরোনাম (Meta Title)' : 'Meta Title Tag'} *
          </label>
          <input
            type="text"
            required
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            {language === 'bn' ? 'মেটা বর্ণনা (Meta Description)' : 'Meta Description'} *
          </label>
          <textarea
            rows={3}
            required
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            {language === 'bn' ? 'কীওয়ার্ডস (কমা দিয়ে আলাদা করুন)' : 'Meta Keywords (Comma separated)'}
          </label>
          <input
            type="text"
            value={metaKeywords}
            onChange={(e) => setMetaKeywords(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Social Preview (OG Image URL)</label>
            <input
              type="url"
              value={ogImageUrl}
              onChange={(e) => setOgImageUrl(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Google Analytics Measurement ID</label>
            <input
              type="text"
              value={googleAnalyticsId}
              onChange={(e) => setGoogleAnalyticsId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
