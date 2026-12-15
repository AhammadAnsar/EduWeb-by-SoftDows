export type PageRoute =
  | '/'
  | '/about/'
  | '/teachers/'
  | '/committee/'
  | '/former-committee/'
  | '/students/'
  | '/meritorious/'
  | '/academics/'
  | '/academic/overview/'
  | '/academic/classes/'
  | '/academic/curriculum/'
  | '/academic/syllabus/'
  | '/academic/routine/'
  | '/academic/exam-routine/'
  | '/academic/calendar/'
  | '/academic/assessment/'
  | '/academic/results/'
  | '/academic/resources/'
  | '/academic/policies/'
  | '/academic/documents/'
  | '/notices/'
  | '/facilities/'
  | '/charter/'
  | '/gallery/'
  | '/admission/'
  | '/admission/form'
  | '/upobritti/form'
  | '/fees/'
  | '/contact/'
  | '/online-school/'
  | '/privacy-policy/'
  | '/terms/'
  | '/disclaimer/'
  | '/cms'
  | '/studio';

export type HeroBannerTextPosition = 'top' | 'bottom' | 'none';

export interface HeroBannerSlideItem {
  id: string;
  imageUrl: string;
  titleBn: string;
  titleEn?: string;
  subtitleBn?: string;
  subtitleEn?: string;
  textPosition?: 'inherit' | HeroBannerTextPosition;
}

export type HeroBannerFitMode = 'smart_contain' | 'natural_auto' | 'cover_balanced';
export type HeroBannerTransitionStyle =
  | 'random'
  | 'wipe'
  | 'split'
  | 'reveal'
  | 'random_bars'
  | 'page_curl'
  | 'dissolve'
  | 'peel_off'
  | 'curtains'
  | 'fracture'
  | 'crush'
  | 'ripple'
  | 'honeycomb'
  | 'switch'
  | 'flip'
  | 'cinematic_fade'
  | 'silk_glide'
  | 'soft_reveal';

export interface SchoolProfile {
  nameBn: string;
  nameEn: string;
  eiin: string;
  schoolCode: string;
  estDate: string;
  type: string;
  level: string; // মাধ্যমিক, নিম্ন মাধ্যমিক
  management: string; // বেসরকারি
  mpoStatus: string;
  mpoDateLowerSecondary: string;
  mpoDateSecondary: string;
  recognitionValidUntil: string;

  // Head of Institution
  headStaffId?: string;
  headNameBn: string;
  headNameEn: string;
  headDesignationBn: string;
  headDesignationEn: string;
  headMessageBn: string;
  headMessageEn: string;
  headPhoto: string;
  headSubRoleBn?: string;
  headSubRoleEn?: string;
  headLinkTextBn?: string;
  headLinkTextEn?: string;

  // President / Chairman of Managing Committee
  chairmanCommitteeId?: string;
  secretaryCommitteeId?: string;
  chairmanNameBn: string;
  chairmanNameEn: string;
  chairmanDesignationBn: string;
  chairmanDesignationEn: string;
  chairmanMessageBn: string;
  chairmanMessageEn: string;
  chairmanPhoto: string;
  chairmanSubRoleBn?: string;
  chairmanSubRoleEn?: string;
  chairmanLinkTextBn?: string;
  chairmanLinkTextEn?: string;
  defaultLanguage?: 'bn' | 'en';

  logoUrl: string;
  faviconUrl: string;
  heroBannerUrl: string;
  heroBannerSlides?: HeroBannerSlideItem[];
  heroBannerFitMode?: HeroBannerFitMode;
  heroBannerTransition?: HeroBannerTransitionStyle;
  heroBannerTextPosition?: HeroBannerTextPosition;
  heroBannerIntervalMs?: number;
  showHeroBanner?: boolean;
  facultyGroupPhotoUrl?: string;
  showFacultyHero?: boolean;
  facultyHeroCaptionBn?: string;

  // Address info
  division: string;
  district: string;
  upazila: string;
  postOffice: string;
  postCode: string;
  union: string;
  ward: string;
  mouza: string;
  village: string;
  constituencyName: string;
  constituencyNo: string;

  // Contact
  phone: string;
  mobile: string;
  altMobile: string;
  email: string;
  website: string;

  // Institutional narratives
  historyBn: string;
  historyEn: string;
  historyImageUrl?: string;
  historyImageCaptionBn?: string;
  missionBn: string;
  missionEn: string;
  visionBn: string;
  visionEn: string;

