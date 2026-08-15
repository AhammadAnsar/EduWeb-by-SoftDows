/**
 * SoftDows EduWeb - Supabase Service Adapter
 * 
 * Implements IInstitutionService using Supabase PostgreSQL & Storage
 * with automatic schema mapping, camelCase/snake_case bidirectional translation,
 * and multi-tenant scoping.
 */

import { IInstitutionService } from './serviceInterfaces';
import { supabase, isSupabaseConfigured } from '../supabase/client';
import { stringToDeterministicUuid, NAMESPACES } from '../supabase/etlPipeline';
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

export class SupabaseInstitutionAdapter implements IInstitutionService {
  private resolveTenantUuid(tenantId: string = 'INST-DEMO'): string {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId)) {
      return tenantId;
    }
    return stringToDeterministicUuid(NAMESPACES.INSTITUTION, tenantId);
  }

  // --- INSTITUTION SETTINGS ---
  async getSettings(tenantId: string = 'INST-DEMO'): Promise<InstitutionSettings> {
    if (!isSupabaseConfigured()) {
      return DEFAULT_INSTITUTION_SETTINGS;
    }
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('institutions')
        .select('*')
        .or(`id.eq.${instUuid},tenant_code.eq.${tenantId}`)
        .maybeSingle();

      if (error || !data) {
        return DEFAULT_INSTITUTION_SETTINGS;
      }

      return {
        id: data.id,
        tenantId: data.tenant_code || tenantId,
        nameBangla: data.name_bangla,
        nameEnglish: data.name_english,
        shortName: data.short_name || '',
        eiin: data.eiin,
        instituteCode: data.institute_code || '',
        institutionType: data.institution_type || 'school_and_college',
        estdYear: data.estd_year || 1990,
        taglineBangla: data.tagline_bangla || '',
        taglineEnglish: data.tagline_english || '',
        logoUrl: data.logo_url || '',
        monogramUrl: data.monogram_url || '',
        faviconUrl: data.favicon_url || '',
        bannerUrl: data.banner_url || '',
        contact: data.contact || DEFAULT_INSTITUTION_SETTINGS.contact,
        socialLinks: data.social_links || DEFAULT_INSTITUTION_SETTINGS.socialLinks,
        theme: data.theme || DEFAULT_INSTITUTION_SETTINGS.theme,
        aboutBangla: data.about_bangla || '',
        aboutEnglish: data.about_english || '',
        missionBangla: data.mission_bangla || '',
        missionEnglish: data.mission_english || '',
        visionBangla: data.vision_bangla || '',
        visionEnglish: data.vision_english || '',
        recognitionBangla: data.recognition_bangla || '',
        recognitionEnglish: data.recognition_english || '',
        mpoStatus: data.mpo_status || 'mpo',
        mpoCode: data.mpo_code || '',
        maintenanceMode: data.maintenance_mode || false,
        activeLanguageDefault: data.active_language_default || 'bn',
        features: data.features || DEFAULT_INSTITUTION_SETTINGS.features,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        updatedBy: 'system',
      };
    } catch {
      return DEFAULT_INSTITUTION_SETTINGS;
    }
  }

  async updateSettings(settings: Partial<InstitutionSettings>, tenantId: string = 'INST-DEMO'): Promise<InstitutionSettings> {
    if (!isSupabaseConfigured()) {
      return { ...DEFAULT_INSTITUTION_SETTINGS, ...settings };
    }
    const instUuid = this.resolveTenantUuid(tenantId);
    const row = {
      name_bangla: settings.nameBangla,
      name_english: settings.nameEnglish,
      short_name: settings.shortName,
      eiin: settings.eiin,
      institute_code: settings.instituteCode,
      institution_type: settings.institutionType,
      estd_year: settings.estdYear,
      tagline_bangla: settings.taglineBangla,
      tagline_english: settings.taglineEnglish,
      logo_url: settings.logoUrl,
      monogram_url: settings.monogramUrl,
      favicon_url: settings.faviconUrl,
      banner_url: settings.bannerUrl,
      contact: settings.contact,
      social_links: settings.socialLinks,
      theme: settings.theme,
      about_bangla: settings.aboutBangla,
      about_english: settings.aboutEnglish,
      mission_bangla: settings.missionBangla,
      mission_english: settings.missionEnglish,
      vision_bangla: settings.visionBangla,
      vision_english: settings.visionEnglish,
      recognition_bangla: settings.recognitionBangla,
      recognition_english: settings.recognitionEnglish,
      mpo_status: settings.mpoStatus,
      mpo_code: settings.mpoCode,
      maintenance_mode: settings.maintenanceMode,
      active_language_default: settings.activeLanguageDefault,
      features: settings.features,
      updated_at: new Date().toISOString(),
    };

    await supabase.from('institutions').update(row).eq('id', instUuid);
    return this.getSettings(tenantId);
  }

  // --- MENUS ---
  async getMenus(tenantId: string = 'INST-DEMO'): Promise<MenuItem[]> {
    if (!isSupabaseConfigured()) return DEFAULT_MENU_ITEMS;
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('navigation_menus')
        .select('*')
        .eq('institution_id', instUuid)
        .order('display_order', { ascending: true });

      if (error || !data || data.length === 0) return DEFAULT_MENU_ITEMS;

      // Reconstruct tree hierarchy
      const itemsMap = new Map<string, MenuItem>();
      const rootItems: MenuItem[] = [];

      data.forEach((row) => {
        const item: MenuItem = {
          id: row.id,
          titleBangla: row.title_bangla,
          titleEnglish: row.title_english,
          url: row.url,
          isExternal: row.is_external,
          displayOrder: row.display_order,
          isEnabled: row.is_enabled,
          target: row.target || '_self',
          badgeBangla: row.badge_bangla || undefined,
          badgeEnglish: row.badge_english || undefined,
          children: [],
        };
        itemsMap.set(row.id, item);
      });

      data.forEach((row) => {
        const item = itemsMap.get(row.id)!;
        if (row.parent_id && itemsMap.has(row.parent_id)) {
          itemsMap.get(row.parent_id)!.children!.push(item);
        } else {
          rootItems.push(item);
        }
      });

      return rootItems;
    } catch {
      return DEFAULT_MENU_ITEMS;
    }
  }

  async updateMenus(menus: MenuItem[], tenantId: string = 'INST-DEMO'): Promise<MenuItem[]> {
    if (!isSupabaseConfigured()) return menus;
    const instUuid = this.resolveTenantUuid(tenantId);

    // Flatten menus into rows
    const rows: Record<string, unknown>[] = [];
    const flatten = (items: MenuItem[], parentId: string | null = null) => {
      items.forEach((item, idx) => {
        const id = item.id && /^[0-9a-f-]{36}$/i.test(item.id) ? item.id : stringToDeterministicUuid(NAMESPACES.MENU, `${tenantId}_${item.url}_${idx}`);
        rows.push({
          id,
          institution_id: instUuid,
          title_bangla: item.titleBangla,
          title_english: item.titleEnglish,
          url: item.url,
          is_external: Boolean(item.isExternal),
          display_order: idx,
          is_enabled: item.isEnabled !== false,
          parent_id: parentId,
          target: item.target || '_self',
          badge_bangla: item.badgeBangla || null,
          badge_english: item.badgeEnglish || null,
        });
        if (item.children && item.children.length > 0) {
          flatten(item.children, id);
        }
      });
    };

    flatten(menus);
    await supabase.from('navigation_menus').delete().eq('institution_id', instUuid);
    if (rows.length > 0) {
      await supabase.from('navigation_menus').insert(rows);
    }
    return menus;
  }

  // --- HOMEPAGE LAYOUT ---
  async getHomepageLayout(tenantId: string = 'INST-DEMO'): Promise<HomepageLayout> {
    if (!isSupabaseConfigured()) return DEFAULT_HOMEPAGE_LAYOUT;
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('homepage_layouts')
        .select('*')
        .eq('institution_id', instUuid)
        .maybeSingle();

      if (error || !data) return DEFAULT_HOMEPAGE_LAYOUT;
      return {
        id: data.id || `layout_${tenantId}`,
        tenantId,
        sections: data.sections || DEFAULT_HOMEPAGE_LAYOUT.sections,
        updatedAt: data.updated_at || new Date().toISOString(),
        updatedBy: 'system',
      };
    } catch {
      return DEFAULT_HOMEPAGE_LAYOUT;
    }
  }

  async updateHomepageLayout(layout: HomepageLayout, tenantId: string = 'INST-DEMO'): Promise<HomepageLayout> {
    if (!isSupabaseConfigured()) return layout;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('homepage_layouts').upsert({
      institution_id: instUuid,
      sections: layout.sections,
      updated_at: new Date().toISOString(),
    });
    return layout;
  }

  // --- NOTICES ---
  async getNotices(tenantId: string = 'INST-DEMO'): Promise<NoticeItem[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('notices')
        .select('*')
        .eq('institution_id', instUuid)
        .order('publish_date', { ascending: false });

      if (error || !data) return [];
      return data.map((n) => ({
        id: n.id,
        tenantId,
        titleBangla: n.title_bangla,
        titleEnglish: n.title_english,
        slug: n.slug,
        category: n.category,
        priority: n.priority,
        publishDate: n.publish_date,
        expiryDate: n.expiry_date || undefined,
        contentHtmlBangla: n.content_html_bangla || '',
        contentHtmlEnglish: n.content_html_english || '',
        summaryBangla: n.summary_bangla || '',
        summaryEnglish: n.summary_english || '',
        featuredImageUrl: n.featured_image_url || undefined,
        attachments: n.attachments || [],
        status: n.status,
        viewsCount: n.views_count || 0,
        seo: n.seo || { metaTitle: n.title_bangla, metaDescription: n.summary_bangla || '' },
        createdAt: n.created_at,
        createdBy: 'system',
        updatedAt: n.updated_at,
        updatedBy: 'system',
      }));
    } catch {
      return [];
    }
  }

  async getNoticeBySlug(slug: string, tenantId: string = 'INST-DEMO'): Promise<NoticeItem | null> {
    if (!isSupabaseConfigured()) return null;
    const instUuid = this.resolveTenantUuid(tenantId);
    const { data } = await supabase
      .from('notices')
      .select('*')
      .eq('institution_id', instUuid)
      .eq('slug', slug)
      .maybeSingle();

    if (!data) return null;
    return {
      id: data.id,
      tenantId,
      titleBangla: data.title_bangla,
      titleEnglish: data.title_english,
      slug: data.slug,
      category: data.category,
      priority: data.priority,
      publishDate: data.publish_date,
      expiryDate: data.expiry_date || undefined,
      contentHtmlBangla: data.content_html_bangla || '',
      contentHtmlEnglish: data.content_html_english || '',
      summaryBangla: data.summary_bangla || '',
      summaryEnglish: data.summary_english || '',
      featuredImageUrl: data.featured_image_url || undefined,
      attachments: data.attachments || [],
      status: data.status,
      viewsCount: data.views_count || 0,
      seo: data.seo || { metaTitle: data.title_bangla, metaDescription: data.summary_bangla || '' },
      createdAt: data.created_at,
      createdBy: 'system',
      updatedAt: data.updated_at,
      updatedBy: 'system',
    };
  }

  async saveNotice(notice: NoticeItem, tenantId: string = 'INST-DEMO'): Promise<NoticeItem> {
    if (!isSupabaseConfigured()) return notice;
    const instUuid = this.resolveTenantUuid(tenantId);
    const noticeUuid = notice.id && /^[0-9a-f-]{36}$/i.test(notice.id)
      ? notice.id
      : stringToDeterministicUuid(NAMESPACES.NOTICE, `${tenantId}_${notice.id || notice.slug}`);

    const row = {
      id: noticeUuid,
      institution_id: instUuid,
      title_bangla: notice.titleBangla,
      title_english: notice.titleEnglish || notice.titleBangla,
      slug: notice.slug,
      category: notice.category,
      priority: notice.priority,
      publish_date: notice.publishDate,
      expiry_date: notice.expiryDate || null,
      content_html_bangla: notice.contentHtmlBangla || null,
      content_html_english: notice.contentHtmlEnglish || null,
      summary_bangla: notice.summaryBangla || null,
      summary_english: notice.summaryEnglish || null,
      featured_image_url: notice.featuredImageUrl || null,
      attachments: notice.attachments || [],
      status: notice.status,
      views_count: notice.viewsCount || 0,
      seo: notice.seo || {},
      updated_at: new Date().toISOString(),
    };

    await supabase.from('notices').upsert(row);
    return { ...notice, id: noticeUuid };
  }

  async deleteNotice(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('notices').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- TEACHERS ---
  async getTeachers(tenantId: string = 'INST-DEMO'): Promise<TeacherProfile[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .eq('institution_id', instUuid)
        .order('display_order', { ascending: true });

      if (error || !data) return [];
      return data.map((t) => ({
        id: t.id,
        tenantId,
        nameBangla: t.name_bangla,
        nameEnglish: t.name_english,
        slug: t.slug,
        designationBangla: t.designation_bangla,
        designationEnglish: t.designation_english,
        department: t.department,
        subjectBangla: t.subject_bangla || undefined,
        subjectEnglish: t.subject_english || undefined,
        educationalQualificationsBangla: t.qualifications_bangla || [],
        educationalQualificationsEnglish: t.qualifications_english || [],
        joiningDate: t.joining_date || undefined,
        pdsIndexNo: t.pds_index_no || undefined,
        bloodGroup: t.blood_group || undefined,
        emailPublic: t.email_public || undefined,
        phonePublic: t.phone_public || undefined,
        photoUrl: t.photo_url || undefined,
        displayOrder: t.display_order,
        status: t.status,
        bioBangla: t.bio_bangla || undefined,
        bioEnglish: t.bio_english || undefined,
        createdAt: t.created_at,
        updatedAt: t.updated_at,
      }));
    } catch {
      return [];
    }
  }

  async saveTeacher(teacher: TeacherProfile, tenantId: string = 'INST-DEMO'): Promise<TeacherProfile> {
    if (!isSupabaseConfigured()) return teacher;
    const instUuid = this.resolveTenantUuid(tenantId);
    const teacherUuid = teacher.id && /^[0-9a-f-]{36}$/i.test(teacher.id)
      ? teacher.id
      : stringToDeterministicUuid(NAMESPACES.TEACHER, `${tenantId}_${teacher.id || teacher.slug}`);

    const row = {
      id: teacherUuid,
      institution_id: instUuid,
      name_bangla: teacher.nameBangla,
      name_english: teacher.nameEnglish || teacher.nameBangla,
      slug: teacher.slug,
      designation_bangla: teacher.designationBangla,
      designation_english: teacher.designationEnglish || teacher.designationBangla,
      department: teacher.department,
      subject_bangla: teacher.subjectBangla || null,
      subject_english: teacher.subjectEnglish || null,
      qualifications_bangla: teacher.educationalQualificationsBangla || [],
      qualifications_english: teacher.educationalQualificationsEnglish || [],
      joining_date: teacher.joiningDate || null,
      pds_index_no: teacher.pdsIndexNo || null,
      blood_group: teacher.bloodGroup || null,
      email_public: teacher.emailPublic || null,
      phone_public: teacher.phonePublic || null,
      photo_url: teacher.photoUrl || null,
      display_order: teacher.displayOrder || 0,
      status: teacher.status || 'active',
      bio_bangla: teacher.bioBangla || null,
      bio_english: teacher.bioEnglish || null,
      updated_at: new Date().toISOString(),
    };

    await supabase.from('teachers').upsert(row);
    return { ...teacher, id: teacherUuid };
  }

  async deleteTeacher(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('teachers').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- STAFF ---
  async getStaff(tenantId: string = 'INST-DEMO'): Promise<StaffProfile[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('staff')
        .select('*')
        .eq('institution_id', instUuid)
        .order('display_order', { ascending: true });

      if (error || !data) return [];
      return data.map((s) => ({
        id: s.id,
        tenantId,
        nameBangla: s.name_bangla,
        nameEnglish: s.name_english,
        slug: s.slug,
        designationBangla: s.designation_bangla,
        designationEnglish: s.designation_english,
        departmentBangla: s.department_bangla || undefined,
        departmentEnglish: s.department_english || undefined,
        joiningDate: s.joining_date || undefined,
        photoUrl: s.photo_url || undefined,
        displayOrder: s.display_order,
        status: s.status,
        createdAt: s.created_at,
        updatedAt: s.updated_at,
      }));
    } catch {
      return [];
    }
  }

  async saveStaff(staff: StaffProfile, tenantId: string = 'INST-DEMO'): Promise<StaffProfile> {
    if (!isSupabaseConfigured()) return staff;
    const instUuid = this.resolveTenantUuid(tenantId);
    const staffUuid = staff.id && /^[0-9a-f-]{36}$/i.test(staff.id)
      ? staff.id
      : stringToDeterministicUuid(NAMESPACES.STAFF, `${tenantId}_${staff.id || staff.slug}`);

    const row = {
      id: staffUuid,
      institution_id: instUuid,
      name_bangla: staff.nameBangla,
      name_english: staff.nameEnglish || staff.nameBangla,
      slug: staff.slug,
      designation_bangla: staff.designationBangla,
      designation_english: staff.designationEnglish || staff.designationBangla,
      department_bangla: staff.departmentBangla || null,
      department_english: staff.departmentEnglish || null,
      joining_date: staff.joiningDate || null,
      photo_url: staff.photoUrl || null,
      display_order: staff.displayOrder || 0,
      status: staff.status || 'active',
      updated_at: new Date().toISOString(),
    };

    await supabase.from('staff').upsert(row);
    return { ...staff, id: staffUuid };
  }

  async deleteStaff(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('staff').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- GALLERY ---
  async getGalleryAlbums(tenantId: string = 'INST-DEMO'): Promise<GalleryAlbum[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('gallery_albums')
        .select('*')
        .eq('institution_id', instUuid)
        .order('created_at', { ascending: false });

      if (error || !data) return [];
      return data.map((g) => ({
        id: g.id,
        tenantId,
        titleBangla: g.title_bangla,
        titleEnglish: g.title_english,
        slug: g.slug,
        category: g.category,
        descriptionBangla: g.description_bangla || undefined,
        descriptionEnglish: g.description_english || undefined,
        coverImageUrl: g.cover_image_url,
        eventDate: g.event_date || undefined,
        photos: g.photos || [],
        status: g.status,
        createdAt: g.created_at,
        updatedAt: g.updated_at,
      }));
    } catch {
      return [];
    }
  }

  async saveGalleryAlbum(album: GalleryAlbum, tenantId: string = 'INST-DEMO'): Promise<GalleryAlbum> {
    if (!isSupabaseConfigured()) return album;
    const instUuid = this.resolveTenantUuid(tenantId);
    const albumUuid = album.id && /^[0-9a-f-]{36}$/i.test(album.id)
      ? album.id
      : stringToDeterministicUuid(NAMESPACES.GALLERY, `${tenantId}_${album.id || album.slug}`);

    const row = {
      id: albumUuid,
      institution_id: instUuid,
      title_bangla: album.titleBangla,
      title_english: album.titleEnglish || album.titleBangla,
      slug: album.slug,
      category: album.category,
      description_bangla: album.descriptionBangla || null,
      description_english: album.descriptionEnglish || null,
      cover_image_url: album.coverImageUrl,
      event_date: album.eventDate || null,
      photos: album.photos || [],
      status: album.status,
      updated_at: new Date().toISOString(),
    };

    await supabase.from('gallery_albums').upsert(row);
    return { ...album, id: albumUuid };
  }

  async deleteGalleryAlbum(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('gallery_albums').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- DOWNLOADS ---
  async getDownloads(tenantId: string = 'INST-DEMO'): Promise<DownloadDocument[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('downloads')
        .select('*')
        .eq('institution_id', instUuid)
        .order('publish_date', { ascending: false });

      if (error || !data) return [];
      return data.map((d) => ({
        id: d.id,
        tenantId,
        titleBangla: d.title_bangla,
        titleEnglish: d.title_english,
        slug: d.slug,
        category: d.category,
        descriptionBangla: d.description_bangla || undefined,
        descriptionEnglish: d.description_english || undefined,
        fileUrl: d.file_url,
        fileName: d.file_name,
        fileSizeBytes: d.file_size_bytes,
        fileFormat: d.file_format,
        downloadsCount: d.downloads_count || 0,
        publishDate: d.publish_date,
        status: d.status,
        createdAt: d.created_at,
        updatedAt: d.updated_at,
      }));
    } catch {
      return [];
    }
  }

  async saveDownload(doc: DownloadDocument, tenantId: string = 'INST-DEMO'): Promise<DownloadDocument> {
    if (!isSupabaseConfigured()) return doc;
    const instUuid = this.resolveTenantUuid(tenantId);
    const docUuid = doc.id && /^[0-9a-f-]{36}$/i.test(doc.id)
      ? doc.id
      : stringToDeterministicUuid(NAMESPACES.DOWNLOAD, `${tenantId}_${doc.id || doc.slug}`);

    const row = {
      id: docUuid,
      institution_id: instUuid,
      title_bangla: doc.titleBangla,
      title_english: doc.titleEnglish || doc.titleBangla,
      slug: doc.slug,
      category: doc.category,
      description_bangla: doc.descriptionBangla || null,
      description_english: doc.descriptionEnglish || null,
      file_url: doc.fileUrl,
      file_name: doc.fileName || 'document.pdf',
      file_size_bytes: doc.fileSizeBytes || 1024,
      file_format: doc.fileFormat || 'pdf',
      downloads_count: doc.downloadsCount || 0,
      publish_date: doc.publishDate || new Date().toISOString(),
      status: doc.status || 'published',
      updated_at: new Date().toISOString(),
    };

    await supabase.from('downloads').upsert(row);
    return { ...doc, id: docUuid };
  }

  async deleteDownload(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('downloads').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- EVENTS ---
  async getEvents(tenantId: string = 'INST-DEMO'): Promise<InstitutionEvent[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('institution_id', instUuid)
        .order('event_date', { ascending: false });

      if (error || !data) return [];
      return data.map((e) => ({
        id: e.id,
        tenantId,
        titleBangla: e.title_bangla,
        titleEnglish: e.title_english,
        slug: e.slug,
        descriptionBangla: e.description_bangla || undefined,
        descriptionEnglish: e.description_english || undefined,
        eventDate: e.event_date,
        eventTime: e.event_time || undefined,
        locationBangla: e.location_bangla || undefined,
        locationEnglish: e.location_english || undefined,
        featuredImageUrl: e.featured_image_url || undefined,
        galleryAlbumId: e.gallery_album_id || undefined,
        status: e.status,
        createdAt: e.created_at,
        updatedAt: e.updated_at,
      }));
    } catch {
      return [];
    }
  }

  async saveEvent(event: InstitutionEvent, tenantId: string = 'INST-DEMO'): Promise<InstitutionEvent> {
    if (!isSupabaseConfigured()) return event;
    const instUuid = this.resolveTenantUuid(tenantId);
    const eventUuid = event.id && /^[0-9a-f-]{36}$/i.test(event.id)
      ? event.id
      : stringToDeterministicUuid(NAMESPACES.EVENT, `${tenantId}_${event.id || event.slug}`);

    const row = {
      id: eventUuid,
      institution_id: instUuid,
      title_bangla: event.titleBangla,
      title_english: event.titleEnglish || event.titleBangla,
      slug: event.slug,
      description_bangla: event.descriptionBangla || null,
      description_english: event.descriptionEnglish || null,
      event_date: event.eventDate,
      event_time: event.eventTime || null,
      location_bangla: event.locationBangla || null,
      location_english: event.locationEnglish || null,
      featured_image_url: event.featuredImageUrl || null,
      gallery_album_id: event.galleryAlbumId || null,
      status: event.status || 'published',
      updated_at: new Date().toISOString(),
    };

    await supabase.from('events').upsert(row);
    return { ...event, id: eventUuid };
  }

  async deleteEvent(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('events').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- DYNAMIC PAGES ---
  async getDynamicPages(tenantId: string = 'INST-DEMO'): Promise<DynamicPage[]> {
    if (!isSupabaseConfigured()) return DEFAULT_DYNAMIC_PAGES;
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .eq('institution_id', instUuid);

      if (error || !data || data.length === 0) return DEFAULT_DYNAMIC_PAGES;
      return data.map((p) => ({
        id: p.id,
        tenantId,
        titleBangla: p.title_bangla,
        titleEnglish: p.title_english,
        subtitleBangla: p.subtitle_bangla || undefined,
        subtitleEnglish: p.subtitle_english || undefined,
        slug: p.slug,
        category: p.category,
        bannerImageUrl: p.banner_image_url || undefined,
        featuredImageUrl: p.featured_image_url || undefined,
        contentBangla: p.content_bangla || undefined,
        contentEnglish: p.content_english || undefined,
        blocks: p.blocks || [],
        status: p.status,
        showInNav: p.show_in_nav,
        isSystemCore: p.is_system_core,
        seo: p.seo,
        createdAt: p.created_at,
        updatedAt: p.updated_at,
      }));
    } catch {
      return DEFAULT_DYNAMIC_PAGES;
    }
  }

  async getPageBySlug(slug: string, tenantId: string = 'INST-DEMO'): Promise<DynamicPage | null> {
    const pages = await this.getDynamicPages(tenantId);
    return pages.find((p) => p.slug === slug || p.slug === `/${slug}`.replace(/^\/\//, '/')) || null;
  }

  async saveDynamicPage(page: DynamicPage, tenantId: string = 'INST-DEMO'): Promise<DynamicPage> {
    if (!isSupabaseConfigured()) return page;
    const instUuid = this.resolveTenantUuid(tenantId);
    const pageUuid = page.id && /^[0-9a-f-]{36}$/i.test(page.id)
      ? page.id
      : stringToDeterministicUuid(NAMESPACES.PAGE, `${tenantId}_${page.id || page.slug}`);

    const row = {
      id: pageUuid,
      institution_id: instUuid,
      title_bangla: page.titleBangla,
      title_english: page.titleEnglish || page.titleBangla,
      subtitle_bangla: page.subtitleBangla || null,
      subtitle_english: page.subtitleEnglish || null,
      slug: page.slug,
      category: page.category || 'custom',
      banner_image_url: page.bannerImageUrl || null,
      featured_image_url: page.featuredImageUrl || null,
      content_bangla: page.contentBangla || null,
      content_english: page.contentEnglish || null,
      blocks: page.blocks || [],
      status: page.status || 'published',
      show_in_nav: page.showInNav !== false,
      is_system_core: Boolean(page.isSystemCore),
      seo: page.seo || {},
      updated_at: new Date().toISOString(),
    };

    await supabase.from('pages').upsert(row);
    return { ...page, id: pageUuid };
  }

  async deleteDynamicPage(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('pages').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- IMPORTANT LINKS ---
  async getImportantLinks(tenantId: string = 'INST-DEMO'): Promise<ImportantLink[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data } = await supabase.from('important_links').select('*').eq('institution_id', instUuid).order('display_order', { ascending: true });
      if (!data) return [];
      return data.map((l) => ({
        id: l.id,
        tenantId,
        titleBangla: l.title_bangla,
        titleEnglish: l.title_english,
        url: l.url,
        logoUrl: l.logo_url || undefined,
        category: l.category,
        displayOrder: l.display_order,
        isExternal: l.is_external,
        status: l.status,
      }));
    } catch {
      return [];
    }
  }

  async saveImportantLinks(links: ImportantLink[], tenantId: string = 'INST-DEMO'): Promise<ImportantLink[]> {
    if (!isSupabaseConfigured()) return links;
    const instUuid = this.resolveTenantUuid(tenantId);
    const rows = links.map((l, idx) => ({
      id: l.id && /^[0-9a-f-]{36}$/i.test(l.id) ? l.id : stringToDeterministicUuid(NAMESPACES.LINK, `${tenantId}_${l.url}_${idx}`),
      institution_id: instUuid,
      title_bangla: l.titleBangla,
      title_english: l.titleEnglish || l.titleBangla,
      url: l.url,
      logo_url: l.logoUrl || null,
      category: l.category || 'Official',
      display_order: idx,
      is_external: l.isExternal !== false,
      status: l.status || 'active',
    }));

    await supabase.from('important_links').delete().eq('institution_id', instUuid);
    if (rows.length > 0) {
      await supabase.from('important_links').insert(rows);
    }
    return links;
  }

  // --- STUDENT STATISTICS ---
  async getStudentStatistics(tenantId: string = 'INST-DEMO'): Promise<StudentStatisticsItem[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data } = await supabase.from('student_statistics').select('*').eq('institution_id', instUuid);
      if (!data) return [];
      return data.map((s) => ({
        id: s.id,
        classNameBangla: s.class_name_bangla,
        classNameEnglish: s.class_name_english,
        boysCount: s.boys_count,
        girlsCount: s.girls_count,
        totalCount: s.total_count,
        sectionCount: s.section_count,
      }));
    } catch {
      return [];
    }
  }

  async saveStudentStatistics(stats: StudentStatisticsItem[], tenantId: string = 'INST-DEMO'): Promise<StudentStatisticsItem[]> {
    if (!isSupabaseConfigured()) return stats;
    const instUuid = this.resolveTenantUuid(tenantId);
    const rows = stats.map((s, idx) => ({
      id: s.id && /^[0-9a-f-]{36}$/i.test(s.id) ? s.id : stringToDeterministicUuid(NAMESPACES.STAT, `${tenantId}_stat_${idx}`),
      institution_id: instUuid,
      class_name_bangla: s.classNameBangla,
      class_name_english: s.classNameEnglish || s.classNameBangla,
      boys_count: s.boysCount,
      girls_count: s.girlsCount,
      section_count: s.sectionCount || 1,
    }));

    await supabase.from('student_statistics').delete().eq('institution_id', instUuid);
    if (rows.length > 0) {
      await supabase.from('student_statistics').insert(rows);
    }
    return stats;
  }

  // --- ACADEMIC HOLIDAYS ---
  async getAcademicHolidays(tenantId: string = 'INST-DEMO'): Promise<AcademicHolidayItem[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data } = await supabase.from('academic_holidays').select('*').eq('institution_id', instUuid).order('start_date', { ascending: true });
      if (!data) return [];
      return data.map((h) => ({
        id: h.id,
        titleBangla: h.title_bangla,
        titleEnglish: h.title_english,
        startDate: h.start_date,
        endDate: h.end_date,
        totalDays: h.total_days,
        type: h.type,
      }));
    } catch {
      return [];
    }
  }

  async saveAcademicHolidays(holidays: AcademicHolidayItem[], tenantId: string = 'INST-DEMO'): Promise<AcademicHolidayItem[]> {
    if (!isSupabaseConfigured()) return holidays;
    const instUuid = this.resolveTenantUuid(tenantId);
    const rows = holidays.map((h, idx) => ({
      id: h.id && /^[0-9a-f-]{36}$/i.test(h.id) ? h.id : stringToDeterministicUuid(NAMESPACES.HOLIDAY, `${tenantId}_holiday_${idx}`),
      institution_id: instUuid,
      title_bangla: h.titleBangla,
      title_english: h.titleEnglish || h.titleBangla,
      start_date: h.startDate,
      end_date: h.endDate,
      total_days: h.totalDays,
      type: h.type || 'National',
    }));

    await supabase.from('academic_holidays').delete().eq('institution_id', instUuid);
    if (rows.length > 0) {
      await supabase.from('academic_holidays').insert(rows);
    }
    return holidays;
  }

  // --- MEDIA ASSETS ---
  async getMediaAssets(tenantId: string = 'INST-DEMO'): Promise<MediaAsset[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data } = await supabase.from('media_assets').select('*').eq('institution_id', instUuid).order('created_at', { ascending: false });
      if (!data) return [];
      return data.map((m) => ({
        id: m.id,
        tenantId,
        fileName: m.file_name,
        originalName: m.original_name,
        fileUrl: m.file_url,
        storagePath: m.storage_path,
        fileSizeBytes: m.file_size_bytes,
        mimeType: m.mime_type,
        category: m.category,
        altTextBangla: m.alt_text_bangla || undefined,
        altTextEnglish: m.alt_text_english || undefined,
        uploadedBy: m.uploaded_by || undefined,
        createdAt: m.created_at,
      }));
    } catch {
      return [];
    }
  }

  async saveMediaAsset(asset: MediaAsset, tenantId: string = 'INST-DEMO'): Promise<MediaAsset> {
    if (!isSupabaseConfigured()) return asset;
    const instUuid = this.resolveTenantUuid(tenantId);
    const assetUuid = asset.id && /^[0-9a-f-]{36}$/i.test(asset.id)
      ? asset.id
      : stringToDeterministicUuid(NAMESPACES.LINK, `${tenantId}_${asset.fileName}`);

    const row = {
      id: assetUuid,
      institution_id: instUuid,
      file_name: asset.fileName,
      original_name: asset.originalName,
      file_url: asset.fileUrl,
      storage_path: `${instUuid}/${asset.category}/${asset.fileName}`,
      file_size_bytes: asset.fileSizeBytes,
      mime_type: asset.mimeType,
      category: asset.category,
      alt_text_bangla: asset.altTextBangla || null,
      alt_text_english: asset.altTextEnglish || null,
      uploaded_by: asset.uploadedBy || null,
    };

    await supabase.from('media_assets').upsert(row);
    return { ...asset, id: assetUuid };
  }

  async deleteMediaAsset(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('media_assets').delete().eq('institution_id', instUuid).eq('id', id);
  }

  // --- AUDIT LOGS ---
  async getAuditLogs(limitCount: number = 100, tenantId: string = 'INST-DEMO'): Promise<AuditLog[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const instUuid = this.resolveTenantUuid(tenantId);
      const { data } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('institution_id', instUuid)
        .order('timestamp', { ascending: false })
        .limit(limitCount);

      if (!data) return [];
      return data.map((a) => ({
        id: a.id,
        tenantId,
        actorUserId: a.actor_user_id || undefined,
        actorEmail: a.actor_email,
        action: a.action,
        targetResource: a.target_resource,
        entity: a.entity || undefined,
        entityId: a.entity_id || undefined,
        details: a.details || {},
        diffSummary: a.diff_summary || undefined,
        timestamp: a.timestamp,
      }));
    } catch {
      return [];
    }
  }

  async recordAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>, tenantId: string = 'INST-DEMO'): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const instUuid = this.resolveTenantUuid(tenantId);
    await supabase.from('audit_logs').insert({
      institution_id: instUuid,
      actor_user_id: log.actorUserId && /^[0-9a-f-]{36}$/i.test(log.actorUserId) ? log.actorUserId : null,
      actor_email: log.actorEmail,
      action: log.action,
      target_resource: log.targetResource,
      entity: log.entity || null,
      entity_id: log.entityId || null,
      details: log.details || {},
      diff_summary: log.diffSummary || null,
      timestamp: new Date().toISOString(),
    });
  }
}

export const supabaseInstitutionAdapter = new SupabaseInstitutionAdapter();
