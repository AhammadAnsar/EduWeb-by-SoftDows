import React, { useState } from 'react';
import { HeroSlide } from '@/src/types';
import { Save, X, Eye } from 'lucide-react';

interface AdminSliderEditorFormProps {
  slide: Partial<HeroSlide>;
  onSave: (slide: Partial<HeroSlide>) => void;
  onCancel: () => void;
}

export const AdminSliderEditorForm: React.FC<AdminSliderEditorFormProps> = ({ slide, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<HeroSlide>>({
    title: slide.title || '',
    status: slide.status || 'draft',
    active: slide.active !== undefined ? slide.active : true,
    eyebrow: slide.eyebrow || '',
    headline: slide.headline || '',
    description: slide.description || '',
    desktopImageUrl: slide.desktopImageUrl || '',
    mobileImageUrl: slide.mobileImageUrl || '',
    desktopImageAlt: slide.desktopImageAlt || '',
    mobileImageAlt: slide.mobileImageAlt || '',
    textAlignment: slide.textAlignment || 'left',
    textPosition: slide.textPosition || 'left',
    overlayEnabled: slide.overlayEnabled !== undefined ? slide.overlayEnabled : true,
    overlayStrength: slide.overlayStrength || 50,
    primaryCta: slide.primaryCta || { enabled: false, label: '', url: '', target: '_self' },
    secondaryCta: slide.secondaryCta || { enabled: false, label: '', url: '', target: '_self' }
  });

  const handleChange = (field: keyof HeroSlide, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCtaChange = (type: 'primaryCta' | 'secondaryCta', field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [type]: {
        ...(prev[type] as any),
        [field]: value
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-8">
      {/* SECTION A — BASIC INFO */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 border-b pb-2">A. Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Internal Name (Admin Only)</label>
            <input type="text" required value={formData.title} onChange={e => handleChange('title', e.target.value)} className="w-full p-2 border rounded-md" placeholder="e.g. 2026 Admission" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select value={formData.status} onChange={e => handleChange('status', e.target.value)} className="w-full p-2 border rounded-md">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="md:col-span-2 flex items-center gap-2 mt-2">
            <input type="checkbox" id="activeToggle" checked={formData.active} onChange={e => handleChange('active', e.target.checked)} className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
            <label htmlFor="activeToggle" className="text-sm font-medium text-slate-700">Slide is Active (Visible on Homepage if Published)</label>
          </div>
        </div>
      </section>

      {/* SECTION B — CONTENT */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 border-b pb-2">B. Content</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Eyebrow / Badge (e.g. ADMISSION 2026)</label>
            <input type="text" value={formData.eyebrow} onChange={e => handleChange('eyebrow', e.target.value)} className="w-full p-2 border rounded-md" maxLength={50} />
            <p className="text-xs text-slate-500 mt-1">Recommended: 20-40 characters. ({formData.eyebrow?.length || 0}/50)</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Headline</label>
            <textarea required value={formData.headline} onChange={e => handleChange('headline', e.target.value)} className="w-full p-2 border rounded-md" rows={2} maxLength={120} />
            <p className="text-xs text-slate-500 mt-1">Recommended: 40-90 characters. ({formData.headline?.length || 0}/120)</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Supporting Description</label>
            <textarea value={formData.description} onChange={e => handleChange('description', e.target.value)} className="w-full p-2 border rounded-md" rows={3} maxLength={250} />
            <p className="text-xs text-slate-500 mt-1">Recommended: 100-180 characters. ({formData.description?.length || 0}/250)</p>
          </div>
        </div>
      </section>

      {/* SECTION C — IMAGES */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 border-b pb-2">C. Images</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-semibold text-slate-700">Desktop Image</h4>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Image URL</label>
              <input type="url" value={formData.desktopImageUrl} onChange={e => handleChange('desktopImageUrl', e.target.value)} className="w-full p-2 border rounded-md" placeholder="https://" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Alt Text (Accessibility)</label>
              <input type="text" value={formData.desktopImageAlt} onChange={e => handleChange('desktopImageAlt', e.target.value)} className="w-full p-2 border rounded-md" />
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold text-slate-700">Mobile Image (Optional)</h4>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Image URL</label>
              <input type="url" value={formData.mobileImageUrl} onChange={e => handleChange('mobileImageUrl', e.target.value)} className="w-full p-2 border rounded-md" placeholder="https://" />
              <p className="text-xs text-slate-500 mt-1">If blank, desktop image will be used with centered cropping.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D — CTA */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 border-b pb-2">D. Call to Action</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-2 mb-2">
              <input type="checkbox" id="pCta" checked={formData.primaryCta?.enabled} onChange={e => handleCtaChange('primaryCta', 'enabled', e.target.checked)} className="w-4 h-4 text-emerald-600 rounded" />
              <label htmlFor="pCta" className="font-semibold text-slate-700">Primary CTA</label>
            </div>
            {formData.primaryCta?.enabled && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Label</label>
                  <input type="text" required={formData.primaryCta?.enabled} value={formData.primaryCta?.label} onChange={e => handleCtaChange('primaryCta', 'label', e.target.value)} className="w-full p-2 border rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">URL</label>
                  <input type="text" required={formData.primaryCta?.enabled} value={formData.primaryCta?.url} onChange={e => handleCtaChange('primaryCta', 'url', e.target.value)} className="w-full p-2 border rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Open In</label>
                  <select value={formData.primaryCta?.target} onChange={e => handleCtaChange('primaryCta', 'target', e.target.value)} className="w-full p-2 border rounded-md">
                    <option value="_self">Same Tab</option>
                    <option value="_blank">New Tab</option>
                  </select>
                </div>
              </>
            )}
          </div>
          <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-2 mb-2">
              <input type="checkbox" id="sCta" checked={formData.secondaryCta?.enabled} onChange={e => handleCtaChange('secondaryCta', 'enabled', e.target.checked)} className="w-4 h-4 text-emerald-600 rounded" />
              <label htmlFor="sCta" className="font-semibold text-slate-700">Secondary CTA (Optional)</label>
            </div>
            {formData.secondaryCta?.enabled && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Label</label>
                  <input type="text" required={formData.secondaryCta?.enabled} value={formData.secondaryCta?.label} onChange={e => handleCtaChange('secondaryCta', 'label', e.target.value)} className="w-full p-2 border rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">URL</label>
                  <input type="text" required={formData.secondaryCta?.enabled} value={formData.secondaryCta?.url} onChange={e => handleCtaChange('secondaryCta', 'url', e.target.value)} className="w-full p-2 border rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Open In</label>
                  <select value={formData.secondaryCta?.target} onChange={e => handleCtaChange('secondaryCta', 'target', e.target.value)} className="w-full p-2 border rounded-md">
                    <option value="_self">Same Tab</option>
                    <option value="_blank">New Tab</option>
                  </select>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* SECTION E — DESIGN */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 border-b pb-2">E. Design & Layout</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Text Alignment</label>
            <select value={formData.textAlignment} onChange={e => handleChange('textAlignment', e.target.value)} className="w-full p-2 border rounded-md">
              <option value="left">Left Aligned</option>
              <option value="center">Center Aligned</option>
              <option value="right">Right Aligned</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Text Position</label>
            <select value={formData.textPosition} onChange={e => handleChange('textPosition', e.target.value)} className="w-full p-2 border rounded-md">
              <option value="left">Left Side</option>
              <option value="center">Centered</option>
              <option value="right">Right Side</option>
            </select>
          </div>
          <div className="md:col-span-2 p-4 bg-slate-50 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <input type="checkbox" id="overlay" checked={formData.overlayEnabled} onChange={e => handleChange('overlayEnabled', e.target.checked)} className="w-4 h-4 text-emerald-600 rounded" />
              <label htmlFor="overlay" className="font-semibold text-slate-700">Enable Dark Overlay (improves text contrast on busy images)</label>
            </div>
            {formData.overlayEnabled && (
              <div className="mt-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Overlay Strength: {formData.overlayStrength}%</label>
                <input type="range" min="0" max="100" step="10" value={formData.overlayStrength} onChange={e => handleChange('overlayStrength', parseInt(e.target.value))} className="w-full" />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded-md text-slate-600 hover:bg-slate-50 font-medium">Cancel</button>
        <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 font-medium flex items-center gap-2">
          <Save size={18} /> Save Slide
        </button>
      </div>
    </form>
  );
};
