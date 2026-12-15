import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  NoticeItem,
  NoticeCategory,
  NoticeSidebarFeedItem
} from '../../types/school';
import { ACTION_FOCUS_EVENT, ActionFocusEventDetail } from '../../utils/actionPlanEngine';
import {
  Plus,
  Edit2,
  Trash2,
  Pin,
  FileText,
  X,
  Upload,
  Newspaper,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Paperclip,
  MoreHorizontal
} from 'lucide-react';

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBnNum = (val: number | string): string =>
  String(val).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);

export const NoticeManager: React.FC = () => {
  const {
    data,
    addNotice,
    updateNotice,
    deleteNotice,
    updateNoticeBoardConfig
  } = useSchool();

  const [activeSubTab, setActiveSubTab] = useState<'notices' | 'scroll_settings' | 'sidebar_feed'>('notices');
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const [form, setForm] = useState({
    titleBn: '',
    titleEn: '',
    refNo: '',
    category: 'general' as NoticeCategory,
    date: new Date().toLocaleDateString('bn-BD'),
    endDate: 'চলমান',
    summaryBn: '',
    summaryEn: '',
    contentBn: '',
    contentEn: '',
    fileAttachment: '',
    attachmentFileName: '',
    externalUrl: '',
    isPinned: false
  });

  // Sidebar Feed & Notice Scroll Config State
  const boardCfg = data.noticeBoardConfig || {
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
    fallbackNews: []
  };

  const [newFeedItem, setNewFeedItem] = useState<Omit<NoticeSidebarFeedItem, 'id'>>({
    titleBn: '',
    dateBn: 'মাধ্যমিক শিক্ষা • বাংলা নোটিশ',
    url: 'https://banglanotice.com/category/education/secondary/',
    categoryBn: 'মাধ্যমিক শিক্ষা'
  });

  const showToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 3000);
  };

  const handleEditClick = (notice: NoticeItem) => {
    setEditingNotice(notice);
    setForm({
      titleBn: notice.titleBn || '',
      titleEn: notice.titleEn || '',
      refNo: notice.refNo || '',
      category: notice.category || 'general',
      date: notice.date || '',
      endDate: notice.endDate || 'চলমান',
      summaryBn: notice.summaryBn || '',
      summaryEn: notice.summaryEn || '',
      contentBn: notice.contentBn || '',
      contentEn: notice.contentEn || '',
      fileAttachment: notice.fileAttachment || '',
      attachmentFileName: notice.attachmentFileName || '',
      externalUrl: notice.externalUrl || '',
      isPinned: Boolean(notice.isPinned)
    });
    setIsAddingNew(false);
  };

  const handleAddNewClick = () => {
    setEditingNotice(null);
    const memoPrefix = data.profile.schoolCode
      ? `কোড-${toBnNum(data.profile.schoolCode)}`
      : data.profile.eiin
      ? `ইআইআইএন-${toBnNum(data.profile.eiin)}`
      : 'দপ্তর';
    const nextRef = `${memoPrefix}/নোটিশ/২০২৬/${toBnNum(101 + (data.notices?.length || 0))}`;
    setForm({
      titleBn: '',
      titleEn: '',
      refNo: nextRef,
      category: 'general',
      date: new Date().toLocaleDateString('bn-BD'),
      endDate: 'চলমান',
      summaryBn: '',
      summaryEn: '',
      contentBn: '',
      contentEn: '',
      fileAttachment: '',
      attachmentFileName: '',
      externalUrl: '',
      isPinned: false
    });
    setIsAddingNew(true);
  };

  useEffect(() => {
    const handleFocusEvent = (e: Event) => {
      const detail = (e as CustomEvent<ActionFocusEventDetail>).detail;
      if (detail?.moduleId === 'notices') {
        setActiveSubTab('notices');
        if (detail.autoOpenForm) {
          handleAddNewClick();
        }
      }
    };
    window.addEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
    return () => window.removeEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({
          ...prev,
          fileAttachment: reader.result as string,
          attachmentFileName: file.name
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titleBn || !form.contentBn) return;

    const payload = {
      ...form,
      summaryBn: form.summaryBn.trim() || form.contentBn.slice(0, 180)
    };

    if (editingNotice) {
      updateNotice(editingNotice.id, payload);
      showToast('নোটিশ সফলভাবে আপডেট করা হয়েছে!');
    } else {
      addNotice(payload);
      showToast('নতুন নোটিশ সফলভাবে প্রকাশ করা হয়েছে!');
    }
    setEditingNotice(null);
    setIsAddingNew(false);
  };

  const handleAddFallbackNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedItem.titleBn.trim()) return;
    const updatedList: NoticeSidebarFeedItem[] = [
      { ...newFeedItem, id: `bn-news-${Date.now()}` },
      ...(boardCfg.fallbackNews || [])
    ];
    updateNoticeBoardConfig({ fallbackNews: updatedList });
    setNewFeedItem({
      titleBn: '',
      dateBn: 'মাধ্যমিক শিক্ষা • বাংলা নোটিশ',
      url: boardCfg.feedSourceUrl || 'https://banglanotice.com/category/education/secondary/',
      categoryBn: 'মাধ্যমিক শিক্ষা'
    });
    showToast('সাইডবার খবর তালিকায় নতুন আইটেম যুক্ত হয়েছে!');
  };

  const handleDeleteFallbackNews = (id: string) => {
    const updatedList = (boardCfg.fallbackNews || []).filter((item) => item.id !== id);
    updateNoticeBoardConfig({ fallbackNews: updatedList });
    showToast('খবর আইটেমটি মুছে ফেলা হয়েছে।');
  };

  const handleClearFeedCache = () => {
    try {
      localStorage.removeItem('banglanotice_secondary_feed_cache_v1');
      showToast('লাইভ ফিড ক্যাশ ক্লিয়ার হয়েছে! নোটিশ পেইজে সর্বশেষ পোস্ট ফেচ হবে।');
    } catch {
      // ignore
    }
  };

  const getCategoryLabelBn = (cat: NoticeCategory) => {
    switch (cat) {
      case 'admission':
        return 'ভর্তি';
      case 'exam':
        return 'পরীক্ষা';
      case 'academic':
        return 'একাডেমিক';
      default:
        return 'সাধারণ';
    }
  };

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {savedToast && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Top Header & Sub-tab Switcher (Single Primary CTA) */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-100 p-0.5 rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveSubTab('notices')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'notices'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              নোটিশ তালিকা ({toBnNum(data.notices.length)})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('scroll_settings')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeSubTab === 'scroll_settings'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              স্ক্রল সেটিংস
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('sidebar_feed')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeSubTab === 'sidebar_feed'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>সাইডবার খবর</span>
            </button>
          </div>
        </div>

        {activeSubTab === 'notices' && (
          <button
            type="button"
            onClick={handleAddNewClick}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন নোটিশ</span>
          </button>
        )}
      </div>

      {/* Sub-Tab 2: Notice Scrolling Speed & Style Control */}
      {activeSubTab === 'scroll_settings' && (
        <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-4">
          <div className="border-b border-slate-100 pb-2.5">
            <h5 className="font-bold text-slate-900 text-sm">
              স্ক্রলিং গতি ও মোড
            </h5>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left: Top Notice Ticker Speed & Mode */}
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">
                  ১. উপরের নোটিশ টিকার
                </span>
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                  {boardCfg.tickerSpeedSeconds || 60}s
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  স্ক্রলিং ধরন
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      updateNoticeBoardConfig({ tickerScrollMode: 'continuous' });
                      showToast('ইনফিনিট লুপ স্ক্রল মোড চালু হয়েছে');
                    }}
                    className={`p-2.5 rounded-md border text-left transition-all cursor-pointer ${
                      (boardCfg.tickerScrollMode || 'continuous') === 'continuous'
                        ? 'border-slate-900 bg-white font-semibold text-slate-900'
                        : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    ইনফিনিট লুপ স্ক্রল
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      updateNoticeBoardConfig({ tickerScrollMode: 'step_slide' });
                      showToast('একটি করে লুপ স্লাইড মোড চালু হয়েছে');
                    }}
                    className={`p-2.5 rounded-md border text-left transition-all cursor-pointer ${
                      boardCfg.tickerScrollMode === 'step_slide'
                        ? 'border-slate-900 bg-white font-semibold text-slate-900'
                        : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    একটি করে স্লাইড
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700">
                    স্ক্রলিং গতি
                  </label>
                  <span className="font-mono tabular-nums font-bold text-slate-900">
                    {toBnNum(boardCfg.tickerSpeedSeconds || 60)} সেকেন্ড
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2.5">
                  {[
                    { label: '৯০ সে.', val: 90 },
                    { label: '৭৫ সে.', val: 75 },
                    { label: '৬০ সে.', val: 60 },
                    { label: '৪০ সে.', val: 40 }
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => {
                        updateNoticeBoardConfig({ tickerSpeedSeconds: preset.val });
                        showToast(`টিকার গতি ${toBnNum(preset.val)} সেকেন্ড সেট করা হয়েছে`);
                      }}
                      className={`px-2 py-1.5 rounded border text-[11px] font-semibold transition-all cursor-pointer ${
                        (boardCfg.tickerSpeedSeconds || 60) === preset.val
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <input
                  type="range"
                  min={20}
                  max={120}
                  step={5}
                  value={boardCfg.tickerSpeedSeconds || 60}
                  onChange={(e) =>
                    updateNoticeBoardConfig({ tickerSpeedSeconds: Number(e.target.value) })
                  }
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              <label className="flex items-center gap-2 p-2.5 rounded-md bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={boardCfg.tickerPauseOnHover !== false}
                  onChange={(e) =>
                    updateNoticeBoardConfig({ tickerPauseOnHover: e.target.checked })
                  }
                  className="w-4 h-4 accent-slate-900 rounded"
                />
                <span className="font-medium text-slate-800">
                  মাউস রাখলে স্ক্রলিং থামবে
                </span>
              </label>
            </div>

            {/* Right: Hero Notice Board Auto-Scroll Settings */}
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">
                  ২. হিরো নোটিশ বোর্ড
                </span>
                <span className="text-xs font-medium text-slate-600">
                  {boardCfg.heroNoticeAutoScroll !== false ? 'অটো-স্ক্রল চালু' : 'স্থির'}
                </span>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-md bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={boardCfg.heroNoticeAutoScroll !== false}
                  onChange={(e) => {
                    updateNoticeBoardConfig({ heroNoticeAutoScroll: e.target.checked });
                    showToast(
                      e.target.checked
                        ? 'হিরো নোটিশ বোর্ড অটো-স্ক্রল চালু হয়েছে'
                        : 'হিরো নোটিশ বোর্ড স্থির তালিকায় সেট হয়েছে'
                    );
                  }}
                  className="w-4 h-4 accent-slate-900 rounded"
                />
                <span className="font-medium text-slate-900">
                  উপর-নিচ ইনফিনিট লুপ স্ক্রল সক্রিয় করুন
                </span>
              </label>

              {boardCfg.heroNoticeAutoScroll !== false && (
                <div className="p-3 rounded-md bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-slate-700">
                      স্ক্রল গতি
                    </label>
                    <span className="font-mono tabular-nums font-bold text-slate-900">
                      {toBnNum(boardCfg.heroNoticeSpeedSeconds || 45)} সেকেন্ড
                    </span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={90}
                    step={5}
                    value={boardCfg.heroNoticeSpeedSeconds || 45}
                    onChange={(e) =>
                      updateNoticeBoardConfig({
                        heroNoticeSpeedSeconds: Number(e.target.value)
                      })
                    }
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'notices' && (
        <div data-action-anchor="notices-list" className="space-y-4 rounded-lg">
          {/* Notice Editor Form */}
          {(isAddingNew || editingNotice) && (
            <form
              onSubmit={handleSave}
              className="bg-white p-4 sm:p-5 rounded-lg border border-slate-200 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                <h5 className="font-bold text-sm text-slate-900">
                  {editingNotice ? 'নোটিশ সম্পাদনা' : 'নতুন নোটিশ'}
                </h5>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingNotice(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                <div className="md:col-span-2">
                  <label className="block font-semibold mb-1">শিরোনাম (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={form.titleBn}
                    onChange={(e) => setForm({ ...form, titleBn: e.target.value })}
                    placeholder="বার্ষিক পরীক্ষার সময়সূচি প্রকাশ"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ক্যাটাগরী *</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as NoticeCategory })
                    }
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white"
                  >
                    <option value="general">সাধারণ</option>
                    <option value="admission">ভর্তি</option>
                    <option value="exam">পরীক্ষা</option>
                    <option value="academic">একাডেমিক</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">স্মারক নম্বর</label>
                  <input
                    type="text"
                    value={form.refNo}
                    onChange={(e) => setForm({ ...form, refNo: e.target.value })}
                    placeholder="দপ্তর/প্রশা/২০২৬/১০৮"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">শিরোনাম (ইংরেজি)</label>
                  <input
                    type="text"
                    value={form.titleEn}
                    onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                    placeholder="Notice title in English"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">প্রকাশের তারিখ *</label>
                  <input
                    type="text"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    placeholder="২০-১০-২০২৬"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">শেষ তারিখ *</label>
                  <input
                    type="text"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    placeholder="৩০-১১-২০২৬ অথবা চলমান"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">সংক্ষিপ্ত সারসংক্ষেপ</label>
                <textarea
                  rows={2}
                  value={form.summaryBn}
                  onChange={(e) => setForm({ ...form, summaryBn: e.target.value })}
                  placeholder="নোটিশের মূল বক্তব্য সংক্ষেপে লিখুন..."
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">বিস্তারিত বিবরণ *</label>
                <textarea
                  rows={4}
                  required
                  value={form.contentBn}
                  onChange={(e) => setForm({ ...form, contentBn: e.target.value })}
                  placeholder="নোটিশের সম্পূর্ণ বিবরণ..."
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2 border-t border-slate-100">
                <div>
                  <label className="block font-semibold mb-1">ফাইল আপলোড</label>
                  <label className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200 hover:bg-slate-100 cursor-pointer text-slate-700 font-medium">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate">
                      {form.attachmentFileName || 'পিডিএফ বা ছবি নির্বাচন'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="block font-semibold mb-1">ফাইলের নাম</label>
                  <input
                    type="text"
                    value={form.attachmentFileName}
                    onChange={(e) =>
                      setForm({ ...form, attachmentFileName: e.target.value })
                    }
                    placeholder="Routine_2026.pdf"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">এক্সটার্নাল লিংক</label>
                  <input
                    type="text"
                    value={form.externalUrl}
                    onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                    placeholder="/admission/ বা https://..."
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    id="isPinned"
                    checked={form.isPinned}
                    onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
                    className="w-4 h-4 accent-slate-900 rounded"
                  />
                  <span className="font-medium text-slate-800">
                    জরুরি / পিনযুক্ত নোটিশ
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingNew(false);
                      setEditingNotice(null);
                    }}
                    className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 text-white font-semibold rounded-md hover:bg-slate-800 cursor-pointer"
                  >
                    {editingNotice ? 'আপডেট করুন' : 'প্রকাশ করুন'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* High-Density Notice Data Table with Three-Dot Row Menu */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
                <tr>
                  <th className="p-3 w-12 text-center">#</th>
                  <th className="p-3 w-24">ক্যাটাগরী</th>
                  <th className="p-3">শিরোনাম</th>
                  <th className="p-3 w-28">প্রকাশ</th>
                  <th className="p-3 w-28">শেষ তারিখ</th>
                  <th className="p-3 w-20 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.notices.map((n, index) => (
                  <tr key={n.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 text-center font-mono tabular-nums text-slate-400">
                      {toBnNum(String(index + 1).padStart(2, '0'))}
                    </td>
                    <td className="p-3 whitespace-nowrap text-slate-600 font-medium">
                      {getCategoryLabelBn(n.category)}
                    </td>
                    <td className="p-3 font-medium text-slate-900">
                      <div className="flex items-center gap-1.5">
                        {n.isPinned && (
                          <Pin className="w-3 h-3 text-rose-600 shrink-0 rotate-45" />
                        )}
                        <span className="font-semibold line-clamp-1">{n.titleBn}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                        {n.refNo && <span>{n.refNo}</span>}
                        {(n.fileAttachment || n.attachmentFileName) && (
                          <span className="text-slate-600 inline-flex items-center gap-0.5">
                            <Paperclip className="w-2.5 h-2.5" />
                            {n.attachmentFileName || 'সংযুক্তি'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {n.date}
                    </td>
                    <td className="p-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {n.endDate || 'চলমান'}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap relative">
                      {deleteConfirmId === n.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteNotice(n.id);
                              setDeleteConfirmId(null);
                              showToast('নোটিশটি মুছে ফেলা হয়েছে।');
                            }}
                            className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-semibold cursor-pointer"
                          >
                            মুছুন
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 rounded bg-slate-100 text-slate-700 text-[10px] font-medium cursor-pointer"
                          >
                            না
                          </button>
                        </div>
                      ) : (
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenActionMenuId((prev) => (prev === n.id ? null : n.id))
                            }
                            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
                            title="অ্যাকশন মেনু"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openActionMenuId === n.id && (
                            <div className="absolute right-0 top-full mt-1 z-30 w-32 bg-white rounded-lg border border-slate-200 shadow-md py-1 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  handleEditClick(n);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>সম্পাদনা</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  setDeleteConfirmId(n.id);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>মুছুন</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'sidebar_feed' && (
        /* Tab 3: Sidebar 'সর্বশেষ খবর' Widget Settings */
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
              <h5 className="font-bold text-sm text-slate-900">
                সাইডবার খবর উইজেট
              </h5>
              <button
                type="button"
                onClick={handleClearFeedCache}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium cursor-pointer self-start"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                <span>ক্যাশ রিফ্রেশ</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">উইজেট শিরোনাম (বাংলা)</label>
                <input
                  type="text"
                  value={boardCfg.sidebarTitleBn}
                  onChange={(e) =>
                    updateNoticeBoardConfig({ sidebarTitleBn: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">উইজেট সাব-টাইটেল</label>
                <input
                  type="text"
                  value={boardCfg.sidebarSubtitleBn}
                  onChange={(e) =>
                    updateNoticeBoardConfig({ sidebarSubtitleBn: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  সোর্স ক্যাটাগরী ইউআরএল (banglanotice.com)
                </label>
                <input
                  type="text"
                  value={boardCfg.feedSourceUrl}
                  onChange={(e) =>
                    updateNoticeBoardConfig({ feedSourceUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 focus:bg-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">সর্বোচ্চ পোস্ট সংখ্যা</label>
                  <input
                    type="number"
                    min={3}
                    max={15}
                    value={boardCfg.maxItems}
                    onChange={(e) =>
                      updateNoticeBoardConfig({
                        maxItems: Number(e.target.value) || 7
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ক্যাশ সময় (মিনিট)</label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={boardCfg.cacheMinutes}
                    onChange={(e) =>
                      updateNoticeBoardConfig({
                        cacheMinutes: Number(e.target.value) || 30
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="enableLiveFetch"
                checked={boardCfg.enableLiveFetch}
                onChange={(e) =>
                  updateNoticeBoardConfig({ enableLiveFetch: e.target.checked })
                }
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <label htmlFor="enableLiveFetch" className="font-semibold text-slate-800 cursor-pointer">
                অটোমেটিক লাইভ ফিড ফেচার সক্রিয় রাখুন (সক্রিয় থাকলে banglanotice.com হতে স্বয়ংক্রিয়ভাবে নতুন পোস্ট লোড করবে)
              </label>
            </div>
          </div>

          {/* Curated / Fallback News List Manager */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 space-y-4">
            <h5 className="font-bold text-sm text-slate-900">
              পিনকৃত / ফলব্যাক মাধ্যমিক শিক্ষা খবর তালিকা ({toBnNum((boardCfg.fallbackNews || []).length)}টি)
            </h5>

            <form
              onSubmit={handleAddFallbackNews}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
            >
              <div className="md:col-span-5">
                <input
                  type="text"
                  required
                  value={newFeedItem.titleBn}
                  onChange={(e) =>
                    setNewFeedItem({ ...newFeedItem, titleBn: e.target.value })
                  }
                  placeholder="খবরের শিরোনাম লিখুন..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={newFeedItem.dateBn}
                  onChange={(e) =>
                    setNewFeedItem({ ...newFeedItem, dateBn: e.target.value })
                  }
                  placeholder="তারিখ বা বিভাগ"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={newFeedItem.url}
                  onChange={(e) =>
                    setNewFeedItem({ ...newFeedItem, url: e.target.value })
                  }
                  placeholder="https://banglanotice.com/..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
                />
              </div>
              <div className="md:col-span-1">
                <button
                  type="submit"
                  className="w-full h-full py-2 px-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg flex items-center justify-center cursor-pointer"
                  title="যুক্ত করুন"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {(boardCfg.fallbackNews || []).map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="font-mono tabular-nums font-bold text-slate-400">
                      {toBnNum(String(idx + 1).padStart(2, '0'))}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate">
                        {item.titleBn}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{item.dateBn}</span>
                        <span>•</span>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-700 hover:underline inline-flex items-center gap-0.5 font-mono truncate max-w-xs"
                        >
                          <span>{item.url}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteFallbackNews(item.id)}
                    className="p-1.5 rounded hover:bg-red-100 text-red-600 cursor-pointer shrink-0"
                    title="মুছুন"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
