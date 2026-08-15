/**
 * SoftDows EduWeb - Centralized Validation Utilities
 * Form and data validators for consistent security, length checks, and formats.
 */

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

/**
 * Validates an email address according to standard pattern
 */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email.trim());
}

/**
 * Validates a URL (supports relative path starting with / or absolute http/https)
 */
export function validateUrl(url: string, allowRelative = true): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (allowRelative && trimmed.startsWith('/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates a URL slug (lowercase, alphanumeric, unicode Bengali, dashes, 2-150 chars)
 */
export function validateSlug(slug: string): boolean {
  if (!slug || typeof slug !== 'string') return false;
  const trimmed = slug.trim();
  return /^[a-z0-9\u0980-\u09FF-]+$/.test(trimmed) && trimmed.length >= 2 && trimmed.length <= 150;
}

/**
 * Validates EIIN (Educational Institute Identification Number) - 6 digits
 */
export function validateEiin(eiin: string): boolean {
  if (!eiin || typeof eiin !== 'string') return false;
  return /^\d{5,8}$/.test(eiin.trim());
}

/**
 * Validates phone numbers (supports BD format e.g. +8801XXXXXXXXX or 01XXXXXXXXX)
 */
export function validatePhone(phone: string): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+?880|0)?1[3-9]\d{8}$/.test(cleaned);
}

/**
 * Validates required text with min/max length
 */
export function validateText(text: string | undefined | null, min = 1, max = 5000): boolean {
  if (!text || typeof text !== 'string') return min === 0;
  const len = text.trim().length;
  return len >= min && len <= max;
}

/**
 * General multi-field validator helper
 */
export function validateForm(
  data: Record<string, any>,
  rules: Record<string, { required?: boolean; type?: 'email' | 'url' | 'slug' | 'eiin' | 'phone' | 'text'; min?: number; max?: number; label?: string }>
): ValidationResult {
  const errors: Record<string, string> = {};

  for (const [field, rule] of Object.entries(rules)) {
    const value = data[field];
    const fieldName = rule.label || field;

    if (rule.required) {
      if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
        errors[field] = `${fieldName} is required.`;
        continue;
      }
    }

    if (value !== undefined && value !== null && value !== '') {
      if (rule.type === 'email' && !validateEmail(String(value))) {
        errors[field] = `Please provide a valid email address for ${fieldName}.`;
      } else if (rule.type === 'url' && !validateUrl(String(value))) {
        errors[field] = `Please provide a valid URL for ${fieldName}.`;
      } else if (rule.type === 'slug' && !validateSlug(String(value))) {
        errors[field] = `${fieldName} must be lowercase alphanumeric and dashes only.`;
      } else if (rule.type === 'eiin' && !validateEiin(String(value))) {
        errors[field] = `EIIN must be a valid 5 to 8 digit number.`;
      } else if (rule.type === 'phone' && !validatePhone(String(value))) {
        errors[field] = `Please provide a valid phone number.`;
      } else if (rule.type === 'text') {
        const strVal = String(value);
        if (rule.min && strVal.trim().length < rule.min) {
          errors[field] = `${fieldName} must be at least ${rule.min} characters.`;
        }
        if (rule.max && strVal.trim().length > rule.max) {
          errors[field] = `${fieldName} cannot exceed ${rule.max} characters.`;
        }
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
