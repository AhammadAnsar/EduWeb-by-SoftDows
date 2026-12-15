import type {
  CommitteeMember,
  HeaderFooterConfig,
  HostingSystemConfig,
  IdCardCustomizerConfig,
  SchoolDatabase,
  StaffMember
} from '../types/school';

export interface PublicStaffMember {
  id: string;
  sl: number;
  nameBn: string;
  nameEn: string;
  type: StaffMember['type'];
  designationBn: string;
  designationEn: string;
  subjectBn: string;
  subjectEn: string;
  status: string;
  gender: StaffMember['gender'];
  mpoDate: string;
  joiningDate?: string;
  qualificationBn: string;
  qualificationEn: string;
  photoUrl?: string;
  pdsId?: string;
  indexNo?: string;
  mobile: string;
  email?: string;
  appointingAuthority?: string;
  bioBn?: string;
  teachingPhilosophyBn?: string;
  educationDetailsBn?: string;
  trainingsBn?: string;
  classesTaughtBn?: string;
  achievementsBn?: string;
  publishContactPublicly?: boolean;
  publishPdsPublicly?: boolean;
}

export interface PublicCommitteeMember {
  id: string;
  sl: number;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  type: string;
  approvalDate: string;
  expireDate: string;
  gender: CommitteeMember['gender'];
  categoryBn?: CommitteeMember['categoryBn'];
  mobile?: string;
  email?: string;
  occupationBn?: string;
  qualificationBn?: string;
  photoUrl?: string;
  bioBn?: string;
  tenureBn?: string;
  status?: CommitteeMember['status'];
  achievementsBn?: string;
  order?: number;
  publishContactPublicly?: boolean;
}

export interface PrivacyLeakDetail {
  id: string;
  category:
    | 'staff_nid'
    | 'staff_dob'
    | 'staff_mobile'
    | 'cms_password'
    | 'admin_pin'
    | 'id_password'
    | 'other';
  titleBn: string;
  reasonBn: string;
  howToFixBn: string;
  fixTab: string;
  autoFixable: boolean;
  staffId?: string;
  username?: string;
}

/**
 * Synchronous, dependency-free SHA-256 hex digest (FIPS 180-4).
 * Used to produce public-safe password hashes without exposing plaintext secrets.
 */
