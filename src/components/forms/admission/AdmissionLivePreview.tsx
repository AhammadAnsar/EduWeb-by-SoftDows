/**
 * Sticky Scaled Live A4 Preview for the 5-Page Admission Form
 */

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import type { AdmissionFormData } from '../../../data/admissionFormSchema';
import { AdmissionSingleSheet } from './AdmissionVectorDocument';

interface AdmissionLivePreviewProps {
  data: AdmissionFormData;
  activePage: 1 | 2 | 3 | 4 | 5;
  onChangePage: (page: 1 | 2 | 3 | 4 | 5) => void;
  locale: 'bn' | 'en';
}

const PAGE_LABELS_BN = [
  'পৃষ্ঠা ১: মূল তথ্য',
  'পৃষ্ঠা ২: ঠিকানা ও উপবৃত্তি',
  'পৃষ্ঠা ৩: বিষয় ও অনুমোদন',
  'পৃষ্ঠা ৪: ব্যানবেইস UID',
  'পৃষ্ঠা ৫: প্রবেশপত্র',
];

const PAGE_LABELS_EN = [
  'Page 1: Core Info',
  'Page 2: Address & Stipend',
  'Page 3: Subjects & Sign',
  'Page 4: BANBEIS UID',
  'Page 5: Admit Card',
];

export const AdmissionLivePreview: React.FC<AdmissionLivePreviewProps> = ({
  data,
  activePage,
  onChangePage,
  locale,
}) => {
  const isBn = locale === 'bn';
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.55);
  const [zoomMode, setZoomMode] = useState<'fit' | 'zoom'>('fit');

  useEffect(() => {
    const updateScale = () => {
      const el = containerRef.current;
      if (!el) return;
      const avail = el.clientWidth - 24;
      const fitScale = Math.min(0.85, Math.max(0.32, avail / 794));
      setScale(zoomMode === 'zoom' ? Math.min(1, fitScale * 1.25) : fitScale);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [zoomMode]);

  const labels = isBn ? PAGE_LABELS_BN : PAGE_LABELS_EN;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Preview Toolbar */}
      <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={activePage <= 1}
            onClick={() => onChangePage((activePage - 1) as 1 | 2 | 3 | 4 | 5)}
            className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-slate-900 px-1.5">
            {labels[activePage - 1]}
          </span>
          <button
            type="button"
            disabled={activePage >= 5}
            onClick={() => onChangePage((activePage + 1) as 1 | 2 | 3 | 4 | 5)}
            className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setZoomMode((z) => (z === 'fit' ? 'zoom' : 'fit'))}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
        >
          {zoomMode === 'fit' ? (
            <>
              <ZoomIn className="w-3.5 h-3.5" />
              <span>{isBn ? 'বড় করে দেখুন' : 'Zoom In'}</span>
            </>
          ) : (
            <>
              <ZoomOut className="w-3.5 h-3.5" />
              <span>{isBn ? 'ফিট করুন' : 'Fit Width'}</span>
            </>
          )}
        </button>
      </div>

      {/* Page Tabs */}
      <div className="px-3 py-2 border-b border-slate-200 flex gap-1 overflow-x-auto bg-white">
        {([1, 2, 3, 4, 5] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onChangePage(p)}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap transition-colors ${
              activePage === p
                ? 'bg-[#005A43] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isBn ? `পৃষ্ঠা ${p}` : `P${p}`}
          </button>
        ))}
      </div>

      {/* Scaled A4 Sheet Stage */}
      <div
        ref={containerRef}
        className="p-3 bg-slate-100/90 overflow-auto flex justify-center"
        style={{ maxHeight: '760px' }}
      >
        <div
          style={{
            width: `${Math.round(794 * scale)}px`,
            height: `${Math.round(1123 * scale)}px`,
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <div
            className="shadow-md border border-slate-300 bg-white origin-top-left"
            style={{
              width: '794px',
              height: '1123px',
              transform: `scale(${scale})`,
            }}
          >
            <AdmissionSingleSheet data={data} page={activePage} />
          </div>
        </div>
      </div>
    </div>
  );
};
