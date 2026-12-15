import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { DEFAULT_ADMISSION_PORTAL_DATA } from '../../data/admissionPortalData';
import { normalizeDialCodeFromNumber } from '../../data/emergencyHotlinesData';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  PhoneCall,
} from 'lucide-react';

const toBanglaDigits = (val: number | string): string => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val).replace(/\d/g, (d) => bn[Number(d)]);
};

export const AdmissionPage: React.FC = () => {
  const { data, navigateTo } = useSchool();
  const adm = data.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
  const seatRows = Array.isArray(adm.classSeatFees) ? adm.classSeatFees : [];
  const requiredDocs = Array.isArray(adm.requiredDocuments) ? adm.requiredDocuments : [];
  const policyCards = Array.isArray(adm.policyCards) ? adm.policyCards : [];
  const quotaRules = Array.isArray(adm.quotaRules) ? adm.quotaRules : [];

  const primaryPhoneDisplay = (adm.helplinePhoneBn || data.profile.mobile || '').split(',')[0].trim();
  const primaryPhoneDial = normalizeDialCodeFromNumber(primaryPhoneDisplay);

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-14">
      {/* Clean Institutional Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
                    adm.isAdmissionOpen
                      ? 'bg-[#EDF5F2] text-[#005A43] border-[#005A43]/25'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  {adm.isAdmissionOpen ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {adm.isAdmissionOpen ? 'ভর্তি কার্যক্রম চালু আছে' : 'ভর্তি কার্যক্রম বর্তমানে বন্ধ'}
                  </span>
                </span>
                <span className="text-slate-500">
                  {adm.academicSessionBn} · EIIN: {toBanglaDigits(data.profile.eiin)}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {data.profile.nameBn} — শিক্ষার্থী ভর্তি তথ্য
              </h1>

              {adm.policyAuthorityBn && (
                <p className="text-sm text-slate-600 leading-relaxed">{adm.policyAuthorityBn}</p>
              )}
            </div>

            {/* Single Primary Entry Point */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {adm.isAdmissionOpen ? (
                <button
                  type="button"
                  onClick={() => navigateTo('/admission/form')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#005A43] hover:bg-[#004433] text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>ভর্তি ফরম পূরণ করুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="px-4 py-2.5 bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700">
                  বর্তমানে অনলাইন ভর্তি আবেদন বন্ধ রয়েছে
                </div>
              )}

              <button
                type="button"
                onClick={() => navigateTo('/upobritti/form')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 bg-white hover:bg-[#EDF5F2] text-[#005A43] border border-[#005A43]/30 font-semibold text-xs sm:text-sm rounded-lg transition-colors cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>উপবৃত্তি ফরম</span>
              </button>
            </div>
          </div>

          {/* Published Key Dates Strip */}
          <div className="mt-7 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <span className="text-slate-500 flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#005A43]" />
                <span>আবেদন শুরু</span>
              </span>
              <strong className="text-sm text-slate-900">
                {adm.applicationStartDateBn || 'নির্ধারিত নয়'}
              </strong>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <span className="text-slate-500 flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-[#005A43]" />
                <span>আবেদনের শেষ সময়</span>
              </span>
              <strong className="text-sm text-slate-900">
                {adm.applicationDeadlineBn || 'নির্ধারিত নয়'}
              </strong>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <span className="text-slate-500 flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#005A43]" />
                <span>লটারি / ফলাফল প্রকাশ</span>
              </span>
              <strong className="text-sm text-slate-900">
                {adm.lotteryOrResultDateBn || 'নির্ধারিত নয়'}
              </strong>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <span className="text-slate-500 flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#005A43]" />
                <span>চূড়ান্ত ভর্তি কার্যক্রম</span>
              </span>
              <strong className="text-sm text-slate-900">
                {adm.admissionConfirmationWindowBn || 'নির্ধারিত নয়'}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Class-wise Seat Capacity Table */}
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                শ্রেণিভিত্তিক অনুমোদিত আসন ও যোগ্যতা
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                ভর্তি ফি ও সেশন ফি সংক্রান্ত বিস্তারিত{' '}
                <button
                  type="button"
                  onClick={() => navigateTo('/fees/')}
                  className="text-[#005A43] font-semibold hover:underline cursor-pointer"
                >
                  বেতন ও ফি পাতায়
                </button>{' '}
                দেখুন।
              </p>
            </div>
            {adm.applicationFeeBn && (
              <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-md self-start sm:self-auto">
                আবেদন ফরম ফি: {adm.applicationFeeBn}
              </span>
            )}
          </div>

          {seatRows.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              বর্তমান শিক্ষাবর্ষের শ্রেণিভিত্তিক আসন তালিকা এখনো প্রকাশিত হয়নি।
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <th className="py-3 px-4">শ্রেণি ও বিভাগ</th>
                    <th className="py-3 px-4">শাখা / শিফট</th>
                    <th className="py-3 px-4 text-center">মোট আসন</th>
                    <th className="py-3 px-4 text-center">শূন্য আসন</th>
                    <th className="py-3 px-4">ন্যূনতম বয়স ও যোগ্যতা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {seatRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{row.classNameBn}</div>
                        <div className="text-xs text-slate-500">{row.departmentBn}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        <div>{row.sectionLimitBn}</div>
                        <div className="text-xs text-slate-500">{row.shiftBn}</div>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-slate-800 tabular-nums">
                        {toBanglaDigits(row.totalSeats)}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-[#005A43] tabular-nums">
                        {toBanglaDigits(row.vacantSeats)}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        <div className="font-semibold text-slate-900">{row.minAgeRuleBn}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{row.eligibilityNoteBn}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Two-Column Editorial Section: Eligibility/Rules + Required Documents & Helpline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left (7 cols): Eligibility & Quota Summary */}
          <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
              ভর্তি যোগ্যতা, নীতিমালা ও কোটা
            </h2>

            {policyCards.length > 0 && (
              <div className="space-y-4">
                {policyCards.map((card) => (
                  <div key={card.id} className="space-y-1.5">
                    <h3 className="text-sm font-bold text-slate-900">{card.titleBn}</h3>
                    {card.summaryBn && <p className="text-xs text-slate-600">{card.summaryBn}</p>}
                    {(card.bulletPointsBn || []).length > 0 && (
                      <ul className="space-y-1 pt-0.5">
                        {card.bulletPointsBn.map((pt, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#005A43] shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {quotaRules.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">সংরক্ষিত কোটা বিধিমালা</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {quotaRules.map((q) => (
                    <div
                      key={q.id}
                      className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-slate-900">{q.titleBn}</strong>
                        <span className="font-bold text-[#005A43] shrink-0">{q.quotaBadgeBn}</span>
                      </div>
                      <p className="text-slate-600 leading-snug">{q.descriptionBn}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Right (5 cols): Required Documents & Admission Office Help */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3.5">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2.5">
                ভর্তির সময় প্রয়োজনীয় কাগজপত্র
              </h2>
              {requiredDocs.length > 0 ? (
                <ul className="space-y-2 text-xs text-slate-700">
                  {requiredDocs.map((doc, idx) => {
                    const isStr = typeof doc === 'string';
                    const title = isStr ? doc : doc.titleBn;
                    const detail = isStr ? '' : doc.detailBn;
                    const key = isStr ? idx : doc.id || idx;
                    return (
                      <li key={key} className="flex items-start gap-2 leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#005A43] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-900">{title}</span>
                          {detail && (
                            <span className="block text-[11px] text-slate-500 mt-0.5">
                              {detail}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  প্রয়োজনীয় কাগজপত্রের তালিকা বিদ্যালয় নোটিশ বোর্ডে প্রকাশিত হবে।
                </p>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3 text-xs">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2.5">
                ভর্তি অফিস ও যোগাযোগ
              </h2>
              {primaryPhoneDisplay && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">ভর্তি হেল্পলাইন:</span>
                  {primaryPhoneDial ? (
                    <a
                      href={`tel:${primaryPhoneDial}`}
                      className="inline-flex items-center gap-1.5 font-mono font-bold text-[#005A43] hover:underline"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{primaryPhoneDisplay}</span>
                    </a>
                  ) : (
                    <strong className="font-mono text-slate-900">{primaryPhoneDisplay}</strong>
                  )}
                </div>
              )}
              {adm.officeHoursBn && (
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-600 shrink-0">অফিস সময়:</span>
                  <span className="font-medium text-slate-900 text-right">
                    {adm.officeHoursBn}
                  </span>
                </div>
              )}
              {adm.gsaPortalUrl && (
                <div className="pt-2 border-t border-slate-100">
                  <a
                    href={adm.gsaPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#005A43] hover:underline"
                  >
                    <span>কেন্দ্রীয় GSA ভর্তি পোর্টাল</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
