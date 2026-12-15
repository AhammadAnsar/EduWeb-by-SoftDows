import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { isMonetizationLive, resolveAdsConfig } from '../../utils/monetizationEngine';
import { X } from 'lucide-react';

const COOKIE_CONSENT_STORAGE_KEY = 'edusite_cookie_consent_ack_v1';

export const CookieConsentBar: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const [dismissed, setDismissed] = useState(true);

  const adsCfg = resolveAdsConfig(data.adsConfig);
  const shouldShow =
    isMonetizationLive(adsCfg) &&
    adsCfg.visitorProtection.cookieConsentNoticeEnabled !== false;

  useEffect(() => {
    if (!shouldShow) {
      setDismissed(true);
      return;
    }
    try {
      const ack = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      setDismissed(ack === '1');
    } catch {
      setDismissed(false);
    }
  }, [shouldShow]);

  if (!shouldShow || dismissed) return null;

  const handleAcknowledge = () => {
    setDismissed(true);
    try {
      localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors in restricted contexts
    }
  };

  return (
    <div
      role="region"
      aria-label="কুকি ও গোপনীয়তা তথ্য"
      className="fixed bottom-3 left-3 right-16 sm:right-auto sm:max-w-xl z-40 print:hidden"
    >
      <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl shadow-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-slate-600">
        <p className="leading-relaxed flex-1">
          এই পোর্টালটি স্বাচ্ছন্দ্যময় ব্রাউজিং ও প্রাসঙ্গিক বিজ্ঞাপনের জন্য কুকি ব্যবহার করে। বিস্তারিত জানতে{' '}
          <button
            type="button"
            onClick={() => navigateTo('/privacy-policy/')}
            className="text-emerald-800 hover:underline font-semibold cursor-pointer"
          >
            গোপনীয়তা নীতিমালা
          </button>{' '}
          দেখুন।
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAcknowledge}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            বুঝেছি
          </button>
          <button
            type="button"
            onClick={handleAcknowledge}
            aria-label="বন্ধ করুন"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
