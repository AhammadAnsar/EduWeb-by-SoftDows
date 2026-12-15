/**
 * Friendly PDF Generation Progress & Save Overlay
 */

import React from 'react';
import { CheckCircle2, Download, Loader2, Printer, RefreshCw, X, AlertCircle } from 'lucide-react';

export interface ExportOverlayState {
  status: 'idle' | 'generating' | 'ready' | 'error';
  format: 'pdf';
  title: string;
  currentPage: number;
  totalPages: number;
  stageLabel: string;
  filename?: string;
  sizeBytes?: number;
  blobUrl?: string;
  errorMessage?: string;
}

export const INITIAL_EXPORT_OVERLAY: ExportOverlayState = {
  status: 'idle',
  format: 'pdf',
  title: '',
  currentPage: 0,
  totalPages: 5,
  stageLabel: '',
};

interface ExportProgressOverlayProps {
  state: ExportOverlayState;
  onSaveAgain: () => void;
  onPrint: () => void;
  onRetry: () => void;
  onClose: () => void;
}

export const ExportProgressOverlay: React.FC<ExportProgressOverlayProps> = ({
  state,
  onSaveAgain,
  onPrint,
  onRetry,
  onClose,
}) => {
  if (state.status === 'idle') return null;

  const progressPct =
    state.totalPages > 0 ? Math.min(100, Math.round((state.currentPage / state.totalPages) * 100)) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="no-print fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">{state.title || 'PDF ফাইল তৈরি'}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{state.stageLabel}</p>
          </div>
          {state.status !== 'generating' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {state.status === 'generating' && (
          <div className="space-y-3 py-2">
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Loader2 className="w-4 h-4 animate-spin text-[#005A43]" />
              <span>A4 মানের ৫ পৃষ্ঠার PDF প্রস্তুত হচ্ছে...</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#005A43] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {state.status === 'ready' && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#EDF5F2] border border-[#C7DFD7] text-xs text-slate-800">
              <CheckCircle2 className="w-4 h-4 text-[#005A43] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">PDF ডাউনলোড সম্পন্ন হয়েছে</p>
                {state.filename && (
                  <p className="text-slate-600 font-mono text-[11px] mt-0.5 break-all">
                    {state.filename}
                    {state.sizeBytes ? ` (${Math.max(1, Math.round(state.sizeBytes / 1024))} KB)` : ''}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onSaveAgain}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold text-white bg-[#005A43] hover:bg-[#004433] rounded-lg"
              >
                <Download className="w-3.5 h-3.5" />
                <span>পুনরায় ডাউনলোড</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPrint();
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                <Printer className="w-3.5 h-3.5 text-[#005A43]" />
                <span>প্রিন্ট</span>
              </button>
            </div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{state.errorMessage || 'PDF তৈরি করা যায়নি। অনুগ্রহ করে প্রিন্ট বাটন ব্যবহার করুন।'}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#005A43] rounded-lg"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>আবার চেষ্টা করুন</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPrint();
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>প্রিন্ট / Save as PDF</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
