import React, { useState, useEffect, useCallback } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { ClassStudentStat } from '../../types/school';
import { validateStudentEnrollmentRow } from '../../utils/schoolCalculators';
import { CMS_SAVE_EVENT, CmsSaveEventDetail } from '../../utils/cmsSaveBridge';
import { Save, Check, Users, AlertCircle } from 'lucide-react';

export const StudentStatsManager: React.FC = () => {
  const { data, updateStudentStats } = useSchool();
  const [stats, setStats] = useState<ClassStudentStat[]>(data.studentStats);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setStats(data.studentStats);
  }, [data.studentStats]);

  const handleChange = (index: number, field: keyof ClassStudentStat, val: any) => {
    setErrorMsg(null);
    const updated = [...stats];
    updated[index] = { ...updated[index], [field]: val };
    setStats(updated);
  };

  const commitSave = useCallback(() => {
    for (let i = 0; i < stats.length; i++) {
      const check = validateStudentEnrollmentRow(stats[i]);
      if (!check.isValid) {
        setErrorMsg(check.validationErrors[0] || `${stats[i].gradeBn}-এর শিক্ষার্থী সংখ্যা সঠিক নয়।`);
        return;
      }
    }
    setErrorMsg(null);
    updateStudentStats(stats);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }, [stats, updateStudentStats]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    commitSave();
  };

  useEffect(() => {
    const onGlobalSave = (ev: Event) => {
      const custom = ev as CustomEvent<CmsSaveEventDetail>;
      if (custom.detail) custom.detail.handled = true;
      commitSave();
    };
    window.addEventListener(CMS_SAVE_EVENT, onGlobalSave);
    return () => window.removeEventListener(CMS_SAVE_EVENT, onGlobalSave);
  }, [commitSave]);

  return (
    <form onSubmit={handleSave} className="space-y-6 text-xs text-slate-700">
      <div
        data-action-anchor="students-table"
        className="bg-white p-5 rounded-xl border border-slate-200"
      >
        <div className="flex items-center justify-between pb-3 border-b mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" />
            <div>
              <h4 className="font-bold text-slate-900 text-sm">শ্রেণিভিত্তিক শিক্ষার্থী ও উপবৃত্তি ডাটা এডিটর</h4>
              <p className="text-slate-500">ব্যানবেইস ২.১ ও ২.২ সেকশনের অন্তর্ভুক্ত তথ্যসমূহ (ছাত্রী ও উপবৃত্তি সংখ্যা মোট শিক্ষার্থীর বেশি হতে পারবে না)</p>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-slate-700 uppercase font-semibold border-b">
              <tr>
                <th className="p-3">শ্রেণি</th>
                <th className="p-3">মোট ছাত্র-ছাত্রী</th>
                <th className="p-3">ছাত্রী সংখ্যা</th>
                <th className="p-3">মানবিক শাখা</th>
                <th className="p-3">ব্যবসায় শিক্ষা</th>
                <th className="p-3">বিজ্ঞান শাখা</th>
                <th className="p-3">উপবৃত্তি প্রাপ্ত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {stats.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{s.gradeBn}</td>
                  <td className="p-3">
                    <input
                      type="number"
                      value={s.totalStudents}
                      onChange={(e) => handleChange(idx, 'totalStudents', Number(e.target.value))}
                      className="w-20 px-2 py-1 border rounded bg-slate-50 font-mono font-bold"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      value={s.femaleStudents}
                      onChange={(e) => handleChange(idx, 'femaleStudents', Number(e.target.value))}
                      className="w-20 px-2 py-1 border rounded bg-slate-50 font-mono"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      disabled={idx < 3}
                      value={s.humanities ?? ''}
                      onChange={(e) => handleChange(idx, 'humanities', Number(e.target.value))}
                      placeholder={idx < 3 ? '—' : '০'}
                      className="w-20 px-2 py-1 border rounded bg-slate-50 font-mono disabled:opacity-40"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      disabled={idx < 3}
                      value={s.business ?? ''}
                      onChange={(e) => handleChange(idx, 'business', Number(e.target.value))}
                      placeholder={idx < 3 ? '—' : '০'}
                      className="w-20 px-2 py-1 border rounded bg-slate-50 font-mono disabled:opacity-40"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      disabled={idx < 3}
                      value={s.science ?? ''}
                      onChange={(e) => handleChange(idx, 'science', Number(e.target.value))}
                      placeholder={idx < 3 ? '—' : '০'}
                      className="w-20 px-2 py-1 border rounded bg-slate-50 font-mono disabled:opacity-40"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      value={s.stipendTotal}
                      onChange={(e) => handleChange(idx, 'stipendTotal', Number(e.target.value))}
                      className="w-20 px-2 py-1 border rounded bg-slate-50 font-mono text-amber-700 font-bold"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="hidden md:flex justify-end">
        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer"
        >
          {saved ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'সংরক্ষিত হয়েছে!' : 'শিক্ষার্থী পরিসংখ্যান সংরক্ষণ'}</span>
        </button>
      </div>
    </form>
  );
};
