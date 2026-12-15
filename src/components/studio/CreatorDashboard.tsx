import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { InstitutionCategory, WebsiteProjectMeta } from '../../types/project';
import { CreateProjectModal } from './CreateProjectModal';
import { StudioProjectUsersModal } from './StudioProjectUsersModal';
import { useWorkspacePrefs } from '../../hooks/useWorkspacePrefs';
import {
  evaluateProjectReadinessSync,
  hydrateMissingProjectReadiness,
  ProjectReadinessSummary
} from '../../utils/projectReadiness';
import { triggerActionFieldFocus } from '../../utils/actionPlanEngine';
import { WorkspaceCommandPalette } from '../shared/WorkspaceCommandPalette';
import {
  Plus,
  SlidersHorizontal,
  Copy,
  Trash2,
  Download,
  Upload,
  Search,
  CheckCircle2,
  X,
  ExternalLink,
  MoreHorizontal,
  FileJson,
  LayoutGrid,
  List,
  Sun,
  Moon,
  ArrowRight,
  Command,
  Users
} from 'lucide-react';

const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

const getGreetingBn = (): string => {
  const hr = new Date().getHours();
  if (hr < 12) return 'শুভ সকাল';
  if (hr < 17) return 'শুভ অপরাহ্ণ';
  return 'শুভ সন্ধ্যা';
};

