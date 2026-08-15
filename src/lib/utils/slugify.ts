/**
 * SoftDows EduWeb - URL Slug Generator
 * Converts titles into safe, lowercase, deterministic URL slugs.
 */

export function slugify(text: string): string {
  if (!text) return '';

  // Clean ASCII and Unicode characters for safe routing
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\u0980-\u09FF-]+/g, '') // Remove non-word chars (keeping Bengali Unicode \u0980-\u09FF)
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9\u0980-\u09FF-]+$/.test(slug) && slug.length >= 2 && slug.length <= 150;
}
