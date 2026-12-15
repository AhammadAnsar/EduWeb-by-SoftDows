import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, CheckCircle2, Trash2 } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (dataUrlOrPath: string) => void;
  helperText?: string;
  previewShape?: 'circle' | 'rounded' | 'banner';
  maxWidth?: number;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  value,
  onChange,
  helperText,
  previewShape = 'rounded',
  maxWidth = 1000
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFileName(file.name);

    // If SVG, read directly as data URL
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          onChange(ev.target.result as string);
        }
        setUploading(false);
      };
      reader.readAsDataURL(file);
      return;
    }

    // For raster images (PNG/JPG/WebP), optimize via canvas so Cloudflare Static & localStorage stay fast
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          const quality = mime === 'image/png' ? undefined : 0.88;
          const optimizedDataUrl = canvas.toDataURL(mime, quality);
          onChange(optimizedDataUrl);
        } else {
          onChange(ev.target?.result as string);
        }
        setUploading(false);
      };
      img.onerror = () => {
        onChange(ev.target?.result as string);
        setUploading(false);
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-1.5">
      <label className="block font-semibold text-slate-700 text-xs">{label}</label>
      <div className="flex items-center gap-3 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
        {/* Preview Box */}
        <div
          className={`shrink-0 bg-white border border-slate-200 overflow-hidden flex items-center justify-center ${
            previewShape === 'circle'
              ? 'w-14 h-14 rounded-full'
              : previewShape === 'banner'
              ? 'w-24 h-14 rounded-lg'
              : 'w-14 h-14 rounded-lg'
          }`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-slate-400" />
          )}
        </div>

        {/* Upload Actions */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'আপলোড হচ্ছে...' : 'আপলোড'}</span>
            </button>

            {fileName && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium truncate">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{fileName}</span>
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-500">
            {helperText ||
              'PNG, JPG, WebP বা SVG আপলোড করুন। এক্সপোর্ট করার সময় এটি স্বয়ংক্রিয়ভাবে /assets/ ফোল্ডারে যুক্ত হবে।'}
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};