export const CreatorDashboard: React.FC = () => {
  const {
    projects,
    activeProjectId,
    data,
    switchProject,
    setActiveAdminTab,
    createProject,
    cloneProject,
    deleteProject,
    exportProjectJson,
    importAllWorkspaceJson,
    exportAllWorkspaceJson
  } = useSchool();

  const {
    isDark,
    studioView,
    toggleTheme,
    setStudioView
  } = useWorkspacePrefs();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | InstitutionCategory>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [wizardInitialCategory, setWizardInitialCategory] =
    useState<InstitutionCategory>('school');
  const [openMenuProjectId, setOpenMenuProjectId] = useState<string | null>(null);
  const [openBackupMenu, setOpenBackupMenu] = useState<boolean>(false);
  const [projectToDelete, setProjectToDelete] = useState<WebsiteProjectMeta | null>(null);
  const [projectForUsers, setProjectForUsers] = useState<WebsiteProjectMeta | null>(null);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [readinessMap, setReadinessMap] = useState<Record<string, ProjectReadinessSummary>>(() =>
    evaluateProjectReadinessSync(projects, activeProjectId, data)
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync & hydrate genuine 12-step readiness across all websites
  useEffect(() => {
    const syncResult = evaluateProjectReadinessSync(projects, activeProjectId, data);
    setReadinessMap((prev) => ({ ...prev, ...syncResult }));

    let cancelled = false;
    void hydrateMissingProjectReadiness(projects, syncResult).then((hydrated) => {
      if (!cancelled && Object.keys(hydrated).length > 0) {
        setReadinessMap((prev) => ({ ...prev, ...hydrated }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [projects, activeProjectId, data]);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-menu-trigger]')) {
        setOpenMenuProjectId(null);
        setOpenBackupMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const formatRelativeDateBn = (isoDate: string): string => {
    try {
      const date = new Date(isoDate);
      const diffMs = Date.now() - date.getTime();
      const diffMin = Math.floor(diffMs / 60000);
      if (diffMin < 2) return 'এইমাত্র আপডেট';
      if (diffMin < 60) return `${toBnDigits(diffMin)} মিনিট আগে`;
      const diffHr = Math.floor(diffMin / 60);
      if (diffHr < 24) return `${toBnDigits(diffHr)} ঘণ্টা আগে`;
      const diffDay = Math.floor(diffHr / 24);
      if (diffDay < 7) return `${toBnDigits(diffDay)} দিন আগে`;
      return date.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
    } catch {
      return 'সম্প্রতি';
    }
  };

  const getCategoryLabelBn = (cat: InstitutionCategory): string => {
    switch (cat) {
      case 'school':
        return 'বিদ্যালয়';
      case 'college':
        return 'কলেজ';
      case 'madrasah':
        return 'মাদরাসা';
      case 'technical':
        return 'কারিগরি';
      case 'kindergarten':
        return 'কিন্ডারগার্টেন';
    }
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      if (!q) return matchesCat;
      return (
        matchesCat &&
        (p.nameBn.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.eiin.toLowerCase().includes(q) ||
          p.upazilaDistrictBn.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  const readySitesCount = useMemo(
    () =>
      projects.filter((p) => {
        const r = readinessMap[p.id];
        return r ? r.isAllComplete : false;
      }).length,
    [projects, readinessMap]
  );

  const activeProjectObj = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        const res = importAllWorkspaceJson(content);
        showToast(res.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleJumpToNextTask = (proj: WebsiteProjectMeta) => {
    const summary = readinessMap[proj.id];
    switchProject(proj.id, '/cms');
    if (summary?.nextTask) {
      const task = summary.nextTask;
      setTimeout(() => {
        setActiveAdminTab(task.moduleId);
        triggerActionFieldFocus({
          moduleId: task.moduleId,
          anchorId: task.anchorId,
          subTab: task.subTab,
          autoOpenForm: task.autoOpenForm
        });
      }, 120);
    }
  };

  const renderProjectOverflowMenu = (proj: WebsiteProjectMeta) => (
    <div className="relative" data-menu-trigger>
      <button
        type="button"
        onClick={() =>
          setOpenMenuProjectId((prev) => (prev === proj.id ? null : proj.id))
        }
        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer transition-colors"
        aria-label="অতিরিক্ত অপশন"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {openMenuProjectId === proj.id && (
        <div className="animate-workspace-modal absolute right-0 top-full mt-1.5 z-40 w-48 bg-white dark:bg-[#151f2b] rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-lg py-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setOpenMenuProjectId(null);
              setProjectForUsers(proj);
            }}
            className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>ইউজার ম্যানেজমেন্ট</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenuProjectId(null);
              const cloned = cloneProject(proj.id);
              if (cloned) showToast(`“${proj.nameBn}” এর একটি কপি তৈরি হয়েছে`);
            }}
            className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            <span>কপি (ডুপ্লিকেট) করুন</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenMenuProjectId(null);
              exportProjectJson(proj.id);
              showToast('JSON ব্যাকআপ ফাইল ডাউনলোড হয়েছে');
            }}
            className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <FileJson className="w-3.5 h-3.5 text-slate-400" />
            <span>JSON ব্যাকআপ নিন</span>
          </button>

          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

          <button
            type="button"
            onClick={() => {
              setOpenMenuProjectId(null);
              setProjectToDelete(proj);
            }}
            className="w-full px-3.5 py-2 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>মুছে ফেলুন</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`workspace-shell min-h-screen flex flex-col transition-colors duration-200 ${
        isDark ? 'dark bg-[#0b1117] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Quiet Toast */}
      {toastMessage && (
        <div className="animate-workspace-modal fixed bottom-5 right-5 z-[60] bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 dark:border-slate-200 shadow-lg flex items-center gap-2 text-xs font-medium max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Command Palette (Ctrl+K) */}
      <WorkspaceCommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        context="studio"
        isDark={isDark}
        onToggleTheme={toggleTheme}
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProjectCms={(id) => switchProject(id, '/cms')}
        onCreateNewWebsite={() => {
          setWizardInitialCategory('school');
          setIsCreateModalOpen(true);
        }}
      />

      {/* Clean Single-Row 56px Top Bar */}
      <header className="h-[56px] bg-white/95 dark:bg-[#111922]/95 backdrop-blur-xs border-b border-slate-200/90 dark:border-slate-800 sticky top-0 z-30 shrink-0">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Clean Brand Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/edusite-studio-icon.png"
              alt="EduSite Studio"
              className="w-7 h-7 rounded-lg object-contain shrink-0"
            />
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight whitespace-nowrap shrink-0">
              EduSite Studio
            </span>
          </div>

          {/* Right: Command Search Trigger · Theme Switcher · Backup/Import · New Website */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              title="দ্রুত খুঁজুন (Ctrl+K)"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-[#0d141c] hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              <span>দ্রুত খুঁজুন...</span>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'লাইট মোডে যান' : 'চোখ-আরামদায়ক ডার্ক মোডে যান'}
              aria-label="থিম পরিবর্তন"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <div className="relative" data-menu-trigger>
              <button
                type="button"
                onClick={() => setOpenBackupMenu((prev) => !prev)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
              >
                ব্যাকআপ ও ইমপোর্ট
              </button>

              {openBackupMenu && (
                <div className="animate-workspace-modal absolute right-0 top-full mt-1.5 z-40 w-48 bg-white dark:bg-[#151f2b] rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-lg py-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenBackupMenu(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-slate-400" />
                    <span>JSON ব্যাকআপ ইমপোর্ট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenBackupMenu(false);
                      exportAllWorkspaceJson();
                      showToast('সকল ওয়েবসাইটের JSON ব্যাকআপ ডাউনলোড হয়েছে');
                    }}
                    className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span>সব সাইট ব্যাকআপ (.JSON)</span>
                  </button>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => {
                setWizardInitialCategory('school');
                setIsCreateModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#005A43] hover:bg-[#004433] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন ওয়েবসাইট</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 animate-workspace-reveal">
        {projects.length === 0 ? (
          <div className="bg-white dark:bg-[#111922] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center max-w-lg mx-auto my-12 space-y-4">
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              এখনো কোনো প্রতিষ্ঠানের ওয়েবসাইট তৈরি হয়নি
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              মাত্র কয়েকটি ধাপে স্কুল, কলেজ, মাদরাসা বা কারিগরি প্রতিষ্ঠানের পূর্ণাঙ্গ ডায়নামিক ওয়েবসাইট তৈরি করুন অথবা আগের JSON ব্যাকআপ রিস্টোর করুন।
            </p>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setWizardInitialCategory('school');
                  setIsCreateModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#005A43] hover:bg-[#004433] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>প্রথম ওয়েবসাইট তৈরি করুন</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer transition-colors"
              >
                JSON ইমপোর্ট করুন
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Editorial Overview Header Strip (Zero Box-in-Box Clutter) */}
            <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  {getGreetingBn()}, আপনার ওয়েবসাইট স্টুডিও
                </h1>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                    মোট {toBnDigits(projects.length)}টি ওয়েবসাইট
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {toBnDigits(readySitesCount)}টি শতভাগ প্রস্তুত
                  </span>
                  {activeProjectObj && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[260px]">
                        সক্রিয়: <strong className="font-semibold text-slate-700 dark:text-slate-200">{activeProjectObj.nameBn}</strong>
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Clean Segmented Grid / List View Switcher */}
              <div
                role="group"
                aria-label="ভিউ ধরন নির্বাচন"
                className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-[#151f2b] border border-slate-200/80 dark:border-slate-800 self-start md:self-auto shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setStudioView('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-all ${
                    studioView === 'grid'
                      ? 'bg-white dark:bg-[#1f2c3b] text-slate-900 dark:text-white shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>ভিজ্যুয়াল কার্ড</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudioView('list')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-all ${
                    studioView === 'list'
                      ? 'bg-white dark:bg-[#1f2c3b] text-slate-900 dark:text-white shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>তালিকা ভিউ</span>
                </button>
              </div>
            </section>

            {/* Filter Tabs & Search Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                {(
                  [
                    { id: 'all', label: `সব (${toBnDigits(projects.length)})` },
                    { id: 'school', label: 'বিদ্যালয়' },
                    { id: 'college', label: 'কলেজ' },
                    { id: 'madrasah', label: 'মাদরাসা' },
                    { id: 'technical', label: 'কারিগরি' },
                    { id: 'kindergarten', label: 'কিন্ডারগার্টেন' }
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selectedCategory === tab.id
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="নাম, EIIN বা উপজেলা দিয়ে খুঁজুন..."
                  className="w-full pl-9 pr-8 py-2 bg-white dark:bg-[#111922] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg border border-slate-200 dark:border-slate-800 focus:border-[#005A43] dark:focus:border-emerald-500 focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="সার্চ মুছুন"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Empty Search Filter State */}
            {filteredProjects.length === 0 ? (
              <div className="bg-white dark:bg-[#111922] rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  খোঁজার সাথে মিলে এমন কোনো ওয়েবসাইট পাওয়া যায়নি
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer transition-colors"
                >
                  ফিল্টার মুছে সব দেখুন
                </button>
              </div>
            ) : studioView === 'grid' ? (
              /* Visual Preview Card Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProjects.map((proj) => {
                  const isActive = proj.id === activeProjectId;
                  const readiness = readinessMap[proj.id];
                  const pct = readiness?.percentage ?? 0;

                  return (
                    <article
                      key={proj.id}
                      className={`group bg-white dark:bg-[#111922] rounded-xl border transition-all duration-200 flex flex-col overflow-hidden ${
                        isActive
                          ? 'border-[#005A43]/45 dark:border-emerald-500/45 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {/* Clean Institutional Brand Header Strip */}
                      <div
                        className="h-10 px-4 flex items-center justify-between gap-2 relative"
                        style={{
                          background: `linear-gradient(110deg, ${proj.primaryDarkColor || '#004433'} 0%, ${proj.primaryColor || '#005A43'} 100%)`
                        }}
                      >
                        <div className="flex items-center gap-2 min-w-0 text-white/90 text-[11px] font-mono truncate">
                          <span className="truncate">/{proj.slug || 'school'}</span>
                        </div>
                        <span className="text-[10.5px] font-semibold text-white/85 whitespace-nowrap shrink-0">
                          {getCategoryLabelBn(proj.category)}
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          {/* Institution Identity */}
                          <div className="flex items-start gap-3">
                            {proj.logoUrl ? (
                              <img
                                src={proj.logoUrl}
                                alt={proj.nameBn}
                                className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1 object-contain shrink-0"
                              />
                            ) : (
                              <div
                                style={{ backgroundColor: proj.primaryColor || '#005A43' }}
                                className="w-10 h-10 rounded-lg text-white text-sm font-bold flex items-center justify-center shrink-0"
                              >
                                {proj.nameBn.slice(0, 1)}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                  {proj.nameBn}
                                </h2>
                                {isActive && (
                                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 whitespace-nowrap">
                                    · সক্রিয়
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                                <span>{getCategoryLabelBn(proj.category)}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  EIIN {toBnDigits(proj.eiin)}
                                </span>
                                {proj.upazilaDistrictBn && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="truncate max-w-[140px]">
                                      {proj.upazilaDistrictBn}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Quiet Resource Metadata */}
                          <div className="flex items-center justify-between text-[11.5px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80 tabular-nums">
                            <span>
                              {toBnDigits(proj.staffCount)} শিক্ষক · {toBnDigits(proj.studentsCount)} শিক্ষার্থী · {toBnDigits(proj.noticesCount)} নোটিশ
                            </span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                              {formatRelativeDateBn(proj.updatedAt)}
                            </span>
                          </div>

                          {/* Real 12-Step Website Readiness Progress */}
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-[11.5px]">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {readiness
                                  ? readiness.isAllComplete
                                    ? 'ওয়েবসাইট শতভাগ প্রস্তুত'
                                    : `প্রস্তুতি: ${toBnDigits(readiness.completedCount)}/${toBnDigits(readiness.totalCount)} ধাপ`
                                  : 'প্রস্তুতি যাচাই হচ্ছে...'}
                              </span>
                              <span
                                className={`font-mono tabular-nums font-semibold ${
                                  readiness?.isAllComplete
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {readiness ? `${toBnDigits(pct)}%` : '—'}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  readiness?.isAllComplete
                                    ? 'bg-emerald-600 dark:bg-emerald-500'
                                    : 'bg-[#005A43] dark:bg-emerald-500/90'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            {readiness && !readiness.isAllComplete && readiness.nextTask && (
                              <button
                                type="button"
                                onClick={() => handleJumpToNextTask(proj)}
                                className="w-full text-left text-[11.5px] text-amber-800 dark:text-amber-300 hover:underline flex items-center justify-between gap-2 pt-0.5 cursor-pointer"
                              >
                                <span className="truncate">
                                  পরবর্তী ধাপ: {readiness.nextTask.titleBn}
                                </span>
                                <ArrowRight className="w-3 h-3 shrink-0" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-1">
                            <button
                              type="button"
                              onClick={() => switchProject(proj.id, '/cms')}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#005A43] hover:bg-[#004433] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              <span>সিএমএস এডিট</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => switchProject(proj.id, '/')}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                              <span>সাইট দেখুন</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setProjectForUsers(proj)}
                              title="প্রজেক্ট ইউজার ম্যানেজমেন্ট"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
                            >
                              <Users className="w-4 h-4" />
                            </button>
                          </div>

                          {renderProjectOverflowMenu(proj)}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Clean High-Density Tabular List View */
              <div className="bg-white dark:bg-[#111922] rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                {filteredProjects.map((proj) => {
                  const isActive = proj.id === activeProjectId;
                  const readiness = readinessMap[proj.id];
                  const pct = readiness?.percentage ?? 0;

                  return (
                    <div
                      key={proj.id}
                      className="px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      {/* Identity */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {proj.logoUrl ? (
                          <img
                            src={proj.logoUrl}
                            alt={proj.nameBn}
                            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-0.5 object-contain shrink-0"
                          />
                        ) : (
                          <div
                            style={{ backgroundColor: proj.primaryColor || '#005A43' }}
                            className="w-9 h-9 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                          >
                            {proj.nameBn.slice(0, 1)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {proj.nameBn}
                            </h2>
                            {isActive && (
                              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                                · সক্রিয়
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            <span>{getCategoryLabelBn(proj.category)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              EIIN {toBnDigits(proj.eiin)}
                            </span>
                            {proj.upazilaDistrictBn && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate max-w-[180px]">
                                  {proj.upazilaDistrictBn}
                                </span>
                              </>
                            )}
                            <span className="hidden md:inline" aria-hidden="true">·</span>
                            <span className="hidden md:inline text-slate-400 dark:text-slate-500">
                              {formatRelativeDateBn(proj.updatedAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Inline Readiness Progress Column */}
                      <div className="w-full lg:w-44 shrink-0 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">
                            {readiness
                              ? readiness.isAllComplete
                                ? 'শতভাগ প্রস্তুত'
                                : `${toBnDigits(readiness.completedCount)}/${toBnDigits(readiness.totalCount)} ধাপ`
                              : '—'}
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                            {readiness ? `${toBnDigits(pct)}%` : ''}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              readiness?.isAllComplete
                                ? 'bg-emerald-600 dark:bg-emerald-500'
                                : 'bg-[#005A43] dark:bg-emerald-500/90'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => switchProject(proj.id, '/')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                          <span>সাইট দেখুন</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setProjectForUsers(proj)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                        >
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>ইউজার</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => switchProject(proj.id, '/cms')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#005A43] hover:bg-[#004433] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>সিএমএস এডিট</span>
                        </button>

                        {renderProjectOverflowMenu(proj)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Create Website Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        initialCategory={wizardInitialCategory}
        onCreate={(payload, openTarget) => {
          const created = createProject(payload, openTarget);
          setIsCreateModalOpen(false);
          showToast(`“${created.nameBn}” সফলভাবে তৈরি হয়েছে`);
        }}
      />

      {/* Studio Admin Per-Project User Management Modal */}
      <StudioProjectUsersModal
        project={projectForUsers}
        onClose={() => setProjectForUsers(null)}
        onSaved={(msg) => showToast(msg)}
      />

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4">
          <div className="animate-workspace-modal bg-white dark:bg-[#111922] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-sm p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              ওয়েবসাইটটি কি মুছে ফেলবেন?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong className="text-slate-900 dark:text-slate-100">“{projectToDelete.nameBn}”</strong> মুছে ফেললে এই ব্রাউজার থেকে এর সমস্ত তথ্য স্থায়ীভাবে মুছে যাবে।
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = projectToDelete.nameBn;
                  deleteProject(projectToDelete.id);
                  setProjectToDelete(null);
                  showToast(`“${name}” মুছে ফেলা হয়েছে`);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                হ্যাঁ, মুছে ফেলুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
