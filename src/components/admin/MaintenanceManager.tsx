import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { RotateCcw, Database, CheckCircle2 } from 'lucide-react';

interface DemoModuleEntry {
  id: string;
  labelBn: string;
  sectionBn: string;
}

const DEMO_MODULES: DemoModuleEntry[] = [
  { id: 'profile', labelBn: 'পরিচিতি ও নেতৃত্বের বাণী', sectionBn: 'প্রতিষ্ঠান' },
  { id: 'header_footer', labelBn: 'হেডার ও হিরো ব্যানার', sectionBn: 'প্রতিষ্ঠান' },
  { id: 'home_portal', labelBn: 'হোম সেবাবক্স ও লিংক', sectionBn: 'প্রতিষ্ঠান' },
  { id: 'recent_activities', labelBn: 'সাম্প্রতিক কার্যক্রম', sectionBn: 'প্রতিষ্ঠান' },
  { id: 'charter', labelBn: 'সিটিজেন চার্টার', sectionBn: 'প্রতিষ্ঠান' },
  { id: 'notices', labelBn: 'নোটিশ বোর্ড', sectionBn: 'নোটিশ ও মিডিয়া' },
  { id: 'facilities', labelBn: 'অবকাঠামো ও গ্যালারি', sectionBn: 'নোটিশ ও মিডিয়া' },
  { id: 'staff', labelBn: 'শিক্ষক ও কর্মচারী', sectionBn: 'জনবল ও কমিটি' },
  { id: 'committee', labelBn: 'পরিচালনা পর্ষদ', sectionBn: 'জনবল ও কমিটি' },
  { id: 'students', labelBn: 'শিক্ষার্থী পরিসংখ্যান', sectionBn: 'একাডেমিক' },
  { id: 'academic', labelBn: 'একাডেমিক পোর্টাল', sectionBn: 'একাডেমিক' },
  { id: 'meritorious', labelBn: 'বোর্ড ফলাফল ও কৃতি', sectionBn: 'একাডেমিক' },
  { id: 'online_school', labelBn: 'অনলাইন ক্লাস', sectionBn: 'একাডেমিক' },
  { id: 'admission', labelBn: 'ভর্তি তথ্য ও আবেদন', sectionBn: 'ভর্তি ও ফি' },
  { id: 'fees', labelBn: 'টিউশন ফি', sectionBn: 'ভর্তি ও ফি' }
];

export const MaintenanceManager: React.FC = () => {
  const { loadModuleDemoData, clearModuleContent, resetToDefault } = useSchool();
  const [confirmClearId, setConfirmClearId] = useState<string | null>(null);
  const [confirmFullReset, setConfirmFullReset] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {feedback && (
        <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Per-module demo loader & clear table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              মডিউল ভিত্তিক ডেমো ডাটা ও রিসেট
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              প্রয়োজন অনুযায়ী নির্দিষ্ট বিভাগের নমুনা তথ্য লোড করুন অথবা খালি করুন।
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {DEMO_MODULES.map((mod) => {
            const isConfirming = confirmClearId === mod.id;
            return (
              <div
                key={mod.id}
                className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-slate-900 truncate">{mod.labelBn}</span>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span className="text-slate-500 shrink-0">{mod.sectionBn}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const label = loadModuleDemoData(mod.id);
                      setConfirmClearId(null);
                      notify(`"${label || mod.labelBn}"-এ ডেমো ডাটা লোড হয়েছে`);
                    }}
                    className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-colors cursor-pointer"
                  >
                    ডেমো লোড
                  </button>

                  {!isConfirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClearId(mod.id)}
                      className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-700 font-medium transition-colors cursor-pointer"
                    >
                      খালি করুন
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200">
                      <span className="text-rose-800 font-medium">নিশ্চিত?</span>
                      <button
                        type="button"
                        onClick={() => {
                          const label = clearModuleContent(mod.id);
                          setConfirmClearId(null);
                          notify(`"${label || mod.labelBn}" খালি করা হয়েছে`);
                        }}
                        className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                      >
                        হ্যাঁ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearId(null)}
                        className="px-1.5 py-0.5 rounded text-slate-600 hover:bg-white cursor-pointer"
                      >
                        না
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Website Reset */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
            <Database className="w-4 h-4 text-slate-500" />
            <span>সম্পূর্ণ ওয়েবসাইট ডিফল্ট রিসেট</span>
          </div>
          <p className="text-xs text-slate-500">
            বর্তমান ওয়েবসাইটের সকল কাস্টম পরিবর্তন মুছে প্রাথমিক ডিফল্ট ডাটাবেজে ফিরিয়ে আনবে।
          </p>
        </div>

        <div className="shrink-0">
          {!confirmFullReset ? (
            <button
              type="button"
              onClick={() => setConfirmFullReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ডিফল্ট রিসেট করুন</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-rose-50 border border-rose-200">
              <span className="text-rose-900 font-medium">সব তথ্য রিসেট করবেন?</span>
              <button
                type="button"
                onClick={() => {
                  resetToDefault();
                  setConfirmFullReset(false);
                  notify('ওয়েবসাইট ডিফল্ট অবস্থায় রিস্টোর হয়েছে');
                }}
                className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
              >
                নিশ্চিত
              </button>
              <button
                type="button"
                onClick={() => setConfirmFullReset(false)}
                className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 font-medium cursor-pointer"
              >
                বাতিল
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
