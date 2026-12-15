import { jsPDF } from 'jspdf';
import {
  HostingSystemConfig,
  IdCardCustomizerConfig,
  SchoolDatabase,
  SchoolProfile,
  SeoSettings,
  StaffMember
} from '../types/school';
import { buildIdCardQrPayload, generateQrDataUrl } from './qrCodeHelper';
import {
  hashIdCardSecret,
  projectPublicStaffMember,
  sha256HexSync
} from './publicProjection';
import {
  formatSchoolAddress,
  formatShortLocation,
  resolveSchoolBaseUrl
} from './schoolCalculators';

export { hashIdCardSecret, sha256HexSync };

/**
 * Verifies a user-entered password/PIN against the CMS-configured ID Card Download Password
 * (or falls back to the Admin Privacy PIN when no dedicated ID password is configured).
 */
export function verifyIdCardDownloadPassword(
  enteredPassword: string,
  data: SchoolDatabase
): boolean {
  const candidate = (enteredPassword || '').trim();
  if (!candidate) return false;

  const cfg = data.idCardConfig;
  const dedicatedPlain = (cfg?.downloadPassword || '').trim();
  const dedicatedHash = (cfg?.downloadPasswordHash || '').trim();

  // 1. Dedicated ID Card Download Password takes priority
  if (dedicatedPlain) {
    return candidate === dedicatedPlain;
  }
  if (dedicatedHash) {
    return hashIdCardSecret(candidate) === dedicatedHash;
  }

  // 2. Automatic fallback to Admin Privacy PIN
  const adminPinPlain = (data.headerFooter?.adminPrivacyPin || '').trim();
  if (adminPinPlain) {
    return candidate === adminPinPlain;
  }
  const pinFallbackHash = (cfg?.adminPinFallbackHash || '').trim();
  if (pinFallbackHash) {
    return hashIdCardSecret(candidate) === pinFallbackHash;
  }

  // 3. Last-resort fallback to school EIIN if neither password nor PIN is configured
  const eiin = (data.profile?.eiin || '').trim();
  return Boolean(eiin && candidate === eiin);
}

export function isPublicDownloadPasswordRequired(data: SchoolDatabase): boolean {
  return data.idCardConfig?.requirePasswordForPublicDownload !== false;
}

/**
 * Resolves a clean institutional website address for the ID Card front bottom bar.
 */
