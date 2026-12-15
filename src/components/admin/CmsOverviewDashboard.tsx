import React, { useMemo } from 'react';
import {
  Users,
  GraduationCap,
  Bell,
  CheckCircle2,
  ArrowRight,
  ClipboardList,
  Columns2,
  ExternalLink
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { PageRoute } from '../../types/school';
import { VisitorTrafficWidget } from './VisitorTrafficWidget';

interface CmsOverviewDashboardProps {
  isDark: boolean;
  readinessPercent: number;
  completedTasks: number;
  totalTasks: number;
  onOpenContextualPreview?: (route: PageRoute) => void;
}

const toBnDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

export const CmsOverviewDashboard: React.FC<CmsOverviewDashboardProps> = ({
  isDark,
  readinessPercent,
  completedTasks,
  totalTasks,
  onOpenContextualPreview
}) => {
  const { data, setActiveAdminTab, navigateTo } = useSchool();

  const totalStudents = useMemo(
    () =>
      (data.studentStats || []).reduce(
        (sum, row) => sum + (Number(row.boys) || 0) + (Number(row.girls) || 0),
        0
      ),
    [data.studentStats]
  );

  const totalApplications =
    (data.admissionPortal?.applications?.length || 0) +
    (data.upobrittiApplications?.length || 0);

  const quickStats = [
    {
      id: 'students',
      label: 'মোট শিক্ষার্থী',
      value: toBnDigits(totalStudents),
      meta: `${toBnDigits((data.studentStats || []).length)}টি শ্রেণি`,
      icon: GraduationCap,
      targetTab: 'students'
    },
    {
      id: 'staff',
      label: 'শিক্ষক ও কর্মচারী',
      value: toBnDigits((data.staff || []).length),
      meta: 'সক্রিয় জনবল',
      icon: Users,
      targetTab: 'staff'
    },
    {
      id: 'notices',
      label: 'প্রকাশিত নোটিশ',
      value: toBnDigits((data.notices || []).length),
      meta: 'নোটিশ বোর্ড',
      icon: Bell,
      targetTab: 'notices'
    },
    {
      id: 'applications',
      label: 'ভর্তি ও উপবৃত্তি',
      value: toBnDigits(totalApplications),
      meta: 'জমা আবেদন',
      icon: ClipboardList,
      targetTab: 'admission'
    },
    {
      id: 'readiness',
      label: 'ওয়েবসাইট প্রস্তুতি',
      value: `${toBnDigits(readinessPercent)}%`,
      meta: `${toBnDigits(completedTasks)}/${toBnDigits(totalTasks)} ধাপ`,
      icon: CheckCircle2,
      targetTab: 'export'
    }
  ];

  const publicFlowModules: Array<{
    tabId: string;
    titleBn: string;
    route: PageRoute;
    summaryBn: string;
  }> = [
    {
      tabId: 'header_footer',
      titleBn: 'হেডার, ফুটার ও ব্র্যান্ডিং',
      route: '/',
      summaryBn: `${toBnDigits((data.menuItems || []).length)}টি মেনু আইটেম`
    },
    {
      tabId: 'home_portal',
      titleBn: 'হোম স্লাইডার, সেবাবক্স ও জরুরি নম্বর',
      route: '/',
      summaryBn: `${toBnDigits((data.serviceBoxes || []).length)}টি সেবাবক্স · ${toBnDigits((data.emergencyHotlines || []).length)}টি জরুরি নম্বর`
    },
    {
      tabId: 'profile',
      titleBn: 'প্রতিষ্ঠান পরিচিতি ও বাণী',
      route: '/about/',
      summaryBn: data.profile.eiin ? `EIIN ${toBnDigits(data.profile.eiin)}` : 'প্রোফাইল তথ্য'
    },
    {
      tabId: 'notices',
      titleBn: 'ডিজিটাল নোটিশ বোর্ড',
      route: '/notices/',
      summaryBn: `${toBnDigits((data.notices || []).length)}টি প্রকাশিত নোটিশ`
    },
    {
      tabId: 'staff',
      titleBn: 'শিক্ষক, কর্মচারী ও পরিচালনা পর্ষদ',
      route: '/teachers/',
      summaryBn: `${toBnDigits((data.staff || []).length)} জন শিক্ষক-কর্মচারী`
    },
    {
      tabId: 'academic',
      titleBn: 'একাডেমিক পোর্টাল ও রুটিন',
      route: '/academics/',
      summaryBn: `${toBnDigits((data.academicPortal?.classRoutines || []).length)}টি রুটিন · ${toBnDigits((data.academicPortal?.syllabusItems || []).length)}টি সিলেবাস`
    },
    {
      tabId: 'admission',
      titleBn: 'ভর্তি তথ্য, ফরম ও উপবৃত্তি',
      route: '/admission/',
      summaryBn: `${toBnDigits(data.admissionPortal?.applications?.length || 0)} ভর্তি · ${toBnDigits(data.upobrittiApplications?.length || 0)} উপবৃত্তি`
    },
    {
      tabId: 'fees',
      titleBn: 'শ্রেণিভিত্তিক বেতন ও ফি',
      route: '/fees/',
      summaryBn: `${toBnDigits((data.feesPortal?.classFeeRows || []).length)}টি শ্রেণির ফি তালিকা`
    }
  ];

  return (
    <div className="space-y-6">
      {/* Live Institutional Summary Strip (Single-Elevation Hairline Grid) */}
      <div className="bg-white dark:bg-[#111922] rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
        {quickStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setActiveAdminTab(stat.targetTab)}
              className="group px-4 py-3.5 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors cursor-pointer flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium truncate">{stat.label}</span>
                <Icon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-[#005A43] dark:group-hover:text-emerald-400 transition-colors shrink-0" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stat.value}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 group-hover:text-[#005A43] dark:group-hover:text-emerald-400 transition-colors whitespace-nowrap">
                  <span>{stat.meta}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Public-Website-Ordered Quick Module Ledger with Contextual Preview */}
      <section className="bg-white dark:bg-[#111922] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-[#0d141c]">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              পাবলিক ওয়েবসাইট অনুযায়ী দ্রুত ব্যবস্থাপনা
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              যেকোনো সেকশন সরাসরি সম্পাদনা করুন অথবা সংশ্লিষ্ট পাবলিক পেজ লাইভ প্রিভিউতে যাচাই করুন
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>মূল ওয়েবসাইট দেখুন</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800/80">
          {publicFlowModules.map((mod, idx) => (
            <div
              key={mod.tabId}
              className={`px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors ${
                idx >= 2 ? 'md:border-t md:border-slate-100 md:dark:border-slate-800/80' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveAdminTab(mod.tabId)}
                className="min-w-0 flex-1 text-left cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#005A43] dark:group-hover:text-emerald-400 transition-colors truncate">
                    {mod.titleBn}
                  </span>
                  <span className="font-mono text-[10.5px] text-slate-400 dark:text-slate-500 shrink-0">
                    {mod.route}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {mod.summaryBn}
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {onOpenContextualPreview && (
                  <button
                    type="button"
                    onClick={() => onOpenContextualPreview(mod.route)}
                    title={`${mod.route} লাইভ প্রিভিউ`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202c] hover:border-[#005A43] dark:hover:border-emerald-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-[#005A43] dark:hover:text-emerald-400 cursor-pointer transition-colors"
                  >
                    <Columns2 className="w-3 h-3" />
                    <span>প্রিভিউ</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveAdminTab(mod.tabId)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#005A43]/10 dark:bg-emerald-500/15 hover:bg-[#005A43] dark:hover:bg-emerald-600 text-[11px] font-semibold text-[#005A43] dark:text-emerald-300 hover:text-white cursor-pointer transition-colors"
                >
                  <span>সম্পাদনা</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Embedded Visitor Traffic Trends Recharts Widget */}
      <VisitorTrafficWidget isDark={isDark} />
    </div>
  );
};
