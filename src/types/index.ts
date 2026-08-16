/**
 * SoftDows EduWeb - Core Domain TypeScript Definitions
 * Single Source of Truth for Institution Data Models & Content Entities
 */

export type LanguageCode = 'bn' | 'en';

export type UserRole = 'super_admin' | 'institution_admin' | 'admin' | 'editor' | 'publisher' | 'viewer';

export type Permission =
  | 'institution.read'
  | 'institution.update'
  | 'page.create'
  | 'page.read'
  | 'page.update'
  | 'page.publish'
  | 'page.delete'
  | 'navigation.read'
  | 'navigation.update'
  | 'homepage.read'
  | 'homepage.update'
  | 'settings.read'
  | 'settings.update'
  | 'theme.update'
  | 'seo.update'
  | 'audit.read'
  | 'users.manage';

export interface UserAccount {
  id?: string;
  uid?: string;
  email: string;
  displayName: string;
  role: UserRole;
  tenantId: string;
  institutionId?: string;
  phoneNumber?: string;
  avatarUrl?: string;
  permissions?: Permission[] | string[];
  isActive?: boolean;
  status?: 'active' | 'suspended' | 'invited';
  createdAt: string;
  lastLoginAt?: string;
  lastLogin?: string;
  updatedAt?: string;
}

export type UserProfile = UserAccount;

export type ThemePreset = 'classic-emerald' | 'academic-navy' | 'heritage-crimson' | 'modern-slate';

export interface ThemeConfig {
  preset: ThemePreset;
  primaryColor: string;       // e.g. '#047857' (Emerald Green)
  secondaryColor: string;     // e.g. '#D97706' (Amber/Gold)
  accentColor: string;        // e.g. '#1E3A8A' (Academic Navy)
  backgroundColor: string;    // e.g. '#F8FAFC'
  fontPrimary: 'Noto Sans Bengali' | 'Hind Siliguri' | 'Kalpurush';
  headerStyle: 'standard' | 'centered-logo' | 'compact-topbar';
  footerStyle: 'four-column' | 'three-column-accent';
  borderRadius: 'sm' | 'md' | 'lg' | 'full';
}

export interface InstitutionContact {
  addressBangla: string;
  addressEnglish: string;
  phonePrimary: string;
  phoneSecondary?: string;
  email: string;
  websiteUrl: string;
  googleMapsEmbedUrl?: string;
  emergencyHotline?: string;
}

export interface InstitutionSocialLinks {
  facebook?: string;
  youtube?: string;
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  whatsapp?: string;
}

export interface HeaderConfig {
  showTopBar: boolean;
  showDate: boolean;
  showSocialLinks: boolean;
  showThemeToggle: boolean;
  showAdminLink: boolean;
  showLanguageToggle: boolean;

  showEiinBadge: boolean;
  showEstdBadge: boolean;
  showInstituteCodeBadge: boolean;
  showTagline: boolean;
  showSearchButton: boolean;
  showContactHotline: boolean;

  showActionButton: boolean;
  actionButtonType: 'notices' | 'admission' | 'portal' | 'custom';
  actionButtonTextBangla: string;
  actionButtonTextEnglish: string;
  actionButtonUrl: string;

  isSticky: boolean;
  smartHideOnScrollDown: boolean;
  headerVariant: 'standard' | 'centered' | 'compact' | 'modern';
}

export interface InstitutionSettings {
  id: string;
  tenantId: string;
  institutionId?: string;
  nameBangla: string;
  nameEnglish: string;
  shortName?: string;
  eiin: string;
  instituteCode?: string;
  institutionType?: 'school' | 'college' | 'madrasah' | 'school_and_college' | 'technical' | 'university' | string;
  estdYear: number;
  establishedYear?: number;
  taglineBangla: string;
  taglineEnglish: string;
  logoUrl: string;
  logo?: string;
  monogramUrl?: string;
  faviconUrl: string;
  favicon?: string;
  bannerUrl?: string;
  contact: InstitutionContact;
  socialLinks: InstitutionSocialLinks;
  headerConfig?: HeaderConfig;
  theme: ThemeConfig;
  aboutBangla?: string;
  aboutEnglish?: string;
  about?: string;
  missionBangla?: string;
  missionEnglish?: string;
  mission?: string;
  visionBangla?: string;
  visionEnglish?: string;
  vision?: string;
  recognitionBangla?: string;
  recognitionEnglish?: string;
  recognition?: string;
  mpoStatus?: 'mpo' | 'non_mpo' | 'govt' | 'private' | string;
  mpoCode?: string;
  status?: 'active' | 'inactive' | 'suspended';
  maintenanceMode: boolean;
  activeLanguageDefault: LanguageCode;
  features?: {
    enableOnlineAdmission?: boolean;
    enableNoticePopup?: boolean;
    enableResultPortal?: boolean;
    maintenanceMode?: boolean;
  };
  createdAt?: string;
  updatedAt: string;
  updatedBy: string;
}

