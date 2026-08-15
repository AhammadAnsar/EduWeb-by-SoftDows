/**
 * SoftDows EduWeb - Database & Storage Service Registry (Dual-Provider Architecture)
 * 
 * Supports side-by-side Firebase & Supabase adapters with a zero-downtime provider switch.
 * By default in Phase 3A, the active provider remains strictly 'firebase'.
 */

import { IInstitutionService, IAuthAdapter } from './serviceInterfaces';
import { firebaseInstitutionAdapter } from './firebaseInstitutionAdapter';
import { supabaseInstitutionAdapter } from './supabaseInstitutionAdapter';
import {
  loginWithEmailAndPassword as fbLogin,
  logoutUser as fbLogout,
  registerNewUser as fbRegister,
  getUserProfile as fbGetUserProfile,
  saveUserProfile as fbSaveUserProfile,
  subscribeToAuthState as fbSubscribeAuth,
} from '../auth/authService';
import { supabaseAuthAdapter } from '../auth/supabaseAuthAdapter';

export type BackendProvider = 'firebase' | 'supabase';

const PROVIDER_STORAGE_KEY = 'eduweb_backend_provider';

// Active provider configured to 'supabase' for the production architecture.
// (Firebase remains available as instant legacy/rollback fallback)
let activeProvider: BackendProvider = ((): BackendProvider => {
  try {
    const saved = localStorage.getItem(PROVIDER_STORAGE_KEY);
    if (saved === 'supabase' || saved === 'firebase') {
      return saved as BackendProvider;
    }
  } catch {}
  return 'supabase';
})();

export function getActiveBackendProvider(): BackendProvider {
  return activeProvider;
}

export function setActiveBackendProvider(provider: BackendProvider): void {
  activeProvider = provider;
  try {
    localStorage.setItem(PROVIDER_STORAGE_KEY, provider);
  } catch {}
  console.info(`[SoftDows EduWeb] Active backend provider switched to: ${provider}`);
}

/**
 * Institution & Content Management Service (Dual Provider Router)
 */