export function resolveCardWebsiteDisplay(
  profile: SchoolProfile,
  idCardConfig?: Partial<IdCardCustomizerConfig>,
  hostingConfig?: HostingSystemConfig,
  seo?: SeoSettings
): string {
  const override = (idCardConfig?.websiteDisplayOverride || '').trim();
  if (override) {
    return override.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }
  const candidates = [
    profile.website,
    hostingConfig?.siteDomain,
    seo?.canonicalUrl,
    resolveSchoolBaseUrl(profile, seo)
  ];
  for (const c of candidates) {
    const clean = (c || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (clean && clean !== 'localhost') {
      return clean;
    }
  }
  return profile.nameEn || profile.nameBn || 'www.school.edu.bd';
}

export const DEFAULT_ID_CARD_CONFIG: IdCardCustomizerConfig = {
  fontSizeScale: 105,
  logoSizePx: 38,
  photoWidthPx: 86,
  photoHeightPx: 104,
  showCardHolderSignature: true,
  showWatermark: true,
  emergencyContactPhone: '',
  cardReturnInstructionBn:
    'এই পরিচয়পত্রটি প্রতিষ্ঠানের সম্পত্তি। কোথাও পাওয়া গেলে অনুগ্রহপূর্বক উপরে উল্লিখিত ঠিকানায় বা প্রধান শিক্ষকের কার্যালয়ে জমা দেওয়ার জন্য অনুরোধ করা হলো।',
  issuingAuthorityTitleBn: 'প্রধান শিক্ষক',
  issueDateBn: '',
  qrMode: 'profile-url',
  websiteDisplayOverride: '',
  primaryColor: '#005c43',
  accentColor: '#f59e0b',
  requirePasswordForPublicDownload: true
};

export function resolveEffectiveIdCardConfig(
  data: SchoolDatabase,
  override?: Partial<IdCardCustomizerConfig>
): IdCardCustomizerConfig {
  return {
    ...DEFAULT_ID_CARD_CONFIG,
    primaryColor: data.theme?.primaryColor || DEFAULT_ID_CARD_CONFIG.primaryColor,
    accentColor: data.theme?.accentColor || DEFAULT_ID_CARD_CONFIG.accentColor,
    emergencyContactPhone: data.profile.mobile || data.profile.phone || '',
    issuingAuthorityTitleBn: data.profile.headDesignationBn || 'প্রধান শিক্ষক',
    ...(data.idCardConfig || {}),
    ...(override || {})
  };
}

function loadImageSafe(src?: string): Promise<HTMLImageElement | null> {
  if (!src || !src.trim()) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawImageCoverTop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = Math.max(0, (iw - sw) / 2);
  const sy = Math.max(0, Math.min((ih - sh) * 0.18, ih - sh));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.min(dw / iw, dh / ih);
  const rw = iw * scale;
  const rh = ih * scale;
  ctx.drawImage(img, dx + (dw - rw) / 2, dy + (dh - rh) / 2, rw, rh);
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
  align: CanvasTextAlign = 'left'
): number {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  ctx.textAlign = align;
  lines.forEach((line, idx) => {
    let out = line;
    if (idx === maxLines - 1 && words.length > 0 && ctx.measureText(out).width > maxWidth) {
      while (out.length > 3 && ctx.measureText(`${out}…`).width > maxWidth) {
        out = out.slice(0, -1);
      }
      out = `${out}…`;
    }
    ctx.fillText(out, x, y + idx * lineHeight);
  });

  return lines.length * lineHeight;
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 2 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

function darkenHex(hex: string, amount = 0.24): string {
  const clean = (hex || '#005c43').replace('#', '');
  if (clean.length !== 6) return '#004230';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Renders either the Front or Back side of a CR80 (54mm x 85.6mm) Teacher/Staff ID Card
 * onto an ultra-crisp 756x1200 (~355 DPI) canvas with authentic Bengali typography.
 */
export async function renderIdCardSideCanvas(
  rawStaff: StaffMember,
  side: 'front' | 'back',
  data: SchoolDatabase,
  configOverride?: Partial<IdCardCustomizerConfig>
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const SCALE = 3;
  const W = 252 * SCALE; // 756px
  const H = 400 * SCALE; // 1200px

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ক্যানভাস রেন্ডার ইঞ্জিন পাওয়া যায়নি।');
  }

  const staff = projectPublicStaffMember(rawStaff);
  const cfg = resolveEffectiveIdCardConfig(data, configOverride);
  const fontScale = Math.max(0.9, Math.min(1.25, (cfg.fontSizeScale || 105) / 100));
  const primary = cfg.primaryColor || '#005c43';
  const primaryDark = darkenHex(primary, 0.25);
  const accent = cfg.accentColor || '#f59e0b';
  const fontBn = '"Hind Siliguri", "Noto Sans Bengali", "SolaimanLipi", sans-serif';
  const fontMono = '"JetBrains Mono", "Consolas", monospace';

  const isTeaching = staff.type === 'teaching';
  const pdsDisplay =
    staff.publishPdsPublicly && staff.pdsId ? staff.pdsId : 'সংরক্ষিত';
  const indexDisplay =
    staff.publishPdsPublicly && (staff.indexNo || staff.pdsId)
      ? staff.indexNo || staff.pdsId || 'সংরক্ষিত'
      : 'সংরক্ষিত';
  const joiningDateDisplay = staff.joiningDate || 'সংরক্ষিত';
  const mpoDateDisplay = staff.mpoDate || 'প্রযোজ্য নয়';
  const appointingAuthority =
    staff.appointingAuthority ||
    (staff.status?.includes('MPO') ? 'মাউশি / এনটিআরসিএ' : 'পরিচালনা পর্ষদ');
  const headmasterMobile =
    cfg.emergencyContactPhone || data.profile.mobile || data.profile.phone || '';
  const contactMobile =
    staff.publishContactPublicly && staff.mobile
      ? staff.mobile
      : headmasterMobile || 'দপ্তরে সংরক্ষিত';

  const fullAddress = formatSchoolAddress(data.profile, 'bn');
  const shortLoc = formatShortLocation(data.profile);
  const websiteLabel = resolveCardWebsiteDisplay(
    data.profile,
    cfg,
    data.hostingConfig,
    data.seo
  );

  // Load images upfront
  const [logoImg, photoImg] = await Promise.all([
    loadImageSafe(data.profile.logoUrl),
    side === 'front' ? loadImageSafe(staff.photoUrl) : Promise.resolve(null)
  ]);

  let qrImg: HTMLImageElement | null = null;
  if (side === 'back') {
    const qrPayload = buildIdCardQrPayload(rawStaff, data.profile, {
      qrMode: cfg.qrMode || 'profile-url',
      seo: data.seo,
      hostingDomain: data.hostingConfig?.siteDomain
    });
    const qrUrl = await generateQrDataUrl(qrPayload, {
      darkColor: '#0f172a',
      lightColor: '#ffffff',
      margin: 1,
      width: 420
    });
    qrImg = await loadImageSafe(qrUrl);
  }

  // Base white card with subtle rounded outer clip
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  drawRoundedRectPath(ctx, 2, 2, W - 4, H - 4, 24);
  ctx.clip();

  // Background fill
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Watermark
  if (cfg.showWatermark && logoImg) {
    ctx.save();
    ctx.globalAlpha = 0.05;
    drawImageContain(ctx, logoImg, W / 2 - 220, H / 2 - 220, 440, 440);
    ctx.restore();
  }

  if (side === 'front') {
    // 1. Header Banner
    const headerH = 228;
    const headerGrad = ctx.createLinearGradient(0, 0, 0, headerH);
    headerGrad.addColorStop(0, primaryDark);
    headerGrad.addColorStop(1, primary);
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, W, headerH);

    // Accent strip
    ctx.fillStyle = accent;
    ctx.fillRect(0, headerH, W, 9);

    // Logo Circle
    const logoD = Math.min(132, Math.max(90, (cfg.logoSizePx || 38) * 2.8));
    const logoX = 32;
    const logoY = (headerH - logoD) / 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(logoX + logoD / 2, logoY + logoD / 2, logoD / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(logoX + logoD / 2, logoY + logoD / 2, logoD / 2 - 6, 0, Math.PI * 2);
      ctx.clip();
      drawImageContain(ctx, logoImg, logoX + 6, logoY + 6, logoD - 12, logoD - 12);
      ctx.restore();
    }

    // School Name & Location
    const textX = logoX + logoD + 22;
    const textMaxW = W - textX - 24;
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(35 * fontScale)}px ${fontBn}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(truncateText(ctx, data.profile.nameBn || 'শিক্ষা প্রতিষ্ঠান', textMaxW), textX, 34);

    const locEiin = [shortLoc, data.profile.eiin ? `EIIN: ${data.profile.eiin}` : '']
      .filter(Boolean)
      .join(' · ');
    ctx.fillStyle = '#fde68a';
    ctx.font = `600 ${Math.round(23 * fontScale)}px ${fontBn}`;
    ctx.fillText(truncateText(ctx, locEiin, textMaxW), textX, 86);

    // Role Ribbon
    const roleLabel = isTeaching ? 'শিক্ষক পরিচয়পত্র' : 'কর্মচারী পরিচয়পত্র';
    ctx.font = `700 ${Math.round(22 * fontScale)}px ${fontBn}`;
    const roleW = Math.min(textMaxW, ctx.measureText(roleLabel).width + 32);
    ctx.fillStyle = accent;
    drawRoundedRectPath(ctx, textX, 130, roleW, 42, 8);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.textBaseline = 'middle';
    ctx.fillText(roleLabel, textX + 16, 152);

    // 2. Portrait Photo
    const photoW = Math.min(315, Math.max(210, (cfg.photoWidthPx || 86) * 2.95));
    const photoH = Math.min(365, Math.max(255, (cfg.photoHeightPx || 104) * 2.95));
    const photoX = (W - photoW) / 2;
    const photoY = headerH + 34;

    ctx.save();
    drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 22);
    ctx.fillStyle = '#f1f5f9';
    ctx.fill();
    ctx.clip();

    if (photoImg) {
      drawImageCoverTop(ctx, photoImg, photoX, photoY, photoW, photoH);
    } else {
      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(photoX, photoY, photoW, photoH);
      ctx.fillStyle = primary;
      ctx.font = `800 96px ${fontBn}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((staff.nameBn || staff.nameEn || 'T').charAt(0), photoX + photoW / 2, photoY + photoH / 2);
    }
    ctx.restore();

    drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 22);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 6;
    ctx.stroke();

    // 3. Name & Designation
    const nameY = photoY + photoH + 22;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#020617';
    ctx.font = `800 ${Math.round(38 * fontScale)}px ${fontBn}`;
    ctx.fillText(truncateText(ctx, staff.nameBn || staff.nameEn, W - 64), W / 2, nameY);

    const desigText =
      staff.subjectBn && staff.subjectBn !== 'প্রযোজ্য নয়'
        ? `${staff.designationBn} (${staff.subjectBn})`
        : staff.designationBn;
    ctx.fillStyle = primary;
    ctx.font = `700 ${Math.round(28 * fontScale)}px ${fontBn}`;
    ctx.fillText(truncateText(ctx, desigText, W - 64), W / 2, nameY + 52);

    // 4. Clean Structured Details Card
    const boxX = 40;
    const boxW = W - 80;
    const boxY = nameY + 102;
    const boxH = 220;

    ctx.fillStyle = '#f8fafc';
    drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.stroke();

    const frontRows: Array<{ label: string; value: string; mono?: boolean; highlight?: boolean }> = [
      { label: 'পিডিএস আইডি:', value: pdsDisplay, mono: pdsDisplay !== 'সংরক্ষিত' },
      { label: 'যোগদানের তারিখ:', value: joiningDateDisplay, mono: false },
      { label: 'পদের ধরন:', value: staff.status || 'নিয়মিত', mono: false },
      { label: 'যোগাযোগ:', value: contactMobile, mono: /^[0-9+\-\s]+$/.test(contactMobile), highlight: true }
    ];

    const rowH = boxH / frontRows.length;
    frontRows.forEach((row, idx) => {
      const ry = boxY + idx * rowH;
      if (idx > 0) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(boxX + 22, ry);
        ctx.lineTo(boxX + boxW - 22, ry);
        ctx.stroke();
      }
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#475569';
      ctx.font = `600 ${Math.round(25 * fontScale)}px ${fontBn}`;
      ctx.fillText(row.label, boxX + 24, ry + rowH / 2);

      ctx.textAlign = 'right';
      ctx.fillStyle = row.highlight ? primary : '#0f172a';
      ctx.font = row.mono
        ? `700 ${Math.round(24 * fontScale)}px ${fontMono}`
        : `700 ${Math.round(25 * fontScale)}px ${fontBn}`;
      ctx.fillText(truncateText(ctx, row.value, boxW * 0.54), boxX + boxW - 24, ry + rowH / 2);
    });

    // 5. Signatures Row
    const footerBarH = 66;
    const sigBaseY = H - footerBarH - 22;
    ctx.textBaseline = 'bottom';

    if (cfg.showCardHolderSignature) {
      const leftCenterX = 165;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#475569';
      ctx.font = `italic 600 22px ${fontBn}`;
      ctx.fillText(
        truncateText(ctx, (staff.nameBn || '').split(' ').slice(-1)[0] || '', 210),
        leftCenterX,
        sigBaseY - 34
      );
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftCenterX - 105, sigBaseY - 28);
      ctx.lineTo(leftCenterX + 105, sigBaseY - 28);
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.font = `700 21px ${fontBn}`;
      ctx.fillText('কার্ডধারীর স্বাক্ষর', leftCenterX, sigBaseY);
    }

    const rightCenterX = W - 175;
    ctx.textAlign = 'center';
    ctx.fillStyle = primaryDark;
    ctx.font = `italic 700 23px ${fontBn}`;
    ctx.fillText(
      truncateText(ctx, (data.profile.headNameBn || '').split(' ').slice(0, 2).join(' '), 230),
      rightCenterX,
      sigBaseY - 34
    );
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(rightCenterX - 115, sigBaseY - 28);
    ctx.lineTo(rightCenterX + 115, sigBaseY - 28);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 21px ${fontBn}`;
    ctx.fillText(
      truncateText(
        ctx,
        cfg.issuingAuthorityTitleBn || data.profile.headDesignationBn || 'প্রধান শিক্ষক',
        235
      ),
      rightCenterX,
      sigBaseY
    );

    // 6. Bottom Bar: Institution Website Address (NO repeated ID / SL)
    const barGrad = ctx.createLinearGradient(0, H - footerBarH, W, H);
    barGrad.addColorStop(0, primaryDark);
    barGrad.addColorStop(0.5, primary);
    barGrad.addColorStop(1, primaryDark);
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, H - footerBarH, W, footerBarH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, H - footerBarH, W, 4);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 24px ${fontMono}`;
    ctx.fillText(truncateText(ctx, websiteLabel, W - 48), W / 2, H - footerBarH / 2 + 2);
  } else {
    // ================= BACK SIDE =================
    const topH = 128;
    const topGrad = ctx.createLinearGradient(0, 0, W, 0);
    topGrad.addColorStop(0, primaryDark);
    topGrad.addColorStop(0.5, primary);
    topGrad.addColorStop(1, primaryDark);
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, topH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, topH, W, 6);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#fde68a';
    ctx.font = `800 ${Math.round(30 * fontScale)}px ${fontBn}`;
    ctx.fillText('দাপ্তরিক পরিচয় ও ভেরিফিকেশন তথ্য', W / 2, 24);

    const subHeader = `${data.profile.nameBn}${data.profile.eiin ? ` · EIIN: ${data.profile.eiin}` : ''}`;
    ctx.fillStyle = '#e2f7f0';
    ctx.font = `600 ${Math.round(23 * fontScale)}px ${fontBn}`;
    ctx.fillText(truncateText(ctx, subHeader, W - 56), W / 2, 74);

    // Back Info Rows (STRICT: Index Number + MPO Date ONLY)
    const backRows: Array<{ label: string; value: string; mono?: boolean; highlight?: boolean }> = [
      { label: 'নিয়োগকারী কর্তৃপক্ষ:', value: appointingAuthority },
      { label: 'শিক্ষাগত যোগ্যতা:', value: staff.qualificationBn || 'সংরক্ষিত' },
      { label: 'ইনডেক্স নম্বর:', value: indexDisplay, mono: indexDisplay !== 'সংরক্ষিত' },
      { label: 'এমপিও তারিখ:', value: mpoDateDisplay }
    ];
    if (headmasterMobile) {
      backRows.push({
        label: 'প্রতিষ্ঠান প্রধানের মোবাইল:',
        value: headmasterMobile,
        mono: true,
        highlight: true
      });
    }

    let curY = topH + 34;
    const rowStep = 58;
    backRows.forEach((row) => {
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = `600 ${Math.round(24 * fontScale)}px ${fontBn}`;
      ctx.fillText(row.label, 42, curY + 24);

      ctx.textAlign = 'right';
      ctx.fillStyle = row.highlight ? primary : '#0f172a';
      ctx.font = row.mono
        ? `700 ${Math.round(23 * fontScale)}px ${fontMono}`
        : `700 ${Math.round(24 * fontScale)}px ${fontBn}`;
      ctx.fillText(truncateText(ctx, row.value, W * 0.5), W - 42, curY + 24);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(42, curY + rowStep - 6);
      ctx.lineTo(W - 42, curY + rowStep - 6);
      ctx.stroke();

      curY += rowStep;
    });

    // Crisp Scannable QR Strip (Generous size for clean scanning!)
    const qrStripY = curY + 22;
    const qrStripH = 264;
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(0, qrStripY, W, qrStripH);
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, qrStripY);
    ctx.lineTo(W, qrStripY);
    ctx.moveTo(0, qrStripY + qrStripH);
    ctx.lineTo(W, qrStripY + qrStripH);
    ctx.stroke();

    const qrBoxSize = 216;
    const qrBoxX = 42;
    const qrBoxY = qrStripY + (qrStripH - qrBoxSize) / 2;
    ctx.fillStyle = '#ffffff';
    drawRoundedRectPath(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 14);
    ctx.fill();
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 3;
    ctx.stroke();

    if (qrImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrImg, qrBoxX + 10, qrBoxY + 10, qrBoxSize - 20, qrBoxSize - 20);
      ctx.imageSmoothingEnabled = true;
    }

    const qrTextX = qrBoxX + qrBoxSize + 28;
    const qrTextMaxW = W - qrTextX - 36;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = primaryDark;
    ctx.font = `800 ${Math.round(27 * fontScale)}px ${fontBn}`;
    ctx.fillText(
      cfg.qrMode === 'compact-contact' ? 'ডিজিটাল কন্টাক্ট QR' : 'ভেরিফাইড প্রোফাইল QR',
      qrTextX,
      qrBoxY + 18
    );

    ctx.fillStyle = '#475569';
    ctx.font = `500 ${Math.round(22 * fontScale)}px ${fontBn}`;
    drawWrappedText(
      ctx,
      cfg.qrMode === 'compact-contact'
        ? 'স্মার্টফোন ক্যামেরায় স্ক্যান করলে শিক্ষকের নাম, পদবি ও অফিসিয়াল যোগাযোগ সংরক্ষণ করা যাবে।'
        : 'স্মার্টফোন ক্যামেরায় স্ক্যান করলে সরাসরি প্রতিষ্ঠানের ওয়েবসাইটে এই শিক্ষকের ভেরিফাইড প্রোফাইল খুলবে।',
      qrTextX,
      qrBoxY + 62,
      qrTextMaxW,
      32,
      4,
      'left'
    );

    // Return instruction card
    const retY = qrStripY + qrStripH + 26;
    const retH = 126;
    ctx.fillStyle = '#fffbeb';
    drawRoundedRectPath(ctx, 42, retY, W - 84, retH, 14);
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = `500 22px ${fontBn}`;
    ctx.textBaseline = 'top';
    drawWrappedText(
      ctx,
      cfg.cardReturnInstructionBn || DEFAULT_ID_CARD_CONFIG.cardReturnInstructionBn || '',
      W / 2,
      retY + 18,
      W - 124,
      30,
      3,
      'center'
    );

    // Official Institution Address Block
    const addrY = retY + retH + 26;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = primaryDark;
    ctx.font = `800 26px ${fontBn}`;
    ctx.fillText(truncateText(ctx, data.profile.nameBn, W - 80), W / 2, addrY);

    if (fullAddress) {
      ctx.fillStyle = '#334155';
      ctx.font = `600 21px ${fontBn}`;
      ctx.fillText(truncateText(ctx, fullAddress, W - 80), W / 2, addrY + 36);
    }

    const emailHelpline = [
      data.profile.email ? `ই-মেইল: ${data.profile.email}` : '',
      headmasterMobile ? `হেল্পলাইন: ${headmasterMobile}` : ''
    ]
      .filter(Boolean)
      .join(' | ');
    if (emailHelpline) {
      ctx.fillStyle = '#64748b';
      ctx.font = `500 20px ${fontBn}`;
      ctx.fillText(truncateText(ctx, emailHelpline, W - 80), W / 2, addrY + 68);
    }

    // Bottom Dark Strip
    const bottomH = 66;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, H - bottomH, W, bottomH);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fcd34d';
    ctx.font = `700 22px ${fontBn}`;
    ctx.fillText(
      data.profile.schoolCode ? `বিদ্যালয় কোড: ${data.profile.schoolCode}` : data.profile.nameBn,
      36,
      H - bottomH / 2
    );

    if (data.profile.estDate) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f8fafc';
      ctx.font = `600 22px ${fontBn}`;
      ctx.fillText(`স্থাপিত: ${data.profile.estDate}`, W - 36, H - bottomH / 2);
    }
  }

  ctx.restore();

  // Crisp outer border
  drawRoundedRectPath(ctx, 3, 3, W - 6, H - 6, 24);
  ctx.strokeStyle = 'rgba(0, 92, 67, 0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();

  return canvas;
}

function makeSafeFilename(name: string): string {
  return (name || 'staff')
    .replace(/[^a-zA-Z0-9\u0980-\u09FF_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'id_card';
}

/**
 * Generates and downloads a true CR80 (54mm x 85.6mm, 2 pages: Front + Back) PDF file.
 */
export async function downloadSingleCr80Pdf(
  staff: StaffMember,
  data: SchoolDatabase,
  configOverride?: Partial<IdCardCustomizerConfig>
): Promise<void> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderIdCardSideCanvas(staff, 'front', data, configOverride),
    renderIdCardSideCanvas(staff, 'back', data, configOverride)
  ]);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [54, 85.6],
    compress: true
  });

  doc.addImage(frontCanvas.toDataURL('image/png', 1.0), 'PNG', 0, 0, 54, 85.6, undefined, 'FAST');
  doc.addPage([54, 85.6], 'portrait');
  doc.addImage(backCanvas.toDataURL('image/png', 1.0), 'PNG', 0, 0, 54, 85.6, undefined, 'FAST');

  const safeName = makeSafeFilename(staff.nameEn || staff.nameBn);
  doc.save(`${safeName}_ID_CR80.pdf`);
}

/**
 * Renders a crisp A4 header band onto a canvas (so Bengali headers render perfectly in jsPDF).
 */
function renderA4HeaderCanvas(titleBn: string, subtitleBn: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1800;
  canvas.height = 170;
  const ctx = canvas.getContext('2d')!;
  const fontBn = '"Hind Siliguri", "Noto Sans Bengali", "SolaimanLipi", sans-serif';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0f172a';
  ctx.font = `800 48px ${fontBn}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(titleBn, 0, 12);

  ctx.fillStyle = '#475569';
  ctx.font = `600 28px ${fontBn}`;
  ctx.fillText(subtitleBn, 0, 82);

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 146);
  ctx.lineTo(canvas.width, 146);
  ctx.stroke();

  return canvas;
}