  // Land info from BANBEIS
  totalLandDecimals: number;
  khatianNos: string;
  dagNos: string;
  buildingCoveragePercent: number;
  playgroundCoveragePercent: number;
  shahidMinarCoveragePercent: number;

  // Glorious Education & Heritage Section Background & Vector Customization
  heritageBgMode?: 'vector' | 'image' | 'image_with_vector';
  heritageVectorPreset?: 'classic_heritage' | 'architectural_waves' | 'botanical_emerald';
  heritageBgImageUrl?: string;
  heritageOverlayOpacity?: number;

  // Additional Custom Historical Milestones (Complementing auto-mapped BANBEIS dates)
  historyMilestones?: HistoricalMilestone[];

  // Optional legacy/dynamic statistics & news
  breakingNews?: string;
  breakingNewsEn?: string;
  totalBuildings?: number;
  totalClassrooms?: number;
  multimediaClassrooms?: number;
  totalComputers?: number;
  libraryBooks?: number;
}

export interface HistoricalMilestone {
  id: string;
  yearBn: string;
  titleBn: string;
  descriptionBn: string;
  badgeBn?: string;
}

export interface MenuFolder {
  id: string;
  labelBn: string;
  labelEn?: string;
  iconName?: string;
  order: number;
}

export interface HeaderAdsConfig {
  enabled: boolean;
  type: 'image_link' | 'custom_html';
  imageUrl?: string;
  targetUrl?: string;
  openInNewTab?: boolean;
  htmlContent?: string;
  bannerHeightPx?: number;
}

export interface FooterBadgeItem {
  id: string;
  labelBn: string;
  valueBn: string;
  url?: string;
  bgVariant?: 'emerald' | 'amber' | 'slate' | 'sky' | 'rose';
}

export interface FooterGovLinkItem {
  id: string;
  titleBn: string;
  url: string;
  visible?: boolean;
}

export interface FooterQuickLinkItem {
  id: string;
  titleBn: string;
  labelBn?: string;
  route: PageRoute | string;
  isExternal?: boolean;
  openInNewTab?: boolean;
  visible?: boolean;
}

export interface CustomTopMenuItem {
  id: string;
  labelBn: string;
  url: string;
  iconName?: string;
  visible: boolean;
  order: number;
  openInNewTab?: boolean;
}

export interface CustomFooterMenuItem {
  id: string;
  labelBn: string;
  url: string;
  visible: boolean;
  order: number;
  openInNewTab?: boolean;
}

export type AdPlacementZoneId =
  | 'header_bottom'
  | 'home_infeed'
  | 'page_bottom'
  | 'footer_top';

export type AdSlotMode = 'adsense' | 'other_network' | 'custom_banner' | 'custom_html';

export type MonetizationProviderType = 'adsense' | 'other_network' | 'custom_model';

export interface AdSlotConfig {
  id: AdPlacementZoneId;
  nameBn: string;
  descriptionBn: string;
  recommendedSizeBn: string;
  enabled: boolean;
  mode: AdSlotMode;
  // Google AdSense settings
  adSlotId?: string;
  adFormat?: 'auto' | 'horizontal' | 'rectangle';
  fullWidthResponsive?: boolean;
  // Other Ad Network settings
  networkSlotId?: string;
  networkEmbedCode?: string;
  // Custom Image Banner settings
  imageUrl?: string;
  targetUrl?: string;
  altText?: string;
  openInNewTab?: boolean;
  // Custom HTML / Script settings
  htmlContent?: string;
  // Layout, device visibility & CLS safety
  showOnDesktop?: boolean;
  showOnMobile?: boolean;
  minHeightPx?: number;
  maxHeightPx?: number;
}

export type AntiTemplateProfileId =
  | 'editorial_classic'
  | 'academic_showcase'
  | 'notice_centric'
  | 'community_journal';

export interface VisitorProtectionConfig {
  maxAdsPerPageDesktop: number; // 1 - 4 (recommended 2 - 3)
  maxAdsPerPageMobile: number; // 1 - 3 (recommended 1 - 2)
  hideHeaderAdOnMobile: boolean; // Keeps mobile above-the-fold clean
  blockOnSensitivePages: boolean; // Auto-hides ads on admission, fees, contact, legal & 404
  excludedRoutes: string[]; // Additional routes to keep 100% ad-free
  minWordsForAds: number; // Thin-content protection threshold
  cookieConsentNoticeEnabled: boolean; // Non-intrusive cookie/AdSense transparency bar
}

