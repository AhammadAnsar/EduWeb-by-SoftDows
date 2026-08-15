/**
 * SoftDows EduWeb - Public Photo Gallery Hub & Lightbox
 * Handles /gallery and /gallery/:slug.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useRouter, RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { formatLocalizedDate } from '@/src/lib/utils/formatters';
import { GalleryAlbum } from '@/src/types';
import { Image as ImageIcon, Calendar, ArrowLeft, X, ChevronLeft, ChevronRight } from 'lucide-react';

export const GalleryPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath } = useRouter();

  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [activeAlbum, setActiveAlbum] = useState<GalleryAlbum | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const isDetailView = currentPath.startsWith('/gallery/') && currentPath !== '/gallery' && currentPath !== '/gallery/';
  const albumSlug = isDetailView ? currentPath.replace('/gallery/', '').replace(/\/+$/, '') : null;
  const instName = localize(institution.nameBangla, institution.nameEnglish);

  useEffect(() => {
    let isMounted = true;
    InstitutionService.getGalleryAlbums().then((list) => {
      if (isMounted) {
        setAlbums(list);
        if (albumSlug) {
          const found = list.find((a) => a.slug === albumSlug);
          setActiveAlbum(found || null);
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, [albumSlug]);

  // ALBUM DETAIL VIEW
  if (isDetailView && activeAlbum) {
    const photos = activeAlbum.photos || [];
    const albumTitle = localize(activeAlbum.titleBangla, activeAlbum.titleEnglish);

    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <SEOHead
          title={albumTitle}
          description={`${instName} এর ফটোগ্যালারি অ্যালবাম: ${albumTitle}`}
          canonicalPath={`/gallery/${activeAlbum.slug}`}
          ogImage={activeAlbum.coverImageUrl}
          ogType="article"
        />

        <RouterLink
          to="/gallery"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'bn' ? 'সকল অ্যালবামে ফিরে যান' : 'Back to Gallery'}</span>
        </RouterLink>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4 space-y-1">
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">
              {localize(activeAlbum.titleBangla, activeAlbum.titleEnglish)}
            </h1>
            <p className="text-xs text-slate-500 font-mono flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatLocalizedDate(activeAlbum.eventDate, language)}</span>
            </p>
          </div>

          {photos.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-xl text-slate-500">
              <p className="text-sm font-medium">{t('noDataFound')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {photos.map((photo, idx) => (
                <div
                  key={photo.id || idx}
                  onClick={() => setLightboxIndex(idx)}
                  className="aspect-4/3 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer group relative shadow-2xs hover:shadow-md transition-all"
                >
                  <img
                    src={photo.url}
                    alt={photo.altText || 'Event photo'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/20 transition-colors" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lightbox Modal */}
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <div className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4">
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 text-white p-2 rounded-full hover:bg-white/20 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            <img
              src={photos[lightboxIndex].url}
              alt="Lightbox"
              className="max-w-full max-h-[85vh] rounded-lg object-contain shadow-2xl"
            />
          </div>
        )}
      </div>
    );
  }

  // ALBUMS INDEX VIEW
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 text-purple-300 text-xs px-3 py-1 rounded-full font-semibold">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{t('gallery')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'ফটোগ্যালারি ও স্মৃতিময় মুহূর্ত' : 'Photo Gallery & Memorabilia'}
          </h1>
          <p className="text-sm sm:text-base text-purple-100/90 font-light">
            {language === 'bn'
              ? 'বার্ষিক ক্রীড়া, সাংস্কৃতিক অনুষ্ঠান, পুরস্কার বিতরণী ও ক্যাম্পাসের স্থিরচিত্র।'
              : 'Memories of annual athletics, cultural festivals, prize ceremonies, and campus life.'}
          </p>
        </div>
      </div>

      {/* Albums Grid */}
      {albums.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-2">
          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">{t('noDataFound')}</h3>
          <p className="text-xs text-slate-400">
            {language === 'bn' ? 'কোনো ফটো অ্যালবাম পাওয়া যায়নি।' : 'No gallery albums published yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {albums.map((album) => (
            <RouterLink
              key={album.id}
              to={`/gallery/${album.slug}`}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs hover:shadow-lg hover:border-purple-300 transition-all group flex flex-col"
            >
              <div className="aspect-16/10 bg-slate-100 overflow-hidden relative">
                <img
                  src={album.coverImageUrl || 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=600&auto=format&fit=crop&q=80'}
                  alt={album.titleEnglish}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute bottom-2 right-2 bg-slate-950/80 text-white text-[11px] px-2 py-0.5 rounded font-mono">
                  {album.photos?.length || 0} {language === 'bn' ? 'ছবি' : 'Photos'}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-purple-700 transition-colors line-clamp-2">
                  {localize(album.titleBangla, album.titleEnglish)}
                </h3>
                <p className="text-xs text-slate-400 font-mono flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-purple-600" />
                  <span>{formatLocalizedDate(album.eventDate, language)}</span>
                </p>
              </div>
            </RouterLink>
          ))}
        </div>
      )}
    </div>
  );
};
