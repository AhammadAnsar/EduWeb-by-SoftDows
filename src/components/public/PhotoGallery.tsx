import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Image as ImageIcon, X, ZoomIn } from 'lucide-react';
import { GalleryItem } from '../../types/school';
import { isAuthenticPhotoUrl } from '../../utils/publicMediaHelper';

export const PhotoGallery: React.FC = () => {
  const { data } = useSchool();
  const [selectedCategory, setSelectedCategory] = useState<string>('সকল');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'campus':
        return 'ক্যাম্পাস';
      case 'academic':
        return 'একাডেমিক';
      case 'sports':
        return 'ক্রীড়া';
      case 'cultural':
        return 'সাংস্কৃতিক';
      case 'national_days':
        return 'জাতীয় দিবস';
      default:
        return cat;
    }
  };

  const rawCategories = Array.from(new Set((data.gallery || []).map((g) => g.category)));
  const categories = ['সকল', ...rawCategories];

  const filteredGallery =
    selectedCategory === 'সকল'
      ? data.gallery || []
      : (data.gallery || []).filter((g) => g.category === selectedCategory);

  return (
    <section className="py-10 md:py-16 bg-[#F8FAFC] border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-7 md:mb-8 pb-5 border-b border-slate-200 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#005A43] text-xs font-bold uppercase tracking-wider mb-2">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>ক্যাম্পাস স্থিরচিত্র আর্কাইভ</span>
            </div>
            <h2 className="text-xl md:text-3xl font-bold text-slate-900">
              ফটো ও ইভেন্ট গ্যালারি
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#005A43] text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat === 'সকল' ? 'সকল' : getCategoryLabel(cat)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredGallery.map((item) => {
            const hasRealPhoto = isAuthenticPhotoUrl(item.imageUrl);
            return (
              <div
                key={item.id}
                onClick={() => hasRealPhoto && setLightboxItem(item)}
                className={`group bg-white rounded-xl border border-slate-200 overflow-hidden transition-colors flex flex-col ${
                  hasRealPhoto ? 'hover:border-[#005A43]/40 cursor-pointer' : ''
                }`}
              >
                <div className="aspect-16/10 w-full bg-[#EDF5F2] relative overflow-hidden border-b border-slate-100">
                  {hasRealPhoto ? (
                    <>
                      <img
                        src={item.imageUrl}
                        alt={item.titleBn}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 md:p-4">
                        <span className="text-white text-xs font-medium flex items-center gap-1">
                          <ZoomIn className="w-4 h-4 text-emerald-200" />
                          বড় করে দেখুন
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full p-5 flex flex-col justify-between text-[#005A43]">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span>{getCategoryLabel(item.category)}</span>
                        <ImageIcon className="w-4 h-4 opacity-60" />
                      </div>
                      <p className="text-sm font-bold text-slate-800 leading-snug line-clamp-2">
                        {item.titleBn}
                      </p>
                      <span className="text-[11px] text-slate-500">
                        সিএমএস থেকে আসল আলোকচিত্র যুক্ত করা যাবে
                      </span>
                    </div>
                  )}
                  {hasRealPhoto && (
                    <span className="absolute top-2 left-2 md:top-3 md:left-3 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] md:text-[11px] font-medium">
                      {getCategoryLabel(item.category)}
                    </span>
                  )}
                </div>

                <div className="p-3 md:p-4 flex-1 flex flex-col justify-between">
                  <h3 className="text-xs sm:text-sm md:text-base font-bold text-slate-900 group-hover:text-[#005A43] transition-colors line-clamp-1">
                    {item.titleBn}
                  </h3>
                  {item.captionBn && (
                    <p className="text-[11px] md:text-xs text-slate-500 mt-1 line-clamp-2">
                      {item.captionBn}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-16/10 bg-slate-900">
              <img
                src={lightboxItem.imageUrl || undefined}
                alt={lightboxItem.titleBn}
                className="w-full h-full object-contain"
              />
              <button
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-1.5">
              <span className="text-xs font-semibold text-[#006A4E] bg-emerald-50 px-2.5 py-0.5 rounded">
                {getCategoryLabel(lightboxItem.category)}
              </span>
              <h3 className="text-lg font-bold text-slate-900">{lightboxItem.titleBn}</h3>
              {lightboxItem.captionBn && (
                <p className="text-xs sm:text-sm text-slate-600">{lightboxItem.captionBn}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
