import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { PageRoute, FooterBadgeItem, FooterQuickLinkItem } from '../../types/school';
import {
  ExternalLink,
  ShieldCheck,
  Scale,
  CheckCircle2,
  X,
  Globe
} from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: PageRoute) => void;
}

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? '').replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { data, navigateTo } = useSchool();
  const { profile, headerFooter } = data;
  const [showLegalModal, setShowLegalModal] = useState(false);

  const go = (page: PageRoute) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      navigateTo(page);
    }
  };

  const isBuilderDefaultBrand = (brand?: string) =>
    !brand || /softdows/i.test(brand.trim());

  const showClaimSection =
    Boolean(headerFooter?.enableClaimSection) &&
    !isBuilderDefaultBrand(headerFooter?.developerBrandName);
  const developerName = isBuilderDefaultBrand(headerFooter?.developerBrandName)
    ? ''
    : headerFooter?.developerBrandName || '';
  const developerUrl = headerFooter?.developerUrl || '';
  const claimUrl = headerFooter?.claimUrl || '';
  const claimButtonLabel = headerFooter?.claimButtonLabelBn || 'যোগাযোগ';
  const legalDisclaimer =
    headerFooter?.legalDisclaimerBn ||
    `এই ওয়েবসাইটটি ${profile.nameBn}-এর অফিশিয়াল ডিজিটাল তথ্য বাতায়ন।`;
  const legalTermsPoints = headerFooter?.legalTermsPointsBn || [];

  const defaultGovLinks = [
    { id: 'gov-1', titleBn: 'শিক্ষা মন্ত্রণালয়', url: 'https://moedu.gov.bd/', visible: true },
    { id: 'gov-2', titleBn: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', url: 'https://dshe.gov.bd/', visible: true },
    { id: 'gov-3', titleBn: 'বাংলাদেশ শিক্ষাতথ্য ও পরিসংখ্যান ব্যুরো (ব্যানবেইস)', url: 'https://banbeis.gov.bd/', visible: true },
    { id: 'gov-4', titleBn: 'কুমিল্লা শিক্ষা বোর্ড', url: 'https://comillaboard.portal.gov.bd/', visible: true },
    { id: 'gov-5', titleBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)', url: 'https://nctb.gov.bd/', visible: true },
    { id: 'gov-6', titleBn: 'শিক্ষক বাতায়ন', url: 'https://www.teachers.gov.bd/', visible: true },
  ];

  const govLinksToRender =
    headerFooter?.footerGovLinks && headerFooter.footerGovLinks.length > 0
      ? headerFooter.footerGovLinks.filter((l) => l.visible !== false)
      : defaultGovLinks;

  const defaultQuickLinks: FooterQuickLinkItem[] = [
    { id: 'qk-1', titleBn: 'প্রচ্ছদ', labelBn: 'প্রচ্ছদ', route: '/', visible: true },
    { id: 'qk-2', titleBn: 'প্রতিষ্ঠান পরিচিতি', labelBn: 'প্রতিষ্ঠান পরিচিতি', route: '/about/', visible: true },
    { id: 'qk-3', titleBn: 'নোটিশ বোর্ড', labelBn: 'নোটিশ বোর্ড', route: '/notices/', visible: true },
    { id: 'qk-4', titleBn: 'শিক্ষক ও কর্মচারী', labelBn: 'শিক্ষক ও কর্মচারী', route: '/teachers/', visible: true },
    { id: 'qk-5', titleBn: 'পরিচালনা পর্ষদ', labelBn: 'পরিচালনা পর্ষদ', route: '/committee/', visible: true },
    { id: 'qk-6', titleBn: 'শিক্ষার্থী পরিসংখ্যান', labelBn: 'শিক্ষার্থী পরিসংখ্যান', route: '/students/', visible: true },
    { id: 'qk-7', titleBn: 'একাডেমিক ও ফলাফল', labelBn: 'একাডেমিক ও ফলাফল', route: '/academics/', visible: true },
    { id: 'qk-8', titleBn: 'ভর্তি তথ্য', labelBn: 'ভর্তি তথ্য', route: '/admission/', visible: true },
    { id: 'qk-9', titleBn: 'অনলাইন ভর্তি ফরম', labelBn: 'অনলাইন ভর্তি ফরম', route: '/admission/form', visible: true },
    { id: 'qk-10', titleBn: 'উপবৃত্তি আবেদন ফরম', labelBn: 'উপবৃত্তি আবেদন ফরম', route: '/upobritti/form', visible: true },
    { id: 'qk-11', titleBn: 'সিটিজেন চার্টার', labelBn: 'সিটিজেন চার্টার', route: '/charter/', visible: true },
    { id: 'qk-12', titleBn: 'যোগাযোগ', labelBn: 'যোগাযোগ', route: '/contact/', visible: true }
  ];

  const rawQuickLinks: FooterQuickLinkItem[] =
    headerFooter?.footerQuickLinks && headerFooter.footerQuickLinks.length > 0
      ? headerFooter.footerQuickLinks.filter((l) => l.visible !== false)
      : defaultQuickLinks;

  const quickLinksToRender: FooterQuickLinkItem[] = [
    ...rawQuickLinks,
    ...(rawQuickLinks.some((l) => l.route === '/admission/form')
      ? []
      : [{ id: 'qk-adm-form', titleBn: 'ভর্তি ফরম (৫ পৃষ্ঠা)', labelBn: 'ভর্তি ফরম (৫ পৃষ্ঠা)', route: '/admission/form', visible: true }]),
    ...(rawQuickLinks.some((l) => l.route === '/upobritti/form')
      ? []
      : [{ id: 'qk-upo-form', titleBn: 'উপবৃত্তি ফরম (HSP-MIS)', labelBn: 'উপবৃত্তি ফরম (HSP-MIS)', route: '/upobritti/form', visible: true }]),
  ];

  const defaultBadges: FooterBadgeItem[] = [
    { id: 'b-eiin', labelBn: 'ইআইআইএন', valueBn: profile.eiin, bgVariant: 'emerald' },
    { id: 'b-code', labelBn: 'কোড', valueBn: profile.schoolCode, bgVariant: 'amber' },
    { id: 'b-est', labelBn: 'স্থাপিত', valueBn: profile.estDate, bgVariant: 'slate' }
  ];

  const badgesToRender: FooterBadgeItem[] =
    headerFooter?.footerBadges && headerFooter.footerBadges.length > 0
      ? headerFooter.footerBadges
      : defaultBadges;

  const downFooterMode = headerFooter?.downFooterMode || 'footer_menu';
  const showDeveloper =
    Boolean(developerName) && (downFooterMode === 'both' || downFooterMode === 'developer');
  const showFooterMenu = downFooterMode === 'both' || downFooterMode === 'footer_menu';
  const footerLogo = headerFooter?.footerCustomLogoUrl || profile.logoUrl;
  const footerAboutText = headerFooter?.footerAboutTextBn || profile.historyBn;

  return (
    <footer className="no-print bg-[#0F172A] text-slate-300 border-t-2 border-[#005A43]">
      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Column 1: School Identity (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white p-1 flex items-center justify-center shrink-0">
                <img
                  src={footerLogo || undefined}
                  alt={profile.nameBn}
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {profile.nameBn}
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  {profile.upazila}, {profile.district}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
              {footerAboutText}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300 tabular-nums">
              {badgesToRender.map((b, idx) => (
                <React.Fragment key={b.id}>
                  {idx > 0 && <span className="text-slate-600">·</span>}
                  <span>
                    <span className="text-slate-400">{b.labelBn}:</span>{' '}
                    <span className="font-semibold text-white">{toBanglaDigits(b.valueBn)}</span>
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Internal Navigation (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-800">
              গুরুত্বপূর্ণ পাতা ও ফরম
            </h4>
            <ul className="grid grid-cols-2 gap-2 text-xs">
              {quickLinksToRender.map((lnk) => {
                const label = lnk.labelBn || lnk.titleBn || 'পাতা';
                return (
                  <li key={lnk.id}>
                    {lnk.openInNewTab ? (
                      <a
                        href={lnk.route}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white transition-colors inline-flex items-start gap-1"
                      >
                        <span className="break-words leading-snug">{label}</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-70 shrink-0 mt-1" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => go(lnk.route as PageRoute)}
                        className="hover:text-white transition-colors cursor-pointer text-left break-words leading-snug block w-full"
                      >
                        {label}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Official Education Links (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-800">
              শিক্ষা বাতায়ন
            </h4>
            <ul className="space-y-2 text-xs">
              {govLinksToRender.map((link) => (
                <li key={link.id || link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-1.5 text-slate-300 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-3 h-3 text-slate-500 shrink-0 mt-1" />
                    <span className="break-words leading-snug">{link.titleBn}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Official Contact (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-slate-800">
              যোগাযোগ ও অবস্থান
            </h4>
            <div className="space-y-2 text-xs">
              <p className="text-slate-300 break-words leading-snug">
                <span className="text-slate-400">ঠিকানা:</span> {profile.village}, ডাকঘর: {profile.postOffice} ({toBanglaDigits(profile.postCode)}), {profile.upazila}, {profile.district}
              </p>
              <p className="text-slate-300 break-words tabular-nums">
                <span className="text-slate-400">মোবাইল:</span> {toBanglaDigits(profile.phone)}, {toBanglaDigits(profile.mobile)}
              </p>
              <p className="text-slate-300 break-all">
                <span className="text-slate-400">ইমেইল:</span> {profile.email}
              </p>
              <div className="pt-2 border-t border-slate-800 flex items-center gap-1.5 text-slate-200 font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>ব্যানবেইস নিবন্ধিত শিক্ষাপ্রতিষ্ঠান</span>
              </div>
            </div>
          </div>
        </div>

        {showClaimSection && (
          <div className="mt-8 pt-6 border-t border-slate-800">
            <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
              <p className="text-xs text-slate-400 leading-relaxed">
                {profile.nameBn}-এর ডিজিটাল পোর্টাল।
                <button
                  type="button"
                  onClick={() => setShowLegalModal(true)}
                  className="ml-1.5 text-slate-200 hover:text-white underline underline-offset-2 font-medium cursor-pointer"
                >
                  [তথ্যসূত্র ও নীতিমালা]
                </button>
              </p>
              {claimUrl && (
                <a
                  href={claimUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-800 text-white font-semibold text-xs transition-colors inline-flex items-center gap-1.5 shrink-0"
                >
                  <span>{claimButtonLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Copyright & Legal Links */}
      <div className="bg-slate-950 py-3.5 px-4 text-xs text-slate-400 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-center md:text-left">
          <p>
            © {toBanglaDigits(new Date().getFullYear())} {profile.nameBn}। সর্বস্বত্ব সংরক্ষিত।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {data.adsConfig?.legalPages?.enabled !== false && (
              <>
                <a
                  href="/privacy-policy/"
                  onClick={(e) => {
                    e.preventDefault();
                    go('/privacy-policy/');
                  }}
                  className="hover:text-white transition-colors"
                >
                  গোপনীয়তা নীতিমালা
                </a>
                <span className="text-slate-700" aria-hidden="true">·</span>
                <a
                  href="/terms/"
                  onClick={(e) => {
                    e.preventDefault();
                    go('/terms/');
                  }}
                  className="hover:text-white transition-colors"
                >
                  ব্যবহারের শর্তাবলি
                </a>
                <span className="text-slate-700" aria-hidden="true">·</span>
                <a
                  href="/disclaimer/"
                  onClick={(e) => {
                    e.preventDefault();
                    go('/disclaimer/');
                  }}
                  className="hover:text-white transition-colors"
                >
                  ডিসক্লেইমার
                </a>
              </>
            )}

            {showFooterMenu &&
              headerFooter?.footerMenuItems &&
              headerFooter.footerMenuItems
                .filter((m) => m.visible !== false)
                .map((m) => (
                  <React.Fragment key={m.id}>
                    <span className="text-slate-700" aria-hidden="true">·</span>
                    <a
                      href={m.url}
                      target={m.openInNewTab ? '_blank' : '_self'}
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      {m.labelBn}
                    </a>
                  </React.Fragment>
                ))}
          </div>

          {showDeveloper && developerUrl && (
            <p className="text-slate-400 flex items-center flex-wrap justify-center gap-1.5">
              <span>কারিগরি সহায়তা:</span>
              <a
                href={developerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-white font-semibold inline-flex items-center gap-1 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{developerName}</span>
              </a>
            </p>
          )}
        </div>
      </div>

      {/* Legal Disclaimer Modal */}
      {showLegalModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setShowLegalModal(false)}
        >
          <div
            className="bg-white text-slate-800 rounded-xl max-w-xl w-full overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-slate-300" />
                <h3 className="font-bold text-sm">তথ্যসূত্র ও প্রাতিষ্ঠানিক নীতিমালা</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLegalModal(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs md:text-sm text-slate-600 leading-relaxed max-h-[70vh] overflow-y-auto">
              <p className="font-medium text-slate-800">{legalDisclaimer}</p>
              {legalTermsPoints.map((pt, idx) => (
                <p key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#005A43] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </p>
              ))}
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowLegalModal(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
