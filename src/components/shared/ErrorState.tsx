/**
 * SoftDows EduWeb - Accessible Error State Component
 */

import React, { ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  action?: ReactNode;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'ত্রুটি ঘটেছে',
  message = 'তথ্য লোড করার সময় একটি অপ্রত্যাশিত ত্রুটি ঘটেছে। দয়া করে পুনরায় চেষ্টা করুন।',
  onRetry,
  action,
}) => {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-col items-center justify-center text-center rounded-2xl border border-rose-200 bg-rose-50/70 p-6 sm:p-8 py-10 sm:py-14"
    >
      <div className="w-12 h-12 rounded-2xl bg-white border border-rose-100 shadow-2xs flex items-center justify-center text-rose-600 mb-3">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-rose-900">{title}</h3>
      <p className="text-xs sm:text-sm text-rose-700 max-w-md mt-1 mb-4 leading-relaxed">{message}</p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-xs cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>পুনরায় চেষ্টা করুন</span>
        </button>
      )}

      {action && <div className="mt-3">{action}</div>}
    </div>
  );
};
