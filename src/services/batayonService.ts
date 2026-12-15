import { OnlineClassItem } from '../types/school';

const createEducationalThumbSvg = (title: string, bgStart: string, bgEnd: string, accent: string): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}" />
        <stop offset="100%" stop-color="${bgEnd}" />
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#bg)" />
    <circle cx="540" cy="80" r="110" fill="${accent}" fill-opacity="0.12" />
    <circle cx="100" cy="290" r="140" fill="${accent}" fill-opacity="0.1" />
    <rect x="40" y="40" width="560" height="280" rx="16" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.3" />
    <text x="320" y="185" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="26">${title}</text>
    <text x="320" y="225" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-weight="bold" font-size="16">শিক্ষক বাতায়ন ডিজিটাল কনটেন্ট (teachers.gov.bd)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const CACHE_PREFIX = 'batayon_cache_';
const CACHE_TTL_MS = 45 * 60 * 1000; // 45 minutes

// High-quality curated default fallback Batayon items for seamless offline or fallback display
export const DEFAULT_BATAYON_ITEMS: OnlineClassItem[] = [
  // Videos
  {
    id: 'bat-vid-1',
    titleBn: '৯ম-১০ম শ্রেণি পদার্থবিজ্ঞান: গতি ও ত্বরণ সংক্রান্ত গাণিতিক সমস্যা',
    subjectBn: 'পদার্থবিজ্ঞান',
    gradeBn: '১০ম শ্রেণি',
    teacherNameBn: 'মো: রফিকুল ইসলাম',
    teacherDesignationBn: 'আইসিটি জেলা অ্যাম্বাসেডর শিক্ষক',
    videoUrl: 'https://www.teachers.gov.bd/contents/videos',
    thumbnailUrl: createEducationalThumbSvg('পদার্থবিজ্ঞান: গতি ও ত্বরণ', '#064e3b', '#022c22', '#fbbf24'),
    durationBn: '২২ মিনিট',
    dateBn: '২০ অক্টোবর ২০২৬',
    category: 'video',
    source: 'batayon',
    batayonUrl: 'https://www.teachers.gov.bd/contents/videos',
    visible: true,
    order: 1
  },
  {
    id: 'bat-vid-2',
    titleBn: '৮ম শ্রেণি সাধারণ বিজ্ঞান: মানবদেহের পরিপাকতন্ত্র ও রক্ত সংবহন',
    subjectBn: 'বিজ্ঞান',
    gradeBn: '৮ম শ্রেণি',
    teacherNameBn: 'নাজমা আক্তার',
    teacherDesignationBn: 'সেরা কনটেন্ট নির্মাতা, শিক্ষক বাতায়ন',
    videoUrl: 'https://www.teachers.gov.bd/contents/videos',
    thumbnailUrl: createEducationalThumbSvg('বিজ্ঞান: রক্ত সংবহন তন্ত্র', '#0f172a', '#1e293b', '#38bdf8'),
    durationBn: '১৮ মিনিট',
    dateBn: '১৯ অক্টোবর ২০২৬',
    category: 'video',
    source: 'batayon',
    batayonUrl: 'https://www.teachers.gov.bd/contents/videos',
    visible: true,
    order: 2
  },
  {
    id: 'bat-vid-3',
    titleBn: '৭ম শ্রেণি গণিত: বীজগণিতীয় সূত্রাবলী ও জ্যামিতিক প্রমাণ',
    subjectBn: 'গণিত',
    gradeBn: '৭ম শ্রেণি',
    teacherNameBn: 'আহমেদ কবির',
    teacherDesignationBn: 'সিনিয়র শিক্ষক, কুমিল্লা জিলা স্কুল',
    videoUrl: 'https://www.teachers.gov.bd/contents/videos',
    thumbnailUrl: createEducationalThumbSvg('গণিত: বীজগণিতীয় সূত্রাবলী', '#1e1b4b', '#312e81', '#f59e0b'),
    durationBn: '২৫ মিনিট',
    dateBn: '১৮ অক্টোবর ২০২৬',
    category: 'video',
    source: 'batayon',
    batayonUrl: 'https://www.teachers.gov.bd/contents/videos',
    visible: true,
    order: 3
  },

  // Presentations
  {
    id: 'bat-pres-1',
    titleBn: 'মাল্টিমিডিয়া প্রেজেন্টেশন: নবম শ্রেণি জীববিজ্ঞান - কোষ বিভাজন ও ক্রোমোজোম',
    subjectBn: 'জীববিজ্ঞান',
    gradeBn: '৯ম শ্রেণি',
    teacherNameBn: 'সৈয়দ তানভীর হাসান',
    teacherDesignationBn: 'সেরা ডিজিটাল কনটেন্ট পদকপ্রাপ্ত',
    videoUrl: 'https://www.teachers.gov.bd/contents/presentation',
    thumbnailUrl: createEducationalThumbSvg('মাল্টিমিডিয়া প্রেজেন্টেশন: জীববিজ্ঞান', '#044e3a', '#065f46', '#fbbf24'),
    dateBn: '১৭ অক্টোবর ২০২৬',
    category: 'presentation',
    source: 'batayon',
    batayonUrl: 'https://www.teachers.gov.bd/contents/presentation',
    visible: true,
    order: 4
  },
  {
    id: 'bat-pres-2',
    titleBn: 'পাওয়ারপয়েন্ট ক্লাস: দশম শ্রেণি ভূগোল ও পরিবেশ - সৌরজগৎ ও বৈশ্বিক জলবায়ু',
    subjectBn: 'ভূগোল ও পরিবেশ',
    gradeBn: '১০ম শ্রেণি',
    teacherNameBn: 'ফারহানা ইয়াসমিন',
    teacherDesignationBn: 'মাস্টার ট্রেইনার (মাউশি)',
    videoUrl: 'https://www.teachers.gov.bd/contents/presentation',
    thumbnailUrl: createEducationalThumbSvg('প্রেজেন্টেশন: ভূগোল ও পরিবেশ', '#111827', '#1f2937', '#34d399'),
    dateBn: '১৬ অক্টোবর ২০২৬',
    category: 'presentation',
    source: 'batayon',
    batayonUrl: 'https://www.teachers.gov.bd/contents/presentation',
    visible: true,
    order: 5
  },

  // Pictures / Infographics
  {
    id: 'bat-pic-1',
    titleBn: 'শিক্ষামূলক ইনফোগ্রাফিক্স: পর্যায় সারণি ও মৌলের ইলেকট্রন বিন্যাস চিত্রাবলী',
    subjectBn: 'রসায়ন',
    gradeBn: '৯ম-১০ম শ্রেণি',
    teacherNameBn: 'ড. মো: মাহমুদুল হক',
    teacherDesignationBn: 'জাতীয় শিক্ষা গবেষক',
    videoUrl: 'https://www.teachers.gov.bd/contents/pictures',
    thumbnailUrl: createEducationalThumbSvg('রসায়ন: পর্যায় সারণি চিত্র', '#3b0764', '#581c87', '#fcd34d'),
    dateBn: '১৫ অক্টোবর ২০২৬',
    category: 'picture',
    source: 'batayon',
    batayonUrl: 'https://www.teachers.gov.bd/contents/pictures',
    visible: true,
    order: 6
  },

  // Blogs
  {
    id: 'bat-blog-1',
    titleBn: 'শিক্ষক ব্লগ: নতুন শিক্ষাক্রম অনুযায়ী শ্রেণিভিত্তিক মূল্যায়ন ও রুব্রিক্স কৌশল',
    subjectBn: 'শিক্ষণ কৌশল',
    gradeBn: 'সকল শ্রেণি',
    teacherNameBn: 'মো: রেজাউল করিম',
    teacherDesignationBn: 'শিক্ষা অফিসার ও কলামিস্ট',
    videoUrl: 'https://www.teachers.gov.bd/blogs',
    thumbnailUrl: createEducationalThumbSvg('শিক্ষক ব্লগ ও নিবন্ধ', '#0f172a', '#064e3b', '#fbbf24'),
    dateBn: '১৪ অক্টোবর ২০২৬',
    category: 'blog',
    source: 'batayon',
    batayonUrl: 'https://www.teachers.gov.bd/blogs',
    visible: true,
    order: 7
  }
];

