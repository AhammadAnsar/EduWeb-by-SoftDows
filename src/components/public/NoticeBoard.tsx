import React, { useState, useEffect, useCallback } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { NoticeItem, NoticeSidebarFeedItem, PageRoute } from '../../types/school';
import { triggerNoticeFileDownload } from './NoticeModal';
import {
  FileText,
  Search,
  Calendar,
  Pin,
  Download,
  Eye,
  Paperclip,
  ArrowUpRight,
  ExternalLink,
  RefreshCw,
  Newspaper,
  Clock,
  ArrowLeft,
  Printer,
  Share2,
  CheckCircle2,
  Filter
} from 'lucide-react';

interface NoticeBoardProps {
  onSelectNotice: (notice: NoticeItem) => void;
}

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBnNum = (val: number | string): string =>
  String(val).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);

const FEED_CACHE_KEY = 'banglanotice_secondary_feed_cache_v1';

export const NoticeBoard: React.FC<NoticeBoardProps> = ({ onSelectNotice }) => {
  const { data, language, navigateTo } = useSchool();
  const isBn = language === 'bn';

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyPinned, setOnlyPinned] = useState<boolean>(false);

  // Single Notice Detail View state (synced with ?noticeId=... in URL)
  const [detailNoticeId, setDetailNoticeId] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('noticeId');
    } catch {
      return null;
    }
  });

  // Download feedback toast & official print preview state
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const [copiedNoticeId, setCopiedNoticeId] = useState<string | null>(null);

  // Sidebar 'সর্বশেষ খবর' (banglanotice.com/category/education/secondary/) state
  const boardCfg = data.noticeBoardConfig || {
    sidebarTitleBn: 'সর্বশেষ খবর',
    sidebarSubtitleBn: 'মাধ্যমিক শিক্ষা বিভাগ • banglanotice.com',
    feedSourceUrl: 'https://banglanotice.com/category/education/secondary/',
    wpRestApiUrl: 'https://banglanotice.com/wp-json/wp/v2/posts?per_page=8&_embed',
    maxItems: 7,
    cacheMinutes: 30,
    enableLiveFetch: true,
    fallbackNews: []
  };

  const [feedItems, setFeedItems] = useState<NoticeSidebarFeedItem[]>(
    boardCfg.fallbackNews || []
  );
  const [isLoadingFeed, setIsLoadingFeed] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('সিঙ্ককৃত');

  // Sync URL ?noticeId=... changes
  useEffect(() => {
    const checkUrlNotice = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        setDetailNoticeId(params.get('noticeId'));
      } catch {
        // ignore
      }
    };
    window.addEventListener('popstate', checkUrlNotice);
    return () => window.removeEventListener('popstate', checkUrlNotice);
  }, []);

  const openNoticeDetailPage = (notice: NoticeItem) => {
    setDetailNoticeId(notice.id);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('noticeId', notice.id);
      window.history.pushState({}, '', url.toString());
    } catch {
      // ignore in sandboxed iframe
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeNoticeDetailPage = () => {
    setDetailNoticeId(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('noticeId');
      window.history.pushState({}, '', url.toString());
    } catch {
      // ignore
    }
  };

  // Parse HTML entities from WordPress titles
  const decodeHtmlEntities = (raw: string): string => {
    const txt = document.createElement('textarea');
    txt.innerHTML = raw;
    return txt.value.replace(/<[^>]*>/g, '').trim();
  };

  const schoolMemoPrefix = data.profile.schoolCode
    ? `কোড-${toBnNum(data.profile.schoolCode)}`
    : data.profile.eiin
    ? `ইআইআইএন-${toBnNum(data.profile.eiin)}`
    : 'দপ্তর';
  const scopedFeedCacheKey = `${FEED_CACHE_KEY}_${data.profile.eiin || 'default'}_${encodeURIComponent(
    boardCfg.feedSourceUrl || 'default'
  )}`;

  // Fetch live secondary education posts from https://banglanotice.com/category/education/secondary/
  const fetchBanglaNoticeFeed = useCallback(
    async (forceRefresh = false) => {
      if (!boardCfg.enableLiveFetch) {
        setFeedItems((boardCfg.fallbackNews || []).slice(0, boardCfg.maxItems || 7));
        return;
      }

      if (!forceRefresh) {
        try {
          const cachedRaw = localStorage.getItem(scopedFeedCacheKey);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw);
            const ageMs = Date.now() - (cached.timestamp || 0);
            const maxAgeMs = (boardCfg.cacheMinutes || 30) * 60 * 1000;
            if (Array.isArray(cached.items) && cached.items.length > 0 && ageMs < maxAgeMs) {
              setFeedItems(cached.items.slice(0, boardCfg.maxItems || 7));
              setLastSyncedAt(cached.timeLabel || 'ক্যাশ হতে লোডকৃত');
              return;
            }
          }
        } catch {
          // ignore cache error
        }
      }

      setIsLoadingFeed(true);

      try {
        // Attempt 1: Direct or CORS-proxied RSS feed of https://banglanotice.com/category/education/secondary/feed/
        const rssUrl = `${boardCfg.feedSourceUrl.replace(/\/?$/, '/')}feed/`;
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(rssUrl)}`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5500);

        const response = await fetch(proxyUrl, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (response.ok) {
          const dataJson = await response.json();
          const xmlText: string = dataJson?.contents || '';
          if (xmlText && xmlText.includes('<item>')) {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            const itemsNodes = Array.from(xmlDoc.querySelectorAll('item'));
            if (itemsNodes.length > 0) {
              const parsedItems: NoticeSidebarFeedItem[] = itemsNodes
                .slice(0, boardCfg.maxItems || 7)
                .map((itemNode, idx) => {
                  const titleRaw = itemNode.querySelector('title')?.textContent || '';
                  const linkRaw =
                    itemNode.querySelector('link')?.textContent || boardCfg.feedSourceUrl;
                  const pubDateRaw = itemNode.querySelector('pubDate')?.textContent || '';
                  let formattedDate = 'মাধ্যমিক শিক্ষা';
                  if (pubDateRaw) {
                    const d = new Date(pubDateRaw);
                    if (!isNaN(d.getTime())) {
                      formattedDate = d.toLocaleDateString('bn-BD', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      });
                    }
                  }
                  return {
                    id: `live-rss-${idx + 1}`,
                    titleBn: decodeHtmlEntities(titleRaw),
                    dateBn: formattedDate,
                    url: linkRaw.trim(),
                    categoryBn: 'মাধ্যমিক শিক্ষা'
                  };
                });

              const nowLabel = new Date().toLocaleTimeString('bn-BD', {
                hour: '2-digit',
                minute: '2-digit'
              });
              setFeedItems(parsedItems);
              setLastSyncedAt(`লাইভ আপডেট (${nowLabel})`);
              localStorage.setItem(
                scopedFeedCacheKey,
                JSON.stringify({
                  timestamp: Date.now(),
                  timeLabel: `লাইভ (${nowLabel})`,
                  items: parsedItems
                })
              );
              setIsLoadingFeed(false);
              return;
            }
          }
        }
      } catch {
        // Fallback to Attempt 2 or CMS fallback items
      }

      try {
        // Attempt 2: WordPress REST API endpoint
        const controller2 = new AbortController();
        const timeoutId2 = setTimeout(() => controller2.abort(), 4500);
        const wpRes = await fetch(boardCfg.wpRestApiUrl, { signal: controller2.signal });
        clearTimeout(timeoutId2);

        if (wpRes.ok) {
          const wpPosts = await wpRes.json();
          if (Array.isArray(wpPosts) && wpPosts.length > 0) {
            const mappedWp: NoticeSidebarFeedItem[] = wpPosts
              .slice(0, boardCfg.maxItems || 7)
              .map((post: any, idx: number) => {
                let dateStr = 'মাধ্যমিক শিক্ষা';
                if (post.date) {
                  const d = new Date(post.date);
                  if (!isNaN(d.getTime())) {
                    dateStr = d.toLocaleDateString('bn-BD', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    });
                  }
                }
                return {
                  id: `wp-${post.id || idx}`,
                  titleBn: decodeHtmlEntities(post.title?.rendered || 'মাধ্যমিক শিক্ষা বিজ্ঞপ্তি'),
                  dateBn: dateStr,
                  url: post.link || boardCfg.feedSourceUrl,
                  categoryBn: 'মাধ্যমিক শিক্ষা'
                };
              });

            const nowLabel = new Date().toLocaleTimeString('bn-BD', {
              hour: '2-digit',
              minute: '2-digit'
            });
            setFeedItems(mappedWp);
            setLastSyncedAt(`লাইভ আপডেট (${nowLabel})`);
            localStorage.setItem(
              scopedFeedCacheKey,
              JSON.stringify({
                timestamp: Date.now(),
                timeLabel: `লাইভ (${nowLabel})`,
                items: mappedWp
              })
            );
            setIsLoadingFeed(false);
            return;
          }
        }
      } catch {
        // Graceful fallback to CMS curated secondary education posts
      }

      setFeedItems((boardCfg.fallbackNews || []).slice(0, boardCfg.maxItems || 7));
      setLastSyncedAt('মাধ্যমিক শিক্ষা ফিড');
      setIsLoadingFeed(false);
    },
    [
      boardCfg.enableLiveFetch,
      boardCfg.fallbackNews,
      boardCfg.maxItems,
      boardCfg.cacheMinutes,
      boardCfg.feedSourceUrl,
      boardCfg.wpRestApiUrl,
      scopedFeedCacheKey
    ]
  );

  useEffect(() => {
    fetchBanglaNoticeFeed(false);
  }, [fetchBanglaNoticeFeed]);

  const categories = [
    { id: 'all', labelBn: 'সকল নোটিশ', labelEn: 'All Notices', shortBn: 'সকল' },
    { id: 'admission', labelBn: 'ভর্তি বিজ্ঞপ্তি', labelEn: 'Admission', shortBn: 'ভর্তি' },
    { id: 'exam', labelBn: 'পরীক্ষা ও ফলাফল', labelEn: 'Exam & Result', shortBn: 'পরীক্ষা' },
    { id: 'academic', labelBn: 'একাডেমিক ও রুটিন', labelEn: 'Academic', shortBn: 'একাডেমিক' },
    { id: 'general', labelBn: 'সাধারণ বিজ্ঞপ্তি', labelEn: 'General', shortBn: 'সাধারণ' }
  ];

  const allNotices = data.notices || [];
  const pinnedCount = allNotices.filter((n) => n.isPinned).length;

  const filteredNotices = allNotices.filter((notice) => {
    const matchesTab = activeTab === 'all' || notice.category === activeTab;
    const matchesPinned = !onlyPinned || notice.isPinned;
    const title = (isBn ? notice.titleBn : notice.titleEn).toLowerCase();
    const content = (isBn ? notice.contentBn : notice.contentEn).toLowerCase();
    const refNo = (notice.refNo || '').toLowerCase();
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query || title.includes(query) || content.includes(query) || refNo.includes(query);
    return matchesTab && matchesPinned && matchesSearch;
  });

  const getCategoryMeta = (catId: string) => {
    switch (catId) {
      case 'admission':
        return {
          labelBn: 'ভর্তি',
          labelEn: 'Admission',
          dotClass: 'bg-emerald-600',
          textClass: 'text-emerald-800 bg-emerald-50 border-emerald-200/80'
        };
      case 'exam':
        return {
          labelBn: 'পরীক্ষা',
          labelEn: 'Exam',
          dotClass: 'bg-amber-600',
          textClass: 'text-amber-800 bg-amber-50 border-amber-200/80'
        };
      case 'academic':
        return {
          labelBn: 'একাডেমিক',
          labelEn: 'Academic',
          dotClass: 'bg-blue-600',
          textClass: 'text-blue-800 bg-blue-50 border-blue-200/80'
        };
      default:
        return {
          labelBn: 'সাধারণ',
          labelEn: 'General',
          dotClass: 'bg-slate-500',
          textClass: 'text-slate-700 bg-slate-100 border-slate-200/80'
        };
    }
  };

  const handleDownloadClick = (notice: NoticeItem) => {
    triggerNoticeFileDownload(notice, data.profile);
    setDownloadToast(notice.titleBn);
    setTimeout(() => {
      setDownloadToast(null);
    }, 3500);
  };

  const handleCopyShareLink = (notice: NoticeItem) => {
    try {
      const shareUrl = `${window.location.origin}/notices/?noticeId=${notice.id}`;
      navigator.clipboard.writeText(shareUrl);
      setCopiedNoticeId(notice.id);
      setTimeout(() => setCopiedNoticeId(null), 2500);
    } catch {
      // ignore
    }
  };

  const activeDetailNotice = detailNoticeId
    ? allNotices.find((n) => n.id === detailNoticeId) || null
    : null;

  // Render Sidebar Widget ('সর্বশেষ খবর' from banglanotice.com/category/education/secondary/)
  const renderLatestNewsSidebar = () => (
    <aside className="space-y-5 lg:sticky lg:top-20">
      {/* Primary Widget: সর্বশেষ খবর (banglanotice.com) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* Widget Header */}
        <div
          style={{ backgroundColor: 'var(--theme-primary-dark)' }}
          className="px-5 py-4 text-white flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-emerald-200 shrink-0" />
              <h3 className="font-bold text-sm sm:text-base tracking-tight break-words leading-snug">
                {boardCfg.sidebarTitleBn || 'সর্বশেষ খবর'}
              </h3>
            </div>
            <p className="text-[11px] text-white/75 break-words leading-snug mt-0.5">
              {boardCfg.sidebarSubtitleBn || 'মাধ্যমিক শিক্ষা • banglanotice.com'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchBanglaNoticeFeed(true)}
            disabled={isLoadingFeed}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 transition-colors cursor-pointer shrink-0"
            title="সর্বশেষ খবর রিফ্রেশ করুন"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFeed ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Source Meta Bar */}
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            <Newspaper className="w-3 h-3 text-emerald-700" />
            <span>মাধ্যমিক শিক্ষা সংবাদ</span>
          </span>
          <span className="font-mono tabular-nums text-[10px] text-slate-400">{lastSyncedAt}</span>
        </div>

        {/* News List */}
        <div className="divide-y divide-slate-100">
          {(feedItems || []).slice(0, boardCfg.maxItems || 7).map((item, idx) => (
            <a
              key={item.id || idx}
              href={item.url || boardCfg.feedSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group px-4 py-3.5 flex items-start gap-3 hover:bg-slate-50/90 transition-colors"
            >
              <span className="font-mono tabular-nums text-xs font-bold text-slate-400 group-hover:text-emerald-700 pt-0.5 shrink-0">
                {toBnNum(String(idx + 1).padStart(2, '0'))}
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <h4 className="text-xs sm:text-[13px] font-semibold text-slate-800 group-hover:text-emerald-900 leading-snug line-clamp-2 transition-colors">
                  {item.titleBn}
                </h4>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{item.dateBn || 'মাধ্যমিক শিক্ষা'}</span>
                  <span className="inline-flex items-center gap-0.5 text-emerald-700 font-semibold opacity-80 group-hover:opacity-100">
                    <span>পড়ুন</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Widget Footer Link */}
        <div className="p-3.5 bg-slate-50/80 border-t border-slate-200/80">
          <a
            href={boardCfg.feedSourceUrl || 'https://banglanotice.com/category/education/secondary/'}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200/90 hover:border-emerald-300 text-xs font-bold text-slate-700 hover:text-emerald-900 flex items-center justify-center gap-1.5 transition-all"
          >
            <span>সকল মাধ্যমিক খবর দেখুন (banglanotice.com)</span>
            <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
          </a>
        </div>
      </div>

      {/* Quick Institution Helpline & Archive Note */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-2.5 text-xs">
        <div className="flex items-center justify-between text-slate-900 font-bold">
          <span>দাপ্তরিক নোটিশ অনুসন্ধান সহায়তা</span>
          <span className="font-mono tabular-nums text-[11px] text-emerald-800">
            EIIN: {data.profile.eiin}
          </span>
        </div>
        <p className="text-slate-600 leading-relaxed text-[11px]">
          যেকোনো নোটিশের সংক্ষিপ্ত সারসংক্ষেপ দেখতে <strong>‘ভিউ’</strong> বাটনে ক্লিক করুন, অফিশিয়াল কপি সংরক্ষণে <strong>‘ডাউনলোড’</strong> এবং পূর্ণাঙ্গ স্মারক পড়তে <strong>‘বিস্তারিত’</strong> বাটনে ক্লিক করুন।
        </p>
      </div>
    </aside>
  );

  // If viewing a Dedicated Single Notice Detail Page (/notices/?noticeId=...)
  if (activeDetailNotice) {
    const catMeta = getCategoryMeta(activeDetailNotice.category);
    const refNo =
      activeDetailNotice.refNo ||
      `${schoolMemoPrefix}/নোটিশ/২০২৬/${activeDetailNotice.id.replace(/\D/g, '') || '১০১'}`;
    const endDateVal = activeDetailNotice.endDate || 'চলমান';
    const relatedNotices = allNotices
      .filter((n) => n.id !== activeDetailNotice.id)
      .slice(0, 4);

    return (
      <section className="bg-slate-50 py-8 sm:py-10 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          {/* Top Navigation Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={closeNoticeDetailPage}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200/90 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-emerald-700" />
              <span>সকল নোটিশ তালিকায় ফিরে যান</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownloadClick(activeDetailNotice)}
                style={{ backgroundColor: 'var(--theme-primary)' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>অফিশিয়াল পিডিএফ ডাউনলোড</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>প্রিন্ট করুন</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopyShareLink(activeDetailNotice)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>
                  {copiedNoticeId === activeDetailNotice.id ? 'লিংক কপি হয়েছে!' : 'লিংক শেয়ার'}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left 8 Columns: Full Official Notice Document */}
            <div className="lg:col-span-8 space-y-6">
              <article className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden p-6 sm:p-8 md:p-10">
                {/* Official School Letterhead Pad */}
                <div className="pb-5 mb-5 border-b-2 border-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {data.profile.logoUrl && (
                      <img
                        src={data.profile.logoUrl || undefined}
                        alt={data.profile.nameBn}
                        className="w-14 h-14 object-contain rounded-lg border border-slate-200 p-1 bg-white shrink-0"
                      />
                    )}
                    <div>
                      <h1 className="text-lg sm:text-xl font-bold text-emerald-950">
                        {data.profile.nameBn}
                      </h1>
                      <p className="text-xs text-slate-600">{data.profile.nameEn}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {data.profile.upazila}, {data.profile.district} • ইআইআইএন:{' '}
                        {data.profile.eiin} • কোড: {data.profile.schoolCode}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 sm:text-right font-mono tabular-nums space-y-0.5">
                    <div>স্মারক: {refNo}</div>
                    <div>প্রকাশের তারিখ: {activeDetailNotice.date}</div>
                    <div className="text-amber-800 font-semibold">শেষ তারিখ: {endDateVal}</div>
                  </div>
                </div>

                {/* Metadata Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${catMeta.textClass}`}
                  >
                    {isBn ? catMeta.labelBn : catMeta.labelEn} বিজ্ঞপ্তি
                  </span>
                  {activeDetailNotice.isPinned && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2.5 py-0.5 rounded-md border border-red-200">
                      <Pin className="w-3 h-3 rotate-45" />
                      <span>জরুরি অগ্রাধিকার নোটিশ</span>
                    </span>
                  )}
                </div>

                {/* Full Notice Title */}
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 leading-snug mb-5">
                  {isBn ? activeDetailNotice.titleBn : activeDetailNotice.titleEn}
                </h2>

                {/* Summary Callout (if available) */}
                {activeDetailNotice.summaryBn && (
                  <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed mb-6">
                    <strong className="text-[#005A43] block mb-1">সংক্ষিপ্ত সারসংক্ষেপ:</strong>
                    {activeDetailNotice.summaryBn}
                  </div>
                )}

                {/* Full Detailed Notice Content */}
                <div className="text-sm sm:text-[15px] text-slate-800 leading-relaxed whitespace-pre-line space-y-4 min-h-[180px]">
                  {isBn ? activeDetailNotice.contentBn : activeDetailNotice.contentEn}
                </div>

                {/* Attachment & Related Action Box */}
                <div className="mt-8 p-4 rounded-xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 break-all leading-snug">
                        {activeDetailNotice.attachmentFileName ||
                          `Official_Notice_${activeDetailNotice.id}.pdf`}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        অফিশিয়াল লেটারহেড ও স্বাক্ষরযুক্ত পিডিএফ কপি
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadClick(activeDetailNotice)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>পিডিএফ ডাউনলোড</span>
                    </button>

                    {activeDetailNotice.externalUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          const ext = activeDetailNotice.externalUrl!;
                          if (ext.startsWith('http://') || ext.startsWith('https://')) {
                            const a = document.createElement('a');
                            a.href = ext;
                            a.target = '_blank';
                            a.rel = 'noopener noreferrer';
                            a.click();
                          } else {
                            closeNoticeDetailPage();
                            navigateTo(ext as PageRoute);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>সংশ্লিষ্ট সেবা পেইজে যান</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-700" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Official Signature Footer */}
                <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs text-slate-600">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800">অবগতি ও প্রয়োজনীয় কার্যার্থে অনুলিপি:</p>
                    <p>১. সকল শ্রেণি শিক্ষক ও বিভাগীয় প্রধান</p>
                    <p>২. ডিজিটাল নোটিশ বোর্ড ও ওয়েবসাইট আর্কাইভ</p>
                    <p>৩. অফিস নথি সংরক্ষণ</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-bold text-slate-900">স্বাক্ষরিত/-</p>
                    <p className="text-sm font-bold text-emerald-900 mt-1">
                      {data.profile.headNameBn}
                    </p>
                    <p className="font-medium text-slate-700">{data.profile.headDesignationBn}</p>
                    <p>{data.profile.nameBn}</p>
                  </div>
                </div>
              </article>

              {/* Other Recent Notices */}
              {relatedNotices.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    অন্যান্য সাম্প্রতিক নোটিশসমূহ
                  </h3>
                  <div className="divide-y divide-slate-100">
                    {relatedNotices.map((rn, idx) => (
                      <div
                        key={rn.id}
                        className="py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => openNoticeDetailPage(rn)}
                          className="text-left font-semibold text-slate-800 hover:text-emerald-800 break-words leading-snug cursor-pointer"
                        >
                          {toBnNum(idx + 1)}. {rn.titleBn}
                        </button>
                        <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                          {rn.date}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right 4 Columns: Latest News Widget */}
            <div className="lg:col-span-4">{renderLatestNewsSidebar()}</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="notices" className="bg-slate-50 py-8 sm:py-10 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Download Confirmation Toast */}
        {downloadToast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2.5 text-xs animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>অফিশিয়াল নোটিশ ডাউনলোড হয়েছে:</strong> {downloadToast}
            </span>
          </div>
        )}

        {/* Top Minimal Control Bar: Category Tabs + Search + Urgent Toggle */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl overflow-x-auto no-scrollbar">
              {categories.map((cat) => {
                const count =
                  cat.id === 'all'
                    ? allNotices.length
                    : allNotices.filter((n) => n.category === cat.id).length;
                const isActive = activeTab === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveTab(cat.id)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-white text-slate-950 shadow-2xs border border-slate-200/70'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{isBn ? cat.labelBn : cat.labelEn}</span>
                    <span
                      className={`text-[11px] font-mono tabular-nums px-1.5 py-0.2 rounded ${
                        isActive ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-400'
                      }`}
                    >
                      {isBn ? toBnNum(count) : count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search & Urgent Filter */}
            <div className="flex items-center gap-2.5 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-72">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={
                    isBn ? 'শিরোনাম বা স্মারক নং দিয়ে খুঁজুন...' : 'Search by title or memo...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyPinned(!onlyPinned)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyPinned
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
                title="শুধুমাত্র জরুরি পিনকৃত নোটিশ দেখুন"
              >
                <Pin className="w-3.5 h-3.5 rotate-45" />
                <span className="hidden sm:inline">জরুরি ({toBnNum(pinnedCount)})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main 12-Column Asymmetric Grid: 8-Col Smart Notice List + 4-Col Sidebar ('সর্বশেষ খবর') */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns: Smart Notice List Table */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
              {/* Smart List Header Strip */}
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-emerald-700" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    {activeTab === 'all'
                      ? 'ক্যাটাগরিভিত্তিক স্মার্ট নোটিশ তালিকা'
                      : `${categories.find((c) => c.id === activeTab)?.labelBn} তালিকা`}
                  </h3>
                </div>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  প্রদর্শিত: <strong>{toBnNum(filteredNotices.length)}</strong>টি নোটিশ
                </span>
              </div>

              {filteredNotices.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600">
                    {isBn
                      ? 'আপনার অনুসন্ধান অনুযায়ী কোনো নোটিশ পাওয়া যায়নি।'
                      : 'No notices found matching your filter.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('all');
                      setSearchQuery('');
                      setOnlyPinned(false);
                    }}
                    className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    সকল নোটিশ পুনরায় দেখুন
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop & Tablet 6-Column Smart Table: ক্রম | ক্যাটাগরী | শিরোনাম | প্রকাশের তারিখ | শেষ তারিখ | অ্যাকশন */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                          <th className="py-3 pl-4 pr-2 w-12 text-center">ক্রম</th>
                          <th className="py-3 px-2.5 w-24">ক্যাটাগরী</th>
                          <th className="py-3 px-3">শিরোনাম</th>
                          <th className="py-3 px-2.5 w-28 whitespace-nowrap">প্রকাশের তারিখ</th>
                          <th className="py-3 px-2.5 w-28 whitespace-nowrap">শেষ তারিখ</th>
                          <th className="py-3 pl-2.5 pr-4 w-56 text-right">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 text-xs">
                        {filteredNotices.map((notice, index) => {
                          const catMeta = getCategoryMeta(notice.category);
                          const endDateText = notice.endDate || 'চলমান';
                          const slBn = toBnNum(String(index + 1).padStart(2, '0'));

                          return (
                            <tr
                              key={notice.id}
                              className="hover:bg-slate-50/90 transition-colors group"
                            >
                              {/* ১. ক্রম */}
                              <td className="py-3.5 pl-4 pr-2 text-center font-mono tabular-nums font-bold text-slate-400 group-hover:text-slate-700">
                                {slBn}
                              </td>

                              {/* ২. ক্যাটাগরী */}
                              <td className="py-3.5 px-2.5 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold border ${catMeta.textClass}`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${catMeta.dotClass}`}
                                  />
                                  <span>{isBn ? catMeta.labelBn : catMeta.labelEn}</span>
                                </span>
                              </td>

                              {/* ৩. শিরোনাম */}
                              <td className="py-3.5 px-3">
                                <div className="space-y-1">
                                  <button
                                    type="button"
                                    onClick={() => openNoticeDetailPage(notice)}
                                    className="text-left font-bold text-slate-900 group-hover:text-emerald-900 text-[13px] leading-snug transition-colors cursor-pointer line-clamp-2"
                                  >
                                    {notice.isPinned && (
                                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded mr-1.5 align-middle">
                                        <Pin className="w-2.5 h-2.5 rotate-45" />
                                        <span>জরুরি</span>
                                      </span>
                                    )}
                                    {isBn ? notice.titleBn : notice.titleEn}
                                  </button>

                                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                                    {notice.refNo && (
                                      <span className="font-mono tabular-nums">
                                        স্মারক: {notice.refNo}
                                      </span>
                                    )}
                                    {(notice.fileAttachment || notice.attachmentFileName) && (
                                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                        <Paperclip className="w-3 h-3" />
                                        <span>পিডিএফ সংযুক্ত</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>

                              {/* ৪. প্রকাশের তারিখ */}
                              <td className="py-3.5 px-2.5 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span>{notice.date}</span>
                                </div>
                              </td>

                              {/* ৫. শেষ তারিখ */}
                              <td className="py-3.5 px-2.5 font-mono tabular-nums whitespace-nowrap">
                                <div className="inline-flex items-center gap-1 text-amber-800 font-semibold">
                                  <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                                  <span>{endDateText}</span>
                                </div>
                              </td>

                              {/* ৬. অ্যাকশন: পিডিএফ ডাউনলোড | ভিউ | বিস্তারিত */}
                              <td className="py-3.5 pl-2.5 pr-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  {/* ডাউনলোড বাটন */}
                                  <button
                                    type="button"
                                    onClick={() => handleDownloadClick(notice)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200/90 hover:border-emerald-300 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0"
                                    title="পিডিএফ ডাউনলোড করুন"
                                  >
                                    <Download className="w-3 h-3 text-emerald-700" />
                                    <span>ডাউনলোড</span>
                                  </button>

                                  {/* ভিউ বাটন (সংক্ষিপ্ত পপআপ ভার্সন) */}
                                  <button
                                    type="button"
                                    onClick={() => onSelectNotice(notice)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0"
                                    title="সংক্ষিপ্ত ভার্সন পপআপে ভিউ করুন"
                                  >
                                    <Eye className="w-3 h-3 text-slate-600" />
                                    <span>ভিউ</span>
                                  </button>

                                  {/* নোটিশটি পড়ুন বাটন (সিঙ্গেল নোটিশ পেইজ / লিংক) */}
                                  <button
                                    type="button"
                                    onClick={() => openNoticeDetailPage(notice)}
                                    style={{ backgroundColor: 'var(--theme-primary)' }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-white text-[11px] font-bold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                                    title="নোটিশের বিস্তারিত লিংকে প্রবেশ করুন"
                                  >
                                    <span>নোটিশটি পড়ুন</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Responsive Structured Smart List (Zero Horizontal Scroll) */}
                  <div className="md:hidden divide-y divide-slate-200">
                    {filteredNotices.map((notice, index) => {
                      const catMeta = getCategoryMeta(notice.category);
                      const endDateText = notice.endDate || 'চলমান';
                      const slBn = toBnNum(String(index + 1).padStart(2, '0'));

                      return (
                        <div key={`mob-${notice.id}`} className="p-4 space-y-3">
                          {/* Row 1: ক্রম + ক্যাটাগরী + জরুরি */}
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-mono tabular-nums font-bold text-slate-400">
                                #{slBn}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border ${catMeta.textClass}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${catMeta.dotClass}`}
                                />
                                <span>{catMeta.labelBn}</span>
                              </span>
                              {notice.isPinned && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded">
                                  <Pin className="w-2.5 h-2.5 rotate-45" />
                                  <span>জরুরি</span>
                                </span>
                              )}
                            </div>

                            {notice.refNo && (
                              <span className="text-[10px] font-mono tabular-nums text-slate-400">
                                {notice.refNo}
                              </span>
                            )}
                          </div>

                          {/* Row 2: শিরোনাম */}
                          <h4
                            onClick={() => openNoticeDetailPage(notice)}
                            className="font-bold text-slate-900 text-sm leading-snug cursor-pointer"
                          >
                            {isBn ? notice.titleBn : notice.titleEn}
                          </h4>

                          {/* Row 3: প্রকাশের তারিখ | শেষ তারিখ */}
                          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px]">
                            <div>
                              <span className="text-slate-400 block">প্রকাশের তারিখ:</span>
                              <span className="font-mono tabular-nums font-semibold text-slate-700">
                                {notice.date}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">শেষ তারিখ:</span>
                              <span className="font-mono tabular-nums font-semibold text-amber-800">
                                {endDateText}
                              </span>
                            </div>
                          </div>

                          {/* Row 4: ৩টি অ্যাকশন বাটন (ডাউনলোড | ভিউ | বিস্তারিত) */}
                          <div className="grid grid-cols-3 gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleDownloadClick(notice)}
                              className="py-2 px-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 border border-slate-200 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Download className="w-3.5 h-3.5 text-emerald-700" />
                              <span>ডাউনলোড</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectNotice(notice)}
                              className="py-2 px-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-600" />
                              <span>ভিউ</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openNoticeDetailPage(notice)}
                              style={{ backgroundColor: 'var(--theme-primary)' }}
                              className="py-2 px-2 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <span>নোটিশটি পড়ুন</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right 4 Columns: ‘সর্বশেষ খবর’ Sidebar Widget */}
          <div className="lg:col-span-4">{renderLatestNewsSidebar()}</div>
        </div>
      </div>
    </section>
  );
};
