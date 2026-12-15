import React from 'react';
import { useSchool } from '../../context/SchoolContext';

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? 0).replace(/\d/g, (d) => bnDigits[Number(d)]);
};

export const StudentStatsSection: React.FC = () => {
  const { data, language } = useSchool();
  const isBn = language === 'bn';
  const stats = data.studentStats || [];

  const totalStudents = stats.reduce((acc, curr) => acc + (Number(curr.totalStudents) || 0), 0);
  const totalFemales = stats.reduce((acc, curr) => acc + (Number(curr.femaleStudents) || 0), 0);
  const totalMales = Math.max(0, totalStudents - totalFemales);
  const femalePercentage = totalStudents > 0 ? Math.round((totalFemales / totalStudents) * 100) : 0;

  const totalHumanities = stats.reduce((acc, curr) => acc + (Number(curr.humanities) || 0), 0);
  const totalBusiness = stats.reduce((acc, curr) => acc + (Number(curr.business) || 0), 0);
  const totalScience = stats.reduce((acc, curr) => acc + (Number(curr.science) || 0), 0);
  const totalStipend = stats.reduce((acc, curr) => acc + (Number(curr.stipendTotal) || 0), 0);
  const totalSpecialNeeds = stats.reduce((acc, curr) => acc + (Number(curr.specialNeeds) || 0), 0);

  return (
    <section id="students" className="bg-slate-50 py-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-3 border-b border-slate-200 gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              {isBn ? 'শ্রেণিভিত্তিক তথ্য ও পরিসংখ্যান' : 'Class-wise Enrollment'}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 mt-0.5">
              {isBn ? 'শিক্ষার্থী পরিসংখ্যান ও উপবৃত্তি ড্যাশবোর্ড' : 'Student Statistics & Stipend Overview'}
            </h2>
          </div>
          <div className="text-xs text-slate-500 font-medium">
            {isBn ? 'ব্যানবেইস দাখিলকৃত অনুমোদিত পরিসংখ্যান' : 'Verified Enrollment Data'}
          </div>
        </div>

        {/* Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">{isBn ? 'মোট শিক্ষার্থী' : 'Total Enrolled'}</span>
            <div className="text-3xl font-extrabold text-emerald-950 mt-1">
              {toBanglaDigits(totalStudents)} জন
            </div>
            <p className="text-xs text-slate-500 mt-1">{isBn ? '৬ষ্ঠ হতে ১০ম শ্রেণি পর্যন্ত' : 'Grades 6 through 10'}</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">{isBn ? 'ছাত্র ও ছাত্রী অনুপাত' : 'Gender Ratio'}</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              ছাত্রী: {toBanglaDigits(totalFemales)} ({toBanglaDigits(femalePercentage)}%)
            </div>
            {/* Visual ratio bar */}
            <div className="w-full bg-slate-200 rounded-full h-2 mt-2 overflow-hidden flex">
              <div style={{ width: `${femalePercentage}%` }} className="bg-emerald-600 h-full" />
              <div style={{ width: `${100 - femalePercentage}%` }} className="bg-blue-600 h-full" />
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>ছাত্রী {toBanglaDigits(totalFemales)} জন</span>
              <span>ছাত্র {toBanglaDigits(totalMales)} জন</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">{isBn ? 'উপবৃত্তি ও বিশেষ সহায়তা' : 'Stipend Recipients'}</span>
            <div className="text-3xl font-extrabold text-amber-600 mt-1">
              {toBanglaDigits(totalStipend)} জন
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {isBn
                ? `বিশেষ চাহিদাসম্পন্ন শিক্ষার্থী: ${toBanglaDigits(totalSpecialNeeds)} জন (র‍্যাম্প সুবিধা আছে)`
                : `Special Needs: ${totalSpecialNeeds} students (Ramp accessible)`}
            </p>
          </div>
        </div>

        {/* Detailed Class-wise Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap justify-between items-center gap-2">
            <h3 className="font-bold text-slate-800 text-sm break-words leading-snug">
              {isBn ? 'শ্রেণি, বিভাগ ও উপবৃত্তি প্রাপ্ত শিক্ষার্থীর বিস্তারিত ছক' : 'Grade & Group Wise Distribution'}
            </h3>
            <span className="text-xs text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 shrink-0">
              স্ট্যাটাস: দাখিলকৃত ও অনুমোদিত
            </span>
          </div>

          <div className="smart-table-scroll">
            <table className="w-full min-w-[560px] text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">{isBn ? 'শ্রেণি' : 'Grade'}</th>
                  <th className="py-3 px-4 text-center">{isBn ? 'মোট শিক্ষার্থী' : 'Total'}</th>
                  <th className="py-3 px-4 text-center">{isBn ? 'ছাত্রী সংখ্যা' : 'Girls'}</th>
                  <th className="py-3 px-4 text-center">{isBn ? 'মানবিক' : 'Humanities'}</th>
                  <th className="py-3 px-4 text-center">{isBn ? 'ব্যবসায় শিক্ষা' : 'Business'}</th>
                  <th className="py-3 px-4 text-center">{isBn ? 'বিজ্ঞান' : 'Science'}</th>
                  <th className="py-3 px-4 text-center">{isBn ? 'উপবৃত্তি' : 'Stipend'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {stats.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{isBn ? row.gradeBn : row.gradeEn}</td>
                    <td className="py-3 px-4 text-center font-bold text-emerald-900">
                      {toBanglaDigits(row.totalStudents)}
                    </td>
                    <td className="py-3 px-4 text-center text-emerald-700">
                      {toBanglaDigits(row.femaleStudents)}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600">
                      {row.humanities != null ? toBanglaDigits(row.humanities) : '—'}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600">
                      {row.business != null ? toBanglaDigits(row.business) : '—'}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600">
                      {row.science != null ? toBanglaDigits(row.science) : '—'}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-amber-700">
                      {toBanglaDigits(row.stipendTotal)}
                    </td>
                  </tr>
                ))}
                {/* Dynamic Total Row */}
                <tr className="bg-emerald-50/60 font-bold text-slate-900 border-t-2 border-emerald-800">
                  <td className="py-3 px-4">{isBn ? 'সর্বমোট' : 'Grand Total'}</td>
                  <td className="py-3 px-4 text-center text-emerald-950 text-sm">
                    {toBanglaDigits(totalStudents)}
                  </td>
                  <td className="py-3 px-4 text-center text-emerald-900 text-sm">
                    {toBanglaDigits(totalFemales)}
                  </td>
                  <td className="py-3 px-4 text-center text-slate-800">
                    {toBanglaDigits(totalHumanities)}
                  </td>
                  <td className="py-3 px-4 text-center text-slate-800">
                    {toBanglaDigits(totalBusiness)}
                  </td>
                  <td className="py-3 px-4 text-center text-slate-800">
                    {toBanglaDigits(totalScience)}
                  </td>
                  <td className="py-3 px-4 text-center text-amber-800 text-sm">
                    {toBanglaDigits(totalStipend)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
