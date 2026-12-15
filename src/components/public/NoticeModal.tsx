import React from 'react';
import { NoticeItem, SchoolProfile } from '../../types/school';
import { useSchool } from '../../context/SchoolContext';
import {
  X,
  Calendar,
  Printer,
  FileText,
  Pin,
  Download,
  ExternalLink,
  Clock,
  CheckCircle2,
  Paperclip,
  ArrowUpRight
} from 'lucide-react';

interface NoticeModalProps {
  notice: NoticeItem | null;
  onClose: () => void;
  language: 'bn' | 'en';
  onViewDetails?: (notice: NoticeItem) => void;
}

const CATEGORY_LABELS: Record<string, { bn: string; en: string; badgeClass: string }> = {
  admission: {
    bn: 'ভর্তি বিজ্ঞপ্তি',
    en: 'Admission',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  exam: {
    bn: 'পরীক্ষা ও ফলাফল',
    en: 'Examination',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  academic: {
    bn: 'একাডেমিক ও রুটিন',
    en: 'Academic',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200'
  },
  general: {
    bn: 'সাধারণ বিজ্ঞপ্তি',
    en: 'General',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200'
  }
};

export function triggerNoticeFileDownload(notice: NoticeItem, profile: SchoolProfile) {
  // 1. If a custom file attachment (Data URL or external file link) is uploaded in CMS, download it directly
  if (notice.fileAttachment && notice.fileAttachment.trim() !== '') {
    const link = document.createElement('a');
    link.href = notice.fileAttachment;
    link.download =
      notice.attachmentFileName ||
      `Notice_${notice.refNo ? notice.refNo.replace(/[^\w\d]/g, '_') : notice.id}.pdf`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  // 2. Otherwise, generate an official A4 Print-Ready Notice Document (HTML with embedded print-to-PDF layout) and trigger immediate download
  const catLabel = CATEGORY_LABELS[notice.category]?.bn || 'সাধারণ বিজ্ঞপ্তি';
  const memoPrefix = profile.schoolCode || profile.eiin || 'দপ্তর';
  const refNo = notice.refNo || `${memoPrefix}/নোটিশ/২০২৬/${notice.id.replace(/\D/g, '') || '১০১'}`;
  const endDateText = notice.endDate || 'চলমান / প্রযোজ্য নয়';

  const htmlContent = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <title>${notice.titleBn} - ${profile.nameBn}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@500;600;700&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Hind Siliguri', 'Noto Serif Bengali', sans-serif;
      background: #f8fafc;
      color: #0f172a;
      padding: 32px 16px;
      line-height: 1.7;
    }
    .page {
      max-width: 794px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      padding: 48px 52px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      padding-bottom: 16px;
      border-bottom: 2px solid #064e3b;
    }
    .school-title {
      font-family: 'Noto Serif Bengali', serif;
      font-size: 24px;
      font-weight: 700;
      color: #064e3b;
    }
    .school-sub {
      font-size: 13px;
      color: #475569;
      margin-top: 2px;
    }
    .meta-strip {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 13px;
      color: #334155;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 24px;
    }
    .notice-badge {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      color: #065f46;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      padding: 3px 10px;
      border-radius: 4px;
      margin-bottom: 10px;
    }
    .notice-heading {
      text-align: center;
      margin: 12px 0 22px;
    }
    .notice-heading h1 {
      font-family: 'Noto Serif Bengali', serif;
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.45;
    }
    .notice-body {
      font-size: 15px;
      color: #1e293b;
      white-space: pre-line;
      text-align: justify;
      min-height: 220px;
    }
    .summary-box {
      background: #f8fafc;
      border-left: 3px solid #064e3b;
      padding: 12px 16px;
      margin-bottom: 18px;
      font-size: 14px;
      color: #334155;
    }
    .sign-row {
      margin-top: 56px;
      padding-top: 20px;
      border-top: 1px dashed #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 13px;
    }
    .toolbar {
      max-width: 794px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #0f172a;
      color: #fff;
      padding: 10px 18px;
      border-radius: 8px;
    }
    .btn-print {
      background: #059669;
      color: #fff;
      border: none;
      padding: 7px 16px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .page { border: none; box-shadow: none; padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>অফিশিয়াল নোটিশ কপি — ${profile.nameBn}</span>
    <button class="btn-print" onclick="window.print()">প্রিন্ট / Save as PDF</button>
  </div>
  <div class="page">
    <div class="top-bar">
      <div>
        <div class="school-title">${profile.nameBn}</div>
        <div class="school-sub">${profile.nameEn}</div>
        <div class="school-sub">${profile.upazila}, ${profile.district} | ইআইআইএন: ${profile.eiin} | বিদ্যালয় কোড: ${profile.schoolCode}</div>
      </div>
      <div style="text-align: right; font-size: 12px; color: #475569;">
        <div><strong>স্থাপিত:</strong> ${profile.estDate}</div>
        <div><strong>মোবাইল:</strong> ${profile.mobile}</div>
        <div><strong>ইমেইল:</strong> ${profile.email}</div>
      </div>
    </div>

    <div class="meta-strip">
      <div><strong>স্মারক নং:</strong> ${refNo}</div>
      <div><strong>ক্যাটাগরী:</strong> ${catLabel}</div>
      <div><strong>প্রকাশের তারিখ:</strong> ${notice.date}</div>
      <div><strong>শেষ তারিখ:</strong> ${endDateText}</div>
    </div>

    <div class="notice-heading">
      <span class="notice-badge">প্রাতিষ্ঠানিক বিজ্ঞপ্তি / নোটিশ</span>
      <h1>${notice.titleBn}</h1>
    </div>

    ${
      notice.summaryBn
        ? `<div class="summary-box"><strong>সংক্ষিপ্ত সারসংক্ষেপ:</strong> ${notice.summaryBn}</div>`
        : ''
    }

    <div class="notice-body">${notice.contentBn}</div>

    <div class="sign-row">
      <div>
        <p><strong>স্মারক ও অনুলিপি:</strong></p>
        <p>১. নোটিশ বোর্ড ও প্রাতিষ্ঠানিক ওয়েবসাইট আর্কাইভ</p>
        <p>২. শ্রেণি শিক্ষক ও দাপ্তরিক নথি</p>
      </div>
      <div style="text-align: right;">
        <p style="font-weight: 700; color: #0f172a;">স্বাক্ষরিত/-</p>
        <p style="font-weight: 700; color: #064e3b; font-size: 15px; margin-top: 4px;">${profile.headNameBn}</p>
        <p>${profile.headDesignationBn}</p>
        <p>${profile.nameBn}</p>
      </div>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const cleanFileName = (notice.attachmentFileName || `Notice_${notice.id}.html`).replace(
    /\.pdf$/i,
    '_Official_Notice.html'
  );
  link.download = cleanFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export const NoticeModal: React.FC<NoticeModalProps> = ({
  notice,
  onClose,
  language,
  onViewDetails
}) => {
  const { data, navigateTo, isLivePreviewFrame } = useSchool();
  if (!notice) return null;
  const isBn = language === 'bn';

  const catInfo = CATEGORY_LABELS[notice.category] || CATEGORY_LABELS.general;
  const summaryText = isBn
    ? notice.summaryBn || notice.contentBn
    : notice.summaryEn || notice.contentEn || notice.summaryBn || notice.contentBn;
  const memoPrefix = data.profile.schoolCode || data.profile.eiin || 'দপ্তর';
  const refNo = notice.refNo || `${memoPrefix}/নোটিশ/২০২৬/${notice.id.replace(/\D/g, '') || '১০১'}`;
  const endDateText = notice.endDate || 'চলমান';

  const handleOpenDetails = () => {
    if (onViewDetails) {
      onViewDetails(notice);
      onClose();
      return;
    }
    if (!isLivePreviewFrame) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('noticeId', notice.id);
        window.history.pushState({}, '', url.toString());
      } catch {
        // Ignore history error in restricted iframe
      }
    }
    navigateTo('/notices/');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 print:p-0 print:bg-white"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Minimal Header Bar */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
              {isBn ? 'সংক্ষিপ্ত ভিউ (Quick View)' : 'Quick Summary'}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${catInfo.badgeClass}`}
            >
              {isBn ? catInfo.bn : catInfo.en}
            </span>
            {notice.isPinned && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
                <Pin className="w-3 h-3 rotate-45" />
                <span>{isBn ? 'জরুরি' : 'Urgent'}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Concise Notice Summary Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Key Dates & Memo Grid */}
          <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
            <div>
              <span className="text-[11px] text-slate-400 block">
                {isBn ? 'স্মারক নম্বর' : 'Memo No.'}
              </span>
              <span className="font-semibold text-slate-700 font-mono tabular-nums">{refNo}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">
                {isBn ? 'প্রকাশের তারিখ' : 'Published'}
              </span>
              <span className="font-semibold text-slate-800 font-mono tabular-nums inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-emerald-700" />
                {notice.date}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">
                {isBn ? 'শেষ তারিখ' : 'Deadline'}
              </span>
              <span className="font-semibold text-amber-800 font-mono tabular-nums inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-600" />
                {endDateText}
              </span>
            </div>
          </div>

          {/* Notice Title */}
          <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {isBn ? notice.titleBn : notice.titleEn}
          </h2>

          {/* Concise Summary Box */}
          <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-900/10 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-700" />
                <span>{isBn ? 'নোটিশের মূল সারসংক্ষেপ (সংক্ষিপ্ত ভার্সন)' : 'Notice Summary'}</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {summaryText}
            </p>
          </div>

          {/* Attachment Indicator */}
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center gap-2 text-slate-600 min-w-0">
              <Paperclip className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate font-medium">
                {notice.attachmentFileName || 'Official_Notice_Copy.pdf'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold shrink-0 ml-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isBn ? 'ডাউনলোডযোগ্য' : 'Ready'}</span>
            </span>
          </div>

          {/* Signatory Line */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>{data.profile.nameBn}</span>
            <span>
              আদেশক্রমে: <strong className="text-slate-700">{data.profile.headNameBn}</strong> (
              {data.profile.headDesignationBn})
            </span>
          </div>
        </div>

        {/* Footer Actions: Download, Full Details Page, Close */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => triggerNoticeFileDownload(notice, data.profile)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-800 font-bold rounded-xl border border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>{isBn ? 'পিডিএফ ডাউনলোড' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => (e.currentTarget.ownerDocument.defaultView || window).print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-600 font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              title={isBn ? 'প্রিন্ট করুন' : 'Print'}
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isBn ? 'প্রিন্ট' : 'Print'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenDetails}
              style={{ backgroundColor: 'var(--theme-primary)' }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-white font-bold rounded-xl hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <span>{isBn ? 'বিস্তারিত নোটিশ দেখুন' : 'Full Details'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              {isBn ? 'বন্ধ করুন' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
