/**
 * Bangladesh Bank Scheduled Banks, MFS Providers & 9-Digit BEFTN Routing Service
 */

import { normalizeDigits } from './dhakaTime';

export interface BdScheduledBank {
  id: string;
  nameBn: string;
  nameEn: string;
  category: 'state' | 'specialized' | 'private' | 'islami' | 'foreign';
}

export interface BdMfsProvider {
  id: string;
  nameBn: string;
  nameEn: string;
  sponsorBank: string;
}

export interface BdBankBranchRecord {
  routingNumber: string;
  branchNameBn: string;
  branchNameEn: string;
  districtBn: string;
  districtEn: string;
}

export interface BdBankBranchShard {
  bankId: string;
  branches: BdBankBranchRecord[];
}

const SCHEDULED_BANKS: BdScheduledBank[] = [
  { id: 'sonali', nameBn: 'সোনালী ব্যাংক পিএলসি', nameEn: 'Sonali Bank PLC', category: 'state' },
  { id: 'janata', nameBn: 'জনতা ব্যাংক পিএলসি', nameEn: 'Janata Bank PLC', category: 'state' },
  { id: 'agrani', nameBn: 'অগ্রণী ব্যাংক পিএলসি', nameEn: 'Agrani Bank PLC', category: 'state' },
  { id: 'rupali', nameBn: 'রূপালী ব্যাংক পিএলসি', nameEn: 'Rupali Bank PLC', category: 'state' },
  { id: 'bdbl', nameBn: 'বাংলাদেশ ডেভেলপমেন্ট ব্যাংক পিএলসি', nameEn: 'Bangladesh Development Bank PLC', category: 'state' },
  { id: 'basic', nameBn: 'বেসিক ব্যাংক লিমিটেড', nameEn: 'BASIC Bank Limited', category: 'state' },
  { id: 'bkb', nameBn: 'বাংলাদেশ কৃষি ব্যাংক', nameEn: 'Bangladesh Krishi Bank', category: 'specialized' },
  { id: 'rakub', nameBn: 'রাজশাহী কৃষি উন্নয়ন ব্যাংক', nameEn: 'Rajshahi Krishi Unnayan Bank', category: 'specialized' },
  { id: 'pkb', nameBn: 'প্রবাসী কল্যাণ ব্যাংক', nameEn: 'Probashi Kallyan Bank', category: 'specialized' },
  { id: 'ibbl', nameBn: 'ইসলামী ব্যাংক বাংলাদেশ পিএলসি', nameEn: 'Islami Bank Bangladesh PLC', category: 'islami' },
  { id: 'dbbl', nameBn: 'ডাচ-বাংলা ব্যাংক পিএলসি', nameEn: 'Dutch-Bangla Bank PLC', category: 'private' },
  { id: 'brac', nameBn: 'ব্র্যাক ব্যাংক পিএলসি', nameEn: 'BRAC Bank PLC', category: 'private' },
  { id: 'city', nameBn: 'দ্য সিটি ব্যাংক পিএলসি', nameEn: 'The City Bank PLC', category: 'private' },
  { id: 'ebl', nameBn: 'ইস্টার্ন ব্যাংক পিএলসি', nameEn: 'Eastern Bank PLC', category: 'private' },
  { id: 'pubali', nameBn: 'পূবালী ব্যাংক পিএলসি', nameEn: 'Pubali Bank PLC', category: 'private' },
  { id: 'uttara', nameBn: 'উত্তরা ব্যাংক পিএলসি', nameEn: 'Uttara Bank PLC', category: 'private' },
  { id: 'ucb', nameBn: 'ইউনাইটেড কমার্শিয়াল ব্যাংক পিএলসি', nameEn: 'United Commercial Bank PLC', category: 'private' },
  { id: 'prime', nameBn: 'প্রাইম ব্যাংক পিএলসি', nameEn: 'Prime Bank PLC', category: 'private' },
  { id: 'abbank', nameBn: 'এবি ব্যাংক পিএলসি', nameEn: 'AB Bank PLC', category: 'private' },
  { id: 'bankasia', nameBn: 'ব্যাংক এশিয়া পিএলসি', nameEn: 'Bank Asia PLC', category: 'private' },
  { id: 'mtb', nameBn: 'মিউচুয়াল ট্রাস্ট ব্যাংক পিএলসি', nameEn: 'Mutual Trust Bank PLC', category: 'private' },
  { id: 'trust', nameBn: 'ট্রাস্ট ব্যাংক পিএলসি', nameEn: 'Trust Bank PLC', category: 'private' },
  { id: 'ific', nameBn: 'আইএফআইসি ব্যাংক পিএলসি', nameEn: 'IFIC Bank PLC', category: 'private' },
  { id: 'nbl', nameBn: 'ন্যাশনাল ব্যাংক লিমিটেড', nameEn: 'National Bank Limited', category: 'private' },
  { id: 'ncc', nameBn: 'এনসিসি ব্যাংক পিএলসি', nameEn: 'NCC Bank PLC', category: 'private' },
  { id: 'southeast', nameBn: 'সাউথইস্ট ব্যাংক পিএলসি', nameEn: 'Southeast Bank PLC', category: 'private' },
  { id: 'dhakabank', nameBn: 'ঢাকা ব্যাংক পিএলসি', nameEn: 'Dhaka Bank PLC', category: 'private' },
  { id: 'mercantile', nameBn: 'মার্কেন্টাইল ব্যাংক পিএলসি', nameEn: 'Mercantile Bank PLC', category: 'private' },
  { id: 'onebank', nameBn: 'ওয়ান ব্যাংক পিএলসি', nameEn: 'ONE Bank PLC', category: 'private' },
  { id: 'jamuna', nameBn: 'যমুনা ব্যাংক পিএলসি', nameEn: 'Jamuna Bank PLC', category: 'private' },
  { id: 'premier', nameBn: 'প্রিমিয়ার ব্যাংক পিএলসি', nameEn: 'The Premier Bank PLC', category: 'private' },
  { id: 'standard', nameBn: 'স্ট্যান্ডার্ড ব্যাংক পিএলসি', nameEn: 'Standard Bank PLC', category: 'islami' },
  { id: 'al-arafah', nameBn: 'আল-আরাফাহ ইসলামী ব্যাংক পিএলসি', nameEn: 'Al-Arafah Islami Bank PLC', category: 'islami' },
  { id: 'sibl', nameBn: 'সোশ্যাল ইসলামী ব্যাংক পিএলসি', nameEn: 'Social Islami Bank PLC', category: 'islami' },
  { id: 'exim', nameBn: 'এক্সিম ব্যাংক পিএলসি', nameEn: 'EXIM Bank PLC', category: 'islami' },
  { id: 'sjibl', nameBn: 'শাহ্জালাল ইসলামী ব্যাংক পিএলসি', nameEn: 'Shahjalal Islami Bank PLC', category: 'islami' },
  { id: 'fsibl', nameBn: 'ফার্স্ট সিকিউরিটি ইসলামী ব্যাংক পিএলসি', nameEn: 'First Security Islami Bank PLC', category: 'islami' },
  { id: 'midland', nameBn: 'মিডল্যান্ড ব্যাংক পিএলসি', nameEn: 'Midland Bank PLC', category: 'private' },
  { id: 'modhumoti', nameBn: 'মধুমতি ব্যাংক পিএলসি', nameEn: 'Modhumoti Bank PLC', category: 'private' },
  { id: 'nrbc', nameBn: 'এনআরবিসি ব্যাংক পিএলসি', nameEn: 'NRBC Bank PLC', category: 'private' },
  { id: 'meghnabank', nameBn: 'মেঘনা ব্যাংক পিএলসি', nameEn: 'Meghna Bank PLC', category: 'private' },
  { id: 'community', nameBn: 'কমিউনিটি ব্যাংক বাংলাদেশ পিএলসি', nameEn: 'Community Bank Bangladesh PLC', category: 'private' },
];

