import React, { useEffect, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { AdPlacementZoneId } from '../../types/school';
import {
  estimateRouteWordCount,
  evaluateZoneRenderDecision,
  isValidAdSensePublisherId,
  resolveAdsConfig
} from '../../utils/monetizationEngine';
import { ExternalLink, ShieldCheck } from 'lucide-react';

interface AdSlotRendererProps {
  zone: AdPlacementZoneId;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const isSafeHttpUrl = (raw: string | undefined | null): boolean => {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const AdSlotRenderer: React.FC<AdSlotRendererProps> = ({ zone, className = '' }) => {
  const { data, currentRoute, isUnknownRoute } = useSchool();
  const adsConfig = resolveAdsConfig(data.adsConfig);
  const slot = adsConfig.slots[zone];
  const containerRef = useRef<HTMLElement | null>(null);
  const adInsRef = useRef<HTMLModElement | null>(null);
  const initializedRef = useRef<boolean>(false);

  const estimatedWords = estimateRouteWordCount(currentRoute, data);
  const decision = evaluateZoneRenderDecision({
    adsConfig,
    zone,
    currentRoute,
    isUnknownRoute,
    pageEstimatedWords: estimatedWords
  });

  const publisherId = (adsConfig.adsensePublisherId || '').trim();
  const slotId = (slot?.adSlotId || '').trim();
  const rawOtherNetworkScript = (adsConfig.otherNetworkScriptUrl || '').trim();
  const otherNetworkScript = isSafeHttpUrl(rawOtherNetworkScript) ? rawOtherNetworkScript : '';
  const usesAdSense =
    adsConfig.monetizationProvider === 'adsense' ||
    Boolean(adsConfig.autoAdsEnabled) ||
    slot?.mode === 'adsense';
  const usesOtherNetwork =
    adsConfig.monetizationProvider === 'other_network' || slot?.mode === 'other_network';

  // Dynamically load Google AdSense script into the active document (works in main window & In-Memory Browser)
  useEffect(() => {
    if (!decision.allowed || !usesAdSense || !isValidAdSensePublisherId(publisherId)) {
      return;
    }

    const targetDoc = containerRef.current?.ownerDocument || document;
    const scriptId = 'google-adsense-sdk-script';
    if (!targetDoc.getElementById(scriptId)) {
      const script = targetDoc.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        publisherId
      )}`;
      script.crossOrigin = 'anonymous';
      targetDoc.head.appendChild(script);
    }
  }, [decision.allowed, usesAdSense, publisherId]);

  // Dynamically load Third-Party Ad Network global script if configured and active
  useEffect(() => {
    if (!decision.allowed || !usesOtherNetwork || !otherNetworkScript) return;

    const targetDoc = containerRef.current?.ownerDocument || document;
    const scriptId = 'other-ad-network-sdk-script';
    if (!targetDoc.getElementById(scriptId)) {
      const script = targetDoc.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = otherNetworkScript;
      script.referrerPolicy = 'no-referrer';
      targetDoc.head.appendChild(script);
    }
  }, [decision.allowed, usesOtherNetwork, otherNetworkScript]);

  // Reset push state when credentials, route or zone change
  useEffect(() => {
    initializedRef.current = false;
  }, [zone, currentRoute, publisherId, slotId, slot?.mode]);

  // Push AdSense unit when in 'adsense' mode with valid publisherId & slotId
  useEffect(() => {
    if (
      !decision.allowed ||
      slot?.mode !== 'adsense' ||
      !isValidAdSensePublisherId(publisherId) ||
      !slotId
    ) {
      return;
    }

    if (adInsRef.current && !initializedRef.current) {
      try {
        const targetWin = (adInsRef.current.ownerDocument?.defaultView || window) as Window;
        (targetWin.adsbygoogle = targetWin.adsbygoogle || []).push({});
        initializedRef.current = true;
      } catch {
        // Ignore duplicate push errors in preview
      }
    }
  }, [decision.allowed, slot?.mode, publisherId, slotId]);

  if (!decision.allowed || !slot) {
    return null;
  }

  const minHeight = slot.minHeightPx || 90;
  const maxHeight = slot.maxHeightPx || 140;

  const rawBannerImage =
    (slot.imageUrl && slot.imageUrl.trim()) ||
    (adsConfig.customDefaultBannerUrl && adsConfig.customDefaultBannerUrl.trim()) ||
    '';
  const effectiveBannerImage = isSafeHttpUrl(rawBannerImage) ? rawBannerImage : '';

  const rawBannerTarget =
    (slot.targetUrl && slot.targetUrl.trim()) ||
    (adsConfig.customDefaultTargetUrl && adsConfig.customDefaultTargetUrl.trim()) ||
    '';
  const effectiveBannerTarget = isSafeHttpUrl(rawBannerTarget) ? rawBannerTarget : '#';

  const effectiveNetworkCode =
    (slot.networkEmbedCode && slot.networkEmbedCode.trim()) ||
    (adsConfig.otherNetworkHeaderCode && adsConfig.otherNetworkHeaderCode.trim()) ||
    '';

  const hasLiveAdSense =
    slot.mode === 'adsense' && isValidAdSensePublisherId(publisherId) && slotId.length > 0;
  const hasLiveOtherNetwork =
    slot.mode === 'other_network' && effectiveNetworkCode.length > 0;
  const hasLiveBanner =
    slot.mode === 'custom_banner' && Boolean(effectiveBannerImage);
  const hasLiveHtml =
    slot.mode === 'custom_html' && Boolean(slot.htmlContent && slot.htmlContent.trim() !== '');

  const hasAnyLiveContent =
    hasLiveAdSense || hasLiveOtherNetwork || hasLiveBanner || hasLiveHtml;

  // Strictly suppress empty boxes unless explicitly enabled for layout preview
  if (!hasAnyLiveContent && !adsConfig.showDemoPreviewWhenEmpty) {
    return null;
  }

  // Per-device responsive visibility classes (enforces mobile/desktop toggles & density caps)
  const responsiveVisibilityClass =
    decision.showDesktop && decision.showMobile
      ? 'block'
      : decision.showDesktop
      ? 'hidden md:block'
      : 'block md:hidden';

  // Generous vertical breathing room prevents accidental clicks near navigation/buttons
  const zoneWrapperStyles: Record<AdPlacementZoneId, string> = {
    header_bottom: 'bg-slate-50/90 border-b border-slate-200/80 py-3 px-4',
    home_infeed: 'bg-slate-50/70 border-y border-slate-200/70 py-6 px-4 my-3',
    page_bottom: 'bg-slate-50/80 border-t border-slate-200/80 py-6 px-4 mt-8',
    footer_top: 'bg-slate-100/80 border-t border-slate-200 py-5 px-4 mt-4'
  };

  return (
    <aside
      ref={containerRef}
      aria-label={`বিজ্ঞাপন জোন: ${slot.nameBn}`}
      className={`w-full print:hidden ${responsiveVisibilityClass} ${zoneWrapperStyles[zone]} ${className}`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Google Policy-Compliant Subtle Disclosure Header */}
        {adsConfig.showSponsoredLabel !== false && (
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 px-1 select-none">
            <div className="flex items-center gap-1.5">
              <span>বিজ্ঞাপন</span>
              <span aria-hidden="true">·</span>
              <span>Advertisement</span>
            </div>
            <span className="font-mono tabular-nums text-[10px] text-slate-400/90 hidden sm:inline">
              {slot.mode === 'adsense'
                ? 'Google AdSense'
                : slot.mode === 'other_network'
                ? adsConfig.otherNetworkName || 'Ad Network'
                : slot.mode === 'custom_banner'
                ? adsConfig.customSponsorName || 'Partner Banner'
                : 'Sponsored'}
            </span>
          </div>
        )}

        {/* CLS-Safe Reserved Ad Container */}
        <div
          style={{ minHeight: `${minHeight}px` }}
          className="w-full rounded-xl border border-slate-200/80 bg-white flex items-center justify-center overflow-hidden px-3 py-2.5"
        >
          {/* MODE 1: Live Google AdSense */}
          {hasLiveAdSense && (
            <div className="w-full text-center overflow-hidden">
              <ins
                ref={adInsRef}
                className="adsbygoogle"
                style={{
                  display: 'block',
                  minHeight: `${minHeight}px`,
                  maxHeight: `${maxHeight + 40}px`
                }}
                data-ad-client={publisherId}
                data-ad-slot={slotId}
                data-ad-format={slot.adFormat || 'auto'}
                data-full-width-responsive={slot.fullWidthResponsive !== false ? 'true' : 'false'}
              />
            </div>
          )}

          {/* MODE 2: Live Other Ad Network (Sandboxed iframe) */}
          {hasLiveOtherNetwork && (
            <iframe
              title={`Sponsored Ad - ${slot.nameBn}`}
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              style={{ height: `${maxHeight}px` }}
              className="w-full border-0 overflow-hidden bg-transparent"
              srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:sans-serif;}</style></head><body>${effectiveNetworkCode}</body></html>`}
            />
          )}

          {/* MODE 3: Live Custom Image Banner */}
          {hasLiveBanner && (
            <a
              href={effectiveBannerTarget}
              target={slot.openInNewTab !== false && effectiveBannerTarget !== '#' ? '_blank' : '_self'}
              rel="sponsored noopener noreferrer"
              className="block w-full text-center group"
            >
              <img
                src={effectiveBannerImage}
                alt={slot.altText || slot.nameBn}
                referrerPolicy="no-referrer"
                style={{ maxHeight: `${maxHeight}px` }}
                className="w-auto h-auto max-w-full object-contain mx-auto rounded-lg transition-opacity duration-150 group-hover:opacity-95"
              />
            </a>
          )}

          {/* MODE 4: Live Custom HTML / Script (Sandboxed iframe) */}
          {hasLiveHtml && (
            <iframe
              title={`Custom Widget - ${slot.nameBn}`}
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              style={{ height: `${maxHeight}px` }}
              className="w-full border-0 overflow-hidden bg-transparent"
              srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:sans-serif;}</style></head><body>${slot.htmlContent || ''}</body></html>`}
            />
          )}

          {/* LAYOUT PREVIEW FALLBACK (Only when explicitly enabled by admin) */}
          {!hasAnyLiveContent && adsConfig.showDemoPreviewWhenEmpty && (
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-slate-50 border border-dashed border-slate-300 text-slate-600">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-xs font-semibold text-slate-800">
                    <span>{slot.nameBn}</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500">
                      {slot.recommendedSizeBn}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    লেআউট প্রিভিউ মোড — লাইভ পাবলিশের আগে প্রিভিউ অপশন বন্ধ রাখুন।
                  </p>
                </div>
              </div>

              {(adsConfig.customDefaultTargetUrl || data.headerFooter?.developerUrl) ? (
                <a
                  href={adsConfig.customDefaultTargetUrl || data.headerFooter?.developerUrl}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold transition-colors shrink-0 whitespace-nowrap"
                >
                  <span>
                    {adsConfig.customSponsorNote ||
                      `সৌজন্যে: ${adsConfig.customSponsorName || data.profile.nameBn}`}
                  </span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-slate-600 border border-slate-200 text-[11px] font-semibold shrink-0 whitespace-nowrap">
                  {adsConfig.customSponsorNote || data.profile.nameBn}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
