/**
 * SoftDows EduWeb - Institution Data Service
 * Reads and writes Firestore data scoped to the active tenant.
 * Uses local state fallback when Firestore is offline or unprovisioned.
 */

import { doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/src/lib/firebase/config';
import { handleFirestoreError, OperationType } from '@/src/lib/firebase/firestoreErrors';
import {
  InstitutionSettings,
  MenuItem,
  HomepageLayout,
  NoticeItem,
  TeacherProfile,
  StaffProfile,
  GalleryAlbum,
  DownloadDocument,
  InstitutionEvent,
  DynamicPage,
  AuditLog,
  ImportantLink,
  StudentStatisticsItem,
} from '@/src/types';
import {
  DEFAULT_INSTITUTION_SETTINGS,
  DEFAULT_MENU_ITEMS,
  DEFAULT_HOMEPAGE_LAYOUT,
  DEFAULT_DYNAMIC_PAGES,
} from './defaultData';

const SETTINGS_STORAGE_KEY = 'eduweb_institution_settings';
const MENUS_STORAGE_KEY = 'eduweb_institution_menus';
const HOMEPAGE_STORAGE_KEY = 'eduweb_homepage_layout';
const NOTICES_STORAGE_KEY = 'eduweb_notices_store';
const TEACHERS_STORAGE_KEY = 'eduweb_teachers_store';
const STAFF_STORAGE_KEY = 'eduweb_staff_store';
const PAGES_STORAGE_KEY = 'eduweb_pages_store';
const DOWNLOADS_STORAGE_KEY = 'eduweb_downloads_store';
const GALLERY_STORAGE_KEY = 'eduweb_gallery_store';
const EVENTS_STORAGE_KEY = 'eduweb_events_store';
const LINKS_STORAGE_KEY = 'eduweb_links_store';
const STATS_STORAGE_KEY = 'eduweb_stats_store';
const AUDIT_STORAGE_KEY = 'eduweb_audit_logs';

function getLocalItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setLocalItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('LocalStorage write failed:', e);
  }
}

export class InstitutionService {
  private static tenantId: string = 'INST-DEMO';

  public static setTenant(id: string) {
    this.tenantId = id;
  }

  public static getTenant(): string {
    return this.tenantId;
  }