function renderSmallLabelCanvas(textBn: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 54;
  const ctx = canvas.getContext('2d')!;
  const fontBn = '"Hind Siliguri", "Noto Sans Bengali", "SolaimanLipi", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#334155';
  ctx.font = `700 28px ${fontBn}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(textBn, 0, 28);
  return canvas;
}

/**
 * Generates and downloads a print-ready A4 Sheet PDF (Front + Back side-by-side with exact CR80 54x85.6mm scale + cut marks).
 */
export async function downloadSingleA4SheetPdf(
  staff: StaffMember,
  data: SchoolDatabase,
  configOverride?: Partial<IdCardCustomizerConfig>
): Promise<void> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderIdCardSideCanvas(staff, 'front', data, configOverride),
    renderIdCardSideCanvas(staff, 'back', data, configOverride)
  ]);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  // Top Header
  const headerCanvas = renderA4HeaderCanvas(
    data.profile.nameBn || 'শিক্ষা প্রতিষ্ঠান',
    `অফিশিয়াল পরিচয়পত্র প্রিন্ট শিট (CR80: 54×85.6mm) · EIIN: ${data.profile.eiin || '—'} · ${staff.nameBn} (${staff.designationBn})`
  );
  doc.addImage(headerCanvas.toDataURL('image/png'), 'PNG', 15, 14, 180, 17);

  // Side-by-side CR80 cards centered on A4 (210mm wide)
  const cardW = 54;
  const cardH = 85.6;
  const gap = 16;
  const startX = (210 - (cardW * 2 + gap)) / 2; // 43mm
  const cardY = 48;

  const frontLabel = renderSmallLabelCanvas('১ম পৃষ্ঠা — সম্মুখভাগ (Front Side)');
  const backLabel = renderSmallLabelCanvas('২য় পৃষ্ঠা — পশ্চাৎভাগ ও QR (Back Side)');
  doc.addImage(frontLabel.toDataURL('image/png'), 'PNG', startX, cardY - 8, 62, 3.6);
  doc.addImage(backLabel.toDataURL('image/png'), 'PNG', startX + cardW + gap, cardY - 8, 62, 3.6);

  // Dashed cut boxes around cards
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.25);
  doc.setLineDashPattern([1.5, 1.5], 0);
  doc.rect(startX - 1.5, cardY - 1.5, cardW + 3, cardH + 3);
  doc.rect(startX + cardW + gap - 1.5, cardY - 1.5, cardW + 3, cardH + 3);
  doc.setLineDashPattern([], 0);

  doc.addImage(frontCanvas.toDataURL('image/png', 1.0), 'PNG', startX, cardY, cardW, cardH, undefined, 'FAST');
  doc.addImage(backCanvas.toDataURL('image/png', 1.0), 'PNG', startX + cardW + gap, cardY, cardW, cardH, undefined, 'FAST');

  // Footer cut guide note
  const noteCanvas = renderSmallLabelCanvas(
    'নির্দেশনা: উপরের ড্যাশ লাইন বরাবর কেটে উভয় পৃষ্ঠা লেমিনেটিং অথবা পিভিসি কার্ড প্রিন্ট করুন (স্কেল ১০০% রাখুন)।'
  );
  doc.addImage(noteCanvas.toDataURL('image/png'), 'PNG', 15, cardY + cardH + 12, 180, 9.5);

  const safeName = makeSafeFilename(staff.nameEn || staff.nameBn);
  doc.save(`${safeName}_ID_A4_Sheet.pdf`);
}

/**
 * Generates and downloads a Bulk A4 Print Sheet PDF containing all provided staff members
 * (3 paired Front+Back CR80 cards per A4 page with cut guides).
 */
export async function downloadBulkA4SheetPdf(
  staffList: StaffMember[],
  data: SchoolDatabase,
  configOverride?: Partial<IdCardCustomizerConfig>,
  onProgress?: (completed: number, total: number) => void
): Promise<void> {
  if (!staffList.length) {
    throw new Error('বাল্ক PDF তৈরির জন্য কোনো শিক্ষক বা কর্মচারী পাওয়া যায়নি।');
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const cardW = 54;
  const cardH = 85.6;
  const gap = 14;
  const startX = (210 - (cardW * 2 + gap)) / 2; // 44mm
  const cardsPerPage = 3;

  const headerCanvas = renderA4HeaderCanvas(
    `${data.profile.nameBn || 'শিক্ষা প্রতিষ্ঠান'} — বাল্ক আইডি কার্ড প্রিন্ট শিট`,
    `মোট ${staffList.length}টি CR80 পরিচয়পত্র (ফ্রন্ট + ব্যাক পাশাপাশি) · EIIN: ${data.profile.eiin || '—'}`
  );
  const headerDataUrl = headerCanvas.toDataURL('image/png');

  for (let i = 0; i < staffList.length; i++) {
    const staff = staffList[i];
    const slotIdx = i % cardsPerPage;
    if (i > 0 && slotIdx === 0) {
      doc.addPage('a4', 'portrait');
    }
    if (slotIdx === 0) {
      doc.addImage(headerDataUrl, 'PNG', 15, 8, 180, 15);
    }

    const [frontCanvas, backCanvas] = await Promise.all([
      renderIdCardSideCanvas(staff, 'front', data, configOverride),
      renderIdCardSideCanvas(staff, 'back', data, configOverride)
    ]);

    const yBase = 28 + slotIdx * 90;
    const labelCanvas = renderSmallLabelCanvas(`${i + 1}. ${staff.nameBn} — ${staff.designationBn}`);
    doc.addImage(labelCanvas.toDataURL('image/png'), 'PNG', startX, yBase - 4.2, 122, 3.6);

    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.2);
    doc.setLineDashPattern([1.2, 1.2], 0);
    doc.rect(startX - 1, yBase - 0.5, cardW + 2, cardH + 1);
    doc.rect(startX + cardW + gap - 1, yBase - 0.5, cardW + 2, cardH + 1);
    doc.setLineDashPattern([], 0);

    doc.addImage(frontCanvas.toDataURL('image/png', 1.0), 'PNG', startX, yBase, cardW, cardH, undefined, 'FAST');
    doc.addImage(
      backCanvas.toDataURL('image/png', 1.0),
      'PNG',
      startX + cardW + gap,
      yBase,
      cardW,
      cardH,
      undefined,
      'FAST'
    );

    if (onProgress) {
      onProgress(i + 1, staffList.length);
    }
  }

  const slug = makeSafeFilename(data.profile.nameEn || data.profile.nameBn);
  doc.save(`${slug}_All_Staff_ID_Cards_A4.pdf`);
}
