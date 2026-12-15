/**
 * Public Website Media Authenticity Helper (Rule 6)
 *
 * Ensures that generic third-party stock URLs and legacy synthetic SVG stock scenes
 * are NOT displayed as fake campus photographs. Real CMS-uploaded images
 * (JPEG/PNG/WebP data URLs or user-uploaded custom paths) render normally, while
 * unuploaded slots gracefully display clean institutional typographic frames.
 */

const BLOCKED_STOCK_HOSTS = [
  'images.unsplash.com',
  'unsplash.com',
  'images.pexels.com',
  'pexels.com',
  'picsum.photos',
  'via.placeholder.com',
  'placeholder.com',
  'placehold.co',
];

/**
 * Returns true if the URL represents a genuine uploaded raster photograph
 * or authentic local asset (not a legacy synthetic SVG placeholder or stock URL).
 */
export function isAuthenticPhotoUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  // Reject legacy synthetic SVG stock scenes / cartoon placeholders
  if (trimmed.startsWith('data:image/svg+xml')) {
    return false;
  }

  // Allow genuine uploaded raster images (JPEG, PNG, WebP, AVIF, GIF)
  if (
    trimmed.startsWith('data:image/jpeg') ||
    trimmed.startsWith('data:image/jpg') ||
    trimmed.startsWith('data:image/png') ||
    trimmed.startsWith('data:image/webp') ||
    trimmed.startsWith('data:image/avif')
  ) {
    return true;
  }

  // Reject blocked stock photo hosts
  const lower = trimmed.toLowerCase();
  if (BLOCKED_STOCK_HOSTS.some((host) => lower.includes(host))) {
    return false;
  }

  // Allow local uploaded assets or institutional hosted URLs
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return true;
  }

  return false;
}

/**
 * Returns true for institutional crest/logo images (logos MAY be clean SVG crests
 * or uploaded PNG/JPEG/WebP marks).
 */
export function isValidLogoUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (BLOCKED_STOCK_HOSTS.some((host) => lower.includes(host))) return false;
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

/**
 * Extracts crisp 1–2 character initials for typographic portrait / crest frames.
 */
export function getInitials(name?: string | null): string {
  if (!name) return 'প্র';
  const parts = name
    .replace(/^(মোঃ|মো:|মোছাঃ|মোছা:|জনাব|শ্রী|ড\.|অধ্যাপক)\s*/u, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'প্র';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
