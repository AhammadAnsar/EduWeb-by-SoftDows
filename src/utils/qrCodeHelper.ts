import QRCode from 'qrcode';
import { SchoolProfile, SeoSettings, StaffMember } from '../types/school';
import { escapeVCardValue, formatSchoolAddress, resolveSchoolBaseUrl } from './schoolCalculators';
import { projectPublicStaffMember } from './publicProjection';

function ensureSafeHttpUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.replace(/\/+$/, '');
  if (trimmed.startsWith('/')) return trimmed;
  return `https://${trimmed}`.replace(/\/+$/, '');
}

/**
 * Generates a crisp, low-density direct profile URL (~45 bytes -> QR Version 3)
 * that scans reliably even on small physical PVC CR80 cards.
 */
export const buildStaffProfileQrUrl = (
  rawStaff: StaffMember,
  profile: SchoolProfile,
  siteBaseUrl?: string,
  seo?: SeoSettings
): string => {
  const resolvedBase = ensureSafeHttpUrl(
    siteBaseUrl || resolveSchoolBaseUrl(profile, seo) || ''
  );
  const encodedId = encodeURIComponent(rawStaff.id);
  if (resolvedBase && /^https?:\/\//i.test(resolvedBase)) {
    return `${resolvedBase}/teachers/?id=${encodedId}`;
  }
  return `https://school.edu.bd/teachers/?id=${encodedId}`;
};

/**
 * Generates a compact, scannable contact QR payload (~110 bytes -> QR Version 5)
 * for institutions that prefer offline contact-save scanning without dense UTF-8 bloat.
 */
export const buildStaffCompactContactPayload = (
  rawStaff: StaffMember,
  profile: SchoolProfile,
  siteBaseUrl?: string,
  seo?: SeoSettings
): string => {
  const staff = projectPublicStaffMember(rawStaff);
  const fullName = staff.nameEn || staff.nameBn || 'Faculty Member';
  const org = profile.nameEn || profile.nameBn || 'School';
  const role = staff.designationEn || staff.designationBn || 'Teacher';
  const phone = (
    staff.publishContactPublicly && staff.mobile
      ? staff.mobile
      : profile.phone || profile.mobile || ''
  ).trim();
  const profileUrl = buildStaffProfileQrUrl(rawStaff, profile, siteBaseUrl, seo);

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCardValue(fullName)}`,
    `ORG:${escapeVCardValue(org)}`,
    `TITLE:${escapeVCardValue(role)}`,
    phone ? `TEL:${escapeVCardValue(phone)}` : '',
    `URL:${escapeVCardValue(profileUrl)}`,
    'END:VCARD'
  ]
    .filter(Boolean)
    .join('\r\n');
};

/**
 * Resolves the optimal QR payload for Teacher/Staff ID cards based on CMS configuration.
 * Defaults to clean low-density Profile URL so QR codes are never overcrowded.
 */
export const buildIdCardQrPayload = (
  rawStaff: StaffMember,
  profile: SchoolProfile,
  options?: {
    qrMode?: 'profile-url' | 'compact-contact';
    seo?: SeoSettings;
    hostingDomain?: string;
  }
): string => {
  const baseUrl = options?.hostingDomain || undefined;
  if (options?.qrMode === 'compact-contact') {
    return buildStaffCompactContactPayload(rawStaff, profile, baseUrl, options?.seo);
  }
  return buildStaffProfileQrUrl(rawStaff, profile, baseUrl, options?.seo);
};

/**
 * Generates an official, public-safe vCard 3.0 string for a teacher/staff member
 * (kept for bio page vCard download compatibility).
 */
export const buildStaffVCardPayload = (
  rawStaff: StaffMember,
  profile: SchoolProfile,
  siteBaseUrl?: string,
  seo?: SeoSettings
): string => {
  const staff = projectPublicStaffMember(rawStaff);
  const resolvedBase = (siteBaseUrl || resolveSchoolBaseUrl(profile, seo)).replace(/\/+$/, '');

  const schoolNameEn = profile.nameEn || profile.nameBn || '';
  const schoolNameBn = profile.nameBn || profile.nameEn || '';
  const eiin = profile.eiin || '';
  const addressText = formatSchoolAddress(profile, 'bn');

  const fullNameEn = staff.nameEn || staff.nameBn || 'Faculty Member';
  const fullNameBn = staff.nameBn || staff.nameEn || '';
  const roleEn = staff.designationEn || staff.designationBn || 'Faculty Member';
  const roleBn = staff.designationBn || '';
  const subject = staff.subjectEn || staff.subjectBn || '';

  const phone = (
    staff.publishContactPublicly && staff.mobile
      ? staff.mobile
      : profile.phone || profile.mobile || ''
  ).trim();
  const email = (
    staff.publishContactPublicly && staff.email ? staff.email : profile.email || ''
  ).trim();

  const profileUrl = resolvedBase
    ? `${resolvedBase}/teachers/?id=${encodeURIComponent(staff.id)}`
    : `/teachers/?id=${encodeURIComponent(staff.id)}`;

  const noteParts = [
    schoolNameBn ? `প্রতিষ্ঠান: ${schoolNameBn}` : '',
    eiin ? `EIIN: ${eiin}` : '',
    roleBn ? `পদবি: ${roleBn}` : '',
    staff.subjectBn ? `বিষয়: ${staff.subjectBn}` : '',
    staff.publishPdsPublicly && staff.pdsId ? `পিডিএস: ${staff.pdsId}` : ''
  ].filter(Boolean);

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCardValue(fullNameEn)}${fullNameBn ? ` (${escapeVCardValue(fullNameBn)})` : ''}`,
    `N:${escapeVCardValue(fullNameEn)};;;;`,
    `ORG:${escapeVCardValue(schoolNameEn)}${eiin ? ` (EIIN ${escapeVCardValue(eiin)})` : ''}`,
    `TITLE:${escapeVCardValue(roleEn)}${subject ? ` - ${escapeVCardValue(subject)}` : ''}`,
    phone ? `TEL;TYPE=WORK,VOICE:${escapeVCardValue(phone)}` : '',
    email ? `EMAIL;TYPE=PREF,INTERNET:${escapeVCardValue(email)}` : '',
    addressText ? `ADR;TYPE=WORK:;;${escapeVCardValue(addressText)};;;;Bangladesh` : '',
    `URL:${escapeVCardValue(profileUrl)}`,
    noteParts.length > 0 ? `NOTE:${escapeVCardValue(noteParts.join(' | '))}` : '',
    'END:VCARD'
  ].filter(Boolean);

  return lines.join('\r\n');
};

/**
 * Generates a high-contrast, crisp QR Data URL with clean Error Correction Level 'L'/'M'
 * to minimize module density and maximize scannability on printed ID cards.
 */
export const generateQrDataUrl = async (
  payload: string,
  options?: {
    darkColor?: string;
    lightColor?: string;
    margin?: number;
    width?: number;
  }
): Promise<string> => {
  try {
    return await QRCode.toDataURL(payload, {
      errorCorrectionLevel: payload.length <= 90 ? 'M' : 'L',
      margin: options?.margin ?? 1,
      width: options?.width ?? 240,
      color: {
        dark: options?.darkColor || '#0f172a',
        light: options?.lightColor || '#ffffff'
      }
    });
  } catch (err) {
    console.error('QR generation failed:', err);
    return '';
  }
};
