import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  Building2,
  Home,
  Image,
  Globe,
  Users,
  BookOpen,
  ClipboardList,
  Palette,
  Settings,
  ArrowLeft,
  ExternalLink,
  Download,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  ArrowRight,
  FileUp,
  Columns2,
  Search,
  Command,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize2,
  Minimize2,
  ChevronDown,
  Save,
  Check,
  BadgeDollarSign,
  LayoutDashboard
} from 'lucide-react';
import { CmsOverviewDashboard } from './CmsOverviewDashboard';
import { ProfileEditor } from './ProfileEditor';
import { HeaderFooterManager } from './HeaderFooterManager';
import { HomePortalManager } from './HomePortalManager';
import { RecentActivitiesManager } from './RecentActivitiesManager';
import { OnlineSchoolManager } from './OnlineSchoolManager';
import { NoticeManager } from './NoticeManager';
import { StaffManager } from './StaffManager';
import { CommitteeManager } from './CommitteeManager';
import { StudentStatsManager } from './StudentStatsManager';
import { MeritoriousManager } from './MeritoriousManager';
import { AcademicManager } from './AcademicManager';
import { AdmissionManager } from './AdmissionManager';
import { FeesManager } from './FeesManager';
import { FacilitiesGalleryManager } from './FacilitiesGalleryManager';
import { PageCustomizer } from './PageCustomizer';
import { TypographyManager } from './TypographyManager';
import { SeoSettingsManager } from './SeoSettingsManager';
import { BanbeisReportViewer } from './BanbeisReportViewer';
import { DeployExportManager } from './DeployExportManager';
import { CitizenCharterManager } from './CitizenCharterManager';
import { AdsMonetizationManager } from './AdsMonetizationManager';
import { MediaManager } from './MediaManager';
import { UserRoleManager } from './UserRoleManager';
import { MaintenanceManager } from './MaintenanceManager';
import { CmsLoginGate } from './CmsLoginGate';
import { SmartDataImporterModal } from './SmartDataImporterModal';
import {
  LivePreviewWindow,
  PreviewWindowMode,
  CMS_TAB_TO_ROUTE,
  PREVIEW_ROUTES
} from './LivePreviewWindow';
import { PageRoute } from '../../types/school';
import { WorkspaceCommandPalette } from '../shared/WorkspaceCommandPalette';
import { useWorkspacePrefs } from '../../hooks/useWorkspacePrefs';
import { ROLE_DEFINITIONS } from '../../utils/hostingSystemDefaults';
import { triggerGlobalCmsSave } from '../../utils/cmsSaveBridge';
import {
  evaluateEssentialActionPlan,
  triggerActionFieldFocus,
  ActionPlanTask
} from '../../utils/actionPlanEngine';

const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

interface CmsSubTabDef {
  id: string;
  labelBn: string;
  legacyIds?: string[];
}

interface CmsSectionDef {
  id: string;
  group: 'public' | 'system';
  labelBn: string;
  icon: React.ComponentType<{ className?: string }>;
  tabs: CmsSubTabDef[];
}

const LEGACY_TAB_MAP: Record<string, string> = {
  meritorious_academic: 'meritorious',
  ads_service_package: 'ads_monetization',
  ads_monetization_settings: 'ads_monetization'
};

