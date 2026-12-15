import React, { useEffect, useRef, useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  Share2,
  ThumbsUp,
  MessageCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Calendar,
  Radio,
  X,
  Pause,
  Play,
  Globe,
  MoreHorizontal,
  Heart
} from 'lucide-react';

export const SocialMediaActivitySection: React.FC = () => {
  const { data } = useSchool();
  const { profile, socialMedia } = data;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLiveTimeline, setShowLiveTimeline] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  const pageUrl = socialMedia?.pageUrl || '';
  const pageName = socialMedia?.pageNameBn || profile.nameBn;
  const followers = socialMedia?.followersBn || '২.৮ হাজার অনুসারী';
  const posts = socialMedia?.posts || [];

  // Total cards = 1 Live Official Page Feed Card + N Authentic Facebook Post Cards
  const totalSlides = 1 + posts.length;

  const toggleLike = (postId: string) => {
    setLikedPosts((prev) => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const timer = setInterval(() => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const cardWidth = 360; // Card width + gap
      const maxScrollLeft = container.scrollWidth - container.clientWidth;

      if (container.scrollLeft >= maxScrollLeft - 20) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
        setActiveIndex(0);
      } else {
        container.scrollBy({ left: cardWidth, behavior: 'smooth' });
        setActiveIndex((prev) => (prev + 1) % totalSlides);
      }
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  if (posts.length === 0 && !pageUrl) return null;

  const handleScroll = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const scrollAmount = 360;
    if (direction === 'left') {
      if (container.scrollLeft <= 10) {
        container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      }
    } else {
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (container.scrollLeft >= maxScrollLeft - 20) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    }
  };

  const scrollToSlide = (idx: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const cardWidth = 360;
    container.scrollTo({ left: idx * cardWidth, behavior: 'smooth' });
    setActiveIndex(idx);
  };

  const encodedPageUrl = encodeURIComponent(pageUrl);
  const socialSec = data.sections.find((s) => s.id === 'social_media');

  return (
    <section className="py-10 md:py-14 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1877F2] text-xs font-bold mb-2 shadow-2xs">
              <span className="w-4 h-4 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-bold text-[10px]">
                f
              </span>
              <span>{socialSec?.badgeBn || 'অফিশিয়াল ফেসবুক পেজ ও লাইভ পোস্ট ফিড'}</span>
            </div>
            <h2 className="text-xl md:text-3xl font-bold text-slate-900 tracking-tight">
              {socialSec?.titleBn || 'সামাজিক যোগাযোগ মাধ্যমে আমাদের কার্যক্রম'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {socialSec?.subtitleBn ||
                'অফিশিয়াল পেজের লাইভ পোস্ট, সর্বশেষ নোটিশ ও কার্যক্রম সরাসরি ফেসবুক স্টাইলে দেখুন'}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <a
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <span>{socialSec?.ctaTextBn || 'অফিশিয়াল পেইজ'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <div className="flex items-center gap-1.5 ml-1">
              <button
                type="button"
                onClick={() => handleScroll('left')}
                className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] text-slate-700 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                aria-label="পূর্ববর্তী পোস্ট"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll('right')}
                className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] text-slate-700 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                aria-label="পরবর্তী পোস্ট"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Authentic Facebook Post Cards Carousel Track */}
        <div
          ref={scrollContainerRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="flex items-stretch gap-5 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
        >
          {/* CARD #1: Official Facebook Page Live Feed Card */}
          <article className="w-[min(85vw,320px)] sm:w-[350px] md:w-[370px] h-[520px] shrink-0 snap-center bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden">
            {/* Facebook Brand Header Banner */}
            <div className="bg-gradient-to-r from-[#1877F2] to-[#0d5ac1] px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white p-0.5 border border-white/50 shrink-0 overflow-hidden flex items-center justify-center">
                  <img
                    src={profile.logoUrl}
                    alt={pageName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs sm:text-sm font-bold break-words leading-tight">{pageName}</h3>
                  </div>
                  <span className="text-[10px] text-blue-100 flex items-center gap-1">
                    <Radio className="w-2.5 h-2.5 text-emerald-200" />
                    লাইভ পেজ টাইমলাইন · {followers}
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-white font-bold text-[10px] shrink-0">
                LIVE
              </span>
            </div>

            {/* Embedded Live Facebook Page Plugin Timeline */}
            <div className="flex-1 bg-slate-50 relative overflow-hidden flex items-center justify-center border-t border-b border-slate-100">
              <iframe
                title="Live Facebook Page Feed"
                src={`https://www.facebook.com/plugins/page.php?href=${encodedPageUrl}&tabs=timeline&width=320&height=410&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`}
                width="320"
                height="410"
                style={{ border: 'none', overflow: 'hidden', width: '100%', maxWidth: '330px', height: '410px' }}
                scrolling="no"
                frameBorder="0"
                allowFullScreen={true}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                className="bg-white"
              />
            </div>

            {/* Bottom Bar with Direct Page Link */}
            <div className="px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-xs shrink-0">
              <span className="text-[11px] text-slate-500 font-medium">
                নতুন পোস্ট স্বয়ংক্রিয়ভাবে সিঙ্ক হয়
              </span>
              <a
                href={pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#1877F2] hover:underline inline-flex items-center gap-1 text-[11px]"
              >
                <span>পেইজে যান</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </article>

          {/* CARDS #2..N: Authentic Facebook Post Cards */}
          {posts.map((post, index) => {
            const isLiked = !!likedPosts[post.id];
            const postLink = post.postUrl || pageUrl;

            return (
              <article
                key={post.id}
                className="w-[min(85vw,320px)] sm:w-[350px] md:w-[370px] h-[520px] shrink-0 snap-center bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                {/* 1. Authentic Post Author Header */}
                <div className="px-3.5 py-3 flex items-center justify-between gap-2 border-b border-slate-100 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <a
                      href={pageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full object-contain bg-slate-50 border border-slate-200 p-0.5 shrink-0 overflow-hidden block"
                    >
                      <img
                        src={profile.logoUrl}
                        alt={pageName}
                        className="w-full h-full object-contain"
                      />
                    </a>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <a
                          href={pageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs sm:text-[13px] font-bold text-slate-900 break-words leading-snug hover:text-[#1877F2] hover:underline transition-colors"
                        >
                          {pageName}
                        </a>
                      </div>
                      <div className="text-[10.5px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <span>{post.dateBn}</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5" title="পাবলিক পোস্ট">
                          <Globe className="w-3 h-3 text-slate-400" />
                          <span>পাবলিক</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={postLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="ফেসবুকে পোস্টটি খুলুন"
                      className="w-6 h-6 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-bold text-[11px] shadow-2xs hover:bg-[#166FE5] transition-colors"
                    >
                      f
                    </a>
                  </div>
                </div>

                {/* 2. Post Text Content */}
                <div className="px-3.5 py-2.5 shrink-0">
                  {post.titleBn && (
                    <h4 className="font-bold text-slate-900 text-xs sm:text-[13px] leading-snug break-words mb-1">
                      {post.titleBn}
                    </h4>
                  )}
                  <p className="text-[11.5px] sm:text-xs text-slate-700 leading-relaxed line-clamp-2 break-words">
                    {post.contentBn}
                  </p>
                  <span className="text-[11px] font-semibold text-[#1877F2] mt-1 inline-block break-all">
                    #{pageName.replace(/\s+/g, '_')} #শিক্ষা_কার্যক্রম
                  </span>
                </div>

                {/* 3. Post Image Container */}
                <div className="flex-1 bg-slate-100 relative overflow-hidden group/img">
                  <a
                    href={postLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full h-full relative"
                  >
                    <img
                      src={post.imageUrl || profile.heroBannerUrl}
                      alt={post.titleBn}
                      className="w-full h-full object-cover group-hover/img:scale-103 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-slate-950/0 group-hover/img:bg-slate-950/20 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover/img:opacity-100 transition-opacity px-3 py-1.5 rounded-full bg-slate-950/80 text-white text-[11px] font-bold backdrop-blur-xs inline-flex items-center gap-1.5">
                        <span>ফেসবুকে পোস্টটি দেখুন</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </a>
                </div>

                {/* 4. Facebook Engagement Counts Bar */}
                <div className="px-3.5 py-2 bg-white flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#1877F2] text-white flex items-center justify-center shadow-2xs">
                      <ThumbsUp className="w-2.5 h-2.5" />
                    </span>
                    <span className="font-semibold text-slate-700">
                      {isLiked ? 'আপনি এবং আরও ' : ''}{post.likesBn || '১৫০'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span>{post.commentsBn || '২০'} টি মন্তব্য</span>
                    <span>•</span>
                    <span>{post.sharesBn || '৭'} টি শেয়ার</span>
                  </div>
                </div>

                {/* 5. Authentic Facebook Action Buttons (Like, Comment, Share) */}
                <div className="px-2 py-1.5 bg-slate-50/70 border-t border-slate-100 grid grid-cols-3 gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isLiked
                        ? 'text-[#1877F2] bg-blue-50'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                    <span>{isLiked ? 'লাইকড' : 'লাইক'}</span>
                  </button>

                  <a
                    href={postLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>মন্তব্য</span>
                  </a>

                  <a
                    href={postLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>শেয়ার</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Carousel Slide Indicators */}
        <div className="flex items-center justify-center gap-2 mt-4">
          {Array.from({ length: totalSlides }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`স্লাইড ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                activeIndex === idx
                  ? 'w-7 bg-[#1877F2]'
                  : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Live Facebook Timeline Modal */}
      {showLiveTimeline && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowLiveTimeline(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1877F2] text-white px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-white" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base">{pageName} — লাইভ পেইজ পোস্ট</h3>
                  <p className="text-[11px] text-blue-100 truncate max-w-xs sm:max-w-sm">
                    {pageUrl}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLiveTimeline(false)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 flex flex-col items-center justify-center min-h-[460px]">
              <iframe
                title="Official Facebook Page Timeline"
                src={`https://www.facebook.com/plugins/page.php?href=${encodedPageUrl}&tabs=timeline&width=500&height=460&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true`}
                width="500"
                height="460"
                style={{ border: 'none', overflow: 'hidden', maxWidth: '100%' }}
                scrolling="no"
                frameBorder="0"
                allowFullScreen={true}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                className="rounded-xl bg-white shadow-xs border border-slate-200"
              />
            </div>

            <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
              <a
                href={pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#1877F2] hover:underline inline-flex items-center gap-1"
              >
                <span>সরাসরি অফিশিয়াল পেইজে যান</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setShowLiveTimeline(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