  // --- SETTINGS ---
  public static async getSettings(): Promise<InstitutionSettings> {
    const fallback = getLocalItem<InstitutionSettings>(SETTINGS_STORAGE_KEY, DEFAULT_INSTITUTION_SETTINGS);
    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'settings', 'config');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as InstitutionSettings;
        setLocalItem(SETTINGS_STORAGE_KEY, data);
        return data;
      }
    } catch {
      // Return cached fallback
    }
    return fallback;
  }

  public static async updateSettings(settings: Partial<InstitutionSettings>, userId: string = 'admin'): Promise<InstitutionSettings> {
    const current = await this.getSettings();
    const updated: InstitutionSettings = {
      ...current,
      ...settings,
      updatedAt: new Date().toISOString(),
      updatedBy: userId,
    };

    setLocalItem(SETTINGS_STORAGE_KEY, updated);

    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'settings', 'config');
      await setDoc(docRef, updated, { merge: true });
    } catch (error) {
      console.warn('Firestore write failed, persisting locally:', error);
    }

    await this.logAudit({
      actorUserId: userId,
      actorEmail: 'admin@eduweb.gov.bd',
      action: 'settings_change',
      targetResource: 'settings/config',
      details: 'Updated Institution profile settings and theme preferences',
    });

    return updated;
  }

  // --- NAVIGATION / MENUS ---
  public static async getMenus(): Promise<MenuItem[]> {
    const fallback = getLocalItem<MenuItem[]>(MENUS_STORAGE_KEY, DEFAULT_MENU_ITEMS);
    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'menus', 'primary');
      const snap = await getDoc(docRef);
      if (snap.exists() && snap.data()?.items) {
        const items = snap.data()?.items as MenuItem[];
        setLocalItem(MENUS_STORAGE_KEY, items);
        return items;
      }
    } catch {
      // Fallback
    }
    return fallback;
  }

  public static async updateMenus(items: MenuItem[], userId: string = 'admin'): Promise<MenuItem[]> {
    setLocalItem(MENUS_STORAGE_KEY, items);
    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'menus', 'primary');
      await setDoc(docRef, { items, updatedAt: new Date().toISOString(), updatedBy: userId }, { merge: true });
    } catch {
      // Fallback local write
    }
    return items;
  }

  // --- HOMEPAGE LAYOUT ---
  public static async getHomepageLayout(): Promise<HomepageLayout> {
    const fallback = getLocalItem<HomepageLayout>(HOMEPAGE_STORAGE_KEY, DEFAULT_HOMEPAGE_LAYOUT);
    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'homepage', 'layout');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const layout = snap.data() as HomepageLayout;
        setLocalItem(HOMEPAGE_STORAGE_KEY, layout);
        return layout;
      }
    } catch {
      // Fallback
    }
    return fallback;
  }

  public static async updateHomepageLayout(layout: HomepageLayout, userId: string = 'admin'): Promise<HomepageLayout> {
    const updated = { ...layout, updatedAt: new Date().toISOString(), updatedBy: userId };
    setLocalItem(HOMEPAGE_STORAGE_KEY, updated);
    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'homepage', 'layout');
      await setDoc(docRef, updated, { merge: true });
    } catch (e) {
      console.warn('Firestore homepage update failed, stored locally', e);
    }

    await this.logAudit({
      actorUserId: userId,
      actorEmail: 'admin@eduweb.gov.bd',
      action: 'homepage_layout_update',
      targetResource: 'homepage/layout',
      details: `Updated homepage layout configuration with ${layout.sections.length} sections`,
    });

    return updated;
  }

  // --- NOTICES ---
  public static async getNotices(statusFilter?: 'published' | 'all'): Promise<NoticeItem[]> {
    const fallback = getLocalItem<NoticeItem[]>(NOTICES_STORAGE_KEY, []);
    try {
      const colRef = collection(db, 'institutions', this.tenantId, 'notices');
      let q = query(colRef, orderBy('publishDate', 'desc'));
      if (statusFilter === 'published') {
        q = query(colRef, where('status', '==', 'published'), orderBy('publishDate', 'desc'));
      }
      const snap = await getDocs(q);
      if (!snap.empty) {
        const list = snap.docs.map((d) => d.data() as NoticeItem);
        setLocalItem(NOTICES_STORAGE_KEY, list);
        return list;
      }
    } catch {
      // Fallback
    }
    if (statusFilter === 'published') {
      return fallback.filter((n) => n.status === 'published');
    }
    return fallback;
  }

  public static async getNoticeBySlug(slug: string): Promise<NoticeItem | null> {
    const notices = await this.getNotices('all');
    return notices.find((n) => n.slug === slug) || null;
  }

  public static async saveNotice(notice: NoticeItem, userId: string = 'admin'): Promise<NoticeItem> {
    const list = await this.getNotices('all');
    const existingIndex = list.findIndex((n) => n.id === notice.id);
    let updatedList: NoticeItem[];

    if (existingIndex >= 0) {
      updatedList = list.map((n) => (n.id === notice.id ? { ...notice, updatedAt: new Date().toISOString(), updatedBy: userId } : n));
    } else {
      updatedList = [notice, ...list];
    }

    setLocalItem(NOTICES_STORAGE_KEY, updatedList);

    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'notices', notice.id);
      await setDoc(docRef, notice, { merge: true });
    } catch {
      // Local fallback
    }

    await this.logAudit({
      actorUserId: userId,
      actorEmail: 'admin@eduweb.gov.bd',
      action: existingIndex >= 0 ? 'update' : 'create',
      targetResource: `notices/${notice.id}`,
      details: `${existingIndex >= 0 ? 'Updated' : 'Created'} Notice: ${notice.titleBangla}`,
    });

    return notice;
  }

  public static async deleteNotice(id: string, userId: string = 'admin'): Promise<boolean> {
    const list = await this.getNotices('all');
    const updated = list.filter((n) => n.id !== id);
    setLocalItem(NOTICES_STORAGE_KEY, updated);
    return true;
  }

  // --- TEACHERS ---
  public static async getTeachers(): Promise<TeacherProfile[]> {
    const fallback = getLocalItem<TeacherProfile[]>(TEACHERS_STORAGE_KEY, []);
    return fallback.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  public static async saveTeacher(teacher: TeacherProfile): Promise<TeacherProfile> {
    const list = await this.getTeachers();
    const idx = list.findIndex((t) => t.id === teacher.id);
    const updated = idx >= 0 ? list.map((t) => (t.id === teacher.id ? teacher : t)) : [...list, teacher];
    setLocalItem(TEACHERS_STORAGE_KEY, updated);
    return teacher;
  }

  // --- STAFF ---
  public static async getStaff(): Promise<StaffProfile[]> {
    return getLocalItem<StaffProfile[]>(STAFF_STORAGE_KEY, []);
  }

  public static async saveStaff(staff: StaffProfile): Promise<StaffProfile> {
    const list = await this.getStaff();
    const idx = list.findIndex((s) => s.id === staff.id);
    const updated = idx >= 0 ? list.map((s) => (s.id === staff.id ? staff : s)) : [...list, staff];
    setLocalItem(STAFF_STORAGE_KEY, updated);
    return staff;
  }

  // --- DYNAMIC PAGES ---
  public static async getPages(): Promise<DynamicPage[]> {
    const fallback = getLocalItem<DynamicPage[]>(PAGES_STORAGE_KEY, DEFAULT_DYNAMIC_PAGES);
    try {
      const colRef = collection(db, 'institutions', this.tenantId, 'pages');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as DynamicPage));
        setLocalItem(PAGES_STORAGE_KEY, list);
        return list;
      }
    } catch (e) {
      console.warn('Failed to fetch pages from Firestore, using cached fallback', e);
    }
    return fallback;
  }

  public static async getDynamicPages(): Promise<DynamicPage[]> {
    return this.getPages();
  }

  public static async getPageBySlug(slug: string): Promise<DynamicPage | null> {
    const normalized = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    const pages = await this.getPages();
    return (
      pages.find((p) => p.slug?.trim().toLowerCase().replace(/^\/+|\/+$/g, '') === normalized) ||
      DEFAULT_DYNAMIC_PAGES.find((p) => p.slug?.trim().toLowerCase() === normalized) ||
      null
    );
  }

  public static async savePage(page: DynamicPage, userId: string = 'admin'): Promise<DynamicPage> {
    const list = await this.getPages();
    const idx = list.findIndex((p) => p.id === page.id);
    const updatedPage: DynamicPage = {
      ...page,
      updatedAt: new Date().toISOString(),
      updatedBy: userId,
    };
    const updated = idx >= 0 ? list.map((p) => (p.id === page.id ? updatedPage : p)) : [...list, updatedPage];
    setLocalItem(PAGES_STORAGE_KEY, updated);

    try {
      const docRef = doc(db, 'institutions', this.tenantId, 'pages', page.id);
      await setDoc(docRef, updatedPage, { merge: true });
    } catch (e) {
      console.warn('Failed to save page to Firestore, cached locally', e);
    }

    await this.logAudit({
      actorUserId: userId,
      actorEmail: 'admin@eduweb.gov.bd',
      action: idx >= 0 ? 'page_update' : 'page_create',
      targetResource: `pages/${page.id}`,
      details: `Saved dynamic page "${page.titleEnglish || page.titleBangla}"`,
    });

    return updatedPage;
  }

  public static async saveDynamicPage(page: DynamicPage, userId: string = 'admin'): Promise<DynamicPage> {
    return this.savePage(page, userId);
  }

  public static async deletePage(id: string, userId: string = 'admin'): Promise<void> {
    const list = await this.getPages();
    setLocalItem(PAGES_STORAGE_KEY, list.filter((p) => p.id !== id));

    try {
      const { deleteDoc } = await import('firebase/firestore');
      const docRef = doc(db, 'institutions', this.tenantId, 'pages', id);
      await deleteDoc(docRef);
    } catch (e) {
      console.warn('Failed to delete page in Firestore', e);
    }

    await this.logAudit({
      actorUserId: userId,
      actorEmail: 'admin@eduweb.gov.bd',
      action: 'page_delete',
      targetResource: `pages/${id}`,
      details: `Deleted dynamic page ID ${id}`,
    });
  }

  public static async deleteDynamicPage(id: string, userId: string = 'admin'): Promise<void> {
    return this.deletePage(id, userId);
  }

  // --- DOWNLOADS ---
  public static async getDownloads(): Promise<DownloadDocument[]> {
    return getLocalItem<DownloadDocument[]>(DOWNLOADS_STORAGE_KEY, []);
  }

  public static async saveDownload(docItem: DownloadDocument): Promise<DownloadDocument> {
    const list = await this.getDownloads();
    const idx = list.findIndex((d) => d.id === docItem.id);
    const updated = idx >= 0 ? list.map((d) => (d.id === docItem.id ? docItem : d)) : [docItem, ...list];
    setLocalItem(DOWNLOADS_STORAGE_KEY, updated);
    return docItem;
  }

  // --- GALLERY ---
  public static async getGalleryAlbums(): Promise<GalleryAlbum[]> {
    return getLocalItem<GalleryAlbum[]>(GALLERY_STORAGE_KEY, []);
  }

  public static async saveGalleryAlbum(album: GalleryAlbum): Promise<GalleryAlbum> {
    const list = await this.getGalleryAlbums();
    const idx = list.findIndex((a) => a.id === album.id);
    const updated = idx >= 0 ? list.map((a) => (a.id === album.id ? album : a)) : [album, ...list];
    setLocalItem(GALLERY_STORAGE_KEY, updated);
    return album;
  }

  // --- EVENTS ---
  public static async getEvents(): Promise<InstitutionEvent[]> {
    return getLocalItem<InstitutionEvent[]>(EVENTS_STORAGE_KEY, []);
  }

  public static async saveEvent(event: InstitutionEvent): Promise<InstitutionEvent> {
    const list = await this.getEvents();
    const idx = list.findIndex((e) => e.id === event.id);
    const updated = idx >= 0 ? list.map((e) => (e.id === event.id ? event : e)) : [event, ...list];
    setLocalItem(EVENTS_STORAGE_KEY, updated);
    return event;
  }

  // --- IMPORTANT LINKS ---
  public static async getImportantLinks(): Promise<ImportantLink[]> {
    return getLocalItem<ImportantLink[]>(LINKS_STORAGE_KEY, [
      { id: 'link-1', tenantId: 'INST-DEMO', titleBangla: 'শিক্ষা মন্ত্রণালয়', titleEnglish: 'Ministry of Education', url: 'https://moedu.gov.bd', category: 'Ministry', displayOrder: 1, status: 'active' },
      { id: 'link-2', tenantId: 'INST-DEMO', titleBangla: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', titleEnglish: 'DSHE', url: 'https://dshe.gov.bd', category: 'Directorate', displayOrder: 2, status: 'active' },
      { id: 'link-3', tenantId: 'INST-DEMO', titleBangla: 'ঢাকা মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড', titleEnglish: 'Dhaka Education Board', url: 'https://dhakaeducationboard.gov.bd', category: 'Board', displayOrder: 3, status: 'active' },
      { id: 'link-4', tenantId: 'INST-DEMO', titleBangla: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)', titleEnglish: 'NCTB', url: 'https://nctb.gov.bd', category: 'Resource', displayOrder: 4, status: 'active' },
      { id: 'link-5', tenantId: 'INST-DEMO', titleBangla: 'শিক্ষা ব্যবস্থাপনা তথ্য ব্যবস্থা (EMIS)', titleEnglish: 'EMIS Portal', url: 'https://emis.gov.bd', category: 'Official', displayOrder: 5, status: 'active' },
    ]);
  }

  public static async saveImportantLink(link: ImportantLink): Promise<ImportantLink> {
    const list = await this.getImportantLinks();
    const idx = list.findIndex((l) => l.id === link.id);
    const updated = idx >= 0 ? list.map((l) => (l.id === link.id ? link : l)) : [...list, link];
    setLocalItem(LINKS_STORAGE_KEY, updated);
    return link;
  }

  public static async deleteImportantLink(id: string): Promise<void> {
    const list = await this.getImportantLinks();
    setLocalItem(LINKS_STORAGE_KEY, list.filter((l) => l.id !== id));
  }

  // --- AUDIT LOGGING ---
  public static async logAudit(log: Omit<AuditLog, 'id' | 'tenantId' | 'timestamp'>): Promise<void> {
    const currentLogs = getLocalItem<AuditLog[]>(AUDIT_STORAGE_KEY, []);
    const newLog: AuditLog = {
      ...log,
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      tenantId: this.tenantId,
      timestamp: new Date().toISOString(),
    };
    const updated = [newLog, ...currentLogs.slice(0, 100)];
    setLocalItem(AUDIT_STORAGE_KEY, updated);
  }

  public static async getAuditLogs(): Promise<AuditLog[]> {
    return getLocalItem<AuditLog[]>(AUDIT_STORAGE_KEY, []);
  }
}
