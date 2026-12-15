import React from 'react';
import { X, Printer, FileSpreadsheet, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { projectPublicStaffMember } from '../../utils/publicProjection';
import {
  deriveDynamicStaffPostMatrix,
  formatSchoolAddress,
  toBanglaDigits,
} from '../../utils/schoolCalculators';

interface AllStaffRosterPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AllStaffRosterPrintModal: React.FC<AllStaffRosterPrintModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { data } = useSchool();

  if (!isOpen) return null;

  const publicStaffList = (data.staff || []).map((s) => projectPublicStaffMember(s));
  const teachingStaff = publicStaffList
    .filter((s) => s.type === 'teaching')
    .sort((a, b) => a.sl - b.sl);
  const nonTeachingStaff = publicStaffList
    .filter((s) => s.type === 'non-teaching')
    .sort((a, b) => a.sl - b.sl);

  const postSummary = deriveDynamicStaffPostMatrix(data.staff || [], data.staffAnalytics);
  const fullAddress = formatSchoolAddress(data.profile, 'bn');
  const currentYearBn = toBanglaDigits(new Date().getFullYear());

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-3xl max-w-6xl w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[94vh] flex flex-col print:max-h-none print:shadow-none print:border-none print:rounded-none">
        {/* Top Action Bar (Hidden in Print) */}
        <div className="bg-gradient-to-r from-[#022c22] via-[#004d38] to-[#006A4E] px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                অফিশিয়াল শিক্ষক ও কর্মচারী তালিকা (A4 রোস্টার শিট ও প্রিন্ট ভিউ)
              </h3>
              <p className="text-xs text-emerald-200">
                {data.profile.nameBn}
                {data.profile.eiin ? ` · EIIN: ${data.profile.eiin}` : ''} · মোট কর্মরত:{' '}
                {toBanglaDigits(publicStaffList.length)} জন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold transition shadow-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              তালিকা প্রিন্ট / PDF ডাউনলোড করুন
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-100 print:p-0 print:bg-white print:overflow-visible">
          <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 max-w-[210mm] mx-auto print:shadow-none print:border-none print:p-4">
            {/* Official Letterhead Header */}
            <div className="border-b-2 border-slate-900 pb-4 mb-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {data.profile.logoUrl && (
                  <img
                    src={data.profile.logoUrl}
                    alt="Logo"
                    className="w-16 h-16 object-contain"
                  />
                )}
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-950">
                    {data.profile.nameBn}
                  </h1>
                  {data.profile.nameEn && (
                    <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                      {data.profile.nameEn}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 mt-0.5 font-medium">
                    {[
                      fullAddress,
                      data.profile.estDate ? `স্থাপিত: ${data.profile.estDate}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <p className="text-xs font-bold text-[#004d38] mt-0.5">
                    {[
                      data.profile.eiin ? `EIIN: ${data.profile.eiin}` : '',
                      data.profile.schoolCode ? `বিদ্যালয় কোড: ${data.profile.schoolCode}` : '',
                      data.profile.mpoStatus ? `এমপিও স্ট্যাটাস: ${data.profile.mpoStatus}` : '',
                    ]
                      .filter(Boolean)
                      .join(' | ')}
                  </p>
                </div>
              </div>

              <div className="text-right text-xs space-y-1">
                <div className="inline-block px-3 py-1 rounded bg-slate-900 text-white font-extrabold">
                  শিক্ষক ও কর্মচারী বিবরণী
                </div>
                <p className="text-slate-600 font-semibold">শিক্ষাবর্ষ: {currentYearBn}</p>
              </div>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-300">
                <p className="text-[10px] text-slate-500 font-bold">মোট অনুমোদিত পদ</p>
                <p className="text-base font-black text-slate-900">
                  {toBanglaDigits(postSummary.totalSanctioned)} টি
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300">
                <p className="text-[10px] text-emerald-800 font-bold">বর্তমানে কর্মরত</p>
                <p className="text-base font-black text-[#006A4E]">
                  {toBanglaDigits(postSummary.totalActive)} জন
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-300">
                <p className="text-[10px] text-slate-500 font-bold">কর্মরত শিক্ষক-শিক্ষিকা</p>
                <p className="text-base font-black text-slate-900">
                  {toBanglaDigits(teachingStaff.length)} জন
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-300">
                <p className="text-[10px] text-slate-500 font-bold">অফিস ও সহায়ক কর্মচারী</p>
                <p className="text-base font-black text-slate-900">
                  {toBanglaDigits(nonTeachingStaff.length)} জন
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300">
                <p className="text-[10px] text-amber-900 font-bold">শূন্য পদ</p>
                <p className="text-base font-black text-amber-800">
                  {toBanglaDigits(postSummary.totalVacant)} টি
                </p>
              </div>
            </div>

            {/* Table 1: Teaching Faculty */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#006A4E]" />
                  ক. কর্মরত শিক্ষক ও শিক্ষিকামণ্ডলীর তালিকা ({toBanglaDigits(teachingStaff.length)} জন)
                </h2>
                <span className="text-[11px] font-bold text-slate-600">
                  অনুমোদিত শিক্ষক পদ: {toBanglaDigits(postSummary.teachingSanctioned)}টি | কর্মরত:{' '}
                  {toBanglaDigits(teachingStaff.length)} জন | শূন্য:{' '}
                  {toBanglaDigits(postSummary.teachingVacant)}টি
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 font-extrabold border-b border-slate-400">
                      <th className="p-1.5 border-r border-slate-300 text-center w-10">ক্রমিক</th>
                      <th className="p-1.5 border-r border-slate-300 text-left">
                        শিক্ষক/শিক্ষিকার নাম
                      </th>
                      <th className="p-1.5 border-r border-slate-300 text-left">পদবি ও বিষয়</th>
                      <th className="p-1.5 border-r border-slate-300 text-left">শিক্ষাগত যোগ্যতা</th>
                      <th className="p-1.5 border-r border-slate-300 text-center">ইনডেক্স / PDS</th>
                      <th className="p-1.5 border-r border-slate-300 text-center">যোগদান / এমপিও</th>
                      <th className="p-1.5 border-r border-slate-300 text-center">ধরন</th>
                      <th className="p-1.5 text-center">যোগাযোগ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachingStaff.map((t, index) => (
                      <tr key={t.id} className="border-b border-slate-300 hover:bg-slate-50">
                        <td className="p-1.5 border-r border-slate-300 text-center font-bold">
                          {toBanglaDigits(index + 1)}
                        </td>
                        <td className="p-1.5 border-r border-slate-300">
                          <p className="font-extrabold text-slate-900">{t.nameBn}</p>
                          {t.nameEn && (
                            <p className="text-[9.5px] text-slate-500 font-medium">{t.nameEn}</p>
                          )}
                        </td>
                        <td className="p-1.5 border-r border-slate-300">
                          <p className="font-bold text-slate-900">{t.designationBn}</p>
                          <p className="text-[10px] text-[#006A4E] font-semibold">{t.subjectBn}</p>
                        </td>
                        <td className="p-1.5 border-r border-slate-300 font-semibold text-slate-800">
                          {t.qualificationBn || '-'}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 text-center font-mono font-bold text-slate-800">
                          {t.publishPdsPublicly && t.pdsId ? t.pdsId : 'সংরক্ষিত'}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 text-center font-semibold text-slate-800">
                          {t.joiningDate || t.mpoDate || '-'}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 text-center">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-[#006A4E] font-extrabold text-[10px] border border-emerald-200">
                            {t.status || '-'}
                          </span>
                        </td>
                        <td className="p-1.5 text-center font-bold text-slate-900">
                          {t.publishContactPublicly && t.mobile
                            ? t.mobile
                            : data.profile.phone || data.profile.mobile || 'দপ্তরে সংরক্ষিত'}
                        </td>
                      </tr>
                    ))}
                    {teachingStaff.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-4 text-center text-slate-500">
                          কোনো শিক্ষকের তথ্য পাওয়া যায়নি।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Non-Teaching Staff */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#006A4E]" />
                  খ. অফিস ও সহায়ক কর্মচারীদের তালিকা ({toBanglaDigits(nonTeachingStaff.length)} জন)
                </h2>
                <span className="text-[11px] font-bold text-slate-600">
                  অনুমোদিত কর্মচারী পদ: {toBanglaDigits(postSummary.nonTeachingSanctioned)}টি |
                  কর্মরত: {toBanglaDigits(nonTeachingStaff.length)} জন | শূন্য:{' '}
                  {toBanglaDigits(postSummary.nonTeachingVacant)}টি
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 font-extrabold border-b border-slate-400">
                      <th className="p-1.5 border-r border-slate-300 text-center w-10">ক্রমিক</th>
                      <th className="p-1.5 border-r border-slate-300 text-left">কর্মচারীর নাম</th>
                      <th className="p-1.5 border-r border-slate-300 text-left">পদবি ও দায়িত্ব</th>
                      <th className="p-1.5 border-r border-slate-300 text-left">শিক্ষাগত যোগ্যতা</th>
                      <th className="p-1.5 border-r border-slate-300 text-center">ইনডেক্স / PDS</th>
                      <th className="p-1.5 border-r border-slate-300 text-center">যোগদান / এমপিও</th>
                      <th className="p-1.5 border-r border-slate-300 text-center">ধরন</th>
                      <th className="p-1.5 text-center">যোগাযোগ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nonTeachingStaff.map((s, index) => (
                      <tr key={s.id} className="border-b border-slate-300 hover:bg-slate-50">
                        <td className="p-1.5 border-r border-slate-300 text-center font-bold">
                          {toBanglaDigits(index + 1)}
                        </td>
                        <td className="p-1.5 border-r border-slate-300">
                          <p className="font-extrabold text-slate-900">{s.nameBn}</p>
                          {s.nameEn && (
                            <p className="text-[9.5px] text-slate-500 font-medium">{s.nameEn}</p>
                          )}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 font-bold text-slate-900">
                          {s.designationBn}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 font-semibold text-slate-800">
                          {s.qualificationBn || '-'}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 text-center font-mono font-bold text-slate-800">
                          {s.publishPdsPublicly && s.pdsId ? s.pdsId : 'সংরক্ষিত'}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 text-center font-semibold text-slate-800">
                          {s.joiningDate || s.mpoDate || '-'}
                        </td>
                        <td className="p-1.5 border-r border-slate-300 text-center">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-[#006A4E] font-extrabold text-[10px] border border-emerald-200">
                            {s.status || '-'}
                          </span>
                        </td>
                        <td className="p-1.5 text-center font-bold text-slate-900">
                          {s.publishContactPublicly && s.mobile
                            ? s.mobile
                            : data.profile.phone || data.profile.mobile || 'দপ্তরে সংরক্ষিত'}
                        </td>
                      </tr>
                    ))}
                    {nonTeachingStaff.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-4 text-center text-slate-500">
                          কোনো কর্মচারীর তথ্য পাওয়া যায়নি।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Official Signature & Verification Footer */}
            <div className="pt-10 mt-6 border-t border-slate-300 flex items-end justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <ShieldCheck className="w-5 h-5 text-[#006A4E]" />
                <div>
                  <p className="font-bold text-slate-800">
                    প্রাতিষ্ঠানিক যাচাইকৃত রোস্টার বিবরণী
                  </p>
                  <p className="text-[10.5px]">
                    {data.profile.nameBn}
                    {data.profile.eiin ? ` (EIIN: ${data.profile.eiin})` : ''}
                  </p>
                </div>
              </div>

              <div className="text-center">
                <div className="w-52 border-t border-slate-900 pt-1.5 font-extrabold text-slate-950">
                  {data.profile.headNameBn}
                </div>
                <p className="text-[11px] font-bold text-slate-700">
                  {data.profile.headDesignationBn || 'প্রধান শিক্ষক'}, {data.profile.nameBn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
