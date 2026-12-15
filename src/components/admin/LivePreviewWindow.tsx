import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Maximize,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  Home,
  PanelRight,
  PanelLeft,
  PictureInPicture2,
  Maximize2,
  Minimize2,
  Minus,
  X,
  Plus,
  Copy,
  Link2,
  Link2Off,
  GripHorizontal,
  Globe,
  Lock,
  Printer,
  CornerDownLeft
} from 'lucide-react';
import {
  useSchool,
  getDynamicPageMetadata,
  resolvePublicRoute
} from '../../context/SchoolContext';
import { PageRoute } from '../../types/school';
import {
  InMemoryBrowserViewport,
  InMemoryBrowserViewportHandle
} from './InMemoryBrowserViewport';

export type PreviewWindowMode =
  | 'floating'
  | 'split-right'
  | 'split-left'
  | 'maximized'
  | 'minimized';

export type PreviewDeviceType = 'auto' | 'desktop' | 'tablet' | 'mobile';

interface LivePreviewWindowProps {
  isOpen: boolean;
  mode: PreviewWindowMode;
  onModeChange: (mode: PreviewWindowMode) => void;
  splitWidthPercent: number;
  onSplitWidthPercentChange: (pct: number) => void;
  onClose: () => void;
  activeAdminTab: string;
  requestedPreviewRoute?: { route: PageRoute; nonce: number } | null;
}

interface BrowserTabItem {
  id: string;
  route: PageRoute;
  rawPath: string;
  isUnknownRoute: boolean;
  historyStack: Array<{ route: PageRoute; rawPath: string; isUnknownRoute: boolean }>;
  historyIndex: number;
  languageOverride?: 'bn' | 'en';
  reloadNonce: number;
}

export const CMS_TAB_TO_ROUTE: Record<string, PageRoute> = {
  overview: '/',
  profile: '/about/',
  header_footer: '/',
  home_portal: '/',
  charter: '/charter/',
  staff: '/teachers/',
  committee: '/committee/',
  students: '/students/',
  academic: '/academics/',
  meritorious: '/meritorious/',
  online_school: '/online-school/',
  admission: '/admission/',
  fees: '/fees/',
  notices: '/notices/',
  recent_activities: '/',
  facilities: '/facilities/',
  media_manager: '/gallery/',
  customizer: '/',
  typography: '/',
  seo: '/',
  ads_monetization: '/',
  ads_placements: '/',
  ads_compliance: '/',
  ads_legal_pages: '/privacy-policy/',
  export: '/',
  banbeis: '/about/',
  users_roles: '/',
  maintenance: '/'
};

export const PREVIEW_ROUTES: Array<{ route: PageRoute; labelBn: string; labelEn: string }> = [
  { route: '/', labelBn: 'হোম পেজ', labelEn: 'Home' },
  { route: '/about/', labelBn: 'প্রতিষ্ঠান পরিচিতি ও ইতিহাস', labelEn: 'About & History' },
  { route: '/notices/', labelBn: 'ডিজিটাল নোটিশ বোর্ড', labelEn: 'Notice Board' },
  { route: '/charter/', labelBn: 'সিটিজেন চার্টার', labelEn: 'Citizen Charter' },
  { route: '/teachers/', labelBn: 'শিক্ষক ও কর্মচারী ডিরেক্টরি', labelEn: 'Teachers & Staff' },
  { route: '/committee/', labelBn: 'পরিচালনা পর্ষদ', labelEn: 'Managing Committee' },
  { route: '/former-committee/', labelBn: 'সাবেক পরিচালনা পর্ষদ', labelEn: 'Former Committee' },
  { route: '/students/', labelBn: 'শিক্ষার্থী পরিসংখ্যান', labelEn: 'Student Statistics' },
  { route: '/academics/', labelBn: 'একাডেমিক পোর্টাল', labelEn: 'Academic Portal' },
  { route: '/academic/overview/', labelBn: 'একাডেমিক পরিচিতি', labelEn: 'Academic Overview' },
  { route: '/academic/classes/', labelBn: 'শ্রেণি ও বিভাগ', labelEn: 'Classes & Departments' },
  { route: '/academic/curriculum/', labelBn: 'বিষয় ও শিক্ষাক্রম', labelEn: 'Subjects & Curriculum' },
  { route: '/academic/syllabus/', labelBn: 'সিলেবাস ও পাঠ্যসূচি', labelEn: 'Syllabus' },
  { route: '/academic/routine/', labelBn: 'ক্লাস রুটিন', labelEn: 'Class Routine' },
  { route: '/academic/exam-routine/', labelBn: 'পরীক্ষার সময়সূচি', labelEn: 'Exam Routine' },
  { route: '/academic/calendar/', labelBn: 'একাডেমিক ক্যালেন্ডার', labelEn: 'Academic Calendar' },
  { route: '/academic/assessment/', labelBn: 'পরীক্ষা ও মূল্যায়ন', labelEn: 'Assessment' },
  { route: '/academic/results/', labelBn: 'পরীক্ষার ফলাফল', labelEn: 'Results' },
  { route: '/academic/resources/', labelBn: 'পাঠ্যপুস্তক ও রিসোর্স', labelEn: 'Resources' },
  { route: '/academic/policies/', labelBn: 'একাডেমিক নীতিমালা', labelEn: 'Policies' },
  { route: '/academic/documents/', labelBn: 'ডাউনলোড ও ফরম', labelEn: 'Documents' },
  { route: '/meritorious/', labelBn: 'কৃতি শিক্ষার্থী ও বোর্ড ফলাফল', labelEn: 'Meritorious' },
  { route: '/online-school/', labelBn: 'অনলাইন স্কুল ও ক্লাস', labelEn: 'Online School' },
  { route: '/admission/', labelBn: 'ভর্তি তথ্য ও নির্দেশিকা', labelEn: 'Admission' },
  { route: '/admission/form', labelBn: 'অনলাইন ভর্তি ফরম (৫ পাতা)', labelEn: 'Online Admission Form' },
  { route: '/upobritti/form', labelBn: 'সমন্বিত উপবৃত্তি ফরম (HSP-MIS)', labelEn: 'Upobritti Stipend Form' },
  { route: '/fees/', labelBn: 'শ্রেণিভিত্তিক বেতন ও ফি', labelEn: 'Tuition & Fees' },
  { route: '/facilities/', labelBn: 'ক্যাম্পাস অবকাঠামো ও সুবিধা', labelEn: 'Facilities' },
  { route: '/gallery/', labelBn: 'ফটো গ্যালারি', labelEn: 'Photo Gallery' },
  { route: '/contact/', labelBn: 'যোগাযোগ ও অবস্থান', labelEn: 'Contact' },
  { route: '/privacy-policy/', labelBn: 'গোপনীয়তা নীতিমালা', labelEn: 'Privacy Policy' },
  { route: '/terms/', labelBn: 'ব্যবহারের শর্তাবলি', labelEn: 'Terms & Conditions' },
  { route: '/disclaimer/', labelBn: 'ডিসক্লেইমার ও তথ্যসূত্র', labelEn: 'Disclaimer' }
];

