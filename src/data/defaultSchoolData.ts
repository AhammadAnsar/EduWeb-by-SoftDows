import { SchoolDatabase, MenuItemConfig } from '../types/school';
import { DEFAULT_ACADEMIC_PORTAL_DATA } from './academicPortalData';
import { DEFAULT_ADMISSION_PORTAL_DATA } from './admissionPortalData';
import { DEFAULT_FEES_PORTAL_DATA } from './feesPortalData';

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const defaultSchoolLogoSvg = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="56" fill="url(#bg)" stroke="#f59e0b" stroke-width="4"/>
  <circle cx="60" cy="60" r="48" fill="none" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3,3"/>
  <path d="M35 72 L60 58 L85 72 L85 44 L60 32 L35 44 Z" fill="#fef3c7" opacity="0.95"/>
  <path d="M60 32 L60 58" stroke="#064e3b" stroke-width="2"/>
  <circle cx="60" cy="24" r="6" fill="#ef4444"/>
  <text x="60" y="92" font-family="serif" font-size="13" font-weight="bold" fill="#fde68a" text-anchor="middle">১৯৯৩</text>
</svg>
`);

const createAvatarDataUrl = (initials: string, bg: string, accent: string) =>
  svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <rect width="200" height="200" rx="100" fill="${bg}"/>
  <circle cx="100" cy="78" r="34" fill="${accent}" opacity="0.9"/>
  <path d="M40 175 C40 132 160 132 160 175" fill="${accent}" opacity="0.9"/>
  <text x="100" y="88" font-family="serif" font-size="24" font-weight="bold" fill="${bg}" text-anchor="middle">${initials}</text>
</svg>
`);

const createSignatureDataUrl = (name: string) =>
  svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 48" width="160" height="48">
  <path d="M12 32 C 28 8, 48 38, 70 20 C 88 6, 102 36, 124 18 C 136 28, 148 20, 154 26" fill="none" stroke="#064e3b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 38 C 50 36, 110 37, 146 36" fill="none" stroke="#047857" stroke-width="1.2" stroke-linecap="round"/>
  <text x="80" y="45" font-family="sans-serif" font-size="7.5" fill="#475569" text-anchor="middle">${name}</text>
</svg>
`);

const createSceneDataUrl = (title: string, subtitle: string, c1: string, c2: string) =>
  svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="100%" stop-color="${c2}" />
    </linearGradient>
  </defs>
  <rect width="960" height="540" fill="url(#g)"/>
  <circle cx="820" cy="100" r="52" fill="#ef4444" opacity="0.82"/>
  <rect x="90" y="150" width="780" height="240" rx="10" fill="#ffffff" opacity="0.12" stroke="#ffffff" stroke-width="2"/>
  <rect x="130" y="190" width="110" height="80" rx="6" fill="#ffffff" opacity="0.22"/>
  <rect x="270" y="190" width="110" height="80" rx="6" fill="#ffffff" opacity="0.22"/>
  <rect x="410" y="190" width="140" height="195" rx="6" fill="#fde68a" opacity="0.28"/>
  <rect x="580" y="190" width="110" height="80" rx="6" fill="#ffffff" opacity="0.22"/>
  <rect x="720" y="190" width="110" height="80" rx="6" fill="#ffffff" opacity="0.22"/>
  <path d="M0 440 Q 480 410 960 440 L 960 540 L 0 540 Z" fill="#022c22" opacity="0.55"/>
  <text x="480" y="475" font-family="serif" font-size="30" font-weight="bold" fill="#ffffff" text-anchor="middle">${title}</text>
  <text x="480" y="510" font-family="serif" font-size="18" fill="#a7f3d0" text-anchor="middle">${subtitle}</text>
</svg>
`);

