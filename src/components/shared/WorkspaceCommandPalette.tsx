import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  CornerDownLeft,
  X,
  ArrowRight,
  Globe,
  SlidersHorizontal,
  Moon,
  Sun,
  Columns2,
  FileUp,
  Plus,
  Maximize2,
  CheckCircle2
} from 'lucide-react';
import { WebsiteProjectMeta } from '../../types/project';
import { ActionPlanTask } from '../../utils/actionPlanEngine';

export interface CommandPaletteItem {
  id: string;
  group: 'actions' | 'tasks' | 'modules' | 'websites';
  titleBn: string;
  subtitleBn?: string;
  keywords?: string;
  shortcut?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

interface WorkspaceCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  context: 'studio' | 'cms';
  isDark: boolean;
  onToggleTheme: () => void;
  projects: WebsiteProjectMeta[];
  activeProjectId: string;
  onSelectProjectCms: (projectId: string) => void;
  onSelectProjectSite?: (projectId: string) => void;
  onCreateNewWebsite?: () => void;
  cmsModules?: Array<{
    id: string;
    labelBn: string;
    sectionBn: string;
    keywords?: string;
  }>;
  onSelectCmsModule?: (moduleId: string) => void;
  pendingTasks?: ActionPlanTask[];
  onJumpToTask?: (task: ActionPlanTask) => void;
  onToggleLivePreview?: () => void;
  isLivePreviewOpen?: boolean;
  onToggleFocusMode?: () => void;
  isFocusMode?: boolean;
  onOpenSmartImport?: () => void;
}

const GROUP_LABELS_BN: Record<CommandPaletteItem['group'], string> = {
  actions: 'দ্রুত অ্যাকশন',
  tasks: 'অ্যাকশন প্ল্যানের বাকি ধাপ',
  modules: 'সিএমএস মডিউলসমূহ',
  websites: 'প্রতিষ্ঠানের ওয়েবসাইটসমূহ'
};

const MODULE_KEYWORDS: Record<string, string> = {
  profile: 'profile about chairman headmaster message history banbeis পরিচিতি বাণী সভাপতি প্রধান শিক্ষক ইতিহাস ঠিকানা',
  header_footer: 'logo banner hero header footer menu লোগো ব্যানার হেডার ফুটার',
  home_portal: 'home service box portal slider hotline emergency facebook হোম সেবাবক্স স্লাইডার জরুরি নম্বর হেল্পলাইন ফেসবুক',
  charter: 'citizen charter সিটিজেন চার্টার সেবা',
  staff: 'teacher staff employee শিক্ষক কর্মচারী',
  committee: 'committee managing পর্ষদ কমিটি সভাপতি',
  students: 'student statistics class শিক্ষার্থী পরিসংখ্যান শ্রেণি',
  academic: 'academic routine syllabus calendar একাডেমিক রুটিন সিলেবাস',
  meritorious: 'result board ssc meritorious ফলাফল কৃতি বোর্ড',
  online_school: 'online class video youtube অনলাইন ক্লাস',
  admission: 'admission seat form upobritti stipend ভর্তি আসন ফরম উপবৃত্তি',
  fees: 'tuition fee payment টিউশন ফি বেতন',
  notices: 'notice circular announcement নোটিশ বিজ্ঞপ্তি',
  recent_activities: 'recent activities news event সাম্প্রতিক কার্যক্রম',
  facilities: 'facilities lab library gallery অবকাঠামো গ্যালারি ছবি',
  media_manager: 'media library upload image মিডিয়া লাইব্রেরি',
  customizer: 'theme design color layout customizer থিম ডিজাইন কালার',
  typography: 'font typography size h1 h2 h3 h4 h5 h6 body paragraph ফন্ট সাইজ টাইপোগ্রাফি লেখা',
  seo: 'seo meta google search এসইও',
  ads_monetization: 'ads adsense monetization publisher service plan বিজ্ঞাপন মনিটাইজেশন অ্যাডসেন্স সার্ভিস',
  ads_placements: 'ads placement slot zone visitor protection mobile desktop প্লেসমেন্ট ভিজিটর সুরক্ষা',
  ads_compliance: 'adsense policy audit anti template uniqueness duplicate পলিসি অডিট অ্যান্টি টেমপ্লেট',
  ads_legal_pages: 'privacy policy terms disclaimer ads.txt legal গোপনীয়তা নীতিমালা শর্তাবলি ডিসক্লেইমার আইনি পাতা',
  export: 'publish export zip deploy পাবলিশ এক্সপোর্ট ডিপ্লয়',
  banbeis: 'banbeis report ব্যানবেইস রিপোর্ট',
  users_roles: 'user role login database ইউজার রোল লগইন',
  maintenance: 'demo reset backup ডেমো রিসেট'
};

