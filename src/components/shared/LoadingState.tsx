/**
 * SoftDows EduWeb - Accessible Loading State
 */

import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  fullHeight?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...',
  size = 'md',
  fullHeight = false,
}) => {
  const iconSize = size === 'sm' ? 20 : size === 'lg' ? 40 : 28;

  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={`flex flex-col items-center justify-center p-8 text-center text-slate-500 ${
        fullHeight ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <Loader2
        style={{ width: iconSize, height: iconSize }}
        className="animate-spin text-emerald-600 mb-3"
      />
      <p className="text-sm font-medium text-slate-700">{message}</p>
      <span className="sr-only">Loading content, please wait.</span>
    </div>
  );
};