export interface LegalPagesConfig {
  enabled: boolean;
  lastUpdatedDate?: string;
  customPrivacyPolicyBn?: string;
  customTermsBn?: string;
  customDisclaimerBn?: string;
  editorialResponsibilityBn?: string;
}

export interface AdsModuleConfig {
  enabled: boolean; // Master Switch: true = Ads Active, false = Ad-Free
  servicePlan: 'free_with_ads' | 'premium_ad_free';
  selfMonetizationEnabled?: boolean; // Allows Paid users to activate monetization with their own credentials
  monetizationProvider?: MonetizationProviderType;
  // Google AdSense Credentials
  adsensePublisherId: string; // e.g., ca-pub-XXXXXXXXXXXXXXXX
  autoAdsEnabled: boolean;
  adsTxtContent?: string;
  // Other Ad Network Credentials
  otherNetworkName?: string;
  otherNetworkPublisherId?: string;
  otherNetworkScriptUrl?: string;
  otherNetworkHeaderCode?: string;
  // Custom Ads Model Credentials
  customSponsorName?: string;
  customDefaultBannerUrl?: string;
  customDefaultTargetUrl?: string;
  customSponsorNote?: string;
  // Global Display, Visitor Comfort & Policy Settings
  showSponsoredLabel: boolean;
  showDemoPreviewWhenEmpty: boolean;
  infeedAfterSectionOrder?: number;
  visitorProtection?: VisitorProtectionConfig;
  legalPages?: LegalPagesConfig;
  antiTemplateProfile?: AntiTemplateProfileId;
  slots: Record<AdPlacementZoneId, AdSlotConfig>;
}

export interface HeaderFooterConfig {
  // Header Customization
  titleSizeDesktop: 'md' | 'lg' | 'xl' | '2xl';
  titleSizeMobile?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  logoSizeDesktop: 'sm' | 'md' | 'lg' | 'xl';
  logoSizePx?: number; // Custom pixel height/size for desktop header logo (40 - 120)
  logoSizeMobilePx?: number; // Custom pixel height/size for mobile header logo (32 - 76)
  logoDisplayMode?: 'boxed' | 'transparent'; // 'boxed' = placeholder box with bg & border, 'transparent' = pure transparent logo
  headerPadding: 'compact' | 'normal' | 'spacious';
  menuStyle: 'emerald_solid' | 'dark_slate' | 'crimson_accent' | 'white_bordered';
  menuFontSize: 'sm' | 'base' | 'lg';
  showMenuIcons: boolean;

  // Header Ads & Banner (Legacy field synced with adsConfig.slots.header_bottom)
  headerAds?: HeaderAdsConfig;

  // Additional Identity Elements
  darkModeLogoUrl?: string;
  placeholderImageUrl?: string;

  // Dynamic Navigation Menus & Folders
  customMenuFolders?: MenuFolder[];
  topMenuItems?: CustomTopMenuItem[];
  showTopMenu?: boolean;
  footerMenuItems?: CustomFooterMenuItem[];

  // EMS Login Button in Desktop Menu
  showEmsBtn: boolean;
  emsBtnLabelBn: string;
  emsBtnLabelEn: string;
  emsBtnUrl: string;

  // Staff Privacy Access PIN
  adminPrivacyPin: string;

  // Footer & Softdows Branding
  developerBrandName: string;
  developerSiteTitle: string;
  developerTaglineBn: string;
  developerUrl: string;
  downFooterMode?: 'developer' | 'footer_menu' | 'both' | 'copyright_only';

  // Footer Widget: About Institution & Badges
  footerCustomLogoUrl?: string;
  footerAboutTextBn?: string;
  footerBadges?: FooterBadgeItem[];
  footerGovLinks?: FooterGovLinkItem[];
  footerQuickLinks?: FooterQuickLinkItem[];

  topBarSloganBn?: string;
  topBarSloganEn?: string;
  copyrightBn?: string;
  copyrightEn?: string;

  // Free Deployment Claim & Legal Disclaimer
  enableClaimSection: boolean;
  claimBadgeBn: string;
  claimTitleBn: string;
  claimTextBn: string;
  claimButtonLabelBn: string;
  claimUrl: string;
  legalDisclaimerBn: string;
  legalTermsPointsBn: string[];
}

