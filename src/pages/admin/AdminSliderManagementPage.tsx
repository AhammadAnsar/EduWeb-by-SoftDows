import React, { useState, useEffect } from 'react';
import { HeroSlide } from '@/src/types';
import { SliderService } from '@/src/lib/services/sliderService';
import { Plus, Edit, Trash2, Copy, ArrowUp, ArrowDown, Eye, X } from 'lucide-react';
import { useLanguage } from '@/src/context/LanguageContext';
import { AdminSliderEditorForm } from '@/src/components/admin/AdminSliderEditorForm';
import { PublicSliderPreview } from '@/src/components/admin/PublicSliderPreview';

export const AdminSliderManagementPage: React.FC = () => {
  const { language } = useLanguage();
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSlide, setEditingSlide] = useState<Partial<HeroSlide> | null>(null);
  const [previewSlide, setPreviewSlide] = useState<HeroSlide | null>(null);

  useEffect(() => {
    loadSlides();
  }, []);

  const loadSlides = async () => {
    setLoading(true);
    const data = await SliderService.getSliders('INST-DEMO', true);
    setSlides(data);
    setLoading(false);
  };

  const handleAddNew = () => {
    setEditingSlide({
      status: 'published',
      active: true,
      textAlignment: 'left',
      textPosition: 'left',
      overlayEnabled: true,
      overlayStrength: 50,
      sortOrder: slides.length
    });
  };

  const handleSave = async (data: Partial<HeroSlide>) => {
    if (data.id) {
      await SliderService.updateSlider(data.id, data);
    } else {
      await SliderService.createSlider(data as any);
    }
    setEditingSlide(null);
    loadSlides();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this slider? This action cannot be undone.')) {
      await SliderService.deleteSlider(id);
      loadSlides();
    }
  };

  const handleDuplicate = async (slide: HeroSlide) => {
    const newSlide = { ...slide };
    delete (newSlide as any).id;
    delete (newSlide as any).createdAt;
    delete (newSlide as any).updatedAt;
    newSlide.title = `${newSlide.title} (Copy)`;
    newSlide.status = 'draft';
    newSlide.active = false;
    newSlide.sortOrder = slides.length;
    await SliderService.createSlider(newSlide);
    loadSlides();
  };

  const handleToggleActive = async (id: string, active: boolean) => {
    await SliderService.updateSlider(id, { active });
    loadSlides();
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === slides.length - 1) return;

    const newSlides = [...slides];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap
    [newSlides[index], newSlides[targetIndex]] = [newSlides[targetIndex], newSlides[index]];
    setSlides(newSlides); // optimistic update

    const orderedIds = newSlides.map(s => s.id);
    await SliderService.reorderSliders(orderedIds);
    loadSlides();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Slider Management</h1>
          <p className="text-sm text-slate-500">Manage your homepage hero sliders.</p>
        </div>
        {!editingSlide && (
          <button onClick={handleAddNew} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium">
            <Plus size={18} /> Add New Slider
          </button>
        )}
      </div>

      {editingSlide ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="xl:col-span-1">
            <AdminSliderEditorForm
              slide={editingSlide}
              onSave={handleSave}
              onCancel={() => setEditingSlide(null)}
            />
          </div>
          <div className="xl:col-span-1 border rounded-xl overflow-hidden bg-white shadow-sm h-[600px] sticky top-6">
            <div className="bg-slate-100 p-3 border-b text-sm font-semibold flex justify-between items-center">
              <span>Live Preview</span>
            </div>
            <div className="h-full relative overflow-hidden">
               <PublicSliderPreview slide={editingSlide as HeroSlide} />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="text-center py-10 text-slate-500">Loading...</div>
          ) : slides.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p className="mb-4">No sliders found.</p>
              <button onClick={handleAddNew} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg font-medium hover:bg-emerald-200">
                Create your first slider
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b text-sm text-slate-600">
                  <th className="p-4 w-20">Order</th>
                  <th className="p-4 w-24">Image</th>
                  <th className="p-4">Name & Headline</th>
                  <th className="p-4 w-32">Status</th>
                  <th className="p-4 w-64 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y">
                {slides.map((slide, idx) => (
                  <tr key={slide.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <div className="flex flex-col gap-1 items-center justify-center">
                        <button disabled={idx === 0} onClick={() => handleMove(idx, 'up')} className="text-slate-400 hover:text-emerald-600 disabled:opacity-30"><ArrowUp size={16} /></button>
                        <span className="font-mono text-xs font-bold text-slate-500">{idx + 1}</span>
                        <button disabled={idx === slides.length - 1} onClick={() => handleMove(idx, 'down')} className="text-slate-400 hover:text-emerald-600 disabled:opacity-30"><ArrowDown size={16} /></button>
                      </div>
                    </td>
                    <td className="p-4">
                      {slide.desktopImageUrl ? (
                        <img src={slide.desktopImageUrl} alt="thumbnail" className="w-16 h-10 object-cover rounded shadow-sm" />
                      ) : (
                        <div className="w-16 h-10 bg-slate-200 rounded flex items-center justify-center text-xs text-slate-400">No Img</div>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-900">{slide.title}</div>
                      <div className="text-slate-500 text-xs truncate max-w-xs">{slide.headline}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold w-max ${slide.status === 'published' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                          {slide.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold w-max ${slide.active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {slide.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button onClick={() => setPreviewSlide(slide)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="Preview"><Eye size={16} /></button>
                      <button onClick={() => setEditingSlide(slide)} className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded" title="Edit"><Edit size={16} /></button>
                      <button onClick={() => handleDuplicate(slide)} className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded" title="Duplicate"><Copy size={16} /></button>
                      <button onClick={() => handleDelete(slide.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Preview Modal */}
      {previewSlide && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl overflow-hidden w-full max-w-5xl h-[80vh] flex flex-col relative">
            <button onClick={() => setPreviewSlide(null)} className="absolute top-4 right-4 z-10 p-2 bg-black/50 text-white rounded-full hover:bg-black/70">
              <X size={20} />
            </button>
            <div className="flex-1 relative">
              <PublicSliderPreview slide={previewSlide} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
