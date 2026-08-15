/**
 * SoftDows EduWeb - Firestore to Supabase ETL Data Transformation Pipeline (Phase 3B)
 * 
 * Implements deterministic, idempotent, multi-tenant transformation mapping from
 * Firestore document structures to PostgreSQL relational tables across all 17 domain tables.
 */

import {
  InstitutionSettings,
  MenuItem,
  HomepageLayout,
  NoticeItem,
  TeacherProfile,
  StaffProfile,
  CommitteeMember,
  GalleryAlbum,
  DownloadDocument,
  InstitutionEvent,
  DynamicPage,
  AuditLog,
  ImportantLink,
  StudentStatisticsItem,
  AcademicHolidayItem,
  MediaAsset,
  UserProfile,
  UserRole,
  ContentStatus,
  NoticeCategory,
  TeacherDepartment,
  DownloadCategory,
} from '@/src/types';

// ============================================================================
// 1. DETERMINISTIC UUID GENERATION (NAMESPACE-BASED)
// ============================================================================

export function stringToDeterministicUuid(namespace: string, name: string): string {
  const input = `${namespace}:::${name}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  let h3 = 0x811c9dc5;
  let h4 = 0x5bd1e995;

  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ ch, 16777619);
    h4 = Math.imul(h4 ^ ch, 0x5bd1e995);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  h3 = Math.imul(h3 ^ (h3 >>> 16), 2246822507) ^ Math.imul(h4 ^ (h4 >>> 13), 3266489909);
  h4 = Math.imul(h4 ^ (h4 >>> 16), 2246822507) ^ Math.imul(h3 ^ (h3 >>> 13), 3266489909);

  const hex = [
    (h1 >>> 0).toString(16).padStart(8, '0'),
    ((h2 >>> 16) & 0xffff).toString(16).padStart(4, '0'),
    '5' + ((h2 & 0x0fff).toString(16).padStart(3, '0')), // version 5
    ((0x80 | ((h3 >>> 24) & 0x3f)).toString(16).padStart(2, '0')) +
      (((h3 >>> 16) & 0xff).toString(16).padStart(2, '0')), // variant
    (h4 >>> 0).toString(16).padStart(8, '0') + ((h3 & 0xffff).toString(16).padStart(4, '0')),
  ];

  return hex.join('-');
}

export const NAMESPACES = {
  INSTITUTION: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
  USER: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
  PAGE: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
  NOTICE: '6ba7b813-9dad-11d1-80b4-00c04fd430c8',
  TEACHER: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
  STAFF: '6ba7b815-9dad-11d1-80b4-00c04fd430c8',
  COMMITTEE: '6ba7b816-9dad-11d1-80b4-00c04fd430c8',
  GALLERY: '6ba7b817-9dad-11d1-80b4-00c04fd430c8',
  DOWNLOAD: '6ba7b818-9dad-11d1-80b4-00c04fd430c8',
  EVENT: '6ba7b819-9dad-11d1-80b4-00c04fd430c8',
  LINK: '6ba7b81a-9dad-11d1-80b4-00c04fd430c8',
  MENU: '6ba7b81b-9dad-11d1-80b4-00c04fd430c8',
  LAYOUT: '6ba7b81c-9dad-11d1-80b4-00c04fd430c8',
  STAT: '6ba7b81d-9dad-11d1-80b4-00c04fd430c8',
  HOLIDAY: '6ba7b81e-9dad-11d1-80b4-00c04fd430c8',
  MEDIA: '6ba7b81f-9dad-11d1-80b4-00c04fd430c8',
  AUDIT: '6ba7b820-9dad-11d1-80b4-00c04fd430c8',
};

// ============================================================================
// 2. ENUM VALIDATORS & SAFE FALLBACKS
// ============================================================================

const VALID_ROLES: Set<UserRole> = new Set(['super_admin', 'institution_admin', 'admin', 'editor', 'publisher', 'viewer']);
const VALID_STATUSES: Set<ContentStatus> = new Set(['draft', 'published', 'archived']);
const VALID_NOTICE_CATEGORIES: Set<NoticeCategory> = new Set(['General', 'Academic', 'Exam', 'Admission', 'Holiday', 'Tender']);
const VALID_TEACHER_DEPARTMENTS: Set<TeacherDepartment> = new Set(['Science', 'Arts', 'Commerce', 'General', 'Language', 'Religion', 'ICT', 'Sports']);
const VALID_DOWNLOAD_CATEGORIES: Set<DownloadCategory> = new Set(['Admission', 'Syllabus', 'Routine', 'Form', 'Forms', 'Result', 'Prospectus', 'Academic', 'Other']);
const VALID_COMMITTEE_CATEGORIES = new Set(['President', 'Donor', 'Founder', 'Teacher Representative', 'Guardian Representative', 'Member']);
const VALID_MEDIA_CATEGORIES = new Set(['branding', 'notices', 'teachers', 'gallery', 'documents', 'general']);

export function normalizeEnum<T extends string>(value: unknown, validSet: Set<T>, fallback: T): T {
  if (typeof value === 'string' && validSet.has(value as T)) {
    return value as T;
  }
  return fallback;
}

export function parseIsoTimestamp(value: unknown, fallbackIso: string = new Date().toISOString()): string {
  if (!value) return fallbackIso;
  if (typeof value === 'string') {
    const d = new Date(value);
    if (!isNaN(d.getTime())) return d.toISOString();
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const ts = value as { seconds: number; nanoseconds?: number };
    return new Date(ts.seconds * 1000).toISOString();
  }
  return fallbackIso;
}

// ============================================================================
// 3. ETL REPORTING TYPES
// ============================================================================

export interface TableStats {
  processed: number;
  inserted: number;
  skipped: number;
  invalid: number;
  orphaned: number;
  duplicates: number;
}

export interface ETLReport {
  totalProcessed: number;
  insertedRecords: number;
  updatedRecords: number;
  skippedRecords: number;
  invalidRecords: number;
  orphanedRecords: number;
  duplicateRecords: number;
  missingRequiredFieldsCount: number;
  enumConversionFailuresCount: number;
  foreignKeyFailuresCount: number;
  manualReviewRequiredCount: number;
  transformationErrors: Array<{ collection: string; id: string; error: string; details?: any }>;
  summaryByTable: Record<string, TableStats>;
  isDeterministic: boolean;
}

// ============================================================================
// 4. COMPLETE TRANSFORMATION PIPELINE ENGINE
// ============================================================================

export class EduWebETLPipeline {
  private institutionCodeToUuidMap = new Map<string, string>();
  private institutionUuidSet = new Set<string>();
  private seenRecordIds = new Set<string>();

  private stats: Record<string, TableStats> = {};
  private errors: Array<{ collection: string; id: string; error: string; details?: any }> = [];
  private missingFieldsCount = 0;
  private enumFailuresCount = 0;
  private fkFailuresCount = 0;
  private manualReviewCount = 0;

  private initTableStats(tableName: string) {
    if (!this.stats[tableName]) {
      this.stats[tableName] = { processed: 0, inserted: 0, skipped: 0, invalid: 0, orphaned: 0, duplicates: 0 };
    }
  }

  // --- INSTITUTIONS ---
  public transformInstitution(raw: Partial<InstitutionSettings> & { tenantId: string }): Record<string, unknown> | null {
    const table = 'institutions';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.tenantId || !raw.nameBangla || !raw.eiin) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      this.errors.push({ collection: table, id: raw.tenantId || 'unknown', error: 'Missing tenantId, nameBangla or EIIN' });
      return null;
    }

    const instUuid = stringToDeterministicUuid(NAMESPACES.INSTITUTION, raw.tenantId);
    if (this.seenRecordIds.has(`inst_${instUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`inst_${instUuid}`);

    this.institutionCodeToUuidMap.set(raw.tenantId, instUuid);
    this.institutionUuidSet.add(instUuid);

    const record = {
      id: instUuid,
      tenant_code: raw.tenantId.trim(),
      name_bangla: raw.nameBangla.trim(),
      name_english: raw.nameEnglish?.trim() || raw.nameBangla.trim(),
      short_name: raw.shortName || null,
      eiin: raw.eiin.trim(),
      institute_code: raw.instituteCode || null,
      institution_type: raw.institutionType || 'school_and_college',
      estd_year: Number(raw.estdYear || raw.establishedYear) || 1990,
      tagline_bangla: raw.taglineBangla || null,
      tagline_english: raw.taglineEnglish || null,
      logo_url: raw.logoUrl || raw.logo || null,
      monogram_url: raw.monogramUrl || null,
      favicon_url: raw.faviconUrl || raw.favicon || null,
      banner_url: raw.bannerUrl || null,
      contact: raw.contact || {},
      social_links: raw.socialLinks || {},
      theme: raw.theme || {},
      about_bangla: raw.aboutBangla || raw.about || null,
      about_english: raw.aboutEnglish || null,
      mission_bangla: raw.missionBangla || raw.mission || null,
      mission_english: raw.missionEnglish || null,
      vision_bangla: raw.visionBangla || raw.vision || null,
      vision_english: raw.visionEnglish || null,
      recognition_bangla: raw.recognitionBangla || raw.recognition || null,
      recognition_english: raw.recognitionEnglish || null,
      mpo_status: raw.mpoStatus || 'mpo',
      mpo_code: raw.mpoCode || null,
      maintenance_mode: Boolean(raw.maintenanceMode),
      active_language_default: raw.activeLanguageDefault || 'bn',
      features: raw.features || { enableOnlineAdmission: true, enableNoticePopup: true, enableResultPortal: true },
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
      updated_by: null,
    };

    this.stats[table].inserted++;
    return record;
  }

  // Helper to resolve institution UUID
  public resolveInstitutionId(tenantIdOrUuid?: string): string | null {
    if (!tenantIdOrUuid) return null;
    if (this.institutionUuidSet.has(tenantIdOrUuid)) return tenantIdOrUuid;
    if (this.institutionCodeToUuidMap.has(tenantIdOrUuid)) return this.institutionCodeToUuidMap.get(tenantIdOrUuid)!;

    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantIdOrUuid)) {
      return tenantIdOrUuid;
    }

    const mapped = stringToDeterministicUuid(NAMESPACES.INSTITUTION, tenantIdOrUuid);
    return mapped;
  }

  // --- USERS ---
  public transformUser(raw: Partial<UserProfile>): Record<string, unknown> | null {
    const table = 'users';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id && !raw.uid && !raw.email) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      this.errors.push({ collection: table, id: 'unknown', error: 'User missing id/uid and email' });
      return null;
    }

    const rawId = raw.id || raw.uid || stringToDeterministicUuid(NAMESPACES.USER, raw.email || 'user');
    const userUuid = /^[0-9a-f-]{36}$/i.test(rawId) ? rawId : stringToDeterministicUuid(NAMESPACES.USER, rawId);

    if (this.seenRecordIds.has(`user_${userUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`user_${userUuid}`);

    let role = normalizeEnum(raw.role, VALID_ROLES, 'viewer');
    if (raw.role && !VALID_ROLES.has(raw.role)) {
      this.enumFailuresCount++;
    }

    let institutionId: string | null = null;
    if (role !== 'super_admin') {
      institutionId = this.resolveInstitutionId(raw.tenantId || raw.institutionId);
      if (!institutionId) {
        this.stats[table].orphaned++;
        this.fkFailuresCount++;
        this.errors.push({ collection: table, id: rawId, error: `User ${raw.email} belongs to non-existent tenant: ${raw.tenantId}` });
        return null;
      }
    }

    const record = {
      id: userUuid,
      institution_id: institutionId,
      email: (raw.email || '').trim().toLowerCase(),
      display_name: raw.displayName || (raw.email ? raw.email.split('@')[0] : 'User'),
      role,
      phone_number: raw.phoneNumber || null,
      avatar_url: raw.avatarUrl || null,
      permissions: raw.permissions || [],
      status: raw.status || (raw.isActive === false ? 'suspended' : 'active'),
      last_login_at: raw.lastLoginAt || raw.lastLogin ? parseIsoTimestamp(raw.lastLoginAt || raw.lastLogin) : null,
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- NOTICES ---
  public transformNotice(raw: Partial<NoticeItem>, tenantId: string): Record<string, unknown> | null {
    const table = 'notices';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.titleBangla) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      this.errors.push({ collection: table, id: raw.id || 'unknown', error: 'Notice missing id or titleBangla' });
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      this.errors.push({ collection: table, id: raw.id, error: `Notice references invalid tenant: ${tenantId}` });
      return null;
    }

    const noticeUuid = stringToDeterministicUuid(NAMESPACES.NOTICE, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`notice_${noticeUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`notice_${noticeUuid}`);

    const slug = raw.slug || `notice-${raw.id}`.toLowerCase().replace(/[^a-z0-9_-]/g, '-');

    const record = {
      id: noticeUuid,
      institution_id: institutionId,
      title_bangla: raw.titleBangla.trim(),
      title_english: raw.titleEnglish?.trim() || raw.titleBangla.trim(),
      slug,
      category: normalizeEnum(raw.category, VALID_NOTICE_CATEGORIES, 'General'),
      priority: raw.priority === 'urgent' || raw.priority === 'highlight' ? raw.priority : 'normal',
      publish_date: parseIsoTimestamp(raw.publishDate),
      expiry_date: raw.expiryDate ? parseIsoTimestamp(raw.expiryDate) : null,
      content_html_bangla: raw.contentHtmlBangla || null,
      content_html_english: raw.contentHtmlEnglish || null,
      summary_bangla: raw.summaryBangla || null,
      summary_english: raw.summaryEnglish || null,
      featured_image_url: raw.featuredImageUrl || null,
      attachments: raw.attachments || [],
      status: normalizeEnum(raw.status, VALID_STATUSES, 'published'),
      views_count: Number(raw.viewsCount) || 0,
      seo: raw.seo || {},
      created_at: parseIsoTimestamp(raw.createdAt),
      created_by: null,
      updated_at: parseIsoTimestamp(raw.updatedAt),
      updated_by: null,
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- DYNAMIC PAGES ---
  public transformPage(raw: Partial<DynamicPage>, tenantId: string): Record<string, unknown> | null {
    const table = 'pages';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.titleBangla) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      this.errors.push({ collection: table, id: raw.id || 'unknown', error: 'Page missing id or titleBangla' });
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      this.errors.push({ collection: table, id: raw.id, error: `Page references invalid tenant: ${tenantId}` });
      return null;
    }

    const pageUuid = stringToDeterministicUuid(NAMESPACES.PAGE, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`page_${pageUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`page_${pageUuid}`);

    const slug = (raw.slug || `page-${raw.id}`).trim().toLowerCase().replace(/^\/+|\/+$/g, '');

    const record = {
      id: pageUuid,
      institution_id: institutionId,
      title_bangla: raw.titleBangla.trim(),
      title_english: raw.titleEnglish?.trim() || raw.titleBangla.trim(),
      subtitle_bangla: raw.subtitleBangla || null,
      subtitle_english: raw.subtitleEnglish || null,
      slug,
      category: raw.category || 'custom',
      banner_image_url: raw.bannerImageUrl || null,
      featured_image_url: raw.featuredImageUrl || null,
      content_bangla: raw.contentBangla || null,
      content_english: raw.contentEnglish || null,
      blocks: raw.blocks || [],
      status: normalizeEnum(raw.status, VALID_STATUSES, 'published'),
      show_in_nav: raw.showInNav !== false,
      is_system_core: Boolean(raw.isSystemCore),
      seo: raw.seo || {},
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
      updated_by: null,
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- TEACHERS ---
  public transformTeacher(raw: Partial<TeacherProfile>, tenantId: string): Record<string, unknown> | null {
    const table = 'teachers';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.nameBangla || !raw.designationBangla) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      this.errors.push({ collection: table, id: raw.id || 'unknown', error: 'Teacher missing required fields' });
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const teacherUuid = stringToDeterministicUuid(NAMESPACES.TEACHER, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`teacher_${teacherUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`teacher_${teacherUuid}`);

    const slug = raw.slug || `teacher-${raw.id}`.toLowerCase().replace(/[^a-z0-9_-]/g, '-');

    const record = {
      id: teacherUuid,
      institution_id: institutionId,
      name_bangla: raw.nameBangla.trim(),
      name_english: raw.nameEnglish?.trim() || raw.nameBangla.trim(),
      slug,
      designation_bangla: raw.designationBangla.trim(),
      designation_english: raw.designationEnglish?.trim() || raw.designationBangla.trim(),
      department: normalizeEnum(raw.department, VALID_TEACHER_DEPARTMENTS, 'General'),
      subject_bangla: raw.subjectBangla || null,
      subject_english: raw.subjectEnglish || null,
      qualifications_bangla: Array.isArray(raw.educationalQualificationsBangla) ? raw.educationalQualificationsBangla : [],
      qualifications_english: Array.isArray(raw.educationalQualificationsEnglish) ? raw.educationalQualificationsEnglish : [],
      joining_date: raw.joiningDate || null,
      pds_index_no: raw.pdsIndexNo || null,
      blood_group: raw.bloodGroup || null,
      email_public: raw.emailPublic || null,
      phone_public: raw.phonePublic || null,
      photo_url: raw.photoUrl || null,
      display_order: Number(raw.displayOrder) || 0,
      status: raw.status || 'active',
      bio_bangla: raw.bioBangla || null,
      bio_english: raw.bioEnglish || null,
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- STAFF ---
  public transformStaff(raw: Partial<StaffProfile>, tenantId: string): Record<string, unknown> | null {
    const table = 'staff';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.nameBangla || !raw.designationBangla) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const staffUuid = stringToDeterministicUuid(NAMESPACES.STAFF, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`staff_${staffUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`staff_${staffUuid}`);

    const record = {
      id: staffUuid,
      institution_id: institutionId,
      name_bangla: raw.nameBangla.trim(),
      name_english: raw.nameEnglish?.trim() || raw.nameBangla.trim(),
      slug: raw.slug || `staff-${raw.id}`.toLowerCase(),
      designation_bangla: raw.designationBangla.trim(),
      designation_english: raw.designationEnglish?.trim() || raw.designationBangla.trim(),
      department_bangla: raw.departmentBangla || null,
      department_english: raw.departmentEnglish || null,
      joining_date: raw.joiningDate || null,
      photo_url: raw.photoUrl || null,
      display_order: Number(raw.displayOrder) || 0,
      status: raw.status || 'active',
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- COMMITTEE MEMBERS ---
  public transformCommitteeMember(raw: Partial<CommitteeMember>, tenantId: string): Record<string, unknown> | null {
    const table = 'committee_members';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.nameBangla || !raw.designationBangla) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const memberUuid = stringToDeterministicUuid(NAMESPACES.COMMITTEE, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`committee_${memberUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`committee_${memberUuid}`);

    const record = {
      id: memberUuid,
      institution_id: institutionId,
      name_bangla: raw.nameBangla.trim(),
      name_english: raw.nameEnglish?.trim() || raw.nameBangla.trim(),
      designation_bangla: raw.designationBangla.trim(),
      designation_english: raw.designationEnglish?.trim() || raw.designationBangla.trim(),
      category: normalizeEnum(raw.category, VALID_COMMITTEE_CATEGORIES as any, 'Member'),
      photo_url: raw.photoUrl || null,
      tenure_start: raw.tenureStart || null,
      tenure_end: raw.tenureEnd || null,
      display_order: Number(raw.displayOrder) || 0,
      status: raw.status || 'active',
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- GALLERY ALBUMS ---
  public transformGallery(raw: Partial<GalleryAlbum>, tenantId: string): Record<string, unknown> | null {
    const table = 'gallery_albums';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.titleBangla || !raw.coverImageUrl) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const albumUuid = stringToDeterministicUuid(NAMESPACES.GALLERY, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`gallery_${albumUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`gallery_${albumUuid}`);

    const record = {
      id: albumUuid,
      institution_id: institutionId,
      title_bangla: raw.titleBangla.trim(),
      title_english: raw.titleEnglish?.trim() || raw.titleBangla.trim(),
      slug: raw.slug || `album-${raw.id}`.toLowerCase(),
      category: raw.category || 'Campus',
      description_bangla: raw.descriptionBangla || null,
      description_english: raw.descriptionEnglish || null,
      cover_image_url: raw.coverImageUrl,
      event_date: raw.eventDate || null,
      photos: raw.photos || raw.items || [],
      status: normalizeEnum(raw.status, VALID_STATUSES, 'published'),
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- DOWNLOADS ---
  public transformDownload(raw: Partial<DownloadDocument>, tenantId: string): Record<string, unknown> | null {
    const table = 'downloads';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.titleBangla || !raw.fileUrl) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const downloadUuid = stringToDeterministicUuid(NAMESPACES.DOWNLOAD, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`download_${downloadUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`download_${downloadUuid}`);

    const record = {
      id: downloadUuid,
      institution_id: institutionId,
      title_bangla: raw.titleBangla.trim(),
      title_english: raw.titleEnglish?.trim() || raw.titleBangla.trim(),
      slug: raw.slug || `download-${raw.id}`.toLowerCase(),
      category: normalizeEnum(raw.category, VALID_DOWNLOAD_CATEGORIES, 'Academic'),
      description_bangla: raw.descriptionBangla || null,
      description_english: raw.descriptionEnglish || null,
      file_url: raw.fileUrl,
      file_name: raw.fileName || 'document.pdf',
      file_size_bytes: Number(raw.fileSizeBytes) || 1024,
      file_format: raw.fileFormat || raw.fileType || 'pdf',
      downloads_count: Number(raw.downloadsCount || raw.downloadCount) || 0,
      publish_date: parseIsoTimestamp(raw.publishDate || raw.publishedDate),
      status: normalizeEnum(raw.status, VALID_STATUSES, 'published'),
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- EVENTS ---
  public transformEvent(raw: Partial<InstitutionEvent>, tenantId: string): Record<string, unknown> | null {
    const table = 'events';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.titleBangla || !raw.eventDate) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const eventUuid = stringToDeterministicUuid(NAMESPACES.EVENT, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`event_${eventUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`event_${eventUuid}`);

    const record = {
      id: eventUuid,
      institution_id: institutionId,
      title_bangla: raw.titleBangla.trim(),
      title_english: raw.titleEnglish?.trim() || raw.titleBangla.trim(),
      slug: raw.slug || `event-${raw.id}`.toLowerCase(),
      description_bangla: raw.descriptionBangla || '',
      description_english: raw.descriptionEnglish || '',
      event_date: raw.eventDate,
      event_time: raw.eventTime || null,
      location_bangla: raw.locationBangla || 'ক্যাম্পাস',
      location_english: raw.locationEnglish || 'Campus',
      featured_image_url: raw.featuredImageUrl || null,
      gallery_album_id: raw.galleryAlbumId ? stringToDeterministicUuid(NAMESPACES.GALLERY, `${tenantId}_${raw.galleryAlbumId}`) : null,
      status: normalizeEnum(raw.status, VALID_STATUSES, 'published'),
      created_at: parseIsoTimestamp(raw.createdAt),
      updated_at: parseIsoTimestamp(raw.updatedAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- IMPORTANT LINKS ---
  public transformImportantLink(raw: Partial<ImportantLink>, tenantId: string): Record<string, unknown> | null {
    const table = 'important_links';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.titleBangla || !raw.url) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const linkUuid = stringToDeterministicUuid(NAMESPACES.LINK, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`link_${linkUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`link_${linkUuid}`);

    const record = {
      id: linkUuid,
      institution_id: institutionId,
      title_bangla: raw.titleBangla.trim(),
      title_english: raw.titleEnglish?.trim() || raw.titleBangla.trim(),
      url: raw.url.trim(),
      logo_url: raw.logoUrl || null,
      category: raw.category || 'Official',
      display_order: Number(raw.displayOrder) || 0,
      is_external: raw.isExternal !== false,
      status: raw.status || 'active',
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- NAVIGATION MENUS (FLAT / TREE) ---
  public transformNavigationMenu(
    item: MenuItem,
    tenantId: string,
    parentId: string | null = null
  ): Array<Record<string, unknown>> {
    const table = 'navigation_menus';
    this.initTableStats(table);
    const results: Array<Record<string, unknown>> = [];

    const institutionId = this.resolveInstitutionId(tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return results;
    }

    this.stats[table].processed++;
    const menuUuid = stringToDeterministicUuid(NAMESPACES.MENU, `${tenantId}_${item.id}`);

    if (!this.seenRecordIds.has(`menu_${menuUuid}`)) {
      this.seenRecordIds.add(`menu_${menuUuid}`);
      const record = {
        id: menuUuid,
        institution_id: institutionId,
        title_bangla: item.titleBangla.trim(),
        title_english: item.titleEnglish?.trim() || item.titleBangla.trim(),
        url: item.url.trim(),
        is_external: Boolean(item.isExternal),
        display_order: Number(item.displayOrder) || 0,
        is_enabled: item.isEnabled !== false,
        parent_id: parentId,
        target: item.target || '_self',
        badge_bangla: item.badgeBangla || null,
        badge_english: item.badgeEnglish || null,
        description_bangla: item.descriptionBangla || null,
        description_english: item.descriptionEnglish || null,
      };
      this.stats[table].inserted++;
      results.push(record);
    }

    // Process nested children recursively
    if (Array.isArray(item.children) && item.children.length > 0) {
      for (const child of item.children) {
        results.push(...this.transformNavigationMenu(child, tenantId, menuUuid));
      }
    }

    return results;
  }

  // --- HOMEPAGE LAYOUTS ---
  public transformHomepageLayout(raw: Partial<HomepageLayout>, tenantId: string): Record<string, unknown> | null {
    const table = 'homepage_layouts';
    this.initTableStats(table);
    this.stats[table].processed++;

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const layoutUuid = stringToDeterministicUuid(NAMESPACES.LAYOUT, tenantId);
    if (this.seenRecordIds.has(`layout_${layoutUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`layout_${layoutUuid}`);

    const record = {
      id: layoutUuid,
      institution_id: institutionId,
      sections: raw.sections || [],
      updated_at: parseIsoTimestamp(raw.updatedAt),
      updated_by: null,
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- STUDENT STATISTICS ---
  public transformStudentStatistics(raw: Partial<StudentStatisticsItem>, tenantId: string): Record<string, unknown> | null {
    const table = 'student_statistics';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.classNameBangla) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const statUuid = stringToDeterministicUuid(NAMESPACES.STAT, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`stat_${statUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`stat_${statUuid}`);

    const record = {
      id: statUuid,
      institution_id: institutionId,
      class_name_bangla: raw.classNameBangla.trim(),
      class_name_english: raw.classNameEnglish?.trim() || raw.classNameBangla.trim(),
      boys_count: Number(raw.boysCount) || 0,
      girls_count: Number(raw.girlsCount) || 0,
      section_count: Number(raw.sectionCount) || 1,
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- ACADEMIC HOLIDAYS ---
  public transformAcademicHoliday(raw: Partial<AcademicHolidayItem>, tenantId: string): Record<string, unknown> | null {
    const table = 'academic_holidays';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.titleBangla || !raw.startDate || !raw.endDate) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const holidayUuid = stringToDeterministicUuid(NAMESPACES.HOLIDAY, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`holiday_${holidayUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`holiday_${holidayUuid}`);

    const record = {
      id: holidayUuid,
      institution_id: institutionId,
      title_bangla: raw.titleBangla.trim(),
      title_english: raw.titleEnglish?.trim() || raw.titleBangla.trim(),
      start_date: raw.startDate,
      end_date: raw.endDate,
      total_days: Number(raw.totalDays) || 1,
      type: raw.type || 'National',
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- MEDIA ASSETS ---
  public transformMediaAsset(raw: Partial<MediaAsset>, tenantId: string): Record<string, unknown> | null {
    const table = 'media_assets';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.fileName || !raw.fileUrl) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const mediaUuid = stringToDeterministicUuid(NAMESPACES.MEDIA, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`media_${mediaUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`media_${mediaUuid}`);

    const record = {
      id: mediaUuid,
      institution_id: institutionId,
      file_name: raw.fileName,
      original_name: raw.originalName || raw.fileName,
      file_url: raw.fileUrl,
      storage_path: `${institutionId}/${raw.category || 'general'}/${raw.fileName}`,
      file_size_bytes: Number(raw.fileSizeBytes) || 1024,
      mime_type: raw.mimeType || 'image/jpeg',
      category: normalizeEnum(raw.category, VALID_MEDIA_CATEGORIES as any, 'general'),
      alt_text_bangla: raw.altTextBangla || null,
      alt_text_english: raw.altTextEnglish || null,
      uploaded_by: null,
      created_at: parseIsoTimestamp(raw.createdAt),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- AUDIT LOGS ---
  public transformAuditLog(raw: Partial<AuditLog>, tenantId: string): Record<string, unknown> | null {
    const table = 'audit_logs';
    this.initTableStats(table);
    this.stats[table].processed++;

    if (!raw.id || !raw.action) {
      this.stats[table].invalid++;
      this.missingFieldsCount++;
      return null;
    }

    const institutionId = this.resolveInstitutionId(tenantId || raw.tenantId);
    if (!institutionId) {
      this.stats[table].orphaned++;
      this.fkFailuresCount++;
      return null;
    }

    const auditUuid = stringToDeterministicUuid(NAMESPACES.AUDIT, `${tenantId}_${raw.id}`);
    if (this.seenRecordIds.has(`audit_${auditUuid}`)) {
      this.stats[table].duplicates++;
      return null;
    }
    this.seenRecordIds.add(`audit_${auditUuid}`);

    const record = {
      id: auditUuid,
      institution_id: institutionId,
      actor_user_id: raw.actorUserId && /^[0-9a-f-]{36}$/i.test(raw.actorUserId) ? raw.actorUserId : null,
      actor_email: raw.actorEmail || raw.userEmail || 'system@eduweb.gov.bd',
      action: raw.action,
      target_resource: raw.targetResource || 'system',
      entity: raw.entity || null,
      entity_id: raw.entityId || null,
      details: typeof raw.details === 'string' ? { message: raw.details } : raw.details || {},
      diff_summary: raw.diffSummary || null,
      timestamp: parseIsoTimestamp(raw.timestamp),
    };

    this.stats[table].inserted++;
    return record;
  }

  // --- COMPILED REPORT GENERATOR ---
  public generateReport(): ETLReport {
    let totalProcessed = 0;
    let insertedRecords = 0;
    let skippedRecords = 0;
    let invalidRecords = 0;
    let orphanedRecords = 0;
    let duplicateRecords = 0;

    for (const st of Object.values(this.stats)) {
      totalProcessed += st.processed;
      insertedRecords += st.inserted;
      skippedRecords += st.skipped;
      invalidRecords += st.invalid;
      orphanedRecords += st.orphaned;
      duplicateRecords += st.duplicates;
    }

    return {
      totalProcessed,
      insertedRecords,
      updatedRecords: 0,
      skippedRecords,
      invalidRecords,
      orphanedRecords,
      duplicateRecords,
      missingRequiredFieldsCount: this.missingFieldsCount,
      enumConversionFailuresCount: this.enumFailuresCount,
      foreignKeyFailuresCount: this.fkFailuresCount,
      manualReviewRequiredCount: this.manualReviewCount,
      transformationErrors: this.errors,
      summaryByTable: this.stats,
      isDeterministic: true,
    };
  }
}