export interface SliderItem {
  id: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  badgeBn: string;
  imageUrl: string;
  ctaTextBn: string;
  ctaRoute: PageRoute;
}

export interface RecentActivityItem {
  id: string;
  titleBn: string;
  titleEn?: string;
  summaryBn: string;
  summaryEn?: string;
  dateBn?: string;
  imageUrl: string;
}

export interface ServiceBoxLink {
  id: string;
  labelBn: string;
  labelEn: string;
  route: PageRoute;
}

export interface ServiceBoxItem {
  id: string;
  titleBn: string;
  titleEn: string;
  headerColor: string;
  iconType: 'students' | 'teachers' | 'downloads' | 'academic' | 'committee' | 'facilities';
  customIconUrl?: string;
  links: ServiceBoxLink[];
  items?: any[];
  footerBtnTextBn: string;
  footerRoute: PageRoute;
}

export type StaffType = 'teaching' | 'non-teaching';
export type GenderType = 'male' | 'female';

export interface StaffMember {
  id: string;
  sl: number;
  nameBn: string;
  nameEn: string;
  type: StaffType;
  designationBn: string;
  designationEn: string;
  subjectBn: string;
  subjectEn: string;
  status: string;
  gender: GenderType;
  birthDate: string;
  nid: string;
  mobile: string;
  mpoDate: string;
  qualificationBn: string;
  qualificationEn: string;
  photoUrl?: string;

  // Extended Professional Portfolio & DSHE Mandatory ID Card Fields
  pdsId?: string; // পিডিএস আইডি
  indexNo?: string; // ইনডেক্স নম্বর (আলাদা ফিল্ড)
  joiningDate?: string; // প্রথম যোগদানের তারিখ
  expiryDate?: string; // মেয়াদোত্তীর্ণ হওয়ার তারিখ (অবসরের তারিখ / কার্ডের মেয়াদ)
  email?: string;
  bloodGroup?: string; // রক্তের গ্রুপ
  appointingAuthority?: string; // নিয়োগকারী কর্তৃপক্ষ (NTRCA / ম্যানেজিং কমিটি / গভর্নিং বডি)
  headmasterMobile?: string; // প্রতিষ্ঠান প্রধানের মোবাইল নম্বর
  signatureUrl?: string; // কার্ডধারীর স্বাক্ষর
  bioBn?: string;
  teachingPhilosophyBn?: string;
  educationDetailsBn?: string;
  trainingsBn?: string;
  classesTaughtBn?: string;
  achievementsBn?: string;
  publishContactPublicly?: boolean;
  publishPdsPublicly?: boolean;
}

export interface FormerTeacher {
  id: string;
  sl: number;
  nameBn: string;
  nameEn: string;
  designationBn: string;
  subjectBn: string;
  tenureBn: string; // যেমন: ১৯৯৪ – ২০২২
  joiningYearBn: string;
  retirementYearBn: string;
  statusBn: 'অবসরপ্রাপ্ত' | 'বদলিকৃত' | 'প্রয়াত (স্মৃতিতে অমর)' | 'অন্যান্য';
  qualificationBn: string;
  photoUrl?: string;
  memoryNoteBn?: string; // অবদান ও স্মৃতিচারণ
  lastContactBn?: string;
}

export interface IdCardCustomizerConfig {
  fontSizeScale: number; // e.g. 100 to 140 (percentage)
  logoSizePx: number; // 32 to 64
  photoWidthPx: number; // 75 to 110
  photoHeightPx: number; // 90 to 130
  showCardHolderSignature: boolean;
  showWatermark: boolean;
  emergencyContactPhone?: string;
  cardReturnInstructionBn?: string;
  issuingAuthorityTitleBn?: string;
  issueDateBn?: string;
  // Enhanced Card Management Studio Fields
  qrMode?: 'profile-url' | 'compact-contact';
  websiteDisplayOverride?: string;
  primaryColor?: string;
  accentColor?: string;
  requirePasswordForPublicDownload?: boolean;
  /** CMS-only plaintext password (stripped during public projection) */
  downloadPassword?: string;
  /** Public-safe SHA-256 digest of downloadPassword */
  downloadPasswordHash?: string;
  /** Public-safe SHA-256 fallback digest derived from adminPrivacyPin when downloadPassword is empty */
  adminPinFallbackHash?: string;
}

