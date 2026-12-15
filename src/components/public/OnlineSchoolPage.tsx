import React, { useState, useEffect, useMemo } from 'react';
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
  Search,
  RefreshCw,
  School,
  X,
  GraduationCap
} from 'lucide-react';

export const OnlineSchoolPage: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const config = data.onlineSchoolConfig;
  const schoolClasses = data.onlineClasses || [];

  const [batayonItems, setBatayonItems] = useState<OnlineClassItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedVideo, setSelectedVideo] = useState<OnlineClassItem | null>(null);

  const schoolId = data.profile.eiin || data.profile.schoolCode || 'default';

  const loadAllBatayonFeeds = async (force = false) => {
    setLoading(true);
    try {
      const [vids, pres, pics, blogs] = await Promise.all([
        fetchBatayonCategory('video', force, schoolId),
        fetchBatayonCategory('presentation', force, schoolId),
        fetchBatayonCategory('picture', force, schoolId),
        fetchBatayonCategory('blog', force, schoolId)
      ]);
      setBatayonItems([...vids, ...pres, ...pics, ...blogs]);
    } catch (err) {
      console.warn('Batayon items fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllBatayonFeeds(false);
  }, [schoolId]);

  // Combined content
  const allItems: OnlineClassItem[] = useMemo(() => {
    return [...schoolClasses, ...batayonItems];
  }, [schoolClasses, batayonItems]);

  // Unique Subjects for filter dropdown
  const uniqueSubjects = useMemo(() => {
    const subjects = new Set<string>();
    allItems.forEach((item) => {
      if (item.subjectBn) subjects.add(item.subjectBn);
    });
    return Array.from(subjects);
  }, [allItems]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (item.visible === false) return false;

      if (selectedCategory === 'school' && item.source !== 'school') return false;
      if (selectedCategory === 'batayon_video' && (item.source !== 'batayon' || item.category !== 'video')) return false;
      if (selectedCategory === 'batayon_pres' && (item.source !== 'batayon' || item.category !== 'presentation')) return false;
      if (selectedCategory === 'batayon_pic' && (item.source !== 'batayon' || item.category !== 'picture')) return false;
      if (selectedCategory === 'batayon_blog' && (item.source !== 'batayon' || item.category !== 'blog')) return false;

      if (selectedGrade !== 'all' && !item.gradeBn?.includes(selectedGrade)) return false;
      if (selectedSubject !== 'all' && item.subjectBn !== selectedSubject) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.titleBn.toLowerCase().includes(q);
        const matchTeacher = item.teacherNameBn.toLowerCase().includes(q);
        const matchSubject = item.subjectBn.toLowerCase().includes(q);
        const matchDesc = item.descriptionBn?.toLowerCase().includes(q) ?? false;
        if (!matchTitle && !matchTeacher && !matchSubject && !matchDesc) return false;
      }

      return true;
    });
  }, [allItems, selectedCategory, selectedGrade, selectedSubject, searchQuery]);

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

  return (
    <div className="min-w-0 pb-16">
      {/* Breadcrumb Navigation */}
      <div className="bg-slate-100 border-b border-slate-200 py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-slate-600 font-medium">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="hover:text-emerald-800 transition-colors cursor-pointer"
          >
            প্রচ্ছদ
          </button>
          <span>/</span>
          <span className="text-slate-900 font-bold">অনলাইন ক্লাস ও পাঠসামগ্রী</span>
        </div>
      </div>

      {/* Hero Banner Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white py-10 px-4 border-b border-emerald-800/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-amber-300 text-xs font-bold uppercase tracking-wider">
              ডিজিটাল পাঠদান · জাতীয় বাতায়ন রিসোর্স
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              {config?.heroTitleBn || 'অনলাইন ক্লাস ও পাঠসামগ্রী'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {config?.heroSubtitleBn ||
                `${data.profile.nameBn}-এর শিক্ষকদের ধারণকৃত ভিডিও ক্লাস এবং শিক্ষক বাতায়ন (teachers.gov.bd)-এর অনুমোদিত মাল্টিমিডিয়া প্রেজেন্টেশন ও ডিজিটাল কনটেন্ট।`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => loadAllBatayonFeeds(true)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'বাতায়ন সিঙ্ক হচ্ছে...' : 'বাতায়ন লাইভ সিঙ্ক'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="max-w-7xl mx-auto px-4 -mt-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="বিষয়, অধ্যায় বা শিক্ষকের নাম দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:bg-white focus:border-emerald-600 outline-none"
              />
            </div>

            {/* Grade Filter */}
            <div className="md:col-span-3">
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:bg-white outline-none cursor-pointer"
              >
                <option value="all">সকল শ্রেণি (৬ষ্ঠ - ১০ম)</option>
                <option value="৬ষ্ঠ">৬ষ্ঠ শ্রেণি</option>
                <option value="৭ম">৭ম শ্রেণি</option>
                <option value="৮ম">৮ম শ্রেণি</option>
                <option value="৯ম">৯ম শ্রেণি</option>
                <option value="১০ম">১০ম শ্রেণি</option>
              </select>
            </div>

            {/* Subject Filter */}
            <div className="md:col-span-4">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs focus:bg-white outline-none cursor-pointer"
              >
                <option value="all">সকল বিষয় (বিজ্ঞান, গণিত, ইত্যাদি)</option>
                {uniqueSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Source & Category Segmented Tabs */}
          <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-emerald-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              সকল কনটেন্ট ({allItems.length})
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('school')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'school'
                  ? 'bg-emerald-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <School className="w-3.5 h-3.5 text-amber-400" />
              <span>বিদ্যালয়ের নিজস্ব ক্লাস ({schoolClasses.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('batayon_video')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'batayon_video'
                  ? 'bg-emerald-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Video className="w-3.5 h-3.5 text-amber-400" />
              <span>বাতায়ন ভিডিও ক্লাস</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('batayon_pres')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'batayon_pres'
                  ? 'bg-emerald-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>মাল্টিমিডিয়া প্রেজেন্টেশন</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('batayon_pic')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'batayon_pic'
                  ? 'bg-emerald-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>শিক্ষামূলক ছবি ও চার্ট</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('batayon_blog')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'batayon_blog'
                  ? 'bg-emerald-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>শিক্ষক ব্লগ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="max-w-7xl mx-auto px-4 mt-8">
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 space-y-2">
            <p className="text-sm font-semibold">আপনার অনুসন্ধানের সাথে মিলে এমন কোনো ক্লাস বা কনটেন্ট পাওয়া যায়নি।</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedGrade('all');
                setSelectedSubject('all');
              }}
              className="text-xs text-emerald-800 font-bold underline cursor-pointer"
            >
              সকল ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Thumbnail / Media Container */}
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
                          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 cursor-pointer"
                          title="ক্লাসটি দেখুন"
                        >
                          <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5 fill-current" />
                        </button>
                      ) : (
                        <a
                          href={item.batayonUrl || item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-emerald-900 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
                          title="বাতায়নে রিসোর্স দেখুন"
                        >
                          <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5" />
                        </a>
                      )}
                    </div>

                    {item.durationBn && (
                      <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 bg-slate-950/80 text-white font-mono text-[10px] px-2 py-0.5 rounded font-bold">
                        {item.durationBn}
                      </span>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-3.5 sm:p-4 space-y-1.5 sm:space-y-2">
                    {/* Unboxed Metadata */}
                    <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-[11px] text-slate-500 font-medium">
                      <span className="text-emerald-800 font-bold break-words">{item.gradeBn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="break-words">{item.subjectBn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="break-words">
                        {item.source === 'school' ? 'নিজস্ব ক্লাস' : 'শিক্ষক বাতায়ন'}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug break-words group-hover:text-emerald-900 transition-colors">
                      {item.titleBn}
                    </h3>

                    {item.descriptionBn && (
                      <p className="line-clamp-2 text-xs text-slate-500 leading-relaxed break-words">
                        {item.descriptionBn}
                      </p>
                    )}

                    <div className="pt-0.5 sm:pt-1 flex items-center gap-1.5 text-xs text-slate-600">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                      <span className="font-semibold text-slate-800 break-words leading-snug">{item.teacherNameBn}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="px-3.5 py-2.5 sm:p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold">
                  {item.category === 'video' ? (
                    <button
                      type="button"
                      onClick={() => setSelectedVideo(item)}
                      className="inline-flex items-center gap-1.5 text-emerald-800 hover:text-emerald-950 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span className="break-words">ভিডিও প্লে করুন</span>
                    </button>
                  ) : (
                    <a
                      href={item.batayonUrl || item.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-800 hover:text-emerald-950"
                    >
                      <span className="break-words">রিসোর্স ভিউ</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  )}

                  <span className="text-[10.5px] text-slate-400 font-mono shrink-0">
                    {item.dateBn || '২০২৬'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
                  <p className="text-sm">এই কনটেন্টটি সরাসরি শিক্ষক বাতায়ন বা এক্সটার্নাল হোস্টে রয়েছে।</p>
                  <a
                    href={selectedVideo.batayonUrl || selectedVideo.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
                  >
                    মূল প্ল্যাটফর্মে কনটেন্টটি দেখুন →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
