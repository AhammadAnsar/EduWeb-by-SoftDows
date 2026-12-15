import React, { useState, useEffect } from 'react';
import { useSchool, PAGE_METADATA } from '../../context/SchoolContext';
import { SeoSettings, PageRoute } from '../../types/school';
import { CMS_SAVE_EVENT, CmsSaveEventDetail } from '../../utils/cmsSaveBridge';
import { Search, Save, Check, FileCode2, ExternalLink } from 'lucide-react';

export const SeoSettingsManager: React.FC = () => {
  const { data, updateSeo, navigateTo } = useSchool();
  const [seo, setSeo] = useState<SeoSettings>(data.seo);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSeo(data.seo);
  }, [data.seo]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSeo(seo);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  useEffect(() => {
    const onGlobalSave = (ev: Event) => {
      const custom = ev as CustomEvent<CmsSaveEventDetail>;
      if (custom.detail) custom.detail.handled = true;
      updateSeo(seo);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    };
    window.addEventListener(CMS_SAVE_EVENT, onGlobalSave);
    return () => window.removeEventListener(CMS_SAVE_EVENT, onGlobalSave);
  }, [seo, updateSeo]);

  const crawlableRoutes: PageRoute[] = [
    '/',
    '/about/',
    '/notices/',
    '/charter/',
    '/teachers/',
    '/committee/',
    '/students/',
    '/academics/',
    '/meritorious/',
    '/online-school/',
    '/admission/',
    '/fees/',
    '/facilities/',
    '/gallery/',
    '/contact/'
  ];

  const fallbackOrigin =
    data.profile.website ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://yourschool.edu.bd');
  const baseUrl = (seo.canonicalUrl || fallbackOrigin).replace(/\/$/, '');

  return (
    <form onSubmit={handleSave} className="space-y-6 text-xs text-slate-700">
      {/* 1. Primary Domain & Meta Settings */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <Search className="w-4 h-4 text-[#005A43]" />
          <h4>মাল্টি-পেজ গুগল ও সার্চ ইঞ্জিন অপটিমাইজেশন (SEO) ও ক্রলিং কনফিগারেশন</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">মূল ডোমেইন / ক্যানোনিকাল ইউআরএল (Canonical Domain) *</label>
            <input
              type="text"
              required
              value={seo.canonicalUrl}
              onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
              placeholder="https://yourschool.edu.bd"
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white text-xs font-mono"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              এই ডোমেইন অনুযায়ী স্বয়ংক্রিয়ভাবে সকল পেজের ক্যানোনিকাল ট্যাগ ও <code>sitemap.xml</code> তৈরি হবে।
            </p>
          </div>
          <div>
            <label className="block font-semibold mb-1">কি-ওয়ার্ডস (Keywords - কমা দিয়ে পৃথক করুন)</label>
            <input
              type="text"
              value={seo.keywords}
              onChange={(e) => setSeo({ ...seo, keywords: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">হোম পেজ মেটা টাইটেল (Home Title Tag) *</label>
          <input
            type="text"
            required
            value={seo.metaTitle}
            onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white text-xs"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">হোম পেজ মেটা ডেসক্রিপশন (Home Meta Description) *</label>
          <textarea
            rows={2}
            required
            value={seo.metaDescription}
            onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white text-xs"
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="enableSchema"
            checked={seo.enableSchema}
            onChange={(e) => setSeo({ ...seo, enableSchema: e.target.checked })}
            className="w-4 h-4 text-emerald-600 rounded"
          />
          <label htmlFor="enableSchema" className="font-semibold text-slate-800 cursor-pointer">
            সকল পেজে স্বয়ংক্রিয় Schema.org (EducationalOrganization JSON-LD), Sitemap.xml ও Robots.txt যুক্ত রাখুন
          </label>
        </div>
      </div>

      {/* 2. Per-Page Crawlable URLs & Individual Meta Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <FileCode2 className="w-4 h-4 text-[#005A43]" />
            <h4>সার্চ ইঞ্জিন ক্রলযোগ্য পেজ ও স্ট্যাটিক ফাইল ম্যাপ</h4>
          </div>
          <span className="bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded font-mono font-bold text-[11px]">
            {crawlableRoutes.length} Crawlable Pages
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th className="py-2.5 px-3">পেজের নাম ও মেটা টাইটেল</th>
                <th className="py-2.5 px-3">পাবলিক ইউআরএল (URL)</th>
                <th className="py-2.5 px-3">স্ট্যাটিক ফাইল পাথ (ZIP)</th>
                <th className="py-2.5 px-3 text-right">প্রিভিউ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {crawlableRoutes.map((route) => {
                const m = PAGE_METADATA[route];
                const filePath = route === '/' ? '/index.html' : `${route}index.html`;
                return (
                  <tr key={route} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">{m.titleBn}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{m.descBn}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-800 font-semibold">
                      {baseUrl}
                      {route}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{filePath}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => navigateTo(route)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold cursor-pointer"
                      >
                        <span>দেখুন</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="hidden md:flex justify-end">
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md cursor-pointer"
        >
          {saved ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'সংরক্ষিত হয়েছে!' : 'এসইও সেটিংস সংরক্ষণ করুন'}</span>
        </button>
      </div>
    </form>
  );
};