export interface StaffAnalyticsConfig {
  totalSanctionedPosts: number;
  teachingSanctioned: number;
  nonTeachingSanctioned: number;
  vacantTeachingPosts: number;
  vacantNonTeachingPosts: number;
  trainedTeacherPercent: number;
  shikkhokBatayonMembers: number;
  femaleStaffCount: number;
  maleStaffCount: number;
}

export interface CommitteeSliderItem {
  id: string;
  titleBn: string;
  subtitleBn: string;
  badgeBn: string;
  imageUrl: string;
  highlightTextBn?: string;
}

export interface CommitteeMember {
  id: string;
  sl: number;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  type: string; // এডহক / নিয়মিত
  approvalDate: string;
  expireDate: string;
  gender: GenderType;
  categoryBn?: 'সভাপতি' | 'সদস্য সচিব' | 'অভিভাবক সদস্য' | 'শিক্ষক প্রতিনিধি' | 'দাতা/প্রতিষ্ঠাতা সদস্য' | 'সাধারণ সদস্য';
  mobile?: string;
  email?: string;
  occupationBn?: string;
  qualificationBn?: string;
  photoUrl?: string;
  bioBn?: string;
  tenureBn?: string;
  status?: 'current' | 'former';
  achievementsBn?: string;
  order?: number;
  publishContactPublicly?: boolean;
}

export interface FormerCommitteeMember {
  id: string;
  sl: number;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  category: 'chairman' | 'member';
  tenureBn: string; // যেমন: ১৯৯৪ – ১৯৯৮
  tenureYears?: string;
  qualificationBn?: string;
  occupationBn?: string;
  photoUrl?: string;
  contributionBn: string;
  statusBn?: 'প্রয়াত (স্মৃতিতে চিরভাস্বর)' | 'জীবিত ও শুভানুধ্যায়ী' | 'সাবেক উপদেষ্টা';
}

export interface ClassStudentStat {
  gradeBn: string;
  gradeEn: string;
  totalStudents: number;
  femaleStudents: number;
  boys?: number;
  girls?: number;
  humanities?: number;
  business?: number;
  science?: number;
  stipendTotal: number;
  stipendFemale: number;
  specialNeeds: number;
}

export type NoticeCategory = 'general' | 'academic' | 'exam' | 'admission';

export interface NoticeItem {
  id: string;
  titleBn: string;
  titleEn: string;
  date: string;
  endDate?: string;
  refNo?: string;
  summaryBn?: string;
  summaryEn?: string;
  category: NoticeCategory;
  isPinned: boolean;
  contentBn: string;
  contentEn: string;
  fileAttachment?: string;
  attachmentFileName?: string;
  externalUrl?: string;
}

export interface NoticeSidebarFeedItem {
  id: string;
  titleBn: string;
  dateBn: string;
  url: string;
  categoryBn?: string;
}

export interface NoticeBoardConfig {
  sidebarTitleBn: string;
  sidebarSubtitleBn: string;
  feedSourceUrl: string;
  wpRestApiUrl: string;
  maxItems: number;
  cacheMinutes: number;
  enableLiveFetch: boolean;
  fallbackNews: NoticeSidebarFeedItem[];
  // Homepage Notice Ticker & Hero Notice Board Scroll Controls
  tickerSpeedSeconds?: number; // Default 60s (20s - 120s)
  tickerScrollMode?: 'continuous' | 'step_slide'; // Marquee vs Step Slide
  tickerPauseOnHover?: boolean; // Default true
  heroNoticeAutoScroll?: boolean; // Optional vertical auto-scroll on Hero Notice Board
  heroNoticeSpeedSeconds?: number; // Default 45s (20s - 120s)
  tickerInfiniteLoop?: boolean;
  heroNoticeInfiniteLoop?: boolean;
}


export interface FacilityItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  iconName: string;
  countBadge?: string;
  imageUrl?: string;
}

export interface SocialMediaPostItem {
  id: string;
  titleBn: string;
  contentBn: string;
  dateBn: string;
  imageUrl: string;
  postUrl?: string;
  likesBn?: string;
  commentsBn?: string;
  sharesBn?: string;
}

export interface SocialMediaConfig {
  pageUrl: string;
  pageNameBn: string;
  followersBn?: string;
  posts: SocialMediaPostItem[];
}