const createWideHeroBannerDataUrl = (
  _themeLabel: string,
  _subLabel: string,
  c1: string,
  c2: string,
  accent: string,
  sceneVariant: 1 | 2 | 3 | 4 | 5 = 1
) => {
  const sceneArtwork =
    sceneVariant === 2
      ? `
  <!-- Scene 2: Multimedia Smart Classroom, Projector Screen & ICT Lab -->
  <circle cx="1080" cy="82" r="56" fill="${accent}" opacity="0.22" />
  <rect x="90" y="58" width="520" height="215" rx="14" fill="#ffffff" opacity="0.14" stroke="${accent}" stroke-width="2" />
  <rect x="115" y="80" width="470" height="150" rx="8" fill="#0f172a" opacity="0.65" stroke="#ffffff" stroke-width="1.2" />
  <polygon points="290,120 290,190 360,155" fill="${accent}" opacity="0.85" />
  <circle cx="315" cy="155" r="44" fill="none" stroke="${accent}" stroke-width="2" opacity="0.6" />
  <!-- ICT Workstation Desks on Right -->
  <rect x="660" y="110" width="150" height="95" rx="8" fill="#ffffff" opacity="0.2" stroke="#ffffff" stroke-width="1.5" />
  <rect x="840" y="110" width="150" height="95" rx="8" fill="#ffffff" opacity="0.2" stroke="#ffffff" stroke-width="1.5" />
  <rect x="1020" y="110" width="150" height="95" rx="8" fill="#ffffff" opacity="0.2" stroke="#ffffff" stroke-width="1.5" />
  <rect x="640" y="215" width="550" height="16" rx="4" fill="${accent}" opacity="0.45" />
`
      : sceneVariant === 3
      ? `
  <!-- Scene 3: Central Library Arches & Science Lab Dome -->
  <circle cx="640" cy="70" r="48" fill="${accent}" opacity="0.28" />
  <path d="M 180 285 L 180 120 Q 310 55 440 120 L 440 285 Z" fill="#ffffff" opacity="0.16" stroke="${accent}" stroke-width="2" />
  <path d="M 480 285 L 480 95 Q 640 25 800 95 L 800 285 Z" fill="${accent}" opacity="0.22" stroke="#ffffff" stroke-width="2" />
  <path d="M 840 285 L 840 120 Q 970 55 1100 120 L 1100 285 Z" fill="#ffffff" opacity="0.16" stroke="${accent}" stroke-width="2" />
  <!-- Library Bookshelves Grid -->
  <rect x="225" y="145" width="170" height="18" rx="3" fill="${accent}" opacity="0.45" />
  <rect x="225" y="180" width="170" height="18" rx="3" fill="#ffffff" opacity="0.3" />
  <rect x="225" y="215" width="170" height="18" rx="3" fill="${accent}" opacity="0.45" />
  <circle cx="640" cy="175" r="48" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.55" />
  <circle cx="640" cy="175" r="18" fill="${accent}" opacity="0.75" />
  <rect x="885" y="145" width="170" height="18" rx="3" fill="${accent}" opacity="0.45" />
  <rect x="885" y="180" width="170" height="18" rx="3" fill="#ffffff" opacity="0.3" />
  <rect x="885" y="215" width="170" height="18" rx="3" fill="${accent}" opacity="0.45" />
`
      : sceneVariant === 4
      ? `
  <!-- Scene 4: Wide Green Sports Field, Pavilion, Flag & Trees -->
  <circle cx="1060" cy="78" r="42" fill="#facc15" opacity="0.85" />
  <path d="M 0 230 Q 340 165 680 220 T 1280 205 L 1280 360 L 0 360 Z" fill="#15803d" opacity="0.55" />
  <!-- Sports Goalpost & Track Lines -->
  <rect x="150" y="135" width="180" height="110" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.65" />
  <line x1="640" y1="215" x2="640" y2="355" stroke="#ffffff" stroke-width="3" stroke-dasharray="8,6" opacity="0.5" />
  <ellipse cx="640" cy="285" rx="190" ry="38" fill="none" stroke="${accent}" stroke-width="2.5" opacity="0.55" />
  <!-- Scout Tent & Flagpole on Right -->
  <polygon points="880,255 965,135 1050,255" fill="${accent}" opacity="0.4" stroke="#ffffff" stroke-width="2" />
  <line x1="760" y1="70" x2="760" y2="260" stroke="#ffffff" stroke-width="4" opacity="0.8" />
  <rect x="764" y="75" width="76" height="46" rx="3" fill="#047857" stroke="#ffffff" stroke-width="1.2" />
  <circle cx="800" cy="98" r="13" fill="#ef4444" />
`
      : sceneVariant === 5
      ? `
  <!-- Scene 5: Central Shahid Minar Monument, Red Rising Sun & Floral Tribute -->
  <circle cx="640" cy="165" r="92" fill="#ef4444" opacity="0.82" />
  <rect x="340" y="268" width="600" height="22" rx="4" fill="#ffffff" opacity="0.4" />
  <rect x="390" y="250" width="500" height="18" rx="3" fill="${accent}" opacity="0.45" />
  <!-- Shahid Minar Pillars -->
  <rect x="455" y="135" width="22" height="115" rx="3" fill="#ffffff" opacity="0.78" />
  <rect x="520" y="115" width="24" height="135" rx="3" fill="#ffffff" opacity="0.85" />
  <path d="M 605 250 L 605 88 L 625 58 L 675 58 L 675 88 L 675 250 Z" fill="#ffffff" opacity="0.92" />
  <rect x="736" y="115" width="24" height="135" rx="3" fill="#ffffff" opacity="0.85" />
  <rect x="803" y="135" width="22" height="115" rx="3" fill="#ffffff" opacity="0.78" />
  <!-- Side Heritage Trees -->
  <circle cx="210" cy="195" r="65" fill="#ffffff" opacity="0.12" />
  <circle cx="1070" cy="195" r="65" fill="#ffffff" opacity="0.12" />
`
      : `
  <!-- Scene 1: Main Academic Building Panorama & Shahid Minar Silhouette -->
  <circle cx="170" cy="88" r="38" fill="#ef4444" opacity="0.82" />
  <rect x="80" y="95" width="760" height="195" rx="10" fill="#ffffff" opacity="0.12" stroke="#ffffff" stroke-width="1.5" />
  <rect x="115" y="128" width="95" height="62" rx="5" fill="#ffffff" opacity="0.24" />
  <rect x="235" y="128" width="95" height="62" rx="5" fill="#ffffff" opacity="0.24" />
  <rect x="365" y="115" width="150" height="175" rx="6" fill="${accent}" opacity="0.28" stroke="${accent}" stroke-width="1.5" />
  <polygon points="440,68 345,115 535,115" fill="${accent}" opacity="0.45" />
  <rect x="545" y="128" width="95" height="62" rx="5" fill="#ffffff" opacity="0.24" />
  <rect x="665" y="128" width="95" height="62" rx="5" fill="#ffffff" opacity="0.24" />
  <rect x="920" y="140" width="14" height="145" rx="2" fill="#ffffff" opacity="0.28" />
  <rect x="955" y="115" width="18" height="170" rx="2" fill="#ffffff" opacity="0.38" />
  <rect x="995" y="140" width="14" height="145" rx="2" fill="#ffffff" opacity="0.28" />
  <circle cx="964" cy="175" r="28" fill="#ef4444" opacity="0.65" />
`;

  return svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 360" width="1280" height="360">
  <defs>
    <linearGradient id="hb" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="55%" stop-color="${c2}" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
    <radialGradient id="glow" cx="25%" cy="35%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.3" />
      <stop offset="100%" stop-color="${c1}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1280" height="360" fill="url(#hb)" />
  <rect width="1280" height="360" fill="url(#glow)" />
  ${sceneArtwork}
  <path d="M0 285 Q 640 262 1280 285 L 1280 360 L 0 360 Z" fill="#022c22" opacity="0.72" />
</svg>
`);
};

export const defaultSchoolData: SchoolDatabase = {
  profile: {
    nameBn: 'চৌকুড়ী উচ্চ বিদ্যালয়',
    nameEn: 'CHOWKURI HIGH SCHOOL',
    eiin: '105876',
    schoolCode: '3583',
    estDate: '01/01/1993',
    type: 'বিদ্যালয় (সহশিক্ষা)',
    level: 'মাধ্যমিক ও নিম্ন মাধ্যমিক',
    management: 'বেসরকারি (এমপিওভুক্ত)',
    mpoStatus: 'হ্যাঁ (এমপিওভুক্ত)',
    mpoDateLowerSecondary: '01/05/1995',
    mpoDateSecondary: '15/05/2000',
    recognitionValidUntil: '31/12/2026',

    headNameBn: 'মোঃ কামাল হোসেন',
    headNameEn: 'Md. Kamal Hossain',
    headDesignationBn: 'সহকারী প্রধান শিক্ষক ও ভারপ্রাপ্ত প্রধান শিক্ষক',
    headDesignationEn: 'Assistant Headmaster & Acting Headmaster',
    headMessageBn:
      'চৌকুড়ী উচ্চ বিদ্যালয়ের পক্ষ থেকে সকল শিক্ষার্থী, অভিভাবক ও শুভানুধ্যায়ীদের জানাই আন্তরিক শুভেচ্ছা ও অভিনন্দন। ১৯৯৩ সালে প্রতিষ্ঠার পর থেকে অত্র প্রতিষ্ঠানটি নাঙ্গলকোট উপজেলার শিক্ষাদীক্ষায় এক অনন্য আলোকবর্তিকা হিসেবে ভূমিকা রেখে আসছে। আমরা শিক্ষার্থীদের শুধু পুঁথিগত বিদ্যায় নয়, বরং নৈতিকতা, দেশপ্রেম, তথ্যপ্রযুক্তি এবং বাস্তবমুখী মানবিক শিক্ষায় সুনাগরিক হিসেবে গড়ে তুলতে প্রতিশ্রুতিবদ্ধ। সরকারের স্মার্ট শিক্ষা ব্যবস্থার অংশ হিসেবে আমাদের এই প্রাতিষ্ঠানিক ওয়েব প্ল্যাটফর্ম উন্মুক্ত করা হলো।',
    headMessageEn:
      'Welcome to Chowkuri High School. Established in 1993, our institution has been fostering academic excellence, moral values, and extracurricular prowess among the youth of Nangalkot, Cumilla. We are committed to preparing future leaders through modern digital education, disciplined environment, and holistic care.',
    headPhoto: createAvatarDataUrl('KH', '#064e3b', '#fde68a'),

    chairmanNameBn: 'জনাব মোঃ নুরুল ইসলাম',
    chairmanNameEn: 'Mr. Md. Nurul Islam',
    chairmanDesignationBn: 'সভাপতি, পরিচালনা পর্ষদ (এডহক কমিটি)',
    chairmanDesignationEn: 'President, Managing Committee (Ad-hoc)',
    chairmanMessageBn:
      'ঐতিহ্যবাহী চৌকুড়ী উচ্চ বিদ্যালয় ১৯৯৩ সালে প্রতিষ্ঠার পর থেকে নাঙ্গলকোট অঞ্চলের শিক্ষাবিস্তারে অনন্য অবদান রেখে চলেছে। একটি আধুনিক, নৈতিক ও বিজ্ঞানমনস্ক প্রজন্ম গড়ে তুলতে আমাদের পরিচালনা পর্ষদ, অভিজ্ঞ শিক্ষকমণ্ডলী ও অভিভাবকবৃন্দ সম্মিলিতভাবে কাজ করে যাচ্ছেন। স্মার্ট বাংলাদেশ বিনির্মাণে বিদ্যালয়ের এই ডিজিটাল ওয়েব পোর্টাল শিক্ষার্থী ও অভিভাবকদের সাথে প্রতিষ্ঠানের যোগাযোগকে আরও সহজ, স্বচ্ছ ও গতিশীল করবে বলে আমি দৃঢ়ভাবে বিশ্বাস করি।',
    chairmanMessageEn:
      'Since its founding in 1993, Chowkuri High School has stood as a beacon of enlightenment in Nangalkot, Cumilla. Our Managing Committee works hand in hand with teachers and guardians to ensure quality education, discipline, and modern facilities for every student.',
    chairmanPhoto: createAvatarDataUrl('NI', '#1e3a8a', '#fde68a'),

    logoUrl: defaultSchoolLogoSvg,
    faviconUrl: defaultSchoolLogoSvg,
    heroBannerUrl: createWideHeroBannerDataUrl(
      'চৌকুড়ী উচ্চ বিদ্যালয় — প্রধান ক্যাম্পাস প্যানোরামা',
      'স্থাপিত: ১৯৯৩ খ্রি. | ইআইআইএন: ১০৫৮৭৬ | নাঙ্গলকোট, কুমিল্লা',
      '#064e3b',
      '#0f172a',
      '#fde68a',
      1
    ),
    heroBannerFitMode: 'smart_contain',
    heroBannerTransition: 'random',
    heroBannerTextPosition: 'top',
    heroBannerIntervalMs: 4500,
    showHeroBanner: true,
    heroBannerSlides: [
      {
        id: 'hb-1',
        titleBn: 'প্রধান একাডেমিক ভবন ও সবুজ ক্যাম্পাস চত্বর',
        titleEn: 'Main Academic Building & Green Campus',
        subtitleBn: 'স্থাপিত: ১৯৯৩ খ্রি. | ইআইআইএন: ১০৫৮৭৬ | নাঙ্গলকোট, কুমিল্লা',
        subtitleEn: 'Est: 1993 | EIIN: 105876 | Nangalkot, Cumilla',
        textPosition: 'inherit',
        imageUrl: createWideHeroBannerDataUrl(
          'চৌকুড়ী উচ্চ বিদ্যালয় — প্রধান একাডেমিক ভবন',
          'স্থাপিত: ১৯৯৩ খ্রি. | ইআইআইএন: ১০৫৮৭৬ | নাঙ্গলকোট, কুমিল্লা',
          '#064e3b',
          '#0f172a',
          '#fde68a',
          1
        )
      },
      {
        id: 'hb-2',
        titleBn: 'মাল্টিমিডিয়া ডিজিটাল ক্লাসরুম ও স্মার্ট শিক্ষা',
        titleEn: 'Multimedia Smart Classroom & ICT Lab',
        subtitleBn: 'প্রজেক্টর ও হাই-স্পিড ইন্টারনেট সমৃদ্ধ আধুনিক পাঠদান পরিবেশ',
        subtitleEn: 'Modern teaching environment with projector & high-speed internet',
        textPosition: 'inherit',
        imageUrl: createWideHeroBannerDataUrl(
          'মাল্টিমিডিয়া ডিজিটাল ক্লাসরুম ও প্রযুক্তি ল্যাব',
          'প্রজেক্টর ও হাই-স্পিড ইন্টারনেট সমৃদ্ধ আধুনিক পাঠদান পরিবেশ',
          '#1e3a8a',
          '#0f172a',
          '#93c5fd',
          2
        )
      },
      {
        id: 'hb-3',
        titleBn: 'আধুনিক বিজ্ঞানাগার ও ৩,৭০০ বইয়ের কেন্দ্রীয় গ্রন্থাগার',
        titleEn: 'Science Laboratory & 3,700-Book Central Library',
        subtitleBn: 'হাতে-কলমে বিজ্ঞান গবেষণা ও সৃজনশীল জ্ঞানচর্চার কেন্দ্রবিন্দু',
        subtitleEn: 'Center for hands-on science research and creative learning',
        textPosition: 'inherit',
        imageUrl: createWideHeroBannerDataUrl(
          'বিজ্ঞানাগার ও সমৃদ্ধ কেন্দ্রীয় পাঠাগার',
          'হাতে-কলমে বিজ্ঞান গবেষণা ও সৃজনশীল জ্ঞানচর্চার কেন্দ্রবিন্দু',
          '#0f766e',
          '#134e4a',
          '#99f6e4',
          3
        )
      },
      {
        id: 'hb-4',
        titleBn: '৪১.৫ শতাংশ খেলার মাঠ ও সহশিক্ষা কার্যক্রম',
        titleEn: '41.5 Decimals Playground & Co-Curricular Hub',
        subtitleBn: 'বার্ষিক ক্রীড়া, কুচকাওয়াজ ও শারীরিক-মানসিক বিকাশের উন্মুক্ত মাঠ',
        subtitleEn: 'Open playground for annual sports, scouts, and physical development',
        textPosition: 'inherit',
        imageUrl: createWideHeroBannerDataUrl(
          'প্রশস্ত খেলার মাঠ, স্কাউটস ও গার্লস গাইড প্রাঙ্গণ',
          'বার্ষিক ক্রীড়া, কুচকাওয়াজ ও শারীরিক-মানসিক বিকাশের উন্মুক্ত মাঠ',
          '#14532d',
          '#052e16',
          '#bef264',
          4
        )
      },
      {
        id: 'hb-5',
        titleBn: 'বিদ্যালয়ের নিজস্ব শহিদ মিনার ও জাতীয় দিবস উদযাপন',
        titleEn: 'School Shahid Minar & Cultural Heritage',
        subtitleBn: 'মুক্তিযুদ্ধের চেতনা, দেশপ্রেম ও মানবিক মূল্যবোধে আলোকিত প্রজন্ম',
        subtitleEn: 'Generation enlightened with patriotism and human values',
        textPosition: 'inherit',
        imageUrl: createWideHeroBannerDataUrl(
          'শহিদ মিনার চত্বর ও গৌরবময় সাংস্কৃতিক ঐতিহ্য',
          'মুক্তিযুদ্ধের চেতনা, দেশপ্রেম ও মানবিক মূল্যবোধে আলোকিত প্রজন্ম',
          '#7f1d1d',
          '#1e1b4b',
          '#fca5a5',
          5
        )
      }
    ],
    facultyGroupPhotoUrl: svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480" width="1200" height="480">
  <defs>
    <linearGradient id="facBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#022c22"/>
      <stop offset="35%" stop-color="#064e3b"/>
      <stop offset="70%" stop-color="#065f46"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="30%" r="50%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.35"/>
      <stop offset="60%" stop-color="#10b981" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#022c22" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="terraceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="480" fill="url(#facBg)"/>
  <rect width="1200" height="480" fill="url(#sunGlow)"/>

  <!-- Academic Building Silhouette Behind -->
  <rect x="180" y="70" width="840" height="230" rx="10" fill="#ffffff" opacity="0.08" stroke="#ffffff" stroke-width="1.5"/>
  <rect x="230" y="110" width="100" height="70" rx="6" fill="#ffffff" opacity="0.12"/>
  <rect x="370" y="110" width="100" height="70" rx="6" fill="#ffffff" opacity="0.12"/>
  <rect x="510" y="110" width="180" height="150" rx="8" fill="#fde68a" opacity="0.18" stroke="#f59e0b" stroke-width="1"/>
  <rect x="730" y="110" width="100" height="70" rx="6" fill="#ffffff" opacity="0.12"/>
  <rect x="870" y="110" width="100" height="70" rx="6" fill="#ffffff" opacity="0.12"/>
  <polygon points="600,60 500,110 700,110" fill="#f59e0b" opacity="0.35"/>

  <!-- Campus Green Lawn -->
  <path d="M0 310 Q 600 280 1200 310 L 1200 480 L 0 480 Z" fill="url(#terraceGrad)"/>

  <!-- Faculty Row 1 (Standing Back Row: 8 Teachers & Staff) -->
  <g opacity="0.95">
    <!-- Person 1 -->
    <circle cx="210" cy="235" r="22" fill="#bfdbfe"/><path d="M185 285 C 185 258 235 258 235 285 Z" fill="#1e3a8a"/>
    <!-- Person 2 -->
    <circle cx="320" cy="230" r="22" fill="#fde68a"/><path d="M295 285 C 295 255 345 255 345 285 Z" fill="#047857"/>
    <!-- Person 3 -->
    <circle cx="430" cy="228" r="22" fill="#fed7aa"/><path d="M405 285 C 405 255 455 255 455 285 Z" fill="#334155"/>
    <!-- Person 4 -->
    <circle cx="540" cy="225" r="23" fill="#fde68a"/><path d="M515 285 C 515 252 565 252 565 285 Z" fill="#065f46"/>
    <!-- Person 5 -->
    <circle cx="660" cy="225" r="23" fill="#fed7aa"/><path d="M635 285 C 635 252 685 252 685 285 Z" fill="#1e293b"/>
    <!-- Person 6 -->
    <circle cx="770" cy="228" r="22" fill="#bfdbfe"/><path d="M745 285 C 745 255 795 255 795 285 Z" fill="#0f766e"/>
    <!-- Person 7 -->
    <circle cx="880" cy="230" r="22" fill="#fbcfe8"/><path d="M855 285 C 855 255 905 255 905 285 Z" fill="#701a75"/>
    <!-- Person 8 -->
    <circle cx="990" cy="235" r="22" fill="#fed7aa"/><path d="M965 285 C 965 258 1015 258 1015 285 Z" fill="#1e40af"/>
  </g>

  <!-- Faculty Row 2 (Seated Front Row: 7 Senior Teachers & Headmaster) -->
  <g>
    <!-- Person 9 -->
    <circle cx="260" cy="285" r="25" fill="#fde68a"/><path d="M225 355 C 225 315 295 315 295 355 Z" fill="#064e3b"/>
    <!-- Person 10 -->
    <circle cx="375" cy="280" r="25" fill="#fed7aa"/><path d="M340 355 C 340 312 410 312 410 355 Z" fill="#1e3a8a"/>
    <!-- Person 11 -->
    <circle cx="490" cy="275" r="26" fill="#bfdbfe"/><path d="M450 355 C 450 308 530 308 530 355 Z" fill="#0f766e"/>
    <!-- Center Person 12 (Acting Headmaster) with Gold Ribbon -->
    <circle cx="600" cy="265" r="30" fill="#fde68a" stroke="#f59e0b" stroke-width="3"/>
    <path d="M555 355 C 555 300 645 300 645 355 Z" fill="#022c22" stroke="#f59e0b" stroke-width="2"/>
    <polygon points="600,305 590,340 610,340" fill="#ef4444"/>
    <!-- Person 13 -->
    <circle cx="710" cy="275" r="26" fill="#fed7aa"/><path d="M670 355 C 670 308 750 308 750 355 Z" fill="#065f46"/>
    <!-- Person 14 -->
    <circle cx="825" cy="280" r="25" fill="#fde68a"/><path d="M790 355 C 790 312 860 312 860 355 Z" fill="#1e293b"/>
    <!-- Person 15 -->
    <circle cx="940" cy="285" r="25" fill="#fbcfe8"/><path d="M905 355 C 905 315 975 315 975 355 Z" fill="#831843"/>
  </g>

  <!-- Banner Overlays at bottom -->
  <rect x="200" y="380" width="800" height="74" rx="18" fill="#022c22" opacity="0.9" stroke="#f59e0b" stroke-width="2"/>
  <text x="600" y="415" font-family="'SolaimanLipi', 'Noto Sans Bengali', sans-serif" font-size="22" font-weight="900" fill="#ffffff" text-anchor="middle">চৌকুড়ী উচ্চ বিদ্যালয় — কর্মরত সম্মানিত শিক্ষক ও কর্মচারী পরিষদ</text>
  <text x="600" y="440" font-family="'SolaimanLipi', 'Noto Sans Bengali', sans-serif" font-size="13" font-weight="bold" fill="#fde68a" text-anchor="middle">স্থাপিত: ১৯৯৩ | ইআইআইএন: ১০৫৮৭৬ | নাঙ্গলকোট, কুমিল্লা | জ্ঞান, শৃঙ্খলা ও চারিত্রিক উৎকর্ষ</text>
</svg>
`),

    // Address
    division: 'CHATTOGRAM (চট্টগ্রাম)',
    district: 'CUMILLA (কুমিল্লা)',
    upazila: 'NANGALKOT (নাঙ্গলকোট)',
    postOffice: 'GUNABATI (গুণবতী)',
    postCode: '3583',
    union: 'DHALUA (ঢালুয়া)',
    ward: '9',
    mouza: 'CHAWKARI (চৌকুড়ী)',
    village: 'CHOWKURI (চৌকুড়ী)',
    constituencyName: 'কুমিল্লা-১০',
    constituencyNo: '258',

    // Contacts
    phone: '01819844473',
    mobile: '01816277513',
    altMobile: '01309106086',
    email: 'hmchowkuri93@gmail.com',
    website: 'chowkurihs.edu.bd',

    // History and Vision
    historyBn:
      'কুমিল্লা জেলার নাঙ্গলকোট উপজেলার ঢালুয়া ইউনিয়নের ৯ নং ওয়ার্ডের চৌকুড়ী গ্রামে ১৯৯৩ সালের ১লা জানুয়ারি চৌকুড়ী উচ্চ বিদ্যালয় প্রতিষ্ঠিত হয়। স্থানীয় বিদ্যানুরাগী ব্যক্তিত্বদের ঐকান্তিক প্রচেষ্টায় প্রতিষ্ঠিত এ প্রতিষ্ঠানটি ১৯৯৪ সালে নিম্ন মাধ্যমিক ও ১৯৯৬ সালে মাধ্যমিক হিসেবে সরকারের স্বীকৃতি অর্জন করে এবং ১৯৯৫ ও ২০০০ সালে পর্যায়ক্রমে এমপিওভুক্ত হয়। বর্তমানে ৩২১ জন শিক্ষার্থী নিয়ে বিদ্যালয়টি সুষ্ঠু পরিবেশে পাঠদান অব্যাহত রেখেছে।',
    historyEn:
      'Chowkuri High School was established on 1st January 1993 in Chowkuri village, Dhalua Union, Nangalkot Upazila, Cumilla. Through the dedication of local patrons of education, it attained government recognition and MPO enrollment, evolving into a premier rural secondary school with 321 active learners.',
    missionBn:
      'মানসম্মত শিক্ষা, আধুনিক বিজ্ঞান ও প্রযুক্তি চর্চা, নৈতিক মূল্যবোধ ও সহশিক্ষা কার্যক্রমের মাধ্যমে প্রতিটি শিক্ষার্থীকে সুনাগরিক ও দেশপ্রেমিক হিসেবে গড়ে তোলা।',
    missionEn:
      'To provide quality, inclusive, and modern education fostering moral values, scientific mindset, and lifelong leadership skills for nation building.',
    visionBn:
      'নাঙ্গলকোট ও সমগ্র কুমিল্লা অঞ্চলে একটি আদর্শ ও অনুকরণীয় ডিজিটাল ও মানবিক শিক্ষাপ্রতিষ্ঠান হিসেবে প্রতিষ্ঠিত হওয়া।',
    visionEn:
      'To be a pioneering digital and value-centric model secondary institution empowering every child to excel globally.',

    // Land info
    totalLandDecimals: 95,
    khatianNos: '671, 843',
    dagNos: '777, 331, 330, 327, 329, 328, 1630, 1762, 1878',
    buildingCoveragePercent: 53,
    playgroundCoveragePercent: 41.5,
    shahidMinarCoveragePercent: 0.5,

    // Heritage Section Background & Vector Customization
    heritageBgMode: 'vector',
    heritageVectorPreset: 'classic_heritage',
    heritageBgImageUrl: '',
    heritageOverlayOpacity: 85,

    // Supplementary Historical Milestones (Complements auto-mapped estDate, MPO dates & recognitionValidUntil)
    historyMilestones: [
      {
        id: 'ms-1',
        yearBn: '২০১৮',
        titleBn: 'ডিজিটাল মাল্টিমিডিয়া ক্লাসরুম ও সমৃদ্ধ গ্রন্থাগার স্থাপন',
        descriptionBn: 'আধুনিক বিজ্ঞানাগার, ৩,৭০০+ বইয়ের গ্রন্থাগার, মাল্টিমিডিয়া প্রজেক্টর এবং ১৫টি সিসিটিভি ক্যামেরার নিরাপত্তা বেষ্টনী সংযোজন।',
        badgeBn: 'ডিজিটাল ক্যাম্পাস'
      },
      {
        id: 'ms-2',
        yearBn: '২০২৪',
        titleBn: 'শতভাগ অনলাইন ইএমএস ও স্মার্ট ওয়েব পোর্টাল চালু',
        descriptionBn: 'শিক্ষার্থী, অভিভাবক ও প্রাক্তন শিক্ষার্থীদের জন্য ডিজিটাল নোটিশ, ফলাফল ও অনলাইন ভর্তি সুবিধাসহ পূর্ণাঙ্গ প্রাতিষ্ঠানিক ওয়েব পোর্টাল উদ্বোধন।',
        badgeBn: 'স্মার্ট শিক্ষা'
      }
    ]
  },

  headerFooter: {
    titleSizeDesktop: 'xl',
    titleSizeMobile: 'md',
    logoSizeDesktop: 'lg',
    logoSizePx: 72,
    logoSizeMobilePx: 48,
    logoDisplayMode: 'boxed',
    headerPadding: 'normal',
    menuStyle: 'emerald_solid',
    menuFontSize: 'base',
    showMenuIcons: true,

    headerAds: {
      enabled: false,
      type: 'image_link',
      imageUrl: '',
      targetUrl: '',
      openInNewTab: true,
      htmlContent: '<div class="bg-[#EDF5F2] text-[#005A43] px-4 py-2 text-center text-xs font-semibold rounded-lg border border-[#005A43]/20">২০২৬ শিক্ষাবর্ষের ভর্তি কার্যক্রম চলছে। বিস্তারিত জানতে ভর্তি তথ্য মেন্যুতে ক্লিক করুন।</div>'
    },

    darkModeLogoUrl: '',
    placeholderImageUrl: '',

    customMenuFolders: [
      { id: 'folder-about', labelBn: 'প্রতিষ্ঠান পরিচিতি', labelEn: 'About Us', iconName: 'Landmark', order: 1 },
      { id: 'folder-academic', labelBn: 'একাডেমিক ও ভর্তি', labelEn: 'Academics & Admission', iconName: 'BookOpen', order: 2 },
      { id: 'folder-students', labelBn: 'শিক্ষার্থী কর্নার', labelEn: 'Student Corner', iconName: 'Users', order: 3 },
      { id: 'folder-more', labelBn: 'অন্যান্য তথ্য', labelEn: 'More Information', iconName: 'Building2', order: 4 }
    ],

    topMenuItems: [
      { id: 'top-hotlines', labelBn: 'জরুরি সেবা', url: '#', iconName: 'Phone', visible: true, order: 1 },
      { id: 'top-batayon', labelBn: 'শিক্ষক বাতায়ন', url: 'https://teachers.gov.bd', iconName: 'Globe', visible: true, order: 2 },
      { id: 'top-admission', labelBn: 'ভর্তি তথ্য', url: '/admission/', iconName: 'ClipboardEdit', visible: true, order: 3 }
    ],
    showTopMenu: true,

    footerMenuItems: [
      { id: 'foot-home', labelBn: 'প্রচ্ছদ', url: '/', visible: true, order: 1 },
      { id: 'foot-about', labelBn: 'পরিচিতি ও ইতিহাস', url: '/about/', visible: true, order: 2 },
      { id: 'foot-notices', labelBn: 'নোটিশ বোর্ড', url: '/notices/', visible: true, order: 3 },
      { id: 'foot-teachers', labelBn: 'শিক্ষক ও কর্মচারী', url: '/teachers/', visible: true, order: 4 },
      { id: 'foot-contact', labelBn: 'যোগাযোগ', url: '/contact/', visible: true, order: 5 }
    ],

    showEmsBtn: true,
    emsBtnLabelBn: 'ইএমএস লগইন',
    emsBtnLabelEn: 'EMS Login',
    emsBtnUrl: 'https://biddalok.nicetrix.com/app',

    adminPrivacyPin: '105876',

    developerBrandName: '',
    developerSiteTitle: '',
    developerTaglineBn: '',
    developerUrl: '',
    downFooterMode: 'copyright_only',

    footerCustomLogoUrl: '',
    footerAboutTextBn:
      'চৌকুড়ী উচ্চ বিদ্যালয় কুমিল্লা জেলার নাঙ্গলকোট উপজেলার একটি শীর্ষস্থানীয় মাধ্যমিক শিক্ষাপ্রতিষ্ঠান। ১৯৯৩ সালে প্রতিষ্ঠিত এ বিদ্যাপীঠ আধুনিক বিজ্ঞান, তথ্যপ্রযুক্তি ও নৈতিক শিক্ষার সমন্বয়ে শিক্ষার্থীদের আদর্শ সুনাগরিক হিসেবে গড়ে তুলতে অঙ্গীকারবদ্ধ।',

    footerBadges: [
      { id: 'badge-eiin', labelBn: 'ইআইআইএন', valueBn: '১০৫৮৭৬' },
      { id: 'badge-code', labelBn: 'বিদ্যালয় কোড', valueBn: '১১৮৬' },
      { id: 'badge-est', labelBn: 'স্থাপিত', valueBn: '১৯৯৩' }
    ],

    footerGovLinks: [
      { id: 'gov-1', titleBn: 'শিক্ষা মন্ত্রণালয়', url: 'https://moedu.gov.bd/' },
      { id: 'gov-2', titleBn: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', url: 'https://dshe.gov.bd/' },
      { id: 'gov-3', titleBn: 'বাংলাদেশ শিক্ষাতথ্য ও পরিসংখ্যান ব্যুরো (ব্যানবেইস)', url: 'https://banbeis.gov.bd/' },
      { id: 'gov-4', titleBn: 'কুমিল্লা শিক্ষা বোর্ড', url: 'https://comillaboard.portal.gov.bd/' },
      { id: 'gov-5', titleBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)', url: 'https://nctb.gov.bd/' },
      { id: 'gov-6', titleBn: 'শিক্ষক বাতায়ন', url: 'https://www.teachers.gov.bd/' }
    ],

    footerQuickLinks: [
      { id: 'ql-1', titleBn: 'প্রচ্ছদ', route: '/' },
      { id: 'ql-2', titleBn: 'প্রতিষ্ঠান পরিচিতি', route: '/about/' },
      { id: 'ql-3', titleBn: 'নোটিশ বোর্ড', route: '/notices/' },
      { id: 'ql-4', titleBn: 'শিক্ষক ও কর্মচারী', route: '/teachers/' },
      { id: 'ql-5', titleBn: 'পরিচালনা পর্ষদ', route: '/committee/' },
      { id: 'ql-6', titleBn: 'শিক্ষার্থী পরিসংখ্যান', route: '/students/' },
      { id: 'ql-7', titleBn: 'ভৌত অবকাঠামো', route: '/facilities/' },
      { id: 'ql-8', titleBn: 'ফটো গ্যালারি', route: '/gallery/' },
      { id: 'ql-9', titleBn: 'সিটিজেন চার্টার', route: '/charter/' },
      { id: 'ql-10', titleBn: 'একাডেমিক ও ফলাফল', route: '/academics/' },
      { id: 'ql-11', titleBn: 'ভর্তি তথ্য', route: '/admission/' },
      { id: 'ql-12', titleBn: 'ফি ও বেতন নীতিমালা', route: '/fees/' },
      { id: 'ql-13', titleBn: 'যোগাযোগ', route: '/contact/' }
    ],

    enableClaimSection: false,
    claimBadgeBn: '',
    claimTitleBn: '',
    claimTextBn: '',
    claimButtonLabelBn: '',
    claimUrl: '',
    legalDisclaimerBn:
      'এই ওয়েবসাইটে প্রকাশিত প্রাতিষ্ঠানিক তথ্যাবলি, নোটিশ, একাডেমিক ফলাফল ও দাপ্তরিক ফরমসমূহ প্রতিষ্ঠান কর্তৃপক্ষ কর্তৃক পরিচালিত ও হালনাগাদকৃত।',
    legalTermsPointsBn: [
      '১. প্রাতিষ্ঠানিক তথ্যের নির্ভুলতা: ওয়েবসাইটে প্রদর্শিত বিদ্যালয়ের সাধারণ তথ্য, ইআইআইএন (EIIN), শিক্ষার্থী পরিসংখ্যান ও অবকাঠামোগত বিবরণী বিদ্যালয়ের দাপ্তরিক নথি ও ব্যানবেইস রেকর্ড অনুযায়ী সংরক্ষিত।',
      '২. ব্যক্তিগত গোপনীয়তা সুরক্ষা: সম্মানিত শিক্ষক ও কর্মচারীদের ব্যক্তিগত সংবেদনশীল তথ্য (যেমন— জাতীয় পরিচয়পত্র নম্বর/NID ও জন্ম তারিখ) জনসাধারণের জন্য উন্মুক্ত রাখা হয়নি; তা প্রশাসনিক পিন দ্বারা সুরক্ষিত।',
      '৩. তথ্য হালনাগাদ: যেকোনো তথ্য সংশোধন বা হালনাগাদের জন্য বিদ্যালয়ের প্রধান শিক্ষকের কার্যালয়ে যোগাযোগ করা যাবে।'
    ]
  },

  sliderItems: [
    {
      id: 'slide-1',
      titleBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ে আপনাকে স্বাগতম',
      titleEn: 'Welcome to Chowkuri High School',
      subtitleBn: '১৯৯৩ সালে প্রতিষ্ঠিত নাঙ্গলকোট উপজেলার অন্যতম ঐতিহ্যবাহী ও এমপিওভুক্ত মাধ্যমিক বিদ্যাপীঠ — ৯৫ শতাংশ নিজস্ব সবুজ ক্যাম্পাস।',
      subtitleEn: 'Established in 1993 in Nangalkot, Cumilla — 95 decimals green campus dedicated to academic excellence.',
      badgeBn: 'ব্যানবেইস ও শিক্ষা মন্ত্রণালয় অনুমোদিত',
      imageUrl: createSceneDataUrl(
        'চৌকুড়ী উচ্চ বিদ্যালয় মূল ক্যাম্পাস',
        'স্থাপিত: ১৯৯৩ | ইআইআইএন: ১০৫৮৭৬ | নাঙ্গলকোট, কুমিল্লা',
        '#064e3b',
        '#022c22'
      ),
      ctaTextBn: 'প্রতিষ্ঠান পরিচিতি দেখুন',
      ctaRoute: '/about/'
    },
    {
      id: 'slide-2',
      titleBn: '২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি চলছে',
      titleEn: 'Admission Open for 2026 Academic Session',
      subtitleBn: 'সরকারি নীতিমালা অনুযায়ী অনলাইনে ভর্তি আবেদন করুন এবং তাৎক্ষণিক প্রিন্টযোগ্য ভর্তি প্রবেশপত্র সংগ্রহ করুন।',
      subtitleEn: 'Apply online for classes 6 to 9 and download your instant printable admission slip.',
      badgeBn: 'অনলাইন ভর্তি ২০২৬',
      imageUrl: createSceneDataUrl(
        'মাল্টিমিডিয়া ও ডিজিটাল ক্লাসরুম',
        'আধুনিক প্রজেক্টর ও ইন্টারনেট সুবিধাসহ শ্রেণিকক্ষ',
        '#1e3a8a',
        '#0f172a'
      ),
      ctaTextBn: 'অনলাইন ভর্তি আবেদন',
      ctaRoute: '/admission/'
    },
    {
      id: 'slide-3',
      titleBn: '৩,৭০০+ বইয়ের সমৃদ্ধ গ্রন্থাগার ও আধুনিক বিজ্ঞানাগার',
      titleEn: 'Enriched 3,700+ Book Library & Science Lab',
      subtitleBn: 'শিক্ষার্থীদের সৃজনশীল মেধা বিকাশে রয়েছে সুপরিসর বিজ্ঞানাগার, কম্পিউটার ও গ্রন্থাগার সুবিধা।',
      subtitleEn: 'Spacious science laboratory and central library with 3,700 books for holistic learning.',
      badgeBn: 'অবকাঠামো ও সুবিধা',
      imageUrl: createSceneDataUrl(
        'বিজ্ঞানাগার ও কেন্দ্রীয় গ্রন্থাগার',
        '৩,৭০০ বইয়ের সংগ্রহ ও আধুনিক প্র্যাকটিক্যাল ল্যাব',
        '#0f766e',
        '#115e59'
      ),
      ctaTextBn: 'অবকাঠামো ও সুবিধা দেখুন',
      ctaRoute: '/facilities/'
    },
    {
      id: 'slide-4',
      titleBn: 'বার্ষিক ক্রীড়া, স্কাউটস ও সহশিক্ষা কার্যক্রম',
      titleEn: 'Annual Sports, Scouts & Co-Curricular Activities',
      subtitleBn: '৪১.৫ শতাংশ বিশাল খেলার মাঠ, বাংলাদেশ স্কাউটস, গার্লস গাইড এবং বৃক্ষরোপণ কর্মসূচিতে মুখরিত ক্যাম্পাস।',
      subtitleEn: '41.5 decimals open playground, active Scout troop, Girls Guide, and cultural programs.',
      badgeBn: 'সহশিক্ষা ও ক্রীড়া',
      imageUrl: createSceneDataUrl(
        'বার্ষিক ক্রীড়া ও স্কাউট সমাবেশ',
        '৪১.৫ শতাংশ খেলার মাঠ ও সক্রিয় সহশিক্ষা কার্যক্রম',
        '#7f1d1d',
        '#450a0a'
      ),
      ctaTextBn: 'ফটো গ্যালারি দেখুন',
      ctaRoute: '/gallery/'
    }
  ],

  recentActivities: [
    {
      id: 'act-1',
      titleBn: 'বার্ষিক ক্রীড়া প্রতিযোগিতা ও পুরস্কার বিতরণী অনুষ্ঠান ২০২৬',
      titleEn: 'Annual Sports Competition & Prize Giving Ceremony 2026',
      summaryBn: '৪১.৫ শতক প্রশস্ত খেলার মাঠে শিক্ষার্থীদের অংশগ্রহণে বার্ষিক ক্রীড়া, কুচকাওয়াজ ও মেধা পুরস্কার বিতরণী।',
      summaryEn: 'Students participating in annual athletics, march-past, and prize distribution on the 41.5-decimal playground.',
      dateBn: 'ফেব্রুয়ারি ২০২৬',
      imageUrl: createSceneDataUrl(
        'বার্ষিক ক্রীড়া ও পুরস্কার বিতরণী ২০২৬',
        'চৌকুড়ী উচ্চ বিদ্যালয় প্রাঙ্গণ, নাঙ্গলকোট, কুমিল্লা',
        '#064e3b',
        '#047857'
      )
    },
    {
      id: 'act-2',
      titleBn: 'মাল্টিমিডিয়া ও ডিজিটাল শ্রেণিকক্ষে পাঠদান কার্যক্রম',
      titleEn: 'Interactive Teaching in Multimedia Smart Classroom',
      summaryBn: 'আধুনিক প্রজেক্টর ও ডিজিটাল কন্টেন্টের মাধ্যমে আনন্দময় পরিবেশে ৬ষ্ঠ থেকে ১০ম শ্রেণির নিয়মিত পাঠদান।',
      summaryEn: 'Interactive visual classes conducted using multimedia projectors and digital educational content.',
      dateBn: 'মার্চ ২০২৬',
      imageUrl: createSceneDataUrl(
        'মাল্টিমিডিয়া শ্রেণিকক্ষে পাঠদান',
        'ডিজিটাল শিক্ষা ও প্রযুক্তিনির্ভর পাঠদান কার্যক্রম',
        '#1e3a8a',
        '#1d4ed8'
      )
    },
    {
      id: 'act-3',
      titleBn: 'বিজ্ঞানাগার ব্যবহারিক ক্লাস ও ক্ষুদে বিজ্ঞানী প্রদর্শনী',
      titleEn: 'Science Laboratory Practical Session & Exhibition',
      summaryBn: 'পদার্থ, রসায়ন ও জীববিজ্ঞান বিষয়ে শিক্ষার্থীদের হাতে-কলমে গবেষণাগার পরীক্ষণ ও বিজ্ঞান প্রজেক্ট উপস্থাপন।',
      summaryEn: 'Hands-on physics, chemistry, and biology practical experiments by secondary students.',
      dateBn: 'জানুয়ারি ২০২৬',
      imageUrl: createSceneDataUrl(
        'বিজ্ঞানাগার ব্যবহারিক গবেষণা ও প্রদর্শনী',
        'হাতে-কলমে বিজ্ঞান শিক্ষা ও সৃজনশীল উদ্ভাবন',
        '#0f766e',
        '#0d9488'
      )
    },
    {
      id: 'act-4',
      titleBn: 'জাতীয় দিবস উদযাপন ও শহিদ মিনারে পুষ্পস্তবক অর্পণ',
      titleEn: 'National Day Observance at School Shahid Minar',
      summaryBn: 'বিদ্যালয়ের নিজস্ব শহিদ মিনারে শিক্ষক-শিক্ষার্থীদের শ্রদ্ধা নিবেদন, আলোচনা সভা ও সাংস্কৃতিক অনুষ্ঠান।',
      summaryEn: 'Tribute at the school Shahid Minar followed by discussion and cultural performances.',
      dateBn: '২১ ফেব্রুয়ারি ২০২৬',
      imageUrl: createSceneDataUrl(
        'মহান শহিদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস',
        'বিদ্যালয়ের নিজস্ব শহিদ মিনার প্রাঙ্গণে শ্রদ্ধাঞ্জলি',
        '#7f1d1d',
        '#b91c1c'
      )
    },
    {
      id: 'act-5',
      titleBn: 'সবুজ ক্যাম্পাস ও বৃক্ষরোপণ কর্মসূচি (One Child One Tree)',
      titleEn: 'Green Campus & One Child One Tree Plantation Drive',
      summaryBn: 'পরিবেশ সুরক্ষায় শিক্ষক, স্কাউট ও গার্লস গাইড সদস্যদের অংশগ্রহণে বিদ্যালয় প্রাঙ্গণে বৃক্ষরোপণ অভিযান।',
      summaryEn: 'Tree plantation campaign across the campus led by teachers, Scouts, and Girls Guide members.',
      dateBn: '২০২৬ শিক্ষাবর্ষ',
      imageUrl: createSceneDataUrl(
        'বৃক্ষরোপণ কর্মসূচি — সবুজ ক্যাম্পাস',
        'বাংলাদেশ স্কাউটস ও গার্লস গাইড ইউনিট',
        '#14532d',
        '#15803d'
      )
    }
  ],

  socialMedia: {
    pageUrl: 'https://www.facebook.com/chowkurihighschool',
    pageNameBn: 'চৌকুড়ী উচ্চ বিদ্যালয়',
    followersBn: '২.৮ হাজার অনুসারী',
    posts: [
      {
        id: 'soc-1',
        titleBn: '২০২৬ শিক্ষাবর্ষে নতুন কারিকুলাম ও মাল্টিমিডিয়া ক্লাসরুম উদ্বোধন',
        contentBn:
          'চৌকুড়ী উচ্চ বিদ্যালয়ের শিক্ষার্থীদের আধুনিক তথ্যপ্রযুক্তি শিক্ষায় দক্ষ করে গড়ে তুলতে মাল্টিমিডিয়া ডিজিটাল ক্লাসরুমে নিয়মিত পাঠদান কার্যক্রম চলছে।',
        dateBn: '২ দিন আগে',
        imageUrl: createSceneDataUrl(
          'মাল্টিমিডিয়া ক্লাসরুমে পাঠদান',
          'চৌকুড়ী উচ্চ বিদ্যালয় — ডিজিটাল শিক্ষা কার্যক্রম',
          '#1e3a8a',
          '#0f172a'
        ),
        likesBn: '১৮৫',
        commentsBn: '২৪'
      },
      {
        id: 'soc-2',
        titleBn: 'বার্ষিক ক্রীড়া প্রতিযোগিতা ও মেধা পুরস্কার বিতরণী ২০২৬',
        contentBn:
          'বিদ্যালয়ের ৪১.৫ শতাংশ নিজস্ব খেলার মাঠে আনন্দঘন পরিবেশে সম্পন্ন হলো বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা এবং কৃতি শিক্ষার্থী সংবর্ধনা।',
        dateBn: '৫ দিন আগে',
        imageUrl: createSceneDataUrl(
          'বার্ষিক ক্রীড়া ও পুরস্কার বিতরণী',
          '৪১.৫ শতাংশ খেলার মাঠে ক্রীড়া উৎসব',
          '#064e3b',
          '#047857'
        ),
        likesBn: '২৪০',
        commentsBn: '৩৮'
      },
      {
        id: 'soc-3',
        titleBn: 'বিজ্ঞানাগারে শিক্ষার্থীদের ব্যবহারিক ক্লাস ও প্রজেক্ট প্রদর্শনী',
        contentBn:
          'পদার্থ, রসায়ন ও জীববিজ্ঞান বিষয়ে ৯ম ও ১০ম শ্রেণির শিক্ষার্থীদের হাতে-কলমে গবেষণাগার পরীক্ষণ ও বিজ্ঞান প্রজেক্ট মূল্যায়ন।',
        dateBn: '১ সপ্তাহ আগে',
        imageUrl: createSceneDataUrl(
          'বিজ্ঞানাগার ব্যবহারিক ক্লাস',
          'হাতে-কলমে বিজ্ঞান চর্চা ও উদ্ভাবন',
          '#0f766e',
          '#115e59'
        ),
        likesBn: '১৬২',
        commentsBn: '১৯'
      },
      {
        id: 'soc-4',
        titleBn: 'শহিদ মিনারে শ্রদ্ধাঞ্জলি ও জাতীয় দিবস উদযাপন',
        contentBn:
          'বিদ্যালয়ের নিজস্ব শহিদ মিনারে শিক্ষক, শিক্ষার্থী ও পরিচালনা পর্ষদের পুষ্পস্তবক অর্পণ এবং বিশেষ আলোচনা সভা অনুষ্ঠিত।',
        dateBn: '২ সপ্তাহ আগে',
        imageUrl: createSceneDataUrl(
          'জাতীয় দিবস ও শহিদ মিনারে শ্রদ্ধাঞ্জলি',
          'চৌকুড়ী উচ্চ বিদ্যালয় প্রাঙ্গণ, নাঙ্গলকোট',
          '#7f1d1d',
          '#991b1b'
        ),
        likesBn: '৩১০',
        commentsBn: '৪৫'
      },
      {
        id: 'soc-5',
        titleBn: 'সবুজ ক্যাম্পাস গড়তে বৃক্ষরোপণ কর্মসূচি ও স্কাউট র‍্যালি',
        contentBn:
          'বাংলাদেশ স্কাউটস ও গার্লস গাইড ইউনিটের উদ্যোগে বিদ্যালয় প্রাঙ্গণে ফলদ, বনজ ও ঔষধি বৃক্ষরোপণ কর্মসূচি পালিত হয়েছে।',
        dateBn: '৩ সপ্তাহ আগে',
        imageUrl: createSceneDataUrl(
          'সবুজ ক্যাম্পাস ও বৃক্ষরোপণ অভিযান',
          'স্কাউটস ও গার্লস গাইড ইউনিট',
          '#14532d',
          '#166534'
        ),
        likesBn: '১৯৫',
        commentsBn: '২৭'
      }
    ]
  },

  serviceBoxes: [
    {
      id: 'sbox-1',
      titleBn: 'শিক্ষার্থীদের কর্ণার',
      titleEn: 'Students Corner',
      headerColor: '#9f1239', // Crimson Maroon
      iconType: 'students',
      links: [
        { id: 'l-1', labelBn: 'শ্রেণিভিত্তিক শিক্ষার্থী পরিসংখ্যান', labelEn: 'Class-wise Student Stats', route: '/students/' },
        { id: 'l-2', labelBn: 'উপবৃত্তি ও মেধা বৃত্তি তথ্য', labelEn: 'Stipend & Scholarship Info', route: '/students/' },
        { id: 'l-3', labelBn: 'অনলাইন ভর্তি আবেদন ২০২৬', labelEn: 'Online Admission 2026', route: '/admission/' },
        { id: 'l-4', labelBn: 'নির্ধারিত পোশাকবিধি ও আচরণবিধি', labelEn: 'Uniform & Code of Conduct', route: '/academics/' },
        { id: 'l-5', labelBn: 'গুরুত্বপূর্ণ শিক্ষার্থী নোটিশ', labelEn: 'Important Student Notices', route: '/notices/' }
      ],
      footerBtnTextBn: 'শিক্ষার্থী কর্ণারে প্রবেশ করুন',
      footerRoute: '/students/'
    },
    {
      id: 'sbox-2',
      titleBn: 'শিক্ষক ও কর্মচারী কর্ণার',
      titleEn: 'Teachers & Staff Corner',
      headerColor: '#047857', // Emerald Green
      iconType: 'teachers',
      links: [
        { id: 'l-6', labelBn: 'কর্মরত শিক্ষকদের পূর্ণাঙ্গ তালিকা', labelEn: 'Active Teachers Directory', route: '/teachers/' },
        { id: 'l-7', labelBn: 'কর্মকর্তা ও কর্মচারী তালিকা', labelEn: 'Support Staff Directory', route: '/teachers/' },
        { id: 'l-8', labelBn: 'এমপিও ও পিডিএস (PDS) তথ্য', labelEn: 'MPO & PDS Information', route: '/teachers/' },
        { id: 'l-9', labelBn: 'বিষয়ভিত্তিক শিক্ষক প্রোফাইল', labelEn: 'Subject-wise Teacher Profiles', route: '/teachers/' },
        { id: 'l-10', labelBn: 'শিক্ষক বাতায়ন ও প্রশিক্ষণ', labelEn: 'Teacher Training & Portal', route: '/teachers/' }
      ],
      footerBtnTextBn: 'শিক্ষক ডিরেক্টরি দেখুন',
      footerRoute: '/teachers/'
    },
    {
      id: 'sbox-3',
      titleBn: 'সকল ডাউনলোড ও ফরম',
      titleEn: 'Downloads & Forms',
      headerColor: '#92400e', // Golden Ochre / Amber Brown
      iconType: 'downloads',
      links: [
        { id: 'l-11', labelBn: 'ভর্তি ফরম ও প্রবেশপত্র ডাউনলোড', labelEn: 'Admission Form & Slip', route: '/admission/' },
        { id: 'l-12', labelBn: 'দৈনিক ক্লাস রুটিন ডাউনলোড', labelEn: 'Daily Class Routine', route: '/academics/' },
        { id: 'l-13', labelBn: 'পরীক্ষার সময়সূচি ও রুটিন', labelEn: 'Examination Schedule', route: '/academics/' },
        { id: 'l-14', labelBn: 'সাম্প্রতিক নোটিশ ও বিজ্ঞপ্তি প্রিন্ট', labelEn: 'Printable Official Notices', route: '/notices/' },
        { id: 'l-15', labelBn: 'সিটিজেন চার্টার ও সেবা ফরম', labelEn: 'Citizen Charter Forms', route: '/charter/' }
      ],
      footerBtnTextBn: 'নোটিশ ও ডাউনলোড পেজ',
      footerRoute: '/notices/'
    },
    {
      id: 'sbox-4',
      titleBn: 'একাডেমিক তথ্য ও ফলাফল',
      titleEn: 'Academic Info & Results',
      headerColor: '#6b21a8', // Royal Purple
      iconType: 'academic',
      links: [
        { id: 'l-16', labelBn: 'প্রতিষ্ঠানের ইতিহাস ও স্বীকৃতি', labelEn: 'School History & Recognition', route: '/about/' },
        { id: 'l-17', labelBn: 'এসএসসি ও পাবলিক পরীক্ষার ফলাফল', labelEn: 'SSC & Public Exam Results', route: '/academics/' },
        { id: 'l-18', labelBn: 'বার্ষিক একাডেমিক ক্যালেন্ডার', labelEn: 'Annual Academic Calendar', route: '/academics/' },
        { id: 'l-19', labelBn: 'সরকারি ছুটির তালিকা ২০২৬', labelEn: 'Official Holiday List 2026', route: '/academics/' },
        { id: 'l-20', labelBn: 'পাঠ্যক্রম ও বিভাগসমূহ (বিজ্ঞান/মানবিক/ব্যবসায়)', labelEn: 'Academic Streams & Syllabus', route: '/academics/' }
      ],
      footerBtnTextBn: 'একাডেমিক কর্ণার দেখুন',
      footerRoute: '/academics/'
    },
    {
      id: 'sbox-5',
      titleBn: 'প্রশাসনিক ও পরিচালনা পর্ষদ',
      titleEn: 'Administration & Committee',
      headerColor: '#1e3a8a', // Executive Navy
      iconType: 'committee',
      links: [
        { id: 'l-21', labelBn: 'পরিচালনা পর্ষদ (এডহক কমিটি) তালিকা', labelEn: 'Managing Committee Members', route: '/committee/' },
        { id: 'l-22', labelBn: 'অভিভাবক-শিক্ষক সমিতি (PTA)', labelEn: 'Parent-Teacher Association (PTA)', route: '/committee/' },
        { id: 'l-23', labelBn: 'ব্যানবেইস জরিপ ও ভূমির তফসিল', labelEn: 'BANBEIS Survey & Land Records', route: '/about/' },
        { id: 'l-24', labelBn: 'তথ্য অধিকার আইন (RTI) কর্মকর্তা', labelEn: 'Right to Information (RTI)', route: '/charter/' },
        { id: 'l-25', labelBn: 'অভিযোগ প্রতিকার ব্যবস্থা (GRS)', labelEn: 'Grievance Redress System', route: '/charter/' }
      ],
      footerBtnTextBn: 'পরিচালনা পর্ষদ পেজ',
      footerRoute: '/committee/'
    },
    {
      id: 'sbox-6',
      titleBn: 'অবকাঠামো, গ্যালারি ও যোগাযোগ',
      titleEn: 'Facilities, Gallery & Contact',
      headerColor: '#0f766e', // Deep Teal
      iconType: 'facilities',
      links: [
        { id: 'l-26', labelBn: 'বিজ্ঞানাগার ও ৩৭০০ বইয়ের গ্রন্থাগার', labelEn: 'Science Lab & Library', route: '/facilities/' },
        { id: 'l-27', labelBn: 'মাল্টিমিডিয়া রুম ও সিসিটিভি নিরাপত্তা', labelEn: 'Multimedia & CCTV Security', route: '/facilities/' },
        { id: 'l-28', labelBn: 'স্কাউটস, গার্লস গাইড ও সহশিক্ষা', labelEn: 'Scouts, Girls Guide & Clubs', route: '/facilities/' },
        { id: 'l-29', labelBn: 'ক্যাম্পাস ফটো ও ইভেন্ট গ্যালারি', labelEn: 'Campus Photo Gallery', route: '/gallery/' },
        { id: 'l-30', labelBn: 'সরাসরি যোগাযোগ ও হেল্পলাইন', labelEn: 'Direct Contact & Helplines', route: '/contact/' }
      ],
      footerBtnTextBn: 'সকল সুবিধা ও গ্যালারি',
      footerRoute: '/facilities/'
    }
  ],

  staff: [
    {
      id: 'staff-1',
      sl: 1,
      nameBn: 'মোঃ কামাল হোসেন',
      nameEn: 'MD. KAMAL HOSSAIN',
      type: 'teaching',
      designationBn: 'সহকারী প্রধান শিক্ষক (ভারপ্রাপ্ত প্রধান শিক্ষক)',
      designationEn: 'Assistant Headmaster (Acting Headmaster)',
      subjectBn: 'প্রযোজ্য নয় (প্রশাসনিক ও একাডেমিক নেতৃত্ব)',
      subjectEn: 'Administration & Academic Leadership',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '01-07-1975',
      nid: '1477332207',
      mobile: '01816277513',
      mpoDate: '17-05-1999',
      qualificationBn: 'স্নাতক / বিএড',
      qualificationEn: 'BA, B.Ed',
      photoUrl: createAvatarDataUrl('KH', '#064e3b', '#fde68a'),
      pdsId: '199910587601',
      joiningDate: '10-01-1998',
      email: 'hmchowkuri93@gmail.com',
      bloodGroup: 'B+',
      bioBn:
        'জনাব মোঃ কামাল হোসেন দুই দশকেরও বেশি সময় ধরে চৌকুড়ী উচ্চ বিদ্যালয়ে সুনামের সাথে শিক্ষকতা ও প্রশাসনিক দায়িত্ব পালন করছেন। বর্তমানে তিনি ভারপ্রাপ্ত প্রধান শিক্ষক হিসেবে প্রতিষ্ঠানের সার্বিক একাডেমিক মানোন্নয়ন, ডিজিটাল রূপান্তর ও শৃঙ্খলা রক্ষায় নেতৃত্ব দিচ্ছেন।',
      teachingPhilosophyBn:
        'প্রতিটি শিক্ষার্থীর সুপ্ত প্রতিভা বিকাশে ভীতিহীন, আনন্দময় ও নৈতিক মূল্যবোধসম্পন্ন শিক্ষাবান্ধব পরিবেশ নিশ্চিত করা।',
      educationDetailsBn: 'বিএ (পাস), জাতীয় বিশ্ববিদ্যালয়; ব্যাচেলর অব এডুকেশন (বিএড - ১ম শ্রেণি)।',
      trainingsBn: 'শিক্ষা প্রশাসন ও ব্যবস্থাপনা প্রশিক্ষণ (NAEM), নতুন শিক্ষাক্রম ও মূল্যায়ন প্রশিক্ষণ, আইসিটি ইন এডুকেশন।',
      classesTaughtBn: '৯ম ও ১০ম শ্রেণি (ইংরেজি ও নৈতিক শিক্ষা তত্ত্বাবধান)',
      achievementsBn: 'উপজেলা পর্যায়ে শ্রেষ্ঠ প্রতিষ্ঠান প্রধান মনোনয়ন ও শতভাগ এসএসসি পাসের হার অর্জনে নেতৃত্ব।'
    },
    {
      id: 'staff-2',
      sl: 2,
      nameBn: 'শারমিন আক্তার',
      nameEn: 'SHARMIN AKTER',
      type: 'non-teaching',
      designationBn: 'অফিস সহায়ক',
      designationEn: 'Office Assistant',
      subjectBn: 'অফিস ব্যবস্থাপনা ও দাপ্তরিক সহায়তা',
      subjectEn: 'Office Management & Support',
      status: 'কর্মরত',
      gender: 'female',
      birthDate: '01-01-1996',
      nid: '2865092429',
      mobile: '01854105779',
      mpoDate: '01-09-2023',
      qualificationBn: 'এসএসসি',
      qualificationEn: 'SSC',
      photoUrl: createAvatarDataUrl('SA', '#1e3a8a', '#bfdbfe'),
      pdsId: '202310587602',
      joiningDate: '01-08-2023',
      bloodGroup: 'O+',
      bioBn:
        'শারমিন আক্তার বিদ্যালয়ের প্রশাসনিক কার্যালয়ের প্রাত্যহিক নথিপত্র আদান-প্রদান, শ্রেণিকক্ষ প্রস্তুতি ও দাপ্তরিক শৃঙ্খলা রক্ষায় নিষ্ঠার সাথে দায়িত্ব পালন করছেন।',
      educationDetailsBn: 'মাধ্যমিক স্কুল সার্টিফিকেট (এসএসসি), কুমিল্লা শিক্ষা বোর্ড।',
      trainingsBn: 'দাপ্তরিক স্বাস্থ্যবিধি ও প্রাথমিক সেবা প্রশিক্ষণ।',
      classesTaughtBn: 'প্রশাসনিক ও দাপ্তরিক সহায়তা শাখা',
      achievementsBn: 'নিয়মিত উপস্থিতি ও নিষ্ঠাবান কর্মী হিসেবে প্রশংসিত।'
    },
    {
      id: 'staff-3',
      sl: 3,
      nameBn: 'সাফায়েত',
      nameEn: 'SAFAYET',
      type: 'non-teaching',
      designationBn: 'পরিচ্ছন্নতা কর্মী',
      designationEn: 'Cleanliness & Sanitation Staff',
      subjectBn: 'ক্যাম্পাস পরিচ্ছন্নতা ও পরিবেশ সংরক্ষণ',
      subjectEn: 'Campus Sanitation & Green Environment',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '07-11-1995',
      nid: '1455715167',
      mobile: '01400258734',
      mpoDate: '01-09-2023',
      qualificationBn: 'অষ্টম শ্রেণি',
      qualificationEn: 'JSC / Class 8',
      photoUrl: createAvatarDataUrl('SF', '#334155', '#e2e8f0'),
      pdsId: '202310587603',
      joiningDate: '01-08-2023',
      bloodGroup: 'A+',
      bioBn:
        'বিদ্যালয় প্রাঙ্গণ, শ্রেণিকক্ষ, ওয়াশ ব্লক ও খেলার মাঠের স্বাস্থ্যসম্মত পরিবেশ এবং সবুজায়ন কর্মসূচি রক্ষণাবেক্ষণে নিরলসভাবে কাজ করছেন।',
      educationDetailsBn: 'অষ্টম শ্রেণি উত্তীর্ণ।',
      trainingsBn: 'ক্যাম্পাস ওয়াশ ব্লক ও বর্জ্য ব্যবস্থাপনা নির্দেশিকা।',
      classesTaughtBn: 'ক্যাম্পাস পরিবেশ ও স্বাস্থ্য সুরক্ষা শাখা'
    },
    {
      id: 'staff-4',
      sl: 4,
      nameBn: 'মামুনুর রশিদ',
      nameEn: 'MAMUNUR ROSHID',
      type: 'non-teaching',
      designationBn: 'নিরাপত্তা কর্মী',
      designationEn: 'Campus Security Officer',
      subjectBn: 'সার্বিক ক্যাম্পাস ও শিক্ষার্থী নিরাপত্তা',
      subjectEn: 'Campus Safety & Security',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '01-03-1986',
      nid: '1905594931',
      mobile: '01867275070',
      mpoDate: '01-03-2015',
      qualificationBn: 'এসএসসি',
      qualificationEn: 'SSC',
      photoUrl: createAvatarDataUrl('MR', '#0f766e', '#ccfbf1'),
      pdsId: '201510587604',
      joiningDate: '15-01-2015',
      bloodGroup: 'B+',
      bioBn:
        'মামুনুর রশিদ ২০১৫ সাল থেকে বিদ্যালয়ের মূল ফটক, শিক্ষার্থীদের নিরাপদ যাতায়াত এবং সিসিটিভি নিরাপত্তা তদারকিতে দায়িত্বশীল ভূমিকা পালন করছেন।',
      educationDetailsBn: 'মাধ্যমিক স্কুল সার্টিফিকেট (এসএসসি)।',
      trainingsBn: 'অগ্নিনির্বাপণ ও জরুরি দুর্যোগ ব্যবস্থাপনা প্রশিক্ষণ।',
      classesTaughtBn: 'ক্যাম্পাস নিরাপত্তা ও শৃঙ্খলা সেল'
    },
    {
      id: 'staff-5',
      sl: 5,
      nameBn: 'মোঃ আব্দুর রউফ',
      nameEn: 'MD. ABDUR ROUF',
      type: 'non-teaching',
      designationBn: 'নৈশ প্রহরী',
      designationEn: 'Night Guard',
      subjectBn: 'রাত্রিকালীন নিরাপত্তা ও সম্পদ সংরক্ষণ',
      subjectEn: 'Night Security & Asset Protection',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '07-02-1974',
      nid: '19741918743029766',
      mobile: '01829547585',
      mpoDate: '12-05-1994',
      qualificationBn: 'এসএসসি',
      qualificationEn: 'SSC',
      photoUrl: createAvatarDataUrl('AR', '#1e293b', '#cbd5e1'),
      pdsId: '199410587605',
      joiningDate: '01-01-1994',
      bloodGroup: 'O+',
      bioBn:
        'প্রতিষ্ঠালগ্ন (১৯৯৪ সাল) থেকে দীর্ঘ ৩০ বছরেরও বেশি সময় ধরে বিদ্যালয়ের ভবন, বিজ্ঞানাগার ও মূল্যবান সম্পদের রাত্রিকালীন নিরাপত্তায় নিবেদিতপ্রাণ কর্মী।',
      educationDetailsBn: 'মাধ্যমিক স্কুল সার্টিফিকেট (এসএসসি)।',
      classesTaughtBn: 'রাত্রিকালীন সম্পদ ও ভবন নিরাপত্তা'
    },
    {
      id: 'staff-6',
      sl: 6,
      nameBn: 'আমেনা বেগম',
      nameEn: 'AMENA BEGUM',
      type: 'non-teaching',
      designationBn: 'আয়া',
      designationEn: 'Aya & Female Student Caretaker',
      subjectBn: 'ছাত্রীদের সেবা ও প্রাথমিক সহায়তা',
      subjectEn: 'Female Students Welfare & Care',
      status: 'কর্মরত',
      gender: 'female',
      birthDate: '04-01-1989',
      nid: '2824710384',
      mobile: '01830976606',
      mpoDate: '01-09-2023',
      qualificationBn: 'অষ্টম শ্রেণি',
      qualificationEn: 'Class 8',
      photoUrl: createAvatarDataUrl('AB', '#701a75', '#f5d0fe'),
      pdsId: '202310587606',
      joiningDate: '01-08-2023',
      bloodGroup: 'A+',
      bioBn:
        'বিদ্যালয়ের ছাত্রীদের কমনরুম, প্রাথমিক স্বাস্থ্যসেবা ও নিরাপদ পরিবেশ নিশ্চিতকরণে আন্তরিকতার সাথে দায়িত্ব পালন করছেন।',
      educationDetailsBn: 'অষ্টম শ্রেণি উত্তীর্ণ।',
      trainingsBn: 'কিশোরী স্বাস্থ্য সুরক্ষা ও প্রাথমিক চিকিৎসা সহায়তা।',
      classesTaughtBn: 'ছাত্রী কল্যাণ ও প্রাথমিক পরিচর্যা'
    },
    {
      id: 'staff-7',
      sl: 7,
      nameBn: 'মেহেরুন নেছা',
      nameEn: 'MEHARUN NESSA',
      type: 'non-teaching',
      designationBn: 'অফিস সহকারী কাম কম্পিউটার অপারেটর',
      designationEn: 'Office Assistant cum Computer Operator',
      subjectBn: 'আইসিটি, ইএমআইএস ও অফিস রেকর্ড ব্যবস্থাপনা',
      subjectEn: 'ICT, EMIS & Official Records Management',
      status: 'কর্মরত',
      gender: 'female',
      birthDate: '01-05-1976',
      nid: '19761918743030202',
      mobile: '01718682568',
      mpoDate: '01-05-2010',
      qualificationBn: 'এইচএসসি / ডিপ্লোমা ইন আইসিটি',
      qualificationEn: 'HSC, Diploma in ICT',
      photoUrl: createAvatarDataUrl('MN', '#065f46', '#a7f3d0'),
      pdsId: '201010587607',
      joiningDate: '10-01-2010',
      email: 'office@chowkurihs.edu.bd',
      bloodGroup: 'B+',
      bioBn:
        'মেহেরুন নেছা ২০১০ সাল থেকে বিদ্যালয়ের অনলাইন রেজিস্ট্রেশন, বোর্ড ফরম পূরণ, উপবৃত্তি ডাটা এন্ট্রি (HSP-MIS), ব্যানবেইস জরিপ ও দাপ্তরিক নথিপত্র ডিজিটালাইজেশনে গুরুত্বপূর্ণ ভূমিকা রাখছেন।',
      educationDetailsBn: 'উচ্চ মাধ্যমিক সার্টিফিকেট (এইচএসসি) ও কম্পিউটার অ্যাপ্লিকেশনে ডিপ্লোমা।',
      trainingsBn: 'ব্যানবেইস অনলাইন জরিপ, ইএমআইএস (EMIS) ও বোর্ড ই-ফাইলিং প্রশিক্ষণ।',
      classesTaughtBn: 'প্রশাসনিক দপ্তর, ভর্তি ও অনলাইন রেজিস্ট্রেশন ডেস্ক',
      achievementsBn: 'ত্রুটিমুক্ত অনলাইন ডাটা ব্যবস্থাপনা ও দ্রুত শিক্ষার্থী সেবা প্রদান।'
    },
    {
      id: 'staff-8',
      sl: 8,
      nameBn: 'মোঃ মাহবুবুর রহমান',
      nameEn: 'MD. MAHBUBUR RAHMAN',
      type: 'teaching',
      designationBn: 'সহকারী শিক্ষক',
      designationEn: 'Senior Assistant Teacher',
      subjectBn: 'কৃষি শিক্ষা ও পরিবেশ বিজ্ঞান',
      subjectEn: 'Agriculture Studies & Environmental Science',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '08-05-1974',
      nid: '19740918757967740',
      mobile: '01718212048',
      mpoDate: '01-02-2001',
      qualificationBn: 'স্নাতক / বি এগ্রি এড',
      qualificationEn: 'B.Sc (Agri), B.Ag.Ed',
      photoUrl: createAvatarDataUrl('MR', '#14532d', '#bbf7d0'),
      pdsId: '200110587608',
      joiningDate: '15-11-2000',
      bloodGroup: 'O+',
      bioBn:
        'জনাব মোঃ মাহবুবুর রহমান দুই যুগেরও বেশি সময় ধরে কৃষি শিক্ষা ও পরিবেশ বিজ্ঞানে পাঠদান করছেন। বিদ্যালয়ের "One Child One Tree" বৃক্ষরোপণ কর্মসূচি ও ব্যবহারিক কৃষি প্রদর্শনী প্লট তাঁর প্রত্যক্ষ তত্ত্বাবধানে পরিচালিত হয়।',
      teachingPhilosophyBn: 'তাত্ত্বিক জ্ঞানের পাশাপাশি হাতে-কলমে ব্যবহারিক কৃষি ও প্রকৃতিপ্রেমের মাধ্যমে শিক্ষার্থীদের আত্মনির্ভরশীল করে গড়ে তোলা।',
      educationDetailsBn: 'বিএসসি ও ব্যাচেলর অব এগ্রিকালচারাল এডুকেশন (বি এগ্রি এড)।',
      trainingsBn: 'জাতীয় শিক্ষাক্রম বিস্তরণ প্রশিক্ষণ, আধুনিক কৃষি প্রযুক্তি ও পরিবেশ সুরক্ষা কর্মশালা।',
      classesTaughtBn: '৬ষ্ঠ থেকে ১০ম শ্রেণি (কৃষি শিক্ষা ও বিজ্ঞান ব্যবহারিক)',
      achievementsBn: 'ক্যাম্পাস বনায়ন ও জাতীয় বৃক্ষরোপণ অভিযানে বিশেষ অবদান।'
    },
    {
      id: 'staff-9',
      sl: 9,
      nameBn: 'ইমতিয়াজ নুর জান্নাত পুনি',
      nameEn: 'IMTIASNOOR JANNT PUNNY',
      type: 'teaching',
      designationBn: 'সহকারী শিক্ষক',
      designationEn: 'Assistant Teacher',
      subjectBn: 'বাংলা সাহিত্য ও ব্যাকরণ',
      subjectEn: 'Bangla Literature & Grammar',
      status: 'কর্মরত',
      gender: 'female',
      birthDate: '20-05-1999',
      nid: '6004965304',
      mobile: '01750259190',
      mpoDate: '05-02-2026',
      qualificationBn: 'স্নাতকোত্তর (বাংলা)',
      qualificationEn: 'BA (Hons), MA in Bangla',
      photoUrl: createAvatarDataUrl('IP', '#064e3b', '#fde68a'),
      pdsId: '202610587609',
      joiningDate: '01-01-2026',
      bloodGroup: 'A+',
      bioBn:
        'ইমতিয়াজ নুর জান্নাত পুনি এনটিআরসিএ (NTRCA) কর্তৃক সুপারিশপ্রাপ্ত হয়ে বাংলা বিষয়ের সহকারী শিক্ষক হিসেবে যোগদান করেছেন। শ্রেণিকক্ষে শুদ্ধ বাংলা উচ্চারণ, সৃজনশীল লেখা ও সাংস্কৃতিক চর্চায় তিনি শিক্ষার্থীদের অনুপ্রাণিত করছেন।',
      teachingPhilosophyBn: 'মাতৃভাষা ও সাহিত্যের সৌন্দর্য শিক্ষার্থীদের হৃদয়ে পৌঁছে দিয়ে তাদের মননশীল ও সৃজনশীল মানুষ হিসেবে গড়ে তোলা।',
      educationDetailsBn: 'বিএ (সম্মান) ও এমএ (বাংলা ভাষা ও সাহিত্য)।',
      trainingsBn: 'ডিজিটাল কনটেন্ট ডেভেলপমেন্ট ও সৃজনশীল প্রশ্নপত্র প্রণয়ন কর্মশালা।',
      classesTaughtBn: '৬ষ্ঠ থেকে ১০ম শ্রেণি (বাংলা ১ম ও ২য় পত্র)',
      achievementsBn: 'বিদ্যালয়ের দেয়ালিকা প্রকাশনা, বিতর্ক ও আবৃত্তি ক্লাবের সমন্বয়ক।'
    },
    {
      id: 'staff-10',
      sl: 10,
      nameBn: 'মোঃ আবুল কালাম আজাদ',
      nameEn: 'MD. ABUL KALAM AZAD',
      type: 'teaching',
      designationBn: 'সিনিয়র সহকারী শিক্ষক (শিক্ষক প্রতিনিধি)',
      designationEn: 'Senior Assistant Teacher (Teacher Representative)',
      subjectBn: 'বাংলাদেশ ও বিশ্বপরিচয় / সামাজিক বিজ্ঞান',
      subjectEn: 'Bangladesh & Global Studies / Social Science',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '05-08-1972',
      nid: '19721918743029501',
      mobile: '01813646342',
      mpoDate: '01-05-1995',
      qualificationBn: 'স্নাতকোত্তর / বিএড',
      qualificationEn: 'MSS, B.Ed',
      photoUrl: createAvatarDataUrl('AA', '#1e3a8a', '#dbeafe'),
      pdsId: '199510587610',
      joiningDate: '01-01-1994',
      bloodGroup: 'B+',
      bioBn:
        'জনাব মোঃ আবুল কালাম আজাদ বিদ্যালয়ের অন্যতম প্রতিষ্ঠাতা-কালীন সিনিয়র শিক্ষক। ৩০ বছরের শিক্ষকতা জীবনে তিনি হাজারো শিক্ষার্থীকে সুনাগরিক হিসেবে গড়ে তুলেছেন এবং বর্তমানে পরিচালনা পর্ষদে শিক্ষক প্রতিনিধি হিসেবে দায়িত্ব পালন করছেন।',
      teachingPhilosophyBn: 'ইতিহাস, মুক্তিযুদ্ধ ও নাগরিক দায়িত্ববোধের শিক্ষায় শিক্ষার্থীদের দেশপ্রেমিক নাগরিক হিসেবে প্রস্তুত করা।',
      educationDetailsBn: 'এমএসএস (সামাজিক বিজ্ঞান) ও বিএড।',
      trainingsBn: 'সৃজনশীল মূল্যায়ন (SBA), কারিকুলাম প্রশিক্ষণ ও স্কাউট লিডারশিপ কোর্স।',
      classesTaughtBn: '৮ম, ৯ম ও ১০ম শ্রেণি (বাংলাদেশ ও বিশ্বপরিচয়, ইতিহাস ও পৌরনীতি)',
      achievementsBn: 'পরিচালনা পর্ষদের নির্বাচিত শিক্ষক প্রতিনিধি ও সিনিয়র একাডেমিক কাউন্সিল সদস্য।'
    },
    {
      id: 'staff-11',
      sl: 11,
      nameBn: 'মোহাম্মদ নাজিম উদ্দিন পাটোয়ারী',
      nameEn: 'MD. NAZIM UDDIN PATWARY',
      type: 'teaching',
      designationBn: 'সিনিয়র সহকারী শিক্ষক',
      designationEn: 'Senior Assistant Teacher',
      subjectBn: 'সামাজিক বিজ্ঞান ও ভূগোল',
      subjectEn: 'Social Science & Geography',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '11-02-1973',
      nid: '19731918743029004',
      mobile: '01813146204',
      mpoDate: '01-05-1995',
      qualificationBn: 'স্নাতক / বিএড',
      qualificationEn: 'BA, B.Ed',
      photoUrl: createAvatarDataUrl('NP', '#0f766e', '#99f6e4'),
      pdsId: '199510587611',
      joiningDate: '15-02-1994',
      bloodGroup: 'O+',
      bioBn:
        'জনাব মোহাম্মদ নাজিম উদ্দিন পাটোয়ারী ১৯৯৫ সাল থেকে এমপিওভুক্ত সিনিয়র শিক্ষক হিসেবে মানবিক ও সামাজিক বিজ্ঞান বিভাগে অত্যন্ত সুনামের সাথে পাঠদান করে আসছেন।',
      teachingPhilosophyBn: 'সহজবোধ্য উদাহরণ ও মানচিত্রভিত্তিক পাঠদানের মাধ্যমে শিক্ষার্থীদের বিশ্বজগত সম্পর্কে কৌতূহলী করে তোলা।',
      educationDetailsBn: 'বিএ, ব্যাচেলর অব এডুকেশন (বিএড)।',
      trainingsBn: 'মাধ্যমিক শিক্ষা মানোন্নয়ন প্রকল্প (SEQAEP) ও বিষয়ভিত্তিক সিপিডি (CPD) প্রশিক্ষণ।',
      classesTaughtBn: '৭ম থেকে ১০ম শ্রেণি (ভূগোল ও পরিবেশ, বাংলাদেশ ও বিশ্বপরিচয়)',
      achievementsBn: 'এসএসসি মানবিক বিভাগে ধারাবাহিক সাফল্য অর্জনে বিশেষ ভূমিকা।'
    },
    {
      id: 'staff-12',
      sl: 12,
      nameBn: 'মোঃ আহছান উল্লাহ',
      nameEn: 'MD. ASHAN ULLAH',
      type: 'teaching',
      designationBn: 'সহকারী শিক্ষক (গণিত ও বিজ্ঞান)',
      designationEn: 'Assistant Teacher (Mathematics & Science)',
      subjectBn: 'সাধারণ গণিত ও উচ্চতর গণিত',
      subjectEn: 'General & Higher Mathematics',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '20-10-1976',
      nid: '5527375389',
      mobile: '01710643304',
      mpoDate: '01-09-1998',
      qualificationBn: 'স্নাতক (বিজ্ঞান) / বিএড',
      qualificationEn: 'B.Sc, B.Ed',
      photoUrl: createAvatarDataUrl('AU', '#064e3b', '#a7f3d0'),
      pdsId: '199810587612',
      joiningDate: '01-03-1998',
      bloodGroup: 'A+',
      bioBn:
        'জনাব মোঃ আহছান উল্লাহ দীর্ঘ ২৬ বছর ধরে গণিত ও বিজ্ঞান বিষয়ে পাঠদান করছেন। গণিতের ভীতি দূর করে লজিক্যাল ও আনন্দময় পদ্ধতিতে সমস্যা সমাধানে তিনি শিক্ষার্থীদের কাছে অত্যন্ত জনপ্রিয়।',
      teachingPhilosophyBn: 'মুখস্থবিদ্যার পরিবর্তে গাণিতিক যুক্তি ও বিশ্লেষণী চিন্তার মাধ্যমে প্রতিটি শিক্ষার্থীকে আত্মবিশ্বাসী করে তোলা।',
      educationDetailsBn: 'বিএসসি (গণিত ও পদার্থবিজ্ঞান), বিএড (১ম শ্রেণি)।',
      trainingsBn: 'গণিত অলিম্পিয়াড কৌশল, ফলিত গণিত ও বিজ্ঞান ল্যাব ব্যবস্থাপনা প্রশিক্ষণ (টিটিসি, কুমিল্লা)।',
      classesTaughtBn: '৮ম, ৯ম ও ১০ম শ্রেণি (সাধারণ গণিত, উচ্চতর গণিত ও পদার্থবিজ্ঞান)',
      achievementsBn: 'বিজ্ঞান মেলা ও উপজেলা গণিত প্রতিযোগিতায় শিক্ষার্থীদের সাফল্যে মেন্টর।'
    },
    {
      id: 'staff-13',
      sl: 13,
      nameBn: 'শাহাব উদ্দিন',
      nameEn: 'SHAHAB UDDIN',
      type: 'teaching',
      designationBn: 'সহকারী শিক্ষক (গ্রন্থাগার ও তথ্যবিজ্ঞান)',
      designationEn: 'Assistant Teacher (Library & Information Science)',
      subjectBn: 'গ্রন্থাগার ও তথ্যবিজ্ঞান',
      subjectEn: 'Library & Information Science',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '15-07-1987',
      nid: '9562623984',
      mobile: '01717193521',
      mpoDate: '01-03-2016',
      qualificationBn: 'স্নাতকোত্তর (গ্রন্থাগার বিজ্ঞান)',
      qualificationEn: 'MA (Information Science & Library Management)',
      photoUrl: createAvatarDataUrl('SU', '#312e81', '#e0e7ff'),
      pdsId: '201610587613',
      joiningDate: '10-01-2016',
      bloodGroup: 'B+',
      bioBn:
        'জনাব শাহাব উদ্দিন বিদ্যালয়ের ৩,৭০০ বইসমৃদ্ধ কেন্দ্রীয় গ্রন্থাগারটি আধুনিক ক্যাটালগিং পদ্ধতিতে পরিচালনা করছেন এবং শিক্ষার্থীদের বই পড়ার অভ্যাস গঠনে বিশ্বসাহিত্য কেন্দ্রের পাঠচক্র সমন্বয় করছেন।',
      teachingPhilosophyBn: 'পাঠ্যবইয়ের গণ্ডি পেরিয়ে প্রতিটি শিক্ষার্থীকে বিশ্বসাহিত্য ও জ্ঞানচর্চার আজীবন পাঠক হিসেবে গড়ে তোলা।',
      educationDetailsBn: 'স্নাতকোত্তর ও পোস্ট-গ্র্যাজুয়েট ডিপ্লোমা ইন লাইব্রেরি অ্যান্ড ইনফরমেশন সায়েন্স।',
      trainingsBn: 'ডিজিটাল লাইব্রেরি ম্যানেজমেন্ট ও বিশ্বসাহিত্য কেন্দ্র বইপড়া কর্মসূচি সমন্বয়।',
      classesTaughtBn: '৬ষ্ঠ থেকে ১০ম শ্রেণি (গ্রন্থাগার ঘণ্টা ও তথ্যপ্রযুক্তি সহায়তা)',
      achievementsBn: '৩,৭০০ বইয়ের সুবিন্যস্ত গ্রন্থাগার গড়ে তোলা ও বার্ষিক সেরা পাঠক পুরস্কার প্রবর্তন।'
    },
    {
      id: 'staff-14',
      sl: 14,
      nameBn: 'মোঃ আবু তাহের মজুমদার',
      nameEn: 'MD. ABU TAHER MOJUMDER',
      type: 'teaching',
      designationBn: 'সিনিয়র সহকারী শিক্ষক (ধর্ম ও নৈতিক শিক্ষা)',
      designationEn: 'Senior Assistant Teacher (Islamic Studies)',
      subjectBn: 'ইসলাম ধর্ম ও নৈতিক শিক্ষা',
      subjectEn: 'Islamic Studies & Moral Education',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '01-03-1970',
      nid: '19701918743023816',
      mobile: '01727285624',
      mpoDate: '11-05-1995',
      qualificationBn: 'ফাজিল / কামিল',
      qualificationEn: 'Fazil (Islamic Studies)',
      photoUrl: createAvatarDataUrl('AM', '#065f46', '#fde68a'),
      pdsId: '199510587614',
      joiningDate: '01-03-1994',
      bloodGroup: 'O+',
      bioBn:
        'জনাব মোঃ আবু তাহের মজুমদার ১৯৯৪ সাল থেকে অত্র বিদ্যালয়ে ইসলাম ও নৈতিক শিক্ষা বিষয়ে পাঠদান করছেন। শিক্ষার্থীদের চারিত্রিক মাধুর্য, মানবিক মূল্যবোধ ও ধর্মীয় সম্প্রীতি শিক্ষায় তিনি নিবেদিতপ্রাণ।',
      teachingPhilosophyBn: 'নৈতিকতা ও আদর্শ চরিত্র গঠনই প্রকৃত শিক্ষার মূল ভিত্তি।',
      educationDetailsBn: 'ফাজিল (স্নাতক সমমান), বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড।',
      trainingsBn: 'নৈতিক শিক্ষা ও মূল্যবোধ উন্নয়ন বিষয়ক সরকারি শিক্ষক প্রশিক্ষণ।',
      classesTaughtBn: '৬ষ্ঠ থেকে ১০ম শ্রেণি (ইসলাম ও নৈতিক শিক্ষা)',
      achievementsBn: 'বিদ্যালয়ের ধর্মীয় ও নৈতিক সচেতনতামূলক অনুষ্ঠানের প্রধান সমন্বয়ক।'
    },
    {
      id: 'staff-15',
      sl: 15,
      nameBn: 'মোঃ সেলিম রেজা',
      nameEn: 'MD. SELIM REZA',
      type: 'teaching',
      designationBn: 'সহকারী শিক্ষক (ব্যবসায় শিক্ষা)',
      designationEn: 'Assistant Teacher (Business Studies)',
      subjectBn: 'হিসাববিজ্ঞান, ফিন্যান্স ও ব্যবসায় উদ্যোগ',
      subjectEn: 'Accounting, Finance & Business Entrepreneurship',
      status: 'কর্মরত',
      gender: 'male',
      birthDate: '10-04-1997',
      nid: '5552892746',
      mobile: '01568834333',
      mpoDate: '05-02-2026',
      qualificationBn: 'স্নাতকোত্তর (এমবিএ)',
      qualificationEn: 'BBA, MBA (Finance & Accounting)',
      photoUrl: createAvatarDataUrl('SR', '#1e40af', '#bfdbfe'),
      pdsId: '202610587615',
      joiningDate: '01-01-2026',
      bloodGroup: 'B+',
      bioBn:
        'জনাব মোঃ সেলিম রেজা এনটিআরসিএ (NTRCA) কর্তৃক সুপারিশপ্রাপ্ত হয়ে ব্যবসায় শিক্ষা শাখায় সহকারী শিক্ষক হিসেবে যোগদান করেছেন। আধুনিক হিসাববিজ্ঞান, ব্যাংকিং ও তরুণ উদ্যোক্তা তৈরিতে তিনি বাস্তবমুখী পাঠদান করছেন।',
      teachingPhilosophyBn: 'বাস্তব জীবনের আর্থিক ব্যবস্থাপনা ও উদ্যোক্তা মানসিকতা তৈরির মাধ্যমে ব্যবসায় শিক্ষাকে আনন্দময় করা।',
      educationDetailsBn: 'বিবিএ (সম্মান) ও এমবিএ (ফিন্যান্স অ্যান্ড অ্যাকাউন্টিং)।',
      trainingsBn: 'ডিজিটাল পেডাগজি ও আধুনিক ব্যবসায় শিক্ষা কারিকুলাম প্রশিক্ষণ।',
      classesTaughtBn: '৯ম ও ১০ম শ্রেণি (হিসাববিজ্ঞান, ফিন্যান্স ও ব্যাংকিং, ব্যবসায় উদ্যোগ)',
      achievementsBn: 'ব্যবসায় শিক্ষা শাখার (৫৫+ শিক্ষার্থী) ক্যারিয়ার ও ফিন্যান্সিয়াল লিটারেসি মেন্টর।'
    }
  ],

  formerTeachers: [
    {
      id: 'former-1',
      sl: 1,
      nameBn: 'মোঃ শামছুল হক',
      nameEn: 'Md. Shamsul Haque',
      designationBn: 'সাবেক প্রধান শিক্ষক',
      subjectBn: 'প্রশাসনিক নেতৃত্ব ও গণিত',
      tenureBn: '১৯৯৪ – ২০১৮',
      joiningYearBn: '১৯৯৪',
      retirementYearBn: '২০১৮',
      statusBn: 'অবসরপ্রাপ্ত',
      qualificationBn: 'এমএ, বিএড',
      photoUrl: createAvatarDataUrl('SH', '#064e3b', '#fde68a'),
      memoryNoteBn: 'বিদ্যালয়ের প্রতিষ্ঠালগ্নের প্রথম প্রধান শিক্ষক হিসেবে প্রাতিষ্ঠানিক ভিত্তি স্থাপন ও এমপিওভুক্তি অর্জনে অবিস্মরণীয় অবদান রেখেছেন।',
      lastContactBn: 'নাঙ্গলকোট, কুমিল্লা'
    },
    {
      id: 'former-2',
      sl: 2,
      nameBn: 'মোঃ গোলাম মোস্তফা',
      nameEn: 'Md. Golam Mostafa',
      designationBn: 'সাবেক সিনিয়র সহকারী শিক্ষক',
      subjectBn: 'ইংরেজি ভাষা ও সাহিত্য',
      tenureBn: '১৯৯৫ – ২০২২',
      joiningYearBn: '১৯৯৫',
      retirementYearBn: '২০২২',
      statusBn: 'অবসরপ্রাপ্ত',
      qualificationBn: 'বিএ (সম্মান), এমএ, বিএড',
      photoUrl: createAvatarDataUrl('GM', '#1e3a8a', '#dbeafe'),
      memoryNoteBn: 'দীর্ঘ ২৭ বছর ইংরেজি শিক্ষায় সহস্রাধিক শিক্ষার্থীকে দিকনির্দেশনা দিয়েছেন এবং বোর্ড পরীক্ষায় শতভাগ পাসের নেতৃত্ব দিয়েছেন।',
      lastContactBn: 'চৌকুড়ী, নাঙ্গলকোট'
    },
    {
      id: 'former-3',
      sl: 3,
      nameBn: 'মাওলানা আব্দুল কুদ্দুস',
      nameEn: 'Mawlana Abdul Kuddus',
      designationBn: 'সাবেক সিনিয়র ধর্মীয় শিক্ষক',
      subjectBn: 'ইসলাম ধর্ম ও নৈতিক শিক্ষা',
      tenureBn: '১৯৯৫ – ২০১৭',
      joiningYearBn: '১৯৯৫',
      retirementYearBn: '২০১৭',
      statusBn: 'অবসরপ্রাপ্ত',
      qualificationBn: 'কামিল (হাদিস)',
      photoUrl: createAvatarDataUrl('AK', '#065f46', '#fef08a'),
      memoryNoteBn: 'শিক্ষার্থীদের চারিত্রিক মাধুর্য ও নৈতিক মূল্যবোধ বিনির্মাণে অসামান্য ভূমিকা রেখে গেছেন।',
      lastContactBn: 'মৌকরা, নাঙ্গলকোট'
    },
    {
      id: 'former-4',
      sl: 4,
      nameBn: 'প্রয়াত মোঃ নুরুল হক মাস্টার',
      nameEn: 'Late Md. Nurul Haque Master',
      designationBn: 'প্রতিষ্ঠাকালীন সহকারী শিক্ষক',
      subjectBn: 'বিজ্ঞান ও সাধারণ গণিত',
      tenureBn: '১৯৯৪ – ২০১৪',
      joiningYearBn: '১৯৯৪',
      retirementYearBn: '২০১৪',
      statusBn: 'প্রয়াত (স্মৃতিতে অমর)',
      qualificationBn: 'বিএসসি, বিএড',
      photoUrl: createAvatarDataUrl('NH', '#7f1d1d', '#fecaca'),
      memoryNoteBn: 'বিদ্যালয়ের সূচনালগ্নে বিজ্ঞান শিক্ষার প্রসার ও দরিদ্র শিক্ষার্থীদের বিনামূল্যে পাঠদানে তাঁর ত্যাগ ও স্মৃতি চিরস্মরণীয়।',
      lastContactBn: 'মরহুমের স্মৃতির প্রতি বিনম্র শ্রদ্ধা'
    },
    {
      id: 'former-5',
      sl: 5,
      nameBn: 'মোঃ হারুনুর রশিদ',
      nameEn: 'Md. Harunur Roshid',
      designationBn: 'সাবেক সহকারী শিক্ষক',
      subjectBn: 'বাংলাদেশ ও বিশ্বপরিচয়',
      tenureBn: '১৯৯৬ – ২০১৯',
      joiningYearBn: '১৯৯৬',
      retirementYearBn: '২০১৯',
      statusBn: 'বদলিকৃত',
      qualificationBn: 'বিএ, বিএড',
      photoUrl: createAvatarDataUrl('HR', '#0f766e', '#ccfbf1'),
      memoryNoteBn: '২৩ বছর আন্তরিকতার সাথে সামাজিক বিজ্ঞান পাঠদান শেষে সরকারি উচ্চ বিদ্যালয়ে যোগদান করেন।',
      lastContactBn: 'কুমিল্লা'
    }
  ],

  staffAnalytics: {
    totalSanctionedPosts: 22,
    teachingSanctioned: 16,
    nonTeachingSanctioned: 6,
    vacantTeachingPosts: 7,
    vacantNonTeachingPosts: 0,
    trainedTeacherPercent: 100,
    shikkhokBatayonMembers: 9,
    femaleStaffCount: 4,
    maleStaffCount: 11
  },

  idCardConfig: {
    fontSizeScale: 115, // 115% larger font size
    logoSizePx: 46, // larger prominent logo
    photoWidthPx: 92,
    photoHeightPx: 108,
    showCardHolderSignature: true,
    showWatermark: true,
    emergencyContactPhone: '01816277513',
    cardReturnInstructionBn: 'কার্ডটি পাওয়া গেলে চৌকুড়ী উচ্চ বিদ্যালয়, ডাকঘর: চৌকুড়ী, নাঙ্গলকোট, কুমিল্লা-তে প্রেরণের অনুরোধ করা হলো।',
    issuingAuthorityTitleBn: 'ভারপ্রাপ্ত প্রধান শিক্ষক',
    issueDateBn: '০৭-০৪-২০২৬'
  },

  committee: [
    {
      id: 'com-1',
      sl: 1,
      nameBn: 'জনাব মোঃ নুরুল ইসলাম',
      nameEn: 'Mr. Md. Nurul Islam',
      roleBn: 'সভাপতি (এডহক কমিটি)',
      roleEn: 'President (Ad-hoc Committee)',
      categoryBn: 'সভাপতি',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'male',
      mobile: '01819844473',
      email: 'chairman@chowkurihighschool.edu.bd',
      occupationBn: 'বিশিষ্ট সমাজসেবক, শিক্ষানুরাগী ও সমাজহিতৈষী',
      qualificationBn: 'স্নাতকোত্তর (এমএ)',
      photoUrl: createAvatarDataUrl('NI', '#064e3b', '#fde68a'),
      bioBn: 'চৌকুড়ী উচ্চ বিদ্যালয়ের শিক্ষা বিস্তার, অবকাঠামোগত উন্নয়ন ও শৃঙ্খলা রক্ষায় অভিভাবক ও শিক্ষকদের নিয়ে নিরলস কাজ করে যাচ্ছেন।',
      achievementsBn: 'বিদ্যালয়ের শিক্ষার মানোন্নয়ন ও পরিচালনা পরিষদের নিয়মিত সভার সফল সমন্বয়।'
    },
    {
      id: 'com-2',
      sl: 2,
      nameBn: 'মোঃ কামাল হোসেন',
      nameEn: 'Md. Kamal Hossain',
      roleBn: 'সদস্য সচিব (ভারপ্রাপ্ত প্রধান শিক্ষক)',
      roleEn: 'Member Secretary (Acting Headmaster)',
      categoryBn: 'সদস্য সচিব',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'male',
      mobile: '01816277513',
      email: 'hmchowkuri93@gmail.com',
      occupationBn: 'ভারপ্রাপ্ত প্রধান শিক্ষক ও সহকারী প্রধান শিক্ষক',
      qualificationBn: 'স্নাতক, বিএড (১ম শ্রেণি)',
      photoUrl: createAvatarDataUrl('KH', '#065f46', '#fde68a'),
      bioBn: 'প্রতিষ্ঠানের প্রশাসনিক সমন্বয়, সরকারি কারিকুলাম বাস্তবায়ন এবং পরিচালনা পর্ষদের সিদ্ধান্তসমূহ বাস্তবায়নে সার্বক্ষণিক নেতৃত্ব দিচ্ছেন।',
      achievementsBn: 'ডিজিটাল রূপান্তর ও সুষম একাডেমিক পরিবেশ নিশ্চিতকরণ।'
    },
    {
      id: 'com-3',
      sl: 3,
      nameBn: 'বেগম পারভীন আক্তার',
      nameEn: 'Begum Parveen Akter',
      roleBn: 'অভিভাবক সদস্য (নারী)',
      roleEn: 'Guardian Member (Female)',
      categoryBn: 'অভিভাবক সদস্য',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'female',
      mobile: '01812000000',
      occupationBn: 'গৃহিণী ও বিশিষ্ট সমাজকর্মী',
      qualificationBn: 'উচ্চ মাধ্যমিক (এইচএসসি)',
      photoUrl: createAvatarDataUrl('PA', '#9d174d', '#fce7f3'),
      bioBn: 'বিদ্যালয়ে ছাত্রীদের উপস্থিতি বৃদ্ধি, বাল্যবিয়ে প্রতিরোধ ও মা সমাবেশের নিয়মিত সমন্বয়ে দায়িত্বশীল ভূমিকা রাখছেন।'
    },
    {
      id: 'com-4',
      sl: 4,
      nameBn: 'মোঃ আবুল কাশেম',
      nameEn: 'Md. Abul Kashem',
      roleBn: 'অভিভাবক সদস্য',
      roleEn: 'Guardian Member',
      categoryBn: 'অভিভাবক সদস্য',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'male',
      mobile: '01819234567',
      occupationBn: 'বিশিষ্ট ব্যবসায়ী ও সমাজসেবক',
      qualificationBn: 'স্নাতক (বিএ)',
      photoUrl: createAvatarDataUrl('AK', '#047857', '#d1fae5'),
      bioBn: 'বিদ্যালয় পরিচালনা পর্ষদে অভিভাবকদের দাবিদাওয়া উপস্থাপন ও বার্ষিক ক্রীড়া প্রতিযোগিতায় সক্রিয় পৃষ্ঠপোষকতা প্রদান করছেন।'
    },
    {
      id: 'com-5',
      sl: 5,
      nameBn: 'মোঃ দেলোয়ার হোসেন',
      nameEn: 'Md. Delwar Hossain',
      roleBn: 'অভিভাবক সদস্য',
      roleEn: 'Guardian Member',
      categoryBn: 'অভিভাবক সদস্য',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'male',
      mobile: '01712987654',
      occupationBn: 'কৃষিবিদ ও সমাজসেবক',
      qualificationBn: 'উচ্চ মাধ্যমিক (এইচএসসি)',
      photoUrl: createAvatarDataUrl('DH', '#1d4ed8', '#dbeafe'),
      bioBn: 'ক্যাম্পাসের পরিবেশ সংরক্ষণ ও নিরাপত্তা রক্ষায় ভূমিকা রাখছেন।'
    },
    {
      id: 'com-6',
      sl: 6,
      nameBn: 'মোঃ আবুল কালাম আজাদ',
      nameEn: 'Md. Abul Kalam Azad',
      roleBn: 'শিক্ষক প্রতিনিধি',
      roleEn: 'Teacher Representative',
      categoryBn: 'শিক্ষক প্রতিনিধি',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'male',
      mobile: '01813646342',
      occupationBn: 'সহকারী শিক্ষক (বিজ্ঞান)',
      qualificationBn: 'বিএসসি (সম্মান), বিএড',
      photoUrl: createAvatarDataUrl('KA', '#0f766e', '#ccfbf1'),
      bioBn: 'শিক্ষকদের পেশাগত উন্নয়ন, শিক্ষার্থীদের বিজ্ঞানাগার পরীক্ষণ ও একাডেমিক প্রস্তাবনা পরিচালনা পর্ষদে উপস্থাপন করছেন।'
    },
    {
      id: 'com-7',
      sl: 7,
      nameBn: 'নুরজাহান বেগম',
      nameEn: 'Nurjahan Begum',
      roleBn: 'শিক্ষক প্রতিনিধি (নারী)',
      roleEn: 'Teacher Representative (Female)',
      categoryBn: 'শিক্ষক প্রতিনিধি',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'female',
      mobile: '01814765432',
      occupationBn: 'সহকারী শিক্ষক (মানবিক)',
      qualificationBn: 'বিএ (সম্মান), বিএড',
      photoUrl: createAvatarDataUrl('NB', '#831843', '#fbcfe8'),
      bioBn: 'নারী শিক্ষকদের অধিকার ও ছাত্রীদের সহশিক্ষা কার্যক্রম তদারকিতে দায়িত্ব পালন করছেন।'
    },
    {
      id: 'com-8',
      sl: 8,
      nameBn: 'আলহাজ্ব মোঃ মজিবুর রহমান',
      nameEn: 'Alhaj Md. Mojibur Rahman',
      roleBn: 'প্রতিষ্ঠাতা ও দাতা প্রতিনিধি',
      roleEn: 'Founder & Donor Representative',
      categoryBn: 'দাতা/প্রতিষ্ঠাতা সদস্য',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      tenureBn: '০৪/০৬/২০২৬ হতে ০৩/১২/২০২৬',
      status: 'current',
      gender: 'male',
      mobile: '01818112233',
      occupationBn: 'বিশিষ্ট শিল্পপতি ও শিক্ষানুরাগী',
      qualificationBn: 'স্নাতক (বিকম)',
      photoUrl: createAvatarDataUrl('MR', '#581c87', '#f3e8ff'),
      bioBn: 'বিদ্যালয়ের প্রতিষ্ঠালগ্ন থেকে জমি ও অবকাঠামো উন্নয়নে অর্থায়ন এবং মেধা বৃত্তি তহবিলের প্রধান পৃষ্ঠপোষক।'
    }
  ],

  formerCommittee: [
    {
      id: 'fcom-1',
      sl: 1,
      nameBn: 'মরহুম হাজী আব্দুল করিম মজুমদার',
      nameEn: 'Late Haji Abdul Karim Mojumder',
      roleBn: 'সাবেক প্রতিষ্ঠাতা সভাপতি',
      roleEn: 'Former Founder Chairman',
      category: 'chairman',
      tenureBn: '১৯৯৪ – ১৯৯৮',
      tenureYears: '৪ বছর',
      qualificationBn: 'ম্যাট্রিকুলেশন',
      occupationBn: 'বিশিষ্ট সমাজসেবক ও ভূমিদাতা',
      photoUrl: createAvatarDataUrl('KM', '#064e3b', '#fde68a'),
      contributionBn: 'বিদ্যালয়ের প্রতিষ্ঠালগ্নে জমিদান, প্রথম টিনশেড একাডেমিক ভবন স্থাপন ও পাঠদানের সরকারি অনুমোদন অর্জনে প্রধান কাণ্ডারির ভূমিকা পালন করেন।',
      statusBn: 'প্রয়াত (স্মৃতিতে চিরভাস্বর)'
    },
    {
      id: 'fcom-2',
      sl: 2,
      nameBn: 'জনাব আলহাজ্ব মোঃ আব্দুল লতিফ',
      nameEn: 'Alhaj Md. Abdul Latif',
      roleBn: 'সাবেক সভাপতি',
      roleEn: 'Former Chairman',
      category: 'chairman',
      tenureBn: '১৯৯৮ – ২০০৪',
      tenureYears: '৬ বছর',
      qualificationBn: 'স্নাতক (বিএ)',
      occupationBn: 'বিশিষ্ট ব্যবসায়ী ও শিক্ষানুরাগী',
      photoUrl: createAvatarDataUrl('AL', '#1e3a8a', '#dbeafe'),
      contributionBn: 'বিদ্যালয়ের নিম্ন মাধ্যমিক থেকে মাধ্যমিক স্তরে স্বীকৃতি ও প্রথম বিজ্ঞানাগার স্থাপনে নেতৃত্ব প্রদান করেন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-3',
      sl: 3,
      nameBn: 'ইঞ্জিনিয়ার একেএম মোস্তফা কামাল',
      nameEn: 'Engr. AKM Mostafa Kamal',
      roleBn: 'সাবেক সভাপতি',
      roleEn: 'Former Chairman',
      category: 'chairman',
      tenureBn: '২০০৪ – ২০১০',
      tenureYears: '৬ বছর',
      qualificationBn: 'বিএসসি ইঞ্জিনিয়ারিং',
      occupationBn: 'অবসরপ্রাপ্ত প্রধান প্রকৌশলী',
      photoUrl: createAvatarDataUrl('MK', '#0f766e', '#ccfbf1'),
      contributionBn: 'বিদ্যালয়ের প্রথম দ্বিতল পাকা একাডেমিক ভবন নির্মাণ এবং ক্যাম্পাসে বিদ্যুৎ ও স্যানিটেশন সংযোগ নিশ্চিত করেন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-4',
      sl: 4,
      nameBn: 'জনাব মোঃ মফিজুল ইসলাম',
      nameEn: 'Mr. Md. Mofizul Islam',
      roleBn: 'সাবেক সভাপতি',
      roleEn: 'Former Chairman',
      category: 'chairman',
      tenureBn: '২০১০ – ২০১৬',
      tenureYears: '৬ বছর',
      qualificationBn: 'স্নাতকোত্তর (এমকম)',
      occupationBn: 'ব্যাংকার ও শিক্ষানুরাগী',
      photoUrl: createAvatarDataUrl('MI', '#312e81', '#e0e7ff'),
      contributionBn: 'ক্যাম্পাসে কম্পিউটার ল্যাব ও আইসিটি শিক্ষার শুভসূচনা এবং সহশিক্ষা কার্যক্রমে ব্যাপক উন্নয়ন সাধন করেন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-5',
      sl: 5,
      nameBn: 'অধ্যাপক মোঃ নজরুল ইসলাম',
      nameEn: 'Prof. Md. Nazrul Islam',
      roleBn: 'সাবেক সভাপতি',
      roleEn: 'Former Chairman',
      category: 'chairman',
      tenureBn: '২০১৬ – ২০২২',
      tenureYears: '৬ বছর',
      qualificationBn: 'এমএ, এমফিল',
      occupationBn: 'অবসরপ্রাপ্ত কলেজ অধ্যক্ষ',
      photoUrl: createAvatarDataUrl('NI', '#701a75', '#fae8ff'),
      contributionBn: 'বিদ্যালয়ের খেলার মাঠ সম্প্রসারণ, গ্রন্থাগার আধুনিকায়ন এবং এসএসসি পরীক্ষায় শতভাগ পাশের কৃতিত্ব অর্জন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-6',
      sl: 6,
      nameBn: 'জনাব মোঃ রুহুল আমিন',
      nameEn: 'Mr. Md. Ruhul Amin',
      roleBn: 'সাবেক প্রতিষ্ঠাতা সদস্য',
      roleEn: 'Former Founder Member',
      category: 'member',
      tenureBn: '১৯৯৪ – ২০০২',
      tenureYears: '৮ বছর',
      qualificationBn: 'উচ্চ মাধ্যমিক (এইচএসসি)',
      occupationBn: 'সমাজসেবক ও শিক্ষানুরাগী',
      photoUrl: createAvatarDataUrl('RA', '#065f46', '#a7f3d0'),
      contributionBn: 'বিদ্যালয়ের প্রথম লাইব্রেরি স্থাপন ও প্রাথমিক পাঠ্যপুস্তক সংগ্রহে অগ্রণী ভূমিকা পালন করেন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-7',
      sl: 7,
      nameBn: 'বেগম আমেনা খাতুন',
      nameEn: 'Begum Amena Khatun',
      roleBn: 'সাবেক অভিভাবক সদস্য (নারী)',
      roleEn: 'Former Guardian Member (Female)',
      category: 'member',
      tenureBn: '১৯৯৮ – ২০০৬',
      tenureYears: '৮ বছর',
      qualificationBn: 'এসএসসি',
      occupationBn: 'সমাজকর্মী',
      photoUrl: createAvatarDataUrl('AK', '#9f1239', '#fecdd3'),
      contributionBn: 'এলাকার কন্যাশিশুদের বিদ্যালয়ে শতভাগ ভর্তি ও উপবৃত্তি নিশ্চিতে মায়েদের উদ্বুদ্ধকরণে কাজ করেন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-8',
      sl: 8,
      nameBn: 'জনাব মোঃ আনোয়ার হোসেন',
      nameEn: 'Mr. Md. Anwar Hossain',
      roleBn: 'সাবেক শিক্ষক প্রতিনিধি',
      roleEn: 'Former Teacher Representative',
      category: 'member',
      tenureBn: '২০০২ – ২০১০',
      tenureYears: '৮ বছর',
      qualificationBn: 'বিএ, বিএড',
      occupationBn: 'অবসরপ্রাপ্ত শিক্ষক',
      photoUrl: createAvatarDataUrl('AH', '#1e40af', '#bfdbfe'),
      contributionBn: 'শিক্ষকদের পাঠদান শৃঙ্খলা ও প্রাতিষ্ঠানিক এমপিওভুক্তি সংক্রান্ত নথিপত্র প্রস্তুতকরণে গুরুত্বপূর্ণ অবদান।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-9',
      sl: 9,
      nameBn: 'জনাব মোঃ জাহাঙ্গীর আলম',
      nameEn: 'Mr. Md. Jahangir Alam',
      roleBn: 'সাবেক অভিভাবক সদস্য',
      roleEn: 'Former Guardian Member',
      category: 'member',
      tenureBn: '২০১০ – ২০১৮',
      tenureYears: '৮ বছর',
      qualificationBn: 'স্নাতক',
      occupationBn: 'ব্যবসায়ী',
      photoUrl: createAvatarDataUrl('JA', '#854d0e', '#fef08a'),
      contributionBn: 'বিদ্যালয়ের সীমানা প্রাচীর নির্মাণ ও বার্ষিক ক্রীড়া প্রতিযোগিতার সার্বিক তত্ত্বাবধান করেন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    },
    {
      id: 'fcom-10',
      sl: 10,
      nameBn: 'জনাব মোঃ সাইফুল ইসলাম',
      nameEn: 'Mr. Md. Saiful Islam',
      roleBn: 'সাবেক শিক্ষক প্রতিনিধি',
      roleEn: 'Former Teacher Representative',
      category: 'member',
      tenureBn: '২০১৬ – ২০২৪',
      tenureYears: '৮ বছর',
      qualificationBn: 'এমএ, বিএড',
      occupationBn: 'সহকারী শিক্ষক',
      photoUrl: createAvatarDataUrl('SI', '#115e59', '#99f6e4'),
      contributionBn: 'বিদ্যালয়ের স্কাউট ও গার্লস গাইড দল পরিচালনা এবং সাংস্কৃতিক কার্যক্রমে নেতৃত্ব প্রদান করেন।',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    }
  ],

  committeeSlides: [
    {
      id: 'cslide-1',
      titleBn: 'সুশাসন ও মেধার সমন্বয়ে চৌকুড়ী উচ্চ বিদ্যালয় পরিচালনা পর্ষদ',
      subtitleBn: 'ব্যানবেইস নীতিমালা ও মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ডের নিয়মানুযায়ী নিয়মিত সভা ও সম্পূর্ণ স্বচ্ছতার সাথে পরিচালিত হচ্ছে প্রতিষ্ঠান।',
      badgeBn: 'ব্যানবেইস অনুমোদিত গভর্ন্যান্স',
      imageUrl: createSceneDataUrl(
        'সুশাসন ও স্বচ্ছতা — পরিচালনা পর্ষদ',
        'নিয়মিত সভা ও একাডেমিক মানোন্নয়ন নীতি',
        '#064e3b',
        '#022c22'
      ),
      highlightTextBn: 'নিয়মিত ১৫টি পরিচালনা সভা ও শতভাগ জবাবদিহিতা'
    },
    {
      id: 'cslide-2',
      titleBn: 'শিক্ষার মানোন্নয়ন ও আধুনিক অবকাঠামো বিনির্মাণে পরিচালনা পরিষদ',
      subtitleBn: 'মাল্টিমিডিয়া ডিজিটাল ক্লাসরুম, ৩,৭০০ বইয়ের লাইব্রেরি ও আধুনিক বিজ্ঞানাগার সম্প্রসারণে পরিচালনা পর্ষদের সার্বক্ষণিক তদারকি।',
      badgeBn: 'রূপকল্প ও অবকাঠামোগত অগ্রগতি',
      imageUrl: createSceneDataUrl(
        'আধুনিক অবকাঠামো ও ডিজিটাল একাডেমি',
        'চৌকুড়ী উচ্চ বিদ্যালয় ক্যাম্পাস সম্প্রসারণ',
        '#1e3a8a',
        '#0f172a'
      ),
      highlightTextBn: '৯৫ শতাংশ নিজস্ব ক্যাম্পাস ও আধুনিক শিক্ষা পরিবেশ'
    },
    {
      id: 'cslide-3',
      titleBn: 'শিক্ষক-শিক্ষার্থী ও অভিভাবক সমন্বয়ে সেরা ফলাফল অর্জন',
      subtitleBn: 'অভিভাবক শিক্ষক সমিতি (PTA) ও পরিচালনা পর্ষদের পারস্পরিক সহযোগিতায় শিক্ষার্থীদের নৈতিক বিকাশ ও মেধার লালন।',
      badgeBn: 'অভিভাবক ও শিক্ষক ঐক্য',
      imageUrl: createSceneDataUrl(
        'অভিভাবক সমাবেশ ও পিটিএ সমন্বয়',
        'নৈতিক মূল্যবোধ ও চারিত্রিক বিকাশ',
        '#701a75',
        '#4a044e'
      ),
      highlightTextBn: 'বার্ষিক ১৫টি পিটিএ সভা ও সচেতন অভিভাবক পর্ষদ'
    }
  ],

  studentStats: [
    {
      gradeBn: '৬ষ্ঠ শ্রেণি',
      gradeEn: 'Class 6',
      totalStudents: 66,
      femaleStudents: 43,
      stipendTotal: 15,
      stipendFemale: 10,
      specialNeeds: 8
    },
    {
      gradeBn: '৭ম শ্রেণি',
      gradeEn: 'Class 7',
      totalStudents: 61,
      femaleStudents: 41,
      stipendTotal: 15,
      stipendFemale: 10,
      specialNeeds: 3
    },
    {
      gradeBn: '৮ম শ্রেণি',
      gradeEn: 'Class 8',
      totalStudents: 65,
      femaleStudents: 46,
      stipendTotal: 20,
      stipendFemale: 18,
      specialNeeds: 1
    },
    {
      gradeBn: '৯ম শ্রেণি',
      gradeEn: 'Class 9',
      totalStudents: 60,
      femaleStudents: 36,
      humanities: 28,
      business: 25,
      science: 7,
      stipendTotal: 19,
      stipendFemale: 16,
      specialNeeds: 0
    },
    {
      gradeBn: '১০ম শ্রেণি',
      gradeEn: 'Class 10',
      totalStudents: 69,
      femaleStudents: 52,
      humanities: 23,
      business: 30,
      science: 16,
      stipendTotal: 21,
      stipendFemale: 18,
      specialNeeds: 0
    }
  ],

  notices: [
    {
      id: 'notice-1',
      refNo: 'চৌউবি/প্রশা/২০২৬/১০৮',
      titleBn: '২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি সংক্রান্ত চূড়ান্ত বিজ্ঞপ্তি ও নীতিমালা',
      titleEn: 'Final Notification Regarding Admission to Classes 6-9 for Academic Session 2026',
      date: '২০-১০-২০২৬',
      endDate: '৩০-১১-২০২৬',
      category: 'admission',
      isPinned: true,
      summaryBn:
        'বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা অনুযায়ী ২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ হতে ৯ম শ্রেণিতে শূন্য আসনে ভর্তি আবেদন গ্রহণ চলছে। আগামী ৩০-১১-২০২৬ তারিখের মধ্যে অনলাইনে অথবা অফিস কক্ষে আবেদন জমা দেওয়া যাবে।',
      summaryEn:
        'Applications for admission to Classes 6-9 for the 2026 session are open under the Non-Government Secondary School Admission Policy until November 30, 2026.',
      contentBn:
        'এতদ্বারা অত্র বিদ্যালয়ের শিক্ষার্থী, সম্মানিত অভিভাবক ও সংশ্লিষ্ট সকলের অবগতির জন্য জানানো যাচ্ছে যে, শিক্ষা মন্ত্রণালয়ের বেসরকারি মাধ্যমিক বিদ্যালয় ভর্তি নীতিমালা অনুযায়ী ২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ হতে ৯ম শ্রেণিতে সীমিত সংখ্যক শূন্য আসনে ভর্তি কার্যক্রম চলমান রয়েছে।\n\n১. আবেদনের যোগ্যতা: জাতীয় শিক্ষাক্রম ও সরকারি বয়স নীতিমালা অনুযায়ী ৬ষ্ঠ শ্রেণিতে ভর্তির জন্য প্রার্থীর বয়স ১১+ বছর হতে হবে।\n২. প্রয়োজনীয় কাগজপত্র: অনলাইন জন্ম নিবন্ধন সনদের ফটোকপি, পূর্ববর্তী শ্রেণির মূল্যায়ন/প্রত্যয়নপত্র, পিতা ও মাতার জাতীয় পরিচয়পত্রের কপি এবং ২ কপি পাসপোর্ট সাইজের রঙিন ছবি।\n৩. ফরম বিতরণ ও জমাদান: আগ্রহী অভিভাবকগণ অত্র ওয়েবসাইটের অনলাইন ভর্তি পোর্টালের (/admission/) মাধ্যমে অথবা বিদ্যালয় অফিস কক্ষ হতে নির্ধারিত ফরম (মূল্য ২০০/- টাকা) সংগ্রহ করে আগামী ৩০-১১-২০২৬ তারিখের মধ্যে জমা দেওয়ার জন্য অনুরোধ করা হলো।',
      contentEn:
        'Notice is hereby given that admissions for classes 6 to 9 are currently open for academic year 2026. Interested guardians may submit applications online or in person at the school office by November 30, 2026.',
      attachmentFileName: 'Admission_Circular_2026_Chowkuri_HS.pdf',
      externalUrl: '/admission/'
    },
    {
      id: 'notice-2',
      refNo: 'চৌউবি/পরীক্ষা/২০২৬/১০৭',
      titleBn: 'বার্ষিক পরীক্ষা ও সামষ্টিক মূল্যায়ন ২০২৬-এর চূড়ান্ত সময়সূচি ও আসন বিন্যাস প্রকাশ',
      titleEn: 'Annual Examination & Summative Assessment 2026 Final Schedule & Seat Plan',
      date: '১৮-১০-২০২৬',
      endDate: '২৮-১১-২০২৬',
      category: 'exam',
      isPinned: true,
      summaryBn:
        '৬ষ্ঠ থেকে ৯ম শ্রেণির বার্ষিক পরীক্ষা আগামী ২৮-১১-২০২৬ তারিখ সকাল ১০:০০ ঘটিকা হতে শুরু হবে। সকল শিক্ষার্থীকে ২০ নভেম্বরের মধ্যে বকেয়া বেতন পরিশোধ করে প্রবেশপত্র সংগ্রহের নির্দেশ দেওয়া হলো।',
      summaryEn:
        'Annual examinations for Classes 6 to 9 will commence on November 28, 2026 at 10:00 AM. Students must collect admit cards by November 20.',
      contentBn:
        'অত্র বিদ্যালয়ের ৬ষ্ঠ থেকে ৯ম শ্রেণির সকল শিক্ষার্থীর অবগতির জন্য জানানো যাচ্ছে যে, ২০২৬ শিক্ষাবর্ষের বার্ষিক পরীক্ষা আগামী ২৮-১১-২০২৬ তারিখ রোজ শনিবার সকাল ১০:০০ ঘটিকা হতে দুপুর ১:০০ ঘটিকা পর্যন্ত নির্ধারিত রুটিন অনুযায়ী অনুষ্ঠিত হবে।\n\n• প্রবেশপত্র সংগ্রহ: আগামী ২০-১১-২০২৬ তারিখের মধ্যে বিদ্যালয়ের যাবতীয় বকেয়া বেতন ও পরীক্ষার ফি পরিশোধপূর্বক শ্রেণি শিক্ষকের নিকট হতে প্রবেশপত্র সংগ্রহ করতে হবে।\n• পরীক্ষার শৃঙ্খলা: পরীক্ষা শুরুর অন্তত ৩০ মিনিট পূর্বে নির্ধারিত কক্ষে আসন গ্রহণ করতে হবে এবং বিদ্যালয়ের নির্ধারিত ইউনিফর্ম ও আইডি কার্ড পরিধান করা বাধ্যতামূলক।',
      contentEn:
        'The Annual Examination 2026 for Classes 6 to 9 will begin on November 28, 2026 at 10:00 AM. All students must clear dues and collect admit cards by November 20.',
      attachmentFileName: 'Annual_Exam_Routine_2026.pdf',
      externalUrl: '/academic/exam-routine/'
    },
    {
      id: 'notice-3',
      refNo: 'চৌউবি/একা/২০২৬/১০৬',
      titleBn: '১০ম শ্রেণির এসএসসি নির্বাচনী (টেস্ট) পরীক্ষা ২০২৬-এর রুটিন ও ফরম পূরণ নির্দেশনা',
      titleEn: 'SSC Test Examination 2026 Routine and Board Form Fill-up Guidelines',
      date: '১৫-১০-২০২৬',
      endDate: '০৫-১১-২০২৬',
      category: 'exam',
      isPinned: true,
      summaryBn:
        '২০২৭ সালের এসএসসি পরীক্ষার্থীদের নির্বাচনী (টেস্ট) পরীক্ষা আগামী ০৫-১১-২০২৬ হতে শুরু হবে। নির্বাচনী পরীক্ষায় সকল বিষয়ে উত্তীর্ণ শিক্ষার্থীদেরই কেবল বোর্ড ফরম পূরণের সুযোগ দেওয়া হবে।',
      summaryEn:
        'SSC Test Examination will start on November 5, 2026. Passing all subjects is mandatory for final board form fill-up.',
      contentBn:
        '১০ম শ্রেণির (এসএসসি পরীক্ষার্থী ২০২৭) সকল বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের শিক্ষার্থীদের জানানো যাচ্ছে যে, মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড, কুমিল্লা-এর নির্দেশনা মোতাবেক নির্বাচনী (টেস্ট) পরীক্ষা আগামী ০৫-১১-২০২৬ তারিখ হতে শুরু হবে।\n\n১. ব্যবহারিক পরীক্ষা: লিখিত পরীক্ষা শেষ হওয়ার পর নির্ধারিত তারিখে বিজ্ঞানাগার ও আইসিটি ল্যাবে ব্যবহারিক পরীক্ষা অনুষ্ঠিত হবে।\n২. বোর্ড ফরম পূরণ: নির্বাচনী পরীক্ষায় অকৃতকার্য কোনো শিক্ষার্থীকে চূড়ান্ত এসএসসি বোর্ড পরীক্ষার ফরম পূরণের অনুমতি প্রদান করা হবে না। বিস্তারিত রুটিন নোটিশ বোর্ড ও একাডেমিক পোর্টালে সংযুক্ত করা হয়েছে।',
      contentEn:
        'The SSC Test Examination for Class 10 candidates will commence on November 5, 2026. Download the full timetable from the portal.',
      attachmentFileName: 'SSC_Test_Exam_Schedule_2026.pdf',
      externalUrl: '/academic/exam-routine/'
    },
    {
      id: 'notice-4',
      refNo: 'চৌউবি/প্রশা/২০২৬/১০৫',
      titleBn: 'সমন্বিত উপবৃত্তি কর্মসূচি (HSP) ও দরিদ্র তহবিল বৃত্তির আবেদন আহ্বান',
      titleEn: 'Application Call for Harmonized Stipend Program (HSP) & Free Studentship',
      date: '১২-১০-২০২৬',
      endDate: '১০-১১-২০২৬',
      category: 'general',
      isPinned: false,
      summaryBn:
        '৬ষ্ঠ ও ৯ম শ্রেণির নতুন শিক্ষার্থীদের সমন্বিত উপবৃত্তি (HSP) এবং অসচ্ছল ও মেধাবী শিক্ষার্থীদের ফ্রি-স্টুডেন্টশিপ সুবিধার আবেদন ফরম আগামী ১০-১১-২০২৬ তারিখের মধ্যে অফিসে জমা দিতে হবে।',
      summaryEn:
        'Applications for the government Harmonized Stipend Program (HSP) and school welfare fund waiver must be submitted by November 10, 2026.',
      contentBn:
        'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের আওতাধীন সমন্বিত উপবৃত্তি কর্মসূচি (HSP)-এর আওতায় ৬ষ্ঠ ও ৯ম শ্রেণির তালিকাভুক্ত যোগ্য শিক্ষার্থীদের তথ্য এন্ট্রি এবং বিদ্যালয়ের অভ্যন্তরীণ কল্যাণ ও দরিদ্র তহবিল হতে বেতন মওকুফ (Free-Studentship) সুবিধার জন্য আবেদন আহ্বান করা যাচ্ছে।\n\nপ্রয়োজনীয় ডকুমেন্টসমূহ:\n• শিক্ষার্থীর ১৭ ডিজিটের অনলাইন জন্ম নিবন্ধন সনদ\n• পিতা ও মাতার জাতীয় পরিচয়পত্র (NID) কপি\n• অভিভাবকের সচল তফসিলি ব্যাংক হিসাব অথবা নিজ নামে রেজিস্ট্রিকৃত মোবাইল ব্যাংকিং (বিকাশ/নগদ) হিসাব নম্বর\n\nআগামী ১০-১১-২০২৬ তারিখের মধ্যে আইসিটি শিক্ষক অথবা অফিস সহকারী কাম হিসাবরক্ষকের নিকট ফরম জমা দেওয়ার জন্য নির্দেশ দেওয়া হলো।',
      contentEn:
        'Eligible students of Class 6 and Class 9 are requested to submit their Harmonized Stipend Program (HSP) and Free-Studentship forms with required documents by November 10, 2026.',
      attachmentFileName: 'HSP_Stipend_Application_Form_2026.pdf',
      externalUrl: '/fees/'
    },
    {
      id: 'notice-5',
      refNo: 'চৌউবি/একা/২০২৬/১০৪',
      titleBn: 'শীতকালীন সময়সূচি অনুযায়ী প্রাত্যহিক সমাবেশ ও শ্রেণি পাঠদান রুটিন পরিবর্তন',
      titleEn: 'Revised Daily Assembly and Class Routine for Winter Timing',
      date: '০৮-১০-২০২৬',
      endDate: 'চলমান',
      category: 'academic',
      isPinned: false,
      summaryBn:
        'আগামী ০১ নভেম্বর হতে শীতকালীন সময়সূচি অনুযায়ী সকাল ৯:৪৫ ঘটিকায় প্রাত্যহিক সমাবেশ (অ্যাসেম্বলি) এবং সকাল ১০:০০ ঘটিকা হতে ১ম ঘণ্টার পাঠদান কার্যক্রম শুরু হবে।',
      summaryEn:
        'Effective November 1, daily morning assembly will start at 9:45 AM and first period classes will commence at 10:00 AM.',
      contentBn:
        'সকল শিক্ষক, কর্মকর্তা-কর্মচারী ও শিক্ষার্থীদের অবগতির জন্য জানানো যাচ্ছে যে, শীতকালীন আবহাওয়া বিবেচনায় আগামী ০১ নভেম্বর ২০২৬ তারিখ হতে বিদ্যালয়ের প্রাত্যহিক সময়সূচি নিম্নরূপ নির্ধারণ করা হলো:\n\n• প্রাত্যহিক সমাবেশ (জাতীয় সংগীত ও শপথ): সকাল ৯:৪৫ ঘটিকা\n• ১ম পিরিয়ড শুরু: সকাল ১০:০০ ঘটিকা\n• টিফিন ও জোহরের নামাজের বিরতি: দুপুর ১:০০ হতে ১:৪০ ঘটিকা\n• ছুটি (৬ষ্ঠ-১০ম শ্রেণি): বিকাল ৪:০০ ঘটিকা\n\nসকল শিক্ষার্থীকে নির্ধারিত সময়ের পূর্বে বিদ্যালয় প্রাঙ্গণে উপস্থিত থাকার জন্য কঠোরভাবে নির্দেশ দেওয়া হলো।',
      contentEn:
        'Winter class timing will take effect from November 1, 2026. Morning assembly begins at 9:45 AM and classes start at 10:00 AM sharp.',
      attachmentFileName: 'Winter_Class_Routine_2026.pdf',
      externalUrl: '/academic/routine/'
    },
    {
      id: 'notice-6',
      refNo: 'চৌউবি/প্রশা/২০২৬/১০৩',
      titleBn: 'বুলিং ও র‍্যাগিং প্রতিরোধ নীতিমালা-২০২৩ অনুযায়ী সচেতনতামূলক সেমিনার ও অভিভাবক সভা',
      titleEn: 'Awareness Seminar on Anti-Bullying Policy 2023 and Parent-Teacher Meeting',
      date: '০৫-১০-২০২৬',
      endDate: '২৫-১০-২০২৬',
      category: 'general',
      isPinned: false,
      summaryBn:
        'শিক্ষা মন্ত্রণালয়ের বুলিং ও র‍্যাগিং প্রতিরোধ নীতিমালা বাস্তবায়ন এবং শিক্ষার্থীদের পড়ালেখার মানোন্নয়নে আগামী ২৫-১০-২০২৬ তারিখে অভিভাবক-শিক্ষক মতবিনিময় সভা অনুষ্ঠিত হবে।',
      summaryEn:
        'An Anti-Bullying awareness seminar and Parent-Teacher Meeting (PTA) will be held on October 25, 2026 at the school auditorium.',
      contentBn:
        'শিক্ষা মন্ত্রণালয়ের নির্দেশনা অনুসারে বিদ্যালয়ে শতভাগ নিরাপদ, আনন্দময় ও শিক্ষার্থীবান্ধব পরিবেশ বজায় রাখার উদ্দেশ্যে সকল শিক্ষক, অভিভাবক প্রতিনিধি ও শিক্ষার্থীদের উপস্থিতিতে আগামী ২৫-১০-২০২৬ তারিখ সকাল ১১:০০ ঘটিকায় বিদ্যালয় মিলনায়তনে বুলিং ও র‍্যাগিং প্রতিরোধ বিষয়ক বিশেষ সেমিনার এবং অভিভাবক মতবিনিময় সভা অনুষ্ঠিত হবে। উক্ত সভায় সম্মানিত অভিভাবকদের উপস্থিত থাকার জন্য বিশেষভাবে অনুরোধ জানানো যাচ্ছে।',
      contentEn:
        'As per Ministry of Education directives, an anti-bullying orientation seminar and guardian meeting will take place on October 25, 2026.',
      attachmentFileName: 'Anti_Bullying_Policy_Seminar_Notice.pdf',
      externalUrl: '/academic/policies/'
    },
    {
      id: 'notice-7',
      refNo: 'চৌউবি/একা/২০২৬/১০২',
      titleBn: 'বিজ্ঞানাগার ব্যবহারিক খাতা (Practical Notebook) ও প্রজেক্ট জমাদানের চূড়ান্ত তারিখ',
      titleEn: 'Final Deadline for Science Laboratory Practical Notebook & Project Submission',
      date: '০২-১০-২০২৬',
      endDate: '১৮-১১-২০২৬',
      category: 'academic',
      isPinned: false,
      summaryBn:
        '৯ম ও ১০ম শ্রেণির বিজ্ঞান ও আইসিটি বিষয়ের শিক্ষার্থীদের ব্যবহারিক খাতা (Practical Notebook) আগামী ১৮-১১-২০২৬ তারিখের মধ্যে সংশ্লিষ্ট বিষয় শিক্ষকের নিকট জমা দিয়ে স্বাক্ষর গ্রহণ করতে হবে।',
      summaryEn:
        'Class 9 and 10 students must submit their Science and ICT practical notebooks to respective subject teachers by November 18, 2026.',
      contentBn:
        '৯ম ও ১০ম শ্রেণির বিজ্ঞান বিভাগ (পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান ও উচ্চতর গণিত) এবং সকল বিভাগের তথ্য ও যোগাযোগ প্রযুক্তি (ICT) বিষয়ের শিক্ষার্থীদের জানানো যাচ্ছে যে, বার্ষিক ও নির্বাচনী পরীক্ষার পূর্বেই আগামী ১৮-১১-২০২৬ তারিখের মধ্যে ব্যবহারিক খাতা (Practical Notebook) প্রস্তুত করে সংশ্লিষ্ট বিষয় শিক্ষকের নিকট জমা দিয়ে স্বাক্ষর করিয়ে নিতে হবে। নির্ধারিত তারিখের পর কোনো ব্যবহারিক খাতা মূল্যায়ন করা হবে না।',
      contentEn:
        'Students of Classes 9 and 10 must get their Science and ICT practical notebooks signed by subject teachers on or before November 18, 2026.',
      attachmentFileName: 'Practical_Lab_Submission_Notice.pdf',
      externalUrl: '/academic/assessment/'
    },
    {
      id: 'notice-8',
      refNo: 'চৌউবি/ভর্তি/২০২৬/১০১',
      titleBn: 'ট্রান্সফার সার্টিফিকেট (TC) ও বোর্ড ছাড়পত্রের মাধ্যমে ৭ম ও ৮ম শ্রেণিতে ভর্তির নির্দেশিকা',
      titleEn: 'Guidelines for Transfer Certificate (TC) Admission in Classes 7 and 8',
      date: '২৮-০৯-২০২৬',
      endDate: '১৫-১২-২০২৬',
      category: 'admission',
      isPinned: false,
      summaryBn:
        'অন্য বিদ্যালয় হতে ছাড়পত্র (TC) নিয়ে ৭ম ও ৮ম শ্রেণিতে ভর্তিচ্ছু শিক্ষার্থীদের পূর্বের বিদ্যালয়ের মূল ছাড়পত্র ও নম্বরপত্রসহ আগামী ১৫-১২-২০২৬ তারিখের মধ্যে অফিসে যোগাযোগের নির্দেশ দেওয়া হলো।',
      summaryEn:
        'Students seeking transfer admission to Classes 7 and 8 with TC must apply at the school office with previous transcripts by December 15, 2026.',
      contentBn:
        'অভিভাবকের বদলি বা বাসস্থানজনিত কারণে অন্য অনুমোদিত মাধ্যমিক বিদ্যালয় হতে ছাড়পত্র (Transfer Certificate - TC) নিয়ে চৌকুড়ী উচ্চ বিদ্যালয়ে ৭ম ও ৮ম শ্রেণিতে ভর্তিচ্ছু শিক্ষার্থীদের অবগতির জন্য জানানো যাচ্ছে যে, আসন শূন্য থাকা সাপেক্ষে আগামী ১৫-১২-২০২৬ তারিখ পর্যন্ত আবেদন গ্রহণ করা হবে। আবেদনের সাথে পূর্ববর্তী প্রতিষ্ঠানের মূল ছাড়পত্র, বার্ষিক পরীক্ষার একাডেমিক ট্রান্সক্রিপ্ট এবং অনলাইন জন্ম নিবন্ধন সনদ সংযুক্ত করতে হবে।',
      contentEn:
        'Transfer admission applications for Classes 7 and 8 with valid Transfer Certificates (TC) will be accepted subject to seat availability until December 15, 2026.',
      attachmentFileName: 'TC_Admission_Guidelines_2026.pdf',
      externalUrl: '/charter/'
    }
  ],

  noticeBoardConfig: {
    sidebarTitleBn: 'সর্বশেষ খবর',
    sidebarSubtitleBn: 'মাধ্যমিক শিক্ষা বিভাগ • banglanotice.com',
    feedSourceUrl: 'https://banglanotice.com/category/education/secondary/',
    wpRestApiUrl: 'https://banglanotice.com/wp-json/wp/v2/posts?per_page=8&_embed',
    maxItems: 7,
    cacheMinutes: 30,
    enableLiveFetch: true,
    tickerSpeedSeconds: 60,
    tickerScrollMode: 'continuous',
    tickerPauseOnHover: true,
    heroNoticeAutoScroll: true,
    heroNoticeSpeedSeconds: 45,
    fallbackNews: [
      {
        id: 'bn-news-1',
        titleBn: 'বেসরকারি মাধ্যমিক বিদ্যালয়ে নতুন শিক্ষাবর্ষে শিক্ষার্থী ভর্তি নীতিমালা ও আসন বণ্টন বিজ্ঞপ্তি',
        dateBn: 'মাধ্যমিক শিক্ষা • বাংলা নোটিশ',
        url: 'https://banglanotice.com/category/education/secondary/',
        categoryBn: 'ভর্তি ও নীতিমালা'
      },
      {
        id: 'bn-news-2',
        titleBn: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি) কর্তৃক প্রকাশিত বার্ষিক একাডেমিক ক্যালেন্ডার ও ছুটির তালিকা',
        dateBn: 'মাউশি আপডেট • বাংলা নোটিশ',
        url: 'https://banglanotice.com/category/education/secondary/',
        categoryBn: 'একাডেমিক'
      },
      {
        id: 'bn-news-3',
        titleBn: 'এসএসসি ও সমমান পরীক্ষার ফরম পূরণ, টেস্ট পরীক্ষা ও কেন্দ্র সংক্রান্ত শিক্ষা বোর্ডের জরুরি নির্দেশনা',
        dateBn: 'শিক্ষা বোর্ড • বাংলা নোটিশ',
        url: 'https://banglanotice.com/category/education/secondary/',
        categoryBn: 'এসএসসি পরীক্ষা'
      },
      {
        id: 'bn-news-4',
        titleBn: 'এমপিওভুক্ত মাধ্যমিক বিদ্যালয়ের শিক্ষক-কর্মচারীদের ইএফটি (EFT) ও এমপিও শিট সংক্রান্ত সর্বশেষ খবর',
        dateBn: 'এমপিও ও শিক্ষক • বাংলা নোটিশ',
        url: 'https://banglanotice.com/category/education/secondary/',
        categoryBn: 'এমপিও আপডেট'
      },
      {
        id: 'bn-news-5',
        titleBn: 'ষষ্ঠ থেকে দশম শ্রেণির বার্ষিক সামষ্টিক মূল্যায়ন ও নম্বর বণ্টন কাঠামো সংক্রান্ত এনসিটিবি গাইডলাইন',
        dateBn: 'এনসিটিবি • বাংলা নোটিশ',
        url: 'https://banglanotice.com/category/education/secondary/',
        categoryBn: 'পাঠ্যক্রম ও মূল্যায়ন'
      },
      {
        id: 'bn-news-6',
        titleBn: 'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্টের আওতায় মাধ্যমিক পর্যায়ে সমন্বিত উপবৃত্তি (HSP) ও টিউশন ফি বিজ্ঞপ্তি',
        dateBn: 'উপবৃত্তি ও বৃত্তি • বাংলা নোটিশ',
        url: 'https://banglanotice.com/category/education/secondary/',
        categoryBn: 'উপবৃত্তি'
      },
      {
        id: 'bn-news-7',
        titleBn: 'বেসরকারি মাধ্যমিক শিক্ষাপ্রতিষ্ঠানের টিউশন ফি ও সেশন চার্জ নির্ধারণ নীতিমালা সংক্রান্ত সরকারি প্রজ্ঞাপন',
        dateBn: 'শিক্ষা মন্ত্রণালয় • বাংলা নোটিশ',
        url: 'https://banglanotice.com/category/education/secondary/',
        categoryBn: 'নীতিমালা'
      }
    ]
  },

  facilities: [
    {
      id: 'fac-1',
      titleBn: 'বিজ্ঞানাগার ও প্র্যাকটিক্যাল ল্যাব',
      titleEn: 'Science & Practical Laboratory',
      descriptionBn: 'পদার্থ, রসায়ন ও জীববিজ্ঞানের অত্যাধুনিক যন্ত্রপাতি ও কেমিক্যাল সমৃদ্ধ সুপরিসর ল্যাবরেটরি।',
      descriptionEn: 'Fully equipped laboratory with modern apparatus for Physics, Chemistry, and Biology practicals.',
      iconName: 'FlaskConical',
      countBadge: '১টি ল্যাব',
      imageUrl: createSceneDataUrl(
        'বিজ্ঞানাগার ও প্র্যাকটিক্যাল ল্যাব',
        'পদার্থ, রসায়ন ও জীববিজ্ঞান গবেষণাগার',
        '#0f766e',
        '#134e4a'
      )
    },
    {
      id: 'fac-2',
      titleBn: 'সমৃদ্ধ পাঠাগার (লাইব্রেরি)',
      titleEn: 'Enriched Central Library',
      descriptionBn: '২৫০০টি পাঠ্যপুস্তক এবং ১২০০টি সহায়ক ও রেফারেন্স বইসহ মোট ৩৭০০ বইয়ের বিশাল সমাহার।',
      descriptionEn: 'Comprehensive library housing 3,700 books (2,500 curriculum books and 1,200 literature & references).',
      iconName: 'BookOpen',
      countBadge: '৩৭০০ বই',
      imageUrl: createSceneDataUrl(
        'সমৃদ্ধ কেন্দ্রীয় পাঠাগার',
        '৩,৭০০টি পাঠ্য ও রেফারেন্স বইয়ের সংগ্রহ',
        '#064e3b',
        '#022c22'
      )
    },
    {
      id: 'fac-3',
      titleBn: 'মাল্টিমিডিয়া ডিজিটাল ক্লাসরুম',
      titleEn: 'Multimedia Digital Classroom',
      descriptionBn: '১০ এমবিপিএস ব্রডব্যান্ড ইন্টারনেট ও প্রজেক্টর সমৃদ্ধ ডিজিটাল ক্লাসরুম ও কনটেন্ট ডিসপ্লে।',
      descriptionEn: 'Smart classroom equipped with 10 Mbps broadband internet, projectors, and interactive audio-visual aids.',
      iconName: 'MonitorPlay',
      countBadge: '১টি রুম',
      imageUrl: createSceneDataUrl(
        'মাল্টিমিডিয়া ডিজিটাল ক্লাসরুম',
        'প্রজেক্টর ও হাই-স্পিড ইন্টারনেট সমৃদ্ধ কক্ষ',
        '#1e3a8a',
        '#172554'
      )
    },
    {
      id: 'fac-4',
      titleBn: 'সিসিটিভি নিরাপত্তা বলয়',
      titleEn: '24/7 CCTV Surveillance',
      descriptionBn: 'শিক্ষার্থীদের সার্বিক নিরাপত্তা ও শৃঙ্খলা রক্ষায় পুরো ক্যাম্পাস জুড়ে ১৫টি সিসিটিভি ক্যামেরা।',
      descriptionEn: 'Full campus security coverage supported by 15 high-definition CCTV cameras.',
      iconName: 'Camera',
      countBadge: '১৫টি ক্যামেরা',
      imageUrl: createSceneDataUrl(
        'সিসিটিভি নিরাপত্তা বলয়',
        'সার্বক্ষণিক ১৫টি ক্যামেরা দ্বারা নিয়ন্ত্রিত ক্যাম্পাস',
        '#334155',
        '#0f172a'
      )
    },
    {
      id: 'fac-5',
      titleBn: 'বিশাল খেলার মাঠ ও ক্রীড়া সুবিধা',
      titleEn: 'Extensive Sports Ground',
      descriptionBn: 'বিদ্যালয়ের মোট ৯৫ শতাংশ জমির মধ্যে ৪১.৫ শতাংশ জায়গা জুড়ে চমৎকার খেলার মাঠ।',
      descriptionEn: 'Spacious open athletic ground spanning 41.5% of total 95 decimals school land.',
      iconName: 'Trophy',
      countBadge: '৪১.৫ শতাংশ',
      imageUrl: createSceneDataUrl(
        'বিশাল খেলার মাঠ ও ক্রীড়া প্রাঙ্গণ',
        '৪১.৫ শতাংশ উন্মুক্ত সবুজ খেলার মাঠ',
        '#14532d',
        '#052e16'
      )
    },
    {
      id: 'fac-6',
      titleBn: 'নিরাপদ সুপেয় পানি ও ওয়াশ ব্লক',
      titleEn: 'Safe Drinking Water & Wash Block',
      descriptionBn: 'আর্সেনিক ও ক্ষতিকর উপাদানমুক্ত নিরাপদ নলকূপের পানি এবং ছাত্র-ছাত্রীদের আলাদা ৯টি স্বাস্থ্যসম্মত টয়লেট।',
      descriptionEn: 'Tested arsenic-free hygienic drinking water with separate sanitation facilities for boys, girls, and teachers.',
      iconName: 'Droplets',
      countBadge: '৯টি টয়লেট',
      imageUrl: createSceneDataUrl(
        'নিরাপদ সুপেয় পানি ও ওয়াশ ব্লক',
        'স্বাস্থ্যসম্মত স্যানিটেশন ও বিশুদ্ধ পানির ব্যবস্থা',
        '#0369a1',
        '#0c4a6e'
      )
    }
  ],

  infrastructureConfig: {
    buildings: [
      {
        id: 'bld-1',
        nameBn: 'প্রধান একাডেমিক ভবন (ভবন-১)',
        typeBn: 'পাকা ভবন (RCC Frame Structure)',
        foundationBn: '৩ তলা ফাউন্ডেশন',
        floorsBn: '২ তলা নির্মিত',
        roomsCountBn: '৭টি সুপরিসর কক্ষ',
        agencyBn: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)',
        conditionBn: 'উন্নত ও সম্পূর্ণ সচল',
        imageUrl: createSceneDataUrl(
          'প্রধান একাডেমিক ভবন (ভবন-১)',
          'শিক্ষা প্রকৌশল অধিদপ্তর (EED) নির্মিত ৩ তলা ফাউন্ডেশনের পাকা ভবন',
          '#064e3b',
          '#022c22'
        )
      },
      {
        id: 'bld-2',
        nameBn: 'প্রশাসনিক ও ল্যাবরেটরি ভবন (ভবন-২)',
        typeBn: 'পাকা ও সেমি-পাকা ভবন',
        foundationBn: '১ তলা ভিত',
        floorsBn: '১ তলা',
        roomsCountBn: '৫টি কক্ষ',
        agencyBn: 'সরকারি অনুদান ও বিদ্যালয় অর্থায়ন',
        conditionBn: 'ভালো ও ব্যবহারযোগ্য',
        imageUrl: createSceneDataUrl(
          'প্রশাসনিক ও ল্যাবরেটরি ভবন (ভবন-২)',
          'বিজ্ঞানাগার, পাঠাগার ও প্রশাসনিক কার্যক্রম কক্ষসমূহ',
          '#1e3a8a',
          '#0f172a'
        )
      }
    ],
    roomAllocations: [
      {
        id: 'rm-1',
        roomTypeBn: 'শ্রেণিকক্ষ (৬ষ্ঠ হতে ১০ম শ্রেণি)',
        countBn: '৬টি কক্ষ',
        usageBn: 'নিয়মিত পাঠদান ও বিভাগভিত্তিক ক্লাস (বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা)',
        capacityOrNoteBn: 'পর্যাপ্ত আলো-বাতাস, বৈদ্যুতিক পাখা ও মানসম্মত বেঞ্চ সমৃদ্ধ'
      },
      {
        id: 'rm-2',
        roomTypeBn: 'প্রধান শিক্ষক ও প্রশাসনিক অফিস কক্ষ',
        countBn: '১টি কক্ষ',
        usageBn: 'প্রধান শিক্ষকের দাপ্তরিক কার্যক্রম, ভর্তি ও প্রশাসনিক সেবা',
        capacityOrNoteBn: 'সিসিটিভি মনিটরিং ডিসপ্লে ও কম্পিউটার সংযুক্ত'
      },
      {
        id: 'rm-3',
        roomTypeBn: 'শিক্ষক মিলনায়তন (Teachers Common Room)',
        countBn: '১টি কক্ষ',
        usageBn: 'শিক্ষকমণ্ডলীর পাঠ প্রস্তুতি ও একাডেমিক সভা',
        capacityOrNoteBn: '১৫ জন শিক্ষক ও কর্মচারীর আসন ও লকার সুবিধা'
      },
      {
        id: 'rm-4',
        roomTypeBn: 'বিজ্ঞানাগার ও প্র্যাকটিক্যাল ল্যাবরেটরি',
        countBn: '১টি কক্ষ',
        usageBn: 'পদার্থ, রসায়ন ও জীববিজ্ঞান ব্যবহারিক ক্লাস',
        capacityOrNoteBn: 'আধুনিক বৈজ্ঞানিক যন্ত্রপাতি, মাইক্রোস্কোপ ও কেমিক্যাল সমৃদ্ধ'
      },
      {
        id: 'rm-5',
        roomTypeBn: 'কেন্দ্রীয় পাঠাগার (লাইব্রেরি কক্ষ)',
        countBn: '১টি কক্ষ',
        usageBn: 'শিক্ষার্থী ও শিক্ষকদের বই পাঠ ও রেফারেন্স অধ্যয়ন',
        capacityOrNoteBn: '২,৫০০টি পাঠ্যপুস্তক ও ১,২০০টি সহায়ক বইসহ মোট ৩,৭০০টি বই'
      },
      {
        id: 'rm-6',
        roomTypeBn: 'মাল্টিমিডিয়া ও আইসিটি ক্লাসরুম',
        countBn: '১টি কক্ষ',
        usageBn: 'ডিজিটাল কনটেন্ট প্রদর্শন ও কম্পিউটার প্রশিক্ষণ',
        capacityOrNoteBn: 'প্রজেক্টর, কম্পিউটার ও ১০ Mbps ব্রডব্যান্ড ইন্টারনেট সংযুক্ত'
      },
      {
        id: 'rm-7',
        roomTypeBn: 'ছাত্রী কমনরুম ও প্রার্থনা কক্ষ',
        countBn: '১টি কক্ষ',
        usageBn: 'ছাত্রীদের বিশ্রাম, স্বাস্থ্যসুরক্ষা ও নামাজ/প্রার্থনা',
        capacityOrNoteBn: 'পৃথক ওয়াশ ব্লক সংলগ্ন ও নিরাপদ পরিবেশ'
      }
    ],
    washAndUtility: {
      totalToiletsBn: '৯টি সচল ও স্বাস্থ্যসম্মত টয়লেট',
      boysToiletsBn: '৪টি (ছাত্রদের জন্য পৃথক ওয়াশ ব্লক)',
      girlsToiletsBn: '৩টি (ছাত্রীদের জন্য পৃথক ও নিরাপদ ওয়াশ ব্লক)',
      staffToiletsBn: '২টি (শিক্ষক ও কর্মকর্তা-কর্মচারীদের জন্য পৃথক)',
      handwashStationsBn: '৪টি রানিং ওয়াটার হ্যান্ডওয়াশ স্টেশন ও সাবান সুবিধা',
      waterSourceBn: 'গভীর নলকূপ ও ওভারহেড ওয়াটার ট্যাংক (সাবমারসিবল পাম্প)',
      arsenicStatusBn: '১০০% আর্সেনিক ও আয়রনমুক্ত পরীক্ষিত নিরাপদ খাবার পানি',
      computersCountBn: '২টি কার্যকর ডেস্কটপ/ল্যাপটপ ও প্রিন্টার-স্ক্যানার',
      multimediaRoomsBn: '১টি মাল্টিমিডিয়া প্রজেক্টর সমৃদ্ধ স্মার্ট ক্লাসরুম',
      internetSpeedBn: '১০ Mbps হাই-স্পিড ব্রডব্যান্ড ইন্টারনেট ও WiFi জোন',
      cctvCountBn: '১৫টি সচল এইচডি সিসিটিভি ক্যামেরা (সার্বক্ষণিক মনিটরিং)',
      powerSourceBn: 'পল্লী বিদ্যুৎ সংযোগ ও বিকল্প সোলার/আইপিএস ব্যাকআপ',
      boundaryWallBn: 'নিরাপদ সীমানা প্রাচীর, প্রধান তোরণ ও শহিদ মিনার চত্বর'
    },
    coCurricularItems: [
      {
        id: 'cc-act-1',
        titleBn: 'স্কাউট ও গার্লস ইন গাইড',
        titleEn: 'Scouts & Girls Guide',
        descriptionBn:
          'মানবিক সেবা, শৃঙ্খলা ও নেতৃত্ব বিকাশে বিদ্যালয়ে স্কাউট (১৫ জন), গার্লস ইন গাইড (১৫ জন) এবং রোভার স্কাউট (১৫ জন) দল সক্রিয়ভাবে কাজ করছে।',
        badgeBn: 'মোট ৪৫ জন সক্রিয় সদস্য',
        iconName: 'Shield',
        highlightsBn: ['স্কাউট দল: ১৫ জন শিক্ষার্থী', 'গার্লস ইন গাইড: ১৫ জন শিক্ষার্থী', 'রোভার স্কাউট: ১৫ জন শিক্ষার্থী'],
        imageUrl: createSceneDataUrl(
          'স্কাউট ও গার্লস গাইড',
          '৪৫ জন সক্রিয় সদস্যের মানবিক ও সেবা কার্যক্রম',
          '#14532d',
          '#15803d'
        )
      },
      {
        id: 'cc-act-2',
        titleBn: 'বার্ষিক ক্রীড়া ও অ্যাথলেটিক্স',
        titleEn: 'Annual Sports & Games',
        descriptionBn:
          'বিদ্যালয়ের সুপ্রশস্ত খেলার মাঠে ক্রিকেট, ভলিবল, ফুটবল ও আন্তঃশ্রেণি বার্ষিক ক্রীড়া প্রতিযোগিতা নিয়মিত আয়োজন করা হয়।',
        badgeBn: 'ক্রিকেট, ফুটবল ও ভলিবল দল',
        iconName: 'Trophy',
        highlightsBn: ['আন্তঃশ্রেণি ক্রিকেট ও ফুটবল টুর্নামেন্ট', 'উপজেলা পর্যায়ে ক্রীড়া প্রতিযোগিতায় অংশগ্রহণ'],
        imageUrl: createSceneDataUrl(
          'বার্ষিক ক্রীড়া ও অ্যাথলেটিক্স',
          '৪১.৫ শতাংশ নিজস্ব খেলার মাঠে নিয়মিত ক্রীড়া প্রতিযোগিতা',
          '#0f766e',
          '#0d9488'
        )
      },
      {
        id: 'cc-act-3',
        titleBn: 'One Child One Tree কর্মসূচি',
        titleEn: 'One Child One Tree Initiative',
        descriptionBn:
          'পরিবেশ সংরক্ষণ ও শিক্ষার্থীদের প্রকৃতিপ্রেমে উৎসাহিত করতে সরকারি “One child one tree” কর্মসূচির আওতায় ক্যাম্পাসে বৃক্ষরোপণ চলমান রয়েছে।',
        badgeBn: 'সবুজ ক্যাম্পাস উদ্যোগ',
        iconName: 'Trees',
        highlightsBn: ['ভেষজ, ফলদ ও বনজ বৃক্ষরোপণ', 'শিক্ষার্থীদের তত্ত্বাবধানে বাগান পরিচর্যা'],
        imageUrl: createSceneDataUrl(
          'বৃক্ষরোপণ কর্মসূচি',
          'One Child One Tree সবুজ ক্যাম্পাস উদ্যোগ',
          '#065f46',
          '#059669'
        )
      },
      {
        id: 'cc-act-4',
        titleBn: 'বুলিং ও র‍্যাগিং প্রতিরোধ সেল',
        titleEn: 'Anti-Bullying & Safe Campus Cell',
        descriptionBn:
          'শিক্ষা মন্ত্রণালয়ের নীতিমালা-২০২৩ অনুযায়ী প্রতিমাসে সচেতনতামূলক সেমিনার ও কর্মশালা আয়োজনের মাধ্যমে নিরাপদ ও আনন্দময় শিক্ষাঙ্গন নিশ্চিত করা হয়।',
        badgeBn: 'মহামান্য হাইকোর্ট গাইডলাইন',
        iconName: 'HeartHandshake',
        highlightsBn: ['মাসিক সচেতনতামূলক সেমিনার', 'অভিযোগ বক্স ও কাউন্সেলিং সেবা'],
        imageUrl: createSceneDataUrl(
          'নিরাপদ ও আনন্দময় শিক্ষাঙ্গন',
          'বুলিং ও র‍্যাগিং প্রতিরোধ সচেতনতামূলক সেমিনার',
          '#334155',
          '#0f172a'
        )
      }
    ]
  },

  gallery: [
    {
      id: 'gal-1',
      titleBn: 'বিদ্যালয়ের নবনির্মিত একাডেমিক ভবন',
      titleEn: 'Newly Constructed Academic Building',
      category: 'campus',
      imageUrl: createSceneDataUrl('একাডেমিক ভবন', 'শিক্ষা প্রকৌশল অধিদপ্তর নির্মিত ভবন', '#064e3b', '#047857'),
      captionBn: 'শিক্ষা প্রকৌশল অধিদপ্তর কর্তৃক নির্মিত ৩ তলা ভিত বিশিষ্ট আধুনিক ভবন।'
    },
    {
      id: 'gal-2',
      titleBn: 'ডিজিটাল ক্লাসরুমে পাঠদান',
      titleEn: 'Interactive Classroom Session',
      category: 'academic',
      imageUrl: createSceneDataUrl('মাল্টিমিডিয়া ক্লাসরুম', 'ডিজিটাল কনটেন্টের মাধ্যমে পাঠদান', '#1e3a8a', '#1d4ed8'),
      captionBn: 'মাল্টিমিডিয়া প্রজেক্টরের মাধ্যমে বাস্তবভিত্তিক শিখন-শেখানো কার্যক্রম।'
    },
    {
      id: 'gal-3',
      titleBn: 'বার্ষিক ক্রীড়া ও অ্যাথলেটিক্স প্রতিযোগিতা',
      titleEn: 'Annual Sports & Athletics Meet',
      category: 'sports',
      imageUrl: createSceneDataUrl('বার্ষিক ক্রীড়া প্রতিযোগিতা', '৪১.৫ শতাংশ নিজস্ব খেলার মাঠ', '#0f766e', '#0d9488'),
      captionBn: 'বিদ্যালয়ের খেলার মাঠে ক্রিকেট ও ভলিবল প্রতিযোগিতা।'
    },
    {
      id: 'gal-4',
      titleBn: 'স্কাউট ও গার্লস গাইড দল',
      titleEn: 'Scouts and Girls Guide Troop',
      category: 'cultural',
      imageUrl: createSceneDataUrl('স্কাউট ও গার্লস গাইড', '৪৫ জন সক্রিয় সদস্যের সেবা কার্যক্রম', '#14532d', '#15803d'),
      captionBn: 'সামাজিক দায়বদ্ধতা ও মানবিক সেবায় ৪৫ জন স্কাউট সদস্য।'
    },
    {
      id: 'gal-5',
      titleBn: 'শহিদ মিনারে জাতীয় দিবস উদযাপন',
      titleEn: 'National Day Ceremony at Shahid Minar',
      category: 'national_days',
      imageUrl: createSceneDataUrl('জাতীয় দিবস উদযাপন', 'বিদ্যালয়ের নিজস্ব শহিদ মিনার প্রাঙ্গণ', '#7f1d1d', '#b91c1c'),
      captionBn: 'বিদ্যালয়ের নিজস্ব শহিদ মিনারে শ্রদ্ধাঞ্জলি ও সাংস্কৃতিক অনুষ্ঠান।'
    },
    {
      id: 'gal-6',
      titleBn: 'বৃক্ষরোপণ কর্মসূচি - One Child One Tree',
      titleEn: 'One Child One Tree Green Program',
      category: 'campus',
      imageUrl: createSceneDataUrl('বৃক্ষরোপণ কর্মসূচি', 'One Child One Tree সবুজ ক্যাম্পাস', '#065f46', '#059669'),
      captionBn: 'পরিবেশ সুরক্ষায় শিক্ষক ও শিক্ষার্থীদের ফলদ ও বনজ বৃক্ষরোপণ।'
    }
  ],

  academicCalendar: [
    {
      id: 'cal-1',
      titleBn: 'শিক্ষাবর্ষ শুরু ও পাঠ্যপুস্তক উৎসব',
      titleEn: 'Academic Session Commencement & Book Festival',
      startDate: '০১-০১-২০২৬',
      endDate: '০১-০১-২০২৬',
      type: 'event'
    },
    {
      id: 'cal-2',
      titleBn: 'আন্তঃশ্রেণি বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা',
      titleEn: 'Annual Sports & Cultural Competition',
      startDate: '১৫-০২-২০২৬',
      endDate: '১৮-০২-২০২৬',
      type: 'event'
    },
    {
      id: 'cal-3',
      titleBn: 'পবিত্র ঈদুল ফিতর ও গ্রীষ্মকালীন অবকাশ',
      titleEn: 'Eid-ul-Fitr & Summer Vacation',
      startDate: '২০-০৩-২০২৬',
      endDate: '০৫-০৪-২০২৬',
      type: 'holiday'
    },
    {
      id: 'cal-4',
      titleBn: 'অর্ধবার্ষিক / ১ম প্রান্তিক মূল্যায়ন পরীক্ষা',
      titleEn: 'Half Yearly / 1st Term Assessment',
      startDate: '০১-০৬-২০২৬',
      endDate: '১৬-০৬-২০২৬',
      type: 'exam'
    },
    {
      id: 'cal-5',
      titleBn: '১০ম শ্রেণির নির্বাচনী (টেস্ট) পরীক্ষা',
      titleEn: 'Class 10 SSC Test Examination',
      startDate: '০৫-১১-২০২৬',
      endDate: '২০-১১-২০২৬',
      type: 'exam'
    },
    {
      id: 'cal-6',
      titleBn: 'বার্ষিক পরীক্ষা, ফলাফল প্রকাশ ও নতুন ভর্তি কার্যক্রম',
      titleEn: 'Annual Examination, Results & New Admission Window',
      startDate: '২৮-১১-২০২৬',
      endDate: '৩০-১২-২০২৬',
      type: 'admission'
    }
  ],

  meritoriousStudents: [
    {
      id: 'merit-1',
      nameBn: 'নুসরাত জাহান তামান্না',
      nameEn: 'Nusrat Jahan Tamanna',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৫',
      gpaBn: 'জিপিএ ৫.০০ (গোল্ডেন)',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: 'কুমিল্লা শিক্ষা বোর্ডে মেধাবৃত্তি ও উপজেলা পর্যায়ে বিজ্ঞান অলিম্পিয়াডে প্রথম স্থান অর্জন।',
      currentInstitutionBn: 'কুমিল্লা ভিক্টোরিয়া সরকারি কলেজ',
      photoUrl: createAvatarDataUrl('NT', '#064e3b', '#fde68a')
    },
    {
      id: 'merit-2',
      nameBn: 'মোঃ তানভীর হোসেন সাকিব',
      nameEn: 'Md. Tanvir Hossain Sakib',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৫',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'ব্যবসায় শিক্ষা বিভাগ',
      achievementBn: 'হিসাববিজ্ঞান ও ফিন্যান্স বিষয়ে সর্বোচ্চ নম্বরসহ বোর্ড সাধারণ বৃত্তি প্রাপ্ত।',
      currentInstitutionBn: 'কুমিল্লা সরকারি কলেজ',
      photoUrl: createAvatarDataUrl('TS', '#1e3a8a', '#bfdbfe')
    },
    {
      id: 'merit-3',
      nameBn: 'সাদিয়া আফরিন তিশা',
      nameEn: 'Sadia Afrin Tisha',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৫',
      gpaBn: 'জিপিএ ৫.০০ (গোল্ডেন)',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: 'পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞানে ৯৬% নম্বরসহ ট্যালেন্টপুল মেধাবৃত্তি প্রাপ্ত।',
      currentInstitutionBn: 'হলি ক্রস কলেজ, ঢাকা',
      photoUrl: createAvatarDataUrl('ST', '#831843', '#fbcfe8')
    },
    {
      id: 'merit-4',
      nameBn: 'মোঃ রাকিবুল হাসান হৃদয়',
      nameEn: 'Md. Rakibul Hasan Hridoy',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৫',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'মানবিক বিভাগ',
      achievementBn: 'মানবিক বিভাগ থেকে গোল্ডেন জিপিএ ৫.০০ এবং জাতীয় শিক্ষা সপ্তাহে শ্রেষ্ঠ বক্তা নির্বাচিত।',
      currentInstitutionBn: 'চট্টগ্রাম সরকারি কলেজ',
      photoUrl: createAvatarDataUrl('RH', '#115e59', '#99f6e4')
    },
    {
      id: 'merit-5',
      nameBn: 'তাসনিমুল হাসান মাহিন',
      nameEn: 'Tasnimul Hasan Mahin',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৪',
      gpaBn: 'জিপিএ ৫.০০ (গোল্ডেন)',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: 'গোল্ডেন জিপিএ ৫.০০ সহ কুমিল্লা শিক্ষা বোর্ডে ট্যালেন্টপুল মেধাবৃত্তি ও গণিত অলিম্পিয়াড চ্যাম্পিয়ন।',
      currentInstitutionBn: 'নটর ডেম কলেজ, ঢাকা',
      photoUrl: createAvatarDataUrl('TM', '#1e40af', '#dbeafe')
    },
    {
      id: 'merit-6',
      nameBn: 'সুমাইয়া আক্তার মিম',
      nameEn: 'Sumaiya Akter Mim',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৪',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'মানবিক বিভাগ',
      achievementBn: 'মানবিক বিভাগ থেকে কৃতিত্বের সাথে জিপিএ ৫.০০ ও জাতীয় শিক্ষা সপ্তাহে শ্রেষ্ঠ বিতার্কিক নির্বাচিত।',
      currentInstitutionBn: 'নাঙ্গলকোট হাছান মেমোরিয়াল সরকারি কলেজ',
      photoUrl: createAvatarDataUrl('SM', '#0f766e', '#99f6e4')
    },
    {
      id: 'merit-7',
      nameBn: 'মাহমুদুল হাসান রাব্বি',
      nameEn: 'Mahmudul Hasan Rabbi',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৪',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: 'উচ্চতর গণিত ও পদার্থবিজ্ঞানে বিশেষ পারদর্শিতাসহ কুমিল্লা বোর্ড বৃত্তি অর্জন।',
      currentInstitutionBn: 'ফেনী সরকারি কলেজ',
      photoUrl: createAvatarDataUrl('MR', '#7f1d1d', '#fecaca')
    },
    {
      id: 'merit-8',
      nameBn: 'ফারহানা ইয়াসমিন নিশাত',
      nameEn: 'Farhana Yasmin Nishat',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৪',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'ব্যবসায় শিক্ষা বিভাগ',
      achievementBn: 'ব্যবসায় শিক্ষা বিভাগে বিদ্যালয়ের সর্বোচ্চ নম্বরধারী ও সাধারণ মেধাবৃত্তি প্রাপ্ত।',
      currentInstitutionBn: 'কুমিল্লা সরকারি মহিলা কলেজ',
      photoUrl: createAvatarDataUrl('FN', '#4c1d95', '#ddd6fe')
    },
    {
      id: 'merit-9',
      nameBn: 'সুমাইয়া জান্নাত প্রভা',
      nameEn: 'Sumaiya Jannat Prova',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৩',
      gpaBn: 'জিপিএ ৫.০০ (গোল্ডেন)',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: 'সকল বিষয়ে এ+ (গোল্ডেন জিপিএ ৫.০০) ও জেলা পর্যায়ে বিজ্ঞান মেলায় শ্রেষ্ঠ প্রজেক্ট উদ্ভাবক।',
      currentInstitutionBn: 'ঢাকা বিশ্ববিদ্যালয় (অধ্যয়নরত)',
      photoUrl: createAvatarDataUrl('SP', '#065f46', '#a7f3d0')
    },
    {
      id: 'merit-10',
      nameBn: 'মোঃ জুবায়ের হোসেন শান্ত',
      nameEn: 'Md. Jubayer Hossain Shanto',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৩',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: 'কুমিল্লা শিক্ষা বোর্ডে মেধাবৃত্তি অর্জন এবং বর্তমানে প্রকৌশল বিশ্ববিদ্যালয়ে অধ্যয়নরত।',
      currentInstitutionBn: 'চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (চুয়েট)',
      photoUrl: createAvatarDataUrl('JS', '#1d4ed8', '#bfdbfe')
    },
    {
      id: 'merit-11',
      nameBn: 'জান্নাতুল ফেরদৌস ঐশী',
      nameEn: 'Jannatul Ferdous Oishi',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৩',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'মানবিক বিভাগ',
      achievementBn: 'মানবিক বিভাগে বোর্ড বৃত্তি ও বিভাগীয় পর্যায়ে বিতর্ক প্রতিযোগিতায় চ্যাম্পিয়ন।',
      currentInstitutionBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় (অধ্যয়নরত)',
      photoUrl: createAvatarDataUrl('JO', '#6d28d9', '#ede9fe')
    },
    {
      id: 'merit-12',
      nameBn: 'মোঃ মেহেদী হাসান ফাহিম',
      nameEn: 'Md. Mehedi Hasan Fahim',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২২',
      gpaBn: 'জিপিএ ৫.০০ (গোল্ডেন)',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: 'গোল্ডেন জিপিএ ৫.০০ অর্জনকারী কৃতি শিক্ষার্থী ও বর্তমানে সরকারি মেডিকেল কলেজে অধ্যয়নরত।',
      currentInstitutionBn: 'কুমিল্লা মেডিকেল কলেজ',
      photoUrl: createAvatarDataUrl('MF', '#0369a1', '#bae6fd')
    }
  ],

  boardResults: [
    {
      id: 'res-2025',
      yearBn: '২০২৫',
      examNameBn: 'এসএসসি (SSC)',
      totalExaminees: 68,
      passed: 65,
      gpa5Count: 8,
      passRateBn: '৯৫.৫৯%'
    },
    {
      id: 'res-2024',
      yearBn: '২০২৪',
      examNameBn: 'এসএসসি (SSC)',
      totalExaminees: 72,
      passed: 67,
      gpa5Count: 6,
      passRateBn: '৯৩.০৬%'
    },
    {
      id: 'res-2023',
      yearBn: '২০২৩',
      examNameBn: 'এসএসসি (SSC)',
      totalExaminees: 64,
      passed: 59,
      gpa5Count: 5,
      passRateBn: '৯২.১৯%'
    },
    {
      id: 'res-2022',
      yearBn: '২০২২',
      examNameBn: 'এসএসসি (SSC)',
      totalExaminees: 70,
      passed: 66,
      gpa5Count: 7,
      passRateBn: '৯৪.২৯%'
    }
  ],

  citizenCharter: [
    // ক্যাটাগরি ১: ভর্তি ও একাডেমিক কার্যক্রম (০১ - ১৮)
    {
      id: 'cc-01',
      sl: 1,
      category: 'admission_academic',
      serviceNameBn: 'নতুন ভর্তি (ষষ্ঠ শ্রেণি)',
      serviceNameEn: 'New Admission (Class 6)',
      locationBn: 'অফিস কক্ষ / ওয়েব সাইট',
      documentsBn: 'আবেদনকারীর অনলাইন জন্ম নিবন্ধন;\nপিতা, মাতা ও অভিভাবকের এনআইডি;\nপঞ্চম শ্রেণি পাসের প্রত্যয়নপত্র / ছাড়পত্র;\nআবেদনকারীর পাসপোর্ট সাইজ ছবি - ৩ কপি;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'বিদ্যালয়ের ওয়েবসাইটে বা সরাসরি অফিসে এসে নির্ধারিত ভর্তি ফরম পূরণ করে প্রয়োজনীয় কাগজপত্রসহ জমা দিতে হবে।',
      responsibleOfficerBn: 'অফিস কক্ষ / শ্রেণি শিক্ষক',
      requiredTimeBn: 'প্রতি বছর জানুয়ারি-মার্চ (তাৎক্ষণিক)',
      feeBn: 'সরকারি বিধি মোতাবেক'
    },
    {
      id: 'cc-02',
      sl: 2,
      category: 'admission_academic',
      serviceNameBn: 'ভর্তি (ট্রান্সফার ইন) [সপ্তম, অষ্টম, দশম]',
      serviceNameEn: 'Admission (Transfer In) [Class 7, 8, 10]',
      locationBn: 'অফিস কক্ষ / ওয়েব সাইট',
      documentsBn: 'পূর্ববর্তী শ্রেণির রেজিস্ট্রেশন কার্ড / প্রিন্ট আউট;\nবোর্ড কর্তৃক ছাড়পত্র অর্ডার / ভর্তি অনুমতি অর্ডার;\nপূর্বের প্রতিষ্ঠানের ছাড়পত্র ও বিষয়ভিত্তিক নম্বরপত্র;\nশিক্ষার্থীর ছবি, জন্ম নিবন্ধন ও পিতা-মাতার এনআইডি;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'শিক্ষাবোর্ড থেকে ছাড়পত্র / ভর্তি অনুমতি অর্ডার প্রাপ্তির পর বিদ্যালয়ের অফিসে এসে নির্ধারিত ভর্তি ফরম পূরণ করে প্রয়োজনীয় কাগজপত্রসহ জমা দিতে হবে।',
      responsibleOfficerBn: 'শিক্ষাবোর্ড / অফিস কক্ষ',
      requiredTimeBn: 'শিক্ষাবোর্ড কর্তৃক ছাড়পত্র / ভর্তি অনুমতি প্রাপ্তি সাপেক্ষে। (তাৎক্ষণিক)',
      feeBn: 'বোর্ড ও বিদ্যালয় নির্ধারিত'
    },
    {
      id: 'cc-03',
      sl: 3,
      category: 'admission_academic',
      serviceNameBn: 'ভর্তি (ট্রান্সফার ইন) (নবম শ্রেণি)',
      serviceNameEn: 'Admission (Transfer In) (Class 9)',
      locationBn: 'অফিস কক্ষ / ওয়েব সাইট',
      documentsBn: 'অষ্টম শ্রেণির বোর্ড রেজিস্ট্রেশন ও এডমিট কার্ড;\nপঞ্চম শ্রেণি পাসের প্রত্যয়নপত্র / ছাড়পত্র;\nঅষ্টম শ্রেণি পাসের প্রত্যয়নপত্র / ছাড়পত্র;\nআবেদনকারীর পাসপোর্ট সাইজ ছবি - ৩ কপি;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'বিদ্যালয়ের ওয়েবসাইটে বা সরাসরি অফিসে এসে নির্ধারিত ভর্তি ফরম পূরণ করে প্রয়োজনীয় কাগজপত্রসহ জমা দিতে হবে।',
      responsibleOfficerBn: 'অফিস কক্ষ / শ্রেণি শিক্ষক',
      requiredTimeBn: 'বোর্ড রেজিস্ট্রেশন এর পূর্ব পর্যন্ত (জানু-মার্চ)। রেজিস্ট্রেশন হলে ক্রম-২ অনুসরণ করতে হবে।',
      feeBn: 'বোর্ড ও বিদ্যালয় নির্ধারিত'
    },
    {
      id: 'cc-04',
      sl: 4,
      category: 'admission_academic',
      serviceNameBn: 'ছাড়পত্র প্রাপ্তি (সকল শ্রেণি)',
      serviceNameEn: 'Transfer Certificate (All Classes)',
      locationBn: 'অফিস কক্ষ / শিক্ষাবোর্ড / ওয়েবসাইট',
      documentsBn: 'শিক্ষাবোর্ড নির্ধারিত ছাড়পত্রের আবেদন ফরম;\nপূর্ববর্তী শ্রেণির চূড়ান্ত পরীক্ষার ফলাফল / প্রোগ্রেস রিপোর্ট;\nবোর্ড রেজিস্ট্রেশন প্রিন্ট আউট / রেজিস্ট্রেশন কার্ড;\nবিদ্যালয় পরিবর্তনের কারণ উল্লেখসহ আবেদন;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'শিক্ষাবোর্ড এর নির্ধারিত শর্তপূরণ সাপেক্ষে উভয় বিদ্যালয়ের প্রতিষ্ঠান প্রধান সম্মতি / স্বাক্ষর গ্রহণ পূর্বক বোর্ডের নির্ধারিত সময়ের মধ্যে অনলাইনে / সরাসরি জমা দিতে হবে।',
      responsibleOfficerBn: 'শিক্ষাবোর্ড',
      requiredTimeBn: 'শিক্ষাবোর্ড ঘোষিত নির্ধারিত সময়।',
      feeBn: 'বোর্ড নির্ধারিত ফি'
    },
    {
      id: 'cc-05',
      sl: 5,
      category: 'admission_academic',
      serviceNameBn: 'পাবলিক পরীক্ষার সনদপ্রাপ্তি (জেএসসি/এসএসসি)',
      serviceNameEn: 'Public Exam Certificate (JSC/SSC)',
      locationBn: 'অফিস কক্ষ',
      documentsBn: 'পরীক্ষার প্রবেশপত্র ও রেজিস্ট্রেশন কার্ডের ফটোকপি;\nসনদ প্রাপ্তির জন্য শিক্ষার্থী কর্তৃক আবেদনপত্র;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'প্রয়োজনীয় কাগজপত্র দিয়ে প্রধান শিক্ষক বরাবর আবেদন করতে হবে।',
      responsibleOfficerBn: 'শিক্ষাবোর্ড ও বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'বোর্ড থেকে সনদপ্রাপ্তি সাপেক্ষে সর্বোচ্চ ০১ (এক) কর্মদিবস।',
      feeBn: 'বিনা মূল্যে / নির্ধারিত'
    },
    {
      id: 'cc-06',
      sl: 6,
      category: 'admission_academic',
      serviceNameBn: 'প্রত্যয়নপত্র বা প্রশংসাপত্র',
      serviceNameEn: 'Testimonial or Certificate',
      locationBn: 'অফিস কক্ষ',
      documentsBn: 'শিক্ষার্থী আইডি কার্ড;\nপ্রত্যয়নপত্র প্রাপ্তির আবেদন;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'প্রয়োজনীয় কাগজপত্র দিয়ে প্রধান শিক্ষক বরাবর আবেদন করতে হবে।',
      responsibleOfficerBn: 'শিক্ষাবোর্ড ও বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'বোর্ড থেকে সনদপ্রাপ্তি সাপেক্ষে সর্বোচ্চ ০১ (এক) কর্মদিবস।',
      feeBn: 'নির্ধারিত ফি'
    },
    {
      id: 'cc-07',
      sl: 7,
      category: 'admission_academic',
      serviceNameBn: 'বোর্ড রেজিস্ট্রেশন (ষষ্ঠ ও নবম)',
      serviceNameEn: 'Board Registration (Class 6 & 9)',
      locationBn: 'অফিস কক্ষ / শিক্ষাবোর্ড / ওয়েবসাইট',
      documentsBn: 'ইএসআইএফ ফরম / তথ্য এন্ট্রি ফরম;\n৫ম ও ৮ম শ্রেণি পাসের প্রত্যয়ন বা ছাড়পত্র;\nশিক্ষার্থীর অনলাইন জন্ম নিবন্ধন (বাংলা ও ইংরেজি);\nপিতা ও মাতার এনআইডি এবং মোবাইল নম্বর;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'শিক্ষাবোর্ড নির্ধারিত ইএসআইএফ তথ্য এন্ট্রি ফরম পূরণ করে ফি ও অন্যান্য তথ্য সংযুক্ত করে শ্রেণি শিক্ষক / অফিসকক্ষে জমা দিতে হবে।',
      responsibleOfficerBn: 'শিক্ষাবোর্ড / বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'শিক্ষাবোর্ড ঘোষিত নির্ধারিত সময়।',
      feeBn: 'বোর্ড নির্ধারিত ফি'
    },
    {
      id: 'cc-08',
      sl: 8,
      category: 'admission_academic',
      serviceNameBn: 'রেজিস্ট্রেশন সংশোধন (সকল শ্রেণি)',
      serviceNameEn: 'Registration Correction (All Classes)',
      locationBn: 'শিক্ষাবোর্ড ওয়েবসাইট',
      documentsBn: 'সংশোধনের যথার্থতা প্রমাণের কাগজপত্র;\nমাতা-পিতা-অভিভাবকের এনআইডি ও সনদ;\nপরীক্ষার প্রোগ্রেস রিপোর্ট ও প্রত্যয়নপত্র;\nরেজিস্ট্রেশন কার্ড / পূর্বের সংশোধন অর্ডার;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'শিক্ষাবোর্ড এর নির্ধারিত শর্তপূরণ সাপেক্ষে ও ওয়েবসাইটের নির্দেশনায় প্রধান সম্মতি / স্বাক্ষর গ্রহণ পূর্বক বোর্ডের নির্ধারিত সময়ের মধ্যে অনলাইনে / সরাসরি জমা দিতে হবে।',
      responsibleOfficerBn: 'শিক্ষাবোর্ড',
      requiredTimeBn: 'শিক্ষাবোর্ড ঘোষিত নির্ধারিত সময়।',
      feeBn: 'বোর্ড নির্ধারিত ফি'
    },
    {
      id: 'cc-09',
      sl: 9,
      category: 'admission_academic',
      serviceNameBn: 'পাবলিক পরীক্ষার ফরম পূরণ (জেএসসি/এসএসসি)',
      serviceNameEn: 'Public Exam Form Fill-up (JSC/SSC)',
      locationBn: 'অফিস কক্ষ / শিক্ষাবোর্ড / ওয়েবসাইট',
      documentsBn: 'মডেল টেস্ট / নির্বাচনী পরীক্ষার প্রোগ্রেস রিপোর্ট;\nঅষ্টম / নবম শ্রেণির রেজিস্ট্রেশন কার্ড;\nবোর্ড নির্ধারিত ফি;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'মডেল টেস্ট বা নির্বাচনী পরীক্ষায় উত্তীর্ণ হওয়া সাপেক্ষে বোর্ড নির্ধারিত ফি জমা দিয়ে আবেদন করতে হবে।',
      responsibleOfficerBn: 'শিক্ষাবোর্ড / বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'শিক্ষাবোর্ড ঘোষিত নির্ধারিত সময়।',
      feeBn: 'বোর্ড নির্ধারিত ফি'
    },
    {
      id: 'cc-10',
      sl: 10,
      category: 'admission_academic',
      serviceNameBn: 'উপবৃত্তি আবেদন (ষষ্ঠ শ্রেণি) (বিশেষ ক্ষেত্রে নবম শ্রেণি)',
      serviceNameEn: 'Stipend Application (Class 6 & Special Class 9)',
      locationBn: 'অফিস কক্ষ / উপবৃত্তি কর্মকর্তা কর্তৃপক্ষ',
      documentsBn: 'শিক্ষার্থীর অনলাইন জন্ম নিবন্ধন (বাংলা ও ইংরেজি);\nপিতা, মাতা ও অভিভাবকের এনআইডি কার্ড;\nঅভিভাবকের নামে নিবন্ধিত ব্যাংক একাউন্ট বা মোবাইল ব্যাংকিং হিসাব নম্বর।',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'সমন্বিত উপবৃত্তি কর্মসূচীর নির্ধারিত সিলেকশন ক্রাইটেরিয়া পূরণ সাপেক্ষে আবেদন ফরম পূরণ করে বিদ্যালয়ের অফিসকক্ষে জমা দিতে হবে।',
      responsibleOfficerBn: 'বিদ্যালয় ও সমন্বিত উপবৃত্তি কর্তৃপক্ষ',
      requiredTimeBn: 'কর্তৃপক্ষের নির্ধারিত সময়।',
      feeBn: 'বিনা মূল্যে'
    },
    {
      id: 'cc-11',
      sl: 11,
      category: 'admission_academic',
      serviceNameBn: 'বৃত্তি (রাজস্ব) পঞ্চম, অষ্টম (জুনিয়র)',
      serviceNameEn: 'Revenue Scholarship (Primary & Junior)',
      locationBn: 'মাউশি / কর্মসূচী কর্তৃপক্ষ / অফিস কক্ষ',
      documentsBn: 'বৃত্তি প্রাপ্তির ফলাফল / অর্ডার / গেজেট;\nশিক্ষার্থীর অনলাইন জন্ম নিবন্ধন (বাংলা ও ইংরেজি);\nপিতা, মাতা ও অভিভাবকের এনআইডি কার্ড;\nঅভিভাবকের নামে নিবন্ধিত ব্যাংক একাউন্ট বা মোবাইল ব্যাংকিং হিসাব নম্বর।',
      recipientBn: 'রাজস্ব বৃত্তিপ্রাপ্ত শিক্ষার্থী',
      processBn: 'পঞ্চম (প্রাথমিক), অষ্টম (জুনিয়র) বৃত্তি প্রাপ্তির অর্ডার ও প্রয়োজনীয় কাগজপত্রসহ তথ্য ফরম জমা দিতে হবে।',
      responsibleOfficerBn: 'মাউশি, বিদ্যালয় কর্তৃপক্ষ ও উপবৃত্তি কর্মসূচী।',
      requiredTimeBn: 'কর্তৃপক্ষের নির্ধারিত সময়।',
      feeBn: 'বিনা মূল্যে'
    },
    {
      id: 'cc-12',
      sl: 12,
      category: 'admission_academic',
      serviceNameBn: 'বিনাবেতন / অর্ধবেতন / দরিদ্র তহবিল সহায়তা',
      serviceNameEn: 'Free / Half-Free / Poor Fund Assistance',
      locationBn: 'অফিস কক্ষ / বিদ্যালয় ওয়েবসাইট',
      documentsBn: 'নির্ধারিত ফরম / সাদা কাগজে আবেদন;\nচেয়ারম্যান / ওয়ার্ড মেম্বার এর প্রত্যয়নপত্র;\nভর্তি ও অন্যান্য ফি আদায়ের রশিদ;',
      recipientBn: 'শিক্ষার্থী',
      processBn: 'শিক্ষা প্রতিষ্ঠান কর্তৃক নির্ধারিত ফরমে অনলাইন বা সরাসরি আবেদন জমা দিতে হবে।',
      responsibleOfficerBn: 'অফিস / শ্রেণি শিক্ষক / কর্তৃপক্ষ।',
      requiredTimeBn: 'প্রতি শিক্ষাবর্ষের এপ্রিল মাসের মধ্যে। (২-৩ কর্মদিবস)',
      feeBn: 'বিনা মূল্যে'
    },
    {
      id: 'cc-13',
      sl: 13,
      category: 'admission_academic',
      serviceNameBn: 'স্কুল পরীক্ষা (সকল শ্রেণি) অর্ধ-বার্ষিক/বার্ষিক/নির্বাচনী',
      serviceNameEn: 'School Examinations (Half-Yearly/Annual/Test)',
      locationBn: 'নির্ধারিত শ্রেণিকক্ষ / হল রুম',
      documentsBn: 'পরীক্ষা ও টিউশন ফি পরিশোধের রশিদ / প্রবেশপত্র;',
      recipientBn: 'শিক্ষার্থী',
      processBn: 'একাডেমিক ক্যালেন্ডার অনুযায়ী নির্দিষ্ট দিনে পরীক্ষায় অংশগ্রহণ করবেন।',
      responsibleOfficerBn: 'শ্রেণি শিক্ষক / বিদ্যালয় কর্তৃপক্ষ।',
      requiredTimeBn: 'একাডেমিক ক্যালেন্ডার অনুযায়ী নির্দিষ্ট দিন।',
      feeBn: 'নির্ধারিত পরীক্ষার ফি'
    },
    {
      id: 'cc-14',
      sl: 14,
      category: 'admission_academic',
      serviceNameBn: 'স্কুল পরীক্ষা ফলাফল অর্ধ-বার্ষিক/বার্ষিক/নির্বাচনী',
      serviceNameEn: 'School Examination Results',
      locationBn: 'বিদ্যালয় ওয়েবসাইট / নোটিশ বোর্ড',
      documentsBn: 'পরীক্ষা ও টিউশন ফি পরিশোধের রশিদ / প্রবেশপত্র;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'একাডেমিক ক্যালেন্ডার অনুযায়ী নির্দিষ্ট দিনে বিদ্যালয় কর্তৃক ফলাফল প্রকাশ করা হবে।',
      responsibleOfficerBn: 'শ্রেণি শিক্ষক / বিদ্যালয় কর্তৃপক্ষ।',
      requiredTimeBn: 'একাডেমিক ক্যালেন্ডার অনুযায়ী নির্দিষ্ট দিন।',
      feeBn: 'বিনা মূল্যে'
    },
    {
      id: 'cc-15',
      sl: 15,
      category: 'admission_academic',
      serviceNameBn: 'লাইব্রেরী সুবিধা (সদস্য, বই গ্রহণ ও জমা)',
      serviceNameEn: 'Library Facilities (Membership, Book Issue & Return)',
      locationBn: 'বিদ্যালয়ে লাইব্রেরী কক্ষ',
      documentsBn: 'লাইব্রেরী সদস্য হওয়া আবেদন ফরম;\nলাইব্রেরী কার্ড;',
      recipientBn: 'শিক্ষার্থী',
      processBn: 'নির্ধারিত ফি জমা দিয়ে লাইব্রেরী সদস্য হতে হবে এবং নিয়মিত লাইব্রেরী থেকে প্রয়োজনীয় সুবিধা গ্রহণ করা যাবে।',
      responsibleOfficerBn: 'গ্রন্থাগার সহকারী শিক্ষক।',
      requiredTimeBn: 'সপ্তাহে যেকোন দিন।',
      feeBn: 'নির্ধারিত ফি'
    },
    {
      id: 'cc-16',
      sl: 16,
      category: 'admission_academic',
      serviceNameBn: 'ল্যাব সুবিধা (কম্পিউটার / বিজ্ঞান)',
      serviceNameEn: 'Lab Facilities (Computer / Science)',
      locationBn: 'কম্পিউটার ল্যাব / বিজ্ঞান ল্যাব কক্ষ',
      documentsBn: 'ল্যাব / ক্লাব সদস্য হওয়া আবেদন ফরম;\nমেম্বারশীপ কার্ড;',
      recipientBn: 'শিক্ষার্থী',
      processBn: 'নির্ধারিত ফি জমা দিয়ে সদস্য হতে হবে এবং নির্ধারিত ল্যাব থেকে প্রয়োজনীয় সুবিধা গ্রহণ করা যাবে।',
      responsibleOfficerBn: 'কম্পিউটার শিক্ষক / বিজ্ঞান শিক্ষক / সংশ্লিষ্ট ল্যাব সহকারী।',
      requiredTimeBn: 'সপ্তাহে যেকোন দিন।',
      feeBn: 'নির্ধারিত ফি'
    },
    {
      id: 'cc-17',
      sl: 17,
      category: 'admission_academic',
      serviceNameBn: 'টিউশন ফি / যাবতীয় ফি পরিশোধ',
      serviceNameEn: 'Tuition Fee / All Fee Payment',
      locationBn: 'হিসাব রক্ষণ কক্ষ / শ্রেণি শিক্ষক',
      documentsBn: 'স্টুডেন্ট ইনফো ফরম / আইডি কার্ড;\nপূর্ববর্তী ফি পরিশোধের রশিদ;',
      recipientBn: 'শিক্ষার্থী ও অভিভাবক',
      processBn: 'প্রতিমাসের নির্ধারিত সময়ের মধ্যে হিসাব রক্ষণ কক্ষ বা শ্রেণি শিক্ষকের নিকট ফি জমা দিয়ে রশিদ গ্রহণ করবে।',
      responsibleOfficerBn: 'শ্রেণি শিক্ষক / হিসাব সহকারী',
      requiredTimeBn: 'কর্মদিবসের যেকোন দিন।',
      feeBn: 'নির্ধারিত ফি'
    },
    {
      id: 'cc-18',
      sl: 18,
      category: 'admission_academic',
      serviceNameBn: 'বই উৎসব (বিনামূল্যে পাঠ্যবই)',
      serviceNameEn: 'Book Festival (Free Textbooks)',
      locationBn: 'গ্রন্থাগার / মিলনায়তন',
      documentsBn: 'ভর্তি রশিদ / সেশন ফি রশিদ;\nবই প্রাপ্তির টোকেন;',
      recipientBn: 'শিক্ষার্থী',
      processBn: 'এনসিটিবি কর্তৃক বই প্রাপ্তি সাপেক্ষে শিক্ষাবর্ষের প্রথম দিন সকল শ্রেণির পাঠ্য বই বিতরণ করা হবে।',
      responsibleOfficerBn: 'গ্রন্থাগার শিক্ষক / শ্রেণি শিক্ষক',
      requiredTimeBn: 'তাৎক্ষণিক',
      feeBn: 'বিনামূল্যে'
    },

    // ক্যাটাগরি ২: মানব সম্পদ ব্যবস্থাপনা (১৯ - ২১)
    {
      id: 'cc-19',
      sl: 19,
      category: 'hr_management',
      serviceNameBn: 'শিক্ষক-কর্মচারী নিয়োগ',
      serviceNameEn: 'Teacher & Staff Recruitment',
      locationBn: 'বিদ্যালয় কর্তৃপক্ষ / এনটিআরসিএ',
      documentsBn: 'নিয়োগ প্রাপ্তির জন্য জীবনবৃত্তান্তসহ আবেদন ফরম।\nজাতীয় পরিচয়পত্র ও জন্ম নিবন্ধন;\nআবেদনকারীর পাসপোর্ট সাইজ ছবি - ৪ কপি;\nশিক্ষাগত যোগ্যতা সনদ;\nপেশাগত যোগ্যতা সনদ;\nএনটিআরসিএ সনদ ও সুপারিশপত্র;',
      recipientBn: 'কাঙ্খিত যোগ্যতা সম্পন্ন বাংলাদেশী নাগরিক',
      processBn: 'নিয়োগ বিজ্ঞপ্তি / পদ বিজ্ঞপ্তির আলোকে প্রয়োজনীয় কাগজপত্র দিয়ে প্রধান শিক্ষক / নির্ধারিত কর্তৃপক্ষের বরাবর আবেদন করতে হবে।',
      responsibleOfficerBn: 'প্রতিষ্ঠান প্রধান / সভাপতি / সংশ্লিষ্ট কর্তৃপক্ষ',
      requiredTimeBn: 'নির্ধারিত সময়',
      feeBn: 'বিধি মোতাবেক'
    },
    {
      id: 'cc-20',
      sl: 20,
      category: 'hr_management',
      serviceNameBn: 'এমপিওভুক্তি',
      serviceNameEn: 'MPO Enlistment',
      locationBn: 'মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর',
      documentsBn: 'নিয়োগ সংক্রান্ত সকল কাগজপত্র;\nকর্তৃপক্ষের নির্ধারিত বিভিন্ন ফরম;',
      recipientBn: 'বৈধভাবে নিয়োগপ্রাপ্ত শিক্ষক-কর্মচারী',
      processBn: 'নিয়োগপ্রাপ্তির ০৭ (সাত) দিনের মধ্যে প্রধান শিক্ষকের সহায়তায় এমপিও প্রাপ্তির আবেদন করতে হবে।',
      responsibleOfficerBn: 'মাউশি কর্তৃপক্ষ / প্রধান শিক্ষক',
      requiredTimeBn: 'কর্তৃপক্ষের নির্ধারিত সময় (১ থেকে ৩ মাস)',
      feeBn: 'বিনা মূল্যে'
    },
    {
      id: 'cc-21',
      sl: 21,
      category: 'hr_management',
      serviceNameBn: 'নৈমিত্তিক ছুটি / অর্জিত ছুটি / অন্যান্য ছুটি',
      serviceNameEn: 'Casual Leave / Earned Leave / Other Leaves',
      locationBn: 'সভাপতি / প্রধান শিক্ষক এর কক্ষ',
      documentsBn: 'কাঙ্খিত ছুটির নির্ধারিত ফরম / আবেদন;\nছুটি ভোগ করার রিপোর্ট;',
      recipientBn: 'শিক্ষক-কর্মচারী',
      processBn: 'সভাপতি / প্রধান শিক্ষক বরাবর ছুটির প্রয়োজনীয়তা উল্লেখ করে আবেদন করতে হবে।',
      responsibleOfficerBn: 'সভাপতি / প্রধান শিক্ষক',
      requiredTimeBn: 'কর্মদিবসের যেকোন দিন (১ দিন)',
      feeBn: 'বিনা মূল্যে'
    },

    // ক্যাটাগরি ৩: ম্যানেজিং কমিটি সংক্রান্ত (২২ - ২৬)
    {
      id: 'cc-22',
      sl: 22,
      category: 'managing_committee',
      serviceNameBn: 'ভোটার তালিকা প্রণয়ন',
      serviceNameEn: 'Voter List Preparation',
      locationBn: 'সভাপতি / প্রধান শিক্ষক এর কক্ষ',
      documentsBn: 'সংশ্লিষ্ট শিক্ষাবর্ষে অধ্যায়নরত শিক্ষার্থীদের তথ্য;\nম্যানেজিং কমিটি গঠন নীতিমালা / প্রবিধানমালা;',
      recipientBn: 'অভিভাবক',
      processBn: 'প্রধান শিক্ষক নির্ধারিত সময়ের মধ্যে শ্রেণিভিত্তিক শিক্ষার্থীদের অভিভাবকদের ভোটার তালিকা প্রণয়ন করবেন।',
      responsibleOfficerBn: 'সভাপতি / প্রধান শিক্ষক',
      requiredTimeBn: 'বোর্ড নির্ধারিত সময়ে',
      feeBn: 'বিনা মূল্যে'
    },
    {
      id: 'cc-23',
      sl: 23,
      category: 'managing_committee',
      serviceNameBn: 'দাতা সদস্য ভোটার',
      serviceNameEn: 'Donor Member Voter Enlistment',
      locationBn: 'সভাপতি / প্রধান শিক্ষক এর কক্ষ',
      documentsBn: 'প্রবিধানমালা অনুযায়ী নির্ধারিত মেয়াদে দাতা সদস্য ভোটার হওয়ার নির্ধারিত ফি জমার রশিদ;',
      recipientBn: 'বৈধ বাংলাদেশী নাগরিক',
      processBn: 'দাতা সদস্য ভোটার হওয়ার বিজ্ঞপ্তি প্রকাশের ১৫ দিনের মধ্যে ফি জমা দিয়ে আবেদন করতে হবে।',
      responsibleOfficerBn: 'সভাপতি / প্রধান শিক্ষক',
      requiredTimeBn: 'বোর্ড নির্ধারিত সময়ে',
      feeBn: 'প্রবিধানমালা অনুযায়ী'
    },
    {
      id: 'cc-24',
      sl: 24,
      category: 'managing_committee',
      serviceNameBn: 'ম্যানেজিং কমিটি নির্বাচন',
      serviceNameEn: 'Managing Committee Election',
      locationBn: 'বিদ্যালয় মিলনায়তন / ভোট কক্ষ',
      documentsBn: 'বিভিন্ন ক্যাটাগরির ভোটার তালিকা, ব্যালট বক্স, ব্যালট পেপার, ফলাফল শিট ও অন্যান্য',
      recipientBn: 'বিভিন্ন ক্যাটাগরির ভোটার ও প্রার্থীগণ',
      processBn: 'তফসিল অনুযায়ী নির্ধারিত দিনে সকল ক্যাটাগরির নির্বাচন অনুষ্ঠিত হবে এবং ফলাফল ঘোষণা করা হবে।',
      responsibleOfficerBn: 'বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'বোর্ড নির্ধারিত সময়ে',
      feeBn: 'বিধি মোতাবেক'
    },
    {
      id: 'cc-25',
      sl: 25,
      category: 'managing_committee',
      serviceNameBn: 'সভাপতি মনোনয়ন',
      serviceNameEn: 'President Nomination',
      locationBn: 'বিদ্যালয়ের সভাকক্ষ',
      documentsBn: 'সভাপতি হিসেবে আগ্রহপত্র ফরম;\nজাতীয় পরিচয়পত্র, ছবি ও অন্যান্য;',
      recipientBn: 'বৈধ বাংলাদেশী নাগরিক',
      processBn: 'তফসিল অনুযায়ী নির্ধারিত দিনে নির্বাচিত সদস্যগণের অংশগ্রহণ সাপেক্ষে সভাপতি নির্বাচন অনুষ্ঠিত হবে।',
      responsibleOfficerBn: 'বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'বোর্ড নির্ধারিত সময়ে',
      feeBn: 'প্রযোজ্য নয়'
    },
    {
      id: 'cc-26',
      sl: 26,
      category: 'managing_committee',
      serviceNameBn: 'শিক্ষানুরাগী / কোঅপ্ট সদস্য',
      serviceNameEn: 'Education Enthusiast / Co-opt Member',
      locationBn: 'বিদ্যালয়ের সভাকক্ষ',
      documentsBn: 'শিক্ষানুরাগী / কোঅপ্ট সদস্য হওয়ার আবেদন;\nজাতীয় পরিচয়পত্র, ছবি ও অন্যান্য;',
      recipientBn: 'বৈধ বাংলাদেশী নাগরিক',
      processBn: 'অনুমোদিত ম্যানেজিং কমিটির প্রথম সভায় কোঅপ্ট সদস্য মনোনয়ন করা হবে।',
      responsibleOfficerBn: 'বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'প্রথম সভায়',
      feeBn: 'প্রযোজ্য নয়'
    },

    // ক্যাটাগরি ৪: অন্যান্য (২৭)
    {
      id: 'cc-27',
      sl: 27,
      category: 'others',
      serviceNameBn: 'তথ্য প্রাপ্তি',
      serviceNameEn: 'Right to Information (RTI)',
      locationBn: 'প্রধান শিক্ষকের কক্ষ / প্রশাসনিক কক্ষ',
      documentsBn: 'তথ্য ও সেবা প্রাপ্তির আবেদন,\nপ্রয়োজনীয় তথ্যাদি;',
      recipientBn: 'বৈধ বাংলাদেশী নাগরিক',
      processBn: 'বিদ্যালয়ের অফিসে এসে তথ্য প্রাপ্তির আবেদন করতে হবে।',
      responsibleOfficerBn: 'বিদ্যালয় কর্তৃপক্ষ',
      requiredTimeBn: 'অফিস সময়',
      feeBn: 'বিধি অনুযায়ী'
    }
  ],

  charterConfig: {
    topSubtitleBn: 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার ও মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড অনুমোদিত',
    topSubtitleEn: 'Approved by Govt. of Bangladesh & Board of Intermediate and Secondary Education',
    badgeTitleBn: 'সিটিজেন চার্টার (সেবা প্রদান প্রতিশ্রুতি)',
    badgeTitleEn: 'CITIZEN CHARTER',
    pdfUrl: '/assets/aistudio/High_School_Citizen_Charter_6.5_x3__05c34a79.pdf',
    pdfButtonLabelBn: 'মূল পিডিএফ (PDF)',
    showPdfButton: true,
    categoryTitles: {
      admission_academic: 'ভর্তি ও একাডেমিক কার্যক্রম',
      hr_management: 'মানব সম্পদ ব্যবস্থাপনা',
      managing_committee: 'ম্যানেজিং কমিটি সংক্রান্ত',
      others: 'অন্যান্য'
    },
    grsTitleBn: 'অভিযোগ প্রতিকার ব্যবস্থা (GRS) ও তথ্য অধিকার (RTI) সেল',
    grsDescriptionBn:
      'সিটিজেন চার্টারে বর্ণিত যেকোনো সেবা নির্ধারিত সময়ে না পেলে বা কোনো অভিযোগ থাকলে সরাসরি প্রধান শিক্ষক অথবা অভিযোগ নিষ্পত্তি কর্মকর্তার সাথে যোগাযোগ করুন।',
    grsButtonTextBn: 'অভিযোগ বা তথ্য আবেদন',
    showGrsBox: true
  },

  seo: {
    metaTitle: 'চৌকুড়ী উচ্চ বিদ্যালয় | CHOWKURI HIGH SCHOOL - নাঙ্গলকোট, কুমিল্লা',
    metaDescription:
      'চৌকুড়ী উচ্চ বিদ্যালয়, নাঙ্গলকোট, কুমিল্লা। ১৯৯৩ সালে প্রতিষ্ঠিত এমপিওভুক্ত মাধ্যমিক বিদ্যালয়। ৩২১ জন শিক্ষার্থী, ১৫ জন শিক্ষক ও সমৃদ্ধ ডিজিটাল ক্যাম্পাস।',
    keywords:
      'চৌকুড়ী উচ্চ বিদ্যালয়, Chowkuri High School, Nangalkot, Cumilla, Gunabati, Dhalua, BANBEIS, শিক্ষা প্রতিষ্ঠান, কুমিল্লা বোর্ড',
    ogImage: defaultSchoolLogoSvg,
    canonicalUrl: 'https://chowkurihs.edu.bd',
    enableSchema: true
  },

  sections: [
    {
      id: 'ticker',
      nameBn: 'জরুরি নোটিশ স্ক্রলার',
      nameEn: 'Notice Ticker',
      visible: true,
      order: 1,
      bgStyle: 'white',
      badgeBn: 'জরুরি নোটিশ',
      ctaTextBn: 'সকল নোটিশ'
    },
    {
      id: 'hero',
      nameBn: 'হিরো সেকশন ও নোটিশ বোর্ড',
      nameEn: 'Hero Section & Notice Board',
      visible: true,
      order: 2,
      bgStyle: 'slate',
      titleBn: 'নোটিশ বোর্ড',
      subtitleBn: 'সর্বশেষ বিজ্ঞপ্তি সবার উপরে',
      ctaTextBn: 'সকল নোটিশ'
    },
    {
      id: 'stats',
      nameBn: 'এক নজরে প্রতিষ্ঠান (ব্যানবেইস তথ্য)',
      nameEn: 'School Facts & BANBEIS Stats',
      visible: true,
      order: 3,
      bgStyle: 'white',
      badgeBn: 'ব্যানবেইস ভেরিফাইড পরিসংখ্যান',
      titleBn: ''
    },
    {
      id: 'messages',
      nameBn: 'সভাপতি ও প্রতিষ্ঠান প্রধানের বাণী',
      nameEn: 'Chairman & Headmaster Messages',
      visible: true,
      order: 4,
      bgStyle: 'white',
      titleBn: 'সভাপতির বাণী',
      secondaryTitleBn: 'প্রতিষ্ঠান প্রধানের বাণী',
      ctaTextBn: 'বিস্তারিত পড়ুন'
    },
    {
      id: 'recent_activities',
      nameBn: 'সাম্প্রতিক কার্যক্রম স্লাইডার',
      nameEn: 'Recent Activities Photo Slider',
      visible: true,
      order: 5,
      bgStyle: 'slate',
      titleBn: 'সাম্প্রতিক কার্যক্রম'
    },
    {
      id: 'social_media',
      nameBn: 'সোশ্যাল মিডিয়া ও ফেসবুক ফিড',
      nameEn: 'Social Media Activity Cards',
      visible: true,
      order: 6,
      bgStyle: 'white',
      badgeBn: 'অফিশিয়াল ফেসবুক পেজ ও লাইভ পোস্ট ফিড',
      titleBn: 'সামাজিক যোগাযোগ মাধ্যমে আমাদের কার্যক্রম',
      subtitleBn: 'অফিশিয়াল পেজের লাইভ পোস্ট, সর্বশেষ নোটিশ ও কার্যক্রম সরাসরি ফেসবুক স্টাইলে দেখুন',
      ctaTextBn: 'অফিশিয়াল পেইজ'
    },
    {
      id: 'service_boxes',
      nameBn: 'ডিজিটাল ই-সেবা ও জরুরি হটলাইন',
      nameEn: 'Smart Portal Service Boxes',
      visible: true,
      order: 7,
      bgStyle: 'slate',
      badgeBn: 'ডিজিটাল ই-সেবা ও তথ্য বাতায়ন',
      titleBn: 'প্রাতিষ্ঠানিক সকল সেবা ও তথ্য বাতায়ন',
      secondaryTitleBn: 'জরুরি সেবা নম্বরসমূহ',
      secondaryBadgeBn: 'জাতীয় হেল্পলাইন ও সরকারি জরুরি সেবা',
      ctaTextBn: 'এক নজরে সব নম্বর'
    },
    {
      id: 'about_summary',
      nameBn: 'প্রতিষ্ঠান পরিচিতি ও মৌলিক তথ্য',
      nameEn: 'About & Land Overview',
      visible: true,
      order: 8,
      bgStyle: 'white',
      badgeBn: 'গৌরবময় শিক্ষা ও ঐতিহ্য',
      titleBn: 'পরিচিতি ও সংক্ষিপ্ত ইতিহাস',
      ctaTextBn: 'বিস্তারিত ইতিহাস ও লক্ষ্য পড়ুন',
      secondaryTitleBn: 'প্রাতিষ্ঠানিক মৌলিক তথ্য',
      secondaryBadgeBn: 'ব্যানবেইস ও শিক্ষা বোর্ড অনুযায়ী নিবন্ধিত'
    },
    {
      id: 'online_school',
      nameBn: 'অনলাইন স্কুল ও শিক্ষক বাতায়ন',
      nameEn: 'Online School & Batayon Hub',
      visible: true,
      order: 9,
      bgStyle: 'tinted',
      badgeBn: 'স্মার্ট ক্লাসরুম ও ই-লার্নিং প্ল্যাটফর্ম',
      titleBn: 'অনলাইন স্কুল ও শিক্ষক বাতায়ন হাব',
      subtitleBn: 'আমাদের অভিজ্ঞ শিক্ষকদের ধারণকৃত ভিডিও ক্লাস এবং জাতীয় শিক্ষক বাতায়নের মাল্টিমিডিয়া প্রেজেন্টেশন এক ক্লিকেই।',
      ctaTextBn: 'সকল ক্লাস ও রিসোর্স'
    },
    {
      id: 'teachers_carousel',
      nameBn: 'অভিজ্ঞ শিক্ষকমণ্ডলী ক্যারোসেল',
      nameEn: 'Teachers & Staff Auto-Scroll Cards',
      visible: true,
      order: 10,
      bgStyle: 'slate',
      badgeBn: 'শ্রদ্ধেয় শিক্ষকমণ্ডলী',
      titleBn: 'আমাদের অভিজ্ঞ শিক্ষকমণ্ডলী',
      ctaTextBn: 'সকল শিক্ষক ও কর্মচারী'
    },
    {
      id: 'meritorious_calendar',
      nameBn: 'গৌরবোজ্জ্বল কৃতি শিক্ষার্থীবৃন্দ',
      nameEn: 'Meritorious Students Honor Wall',
      visible: true,
      order: 11,
      bgStyle: 'white',
      badgeBn: 'একাডেমিক সাফল্য ও মেধার স্বীকৃতি',
      titleBn: 'আমাদের গৌরবোজ্জ্বল কৃতি শিক্ষার্থীবৃন্দ',
      subtitleBn: '',
      ctaTextBn: 'সকল কৃতিদের তালিকা দেখুন'
    },
    {
      id: 'students_summary',
      nameBn: 'শ্রেণিভিত্তিক শিক্ষার্থী ও আসন',
      nameEn: 'Students & Academic Highlights',
      visible: true,
      order: 12,
      bgStyle: 'slate',
      badgeBn: 'ব্যানবেইস শিক্ষার্থী পরিসংখ্যান',
      titleBn: 'শ্রেণিভিত্তিক শিক্ষার্থী ও আসন',
      ctaTextBn: 'পূর্ণাঙ্গ পরিসংখ্যান'
    },
    {
      id: 'gallery_summary',
      nameBn: 'ভৌত অবকাঠামো ও ফটো গ্যালারি',
      nameEn: 'Facilities & Photo Gallery Preview',
      visible: true,
      order: 13,
      bgStyle: 'white',
      badgeBn: 'ক্যাম্পাস ও ল্যাব সুবিধা',
      titleBn: 'ভৌত অবকাঠামো ও একাডেমিক সুবিধাদি',
      subtitleBn: 'যেকোনো সুবিধায় ক্লিক করে বিস্তারিত চিত্র ও তথ্য দেখুন',
      ctaTextBn: 'সকল অবকাঠামো বিস্তারিত',
      secondaryBadgeBn: 'ক্যাম্পাস স্থিরচিত্র · বেন্টো গ্যালারি',
      secondaryTitleBn: 'ফটো ও ইভেন্ট গ্যালারি'
    }
  ],

  menuItems: [
    { id: 'home', route: '/', labelBn: 'প্রচ্ছদ', labelEn: 'Home', iconName: 'Home', parentGroup: 'none', visible: true, order: 1 },
    { id: 'about', route: '/about/', labelBn: 'পরিচিতি ও ইতিহাস', labelEn: 'About Us', iconName: 'Landmark', parentGroup: 'about', parentGroupLabelBn: 'প্রতিষ্ঠান পরিচিতি', folderId: 'folder-about', visible: true, order: 2 },
    { id: 'teachers', route: '/teachers/', labelBn: 'শিক্ষক ও কর্মচারী', labelEn: 'Teachers & Staff', iconName: 'GraduationCap', parentGroup: 'none', visible: true, order: 3 },
    { id: 'committee', route: '/committee/', labelBn: 'পরিচালনা পর্ষদ', labelEn: 'Managing Committee', iconName: 'Users2', parentGroup: 'about', parentGroupLabelBn: 'প্রতিষ্ঠান পরিচিতি', folderId: 'folder-about', visible: true, order: 4 },
    { id: 'former_committee', route: '/former-committee/', labelBn: 'সাবেক পরিচালনা পর্ষদ', labelEn: 'Former Committee', iconName: 'History', parentGroup: 'about', parentGroupLabelBn: 'প্রতিষ্ঠান পরিচিতি', folderId: 'folder-about', visible: true, order: 5 },
    { id: 'academics', route: '/academics/', labelBn: 'একাডেমিক', labelEn: 'Academic', iconName: 'BookOpen', parentGroup: 'none', visible: true, order: 6 },
    { id: 'acad_overview', route: '/academic/overview/', labelBn: 'একাডেমিক পরিচিতি', labelEn: 'Academic Overview', iconName: 'Compass', parentId: 'academics', parentGroup: 'none', visible: true, order: 7 },
    { id: 'acad_classes', route: '/academic/classes/', labelBn: 'শ্রেণি ও বিভাগ', labelEn: 'Classes & Departments', iconName: 'Layers', parentId: 'academics', parentGroup: 'none', visible: true, order: 8 },
    { id: 'acad_curriculum', route: '/academic/curriculum/', labelBn: 'বিষয় ও শিক্ষাক্রম', labelEn: 'Subjects & Curriculum', iconName: 'BookOpen', parentId: 'academics', parentGroup: 'none', visible: true, order: 9 },
    { id: 'acad_syllabus', route: '/academic/syllabus/', labelBn: 'সিলেবাস', labelEn: 'Syllabus', iconName: 'FileText', parentId: 'academics', parentGroup: 'none', visible: true, order: 10 },
    { id: 'acad_routine', route: '/academic/routine/', labelBn: 'ক্লাস রুটিন', labelEn: 'Class Routine', iconName: 'Clock', parentId: 'academics', parentGroup: 'none', visible: true, order: 11 },
    { id: 'acad_exam_routine', route: '/academic/exam-routine/', labelBn: 'পরীক্ষার সময়সূচি', labelEn: 'Exam Routine', iconName: 'CalendarCheck', parentId: 'academics', parentGroup: 'none', visible: true, order: 12 },
    { id: 'acad_calendar', route: '/academic/calendar/', labelBn: 'একাডেমিক ক্যালেন্ডার', labelEn: 'Academic Calendar', iconName: 'CalendarDays', parentId: 'academics', parentGroup: 'none', visible: true, order: 13 },
    { id: 'acad_assessment', route: '/academic/assessment/', labelBn: 'পরীক্ষা ও মূল্যায়ন', labelEn: 'Assessment', iconName: 'ClipboardCheck', parentId: 'academics', parentGroup: 'none', visible: true, order: 14 },
    { id: 'acad_results', route: '/academic/results/', labelBn: 'পরীক্ষার ফলাফল', labelEn: 'Results', iconName: 'Award', parentId: 'academics', parentGroup: 'none', visible: true, order: 15 },
    { id: 'acad_resources', route: '/academic/resources/', labelBn: 'পাঠ্যপুস্তক ও শিক্ষা উপকরণ', labelEn: 'Learning Resources', iconName: 'Library', parentId: 'academics', parentGroup: 'none', visible: true, order: 16 },
    { id: 'acad_policies', route: '/academic/policies/', labelBn: 'একাডেমিক নীতিমালা', labelEn: 'Academic Policies', iconName: 'ShieldCheck', parentId: 'academics', parentGroup: 'none', visible: true, order: 17 },
    { id: 'acad_documents', route: '/academic/documents/', labelBn: 'একাডেমিক ডকুমেন্ট', labelEn: 'Downloads & Documents', iconName: 'FolderDown', parentId: 'academics', parentGroup: 'none', visible: true, order: 18 },
    { id: 'admission', route: '/admission/', labelBn: 'ভর্তি তথ্য', labelEn: 'Admission', iconName: 'ClipboardEdit', parentGroup: 'none', visible: true, order: 19 },
    { id: 'fees', route: '/fees/', labelBn: 'ফি ও বেতন', labelEn: 'Tuition & Fees', iconName: 'CreditCard', parentGroup: 'none', visible: true, order: 20 },
    { id: 'online_school', route: '/online-school/', labelBn: 'অনলাইন স্কুল', labelEn: 'Online School', iconName: 'Laptop', parentGroup: 'none', visible: true, order: 21 },
    { id: 'notices', route: '/notices/', labelBn: 'নোটিশ বোর্ড', labelEn: 'Notice Board', iconName: 'Bell', parentGroup: 'none', visible: true, order: 22 },
    { id: 'meritorious', route: '/meritorious/', labelBn: 'কৃতি শিক্ষার্থী', labelEn: 'Meritorious Students', iconName: 'Award', parentGroup: 'none', visible: true, order: 23 },
    { id: 'students', route: '/students/', labelBn: 'শিক্ষার্থী তথ্য', labelEn: 'Students Info', iconName: 'Users', parentGroup: 'students', parentGroupLabelBn: 'শিক্ষার্থী কর্নার', folderId: 'folder-students', visible: true, order: 24 },
    { id: 'facilities', route: '/facilities/', labelBn: 'অবকাঠামো', labelEn: 'Facilities', iconName: 'Building2', parentGroup: 'about', parentGroupLabelBn: 'প্রতিষ্ঠান পরিচিতি', folderId: 'folder-more', visible: true, order: 25 },
    { id: 'charter', route: '/charter/', labelBn: 'সিটিজেন চার্টার', labelEn: 'Citizen Charter', iconName: 'FileCheck', parentGroup: 'about', parentGroupLabelBn: 'প্রতিষ্ঠান পরিচিতি', folderId: 'folder-more', visible: true, order: 26 },
    { id: 'gallery', route: '/gallery/', labelBn: 'ফটো গ্যালারি', labelEn: 'Photo Gallery', iconName: 'Image', parentGroup: 'none', visible: true, order: 27 },
    { id: 'contact', route: '/contact/', labelBn: 'যোগাযোগ', labelEn: 'Contact Us', iconName: 'PhoneCall', parentGroup: 'none', visible: true, order: 28 }
  ],

  onlineSchoolConfig: {
    enabled: true,
    heroTitleBn: 'ডিজিটাল অনলাইন স্কুল ও স্মার্ট লার্নিং হাব',
    heroSubtitleBn: 'আমাদের অভিজ্ঞ শিক্ষকদের ধারণকৃত ভিডিও ক্লাস এবং শিক্ষক বাতায়নের জাতীয় ডিজিটাল কনটেন্ট এখন এক ঠিকানায়।',
    enableBatayonLiveFeed: true,
    batayonSections: {
      videos: true,
      presentations: true,
      pictures: true,
      blogs: true
    },
    cacheDurationMinutes: 45
  },

  onlineClasses: [
    {
      id: 'cls-1',
      titleBn: '১০ম শ্রেণি সাধারণ গণিত: ত্রিকোণমিতিক অনুপাত ও বাস্তব সমস্যা সমাধান',
      subjectBn: 'গণিত',
      gradeBn: '১০ম শ্রেণি',
      teacherNameBn: 'মো: আব্দুল করিম',
      teacherDesignationBn: 'সিনিয়র সহকারী শিক্ষক (গণিত)',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnailUrl: createSceneDataUrl(
        'সাধারণ গণিত: ত্রিকোণমিতি',
        '১০ম শ্রেণি · মো: আব্দুল করিম',
        '#064e3b',
        '#0f172a'
      ),
      durationBn: '৩৫ মিনিট',
      dateBn: '২১ অক্টোবর ২০২৬',
      descriptionBn: 'ত্রিকোণমিতির ৯ম অধ্যায়ের গুরুত্বপূর্ণ সৃজনশীল প্রশ্নের সমাধান ও শর্টকাট কৌশল।',
      category: 'video',
      source: 'school',
      visible: true,
      order: 1
    },
    {
      id: 'cls-2',
      titleBn: '৯ম শ্রেণি ইংরেজি ১ম পত্র: Unit 3 Lesson 2 - International Mother Language Day',
      subjectBn: 'ইংরেজি',
      gradeBn: '৯ম শ্রেণি',
      teacherNameBn: 'ফারজানা আক্তার',
      teacherDesignationBn: 'সহকারী শিক্ষক (ইংরেজি)',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnailUrl: createSceneDataUrl(
        'English 1st Paper: Unit 3',
        '৯ম শ্রেণি · ফারজানা আক্তার',
        '#1e3a8a',
        '#0f172a'
      ),
      durationBn: '২৮ মিনিট',
      dateBn: '১৯ অক্টোবর ২০২৬',
      descriptionBn: 'Reading comprehension, vocabulary building and answering creative short questions.',
      category: 'video',
      source: 'school',
      visible: true,
      order: 2
    },
    {
      id: 'cls-3',
      titleBn: '৮ম শ্রেণি বিজ্ঞান: ৫ম অধ্যায় - সমন্বয় ও নিঃসরণ এবং স্নায়ুতন্ত্র',
      subjectBn: 'বিজ্ঞান',
      gradeBn: '৮ম শ্রেণি',
      teacherNameBn: 'সুব্রত কুমার দাস',
      teacherDesignationBn: 'সহকারী শিক্ষক (বিজ্ঞান)',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnailUrl: createSceneDataUrl(
        'বিজ্ঞান: সমন্বয় ও স্নায়ুতন্ত্র',
        '৮ম শ্রেণি · সুব্রত কুমার দাস',
        '#065f46',
        '#111827'
      ),
      durationBn: '৩০ মিনিট',
      dateBn: '১৭ অক্টোবর ২০২৬',
      descriptionBn: 'মানব স্নায়ুতন্ত্রের গঠন, নিউরনের কার্যপ্রণালী ও সংবেদনশীল অঙ্গসমূহের বিশদ আলোচনা।',
      category: 'video',
      source: 'school',
      visible: true,
      order: 3
    },
    {
      id: 'cls-4',
      titleBn: '৭ম শ্রেণি ডিজিটাল প্রযুক্তি: ডেটা সুরক্ষা ও নিরাপদ ইন্টারনেট ব্যবহার',
      subjectBn: 'ডিজিটাল প্রযুক্তি',
      gradeBn: '৭ম শ্রেণি',
      teacherNameBn: 'মাহমুদুল হাসান',
      teacherDesignationBn: 'আইসিটি শিক্ষক',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnailUrl: createSceneDataUrl(
        'ডিজিটাল প্রযুক্তি ও সাইবার নিরাপত্তা',
        '৭ম শ্রেণি · মাহমুদুল হাসান',
        '#312e81',
        '#0f172a'
      ),
      durationBn: '২২ মিনিট',
      dateBn: '১৫ অক্টোবর ২০২৬',
      descriptionBn: 'পাসওয়ার্ড নিরাপত্তা, ফিশিং আক্রমণ প্রতিরোধ এবং ডিজিটাল ফুটপ্রিন্ট সচেতনতা।',
      category: 'video',
      source: 'school',
      visible: true,
      order: 4
    }
  ],

  theme: {
    presetId: 'emerald_gold',
    primaryColor: '#005A43',
    primaryDarkColor: '#004433',
    accentColor: '#005A43',
    fontStyle: 'editorial_serif',
    sectionSpacing: 'normal',
    navbarStyle: 'solid',
    containerWidth: 'normal'
  },

  academicPortal: DEFAULT_ACADEMIC_PORTAL_DATA,
  admissionPortal: DEFAULT_ADMISSION_PORTAL_DATA,
  feesPortal: DEFAULT_FEES_PORTAL_DATA,

  adsConfig: {
    enabled: false,
    servicePlan: 'free_with_ads',
    selfMonetizationEnabled: false,
    monetizationProvider: 'adsense',
    adsensePublisherId: '',
    autoAdsEnabled: false,
    adsTxtContent: '',
    otherNetworkName: '',
    otherNetworkPublisherId: '',
    otherNetworkScriptUrl: '',
    otherNetworkHeaderCode: '',
    customSponsorName: '',
    customDefaultBannerUrl: '',
    customDefaultTargetUrl: '',
    customSponsorNote: '',
    showSponsoredLabel: true,
    showDemoPreviewWhenEmpty: false,
    infeedAfterSectionOrder: 4,
    visitorProtection: {
      maxAdsPerPageDesktop: 3,
      maxAdsPerPageMobile: 2,
      hideHeaderAdOnMobile: true,
      blockOnSensitivePages: true,
      excludedRoutes: [],
      minWordsForAds: 120,
      cookieConsentNoticeEnabled: true
    },
    legalPages: {
      enabled: true,
      lastUpdatedDate: '2026-01-15',
      customPrivacyPolicyBn: '',
      customTermsBn: '',
      customDisclaimerBn: '',
      editorialResponsibilityBn: ''
    },
    slots: {
      header_bottom: {
        id: 'header_bottom',
        nameBn: 'জোন ১: হেডার নিচে (Header Bottom Leaderboard)',
        descriptionBn: 'প্রধান নেভিগেশন মেন্যুর নিচে নিরাপদ দূরত্ব বজায় রেখে প্রদর্শিত রেসপনসিভ ব্যানার স্লট।',
        recommendedSizeBn: 'ডেস্কটপ: ৭২৮×৯০ px · মোবাইল: ডিফল্ট বন্ধ (পরিচ্ছন্ন ভিউ)',
        enabled: true,
        showOnDesktop: true,
        showOnMobile: false,
        mode: 'adsense',
        adSlotId: '',
        adFormat: 'horizontal',
        fullWidthResponsive: true,
        imageUrl: '',
        targetUrl: '',
        altText: 'প্রাতিষ্ঠানিক বিজ্ঞপ্তি ব্যানার',
        openInNewTab: true,
        htmlContent: '',
        minHeightPx: 90,
        maxHeightPx: 110
      },
      home_infeed: {
        id: 'home_infeed',
        nameBn: 'জোন ২: হোম মধ্যবর্তী (Home Mid-Section In-Feed)',
        descriptionBn: 'হোম পেইজের প্রধান সেকশনগুলোর মাঝখানে (কন্টেন্ট ব্রেক হিসেবে) প্রদর্শিত ইন-ফিড বিজ্ঞাপন স্লট।',
        recommendedSizeBn: 'রেসপনসিভ ইন-ফিড / ৯৭০×৯০ px বা ৭২৮×৯০ px',
        enabled: true,
        showOnDesktop: true,
        showOnMobile: true,
        mode: 'adsense',
        adSlotId: '',
        adFormat: 'auto',
        fullWidthResponsive: true,
        imageUrl: '',
        targetUrl: '',
        altText: 'হোম ইন-ফিড ব্যানার',
        openInNewTab: true,
        htmlContent: '',
        minHeightPx: 100,
        maxHeightPx: 140
      },
      page_bottom: {
        id: 'page_bottom',
        nameBn: 'জোন ৩: পেইজ বটম (Sub-Page & Notice Bottom)',
        descriptionBn: 'নোটিশ বোর্ড, একাডেমিক ও অন্যান্য তথ্যসমৃদ্ধ সাব-পেইজের মূল তথ্যের নিচে প্রদর্শিত ডিসপ্লে স্লট।',
        recommendedSizeBn: 'রেসপনসিভ ডিসপ্লে / ৭২৮×৯০ px বা ৩৩৬×২৮০ px',
        enabled: true,
        showOnDesktop: true,
        showOnMobile: true,
        mode: 'adsense',
        adSlotId: '',
        adFormat: 'auto',
        fullWidthResponsive: true,
        imageUrl: '',
        targetUrl: '',
        altText: 'সাব-পেইজ বটম ব্যানার',
        openInNewTab: true,
        htmlContent: '',
        minHeightPx: 100,
        maxHeightPx: 250
      },
      footer_top: {
        id: 'footer_top',
        nameBn: 'জোন ৪: ফুটার উপরে (Above Footer Banner)',
        descriptionBn: 'ওয়েবসাইটের মূল ফুটার শুরু হওয়ার ঠিক উপরে প্রদর্শিত ফুল-উইডথ কন্টেইনার স্লট।',
        recommendedSizeBn: 'ডেস্কটপ: ৯৭০×৯০ px বা ৭২৮×৯০ px · মোবাইল: ৩২০×১০০ px',
        enabled: true,
        showOnDesktop: true,
        showOnMobile: true,
        mode: 'adsense',
        adSlotId: '',
        adFormat: 'horizontal',
        fullWidthResponsive: true,
        imageUrl: '',
        targetUrl: '',
        altText: 'ফুটার টপ ব্যানার',
        openInNewTab: true,
        htmlContent: '',
        minHeightPx: 90,
        maxHeightPx: 120
      }
    }
  }
};

export const defaultMenuItems = defaultSchoolData.menuItems || [];
export const defaultCitizenCharter = defaultSchoolData.citizenCharter || [];
export const defaultAdsConfig = defaultSchoolData.adsConfig!;



