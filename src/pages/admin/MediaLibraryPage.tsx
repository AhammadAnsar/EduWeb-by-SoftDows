/**
 * SoftDows EduWeb - Media Library & Asset Manager CMS
 * Central repository for pictures, logos, PDF documents, banners, and fast clipboard copy.
 */

import React, { useState } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { Image as ImageIcon, Upload, Search, Copy, Check, Trash2, FileText, Plus } from 'lucide-react';

interface MediaFile {
  id: string;
  name: string;
  url: string;
  size: string;
  type: 'image' | 'document';
  createdAt: string;
}

export const MediaLibraryPage: React.FC = () => {
  const { language, t } = useLanguage();

  const [files, setFiles] = useState<MediaFile[]>([
    {
      id: 'm-1',
      name: 'school_campus_front.jpg',
      url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80',
      size: '1.4 MB',
      type: 'image',
      createdAt: '2026-02-10',
    },
    {
      id: 'm-2',
      name: 'headmaster_portrait.jpg',
      url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=80',
      size: '620 KB',
      type: 'image',
      createdAt: '2026-02-08',
    },
    {
      id: 'm-3',
      name: 'academic_syllabus_2026.pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      size: '3.2 MB',
      type: 'document',
      createdAt: '2026-01-15',
    },
    {
      id: 'm-4',
      name: 'sports_tournament_banner.jpg',
      url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
      size: '980 KB',
      type: 'image',
      createdAt: '2026-01-12',
    },
  ]);

  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = files.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-50 text-pink-600">
              <ImageIcon className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'মিডিয়া ও ফাইল লাইব্রেরি' : 'Media Library & Assets'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'ওয়েবসাইটের ছবি, ব্যানার এবং পিডিএফ ডকুমেন্টস আপলোড ও লিঙ্ক কপি করুন।'
              : 'Browse uploaded assets, image files, documents, and copy links directly.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{language === 'bn' ? 'ফাইল আপলোড করুন' : 'Upload File'}</span>
            <input type="file" className="hidden" />
          </label>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'bn' ? 'ফাইলের নাম দিয়ে খুঁজুন...' : 'Search media by filename...'}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((file) => (
          <div key={file.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs group flex flex-col justify-between">
            {file.type === 'image' ? (
              <div className="h-36 bg-slate-100 overflow-hidden relative">
                <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="h-36 bg-indigo-50 flex flex-col items-center justify-center text-indigo-600 gap-2">
                <FileText className="w-10 h-10" />
                <span className="text-[11px] font-mono font-bold uppercase">PDF Doc</span>
              </div>
            )}

            <div className="p-3 space-y-1.5">
              <p className="text-xs font-bold text-slate-800 truncate" title={file.name}>
                {file.name}
              </p>
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>{file.size}</span>
                <span>{file.createdAt}</span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleCopy(file.id, file.url)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded cursor-pointer transition-colors"
                >
                  {copiedId === file.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>{language === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>{language === 'bn' ? 'লিংক কপি' : 'Copy URL'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setFiles(files.filter((f) => f.id !== file.id))}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
