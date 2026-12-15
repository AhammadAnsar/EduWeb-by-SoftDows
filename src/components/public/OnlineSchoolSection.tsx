import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { OnlineClassItem } from '../../types/school';
import { fetchBatayonCategory } from '../../services/batayonService';
import {
  Play,
  Video,
  FileText,
  Image as ImageIcon,
  BookOpen,
  ExternalLink,
  ChevronRight,
  School,
  X
} from 'lucide-react';

export const OnlineSchoolSection: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const config = data.onlineSchoolConfig;
  const schoolClasses = (data.onlineClasses || []).filter((c) => c.visible !== false);

  const [activeTab, setActiveTab] = useState<'school' | 'batayon_videos' | 'batayon_pres' | 'batayon_blogs'>('school');
  const [batayonVideos, setBatayonVideos] = useState<OnlineClassItem[]>([]);
  const [batayonPres, setBatayonPres] = useState<OnlineClassItem[]>([]);
  const [batayonBlogs, setBatayonBlogs] = useState<OnlineClassItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<OnlineClassItem | null>(null);

  const schoolId = data.profile.eiin || data.profile.schoolCode || 'default';

  // Load Batayon feeds
  useEffect(() => {
    let isMounted = true;
    async function loadFeeds() {
      if (!config?.enableBatayonLiveFeed) return;
      setLoading(true);
      try {
        const [vids, pres, blogs] = await Promise.all([
          fetchBatayonCategory('video', false, schoolId),
          fetchBatayonCategory('presentation', false, schoolId),
          fetchBatayonCategory('blog', false, schoolId)
        ]);
        if (isMounted) {
          setBatayonVideos(vids);
          setBatayonPres(pres);
          setBatayonBlogs(blogs);
        }
      } catch (err) {
        console.warn('Batayon feed fetch failed:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadFeeds();
    return () => {
      isMounted = false;
    };
  }, [config?.enableBatayonLiveFeed, schoolId]);

  if (config && config.enabled === false) {
    return null;
  }

  // Determine items for active tab
  let displayedItems: OnlineClassItem[] = [];
  if (activeTab === 'school') {
    displayedItems = schoolClasses;
  } else if (activeTab === 'batayon_videos') {
    displayedItems = batayonVideos;
  } else if (activeTab === 'batayon_pres') {
    displayedItems = batayonPres;
  } else if (activeTab === 'batayon_blogs') {
    displayedItems = batayonBlogs;
  }

  // Format YouTube Embed URL
  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/').split('&')[0];
    }
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    return url;
  };

  const onlineSec = data.sections.find((s) => s.id === 'online_school');

  return (
    <section className="py-12 px-4 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-[#005A43] font-bold text-xs uppercase tracking-wider mb-2">
            <BookOpen className="w-4 h-4 text-[#005A43]" />
            <span>{onlineSec?.badgeBn || 'স্মার্ট ক্লাসরুম ও ই-লার্নিং প্ল্যাটফর্ম'}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {onlineSec?.titleBn || config?.heroTitleBn || 'অনলাইন ক্লাস ও পাঠসামগ্রী'}
          </h2>
          <p className="text-slate-600 text-xs md:text-sm mt-1 max-w-2xl leading-relaxed">
            {onlineSec?.subtitleBn ||
              config?.heroSubtitleBn ||
              'আমাদের অভিজ্ঞ শিক্ষকদের ধারণকৃত ভিডিও ক্লাস এবং জাতীয় শিক্ষক বাতায়নের মাল্টিমিডিয়া প্রেজেন্টেশন এক ক্লিকেই।'}
          </p>
        </div>

        <button
          onClick={() => navigateTo('/online-school/')}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs shrink-0 cursor-pointer self-start md:self-auto"
        >
          <span>{onlineSec?.ctaTextBn || 'সকল ক্লাস ও রিসোর্স'}</span>
          <ChevronRight className="w-4 h-4 text-amber-300" />
        </button>
      </div>

      {/* Category Tabs (Segmented Control - Buttons Allowed by Constitution) */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 mb-6 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('school')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'school'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
          }`}
        >
          <School className="w-3.5 h-3.5 text-amber-300" />
          <span>বিদ্যালয়ের নিজস্ব ক্লাস ({schoolClasses.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('batayon_videos')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'batayon_videos'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
          }`}
        >
          <Video className="w-3.5 h-3.5 text-amber-300" />
          <span>বাতায়ন ভিডিও ক্লাস</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('batayon_pres')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'batayon_pres'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-amber-300" />
          <span>মাল্টিমিডিয়া প্রেজেন্টেশন</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('batayon_blogs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'batayon_blogs'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-300" />
          <span>শিক্ষক বাতায়ন ব্লগ</span>
        </button>
      </div>

      {/* Grid of Classes & Resources */}
      {displayedItems.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-600 text-xs space-y-2.5">
          <p className="font-semibold text-slate-800">
            {activeTab === 'school'
              ? 'বর্তমানে বিদ্যালয়ের নিজস্ব কোনো অনলাইন ক্লাস যুক্ত করা হয়নি।'
              : loading
              ? 'শিক্ষক বাতায়নের লাইভ ফিড লোড হচ্ছে...'
              : 'শিক্ষক বাতায়নের লাইভ ফিড বর্তমানে অফলাইন বা সংযোগ বিচ্ছিন্ন রয়েছে।'}
          </p>
          {activeTab !== 'school' && !loading && (
            <div>
              <a
                href="https://www.teachers.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-xs transition-colors"
              >
                <span>জাতীয় শিক্ষক বাতায়ন (teachers.gov.bd) ভিজিট করুন</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {displayedItems.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* 16:9 Thumbnail with Play Button */}
                <div className="relative aspect-video bg-slate-950 overflow-hidden">
                  <img
                    src={item.thumbnailUrl || data.profile.heroBannerUrl}
                    alt={item.titleBn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center">
                    {item.category === 'video' ? (
                      <button
                        type="button"
                        onClick={() => setSelectedVideo(item)}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 cursor-pointer"
                        title="ভিডিও প্লে করুন"
                      >
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5 fill-current" />
                      </button>
                    ) : (
                      <a
                        href={item.batayonUrl || item.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-emerald-900 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
                        title="বাতায়নে দেখুন"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  {item.durationBn && (
                    <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 bg-slate-950/80 text-white font-mono text-[10px] px-2 py-0.5 rounded font-bold">
                      {item.durationBn}
                    </span>
                  )}
                </div>

                {/* Content Details */}
                <div className="p-3.5 sm:p-4 space-y-1.5 sm:space-y-2">
                  {/* Clean unboxed metadata with separators */}
                  <div className="flex flex-wrap items-center gap-1 text-[10.5px] sm:text-[11px] text-slate-500 font-medium">
                    <span className="text-emerald-800 font-bold break-words">{item.gradeBn}</span>
                    <span aria-hidden="true">·</span>
                    <span className="break-words">{item.subjectBn}</span>
                    {item.source === 'batayon' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-bold">বাতায়ন</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug break-words group-hover:text-emerald-900 transition-colors">
                    {item.titleBn}
                  </h3>

                  <p className="text-[11px] sm:text-xs text-slate-600 break-words leading-snug">
                    শিক্ষক: <span className="font-semibold text-slate-800">{item.teacherNameBn}</span>
                  </p>
                </div>
              </div>

              {/* Bottom Action */}
              <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold text-emerald-800">
                {item.category === 'video' ? (
                  <button
                    type="button"
                    onClick={() => setSelectedVideo(item)}
                    className="inline-flex items-center gap-1.5 hover:text-emerald-950 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                    <span className="break-words">ক্লাসটি দেখুন</span>
                  </button>
                ) : (
                  <a
                    href={item.batayonUrl || item.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-emerald-950"
                  >
                    <span className="break-words">রিসোর্স ভিউ</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                )}

                <span className="text-[10.5px] sm:text-[11px] text-slate-400 font-mono shrink-0">{item.dateBn || '২০২৬'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Modal Player */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl overflow-hidden max-w-3xl w-full border border-slate-800 shadow-2xl space-y-0">
            <div className="flex items-start justify-between gap-3 px-4 py-3 bg-slate-950 border-b border-slate-800 text-white">
              <div className="min-w-0 pr-2">
                <h4 className="font-bold text-sm break-words leading-snug">{selectedVideo.titleBn}</h4>
                <p className="text-xs text-slate-400 break-words mt-0.5">
                  {selectedVideo.teacherNameBn} · {selectedVideo.gradeBn} · {selectedVideo.subjectBn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVideo(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                title="বন্ধ করুন"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              {selectedVideo.videoUrl.includes('youtube') || selectedVideo.videoUrl.includes('youtu.be') ? (
                <iframe
                  src={getEmbedUrl(selectedVideo.videoUrl)}
                  title={selectedVideo.titleBn}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white space-y-3">
                  <ExternalLink className="w-12 h-12 text-amber-400" />
                  <p className="text-sm">এই ক্লাসটি সরাসরি শিক্ষক বাতায়ন বা মূল প্ল্যাটফর্মে হোস্ট করা হয়েছে।</p>
                  <a
                    href={selectedVideo.batayonUrl || selectedVideo.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
                  >
                    মূল প্ল্যাটফর্মে ক্লাসটি দেখুন →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