const FIXED_DEVICE_WIDTHS: Record<Exclude<PreviewDeviceType, 'auto'>, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390
};

const createTab = (
  route: PageRoute,
  rawPath?: string,
  isUnknownRoute = false,
  languageOverride?: 'bn' | 'en'
): BrowserTabItem => {
  const path = rawPath || route;
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    route,
    rawPath: path,
    isUnknownRoute,
    historyStack: [{ route, rawPath: path, isUnknownRoute }],
    historyIndex: 0,
    languageOverride,
    reloadNonce: 1
  };
};

export const LivePreviewWindow: React.FC<LivePreviewWindowProps> = ({
  isOpen,
  mode,
  onModeChange,
  splitWidthPercent,
  onSplitWidthPercentChange,
  onClose,
  activeAdminTab,
  requestedPreviewRoute
}) => {
  const { data, language } = useSchool();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const omniboxInputRef = useRef<HTMLInputElement | null>(null);
  const omniboxWrapRef = useRef<HTMLDivElement | null>(null);
  const viewportRefs = useRef<Record<string, InMemoryBrowserViewportHandle | null>>({});
  const prevNonMinimizedModeRef = useRef<Exclude<PreviewWindowMode, 'minimized'>>('split-right');
  const prevAdminTabRef = useRef<string>(activeAdminTab);
  const lastHandledRequestNonceRef = useRef<number>(0);

  // Device defaults: Auto-Fit on desktop/tablet (crisp full split width), Mobile on phones
  const [device, setDevice] = useState<PreviewDeviceType>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'auto'
  );
  const [autoSyncRoute, setAutoSyncRoute] = useState<boolean>(true);
  const [isReloadSpinning, setIsReloadSpinning] = useState<boolean>(false);

  // Multi-Tab Browser State
  const [tabs, setTabs] = useState<BrowserTabItem[]>(() => [
    createTab(CMS_TAB_TO_ROUTE[activeAdminTab] || '/')
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0].id);

  // Ensure activeTab always resolves safely
  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || tabs[0],
    [tabs, activeTabId]
  );

  // Editable URL Omnibox State
  const [urlDraft, setUrlDraft] = useState<string>(activeTab?.rawPath || '/');
  const [isOmniboxFocused, setIsOmniboxFocused] = useState<boolean>(false);
  const [suggestionIdx, setSuggestionIdx] = useState<number>(0);

  // Keep URL draft synced when switching tabs or navigating
  useEffect(() => {
    if (!isOmniboxFocused && activeTab) {
      setUrlDraft(activeTab.rawPath);
    }
  }, [activeTab?.id, activeTab?.rawPath, isOmniboxFocused]);

  // Close omnibox dropdown on outside click
  useEffect(() => {
    if (!isOmniboxFocused) return;
    const handleOutside = (e: MouseEvent) => {
      if (omniboxWrapRef.current && !omniboxWrapRef.current.contains(e.target as Node)) {
        setIsOmniboxFocused(false);
        setUrlDraft(activeTab?.rawPath || '/');
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isOmniboxFocused, activeTab?.rawPath]);

  // Filtered URL autocomplete suggestions
  const filteredRoutes = useMemo(() => {
    const q = urlDraft.trim().toLowerCase();
    if (!q || q === '/' || q === activeTab?.rawPath.toLowerCase()) {
      return PREVIEW_ROUTES;
    }
    return PREVIEW_ROUTES.filter(
      (r) =>
        r.route.toLowerCase().includes(q) ||
        r.labelBn.toLowerCase().includes(q) ||
        r.labelEn.toLowerCase().includes(q)
    );
  }, [urlDraft, activeTab?.rawPath]);

  // Floating window geometry
  const [floatRect, setFloatRect] = useState(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    const w = Math.min(860, Math.max(480, Math.round(vw * 0.54)));
    const h = Math.min(740, Math.max(480, Math.round(vh * 0.82)));
    return {
      x: Math.max(24, vw - w - 36),
      y: Math.max(64, Math.round((vh - h) / 2))
    };
  });
  const [floatSize, setFloatSize] = useState(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
    return {
      width: Math.min(860, Math.max(480, Math.round(vw * 0.54))),
      height: Math.min(740, Math.max(480, Math.round(vh * 0.82)))
    };
  });

  // Track stage dimensions for crisp desktop/tablet/mobile scaling
  const [stageSize, setStageSize] = useState({ width: 700, height: 600 });

  // Active pointer interaction shield
  const [interactionType, setInteractionType] = useState<
    null | 'drag' | 'resize-se' | 'resize-e' | 'resize-w' | 'resize-s' | 'split-resize'
  >(null);

  const interactionStartRef = useRef({
    clientX: 0,
    clientY: 0,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    splitPct: 48
  });

  useEffect(() => {
    if (mode !== 'minimized') {
      prevNonMinimizedModeRef.current = mode;
    }
  }, [mode]);

  // Observe preview stage dimensions
  useEffect(() => {
    if (!isOpen || mode === 'minimized') return;
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [isOpen, mode, floatSize.width, floatSize.height, splitWidthPercent]);

  // Tab navigation helper
  const navigateTab = useCallback(
    (
      tabId: string,
      targetRoute: PageRoute,
      options?: { rawPath?: string; isUnknownRoute?: boolean; recordHistory?: boolean }
    ) => {
      const nextRaw = options?.rawPath || targetRoute;
      const nextUnknown = Boolean(options?.isUnknownRoute);
      const shouldRecord = options?.recordHistory !== false;

      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== tabId) return tab;
          if (!shouldRecord) {
            return {
              ...tab,
              route: targetRoute,
              rawPath: nextRaw,
              isUnknownRoute: nextUnknown
            };
          }
          const sliced = tab.historyStack.slice(0, tab.historyIndex + 1);
          const last = sliced[sliced.length - 1];
          if (
            last &&
            last.route === targetRoute &&
            last.rawPath === nextRaw &&
            last.isUnknownRoute === nextUnknown
          ) {
            return {
              ...tab,
              route: targetRoute,
              rawPath: nextRaw,
              isUnknownRoute: nextUnknown
            };
          }
          const nextStack = [
            ...sliced,
            { route: targetRoute, rawPath: nextRaw, isUnknownRoute: nextUnknown }
          ];
          return {
            ...tab,
            route: targetRoute,
            rawPath: nextRaw,
            isUnknownRoute: nextUnknown,
            historyStack: nextStack,
            historyIndex: nextStack.length - 1
          };
        })
      );
    },
    []
  );

  // Auto-sync ONLY when the CMS tab actually changes (never fights manual user browsing)
  useEffect(() => {
    if (prevAdminTabRef.current === activeAdminTab) return;
    prevAdminTabRef.current = activeAdminTab;
    if (!isOpen || !autoSyncRoute || !activeTab) return;

    const mapped = CMS_TAB_TO_ROUTE[activeAdminTab] || '/';
    if (mapped !== activeTab.route || activeTab.isUnknownRoute) {
      navigateTab(activeTab.id, mapped, { rawPath: mapped, isUnknownRoute: false });
    }
  }, [activeAdminTab, autoSyncRoute, isOpen, activeTab, navigateTab]);

  // Explicit contextual route request triggered from a CMS module header
  useEffect(() => {
    if (!requestedPreviewRoute || !activeTab) return;
    if (requestedPreviewRoute.nonce === lastHandledRequestNonceRef.current) return;
    lastHandledRequestNonceRef.current = requestedPreviewRoute.nonce;
    navigateTab(activeTab.id, requestedPreviewRoute.route, {
      rawPath: requestedPreviewRoute.route,
      isUnknownRoute: false
    });
    setUrlDraft(requestedPreviewRoute.route);
  }, [requestedPreviewRoute, activeTab, navigateTab]);

  // Multi-tab operations
  const handleOpenNewTab = useCallback((initialRoute: PageRoute = '/') => {
    const newTab = createTab(initialRoute);
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    setUrlDraft(newTab.rawPath);
  }, []);

  const handleDuplicateActiveTab = useCallback(() => {
    if (!activeTab) return;
    const dup = createTab(
      activeTab.route,
      activeTab.rawPath,
      activeTab.isUnknownRoute,
      activeTab.languageOverride
    );
    setTabs((prev) => {
      const idx = prev.findIndex((t) => t.id === activeTab.id);
      if (idx === -1) return [...prev, dup];
      const next = [...prev];
      next.splice(idx + 1, 0, dup);
      return next;
    });
    setActiveTabId(dup.id);
  }, [activeTab]);

  const handleCloseTab = useCallback(
    (tabId: string, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      setTabs((prev) => {
        if (prev.length <= 1) {
          // Always keep at least one tab open (reset to home)
          const fresh = createTab('/');
          setActiveTabId(fresh.id);
          setUrlDraft('/');
          return [fresh];
        }
        const idx = prev.findIndex((t) => t.id === tabId);
        const remaining = prev.filter((t) => t.id !== tabId);
        if (tabId === activeTabId) {
          const nextTab = remaining[Math.min(idx, remaining.length - 1)] || remaining[0];
          setActiveTabId(nextTab.id);
          setUrlDraft(nextTab.rawPath);
        }
        return remaining;
      });
    },
    [activeTabId]
  );

  // History Navigation
  const canGoBack = Boolean(activeTab && activeTab.historyIndex > 0);
  const canGoForward = Boolean(
    activeTab && activeTab.historyIndex < activeTab.historyStack.length - 1
  );

  const handleBack = () => {
    if (!activeTab || !canGoBack) return;
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id || tab.historyIndex <= 0) return tab;
        const nextIdx = tab.historyIndex - 1;
        const entry = tab.historyStack[nextIdx];
        return {
          ...tab,
          route: entry.route,
          rawPath: entry.rawPath,
          isUnknownRoute: entry.isUnknownRoute,
          historyIndex: nextIdx
        };
      })
    );
  };

  const handleForward = () => {
    if (!activeTab || !canGoForward) return;
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id || tab.historyIndex >= tab.historyStack.length - 1) {
          return tab;
        }
        const nextIdx = tab.historyIndex + 1;
        const entry = tab.historyStack[nextIdx];
        return {
          ...tab,
          route: entry.route,
          rawPath: entry.rawPath,
          isUnknownRoute: entry.isUnknownRoute,
          historyIndex: nextIdx
        };
      })
    );
  };

  const handleReload = () => {
    if (!activeTab) return;
    setIsReloadSpinning(true);
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id ? { ...tab, reloadNonce: tab.reloadNonce + 1 } : tab
      )
    );
    viewportRefs.current[activeTab.id]?.scrollToTop();
    setTimeout(() => setIsReloadSpinning(false), 360);
  };

  const handleGoHome = () => {
    if (!activeTab) return;
    navigateTab(activeTab.id, '/', { rawPath: '/', isUnknownRoute: false });
  };

  const handlePrintTab = () => {
    if (!activeTab) return;
    viewportRefs.current[activeTab.id]?.print();
  };

  const handleLanguageChangeForTab = useCallback((tabId: string, lang: 'bn' | 'en') => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === tabId ? { ...tab, languageOverride: lang } : tab))
    );
  }, []);

  // Editable URL Omnibox submission
  const commitUrlInput = (rawVal: string) => {
    if (!activeTab) return;
    const resolved = resolvePublicRoute(rawVal);
    navigateTab(activeTab.id, resolved.route, {
      rawPath: resolved.displayPath,
      isUnknownRoute: resolved.isUnknown
    });
    setUrlDraft(resolved.displayPath);
    setIsOmniboxFocused(false);
    omniboxInputRef.current?.blur();
  };

  const handleOmniboxKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredRoutes.length > 0) {
        setSuggestionIdx((prev) => (prev + 1) % filteredRoutes.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredRoutes.length > 0) {
        setSuggestionIdx((prev) => (prev - 1 + filteredRoutes.length) % filteredRoutes.length);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOmniboxFocused(false);
      setUrlDraft(activeTab?.rawPath || '/');
      omniboxInputRef.current?.blur();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = urlDraft.trim();
      // If user typed a path directly (contains '/' or doesn't match a highlighted label search), honor exact path
      if (
        trimmed.startsWith('/') ||
        /^https?:\/\//i.test(trimmed) ||
        filteredRoutes.length === 0
      ) {
        commitUrlInput(trimmed);
      } else {
        const picked = filteredRoutes[suggestionIdx] || filteredRoutes[0];
        if (picked) {
          commitUrlInput(picked.route);
        } else {
          commitUrlInput(trimmed);
        }
      }
    }
  };

  // Global pointer handlers for smooth drag, resize, and split-divider resizing
  useEffect(() => {
    if (!interactionType) return;

    const handlePointerMove = (e: PointerEvent) => {
      const start = interactionStartRef.current;
      const dx = e.clientX - start.clientX;
      const dy = e.clientY - start.clientY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (interactionType === 'drag') {
        const nextX = Math.max(8, Math.min(vw - 180, start.x + dx));
        const nextY = Math.max(8, Math.min(vh - 72, start.y + dy));
        setFloatRect({ x: nextX, y: nextY });
      } else if (interactionType === 'resize-se') {
        const nextW = Math.max(380, Math.min(vw - start.x - 8, start.width + dx));
        const nextH = Math.max(400, Math.min(vh - start.y - 8, start.height + dy));
        setFloatSize({ width: nextW, height: nextH });
      } else if (interactionType === 'resize-e') {
        const nextW = Math.max(380, Math.min(vw - start.x - 8, start.width + dx));
        setFloatSize((prev) => ({ ...prev, width: nextW }));
      } else if (interactionType === 'resize-s') {
        const nextH = Math.max(400, Math.min(vh - start.y - 8, start.height + dy));
        setFloatSize((prev) => ({ ...prev, height: nextH }));
      } else if (interactionType === 'resize-w') {
        const clampedDx = Math.min(start.width - 380, Math.max(-(start.x - 8), dx));
        setFloatRect((prev) => ({ ...prev, x: start.x + clampedDx }));
        setFloatSize((prev) => ({ ...prev, width: start.width - clampedDx }));
      } else if (interactionType === 'split-resize') {
        const rawPct =
          mode === 'split-right'
            ? ((vw - e.clientX) / vw) * 100
            : (e.clientX / vw) * 100;
        const clampedPct = Math.max(30, Math.min(68, Math.round(rawPct * 10) / 10));
        onSplitWidthPercentChange(clampedPct);
      }
    };

    const handlePointerUp = () => {
      setInteractionType(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [interactionType, mode, onSplitWidthPercentChange]);

  const startInteraction = (
    type: NonNullable<typeof interactionType>,
    e: React.PointerEvent
  ) => {
    e.preventDefault();
    interactionStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      x: floatRect.x,
      y: floatRect.y,
      width: floatSize.width,
      height: floatSize.height,
      splitPct: splitWidthPercent
    };
    setInteractionType(type);
  };

  if (!isOpen || !activeTab) return null;

  // Minimized floating dock bar (anchored bottom-left)
  if (mode === 'minimized') {
    return (
      <div className="animate-workspace-modal fixed bottom-4 left-4 z-50 bg-white dark:bg-[#151f2b] border border-slate-300 dark:border-slate-700 shadow-lg rounded-xl px-3.5 py-2 flex items-center gap-3 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            লাইভ ব্রাউজার ({tabs.length})
          </span>
          <span className="text-slate-400 dark:text-slate-500 font-mono text-[11px] truncate max-w-[140px]">
            {activeTab.rawPath}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onModeChange(prevNonMinimizedModeRef.current)}
            className="px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 font-semibold cursor-pointer whitespace-nowrap"
          >
            ওপেন করুন
          </button>
          <button
            type="button"
            onClick={onClose}
            title="বন্ধ করুন"
            className="p-1 rounded text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Compute responsive viewport geometry
  const isAutoFit = device === 'auto';
  const targetWidth = isAutoFit ? stageSize.width : FIXED_DEVICE_WIDTHS[device];
  const stagePad = device === 'mobile' ? 16 : device === 'tablet' ? 14 : 0;
  const mobileBezelTop = device === 'mobile' ? 18 : 0;
  const availW = Math.max(240, stageSize.width - stagePad * 2);
  const availH = Math.max(240, stageSize.height - stagePad * 2);
  const innerAvailH = Math.max(200, availH - mobileBezelTop);

  const effectiveScale = isAutoFit
    ? 1
    : device === 'desktop' && availW >= targetWidth
    ? 1
    : Math.min(1, availW / targetWidth);

  const renderedFrameWidth = isAutoFit
    ? stageSize.width
    : device === 'desktop' && availW >= targetWidth
    ? availW
    : targetWidth;
  const scaledHeight = isAutoFit ? stageSize.height : Math.round(innerAvailH / effectiveScale);

  const domainDisplay = (data.profile.website || 'school.edu.bd')
    .replace(/^https?:\/\//i, '')
    .replace(/\/$/, '');

  const getTabTitle = (tab: BrowserTabItem): string => {
    if (tab.isUnknownRoute) return '৪০৪ — পাতা পাওয়া যায়নি';
    const meta = getDynamicPageMetadata(tab.route, data);
    const effectiveLang = tab.languageOverride ?? language;
    return effectiveLang === 'bn' ? meta.titleBn : meta.titleEn;
  };

  // Outer window positioning style based on mode
  const windowStyle: React.CSSProperties =
    mode === 'maximized'
      ? {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 50
        }
      : mode === 'split-right'
      ? {
          position: 'fixed',
          top: 56,
          right: 0,
          bottom: 0,
          width: `${splitWidthPercent}%`,
          zIndex: 40
        }
      : mode === 'split-left'
      ? {
          position: 'fixed',
          top: 56,
          left: 0,
          bottom: 0,
          width: `${splitWidthPercent}%`,
          zIndex: 40
        }
      : {
          position: 'fixed',
          top: floatRect.y,
          left: floatRect.x,
          width: floatSize.width,
          height: floatSize.height,
          zIndex: 50
        };

  return (
    <>
      {/* Invisible pointer shield during drag or resize so iframe never swallows pointermove */}
      {interactionType && (
        <div
          className={`fixed inset-0 z-[60] ${
            interactionType === 'drag'
              ? 'cursor-grabbing'
              : interactionType === 'split-resize' ||
                interactionType === 'resize-e' ||
                interactionType === 'resize-w'
              ? 'cursor-col-resize'
              : interactionType === 'resize-s'
              ? 'cursor-row-resize'
              : 'cursor-nwse-resize'
          }`}
        />
      )}

      <section
        aria-label="ইন-মেমরি মাল্টি-ট্যাব লাইভ ব্রাউজার প্রিভিউ"
        style={windowStyle}
        className={`flex flex-col bg-white dark:bg-[#111922] text-slate-900 dark:text-slate-100 overflow-hidden ${
          mode === 'floating'
            ? 'rounded-xl border border-slate-300 dark:border-slate-700 shadow-2xl'
            : mode === 'split-right'
            ? 'border-l border-slate-300 dark:border-slate-800 shadow-lg'
            : mode === 'split-left'
            ? 'border-r border-slate-300 dark:border-slate-800 shadow-lg'
            : ''
        }`}
      >
        {/* Split-Mode Draggable Resize Divider */}
        {mode === 'split-right' && (
          <div
            onPointerDown={(e) => startInteraction('split-resize', e)}
            title="ড্র্যাগ করে প্রিভিউ প্রস্থ পরিবর্তন করুন"
            className="absolute top-0 bottom-0 left-0 w-1.5 cursor-col-resize hover:bg-emerald-500/40 active:bg-emerald-600/70 transition-colors z-30"
          />
        )}
        {mode === 'split-left' && (
          <div
            onPointerDown={(e) => startInteraction('split-resize', e)}
            title="ড্র্যাগ করে প্রিভিউ প্রস্থ পরিবর্তন করুন"
            className="absolute top-0 bottom-0 right-0 w-1.5 cursor-col-resize hover:bg-emerald-500/40 active:bg-emerald-600/70 transition-colors z-30"
          />
        )}

        {/* ROW 1: REAL BROWSER TAB STRIP + WINDOW CONTROLS */}
        <div
          onPointerDown={(e) => {
            if (mode !== 'floating') return;
            const target = e.target as HTMLElement;
            if (target.closest('button, input, [data-tab-item="1"]')) return;
            startInteraction('drag', e);
          }}
          className={`h-10 px-2 pt-1.5 bg-slate-200/85 dark:bg-[#0d141d] border-b border-slate-300/80 dark:border-slate-800 flex items-end justify-between gap-2 shrink-0 select-none ${
            mode === 'floating' ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        >
          {/* Left + Center: Multi-Tab Strip */}
          <div className="flex items-end gap-1 min-w-0 flex-1 overflow-x-auto no-scrollbar">
            {mode === 'floating' && (
              <div className="pb-2 pl-1 pr-0.5 text-slate-400 shrink-0">
                <GripHorizontal className="w-3.5 h-3.5" />
              </div>
            )}

            {tabs.map((tab) => {
              const isTabActive = tab.id === activeTab.id;
              const title = getTabTitle(tab);
              return (
                <div
                  key={tab.id}
                  data-tab-item="1"
                  onClick={() => {
                    setActiveTabId(tab.id);
                    setUrlDraft(tab.rawPath);
                    setIsOmniboxFocused(false);
                  }}
                  onAuxClick={(e) => {
                    if (e.button === 1) {
                      e.preventDefault();
                      handleCloseTab(tab.id);
                    }
                  }}
                  title={`${title} (${tab.rawPath})`}
                  className={`group flex items-center gap-1.5 h-[30px] pl-2.5 pr-1.5 rounded-t-lg text-[11.5px] max-w-[170px] sm:max-w-[195px] min-w-[96px] shrink-0 cursor-pointer transition-colors border-t border-x ${
                    isTabActive
                      ? 'bg-white dark:bg-[#151f2b] border-slate-300/90 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold -mb-px z-10'
                      : 'bg-slate-200/50 dark:bg-[#111922]/70 border-transparent hover:bg-slate-100/80 dark:hover:bg-[#16202c] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {data.profile.logoUrl ? (
                    <img
                      src={data.profile.logoUrl}
                      alt=""
                      className="w-3.5 h-3.5 rounded-full object-contain shrink-0 bg-white"
                    />
                  ) : (
                    <Globe className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  )}
                  <span className="truncate flex-1">{title}</span>
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(tab.id, e)}
                    title="ট্যাব বন্ধ করুন"
                    className={`p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-opacity shrink-0 cursor-pointer ${
                      isTabActive ? 'opacity-80' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {/* New Tab (+) & Duplicate Tab Buttons */}
            <div className="flex items-center gap-0.5 pb-1 pl-0.5 shrink-0">
              <button
                type="button"
                onClick={() => handleOpenNewTab('/')}
                title="নতুন ব্রাউজার ট্যাব খুলুন (+)"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-300/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDuplicateActiveTab}
                title="বর্তমান ট্যাব ডুপ্লিকেট করুন"
                className="hidden sm:inline-flex p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-300/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Right: Window Split / Floating / Maximize / Minimize / Close Controls */}
          <div className="flex items-center gap-0.5 pb-1 shrink-0">
            <button
              type="button"
              onClick={() => onModeChange('split-left')}
              title="বামে স্প্লিট উইন্ডো"
              className={`hidden md:inline-flex p-1.5 rounded cursor-pointer transition-colors ${
                mode === 'split-left'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-300/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onModeChange('split-right')}
              title="ডানে স্প্লিট উইন্ডো"
              className={`hidden md:inline-flex p-1.5 rounded cursor-pointer transition-colors ${
                mode === 'split-right'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-300/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onModeChange('floating')}
              title="স্বাধীন ফ্লোটিং ব্রাউজার উইন্ডো"
              className={`hidden md:inline-flex p-1.5 rounded cursor-pointer transition-colors ${
                mode === 'floating'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-300/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
            </button>

            <span
              className="hidden md:inline-block w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() =>
                onModeChange(mode === 'maximized' ? 'split-right' : 'maximized')
              }
              title={mode === 'maximized' ? 'রিস্টোর করুন' : 'পূর্ণ পর্দায় দেখুন'}
              className="hidden md:inline-flex p-1.5 rounded text-slate-600 dark:text-slate-400 hover:bg-slate-300/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer transition-colors"
            >
              {mode === 'maximized' ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onModeChange('minimized')}
              title="মিনিমাইজ করুন"
              className="hidden md:inline-flex p-1.5 rounded text-slate-600 dark:text-slate-400 hover:bg-slate-300/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="প্রিভিউ উইন্ডো বন্ধ করুন"
              className="p-1.5 rounded text-slate-600 dark:text-slate-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 hover:text-rose-700 dark:hover:text-rose-400 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4 md:w-3.5 md:h-3.5" />
            </button>
          </div>
        </div>

        {/* ROW 2: REAL BROWSER NAVIGATION + EDITABLE SMART URL OMNIBOX + DEVICE SWITCHER */}
        <div className="h-10 px-2 bg-white dark:bg-[#151f2b] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 text-xs relative z-20">
          {/* Navigation Controls: Back / Forward / Reload / Home */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              disabled={!canGoBack}
              onClick={handleBack}
              title="পূর্ববর্তী পেইজ (Back)"
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canGoForward}
              onClick={handleForward}
              title="পরবর্তী পেইজ (Forward)"
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReload}
              title="ট্যাব রিলোড / রিসেট করুন"
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isReloadSpinning ? 'animate-spin' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={handleGoHome}
              title="হোম পেজ (/)"
              className="hidden sm:inline-flex p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Editable Real Browser URL Omnibox with Smart Autocomplete */}
          <div ref={omniboxWrapRef} className="flex-1 min-w-0 relative">
            <div
              onClick={() => omniboxInputRef.current?.focus()}
              className={`h-7 px-2.5 rounded-lg border flex items-center gap-1.5 transition-colors ${
                isOmniboxFocused
                  ? 'bg-white dark:bg-[#0d141d] border-[#005A43] dark:border-emerald-500 ring-2 ring-emerald-600/15'
                  : 'bg-slate-100/90 dark:bg-[#0d141d] border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <Lock className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span className="hidden lg:inline text-[11px] font-mono text-slate-400 dark:text-slate-500 shrink-0 select-none">
                https://{domainDisplay}
              </span>
              <input
                ref={omniboxInputRef}
                type="text"
                value={urlDraft}
                onChange={(e) => {
                  setUrlDraft(e.target.value);
                  setSuggestionIdx(0);
                }}
                onFocus={(e) => {
                  setIsOmniboxFocused(true);
                  setSuggestionIdx(0);
                  e.target.select();
                }}
                onKeyDown={handleOmniboxKeyDown}
                placeholder="/admission/ বা যেকোনো পেইজ লিখুন..."
                aria-label="ওয়েবসাইট URL অ্যাড্রেস বার"
                spellCheck={false}
                className="w-full min-w-0 bg-transparent text-[11.5px] font-mono text-slate-800 dark:text-slate-100 focus:outline-none truncate"
              />
              {isOmniboxFocused && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitUrlInput(urlDraft);
                  }}
                  title="এন্টার দিয়ে যান"
                  className="p-0.5 rounded text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 shrink-0 cursor-pointer"
                >
                  <CornerDownLeft className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Smart Route Autocomplete Dropdown */}
            {isOmniboxFocused && (
              <div className="absolute left-0 right-0 top-[calc(100%+4px)] bg-white dark:bg-[#151f2b] border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden z-50 max-h-64 overflow-y-auto">
                <div className="px-2.5 py-1.5 bg-slate-50 dark:bg-[#0d141d] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10.5px] text-slate-500 dark:text-slate-400">
                  <span>সরাসরি পাথ টাইপ করে Enter চাপুন অথবা পেইজ বাছাই করুন</span>
                  <span className="font-mono hidden sm:inline">↑↓ · Enter</span>
                </div>
                {filteredRoutes.length === 0 ? (
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitUrlInput(urlDraft);
                    }}
                    className="w-full px-3 py-2 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="font-mono text-slate-800 dark:text-slate-100 truncate">
                      {urlDraft.startsWith('/') ? urlDraft : `/${urlDraft}`}
                    </span>
                    <span className="text-[10.5px] text-amber-700 dark:text-amber-400 shrink-0">
                      সরাসরি খুলুন (404 টেস্টসহ)
                    </span>
                  </button>
                ) : (
                  filteredRoutes.map((item, idx) => {
                    const isHighlighted = idx === suggestionIdx;
                    const isCurrent = !activeTab.isUnknownRoute && activeTab.route === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          commitUrlInput(item.route);
                        }}
                        onMouseEnter={() => setSuggestionIdx(idx)}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                          isHighlighted
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Globe className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="font-medium truncate">{item.labelBn}</span>
                        </div>
                        <span
                          className={`font-mono text-[10.5px] shrink-0 ${
                            isCurrent
                              ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {item.route}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Right Controls: Device Viewport Switcher + Auto-Sync + Print */}
          <div className="flex items-center gap-1 shrink-0">
            <div
              className="inline-flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-[#0d141d] border border-slate-200 dark:border-slate-800"
              role="group"
              aria-label="ডিভাইস ভিউপোর্ট মোড"
            >
              <button
                type="button"
                onClick={() => setDevice('auto')}
                title="অটো-ফিট (স্বাভাবিক পূর্ণ ব্রাউজার প্রস্থ)"
                className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  device === 'auto'
                    ? 'bg-white dark:bg-[#1f2c3b] text-slate-900 dark:text-white shadow-2xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Maximize className="w-3 h-3" />
                <span className="hidden xl:inline">অটো</span>
              </button>
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                title="ডেস্কটপ (1280px)"
                className={`inline-flex items-center gap-1 px-1.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  device === 'desktop'
                    ? 'bg-white dark:bg-[#1f2c3b] text-slate-900 dark:text-white shadow-2xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDevice('tablet')}
                title="ট্যাবলেট (768px)"
                className={`inline-flex items-center gap-1 px-1.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  device === 'tablet'
                    ? 'bg-white dark:bg-[#1f2c3b] text-slate-900 dark:text-white shadow-2xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                title="মোবাইল (390px)"
                className={`inline-flex items-center gap-1 px-1.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  device === 'mobile'
                    ? 'bg-white dark:bg-[#1f2c3b] text-slate-900 dark:text-white shadow-2xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAutoSyncRoute((prev) => !prev)}
              title="চালু থাকলে সিএমএস-এর ট্যাব বদলালে সক্রিয় প্রিভিউ ট্যাব স্বয়ংক্রিয়ভাবে সংশ্লিষ্ট পেইজে যাবে"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border cursor-pointer transition-colors whitespace-nowrap ${
                autoSyncRoute
                  ? 'bg-[#0F4C3A] dark:bg-emerald-600 border-[#0F4C3A] dark:border-emerald-600 text-white'
                  : 'bg-white dark:bg-[#16202c] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {autoSyncRoute ? (
                <Link2 className="w-3 h-3" />
              ) : (
                <Link2Off className="w-3 h-3" />
              )}
              <span className="hidden lg:inline">অটো-সিঙ্ক</span>
            </button>

            <button
              type="button"
              onClick={handlePrintTab}
              title="বর্তমান পেইজ প্রিন্ট করুন"
              className="hidden sm:inline-flex p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* LIVE WEBSITE VIEWPORT STAGE (All Open Tabs Stay Mounted & Stateful!) */}
        <div
          ref={stageRef}
          className={`flex-1 min-h-0 relative overflow-hidden ${
            isAutoFit || device === 'desktop'
              ? 'bg-white'
              : 'bg-slate-100 dark:bg-[#0b1117] flex items-center justify-center'
          }`}
        >
          <div
            style={
              isAutoFit || device === 'desktop'
                ? {
                    width: '100%',
                    height: '100%'
                  }
                : {
                    width: Math.round(targetWidth * effectiveScale),
                    height: Math.min(
                      availH,
                      Math.round(scaledHeight * effectiveScale) + mobileBezelTop
                    )
                  }
            }
            className={
              isAutoFit || device === 'desktop'
                ? 'bg-white flex flex-col overflow-hidden relative'
                : 'bg-white rounded-xl border border-slate-300 dark:border-slate-700 shadow-md overflow-hidden flex flex-col relative'
            }
          >
            {device === 'mobile' && (
              <div className="h-[18px] bg-slate-900 flex items-center justify-center shrink-0">
                <div className="w-12 h-1 rounded-full bg-slate-700" />
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-hidden relative">
              <div
                style={
                  isAutoFit
                    ? { width: '100%', height: '100%' }
                    : {
                        width: renderedFrameWidth,
                        height: scaledHeight,
                        transform:
                          effectiveScale < 0.999 ? `scale(${effectiveScale})` : undefined,
                        transformOrigin: 'top left'
                      }
                }
                className="bg-white relative w-full h-full"
              >
                {tabs.map((tab) => {
                  const isTabActive = tab.id === activeTab.id;
                  return (
                    <div
                      key={tab.id}
                      aria-hidden={!isTabActive}
                      className={
                        isTabActive
                          ? 'relative z-10 w-full h-full'
                          : 'absolute inset-0 z-0 opacity-0 pointer-events-none'
                      }
                    >
                      <InMemoryBrowserViewport
                        ref={(handle) => {
                          viewportRefs.current[tab.id] = handle;
                        }}
                        tabId={tab.id}
                        route={tab.route}
                        isUnknownRoute={tab.isUnknownRoute}
                        languageOverride={tab.languageOverride}
                        reloadNonce={tab.reloadNonce}
                        onNavigate={(nextRoute) =>
                          navigateTab(tab.id, nextRoute, {
                            rawPath: nextRoute,
                            isUnknownRoute: false
                          })
                        }
                        onOpenInNewTab={(nextRoute) => handleOpenNewTab(nextRoute)}
                        onLanguageChange={(lang) =>
                          handleLanguageChangeForTab(tab.id, lang)
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Mode Edge & Corner Resize Handles */}
        {mode === 'floating' && (
          <>
            <div
              onPointerDown={(e) => startInteraction('resize-e', e)}
              className="absolute top-10 bottom-3 right-0 w-1.5 cursor-col-resize z-30"
            />
            <div
              onPointerDown={(e) => startInteraction('resize-w', e)}
              className="absolute top-10 bottom-3 left-0 w-1.5 cursor-col-resize z-30"
            />
            <div
              onPointerDown={(e) => startInteraction('resize-s', e)}
              className="absolute bottom-0 left-3 right-3 h-1.5 cursor-row-resize z-30"
            />
            <div
              onPointerDown={(e) => startInteraction('resize-se', e)}
              title="ড্র্যাগ করে উইন্ডো ছোট-বড় করুন"
              className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-30 flex items-end justify-end p-0.5"
            >
              <span className="w-2.5 h-2.5 border-r-2 border-b-2 border-slate-400 rounded-br-[2px]" />
            </div>
          </>
        )}
      </section>
    </>
  );
};
