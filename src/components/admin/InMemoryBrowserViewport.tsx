import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useImperativeHandle,
  forwardRef
} from 'react';
import { createPortal } from 'react-dom';
import {
  useSchool,
  SchoolPreviewContextOverride,
  resolvePublicRoute
} from '../../context/SchoolContext';
import { PublicWebsiteView } from '../public/PublicWebsiteView';
import { PageRoute } from '../../types/school';
import { applyTypographyToRoot } from '../../utils/typographyEngine';

const INITIAL_SRCDOC =
  '<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body class="bg-slate-50 text-slate-800 antialiased" style="margin:0;padding:0;"></body></html>';

export interface InMemoryBrowserViewportHandle {
  scrollToTop: () => void;
  print: () => void;
}

interface InMemoryBrowserViewportProps {
  tabId: string;
  route: PageRoute;
  isUnknownRoute: boolean;
  languageOverride?: 'bn' | 'en';
  reloadNonce: number;
  onNavigate: (route: PageRoute) => void;
  onOpenInNewTab: (route: PageRoute) => void;
  onLanguageChange: (lang: 'bn' | 'en') => void;
}

/**
 * Zero-network In-Memory Browser Viewport.
 * Renders the live PublicWebsiteView directly via React Portal into an isolated blank document
 * so CSS media queries (desktop/tablet/mobile), position:fixed modals, sticky headers,
 * forms, calculators, and 0ms live CMS state updates work identically to a real browser tab.
 */
export const InMemoryBrowserViewport = forwardRef<
  InMemoryBrowserViewportHandle,
  InMemoryBrowserViewportProps