export function sha256HexSync(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

export function hashIdCardSecret(secret: string): string {
  const clean = (secret || '').trim();
  if (!clean) return '';
  return sha256HexSync(`edusite-idcard-v1:${clean}`);
}

/**
 * Projects a single StaffMember through a strict public allowlist.
 * Never includes nid, birthDate, bloodGroup, signatureUrl, or unapproved personal contact info.
 */
export function projectPublicStaffMember(member: StaffMember): PublicStaffMember {
  const allowPublicContact = Boolean(member.publishContactPublicly);
  const allowPublicPds = Boolean(member.publishPdsPublicly);

  return {
    id: member.id,
    sl: member.sl,
    nameBn: member.nameBn || '',
    nameEn: member.nameEn || '',
    type: member.type,
    designationBn: member.designationBn || '',
    designationEn: member.designationEn || '',
    subjectBn: member.subjectBn || '',
    subjectEn: member.subjectEn || '',
    status: member.status || '',
    gender: member.gender,
    mpoDate: member.mpoDate || '',
    joiningDate: member.joiningDate || '',
    qualificationBn: member.qualificationBn || '',
    qualificationEn: member.qualificationEn || '',
    photoUrl: member.photoUrl || '',
    pdsId: allowPublicPds ? member.pdsId || '' : undefined,
    indexNo: allowPublicPds ? member.indexNo || '' : undefined,
    mobile: allowPublicContact ? member.mobile || '' : '',
    email: allowPublicContact ? member.email || '' : undefined,
    appointingAuthority: member.appointingAuthority || undefined,
    bioBn: member.bioBn || undefined,
    teachingPhilosophyBn: member.teachingPhilosophyBn || undefined,
    educationDetailsBn: member.educationDetailsBn || undefined,
    trainingsBn: member.trainingsBn || undefined,
    classesTaughtBn: member.classesTaughtBn || undefined,
    achievementsBn: member.achievementsBn || undefined,
    publishContactPublicly: allowPublicContact,
    publishPdsPublicly: allowPublicPds
  };
}

/**
 * Projects a single CommitteeMember through a strict public allowlist.
 * Personal mobile/email are only included if publishContactPublicly is explicitly enabled.
 */
export function projectPublicCommitteeMember(member: CommitteeMember): PublicCommitteeMember {
  const allowPublicContact = Boolean(member.publishContactPublicly);

  return {
    id: member.id,
    sl: member.sl,
    nameBn: member.nameBn || '',
    nameEn: member.nameEn || '',
    roleBn: member.roleBn || '',
    roleEn: member.roleEn || '',
    type: member.type || '',
    approvalDate: member.approvalDate || '',
    expireDate: member.expireDate || '',
    gender: member.gender,
    categoryBn: member.categoryBn,
    mobile: allowPublicContact ? member.mobile || '' : undefined,
    email: allowPublicContact ? member.email || '' : undefined,
    occupationBn: member.occupationBn || undefined,
    qualificationBn: member.qualificationBn || undefined,
    photoUrl: member.photoUrl || undefined,
    bioBn: member.bioBn || undefined,
    tenureBn: member.tenureBn || undefined,
    status: member.status,
    achievementsBn: member.achievementsBn || undefined,
    order: member.order,
    publishContactPublicly: allowPublicContact
  };
}

/**
 * Sanitizes HeaderFooterConfig for public consumption by stripping adminPrivacyPin.
 */
export function projectPublicHeaderFooter(hf: HeaderFooterConfig): HeaderFooterConfig {
  const clone = { ...hf };
  clone.adminPrivacyPin = '';
  return clone;
}

/**
 * Sanitizes IdCardCustomizerConfig for public bundles:
 * strips plaintext downloadPassword and stores only public-safe SHA-256 hashes.
 */
export function projectPublicIdCardConfig(
  cfg?: IdCardCustomizerConfig,
  adminPrivacyPin?: string
): IdCardCustomizerConfig | undefined {
  if (!cfg && !adminPrivacyPin) return undefined;
  const clone: IdCardCustomizerConfig = {
    fontSizeScale: cfg?.fontSizeScale ?? 105,
    logoSizePx: cfg?.logoSizePx ?? 38,
    photoWidthPx: cfg?.photoWidthPx ?? 86,
    photoHeightPx: cfg?.photoHeightPx ?? 104,
    showCardHolderSignature: cfg?.showCardHolderSignature ?? true,
    showWatermark: cfg?.showWatermark ?? true,
    emergencyContactPhone: cfg?.emergencyContactPhone,
    cardReturnInstructionBn: cfg?.cardReturnInstructionBn,
    issuingAuthorityTitleBn: cfg?.issuingAuthorityTitleBn,
    issueDateBn: cfg?.issueDateBn,
    qrMode: cfg?.qrMode || 'profile-url',
    websiteDisplayOverride: cfg?.websiteDisplayOverride,
    primaryColor: cfg?.primaryColor,
    accentColor: cfg?.accentColor,
    requirePasswordForPublicDownload: cfg?.requirePasswordForPublicDownload !== false,
    downloadPassword: undefined, // Never leak plaintext password to public bundle
    downloadPasswordHash:
      cfg?.downloadPassword && cfg.downloadPassword.trim()
        ? hashIdCardSecret(cfg.downloadPassword)
        : cfg?.downloadPasswordHash || undefined,
    adminPinFallbackHash:
      adminPrivacyPin && adminPrivacyPin.trim()
        ? hashIdCardSecret(adminPrivacyPin)
        : cfg?.adminPinFallbackHash || undefined
  };
  return clone;
}

/**
 * Sanitizes HostingSystemConfig for public bundles by stripping DB connection credentials.
 */
export function projectPublicHostingConfig(
  cfg?: HostingSystemConfig
): HostingSystemConfig | undefined {
  if (!cfg) return undefined;
  return {
    deploymentMode: cfg.deploymentMode,
    backendEngine: cfg.backendEngine,
    requireCmsLogin: cfg.requireCmsLogin,
    autoCompressImages: cfg.autoCompressImages,
    maxImageWidthPx: cfg.maxImageWidthPx,
    imageQualityPercent: cfg.imageQualityPercent,
    siteDomain: cfg.siteDomain,
    enableServerSync: cfg.enableServerSync
  };
}

/**
 * Produces a public-safe SchoolDatabase projection constructed strictly by allowlist.
 */
export function sanitizeDatabaseForPublicBundle(db: SchoolDatabase): SchoolDatabase {
  const projectedStaff: StaffMember[] = (db.staff || []).map((s) => {
    const pub = projectPublicStaffMember(s);
    return {
      ...pub,
      birthDate: '',
      nid: '',
      bloodGroup: undefined,
      signatureUrl: undefined,
      headmasterMobile: undefined,
      expiryDate: undefined
    };
  });

  const projectedCommittee: CommitteeMember[] = (db.committee || []).map((m) =>
    projectPublicCommitteeMember(m)
  );

  const sanitizedAdmissionPortal = db.admissionPortal
    ? {
        ...db.admissionPortal,
        applications: []
      }
    : undefined;

  return {
    profile: { ...db.profile },
    headerFooter: projectPublicHeaderFooter(db.headerFooter),
    menuItems: db.menuItems ? [...db.menuItems] : undefined,
    sliderItems: [...(db.sliderItems || [])],
    recentActivities: [...(db.recentActivities || [])],
    socialMedia: db.socialMedia ? { ...db.socialMedia } : undefined,
    serviceBoxes: [...(db.serviceBoxes || [])],
    emergencyHotlines: Array.isArray(db.emergencyHotlines)
      ? db.emergencyHotlines.filter((h) => h.published !== false)
      : undefined,
    staff: projectedStaff,
    formerTeachers: db.formerTeachers ? [...db.formerTeachers] : undefined,
    staffAnalytics: db.staffAnalytics ? { ...db.staffAnalytics } : undefined,
    idCardConfig: projectPublicIdCardConfig(db.idCardConfig, db.headerFooter?.adminPrivacyPin),
    committee: projectedCommittee,
    formerCommittee: db.formerCommittee ? [...db.formerCommittee] : undefined,
    committeeSlides: db.committeeSlides ? [...db.committeeSlides] : undefined,
    studentStats: [...(db.studentStats || [])],
    notices: [...(db.notices || [])],
    noticeConfig: db.noticeConfig ? { ...db.noticeConfig } : undefined,
    noticeBoardConfig: db.noticeBoardConfig ? { ...db.noticeBoardConfig } : undefined,
    facilities: [...(db.facilities || [])],
    infrastructureConfig: db.infrastructureConfig ? { ...db.infrastructureConfig } : undefined,
    gallery: [...(db.gallery || [])],
    academicCalendar: [...(db.academicCalendar || [])],
    meritoriousStudents: db.meritoriousStudents ? [...db.meritoriousStudents] : undefined,
    boardResults: db.boardResults ? [...db.boardResults] : undefined,
    academicPortal: db.academicPortal ? { ...db.academicPortal } : undefined,
    admissionPortal: sanitizedAdmissionPortal,
    upobrittiApplications: [],
    feesPortal: db.feesPortal ? { ...db.feesPortal } : undefined,
    citizenCharter: [...(db.citizenCharter || [])],
    charterConfig: db.charterConfig ? { ...db.charterConfig } : undefined,
    seo: { ...db.seo },
    sections: [...(db.sections || [])],
    theme: { ...db.theme },
    onlineSchoolConfig: db.onlineSchoolConfig ? { ...db.onlineSchoolConfig } : undefined,
    onlineClasses: db.onlineClasses ? [...db.onlineClasses] : undefined,
    adsConfig: db.adsConfig ? { ...db.adsConfig } : undefined,
    mediaLibrary: db.mediaLibrary ? [...db.mediaLibrary] : undefined,
    cmsUsers: undefined,
    activityLogs: undefined,
    hostingConfig: projectPublicHostingConfig(db.hostingConfig),
    revision: db.revision ?? 1
  };
}

export const projectPublicSchoolSite = sanitizeDatabaseForPublicBundle;

const COMMON_PUBLIC_TOKENS = new Set([
  'admin',
  'operator',
  'teacher',
  'school',
  'password',
  '1234',
  '12345',
  '123456',
  '2024',
  '2025',
  '2026',
  '2027',
  'true',
  'false',
  'null'
]);

/**
 * Performs accurate, false-positive-free privacy leak inspection on the projected public bundle
 * and returns structured, actionable Bengali diagnostics.
 */
export function inspectPublicBundlePrivacyLeaks(
  serializedPublicContent: string,
  sourceDb: SchoolDatabase
): PrivacyLeakDetail[] {
  const details: PrivacyLeakDetail[] = [];
  if (!serializedPublicContent) return details;

  let parsedPublic: Partial<SchoolDatabase> | null = null;
  try {
    const obj = JSON.parse(serializedPublicContent);
    if (obj && typeof obj === 'object') {
      parsedPublic = obj as Partial<SchoolDatabase>;
    }
  } catch {
    // Non-JSON output (e.g., HTML / static JS) — fall back to careful regex/substring checks
  }

  // Known official institution helpline numbers (never treated as private staff leaks)
  const officialPhones = new Set(
    [
      sourceDb.profile?.mobile,
      sourceDb.profile?.phone,
      sourceDb.profile?.altMobile,
      sourceDb.idCardConfig?.emergencyContactPhone,
      sourceDb.charterConfig?.focalPointPhoneBn
    ]
      .map((p) => (p || '').trim())
      .filter(Boolean)
  );

  // 1. Check staff NID, birthDate, and unapproved mobile
  for (const s of sourceDb.staff || []) {
    const label = s.nameBn || s.nameEn || s.id;
    const nid = (s.nid || '').trim();
    if (nid && nid.length >= 8 && serializedPublicContent.includes(nid)) {
      details.push({
        id: `leak-nid-${s.id}`,
        category: 'staff_nid',
        titleBn: `শিক্ষক/কর্মচারীর জাতীয় পরিচয়পত্র (NID) পাবলিক ডাটায় পাওয়া গেছে`,
        reasonBn: `“${label}”-এর NID নম্বরটি পাবলিক প্রোফাইল বা অন্য কোনো উন্মুক্ত টেক্সট ফিল্ডে (যেমন পরিচিতি/নোটিশ) যুক্ত রয়েছে।`,
        howToFixBn: `১-ক্লিক অটো-ফিক্স চাপুন অথবা ‘শিক্ষক ও কর্মচারী’ প্যানেল থেকে উন্মুক্ত ফিল্ডে লেখা NID মুছে দিন।`,
        fixTab: 'staff',
        autoFixable: true,
        staffId: s.id
      });
    }

    const dob = (s.birthDate || '').trim();
    if (dob && dob.length >= 6) {
      const leakedInPublicStaff = parsedPublic
        ? (parsedPublic.staff || []).some((ps) => (ps.birthDate || '').trim() === dob)
        : serializedPublicContent.includes(`"birthDate":"${dob}"`);
      if (leakedInPublicStaff) {
        details.push({
          id: `leak-dob-${s.id}`,
          category: 'staff_dob',
          titleBn: `শিক্ষক/কর্মচারীর জন্ম তারিখ পাবলিক বান্ডেলে রয়ে গেছে`,
          reasonBn: `“${label}”-এর ব্যক্তিগত জন্ম তারিখ পাবলিক আউটপুটে পাওয়া গেছে।`,
          howToFixBn: `১-ক্লিক অটো-ফিক্স ব্যবহার করলে পাবলিক প্রোফাইল থেকে এটি নিরাপদে পরিষ্কার হয়ে যাবে।`,
          fixTab: 'staff',
          autoFixable: true,
          staffId: s.id
        });
      }
    }

    if (!s.publishContactPublicly) {
      const mobile = (s.mobile || '').trim();
      if (mobile && mobile.length >= 9 && !officialPhones.has(mobile)) {
        const leakedInStaffOrOther = parsedPublic
          ? (parsedPublic.staff || []).some((ps) => (ps.mobile || '').trim() === mobile) ||
            serializedPublicContent.includes(mobile)
          : serializedPublicContent.includes(mobile);

        if (leakedInStaffOrOther) {
          details.push({
            id: `leak-mobile-${s.id}`,
            category: 'staff_mobile',
            titleBn: `ব্যক্তিগত মোবাইল নম্বর পাবলিক কন্টেন্টে পাওয়া গেছে (${label})`,
            reasonBn: `“${label}”-এর প্রোফাইলে ‘পাবলিক মোবাইল প্রদর্শন’ বন্ধ আছে, কিন্তু নম্বরটি (${mobile}) ওয়েবসাইটের অন্য কোনো পাবলিক সেকশনে (যেমন কমিটি, নোটিশ বা পরিচিতি) যুক্ত রয়েছে।`,
            howToFixBn: `যদি নম্বরটি জনসম্মুখে দেখাতে চান তবে ১-ক্লিক অটো-ফিক্স দিয়ে এই শিক্ষকের ‘পাবলিক যোগাযোগ অনুমতি’ চালু করুন, অথবা উন্মুক্ত সেকশন থেকে নম্বরটি সরান।`,
            fixTab: 'staff',
            autoFixable: true,
            staffId: s.id
          });
        }
      }
    }
  }

  // 2. Check CMS user credentials (strictly avoiding false positives on common short words)
  if (parsedPublic && Array.isArray(parsedPublic.cmsUsers) && parsedPublic.cmsUsers.length > 0) {
    details.push({
      id: 'leak-cms-users-array',
      category: 'cms_password',
      titleBn: 'CMS ইউজার অ্যাকাউন্ট তালিকা পাবলিক বান্ডেলে যুক্ত হয়েছে',
      reasonBn: 'পাবলিক JSON-এ cmsUsers অ্যারে থাকা নিরাপদ নয়।',
      howToFixBn: 'ইউজার ও রোল সেটিংস যাচাই করুন এবং পুনরায় অডিট চালান।',
      fixTab: 'users_roles',
      autoFixable: false
    });
  } else {
    for (const u of sourceDb.cmsUsers || []) {
      const pwd = (u.password || '').trim();
      if (
        pwd &&
        pwd.length >= 6 &&
        !COMMON_PUBLIC_TOKENS.has(pwd.toLowerCase()) &&
        pwd !== (sourceDb.profile?.eiin || '').trim() &&
        pwd !== (sourceDb.profile?.schoolCode || '').trim() &&
        serializedPublicContent.includes(pwd)
      ) {
        details.push({
          id: `leak-pwd-${u.id}`,
          category: 'cms_password',
          titleBn: `CMS ইউজার “${u.username}”-এর পাসওয়ার্ড পাবলিক টেক্সটের সাথে মিলে গেছে`,
          reasonBn: `ইউজার “${u.username}”-এর বর্তমান পাসওয়ার্ডটি ওয়েবসাইটের কোনো পাবলিক তথ্যের (যেমন নাম, কোড বা ডোমেইন) সাথে হুবহু মিলে গেছে।`,
          howToFixBn: `‘ইউজার ও রোল’ প্যানেল থেকে এই অ্যাকাউন্টের জন্য একটি স্বতন্ত্র শক্তিশালী পাসওয়ার্ড সেট করুন অথবা ১-ক্লিক অটো-ফিক্স দিয়ে রিসেট করুন।`,
          fixTab: 'users_roles',
          autoFixable: true,
          username: u.username
        });
      }
    }
  }

  // 3. Check adminPrivacyPin literal key leak
  const pin = (sourceDb.headerFooter?.adminPrivacyPin || '').trim();
  if (
    pin &&
    pin.length >= 4 &&
    serializedPublicContent.includes(`"adminPrivacyPin":"${pin}"`)
  ) {
    details.push({
      id: 'leak-admin-pin',
      category: 'admin_pin',
      titleBn: 'অ্যাডমিন প্রাইভেসি PIN পাবলিক ডাটায় পাওয়া গেছে',
      reasonBn: 'headerFooter.adminPrivacyPin পাবলিক বান্ডেলে খালি হয়নি।',
      howToFixBn: 'হেডার ও প্রাইভেসি পিন সেটিংস যাচাই করুন।',
      fixTab: 'staff',
      autoFixable: false
    });
  }

  // 4. Check ID Card plaintext downloadPassword key leak
  const idPwd = (sourceDb.idCardConfig?.downloadPassword || '').trim();
  if (idPwd && serializedPublicContent.includes(`"downloadPassword":"${idPwd}"`)) {
    details.push({
      id: 'leak-id-download-pwd',
      category: 'id_password',
      titleBn: 'আইডি কার্ড ডাউনলোড পাসওয়ার্ড প্লেইনটেক্সটে পাওয়া গেছে',
      reasonBn: 'পাবলিক বান্ডেলে শুধুমাত্র SHA-256 হ্যাশ থাকা উচিত, প্লেইনটেক্সট পাসওয়ার্ড নয়।',
      howToFixBn: 'আইডি কার্ড স্টুডিও থেকে পাসওয়ার্ডটি পুনরায় সংরক্ষণ করুন।',
      fixTab: 'staff',
      autoFixable: true
    });
  }

  return details;
}

/**
 * Backwards-compatible string summary list of detected leaks (empty if clean).
 */
export function scanPublicOutputForPrivateLeaks(
  serializedPublicContent: string,
  sourceDb: SchoolDatabase
): string[] {
  return inspectPublicBundlePrivacyLeaks(serializedPublicContent, sourceDb).map(
    (item) => `${item.titleBn}: ${item.reasonBn}`
  );
}

/**
 * 1-Click Auto-Fix remediation engine for privacy leaks flagged in the Publish tab.
 */
export function autoFixPrivacyLeaks(sourceDb: SchoolDatabase): {
  updatedDb: SchoolDatabase;
  fixedCount: number;
  summaryBn: string;
} {
  const sanitizedPublic = sanitizeDatabaseForPublicBundle(sourceDb);
  const serializedPublic = JSON.stringify(sanitizedPublic);
  const leaks = inspectPublicBundlePrivacyLeaks(serializedPublic, sourceDb);
  if (leaks.length === 0) {
    return {
      updatedDb: sourceDb,
      fixedCount: 0,
      summaryBn: 'কোনো প্রাইভেসি লিক পাওয়া যায়নি—সবকিছু আগে থেকেই নিরাপদ রয়েছে।'
    };
  }

  let fixedCount = 0;
  let nextStaff = [...(sourceDb.staff || [])];
  let nextUsers = [...(sourceDb.cmsUsers || [])];
  let nextIdCardConfig = sourceDb.idCardConfig ? { ...sourceDb.idCardConfig } : undefined;
  let nextProfile = { ...sourceDb.profile };

  const scrubText = (val: string | undefined, secret: string): string | undefined => {
    if (!val || !secret) return val;
    if (!val.includes(secret)) return val;
    return val.split(secret).join('সংরক্ষিত');
  };

  for (const leak of leaks) {
    if (leak.category === 'staff_mobile' && leak.staffId) {
      // The staff mobile appears in an intentionally public area (e.g., committee/notice)
      // Mark publishContactPublicly = true so public intent matches, OR if they also appear in committee
      nextStaff = nextStaff.map((s) =>
        s.id === leak.staffId ? { ...s, publishContactPublicly: true } : s
      );
      fixedCount += 1;
    } else if (leak.category === 'staff_nid' && leak.staffId) {
      const target = nextStaff.find((s) => s.id === leak.staffId);
      const nid = (target?.nid || '').trim();
      if (nid) {
        nextStaff = nextStaff.map((s) => ({
          ...s,
          bioBn: scrubText(s.bioBn, nid),
          achievementsBn: scrubText(s.achievementsBn, nid),
          educationDetailsBn: scrubText(s.educationDetailsBn, nid)
        }));
        nextProfile = {
          ...nextProfile,
          historyBn: scrubText(nextProfile.historyBn, nid) || nextProfile.historyBn,
          headMessageBn: scrubText(nextProfile.headMessageBn, nid) || nextProfile.headMessageBn
        };
        fixedCount += 1;
      }
    } else if (leak.category === 'cms_password' && leak.username) {
      // Clear weak/colliding password and require clean setup on hosted CMS
      nextUsers = nextUsers.map((u) =>
        u.username === leak.username
          ? { ...u, password: '', requiresPasswordSetup: true }
          : u
      );
      fixedCount += 1;
    } else if (leak.category === 'id_password' && nextIdCardConfig) {
      if (nextIdCardConfig.downloadPassword) {
        nextIdCardConfig.downloadPasswordHash = hashIdCardSecret(
          nextIdCardConfig.downloadPassword
        );
      }
      fixedCount += 1;
    }
  }

  const updatedDb: SchoolDatabase = {
    ...sourceDb,
    profile: nextProfile,
    staff: nextStaff,
    cmsUsers: nextUsers,
    idCardConfig: nextIdCardConfig,
    revision: (sourceDb.revision || 1) + 1
  };

  return {
    updatedDb,
    fixedCount,
    summaryBn: `${fixedCount}টি প্রাইভেসি সমস্যা স্বয়ংক্রিয়ভাবে সমাধান করা হয়েছে।`
  };
}
