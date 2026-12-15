/**
 * 8-Row HSP-MIS Household Socioeconomic Rules & Rural/Urban Provenance Switch
 */

export type HouseholdFieldKey =
  | 'houseType'
  | 'electricity'
  | 'toilet'
  | 'waterSource'
  | 'landHolding'
  | 'incomeSource'
  | 'monthlyIncome'
  | 'householdAssets';

export type HouseholdPresetContext = 'rural' | 'urban' | 'blank';

export interface HouseholdOption {
  value: string;
  labelBn: string;
  labelEn: string;
}

export interface HouseholdRuleRow {
  key: HouseholdFieldKey;
  slBn: string;
  labelBn: string;
  labelEn: string;
  ruralDefault: string;
  urbanDefault: string;
  options: HouseholdOption[];
}

export const HOUSEHOLD_RULE_TABLE: HouseholdRuleRow[] = [
  {
    key: 'houseType',
    slBn: '১',
    labelBn: 'বসতঘরের ধরন',
    labelEn: 'House Type',
    ruralDefault: 'টিনশেড / আধাপাকা',
    urbanDefault: 'পাকা / ফ্ল্যাট (ভাড়া)',
    options: [
      { value: 'কাঁচা / ঝুপড়ি', labelBn: 'কাঁচা / ঝুপড়ি', labelEn: 'Kacha / Mud-Thatch' },
      { value: 'টিনশেড / আধাপাকা', labelBn: 'টিনশেড / আধাপাকা', labelEn: 'Tin-shed / Semi-Pucca' },
      { value: 'পাকা (নিজস্ব)', labelBn: 'পাকা (নিজস্ব)', labelEn: 'Pucca (Owned)' },
      { value: 'পাকা / ফ্ল্যাট (ভাড়া)', labelBn: 'পাকা / ফ্ল্যাট (ভাড়া)', labelEn: 'Pucca / Rented Flat' },
    ],
  },
  {
    key: 'electricity',
    slBn: '২',
    labelBn: 'বিদ্যুৎ সংযোগ',
    labelEn: 'Electricity Connection',
    ruralDefault: 'পল্লী বিদ্যুৎ / গ্রিড',
    urbanDefault: 'জাতীয় গ্রিড (সচল)',
    options: [
      { value: 'পল্লী বিদ্যুৎ / গ্রিড', labelBn: 'পল্লী বিদ্যুৎ / গ্রিড', labelEn: 'Rural Electrification / Grid' },
      { value: 'জাতীয় গ্রিড (সচল)', labelBn: 'জাতীয় গ্রিড (সচল)', labelEn: 'Urban National Grid' },
      { value: 'সোলার প্যানেল', labelBn: 'সোলার প্যানেল', labelEn: 'Solar Home System' },
      { value: 'বিদ্যুৎ নেই', labelBn: 'বিদ্যুৎ নেই', labelEn: 'No Electricity' },
    ],
  },
  {
    key: 'toilet',
    slBn: '৩',
    labelBn: 'স্যানিটেশন / শৌচাগার',
    labelEn: 'Sanitation / Toilet',
    ruralDefault: 'স্বাস্থ্যসম্মত স্যানিটারি (পাকা)',
    urbanDefault: 'আধুনিক পাকা স্যানিটারি',
    options: [
      { value: 'আধুনিক পাকা স্যানিটারি', labelBn: 'আধুনিক পাকা স্যানিটারি', labelEn: 'Modern Pucca Sanitary' },
      { value: 'স্বাস্থ্যসম্মত স্যানিটারি (পাকা)', labelBn: 'স্বাস্থ্যসম্মত স্যানিটারি (পাকা)', labelEn: 'Sanitary Latrine' },
      { value: 'আধাপাকা / রিং-স্ল্যাব', labelBn: 'আধাপাকা / রিং-স্ল্যাব', labelEn: 'Ring-Slab Semi-Pucca' },
      { value: 'কাঁচা / যৌথ', labelBn: 'কাঁচা / যৌথ', labelEn: 'Kacha / Shared' },
    ],
  },
  {
    key: 'waterSource',
    slBn: '৪',
    labelBn: 'খাবার পানির উৎস',
    labelEn: 'Drinking Water Source',
    ruralDefault: 'গভীর নলকূপ (আর্সেনিকমুক্ত)',
    urbanDefault: 'সরবরাহকৃত লাইন / ফিল্টার',
    options: [
      { value: 'গভীর নলকূপ (আর্সেনিকমুক্ত)', labelBn: 'গভীর নলকূপ (আর্সেনিকমুক্ত)', labelEn: 'Deep Tube-well (Arsenic-free)' },
      { value: 'অগভীর নলকূপ', labelBn: 'অগভীর নলকূপ', labelEn: 'Shallow Tube-well' },
      { value: 'সরবরাহকৃত লাইন / ফিল্টার', labelBn: 'সরবরাহকৃত লাইন / ফিল্টার', labelEn: 'Piped Supply / Filter' },
      { value: 'পুকুর / অন্যান্য', labelBn: 'পুকুর / অন্যান্য', labelEn: 'Pond / Other' },
    ],
  },
  {
    key: 'landHolding',
    slBn: '৫',
    labelBn: 'আবাদি ও বসতজমির পরিমাণ',
    labelEn: 'Total Land Holding',
    ruralDefault: '৫০ শতকের কম',
    urbanDefault: 'ভূমিহীন / কেবল বসতভিটা',
    options: [
      { value: 'ভূমিহীন / কেবল বসতভিটা', labelBn: 'ভূমিহীন / কেবল বসতভিটা', labelEn: 'Landless / Homestead Only' },
      { value: '৫০ শতকের কম', labelBn: '৫০ শতকের কম', labelEn: 'Under 50 Decimals' },
      { value: '৫০–৭৫ শতক', labelBn: '৫০–৭৫ শতক', labelEn: '50–75 Decimals' },
      { value: '৭৫ শতকের বেশি', labelBn: '৭৫ শতকের বেশি', labelEn: 'Above 75 Decimals' },
    ],
  },
  {
    key: 'incomeSource',
    slBn: '৬',
    labelBn: 'পরিবারের প্রধান আয়ের উৎস',
    labelEn: 'Primary Income Source',
    ruralDefault: 'কৃষি / ক্ষুদ্র ব্যবসা',
    urbanDefault: 'বেসরকারি চাকরি / ব্যবসা',
    options: [
      { value: 'কৃষি / ক্ষুদ্র ব্যবসা', labelBn: 'কৃষি / ক্ষুদ্র ব্যবসা', labelEn: 'Agriculture / Small Trade' },
      { value: 'দিনমজুরি / কায়িক শ্রম', labelBn: 'দিনমজুরি / কায়িক শ্রম', labelEn: 'Day Labor / Manual Work' },
      { value: 'সরকারি / বেসরকারি চাকরি', labelBn: 'সরকারি / বেসরকারি চাকরি', labelEn: 'Govt / Private Service' },
      { value: 'বেসরকারি চাকরি / ব্যবসা', labelBn: 'বেসরকারি চাকরি / ব্যবসা', labelEn: 'Private Service / Business' },
      { value: 'প্রবাসী রেমিট্যান্স', labelBn: 'প্রবাসী রেমিট্যান্স', labelEn: 'Foreign Remittance' },
    ],
  },
  {
    key: 'monthlyIncome',
    slBn: '৭',
    labelBn: 'পরিবারের মাসিক গড় আয়',
    labelEn: 'Average Monthly Household Income',
    ruralDefault: '৮,০০০ – ১৫,০০০ টাকা',
    urbanDefault: '১৫,০০০ – ২৫,০০০ টাকা',
    options: [
      { value: '৮,০০০ টাকার নিচে', labelBn: '৮,০০০ টাকার নিচে', labelEn: 'Below 8,000 BDT' },
      { value: '৮,০০০ – ১৫,০০০ টাকা', labelBn: '৮,০০০ – ১৫,০০০ টাকা', labelEn: '8,000 – 15,000 BDT' },
      { value: '১৫,০০০ – ২৫,০০০ টাকা', labelBn: '১৫,০০০ – ২৫,০০০ টাকা', labelEn: '15,000 – 25,000 BDT' },
      { value: '২৫,০০০ টাকার বেশি', labelBn: '২৫,০০০ টাকার বেশি', labelEn: 'Above 25,000 BDT' },
    ],
  },
  {
    key: 'householdAssets',
    slBn: '৮',
    labelBn: 'গৃহস্থালি সম্পদ ও যন্ত্রপাতি',
    labelEn: 'Household Assets',
    ruralDefault: 'সাধারণ মোবাইল ও সাইকেল',
    urbanDefault: 'স্মার্টফোন, ফ্যান ও টেলিভিশন',
    options: [
      { value: 'কোনো বড় সম্পদ নেই', labelBn: 'কোনো বড় সম্পদ নেই', labelEn: 'No Major Assets' },
      { value: 'সাধারণ মোবাইল ও সাইকেল', labelBn: 'সাধারণ মোবাইল ও সাইকেল', labelEn: 'Basic Mobile & Bicycle' },
      { value: 'স্মার্টফোন, ফ্যান ও টেলিভিশন', labelBn: 'স্মার্টফোন, ফ্যান ও টেলিভিশন', labelEn: 'Smartphone, Fan & TV' },
      { value: 'ফ্রিজ / মোটরসাইকেল / কম্পিউটার', labelBn: 'ফ্রিজ / মোটরসাইকেল / কম্পিউটার', labelEn: 'Fridge / Bike / Computer' },
    ],
  },
];

export type HouseholdValuesRecord = Record<HouseholdFieldKey, string>;
export type HouseholdUserEditedMap = Partial<Record<HouseholdFieldKey, boolean>>;

export function applyHouseholdPresetSwitch(
  current: HouseholdValuesRecord,
  userEdited: HouseholdUserEditedMap,
  preset: HouseholdPresetContext
): HouseholdValuesRecord {
  const next = { ...current };
  for (const row of HOUSEHOLD_RULE_TABLE) {
    if (userEdited[row.key]) continue; // Respect manually edited rows
    if (preset === 'blank') {
      next[row.key] = '';
    } else if (preset === 'rural') {
      next[row.key] = row.ruralDefault;
    } else {
      next[row.key] = row.urbanDefault;
    }
  }
  return next;
}
