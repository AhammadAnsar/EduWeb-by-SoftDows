/**
 * Standard Bangladesh Guardian / Parent Occupations (Bilingual BN & EN)
 */

export interface BangladeshOccupationItem {
  id: string;
  labelBn: string;
  labelEn: string;
}

export const BANGLADESH_OCCUPATIONS: BangladeshOccupationItem[] = [
  { id: 'agriculture', labelBn: 'কৃষি', labelEn: 'Agriculture / Farming' },
  { id: 'homemaker', labelBn: 'গৃহিণী', labelEn: 'Homemaker' },
  { id: 'govt_service', labelBn: 'সরকারি চাকরি', labelEn: 'Government Service' },
  { id: 'private_service', labelBn: 'বেসরকারি চাকরি', labelEn: 'Private Service' },
  { id: 'teacher', labelBn: 'শিক্ষকতা', labelEn: 'Teaching' },
  { id: 'business', labelBn: 'ব্যবসা', labelEn: 'Business' },
  { id: 'small_trader', labelBn: 'ক্ষুদ্র ব্যবসা / দোকানদার', labelEn: 'Small Trader / Shopkeeper' },
  { id: 'expatriate', labelBn: 'প্রবাসী / বৈদেশিক কর্মী', labelEn: 'Expatriate / Migrant Worker' },
  { id: 'day_laborer', labelBn: 'দিনমজুর', labelEn: 'Day Laborer' },
  { id: 'driver', labelBn: 'চালক / পরিবহন শ্রমিক', labelEn: 'Driver / Transport Worker' },
  { id: 'artisan', labelBn: 'কারিগর / দর্জি / মিস্ত্রি', labelEn: 'Artisan / Tailor / Technician' },
  { id: 'fisherman', labelBn: 'মৎস্যজীবী', labelEn: 'Fisherman' },
  { id: 'doctor_health', labelBn: 'চিকিৎসক / স্বাস্থ্যকর্মী', labelEn: 'Doctor / Health Worker' },
  { id: 'engineer', labelBn: 'প্রকৌশলী', labelEn: 'Engineer' },
  { id: 'advocate', labelBn: 'আইনজীবী', labelEn: 'Advocate / Lawyer' },
  { id: 'banker', labelBn: 'ব্যাংকার', labelEn: 'Banker' },
  { id: 'imam_clergy', labelBn: 'ইমাম / ধর্মীয় শিক্ষক', labelEn: 'Imam / Religious Instructor' },
  { id: 'retired', labelBn: 'অবসরপ্রাপ্ত', labelEn: 'Retired' },
  { id: 'unemployed', labelBn: 'বেকার / কর্মহীন', labelEn: 'Unemployed' },
  { id: 'other', labelBn: 'অন্যান্য', labelEn: 'Other' },
];
