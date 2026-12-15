import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { MeritoriousStudent, BoardResultStat } from '../../types/school';
import {
  Trophy,
  Award,
  School,
  FileSpreadsheet,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  GraduationCap,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import {
  validateAndDeriveBoardResult,
  sortBoardResultsDescending
} from '../../utils/schoolCalculators';

export const MeritoriousManager: React.FC = () => {
  const {
    data,
    addMeritoriousStudent,
    updateMeritoriousStudent,
    deleteMeritoriousStudent,
    moveMeritoriousStudent,
    addBoardResult,
    updateBoardResult,
    deleteBoardResult
  } = useSchool();

  const [activeSubTab, setActiveSubTab] = useState<'students' | 'results'>('students');

  // Meritorious Student Form State
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [studentForm, setStudentForm] = useState<Omit<MeritoriousStudent, 'id'>>({
    nameBn: '',
    nameEn: '',
    examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
    passingYearBn: '২০২৫',
    gpaBn: 'জিপিএ ৫.০০',
    groupBn: 'বিজ্ঞান বিভাগ',
    achievementBn: '',
    currentInstitutionBn: '',
    photoUrl: data.profile.logoUrl
  });

  // Board Result Form State
  const [editingResultId, setEditingResultId] = useState<string | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);
  const [resultForm, setResultForm] = useState<Omit<BoardResultStat, 'id'>>({
    yearBn: '২০২৬',
    examNameBn: 'এসএসসি (SSC)',
    totalExaminees: 65,
    passed: 62,
    gpa5Count: 9,
    passRateBn: '৯৫.৩৮%'
  });

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.nameBn.trim()) return;
    if (editingStudentId) {
      updateMeritoriousStudent(editingStudentId, studentForm);
      setEditingStudentId(null);
    } else {
      addMeritoriousStudent(studentForm);
    }
    setStudentForm({
      nameBn: '',
      nameEn: '',
      examNameBn: 'এসএসসি পাবলিক পরীক্ষা',
      passingYearBn: '২০২৫',
      gpaBn: 'জিপিএ ৫.০০',
      groupBn: 'বিজ্ঞান বিভাগ',
      achievementBn: '',
      currentInstitutionBn: '',
      photoUrl: data.profile.logoUrl
    });
  };

  const handleEditStudent = (st: MeritoriousStudent) => {
    setEditingStudentId(st.id);
    setStudentForm({
      nameBn: st.nameBn,
      nameEn: st.nameEn || '',
      examNameBn: st.examNameBn,
      passingYearBn: st.passingYearBn,
      gpaBn: st.gpaBn,
      groupBn: st.groupBn,
      achievementBn: st.achievementBn,
      currentInstitutionBn: st.currentInstitutionBn || '',
      photoUrl: st.photoUrl
    });
  };

  const handleResultMetricsChange = (
    updates: Partial<Pick<BoardResultStat, 'totalExaminees' | 'passed' | 'gpa5Count'>>
  ) => {
    setResultError(null);
    const next = { ...resultForm, ...updates };
    const derived = validateAndDeriveBoardResult(next);
    setResultForm({
      ...next,
      passRateBn: derived.passRateBn
    });
  };

  const handleSaveResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultForm.yearBn.trim()) return;
    const derived = validateAndDeriveBoardResult(resultForm);
    if (!derived.isValid) {
      setResultError(derived.validationErrors[0] || 'বোর্ড ফলাফলের সংখ্যা সঠিক নয়।');
      return;
    }
    setResultError(null);
    const canonicalPayload: Omit<BoardResultStat, 'id'> = {
      yearBn: resultForm.yearBn.trim(),
      examNameBn: resultForm.examNameBn.trim(),
      totalExaminees: derived.totalExaminees,
      passed: derived.passed,
      gpa5Count: derived.gpa5Count,
      passRateBn: derived.passRateBn
    };
    if (editingResultId) {
      updateBoardResult(editingResultId, canonicalPayload);
      setEditingResultId(null);
    } else {
      addBoardResult(canonicalPayload);
    }
    setResultForm({
      yearBn: '২০২৬',
      examNameBn: 'এসএসসি (SSC)',
      totalExaminees: 65,
      passed: 62,
      gpa5Count: 9,
      passRateBn: '৯৫.৩৮%'
    });
  };

  const handleEditResult = (r: BoardResultStat) => {
    setEditingResultId(r.id);
    setResultError(null);
    const derived = validateAndDeriveBoardResult(r);
    setResultForm({
      yearBn: r.yearBn,
      examNameBn: r.examNameBn,
      totalExaminees: derived.totalExaminees,
      passed: derived.passed,
      gpa5Count: derived.gpa5Count,
      passRateBn: derived.passRateBn
    });
  };

  const studentsList = data.meritoriousStudents || [];
  const resultsList = sortBoardResultsDescending(data.boardResults || []).map((r) => ({
    ...r,
    ...validateAndDeriveBoardResult(r)
  }));

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {/* Overview Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[#005A43] text-xs font-bold mb-1">
            <Trophy className="w-3.5 h-3.5 text-[#005A43]" />
            <span>কৃতি শিক্ষার্থী ও বোর্ড ফলাফল ম্যানেজমেন্ট</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            আমাদের গৌরবোজ্জ্বল কৃতি শিক্ষার্থী ও বোর্ড ফলাফল পরিচালনা
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            সর্বশেষ যোগ করা কৃতি শিক্ষার্থী স্বয়ংক্রিয়ভাবে তালিকার সবার উপরে যুক্ত হবে। তালিকার প্রথম ৮ জন হোমপেজে ৪ কলামের গ্রিডে (মোবাইলে স্মার্ট লিস্টে) এবং সকলে ডেডিকেটেড <code>/meritorious/</code> পেজে প্রদর্শিত হবে।
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-white px-3.5 py-2 rounded-xl border border-amber-200 text-center shadow-2xs">
            <span className="block text-amber-700 font-extrabold text-lg">{studentsList.length}</span>
            <span className="text-[10px] text-slate-500 font-semibold">কৃতি শিক্ষার্থী</span>
          </div>
          <div className="bg-white px-3.5 py-2 rounded-xl border border-amber-200 text-center shadow-2xs">
            <span className="block text-emerald-700 font-extrabold text-lg">{resultsList.length}</span>
            <span className="text-[10px] text-slate-500 font-semibold">বোর্ড পরীক্ষা</span>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveSubTab('students')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold transition-colors cursor-pointer ${
            activeSubTab === 'students'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>কৃতি শিক্ষার্থী তালিকা ({studentsList.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('results')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold transition-colors cursor-pointer ${
            activeSubTab === 'results'
              ? 'bg-emerald-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>বোর্ড পরীক্ষার ফলাফল সামারি ({resultsList.length})</span>
        </button>
      </div>

      {/* TAB 1: MERITORIOUS STUDENTS */}
      {activeSubTab === 'students' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveStudent}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-[#005A43]" />
                <span>{editingStudentId ? 'কৃতি শিক্ষার্থীর তথ্য সম্পাদনা করুন' : 'নতুন কৃতি শিক্ষার্থী যোগ করুন'}</span>
              </h4>
              {editingStudentId && (
                <button
                  type="button"
                  onClick={() => setEditingStudentId(null)}
                  className="inline-flex items-center gap-1 text-red-600 font-semibold hover:underline cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-1">শিক্ষার্থীর নাম (বাংলায়) *</label>
                <input
                  type="text"
                  required
                  value={studentForm.nameBn}
                  onChange={(e) => setStudentForm({ ...studentForm, nameBn: e.target.value })}
                  placeholder="যেমন: নুসরাত জাহান তামান্না"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">পরীক্ষার নাম *</label>
                <input
                  type="text"
                  value={studentForm.examNameBn}
                  onChange={(e) => setStudentForm({ ...studentForm, examNameBn: e.target.value })}
                  placeholder="যেমন: এসএসসি পরীক্ষা"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">পাশের সন *</label>
                <input
                  type="text"
                  required
                  value={studentForm.passingYearBn}
                  onChange={(e) => setStudentForm({ ...studentForm, passingYearBn: e.target.value })}
                  placeholder="যেমন: ২০২৫"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">প্রাপ্ত ফলাফল / জিপিএ *</label>
                <input
                  type="text"
                  required
                  value={studentForm.gpaBn}
                  onChange={(e) => setStudentForm({ ...studentForm, gpaBn: e.target.value })}
                  placeholder="যেমন: জিপিএ ৫.০০"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">বিভাগ (গ্রুপ)</label>
                <input
                  type="text"
                  value={studentForm.groupBn}
                  onChange={(e) => setStudentForm({ ...studentForm, groupBn: e.target.value })}
                  placeholder="যেমন: বিজ্ঞান বিভাগ / মানবিক বিভাগ"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">বর্তমান প্রতিষ্ঠান বা বিশেষ অর্জন</label>
                <input
                  type="text"
                  value={studentForm.currentInstitutionBn}
                  onChange={(e) => setStudentForm({ ...studentForm, currentInstitutionBn: e.target.value })}
                  placeholder="যেমন: ঢাকা নটর ডেম কলেজ"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">অর্জন / স্বীকৃতির বিবরণ</label>
                <input
                  type="text"
                  value={studentForm.achievementBn}
                  onChange={(e) => setStudentForm({ ...studentForm, achievementBn: e.target.value })}
                  placeholder="যেমন: কুমিল্লা বোর্ডে ট্যালেন্টপুল মেধা বৃত্তি ও গোল্ডেন জিপিএ ৫.০০ অর্জন"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">শিক্ষার্থীর পাসপোর্ট সাইজ ছবি</label>
                <ImageUploader
                  label="ছবি আপলোড করুন"
                  value={studentForm.photoUrl}
                  onChange={(url) => setStudentForm({ ...studentForm, photoUrl: url })}
                  previewShape="rounded"
                />
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
              >
                <Check className="w-4 h-4" />
                <span>{editingStudentId ? 'আপডেট সংরক্ষণ করুন' : 'কৃতি শিক্ষার্থী যোগ করুন'}</span>
              </button>
            </div>
          </form>

          {/* List of Meritorious Students */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {studentsList.map((st, idx) => (
              <div
                key={st.id}
                className="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-400 shadow-2xs flex flex-col justify-between group transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 font-bold text-[11px]">
                      <Award className="w-3 h-3 text-amber-700" />
                      {st.gpaBn}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                      {st.examNameBn} · {st.passingYearBn}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden ring-2 ring-amber-400/40 bg-slate-100 shrink-0">
                      <img
                        src={st.photoUrl}
                        alt={st.nameBn}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-slate-900 truncate">{st.nameBn}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{st.groupBn}</p>
                      {st.currentInstitutionBn && (
                        <p className="text-[10px] text-emerald-800 font-medium truncate flex items-center gap-1 mt-0.5">
                          <School className="w-3 h-3 shrink-0" />
                          <span>{st.currentInstitutionBn}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  {st.achievementBn && (
                    <p className="text-[11px] text-slate-600 line-clamp-2 mt-2 leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100">
                      {st.achievementBn}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      #{idx + 1}
                    </span>
                    {idx < 8 && (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        হোমপেজ শোকেস
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveMeritoriousStudent(idx, 'up')}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-800 hover:bg-emerald-50 disabled:opacity-30 cursor-pointer"
                      title="উপরে নিন"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === studentsList.length - 1}
                      onClick={() => moveMeritoriousStudent(idx, 'down')}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-800 hover:bg-emerald-50 disabled:opacity-30 cursor-pointer"
                      title="নিচে নিন"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditStudent(st)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-amber-800 hover:bg-amber-50 cursor-pointer"
                      title="সম্পাদনা করুন"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`আপনি কি "${st.nameBn}"-কে মুছে ফেলতে চান?`)) {
                          deleteMeritoriousStudent(st.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: BOARD RESULTS */}
      {activeSubTab === 'results' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveResult}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="font-bold text-slate-900 text-sm">
                {editingResultId ? 'বোর্ড পরীক্ষার ফলাফল সম্পাদনা' : 'নতুন শিক্ষাবর্ষের ফলাফল যোগ করুন'}
              </h4>
              {editingResultId && (
                <button
                  type="button"
                  onClick={() => setEditingResultId(null)}
                  className="inline-flex items-center gap-1 text-red-600 font-semibold hover:underline cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-1">পরীক্ষার সাল *</label>
                <input
                  type="text"
                  required
                  value={resultForm.yearBn}
                  onChange={(e) => setResultForm({ ...resultForm, yearBn: e.target.value })}
                  placeholder="যেমন: ২০২৬"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">পরীক্ষার নাম *</label>
                <input
                  type="text"
                  required
                  value={resultForm.examNameBn}
                  onChange={(e) => setResultForm({ ...resultForm, examNameBn: e.target.value })}
                  placeholder="যেমন: এসএসসি (SSC)"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">মোট পরীক্ষার্থী *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={resultForm.totalExaminees}
                  onChange={(e) =>
                    handleResultMetricsChange({ totalExaminees: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">উত্তীর্ণ পরীক্ষার্থী *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={resultForm.passed}
                  onChange={(e) =>
                    handleResultMetricsChange({ passed: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">জিপিএ ৫.০০ প্রাপ্ত সংখ্যা *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={resultForm.gpa5Count}
                  onChange={(e) =>
                    handleResultMetricsChange({ gpa5Count: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">পাসের হার (স্বয়ংক্রিয়ভাবে নির্ণীত) *</label>
                <input
                  type="text"
                  readOnly
                  value={resultForm.passRateBn}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-100 font-mono text-emerald-900 font-bold"
                />
              </div>
            </div>

            {resultError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 font-semibold text-xs">
                {resultError}
              </div>
            )}

            <div className="pt-2 text-right">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-white font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
              >
                <Check className="w-4 h-4" />
                <span>{editingResultId ? 'আপডেট সংরক্ষণ করুন' : 'ফলাফল তথ্য সংরক্ষণ করুন'}</span>
              </button>
            </div>
          </form>

          {/* Results Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">পরীক্ষার সাল</th>
                  <th className="py-3 px-4">পরীক্ষার নাম</th>
                  <th className="py-3 px-4 text-center">মোট পরীক্ষার্থী</th>
                  <th className="py-3 px-4 text-center">উত্তীর্ণ</th>
                  <th className="py-3 px-4 text-center">জিপিএ ৫.০০</th>
                  <th className="py-3 px-4 text-center">পাসের হার</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resultsList.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{r.yearBn}</td>
                    <td className="py-3 px-4">{r.examNameBn}</td>
                    <td className="py-3 px-4 text-center font-mono">{r.totalExaminees} জন</td>
                    <td className="py-3 px-4 text-center font-mono text-emerald-800 font-semibold">{r.passed} জন</td>
                    <td className="py-3 px-4 text-center font-mono text-amber-700 font-bold">{r.gpa5Count} জন</td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">{r.passRateBn}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditResult(r)}
                          className="p-1 rounded text-slate-600 hover:text-emerald-900"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`আপনি কি "${r.yearBn}" সালের ফলাফল মুছে ফেলতে চান?`)) {
                              deleteBoardResult(r.id);
                            }
                          }}
                          className="p-1 rounded text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
