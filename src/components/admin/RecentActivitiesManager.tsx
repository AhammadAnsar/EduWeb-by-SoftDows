import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  Camera,
  Plus,
  Trash2,
  Upload,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Image as ImageIcon,
  Share2
} from 'lucide-react';

export const RecentActivitiesManager: React.FC = () => {
  const {
    data,
    addRecentActivity,
    updateRecentActivity,
    deleteRecentActivity,
    moveRecentActivity,
    updateSocialMediaConfig,
    addSocialMediaPost,
    updateSocialMediaPost,
    deleteSocialMediaPost
  } = useSchool();

  const activities = data.recentActivities || [];
  const socialMedia = data.socialMedia || {
    pageUrl: '',
    pageNameBn: data.profile.nameBn,
    posts: []
  };

  const [newTitleBn, setNewTitleBn] = useState('');
  const [newSummaryBn, setNewSummaryBn] = useState('');
  const [newDateBn, setNewDateBn] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  // Social Media Post Form
  const [socTitleBn, setSocTitleBn] = useState('');
  const [socContentBn, setSocContentBn] = useState('');
  const [socDateBn, setSocDateBn] = useState('');
  const [socImageUrl, setSocImageUrl] = useState('');
  const [socPostUrl, setSocPostUrl] = useState('');

  const [savedToast, setSavedToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 3500);
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        onResult(ev.target.result);
        showToast('ছবি সফলভাবে আপলোড ও সংরক্ষিত হয়েছে!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleBn.trim()) return;

    addRecentActivity({
      titleBn: newTitleBn.trim(),
      titleEn: newTitleBn.trim(),
      summaryBn: newSummaryBn.trim(),
      summaryEn: newSummaryBn.trim(),
      dateBn: newDateBn.trim() || '২০২৬ শিক্ষাবর্ষ',
      imageUrl: newImageUrl.trim() || data.profile.heroBannerUrl
    });

    setNewTitleBn('');
    setNewSummaryBn('');
    setNewDateBn('');
    setNewImageUrl('');
    showToast('নতুন সাম্প্রতিক কার্যক্রম স্লাইড যুক্ত করা হয়েছে!');
  };

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {/* Status Toast */}
      {savedToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 font-bold flex items-center gap-2 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Module Overview Banner */}
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-start gap-3">
        <Camera className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-sm text-emerald-950">
            সাম্প্রতিক কার্যক্রম (ফুল-পেইজ অটো ফটো স্লাইডার ব্যবস্থাপনা)
          </h3>
          <p className="text-emerald-800 mt-0.5 leading-relaxed">
            হোম পেজে <strong>‘প্রাতিষ্ঠানিক সকল সেবা ও তথ্য বাতায়ন’</strong> সেকশনের ঠিক উপরে প্রদর্শিত ফুল-পেইজ ফটো স্লাইডারটির ছবি, শিরোনাম ও সংক্ষিপ্ত বিবরণ এখান থেকে যুক্ত বা সম্পাদনা করুন। স্লাইডারটি নান্দনিক রাখার জন্য সংক্ষিপ্ত ও স্পষ্ট টেক্সট ব্যবহার করুন।
          </p>
        </div>
      </div>

      {/* Add New Activity Form */}
      <form
        onSubmit={handleAddActivity}
        className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-700" />
            <span>নতুন সাম্প্রতিক কার্যক্রম স্লাইড যুক্ত করুন</span>
          </h4>
          <span className="text-[11px] font-semibold text-slate-500">
            মোট সক্রিয় স্লাইড: {activities.length}টি
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Left: Form Inputs */}
          <div className="md:col-span-8 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-800 mb-1">
                  কার্যক্রমের শিরোনাম (Title) *
                </label>
                <input
                  type="text"
                  required
                  value={newTitleBn}
                  onChange={(e) => setNewTitleBn(e.target.value)}
                  placeholder="যেমন: বার্ষিক ক্রীড়া প্রতিযোগিতা ও পুরস্কার বিতরণী ২০২৬"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  সময়কাল / তারিখ (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={newDateBn}
                  onChange={(e) => setNewDateBn(e.target.value)}
                  placeholder="যেমন: মার্চ ২০২৬"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                সংক্ষিপ্ত সারসংক্ষেপ (Short Summary — ১ থেকে ২ লাইনের মধ্যে) *
              </label>
              <textarea
                rows={2}
                required
                value={newSummaryBn}
                onChange={(e) => setNewSummaryBn(e.target.value)}
                placeholder="কার্যক্রম সম্পর্কে ১ বা ২ লাইনের সংক্ষিপ্ত ও আকর্ষণীয় বিবরণ লিখুন..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold rounded-lg border border-emerald-300 cursor-pointer transition-colors shrink-0">
                <Upload className="w-4 h-4 text-emerald-700" />
                <span>আপলোড</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, (url) => setNewImageUrl(url))}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="অথবা ছবির সরাসরি লিংক (Image URL) দিন..."
                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono text-[11px]"
              />
            </div>
          </div>

          {/* Right: Live Preview Box */}
          <div className="md:col-span-4 flex flex-col justify-between space-y-3">
            <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
              {newImageUrl ? (
                <>
                  <img
                    src={newImageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                    <div className="font-bold text-xs truncate">
                      {newTitleBn || 'শিরোনাম প্রিভিউ'}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center text-slate-400 p-4">
                  <ImageIcon className="w-6 h-6 mx-auto mb-1 opacity-60" />
                  <span className="text-[11px]">ছবি আপলোড করলে এখানে প্রিভিউ দেখাবে</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-950 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>স্লাইডারে যুক্ত করুন</span>
            </button>
          </div>
        </div>
      </form>

      {/* Existing Activities List & Inline Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-slate-900 text-sm">
            স্লাইডারে থাকা সাম্প্রতিক কার্যক্রমসমূহ ({activities.length}টি)
          </h4>
          <span className="text-[11px] text-slate-500">
            যেকোনো ফিল্ড পরিবর্তন করলে তাৎক্ষণিক অটো-সেভ হবে
          </span>
        </div>

        <div className="space-y-4">
          {activities.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
            >
              {/* Slide Image Preview & Upload */}
              <div className="lg:col-span-4 space-y-2.5">
                <div className="relative h-44 rounded-xl overflow-hidden bg-slate-950 border border-slate-200">
                  <img
                    src={item.imageUrl || data.profile.heroBannerUrl}
                    alt={item.titleBn}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-slate-950/75 text-amber-300 font-bold text-[10px]">
                    স্লাইড #{idx + 1}
                  </span>
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <h5 className="font-bold text-xs line-clamp-1">{item.titleBn}</h5>
                    <p className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">
                      {item.summaryBn}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold rounded-lg border border-emerald-200 cursor-pointer text-[11px]">
                    <Upload className="w-3.5 h-3.5 text-emerald-700" />
                    <span>আপলোড</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileUpload(e, (url) =>
                          updateRecentActivity(item.id, { imageUrl: url })
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Editable Fields */}
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="font-bold text-emerald-900 text-xs">
                    স্লাইড #{idx + 1} সম্পাদনা
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveRecentActivity(idx, 'up')}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="উপরে নিন"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === activities.length - 1}
                      onClick={() => moveRecentActivity(idx, 'down')}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      title="নিচে নিন"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteRecentActivity(item.id);
                        showToast('স্লাইডটি মুছে ফেলা হয়েছে।');
                      }}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-[11px] cursor-pointer ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>মুছুন</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-600 mb-1">
                      শিরোনাম (Title)
                    </label>
                    <input
                      type="text"
                      value={item.titleBn}
                      onChange={(e) =>
                        updateRecentActivity(item.id, {
                          titleBn: e.target.value,
                          titleEn: e.target.value
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900 focus:border-emerald-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">
                      সময়কাল / তারিখ
                    </label>
                    <input
                      type="text"
                      value={item.dateBn || ''}
                      onChange={(e) =>
                        updateRecentActivity(item.id, { dateBn: e.target.value })
                      }
                      placeholder="যেমন: মার্চ ২০২৬"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800 focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    সারসংক্ষেপ (Short Summary)
                  </label>
                  <textarea
                    rows={2}
                    value={item.summaryBn}
                    onChange={(e) =>
                      updateRecentActivity(item.id, {
                        summaryBn: e.target.value,
                        summaryEn: e.target.value
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-700 focus:border-emerald-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-500 mb-1 text-[11px]">
                    ছবির ইউআরএল / ডাটা লিংক
                  </label>
                  <input
                    type="text"
                    value={item.imageUrl}
                    onChange={(e) =>
                      updateRecentActivity(item.id, { imageUrl: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-[10px] text-slate-600"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Social Media Activity & Page Link Management */}
      <div className="pt-6 border-t border-slate-200 space-y-4">
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-start gap-3">
          <Share2 className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              সোস্যাল মিডিয়া অ্যাকটিভিটি ও পেইজ লিংক (সাম্প্রতিক কার্যক্রম সেকশনের নিচে)
            </h3>
            <p className="text-slate-600 mt-0.5 leading-relaxed">
              প্রতিষ্ঠানের অফিশিয়াল ফেসবুক বা সোস্যাল মিডিয়া পেইজের লিংক এখানে দিন। অন্য যেকোনো প্রতিষ্ঠানের জন্য ব্যবহারের সময় শুধুমাত্র পেইজ লিংকটি পরিবর্তন করলেই লাইভ ফিড ও পোস্ট লিংক স্বয়ংক্রিয়ভাবে আপডেট হয়ে যাবে।
            </p>
          </div>
        </div>

        {/* Social Page Link Config */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              সোস্যাল মিডিয়া পেইজের লিংক (Facebook Page URL) *
            </label>
            <input
              type="url"
              value={socialMedia.pageUrl}
              onChange={(e) => updateSocialMediaConfig({ pageUrl: e.target.value })}
              placeholder="https://www.facebook.com/your-school-page"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white font-mono text-xs"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              পেইজের প্রদর্শিত নাম (বাংলায়)
            </label>
            <input
              type="text"
              value={socialMedia.pageNameBn || data.profile.nameBn}
              onChange={(e) => updateSocialMediaConfig({ pageNameBn: e.target.value })}
              placeholder={data.profile.nameBn}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        {/* Add New Horizontal Social Post Card */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!socTitleBn.trim()) return;
            addSocialMediaPost({
              titleBn: socTitleBn.trim(),
              contentBn: socContentBn.trim(),
              dateBn: socDateBn.trim() || 'সম্প্রতি প্রকাশিত',
              imageUrl: socImageUrl.trim() || data.profile.heroBannerUrl,
              postUrl: socPostUrl.trim() || socialMedia.pageUrl,
              likesBn: '১৫০',
              commentsBn: '২০'
            });
            setSocTitleBn('');
            setSocContentBn('');
            setSocDateBn('');
            setSocImageUrl('');
            setSocPostUrl('');
            showToast('নতুন সোস্যাল মিডিয়া পোস্ট কার্ড যুক্ত হয়েছে!');
          }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3.5"
        >
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <Plus className="w-4 h-4 text-blue-600" />
            <span>নতুন সোস্যাল মিডিয়া পোস্ট কার্ড যুক্ত করুন</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">পোস্টের শিরোনাম *</label>
              <input
                type="text"
                required
                value={socTitleBn}
                onChange={(e) => setSocTitleBn(e.target.value)}
                placeholder="পোস্টের মূল বিষয়..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">প্রকাশের সময়</label>
              <input
                type="text"
                value={socDateBn}
                onChange={(e) => setSocDateBn(e.target.value)}
                placeholder="যেমন: ২ দিন আগে"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">পোস্টের সংক্ষিপ্ত বিবরণ *</label>
            <textarea
              rows={2}
              required
              value={socContentBn}
              onChange={(e) => setSocContentBn(e.target.value)}
              placeholder="পোস্টের বিবরণ..."
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold rounded-lg border border-blue-200 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>আপলোড</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, (url) => setSocImageUrl(url))}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={socPostUrl}
              onChange={(e) => setSocPostUrl(e.target.value)}
              placeholder="সরাসরি পোস্ট লিংক (ঐচ্ছিক - খালি রাখলে পেইজ লিংক ব্যবহৃত হবে)"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono text-[11px]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#1877F2] hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer"
            >
              পোস্ট যুক্ত করুন
            </button>
          </div>
        </form>

        {/* Existing Social Post Cards List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {(socialMedia.posts || []).map((post) => (
            <div
              key={post.id}
              className="bg-white p-3.5 rounded-xl border border-slate-200 flex gap-3 items-start"
            >
              <img
                src={post.imageUrl || data.profile.heroBannerUrl}
                alt={post.titleBn}
                className="w-24 h-20 rounded-lg object-cover shrink-0 bg-slate-100 border"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <input
                    type="text"
                    value={post.titleBn}
                    onChange={(e) => updateSocialMediaPost(post.id, { titleBn: e.target.value })}
                    className="font-bold text-slate-900 text-xs border border-slate-200 rounded px-2 py-1 w-full"
                  />
                  <button
                    type="button"
                    onClick={() => deleteSocialMediaPost(post.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={post.contentBn}
                  onChange={(e) => updateSocialMediaPost(post.id, { contentBn: e.target.value })}
                  className="w-full text-[11px] text-slate-600 border border-slate-200 rounded px-2 py-1"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
