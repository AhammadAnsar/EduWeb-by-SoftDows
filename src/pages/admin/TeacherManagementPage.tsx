/**
 * SoftDows EduWeb - Teacher & Faculty Management CMS
 * Manage teacher profiles, designations, departments, PDS indexes, qualifications, and display priority.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { slugify } from '@/src/lib/utils/slugify';
import { formatLocalizedNumber, formatLocalizedDate } from '@/src/lib/utils/formatters';
import { TeacherProfile, TeacherDepartment } from '@/src/types';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  Mail,
  Phone,
  BookOpen,
  Award,
  Save,
  X,
  AlertCircle,
  UserCheck,
} from 'lucide-react';

const DEPARTMENTS: TeacherDepartment[] = [
  'General',
  'Science',
  'Arts',
  'Commerce',
  'Language',
  'Religion',
  'ICT',
  'Sports',
];

export const TeacherManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { user, hasRole } = useAuth();

  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  // Modal & form state
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [nameBangla, setNameBangla] = useState('');
  const [nameEnglish, setNameEnglish] = useState('');
  const [designationBangla, setDesignationBangla] = useState('');
  const [designationEnglish, setDesignationEnglish] = useState('');
  const [department, setDepartment] = useState<TeacherDepartment>('General');
  const [subjectBangla, setSubjectBangla] = useState('');
  const [subjectEnglish, setSubjectEnglish] = useState('');
  const [pdsIndexNo, setPdsIndexNo] = useState('');
  const [emailPublic, setEmailPublic] = useState('');
  const [phonePublic, setPhonePublic] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [qualificationsBangla, setQualificationsBangla] = useState('');
  const [qualificationsEnglish, setQualificationsEnglish] = useState('');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'active' | 'on_leave' | 'retired'>('active');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadTeachers = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getTeachers();
      setTeachers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setNameBangla('');
    setNameEnglish('');
    setDesignationBangla(language === 'bn' ? 'সহকারী শিক্ষক' : 'Assistant Teacher');
    setDesignationEnglish('Assistant Teacher');
    setDepartment('General');
    setSubjectBangla('');
    setSubjectEnglish('');
    setPdsIndexNo('');
    setEmailPublic('');
    setPhonePublic('');
    setPhotoUrl('https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80');
    setDisplayOrder(teachers.length + 1);
    setQualificationsBangla('বি.এস.সি (অনার্স), এম.এস.সি, বি.এড');
    setQualificationsEnglish('B.Sc (Hons), M.Sc, B.Ed');
    setJoiningDate(new Date().toISOString().split('T')[0]);
    setStatus('active');
    setFormError(null);
    setIsEditing(true);
  };

  const openEditModal = (tProfile: TeacherProfile) => {
    setEditingId(tProfile.id);
    setNameBangla(tProfile.nameBangla || '');
    setNameEnglish(tProfile.nameEnglish || '');
    setDesignationBangla(tProfile.designationBangla || '');
    setDesignationEnglish(tProfile.designationEnglish || '');
    setDepartment(tProfile.department || 'General');
    setSubjectBangla(tProfile.subjectBangla || '');
    setSubjectEnglish(tProfile.subjectEnglish || '');
    setPdsIndexNo(tProfile.pdsIndexNo || '');
    setEmailPublic(tProfile.emailPublic || '');
    setPhonePublic(tProfile.phonePublic || '');
    setPhotoUrl(tProfile.photoUrl || '');
    setDisplayOrder(tProfile.displayOrder || 1);
    setQualificationsBangla(tProfile.educationalQualificationsBangla?.join(', ') || '');
    setQualificationsEnglish(tProfile.educationalQualificationsEnglish?.join(', ') || '');
    setJoiningDate(tProfile.joiningDate ? tProfile.joiningDate.split('T')[0] : new Date().toISOString().split('T')[0]);
    setStatus(tProfile.status || 'active');
    setFormError(null);
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameBangla.trim() && !nameEnglish.trim()) {
      setFormError(language === 'bn' ? 'শিক্ষকের নাম প্রদান করুন।' : 'Please provide teacher name.');
      return;
    }

    try {
      setIsSaving(true);
      setFormError(null);

      const qBnList = qualificationsBangla.split(',').map((q) => q.trim()).filter(Boolean);
      const qEnList = qualificationsEnglish.split(',').map((q) => q.trim()).filter(Boolean);

      const payload: TeacherProfile = {
        id: editingId || 'teach-' + Date.now(),
        tenantId: institution.tenantId,
        nameBangla: nameBangla.trim() || nameEnglish.trim(),
        nameEnglish: nameEnglish.trim() || nameBangla.trim(),
        slug: slugify(nameEnglish || nameBangla || 'teacher-' + Date.now()),
        designationBangla: designationBangla.trim(),
        designationEnglish: designationEnglish.trim(),
        department,
        subjectBangla: subjectBangla.trim(),
        subjectEnglish: subjectEnglish.trim(),
        educationalQualificationsBangla: qBnList,
        educationalQualificationsEnglish: qEnList,
        joiningDate: new Date(joiningDate).toISOString(),
        pdsIndexNo: pdsIndexNo.trim(),
        emailPublic: emailPublic.trim(),
        phonePublic: phonePublic.trim(),
        photoUrl: photoUrl.trim() || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80',
        displayOrder: Number(displayOrder) || 1,
        status,
        createdAt: editingId ? (teachers.find((t) => t.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await InstitutionService.saveTeacher(payload);
      await loadTeachers();
      setIsEditing(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save teacher profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredTeachers = teachers.filter((tProfile) => {
    const matchesSearch =
      tProfile.nameBangla.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tProfile.nameEnglish.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tProfile.designationBangla.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tProfile.subjectBangla.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = selectedDept === 'all' || tProfile.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'শিক্ষকমণ্ডলী পরিচালনা' : 'Faculty Directory'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'বিদ্যালয়ের শিক্ষকবৃন্দের পূর্ণাঙ্গ প্রোফাইল, পদবি, শিক্ষাগত যোগ্যতা এবং ইনডেক্স নম্বর পরিচালনা করুন।'
              : 'Manage teacher profiles, designations, educational qualifications, and contact details.'}
          </p>
        </div>

        {hasRole('editor') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন শিক্ষক যোগ করুন' : 'Add New Teacher'}</span>
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'bn' ? 'নাম, পদবি বা বিষয় দিয়ে খুঁজুন...' : 'Search by name, subject, or designation...'}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-emerald-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-slate-200 rounded-lg bg-white focus:outline-emerald-500"
          >
            <option value="all">{language === 'bn' ? 'সকল বিভাগ' : 'All Departments'}</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Teachers Grid / Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400 text-sm">
            {language === 'bn' ? 'শিক্ষকদের তথ্য লোড হচ্ছে...' : 'Loading faculty profiles...'}
          </div>
        ) : filteredTeachers.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">{t('noDataFound')}</p>
          </div>
        ) : (
          filteredTeachers.map((teacher) => (
            <div
              key={teacher.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    <img
                      src={teacher.photoUrl}
                      alt={localize(teacher.nameBangla, teacher.nameEnglish)}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                        {teacher.department}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">#{teacher.displayOrder}</span>
                    </div>

                    <h2 className="text-sm font-bold text-slate-900 truncate">
                      {localize(teacher.nameBangla, teacher.nameEnglish)}
                    </h2>
                    <p className="text-xs text-emerald-700 font-semibold truncate">
                      {localize(teacher.designationBangla, teacher.designationEnglish)}
                    </p>
                    {teacher.subjectBangla && (
                      <p className="text-[11px] text-slate-500 truncate">
                        {language === 'bn' ? 'বিষয়:' : 'Subject:'} {localize(teacher.subjectBangla, teacher.subjectEnglish)}
                      </p>
                    )}
                  </div>
                </div>

                {teacher.educationalQualificationsBangla && teacher.educationalQualificationsBangla.length > 0 && (
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-600 space-y-1">
                    <p className="font-semibold text-slate-700 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      <span>{language === 'bn' ? 'যোগ্যতা:' : 'Qualifications:'}</span>
                    </p>
                    <p className="line-clamp-2">
                      {language === 'bn'
                        ? teacher.educationalQualificationsBangla.join(', ')
                        : teacher.educationalQualificationsEnglish?.join(', ')}
                    </p>
                  </div>
                )}

                <div className="text-[11px] text-slate-500 space-y-1 font-mono">
                  {teacher.pdsIndexNo && (
                    <p>
                      <strong className="text-slate-700 font-sans">PDS/Index:</strong> {teacher.pdsIndexNo}
                    </p>
                  )}
                  {teacher.phonePublic && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{teacher.phonePublic}</span>
                    </p>
                  )}
                  {teacher.emailPublic && (
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span className="truncate">{teacher.emailPublic}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(teacher)}
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{t('edit')}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit/Add Teacher Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">
                  {editingId
                    ? language === 'bn'
                      ? 'শিক্ষক প্রোফাইল সম্পাদনা'
                      : 'Edit Teacher Profile'
                    : language === 'bn'
                    ? 'নতুন শিক্ষক যুক্ত করুন'
                    : 'Add Teacher Profile'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'শিক্ষকের নাম (বাংলা)' : 'Teacher Name (Bangla)'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={nameBangla}
                    onChange={(e) => setNameBangla(e.target.value)}
                    placeholder="যেমন: মোঃ মাহমুদুল হাসান"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'শিক্ষকের নাম (ইংরেজি)' : 'Teacher Name (English)'}
                  </label>
                  <input
                    type="text"
                    value={nameEnglish}
                    onChange={(e) => setNameEnglish(e.target.value)}
                    placeholder="e.g. Md. Mahmudul Hasan"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'পদবি (বাংলা)' : 'Designation (Bangla)'}
                  </label>
                  <input
                    type="text"
                    value={designationBangla}
                    onChange={(e) => setDesignationBangla(e.target.value)}
                    placeholder="যেমন: সিনিয়র শিক্ষক (গণিত)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'পদবি (ইংরেজি)' : 'Designation (English)'}
                  </label>
                  <input
                    type="text"
                    value={designationEnglish}
                    onChange={(e) => setDesignationEnglish(e.target.value)}
                    placeholder="e.g. Senior Teacher (Mathematics)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'বিভাগ' : 'Department'}
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as TeacherDepartment)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'পাঠদানের বিষয়' : 'Teaching Subject'}
                  </label>
                  <input
                    type="text"
                    value={subjectBangla}
                    onChange={(e) => setSubjectBangla(e.target.value)}
                    placeholder="যেমন: পদার্থবিজ্ঞান"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'প্রদর্শনের ক্রম (Order)' : 'Display Order'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">PDS / Index No</label>
                  <input
                    type="text"
                    value={pdsIndexNo}
                    onChange={(e) => setPdsIndexNo(e.target.value)}
                    placeholder="e.g. 10458291"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'ইমেইল' : 'Email'}
                  </label>
                  <input
                    type="email"
                    value={emailPublic}
                    onChange={(e) => setEmailPublic(e.target.value)}
                    placeholder="teacher@school.edu.bd"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'ফোন নম্বর' : 'Phone'}
                  </label>
                  <input
                    type="tel"
                    value={phonePublic}
                    onChange={(e) => setPhonePublic(e.target.value)}
                    placeholder="+8801700000000"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'ছবির URL (Photo URL)' : 'Photo URL'}
                </label>
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'শিক্ষাগত যোগ্যতা (কমা দিয়ে আলাদা করুন)' : 'Educational Qualifications (Comma separated)'}
                </label>
                <input
                  type="text"
                  value={qualificationsBangla}
                  onChange={(e) => setQualificationsBangla(e.target.value)}
                  placeholder="যেমন: বি.এস.সি (অনার্স), এম.এস.সি, বি.এড"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-lg font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : t('save')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
