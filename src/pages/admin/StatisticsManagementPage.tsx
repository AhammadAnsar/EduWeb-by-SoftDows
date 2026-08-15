/**
 * SoftDows EduWeb - Student Statistics Management CMS
 * Manage class-wise student enrollment numbers, boys vs girls ratio, and section counts.
 */

import React, { useState } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { StudentStatisticsItem } from '@/src/types';
import { PieChart, Save, Plus, Trash2, CheckCircle, Users } from 'lucide-react';

export const StatisticsManagementPage: React.FC = () => {
  const { language, t } = useLanguage();

  const [stats, setStats] = useState<StudentStatisticsItem[]>([
    { id: 'st-6', classNameBangla: 'ষষ্ঠ শ্রেণি', classNameEnglish: 'Class 6', boysCount: 140, girlsCount: 160, totalCount: 300, sectionCount: 4 },
    { id: 'st-7', classNameBangla: 'সপ্তম শ্রেণি', classNameEnglish: 'Class 7', boysCount: 135, girlsCount: 155, totalCount: 290, sectionCount: 4 },
    { id: 'st-8', classNameBangla: 'অষ্টম শ্রেণি', classNameEnglish: 'Class 8', boysCount: 150, girlsCount: 160, totalCount: 310, sectionCount: 4 },
    { id: 'st-9', classNameBangla: 'নবম শ্রেণি', classNameEnglish: 'Class 9', boysCount: 145, girlsCount: 165, totalCount: 310, sectionCount: 4 },
    { id: 'st-10', classNameBangla: 'দশম শ্রেণি', classNameEnglish: 'Class 10', boysCount: 130, girlsCount: 150, totalCount: 280, sectionCount: 4 },
    { id: 'st-11', classNameBangla: 'একাদশ শ্রেণি', classNameEnglish: 'Class 11 (College)', boysCount: 180, girlsCount: 210, totalCount: 390, sectionCount: 5 },
    { id: 'st-12', classNameBangla: 'দ্বাদশ শ্রেণি', classNameEnglish: 'Class 12 (College)', boysCount: 175, girlsCount: 205, totalCount: 380, sectionCount: 5 },
  ]);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleUpdateItem = (id: string, field: 'boysCount' | 'girlsCount' | 'sectionCount', val: number) => {
    setStats(
      stats.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, [field]: val };
        updated.totalCount = updated.boysCount + updated.girlsCount;
        return updated;
      })
    );
  };

  const totalStudents = stats.reduce((acc, curr) => acc + curr.totalCount, 0);
  const totalBoys = stats.reduce((acc, curr) => acc + curr.boysCount, 0);
  const totalGirls = stats.reduce((acc, curr) => acc + curr.girlsCount, 0);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <PieChart className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'শিক্ষার্থী পরিসংখ্যান ব্যবস্থাপনা' : 'Student Enrollment Statistics'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'শ্রেণিভিত্তিক ছাত্র-ছাত্রীদের সংখ্যা এবং মোট শিক্ষার্থী পরিসংখ্যান হালনাগাদ করুন।'
              : 'Configure student counts, boys vs girls enrollment, and section statistics.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{savedSuccess ? 'সংরক্ষিত!' : t('save')}</span>
        </button>
      </div>

      {/* Aggregate KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs text-slate-500 font-semibold">{language === 'bn' ? 'সর্বমোট শিক্ষার্থী' : 'Total Students'}</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {formatLocalizedNumber(totalStudents, language)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs text-slate-500 font-semibold">{language === 'bn' ? 'মোট ছাত্র (Boys)' : 'Total Boys'}</p>
          <p className="text-2xl sm:text-3xl font-black text-blue-600 font-mono">
            {formatLocalizedNumber(totalBoys, language)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs text-slate-500 font-semibold">{language === 'bn' ? 'মোট ছাত্রী (Girls)' : 'Total Girls'}</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono">
            {formatLocalizedNumber(totalGirls, language)}
          </p>
        </div>
      </div>

      {/* Editable Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">শ্রেণি (Class)</th>
                <th className="py-3 px-4">ছাত্র সংখ্যা (Boys)</th>
                <th className="py-3 px-4">ছাত্রী সংখ্যা (Girls)</th>
                <th className="py-3 px-4">মোট শিক্ষার্থী (Total)</th>
                <th className="py-3 px-4">শাখা (Sections)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-bold text-slate-800">
                    {language === 'bn' ? row.classNameBangla : row.classNameEnglish}
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={row.boysCount}
                      onChange={(e) => handleUpdateItem(row.id, 'boysCount', parseInt(e.target.value) || 0)}
                      className="w-24 px-2.5 py-1.5 border border-slate-300 rounded font-mono"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={row.girlsCount}
                      onChange={(e) => handleUpdateItem(row.id, 'girlsCount', parseInt(e.target.value) || 0)}
                      className="w-24 px-2.5 py-1.5 border border-slate-300 rounded font-mono"
                    />
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 font-mono text-sm">
                    {formatLocalizedNumber(row.totalCount, language)}
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={row.sectionCount}
                      onChange={(e) => handleUpdateItem(row.id, 'sectionCount', parseInt(e.target.value) || 1)}
                      className="w-20 px-2.5 py-1.5 border border-slate-300 rounded font-mono"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
