/**
 * SoftDows EduWeb - Support Staff Management CMS
 * Manage institution staff profiles, designations, office departments, and order.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { slugify } from '@/src/lib/utils/slugify';
import { StaffProfile } from '@/src/types';
import { Briefcase, Plus, Search, Edit2, Trash2, Save, X, AlertCircle } from 'lucide-react';

export const StaffManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { hasRole } = useAuth();

  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [nameBangla, setNameBangla] = useState('');
  const [nameEnglish, setNameEnglish] = useState('');
  const [designationBangla, setDesignationBangla] = useState('');
  const [designationEnglish, setDesignationEnglish] = useState('');
  const [departmentBangla, setDepartmentBangla] = useState('অফিস প্রশাসন');
  const [departmentEnglish, setDepartmentEnglish] = useState('Office Administration');
  const [photoUrl, setPhotoUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getStaff();
      setStaffList(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setNameBangla('');
    setNameEnglish('');
    setDesignationBangla('হিসাবরক্ষক');
    setDesignationEnglish('Accountant');
    setDepartmentBangla('হিসাব শাখা');
    setDepartmentEnglish('Accounts Department');
    setPhotoUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80');
    setDisplayOrder(staffList.length + 1);
    setFormError(null);
    setIsEditing(true);
  };

  const openEditModal = (staff: StaffProfile) => {
    setEditingId(staff.id);
    setNameBangla(staff.nameBangla || '');
    setNameEnglish(staff.nameEnglish || '');
    setDesignationBangla(staff.designationBangla || '');
    setDesignationEnglish(staff.designationEnglish || '');
    setDepartmentBangla(staff.departmentBangla || '');
    setDepartmentEnglish(staff.departmentEnglish || '');
    setPhotoUrl(staff.photoUrl || '');
    setDisplayOrder(staff.displayOrder || 1);
    setFormError(null);
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBangla.trim() && !nameEnglish.trim()) {
      setFormError(language === 'bn' ? 'কর্মচারীর নাম প্রদান করুন।' : 'Please provide staff name.');
      return;
    }

    try {
      setIsSaving(true);
      const payload: StaffProfile = {
        id: editingId || 'staff-' + Date.now(),
        tenantId: institution.tenantId,
        nameBangla: nameBangla.trim() || nameEnglish.trim(),
        nameEnglish: nameEnglish.trim() || nameBangla.trim(),
        slug: slugify(nameEnglish || nameBangla || 'staff-' + Date.now()),
        designationBangla: designationBangla.trim(),
        designationEnglish: designationEnglish.trim(),
        departmentBangla: departmentBangla.trim(),
        departmentEnglish: departmentEnglish.trim(),
        joiningDate: new Date().toISOString(),
        photoUrl: photoUrl.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        displayOrder: Number(displayOrder) || 1,
        status: 'active',
        createdAt: editingId ? (staffList.find((s) => s.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await InstitutionService.saveStaff(payload);
      await loadStaff();
      setIsEditing(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save staff.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredStaff = staffList.filter((s) =>
    s.nameBangla.toLowerCase().includes(search.toLowerCase()) ||
    s.nameEnglish.toLowerCase().includes(search.toLowerCase()) ||
    s.designationBangla.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <Briefcase className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'কর্মচারীবৃন্দ পরিচালনা' : 'Support Staff Directory'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'অফিস প্রশাসন, হিসাব শাখা ও ল্যাব কর্মচারীদের তালিকা ও প্রোফাইল পরিচালনা।'
              : 'Manage office administrative personnel, accountants, lab attendants, and library staff.'}
          </p>
        </div>

        {hasRole('editor') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন কর্মচারী যোগ করুন' : 'Add Staff Member'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400 text-sm">
            {language === 'bn' ? 'কর্মচারীদের তথ্য লোড হচ্ছে...' : 'Loading staff...'}
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">{t('noDataFound')}</p>
          </div>
        ) : (
          filteredStaff.map((staff) => (
            <div key={staff.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                <img src={staff.photoUrl} alt={localize(staff.nameBangla, staff.nameEnglish)} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-slate-900 truncate">{localize(staff.nameBangla, staff.nameEnglish)}</h2>
                <p className="text-xs text-emerald-700 font-semibold truncate">{localize(staff.designationBangla, staff.designationEnglish)}</p>
                <p className="text-[11px] text-slate-500 truncate">{localize(staff.departmentBangla, staff.departmentEnglish)}</p>
              </div>
              <button
                type="button"
                onClick={() => openEditModal(staff)}
                className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editingId ? 'কর্মচারী তথ্য সম্পাদনা' : 'নতুন কর্মচারী যোগ করুন'}
              </h2>
              <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {formError && <p className="text-rose-600 font-semibold">{formError}</p>}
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
              <div className="grid grid-cols-2 gap-3">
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
                  <label className="block font-semibold text-slate-700 mb-1">শাখা / ডিপার্টমেন্ট</label>
                  <input
                    type="text"
                    value={departmentBangla}
                    onChange={(e) => setDepartmentBangla(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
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
                  disabled={isSaving}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-lg cursor-pointer disabled:opacity-50"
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