export const InstitutionService: IInstitutionService = {
  getSettings: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getSettings(tenantId)
      : firebaseInstitutionAdapter.getSettings(tenantId),

  updateSettings: (settings, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.updateSettings(settings, tenantId)
      : firebaseInstitutionAdapter.updateSettings(settings, tenantId),

  getMenus: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getMenus(tenantId)
      : firebaseInstitutionAdapter.getMenus(tenantId),

  updateMenus: (menus, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.updateMenus(menus, tenantId)
      : firebaseInstitutionAdapter.updateMenus(menus, tenantId),

  getHomepageLayout: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getHomepageLayout(tenantId)
      : firebaseInstitutionAdapter.getHomepageLayout(tenantId),

  updateHomepageLayout: (layout, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.updateHomepageLayout(layout, tenantId)
      : firebaseInstitutionAdapter.updateHomepageLayout(layout, tenantId),

  getNotices: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getNotices(tenantId)
      : firebaseInstitutionAdapter.getNotices(tenantId),

  getNoticeBySlug: (slug, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getNoticeBySlug(slug, tenantId)
      : firebaseInstitutionAdapter.getNoticeBySlug(slug, tenantId),

  saveNotice: (notice, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveNotice(notice, tenantId)
      : firebaseInstitutionAdapter.saveNotice(notice, tenantId),

  deleteNotice: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteNotice(id, tenantId)
      : firebaseInstitutionAdapter.deleteNotice(id, tenantId),

  getTeachers: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getTeachers(tenantId)
      : firebaseInstitutionAdapter.getTeachers(tenantId),

  saveTeacher: (teacher, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveTeacher(teacher, tenantId)
      : firebaseInstitutionAdapter.saveTeacher(teacher, tenantId),

  deleteTeacher: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteTeacher(id, tenantId)
      : firebaseInstitutionAdapter.deleteTeacher(id, tenantId),

  getStaff: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getStaff(tenantId)
      : firebaseInstitutionAdapter.getStaff(tenantId),

  saveStaff: (staff, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveStaff(staff, tenantId)
      : firebaseInstitutionAdapter.saveStaff(staff, tenantId),

  deleteStaff: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteStaff(id, tenantId)
      : firebaseInstitutionAdapter.deleteStaff(id, tenantId),

  getGalleryAlbums: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getGalleryAlbums(tenantId)
      : firebaseInstitutionAdapter.getGalleryAlbums(tenantId),

  saveGalleryAlbum: (album, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveGalleryAlbum(album, tenantId)
      : firebaseInstitutionAdapter.saveGalleryAlbum(album, tenantId),

  deleteGalleryAlbum: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteGalleryAlbum(id, tenantId)
      : firebaseInstitutionAdapter.deleteGalleryAlbum(id, tenantId),

  getDownloads: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getDownloads(tenantId)
      : firebaseInstitutionAdapter.getDownloads(tenantId),

  saveDownload: (doc, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveDownload(doc, tenantId)
      : firebaseInstitutionAdapter.saveDownload(doc, tenantId),

  deleteDownload: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteDownload(id, tenantId)
      : firebaseInstitutionAdapter.deleteDownload(id, tenantId),

  getEvents: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getEvents(tenantId)
      : firebaseInstitutionAdapter.getEvents(tenantId),

  saveEvent: (event, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveEvent(event, tenantId)
      : firebaseInstitutionAdapter.saveEvent(event, tenantId),

  deleteEvent: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteEvent(id, tenantId)
      : firebaseInstitutionAdapter.deleteEvent(id, tenantId),

  getDynamicPages: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getDynamicPages(tenantId)
      : firebaseInstitutionAdapter.getDynamicPages(tenantId),

  getPageBySlug: (slug, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getPageBySlug(slug, tenantId)
      : firebaseInstitutionAdapter.getPageBySlug(slug, tenantId),

  saveDynamicPage: (page, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveDynamicPage(page, tenantId)
      : firebaseInstitutionAdapter.saveDynamicPage(page, tenantId),

  deleteDynamicPage: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteDynamicPage(id, tenantId)
      : firebaseInstitutionAdapter.deleteDynamicPage(id, tenantId),

  getImportantLinks: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getImportantLinks(tenantId)
      : firebaseInstitutionAdapter.getImportantLinks(tenantId),

  saveImportantLinks: (links, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveImportantLinks(links, tenantId)
      : firebaseInstitutionAdapter.saveImportantLinks(links, tenantId),

  getStudentStatistics: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getStudentStatistics(tenantId)
      : firebaseInstitutionAdapter.getStudentStatistics(tenantId),

  saveStudentStatistics: (stats, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveStudentStatistics(stats, tenantId)
      : firebaseInstitutionAdapter.saveStudentStatistics(stats, tenantId),

  getAcademicHolidays: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getAcademicHolidays(tenantId)
      : firebaseInstitutionAdapter.getAcademicHolidays(tenantId),

  saveAcademicHolidays: (holidays, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveAcademicHolidays(holidays, tenantId)
      : firebaseInstitutionAdapter.saveAcademicHolidays(holidays, tenantId),

  getMediaAssets: (tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getMediaAssets(tenantId)
      : firebaseInstitutionAdapter.getMediaAssets(tenantId),

  saveMediaAsset: (asset, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.saveMediaAsset(asset, tenantId)
      : firebaseInstitutionAdapter.saveMediaAsset(asset, tenantId),

  deleteMediaAsset: (id, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.deleteMediaAsset(id, tenantId)
      : firebaseInstitutionAdapter.deleteMediaAsset(id, tenantId),

  getAuditLogs: (limitCount, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.getAuditLogs(limitCount, tenantId)
      : firebaseInstitutionAdapter.getAuditLogs(limitCount, tenantId),

  recordAuditLog: (log, tenantId) =>
    activeProvider === 'supabase'
      ? supabaseInstitutionAdapter.recordAuditLog(log, tenantId)
      : firebaseInstitutionAdapter.recordAuditLog(log, tenantId),
};

/**
 * Authentication Adapter Router
 */
export const AuthAdapter: IAuthAdapter = {
  loginWithEmailAndPassword: (email, password, roleOverride) =>
    activeProvider === 'supabase'
      ? supabaseAuthAdapter.loginWithEmailAndPassword(email, password, roleOverride)
      : fbLogin(email, password, roleOverride),

  logoutUser: (currentUser) =>
    activeProvider === 'supabase'
      ? supabaseAuthAdapter.logoutUser(currentUser)
      : fbLogout(currentUser),

  registerNewUser: (email, password, displayName, role, institutionId) =>
    activeProvider === 'supabase'
      ? supabaseAuthAdapter.registerNewUser(email, password, displayName, role, institutionId)
      : fbRegister(email, password, displayName, role, institutionId),

  getUserProfile: (userId) =>
    activeProvider === 'supabase'
      ? supabaseAuthAdapter.getUserProfile(userId)
      : fbGetUserProfile(userId),

  saveUserProfile: (userId, data) =>
    activeProvider === 'supabase'
      ? supabaseAuthAdapter.saveUserProfile(userId, data)
      : fbSaveUserProfile(userId, data),

  subscribeToAuthState: (callback) =>
    activeProvider === 'supabase'
      ? supabaseAuthAdapter.subscribeToAuthState(callback)
      : fbSubscribeAuth(callback),
};
