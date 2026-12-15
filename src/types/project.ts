import { FontStyleId, SchoolDatabase, ThemeConfig } from './school';

export type InstitutionCategory =
  | 'school'
  | 'college'
  | 'madrasah'
  | 'technical'
  | 'kindergarten';

export type ProjectStatus = 'active' | 'published_ready' | 'draft';

export type ProjectThemePresetId =
  | 'emerald_classic'
  | 'royal_oxford'
  | 'madrasah_teal'
  | 'technical_indigo'
  | 'crimson_heritage'
  | 'sunshine_academy';

export type LayoutPresetId = 'classic_split' | 'immersive_banner' | 'academic_minimal';

export interface ThemePresetOption {
  id: ProjectThemePresetId;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  theme: ThemeConfig;
  layoutPreset: LayoutPresetId;
  recommendedFor: InstitutionCategory[];
}

export interface InstitutionTemplateInfo {
  id: InstitutionCategory;
  titleBn: string;
  titleEn: string;
  badgeBn: string;
  descriptionBn: string;
  defaultHeadDesignationBn: string;
  defaultHeadDesignationEn: string;
  defaultHeadNameBn: string;
  defaultHeadNameEn: string;
  defaultSloganBn: string;
  defaultBoardBn: string;
  defaultLevelBn: string;
  defaultClassesSummaryBn: string;
  defaultThemePresetId: ProjectThemePresetId;
  featuresBn: string[];
  accentColor: string;
}

export interface WebsiteProjectMeta {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  category: InstitutionCategory;
  eiin: string;
  establishedYear: string;
  upazilaDistrictBn: string;
  headNameBn: string;
  headDesignationBn: string;
  status: ProjectStatus;
  themePresetId: ProjectThemePresetId;
  layoutPreset: LayoutPresetId;
  primaryColor: string;
  primaryDarkColor: string;
  accentColor: string;
  fontStyle: FontStyleId;
  logoUrl: string;
  createdAt: string;
  updatedAt: string;
  pagesCount: number;
  staffCount: number;
  studentsCount: number;
  noticesCount: number;
  storageSizeBytes: number;
  isDefaultMaster?: boolean;
}

export interface CreateProjectPayload {
  nameBn: string;
  nameEn: string;
  slug: string;
  category: InstitutionCategory;
  eiin: string;
  establishedYear: string;
  upazilaDistrictBn: string;
  headNameBn: string;
  headDesignationBn: string;
  mobile: string;
  email: string;
  themePresetId: ProjectThemePresetId;
  layoutPreset: LayoutPresetId;
  seedDemoData: boolean;
}

export interface ProjectBundleExport {
  bundleType: 'edusite_single_project_v1';
  exportedAt: string;
  meta: WebsiteProjectMeta;
  database: SchoolDatabase;
}

export interface WorkspaceBundleExport {
  bundleType: 'edusite_workspace_v1';
  exportedAt: string;
  activeProjectId: string;
  projects: Array<{
    meta: WebsiteProjectMeta;
    database: SchoolDatabase;
  }>;
}

export interface WorkspaceStorageStats {
  totalProjects: number;
  localStorageUsedBytes: number;
  indexedDbSyncedProjects: number;
  totalEstimatedBytes: number;
  quotaPercentage: number;
}