export const AdminDashboard: React.FC = () => {
  const {
    activeAdminTab,
    setActiveAdminTab,
    navigateTo,
    data,
    projects,
    activeProjectId,
    switchProject,
    isStandaloneMode,
    currentCmsUser,
    logoutCmsUser,
    switchCmsUserQuick,
    serverSyncStatus
  } = useSchool();

  const {
    isDark,
    sidebarCollapsed,
    focusMode,
    toggleTheme,
    toggleSidebarCollapsed,
    toggleFocusMode,
    setFocusMode
  } = useWorkspacePrefs();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedSectionId, setMobileExpandedSectionId] = useState<string | null>(null);
  const [mobileActionOpen, setMobileActionOpen] = useState(false);
  const [smartImportOpen, setSmartImportOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<PreviewWindowMode>('split-right');
  const [previewRouteRequest, setPreviewRouteRequest] = useState<{
    route: PageRoute;
    nonce: number;
  } | null>(null);
  const [splitWidthPercent, setSplitWidthPercent] = useState<number>(44);
  const [mobileSavedPulse, setMobileSavedPulse] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const editorContainerRef = useRef<HTMLDivElement | null>(null);

  const isSplitRight = previewOpen && previewMode === 'split-right';
  const isSplitLeft = previewOpen && previewMode === 'split-left';
  const isSplitMode = isSplitRight || isSplitLeft;
  const isCompactSidebar = sidebarCollapsed || isSplitMode;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Global keyboard shortcuts: Ctrl+K for Command Palette, Esc to exit Focus Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        e.key === 'Escape' &&
        focusMode &&
        !commandOpen &&
        !smartImportOpen
      ) {
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusMode, commandOpen, smartImportOpen, setFocusMode]);

  const normalizedActiveTab = LEGACY_TAB_MAP[activeAdminTab] || activeAdminTab || 'overview';

  // Core Sections ordered in exact Public Website sequence first, followed by Design & System settings
  const totalApplicationsCount =
    (data.admissionPortal?.applications?.length || 0) +
    (data.upobrittiApplications?.length || 0);

  const rawSections: CmsSectionDef[] = useMemo(
    () => [
      {
        id: 'overview',
        group: 'public',
        labelBn: 'ওভারভিউ',
        icon: LayoutDashboard,
        tabs: [
          { id: 'overview', labelBn: 'ড্যাশবোর্ড ও ট্রাফিক' }
        ]
      },
      {
        id: 'header_home',
        group: 'public',
        labelBn: 'হেডার, ফুটার ও হোমপেজ',
        icon: Home,
        tabs: [
          { id: 'header_footer', labelBn: 'লোগো, হেডার ও ফুটার' },
          { id: 'home_portal', labelBn: 'স্লাইডার, সেবাবক্স ও জরুরি নম্বর' },
          { id: 'recent_activities', labelBn: 'সাম্প্রতিক কার্যক্রম' }
        ]
      },
      {
        id: 'institution_notices',
        group: 'public',
        labelBn: 'প্রতিষ্ঠান ও নোটিশ',
        icon: Building2,
        tabs: [
          { id: 'profile', labelBn: 'প্রতিষ্ঠান পরিচিতি ও বাণী' },
          { id: 'notices', labelBn: `নোটিশ বোর্ড (${toBnDigits(data.notices.length)})` },
          { id: 'charter', labelBn: 'সিটিজেন চার্টার' }
        ]
      },
      {
        id: 'people',
        group: 'public',
        labelBn: 'শিক্ষক ও পরিচালনা পর্ষদ',
        icon: Users,
        tabs: [
          { id: 'staff', labelBn: `শিক্ষক ও কর্মচারী (${toBnDigits(data.staff.length)})` },
          { id: 'committee', labelBn: 'পরিচালনা পর্ষদ' }
        ]
      },
      {
        id: 'academics',
        group: 'public',
        labelBn: 'শিক্ষার্থী ও একাডেমিক',
        icon: BookOpen,
        tabs: [
          { id: 'students', labelBn: 'শিক্ষার্থী পরিসংখ্যান' },
          { id: 'academic', labelBn: 'একাডেমিক পোর্টাল' },
          { id: 'meritorious', labelBn: 'বোর্ড ফলাফল ও কৃতি' },
          { id: 'online_school', labelBn: 'অনলাইন স্কুল ও ক্লাস' }
        ]
      },
      {
        id: 'admissions_fees',
        group: 'public',
        labelBn: 'ভর্তি, উপবৃত্তি ও ফি',
        icon: ClipboardList,
        tabs: [
          {
            id: 'admission',
            labelBn:
              totalApplicationsCount > 0
                ? `ভর্তি ও উপবৃত্তি (${toBnDigits(totalApplicationsCount)})`
                : 'ভর্তি ও উপবৃত্তি'
          },
          { id: 'fees', labelBn: 'শ্রেণিভিত্তিক বেতন ও ফি' }
        ]
      },
      {
        id: 'campus_media',
        group: 'public',
        labelBn: 'অবকাঠামো ও গ্যালারি',
        icon: Image,
        tabs: [
          { id: 'facilities', labelBn: 'অবকাঠামো ও গ্যালারি' },
          {
            id: 'media_manager',
            labelBn: `মিডিয়া লাইব্রেরি (${toBnDigits(data.mediaLibrary?.length || 0)})`
          }
        ]
      },
      {
        id: 'appearance',
        group: 'system',
        labelBn: 'ডিজাইন ও টাইপোগ্রাফি',
        icon: Palette,
        tabs: [
          { id: 'customizer', labelBn: 'থিম ও সেকশন' },
          { id: 'typography', labelBn: 'ফন্ট ও টাইপোগ্রাফি' }
        ]
      },
      {
        id: 'seo_monetization',
        group: 'system',
        labelBn: 'এসইও ও মনিটাইজেশন',
        icon: BadgeDollarSign,
        tabs: [
          { id: 'seo', labelBn: 'এসইও ও মেটাডাটা' },
          {
            id: 'ads_monetization',
            labelBn: 'মনিটাইজেশন ও ক্রেডেনশিয়াল',
            legacyIds: ['ads_service_package', 'ads_monetization_settings']
          },
          { id: 'ads_placements', labelBn: 'প্লেসমেন্ট ও ভিজিটর সুরক্ষা' },
          { id: 'ads_compliance', labelBn: 'পলিসি ও কমপ্লায়েন্স' },
          { id: 'ads_legal_pages', labelBn: 'আইনি পাতা ও ads.txt' }
        ]
      },
      {
        id: 'settings_publish',
        group: 'system',
        labelBn: 'পাবলিশ ও সিস্টেম',
        icon: Settings,
        tabs: [
          { id: 'export', labelBn: 'পাবলিশ ও এক্সপোর্ট' },
          { id: 'banbeis', labelBn: 'ব্যানবেইস রিপোর্ট' },
          { id: 'users_roles', labelBn: 'ইউজার ও রোল' },
          { id: 'maintenance', labelBn: 'ডেমো ও রিসেট', legacyIds: ['export'] }
        ]
      }
    ],
    [data.staff.length, data.notices.length, data.mediaLibrary?.length, totalApplicationsCount]
  );

  // Filter sections and tabs strictly by active user RBAC permissions
  const allowedModuleSet = useMemo(() => {
    if (!currentCmsUser) return undefined;
    const allowedList = Array.isArray(currentCmsUser.allowedModules)
      ? currentCmsUser.allowedModules
      : ROLE_DEFINITIONS[currentCmsUser.role]?.defaultModules || [];
    const set = new Set(allowedList);
    set.add('overview');
    if (currentCmsUser.role === 'super_admin' || set.has('customizer')) {
      set.add('typography');
    }
    if (currentCmsUser.role === 'super_admin' || set.has('ads_monetization')) {
      set.add('ads_monetization');
      set.add('ads_placements');
      set.add('ads_compliance');
      set.add('ads_legal_pages');
    }
    return set;
  }, [currentCmsUser]);

  const sections = useMemo(() => {
    if (!allowedModuleSet) {
      return rawSections;
    }

    return rawSections
      .map((section) => ({
        ...section,
        tabs: section.tabs.filter(
          (tab) =>
            allowedModuleSet.has(tab.id) ||
            (tab.legacyIds ? tab.legacyIds.some((lid) => allowedModuleSet.has(lid)) : false)
        )
      }))
      .filter((section) => section.tabs.length > 0);
  }, [rawSections, allowedModuleSet]);

  const permittedTabs = useMemo(
    () => sections.flatMap((section) => section.tabs),
    [sections]
  );

  const commandPaletteModules = useMemo(
    () =>
      sections.flatMap((sec) =>
        sec.tabs.map((tab) => ({
          id: tab.id,
          labelBn: tab.labelBn,
          sectionBn: sec.labelBn
        }))
      ),
    [sections]
  );

  const canPublish = useMemo(
    () => permittedTabs.some((t) => t.id === 'export'),
    [permittedTabs]
  );

  // Mobile Drawer Sections (omit 'export' tab inside mobile drawer so Publish never duplicates the Footer Nav)
  const mobileDrawerSections = useMemo(
    () =>
      sections
        .map((sec) => ({
          ...sec,
          labelBn: sec.id === 'settings_publish' ? 'সেটিংস ও রিপোর্ট' : sec.labelBn,
          tabs: sec.tabs.filter((t) => t.id !== 'export')
        }))
        .filter((sec) => sec.tabs.length > 0),
    [sections]
  );

  // Real-time Action Plan Evaluation filtered by permitted modules
  const actionPlan = useMemo(
    () => evaluateEssentialActionPlan(data, allowedModuleSet),
    [data, allowedModuleSet]
  );

  const pendingActionTasks = useMemo(
    () => actionPlan.tasks.filter((t) => !t.completed),
    [actionPlan.tasks]
  );

  const handleJumpToTask = (task: ActionPlanTask) => {
    setMobileMenuOpen(false);
    setMobileActionOpen(false);
    setActiveAdminTab(task.moduleId);
    triggerActionFieldFocus({
      moduleId: task.moduleId,
      anchorId: task.anchorId,
      subTab: task.subTab,
      autoOpenForm: task.autoOpenForm
    });
  };

  // Ensure active tab is permitted for current role
  useEffect(() => {
    if (permittedTabs.length === 0) return;
    const isPermitted = permittedTabs.some((t) => t.id === normalizedActiveTab);
    if (!isPermitted) {
      setActiveAdminTab(permittedTabs[0].id);
    }
  }, [permittedTabs, normalizedActiveTab, setActiveAdminTab]);

  const activeSection = useMemo(
    () =>
      sections.find((sec) =>
        sec.tabs.some((tab) => tab.id === normalizedActiveTab)
      ) || sections[0],
    [sections, normalizedActiveTab]
  );

  const activeTabObj = useMemo(
    () => permittedTabs.find((t) => t.id === normalizedActiveTab),
    [permittedTabs, normalizedActiveTab]
  );

  // Auto-expand active section whenever mobile hamburger drawer opens
  useEffect(() => {
    if (mobileMenuOpen && activeSection) {
      setMobileExpandedSectionId(activeSection.id);
    }
  }, [mobileMenuOpen, activeSection]);

  // Gate CMS with login screen when Standalone Mode or Login Lock is enabled
  const requiresAuthGate =
    (isStandaloneMode || data.hostingConfig?.requireCmsLogin) && !currentCmsUser;

  if (requiresAuthGate) {
    return <CmsLoginGate onBackToPublicSite={() => navigateTo('/')} />;
  }

  const handleSelectSection = (section: CmsSectionDef) => {
    const alreadyInSection = section.tabs.some((t) => t.id === normalizedActiveTab);
    if (!alreadyInSection && section.tabs.length > 0) {
      setActiveAdminTab(section.tabs[0].id);
    }
    setMobileMenuOpen(false);
  };

  const openContextualPreview = (targetRoute: PageRoute) => {
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobileViewport) {
      setPreviewMode('maximized');
    } else if (!previewOpen || previewMode === 'minimized') {
      setPreviewMode('split-right');
    }
    setMobileMenuOpen(false);
    setMobileActionOpen(false);
    setPreviewOpen(true);
    setPreviewRouteRequest({ route: targetRoute, nonce: Date.now() });
  };

  const mappedPublicRoute: PageRoute = CMS_TAB_TO_ROUTE[normalizedActiveTab] || '/';
  const mappedPublicLabel =
    PREVIEW_ROUTES.find((r) => r.route === mappedPublicRoute)?.labelBn || 'মূল ওয়েবসাইট';

  const handleTogglePreview = () => {
    if (previewOpen) {
      setPreviewOpen(false);
    } else {
      openContextualPreview(mappedPublicRoute);
    }
  };

  // Universal Mobile Footer Save Action (Zero-duplicate single source of truth on mobile)
  const handleUniversalMobileSave = () => {
    const handledByListener = triggerGlobalCmsSave();

    if (!handledByListener && editorContainerRef.current) {
      const activeForm = editorContainerRef.current.querySelector<HTMLFormElement>('form');
      if (activeForm) {
        if (typeof activeForm.requestSubmit === 'function') {
          activeForm.requestSubmit();
        } else {
          activeForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
      }
    }

    setMobileSavedPulse(true);
    showToast('সকল পরিবর্তন সফলভাবে সংরক্ষিত হয়েছে');
    setTimeout(() => setMobileSavedPulse(false), 1800);
  };

  const renderActionPlanPanelContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-[#111922]">
      {/* Panel Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-white dark:bg-[#111922] shrink-0">
        <div className="min-w-0">
          <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
            ওয়েবসাইট প্রস্তুতি অ্যাকশন প্ল্যান
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {toBnDigits(actionPlan.completedCount)}/{toBnDigits(actionPlan.totalCount)} ধাপ সম্পন্ন ({toBnDigits(actionPlan.percentage)}%)
          </p>
        </div>

        <span
          className={`hidden lg:inline-flex items-center px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold shrink-0 tabular-nums ${
            actionPlan.isAllComplete
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          {toBnDigits(actionPlan.percentage)}%
        </span>

        {mobileActionOpen && (
          <button
            type="button"
            onClick={() => setMobileActionOpen(false)}
            title="বন্ধ করুন"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 3px Smooth Progress Bar */}
      <div className="h-[3px] w-full bg-slate-100 dark:bg-slate-800 shrink-0">
        <div
          className={`h-full transition-all duration-300 ${
            actionPlan.isAllComplete
              ? 'bg-emerald-600 dark:bg-emerald-400'
              : 'bg-[#005A43] dark:bg-emerald-500'
          }`}
          style={{ width: `${actionPlan.percentage}%` }}
        />
      </div>

      {/* Desktop-Only Smart Import Trigger (Hidden on Mobile because Smart Import has its own dedicated Footer Nav button) */}
      <div className="hidden md:block p-2.5 bg-slate-50/80 dark:bg-[#0d141c] border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => {
            setMobileActionOpen(false);
            setSmartImportOpen(true);
          }}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5 truncate">
            <FileUp className="w-3.5 h-3.5 text-[#005A43] dark:text-emerald-400 shrink-0" />
            <span className="truncate">স্মার্ট ফাইল ইমপোর্ট</span>
          </span>
          <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
            PDF / Excel / JSON
          </span>
        </button>
      </div>

      {/* Scrollable Checklist with Strikethrough & Complete Status */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 bg-white dark:bg-[#111922]">
        {actionPlan.tasks.map((task, idx) => {
          const isNext = actionPlan.nextTask?.id === task.id;
          const isCurrentModule = normalizedActiveTab === task.moduleId;
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => handleJumpToTask(task)}
              className={`w-full px-3.5 py-2.5 text-left flex items-start justify-between gap-2.5 transition-colors cursor-pointer ${
                isNext
                  ? 'bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/35'
                  : isCurrentModule && !task.completed
                  ? 'bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/35'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {task.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] font-mono tabular-nums shrink-0 mt-0.5 ${
                      isNext
                        ? 'border-[#005A43] dark:border-emerald-500 bg-[#005A43] dark:bg-emerald-500 text-white dark:text-slate-950 font-semibold'
                        : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {toBnDigits(idx + 1)}
                  </span>
                )}

                <div className="min-w-0">
                  <div
                    className={`text-xs leading-snug ${
                      task.completed
                        ? 'line-through text-slate-400 dark:text-slate-500 font-normal'
                        : 'text-slate-900 dark:text-slate-100 font-semibold'
                    }`}
                  >
                    {task.titleBn}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 truncate ${
                      task.completed
                        ? 'text-slate-400 dark:text-slate-500'
                        : 'text-amber-800 dark:text-amber-400/90'
                    }`}
                  >
                    {task.completed ? task.sectionBn : task.hintBn}
                  </div>
                </div>
              </div>

              <span
                className={`text-[11px] whitespace-nowrap shrink-0 mt-0.5 ${
                  task.completed
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-slate-900 dark:text-slate-200 font-semibold'
                }`}
              >
                {task.completed ? 'সম্পন্ন' : 'যান →'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sticky Footer: Direct Next Step Button (Publish shortcut hidden on mobile to prevent duplicating Footer Nav) */}
      <div className="p-3 bg-slate-50/90 dark:bg-[#0d141c] border-t border-slate-200 dark:border-slate-800 shrink-0">
        {actionPlan.nextTask ? (
          <button
            type="button"
            onClick={() => handleJumpToTask(actionPlan.nextTask!)}
            className="w-full py-2 px-3 rounded-lg bg-[#005A43] hover:bg-[#004433] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="truncate">
              পরবর্তী: {actionPlan.nextTask.titleBn}
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              সব ধাপ সম্পন্ন (১০০%)
            </span>
            {canPublish && (
              <button
                type="button"
                onClick={() => {
                  setMobileActionOpen(false);
                  setActiveAdminTab('export');
                }}
                className="hidden md:inline text-slate-900 dark:text-slate-100 font-semibold hover:underline cursor-pointer"
              >
                পাবলিশ করুন →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`workspace-shell h-screen w-full max-w-[100vw] overflow-hidden flex flex-col transition-colors duration-200 ${
        isDark ? 'dark bg-[#0b1117] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Quiet Toast (Raised above Mobile Footer Navigation on < md) */}
      {toastMsg && (
        <div className="animate-workspace-modal fixed bottom-[74px] md:bottom-5 left-4 right-4 md:right-auto md:left-5 z-[65] bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 dark:border-slate-200 flex items-center gap-2 text-xs font-medium md:max-w-sm shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span className="truncate">{toastMsg}</span>
        </div>
      )}

      {/* Calm Focus Mode Floating Exit Pill (Desktop) */}
      {focusMode && (
        <div className="hidden md:block animate-workspace-modal fixed bottom-4 left-4 z-40">
          <button
            type="button"
            onClick={() => setFocusMode(false)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold shadow-lg hover:opacity-95 cursor-pointer transition-opacity"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>ফোকাস মোড বন্ধ করুন (Esc)</span>
          </button>
        </div>
      )}

      {/* Global Command Palette (Ctrl+K / Mobile Top Search) */}
      <WorkspaceCommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        context="cms"
        isDark={isDark}
        onToggleTheme={toggleTheme}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProjectCms={(id) => switchProject(id, '/cms')}
        cmsModules={commandPaletteModules}
        onSelectCmsModule={(modId) => setActiveAdminTab(modId)}
        pendingTasks={pendingActionTasks}
        onJumpToTask={handleJumpToTask}
        onToggleLivePreview={handleTogglePreview}
        isLivePreviewOpen={previewOpen}
        onToggleFocusMode={toggleFocusMode}
        isFocusMode={focusMode}
        onOpenSmartImport={() => setSmartImportOpen(true)}
      />

      {/* Smart Document Auto-Entry Modal */}
      <div className="cms-editor-surface">
        <SmartDataImporterModal
          isOpen={smartImportOpen}
          onClose={() => setSmartImportOpen(false)}
          onSuccessToast={(msg) => showToast(msg)}
        />
      </div>

      {/* Independent Movable & Split-Capable Browser-Style Live Website Preview Window */}
      <LivePreviewWindow
        isOpen={previewOpen}
        mode={previewMode}
        onModeChange={setPreviewMode}
        splitWidthPercent={splitWidthPercent}
        onSplitWidthPercentChange={setSplitWidthPercent}
        onClose={() => setPreviewOpen(false)}
        activeAdminTab={normalizedActiveTab}
        requestedPreviewRoute={previewRouteRequest}
      />

      {/* ======================= MOBILE MODERN FULL-HEIGHT HAMBURGER DRAWER (< md) ======================= */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />

          {/* Full-Height Slide Drawer */}
          <aside
            aria-label="মোবাইল সিএমএস নেভিগেশন ড্রয়ার"
            className="animate-workspace-reveal relative z-10 w-[86vw] max-w-[336px] h-full bg-white dark:bg-[#111922] border-r border-slate-200 dark:border-slate-800 shadow-2xl rounded-r-2xl flex flex-col overflow-hidden"
          >
            {/* Drawer Header: Institution Identity + Close + Studio Back + Site Switcher */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-[#0d141c] shrink-0">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {data.profile.logoUrl ? (
                    <img
                      src={data.profile.logoUrl}
                      alt={data.profile.nameBn}
                      className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-1 object-contain shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-[#005A43] text-white text-sm font-bold flex items-center justify-center shrink-0">
                      {data.profile.nameBn.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {data.profile.nameBn}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                      {data.profile.eiin ? `EIIN ${toBnDigits(data.profile.eiin)}` : 'CMS ওয়ার্কস্পেস'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="মেনু বন্ধ করুন"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Studio Back & Website Switcher */}
              {!isStandaloneMode && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigateTo('/studio');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>স্টুডিও</span>
                  </button>

                  {projects.length > 1 && (
                    <select
                      value={activeProjectId}
                      onChange={(e) => {
                        setMobileMenuOpen(false);
                        switchProject(e.target.value, '/cms');
                      }}
                      aria-label="প্রতিষ্ঠান পরিবর্তন করুন"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] text-slate-800 dark:text-slate-100 text-xs font-medium truncate focus:outline-none"
                    >
                      {projects.map((proj) => (
                        <option
                          key={proj.id}
                          value={proj.id}
                          className="bg-white dark:bg-[#111922] text-slate-900 dark:text-slate-100"
                        >
                          {proj.nameBn}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </div>

            {/* Accordion Modules Navigation Grouped by Public Website Order & Advanced Settings */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-1.5" aria-label="সকল সিএমএস মডিউল">
              {mobileDrawerSections.map((section, idx) => {
                const Icon = section.icon;
                const isSectionActive = section.tabs.some(
                  (t) => t.id === normalizedActiveTab
                );
                const isExpanded = mobileExpandedSectionId === section.id;
                const prevGroup = idx > 0 ? mobileDrawerSections[idx - 1].group : null;
                const showGroupHeader = prevGroup !== section.group;

                return (
                  <React.Fragment key={section.id}>
                    {showGroupHeader && (
                      <div
                        className={`px-2.5 text-[10.5px] font-bold tracking-wide text-slate-400 dark:text-slate-500 ${
                          idx === 0 ? 'pt-0.5 pb-1' : 'pt-3 pb-1 border-t border-slate-100 dark:border-slate-800 mt-2'
                        }`}
                      >
                        {section.group === 'public'
                          ? 'ওয়েবসাইট কনটেন্ট (পাবলিক ক্রম)'
                          : 'ডিজাইন ও অ্যাডভান্সড'}
                      </div>
                    )}
                    <div
                      className={`rounded-xl border transition-colors ${
                        isSectionActive
                          ? 'border-[#005A43]/25 dark:border-emerald-500/30 bg-[#005A43]/[0.03] dark:bg-emerald-500/[0.06]'
                          : 'border-transparent'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (section.tabs.length === 1) {
                            setActiveAdminTab(section.tabs[0].id);
                            setMobileMenuOpen(false);
                          } else {
                            setMobileExpandedSectionId((prev) =>
                              prev === section.id ? null : section.id
                            );
                          }
                        }}
                        className="w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isSectionActive
                                ? 'text-[#005A43] dark:text-emerald-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          />
                          <span
                            className={`text-xs truncate ${
                              isSectionActive
                                ? 'font-bold text-[#005A43] dark:text-emerald-300'
                                : 'font-semibold text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {section.labelBn}
                          </span>
                        </span>

                        {section.tabs.length > 1 && (
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        )}
                      </button>

                      {isExpanded && section.tabs.length > 1 && (
                        <div className="px-2 pb-2 pt-0.5 space-y-0.5">
                          {section.tabs.map((tab) => {
                            const isTabActive = normalizedActiveTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => {
                                  setActiveAdminTab(tab.id);
                                  setMobileMenuOpen(false);
                                }}
                                className={`w-full min-h-[38px] pl-9 pr-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                  isTabActive
                                    ? 'bg-[#005A43] dark:bg-emerald-600 text-white font-semibold'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                                }`}
                              >
                                <span className="truncate">{tab.labelBn}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </nav>

            {/* Drawer Footer Utility Strip: Theme · Role · Full Public Website */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d141c] space-y-2 shrink-0 pb-safe">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isDark ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>লাইট মোড</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>ডার্ক মোড</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigateTo('/');
                  }}
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>মূল সাইট</span>
                </button>
              </div>

              {currentCmsUser && (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#16202c] border border-slate-200 dark:border-slate-700 text-xs">
                  {!isStandaloneMode ? (
                    <select
                      value={currentCmsUser.id}
                      onChange={(e) => {
                        switchCmsUserQuick(e.target.value);
                        showToast('রোল পরিবর্তিত হয়েছে');
                      }}
                      aria-label="রোল পরিবর্তন"
                      className="flex-1 min-w-0 bg-transparent text-slate-700 dark:text-slate-200 font-medium text-xs focus:outline-none truncate"
                    >
                      {(data.cmsUsers || [])
                        .filter((u) => u.status === 'active')
                        .map((u) => (
                          <option
                            key={u.id}
                            value={u.id}
                            className="bg-white dark:bg-[#111922] text-slate-900 dark:text-slate-100"
                          >
                            {ROLE_DEFINITIONS[u.role]?.labelBn}
                          </option>
                        ))}
                    </select>
                  ) : (
                    <span className="text-slate-700 dark:text-slate-200 font-medium truncate">
                      {currentCmsUser.fullNameBn}
                    </span>
                  )}

                  {(isStandaloneMode || data.hostingConfig?.requireCmsLogin) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logoutCmsUser();
                      }}
                      className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>লগআউট</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ======================= TOP BAR (Ultra-Clean Mobile 52px | Full Desktop 56px) ======================= */}
      <header className="h-[52px] md:h-[56px] bg-white/95 dark:bg-[#111922]/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 z-30 shrink-0">
        {/* Mobile Top Bar (< md): Strictly 3 elements — Hamburger · Institution Title · Quick Search (Zero Duplicates, Zero Overflow) */}
        <div className="md:hidden h-full px-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileActionOpen(false);
              setMobileMenuOpen(true);
            }}
            aria-label="মেনু খুলুন"
            className="min-w-[40px] min-h-[40px] -ml-1 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0 text-center px-1">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {data.profile.nameBn}
            </div>
            {serverSyncStatus === 'syncing' && (
              <div className="text-[10px] text-amber-700 dark:text-amber-400 leading-none">
                সেভ হচ্ছে...
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="দ্রুত খুঁজুন"
            className="min-w-[40px] min-h-[40px] -mr-1 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Desktop Top Bar (md+): Complete Power Workspace Controls */}
        <div className="hidden md:flex h-full px-5 items-center justify-between gap-3">
          {/* Left Zone: Studio Back / Project Switcher · Quiet Sync State */}
          <div className="flex items-center gap-2.5 min-w-0">
            {!isStandaloneMode && (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('/studio')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>স্টুডিও</span>
                </button>
                <span className="text-slate-300 dark:text-slate-700 select-none" aria-hidden="true">/</span>
              </>
            )}

            {!isStandaloneMode && projects.length > 1 ? (
              <select
                value={activeProjectId}
                onChange={(e) => switchProject(e.target.value, '/cms')}
                aria-label="ওয়েবসাইট নির্বাচন করুন"
                className="bg-transparent text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none truncate max-w-[200px] lg:max-w-[240px] cursor-pointer"
              >
                {projects.map((proj) => (
                  <option
                    key={proj.id}
                    value={proj.id}
                    className="bg-white dark:bg-[#111922] text-slate-900 dark:text-slate-100"
                  >
                    {proj.nameBn}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate max-w-[220px] lg:max-w-[260px]">
                {data.profile.nameBn}
              </span>
            )}

            {data.profile.eiin && (
              <span className="hidden 2xl:inline text-xs text-slate-400 dark:text-slate-500 font-mono tabular-nums whitespace-nowrap shrink-0">
                · EIIN {toBnDigits(data.profile.eiin)}
              </span>
            )}

            {serverSyncStatus === 'syncing' && (
              <span className="text-xs text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
                · সেভ হচ্ছে...
              </span>
            )}
          </div>

          {/* Right Zone: Ctrl+K · Smart Import · Live Preview · Focus · Theme · Role · View Site · Publish */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              title="দ্রুত মডিউল বা সেটিংস খুঁজুন (Ctrl+K)"
              className="hidden lg:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-[#0d141c] hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">দ্রুত খুঁজুন</span>
              <kbd className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setSmartImportOpen(true)}
              title="পিডিএফ, এক্সেল, ওয়ার্ড বা ছবি থেকে স্বয়ংক্রিয়ভাবে ডাটা এন্ট্রি করুন"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5 text-[#005A43] dark:text-emerald-400" />
              <span className="hidden xl:inline">স্মার্ট ইমপোর্ট</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePreview}
              title="স্বাধীন স্প্লিট বা ফ্লোটিং ব্রাউজার উইন্ডোতে লাইভ ওয়েবসাইট প্রিভিউ দেখুন"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                previewOpen
                  ? 'bg-[#005A43] dark:bg-emerald-600 border-[#005A43] dark:border-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>লাইভ প্রিভিউ</span>
            </button>

            <button
              type="button"
              onClick={toggleFocusMode}
              title={focusMode ? 'ফোকাস মোড বন্ধ করুন (Esc)' : 'ডিস্ট্র্যাকশন-ফ্রি ফোকাস মোড চালু করুন'}
              aria-label="ফোকাস মোড"
              className={`inline-flex items-center justify-center p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                focusMode
                  ? 'bg-[#005A43] dark:bg-emerald-600 border-[#005A43] dark:border-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'সফট লাইট মোডে যান' : 'চোখ-আরামদায়ক ডার্ক মোডে যান'}
              aria-label="থিম পরিবর্তন"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {currentCmsUser && (
              <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 pl-1.5 pr-2 border-l border-r border-slate-200 dark:border-slate-800">
                {!isStandaloneMode ? (
                  <select
                    value={currentCmsUser.id}
                    onChange={(e) => {
                      switchCmsUserQuick(e.target.value);
                      showToast('রোল পরিবর্তিত হয়েছে');
                    }}
                    title="লোকাল স্টুডিও রোল প্রিভিউ"
                    className="bg-transparent text-slate-700 dark:text-slate-200 font-medium text-xs focus:outline-none cursor-pointer max-w-[125px] truncate"
                  >
                    {(data.cmsUsers || [])
                      .filter((u) => u.status === 'active')
                      .map((u) => (
                        <option
                          key={u.id}
                          value={u.id}
                          className="bg-white dark:bg-[#111922] text-slate-900 dark:text-slate-100"
                        >
                          {ROLE_DEFINITIONS[u.role]?.labelBn}
                        </option>
                      ))}
                  </select>
                ) : (
                  <span className="font-medium text-slate-700 dark:text-slate-200 max-w-[125px] truncate">
                    {currentCmsUser.fullNameBn}
                  </span>
                )}

                {(isStandaloneMode || data.hostingConfig?.requireCmsLogin) && (
                  <button
                    type="button"
                    onClick={logoutCmsUser}
                    title="লগআউট"
                    className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigateTo('/')}
              title="পূর্ণ পর্দায় ওয়েবসাইট দেখুন"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden 2xl:inline">সাইট দেখুন</span>
            </button>

            {canPublish && (
              <button
                type="button"
                onClick={() => setActiveAdminTab('export')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  normalizedActiveTab === 'export'
                    ? 'bg-[#004433] dark:bg-emerald-500 text-white dark:text-slate-950'
                    : 'bg-[#005A43] hover:bg-[#004433] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>পাবলিশ</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ======================= MAIN VIEWPORT-LOCKED WORKSPACE ======================= */}
      <div
        className="flex-1 flex min-h-0 overflow-hidden relative transition-[padding] duration-150"
        style={{
          paddingRight: isSplitRight ? `${splitWidthPercent}%` : undefined,
          paddingLeft: isSplitLeft ? `${splitWidthPercent}%` : undefined
        }}
      >
        {/* Action Plan Overlay Backdrop (Mobile & Tablet Drawer) */}
        {mobileActionOpen && (
          <div
            onClick={() => setMobileActionOpen(false)}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px] z-40 xl:hidden"
          />
        )}

        {/* Desktop Collapsible Left Sidebar (md+ only; mobile uses the Modern Full-Height Drawer) */}
        {!focusMode && (
          <aside
            className={`hidden md:flex flex-col justify-between h-full shrink-0 bg-white dark:bg-[#111922] border-r border-slate-200 dark:border-slate-800 transition-all duration-150 ${
              sidebarCollapsed
                ? 'w-[60px]'
                : isSplitMode
                ? 'w-[60px] 2xl:w-[224px]'
                : 'w-[232px]'
            }`}
          >
            <nav className="p-2.5 space-y-1 overflow-y-auto" aria-label="সিএমএস বিভাগসমূহ">
              {sections.map((section, idx) => {
                const Icon = section.icon;
                const isActive = activeSection?.id === section.id;
                const hideLabelDesktop = sidebarCollapsed || isSplitMode;
                const prevGroup = idx > 0 ? sections[idx - 1].group : null;
                const showGroupHeader = prevGroup !== section.group;
                return (
                  <React.Fragment key={section.id}>
                    {showGroupHeader && (
                      <div
                        className={`${
                          sidebarCollapsed
                            ? 'hidden'
                            : hideLabelDesktop
                            ? 'hidden 2xl:block'
                            : 'block'
                        } px-3 text-[10.5px] font-bold tracking-wide text-slate-400 dark:text-slate-500 ${
                          idx === 0
                            ? 'pt-1 pb-1'
                            : 'pt-3 pb-1 mt-2 border-t border-slate-100 dark:border-slate-800'
                        }`}
                      >
                        {section.group === 'public' ? 'ওয়েবসাইট কনটেন্ট' : 'ডিজাইন ও অ্যাডভান্সড'}
                      </div>
                    )}
                    {showGroupHeader && idx > 0 && (sidebarCollapsed || hideLabelDesktop) && (
                      <div
                        className={`${
                          sidebarCollapsed ? 'block' : 'block 2xl:hidden'
                        } my-2 mx-2 border-t border-slate-200 dark:border-slate-800`}
                      />
                    )}
                    <button
                      type="button"
                      title={section.labelBn}
                      onClick={() => handleSelectSection(section)}
                      className={`w-full flex items-center gap-2.5 rounded-lg text-xs transition-colors text-left cursor-pointer whitespace-nowrap ${
                        sidebarCollapsed
                          ? 'px-0 py-2.5 justify-center'
                          : isSplitMode
                          ? 'px-0 py-2.5 justify-center 2xl:px-3 2xl:justify-start'
                          : 'px-3 py-2.5'
                      } ${
                        isActive
                          ? 'bg-[#005A43]/10 dark:bg-emerald-500/15 text-[#005A43] dark:text-emerald-300 font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? 'text-[#005A43] dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span
                        className={`truncate ${
                          sidebarCollapsed
                            ? 'hidden'
                            : hideLabelDesktop
                            ? 'hidden 2xl:inline'
                            : 'inline'
                        }`}
                      >
                        {section.labelBn}
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </nav>

            {/* Desktop Collapse Toggle */}
            <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={toggleSidebarCollapsed}
                title={sidebarCollapsed ? 'সাইডবার বড় করুন' : 'সাইডবার সংকুচিত করুন'}
                className={`flex w-full items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer ${
                  isCompactSidebar && !(!sidebarCollapsed && isSplitMode)
                    ? 'justify-center'
                    : isSplitMode
                    ? 'justify-center 2xl:justify-start'
                    : 'justify-start'
                }`}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4 shrink-0" />
                ) : (
                  <PanelLeftClose className="w-4 h-4 shrink-0" />
                )}
                <span
                  className={`truncate ${
                    sidebarCollapsed
                      ? 'hidden'
                      : isSplitMode
                      ? 'hidden 2xl:inline'
                      : 'inline'
                  }`}
                >
                  মেনু ছোট করুন
                </span>
              </button>
            </div>
          </aside>
        )}

        {/* Center Independently Scrolling Content Viewport (Zero Horizontal Overflow on Mobile) */}
        <main className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden px-3.5 sm:px-7 pt-4 pb-24 md:py-6">
          <div className="max-w-4xl mx-auto min-w-0">
            {permittedTabs.length === 0 || !activeSection || !activeTabObj ? (
              <div className="bg-white dark:bg-[#111922] rounded-xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  এই অ্যাকাউন্টে কোনো মডিউল অনুমোদিত নেই
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  অ্যাক্সেস পারমিশন যুক্ত করতে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।
                </p>
              </div>
            ) : (
              <>
                {/* Section Title, Contextual Public Page Live Preview Bar & Hairline Inline Sub-Tabs */}
                <div className="mb-5 md:mb-6 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <h1 className="text-base sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
                        {activeSection.labelBn}
                      </h1>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Globe className="w-3 h-3 text-[#005A43] dark:text-emerald-400 shrink-0" />
                          <span>সংশ্লিষ্ট পাবলিক পেজ:</span>
                          <strong className="font-semibold text-slate-700 dark:text-slate-200">
                            {mappedPublicLabel}
                          </strong>
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-400 dark:text-slate-500">
                          ({mappedPublicRoute})
                        </span>
                        {focusMode && (
                          <span className="hidden md:inline text-[11px] font-semibold text-[#005A43] dark:text-emerald-400">
                            · ফোকাস মোড সক্রিয়
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 1-Click Per-Module Contextual Public Page Preview Actions */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {normalizedActiveTab === 'admission' && (
                        <>
                          <button
                            type="button"
                            onClick={() => openContextualPreview('/admission/form')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] hover:border-[#005A43] dark:hover:border-emerald-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-[#005A43] dark:hover:text-emerald-400 cursor-pointer transition-colors"
                          >
                            <span>ভর্তি ফরম প্রিভিউ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openContextualPreview('/upobritti/form')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] hover:border-[#005A43] dark:hover:border-emerald-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-[#005A43] dark:hover:text-emerald-400 cursor-pointer transition-colors"
                          >
                            <span>উপবৃত্তি ফরম প্রিভিউ</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => openContextualPreview(mappedPublicRoute)}
                        title={`${mappedPublicLabel} (${mappedPublicRoute}) স্প্লিট প্রিভিউতে দেখুন`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#005A43]/30 dark:border-emerald-500/35 bg-[#005A43]/5 dark:bg-emerald-500/10 hover:bg-[#005A43] dark:hover:bg-emerald-600 text-[#005A43] dark:text-emerald-300 hover:text-white text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Columns2 className="w-3.5 h-3.5 shrink-0" />
                        <span>পেইজ প্রিভিউ</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo(mappedPublicRoute)}
                        title={`${mappedPublicLabel} পূর্ণ পর্দায় খুলুন`}
                        className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>খুলুন</span>
                      </button>
                    </div>
                  </div>

                  {activeSection.tabs.length > 1 && (
                    <div className="mt-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar max-w-full">
                      {activeSection.tabs.map((tab) => {
                        const isTabActive = normalizedActiveTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveAdminTab(tab.id)}
                            className={`pb-2.5 text-xs whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors cursor-pointer ${
                              isTabActive
                                ? 'border-[#005A43] dark:border-emerald-400 text-[#005A43] dark:text-emerald-300 font-bold'
                                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
                            }`}
                          >
                            {tab.labelBn}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Active Editor Surface (Smooth Micro-Reveal + Zero Overflow) */}
                <div
                  ref={editorContainerRef}
                  key={normalizedActiveTab}
                  className="cms-editor-surface animate-workspace-reveal pb-6 md:pb-10 min-w-0 max-w-full"
                >
                  {normalizedActiveTab === 'overview' && (
                    <CmsOverviewDashboard
                      isDark={isDark}
                      readinessPercent={actionPlan.percentage}
                      completedTasks={actionPlan.completedCount}
                      totalTasks={actionPlan.totalCount}
                      onOpenContextualPreview={openContextualPreview}
                    />
                  )}
                  {normalizedActiveTab === 'profile' && <ProfileEditor />}
                  {normalizedActiveTab === 'header_footer' && <HeaderFooterManager />}
                  {normalizedActiveTab === 'home_portal' && <HomePortalManager />}
                  {normalizedActiveTab === 'recent_activities' && <RecentActivitiesManager />}
                  {normalizedActiveTab === 'charter' && <CitizenCharterManager />}
                  {normalizedActiveTab === 'notices' && <NoticeManager />}
                  {normalizedActiveTab === 'facilities' && <FacilitiesGalleryManager />}
                  {normalizedActiveTab === 'media_manager' && <MediaManager />}
                  {normalizedActiveTab === 'staff' && <StaffManager />}
                  {normalizedActiveTab === 'committee' && <CommitteeManager />}
                  {normalizedActiveTab === 'students' && <StudentStatsManager />}
                  {normalizedActiveTab === 'academic' && <AcademicManager />}
                  {normalizedActiveTab === 'meritorious' && <MeritoriousManager />}
                  {normalizedActiveTab === 'online_school' && <OnlineSchoolManager />}
                  {normalizedActiveTab === 'admission' && <AdmissionManager />}
                  {normalizedActiveTab === 'fees' && <FeesManager />}
                  {normalizedActiveTab === 'customizer' && <PageCustomizer />}
                  {normalizedActiveTab === 'typography' && <TypographyManager />}
                  {normalizedActiveTab === 'seo' && <SeoSettingsManager />}
                  {(normalizedActiveTab === 'ads_monetization' ||
                    normalizedActiveTab === 'ads_placements' ||
                    normalizedActiveTab === 'ads_compliance' ||
                    normalizedActiveTab === 'ads_legal_pages') && <AdsMonetizationManager />}
                  {normalizedActiveTab === 'export' && <DeployExportManager />}
                  {normalizedActiveTab === 'users_roles' && <UserRoleManager />}
                  {normalizedActiveTab === 'banbeis' && <BanbeisReportViewer />}
                  {normalizedActiveTab === 'maintenance' && <MaintenanceManager />}
                </div>
              </>
            )}
          </div>
        </main>

        {/* Right-Side Always-Sticky Action Plan Panel (Desktop Permanent | Tablet Compact Trigger | Mobile Opened from Footer Nav) */}
        {!focusMode && actionPlan.totalCount > 0 && (
          <>
            <aside
              aria-label="ওয়েবসাইট প্রস্তুতি অ্যাকশন প্ল্যান"
              className={`${
                isSplitMode
                  ? 'hidden xl:flex w-[248px] 2xl:w-[288px]'
                  : 'hidden lg:flex w-[292px] xl:w-[312px]'
              } flex-col h-full shrink-0 bg-white dark:bg-[#111922] border-l border-slate-200 dark:border-slate-800 overflow-hidden z-20`}
            >
              {renderActionPlanPanelContent()}
            </aside>

            {/* Tablet-Only (md to lg/xl) Floating Trigger — Hidden on Mobile (< md) because Mobile uses Footer Nav! */}
            <div
              style={
                isSplitRight
                  ? { right: `calc(${splitWidthPercent}% + 16px)` }
                  : undefined
              }
              className={`hidden md:flex ${
                isSplitMode ? 'xl:hidden' : 'lg:hidden'
              } fixed right-4 bottom-4 z-30 items-center gap-1.5 bg-white dark:bg-[#151f2b] p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg`}
            >
              <button
                type="button"
                onClick={() => setMobileActionOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${
                    actionPlan.isAllComplete
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                />
                <span className="tabular-nums">
                  অ্যাকশন প্ল্যান {toBnDigits(actionPlan.completedCount)}/{toBnDigits(actionPlan.totalCount)}
                </span>
              </button>

              {actionPlan.nextTask && (
                <button
                  type="button"
                  onClick={() => handleJumpToTask(actionPlan.nextTask!)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#005A43] dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>পরবর্তী</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Slide-in Action Plan Drawer (Mobile triggered from Footer Nav | Tablet triggered from compact bar) */}
            {mobileActionOpen && (
              <aside
                style={
                  isSplitRight
                    ? { right: `${splitWidthPercent}%` }
                    : undefined
                }
                className={`${
                  isSplitMode ? 'xl:hidden' : 'lg:hidden'
                } animate-workspace-reveal fixed top-0 md:top-[56px] right-0 z-50 h-full md:h-[calc(100vh-56px)] w-[88vw] max-w-[332px] bg-white dark:bg-[#111922] border-l border-slate-200 dark:border-slate-800 shadow-2xl`}
              >
                {renderActionPlanPanelContent()}
              </aside>
            )}
          </>
        )}
      </div>

      {/* ======================= MOBILE 5-BUTTON FIXED FOOTER NAVIGATION (< md) =======================
          Strictly 5 non-duplicate thumb-zone actions:
          1. অ্যাকশন প্ল্যান  2. স্মার্ট ইমপোর্ট  3. লাইভ প্রিভিউ  4. সেভ  5. পাবলিশ
          Zero overflow, zero duplicate buttons anywhere on mobile! */}
      <nav
        aria-label="মোবাইল সিএমএস কুইক নেভিগেশন"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#111922]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 items-stretch h-[60px] w-full max-w-[100vw]">
          {/* 1. Action Plan */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setMobileActionOpen((prev) => !prev);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 px-1 min-w-0 cursor-pointer transition-colors ${
              mobileActionOpen
                ? 'text-[#005A43] dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-400 active:text-slate-900 dark:active:text-slate-100'
            }`}
          >
            <div className="relative flex items-center justify-center">
              <CheckCircle2
                className={`w-[19px] h-[19px] ${
                  actionPlan.isAllComplete ? 'text-emerald-600 dark:text-emerald-400' : ''
                }`}
              />
            </div>
            <span className="text-[10px] font-semibold leading-tight truncate max-w-full tabular-nums">
              প্ল্যান {toBnDigits(actionPlan.completedCount)}/{toBnDigits(actionPlan.totalCount)}
            </span>
          </button>

          {/* 2. Smart Import */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setMobileActionOpen(false);
              setSmartImportOpen(true);
            }}
            className={`flex flex-col items-center justify-center gap-0.5 px-1 min-w-0 cursor-pointer transition-colors ${
              smartImportOpen
                ? 'text-[#005A43] dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-400 active:text-slate-900 dark:active:text-slate-100'
            }`}
          >
            <FileUp className="w-[19px] h-[19px]" />
            <span className="text-[10px] font-semibold leading-tight truncate max-w-full">
              ইমপোর্ট
            </span>
          </button>

          {/* 3. Live Preview */}
          <button
            type="button"
            onClick={handleTogglePreview}
            className={`flex flex-col items-center justify-center gap-0.5 px-1 min-w-0 cursor-pointer transition-colors ${
              previewOpen
                ? 'text-[#005A43] dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-400 active:text-slate-900 dark:active:text-slate-100'
            }`}
          >
            <Columns2 className="w-[19px] h-[19px]" />
            <span className="text-[10px] font-semibold leading-tight truncate max-w-full">
              প্রিভিউ
            </span>
          </button>

          {/* 4. Universal Save */}
          <button
            type="button"
            onClick={handleUniversalMobileSave}
            className={`flex flex-col items-center justify-center gap-0.5 px-1 min-w-0 cursor-pointer transition-colors ${
              mobileSavedPulse
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-[#005A43] dark:text-emerald-400'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                mobileSavedPulse
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#005A43] dark:bg-emerald-600 text-white'
              }`}
            >
              {mobileSavedPulse ? (
                <Check className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
            </span>
            <span className="text-[10px] font-bold leading-tight truncate max-w-full">
              {mobileSavedPulse ? 'সংরক্ষিত' : 'সেভ'}
            </span>
          </button>

          {/* 5. Publish */}
          <button
            type="button"
            disabled={!canPublish}
            onClick={() => {
              setMobileMenuOpen(false);
              setMobileActionOpen(false);
              if (canPublish) {
                setActiveAdminTab('export');
              }
            }}
            className={`flex flex-col items-center justify-center gap-0.5 px-1 min-w-0 cursor-pointer transition-colors disabled:opacity-35 ${
              normalizedActiveTab === 'export'
                ? 'text-[#005A43] dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-400 active:text-slate-900 dark:active:text-slate-100'
            }`}
          >
            <Download className="w-[19px] h-[19px]" />
            <span className="text-[10px] font-semibold leading-tight truncate max-w-full">
              পাবলিশ
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
};