>(
  (
    {
      tabId,
      route,
      isUnknownRoute,
      languageOverride,
      reloadNonce,
      onNavigate,
      onOpenInNewTab,
      onLanguageChange
    },
    ref
  ) => {
    const { data, language } = useSchool();
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
    const prevRouteRef = useRef<string>(`${route}:${isUnknownRoute}`);

    /**
     * Differential style synchronization (zero flicker / zero FOUC):
     * - Existing <link rel="stylesheet"> tags stay mounted and are never torn down.
     * - Inline <style> blocks are updated in-place only when textContent changes.
     */
    const syncStylesIntoDocument = useCallback((targetDoc: Document) => {
      const targetHead = targetDoc.head;
      if (!targetHead) return;

      // 1. Ensure all parent stylesheet/preconnect links exist in targetHead without duplicating
      const existingLinkHrefs = new Set<string>();
      targetHead
        .querySelectorAll('link[data-edusite-link="1"]')
        .forEach((el) => {
          const href = (el as HTMLLinkElement).getAttribute('data-resolved-href');
          if (href) existingLinkHrefs.add(href);
        });

      document.head
        .querySelectorAll('link[rel="stylesheet"], link[rel="preconnect"]')
        .forEach((node) => {
          const origLink = node as HTMLLinkElement;
          const rawHref = origLink.getAttribute('href');
          if (!rawHref) return;
          let resolvedHref = rawHref;
          try {
            resolvedHref = new URL(rawHref, window.location.href).href;
          } catch {
            // keep rawHref
          }
          const key = `${origLink.rel}:${resolvedHref}`;
          if (existingLinkHrefs.has(key)) return;

          const clone = targetDoc.createElement('link');
          clone.setAttribute('data-edusite-link', '1');
          clone.setAttribute('data-resolved-href', key);
          clone.rel = origLink.rel;
          clone.href = resolvedHref;
          if (origLink.crossOrigin) clone.crossOrigin = origLink.crossOrigin;
          targetHead.appendChild(clone);
          existingLinkHrefs.add(key);
        });

      // 2. Diff inline <style> blocks in place by index
      const parentStyles = Array.from(document.head.querySelectorAll('style'));
      const targetStyles = Array.from(
        targetHead.querySelectorAll('style[data-edusite-style="1"]')
      );

      parentStyles.forEach((parentStyle, idx) => {
        const cssText = parentStyle.textContent || '';
        const existing = targetStyles[idx];
        if (existing) {
          if (existing.textContent !== cssText) {
            existing.textContent = cssText;
          }
        } else {
          const clone = targetDoc.createElement('style');
          clone.setAttribute('data-edusite-style', '1');
          clone.textContent = cssText;
          targetHead.appendChild(clone);
        }
      });

      // Trim any extra stale cloned <style> nodes
      for (let i = parentStyles.length; i < targetStyles.length; i++) {
        targetStyles[i].remove();
      }
    }, []);

    const syncThemeVars = useCallback(
      (targetDoc: Document) => {
        const root = targetDoc.documentElement;
        if (!root) return;
        // Always keep public preview free of CMS dark mode class
        root.classList.remove('dark');
        root.lang = languageOverride ?? language;

        const primary = data.theme?.primaryColor || '#005A43';
        const primaryDark = data.theme?.primaryDarkColor || '#004433';
        const accent = data.theme?.accentColor || '#D97706';

        root.style.setProperty('--theme-primary', primary);
        root.style.setProperty('--theme-primary-dark', primaryDark);
        root.style.setProperty('--theme-accent', accent);
        applyTypographyToRoot(root, data.theme);
      },
      [data.theme, language, languageOverride]
    );

    const bootstrapDocument = useCallback(() => {
      const iframe = iframeRef.current;
      if (!iframe) return;
      const doc = iframe.contentDocument;
      if (!doc || !doc.body) return;

      syncStylesIntoDocument(doc);
      syncThemeVars(doc);

      let container = doc.getElementById('edusite-preview-root');
      if (!container) {
        container = doc.createElement('div');
        container.id = 'edusite-preview-root';
        doc.body.innerHTML = '';
        doc.body.appendChild(container);
      }
      setMountNode(container);
    }, [syncStylesIntoDocument, syncThemeVars]);

    // Initialize immediately if srcDoc is already ready
    useEffect(() => {
      const iframe = iframeRef.current;
      if (iframe?.contentDocument?.readyState === 'complete') {
        bootstrapDocument();
      }
    }, [bootstrapDocument]);

    // Keep theme CSS variables synced whenever CMS theme changes (0ms live update)
    useEffect(() => {
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        syncThemeVars(doc);
      }
    }, [syncThemeVars]);

    // Watch parent <head> ONLY for <style> or stylesheet <link> mutations (ignores meta/title updates)
    useEffect(() => {
      if (!mountNode) return;
      let rafId = 0;
      const observer = new MutationObserver((mutations) => {
        const hasStyleMutation = mutations.some((m) => {
          if (m.type === 'characterData') {
            return m.target.parentElement?.tagName === 'STYLE';
          }
          const nodes = [...Array.from(m.addedNodes), ...Array.from(m.removedNodes)];
          return nodes.some((n) => {
            if (n.nodeType !== Node.ELEMENT_NODE) return false;
            const el = n as HTMLElement;
            return (
              el.tagName === 'STYLE' ||
              (el.tagName === 'LINK' && el.getAttribute('rel') === 'stylesheet')
            );
          });
        });
        if (!hasStyleMutation) return;

        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const doc = iframeRef.current?.contentDocument;
          if (doc) {
            syncStylesIntoDocument(doc);
          }
        });
      });
      observer.observe(document.head, {
        childList: true,
        subtree: true,
        characterData: true
      });
      return () => {
        cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }, [mountNode, syncStylesIntoDocument]);

    // Support Ctrl+Click / Cmd+Click / Middle-Click on internal links to open in a new browser tab
    useEffect(() => {
      const doc = iframeRef.current?.contentDocument;
      if (!doc || !mountNode) return;

      const handleModifiedClick = (e: MouseEvent) => {
        const isMiddle = e.type === 'auxclick' && e.button === 1;
        const isModPrimary = e.type === 'click' && (e.ctrlKey || e.metaKey);
        if (!isMiddle && !isModPrimary) return;

        const target = e.target as HTMLElement | null;
        const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
        if (!anchor) return;

        const rawHref = anchor.getAttribute('href') || '';
        if (
          !rawHref ||
          rawHref.startsWith('#') ||
          rawHref.startsWith('mailto:') ||
          rawHref.startsWith('tel:') ||
          /^https?:\/\//i.test(rawHref)
        ) {
          return;
        }

        const resolved = resolvePublicRoute(rawHref);
        if (!resolved.isUnknown) {
          e.preventDefault();
          e.stopPropagation();
          onOpenInNewTab(resolved.route);
        }
      };

      doc.addEventListener('click', handleModifiedClick, true);
      doc.addEventListener('auxclick', handleModifiedClick, true);
      return () => {
        doc.removeEventListener('click', handleModifiedClick, true);
        doc.removeEventListener('auxclick', handleModifiedClick, true);
      };
    }, [mountNode, onOpenInNewTab]);

    // Smoothly scroll preview tab to top when navigating between routes
    useEffect(() => {
      const routeSig = `${route}:${isUnknownRoute}`;
      if (prevRouteRef.current !== routeSig) {
        prevRouteRef.current = routeSig;
        try {
          iframeRef.current?.contentWindow?.scrollTo({ top: 0, behavior: 'smooth' });
        } catch {
          // ignore
        }
      }
    }, [route, isUnknownRoute]);

    const scrollTabToTop = useCallback(() => {
      try {
        iframeRef.current?.contentWindow?.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        // ignore
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        scrollToTop: scrollTabToTop,
        print: () => {
          try {
            iframeRef.current?.contentWindow?.focus();
            iframeRef.current?.contentWindow?.print();
          } catch {
            window.print();
          }
        }
      }),
      [scrollTabToTop]
    );

    return (
      <>
        <iframe
          ref={iframeRef}
          srcDoc={INITIAL_SRCDOC}
          onLoad={bootstrapDocument}
          title={`লাইভ ওয়েবসাইট প্রিভিউ — ${tabId}`}
          className="w-full h-full border-0 bg-white block"
        />
        {mountNode &&
          createPortal(
            <SchoolPreviewContextOverride
              route={route}
              isUnknownRoute={isUnknownRoute}
              languageOverride={languageOverride}
              onLanguageChange={onLanguageChange}
              onNavigate={onNavigate}
            >
              <PublicWebsiteView key={reloadNonce} onScrollToTop={scrollTabToTop} />
            </SchoolPreviewContextOverride>,
            mountNode
          )}
      </>
    );
  }
);

InMemoryBrowserViewport.displayName = 'InMemoryBrowserViewport';
