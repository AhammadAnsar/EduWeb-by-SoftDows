/**
 * SoftDows EduWeb - Public Sitemap & XML Generator
 * Displays an accessible, categorized site hierarchy for users and provides
 * search engine compliant XML sitemap generation with priority & changefreq.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { DynamicPage } from '@/src/types';
import {
  Compass,
  FileCode,
  Check,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Calendar,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface SitemapRouteItem {
  path: string;
  titleBn: string;
  titleEn: string;
  category: string;
  priority: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export const SitemapPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();

  const [activeTab, setActiveTab] = useState<'html' | 'xml'>('html');
  const [dynamicPages, setDynamicPages] = useState<DynamicPage[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    InstitutionService.getPages()
      .then((pages) => {
        setDynamicPages(pages.filter((p) => p.status === 'published'));
      })
      .catch(() => {});
  }, []);

  const instName = localize(institution.nameBangla, institution.nameEnglish);
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://eduweb.softdows.edu.bd';

  const baseRoutes: SitemapRouteItem[] = [
    { path: '/', titleBn: 'মূল পাতা (হোম)', titleEn: 'Home Page', category: 'General', priority: '1.0', changefreq: 'daily' },
    { path: '/about', titleBn: 'প্রতিষ্ঠান পরিচিতি', titleEn: 'About Us Overview', category: 'Institutional', priority: '0.9', changefreq: 'weekly' },
    { path: '/about/history', titleBn: 'প্রতিষ্ঠানের ইতিহাস ও ঐতিহ্য', titleEn: 'History & Heritage', category: 'Institutional', priority: '0.8', changefreq: 'monthly' },
    { path: '/about/mission-vision', titleBn: 'লক্ষ্য ও উদ্দেশ্য', titleEn: 'Mission & Vision', category: 'Institutional', priority: '0.8', changefreq: 'monthly' },
    { path: '/about/facilities', titleBn: 'সুযোগ-সুবিধা ও ল্যাব', titleEn: 'Campus Facilities & Labs', category: 'Institutional', priority: '0.8', changefreq: 'monthly' },
    { path: '/about/infrastructure', titleBn: 'ক্যাম্পাস ও অবকাঠামো', titleEn: 'Infrastructure', category: 'Institutional', priority: '0.7', changefreq: 'monthly' },
    { path: '/academic', titleBn: 'একাডেমিক তথ্য ও পাঠ্যক্রম', titleEn: 'Academic Overview', category: 'Academic', priority: '0.9', changefreq: 'weekly' },
    { path: '/academic/routine', titleBn: 'ক্লাস রুটিন', titleEn: 'Class Routine', category: 'Academic', priority: '0.8', changefreq: 'weekly' },
    { path: '/academic/syllabus', titleBn: 'পাঠ্যক্রম ও সিলেবাস', titleEn: 'Syllabus', category: 'Academic', priority: '0.8', changefreq: 'monthly' },
    { path: '/academic/calendar', titleBn: 'একাডেমিক ক্যালেন্ডার', titleEn: 'Academic Calendar', category: 'Academic', priority: '0.8', changefreq: 'monthly' },
    { path: '/academic/holidays', titleBn: 'ছুটির তালিকা', titleEn: 'Holidays List', category: 'Academic', priority: '0.7', changefreq: 'monthly' },
    { path: '/administration', titleBn: 'প্রশাসনিক কাঠামো', titleEn: 'Administration Overview', category: 'Administration', priority: '0.8', changefreq: 'monthly' },
    { path: '/teachers', titleBn: 'শিক্ষকমণ্ডলী তালিকা', titleEn: 'Faculty Members / Teachers', category: 'Administration', priority: '0.8', changefreq: 'monthly' },
    { path: '/administration/staff', titleBn: 'কর্মচারীবৃন্দ', titleEn: 'Staff Members', category: 'Administration', priority: '0.7', changefreq: 'monthly' },
    { path: '/administration/committee', titleBn: 'ব্যবস্থাপনা কমিটি', titleEn: 'Managing Committee', category: 'Administration', priority: '0.7', changefreq: 'monthly' },
    { path: '/notices', titleBn: 'সর্বশেষ নোটিশ বোর্ড', titleEn: 'Public Notice Board', category: 'Content', priority: '0.9', changefreq: 'daily' },
    { path: '/results', titleBn: 'পরীক্ষার ফলাফল ও মেধা তালিকা', titleEn: 'Results & Merit Lists', category: 'Content', priority: '0.9', changefreq: 'weekly' },
    { path: '/gallery', titleBn: 'ফটোগ্যালারি ও স্মরণীয় মুহূর্ত', titleEn: 'Photo Gallery', category: 'Content', priority: '0.7', changefreq: 'weekly' },
    { path: '/downloads', titleBn: 'ডাউনলোড কর্নার ও ফরম', titleEn: 'Downloads & Forms', category: 'Content', priority: '0.8', changefreq: 'weekly' },
    { path: '/contact', titleBn: 'যোগাযোগ ও অবস্থান', titleEn: 'Contact Us & Map', category: 'Contact', priority: '0.8', changefreq: 'monthly' },
    { path: '/search', titleBn: 'তথ্য অনুসন্ধান', titleEn: 'Search Portal', category: 'Utility', priority: '0.6', changefreq: 'weekly' },
    { path: '/sitemap', titleBn: 'সাইটম্যাপ ডিরেক্টরি', titleEn: 'Sitemap Directory', category: 'Utility', priority: '0.5', changefreq: 'monthly' },
    { path: '/robots.txt', titleBn: 'রোবটস টেক্সট ফাইল', titleEn: 'Robots.txt Directives', category: 'Utility', priority: '0.4', changefreq: 'monthly' },
  ];

  // Append published dynamic CMS pages
  dynamicPages.forEach((dp) => {
    baseRoutes.push({
      path: `/pages/${dp.slug}`,
      titleBn: dp.titleBangla,
      titleEn: dp.titleEnglish,
      category: 'Dynamic CMS Pages',
      priority: '0.8',
      changefreq: 'weekly',
    });
  });

  // Group by category for HTML view
  const categories = Array.from(new Set(baseRoutes.map((r) => r.category)));

  // Generate XML string
  const today = new Date().toISOString().split('T')[0];
  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${baseRoutes
  .map(
    (r) => `  <url>
    <loc>${origin}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  const handleCopyXml = () => {
    navigator.clipboard.writeText(xmlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadXml = () => {
    const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sitemap.xml';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title={language === 'bn' ? 'সাইটম্যাপ ও পৃষ্ঠা নির্দেশিকা' : 'Sitemap & Page Directory'}
        description={`${instName} এর সকল পৃষ্ঠা, নোটিশ, একাডেমিক বিভাগ, ফলাফল ও প্রাতিষ্ঠানিক তথ্যের পূর্ণাঙ্গ সাইটম্যাপ।`}
        canonicalPath="/sitemap"
      />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-950 text-white rounded-2xl p-6 sm:p-10 shadow-lg border border-slate-800">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-full font-semibold border border-emerald-500/30">
            <Compass className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'সাইটম্যাপ' : 'Sitemap'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'ওয়েবসাইট নির্দেশিকা ও সাইটম্যাপ' : 'Website Directory & Sitemap'}
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/90 font-light">
            {language === 'bn'
              ? `${instName} এর অফিশিয়াল পোর্টালের যাবতীয় পৃষ্ঠা এবং সার্চ ইঞ্জিন ইনডেক্সিং সূচি।`
              : `Complete hierarchical page index and search engine crawlers index for ${instName}.`}
          </p>
        </div>
      </div>

      {/* Controls & Mode Switch */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('html')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'html'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'দৃশ্যমান নির্দেশিকা (HTML)' : 'Visual Directory'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('xml')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'xml'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'সার্চ ইঞ্জিন এক্সএমএল (XML)' : 'Search XML'}</span>
          </button>
        </div>

        {activeTab === 'xml' && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopyXml}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (language === 'bn' ? 'কপি হয়েছে!' : 'Copied!') : (language === 'bn' ? 'এক্সএমএল কপি করুন' : 'Copy XML')}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadXml}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ডাউনলোড sitemap.xml' : 'Download sitemap.xml'}</span>
            </button>
          </div>
        )}
      </div>

      {/* View 1: HTML Visual Directory */}
      {activeTab === 'html' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, idx) => {
            const routesInCat = baseRoutes.filter((r) => r.category === cat);
            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4 hover:border-emerald-300 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    <span>{cat}</span>
                  </h2>
                  <span className="text-2xs bg-slate-100 px-2 py-0.5 rounded-full font-mono text-slate-600">
                    {routesInCat.length} {language === 'bn' ? 'লিংক' : 'URLs'}
                  </span>
                </div>

                <ul className="space-y-2">
                  {routesInCat.map((r, rIdx) => (
                    <li key={rIdx}>
                      <RouterLink
                        to={r.path}
                        className="group flex items-start justify-between p-2 rounded-xl hover:bg-emerald-50/80 transition-colors text-xs"
                      >
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-800 group-hover:text-emerald-800 block">
                            {localize(r.titleBn, r.titleEn)}
                          </span>
                          <span className="text-2xs font-mono text-slate-400 group-hover:text-emerald-600">
                            {r.path}
                          </span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 shrink-0 mt-0.5 transform group-hover:translate-x-0.5 transition-transform" />
                      </RouterLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* View 2: Search Engine XML Code Preview */}
      {activeTab === 'xml' && (
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4 text-white">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs text-slate-400">
            <span className="font-mono">Standard sitemaps.org Protocol (0.9)</span>
            <span>Total URLs: {baseRoutes.length}</span>
          </div>

          <pre className="text-2xs sm:text-xs font-mono text-emerald-400 overflow-x-auto p-4 bg-slate-950 rounded-xl border border-slate-800/80 leading-relaxed max-h-[500px]">
            {xmlContent}
          </pre>
        </div>
      )}
    </div>
  );
};
