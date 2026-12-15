import {
  ProjectBundleExport,
  WebsiteProjectMeta,
  WorkspaceBundleExport,
  WorkspaceStorageStats
} from '../types/project';
import { SchoolDatabase } from '../types/school';

export const REGISTRY_STORAGE_KEY = 'edusite_projects_registry_v2_clean';
export const ACTIVE_PROJECT_ID_KEY = 'edusite_active_project_id_v2_clean';
export const LEGACY_DEFAULT_STORAGE_KEY = 'chowkuri_school_cms_db_v5';
export const DEFAULT_MASTER_PROJECT_ID = 'proj-chowkuri-master';

const IDB_NAME = 'EduSiteCreatorDB';
const IDB_VERSION = 1;
const IDB_STORE_PROJECTS = 'project_databases';

export function getProjectLocalStorageKey(projectId: string): string {
  return `edusite_project_db_${projectId}`;
}

export function estimateByteSize(value: unknown): number {
  try {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    return new Blob([str]).size;
  } catch {
    return 0;
  }
}

export function computeProjectSummaryCounts(db: SchoolDatabase): {
  pagesCount: number;
  staffCount: number;
  studentsCount: number;
  noticesCount: number;
  storageSizeBytes: number;
} {
  const visibleMenuPages = Array.isArray(db.menuItems)
    ? db.menuItems.filter((m) => m.visible !== false).length
    : 15;
  const academicSubPages = 11; // 11 sub-routes under /academic/*
  const pagesCount = Math.max(visibleMenuPages + academicSubPages, 18);
  const staffCount = Array.isArray(db.staff) ? db.staff.length : 0;
  const studentsCount = Array.isArray(db.studentStats)
    ? db.studentStats.reduce((sum, s) => sum + (Number(s.totalStudents) || 0), 0)
    : 0;
  const noticesCount = Array.isArray(db.notices) ? db.notices.length : 0;
  const storageSizeBytes = estimateByteSize(db);

  return {
    pagesCount,
    staffCount,
    studentsCount,
    noticesCount,
    storageSizeBytes
  };
}

export function buildDefaultMasterMeta(db: SchoolDatabase): WebsiteProjectMeta {
  const counts = computeProjectSummaryCounts(db);
  const nowIso = new Date().toISOString();
  const estYearRaw = (db.profile?.estDate || '1993').split('-')[0];
  return {
    id: DEFAULT_MASTER_PROJECT_ID,
    slug: 'chowkuri-high-school',
    nameBn: db.profile?.nameBn || 'চৌকুড়ী উচ্চ বিদ্যালয়',
    nameEn: db.profile?.nameEn || 'Chowkuri High School',
    category: 'school',
    eiin: db.profile?.eiin || '105992',
    establishedYear: estYearRaw || '১৯৯৩',
    upazilaDistrictBn: `${db.profile?.upazila || 'নাঙ্গলকোট'}, ${db.profile?.district || 'কুমিল্লা'}`,
    headNameBn: db.profile?.headNameBn || 'প্রধান শিক্ষক',
    headDesignationBn: db.profile?.headDesignationBn || 'প্রধান শিক্ষক',
    status: 'published_ready',
    themePresetId: 'emerald_classic',
    layoutPreset: 'classic_split',
    primaryColor: db.theme?.primaryColor || '#006A4E',
    primaryDarkColor: db.theme?.primaryDarkColor || '#004734',
    accentColor: db.theme?.accentColor || '#D97706',
    fontStyle: db.theme?.fontStyle || 'editorial_serif',
    logoUrl: db.profile?.logoUrl || '',
    createdAt: nowIso,
    updatedAt: nowIso,
    ...counts,
    isDefaultMaster: true
  };
}