export const WorkspaceCommandPalette: React.FC<WorkspaceCommandPaletteProps> = ({
  isOpen,
  onClose,
  context,
  isDark,
  onToggleTheme,
  projects,
  activeProjectId,
  onSelectProjectCms,
  onCreateNewWebsite,
  cmsModules = [],
  onSelectCmsModule,
  pendingTasks = [],
  onJumpToTask,
  onToggleLivePreview,
  isLivePreviewOpen = false,
  onToggleFocusMode,
  isFocusMode = false,
  onOpenSmartImport
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    }
  }, [isOpen]);

  const allItems = useMemo<CommandPaletteItem[]>(() => {
    const items: CommandPaletteItem[] = [];

    // 1. Quick Actions
    if (context === 'studio' && onCreateNewWebsite) {
      items.push({
        id: 'action-new-site',
        group: 'actions',
        titleBn: 'নতুন ওয়েবসাইট তৈরি করুন',
        subtitleBn: 'স্কুল, কলেজ, মাদরাসা বা কারিগরি প্রতিষ্ঠান',
        keywords: 'new website create project নতুন ওয়েবসাইট তৈরি',
        icon: <Plus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
        onSelect: () => {
          onClose();
          onCreateNewWebsite();
        }
      });
    }

    if (context === 'cms' && onOpenSmartImport) {
      items.push({
        id: 'action-smart-import',
        group: 'actions',
        titleBn: 'স্মার্ট ডাটা ইমপোর্ট ওপেন করুন',
        subtitleBn: 'PDF, Excel, ছবি বা JSON থেকে স্বয়ংক্রিয় ডাটা এন্ট্রি',
        keywords: 'smart import pdf excel json ai auto entry স্মার্ট ডাটা ইমপোর্ট',
        icon: <FileUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
        onSelect: () => {
          onClose();
          onOpenSmartImport();
        }
      });
    }

    if (context === 'cms' && onToggleLivePreview) {
      items.push({
        id: 'action-live-preview',
        group: 'actions',
        titleBn: isLivePreviewOpen
          ? 'লাইভ ওয়েবসাইট প্রিভিউ বন্ধ করুন'
          : 'লাইভ ওয়েবসাইট প্রিভিউ চালু করুন',
        subtitleBn: 'স্বাধীন স্প্লিট ও ফ্লোটিং ব্রাউজার উইন্ডো',
        keywords: 'live preview split window mobile desktop লাইভ প্রিভিউ স্প্লিট',
        icon: <Columns2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />,
        onSelect: () => {
          onClose();
          onToggleLivePreview();
        }
      });
    }

    if (context === 'cms' && onToggleFocusMode) {
      items.push({
        id: 'action-focus-mode',
        group: 'actions',
        titleBn: isFocusMode ? 'ফোকাস মোড বন্ধ করুন' : 'ফোকাস মোড চালু করুন',
        subtitleBn: 'সাইডবার লুকিয়ে প্রশস্ত এডিটিং ক্যানভাস',
        keywords: 'focus mode zen distraction free ফোকাস মোড',
        icon: <Maximize2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />,
        onSelect: () => {
          onClose();
          onToggleFocusMode();
        }
      });
    }

    items.push({
      id: 'action-toggle-theme',
      group: 'actions',
      titleBn: isDark ? 'সফট লাইট মোডে যান' : 'চোখ-আরামদায়ক ডার্ক মোডে যান',
      subtitleBn: 'শুধু স্টুডিও ও সিএমএস ওয়ার্কস্পেস থিম পরিবর্তন',
      keywords: 'dark light mode theme ডার্ক লাইট থিম মোড',
      icon: isDark ? (
        <Sun className="w-4 h-4 text-amber-400" />
      ) : (
        <Moon className="w-4 h-4 text-slate-500" />
      ),
      onSelect: () => {
        onToggleTheme();
        onClose();
      }
    });

    // 2. Pending Action Plan Tasks (in CMS)
    if (context === 'cms' && onJumpToTask && pendingTasks.length > 0) {
      pendingTasks.slice(0, 6).forEach((task) => {
        items.push({
          id: `task-${task.id}`,
          group: 'tasks',
          titleBn: task.titleBn,
          subtitleBn: `${task.sectionBn} · ${task.hintBn}`,
          keywords: `${task.titleBn} ${task.sectionBn} ${task.hintBn} action plan task বাকি ধাপ`,
          icon: <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
          onSelect: () => {
            onClose();
            onJumpToTask(task);
          }
        });
      });
    }

    // 3. CMS Modules
    if (context === 'cms' && onSelectCmsModule) {
      cmsModules.forEach((mod) => {
        items.push({
          id: `mod-${mod.id}`,
          group: 'modules',
          titleBn: mod.labelBn,
          subtitleBn: mod.sectionBn,
          keywords: `${mod.labelBn} ${mod.sectionBn} ${MODULE_KEYWORDS[mod.id] || ''} ${mod.keywords || ''}`,
          icon: <SlidersHorizontal className="w-4 h-4 text-slate-500 dark:text-slate-400" />,
          onSelect: () => {
            onClose();
            onSelectCmsModule(mod.id);
          }
        });
      });
    }

    // 4. Websites / Projects
    projects.forEach((proj) => {
      const isCurrent = proj.id === activeProjectId;
      items.push({
        id: `site-${proj.id}`,
        group: 'websites',
        titleBn: proj.nameBn,
        subtitleBn: `EIIN ${proj.eiin}${proj.upazilaDistrictBn ? ` · ${proj.upazilaDistrictBn}` : ''}${
          isCurrent ? ' · সক্রিয়' : ''
        }`,
        keywords: `${proj.nameBn} ${proj.nameEn} ${proj.eiin} ${proj.upazilaDistrictBn} ${proj.category}`,
        icon: <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />,
        onSelect: () => {
          onClose();
          onSelectProjectCms(proj.id);
        }
      });
    });

    return items;
  }, [
    context,
    onCreateNewWebsite,
    onOpenSmartImport,
    onToggleLivePreview,
    isLivePreviewOpen,
    onToggleFocusMode,
    isFocusMode,
    isDark,
    onToggleTheme,
    pendingTasks,
    onJumpToTask,
    cmsModules,
    onSelectCmsModule,
    projects,
    activeProjectId,
    onSelectProjectCms,
    onClose
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((item) => {
      const hay = `${item.titleBn} ${item.subtitleBn || ''} ${item.keywords || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredItems.length > 0
            ? (prev - 1 + filteredItems.length) % filteredItems.length
            : 0
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const activeItem = filteredItems[selectedIndex];
        if (activeItem) {
          activeItem.onSelect();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-cmd-idx="${selectedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (!isOpen) return null;

  // Group items preserving flat index for keyboard navigation
  const groupOrder: CommandPaletteItem['group'][] = [
    'actions',
    'tasks',
    'modules',
    'websites'
  ];

  let runningIndex = 0;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-slate-950/55 backdrop-blur-[2px] flex items-start justify-center pt-[11vh] px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="কুইক কমান্ড সার্চ"
        className="animate-workspace-modal w-full max-w-xl bg-white dark:bg-[#111922] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[72vh]"
      >
        {/* Search Input Row */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="মডিউল, ওয়েবসাইট, অ্যাকশন বা সেটিংস খুঁজুন... (যেমন: বাণী, নোটিশ, ডার্ক)"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              aria-label="মুছুন"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 rounded">
            ESC
          </kbd>
        </div>

        {/* Grouped Command List */}
        <div ref={listRef} className="flex-1 overflow-y-auto py-2">
          {filteredItems.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-1.5">
              <Search className="w-5 h-5 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                “{query}” এর সাথে কোনো মডিউল বা অ্যাকশন মেলেনি
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                বাংলা বা ইংরেজিতে অন্য শব্দ দিয়ে চেষ্টা করুন (যেমন: শিক্ষক, ফি, নোটিশ, প্রিভিউ)
              </p>
            </div>
          ) : (
            groupOrder.map((groupKey) => {
              const groupItems = filteredItems.filter((it) => it.group === groupKey);
              if (groupItems.length === 0) return null;

              return (
                <div key={groupKey} className="mb-2 last:mb-0">
                  <div className="px-4 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    {GROUP_LABELS_BN[groupKey]}
                  </div>
                  <div className="px-2 space-y-0.5">
                    {groupItems.map((item) => {
                      const idx = runningIndex++;
                      const isActive = idx === selectedIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-cmd-idx={idx}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={item.onSelect}
                          className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="shrink-0 flex items-center justify-center">
                              {item.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">
                                {item.titleBn}
                              </div>
                              {item.subtitleBn && (
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {item.subtitleBn}
                                </div>
                              )}
                            </div>
                          </div>

                          <span
                            className={`shrink-0 transition-opacity ${
                              isActive ? 'opacity-100' : 'opacity-0'
                            }`}
                          >
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quiet Keyboard Hint Footer */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-[#0d141c] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 py-0.5 font-mono text-[10px] border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900">
                ↑↓
              </kbd>
              <span>নির্বাচন</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 py-0.5 font-mono text-[10px] border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900 inline-flex items-center">
                <CornerDownLeft className="w-2.5 h-2.5" />
              </kbd>
              <span>ওপেন করুন</span>
            </span>
          </div>
          <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
            Ctrl+K
          </span>
        </div>
      </div>
    </div>
  );
};
