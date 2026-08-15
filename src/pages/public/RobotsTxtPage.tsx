/**
 * SoftDows EduWeb - Robots.txt Directives & Inspection Page
 * Displays crawler directives allowing public indexing while safeguarding admin routes.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { Bot, Copy, Check, Download, ShieldCheck, ExternalLink } from 'lucide-react';

export const RobotsTxtPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, localize } = useLanguage();
  const [copied, setCopied] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://eduweb.softdows.edu.bd';

  const robotsContent = `# SoftDows EduWeb Robots.txt Configuration
# Directives for Web Crawlers & Search Engines

User-agent: *
Allow: /
Allow: /about/
Allow: /academic/
Allow: /administration/
Allow: /notices/
Allow: /results/
Allow: /gallery/
Allow: /downloads/
Allow: /contact/
Allow: /pages/

# Safeguard administrative management and internal API services
Disallow: /admin/
Disallow: /admin/*
Disallow: /api/
Disallow: /search?*

# Sitemap Location
Sitemap: ${origin}/sitemap.xml
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(robotsContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([robotsContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'robots.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title="Robots.txt Directives"
        description="Search engine robots.txt configuration and indexing permissions."
        canonicalPath="/robots.txt"
        noIndex={false}
      />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 text-white rounded-2xl p-6 sm:p-10 shadow-lg border border-slate-800">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-full font-semibold border border-indigo-500/30">
            <Bot className="w-3.5 h-3.5" />
            <span>Robots.txt Crawler Rules</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            Robots Exclusion Protocol
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-light">
            Directives informing automated web crawlers (Googlebot, Bingbot) regarding indexable public pages and restricted administrative paths.
          </p>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Security & Crawler Rules Active</span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Directives'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download robots.txt</span>
          </button>
        </div>
      </div>

      {/* Code Container */}
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4 text-white">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs text-slate-400 font-mono">
          <span>/robots.txt</span>
          <span>Content-Type: text/plain</span>
        </div>

        <pre className="text-xs font-mono text-emerald-400 overflow-x-auto p-4 bg-slate-950 rounded-xl border border-slate-800/80 leading-relaxed">
          {robotsContent}
        </pre>
      </div>
    </div>
  );
};