export type NoticeCategory = 'General' | 'Academic' | 'Exam' | 'Admission' | 'Holiday' | 'Tender';
export type ContentStatus = 'draft' | 'published' | 'archived';

export interface NoticeAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  fileType: 'pdf' | 'doc' | 'image' | 'sheet';
}

export interface NoticeItem {
  id: string;
  tenantId: string;
  titleBangla: string;
  titleEnglish: string;
  slug: string;
  category: NoticeCategory;
  priority: 'normal' | 'urgent' | 'highlight';
  publishDate: string;
  expiryDate?: string;
  contentHtmlBangla: string;
  contentHtmlEnglish: string;
  summaryBangla: string;
  summaryEnglish: string;
  featuredImageUrl?: string;
  attachments: NoticeAttachment[];
  status: ContentStatus;
  viewsCount: number;
  seo: {
    metaTitle: string;
    metaDescription: string;
    canonicalUrl?: string;
  };
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export type TeacherDepartment = 'Science' | 'Arts' | 'Commerce' | 'General' | 'Language' | 'Religion' | 'ICT' | 'Sports';

export interface TeacherProfile {
  id: string;
  tenantId: string;
  nameBangla: string;
  nameEnglish: string;
  slug: string;
  designationBangla: string;
  designationEnglish: string;
  department: TeacherDepartment;
  subjectBangla: string;
  subjectEnglish: string;
  educationalQualificationsBangla: string[];
  educationalQualificationsEnglish: string[];
  joiningDate: string;
  pdsIndexNo?: string;
  bloodGroup?: string;
  emailPublic?: string;
  phonePublic?: string;
  photoUrl: string;
  displayOrder: number;
  status: 'active' | 'on_leave' | 'retired';
  bioBangla?: string;
  bioEnglish?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffProfile {
  id: string;
  tenantId: string;
  nameBangla: string;
  nameEnglish: string;
  slug: string;
  designationBangla: string;
  designationEnglish: string;
  departmentBangla: string;
  departmentEnglish: string;
  joiningDate: string;
  photoUrl: string;
  displayOrder: number;
  status: 'active' | 'retired';
  createdAt: string;
  updatedAt: string;
}

export interface CommitteeMember {
  id: string;
  tenantId: string;
  nameBangla: string;
  nameEnglish: string;
  designationBangla: string;
  designationEnglish: string;
  category: 'President' | 'Donor' | 'Founder' | 'Teacher Representative' | 'Guardian Representative' | 'Member';
  photoUrl: string;
  tenureStart: string;
  tenureEnd?: string;
  displayOrder: number;
  status: 'active' | 'past';
  createdAt: string;
  updatedAt: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  captionBangla?: string;
  captionEnglish?: string;
  altText: string;
  isCover: boolean;
  displayOrder: number;
}

export interface GalleryAlbum {
  id: string;
  tenantId: string;
  titleBangla: string;
  titleEnglish: string;
  slug: string;
  category?: 'Campus' | 'Events' | 'Sports' | 'Cultural' | 'Academic' | 'Achievements' | string;
  descriptionBangla?: string;
  descriptionEnglish?: string;
  coverImageUrl: string;
  eventDate: string;
  photos?: GalleryPhoto[];
  items?: Array<{ id: string; url: string; captionBangla?: string; captionEnglish?: string }>;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export type DownloadCategory = 'Admission' | 'Syllabus' | 'Routine' | 'Form' | 'Forms' | 'Result' | 'Prospectus' | 'Academic' | 'Other';

export interface DownloadDocument {
  id: string;
  tenantId: string;
  titleBangla: string;
  titleEnglish: string;
  slug: string;
  category: DownloadCategory;
  descriptionBangla?: string;
  descriptionEnglish?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: string;
  fileSizeBytes?: number;
  fileFormat?: string;
  fileType?: string;
  downloadsCount?: number;
  downloadCount?: number;
  publishDate?: string;
  publishedDate?: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export type DownloadItem = DownloadDocument;

export interface InstitutionEvent {
  id: string;
  tenantId: string;
  titleBangla: string;
  titleEnglish: string;
  slug: string;
  descriptionBangla: string;
  descriptionEnglish: string;
  eventDate: string;
  eventTime?: string;
  locationBangla: string;
  locationEnglish: string;
  featuredImageUrl?: string;
  galleryAlbumId?: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ImportantLink {
  id: string;
  tenantId?: string;
  titleBangla: string;
  titleEnglish: string;
  url: string;
  logoUrl?: string;
  category: 'Ministry' | 'Board' | 'Directorate' | 'Resource' | 'Official' | 'Government' | 'Portal' | 'Other' | string;
  displayOrder: number;
  isExternal?: boolean;
  status?: 'active' | 'inactive';
}

export type ImportantLinkItem = ImportantLink;

export interface StudentStatisticsItem {
  id: string;
  classNameBangla: string;
  classNameEnglish: string;
  boysCount: number;
  girlsCount: number;
  totalCount: number;
  sectionCount: number;
}

export interface AcademicHolidayItem {
  id: string;
  titleBangla: string;
  titleEnglish: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  type: 'Religious' | 'National' | 'Executive';
}

export type PageStatus = 'draft' | 'published' | 'archived';

export type ContentBlock =
  | {
      id: string;
      type: 'heading';
      textBangla: string;
      textEnglish: string;
      level?: 1 | 2 | 3 | 4 | 5 | 6 | 'h1' | 'h2' | 'h3' | 'h4';
      subtitleBangla?: string;
      subtitleEnglish?: string;
      align?: 'left' | 'center' | 'right';
    }
  | {
      id: string;
      type: 'rich_text';
      contentHtmlBangla: string;
      contentHtmlEnglish: string;
    }
  | {
      id: string;
      type: 'image';
      imageUrl: string;
      captionBangla?: string;
      captionEnglish?: string;
      altText?: string;
      aspectRatio?: 'video' | 'square' | 'auto' | 'wide';
    }
  | {
      id: string;
      type: 'image_with_text' | 'image_text';
      titleBangla?: string;
      titleEnglish?: string;
      textBangla: string;
      textEnglish: string;
      imageUrl: string;
      imagePosition: 'left' | 'right';
    }
  | {
      id: string;
      type: 'quote' | 'quote_message';
      quoteBangla: string;
      quoteEnglish: string;
      authorNameBangla?: string;
      authorNameEnglish?: string;
      authorDesignationBangla?: string;
      authorDesignationEnglish?: string;
      authorPhotoUrl?: string;
    }
  | {
      id: string;
      type: 'cta';
      titleBangla: string;
      titleEnglish: string;
      subtitleBangla?: string;
      subtitleEnglish?: string;
      buttonTextBangla: string;
      buttonTextEnglish: string;
      buttonUrl: string;
      secondaryButtonTextBangla?: string;
      secondaryButtonTextEnglish?: string;
      secondaryButtonUrl?: string;
      bgStyle?: 'emerald' | 'dark' | 'slate' | 'outline';
    }
  | {
      id: string;
      type: 'divider';
      style?: 'solid' | 'dashed' | 'dots' | 'gradient' | 'blank';
      spacing?: 'sm' | 'md' | 'lg';
    }
  | {
      id: string;
      type: 'hero_banner';
      titleBangla: string;
      titleEnglish: string;
      subtitleBangla?: string;
      subtitleEnglish?: string;
      imageUrl: string;
      ctaTextBangla?: string;
      ctaTextEnglish?: string;
      ctaUrl?: string;
    }
  | {
      id: string;
      type: 'grid_cards';
      titleBangla?: string;
      titleEnglish?: string;
      columns: 2 | 3 | 4;
      items: Array<{
        titleBangla: string;
        titleEnglish: string;
        descriptionBangla: string;
        descriptionEnglish: string;
        iconName?: string;
        imageUrl?: string;
      }>;
    }
  | {
      id: string;
      type: 'stats_counter';
      items: Array<{
        labelBangla: string;
        labelEnglish: string;
        value: string;
        suffix?: string;
        iconName?: string;
      }>;
    }
  | {
      id: string;
      type: 'accordion_faq';
      titleBangla?: string;
      titleEnglish?: string;
      items: Array<{
        questionBangla: string;
        questionEnglish: string;
        answerHtmlBangla: string;
        answerHtmlEnglish: string;
      }>;
    };

export interface PageSeo {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogImageUrl?: string;
  canonicalUrl?: string;
}

export interface DynamicPage {
  id: string;
  tenantId: string;
  titleBangla: string;
  titleEnglish: string;
  subtitleBangla?: string;
  subtitleEnglish?: string;
  slug: string;
  category?: 'about' | 'academic' | 'administration' | 'campus' | 'custom' | string;
  bannerImageUrl?: string;
  featuredImageUrl?: string;
  contentBangla?: string;
  contentEnglish?: string;
  blocks?: ContentBlock[];
  status?: PageStatus | ContentStatus;
  isPublished?: boolean;
  showInNav?: boolean;
  isSystemCore?: boolean;
  seo?: PageSeo;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export type DynamicPageItem = DynamicPage;

export type MenuLinkType = 'internal' | 'external';

export interface MenuItem {
  id: string;
  titleBangla: string;
  titleEnglish: string;
  url: string;
  isExternal: boolean;
  displayOrder: number;
  isEnabled: boolean;
  parentId?: string | null;
  target?: '_blank' | '_self';
  badgeBangla?: string;
  badgeEnglish?: string;
  descriptionBangla?: string;
  descriptionEnglish?: string;
  children?: MenuItem[];
}

export type HomepageSectionType =
  | 'hero'
  | 'about'
  | 'quick_info'
  | 'statistics'
  | 'head_message'
  | 'important_links'
  | 'contact'
  | 'hero_slider'
  | 'about_brief'
  | 'institution_quick_info'
  | 'student_statistics_summary'
  | 'head_of_institution_quote'
  | 'latest_notices_panel'
  | 'featured_events'
  | 'photo_gallery_preview'
  | 'quick_downloads'
  | 'important_links_grid'
  | 'campus_map_contact';

export interface HomepageSectionConfig {
  id: string;
  sectionType: HomepageSectionType | string;
  isEnabled: boolean;
  displayOrder: number;
  titleBangla?: string;
  titleEnglish?: string;
  subtitleBangla?: string;
  subtitleEnglish?: string;
  contentBangla?: string;
  contentEnglish?: string;
  imageUrl?: string;
  buttonTextBangla?: string;
  buttonTextEnglish?: string;
  buttonUrl?: string;
  secondaryButtonTextBangla?: string;
  secondaryButtonTextEnglish?: string;
  secondaryButtonUrl?: string;
  authorNameBangla?: string;
  authorNameEnglish?: string;
  authorDesignationBangla?: string;
  authorDesignationEnglish?: string;
  customConfig?: Record<string, any>;
}

export interface HomepageLayout {
  id: string;
  tenantId: string;
  sections: HomepageSectionConfig[];
  updatedAt: string;
  updatedBy: string;
}

export interface MediaAsset {
  id: string;
  tenantId: string;
  fileName: string;
  originalName: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
  category: 'branding' | 'notices' | 'teachers' | 'gallery' | 'documents' | 'general';
  altTextBangla?: string;
  altTextEnglish?: string;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  actorUserId?: string;
  actorEmail?: string;
  userId?: string;
  userEmail?: string;
  action: 'create' | 'update' | 'delete' | 'publish' | 'unpublish' | 'login' | 'settings_change' | string;
  targetResource?: string;
  entity?: string;
  entityId?: string;
  details: string | Record<string, any>;
  diffSummary?: Record<string, { before: any; after: any }>;
  timestamp: string;
}

export type AuditLogEntry = AuditLog;

export interface GlobalSearchResult {
  id: string;
  title: string;
  type: 'notice' | 'page' | 'teacher' | 'download' | 'event' | 'gallery';
  url: string;
  category?: string;
  snippet?: string;
  date?: string;
}
