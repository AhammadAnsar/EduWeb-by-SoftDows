/**
 * SoftDows EduWeb - Accessible Skeleton Loaders
 * Provides smooth, content-aware placeholder skeletons with ARIA busy states.
 */

import React from 'react';

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading content..."
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-4">
          <div className="w-full h-44 bg-slate-200 rounded-xl" />
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-3/4" />
            <div className="h-3 bg-slate-100 rounded w-full" />
            <div className="h-3 bg-slate-100 rounded w-5/6" />
          </div>
          <div className="flex items-center justify-between pt-2">
            <div className="h-3 bg-slate-200 rounded w-1/4" />
            <div className="h-8 bg-slate-200 rounded-lg w-20" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 4 }) => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading table records..."
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs animate-pulse p-4 space-y-4"
    >
      <div className="h-8 bg-slate-200 rounded w-1/3 mb-4" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex gap-3 items-center py-2 border-b border-slate-100">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className="h-4 bg-slate-200 rounded"
                style={{ width: c === 0 ? '25%' : c === 1 ? '35%' : '20%' }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const NoticeListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading notices..."
      className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-2xs overflow-hidden animate-pulse"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-3/4">
            <div className="w-10 h-10 rounded-xl bg-slate-200 shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-slate-200 rounded w-5/6" />
              <div className="h-3 bg-slate-100 rounded w-1/3" />
            </div>
          </div>
          <div className="w-20 h-7 bg-slate-200 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
};
