/**
 * SoftDows EduWeb - Database & Storage Service Interface Definitions
 * 
 * Formal interfaces decoupled from any specific database backend (Firebase/Supabase),
 * ensuring zero direct DB coupling in React UI components.
 */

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
  UserAccount,
  UserRole,
} from '@/src/types';

export interface IInstitutionService {
  getSettings(tenantId?: string): Promise<InstitutionSettings>;
  updateSettings(settings: Partial<InstitutionSettings>, tenantId?: string): Promise<InstitutionSettings>;
  
  getMenus(tenantId?: string): Promise<MenuItem[]>;
  updateMenus(menus: MenuItem[], tenantId?: string): Promise<MenuItem[]>;
  
  getHomepageLayout(tenantId?: string): Promise<HomepageLayout>;
  updateHomepageLayout(layout: HomepageLayout, tenantId?: string): Promise<HomepageLayout>;
  
  getNotices(tenantId?: string): Promise<NoticeItem[]>;
  getNoticeBySlug(slug: string, tenantId?: string): Promise<NoticeItem | null>;
  saveNotice(notice: NoticeItem, tenantId?: string): Promise<NoticeItem>;
  deleteNotice(id: string, tenantId?: string): Promise<void>;
  
  getTeachers(tenantId?: string): Promise<TeacherProfile[]>;
  saveTeacher(teacher: TeacherProfile, tenantId?: string): Promise<TeacherProfile>;
  deleteTeacher(id: string, tenantId?: string): Promise<void>;
  
  getStaff(tenantId?: string): Promise<StaffProfile[]>;
  saveStaff(staff: StaffProfile, tenantId?: string): Promise<StaffProfile>;
  deleteStaff(id: string, tenantId?: string): Promise<void>;
  
  getGalleryAlbums(tenantId?: string): Promise<GalleryAlbum[]>;
  saveGalleryAlbum(album: GalleryAlbum, tenantId?: string): Promise<GalleryAlbum>;
  deleteGalleryAlbum(id: string, tenantId?: string): Promise<void>;
  
  getDownloads(tenantId?: string): Promise<DownloadDocument[]>;
  saveDownload(doc: DownloadDocument, tenantId?: string): Promise<DownloadDocument>;
  deleteDownload(id: string, tenantId?: string): Promise<void>;
  
  getEvents(tenantId?: string): Promise<InstitutionEvent[]>;
  saveEvent(event: InstitutionEvent, tenantId?: string): Promise<InstitutionEvent>;
  deleteEvent(id: string, tenantId?: string): Promise<void>;
  
  getDynamicPages(tenantId?: string): Promise<DynamicPage[]>;
  getPageBySlug(slug: string, tenantId?: string): Promise<DynamicPage | null>;
  saveDynamicPage(page: DynamicPage, tenantId?: string): Promise<DynamicPage>;
  deleteDynamicPage(id: string, tenantId?: string): Promise<void>;
  
  getImportantLinks(tenantId?: string): Promise<ImportantLink[]>;
  saveImportantLinks(links: ImportantLink[], tenantId?: string): Promise<ImportantLink[]>;
  
  getStudentStatistics(tenantId?: string): Promise<StudentStatisticsItem[]>;
  saveStudentStatistics(stats: StudentStatisticsItem[], tenantId?: string): Promise<StudentStatisticsItem[]>;
  
  getAcademicHolidays(tenantId?: string): Promise<AcademicHolidayItem[]>;
  saveAcademicHolidays(holidays: AcademicHolidayItem[], tenantId?: string): Promise<AcademicHolidayItem[]>;
  
  getMediaAssets(tenantId?: string): Promise<MediaAsset[]>;
  saveMediaAsset(asset: MediaAsset, tenantId?: string): Promise<MediaAsset>;
  deleteMediaAsset(id: string, tenantId?: string): Promise<void>;
  
  getAuditLogs(limitCount?: number, tenantId?: string): Promise<AuditLog[]>;
  recordAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>, tenantId?: string): Promise<void>;
}

export interface IAuthAdapter {
  loginWithEmailAndPassword(email: string, password: string, roleOverride?: UserRole): Promise<UserAccount>;
  logoutUser(currentUser?: UserAccount | null): Promise<void>;
  registerNewUser(email: string, password: string, displayName: string, role?: UserRole, institutionId?: string): Promise<UserAccount>;
  getUserProfile(userId: string): Promise<Partial<UserAccount> | null>;
  saveUserProfile(userId: string, data: Partial<UserAccount>): Promise<void>;
  subscribeToAuthState(callback: (user: UserAccount | null) => void): () => void;
}
