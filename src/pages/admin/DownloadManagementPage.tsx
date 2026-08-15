/**
 * SoftDows EduWeb - Download Center & Documents Management CMS
 * Manage downloadable PDF forms, syllabus documents, routines, and educational materials.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { slugify } from '@/src/lib/utils/slugify';
import { formatLocalizedDate } from '@/src/lib/utils/formatters';
import { DownloadItem } from '@/src/types';
import { DownloadCloud, Plus, Search, Trash2, Edit2, FileText, X, Save } from 'lucide-react';

const CATEGORIES: DownloadItem['category'][] = ['Forms', 'Syllabus', 'Routine', 'Academic', 'Result', 'Other'];

export const DownloadManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { hasRole } = useAuth();

  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [titleBangla, setTitleBangla] = useState('');
  const [titleEnglish, setTitleEnglish] = useState('');
  const [category, setCategory] = useState<DownloadItem['category']>('Forms');
  const [fileUrl, setFileUrl] = useState('');
  const [fileSize, setFileSize] = useState('1.2 MB');
  const [isSaving, setIsSaving] = useState(false);

  const loadDownloads = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getDownloads();
      setDownloads(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDownloads();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setTitleBangla('');
    setTitleEnglish('');
    setCategory('Forms');
    setFileUrl('https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
    setFileSize('1.5 MB');
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBangla.trim() && !titleEnglish.trim()) return;

    try {
      setIsSaving(true);
      const payload: DownloadItem = {
        id: editingId || 'dl-' + Date.now(),
        tenantId: institution.tenantId,
        titleBangla: titleBangla.trim() || titleEnglish.trim(),
        titleEnglish: titleEnglish.trim() || titleBangla.trim(),
        slug: slugify(titleEnglish || titleBangla || 'download-' + Date.now()),
        category,
        fileUrl: fileUrl.trim() || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileSize,
        fileType: 'PDF',
        downloadCount: 0,
        publishedDate: new Date().toISOString(),
        status: 'published',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await InstitutionService.saveDownload(payload);
      await loadDownloads();
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const filtered = downloads.filter((d) =>
    d.titleBangla.toLowerCase().includes(search.toLowerCase()) ||
    d.titleEnglish.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <DownloadCloud className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'ডাউনলোড সেন্টার ও ফাইলসমূহ' : 'Downloads & Document Center'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'ভর্তি ফরম, ছুটির আবেদনপত্র, সিলেবাস এবং ক্লাস রুটিনের পিডিএফ আপলোড ও পরিচালনা।'
              : 'Manage admission forms, routine PDFs, academic syllabus files, and documents.'}
          </p>
        </div>

        {hasRole('editor') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন ফাইল যোগ করুন' : 'Add Download File'}</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">ফাইলের নাম ও শিরোনাম</th>
                <th className="py-3 px-4">ক্যাটাগরি</th>
                <th className="py-3 px-4">ফাইলের সাইজ</th>
                <th className="py-3 px-4">তারিখ</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-semibold">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono">{item.fileSize}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono">{formatLocalizedDate(item.publishedDate, language)}</td>
                  <td className="py-3 px-4 text-right">
                    <a
                      href={item.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-800 font-semibold"
                    >
                      ডাউনলোড
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 text-xs animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">ডাউনলোড ফাইল যুক্ত করুন</h2>
              <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ফাইলের শিরোনাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={titleBangla}
                  onChange={(e) => setTitleBangla(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ফাইলের শিরোনাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={titleEnglish}
                  onChange={(e) => setTitleEnglish(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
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
                  <label className="block font-semibold text-slate-700 mb-1">ফাইলের সাইজ</label>
                  <input
                    type="text"
                    value={fileSize}
                    onChange={(e) => setFileSize(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ফাইলের URL (File Link)</label>
                <input
                  type="url"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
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