// IndexedDB Helper Functions
function openCreatorIndexedDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE_PROJECTS)) {
          db.createObjectStore(IDB_STORE_PROJECTS, { keyPath: 'projectId' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveProjectToIndexedDB(
  projectId: string,
  database: SchoolDatabase
): Promise<boolean> {
  const idb = await openCreatorIndexedDB();
  if (!idb) return false;
  return new Promise((resolve) => {
    try {
      const tx = idb.transaction(IDB_STORE_PROJECTS, 'readwrite');
      const store = tx.objectStore(IDB_STORE_PROJECTS);
      store.put({
        projectId,
        updatedAt: new Date().toISOString(),
        database
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function loadProjectFromIndexedDB(
  projectId: string
): Promise<SchoolDatabase | null> {
  const idb = await openCreatorIndexedDB();
  if (!idb) return null;
  return new Promise((resolve) => {
    try {
      const tx = idb.transaction(IDB_STORE_PROJECTS, 'readonly');
      const store = tx.objectStore(IDB_STORE_PROJECTS);
      const req = store.get(projectId);
      req.onsuccess = () => {
        if (req.result && req.result.database) {
          resolve(req.result.database as SchoolDatabase);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteProjectFromIndexedDB(projectId: string): Promise<boolean> {
  const idb = await openCreatorIndexedDB();
  if (!idb) return false;
  return new Promise((resolve) => {
    try {
      const tx = idb.transaction(IDB_STORE_PROJECTS, 'readwrite');
      const store = tx.objectStore(IDB_STORE_PROJECTS);
      store.delete(projectId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

const MAX_REGISTRY_LOGO_LENGTH = 4096;

export function sanitizeRegistryLogoUrl(logoUrl?: string): string {
  if (!logoUrl) return '';
  if (logoUrl.startsWith('data:') && logoUrl.length > MAX_REGISTRY_LOGO_LENGTH) {
    return '';
  }
  return logoUrl;
}

function cleanupLegacyLocalStorageKeys(keepActiveProjectId?: string): void {
  try {
    const legacyKeys = [
      LEGACY_DEFAULT_STORAGE_KEY,
      'chowkuri_school_cms_db_v4',
      'chowkuri_school_cms_db_v3',
      'chowkuri_school_cms_db_v2',
      'edusite_projects_registry_v1'
    ];
    for (const k of legacyKeys) {
      localStorage.removeItem(k);
    }

    if (keepActiveProjectId) {
      const activeKey = getProjectLocalStorageKey(keepActiveProjectId);
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key &&
          key.startsWith('edusite_project_db_') &&
          key !== activeKey
        ) {
          keysToRemove.push(key);
        }
      }
      for (const k of keysToRemove) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // ignore storage cleanup errors
  }
}

export function loadProjectRegistry(fallbackDefaultDb?: SchoolDatabase): WebsiteProjectMeta[] {
  try {
    const raw = localStorage.getItem(REGISTRY_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Respect an intentionally empty project registry (e.g., when user deleted all projects)
        return parsed.map((p: WebsiteProjectMeta) => ({
          ...p,
          logoUrl: sanitizeRegistryLogoUrl(p.logoUrl)
        }));
      }
    }
  } catch {
    // ignore parse errors
  }

  if (fallbackDefaultDb) {
    const defaultMeta = {
      ...buildDefaultMasterMeta(fallbackDefaultDb),
      logoUrl: sanitizeRegistryLogoUrl(fallbackDefaultDb.profile?.logoUrl)
    };
    saveProjectRegistry([defaultMeta]);
    try {
      localStorage.setItem(ACTIVE_PROJECT_ID_KEY, defaultMeta.id);
    } catch {
      // ignore storage errors
    }
    return [defaultMeta];
  }

  return [];
}

export function saveProjectRegistry(projects: WebsiteProjectMeta[]): void {
  const compactProjects = projects.map((p) => ({
    ...p,
    logoUrl: sanitizeRegistryLogoUrl(p.logoUrl)
  }));
  const serialized = JSON.stringify(compactProjects);

  try {
    localStorage.setItem(REGISTRY_STORAGE_KEY, serialized);
    return;
  } catch {
    // Quota exceeded: clean up legacy duplicate keys and retry
    cleanupLegacyLocalStorageKeys();
    try {
      localStorage.setItem(REGISTRY_STORAGE_KEY, serialized);
      return;
    } catch {
      // If still full, remove cached project DB payloads from localStorage (IndexedDB retains them)
      try {
        const dbKeys: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('edusite_project_db_')) {
            dbKeys.push(key);
          }
        }
        for (const k of dbKeys) {
          localStorage.removeItem(k);
        }
        localStorage.setItem(REGISTRY_STORAGE_KEY, serialized);
      } catch {
        // Silently rely on in-memory + IndexedDB when browser localStorage is strictly disabled/full
      }
    }
  }
}

export function saveProjectDatabaseSync(projectId: string, db: SchoolDatabase): void {
  if (!projectId) return;
  // Always persist full database to IndexedDB (unlimited/high quota)
  void saveProjectToIndexedDB(projectId, db);

  // Remove legacy duplicate keys first so we never store 2x copies in localStorage
  try {
    localStorage.removeItem(LEGACY_DEFAULT_STORAGE_KEY);
    localStorage.removeItem('chowkuri_school_cms_db_v4');
  } catch {
    // ignore
  }

  try {
    const json = JSON.stringify(db);
    // Reserve at least 250KB headroom in localStorage for the project registry & settings
    if (json.length < 3_800_000) {
      localStorage.setItem(getProjectLocalStorageKey(projectId), json);
    } else {
      // Offload large base64 media payloads to IndexedDB while keeping lightweight state in localStorage
      const lightDb: SchoolDatabase = {
        ...db,
        mediaLibrary: (db.mediaLibrary || []).map((m) =>
          m.url && m.url.startsWith('data:') && m.url.length > 32_000
            ? { ...m, url: '' }
            : m
        )
      };
      localStorage.setItem(getProjectLocalStorageKey(projectId), JSON.stringify(lightDb));
    }
  } catch {
    cleanupLegacyLocalStorageKeys(projectId);
    try {
      const lightDb: SchoolDatabase = {
        ...db,
        mediaLibrary: []
      };
      localStorage.setItem(getProjectLocalStorageKey(projectId), JSON.stringify(lightDb));
    } catch {
      // IndexedDB already has the full project data
    }
  }
}

export function loadProjectDatabaseSync(projectId: string): SchoolDatabase | null {
  if (!projectId) return null;
  try {
    const raw = localStorage.getItem(getProjectLocalStorageKey(projectId));
    if (raw) {
      return JSON.parse(raw) as SchoolDatabase;
    }
    if (projectId === DEFAULT_MASTER_PROJECT_ID) {
      const legacy =
        localStorage.getItem(LEGACY_DEFAULT_STORAGE_KEY) ||
        localStorage.getItem('chowkuri_school_cms_db_v4');
      if (legacy) {
        return JSON.parse(legacy) as SchoolDatabase;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export async function loadProjectDatabaseAsync(projectId: string): Promise<SchoolDatabase | null> {
  if (!projectId) return null;
  const idbData = await loadProjectFromIndexedDB(projectId);
  if (idbData) {
    return idbData;
  }
  return loadProjectDatabaseSync(projectId);
}

export function deleteProjectStorageSync(projectId: string): void {
  if (!projectId) return;
  try {
    localStorage.removeItem(getProjectLocalStorageKey(projectId));
  } catch {
    // ignore
  }
  void deleteProjectFromIndexedDB(projectId);
}

export interface ImportValidationResult {
  valid: boolean;
  errorFieldPath?: string;
  errorMessageBn?: string;
  parsed?: any;
}

function validateSchoolDatabaseCollections(
  db: any,
  prefix = 'database'
): { valid: boolean; errorFieldPath?: string; errorMessageBn?: string } {
  if (!db || typeof db !== 'object' || Array.isArray(db)) {
    return {
      valid: false,
      errorFieldPath: prefix,
      errorMessageBn: `অবৈধ ডাটাবেস অবজেক্ট (${prefix})।`
    };
  }
  if (!db.profile || typeof db.profile !== 'object' || Array.isArray(db.profile)) {
    return {
      valid: false,
      errorFieldPath: `${prefix}.profile`,
      errorMessageBn: `প্রোফাইল তথ্য অনুপস্থিত বা অবৈধ (${prefix}.profile)।`
    };
  }

  const arrayCollections: Array<{ key: string; labelBn: string; checkDuplicateIds: boolean }> = [
    { key: 'staff', labelBn: 'শিক্ষক ও কর্মচারী তালিকা', checkDuplicateIds: true },
    { key: 'committee', labelBn: 'পরিচালনা পর্ষদ তালিকা', checkDuplicateIds: true },
    { key: 'notices', labelBn: 'নোটিশ তালিকা', checkDuplicateIds: true },
    { key: 'gallery', labelBn: 'ফটো গ্যালারি', checkDuplicateIds: true },
    { key: 'facilities', labelBn: 'অবকাঠামো ও সুবিধা', checkDuplicateIds: true },
    { key: 'cmsUsers', labelBn: 'সিএমএস ইউজার তালিকা', checkDuplicateIds: true },
    { key: 'studentStats', labelBn: 'শিক্ষার্থী পরিসংখ্যান', checkDuplicateIds: false }
  ];

  for (const col of arrayCollections) {
    const val = db[col.key];
    if (val !== undefined && !Array.isArray(val)) {
      return {
        valid: false,
        errorFieldPath: `${prefix}.${col.key}`,
        errorMessageBn: `${col.labelBn} অবশ্যই একটি অ্যারে হতে হবে (${prefix}.${col.key})।`
      };
    }
    if (Array.isArray(val) && col.checkDuplicateIds) {
      const seenIds = new Set<string>();
      for (let idx = 0; idx < val.length; idx++) {
        const item = val[idx];
        if (!item || typeof item !== 'object') {
          return {
            valid: false,
            errorFieldPath: `${prefix}.${col.key}[${idx}]`,
            errorMessageBn: `${col.labelBn}-এর আইটেম #${idx + 1} সঠিক অবজেক্ট নয় (${prefix}.${col.key}[${idx}])।`
          };
        }
        const id = typeof item.id === 'string' ? item.id.trim() : '';
        if (id) {
          if (seenIds.has(id)) {
            return {
              valid: false,
              errorFieldPath: `${prefix}.${col.key}[${idx}].id`,
              errorMessageBn: `${col.labelBn}-এ ডুপ্লিকেট আইডি "${id}" পাওয়া গেছে (${prefix}.${col.key}[${idx}].id)।`
            };
          }
          seenIds.add(id);
        }
      }
    }
  }

  return { valid: true };
}

export function validateImportPayload(rawJson: string): ImportValidationResult {
  if (!rawJson || typeof rawJson !== 'string' || !rawJson.trim()) {
    return {
      valid: false,
      errorFieldPath: 'root',
      errorMessageBn: 'ফাইলটি খালি অথবা অবৈধ টেক্সট।'
    };
  }

  let parsed: any;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err: any) {
    return {
      valid: false,
      errorFieldPath: 'JSON.parse',
      errorMessageBn: `JSON সিনট্যাক্স ত্রুটি: ফাইলটি পার্স করা সম্ভব হয়নি (${err?.message || 'Invalid JSON'})।`
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      valid: false,
      errorFieldPath: 'root',
      errorMessageBn: 'রুট JSON অবশ্যই একটি অবজেক্ট হতে হবে।'
    };
  }

  if (parsed.bundleType === 'edusite_workspace_v1') {
    if (!Array.isArray(parsed.projects) || parsed.projects.length === 0) {
      return {
        valid: false,
        errorFieldPath: 'projects',
        errorMessageBn: 'ওয়ার্কস্পেস ফাইলে কোনো প্রজেক্ট তালিকা (projects[]) পাওয়া যায়নি।'
      };
    }
    const seenProjectIds = new Set<string>();
    for (let i = 0; i < parsed.projects.length; i++) {
      const entry = parsed.projects[i];
      if (!entry || !entry.meta || typeof entry.meta.id !== 'string') {
        return {
          valid: false,
          errorFieldPath: `projects[${i}].meta.id`,
          errorMessageBn: `প্রজেক্ট #${i + 1}-এর মেটাডেটা আইডি অনুপস্থিত (projects[${i}].meta.id)।`
        };
      }
      if (seenProjectIds.has(entry.meta.id)) {
        return {
          valid: false,
          errorFieldPath: `projects[${i}].meta.id`,
          errorMessageBn: `ওয়ার্কস্পেস ফাইলে ডুপ্লিকেট প্রজেক্ট আইডি "${entry.meta.id}" রয়েছে (projects[${i}].meta.id)।`
        };
      }
      seenProjectIds.add(entry.meta.id);
      const dbCheck = validateSchoolDatabaseCollections(entry.database, `projects[${i}].database`);
      if (!dbCheck.valid) {
        return dbCheck;
      }
    }
    return { valid: true, parsed };
  }

  if (parsed.bundleType === 'edusite_single_project_v1') {
    if (!parsed.meta || typeof parsed.meta !== 'object') {
      return {
        valid: false,
        errorFieldPath: 'meta',
        errorMessageBn: 'প্রজেক্ট মেটাডেটা (meta) অনুপস্থিত।'
      };
    }
    const dbCheck = validateSchoolDatabaseCollections(parsed.database, 'database');
    if (!dbCheck.valid) {
      return dbCheck;
    }
    return { valid: true, parsed };
  }

  // Raw SchoolDatabase format
  const rawDbCheck = validateSchoolDatabaseCollections(parsed, 'root');
  if (!rawDbCheck.valid) {
    return rawDbCheck;
  }

  return { valid: true, parsed };
}

export function calculateWorkspaceStorageStats(
  projects: WebsiteProjectMeta[]
): WorkspaceStorageStats {
  let localStorageUsedBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        const val = localStorage.getItem(key) || '';
        localStorageUsedBytes += (key.length + val.length) * 2;
      }
    }
  } catch {
    // ignore
  }

  const totalProjectsBytes = projects.reduce((sum, p) => sum + (p.storageSizeBytes || 0), 0);
  const totalEstimatedBytes = Math.max(localStorageUsedBytes, totalProjectsBytes);
  const quotaPercentage = Math.min(
    100,
    Math.max(2, Math.round((localStorageUsedBytes / (5 * 1024 * 1024)) * 100))
  );

  return {
    totalProjects: projects.length,
    localStorageUsedBytes,
    indexedDbSyncedProjects: projects.length,
    totalEstimatedBytes,
    quotaPercentage
  };
}

export function downloadJsonFile(
  filename: string,
  dataObj: ProjectBundleExport | WorkspaceBundleExport
): void {
  const jsonStr = JSON.stringify(dataObj, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
