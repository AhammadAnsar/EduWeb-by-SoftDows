import React, { useMemo, useRef, useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  exportStaticSiteZip,
  exportHostedCmsZip,
  exportViteProjectZip,
  exportJsonBackup
} from '../../utils/exportZip';
import {
  AuditPillarId,
  buildGitPushCommands,
  runPreReleaseQaAudit
} from '../../utils/releaseAuditEngine';
import { autoFixPrivacyLeaks } from '../../utils/publicProjection';
import { formatBytesBn } from '../../utils/hostingSystemDefaults';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  Upload,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  Terminal,
  Globe,
  Server,
  Eye,
  Archive,
  ArrowUpRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

export const DeployExportManager: React.FC = () => {
  const {
    data,
    importDatabase,
    setActiveAdminTab,
    isStandaloneMode,
    setPreviewStandaloneMode
  } = useSchool();

  const audit = useMemo(() => runPreReleaseQaAudit(data), [data]);

  const [selectedPillar, setSelectedPillar] = useState<AuditPillarId | 'all'>('all');
  const [exportingType, setExportingType] = useState<'static' | 'cms' | 'studio' | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<'static' | 'cms' | null>(null);
  const [openGitPanel, setOpenGitPanel] = useState<'static' | 'cms' | null>(null);
  const [showDeveloperTools, setShowDeveloperTools] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const baseSlug = (data.profile.nameEn || 'school-website')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const staticGitCmd = useMemo(
    () => buildGitPushCommands(`${baseSlug}-static`, data.profile.nameEn || data.profile.nameBn),
    [baseSlug, data.profile.nameEn, data.profile.nameBn]
  );

  const cmsGitCmd = useMemo(
    () =>
      buildGitPushCommands(
        `${baseSlug}-cms`,
        `${data.profile.nameEn || data.profile.nameBn} Website + CMS`
      ),
    [baseSlug, data.profile.nameEn, data.profile.nameBn]
  );

  const visibleChecks = useMemo(() => {
    if (selectedPillar === 'all') return audit.checks;
    return audit.checks.filter((c) => c.pillar === selectedPillar);
  }, [audit.checks, selectedPillar]);

  const handleCopyCommand = async (key: 'static' | 'cms', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      setFeedback({ type: 'err', text: 'ক্লিপবোর্ডে কপি করা যায়নি—ম্যানুয়ালি সিলেক্ট করে কপি করুন।' });
    }
  };

  const handleAutoFixPrivacyLeaks = () => {
    const result = autoFixPrivacyLeaks(data);
    if (result.fixedCount > 0) {
      importDatabase(result.updatedDb);
      setFeedback({ type: 'ok', text: result.summaryBn });
    } else {
      setFeedback({ type: 'ok', text: result.summaryBn });
    }
  };

  const handleExportStaticGitHubRepo = async () => {
    setFeedback(null);
    if (!audit.privacyReport.passed) {
      setFeedback({
        type: 'err',
        text: 'প্রাইভেসি ও লিক স্ক্যান পাস না করা পর্যন্ত পাবলিক স্ট্যাটিক রিপো এক্সপোর্ট বন্ধ রাখা হয়েছে। উপরের ‘১-ক্লিকে সমাধান করুন’ বাটনে ক্লিক করুন।'
      });
      return;
    }
    setExportingType('static');
    try {
      await exportStaticSiteZip(data);
      setFeedback({
        type: 'ok',
        text: 'CMS-ছাড়া ক্লিন স্ট্যাটিক GitHub Repo ZIP (জিরো ব্লোট + CI/CD) সফলভাবে ডাউনলোড হয়েছে।'
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'স্ট্যাটিক রিপো তৈরি করতে সমস্যা হয়েছে।'
      });
    } finally {
      setExportingType(null);
    }
  };

  const handleExportHostedCmsGitHubRepo = async () => {
    setFeedback(null);
    if (!audit.privacyReport.passed) {
      setFeedback({
        type: 'err',
        text: 'প্রাইভেসি ও লিক স্ক্যান পাস না করা পর্যন্ত হোস্টেড রিপো এক্সপোর্ট বন্ধ রাখা হয়েছে।'
      });
      return;
    }
    setExportingType('cms');
    try {
      await exportHostedCmsZip(data);
      setFeedback({
        type: 'ok',
        text: 'CMS-সহ ক্লিন হোস্টেড GitHub Repo ZIP (স্টুডিও-ফ্রি + অথেনটিকেটেড API + CI/CD) সফলভাবে ডাউনলোড হয়েছে।'
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'CMS রিপো তৈরি করতে সমস্যা হয়েছে।'
      });
    } finally {
      setExportingType(null);
    }
  };

  const handleExportFullStudioArchive = async () => {
    setFeedback(null);
    setExportingType('studio');
    try {
      await exportViteProjectZip(data);
      setFeedback({
        type: 'ok',
        text: 'সম্পূর্ণ Studio সোর্স আর্কাইভ (স্যানিটাইজড পাবলিক সিডসহ) ডাউনলোড হয়েছে।'
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'সোর্স আর্কাইভ তৈরি করতে সমস্যা হয়েছে।'
      });
    } finally {
      setExportingType(null);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const ok = importDatabase(parsed);
        setFeedback({
          type: ok ? 'ok' : 'err',
          text: ok
            ? 'ব্যাকআপ ফাইল থেকে সম্পূর্ণ সিএমএস ডাটাবেজ সফলভাবে রিস্টোর করা হয়েছে।'
            : 'ব্যাকআপ ফাইলটির ফরম্যাট সঠিক নয়।'
        });
      } catch {
        setFeedback({
          type: 'err',
          text: 'অবৈধ JSON ফাইল। অনুগ্রহ করে সঠিক সিএমএস ব্যাকআপ ফাইল নির্বাচন করুন।'
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header & Top Release Score Strip */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              পাবলিশ, প্রি-রিলিজ QA অডিট ও ক্লিন GitHub রিপোজিটরি
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              ওয়েবসাইট প্রস্তুত হলে নিচের ৬-স্তরের প্রি-রিলিজ QA অডিট যাচাই করে{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                CMS ছাড়া (স্ট্যাটিক)
              </strong>{' '}
              অথবা{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                CMS সহ (হোস্টেড ব্যাকএন্ড)
              </strong>{' '}
              — উভয় ফরম্যাটেই রেডি-টু-পুশ GitHub রিপোজিটরি ডাউনলোড করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-3 pr-4 border-r border-slate-200 dark:border-slate-800">
              <div className="text-right">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  রিলিজ QA স্কোর
                </div>
                <div className="text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {toBnDigits(audit.overallScore)}/১০০
                </div>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>পাস: {toBnDigits(audit.passCount)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>সতর্কতা: {toBnDigits(audit.warnCount)}</span>
                </div>
                {audit.failCount > 0 && (
                  <div className="flex items-center gap-1.5 text-rose-600 font-medium">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>ত্রুটি: {toBnDigits(audit.failCount)}</span>
                  </div>
                )}
              </div>
            </div>

            {!isStandaloneMode && (
              <button
                type="button"
                onClick={() => setPreviewStandaloneMode(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Hosted CMS প্রিভিউ</span>
              </button>
            )}
          </div>
        </div>

        {/* Privacy Gate Status Row */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {audit.privacyReport.passed ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    প্রাইভেসি লিক গেট পাস: পাবলিক রিপোতে কোনো পাসওয়ার্ড, PIN, NID বা cms-backup.json যুক্ত হবে না।
                  </span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="font-semibold text-rose-700 dark:text-rose-400">
                    সতর্কতা: পাবলিক বান্ডেলে {toBnDigits(audit.privacyReport.details.length)}টি প্রাইভেট তথ্য লিক শনাক্ত হয়েছে—নিচের তালিকা দেখে সমাধান করুন।
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {!audit.privacyReport.passed &&
                audit.privacyReport.details.some((d) => d.autoFixable) && (
                  <button
                    type="button"
                    onClick={handleAutoFixPrivacyLeaks}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>১-ক্লিকে সব সমাধান করুন</span>
                  </button>
                )}
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                এমবেডেড মিডিয়া: {formatBytesBn(audit.totalEstimatedBytes)}
                {audit.customDomain ? ` · CNAME: ${audit.customDomain}` : ''}
              </div>
            </div>
          </div>

          {/* Structured Actionable Privacy Leak Breakdown */}
          {!audit.privacyReport.passed && audit.privacyReport.details.length > 0 && (
            <div className="rounded-md border border-rose-200 dark:border-rose-900/70 bg-rose-50/50 dark:bg-rose-950/20 divide-y divide-rose-200/70 dark:divide-rose-900/50">
              {audit.privacyReport.details.map((leak, idx) => (
                <div
                  key={leak.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-semibold text-rose-900 dark:text-rose-200">
                      {toBnDigits(idx + 1)}. {leak.titleBn}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="font-semibold">কারণ:</strong> {leak.reasonBn}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="font-semibold">কীভাবে ঠিক করবেন:</strong> {leak.howToFixBn}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => setActiveAdminTab(leak.fixTab)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap"
                    >
                      <span>সংশ্লিষ্ট ট্যাবে যান</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Inline Action Feedback */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-lg border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] underline opacity-80 hover:opacity-100 cursor-pointer shrink-0"
          >
            বন্ধ করুন
          </button>
        </div>
      )}

      {/* Primary Section: Side-by-Side Ready-to-Push Clean GitHub Repos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Card 1: CMS-Free Clean Static GitHub Repo */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4 text-slate-800 dark:text-slate-200" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    GitHub Repo — CMS ছাড়া (আল্ট্রা-ফাস্ট স্ট্যাটিক)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    GitHub Pages / Cloudflare Pages-এর জন্য জিরো-ব্লোট HTML/CSS/JS রিপো
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                HTML/CSS/JS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  অন্তর্ভুক্ত থাকবে
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                  <li>• ৩১টি মাল্টি-পেজ HTML + আইনি পাতা</li>
                  <li>• ১০০% স্যানিটাইজড public school-data.json</li>
                  <li>• sitemap.xml, robots.txt, ads.txt ও 404.html</li>
                  <li>• .github/workflows/deploy-pages.yml</li>
                  <li>
                    • {audit.customDomain ? `অটো CNAME (${audit.customDomain})` : '.nojekyll ও .gitignore'}
                  </li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  বর্জন করা হয়েছে
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                  <li>• cms-backup.json ও প্রাইভেট ডাটাবেজ</li>
                  <li>• সকল পাসওয়ার্ড, প্রাইভেসি PIN ও NID</li>
                  <li>• ভর্তি আবেদনকারীদের ব্যক্তিগত তথ্য</li>
                  <li>• /cms অ্যাডমিন প্যানেল ও স্টুডিও কোড</li>
                  <li>• অব্যবহৃত এসেট ও ইন্টারনাল নোট</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={exportingType !== null || !audit.privacyReport.passed}
                onClick={handleExportStaticGitHubRepo}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-50 text-white dark:text-slate-900 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {exportingType === 'static'
                    ? 'ক্লিন স্ট্যাটিক রিপো তৈরি হচ্ছে...'
                    : 'CMS-ছাড়া GitHub Repo ZIP ডাউনলোড'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setOpenGitPanel((prev) => (prev === 'static' ? null : 'static'))
                }
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Git কমান্ড</span>
              </button>
            </div>

            {openGitPanel === 'static' && (
              <div className="rounded-md bg-slate-950 text-slate-200 p-3 space-y-2 border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>আনজিপ করে টার্মিনালে রান করুন</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand('static', staticGitCmd)}
                    className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'static' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>কপি</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] font-mono leading-relaxed overflow-x-auto text-slate-100">
                  {staticGitCmd}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Card 2: CMS-Enabled Clean Standalone GitHub Repo */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                  <Server className="w-4 h-4 text-slate-800 dark:text-slate-200" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    GitHub Repo — CMS সহ (ক্লিন হোস্টেড + CI/CD)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    cPanel (PHP/MySQL) ও Node.js VPS-এর জন্য স্টুডিও-ফ্রি সিঙ্গেল-স্কুল রিপো
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                React + API
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  অন্তর্ভুক্ত থাকবে
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                  <li>• ক্লিন ওয়েবসাইট + ডেডিকেটেড /cms প্যানেল</li>
                  <li>• সেশন-অথেনটিকেটেড PHP ও Node.js API</li>
                  <li>• প্রথম লগইনে বাধ্যতামূলক ৮+ অক্ষরের সেটআপ</li>
                  <li>• .gitignore, .env.example ও uploads সুরক্ষা</li>
                  <li>• .github/workflows/ci-build.yml ও ৮ বাংলা ফন্ট</li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                  বর্জন করা হয়েছে
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                  <li>• মাল্টি-প্রজেক্ট স্টুডিও ড্যাশবোর্ড ফাইল</li>
                  <li>• ৫১০ KB স্টুডিও ZIP এক্সপোর্টার ও glob</li>
                  <li>• প্লেইনটেক্সট পাসওয়ার্ড ও হার্ডকোডেড সিক্রেট</li>
                  <li>• অপ্রয়োজনীয় ডিপেন্ডেন্সি (jszip, genai)</li>
                  <li>• অব্যবহৃত কম্পোনেন্ট ও ডেড এসেট</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={exportingType !== null || !audit.privacyReport.passed}
                onClick={handleExportHostedCmsGitHubRepo}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {exportingType === 'cms'
                    ? 'ক্লিন CMS রিপো তৈরি হচ্ছে...'
                    : 'CMS-সহ GitHub Repo ZIP ডাউনলোড'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setOpenGitPanel((prev) => (prev === 'cms' ? null : 'cms'))}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Git কমান্ড</span>
              </button>
            </div>

            {openGitPanel === 'cms' && (
              <div className="rounded-md bg-slate-950 text-slate-200 p-3 space-y-2 border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>আনজিপ করে টার্মিনালে রান করুন</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand('cms', cmsGitCmd)}
                    className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'cms' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>কপি</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] font-mono leading-relaxed overflow-x-auto text-slate-100">
                  {cmsGitCmd}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6-Pillar Pre-Release QA Audit Matrix */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              ৬-স্তরের প্রি-রিলিজ ইঞ্জিনিয়ারিং QA অডিট চেকার
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              সিকিউরিটি, লিংক, টাইপোগ্রাফি, অ্যাডসেন্স পলিসি, এসেট হাইজিন এবং CI/CD লাইভ স্ক্যান রিপোর্ট
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPillar('all')}
            className={`text-xs font-medium px-2.5 py-1 rounded border transition-colors self-start sm:self-auto cursor-pointer ${
              selectedPillar === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            সব চেক ({toBnDigits(audit.checks.length)})
          </button>
        </div>

        {/* 6 Pillar Score Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border-b border-slate-200 dark:border-slate-800 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          {audit.pillars.map((pillar) => {
            const isSelected = selectedPillar === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() =>
                  setSelectedPillar((prev) => (prev === pillar.id ? 'all' : pillar.id))
                }
                className={`p-3.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800/80'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {pillar.titleBn}
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {toBnDigits(pillar.score)}%
                  </span>
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      pillar.failed > 0
                        ? 'text-rose-600'
                        : pillar.warnings > 0
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {pillar.failed > 0
                      ? `${toBnDigits(pillar.failed)} ত্রুটি`
                      : pillar.warnings > 0
                      ? `${toBnDigits(pillar.warnings)} সতর্কতা`
                      : 'পাস'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detailed Checks List */}
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {visibleChecks.map((item) => (
            <div
              key={item.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {item.severity === 'pass' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : item.severity === 'warn' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {item.titleBn}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {item.detailBn}
                  </p>
                </div>
              </div>

              {item.fixTab && item.severity !== 'pass' && (
                <button
                  type="button"
                  onClick={() => setActiveAdminTab(item.fixTab!)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <span>{item.fixActionLabelBn || 'সংশোধন করুন'}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Private Admin Backup / Restore & Optional Developer Archive */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              ব্যক্তিগত CMS ডাটাবেজ ব্যাকআপ (.json)
            </h3>
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
              শুধুমাত্র ব্যক্তিগত সংরক্ষণ
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            আপনার সম্পূর্ণ সিএমএস ডাটা নিজস্ব পিসিতে নিরাপদে ব্যাকআপ রাখুন। সতর্কতা: এই প্রাইভেট JSON ফাইলটি কখনোই পাবলিক GitHub রিপো বা ওয়েবসাইটের পাবলিক ফোল্ডারে আপলোড করবেন না।
          </p>
          <button
            type="button"
            onClick={() => exportJsonBackup(data)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ব্যক্তিগত JSON ব্যাকআপ ডাউনলোড</span>
          </button>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            ব্যাকআপ থেকে ডাটা রিস্টোর (.json)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            আগে সংরক্ষিত JSON ব্যাকআপ ফাইল সিলেক্ট করে ওয়েবসাইটের সকল তথ্য ও সেটিংস তাৎক্ষণিকভাবে পুনরুদ্ধার করুন।
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>JSON ব্যাকআপ ফাইল আপলোড করুন</span>
          </button>
        </div>
      </div>

      {/* Collapsible Secondary Tool: Full Multi-Site Studio Source Archive */}
      {!isStandaloneMode && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDeveloperTools((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Archive className="w-4 h-4 text-slate-500" />
              <span>অ্যাডভান্সড ডেভেলপার আর্কাইভ (সম্পূর্ণ মাল্টি-সাইট স্টুডিও সোর্স)</span>
            </div>
            {showDeveloperTools ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {showDeveloperTools && (
            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                একক প্রতিষ্ঠানের ওয়েবসাইটের জন্য উপরের ক্লিন GitHub Repo দুটিই ব্যবহার করুন। শুধুমাত্র আপনি যদি নিজে এই পূর্ণাঙ্গ মাল্টি-সাইট স্টুডিও ডেভেলপ বা Electron ডেস্কটপ বিল্ড করতে চান, তবে এই সোর্স আর্কাইভটি ব্যবহার করুন (এখান থেকেও cms-backup.json বাদ দেওয়া হয়েছে)।
              </p>
              <button
                type="button"
                disabled={exportingType !== null}
                onClick={handleExportFullStudioArchive}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {exportingType === 'studio'
                    ? 'তৈরি হচ্ছে...'
                    : 'Studio সোর্স ZIP ডাউনলোড'}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
