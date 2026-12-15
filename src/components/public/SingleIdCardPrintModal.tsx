import React, { useMemo, useState } from 'react';
import {
  X,
  Download,
  FileText,
  IdCard,
  Eye,
  QrCode,
  Lock,
  Unlock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { StaffMember } from '../../types/school';
import { useSchool } from '../../context/SchoolContext';
import { TeacherIdCard } from './TeacherIdCard';
import { projectPublicStaffMember } from '../../utils/publicProjection';
import {
  downloadSingleA4SheetPdf,
  downloadSingleCr80Pdf,
  isPublicDownloadPasswordRequired,
  resolveEffectiveIdCardConfig,
  verifyIdCardDownloadPassword,
} from '../../utils/idCardPdfGenerator';

interface SingleIdCardPrintModalProps {
  staff: StaffMember | null;
  onClose: () => void;
}

type DownloadFormat = 'cr80' | 'a4';

export const SingleIdCardPrintModal: React.FC<SingleIdCardPrintModalProps> = ({
  staff: rawStaff,
  onClose,
}) => {
  const { data } = useSchool();
  const sessionKey = `edusite_idcard_dl_unlocked_${data.profile.eiin || 'default'}`;

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(sessionKey) === '1';
    } catch {
      return false;
    }
  });
  const [pendingFormat, setPendingFormat] = useState<DownloadFormat | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [downloadingFormat, setDownloadingFormat] = useState<DownloadFormat | null>(null);
  const [downloadSuccessMsg, setDownloadSuccessMsg] = useState('');

  const cfg = useMemo(() => resolveEffectiveIdCardConfig(data), [data]);
  const requiresPassword = useMemo(() => isPublicDownloadPasswordRequired(data), [data]);

  if (!rawStaff) return null;

  const staff = projectPublicStaffMember(rawStaff);

  const executePdfDownload = async (format: DownloadFormat) => {
    setDownloadingFormat(format);
    setDownloadSuccessMsg('');
    setAuthError('');
    try {
      if (format === 'cr80') {
        await downloadSingleCr80Pdf(rawStaff, data, cfg);
        setDownloadSuccessMsg('একক CR80 আইডি কার্ড PDF সফলভাবে ডাউনলোড হয়েছে।');
      } else {
        await downloadSingleA4SheetPdf(rawStaff, data, cfg);
        setDownloadSuccessMsg('A4 প্রিন্ট শিট PDF সফলভাবে ডাউনলোড হয়েছে।');
      }
    } catch (err) {
      console.error('ID card PDF generation failed:', err);
      setAuthError('PDF তৈরি করতে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleRequestDownload = (format: DownloadFormat) => {
    setDownloadSuccessMsg('');
    if (!requiresPassword || isUnlocked) {
      executePdfDownload(format);
      return;
    }
    setPendingFormat(format);
    setPasswordInput('');
    setAuthError('');
  };

  const handleVerifyAndDownload = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = passwordInput.trim();
    if (!cleaned) {
      setAuthError('অনুগ্রহ করে ডাউনলোড পাসওয়ার্ড অথবা অ্যাডমিন পিন লিখুন।');
      return;
    }
    if (!verifyIdCardDownloadPassword(cleaned, data)) {
      setAuthError('পাসওয়ার্ড সঠিক নয়। প্রতিষ্ঠানের অফিস থেকে সঠিক আইডি ডাউনলোড পাসওয়ার্ড সংগ্রহ করুন।');
      return;
    }
    setIsUnlocked(true);
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // ignore storage errors
    }
    const targetFormat = pendingFormat || 'cr80';
    setPendingFormat(null);
    setPasswordInput('');
    setAuthError('');
    executePdfDownload(targetFormat);
  };

  const pdsDisplay =
    staff.publishPdsPublicly && staff.pdsId ? staff.pdsId : 'সংরক্ষিত';
  const indexDisplay =
    staff.publishPdsPublicly && (staff.indexNo || staff.pdsId)
      ? staff.indexNo || staff.pdsId || 'প্রযোজ্য নয়'
      : 'সংরক্ষিত';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-950 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[94vh] flex flex-col">
        {/* Top Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#006A4E] text-white flex items-center justify-center shrink-0">
              <IdCard className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                অফিশিয়াল ডুয়াল-সাইড পরিচয়পত্র ও PDF ডাউনলোড
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {staff.nameBn} · {staff.designationBn}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {requiresPassword && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {isUnlocked ? (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>আনলকড</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>পাসওয়ার্ড সুরক্ষিত</span>
                  </>
                )}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 transition cursor-pointer"
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-white dark:bg-slate-950">
          {/* Action Bar: Direct PDF Downloads */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
            <div className="space-y-0.5">
              <p className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#006A4E]" />
                সরাসরি প্রিন্ট-রেডি PDF ডাউনলোড করুন
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                পিভিসি কার্ড প্রিন্টারের জন্য একক CR80 (৫৪×৮৫.৬মিমি) অথবা অফিস প্রিন্টারের জন্য A4 শিট বেছে নিন।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={downloadingFormat !== null}
                onClick={() => handleRequestDownload('cr80')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006A4E] hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold transition whitespace-nowrap cursor-pointer"
              >
                {downloadingFormat === 'cr80' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>একক CR80 PDF</span>
              </button>

              <button
                type="button"
                disabled={downloadingFormat !== null}
                onClick={() => handleRequestDownload('a4')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 text-slate-800 dark:text-slate-100 text-xs font-bold transition whitespace-nowrap cursor-pointer"
              >
                {downloadingFormat === 'a4' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileText className="w-3.5 h-3.5" />
                )}
                <span>A4 প্রিন্ট শিট PDF</span>
              </button>
            </div>
          </div>

          {/* Password Gate Form (shown when user clicks download while locked) */}
          {pendingFormat && (
            <form
              onSubmit={handleVerifyAndDownload}
              className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      আইডি কার্ড PDF ডাউনলোড পাসওয়ার্ড যাচাই
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                      অফিশিয়াল পরিচয়পত্র ডাউনলোড করতে সিএমএস-এ নির্ধারিত আইডি ডাউনলোড পাসওয়ার্ড (অথবা অ্যাডমিন পিন) লিখুন।
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingFormat(null);
                    setAuthError('');
                  }}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setAuthError('');
                  }}
                  placeholder="আইডি ডাউনলোড পাসওয়ার্ড লিখুন..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:border-[#006A4E]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#006A4E] hover:bg-emerald-800 text-white text-xs font-bold transition whitespace-nowrap cursor-pointer"
                >
                  যাচাই করে ডাউনলোড করুন
                </button>
              </div>

              {authError && (
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{authError}</span>
                </p>
              )}
            </form>
          )}

          {/* Feedback messages */}
          {!pendingFormat && authError && (
            <div className="px-3.5 py-2.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {downloadSuccessMsg && (
            <div className="px-3.5 py-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{downloadSuccessMsg}</span>
            </div>
          )}

          {/* Dual-Sided Live Card Preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
              <div className="flex flex-col items-center">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <Eye className="w-3.5 h-3.5 text-[#006A4E]" />
                  <span>সম্মুখভাগ (Front Side)</span>
                </div>
                <TeacherIdCard staff={rawStaff} side="front" scale={1.04} customConfig={cfg} />
              </div>

              <div className="flex flex-col items-center">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <QrCode className="w-3.5 h-3.5 text-[#006A4E]" />
                  <span>পশ্চাৎভাগ ও QR (Back Side)</span>
                </div>
                <TeacherIdCard staff={rawStaff} side="back" scale={1.04} customConfig={cfg} />
              </div>
            </div>
          </div>

          {/* Concise Verification Data Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">পিডিএস আইডি</span>
              <span className="font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {pdsDisplay}
              </span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">ইনডেক্স নম্বর</span>
              <span className="font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {indexDisplay}
              </span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">যোগদানের তারিখ</span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {staff.joiningDate || 'সংরক্ষিত'}
              </span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">এমপিও তারিখ</span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {staff.mpoDate || 'প্রযোজ্য নয়'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