export interface GalleryItem {
  id: string;
  titleBn: string;
  titleEn: string;
  category: 'campus' | 'academic' | 'sports' | 'cultural' | 'national_days';
  imageUrl: string;
  captionBn?: string;
}

export interface AcademicCalendarItem {
  id: string;
  titleBn: string;
  titleEn: string;
  startDate: string;
  endDate: string;
  type: 'exam' | 'holiday' | 'event' | 'admission';
}

export interface MeritoriousStudent {
  id: string;
  nameBn: string;
  nameEn: string;
  examNameBn: string;
  passingYearBn: string;
  gpaBn: string;
  groupBn: string;
  achievementBn: string;
  currentInstitutionBn?: string;
  photoUrl: string;
}

export interface BoardResultStat {
  id: string;
  yearBn: string;
  examNameBn: string;
  totalExaminees: number;
  passed: number;
  gpa5Count: number;
  passRateBn: string;
}

export type CitizenCharterCategory =
  | 'admission_academic'
  | 'hr_management'
  | 'managing_committee'
  | 'others';

export interface CitizenCharterService {
  id?: string;
  sl: number;
  category?: CitizenCharterCategory;
  serviceNameBn: string;
  serviceNameEn?: string;
  locationBn?: string; // প্রাপ্তিস্থান (হাইলাইটেড লাইন)
  documentsBn?: string; // প্রয়োজনীয় কাগজপত্র
  recipientBn?: string; // সেবা গ্রহীতা
  processBn?: string; // সেবা প্রাপ্তির পদ্ধতি
  responsibleOfficerBn: string; // সেবা প্রদানকারী
  requiredTimeBn: string; // সময়সীমা
  feeBn?: string; // ঐচ্ছিক সেবামূল্য
}

export interface CitizenCharterPageConfig {
  topSubtitleBn: string;
  topSubtitleEn: string;
  badgeTitleBn: string;
  badgeTitleEn: string;
  pdfUrl: string;
  pdfButtonLabelBn: string;
  showPdfButton: boolean;
  categoryTitles: {
    admission_academic: string;
    hr_management: string;
    managing_committee: string;
    others: string;
  };
  grsTitleBn: string;
  grsDescriptionBn: string;
  grsButtonTextBn: string;
  showGrsBox: boolean;
  focalPointNameBn?: string;
  focalPointDesignationBn?: string;
  focalPointPhoneBn?: string;
  focalPointEmail?: string;
}

export interface PageSeoItem {
  route: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogImage: string;
  canonicalUrl: string;
  enableSchema: boolean;
  pageSeo?: Record<string, PageSeoItem>;
}

export type SectionBgTone = 'white' | 'slate' | 'tinted' | 'dark';

export interface SectionConfig {
  id: string;
  nameBn: string;
  nameEn: string;
  visible: boolean;
  order: number;
  bgStyle?: SectionBgTone;
  badgeBn?: string;
  titleBn?: string;
  subtitleBn?: string;
  ctaTextBn?: string;
  secondaryTitleBn?: string;
  secondaryBadgeBn?: string;
}

export type ThemePresetId =
  | 'emerald_gold'
  | 'navy_amber'
  | 'maroon_gold'
  | 'teal_coral'
  | 'slate_crimson'
  | 'custom';

export type FontStyleId = 'editorial_serif' | 'modern_sans' | 'classic_bangla';

export type BengaliFontId =
  | 'noto_serif_bengali'
  | 'hind_siliguri'
  | 'noto_sans_bengali'
  | 'tiro_bangla'
  | 'anek_bangla'
  | 'baloo_da_2'
  | 'mina'
  | 'galada';

export type TypographyElementKey =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'body'
  | 'paragraph'
  | 'nav'
  | 'button'
  | 'caption'
  | 'ticker';

export interface TypographyElementRule {
  desktopPx: number;
  mobilePx: number;
  weight: number;
  lineHeight: number;
  customized?: boolean;
}

export interface TypographyConfig {
  headingFontId: BengaliFontId;
  bodyFontId: BengaliFontId;
  autoScaleMobile: boolean;
  mobileScaleRatio: number;
  letterSpacingEm: number;
  elements: Record<TypographyElementKey, TypographyElementRule>;
}

export interface ThemeConfig {
  presetId?: ThemePresetId;
  primaryColor: string;
  primaryDarkColor?: string;
  accentColor: string;
  fontStyle?: FontStyleId;
  typography?: TypographyConfig;
  sectionSpacing?: 'compact' | 'normal' | 'spacious';
  navbarStyle: 'solid' | 'bordered';
  containerWidth: 'normal' | 'wide';
}

