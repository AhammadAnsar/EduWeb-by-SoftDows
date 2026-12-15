/**
 * Offline-First Nationwide Bangladesh Cascading Address Service
 *
 * Covers all 8 Divisions, all 64 Districts (with historical English aliases like Comilla,
 * Chittagong, Jessore, Bogra, Barisal), representative Upazilas/Thanas, Unions/Pourashavas,
 * and Post Offices, plus manual entry fallback and optional GPS resolution.
 */

export type AddressLocale = 'bn' | 'en';

export interface StructuredAddressValue {
  division: string;
  divisionId?: string;
  district: string;
  districtId?: string;
  upazilaThana: string;
  upazilaId?: string;
  unionMunicipality: string;
  unitId?: string;
  postOfficeCode: string;
  postOfficeId?: string;
  ward: string;
  villageRoad: string;
  houseHolding: string;
}

export const EMPTY_STRUCTURED_ADDRESS: StructuredAddressValue = {
  division: '',
  district: '',
  upazilaThana: '',
  unionMunicipality: '',
  postOfficeCode: '',
  ward: '',
  villageRoad: '',
  houseHolding: '',
};

export interface BdDivision {
  id: string;
  nameBn: string;
  nameEn: string;
  aliases: string[];
}

export interface BdDistrict {
  id: string;
  divisionId: string;
  nameBn: string;
  nameEn: string;
  aliases: string[];
  lat: number;
  lng: number;
}

export interface BdUpazila {
  id: string;
  nameBn: string;
  nameEn: string;
  areaType: 'upazila' | 'metro_thana';
  hasVerifiedUnits: boolean;
}

export interface BdAdminUnit {
  id: string;
  upazilaId: string;
  nameBn: string;
  nameEn: string;
  kind: 'union' | 'pourashava' | 'city_ward';
}

export interface BdPostOffice {
  id: string;
  upazilaId: string;
  unitId?: string;
  nameBn: string;
  nameEn: string;
  postcode: string;
}

export interface BdAddressIndex {
  divisions: BdDivision[];
  districts: BdDistrict[];
}

export interface BdDistrictShard {
  districtId: string;
  upazilas: BdUpazila[];
  units: BdAdminUnit[];
  postOffices: BdPostOffice[];
}

export interface GpsAddressCandidate {
  divisionId: string;
  divisionBn: string;
  divisionEn: string;
  districtId: string;
  districtBn: string;
  districtEn: string;
  upazilaId?: string;
  upazilaBn?: string;
  upazilaEn?: string;
  distanceKm?: number;
}

export interface GpsResolutionOutcome {
  ok: boolean;
  origin: 'offline-centroid' | 'nominatim' | 'error';
  primary?: GpsAddressCandidate;
  candidates: GpsAddressCandidate[];
  uncertainBoundary?: boolean;
  errorCode?: string;
  messageBn: string;
  messageEn: string;
}

