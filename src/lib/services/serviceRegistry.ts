/**
 * SoftDows EduWeb - Database & Storage Service Registry
 * 
 * Uses Firebase as the sole backend provider for the Vercel architecture.
 */

import { IInstitutionService, IAuthAdapter } from './serviceInterfaces';
import { firebaseInstitutionAdapter } from './firebaseInstitutionAdapter';
import {
  loginWithEmailAndPassword as fbLogin,
  logoutUser as fbLogout,
  registerNewUser as fbRegister,
  getUserProfile as fbGetUserProfile,
  saveUserProfile as fbSaveUserProfile,
  subscribeToAuthState as fbSubscribeAuth,
} from '../auth/authService';

export type BackendProvider = 'firebase';

export function getActiveBackendProvider(): BackendProvider {
  return 'firebase';
}

export function setActiveBackendProvider(provider: BackendProvider): void {
  // No-op for singular provider
}

/**
 * Institution & Content Management Service
 */
export const InstitutionService: IInstitutionService = {
  getSettings: (tenantId) => firebaseInstitutionAdapter.getSettings(tenantId),
  updateSettings: (settings, tenantId) => firebaseInstitutionAdapter.updateSettings(settings, tenantId),
  getMenus: (tenantId) => firebaseInstitutionAdapter.getMenus(tenantId),
  updateMenus: (menus, tenantId) => firebaseInstitutionAdapter.updateMenus(menus, tenantId),
  getHomepageLayout: (tenantId) => firebaseInstitutionAdapter.getHomepageLayout(tenantId),
  updateHomepageLayout: (layout, tenantId) => firebaseInstitutionAdapter.updateHomepageLayout(layout, tenantId),
  getNotices: (tenantId) => firebaseInstitutionAdapter.getNotices(tenantId),
  getNoticeBySlug: (slug, tenantId) => firebaseInstitutionAdapter.getNoticeBySlug(slug, tenantId),
  saveNotice: (notice, tenantId) => firebaseInstitutionAdapter.saveNotice(notice, tenantId),
  deleteNotice: (id, tenantId) => firebaseInstitutionAdapter.deleteNotice(id, tenantId),
  getTeachers: (tenantId) => firebaseInstitutionAdapter.getTeachers(tenantId),
  saveTeacher: (teacher, tenantId) => firebaseInstitutionAdapter.saveTeacher(teacher, tenantId),
  deleteTeacher: (id, tenantId) => firebaseInstitutionAdapter.deleteTeacher(id, tenantId),
  getStaff: (tenantId) => firebaseInstitutionAdapter.getStaff(tenantId),
  saveStaff: (staff, tenantId) => firebaseInstitutionAdapter.saveStaff(staff, tenantId),
  deleteStaff: (id, tenantId) => firebaseInstitutionAdapter.deleteStaff(id, tenantId),
  getGalleryAlbums: (tenantId) => firebaseInstitutionAdapter.getGalleryAlbums(tenantId),
  saveGalleryAlbum: (album, tenantId) => firebaseInstitutionAdapter.saveGalleryAlbum(album, tenantId),
  deleteGalleryAlbum: (id, tenantId) => firebaseInstitutionAdapter.deleteGalleryAlbum(id, tenantId),
  getDownloads: (tenantId) => firebaseInstitutionAdapter.getDownloads(tenantId),
  saveDownload: (doc, tenantId) => firebaseInstitutionAdapter.saveDownload(doc, tenantId),
  deleteDownload: (id, tenantId) => firebaseInstitutionAdapter.deleteDownload(id, tenantId),
  getEvents: (tenantId) => firebaseInstitutionAdapter.getEvents(tenantId),
  saveEvent: (event, tenantId) => firebaseInstitutionAdapter.saveEvent(event, tenantId),
  deleteEvent: (id, tenantId) => firebaseInstitutionAdapter.deleteEvent(id, tenantId),
  getDynamicPages: (tenantId) => firebaseInstitutionAdapter.getDynamicPages(tenantId),
  getPageBySlug: (slug, tenantId) => firebaseInstitutionAdapter.getPageBySlug(slug, tenantId),
  saveDynamicPage: (page, tenantId) => firebaseInstitutionAdapter.saveDynamicPage(page, tenantId),
  deleteDynamicPage: (id, tenantId) => firebaseInstitutionAdapter.deleteDynamicPage(id, tenantId),
  getImportantLinks: (tenantId) => firebaseInstitutionAdapter.getImportantLinks(tenantId),
  saveImportantLinks: (links, tenantId) => firebaseInstitutionAdapter.saveImportantLinks(links, tenantId),
  getStudentStatistics: (tenantId) => firebaseInstitutionAdapter.getStudentStatistics(tenantId),
  saveStudentStatistics: (stats, tenantId) => firebaseInstitutionAdapter.saveStudentStatistics(stats, tenantId),
  getAcademicHolidays: (tenantId) => firebaseInstitutionAdapter.getAcademicHolidays(tenantId),
  saveAcademicHolidays: (holidays, tenantId) => firebaseInstitutionAdapter.saveAcademicHolidays(holidays, tenantId),
  getMediaAssets: (tenantId) => firebaseInstitutionAdapter.getMediaAssets(tenantId),
  saveMediaAsset: (asset, tenantId) => firebaseInstitutionAdapter.saveMediaAsset(asset, tenantId),
  deleteMediaAsset: (id, tenantId) => firebaseInstitutionAdapter.deleteMediaAsset(id, tenantId),
  getAuditLogs: (limitCount, tenantId) => firebaseInstitutionAdapter.getAuditLogs(limitCount, tenantId),
  recordAuditLog: (log, tenantId) => firebaseInstitutionAdapter.recordAuditLog(log, tenantId),
};

/**
 * Authentication Adapter
 */
export const AuthAdapter: IAuthAdapter = {
  loginWithEmailAndPassword: (email, password, roleOverride) => fbLogin(email, password, roleOverride),
  logoutUser: (currentUser) => fbLogout(currentUser),
  registerNewUser: (email, password, displayName, role, institutionId) => fbRegister(email, password, displayName, role, institutionId),
  getUserProfile: (userId) => fbGetUserProfile(userId),
  saveUserProfile: (userId, data) => fbSaveUserProfile(userId, data),
  subscribeToAuthState: (callback) => fbSubscribeAuth(callback),
};
