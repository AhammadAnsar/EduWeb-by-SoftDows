/**
 * Signature Input Pad (Draw on Canvas OR Upload Transparent/Clean Image)
 */

import React, { useRef, useState } from 'react';
import { PenTool, Trash2, Upload } from 'lucide-react';

interface SignatureInputProps {
  label: string;
  bengaliLabel?: string;
  valueDataUrl?: string;
  value?: string;
  onChange: (dataUrl: string) => void;
}

export const SignatureInput: React.FC<SignatureInputProps> = ({
  label,
  bengaliLabel,
  valueDataUrl,
  value,
  onChange,
}) => {
  const effectiveValue = valueDataUrl ?? value ?? '';
  const effectiveBengaliLabel = bengaliLabel || label;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [mode, setMode] = useState<'draw' | 'upload'>('draw');

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawing) return;
    setDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      onChange(canvas.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    onChange('');
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold text-slate-900">{effectiveBengaliLabel}</h3>
          {bengaliLabel && bengaliLabel !== label && (
            <p className="text-[11px] text-slate-500">{label}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
              mode === 'draw'
                ? 'bg-[#005A43] text-white border-[#005A43]'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <PenTool className="w-3 h-3" />
            <span>আঁকুন</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
              mode === 'upload'
                ? 'bg-[#005A43] text-white border-[#005A43]'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>আপলোড</span>
          </button>
          {effectiveValue && (
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50"
            >
              <Trash2 className="w-3 h-3" />
              <span>মুছুন</span>
            </button>
          )}
        </div>
      </div>

      {mode === 'draw' ? (
        <div className="bg-white border border-slate-300 rounded-lg overflow-hidden">
          <canvas
            ref={canvasRef}
            width={480}
            height={120}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-28 touch-none cursor-crosshair block"
          />
          <div className="px-3 py-1 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500">
            মাউস বা আঙুল দিয়ে উপরের বক্সে স্বাক্ষর আঁকুন
          </div>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center p-5 bg-white border border-dashed border-slate-300 hover:border-[#005A43] rounded-lg cursor-pointer text-center">
          <Upload className="w-5 h-5 text-[#005A43] mb-1" />
          <span className="text-xs font-semibold text-slate-900">স্বাক্ষরের ছবি আপলোড করুন (PNG / JPG)</span>
          <span className="text-[11px] text-slate-500 mt-0.5">সাদা ব্যাকগ্রাউন্ড বা ট্রান্সপারেন্ট ছবি সবচেয়ে ভালো দেখায়</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUpload} className="sr-only" />
        </label>
      )}

      {effectiveValue && (
        <div className="flex items-center gap-3 pt-1">
          <span className="text-[11px] text-slate-500">সংযুক্ত স্বাক্ষর:</span>
          <div className="h-10 px-3 bg-white border border-slate-200 rounded flex items-center justify-center">
            <img src={effectiveValue} alt={effectiveBengaliLabel} className="max-h-8 max-w-[140px] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
