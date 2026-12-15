/**
 * Asia/Dhaka Date & Academic Year Helpers
 */

export interface DhakaDateParts {
  day: string;   // '01'..'31'
  month: string; // '01'..'12'
  year: number;
  formatted: string; // 'DD/MM/YYYY'
  formattedDdMmYyyy: string; // 'DD/MM/YYYY'
}

export function getDhakaToday(now: Date = new Date()): DhakaDateParts {
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(now);
    const day = parts.find((p) => p.type === 'day')?.value || '01';
    const month = parts.find((p) => p.type === 'month')?.value || '01';
    const year = Number(parts.find((p) => p.type === 'year')?.value || now.getFullYear());
    const formatted = `${day}/${month}/${year}`;
    return {
      day,
      month,
      year,
      formatted,
      formattedDdMmYyyy: formatted,
    };
  } catch {
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const formatted = `${day}/${month}/${year}`;
    return { day, month, year, formatted, formattedDdMmYyyy: formatted };
  }
}

export function getDhakaAcademicYearOptions(now: Date = new Date()): string[] {
  const { year } = getDhakaToday(now);
  const options: string[] = [];
  for (let i = 0; i <= 10; i++) {
    options.push(String(year - i));
  }
  return options;
}

export function validateAcademicYearInput(val: string): boolean {
  const clean = normalizeDigits(val).trim();
  if (!/^\d{4}$/.test(clean)) return false;
  const num = Number(clean);
  return num >= 1990 && num <= 2099;
}

export function normalizeDigits(val: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return String(val ?? '').replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
}