const MFS_PROVIDERS: BdMfsProvider[] = [
  { id: 'bkash', nameBn: 'বিকাশ (bKash)', nameEn: 'bKash', sponsorBank: 'BRAC Bank PLC' },
  { id: 'nagad', nameBn: 'নগদ (Nagad)', nameEn: 'Nagad', sponsorBank: 'Bangladesh Post Office' },
  { id: 'rocket', nameBn: 'রকেট (Rocket)', nameEn: 'Rocket', sponsorBank: 'Dutch-Bangla Bank PLC' },
  { id: 'upay', nameBn: 'উপায় (Upay)', nameEn: 'Upay', sponsorBank: 'UCB Fintech' },
  { id: 'mcash', nameBn: 'এমক্যাশ (mCash)', nameEn: 'mCash', sponsorBank: 'Islami Bank Bangladesh PLC' },
  { id: 'mycash', nameBn: 'মাইক্যাশ (MYCash)', nameEn: 'MYCash', sponsorBank: 'Mercantile Bank PLC' },
  { id: 'tap', nameBn: 'ট্যাপ (tap)', nameEn: 'tap', sponsorBank: 'Trust Axiata Pay' },
  { id: 'cellfin', nameBn: 'সেলফিন (CellFin)', nameEn: 'CellFin', sponsorBank: 'Islami Bank Bangladesh PLC' },
  { id: 'okwallet', nameBn: 'ওকে ওয়ালেট (OK Wallet)', nameEn: 'OK Wallet', sponsorBank: 'ONE Bank PLC' },
  { id: 'telecash', nameBn: 'টেলিক্যাশ (TeleCash)', nameEn: 'TeleCash', sponsorBank: 'Southeast Bank PLC' },
  { id: 'islamicwallet', nameBn: 'ইসলামিক ওয়ালেট', nameEn: 'Islamic Wallet', sponsorBank: 'Al-Arafah Islami Bank PLC' },
];