export interface MenuItemConfig {
  id: string; // e.g. 'home', 'about', 'teachers', 'committee', etc.
  route: PageRoute | string;
  labelBn: string;
  labelEn: string;
  iconName: string;
  parentGroup?: 'none' | 'about' | 'academic' | 'students' | 'more' | string;
  parentGroupLabelBn?: string;
  parentId?: string; // id of another MenuItemConfig (for direct parent-child nesting)
  folderId?: string; // id of a MenuFolder (for custom user-created folders)
  visible: boolean;
  order: number;
}

export interface BuildingRecord {
  id: string;
  nameBn: string;
  typeBn: string; // পাকা (RCC) / আধাপাকা
  foundationBn: string; // ৩ তলা ভিত / ১ তলা ভিত
  floorsBn: string; // ১ তলা / ২ তলা
  roomsCountBn: string; // যেমন: ৮টি কক্ষ
  agencyBn: string; // শিক্ষা প্রকৌশল অধিদপ্তর (EED) / বিদ্যালয় অর্থায়ন
  conditionBn: string; // ভালো ও সচল
  imageUrl?: string; // ভবনের ছবি (ঐচ্ছিক)
}

export interface RoomAllocationItem {
  id: string;
  roomTypeBn: string; // যেমন: শ্রেণিকক্ষ (৬ষ্ঠ – ১০ম)
  countBn: string; // যেমন: ৬টি কক্ষ
  usageBn: string; // যেমন: নিয়মিত পাঠদান ও শাখা কার্যক্রম
  capacityOrNoteBn: string; // যেমন: বৈদ্যুতিক পাখা, পর্যাপ্ত আলো-বাতাস ও বেঞ্চ সমৃদ্ধ
}

export interface WashAndUtilityStats {
  totalToiletsBn: string;
  boysToiletsBn: string;
  girlsToiletsBn: string;
  staffToiletsBn: string;
  handwashStationsBn: string;
  waterSourceBn: string;
  arsenicStatusBn: string;
  computersCountBn: string;
  multimediaRoomsBn: string;
  internetSpeedBn: string;
  cctvCountBn: string;
  powerSourceBn: string;
  boundaryWallBn: string;
}

export interface CoCurricularItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  badgeBn: string;
  iconName: 'Shield' | 'Trophy' | 'Trees' | 'HeartHandshake' | 'Sparkles';
  highlightsBn?: string[];
  imageUrl?: string; // সহশিক্ষা কার্যক্রমের ছবি (ঐচ্ছিক)
}

export interface InfrastructureConfig {
  buildings: BuildingRecord[];
  roomAllocations: RoomAllocationItem[];
  washAndUtility: WashAndUtilityStats;
  coCurricularItems: CoCurricularItem[];
}

export interface OnlineClassItem {
  id: string;
  titleBn: string;
  subjectBn: string;
  gradeBn: string; // '৬ষ্ঠ শ্রেণি', '৭ম শ্রেণি', '৮ম শ্রেণি', '৯ম শ্রেণি', '১০ম শ্রেণি' বা 'সকল শ্রেণি'
  teacherNameBn: string;
  teacherDesignationBn?: string;
  videoUrl: string; // YouTube, Google Drive, Facebook, or MP4
  thumbnailUrl?: string;
  durationBn?: string;
  dateBn?: string;
  descriptionBn?: string;
  category: 'video' | 'presentation' | 'picture' | 'blog';
  source: 'school' | 'batayon';
  batayonUrl?: string;
  visible: boolean;
  order: number;
}

export interface OnlineSchoolConfig {
  enabled: boolean;
  sectionTitleBn?: string;
  heroTitleBn: string;
  heroSubtitleBn: string;
  enableBatayonLiveFeed: boolean;
  batayonSections: {
    videos: boolean;
    presentations: boolean;
    pictures: boolean;
    blogs: boolean;
  };
  cacheDurationMinutes: number;
}

import type { AcademicPortalConfig } from '../data/academicPortalData';
import type { AdmissionPortalConfig } from '../data/admissionPortalData';
import type { FeesPortalConfig } from '../data/feesPortalData';

