import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  buildUniqueLegalDocument,
  LegalDocKind
} from '../../utils/monetizationEngine';
import { Mail, Phone, MapPin, ExternalLink, ArrowLeft } from 'lucide-react';
import { PageRoute } from '../../types/school';

interface LegalPolicyPageProps {
  kind: LegalDocKind;
}

const LEGAL_TABS: Array<{ kind: LegalDocKind; route: PageRoute; labelBn: string }> = [
  { kind: 'privacy', route: '/privacy-policy/', labelBn: 'গোপনীয়তা নীতিমালা' },
  { kind: 'terms', route: '/terms/', labelBn: 'ব্যবহারের শর্তাবলি' },
  { kind: 'disclaimer', route: '/disclaimer/', labelBn: 'ডিসক্লেইমার ও তথ্যসূত্র' }
];

const toBnDigits = (v: string | number): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(v ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

export const LegalPolicyPage: React.FC<LegalPolicyPageProps> = ({ kind }) => {
  const { data, navigateTo } = useSchool();
  const doc = buildUniqueLegalDocument(kind, data);
  const { profile } = data;

  return (
    <section className="py-8 sm:py-10 px-4 bg-slate-50">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Clean Legal Document Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
            {LEGAL_TABS.map((tab) => {
              const isActive = tab.kind === kind;
              return (
                <button
                  key={tab.kind}
                  type="button"
                  onClick={() => navigateTo(tab.route)}
                  className={`px-3 py-1.5 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  {tab.labelBn}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-500 font-mono tabular-nums">
            সর্বশেষ হালনাগাদ: {doc.lastUpdatedBn}
          </span>
        </div>

        {/* Main Editorial Legal Document */}
        <article className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <header className="border-b border-slate-200 pb-5 space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {doc.titleBn}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">{doc.subtitleBn}</p>
            <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
              <span>{profile.nameBn}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">ইআইআইএন: {toBnDigits(profile.eiin)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {profile.upazila}, {profile.district}
              </span>
            </div>
          </header>

          <div className="space-y-6">
            {doc.sections.map((sec, idx) => (
              <div key={idx} className="space-y-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  {sec.headingBn}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {sec.bodyBn}
                </p>
              </div>
            ))}
          </div>

          {kind === 'privacy' && (
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-800 hover:underline font-medium"
              >
                <span>Google Ads Settings (বিজ্ঞাপন নিয়ন্ত্রণ)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-800 hover:underline font-medium"
              >
                <span>Google Advertising Policy</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Institutional Contact Attribution Box */}
          <footer className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs text-slate-600">
              <p className="font-semibold text-slate-900">{profile.nameBn} — দাপ্তরিক যোগাযোগ</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {profile.village}, {profile.upazila}, {profile.district}
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {toBnDigits(profile.phone || profile.mobile)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {profile.email}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigateTo('/contact/')}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                যোগাযোগ পাতা
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>মূল পাতা</span>
              </button>
            </div>
          </footer>
        </article>
      </div>
    </section>
  );
};
