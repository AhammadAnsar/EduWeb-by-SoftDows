import React, { useMemo, useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { DEFAULT_FEES_PORTAL_DATA } from '../../data/feesPortalData';
import { normalizeDialCodeFromNumber } from '../../data/emergencyHotlinesData';
import {
  AlertCircle,
  Clock,
  ExternalLink,
  Landmark,
  PhoneCall,
  Printer,
  ShieldCheck,
} from 'lucide-react';

const toBnDigits = (input: string | number | undefined | null): string => {
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(input ?? '').replace(/[0-9]/g, (d) => map[d] || d);
};

export const FeesPage: React.FC = () => {
  const { data } = useSchool();
  const { profile } = data;
  const feesPortal = data.feesPortal || DEFAULT_FEES_PORTAL_DATA;

  const visibleRows = useMemo(
    () =>
      Array.isArray(feesPortal.classFeeRows)
        ? feesPortal.classFeeRows.filter((r) => r.visible !== false)
        : [],
    [feesPortal.classFeeRows]
  );

  const isPublished = feesPortal.isPublished !== false && visibleRows.length > 0;

  // Class filter options derived strictly from published rows
  const classFilterOptions = useMemo(() => {
    const unique = Array.from(new Set(visibleRows.map((r) => r.classNameBn).filter(Boolean)));
    return unique;
  }, [visibleRows]);

  const [selectedClass, setSelectedClass] = useState<string>('all');

  const filteredRows = useMemo(() => {
    if (selectedClass === 'all') return visibleRows;
    return visibleRows.filter((r) => r.classNameBn === selectedClass);
  }, [visibleRows, selectedClass]);

  const hasBankInfo = Boolean(
    feesPortal.bankNameBn ||
      feesPortal.bankAccountNoBn ||
      feesPortal.accountsOfficerNameBn ||
      feesPortal.accountsHelplineBn
  );
  const helplineDisplay = (feesPortal.accountsHelplineBn || profile.mobile || '')
    .split(',')[0]
    .trim();
  const helplineDial = normalizeDialCodeFromNumber(helplineDisplay);
  const onlinePayUrl = (feesPortal.onlinePaymentUrl || '').trim();
  const hasValidOnlinePaymentUrl = /^https?:\/\//i.test(onlinePayUrl);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-14">
      {/* Clean Institutional Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#005A43]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{feesPortal.institutionCategoryBn || 'টিউশন ও সেশন ফি তালিকা'}</span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-600 font-mono">
                  শিক্ষাবর্ষ: {feesPortal.academicYearBn} · EIIN: {toBnDigits(profile.eiin)}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {profile.nameBn} — শ্রেণিভিত্তিক বেতন ও ফি তালিকা
              </h1>
              {feesPortal.policyMemoTitleBn && (
                <p className="text-xs sm:text-sm text-slate-600 max-w-3xl">
                  {feesPortal.policyMemoTitleBn}
                </p>
              )}
            </div>

            {isPublished && (
              <div className="flex flex-wrap items-center gap-2 print:hidden">
                {hasValidOnlinePaymentUrl && (
                  <a
                    href={onlinePayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white text-xs font-semibold transition-colors"
                  >
                    <span>{feesPortal.onlinePaymentLabelBn || 'অনলাইনে ফি পরিশোধ'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#005A43]" />
                  <span>প্রিন্ট করুন</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {!isPublished ? (
          /* Honest Empty / Unpublished State — Never shows ০ টাকা or demo numbers */
          <section className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">
              বর্তমান শিক্ষাবর্ষের ফি তালিকা এখনো প্রকাশিত হয়নি
            </h2>
            <p className="text-sm text-slate-600 max-w-xl mx-auto">
              বিদ্যালয় কর্তৃপক্ষ কর্তৃক হালনাগাদ শ্রেণিভিত্তিক বেতন ও সেশন ফি তালিকা প্রকাশের পর
              এখানে দেখতে পাবেন। প্রয়োজনে বিদ্যালয়ের হিসাব শাখায় যোগাযোগ করুন।
            </p>
            {helplineDisplay && helplineDial && (
              <div className="pt-2">
                <a
                  href={`tel:${helplineDial}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EDF5F2] text-[#005A43] text-xs font-semibold hover:bg-[#DCECE6]"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>হিসাব শাখা: {helplineDisplay}</span>
                </a>
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Class Filter & Single Clean Responsive Fee Table */}
            <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {classFilterOptions.length > 1 && (
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => setSelectedClass('all')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedClass === 'all'
                        ? 'bg-[#005A43] text-white border-[#005A43]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#005A43]/40'
                    }`}
                  >
                    সকল শ্রেণি ({toBnDigits(visibleRows.length)})
                  </button>
                  {classFilterOptions.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setSelectedClass(cls)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        selectedClass === cls
                          ? 'bg-[#005A43] text-white border-[#005A43]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#005A43]/40'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#004433] text-white">
                      <th className="py-3.5 px-4 font-semibold">শ্রেণি ও বিভাগ</th>
                      <th className="py-3.5 px-4 font-semibold text-right">মাসিক টিউশন ফি</th>
                      <th className="py-3.5 px-4 font-semibold text-right">বার্ষিক সেশন ফি</th>
                      <th className="py-3.5 px-4 font-semibold text-right">ভর্তি / পুনঃভর্তি ফি</th>
                      <th className="py-3.5 px-4 font-semibold text-right">
                        অর্ধবার্ষিক ও বার্ষিক পরীক্ষা
                      </th>
                      <th className="py-3.5 px-4 font-semibold">বোর্ড রেজিস্ট্রেশন ও মন্তব্য</th>
                      <th className="py-3.5 px-4 font-semibold text-right">ভর্তিকালীন মোট দেয়</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{row.classNameBn}</div>
                          {row.departmentBn && (
                            <div className="text-xs text-slate-500">{row.departmentBn}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums">
                          <span className="font-bold text-[#005A43]">{row.monthlyTuitionBn}</span>
                          {row.govMaxMonthlyBn && (
                            <div className="text-[11px] text-slate-500">
                              সরকারি সীমা: {row.govMaxMonthlyBn}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-slate-800 tabular-nums">
                          {row.sessionFeeBn}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-slate-800 tabular-nums">
                          {row.admissionOrRenewalFeeBn}
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums">
                          <div>{row.halfYearlyExamFeeBn}</div>
                          <div className="text-xs text-slate-500">{row.annualExamFeeBn}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-700 max-w-[220px]">
                          <div className="font-medium text-slate-800">
                            {row.boardRegOrFormFeeBn}
                          </div>
                          {row.remarksBn && (
                            <div className="text-[11px] text-slate-500 mt-0.5">{row.remarksBn}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums bg-[#EDF5F2]/50">
                          {row.totalAtAdmissionBn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Bank & Accounts Information Block */}
            {hasBankInfo && (
              <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#EDF5F2] text-[#005A43] flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        ব্যাংক ও ফি জমা প্রদানের তথ্য
                      </h2>
                      <p className="text-xs text-slate-500">
                        সকল ফি নির্ধারিত ব্যাংক হিসাব অথবা বিদ্যালয় হিসাব শাখায় রশিদমূলে পরিশোধযোগ্য
                      </p>
                    </div>
                  </div>

                  {hasValidOnlinePaymentUrl && (
                    <a
                      href={onlinePayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white text-xs font-semibold print:hidden"
                    >
                      <span>{feesPortal.onlinePaymentLabelBn || 'অনলাইনে ফি পরিশোধ'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <span className="text-xs text-slate-500 block">ব্যাংক ও শাখার নাম</span>
                    <strong className="text-slate-900 block">
                      {feesPortal.bankNameBn || '—'}
                    </strong>
                    {feesPortal.bankBranchBn && (
                      <span className="text-xs text-slate-600 block">
                        {feesPortal.bankBranchBn}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-1">
                    <span className="text-xs text-slate-500 block">হিসাবের শিরোনাম ও নম্বর</span>
                    {feesPortal.bankAccountTitleBn && (
                      <strong className="text-slate-900 block">
                        {feesPortal.bankAccountTitleBn}
                      </strong>
                    )}
                    <span className="font-mono font-bold text-[#005A43] block">
                      {feesPortal.bankAccountNoBn || '—'}
                    </span>
                    {feesPortal.paymentDeadlineDayBn && (
                      <span className="text-[11px] text-slate-500 block">
                        পরিশোধের সময়সীমা: {feesPortal.paymentDeadlineDayBn}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                    <span className="text-xs text-slate-500 block">হিসাব শাখা ও সময়সূচি</span>
                    {feesPortal.accountsOfficerNameBn && (
                      <strong className="text-slate-900 block">
                        {feesPortal.accountsOfficerNameBn}
                      </strong>
                    )}
                    {helplineDisplay && (
                      <div>
                        {helplineDial ? (
                          <a
                            href={`tel:${helplineDial}`}
                            className="inline-flex items-center gap-1.5 font-mono font-bold text-[#005A43] hover:underline"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>{helplineDisplay}</span>
                          </a>
                        ) : (
                          <span className="font-mono font-semibold text-slate-800">
                            {helplineDisplay}
                          </span>
                        )}
                      </div>
                    )}
                    {feesPortal.officeHoursBn && (
                      <span className="text-xs text-slate-600 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#005A43] shrink-0" />
                        <span>{feesPortal.officeHoursBn}</span>
                      </span>
                    )}
                  </div>
                </div>

                {feesPortal.lateFeePolicyBn && (
                  <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600">
                    <strong className="text-slate-800">বিশেষ দ্রষ্টব্য:</strong>{' '}
                    {feesPortal.lateFeePolicyBn}
                  </p>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};
