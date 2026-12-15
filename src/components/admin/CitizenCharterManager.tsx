import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { CitizenCharterCategory, CitizenCharterService } from '../../types/school';
import { CHARTER_CATEGORIES } from '../public/CitizenCharter';
import {
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  FileCheck,
  MapPin,
  Search,
  Layers,
  Settings2,
  Upload,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

function toBanglaDigits(n: number | string): string {
  return String(n)
    .padStart(2, '0')
    .replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

const EMPTY_FORM: Omit<CitizenCharterService, 'id' | 'sl'> = {
  category: 'admission_academic',
  serviceNameBn: '',
  serviceNameEn: '',
  locationBn: 'অফিস কক্ষ',
  documentsBn: '',
  recipientBn: 'শিক্ষার্থী ও অভিভাবক',
  processBn: '',
  responsibleOfficerBn: 'অফিস কক্ষ / প্রধান শিক্ষক',
  requiredTimeBn: '',
  feeBn: 'সরকারি বিধি মোতাবেক'
};

export const CitizenCharterManager: React.FC = () => {
  const {
    data,
    updateCharterConfig,
    addCharterService,
    updateCharterService,
    deleteCharterService,
    moveCharterService,
    resetCitizenCharter
  } = useSchool();

  const [selectedCategory, setSelectedCategory] = useState<'all' | CitizenCharterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showPageConfig, setShowPageConfig] = useState(false);
  const [newForm, setNewForm] = useState<Omit<CitizenCharterService, 'id' | 'sl'>>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<CitizenCharterService>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const services = data.citizenCharter || [];
  const cfg = data.charterConfig;

  const dynamicCategories = CHARTER_CATEGORIES.map((cat) => ({
    ...cat,
    titleBn: cfg?.categoryTitles?.[cat.id] || cat.titleBn
  }));

  const filteredServices = services.filter((s) => {
    const catMatch =
      selectedCategory === 'all' || (s.category || 'admission_academic') === selectedCategory;
    if (!catMatch) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.serviceNameBn.toLowerCase().includes(q) ||
      (s.locationBn || '').toLowerCase().includes(q) ||
      (s.documentsBn || '').toLowerCase().includes(q) ||
      (s.responsibleOfficerBn || '').toLowerCase().includes(q)
    );
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.serviceNameBn.trim()) return;
    addCharterService({
      ...newForm,
      serviceNameEn: newForm.serviceNameEn || newForm.serviceNameBn
    });
    setNewForm(EMPTY_FORM);
    setIsAdding(false);
  };

  const startEdit = (item: CitizenCharterService) => {
    const itemId = item.id || `cc-${item.sl}`;
    setEditingId(itemId);
    setEditForm({ ...item });
  };

  const saveEdit = (id: string) => {
    if (!editForm.serviceNameBn?.trim()) return;
    updateCharterService(id, editForm);
    setEditingId(null);
    setEditForm({});
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCharterConfig({ pdfUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-700" />
              <h3 className="font-bold text-slate-900 text-base">
                আদর্শ সিটিজেন চার্টার ম্যানেজার ({toBanglaDigits(services.length)}টি সেবা)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              সিটিজেন চার্টার পেইজের হেডার, ব্যাজ, পিডিএফ ফাইল, ৪টি ক্যাটাগরির নাম, অভিযোগ সেল এবং ৭টি কলামের সকল সেবা ১০০% ডাইনামিকভাবে এখান থেকে নিয়ন্ত্রণ করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPageConfig(!showPageConfig)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5 text-amber-700" />
              <span>পেইজ হেডার, ক্যাটাগরি ও পিডিএফ সেটিংস</span>
              {showPageConfig ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>ডিফল্ট ২৭টি সেবায় রিসেট</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-xl">
                <span className="text-xs font-bold text-amber-900">রিসেট নিশ্চিত?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetCitizenCharter();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  হ্যাঁ
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg cursor-pointer"
                >
                  না
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsAdding(!isAdding)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন সেবা যুক্ত করুন</span>
            </button>
          </div>
        </div>

        {/* Collapsible Page Header, Category Titles, PDF & GRS Config Panel */}
        {showPageConfig && (
          <div className="my-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-900 border-b border-slate-200 pb-2">
              সিটিজেন চার্টার পেইজ হেডার, ক্যাটাগরি নাম, পিডিএফ ও অভিযোগ সেল কাস্টমাইজেশন
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  হেডার উপরের অনুমোদন লাইন (বাংলা)
                </label>
                <input
                  type="text"
                  value={cfg?.topSubtitleBn || ''}
                  onChange={(e) => updateCharterConfig({ topSubtitleBn: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  লাল-সোনালি ব্যাজ শিরোনাম (বাংলা)
                </label>
                <input
                  type="text"
                  value={cfg?.badgeTitleBn || ''}
                  onChange={(e) => updateCharterConfig({ badgeTitleBn: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            {/* 4 Category Titles Customization */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                ৪টি ক্যাটাগরির শিরোনাম পরিবর্তন করুন
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {CHARTER_CATEGORIES.map((c) => (
                  <div key={c.id}>
                    <span className="block text-[10px] font-semibold text-slate-500 mb-1">
                      ক্যাটাগরি ({c.titleEn})
                    </span>
                    <input
                      type="text"
                      value={cfg?.categoryTitles?.[c.id] || c.titleBn}
                      onChange={(e) =>
                        updateCharterConfig({
                          categoryTitles: {
                            ...(cfg?.categoryTitles || {
                              admission_academic: 'ভর্তি ও একাডেমিক কার্যক্রম',
                              hr_management: 'মানব সম্পদ ব্যবস্থাপনা',
                              managing_committee: 'ম্যানেজিং কমিটি সংক্রান্ত',
                              others: 'অন্যান্য'
                            }),
                            [c.id]: e.target.value
                          }
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* PDF Link & Upload */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পিডিএফ বাটনের নাম
                </label>
                <input
                  type="text"
                  value={cfg?.pdfButtonLabelBn || ''}
                  onChange={(e) => updateCharterConfig({ pdfButtonLabelBn: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  পিডিএফ ফাইল লিংক বা নতুন PDF আপলোড
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={cfg?.pdfUrl || ''}
                    onChange={(e) => updateCharterConfig({ pdfUrl: e.target.value })}
                    placeholder="/assets/..."
                    className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>আপলোড</span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handlePdfUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-5">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg?.showPdfButton ?? true}
                    onChange={(e) => updateCharterConfig({ showPdfButton: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>পিডিএফ ডাউনলোড বাটন প্রদর্শন করুন</span>
                </label>
              </div>
            </div>

            {/* GRS & RTI Footer Box Config */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  অভিযোগ প্রতিকার বক্সের শিরোনাম
                </label>
                <input
                  type="text"
                  value={cfg?.grsTitleBn || ''}
                  onChange={(e) => updateCharterConfig({ grsTitleBn: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  অভিযোগ প্রতিকার বক্সের বিবরণ
                </label>
                <input
                  type="text"
                  value={cfg?.grsDescriptionBn || ''}
                  onChange={(e) => updateCharterConfig({ grsDescriptionBn: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* Category Filter & Search */}
        <div className="pt-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                selectedCategory === 'all'
                  ? 'bg-emerald-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>সকল ক্যাটাগরি ({toBanglaDigits(services.length)})</span>
            </button>
            {dynamicCategories.map((cat) => {
              const count = services.filter(
                (s) => (s.category || 'admission_academic') === cat.id
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.titleBn} ({toBanglaDigits(count)})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="সেবা বা কাগজপত্র খুঁজুন..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-700"
            />
          </div>
        </div>
      </div>

      {/* Add New Service Modal / Card */}
      {isAdding && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-emerald-50/70 rounded-2xl border-2 border-emerald-600 p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
            <h4 className="font-bold text-emerald-950 text-sm">
              সিটিজেন চার্টারে নতুন সেবা যুক্ত করুন
            </h4>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                সেবার ক্যাটাগরি *
              </label>
              <select
                value={newForm.category}
                onChange={(e) =>
                  setNewForm({ ...newForm, category: e.target.value as CitizenCharterCategory })
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
              >
                {dynamicCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.titleBn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                সেবার নাম (বাংলা) *
              </label>
              <input
                type="text"
                required
                value={newForm.serviceNameBn}
                onChange={(e) => setNewForm({ ...newForm, serviceNameBn: e.target.value })}
                placeholder="যেমন: নতুন ভর্তি (ষষ্ঠ শ্রেণি)"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রাপ্তিস্থান (হলুদ হাইলাইট ব্যাজ) *
              </label>
              <input
                type="text"
                value={newForm.locationBn}
                onChange={(e) => setNewForm({ ...newForm, locationBn: e.target.value })}
                placeholder="যেমন: অফিস কক্ষ / ওয়েব সাইট"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                প্রয়োজনীয় কাগজপত্র (প্রতি লাইনে একটি করে লিখুন) *
              </label>
              <textarea
                rows={3}
                value={newForm.documentsBn}
                onChange={(e) => setNewForm({ ...newForm, documentsBn: e.target.value })}
                placeholder="আবেদনকারীর জন্ম নিবন্ধন;&#10;পাসপোর্ট সাইজ ছবি - ৩ কপি;"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  সেবা গ্রহীতা *
                </label>
                <input
                  type="text"
                  value={newForm.recipientBn}
                  onChange={(e) => setNewForm({ ...newForm, recipientBn: e.target.value })}
                  placeholder="শিক্ষার্থী ও অভিভাবক"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  সেবামূল্য / ফি (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={newForm.feeBn}
                  onChange={(e) => setNewForm({ ...newForm, feeBn: e.target.value })}
                  placeholder="বিনা মূল্যে / সরকারি বিধি মোতাবেক"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="md:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                সেবা প্রাপ্তির পদ্ধতি *
              </label>
              <textarea
                rows={2}
                value={newForm.processBn}
                onChange={(e) => setNewForm({ ...newForm, processBn: e.target.value })}
                placeholder="প্রয়োজনীয় কাগজপত্রসহ সরাসরি অফিসে জমা দিতে হবে।"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                সেবা প্রদানকারী (দায়িত্বপ্রাপ্ত কর্মকর্তা) *
              </label>
              <input
                type="text"
                value={newForm.responsibleOfficerBn}
                onChange={(e) => setNewForm({ ...newForm, responsibleOfficerBn: e.target.value })}
                placeholder="প্রধান শিক্ষক / অফিস কক্ষ"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                সময়সীমা *
              </label>
              <input
                type="text"
                value={newForm.requiredTimeBn}
                onChange={(e) => setNewForm({ ...newForm, requiredTimeBn: e.target.value })}
                placeholder="সর্বোচ্চ ০৩ (তিন) কর্মদিবস"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              সেবা সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      {/* Categorized Services List */}
      <div className="space-y-6">
        {dynamicCategories.map((category) => {
          const catItems = filteredServices.filter(
            (s) => (s.category || 'admission_academic') === category.id
          );
          if (catItems.length === 0) return null;

          return (
            <div
              key={category.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
            >
              <div className="bg-[#0b3b49] text-white px-5 py-3 flex items-center justify-between">
                <h4 className="font-bold text-sm">{category.titleBn}</h4>
                <span className="text-xs bg-white/15 px-2.5 py-0.5 rounded-full font-semibold">
                  {toBanglaDigits(catItems.length)}টি সেবা
                </span>
              </div>

              <div className="divide-y divide-slate-200">
                {catItems.map((item) => {
                  const itemId = item.id || `cc-${item.sl}`;
                  const isEditing = editingId === itemId;
                  const globalIndex = services.findIndex(
                    (s) => (s.id || `cc-${s.sl}`) === itemId
                  );

                  if (isEditing) {
                    return (
                      <div key={itemId} className="p-5 bg-amber-50/60 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-amber-200">
                          <span className="text-xs font-extrabold text-amber-950">
                            ক্রমিক নং {toBanglaDigits(item.sl)} সম্পাদনা করছেন
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(itemId)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>সেভ করুন</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>বাতিল</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              ক্যাটাগরি
                            </label>
                            <select
                              value={editForm.category || 'admission_academic'}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  category: e.target.value as CitizenCharterCategory
                                })
                              }
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                            >
                              {dynamicCategories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.titleBn}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              সেবাসমূহ (বাংলা নাম)
                            </label>
                            <input
                              type="text"
                              value={editForm.serviceNameBn || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, serviceNameBn: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              প্রাপ্তিস্থান (হলুদ হাইলাইট)
                            </label>
                            <input
                              type="text"
                              value={editForm.locationBn || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, locationBn: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              প্রয়োজনীয় কাগজপত্র (প্রতি লাইনে একটি)
                            </label>
                            <textarea
                              rows={3}
                              value={editForm.documentsBn || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, documentsBn: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                            />
                          </div>

                          <div className="space-y-2">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                সেবা গ্রহীতা
                              </label>
                              <input
                                type="text"
                                value={editForm.recipientBn || ''}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, recipientBn: e.target.value })
                                }
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                সেবামূল্য / ফি
                              </label>
                              <input
                                type="text"
                                value={editForm.feeBn || ''}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, feeBn: e.target.value })
                                }
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              সেবা প্রাপ্তির পদ্ধতি
                            </label>
                            <textarea
                              rows={2}
                              value={editForm.processBn || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, processBn: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              সেবা প্রদানকারী
                            </label>
                            <input
                              type="text"
                              value={editForm.responsibleOfficerBn || ''}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  responsibleOfficerBn: e.target.value
                                })
                              }
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              সময়সীমা
                            </label>
                            <input
                              type="text"
                              value={editForm.requiredTimeBn || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, requiredTimeBn: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={itemId}
                      className="p-4 hover:bg-slate-50 transition-colors flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#0b3b49] text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {toBanglaDigits(item.sl)}
                        </div>

                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h5 className="font-bold text-slate-900 text-sm">
                              {item.serviceNameBn}
                            </h5>
                            {item.locationBn && (
                              <span className="inline-flex items-center gap-1 bg-amber-300/90 text-slate-950 font-extrabold px-2 py-0.5 rounded text-[11px]">
                                <MapPin className="w-3 h-3 text-red-800" />
                                {item.locationBn}
                              </span>
                            )}
                            <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded border border-emerald-200">
                              সময়সীমা: {item.requiredTimeBn}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-600 pt-1">
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200/80">
                              <span className="font-bold text-slate-800 block mb-0.5">
                                প্রয়োজনীয় কাগজপত্র:
                              </span>
                              <p className="whitespace-pre-line text-[11px] leading-relaxed">
                                {item.documentsBn || 'প্রযোজ্য নয়'}
                              </p>
                            </div>
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200/80">
                              <span className="font-bold text-slate-800 block mb-0.5">
                                সেবা প্রাপ্তির পদ্ধতি:
                              </span>
                              <p className="text-[11px] leading-relaxed">{item.processBn}</p>
                            </div>
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200/80 space-y-1">
                              <div>
                                <span className="font-bold text-slate-800">সেবা গ্রহীতা: </span>
                                <span className="text-[11px]">{item.recipientBn}</span>
                              </div>
                              <div>
                                <span className="font-bold text-slate-800">সেবা প্রদানকারী: </span>
                                <span className="text-[11px] font-semibold text-[#0b3b49]">
                                  {item.responsibleOfficerBn}
                                </span>
                              </div>
                              {item.feeBn && (
                                <div>
                                  <span className="font-bold text-slate-800">ফি: </span>
                                  <span className="text-[11px]">{item.feeBn}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Row Actions */}
                      <div className="flex items-center gap-1.5 shrink-0 self-end lg:self-start">
                        <button
                          type="button"
                          onClick={() => moveCharterService(globalIndex, 'up')}
                          disabled={globalIndex <= 0}
                          title="উপরে নিন"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCharterService(globalIndex, 'down')}
                          disabled={globalIndex === -1 || globalIndex >= services.length - 1}
                          title="নিচে নিন"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>সম্পাদনা</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCharterService(itemId)}
                          title="মুছে ফেলুন"
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