const BRANCH_SHARDS: Record<string, BdBankBranchShard> = {
  sonali: {
    bankId: 'sonali',
    branches: [
      { routingNumber: '200191638', branchNameBn: 'নাঙ্গলকোট শাখা', branchNameEn: 'Nangalkot Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '200191094', branchNameBn: 'গুণবতী শাখা', branchNameEn: 'Gunabati Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '200190646', branchNameBn: 'কুমিল্লা কর্পোরেট শাখা', branchNameEn: 'Cumilla Corporate Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '200273889', branchNameBn: 'স্থানীয় কার্যালয়, মতিঝিল', branchNameEn: 'Local Office, Motijheel', districtBn: 'ঢাকা', districtEn: 'Dhaka' },
    ],
  },
  agrani: {
    bankId: 'agrani',
    branches: [
      { routingNumber: '010191633', branchNameBn: 'নাঙ্গলকোট শাখা', branchNameEn: 'Nangalkot Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '010191090', branchNameBn: 'গুণবতী বাজার শাখা', branchNameEn: 'Gunabati Bazar Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '010190642', branchNameBn: 'কুমিল্লা প্রধান শাখা', branchNameEn: 'Cumilla Main Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
    ],
  },
  ibbl: {
    bankId: 'ibbl',
    branches: [
      { routingNumber: '125191636', branchNameBn: 'নাঙ্গলকোট শাখা', branchNameEn: 'Nangalkot Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '125190645', branchNameBn: 'কুমিল্লা শাখা', branchNameEn: 'Cumilla Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '125273884', branchNameBn: 'লোকাল অফিস, মতিঝিল', branchNameEn: 'Local Office, Motijheel', districtBn: 'ঢাকা', districtEn: 'Dhaka' },
    ],
  },
  dbbl: {
    bankId: 'dbbl',
    branches: [
      { routingNumber: '090190648', branchNameBn: 'কুমিল্লা শাখা', branchNameEn: 'Cumilla Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '090273887', branchNameBn: 'লোকাল অফিস, মতিঝিল', branchNameEn: 'Local Office, Motijheel', districtBn: 'ঢাকা', districtEn: 'Dhaka' },
    ],
  },
  bkb: {
    bankId: 'bkb',
    branches: [
      { routingNumber: '035191632', branchNameBn: 'নাঙ্গলকোট শাখা', branchNameEn: 'Nangalkot Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
      { routingNumber: '035191098', branchNameBn: 'গুণবতী শাখা', branchNameEn: 'Gunabati Branch', districtBn: 'কুমিল্লা', districtEn: 'Cumilla' },
    ],
  },
};

export async function loadScheduledBanks(): Promise<{
  banks: BdScheduledBank[];
  effectiveDate: string;
}> {
  return { banks: SCHEDULED_BANKS, effectiveDate: '2026' };
}

export async function loadMfsProviders(): Promise<{ providers: BdMfsProvider[] }> {
  return { providers: MFS_PROVIDERS };
}

export async function loadBranchesForBank(
  bankId: string,
  _opts?: { signal?: AbortSignal }
): Promise<BdBankBranchShard | null> {
  return BRANCH_SHARDS[bankId] || null;
}

export function findBankByNameOrId(
  banks: BdScheduledBank[],
  raw: string
): BdScheduledBank | undefined {
  const q = raw.trim().toLowerCase();
  if (!q) return undefined;
  return banks.find(
    (b) =>
      b.id === q ||
      b.nameBn.toLowerCase() === q ||
      b.nameEn.toLowerCase() === q
  );
}

export function searchBranches(
  branches: BdBankBranchRecord[],
  query: string
): BdBankBranchRecord[] {
  const q = normalizeDigits(query).trim().toLowerCase();
  if (!q) return branches;
  return branches.filter(
    (b) =>
      b.branchNameBn.toLowerCase().includes(q) ||
      b.branchNameEn.toLowerCase().includes(q) ||
      b.districtBn.toLowerCase().includes(q) ||
      b.districtEn.toLowerCase().includes(q) ||
      b.routingNumber.includes(q)
  );
}

export function validateBeftnRoutingNumber(raw: string): {
  valid: boolean;
  messageBn?: string;
  messageEn?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true };
  const digits = normalizeDigits(trimmed);
  if (!/^\d{9}$/.test(digits)) {
    return {
      valid: false,
      messageBn: 'BEFTN রাউটিং নম্বর ঠিক ৯ ডিজিটের হতে হবে (যেমন: 200191638)।',
      messageEn: 'BEFTN routing number must be exactly 9 ASCII digits (e.g. 200191638).',
    };
  }
  return { valid: true };
}
