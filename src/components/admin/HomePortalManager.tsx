import React, { useState, useEffect } from 'react';
import { useSchool, PAGE_METADATA } from '../../context/SchoolContext';
import {
  SliderItem,
  ServiceBoxItem,
  ServiceBoxLink,
  PageRoute,
  SocialMediaPostItem,
  EmergencyHotlineRecord
} from '../../types/school';
import {
  ensureEmergencyHotlines,
  normalizeDialCodeFromNumber
} from '../../data/emergencyHotlinesData';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Images,
  LayoutGrid,
  Check,
  Share2,
  ThumbsUp,
  MessageCircle,
  ExternalLink,
  Globe,
  Radio,
  PhoneCall,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff
} from 'lucide-react';
import { ImageUploader } from './ImageUploader';

const AVAILABLE_ROUTES: PageRoute[] = [
  '/',
  '/about/',
  '/notices/',
  '/charter/',
  '/teachers/',
  '/committee/',
  '/students/',
  '/academics/',
  '/meritorious/',
  '/online-school/',
  '/admission/',
  '/admission/form',
  '/upobritti/form',
  '/fees/',
  '/facilities/',
  '/gallery/',
  '/contact/'
];

export const HomePortalManager: React.FC = () => {
  const {
    data,
    addSliderItem,
    updateSliderItem,
    deleteSliderItem,
    addServiceBox,
    updateServiceBox,
    deleteServiceBox,
    updateSocialMediaConfig,
    addSocialMediaPost,
    updateSocialMediaPost,
    deleteSocialMediaPost,
    addEmergencyHotline,
    updateEmergencyHotline,
    deleteEmergencyHotline,
    moveEmergencyHotline
  } = useSchool();

  // Emergency Helplines State
  const hotlinesList = ensureEmergencyHotlines(data.emergencyHotlines);
  const [newHotlineTitle, setNewHotlineTitle] = useState('');
  const [newHotlineNumber, setNewHotlineNumber] = useState('');
  const [newHotlineUrgent, setNewHotlineUrgent] = useState(false);
  const [newHotlinePublished, setNewHotlinePublished] = useState(true);
  const [editingHotlineId, setEditingHotlineId] = useState<string | null>(null);
  const [editHotlineDraft, setEditHotlineDraft] = useState<{
    titleBn: string;
    numberBn: string;
    urgent: boolean;
    published: boolean;
  }>({ titleBn: '', numberBn: '', urgent: false, published: true });

  const handleAddHotline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHotlineTitle.trim() || !newHotlineNumber.trim()) return;
    addEmergencyHotline({
      titleBn: newHotlineTitle.trim(),
      numberBn: newHotlineNumber.trim(),
      dialCode: normalizeDialCodeFromNumber(newHotlineNumber.trim()),
      urgent: newHotlineUrgent,
      published: newHotlinePublished
    });
    setNewHotlineTitle('');
    setNewHotlineNumber('');
    setNewHotlineUrgent(false);
    setNewHotlinePublished(true);
  };

  const startEditHotline = (item: EmergencyHotlineRecord) => {
    setEditingHotlineId(item.id);
    setEditHotlineDraft({
      titleBn: item.titleBn,
      numberBn: item.numberBn,
      urgent: Boolean(item.urgent),
      published: item.published !== false
    });
  };

  const saveEditHotline = (id: string) => {
    if (!editHotlineDraft.titleBn.trim() || !editHotlineDraft.numberBn.trim()) return;
    updateEmergencyHotline(id, {
      titleBn: editHotlineDraft.titleBn.trim(),
      numberBn: editHotlineDraft.numberBn.trim(),
      dialCode: normalizeDialCodeFromNumber(editHotlineDraft.numberBn.trim()),
      urgent: editHotlineDraft.urgent,
      published: editHotlineDraft.published
    });
    setEditingHotlineId(null);
  };

  // Social Media Config State (reactively synced when switching projects)
  const [socialConfigForm, setSocialConfigForm] = useState({
    pageUrl: data.socialMedia?.pageUrl || '',
    pageNameBn: data.socialMedia?.pageNameBn || data.profile.nameBn,
    followersBn: data.socialMedia?.followersBn || '২.৮ হাজার অনুসারী'
  });

  useEffect(() => {
    setSocialConfigForm({
      pageUrl: data.socialMedia?.pageUrl || '',
      pageNameBn: data.socialMedia?.pageNameBn || data.profile.nameBn,
      followersBn: data.socialMedia?.followersBn || '২.৮ হাজার অনুসারী'
    });
  }, [data.socialMedia, data.profile.nameBn]);
  const [isSocialSaved, setIsSocialSaved] = useState(false);

  // Social Post Editor State
  const [editingPost, setEditingPost] = useState<SocialMediaPostItem | null>(null);
  const [isAddingPost, setIsAddingPost] = useState(false);
  const [postForm, setPostForm] = useState<Omit<SocialMediaPostItem, 'id'>>({
    titleBn: '',
    contentBn: '',
    dateBn: 'আজকে',
    imageUrl: '',
    postUrl: '',
    likesBn: '১৫০',
    commentsBn: '২০',
    sharesBn: '৫'
  });

  const handleSaveSocialConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateSocialMediaConfig(socialConfigForm);
    setIsSocialSaved(true);
    setTimeout(() => setIsSocialSaved(false), 3000);
  };

  const handleOpenAddPost = () => {
    setEditingPost(null);
    setPostForm({
      titleBn: '',
      contentBn: '',
      dateBn: 'আজকে',
      imageUrl: data.profile.heroBannerUrl || '',
      postUrl: socialConfigForm.pageUrl,
      likesBn: '১৫০',
      commentsBn: '২০',
      sharesBn: '৫'
    });
    setIsAddingPost(true);
  };

  const handleOpenEditPost = (post: SocialMediaPostItem) => {
    setEditingPost(post);
    setPostForm({
      titleBn: post.titleBn,
      contentBn: post.contentBn,
      dateBn: post.dateBn,
      imageUrl: post.imageUrl,
      postUrl: post.postUrl || socialConfigForm.pageUrl,
      likesBn: post.likesBn || '১০০',
      commentsBn: post.commentsBn || '১৫',
      sharesBn: post.sharesBn || '৫'
    });
    setIsAddingPost(true);
  };

  const handleSavePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.titleBn || !postForm.contentBn) return;

    if (editingPost) {
      updateSocialMediaPost(editingPost.id, postForm);
    } else {
      addSocialMediaPost(postForm);
    }
    setEditingPost(null);
    setIsAddingPost(false);
  };

  // Slider Editor State
  const [editingSlide, setEditingSlide] = useState<SliderItem | null>(null);
  const [isAddingSlide, setIsAddingSlide] = useState(false);
  const [slideForm, setSlideForm] = useState<Omit<SliderItem, 'id'>>({
    titleBn: '',
    titleEn: '',
    subtitleBn: '',
    subtitleEn: '',
    badgeBn: 'ক্যাম্পাস হাইলাইট',
    imageUrl: '',
    ctaTextBn: 'বিস্তারিত দেখুন',
    ctaRoute: '/about/'
  });

  // Service Box Editor State
  const [editingBox, setEditingBox] = useState<ServiceBoxItem | null>(null);
  const [isAddingBox, setIsAddingBox] = useState(false);
  const [boxForm, setBoxForm] = useState<Omit<ServiceBoxItem, 'id'>>({
    titleBn: '',
    titleEn: '',
    headerColor: '#047857',
    iconType: 'students',
    customIconUrl: '',
    links: [
      { id: 'l-new-1', labelBn: 'নতুন সেবা লিংক ১', labelEn: 'Service Link 1', route: '/about/' }
    ],
    footerBtnTextBn: 'বিস্তারিত পেজে যান',
    footerRoute: '/about/'
  });

  const handleOpenAddSlide = () => {
    setEditingSlide(null);
    setSlideForm({
      titleBn: '',
      titleEn: '',
      subtitleBn: '',
      subtitleEn: '',
      badgeBn: 'ক্যাম্পাস হাইলাইট',
      imageUrl: data.profile.heroBannerUrl,
      ctaTextBn: 'বিস্তারিত দেখুন',
      ctaRoute: '/about/'
    });
    setIsAddingSlide(true);
  };

  const handleOpenEditSlide = (slide: SliderItem) => {
    setEditingSlide(slide);
    setSlideForm({
      titleBn: slide.titleBn,
      titleEn: slide.titleEn,
      subtitleBn: slide.subtitleBn,
      subtitleEn: slide.subtitleEn,
      badgeBn: slide.badgeBn,
      imageUrl: slide.imageUrl,
      ctaTextBn: slide.ctaTextBn,
      ctaRoute: slide.ctaRoute
    });
    setIsAddingSlide(false);
  };

  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.titleBn || !slideForm.imageUrl) return;
    if (editingSlide) {
      updateSliderItem(editingSlide.id, slideForm);
    } else {
      addSliderItem(slideForm);
    }
    setEditingSlide(null);
    setIsAddingSlide(false);
  };

  const handleOpenAddBox = () => {
    setEditingBox(null);
    setBoxForm({
      titleBn: '',
      titleEn: '',
      headerColor: '#047857',
      iconType: 'students',
      customIconUrl: '',
      links: [
        { id: `lnk-${Date.now()}-1`, labelBn: 'সেবা লিংক ১', labelEn: 'Service Link 1', route: '/about/' },
        { id: `lnk-${Date.now()}-2`, labelBn: 'সেবা লিংক ২', labelEn: 'Service Link 2', route: '/notices/' }
      ],
      footerBtnTextBn: 'বিস্তারিত পেজে যান',
      footerRoute: '/about/'
    });
    setIsAddingBox(true);
  };

  const handleOpenEditBox = (box: ServiceBoxItem) => {
    setEditingBox(box);
    setBoxForm({
      titleBn: box.titleBn,
      titleEn: box.titleEn,
      headerColor: box.headerColor,
      iconType: box.iconType,
      customIconUrl: box.customIconUrl || '',
      links: [...box.links],
      footerBtnTextBn: box.footerBtnTextBn,
      footerRoute: box.footerRoute
    });
    setIsAddingBox(false);
  };

  const handleAddBoxLink = () => {
    setBoxForm((prev) => ({
      ...prev,
      links: [
        ...prev.links,
        {
          id: `lnk-${Date.now()}`,
          labelBn: '',
          labelEn: '',
          route: '/notices/'
        }
      ]
    }));
  };

  const handleUpdateBoxLink = (idx: number, update: Partial<ServiceBoxLink>) => {
    setBoxForm((prev) => ({
      ...prev,
      links: prev.links.map((l, i) => (i === idx ? { ...l, ...update } : l))
    }));
  };

  const handleRemoveBoxLink = (idx: number) => {
    setBoxForm((prev) => ({
      ...prev,
      links: prev.links.filter((_, i) => i !== idx)
    }));
  };

  const handleSaveBox = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boxForm.titleBn) return;
    if (editingBox) {
      updateServiceBox(editingBox.id, boxForm);
    } else {
      addServiceBox(boxForm);
    }
    setEditingBox(null);
    setIsAddingBox(false);
  };

  return (
    <div className="space-y-8 text-xs text-slate-700">
      {/* 1. Smart Photo Slider Manager */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div className="flex items-center gap-2">
            <Images className="w-5 h-5 text-emerald-700" />
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                ১. হোম পেজ স্মার্ট ফটো স্লাইডার ব্যবস্থাপনা ({data.sliderItems.length}টি স্লাইড)
              </h4>
              <p className="text-slate-500">
                নোটিশ স্ক্রলারের নিচে বাম কলামে প্রদর্শিত অটো-স্লাইডিং ছবিসমূহ ও বাটন এখান থেকে নিয়ন্ত্রণ করুন।
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAddSlide}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন স্লাইড যোগ করুন</span>
          </button>
        </div>

        {(isAddingSlide || editingSlide) && (
          <form
            onSubmit={handleSaveSlide}
            className="p-5 bg-slate-50 rounded-xl border-2 border-emerald-600 space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-2">
              <h5 className="font-bold text-sm text-emerald-950">
                {editingSlide ? `স্লাইড সম্পাদনা: ${editingSlide.titleBn}` : 'নতুন ফটো স্লাইড যুক্ত করুন'}
              </h5>
              <button
                type="button"
                onClick={() => {
                  setEditingSlide(null);
                  setIsAddingSlide(false);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">স্লাইডের প্রধান শিরোনাম (বাংলায়) *</label>
                <input
                  type="text"
                  required
                  value={slideForm.titleBn}
                  onChange={(e) => setSlideForm({ ...slideForm, titleBn: e.target.value })}
                  placeholder="যেমন: আমাদের শিক্ষাপ্রতিষ্ঠানে স্বাগতম"
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">টপ ব্যাজ টেক্সট (Badge)</label>
                <input
                  type="text"
                  value={slideForm.badgeBn}
                  onChange={(e) => setSlideForm({ ...slideForm, badgeBn: e.target.value })}
                  placeholder="যেমন: অনলাইন ভর্তি ২০২৬"
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">সাব-টাইটেল / সংক্ষিপ্ত বিবরণ (বাংলায়) *</label>
              <textarea
                rows={2}
                required
                value={slideForm.subtitleBn}
                onChange={(e) => setSlideForm({ ...slideForm, subtitleBn: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">বাটন টেক্সট (CTA Button)</label>
                <input
                  type="text"
                  value={slideForm.ctaTextBn}
                  onChange={(e) => setSlideForm({ ...slideForm, ctaTextBn: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">বাটনের গন্তব্য পেজ (Target Page)</label>
                <select
                  value={slideForm.ctaRoute}
                  onChange={(e) => setSlideForm({ ...slideForm, ctaRoute: e.target.value as PageRoute })}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  {AVAILABLE_ROUTES.map((r) => (
                    <option key={r} value={r}>
                      {PAGE_METADATA[r].titleBn} ({r})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <ImageUploader
              label="স্লাইডার ছবি আপলোড করুন *"
              value={slideForm.imageUrl}
              onChange={(val) => setSlideForm({ ...slideForm, imageUrl: val })}
              previewShape="banner"
              maxWidth={1400}
              helperText="এক্সপোর্ট জিপে /assets/images/ ফোল্ডারে স্বয়ংক্রিয়ভাবে যুক্ত হবে।"
            />

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => {
                  setEditingSlide(null);
                  setIsAddingSlide(false);
                }}
                className="px-4 py-2 bg-slate-200 rounded-lg font-semibold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 cursor-pointer"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.sliderItems.map((slide, idx) => (
            <div
              key={slide.id}
              className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between"
            >
              <div className="relative h-36 bg-slate-900">
                <img src={slide.imageUrl} alt={slide.titleBn} className="w-full h-full object-cover opacity-80" />
                <span className="absolute top-2 left-2 bg-emerald-900 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded">
                  স্লাইড #{idx + 1} · {slide.badgeBn}
                </span>
              </div>
              <div className="p-3.5 space-y-1">
                <h5 className="font-bold text-slate-900 text-sm">{slide.titleBn}</h5>
                <p className="text-slate-500 line-clamp-2">{slide.subtitleBn}</p>
                <div className="pt-2 flex items-center justify-between border-t border-slate-200/80 mt-2">
                  <span className="font-mono text-[11px] text-emerald-800">
                    বাটন: {slide.ctaTextBn} ({slide.ctaRoute})
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditSlide(slide)}
                      className="p-1.5 rounded hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="সম্পাদনা"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSliderItem(slide.id)}
                      className="p-1.5 rounded hover:bg-red-100 text-red-600 cursor-pointer"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Smart Portal Service Boxes Manager */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-emerald-700" />
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                ২. প্রাতিষ্ঠানিক সেবা ও তথ্য বাতায়ন বক্সসমূহ ({data.serviceBoxes.length}টি সেবাবক্স)
              </h4>
              <p className="text-slate-500">
                সরকারি তথ্য বাতায়নের আদলে তৈরি সেবাবক্সগুলোর শিরোনাম, হেডার রঙ, আইকন ও ভেতরের টিকমার্ক লিংকসমূহ সম্পাদনা করুন।
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAddBox}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন সেবাবক্স যোগ করুন</span>
          </button>
        </div>

        {(isAddingBox || editingBox) && (
          <form
            onSubmit={handleSaveBox}
            className="p-5 bg-slate-50 rounded-xl border-2 border-emerald-600 space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-2">
              <h5 className="font-bold text-sm text-emerald-950">
                {editingBox ? `সেবাবক্স সম্পাদনা: ${editingBox.titleBn}` : 'নতুন সেবাবক্স যুক্ত করুন'}
              </h5>
              <button
                type="button"
                onClick={() => {
                  setEditingBox(null);
                  setIsAddingBox(false);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-1">বক্সের শিরোনাম (বাংলায়) *</label>
                <input
                  type="text"
                  required
                  value={boxForm.titleBn}
                  onChange={(e) => setBoxForm({ ...boxForm, titleBn: e.target.value })}
                  placeholder="যেমন: শিক্ষার্থীদের কর্ণার"
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">হেডার বারের রঙ (Header Color)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={boxForm.headerColor}
                    onChange={(e) => setBoxForm({ ...boxForm, headerColor: e.target.value })}
                    className="w-10 h-9 rounded border cursor-pointer"
                  />
                  <input
                    type="text"
                    value={boxForm.headerColor}
                    onChange={(e) => setBoxForm({ ...boxForm, headerColor: e.target.value })}
                    className="flex-1 px-3 py-2 border rounded-lg bg-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">ডিফল্ট আইকন স্টাইল</label>
                <select
                  value={boxForm.iconType}
                  onChange={(e) =>
                    setBoxForm({
                      ...boxForm,
                      iconType: e.target.value as ServiceBoxItem['iconType']
                    })
                  }
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="students">শিক্ষার্থী কর্ণার আইকন</option>
                  <option value="teachers">শিক্ষক কর্ণার আইকন</option>
                  <option value="downloads">ডাউনলোড আইকন</option>
                  <option value="academic">একাডেমিক ক্যালেন্ডার আইকন</option>
                  <option value="committee">প্রশাসনিক ও কমিটি আইকন</option>
                  <option value="facilities">অবকাঠামো ও ভবন আইকন</option>
                </select>
              </div>
            </div>

            <ImageUploader
              label="অথবা কাস্টম বক্স আইকন আপলোড করুন (ঐচ্ছিক)"
              value={boxForm.customIconUrl || ''}
              onChange={(val) => setBoxForm({ ...boxForm, customIconUrl: val })}
              previewShape="rounded"
              maxWidth={256}
              helperText="আপলোড করলে ডিফল্ট ভেক্টর আইকনের পরিবর্তে এই ছবিটি প্রদর্শিত হবে এবং জিপে যুক্ত হবে।"
            />

            {/* Links inside Box */}
            <div className="space-y-2 pt-2 border-t">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-900">বক্সের ভেতরের লিংক তালিকা (✓ আইকনসহ)</label>
                <button
                  type="button"
                  onClick={handleAddBoxLink}
                  className="px-3 py-1 bg-emerald-100 text-emerald-900 font-bold rounded hover:bg-emerald-200 cursor-pointer"
                >
                  + নতুন লিংক যোগ
                </button>
              </div>

              {boxForm.links.map((lnk, idx) => (
                <div key={lnk.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2 rounded-lg border">
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      required
                      value={lnk.labelBn}
                      onChange={(e) => handleUpdateBoxLink(idx, { labelBn: e.target.value })}
                      placeholder="লিংকের নাম (যেমন: পরীক্ষার রুটিন)"
                      className="w-full px-2.5 py-1.5 border rounded"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <select
                      value={lnk.route}
                      onChange={(e) =>
                        handleUpdateBoxLink(idx, { route: e.target.value as PageRoute })
                      }
                      className="w-full px-2.5 py-1.5 border rounded"
                    >
                      {AVAILABLE_ROUTES.map((r) => (
                        <option key={r} value={r}>
                          {PAGE_METADATA[r].titleBn} ({r})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemoveBoxLink(idx)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
              <div>
                <label className="block font-semibold mb-1">নিচের বাটনের লেখা (Footer Button)</label>
                <input
                  type="text"
                  value={boxForm.footerBtnTextBn}
                  onChange={(e) => setBoxForm({ ...boxForm, footerBtnTextBn: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">নিচের বাটনের গন্তব্য পেজ</label>
                <select
                  value={boxForm.footerRoute}
                  onChange={(e) =>
                    setBoxForm({ ...boxForm, footerRoute: e.target.value as PageRoute })
                  }
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  {AVAILABLE_ROUTES.map((r) => (
                    <option key={r} value={r}>
                      {PAGE_METADATA[r].titleBn} ({r})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => {
                  setEditingBox(null);
                  setIsAddingBox(false);
                }}
                className="px-4 py-2 bg-slate-200 rounded-lg font-semibold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 cursor-pointer"
              >
                সেবাবক্স সংরক্ষণ করুন
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.serviceBoxes.map((box) => (
            <div key={box.id} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between">
              <div>
                <div
                  style={{ backgroundColor: box.headerColor }}
                  className="px-4 py-2.5 text-white font-bold text-sm flex items-center justify-between"
                >
                  <span>☰ {box.titleBn}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditBox(box)}
                      className="p-1 rounded bg-white/20 hover:bg-white/30 text-white cursor-pointer"
                      title="সম্পাদনা"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteServiceBox(box.id)}
                      className="p-1 rounded bg-white/20 hover:bg-red-600 text-white cursor-pointer"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <ul className="p-3.5 space-y-1.5">
                  {box.links.map((l) => (
                    <li key={l.id} className="flex items-center justify-between text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{l.labelBn}</span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{l.route}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="px-3.5 py-2 bg-white border-t border-slate-200 text-[11px] text-slate-500 flex justify-between">
                <span>বাটন: {box.footerBtnTextBn}</span>
                <span className="font-mono text-emerald-800">{box.footerRoute}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Official Facebook Page & Social Media Activity Manager */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-bold text-base shadow-2xs">
              f
            </span>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                ৩. অফিসিয়াল ফেসবুক পেজ ও লাইভ পোস্ট ফিড ব্যবস্থাপনা ({(data.socialMedia?.posts || []).length}টি পোস্ট)
              </h4>
              <p className="text-slate-500">
                সিএমএসে আপনার প্রতিষ্ঠানের নিজস্ব ফেসবুক পেজের লিংক ও পোস্টসমূহ দিন। হোমপেজের লাইভ টাইমলাইন ও ফেসবুক পোস্ট কার্ডে সরাসরি এই পেজের তথ্য প্রদর্শিত হবে।
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAddPost}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold rounded-lg cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন ফেসবুক পোস্ট যোগ করুন</span>
          </button>
        </div>

        {/* Facebook Page Configuration Form */}
        <form onSubmit={handleSaveSocialConfig} className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
              <Globe className="w-4 h-4 text-[#1877F2]" />
              <span>অফিশিয়াল ফেসবুক পেজ সেটিংস</span>
            </div>
            {isSocialSaved && (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full animate-fade-in">
                ✓ পেজ তথ্য সংরক্ষিত হয়েছে
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1 text-[11px] text-slate-700">
                অফিসিয়াল ফেসবুক পেজের URL * (যেমন: https://www.facebook.com/your-school)
              </label>
              <input
                type="url"
                required
                value={socialConfigForm.pageUrl}
                onChange={(e) => setSocialConfigForm({ ...socialConfigForm, pageUrl: e.target.value })}
                placeholder="https://www.facebook.com/..."
                className="w-full px-3 py-2 border rounded-lg bg-white text-xs font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[11px] text-slate-700">
                অনুসারী সংখ্যা / ট্যাগলাইন (বাংলায়)
              </label>
              <input
                type="text"
                value={socialConfigForm.followersBn}
                onChange={(e) => setSocialConfigForm({ ...socialConfigForm, followersBn: e.target.value })}
                placeholder="যেমন: ৩.২ হাজার অনুসারী"
                className="w-full px-3 py-2 border rounded-lg bg-white text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <p className="text-[11px] text-slate-500">
              * হোমপেজের লাইভ টাইমলাইন প্লাগইন স্বয়ংক্রিয়ভাবে এই পেজ থেকে পোস্ট প্রদর্শন করবে।
            </p>
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold rounded-lg text-xs cursor-pointer shadow-2xs"
            >
              পেজ সেটিংস সংরক্ষণ করুন
            </button>
          </div>
        </form>

        {/* Add/Edit Facebook Post Modal Form */}
        {isAddingPost && (
          <form
            onSubmit={handleSavePost}
            className="p-5 bg-slate-50 rounded-xl border-2 border-[#1877F2] space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-2">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-bold text-xs">
                  f
                </span>
                <h5 className="font-bold text-sm text-slate-900">
                  {editingPost ? `পোস্ট সম্পাদনা: ${editingPost.titleBn}` : 'নতুন ফেসবুক পোস্ট কার্ড যুক্ত করুন'}
                </h5>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingPost(null);
                  setIsAddingPost(false);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">পোস্টের শিরোনাম / বিষয়বস্তু *</label>
                <input
                  type="text"
                  required
                  value={postForm.titleBn}
                  onChange={(e) => setPostForm({ ...postForm, titleBn: e.target.value })}
                  placeholder="যেমন: বার্ষিক ক্রীড়া প্রতিযোগিতা ২০২৬ ও কৃতি সংবর্ধনা"
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">প্রকাশের সময়কাল / তারিখ (বাংলায়) *</label>
                <input
                  type="text"
                  required
                  value={postForm.dateBn}
                  onChange={(e) => setPostForm({ ...postForm, dateBn: e.target.value })}
                  placeholder="যেমন: ২ দিন আগে, গতকাল, বা ২০ অক্টোবর ২০২৬"
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">পোস্টের সম্পূর্ণ বিবরণ / ক্যাপশন *</label>
              <textarea
                rows={3}
                required
                value={postForm.contentBn}
                onChange={(e) => setPostForm({ ...postForm, contentBn: e.target.value })}
                placeholder="ফেসবুক পেজে দেওয়া মূল পোস্টের ক্যাপশন লিখুন..."
                className="w-full px-3 py-2 border rounded-lg bg-white text-xs leading-relaxed"
              />
            </div>

            <ImageUploader
              label="পোস্টের ছবি আপলোড করুন *"
              value={postForm.imageUrl}
              onChange={(url) => setPostForm({ ...postForm, imageUrl: url })}
              previewShape="banner"
              maxWidth={900}
              helperText="ফেসবুক পোস্ট কার্ডে ১৬:৯ অনুপাতে চমৎকারভাবে প্রদর্শিত হবে।"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">সরাসরি ফেসবুক পোস্টের লিঙ্ক (ঐচ্ছিক)</label>
                <input
                  type="url"
                  value={postForm.postUrl || ''}
                  onChange={(e) => setPostForm({ ...postForm, postUrl: e.target.value })}
                  placeholder="যেমন: https://www.facebook.com/your-institution/posts/123..."
                  className="w-full px-3 py-2 border rounded-lg bg-white font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold mb-1 text-[11px]">লাইক সংখ্যা</label>
                  <input
                    type="text"
                    value={postForm.likesBn || '১৫০'}
                    onChange={(e) => setPostForm({ ...postForm, likesBn: e.target.value })}
                    className="w-full px-2.5 py-1.5 border rounded-lg bg-white text-center"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[11px]">মন্তব্য সংখ্যা</label>
                  <input
                    type="text"
                    value={postForm.commentsBn || '২০'}
                    onChange={(e) => setPostForm({ ...postForm, commentsBn: e.target.value })}
                    className="w-full px-2.5 py-1.5 border rounded-lg bg-white text-center"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[11px]">শেয়ার সংখ্যা</label>
                  <input
                    type="text"
                    value={postForm.sharesBn || '৫'}
                    onChange={(e) => setPostForm({ ...postForm, sharesBn: e.target.value })}
                    className="w-full px-2.5 py-1.5 border rounded-lg bg-white text-center"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => {
                  setEditingPost(null);
                  setIsAddingPost(false);
                }}
                className="px-4 py-2 bg-slate-200 rounded-lg font-semibold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#1877F2] text-white font-bold rounded-lg hover:bg-[#166FE5] cursor-pointer shadow-2xs"
              >
                ফেসবুক পোস্ট সংরক্ষণ করুন
              </button>
            </div>
          </form>
        )}

        {/* List of Configured Facebook Posts */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data.socialMedia?.posts || []).map((post, idx) => (
            <div
              key={post.id}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col justify-between hover:border-[#1877F2] transition-colors"
            >
              <div>
                <div className="px-3.5 py-2.5 bg-slate-50 border-b flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-bold text-[#1877F2]">পোস্ট #{idx + 1}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500 truncate">{post.dateBn}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditPost(post)}
                      className="p-1 rounded bg-slate-200 hover:bg-[#1877F2] hover:text-white text-slate-700 cursor-pointer transition-colors"
                      title="সম্পাদনা"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSocialMediaPost(post.id)}
                      className="p-1 rounded bg-slate-200 hover:bg-red-600 hover:text-white text-slate-700 cursor-pointer transition-colors"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="h-32 bg-slate-100 overflow-hidden relative">
                  <img
                    src={post.imageUrl || data.profile.heroBannerUrl}
                    alt={post.titleBn}
                    className="w-full h-full object-cover"
                  />
                  {post.postUrl && (
                    <a
                      href={post.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/75 text-white text-[10px] font-semibold backdrop-blur-xs flex items-center gap-1"
                    >
                      <span>ফেসবুকে দেখুন</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>

                <div className="p-3">
                  <h5 className="font-bold text-slate-900 text-xs line-clamp-1 mb-1">
                    {post.titleBn}
                  </h5>
                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {post.contentBn}
                  </p>
                </div>
              </div>

              <div className="px-3 py-2 bg-slate-50 border-t flex items-center justify-between text-[10.5px] text-slate-500">
                <span className="inline-flex items-center gap-2.5 font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3 text-slate-500" />
                    {post.likesBn || '১৫০'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="w-3 h-3 text-slate-500" />
                    {post.commentsBn || '২০'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Share2 className="w-3 h-3 text-slate-500" />
                    {post.sharesBn || '৫'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                  <Check className="w-3 h-3" />
                  একটিভ পোস্ট
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 4: Emergency Helplines Manager (Red-Green 2-Column Poster Card) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#006A4E] text-white flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                ৪. জরুরি সেবা নম্বরসমূহ ব্যবস্থাপনা (জাতীয় হেল্পলাইন পোস্টার কার্ড)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                হোমপেজের ডান সাইডবারে লাল-সবুজ ২-কলাম পোস্টার কার্ড ও যোগাযোগ পাতায় প্রদর্শিত নম্বর, ক্রম ও প্রকাশনা নিয়ন্ত্রণ করুন।
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
              প্রকাশিত: {hotlinesList.filter((h) => h.published !== false).length} / {hotlinesList.length}
            </span>
          </div>
        </div>

        {/* Add New Hotline Form */}
        <form
          onSubmit={handleAddHotline}
          className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              সেবার নাম (বাংলায়) *
            </label>
            <input
              type="text"
              value={newHotlineTitle}
              onChange={(e) => setNewHotlineTitle(e.target.value)}
              placeholder="যেমন: জাতীয় জরুরি সেবা"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              required
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              হেল্পলাইন নম্বর *{' '}
              {newHotlineNumber.trim() && (
                <span className="font-mono text-emerald-700 font-normal">
                  (tel:{normalizeDialCodeFromNumber(newHotlineNumber) || '—'})
                </span>
              )}
            </label>
            <input
              type="text"
              value={newHotlineNumber}
              onChange={(e) => setNewHotlineNumber(e.target.value)}
              placeholder="৯৯৯ বা ১৬২৬৩"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              required
            />
          </div>
          <div className="md:col-span-2 flex flex-col gap-1.5 pb-1">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newHotlineUrgent}
                onChange={(e) => setNewHotlineUrgent(e.target.checked)}
                className="accent-red-700"
              />
              <span>লাল টাইল (জরুরি)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newHotlinePublished}
                onChange={(e) => setNewHotlinePublished(e.target.checked)}
                className="accent-emerald-700"
              />
              <span>প্রকাশিত</span>
            </label>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#006A4E] hover:bg-[#004D38] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>যুক্ত করুন</span>
            </button>
          </div>
        </form>

        {/* Hotlines List */}
        {hotlinesList.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500 border border-dashed border-slate-300 rounded-xl">
            কোনো জরুরি সেবা নম্বর যুক্ত নেই। উপরের ফরম থেকে নতুন হেল্পলাইন যুক্ত করুন।
          </div>
        ) : (
          <div className="space-y-2">
            {hotlinesList.map((item, idx) => {
              const isEditing = editingHotlineId === item.id;
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                    item.published === false
                      ? 'bg-slate-50 border-slate-200 opacity-70'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={editHotlineDraft.titleBn}
                        onChange={(e) =>
                          setEditHotlineDraft((prev) => ({ ...prev, titleBn: e.target.value }))
                        }
                        className="sm:col-span-5 px-2.5 py-1.5 rounded border border-slate-300 text-xs font-semibold"
                        placeholder="সেবার নাম"
                      />
                      <input
                        type="text"
                        value={editHotlineDraft.numberBn}
                        onChange={(e) =>
                          setEditHotlineDraft((prev) => ({ ...prev, numberBn: e.target.value }))
                        }
                        className="sm:col-span-3 px-2.5 py-1.5 rounded border border-slate-300 text-xs font-mono"
                        placeholder="নম্বর"
                      />
                      <label className="sm:col-span-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editHotlineDraft.urgent}
                          onChange={(e) =>
                            setEditHotlineDraft((prev) => ({ ...prev, urgent: e.target.checked }))
                          }
                          className="accent-red-700"
                        />
                        <span>লাল টাইল</span>
                      </label>
                      <div className="sm:col-span-2 flex items-center gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => saveEditHotline(item.id)}
                          className="px-2.5 py-1.5 rounded bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          সংরক্ষণ
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingHotlineId(null)}
                          className="px-2 py-1.5 rounded bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          বাতিল
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs font-extrabold font-mono shrink-0 text-white ${
                            item.urgent ? 'bg-[#C62828]' : 'bg-[#006A4E]'
                          }`}
                        >
                          {item.numberBn}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {item.titleBn}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            tel:{item.dialCode} · {item.urgent ? 'লাল (জরুরি)' : 'সবুজ (সাধারণ)'} ·{' '}
                            {item.published !== false ? 'প্রকাশিত' : 'অপ্রকাশিত'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveEmergencyHotline(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                          title="উপরে নিন"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-slate-700" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveEmergencyHotline(idx, 'down')}
                          disabled={idx === hotlinesList.length - 1}
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                          title="নিচে নিন"
                        >
                          <ArrowDown className="w-3.5 h-3.5 text-slate-700" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateEmergencyHotline(item.id, {
                              published: item.published === false
                            })
                          }
                          className={`p-1.5 rounded border cursor-pointer ${
                            item.published !== false
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                          }`}
                          title={item.published !== false ? 'অপ্রকাশিত করুন' : 'প্রকাশ করুন'}
                        >
                          {item.published !== false ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditHotline(item)}
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                          title="সম্পাদনা"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEmergencyHotline(item.id)}
                          className="p-1.5 rounded border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
