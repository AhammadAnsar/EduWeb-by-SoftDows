/**
 * SoftDows EduWeb - Photo Gallery & Album Management CMS
 * Manage photo collections, campus albums, event pictures, and categories.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { slugify } from '@/src/lib/utils/slugify';
import { GalleryAlbum } from '@/src/types';
import { Image, Plus, Trash2, Edit2, X, Save, Eye, FolderPlus } from 'lucide-react';

const CATEGORIES: GalleryAlbum['category'][] = ['Campus', 'Events', 'Sports', 'Cultural', 'Academic', 'Achievements'];

export const GalleryManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { hasRole } = useAuth();

  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [titleBangla, setTitleBangla] = useState('');
  const [titleEnglish, setTitleEnglish] = useState('');
  const [category, setCategory] = useState<GalleryAlbum['category']>('Campus');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [photoUrlsInput, setPhotoUrlsInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadAlbums = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getGalleryAlbums();
      setAlbums(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlbums();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setTitleBangla('');
    setTitleEnglish('');
    setCategory('Campus');
    setCoverImageUrl('https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=80');
    setPhotoUrlsInput('https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80\nhttps://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=80');
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBangla.trim() && !titleEnglish.trim()) return;

    try {
      setIsSaving(true);
      const photoUrls = photoUrlsInput
        .split('\n')
        .map((url) => url.trim())
        .filter(Boolean);

      const items = photoUrls.map((url, i) => ({
        id: `img-${Date.now()}-${i}`,
        url,
        captionBangla: titleBangla,
        captionEnglish: titleEnglish,
      }));

      const payload: GalleryAlbum = {
        id: editingId || 'album-' + Date.now(),
        tenantId: institution.tenantId,
        titleBangla: titleBangla.trim() || titleEnglish.trim(),
        titleEnglish: titleEnglish.trim() || titleBangla.trim(),
        slug: slugify(titleEnglish || titleBangla || 'album-' + Date.now()),
        category,
        coverImageUrl: coverImageUrl || photoUrls[0] || '',
        items,
        eventDate: new Date().toISOString(),
        status: 'published',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await InstitutionService.saveGalleryAlbum(payload);
      await loadAlbums();
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-50 text-pink-600">
              <Image className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'ফটোগ্যালারি ও অ্যালবাম পরিচালনা' : 'Photo Albums & Gallery'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'ক্যাম্পাস, খেলাধুলা, বিজ্ঞান মেলা এবং সাংস্কৃতিক অনুষ্ঠানের ছবি অ্যালবাম আকারে আপলোড করুন।'
              : 'Create photo albums for campus premises, sports events, science labs, and awards.'}
          </p>
        </div>

        {hasRole('editor') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন অ্যালবাম তৈরি করুন' : 'Create Album'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400 text-sm">
            {language === 'bn' ? 'অ্যালবাম লোড হচ্ছে...' : 'Loading albums...'}
          </div>
        ) : albums.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
            <Image className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">{t('noDataFound')}</p>
          </div>
        ) : (
          albums.map((album) => (
            <div key={album.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
              <div className="h-48 overflow-hidden bg-slate-100 relative group">
                <img src={album.coverImageUrl} alt={album.titleBangla} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-1 rounded">
                  {album.category}
                </div>
                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded font-mono">
                  {album.items?.length || 1} {language === 'bn' ? 'টি ছবি' : 'photos'}
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h2 className="text-sm font-bold text-slate-900 leading-snug">
                  {localize(album.titleBangla, album.titleEnglish)}
                </h2>
              </div>
            </div>
          ))
        )}
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editingId ? 'অ্যালবাম সম্পাদনা' : 'নতুন অ্যালবাম তৈরি করুন'}
              </h2>
              <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">অ্যালবামের নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={titleBangla}
                  onChange={(e) => setTitleBangla(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">অ্যালবামের নাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={titleEnglish}
                  onChange={(e) => setTitleEnglish(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ক্যাটাগরি</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">কভার ছবির URL</label>
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  অ্যালবামের ছবির URL সমূহ (প্রতি লাইনে একটি করে URL দিন)
                </label>
                <textarea
                  rows={4}
                  value={photoUrlsInput}
                  onChange={(e) => setPhotoUrlsInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
