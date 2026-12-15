import React from 'react';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { PublicWebsiteView } from './components/public/PublicWebsiteView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CreatorDashboard } from './components/studio/CreatorDashboard';
import { SlidersHorizontal } from 'lucide-react';

const SchoolPortalApp: React.FC = () => {
  const {
    data,
    currentRoute,
    isLivePreviewFrame,
    navigateTo,
    projects,
    activeProjectId,
    switchProject,
    isStandaloneMode,
    setPreviewStandaloneMode
  } = useSchool();

  const isHardStandaloneBuild =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as Record<string, unknown>).__EDUSITE_STANDALONE_CMS__);

  const isBackendWorkspace =
    !isLivePreviewFrame &&
    ((!isStandaloneMode && (projects.length === 0 || currentRoute === '/studio')) ||
      currentRoute === '/cms');

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip flex flex-col bg-slate-50 text-slate-800 print:bg-white">
      {/* Slim Preview Strip: rendered ONLY on Public Website pages (never stacked over /studio, /cms, or livePreview) */}
      {!isLivePreviewFrame && !isBackendWorkspace && !isStandaloneMode && projects.length > 0 && (
        <div className="h-9 bg-slate-950 text-slate-300 px-4 border-b border-slate-800 text-xs flex items-center justify-between gap-3 z-50 print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigateTo('/studio')}
              className="text-white hover:text-slate-200 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              EduSite Studio
            </button>
            <span className="text-slate-700 select-none" aria-hidden="true">/</span>
            <select
              value={activeProjectId}
              onChange={(e) => switchProject(e.target.value, '/')}
              aria-label="Select Active Website"
              className="bg-transparent text-slate-200 font-medium text-xs focus:outline-none truncate cursor-pointer max-w-[200px] sm:max-w-[280px]"
            >
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id} className="bg-slate-900 text-white">
                  {proj.nameBn}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('/studio')}
              className="text-slate-400 hover:text-white text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
            >
              সকল ওয়েবসাইট
            </button>
            <button
              type="button"
              onClick={() => navigateTo('/cms')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-950 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3 shrink-0" />
              <span>CMS এডিট</span>
            </button>
          </div>
        </div>
      )}

      {!isLivePreviewFrame && !isBackendWorkspace && isStandaloneMode && !isHardStandaloneBuild && (
        <div className="h-9 bg-slate-900 text-slate-200 px-4 border-b border-slate-800 text-xs flex items-center justify-between gap-3 z-50 print:hidden">
          <span className="font-medium text-slate-200 truncate">
            Hosted Preview · {data.profile.nameBn}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('/cms')}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              CMS Panel
            </button>
            <button
              type="button"
              onClick={() => setPreviewStandaloneMode(false)}
              className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Exit Preview
            </button>
          </div>
        </div>
      )}

      {/* Conditional Rendering: Studio (/studio), CMS (/cms), or Public Website */}
      {!isLivePreviewFrame && !isStandaloneMode && (projects.length === 0 || currentRoute === '/studio') ? (
        <CreatorDashboard />
      ) : !isLivePreviewFrame && currentRoute === '/cms' ? (
        <AdminDashboard />
      ) : (
        <PublicWebsiteView />
      )}
    </div>
  );
};

export default function App() {
  return (
    <SchoolProvider>
      <SchoolPortalApp />
    </SchoolProvider>
  );
}
