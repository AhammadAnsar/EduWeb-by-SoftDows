import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Printer, FileCheck, CheckCircle2, ChevronRight, School } from 'lucide-react';

export const BanbeisReportViewer: React.FC = () => {
  const { data } = useSchool();
  const [activeSection, setActiveSection] = useState<number>(1);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {/* Top Banner */}
      <div className="bg-emerald-950 text-white p-5 rounded-xl border border-emerald-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-800 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
              STATUS: SUBMITTED
            </span>
            <span className="text-emerald-400 font-mono text-xs">ডাউনলোড সময়: ২০-১০-২০২৬, ১১:০২ AM</span>
          </div>
          <h3 className="text-base font-bold text-white">{data.profile.nameBn} - ব্যানবেইস জরিপ প্রতিবেদন</h3>
          <p className="text-xs text-emerald-200">
            বাংলাদেশ শিক্ষাতথ্য ও পরিসংখ্যান ব্যুরো (BANBEIS) অফিসিয়াল ই-সার্ভে ফর্মের প্রতিরূপ
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg cursor-pointer transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>প্রতিবেদন প্রিন্ট / পিডিএফ</span>
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 p-1 bg-slate-200 rounded-xl overflow-x-auto">
        <button
          onClick={() => setActiveSection(1)}
          className={`px-4 py-2 rounded-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
            activeSection === 1 ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          সেকশন ১: মৌলিক তথ্য (ক ও খ)
        </button>
        <button
          onClick={() => setActiveSection(2)}
          className={`px-4 py-2 rounded-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
            activeSection === 2 ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          সেকশন ২: শিক্ষার্থী তথ্য
        </button>
        <button
          onClick={() => setActiveSection(3)}
          className={`px-4 py-2 rounded-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
            activeSection === 3 ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          সেকশন ৩: শিক্ষক ও কর্মচারী তালিকা
        </button>
        <button
          onClick={() => setActiveSection(4)}
          className={`px-4 py-2 rounded-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
            activeSection === 4 ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          সেকশন ৪: বিবিধ ও অবকাঠামো
        </button>
      </div>

      {/* Section 1 */}
      {activeSection === 1 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-6">
          <div className="border-b pb-3">
            <h4 className="font-bold text-slate-900 text-sm">১.১ ও ১.২ সাধারণ ও প্রতিষ্ঠান সংক্রান্ত তথ্য</h4>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">প্রতিষ্ঠানের নাম (বাংলা):</span>
              <strong className="text-slate-900 text-sm">{data.profile.nameBn}</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">প্রতিষ্ঠানের নাম (ইংরেজি):</span>
              <strong className="text-slate-900 text-sm">{data.profile.nameEn}</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">প্রতিষ্ঠানের ধরন ও স্তর:</span>
              <strong className="text-slate-900 text-sm">বিদ্যালয় (মাধ্যমিক ও নিম্ন মাধ্যমিক)</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">শিক্ষার্থীর ধরন:</span>
              <strong className="text-slate-900 text-sm">সহশিক্ষা (বাংলা মাধ্যম)</strong>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">বিভাগ ও জেলা:</span>
              <span className="font-semibold text-slate-800">{data.profile.division}, {data.profile.district}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">উপজেলা ও ইউনিয়ন:</span>
              <span className="font-semibold text-slate-800">{data.profile.upazila}, {data.profile.union}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">মৌজা ও গ্রাম:</span>
              <span className="font-semibold text-slate-800">{data.profile.mouza}, ওয়ার্ড ৯</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[11px]">সংসদীয় আসন:</span>
              <span className="font-semibold text-slate-800">{data.profile.constituencyName} ({data.profile.constituencyNo})</span>
            </div>
          </div>

          <div className="border-t pt-4">
            <h5 className="font-bold text-slate-900 mb-2">১.৬ ভূমি সংক্রান্ত তথ্য</h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <span className="text-slate-500 block">মোট জমির পরিমাণ:</span>
                <span className="text-xl font-bold text-emerald-950 font-mono">৯৫.০০০০ শতাংশ (শতক)</span>
                <span className="text-[11px] text-emerald-700 block mt-0.5">দখল স্বত্বে রয়েছে (১০০%)</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block">খতিয়ান নম্বর:</span>
                <span className="font-bold font-mono text-slate-800">{data.profile.khatianNos}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block">দাগ নম্বরসমূহ:</span>
                <span className="font-bold font-mono text-slate-800">{data.profile.dagNos}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 2 */}
      {activeSection === 2 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="border-b pb-3">
            <h4 className="font-bold text-slate-900 text-sm">২.১ ও ২.২ স্তরভিত্তিক শিক্ষার্থী সংখ্যা (২০২৬ শিক্ষাবর্ষ)</h4>
          </div>
          <table className="w-full text-left border">
            <thead className="bg-slate-100 text-slate-700 font-semibold border-b">
              <tr>
                <th className="p-3">শ্রেণি</th>
                <th className="p-3 text-center">আসন সংখ্যা</th>
                <th className="p-3 text-center">মোট শিক্ষার্থী</th>
                <th className="p-3 text-center">ছাত্রী সংখ্যা</th>
                <th className="p-3 text-center">উপবৃত্তি প্রাপ্ত</th>
                <th className="p-3 text-center">বিশেষ চাহিদাসম্পন্ন</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.studentStats.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-3 font-bold">{s.gradeBn}</td>
                  <td className="p-3 text-center font-mono">১২০</td>
                  <td className="p-3 text-center font-mono font-bold text-emerald-900">{s.totalStudents}</td>
                  <td className="p-3 text-center font-mono text-emerald-700">{s.femaleStudents}</td>
                  <td className="p-3 text-center font-mono text-amber-700">{s.stipendTotal}</td>
                  <td className="p-3 text-center font-mono">{s.specialNeeds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Section 3 */}
      {activeSection === 3 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="border-b pb-3">
            <h4 className="font-bold text-slate-900 text-sm">৩.১ কর্মরত টিচিং এবং নন-টিচিং স্টাফ তালিকা (১৫ জন)</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border">
              <thead className="bg-slate-100 text-slate-700 font-semibold border-b">
                <tr>
                  <th className="p-2 w-8">#</th>
                  <th className="p-2">নাম (বাংলা ও ইংরেজি)</th>
                  <th className="p-2">পদবি ও বিষয়</th>
                  <th className="p-2">টাইপ</th>
                  <th className="p-2">মোবাইল</th>
                  <th className="p-2">NID</th>
                  <th className="p-2">এমপিও তারিখ</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.staff.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-50 text-[11px]">
                    <td className="p-2 font-mono">{idx + 1}</td>
                    <td className="p-2 font-bold text-slate-900">
                      <div>{s.nameBn}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{s.nameEn}</div>
                    </td>
                    <td className="p-2">
                      <div className="font-medium text-emerald-900">{s.designationBn}</div>
                      <div className="text-slate-500">{s.subjectBn}</div>
                    </td>
                    <td className="p-2">{s.type === 'teaching' ? 'টিচিং' : 'নন-টিচিং'}</td>
                    <td className="p-2 font-mono">{s.mobile}</td>
                    <td className="p-2 font-mono">{s.nid}</td>
                    <td className="p-2 font-mono">{s.mpoDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section 4 */}
      {activeSection === 4 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="border-b pb-3">
            <h4 className="font-bold text-slate-900 text-sm">৪.১ হতে ৪.১২ আইসিটি ও বিবিধ সুযোগ-সুবিধা</h4>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block">কম্পিউটার ল্যাব ও পিসি:</span>
              <strong className="text-slate-800">২টি কার্যকর কম্পিউটার</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block">সিসিটিভি নজরদারি:</span>
              <strong className="text-slate-800">১৫টি ক্যামেরা সচল</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block">ইন্টারনেট সুবিধা:</span>
              <strong className="text-slate-800">১০ Mbps ব্রডব্যান্ড + WiFi</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block">খাবার পানি ও নলকূপ:</span>
              <strong className="text-slate-800">নিরাপদ ও আর্সেনিকমুক্ত নলকূপ</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block">টয়লেট ও ওয়াশ ব্লক:</span>
              <strong className="text-slate-800">৯টি ব্যবহারযোগ্য টয়লেট</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-500 block">সহশিক্ষা ও স্কাউট:</span>
              <strong className="text-slate-800">স্কাউট (১৫), গার্লস গাইড (১৫)</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
