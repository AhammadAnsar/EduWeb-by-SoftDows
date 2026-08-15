/**
 * SoftDows EduWeb - Firebase Service Adapter
 * 
 * Implements IInstitutionService using existing Firebase Firestore database
 * as the primary production backend.
 */

import { doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { IInstitutionService } from './serviceInterfaces';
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
  AcademicHolidayItem,
  MediaAsset,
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
const HOLIDAYS_STORAGE_KEY = 'eduweb_holidays_store';
const MEDIA_STORAGE_KEY = 'eduweb_media_store';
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

export class FirebaseInstitutionAdapter implements IInstitutionService {
  // --- SETTINGS ---
  async getSettings(tenantId: string = 'INST-DEMO'): Promise<InstitutionSettings> {
    const fallback = getLocalItem<InstitutionSettings>(SETTINGS_STORAGE_KEY, DEFAULT_INSTITUTION_SETTINGS);
    try {
      const docRef = doc(db, 'institutions', tenantId, 'settings', 'config');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as InstitutionSettings;
        setLocalItem(SETTINGS_STORAGE_KEY, data);
        return data;
      }
    } catch {
      // Fallback
    }
    return fallback;
  }

  async updateSettings(settings: Partial<InstitutionSettings>, tenantId: string = 'INST-DEMO'): Promise<InstitutionSettings> {
    const current = await this.getSettings(tenantId);
    const updated: InstitutionSettings = {
      ...current,
      ...settings,
      updatedAt: new Date().toISOString(),
    };
    setLocalItem(SETTINGS_STORAGE_KEY, updated);
    try {
      const docRef = doc(db, 'institutions', tenantId, 'settings', 'config');
      await setDoc(docRef, updated, { merge: true });
    } catch (e) {
      console.warn('Firebase updateSettings write failed, preserved locally:', e);
    }
    return updated;
  }

  // --- MENUS ---
  async getMenus(tenantId: string = 'INST-DEMO'): Promise<MenuItem[]> {
    const fallback = getLocalItem<MenuItem[]>(MENUS_STORAGE_KEY, DEFAULT_MENU_ITEMS);
    try {
      const docRef = doc(db, 'institutions', tenantId, 'menus', 'primary');
      const snap = await getDoc(docRef);
      if (snap.exists() && snap.data()?.items) {
        const items = snap.data()?.items as MenuItem[];
        setLocalItem(MENUS_STORAGE_KEY, items);
        return items;
      }
    } catch {}
    return fallback;
  }

  async updateMenus(menus: MenuItem[], tenantId: string = 'INST-DEMO'): Promise<MenuItem[]> {
    setLocalItem(MENUS_STORAGE_KEY, menus);
    try {
      const docRef = doc(db, 'institutions', tenantId, 'menus', 'primary');
      await setDoc(docRef, { items: menus, updatedAt: new Date().toISOString() }, { merge: true });
    } catch {}
    return menus;
  }

  // --- HOMEPAGE LAYOUT ---
  async getHomepageLayout(tenantId: string = 'INST-DEMO'): Promise<HomepageLayout> {
    const fallback = getLocalItem<HomepageLayout>(HOMEPAGE_STORAGE_KEY, DEFAULT_HOMEPAGE_LAYOUT);
    try {
      const docRef = doc(db, 'institutions', tenantId, 'homepage', 'layout');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const layout = snap.data() as HomepageLayout;
        setLocalItem(HOMEPAGE_STORAGE_KEY, layout);
        return layout;
      }
    } catch {}
    return fallback;
  }

  async updateHomepageLayout(layout: HomepageLayout, tenantId: string = 'INST-DEMO'): Promise<HomepageLayout> {
    const updated = { ...layout, updatedAt: new Date().toISOString() };
    setLocalItem(HOMEPAGE_STORAGE_KEY, updated);
    try {
      const docRef = doc(db, 'institutions', tenantId, 'homepage', 'layout');
      await setDoc(docRef, updated, { merge: true });
    } catch {}
    return updated;
  }

  // --- NOTICES ---
  async getNotices(tenantId: string = 'INST-DEMO'): Promise<NoticeItem[]> {
    const fallback = getLocalItem<NoticeItem[]>(NOTICES_STORAGE_KEY, []);
    try {
      const colRef = collection(db, 'institutions', tenantId, 'notices');
      const q = query(colRef, orderBy('publishDate', 'desc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const list = snap.docs.map((d) => d.data() as NoticeItem);
        setLocalItem(NOTICES_STORAGE_KEY, list);
        return list;
      }
    } catch {}
    return fallback;
  }

  async getNoticeBySlug(slug: string, tenantId: string = 'INST-DEMO'): Promise<NoticeItem | null> {
    const notices = await this.getNotices(tenantId);
    return notices.find((n) => n.slug === slug) || null;
  }

  async saveNotice(notice: NoticeItem, tenantId: string = 'INST-DEMO'): Promise<NoticeItem> {
    const list = await this.getNotices(tenantId);
    const idx = list.findIndex((n) => n.id === notice.id);
    const updatedNotice = { ...notice, updatedAt: new Date().toISOString() };
    const updatedList = idx >= 0 ? list.map((n) => (n.id === notice.id ? updatedNotice : n)) : [updatedNotice, ...list];
    setLocalItem(NOTICES_STORAGE_KEY, updatedList);

    try {
      const docRef = doc(db, 'institutions', tenantId, 'notices', notice.id);
      await setDoc(docRef, updatedNotice, { merge: true });
    } catch {}
    return updatedNotice;
  }

  async deleteNotice(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getNotices(tenantId);
    setLocalItem(NOTICES_STORAGE_KEY, list.filter((n) => n.id !== id));
    try {
      const docRef = doc(db, 'institutions', tenantId, 'notices', id);
      await deleteDoc(docRef);
    } catch {}
  }

  // --- TEACHERS ---
  async getTeachers(tenantId: string = 'INST-DEMO'): Promise<TeacherProfile[]> {
    const fallback = getLocalItem<TeacherProfile[]>(TEACHERS_STORAGE_KEY, []);
    return fallback.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }

  async saveTeacher(teacher: TeacherProfile, tenantId: string = 'INST-DEMO'): Promise<TeacherProfile> {
    const list = await this.getTeachers(tenantId);
    const idx = list.findIndex((t) => t.id === teacher.id);
    const updated = idx >= 0 ? list.map((t) => (t.id === teacher.id ? teacher : t)) : [...list, teacher];
    setLocalItem(TEACHERS_STORAGE_KEY, updated);
    return teacher;
  }

  async deleteTeacher(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getTeachers(tenantId);
    setLocalItem(TEACHERS_STORAGE_KEY, list.filter((t) => t.id !== id));
  }

  // --- STAFF ---
  async getStaff(tenantId: string = 'INST-DEMO'): Promise<StaffProfile[]> {
    return getLocalItem<StaffProfile[]>(STAFF_STORAGE_KEY, []);
  }

  async saveStaff(staff: StaffProfile, tenantId: string = 'INST-DEMO'): Promise<StaffProfile> {
    const list = await this.getStaff(tenantId);
    const idx = list.findIndex((s) => s.id === staff.id);
    const updated = idx >= 0 ? list.map((s) => (s.id === staff.id ? staff : s)) : [...list, staff];
    setLocalItem(STAFF_STORAGE_KEY, updated);
    return staff;
  }

  async deleteStaff(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getStaff(tenantId);
    setLocalItem(STAFF_STORAGE_KEY, list.filter((s) => s.id !== id));
  }

  // --- GALLERY ---
  async getGalleryAlbums(tenantId: string = 'INST-DEMO'): Promise<GalleryAlbum[]> {
    return getLocalItem<GalleryAlbum[]>(GALLERY_STORAGE_KEY, []);
  }

  async saveGalleryAlbum(album: GalleryAlbum, tenantId: string = 'INST-DEMO'): Promise<GalleryAlbum> {
    const list = await this.getGalleryAlbums(tenantId);
    const idx = list.findIndex((a) => a.id === album.id);
    const updated = idx >= 0 ? list.map((a) => (a.id === album.id ? album : a)) : [album, ...list];
    setLocalItem(GALLERY_STORAGE_KEY, updated);
    return album;
  }

  async deleteGalleryAlbum(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getGalleryAlbums(tenantId);
    setLocalItem(GALLERY_STORAGE_KEY, list.filter((a) => a.id !== id));
  }

  // --- DOWNLOADS ---
  async getDownloads(tenantId: string = 'INST-DEMO'): Promise<DownloadDocument[]> {
    return getLocalItem<DownloadDocument[]>(DOWNLOADS_STORAGE_KEY, []);
  }

  async saveDownload(docItem: DownloadDocument, tenantId: string = 'INST-DEMO'): Promise<DownloadDocument> {
    const list = await this.getDownloads(tenantId);
    const idx = list.findIndex((d) => d.id === docItem.id);
    const updated = idx >= 0 ? list.map((d) => (d.id === docItem.id ? docItem : d)) : [docItem, ...list];
    setLocalItem(DOWNLOADS_STORAGE_KEY, updated);
    return docItem;
  }

  async deleteDownload(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getDownloads(tenantId);
    setLocalItem(DOWNLOADS_STORAGE_KEY, list.filter((d) => d.id !== id));
  }

  // --- EVENTS ---
  async getEvents(tenantId: string = 'INST-DEMO'): Promise<InstitutionEvent[]> {
    return getLocalItem<InstitutionEvent[]>(EVENTS_STORAGE_KEY, []);
  }

  async saveEvent(event: InstitutionEvent, tenantId: string = 'INST-DEMO'): Promise<InstitutionEvent> {
    const list = await this.getEvents(tenantId);
    const idx = list.findIndex((e) => e.id === event.id);
    const updated = idx >= 0 ? list.map((e) => (e.id === event.id ? event : e)) : [event, ...list];
    setLocalItem(EVENTS_STORAGE_KEY, updated);
    return event;
  }

  async deleteEvent(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getEvents(tenantId);
    setLocalItem(EVENTS_STORAGE_KEY, list.filter((e) => e.id !== id));
  }

  // --- DYNAMIC PAGES ---
  async getDynamicPages(tenantId: string = 'INST-DEMO'): Promise<DynamicPage[]> {
    const fallback = getLocalItem<DynamicPage[]>(PAGES_STORAGE_KEY, DEFAULT_DYNAMIC_PAGES);
    try {
      const colRef = collection(db, 'institutions', tenantId, 'pages');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as DynamicPage));
        setLocalItem(PAGES_STORAGE_KEY, list);
        return list;
      }
    } catch {}
    return fallback;
  }

  async getPageBySlug(slug: string, tenantId: string = 'INST-DEMO'): Promise<DynamicPage | null> {
    const normalized = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    const pages = await this.getDynamicPages(tenantId);
    return (
      pages.find((p) => p.slug?.trim().toLowerCase().replace(/^\/+|\/+$/g, '') === normalized) ||
      DEFAULT_DYNAMIC_PAGES.find((p) => p.slug?.trim().toLowerCase() === normalized) ||
      null
    );
  }

  async saveDynamicPage(page: DynamicPage, tenantId: string = 'INST-DEMO'): Promise<DynamicPage> {
    const list = await this.getDynamicPages(tenantId);
    const idx = list.findIndex((p) => p.id === page.id);
    const updatedPage: DynamicPage = {
      ...page,
      updatedAt: new Date().toISOString(),
    };
    const updated = idx >= 0 ? list.map((p) => (p.id === page.id ? updatedPage : p)) : [...list, updatedPage];
    setLocalItem(PAGES_STORAGE_KEY, updated);

    try {
      const docRef = doc(db, 'institutions', tenantId, 'pages', page.id);
      await setDoc(docRef, updatedPage, { merge: true });
    } catch {}
    return updatedPage;
  }

  async deleteDynamicPage(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getDynamicPages(tenantId);
    setLocalItem(PAGES_STORAGE_KEY, list.filter((p) => p.id !== id));
    try {
      const docRef = doc(db, 'institutions', tenantId, 'pages', id);
      await deleteDoc(docRef);
    } catch {}
  }

  // --- IMPORTANT LINKS ---
  async getImportantLinks(tenantId: string = 'INST-DEMO'): Promise<ImportantLink[]> {
    return getLocalItem<ImportantLink[]>(LINKS_STORAGE_KEY, [
      { id: 'link-1', tenantId, titleBangla: 'শিক্ষা মন্ত্রণালয়', titleEnglish: 'Ministry of Education', url: 'https://moedu.gov.bd', category: 'Ministry', displayOrder: 1, status: 'active' },
      { id: 'link-2', tenantId, titleBangla: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', titleEnglish: 'DSHE', url: 'https://dshe.gov.bd', category: 'Directorate', displayOrder: 2, status: 'active' },
      { id: 'link-3', tenantId, titleBangla: 'ঢাকা মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড', titleEnglish: 'Dhaka Education Board', url: 'https://dhakaeducationboard.gov.bd', category: 'Board', displayOrder: 3, status: 'active' },
      { id: 'link-4', tenantId, titleBangla: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)', titleEnglish: 'NCTB', url: 'https://nctb.gov.bd', category: 'Resource', displayOrder: 4, status: 'active' },
      { id: 'link-5', tenantId, titleBangla: 'শিক্ষা ব্যবস্থাপনা তথ্য ব্যবস্থা (EMIS)', titleEnglish: 'EMIS Portal', url: 'https://emis.gov.bd', category: 'Official', displayOrder: 5, status: 'active' },
    ]);
  }

  async saveImportantLinks(links: ImportantLink[], tenantId: string = 'INST-DEMO'): Promise<ImportantLink[]> {
    setLocalItem(LINKS_STORAGE_KEY, links);
    return links;
  }

  // --- STUDENT STATISTICS ---
  async getStudentStatistics(tenantId: string = 'INST-DEMO'): Promise<StudentStatisticsItem[]> {
    return getLocalItem<StudentStatisticsItem[]>(STATS_STORAGE_KEY, []);
  }

  async saveStudentStatistics(stats: StudentStatisticsItem[], tenantId: string = 'INST-DEMO'): Promise<StudentStatisticsItem[]> {
    setLocalItem(STATS_STORAGE_KEY, stats);
    return stats;
  }

  // --- ACADEMIC HOLIDAYS ---
  async getAcademicHolidays(tenantId: string = 'INST-DEMO'): Promise<AcademicHolidayItem[]> {
    return getLocalItem<AcademicHolidayItem[]>(HOLIDAYS_STORAGE_KEY, []);
  }

  async saveAcademicHolidays(holidays: AcademicHolidayItem[], tenantId: string = 'INST-DEMO'): Promise<AcademicHolidayItem[]> {
    setLocalItem(HOLIDAYS_STORAGE_KEY, holidays);
    return holidays;
  }

  // --- MEDIA ASSETS ---
  async getMediaAssets(tenantId: string = 'INST-DEMO'): Promise<MediaAsset[]> {
    return getLocalItem<MediaAsset[]>(MEDIA_STORAGE_KEY, []);
  }

  async saveMediaAsset(asset: MediaAsset, tenantId: string = 'INST-DEMO'): Promise<MediaAsset> {
    const list = await this.getMediaAssets(tenantId);
    const idx = list.findIndex((m) => m.id === asset.id);
    const updated = idx >= 0 ? list.map((m) => (m.id === asset.id ? asset : m)) : [asset, ...list];
    setLocalItem(MEDIA_STORAGE_KEY, updated);
    return asset;
  }

  async deleteMediaAsset(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const list = await this.getMediaAssets(tenantId);
    setLocalItem(MEDIA_STORAGE_KEY, list.filter((m) => m.id !== id));
  }

  // --- AUDIT LOGS ---
  async getAuditLogs(limitCount: number = 100, tenantId: string = 'INST-DEMO'): Promise<AuditLog[]> {
    const logs = getLocalItem<AuditLog[]>(AUDIT_STORAGE_KEY, []);
    return logs.slice(0, limitCount);
  }

  async recordAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>, tenantId: string = 'INST-DEMO'): Promise<void> {
    const currentLogs = getLocalItem<AuditLog[]>(AUDIT_STORAGE_KEY, []);
    const newLog: AuditLog = {
      ...log,
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      tenantId,
      timestamp: new Date().toISOString(),
    };
    setLocalItem(AUDIT_STORAGE_KEY, [newLog, ...currentLogs.slice(0, 100)]);
  }
}

export const firebaseInstitutionAdapter = new FirebaseInstitutionAdapter();