export async function fetchBatayonCategory(
  category: 'video' | 'presentation' | 'picture' | 'blog',
  forceRefresh = false,
  schoolId = 'default'
): Promise<OnlineClassItem[]> {
  const safeSchoolKey = String(schoolId || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  const cacheKey = `${CACHE_PREFIX}${safeSchoolKey}_teachers.gov.bd_${category}`;
  let staleCachedItems: OnlineClassItem[] | null = null;

  // 1. Check local storage cache
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed.items) && parsed.items.length > 0) {
        staleCachedItems = parsed.items;
        if (!forceRefresh && Date.now() - parsed.timestamp < CACHE_TTL_MS) {
          return parsed.items;
        }
      }
    }
  } catch {
    // Local storage inaccessible or disabled; continue to fetch
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return staleCachedItems || [];
  }

  // 2. Fetch live via proxy
  const targetUrlMap = {
    video: 'https://www.teachers.gov.bd/contents/videos',
    presentation: 'https://www.teachers.gov.bd/contents/presentation',
    picture: 'https://www.teachers.gov.bd/contents/pictures',
    blog: 'https://www.teachers.gov.bd/blogs'
  };

  const targetUrl = targetUrlMap[category];
  const proxies = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
    `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`
  ];

  for (const proxyUrl of proxies) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5500);

      const resp = await fetch(proxyUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (resp.ok) {
        const html = await resp.text();
        const parsedItems = parseBatayonHtml(html, category, targetUrl);

        if (parsedItems.length > 0) {
          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify({
                timestamp: Date.now(),
                items: parsedItems
              })
            );
          } catch {
            // Storage full or quota exceeded
          }
          return parsedItems;
        }
      }
    } catch {
      // Try next proxy or fall back
    }
  }

  // 3. Return last known cached items if available; otherwise return empty array (never fabricate fake lessons offline)
  return staleCachedItems || [];
}

