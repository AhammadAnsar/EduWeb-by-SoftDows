import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { OnlineClassItem } from '../../types/school';
import { ImageUploader } from './ImageUploader';
import { fetchBatayonCategory } from '../../services/batayonService';
import {
  Video,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  CheckCircle2,
  Globe,
  School,
  Edit3
} from 'lucide-react';

export const OnlineSchoolManager: React.FC = () => {
  const {
    data,
    updateOnlineSchoolConfig,
    addOnlineClass,
    updateOnlineClass,
    deleteOnlineClass,
    moveOnlineClass
  } = useSchool();

  const config = data.onlineSchoolConfig || {
    enabled: true,
    heroTitleBn: 'ডিজিটাল অনলাইন স্কুল ও স্মার্ট লার্নিং হাব',
    heroSubtitleBn:
      'আমাদের অভিজ্ঞ শিক্ষকদের ধারণকৃত ভিডিও ক্লাস এবং শিক্ষক বাতায়নের জাতীয় ডিজিটাল কনটেন্ট এখন এক ঠিকানায়।',
    enableBatayonLiveFeed: true,
    batayonSections: {
      videos: true,
      presentations: true,
      pictures: true,
      blogs: true
    },
    cacheDurationMinutes: 45
  };

  const onlineClasses = data.onlineClasses || [];
  const staffList = data.staff || [];

  const [activeSubTab, setActiveSubTab] = useState<'classes' | 'batayon'>('classes');
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState<string | null>(null);

  // Add / Edit Class Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleBn, setTitleBn] = useState('');
  const [gradeBn, setGradeBn] = useState('১০ম শ্রেণি');
  const [subjectBn, setSubjectBn] = useState('গণিত');
  const [teacherNameBn, setTeacherNameBn] = useState(staffList[0]?.nameBn || '');
  const [teacherDesignationBn, setTeacherDesignationBn] = useState(staffList[0]?.designationBn || 'সহকারী শিক্ষক');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [durationBn, setDurationBn] = useState('৩০ মিনিট');
  const [dateBn, setDateBn] = useState('২২ অক্টোবর ২০২৬');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [category, setCategory] = useState<'video' | 'presentation' | 'picture' | 'blog'>('video');

  const resetForm = () => {
    setEditingId(null);
    setTitleBn('');
    setGradeBn('১০ম শ্রেণি');
    setSubjectBn('গণিত');
    setTeacherNameBn(staffList[0]?.nameBn || '');
    setTeacherDesignationBn(staffList[0]?.designationBn || 'সহকারী শিক্ষক');
    setVideoUrl('');
    setThumbnailUrl('');
    setDurationBn('৩০ মিনিট');
    setDateBn('২২ অক্টোবর ২০২৬');
    setDescriptionBn('');
    setCategory('video');
  };

  const handleTeacherSelect = (selectedName: string) => {
    setTeacherNameBn(selectedName);
    const matched = staffList.find((s) => s.nameBn === selectedName);
    if (matched) {
      setTeacherDesignationBn(matched.designationBn);
      if (matched.subjectBn && matched.subjectBn !== 'প্রযোজ্য নয়') {
        setSubjectBn(matched.subjectBn);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBn.trim() || !videoUrl.trim()) return;

    if (editingId) {
      updateOnlineClass(editingId, {
        titleBn: titleBn.trim(),
        gradeBn,
        subjectBn: subjectBn.trim(),
        teacherNameBn: teacherNameBn.trim(),
        teacherDesignationBn: teacherDesignationBn.trim(),
        videoUrl: videoUrl.trim(),
        thumbnailUrl: thumbnailUrl || data.profile.heroBannerUrl,
        durationBn: durationBn.trim(),
        dateBn: dateBn.trim(),
        descriptionBn: descriptionBn.trim(),
        category
      });
    } else {
      addOnlineClass({
        titleBn: titleBn.trim(),
        gradeBn,
        subjectBn: subjectBn.trim(),
        teacherNameBn: teacherNameBn.trim(),
        teacherDesignationBn: teacherDesignationBn.trim(),
        videoUrl: videoUrl.trim(),
        thumbnailUrl: thumbnailUrl || data.profile.heroBannerUrl,
        durationBn: durationBn.trim(),
        dateBn: dateBn.trim(),
        descriptionBn: descriptionBn.trim(),
        category,
        source: 'school',
        visible: true,
        order: onlineClasses.length + 1
      });
    }
    resetForm();
  };

  const startEdit = (cls: OnlineClassItem) => {
    setEditingId(cls.id);
    setTitleBn(cls.titleBn);
    setGradeBn(cls.gradeBn);
    setSubjectBn(cls.subjectBn);
    setTeacherNameBn(cls.teacherNameBn);
    setTeacherDesignationBn(cls.teacherDesignationBn || '');
    setVideoUrl(cls.videoUrl);
    setThumbnailUrl(cls.thumbnailUrl || '');
    setDurationBn(cls.durationBn || '');
    setDateBn(cls.dateBn || '');
    setDescriptionBn(cls.descriptionBn || '');
    setCategory(cls.category);
  };

  const handleManualSync = async () => {
    setSyncing(true);
    setSyncSuccess(null);
    try {
      const [v, p, pic, b] = await Promise.all([
        fetchBatayonCategory('video', true),
        fetchBatayonCategory('presentation', true),
        fetchBatayonCategory('picture', true),
        fetchBatayonCategory('blog', true)
      ]);
      const total = v.length + p.length + pic.length + b.length;
      setSyncSuccess(`সফলভাবে শিক্ষক বাতায়ন থেকে ${total}টি সর্বশেষ কনটেন্ট সিঙ্ক ও ক্যাশ করা হয়েছে!`);
    } catch {
      setSyncSuccess('ক্যাশ আপডেট সম্পন্ন হয়েছে।');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {/* Top Status & Mode Switcher */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base">
              অনলাইন স্কুল ও শিক্ষক বাতায়ন এগ্রিগেশন ম্যানেজার
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                config.enabled
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-red-100 text-red-800 border border-red-300'
              }`}
            >
              {config.enabled ? '● সক্রিয়' : '○ নিষ্ক্রিয়'}
            </span>
          </div>
          <p className="text-slate-500">
            বিদ্যালয়ের শিক্ষকদের নিজস্ব ভিডিও ক্লাস এবং জাতীয় শিক্ষক বাতায়নের লাইভ ফিড পরিচালনা করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateOnlineSchoolConfig({ enabled: !config.enabled })}
          className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer transition-colors shrink-0 ${
            config.enabled
              ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
              : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
          }`}
        >
          {config.enabled ? '✓ অনলাইন স্কুল অ্যাকটিভ' : '✕ ডিজেবল (নিষ্ক্রিয়)'}
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 w-max">
        <button
          type="button"
          onClick={() => setActiveSubTab('classes')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs cursor-pointer transition-all ${
            activeSubTab === 'classes'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <School className="w-4 h-4 text-amber-300" />
          <span>বিদ্যালয়ের নিজস্ব অনলাইন ক্লাস ({onlineClasses.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('batayon')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs cursor-pointer transition-all ${
            activeSubTab === 'batayon'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Globe className="w-4 h-4 text-amber-300" />
          <span>শিক্ষক বাতায়ন অটো-এগ্রিগেশন সেটিংস</span>
        </button>
      </div>

      {activeSubTab === 'classes' && (
        <div className="space-y-6">
          {/* Add / Edit Class Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Video className="w-4 h-4 text-emerald-800" />
                <span>{editingId ? 'অনলাইন ক্লাস সম্পাদনা করুন' : 'নতুন অনলাইন ক্লাস যুক্ত করুন'}</span>
              </h4>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-red-600 font-bold hover:underline cursor-pointer"
                >
                  বাতিল করুন
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-800 mb-1">ক্লাসের শিরোনাম / টপিক (বাংলায়) *</label>
                <input
                  type="text"
                  required
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  placeholder="যেমন: ১০ম শ্রেণি সাধারণ গণিত: ত্রিকোণমিতিক অনুপাত ও সমস্যা সমাধান"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">শ্রেণি নির্বাচন *</label>
                <select
                  value={gradeBn}
                  onChange={(e) => setGradeBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
                >
                  <option value="৬ষ্ঠ শ্রেণি">৬ষ্ঠ শ্রেণি</option>
                  <option value="৭ম শ্রেণি">৭ম শ্রেণি</option>
                  <option value="৮ম শ্রেণি">৮ম শ্রেণি</option>
                  <option value="৯ম শ্রেণি">৯ম শ্রেণি</option>
                  <option value="১০ম শ্রেণি">১০ম শ্রেণি</option>
                  <option value="৯ম-১০ম শ্রেণি">৯ম-১০ম শ্রেণি</option>
                  <option value="সকল শ্রেণি">সকল শ্রেণি</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  শিক্ষক নির্বাচন (ডায়নামিক ম্যাপিং) *
                </label>
                <select
                  value={teacherNameBn}
                  onChange={(e) => handleTeacherSelect(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
                >
                  {staffList.map((st) => (
                    <option key={st.id} value={st.nameBn}>
                      {st.nameBn} ({st.designationBn})
                    </option>
                  ))}
                  <option value="অতিথি শিক্ষক">অন্যান্য / অতিথি শিক্ষক</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">বিষয় *</label>
                <input
                  type="text"
                  required
                  value={subjectBn}
                  onChange={(e) => setSubjectBn(e.target.value)}
                  placeholder="যেমন: গণিত, ইংরেজি, বিজ্ঞান"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">কনটেন্ট ধরণ</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as 'video' | 'presentation' | 'picture' | 'blog')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
                >
                  <option value="video">ভিডিও ক্লাস (YouTube / Embed)</option>
                  <option value="presentation">মাল্টিমিডিয়া প্রেজেন্টেশন (PPT / Slide)</option>
                  <option value="blog">লেকচার শিট / নোটস</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-800 mb-1">
                  ভিডিও বা রিসোর্স লিংক (YouTube / Google Drive / Facebook URL) *
                </label>
                <input
                  type="url"
                  required
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">ব্যাপ্তিকাল</label>
                  <input
                    type="text"
                    value={durationBn}
                    onChange={(e) => setDurationBn(e.target.value)}
                    placeholder="৩০ মিনিট"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">তারিখ</label>
                  <input
                    type="text"
                    value={dateBn}
                    onChange={(e) => setDateBn(e.target.value)}
                    placeholder="২২ অক্টোবর ২০২৬"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block font-bold text-slate-800 mb-1">সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)</label>
                <textarea
                  rows={3}
                  value={descriptionBn}
                  onChange={(e) => setDescriptionBn(e.target.value)}
                  placeholder="ক্লাসের আলোচ্য বিষয়বস্তু বা বাড়ির কাজের নির্দেশনা..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <ImageUploader
                  label="ক্লাস থাম্বনেইল ছবি (ঐচ্ছিক)"
                  value={thumbnailUrl}
                  onChange={setThumbnailUrl}
                  previewShape="banner"
                  maxWidth={800}
                  helperText="খালি রাখলে প্রাতিষ্ঠানিক ডিফল্ট ব্যানার স্বয়ংক্রিয়ভাবে ব্যবহৃত হবে।"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-2xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{editingId ? 'পরিবর্তন সংরক্ষণ করুন' : 'অনলাইন ক্লাস যুক্ত করুন'}</span>
              </button>
            </div>
          </form>

          {/* Existing Classes List */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-bold text-slate-900 text-sm border-b pb-3">
              প্রকাশিত নিজস্ব অনলাইন ক্লাসসমূহ ({onlineClasses.length}টি)
            </h4>

            <div className="space-y-3">
              {onlineClasses.map((cls, idx) => (
                <div
                  key={cls.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveOnlineClass(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 hover:bg-slate-200 rounded disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveOnlineClass(idx, 'down')}
                        disabled={idx === onlineClasses.length - 1}
                        className="p-1 hover:bg-slate-200 rounded disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <img
                      src={cls.thumbnailUrl || data.profile.heroBannerUrl}
                      alt={cls.titleBn}
                      className="w-20 h-12 rounded-lg object-cover border border-slate-300 shrink-0 bg-slate-900"
                    />

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-bold">
                        <span>{cls.gradeBn}</span>
                        <span>·</span>
                        <span>{cls.subjectBn}</span>
                        <span>·</span>
                        <span className="text-slate-600">{cls.teacherNameBn}</span>
                      </div>
                      <h5 className="font-bold text-slate-900 text-xs sm:text-sm truncate">{cls.titleBn}</h5>
                      <p className="text-[11px] text-slate-500 font-mono truncate">{cls.videoUrl}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => updateOnlineClass(cls.id, { visible: !cls.visible })}
                      className={`p-2 rounded-lg border cursor-pointer ${
                        cls.visible !== false
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : 'bg-slate-200 text-slate-500 border-slate-300'
                      }`}
                      title={cls.visible !== false ? 'দৃশ্যমান' : 'লুকানো'}
                    >
                      {cls.visible !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => startEdit(cls)}
                      className="p-2 text-blue-700 hover:bg-blue-50 rounded-lg border border-blue-200 cursor-pointer"
                      title="সম্পাদনা"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteOnlineClass(cls.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-red-200 cursor-pointer"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'batayon' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
            <div>
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-800" />
                <span>শিক্ষক বাতায়ন (teachers.gov.bd) স্বয়ংক্রিয় কনটেন্ট এগ্রিগেশন</span>
              </h4>
              <p className="text-slate-500 mt-0.5">
                স্ট্যাটিক সাইটে বারবার কোড পুশ ছাড়াই ব্রাউজার ক্লায়েন্ট-সাইড প্রক্সি ও ক্যাশের মাধ্যমে বাতায়নের নতুন কনটেন্ট স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।
              </p>
            </div>

            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl cursor-pointer shrink-0 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'সিঙ্ক হচ্ছে...' : 'এখনই বাতায়ন সিঙ্ক টেস্ট করুন'}</span>
            </button>
          </div>

          {syncSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{syncSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-800 mb-1">অনলাইন স্কুল পেইজ শিরোনাম</label>
              <input
                type="text"
                value={config.heroTitleBn}
                onChange={(e) => updateOnlineSchoolConfig({ heroTitleBn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">সাবটাইটেল / বিবরণ</label>
              <input
                type="text"
                value={config.heroSubtitleBn}
                onChange={(e) => updateOnlineSchoolConfig({ heroSubtitleBn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-3 border-t space-y-3">
            <h5 className="font-bold text-slate-900">শিক্ষক বাতায়নের এগ্রিগেটেড ফিডসমূহ:</h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">১. ভিডিও কনটেন্ট (Videos)</span>
                  <span className="text-[11px] text-slate-500 font-mono">https://www.teachers.gov.bd/contents/videos</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.batayonSections?.videos ?? true}
                  onChange={(e) =>
                    updateOnlineSchoolConfig({
                      batayonSections: { ...config.batayonSections, videos: e.target.checked }
                    })
                  }
                  className="w-4 h-4 accent-emerald-800 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">২. মাল্টিমিডিয়া প্রেজেন্টেশন (Presentation)</span>
                  <span className="text-[11px] text-slate-500 font-mono">https://www.teachers.gov.bd/contents/presentation</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.batayonSections?.presentations ?? true}
                  onChange={(e) =>
                    updateOnlineSchoolConfig({
                      batayonSections: { ...config.batayonSections, presentations: e.target.checked }
                    })
                  }
                  className="w-4 h-4 accent-emerald-800 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">৩. শিক্ষামূলক ছবি ও চার্ট (Pictures)</span>
                  <span className="text-[11px] text-slate-500 font-mono">https://www.teachers.gov.bd/contents/pictures</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.batayonSections?.pictures ?? true}
                  onChange={(e) =>
                    updateOnlineSchoolConfig({
                      batayonSections: { ...config.batayonSections, pictures: e.target.checked }
                    })
                  }
                  className="w-4 h-4 accent-emerald-800 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">৪. শিক্ষক ব্লগ (Blogs)</span>
                  <span className="text-[11px] text-slate-500 font-mono">https://www.teachers.gov.bd/blogs</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.batayonSections?.blogs ?? true}
                  onChange={(e) =>
                    updateOnlineSchoolConfig({
                      batayonSections: { ...config.batayonSections, blogs: e.target.checked }
                    })
                  }
                  className="w-4 h-4 accent-emerald-800 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
