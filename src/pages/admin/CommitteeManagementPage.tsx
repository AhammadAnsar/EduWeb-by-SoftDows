/**
 * SoftDows EduWeb - Managing Committee CMS
 * Manage governing body members, donors, representatives, designations, and tenures.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { CommitteeMember } from '@/src/types';
import { Users, Plus, Edit2, Trash2, Save, X, Calendar, Award } from 'lucide-react';

const CATEGORIES: CommitteeMember['category'][] = [
  'President',
  'Founder',
  'Donor',
  'Teacher Representative',
  'Guardian Representative',
  'Member',
];

export const CommitteeManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();

  const [members, setMembers] = useState<CommitteeMember[]>([
    {
      id: 'com-1',
      tenantId: institution.tenantId,
      nameBangla: 'জনাব আলহাজ্ব মোস্তফা কামাল',
      nameEnglish: 'Alhaj Mostafa Kamal',
      designationBangla: 'সভাপতি, গভর্নিং বডি',
      designationEnglish: 'President, Governing Body',
      category: 'President',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      tenureStart: '2024-01-01',
      displayOrder: 1,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'com-2',
      tenantId: institution.tenantId,
      nameBangla: 'প্রফেসর ড. আব্দুল করিম',
      nameEnglish: 'Prof. Dr. Abdul Karim',
      designationBangla: 'বিদ্যোৎসাহী সদস্য',
      designationEnglish: 'Academic Enthusiast Member',
      category: 'Member',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
      tenureStart: '2024-01-01',
      displayOrder: 2,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [nameBangla, setNameBangla] = useState('');
  const [nameEnglish, setNameEnglish] = useState('');
  const [designationBangla, setDesignationBangla] = useState('');
  const [designationEnglish, setDesignationEnglish] = useState('');
  const [category, setCategory] = useState<CommitteeMember['category']>('Member');
  const [photoUrl, setPhotoUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);

  const openCreateModal = () => {
    setEditingId(null);
    setNameBangla('');
    setNameEnglish('');
    setDesignationBangla('সদস্য');
    setDesignationEnglish('Member');
    setCategory('Member');
    setPhotoUrl('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80');
    setDisplayOrder(members.length + 1);
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBangla.trim()) return;

    const payload: CommitteeMember = {
      id: editingId || 'com-' + Date.now(),
      tenantId: institution.tenantId,
      nameBangla: nameBangla.trim(),
      nameEnglish: nameEnglish.trim() || nameBangla.trim(),
      designationBangla: designationBangla.trim(),
      designationEnglish: designationEnglish.trim() || designationBangla.trim(),
      category,
      photoUrl: photoUrl.trim() || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      tenureStart: '2024-01-01',
      displayOrder: Number(displayOrder) || 1,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      setMembers(members.map((m) => (m.id === editingId ? payload : m)));
    } else {
      setMembers([...members, payload]);
    }
    setIsEditing(false);
  };

  const handleDelete = (id: string) => {
    setMembers(members.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'ম্যানেজিং কমিটি পরিচালনা' : 'Managing Committee'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'গভর্নিং বডি ও ম্যানেজিং কমিটির সভাপতি ও সম্মানিত সদস্যদের তালিকা।'
              : 'Manage governing body president, representatives, and committee board members.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'bn' ? 'নতুন সদস্য যুক্ত করুন' : 'Add Committee Member'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <div key={member.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
              <img src={member.photoUrl} alt={member.nameBangla} className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="bg-purple-50 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded">
                {member.category}
              </span>
              <h2 className="text-sm font-bold text-slate-900 truncate mt-1">{localize(member.nameBangla, member.nameEnglish)}</h2>
              <p className="text-xs text-slate-600 truncate">{localize(member.designationBangla, member.designationEnglish)}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(member.id)}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 text-xs animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">কমিটি সদস্য তথ্য</h2>
              <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={nameBangla}
                  onChange={(e) => setNameBangla(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">নাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={nameEnglish}
                  onChange={(e) => setNameEnglish(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">পদবি (বাংলা)</label>
                  <input
                    type="text"
                    value={designationBangla}
                    onChange={(e) => setDesignationBangla(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ক্যাটাগরি</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ছবির URL</label>
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-lg cursor-pointer"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