export type MediaFolderType =
  | 'banners'
  | 'staff'
  | 'gallery'
  | 'notices'
  | 'documents'
  | 'general';

export interface MediaAssetItem {
  id: string;
  fileName: string;
  titleBn: string;
  url: string;
  mimeType: string;
  folder: MediaFolderType;
  sizeBytes: number;
  originalSizeBytes?: number;
  dimensions?: string;
  uploadedBy: string;
  createdAt: string;
}

export type CmsUserRole = 'super_admin' | 'office_operator' | 'teacher';

export interface CmsUserAccount {
  id: string;
  username: string;
  fullNameBn: string;
  designationBn: string;
  email: string;
  mobile: string;
  role: CmsUserRole;
  password: string;
  status: 'active' | 'suspended';
  allowedModules: string[];
  lastLoginAt?: string;
  createdAt: string;
  isDemoAccount?: boolean;
  requiresPasswordSetup?: boolean;
}

export interface CmsActivityLog {
  id: string;
  userId: string;
  userNameBn: string;
  userRole: CmsUserRole;
  actionBn: string;
  moduleId: string;
  timestamp: string;
}

export interface HostingSystemConfig {
  deploymentMode: 'studio' | 'standalone_cms';
  backendEngine: 'auto' | 'php_mysql' | 'node_server';
  requireCmsLogin: boolean;
  requiresPasswordSetup?: boolean;
  revision?: number;
  autoCompressImages: boolean;
  maxImageWidthPx: number;
  imageQualityPercent: number;
  siteDomain?: string;
  dbHost?: string;
  dbName?: string;
  dbUser?: string;
  dbPrefix?: string;
  enableServerSync?: boolean;
}

export interface EmergencyHotlineRecord {
  id: string;
  numberBn: string;
  dialCode: string;
  titleBn: string;
  urgent?: boolean;
  order: number;
  published: boolean;
}

export interface UpobrittiApplicationRecord {
  id: string;
  trackingId: string;
  submittedAt: string;
  studentNameBn: string;
  studentNameEn: string;
  birthRegNo: string;
  currentClass: string;
  section: string;
  classRoll: string;
  guardianNameBn: string;
  guardianMobile: string;
  paymentMode: 'bank' | 'agent' | 'mfs';
  status: 'pending' | 'recommended' | 'not_recommended';
  remarksBn?: string;
  formData: import('../data/upobrittiSchema').UpobrittiFormData;
}

export interface SchoolDatabase {
  profile: SchoolProfile;
  headerFooter: HeaderFooterConfig;
  menuItems?: MenuItemConfig[];
  sliderItems: SliderItem[];
  recentActivities: RecentActivityItem[];
  socialMedia?: SocialMediaConfig;
  serviceBoxes: ServiceBoxItem[];
  emergencyHotlines?: EmergencyHotlineRecord[];
  staff: StaffMember[];
  formerTeachers?: FormerTeacher[];
  staffAnalytics?: StaffAnalyticsConfig;
  idCardConfig?: IdCardCustomizerConfig;
  committee: CommitteeMember[];
  formerCommittee?: FormerCommitteeMember[];
  committeeSlides?: CommitteeSliderItem[];
  studentStats: ClassStudentStat[];
  notices: NoticeItem[];
  noticeConfig?: NoticeBoardConfig;
  noticeBoardConfig?: NoticeBoardConfig;
  facilities: FacilityItem[];
  infrastructureConfig?: InfrastructureConfig;
  gallery: GalleryItem[];
  academicCalendar: AcademicCalendarItem[];
  meritoriousStudents?: MeritoriousStudent[];
  boardResults?: BoardResultStat[];
  academicPortal?: AcademicPortalConfig;
  admissionPortal?: AdmissionPortalConfig;
  upobrittiApplications?: UpobrittiApplicationRecord[];
  feesPortal?: FeesPortalConfig;
  citizenCharter: CitizenCharterService[];
  charterConfig?: CitizenCharterPageConfig;
  seo: SeoSettings;
  sections: SectionConfig[];
  theme: ThemeConfig;
  onlineSchoolConfig?: OnlineSchoolConfig;
  onlineClasses?: OnlineClassItem[];
  adsConfig?: AdsModuleConfig;
  mediaLibrary?: MediaAssetItem[];
  cmsUsers?: CmsUserAccount[];
  activityLogs?: CmsActivityLog[];
  hostingConfig?: HostingSystemConfig;
  revision?: number;
}
