import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  CommitteeMember,
  FormerCommitteeMember,
  CommitteeSliderItem,
  GenderType
} from '../../types/school';
import { Plus, Edit2, Trash2, X, MoreHorizontal, Image as ImageIcon } from 'lucide-react';
import { ACTION_FOCUS_EVENT, ActionFocusEventDetail } from '../../utils/actionPlanEngine';
import { ImageUploader } from './ImageUploader';

export const CommitteeManager: React.FC = () => {
  const {
    data,
    updateCommitteeMember,
    addCommitteeMember,
    deleteCommitteeMember,
    updateFormerCommitteeMember,
    addFormerCommitteeMember,
    deleteFormerCommitteeMember,
    addCommitteeSlide,
    updateCommitteeSlide,
    deleteCommitteeSlide
  } = useSchool();

  const [activeTab, setActiveTab] = useState<'current' | 'former' | 'slides'>('current');

  // Current committee state
  const [editingMember, setEditingMember] = useState<CommitteeMember | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Committee slider state
  const [editingSlide, setEditingSlide] = useState<CommitteeSliderItem | null>(null);
  const [isAddingSlide, setIsAddingSlide] = useState(false);
  const [slideForm, setSlideForm] = useState({
    titleBn: '',
    subtitleBn: '',
    badgeBn: 'পরিচালনা পর্ষদ',
    imageUrl: '',
    highlightTextBn: ''
  });

  const [form, setForm] = useState({
    nameBn: '',
    nameEn: '',
    roleBn: '',
    roleEn: '',
    categoryBn: 'অভিভাবক সদস্য' as CommitteeMember['categoryBn'],
    type: 'এডহক',
    approvalDate: '04/06/2026',
    expireDate: '03/12/2026',
    gender: 'male' as GenderType,
    mobile: '',
    email: '',
    occupationBn: '',
    qualificationBn: '',
    photoUrl: '',
    bioBn: ''
  });

  // Former committee state
  const [editingFormer, setEditingFormer] = useState<FormerCommitteeMember | null>(null);
  const [isAddingFormer, setIsAddingFormer] = useState(false);

  const [formerForm, setFormerForm] = useState({
    nameBn: '',
    nameEn: '',
    roleBn: '',
    roleEn: '',
    category: 'chairman' as 'chairman' | 'member',
    tenureBn: '',
    tenureYears: '',
    qualificationBn: '',
    occupationBn: '',
    photoUrl: '',
    contributionBn: '',
    statusBn: 'জীবিত ও শুভানুধ্যায়ী' as FormerCommitteeMember['statusBn']
  });

  const handleEdit = (member: CommitteeMember) => {
    setEditingMember(member);
    setForm({
      nameBn: member.nameBn,
      nameEn: member.nameEn || '',
      roleBn: member.roleBn,
      roleEn: member.roleEn || '',
      categoryBn: member.categoryBn || 'অভিভাবক সদস্য',
      type: member.type || 'এডহক',
      approvalDate: member.approvalDate || '04/06/2026',
      expireDate: member.expireDate || '03/12/2026',
      gender: member.gender || 'male',
      mobile: member.mobile || '',
      email: member.email || '',
      occupationBn: member.occupationBn || '',
      qualificationBn: member.qualificationBn || '',
      photoUrl: member.photoUrl || '',
      bioBn: member.bioBn || ''
    });
    setIsAddingNew(false);
  };

  const handleAddNew = () => {
    setEditingMember(null);
    setForm({
      nameBn: '',
      nameEn: '',
      roleBn: '',
      roleEn: '',
      categoryBn: 'অভিভাবক সদস্য',
      type: 'এডহক',
      approvalDate: '04/06/2026',
      expireDate: '03/12/2026',
      gender: 'male',
      mobile: '',
      email: '',
      occupationBn: '',
      qualificationBn: '',
      photoUrl: '',
      bioBn: ''
    });
    setIsAddingNew(true);
  };

  useEffect(() => {
    const handleFocusEvent = (e: Event) => {
      const detail = (e as CustomEvent<ActionFocusEventDetail>).detail;
      if (detail?.moduleId === 'committee') {
        setActiveTab('current');
        if (detail.autoOpenForm) {
          handleAddNew();
        }
      }
    };
    window.addEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
    return () => window.removeEventListener(ACTION_FOCUS_EVENT, handleFocusEvent);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameBn || !form.roleBn) return;

    if (editingMember) {
      updateCommitteeMember(editingMember.id, form);
    } else {
      addCommitteeMember(form);
    }
    setEditingMember(null);
    setIsAddingNew(false);
  };

  // Former member handlers
  const handleEditFormer = (member: FormerCommitteeMember) => {
    setEditingFormer(member);
    setFormerForm({
      nameBn: member.nameBn,
      nameEn: member.nameEn || '',
      roleBn: member.roleBn,
      roleEn: member.roleEn || '',
      category: member.category || 'chairman',
      tenureBn: member.tenureBn,
      tenureYears: member.tenureYears || '',
      qualificationBn: member.qualificationBn || '',
      occupationBn: member.occupationBn || '',
      photoUrl: member.photoUrl || '',
      contributionBn: member.contributionBn,
      statusBn: member.statusBn || 'জীবিত ও শুভানুধ্যায়ী'
    });
    setIsAddingFormer(false);
  };

  const handleAddNewFormer = () => {
    setEditingFormer(null);
    setFormerForm({
      nameBn: '',
      nameEn: '',
      roleBn: 'সাবেক সভাপতি',
      roleEn: '',
      category: 'chairman',
      tenureBn: '',
      tenureYears: '',
      qualificationBn: '',
      occupationBn: '',
      photoUrl: '',
      contributionBn: '',
      statusBn: 'জীবিত ও শুভানুধ্যায়ী'
    });
    setIsAddingFormer(true);
  };

  const handleSubmitFormer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formerForm.nameBn || !formerForm.roleBn || !formerForm.tenureBn) return;

    if (editingFormer) {
      updateFormerCommitteeMember(editingFormer.id, formerForm);
    } else {
      addFormerCommitteeMember(formerForm);
    }
    setEditingFormer(null);
    setIsAddingFormer(false);
  };

  const handleEditSlide = (slide: CommitteeSliderItem) => {
    setEditingSlide(slide);
    setSlideForm({
      titleBn: slide.titleBn,
      subtitleBn: slide.subtitleBn || '',
      badgeBn: slide.badgeBn || 'পরিচালনা পর্ষদ',
      imageUrl: slide.imageUrl || '',
      highlightTextBn: slide.highlightTextBn || ''
    });
    setIsAddingSlide(false);
  };

  const handleAddNewSlide = () => {
    setEditingSlide(null);
    setSlideForm({
      titleBn: '',
      subtitleBn: '',
      badgeBn: 'পরিচালনা পর্ষদ',
      imageUrl: '',
      highlightTextBn: ''
    });
    setIsAddingSlide(true);
  };

  const handleSubmitSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.titleBn.trim()) return;
    if (editingSlide) {
      updateCommitteeSlide(editingSlide.id, slideForm);
    } else {
      addCommitteeSlide(slideForm);
    }
    setEditingSlide(null);
    setIsAddingSlide(false);
  };

  const formerList = data.formerCommittee || [];
  const committeeSlides = data.committeeSlides || [];

  return (
    <div className="space-y-4 text-xs text-slate-700">
      {/* Top Header & Tab Switcher (Single Primary CTA) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-lg border border-slate-200">
        <div className="inline-flex flex-wrap p-0.5 bg-slate-100 rounded-md border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => {
              setActiveTab('current');
              setIsAddingNew(false);
              setIsAddingFormer(false);
              setIsAddingSlide(false);
            }}
            className={`px-3 py-1 rounded font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'current'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            বর্তমান কমিটি ({data.committee.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('former');
              setIsAddingNew(false);
              setIsAddingFormer(false);
              setIsAddingSlide(false);
            }}
            className={`px-3 py-1 rounded font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'former'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            সাবেক কমিটি ({formerList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('slides');
              setIsAddingNew(false);
              setIsAddingFormer(false);
              setIsAddingSlide(false);
            }}
            className={`px-3 py-1 rounded font-semibold transition-colors whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === 'slides'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>কমিটি স্লাইডার ({committeeSlides.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={
            activeTab === 'current'
              ? handleAddNew
              : activeTab === 'former'
              ? handleAddNewFormer
              : handleAddNewSlide
          }
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-md cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>
            {activeTab === 'current'
              ? 'নতুন সদস্য'
              : activeTab === 'former'
              ? 'নতুন সাবেক সদস্য'
              : 'নতুন স্লাইড'}
          </span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* CURRENT COMMITTEE FORM & TABLE                            */}
      {/* ========================================================= */}
      {activeTab === 'current' && (
        <div data-action-anchor="committee-roster" className="space-y-4 rounded-lg">
          {(isAddingNew || editingMember) && (
            <form onSubmit={handleSubmit} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                <h5 className="font-bold text-sm text-slate-900">
                  {editingMember ? 'সদস্য সম্পাদনা' : 'নতুন কমিটি সদস্য'}
                </h5>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingMember(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">সদস্যের নাম (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={form.nameBn}
                    onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">সদস্যের নাম (ইংরেজি)</label>
                  <input
                    type="text"
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">পদবী (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={form.roleBn}
                    onChange={(e) => setForm({ ...form, roleBn: e.target.value })}
                    placeholder="সভাপতি / সদস্য সচিব"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ক্যাটাগরি</label>
                  <select
                    value={form.categoryBn}
                    onChange={(e) => setForm({ ...form, categoryBn: e.target.value as any })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  >
                    <option value="সভাপতি">সভাপতি</option>
                    <option value="সদস্য সচিব">সদস্য সচিব</option>
                    <option value="অভিভাবক সদস্য">অভিভাবক সদস্য</option>
                    <option value="শিক্ষক প্রতিনিধি">শিক্ষক প্রতিনিধি</option>
                    <option value="দাতা/প্রতিষ্ঠাতা সদস্য">দাতা/প্রতিষ্ঠাতা সদস্য</option>
                    <option value="সাধারণ সদস্য">সাধারণ সদস্য</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">কমিটির ধরন</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  >
                    <option value="এডহক">এডহক কমিটি</option>
                    <option value="নিয়মিত">নিয়মিত ম্যানেজিং কমিটি</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">পেশা</label>
                  <input
                    type="text"
                    value={form.occupationBn}
                    onChange={(e) => setForm({ ...form, occupationBn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">শিক্ষাগত যোগ্যতা</label>
                  <input
                    type="text"
                    value={form.qualificationBn}
                    onChange={(e) => setForm({ ...form, qualificationBn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">মোবাইল নম্বর</label>
                  <input
                    type="text"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">অনুমোদনের তারিখ</label>
                  <input
                    type="text"
                    value={form.approvalDate}
                    onChange={(e) => setForm({ ...form, approvalDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">মেয়াদোত্তীর্ণের তারিখ</label>
                  <input
                    type="text"
                    value={form.expireDate}
                    onChange={(e) => setForm({ ...form, expireDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ছবি ইউআরএল</label>
                  <input
                    type="text"
                    value={form.photoUrl}
                    onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">সংক্ষিপ্ত পরিচিতি</label>
                <textarea
                  rows={2}
                  value={form.bioBn}
                  onChange={(e) => setForm({ ...form, bioBn: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2.5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingMember(null);
                  }}
                  className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 text-white font-semibold rounded-md hover:bg-slate-800 cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          {/* Committee Table */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
                <tr>
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">সদস্যের নাম</th>
                  <th className="p-3">পদবী ও ক্যাটাগরি</th>
                  <th className="p-3">পেশা ও যোগ্যতা</th>
                  <th className="p-3">মেয়াদ</th>
                  <th className="p-3 w-20 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.committee.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 text-center font-mono tabular-nums text-slate-400">{idx + 1}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        {m.photoUrl ? (
                          <img src={m.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
                            {m.nameBn.slice(0, 2)}
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-slate-900">{m.nameBn}</div>
                          {m.mobile && <div className="text-[11px] text-slate-400 font-mono">{m.mobile}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-slate-900">{m.roleBn}</div>
                      <div className="text-[11px] text-slate-500">{m.categoryBn || m.type}</div>
                    </td>
                    <td className="p-3 text-slate-600">
                      <div>{m.occupationBn || '—'}</div>
                      <div className="text-[11px] text-slate-400">{m.qualificationBn}</div>
                    </td>
                    <td className="p-3 font-mono tabular-nums text-slate-600">{m.expireDate}</td>
                    <td className="p-3 text-right whitespace-nowrap relative">
                      {confirmDeleteId === m.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteCommitteeMember(m.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 bg-rose-600 text-white rounded text-[10px] font-semibold cursor-pointer"
                          >
                            মুছুন
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-[10px] cursor-pointer"
                          >
                            না
                          </button>
                        </div>
                      ) : (
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId((prev) => (prev === m.id ? null : m.id))
                            }
                            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
                            title="অ্যাকশন মেনু"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openMenuId === m.id && (
                            <div className="absolute right-0 top-full mt-1 z-30 w-32 bg-white rounded-lg border border-slate-200 shadow-md py-1 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleEdit(m);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>সম্পাদনা</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setConfirmDeleteId(m.id);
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

      {/* ========================================================= */}
      {/* FORMER COMMITTEE FORM & TABLE                             */}
      {/* ========================================================= */}
      {activeTab === 'former' && (
        <>
          {(isAddingFormer || editingFormer) && (
            <form onSubmit={handleSubmitFormer} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                <h5 className="font-bold text-sm text-slate-900">
                  {editingFormer ? 'সাবেক সদস্য সম্পাদনা' : 'নতুন সাবেক সদস্য'}
                </h5>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingFormer(false);
                    setEditingFormer(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">নাম (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={formerForm.nameBn}
                    onChange={(e) => setFormerForm({ ...formerForm, nameBn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">নাম (ইংরেজি)</label>
                  <input
                    type="text"
                    value={formerForm.nameEn}
                    onChange={(e) => setFormerForm({ ...formerForm, nameEn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">পদবী *</label>
                  <input
                    type="text"
                    required
                    value={formerForm.roleBn}
                    onChange={(e) => setFormerForm({ ...formerForm, roleBn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ক্যাটাগরি</label>
                  <select
                    value={formerForm.category}
                    onChange={(e) => setFormerForm({ ...formerForm, category: e.target.value as 'chairman' | 'member' })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  >
                    <option value="chairman">সাবেক সভাপতি</option>
                    <option value="member">সাবেক সদস্য</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">কার্যকাল *</label>
                  <input
                    type="text"
                    required
                    value={formerForm.tenureBn}
                    onChange={(e) => setFormerForm({ ...formerForm, tenureBn: e.target.value })}
                    placeholder="১৯৯৪ – ১৯৯৮"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">মোট সময়কাল</label>
                  <input
                    type="text"
                    value={formerForm.tenureYears}
                    onChange={(e) => setFormerForm({ ...formerForm, tenureYears: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">পেশা ও পরিচয়</label>
                  <input
                    type="text"
                    value={formerForm.occupationBn}
                    onChange={(e) => setFormerForm({ ...formerForm, occupationBn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">বর্তমান স্ট্যাটাস</label>
                  <select
                    value={formerForm.statusBn}
                    onChange={(e) => setFormerForm({ ...formerForm, statusBn: e.target.value as any })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  >
                    <option value="জীবিত ও শুভানুধ্যায়ী">জীবিত ও শুভানুধ্যায়ী</option>
                    <option value="প্রয়াত (স্মৃতিতে চিরভাস্বর)">প্রয়াত (স্মৃতিতে চিরভাস্বর)</option>
                    <option value="সাবেক উপদেষ্টা">সাবেক উপদেষ্টা</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">অবদান ও ভূমিকা *</label>
                <textarea
                  rows={3}
                  required
                  value={formerForm.contributionBn}
                  onChange={(e) => setFormerForm({ ...formerForm, contributionBn: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2.5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingFormer(false);
                    setEditingFormer(null);
                  }}
                  className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 text-white font-semibold rounded-md hover:bg-slate-800 cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          {/* Former Committee Table */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[11px]">
                <tr>
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">নাম</th>
                  <th className="p-3">পদবী ও ক্যাটাগরি</th>
                  <th className="p-3">কার্যকাল</th>
                  <th className="p-3">অবদান</th>
                  <th className="p-3 w-20 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {formerList.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 text-center font-mono tabular-nums text-slate-400">{idx + 1}</td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">{m.nameBn}</div>
                      <div className="text-[11px] text-slate-500">{m.statusBn}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-slate-900">{m.roleBn}</div>
                      <div className="text-[11px] text-slate-500">
                        {m.category === 'chairman' ? 'সভাপতি' : 'সদস্য'}
                      </div>
                    </td>
                    <td className="p-3 font-mono tabular-nums font-medium text-slate-700">{m.tenureBn}</td>
                    <td className="p-3 text-slate-600 max-w-xs truncate" title={m.contributionBn}>
                      {m.contributionBn}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap relative">
                      {confirmDeleteId === m.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteFormerCommitteeMember(m.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 bg-rose-600 text-white rounded text-[10px] font-semibold cursor-pointer"
                          >
                            মুছুন
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-[10px] cursor-pointer"
                          >
                            না
                          </button>
                        </div>
                      ) : (
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId((prev) => (prev === m.id ? null : m.id))
                            }
                            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
                            title="অ্যাকশন মেনু"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {openMenuId === m.id && (
                            <div className="absolute right-0 top-full mt-1 z-30 w-32 bg-white rounded-lg border border-slate-200 shadow-md py-1 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleEditFormer(m);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>সম্পাদনা</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setConfirmDeleteId(m.id);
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
        </>
      )}

      {/* ========================================================= */}
      {/* COMMITTEE HERO SLIDER MANAGEMENT                          */}
      {/* ========================================================= */}
      {activeTab === 'slides' && (
        <div className="space-y-4">
          {(isAddingSlide || editingSlide) && (
            <form
              onSubmit={handleSubmitSlide}
              className="bg-white p-5 rounded-lg border border-slate-200 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                <h5 className="font-bold text-sm text-slate-900">
                  {editingSlide ? 'কমিটি স্লাইড সম্পাদনা' : 'নতুন কমিটি হিরো স্লাইড'}
                </h5>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingSlide(false);
                    setEditingSlide(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">স্লাইডের শিরোনাম (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={slideForm.titleBn}
                    onChange={(e) => setSlideForm({ ...slideForm, titleBn: e.target.value })}
                    placeholder={`সুশাসন ও মেধার সমন্বয়ে ${data.profile.nameBn} পরিচালনা পর্ষদ`}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ব্যাজ / উপশিরোনাম</label>
                  <input
                    type="text"
                    value={slideForm.badgeBn}
                    onChange={(e) => setSlideForm({ ...slideForm, badgeBn: e.target.value })}
                    placeholder="ব্যানবেইস অনুমোদিত গভর্ন্যান্স"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold mb-1">বিস্তারিত বিবরণ</label>
                  <textarea
                    rows={2}
                    value={slideForm.subtitleBn}
                    onChange={(e) => setSlideForm({ ...slideForm, subtitleBn: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">হাইলাইট নোট</label>
                  <input
                    type="text"
                    value={slideForm.highlightTextBn}
                    onChange={(e) => setSlideForm({ ...slideForm, highlightTextBn: e.target.value })}
                    placeholder="নিয়মিত সভা ও স্বচ্ছ পরিচালনা"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md bg-slate-50"
                  />
                </div>
              </div>

              <ImageUploader
                label="স্লাইড ব্যাকগ্রাউন্ড ছবি (ঐচ্ছিক)"
                value={slideForm.imageUrl}
                onChange={(val) => setSlideForm({ ...slideForm, imageUrl: val })}
                maxWidth={1400}
              />

              <div className="flex justify-end gap-2 pt-2.5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingSlide(false);
                    setEditingSlide(null);
                  }}
                  className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 text-white font-semibold rounded-md hover:bg-slate-800 cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-200">
            {committeeSlides.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                কোনো কাস্টম স্লাইড যুক্ত নেই। ডিফল্ট প্রতিষ্ঠানের নামসহ হিরো ব্যানার প্রদর্শিত হবে।
              </div>
            ) : (
              committeeSlides.map((slide, idx) => (
                <div key={slide.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {slide.imageUrl ? (
                      <img
                        src={slide.imageUrl}
                        alt=""
                        className="w-16 h-11 rounded object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-11 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {idx + 1}. {slide.titleBn}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{slide.subtitleBn}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditSlide(slide)}
                      className="p-1.5 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
                      title="সম্পাদনা"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCommitteeSlide(slide.id)}
                      className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
