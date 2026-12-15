import { useState, useEffect, useCallback } from 'react';

export type WorkspaceThemeMode = 'light' | 'dark';
export type StudioViewMode = 'grid' | 'list';

interface StoredWorkspacePrefs {
  theme: WorkspaceThemeMode;
  studioView: StudioViewMode;
  sidebarCollapsed: boolean;
}

const PREFS_STORAGE_KEY = 'edusite_workspace_prefs_v1';
const PREFS_SYNC_EVENT = 'edusite:workspace-prefs-changed';

const DEFAULT_PREFS: StoredWorkspacePrefs = {
  theme: 'light',
  studioView: 'grid',
  sidebarCollapsed: false
};

function readStoredPrefs(): StoredWorkspacePrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed?.theme === 'dark' ? 'dark' : 'light',
      studioView: parsed?.studioView === 'list' ? 'list' : 'grid',
      sidebarCollapsed: Boolean(parsed?.sidebarCollapsed)
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writeStoredPrefs(prefs: StoredWorkspacePrefs): void {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new CustomEvent(PREFS_SYNC_EVENT, { detail: prefs }));
  } catch {
    // ignore storage write failures
  }
}

export function useWorkspacePrefs() {
  const [prefs, setPrefs] = useState<StoredWorkspacePrefs>(() => readStoredPrefs());
  const [focusMode, setFocusMode] = useState<boolean>(false);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<StoredWorkspacePrefs>;
      if (custom.detail) {
        setPrefs(custom.detail);
      }
    };
    window.addEventListener(PREFS_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(PREFS_SYNC_EVENT, handleSync);
  }, []);

  const updatePrefs = useCallback(
    (updater: (prev: StoredWorkspacePrefs) => StoredWorkspacePrefs) => {
      setPrefs((prev) => {
        const next = updater(prev);
        writeStoredPrefs(next);
        return next;
      });
    },
    []
  );

  const toggleTheme = useCallback(() => {
    updatePrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  }, [updatePrefs]);

  const setStudioView = useCallback(
    (view: StudioViewMode) => {
      updatePrefs((prev) => ({ ...prev, studioView: view }));
    },
    [updatePrefs]
  );

  const toggleSidebarCollapsed = useCallback(() => {
    updatePrefs((prev) => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed
    }));
  }, [updatePrefs]);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => !prev);
  }, []);

  return {
    theme: prefs.theme,
    isDark: prefs.theme === 'dark',
    studioView: prefs.studioView,
    sidebarCollapsed: prefs.sidebarCollapsed,
    focusMode,
    toggleTheme,
    setStudioView,
    toggleSidebarCollapsed,
    focusModeEnabled: focusMode,
    setFocusMode,
    toggleFocusMode
  };
}
