/**
 * SoftDows EduWeb - Academic & Holiday Calendar Management CMS
 * Manage curriculum details, holidays calendar, class schedules, and academic regulations.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { formatLocalizedNumber, formatLocalizedDate } from '@/src/lib/utils/formatters';
import { AcademicHolidayItem } from '@/src/types';
import { BookOpen, Calendar, Plus, Trash2, Save, CheckCircle, Clock } from 'lucide-react';

export const AcademicManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t } = useLanguage();
  const { hasRole } = useAuth();

  const [holidays, setHolidays] = useState<AcademicHolidayItem[]>([
    { id: 'hol-1', titleBangla: 'আন্তর্জাতিক মাতৃভাষা দিবস', titleEnglish: 'International Mother Language Day', startDate: '2026-02-21', endDate: '2026-02-21', totalDays: 1, type: 'National' },
    { id: 'hol-2', titleBangla: 'পবিত্র শব-ই-বরাত', titleEnglish: 'Shab-e-Barat', startDate: '2026-03-04', endDate: '2026-03-04', totalDays: 1, type: 'Religious' },
    { id: 'hol-3', titleBangla: 'স্বাধীনতা ও জাতীয় দিবস', titleEnglish: 'Independence & National Day', startDate: '2026-03-26', endDate: '2026-03-26', totalDays: 1, type: 'National' },
    { id: 'hol-4', titleBangla: 'পবিত্র ঈদুল ফিতর ও গ্রীষ্মকালীন অবকাশ', titleEnglish: 'Eid-ul-Fitr & Summer Vacation', startDate: '2026-03-18', endDate: '2026-04-05', totalDays: 19, type: 'Religious' },
    { id: 'hol-5', titleBangla: 'বাংলা নববর্ষ (পহেলা বৈশাখ)', titleEnglish: 'Pohela Boishakh', startDate: '2026-04-14', endDate: '2026-04-14', totalDays: 1, type: 'National' },
  ]);

  const [newTitleBn, setNewTitleBn] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newType, setNewType] = useState<'Religious' | 'National' | 'Executive'>('National');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleAddHoliday = () => {
    if (!newTitleBn.trim() || !newStart) return;
    const item: AcademicHolidayItem = {
      id: 'hol-' + Date.now(),
      titleBangla: newTitleBn.trim(),
      titleEnglish: newTitleEn.trim() || newTitleBn.trim(),
      startDate: newStart,
      endDate: newEnd || newStart,
      totalDays: 1,
      type: newType,
    };
    setHolidays([...holidays, item]);
    setNewTitleBn('');
    setNewTitleEn('');
    setNewStart('');
    setNewEnd('');
  };

  const handleRemove = (id: string) => {
    setHolidays(holidays.filter((h) => h.id !== id));
  };

  const handleSaveAll = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <BookOpen className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'একাডেমিক ক্যালেন্ডার ও ছুটির তালিকা' : 'Academic Calendar & Holidays'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'বার্ষিক ছুটির তালিকা, পরীক্ষার সময়সূচি ও একাডেমিক বিধিমালার বিবরণ পরিচালনা করুন।'
              : 'Configure annual holiday schedules, vacation periods, and academic guidelines.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{savedSuccess ? 'সংরক্ষিত!' : t('save')}</span>
        </button>
      </div>

      {/* Holidays List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
          <Calendar className="w-4 h-4 text-emerald-700" />
          <span>{language === 'bn' ? 'সরকারি ও প্রাতিষ্ঠানিক ছুটির তালিকা' : 'Institutional Holiday List'}</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">ছুটির বিবরণ / উপলক্ষ</th>
                <th className="py-2.5 px-3">শুরুর তারিখ</th>
                <th className="py-2.5 px-3">শেষের তারিখ</th>
                <th className="py-2.5 px-3">ধরন</th>
                <th className="py-2.5 px-3 text-right">মুছুন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {holidays.map((hol) => (
                <tr key={hol.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-800">
                    {language === 'bn' ? hol.titleBangla : hol.titleEnglish}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 font-mono">{formatLocalizedDate(hol.startDate, language)}</td>
                  <td className="py-2.5 px-3 text-slate-600 font-mono">{formatLocalizedDate(hol.endDate, language)}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-bold">
                      {hol.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemove(hol.id)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Holiday Form Strip */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2 text-xs">
          <input
            type="text"
            value={newTitleBn}
            onChange={(e) => setNewTitleBn(e.target.value)}
            placeholder="ছুটির নাম (বাংলা)"
            className="flex-2 px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            value={newTitleEn}
            onChange={(e) => setNewTitleEn(e.target.value)}
            placeholder="Holiday Title (English)"
            className="flex-2 px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="date"
            value={newStart}
            onChange={(e) => setNewStart(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg"
          />
          <input
            type="date"
            value={newEnd}
            onChange={(e) => setNewEnd(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as any)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="National">National</option>
            <option value="Religious">Religious</option>
            <option value="Executive">Executive</option>
          </select>
          <button
            type="button"
            onClick={handleAddHoliday}
            className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-lg shrink-0 cursor-pointer"
          >
            + যোগ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