const DIVISIONS: BdDivision[] = [
  { id: 'dhaka', nameBn: 'ঢাকা', nameEn: 'Dhaka', aliases: ['dacca'] },
  { id: 'chattogram', nameBn: 'চট্টগ্রাম', nameEn: 'Chattogram', aliases: ['chittagong', 'ctg'] },
  { id: 'rajshahi', nameBn: 'রাজশাহী', nameEn: 'Rajshahi', aliases: [] },
  { id: 'khulna', nameBn: 'খুলনা', nameEn: 'Khulna', aliases: [] },
  { id: 'barishal', nameBn: 'বরিশাল', nameEn: 'Barishal', aliases: ['barisal'] },
  { id: 'sylhet', nameBn: 'সিলেট', nameEn: 'Sylhet', aliases: [] },
  { id: 'rangpur', nameBn: 'রংপুর', nameEn: 'Rangpur', aliases: [] },
  { id: 'mymensingh', nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh', aliases: [] },
];

const DISTRICTS: BdDistrict[] = [
  // Chattogram Division (11)
  { id: 'cumilla', divisionId: 'chattogram', nameBn: 'কুমিল্লা', nameEn: 'Cumilla', aliases: ['comilla'], lat: 23.4607, lng: 91.1809 },
  { id: 'chattogram', divisionId: 'chattogram', nameBn: 'চট্টগ্রাম', nameEn: 'Chattogram', aliases: ['chittagong'], lat: 22.3569, lng: 91.7832 },
  { id: 'feni', divisionId: 'chattogram', nameBn: 'ফেনী', nameEn: 'Feni', aliases: [], lat: 23.0159, lng: 91.3976 },
  { id: 'noakhali', divisionId: 'chattogram', nameBn: 'নোয়াখালী', nameEn: 'Noakhali', aliases: [], lat: 22.8696, lng: 91.0994 },
  { id: 'lakshmipur', divisionId: 'chattogram', nameBn: 'লক্ষ্মীপুর', nameEn: 'Lakshmipur', aliases: ['laxmipur'], lat: 22.9447, lng: 90.8282 },
  { id: 'chandpur', divisionId: 'chattogram', nameBn: 'চাঁদপুর', nameEn: 'Chandpur', aliases: [], lat: 23.2333, lng: 90.6713 },
  { id: 'brahmanbaria', divisionId: 'chattogram', nameBn: 'ব্রাহ্মণবাড়িয়া', nameEn: 'Brahmanbaria', aliases: ['b.baria'], lat: 23.9571, lng: 91.1119 },
  { id: 'coxsbazar', divisionId: 'chattogram', nameBn: 'কক্সবাজার', nameEn: "Cox's Bazar", aliases: ['coxs bazar'], lat: 21.4272, lng: 92.0058 },
  { id: 'khagrachhari', divisionId: 'chattogram', nameBn: 'খাগড়াছড়ি', nameEn: 'Khagrachhari', aliases: ['khagrachari'], lat: 23.1193, lng: 91.9847 },
  { id: 'rangamati', divisionId: 'chattogram', nameBn: 'রাঙ্গামাটি', nameEn: 'Rangamati', aliases: [], lat: 22.6533, lng: 92.1789 },
  { id: 'bandarban', divisionId: 'chattogram', nameBn: 'বান্দরবান', nameEn: 'Bandarban', aliases: [], lat: 22.1953, lng: 92.2184 },

  // Dhaka Division (13)
  { id: 'dhaka', divisionId: 'dhaka', nameBn: 'ঢাকা', nameEn: 'Dhaka', aliases: ['dacca'], lat: 23.8103, lng: 90.4125 },
  { id: 'gazipur', divisionId: 'dhaka', nameBn: 'গাজীপুর', nameEn: 'Gazipur', aliases: [], lat: 23.9999, lng: 90.4203 },
  { id: 'narayanganj', divisionId: 'dhaka', nameBn: 'নারায়ণগঞ্জ', nameEn: 'Narayanganj', aliases: [], lat: 23.6238, lng: 90.5 },
  { id: 'narsingdi', divisionId: 'dhaka', nameBn: 'নরসিংদী', nameEn: 'Narsingdi', aliases: [], lat: 23.9322, lng: 90.7154 },
  { id: 'munshiganj', divisionId: 'dhaka', nameBn: 'মুন্সীগঞ্জ', nameEn: 'Munshiganj', aliases: [], lat: 23.5422, lng: 90.5305 },
  { id: 'manikganj', divisionId: 'dhaka', nameBn: 'মানিকগঞ্জ', nameEn: 'Manikganj', aliases: [], lat: 23.8644, lng: 90.0047 },
  { id: 'tangail', divisionId: 'dhaka', nameBn: 'টাঙ্গাইল', nameEn: 'Tangail', aliases: [], lat: 24.2513, lng: 89.9167 },
  { id: 'kishoreganj', divisionId: 'dhaka', nameBn: 'কিশোরগঞ্জ', nameEn: 'Kishoreganj', aliases: [], lat: 24.4449, lng: 90.7766 },
  { id: 'faridpur', divisionId: 'dhaka', nameBn: 'ফরিদপুর', nameEn: 'Faridpur', aliases: [], lat: 23.6071, lng: 89.8429 },
  { id: 'gopalganj', divisionId: 'dhaka', nameBn: 'গোপালগঞ্জ', nameEn: 'Gopalganj', aliases: [], lat: 23.0051, lng: 89.8266 },
  { id: 'madaripur', divisionId: 'dhaka', nameBn: 'মাদারীপুর', nameEn: 'Madaripur', aliases: [], lat: 23.1641, lng: 90.1897 },
  { id: 'rajbari', divisionId: 'dhaka', nameBn: 'রাজবাড়ী', nameEn: 'Rajbari', aliases: [], lat: 23.7574, lng: 89.6445 },
  { id: 'shariatpur', divisionId: 'dhaka', nameBn: 'শরীয়তপুর', nameEn: 'Shariatpur', aliases: [], lat: 23.2423, lng: 90.4348 },

  // Rajshahi Division (8)
  { id: 'rajshahi', divisionId: 'rajshahi', nameBn: 'রাজশাহী', nameEn: 'Rajshahi', aliases: [], lat: 24.3745, lng: 88.6042 },
  { id: 'bogura', divisionId: 'rajshahi', nameBn: 'বগুড়া', nameEn: 'Bogura', aliases: ['bogra'], lat: 24.8465, lng: 89.3773 },
  { id: 'pabna', divisionId: 'rajshahi', nameBn: 'পাবনা', nameEn: 'Pabna', aliases: [], lat: 24.0064, lng: 89.2372 },
  { id: 'sirajganj', divisionId: 'rajshahi', nameBn: 'সিরাজগঞ্জ', nameEn: 'Sirajganj', aliases: [], lat: 24.4534, lng: 89.7007 },
  { id: 'natore', divisionId: 'rajshahi', nameBn: 'নাটোর', nameEn: 'Natore', aliases: [], lat: 24.4206, lng: 89.0003 },
  { id: 'naogaon', divisionId: 'rajshahi', nameBn: 'নওগাঁ', nameEn: 'Naogaon', aliases: [], lat: 24.7936, lng: 88.9318 },
  { id: 'chapainawabganj', divisionId: 'rajshahi', nameBn: 'চাঁপাইনবাবগঞ্জ', nameEn: 'Chapainawabganj', aliases: ['nawabganj'], lat: 24.5965, lng: 88.2775 },
  { id: 'joypurhat', divisionId: 'rajshahi', nameBn: 'জয়পুরহাট', nameEn: 'Joypurhat', aliases: [], lat: 25.0968, lng: 89.0227 },

  // Khulna Division (10)
  { id: 'khulna', divisionId: 'khulna', nameBn: 'খুলনা', nameEn: 'Khulna', aliases: [], lat: 22.8456, lng: 89.5403 },
  { id: 'jashore', divisionId: 'khulna', nameBn: 'যশোর', nameEn: 'Jashore', aliases: ['jessore'], lat: 23.1664, lng: 89.2081 },
  { id: 'satkhira', divisionId: 'khulna', nameBn: 'সাতক্ষীরা', nameEn: 'Satkhira', aliases: [], lat: 22.7185, lng: 89.0705 },
  { id: 'bagerhat', divisionId: 'khulna', nameBn: 'বাগেরহাট', nameEn: 'Bagerhat', aliases: [], lat: 22.6516, lng: 89.7859 },
  { id: 'kushtia', divisionId: 'khulna', nameBn: 'কুষ্টিয়া', nameEn: 'Kushtia', aliases: [], lat: 23.9013, lng: 89.1204 },
  { id: 'jhenaidah', divisionId: 'khulna', nameBn: 'ঝিনাইদহ', nameEn: 'Jhenaidah', aliases: [], lat: 23.545, lng: 89.1726 },
  { id: 'magura', divisionId: 'khulna', nameBn: 'মাগুরা', nameEn: 'Magura', aliases: [], lat: 23.4873, lng: 89.4199 },
  { id: 'narail', divisionId: 'khulna', nameBn: 'নড়াইল', nameEn: 'Narail', aliases: [], lat: 23.1725, lng: 89.5127 },
  { id: 'chuadanga', divisionId: 'khulna', nameBn: 'চুয়াডাঙ্গা', nameEn: 'Chuadanga', aliases: [], lat: 23.6402, lng: 88.8418 },
  { id: 'meherpur', divisionId: 'khulna', nameBn: 'মেহেরপুর', nameEn: 'Meherpur', aliases: [], lat: 23.7622, lng: 88.6318 },

  // Barishal Division (6)
  { id: 'barishal', divisionId: 'barishal', nameBn: 'বরিশাল', nameEn: 'Barishal', aliases: ['barisal'], lat: 22.701, lng: 90.3535 },
  { id: 'bhola', divisionId: 'barishal', nameBn: 'ভোলা', nameEn: 'Bhola', aliases: [], lat: 22.6859, lng: 90.6482 },
  { id: 'patuakhali', divisionId: 'barishal', nameBn: 'পটুয়াখালী', nameEn: 'Patuakhali', aliases: [], lat: 22.3596, lng: 90.3299 },
  { id: 'pirojpur', divisionId: 'barishal', nameBn: 'পিরোজপুর', nameEn: 'Pirojpur', aliases: [], lat: 22.5841, lng: 89.972 },
  { id: 'jhalokati', divisionId: 'barishal', nameBn: 'ঝালকাঠি', nameEn: 'Jhalokati', aliases: ['jhalakathi'], lat: 22.6406, lng: 90.1987 },
  { id: 'barguna', divisionId: 'barishal', nameBn: 'বরগুনা', nameEn: 'Barguna', aliases: [], lat: 22.1592, lng: 90.1256 },

  // Sylhet Division (4)
  { id: 'sylhet', divisionId: 'sylhet', nameBn: 'সিলেট', nameEn: 'Sylhet', aliases: [], lat: 24.8949, lng: 91.8687 },
  { id: 'moulvibazar', divisionId: 'sylhet', nameBn: 'মৌলভীবাজার', nameEn: 'Moulvibazar', aliases: [], lat: 24.4829, lng: 91.7774 },
  { id: 'habiganj', divisionId: 'sylhet', nameBn: 'হবিগঞ্জ', nameEn: 'Habiganj', aliases: [], lat: 24.3749, lng: 91.4155 },
  { id: 'sunamganj', divisionId: 'sylhet', nameBn: 'সুনামগঞ্জ', nameEn: 'Sunamganj', aliases: [], lat: 25.0658, lng: 91.395 },

  // Rangpur Division (8)
  { id: 'rangpur', divisionId: 'rangpur', nameBn: 'রংপুর', nameEn: 'Rangpur', aliases: [], lat: 25.7439, lng: 89.2752 },
  { id: 'dinajpur', divisionId: 'rangpur', nameBn: 'দিনাজপুর', nameEn: 'Dinajpur', aliases: [], lat: 25.6217, lng: 88.6355 },
  { id: 'gaibandha', divisionId: 'rangpur', nameBn: 'গাইবান্ধা', nameEn: 'Gaibandha', aliases: [], lat: 25.3288, lng: 89.5281 },
  { id: 'kurigram', divisionId: 'rangpur', nameBn: 'কুড়িগ্রাম', nameEn: 'Kurigram', aliases: [], lat: 25.8054, lng: 89.6362 },
  { id: 'lalmonirhat', divisionId: 'rangpur', nameBn: 'লালমনিরহাট', nameEn: 'Lalmonirhat', aliases: [], lat: 25.9165, lng: 89.4532 },
  { id: 'nilphamari', divisionId: 'rangpur', nameBn: 'নীলফামারী', nameEn: 'Nilphamari', aliases: [], lat: 25.9318, lng: 88.856 },
  { id: 'panchagarh', divisionId: 'rangpur', nameBn: 'পঞ্চগড়', nameEn: 'Panchagarh', aliases: [], lat: 26.3411, lng: 88.5542 },
  { id: 'thakurgaon', divisionId: 'rangpur', nameBn: 'ঠাকুরগাঁও', nameEn: 'Thakurgaon', aliases: [], lat: 26.0337, lng: 88.4617 },

  // Mymensingh Division (4)
  { id: 'mymensingh', divisionId: 'mymensingh', nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh', aliases: [], lat: 24.7471, lng: 90.4203 },
  { id: 'jamalpur', divisionId: 'mymensingh', nameBn: 'জামালপুর', nameEn: 'Jamalpur', aliases: [], lat: 24.9375, lng: 89.9378 },
  { id: 'netrokona', divisionId: 'mymensingh', nameBn: 'নেত্রকোণা', nameEn: 'Netrokona', aliases: ['netrakona'], lat: 24.8709, lng: 90.7279 },
  { id: 'sherpur', divisionId: 'mymensingh', nameBn: 'শেরপুর', nameEn: 'Sherpur', aliases: [], lat: 25.0205, lng: 90.0153 },
];

const DISTRICT_SHARDS: Record<string, BdDistrictShard> = {
  cumilla: {
    districtId: 'cumilla',
    upazilas: [
      { id: 'nangalkot', nameBn: 'নাঙ্গলকোট', nameEn: 'Nangalkot', areaType: 'upazila', hasVerifiedUnits: true },
      { id: 'chauddagram', nameBn: 'চৌদ্দগ্রাম', nameEn: 'Chauddagram', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'laksam', nameBn: 'লাকসাম', nameEn: 'Laksam', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'monohargonj', nameBn: 'মনোহরগঞ্জ', nameEn: 'Monohargonj', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'cumilla-adarsha-sadar', nameBn: 'কুমিল্লা আদর্শ সদর', nameEn: 'Cumilla Adarsha Sadar', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'cumilla-sadar-dakshin', nameBn: 'কুমিল্লা সদর দক্ষিণ', nameEn: 'Cumilla Sadar Dakshin', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'barura', nameBn: 'বরুড়া', nameEn: 'Barura', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'burichang', nameBn: 'বুড়িচং', nameEn: 'Burichang', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'chandina', nameBn: 'চান্দিনা', nameEn: 'Chandina', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'daudkandi', nameBn: 'দাউদকান্দি', nameEn: 'Daudkandi', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'debidwar', nameBn: 'দেবিদ্বার', nameEn: 'Debidwar', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'muradnagar', nameBn: 'মুরাদনগর', nameEn: 'Muradnagar', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'homna', nameBn: 'হোমনা', nameEn: 'Homna', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'lalmai', nameBn: 'লালমাই', nameEn: 'Lalmai', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'meghna', nameBn: 'মেঘনা', nameEn: 'Meghna', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'titas', nameBn: 'তিতাস', nameEn: 'Titas', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'brahmanpara', nameBn: 'ব্রাহ্মণপাড়া', nameEn: 'Brahmanpara', areaType: 'upazila', hasVerifiedUnits: false },
    ],
    units: [
      { id: 'nangalkot-poura', upazilaId: 'nangalkot', nameBn: 'নাঙ্গলকোট পৌরসভা', nameEn: 'Nangalkot Pourashava', kind: 'pourashava' },
      { id: 'dhalua', upazilaId: 'nangalkot', nameBn: 'ঢালুয়া ইউনিয়ন', nameEn: 'Dhalua Union', kind: 'union' },
      { id: 'baxganj', upazilaId: 'nangalkot', nameBn: 'বক্সগঞ্জ ইউনিয়ন', nameEn: 'Baxganj Union', kind: 'union' },
      { id: 'daulkhar', upazilaId: 'nangalkot', nameBn: 'দৌলখাঁড় ইউনিয়ন', nameEn: 'Daulkhar Union', kind: 'union' },
      { id: 'bangodda', upazilaId: 'nangalkot', nameBn: 'বাঙ্গড্ডা ইউনিয়ন', nameEn: 'Bangodda Union', kind: 'union' },
      { id: 'hesakhal', upazilaId: 'nangalkot', nameBn: 'হেসাখাল ইউনিয়ন', nameEn: 'Hesakhal Union', kind: 'union' },
      { id: 'mokrha', upazilaId: 'nangalkot', nameBn: 'মোকরা ইউনিয়ন', nameEn: 'Mokra Union', kind: 'union' },
      { id: 'raikot', upazilaId: 'nangalkot', nameBn: 'রায়কোট ইউনিয়ন', nameEn: 'Raikot Union', kind: 'union' },
      { id: 'periya', upazilaId: 'nangalkot', nameBn: 'পেরিয়া ইউনিয়ন', nameEn: 'Periya Union', kind: 'union' },
      { id: 'satbaria', upazilaId: 'nangalkot', nameBn: 'সাতবাড়িয়া ইউনিয়ন', nameEn: 'Satbaria Union', kind: 'union' },
      { id: 'jodda', upazilaId: 'nangalkot', nameBn: 'জোড্ডা ইউনিয়ন', nameEn: 'Jodda Union', kind: 'union' },
      { id: 'adrah', upazilaId: 'nangalkot', nameBn: 'আদ্রা ইউনিয়ন', nameEn: 'Adra Union', kind: 'union' },
    ],
    postOffices: [
      { id: 'po-gunabati', upazilaId: 'nangalkot', unitId: 'dhalua', nameBn: 'গুণবতী', nameEn: 'Gunabati', postcode: '3583' },
      { id: 'po-nangalkot', upazilaId: 'nangalkot', unitId: 'nangalkot-poura', nameBn: 'নাঙ্গলকোট', nameEn: 'Nangalkot', postcode: '3580' },
      { id: 'po-dhalua', upazilaId: 'nangalkot', unitId: 'dhalua', nameBn: 'ঢালুয়া', nameEn: 'Dhalua', postcode: '3581' },
      { id: 'po-chhariabazar', upazilaId: 'nangalkot', nameBn: 'ছারিয়াবাজার', nameEn: 'Chhariabazar', postcode: '3582' },
      { id: 'po-cumilla-sadar', upazilaId: 'cumilla-adarsha-sadar', nameBn: 'কুমিল্লা সদর', nameEn: 'Cumilla Sadar', postcode: '3500' },
      { id: 'po-laksam', upazilaId: 'laksam', nameBn: 'লাকসাম', nameEn: 'Laksam', postcode: '3570' },
      { id: 'po-chauddagram', upazilaId: 'chauddagram', nameBn: 'চৌদ্দগ্রাম', nameEn: 'Chauddagram', postcode: '3550' },
    ],
  },
  dhaka: {
    districtId: 'dhaka',
    upazilas: [
      { id: 'dhanmondi', nameBn: 'ধানমন্ডি', nameEn: 'Dhanmondi', areaType: 'metro_thana', hasVerifiedUnits: false },
      { id: 'mirpur', nameBn: 'মিরপুর', nameEn: 'Mirpur', areaType: 'metro_thana', hasVerifiedUnits: false },
      { id: 'uttara', nameBn: 'উত্তরা', nameEn: 'Uttara', areaType: 'metro_thana', hasVerifiedUnits: false },
      { id: 'motijheel', nameBn: 'মতিঝিল', nameEn: 'Motijheel', areaType: 'metro_thana', hasVerifiedUnits: false },
      { id: 'gulshan', nameBn: 'গুলশান', nameEn: 'Gulshan', areaType: 'metro_thana', hasVerifiedUnits: false },
      { id: 'savar', nameBn: 'সাভার', nameEn: 'Savar', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'keraniganj', nameBn: 'কেরানীগঞ্জ', nameEn: 'Keraniganj', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'dhamrai', nameBn: 'ধামরাই', nameEn: 'Dhamrai', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'dohar', nameBn: 'দোহার', nameEn: 'Dohar', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'nawabganj-dhk', nameBn: 'নবাবগঞ্জ', nameEn: 'Nawabganj', areaType: 'upazila', hasVerifiedUnits: false },
    ],
    units: [],
    postOffices: [
      { id: 'po-dhanmondi', upazilaId: 'dhanmondi', nameBn: 'জিগাতলা', nameEn: 'Jigatola', postcode: '1209' },
      { id: 'po-mirpur', upazilaId: 'mirpur', nameBn: 'মিরপুর টিএসও', nameEn: 'Mirpur TSO', postcode: '1216' },
      { id: 'po-uttara', upazilaId: 'uttara', nameBn: 'উত্তরা মডেল টাউন', nameEn: 'Uttara Model Town', postcode: '1230' },
      { id: 'po-motijheel', upazilaId: 'motijheel', nameBn: 'ঢাকা জিপিও', nameEn: 'Dhaka GPO', postcode: '1000' },
      { id: 'po-savar', upazilaId: 'savar', nameBn: 'সাভার', nameEn: 'Savar', postcode: '1340' },
    ],
  },
  chattogram: {
    districtId: 'chattogram',
    upazilas: [
      { id: 'kotwali-ctg', nameBn: 'কোতোয়ালী', nameEn: 'Kotwali', areaType: 'metro_thana', hasVerifiedUnits: false },
      { id: 'panchlaish', nameBn: 'পাঁচলাইশ', nameEn: 'Panchlaish', areaType: 'metro_thana', hasVerifiedUnits: false },
      { id: 'patiya', nameBn: 'পটিয়া', nameEn: 'Patiya', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'sitakunda', nameBn: 'সীতাকুণ্ড', nameEn: 'Sitakunda', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'mirsharai', nameBn: 'মীরসরাই', nameEn: 'Mirsharai', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'hathazari', nameBn: 'হাটহাজারী', nameEn: 'Hathazari', areaType: 'upazila', hasVerifiedUnits: false },
    ],
    units: [],
    postOffices: [
      { id: 'po-ctg-gpo', upazilaId: 'kotwali-ctg', nameBn: 'চট্টগ্রাম জিপিও', nameEn: 'Chattogram GPO', postcode: '4000' },
      { id: 'po-patiya', upazilaId: 'patiya', nameBn: 'পটিয়া', nameEn: 'Patiya', postcode: '4370' },
    ],
  },
  feni: {
    districtId: 'feni',
    upazilas: [
      { id: 'feni-sadar', nameBn: 'ফেনী সদর', nameEn: 'Feni Sadar', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'chhagalnaiya', nameBn: 'ছাগলনাইয়া', nameEn: 'Chhagalnaiya', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'daganbhuiyan', nameBn: 'দাগনভূঞা', nameEn: 'Daganbhuiyan', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'sonagazi', nameBn: 'সোনাগাজী', nameEn: 'Sonagazi', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'parshuram', nameBn: 'পরশুরাম', nameEn: 'Parshuram', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'fulgazi', nameBn: 'ফুলগাজী', nameEn: 'Fulgazi', areaType: 'upazila', hasVerifiedUnits: false },
    ],
    units: [],
    postOffices: [
      { id: 'po-feni-sadar', upazilaId: 'feni-sadar', nameBn: 'ফেনী সদর', nameEn: 'Feni Sadar', postcode: '3900' },
    ],
  },
  noakhali: {
    districtId: 'noakhali',
    upazilas: [
      { id: 'noakhali-sadar', nameBn: 'নোয়াখালী সদর', nameEn: 'Noakhali Sadar', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'begumganj', nameBn: 'বেগমগঞ্জ', nameEn: 'Begumganj', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'senbagh', nameBn: 'সেনবাগ', nameEn: 'Senbagh', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'chatkhil', nameBn: 'চাটখিল', nameEn: 'Chatkhil', areaType: 'upazila', hasVerifiedUnits: false },
      { id: 'companiganj', nameBn: 'কোম্পানীগঞ্জ', nameEn: 'Companiganj', areaType: 'upazila', hasVerifiedUnits: false },
    ],
    units: [],
    postOffices: [
      { id: 'po-maijdee', upazilaId: 'noakhali-sadar', nameBn: 'মাইজদী কোর্ট', nameEn: 'Maijdee Court', postcode: '3800' },
      { id: 'po-senbagh', upazilaId: 'senbagh', nameBn: 'সেনবাগ', nameEn: 'Senbagh', postcode: '3860' },
    ],
  },
};

function norm(s: string): string {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export async function loadBdAddressIndex(): Promise<BdAddressIndex> {
  return { divisions: DIVISIONS, districts: DISTRICTS };
}

export async function loadDistrictShard(
  districtId: string,
  _opts?: { signal?: AbortSignal }
): Promise<BdDistrictShard | null> {
  return DISTRICT_SHARDS[districtId] || null;
}

export function formatPlaceLabel(
  item: { nameBn: string; nameEn: string },
  locale: AddressLocale
): string {
  return locale === 'en' ? item.nameEn : item.nameBn;
}

export function formatPostOfficeValue(po: BdPostOffice, locale: AddressLocale): string {
  return locale === 'en' ? `${po.nameEn} (${po.postcode})` : `${po.nameBn} (${po.postcode})`;
}

export function findDivision(index: BdAddressIndex, raw: string): BdDivision | undefined {
  const q = norm(raw);
  if (!q) return undefined;
  return index.divisions.find(
    (d) =>
      d.id === q ||
      norm(d.nameBn) === q ||
      norm(d.nameEn) === q ||
      d.aliases.some((a) => norm(a) === q)
  );
}

export function getDistrictsForDivision(index: BdAddressIndex, divisionId?: string): BdDistrict[] {
  if (!divisionId) return index.districts;
  return index.districts.filter((d) => d.divisionId === divisionId);
}

export function findDistrict(
  index: BdAddressIndex,
  raw: string,
  divisionId?: string
): BdDistrict | undefined {
  const q = norm(raw);
  if (!q) return undefined;
  const pool = divisionId ? getDistrictsForDivision(index, divisionId) : index.districts;
  return (
    pool.find(
      (d) =>
        d.id === q ||
        norm(d.nameBn) === q ||
        norm(d.nameEn) === q ||
        d.aliases.some((a) => norm(a) === q)
    ) ||
    index.districts.find(
      (d) =>
        d.id === q ||
        norm(d.nameBn) === q ||
        norm(d.nameEn) === q ||
        d.aliases.some((a) => norm(a) === q)
    )
  );
}

export function findUpazilaInShard(shard: BdDistrictShard, raw: string): BdUpazila | undefined {
  const q = norm(raw);
  if (!q) return undefined;
  return shard.upazilas.find(
    (u) => u.id === q || norm(u.nameBn) === q || norm(u.nameEn) === q
  );
}

export function getUnitsForUpazila(shard: BdDistrictShard, upazilaId: string): BdAdminUnit[] {
  return shard.units.filter((u) => u.upazilaId === upazilaId);
}

export function findUnitInShard(
  shard: BdDistrictShard,
  upazilaId: string,
  raw: string
): BdAdminUnit | undefined {
  const q = norm(raw);
  if (!q) return undefined;
  return getUnitsForUpazila(shard, upazilaId).find(
    (u) => u.id === q || norm(u.nameBn) === q || norm(u.nameEn) === q
  );
}

export function getPostOfficesForSelection(
  shard: BdDistrictShard,
  upazilaId: string,
  unitId?: string
): { unitMatched: BdPostOffice[]; upazilaLevel: BdPostOffice[]; hasAnyVerified: boolean } {
  const all = shard.postOffices.filter((po) => po.upazilaId === upazilaId);
  const unitMatched = unitId ? all.filter((po) => po.unitId === unitId) : [];
  const upazilaLevel = all.filter((po) => !unitId || po.unitId !== unitId);
  return {
    unitMatched,
    upazilaLevel,
    hasAnyVerified: all.length > 0,
  };
}

export function cascadeDivisionChange(
  index: BdAddressIndex,
  value: StructuredAddressValue,
  raw: string,
  locale: AddressLocale
): StructuredAddressValue {
  const matched = findDivision(index, raw);
  const changed = matched?.id !== value.divisionId;
  return {
    ...value,
    division: matched ? formatPlaceLabel(matched, locale) : raw,
    divisionId: matched?.id,
    district: changed && matched ? '' : value.district,
    districtId: changed && matched ? undefined : value.districtId,
    upazilaThana: changed && matched ? '' : value.upazilaThana,
    upazilaId: changed && matched ? undefined : value.upazilaId,
    unionMunicipality: changed && matched ? '' : value.unionMunicipality,
    unitId: changed && matched ? undefined : value.unitId,
    postOfficeCode: changed && matched ? '' : value.postOfficeCode,
    postOfficeId: changed && matched ? undefined : value.postOfficeId,
  };
}

export function cascadeDistrictChange(
  index: BdAddressIndex,
  value: StructuredAddressValue,
  raw: string,
  locale: AddressLocale,
  _shard: BdDistrictShard | null
): StructuredAddressValue {
  const matched = findDistrict(index, raw, value.divisionId);
  const parentDiv = matched ? index.divisions.find((d) => d.id === matched.divisionId) : undefined;
  const changed = matched?.id !== value.districtId;
  return {
    ...value,
    division: parentDiv ? formatPlaceLabel(parentDiv, locale) : value.division,
    divisionId: parentDiv?.id ?? value.divisionId,
    district: matched ? formatPlaceLabel(matched, locale) : raw,
    districtId: matched?.id,
    upazilaThana: changed && matched ? '' : value.upazilaThana,
    upazilaId: changed && matched ? undefined : value.upazilaId,
    unionMunicipality: changed && matched ? '' : value.unionMunicipality,
    unitId: changed && matched ? undefined : value.unitId,
    postOfficeCode: changed && matched ? '' : value.postOfficeCode,
    postOfficeId: changed && matched ? undefined : value.postOfficeId,
  };
}

export function cascadeUpazilaChange(
  shard: BdDistrictShard | null,
  value: StructuredAddressValue,
  raw: string,
  locale: AddressLocale
): StructuredAddressValue {
  const matched = shard ? findUpazilaInShard(shard, raw) : undefined;
  const changed = matched?.id !== value.upazilaId;
  return {
    ...value,
    upazilaThana: matched ? formatPlaceLabel(matched, locale) : raw,
    upazilaId: matched?.id,
    unionMunicipality: changed && matched ? '' : value.unionMunicipality,
    unitId: changed && matched ? undefined : value.unitId,
    postOfficeCode: changed && matched ? '' : value.postOfficeCode,
    postOfficeId: changed && matched ? undefined : value.postOfficeId,
  };
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function resolveCoordinatesOffline(
  index: BdAddressIndex,
  lat: number,
  lng: number,
  _accuracyMeters?: number
): GpsResolutionOutcome {
  // Check bounding box of Bangladesh
  if (lat < 20.3 || lat > 26.8 || lng < 87.8 || lng > 92.9) {
    return {
      ok: false,
      origin: 'error',
      candidates: [],
      messageBn: 'বর্তমান অবস্থান বাংলাদেশের বাইরে বলে মনে হচ্ছে — নিচে থেকে নিজে ঠিকানা বেছে নিন।',
      messageEn: 'Detected location appears outside Bangladesh — please select your address manually.',
    };
  }

  const ranked = index.districts
    .map((d) => {
      const div = index.divisions.find((v) => v.id === d.divisionId)!;
      return {
        divisionId: div.id,
        divisionBn: div.nameBn,
        divisionEn: div.nameEn,
        districtId: d.id,
        districtBn: d.nameBn,
        districtEn: d.nameEn,
        distanceKm: haversineKm(lat, lng, d.lat, d.lng),
      };
    })
    .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999))
    .slice(0, 3);

  const primary = ranked[0];
  const uncertain =
    ranked.length > 1 &&
    Math.abs((ranked[1].distanceKm ?? 99) - (primary.distanceKm ?? 0)) < 12;

  return {
    ok: true,
    origin: 'offline-centroid',
    primary,
    candidates: ranked,
    uncertainBoundary: uncertain,
    messageBn: uncertain
      ? `কাছাকাছি জেলা: ${primary.districtBn} বা ${ranked[1].districtBn}। সঠিক জেলায় ক্লিক করুন।`
      : `অফলাইন অবস্থান অনুযায়ী শনাক্ত জেলা: ${primary.districtBn}, ${primary.divisionBn}।`,
    messageEn: uncertain
      ? `Near district boundary (${primary.districtEn} / ${ranked[1].districtEn}). Pick your district below.`
      : `Nearest district detected offline: ${primary.districtEn}, ${primary.divisionEn}.`,
  };
}

export async function resolveCoordinatesWithNominatim(
  index: BdAddressIndex,
  lat: number,
  lng: number,
  _opts?: { accuracyMeters?: number }
): Promise<GpsResolutionOutcome> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&accept-language=en`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) throw new Error('Lookup failed');
    const json = (await res.json()) as {
      address?: { state_district?: string; county?: string; city?: string; town?: string; state?: string };
    };
    const addr = json.address || {};
    const distQuery = (addr.state_district || addr.county || addr.city || '').replace(/district/i, '').trim();
    const matched = findDistrict(index, distQuery);
    if (matched) {
      const div = index.divisions.find((d) => d.id === matched.divisionId)!;
      const cand: GpsAddressCandidate = {
        divisionId: div.id,
        divisionBn: div.nameBn,
        divisionEn: div.nameEn,
        districtId: matched.id,
        districtBn: matched.nameBn,
        districtEn: matched.nameEn,
      };
      return {
        ok: true,
        origin: 'nominatim',
        primary: cand,
        candidates: [cand],
        messageBn: `ম্যাপ লুকআপ সম্পন্ন: ${cand.districtBn}, ${cand.divisionBn}।`,
        messageEn: `Map lookup matched: ${cand.districtEn}, ${cand.divisionEn}.`,
      };
    }
    return resolveCoordinatesOffline(index, lat, lng);
  } catch {
    return resolveCoordinatesOffline(index, lat, lng);
  }
}

export function mergeGpsCandidateSafely(
  current: StructuredAddressValue,
  candidate: GpsAddressCandidate,
  manuallyEdited: Set<string>,
  locale: AddressLocale
): StructuredAddressValue {
  const next = { ...current };
  if (!manuallyEdited.has('division') && !current.division.trim()) {
    next.division = locale === 'en' ? candidate.divisionEn : candidate.divisionBn;
    next.divisionId = candidate.divisionId;
  }
  if (!manuallyEdited.has('district') && !current.district.trim()) {
    next.district = locale === 'en' ? candidate.districtEn : candidate.districtBn;
    next.districtId = candidate.districtId;
  }
  if (candidate.upazilaId && !manuallyEdited.has('upazilaThana') && !current.upazilaThana.trim()) {
    next.upazilaThana = locale === 'en' ? candidate.upazilaEn || '' : candidate.upazilaBn || '';
    next.upazilaId = candidate.upazilaId;
  }
  return next;
}

export async function migrateLegacyAddress(
  legacy: { division?: string; district?: string; upazilaThana?: string; postOfficeCode?: string },
  locale: AddressLocale
): Promise<{ migrated: StructuredAddressValue; matchedFields: string[] }> {
  const index = await loadBdAddressIndex();
  const matchedFields: string[] = [];
  const res: StructuredAddressValue = {
    ...EMPTY_STRUCTURED_ADDRESS,
    division: legacy.division || '',
    district: legacy.district || '',
    upazilaThana: legacy.upazilaThana || '',
    postOfficeCode: legacy.postOfficeCode || '',
  };

  const dist = legacy.district ? findDistrict(index, legacy.district) : undefined;
  if (dist) {
    res.districtId = dist.id;
    matchedFields.push('district');
    const div = index.divisions.find((d) => d.id === dist.divisionId);
    if (div) {
      res.divisionId = div.id;
      if (!res.division) res.division = formatPlaceLabel(div, locale);
      matchedFields.push('division');
    }
    const shard = await loadDistrictShard(dist.id);
    if (shard && legacy.upazilaThana) {
      const upz = findUpazilaInShard(shard, legacy.upazilaThana);
      if (upz) {
        res.upazilaId = upz.id;
        matchedFields.push('upazilaThana');
      }
    }
  }
  return { migrated: res, matchedFields };
}
