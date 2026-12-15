/**
 * Local Device Sequential Form Number Allocator (EIIN-Year-001)
 *
 * Scoped per EIIN + Academic Year in browser localStorage.
 * Candidate numbers preview cleanly and commit atomically on Print / PDF download.
 */

import { normalizeDigits } from './dhakaTime';

export interface FormNumberResult {
  formNo: string;
  pendingEiin?: boolean;
  reassignedFromCandidate?: boolean;
  storageUnavailable?: boolean;
  duplicateWarning?: boolean;
  messageBn?: string;
  messageEn?: string;
}

const STORAGE_KEY = 'school_admission_form_number_registry_v1';

interface StoredRegistry {
  counters: Record<string, number>;
  usedNumbers: Record<string, string[]>;
  draftAssignments: Record<string, string>;
}

function readRegistry(): { ok: boolean; data: StoredRegistry } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ok: true, data: { counters: {}, usedNumbers: {}, draftAssignments: {} } };
    }
    const parsed = JSON.parse(raw) as Partial<StoredRegistry>;
    return {
      ok: true,
      data: {
        counters: parsed.counters || {},
        usedNumbers: parsed.usedNumbers || {},
        draftAssignments: parsed.draftAssignments || {},
      },
    };
  } catch {
    return { ok: false, data: { counters: {}, usedNumbers: {}, draftAssignments: {} } };
  }
}

function writeRegistry(data: StoredRegistry): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function scopeKey(eiin: string, year: string): string {
  const cleanEiin = normalizeDigits(eiin).replace(/\D/g, '');
  const cleanYear = normalizeDigits(year).replace(/\D/g, '') || String(new Date().getFullYear());
  return `${cleanEiin}-${cleanYear}`;
}

function formatSeq(eiin: string, year: string, seq: number): string {
  const cleanEiin = normalizeDigits(eiin).replace(/\D/g, '');
  const cleanYear = normalizeDigits(year).replace(/\D/g, '') || String(new Date().getFullYear());
  return `${cleanEiin}-${cleanYear}-${String(seq).padStart(3, '0')}`;
}

export const browserFormNumberStore = {
  async peekNext(eiin: string, academicYear: string, draftId: string): Promise<FormNumberResult> {
    const cleanEiin = normalizeDigits(eiin).replace(/\D/g, '');
    if (!cleanEiin) {
      return {
        formNo: '',
        pendingEiin: true,
        messageBn: 'স্বয়ংক্রিয় ফরম নম্বরের জন্য প্রতিষ্ঠানের EIIN নম্বর থাকা প্রয়োজন।',
        messageEn: 'Enter the institution EIIN to enable automatic sequential form numbering.',
      };
    }

    const { ok, data } = readRegistry();
    if (!ok) {
      return {
        formNo: formatSeq(cleanEiin, academicYear, 1),
        storageUnavailable: true,
        messageBn: 'ব্রাউজার স্টোরেজ অনুপলব্ধ — অস্থায়ী ফরম নম্বর দেখানো হচ্ছে।',
        messageEn: 'Browser storage unavailable — showing temporary sequence number.',
      };
    }

    const key = scopeKey(cleanEiin, academicYear);
    const existing = data.draftAssignments[`${key}::${draftId}`];
    if (existing) {
      return { formNo: existing };
    }

    const used = new Set(data.usedNumbers[key] || []);
    let seq = (data.counters[key] || 0) + 1;
    while (used.has(formatSeq(cleanEiin, academicYear, seq))) {
      seq += 1;
    }

    return { formNo: formatSeq(cleanEiin, academicYear, seq) };
  },

  async commitAuto(
    eiin: string,
    academicYear: string,
    draftId: string,
    candidateNo: string
  ): Promise<FormNumberResult> {
    const cleanEiin = normalizeDigits(eiin).replace(/\D/g, '');
    if (!cleanEiin) {
      return { formNo: candidateNo, pendingEiin: true };
    }

    const { ok, data } = readRegistry();
    if (!ok) {
      return { formNo: candidateNo, storageUnavailable: true };
    }

    const key = scopeKey(cleanEiin, academicYear);
    const draftKey = `${key}::${draftId}`;
    if (data.draftAssignments[draftKey]) {
      return { formNo: data.draftAssignments[draftKey] };
    }

    const used = new Set(data.usedNumbers[key] || []);
    let assigned = candidateNo;
    let reassigned = false;

    if (!assigned || used.has(assigned)) {
      let seq = (data.counters[key] || 0) + 1;
      while (used.has(formatSeq(cleanEiin, academicYear, seq))) {
        seq += 1;
      }
      assigned = formatSeq(cleanEiin, academicYear, seq);
      data.counters[key] = seq;
      reassigned = Boolean(candidateNo && candidateNo !== assigned);
    } else {
      const trailing = Number(assigned.split('-').pop() || '0');
      if (Number.isFinite(trailing) && trailing > (data.counters[key] || 0)) {
        data.counters[key] = trailing;
      }
    }

    used.add(assigned);
    data.usedNumbers[key] = Array.from(used);
    data.draftAssignments[draftKey] = assigned;
    writeRegistry(data);

    return {
      formNo: assigned,
      reassignedFromCandidate: reassigned,
      messageBn: reassigned
        ? `অন্য ট্যাবে পূর্বের নম্বর ব্যবহৃত হওয়ায় নতুন ক্রমিক নম্বর (${assigned}) বরাদ্দ হয়েছে।`
        : undefined,
      messageEn: reassigned
        ? `Assigned next available form number (${assigned}) to prevent duplicates.`
        : undefined,
    };
  },

  async commitManual(
    eiin: string,
    academicYear: string,
    draftId: string,
    manualNo: string
  ): Promise<FormNumberResult> {
    const trimmed = manualNo.trim();
    if (!trimmed) return { formNo: '' };
    const { ok, data } = readRegistry();
    if (!ok) return { formNo: trimmed, storageUnavailable: true };

    const key = scopeKey(eiin || 'local', academicYear);
    const draftKey = `${key}::${draftId}`;
    const used = data.usedNumbers[key] || [];
    const isDuplicate = used.includes(trimmed) && data.draftAssignments[draftKey] !== trimmed;

    if (!used.includes(trimmed)) {
      data.usedNumbers[key] = [...used, trimmed];
    }
    data.draftAssignments[draftKey] = trimmed;
    writeRegistry(data);

    return {
      formNo: trimmed,
      duplicateWarning: isDuplicate,
    };
  },

  async checkDuplicate(
    eiin: string,
    academicYear: string,
    manualNo: string,
    draftId: string
  ): Promise<{ isDuplicate: boolean }> {
    const trimmed = manualNo.trim();
    if (!trimmed) return { isDuplicate: false };
    const { ok, data } = readRegistry();
    if (!ok) return { isDuplicate: false };
    const key = scopeKey(eiin || 'local', academicYear);
    const draftKey = `${key}::${draftId}`;
    const used = data.usedNumbers[key] || [];
    return {
      isDuplicate: used.includes(trimmed) && data.draftAssignments[draftKey] !== trimmed,
    };
  },
};