function parseBatayonHtml(
  html: string,
  category: 'video' | 'presentation' | 'picture' | 'blog',
  targetUrl: string
): OnlineClassItem[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const cards = doc.querySelectorAll('.content-box, .single-content, .blog-item, article, .card');
    const results: OnlineClassItem[] = [];

    cards.forEach((card, idx) => {
      if (results.length >= 12) return;

      const titleEl = card.querySelector('h3, h4, .title, a[title]');
      const titleBn = titleEl?.textContent?.trim() || '';
      const linkEl = card.querySelector('a[href]');
      const rawHref = linkEl?.getAttribute('href')?.trim() || '';

      // Do not fabricate items without an authentic title and link
      if (!titleBn || !rawHref) return;

      let itemLink = rawHref;
      if (itemLink.startsWith('/')) {
        itemLink = `https://www.teachers.gov.bd${itemLink}`;
      } else if (!/^https?:\/\//i.test(itemLink)) {
        itemLink = targetUrl;
      }

      const imgEl = card.querySelector('img');
      let thumb = imgEl?.getAttribute('src') || '';
      if (thumb.startsWith('/')) {
        thumb = `https://www.teachers.gov.bd${thumb}`;
      }
      if (!thumb || thumb.includes('avatar') || thumb.includes('logo')) {
        thumb = DEFAULT_BATAYON_ITEMS.find((d) => d.category === category)?.thumbnailUrl || '';
      }

      const authorEl = card.querySelector('.author, .user-name, .teacher-name, span.name');
      const teacherNameBn = authorEl?.textContent?.trim() || 'শিক্ষক বাতায়ন সদস্য শিক্ষক';

      results.push({
        id: `scraped-${category}-${idx + 1}`,
        titleBn,
        subjectBn: category === 'video' ? 'ডিজিটাল ক্লাস' : category === 'presentation' ? 'প্রেজেন্টেশন' : 'শিক্ষাতথ্য',
        gradeBn: 'মাধ্যমিক',
        teacherNameBn,
        teacherDesignationBn: 'শিক্ষক বাতায়ন কনটেন্ট নির্মাতা',
        videoUrl: itemLink,
        thumbnailUrl: thumb,
        durationBn: category === 'video' ? 'ভিডিও ক্লাস' : undefined,
        dateBn: 'সর্বশেষ প্রকাশিত',
        category,
        source: 'batayon',
        batayonUrl: itemLink,
        visible: true,
        order: results.length + 1
      });
    });

    return results;
  } catch {
    return [];
  }
}
