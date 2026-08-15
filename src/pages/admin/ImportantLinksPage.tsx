/**
 * SoftDows EduWeb - Important & Government Links CMS
 * Manage Ministry of Education, DSHE, BISE Board, and external portal shortcuts.
 */

import React, { useState } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { ImportantLinkItem } from '@/src/types';
import { Link as LinkIcon, Plus, Trash2, Edit2, ExternalLink, Save, X } from 'lucide-react';

export const ImportantLinksPage: React.FC = () => {
  const { language, t } = useLanguage();

  const [links, setLinks] = useState<ImportantLinkItem[]>([
    { id: 'lnk-1', titleBangla: 'শিক্ষা মন্ত্রণালয়', titleEnglish: 'Ministry of Education', url: 'http://www.moedu.gov.bd', category: 'Government', displayOrder: 1, isExternal: true },
    { id: 'lnk-2', titleBangla: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', titleEnglish: 'DSHE Bangladesh', url: 'http://www.dshe.gov.bd', category: 'Government', displayOrder: 2, isExternal: true },
    { id: 'lnk-3', titleBangla: 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড', titleEnglish: 'Board of Intermediate and Secondary Education', url: 'https://dhakaeducationboard.gov.bd', category: 'Board', displayOrder: 3, isExternal: true },
    { id: 'lnk-4', titleBangla: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)', titleEnglish: 'NCTB', url: 'http://www.nctb.gov.bd', category: 'Government', displayOrder: 4, isExternal: true },
    { id: 'lnk-5', titleBangla: 'ব্যানবেইস (BANBEIS)', titleEnglish: 'BANBEIS', url: 'http://www.banbeis.gov.bd', category: 'Government', displayOrder: 5, isExternal: true },
    { id: 'lnk-6', titleBangla: 'শিক্ষক বাতায়ন', titleEnglish: 'Teachers Portal (Shikkhok Batayon)', url: 'https://www.teachers.gov.bd', category: 'Portal', displayOrder: 6, isExternal: true },
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ImportantLinkItem['category']>('Government');

  const openCreate = () => {
    setEditingId(null);
    setTitleBn('');
    setTitleEn('');
    setUrl('https://');
    setCategory('Government');
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBn.trim() || !url.trim()) return;

    const payload: ImportantLinkItem = {
      id: editingId || 'lnk-' + Date.now(),
      titleBangla: titleBn.trim(),
      titleEnglish: titleEn.trim() || titleBn.trim(),
      url: url.trim(),
      category,
      displayOrder: links.length + 1,
      isExternal: true,
    };

    if (editingId) {
      setLinks(links.map((l) => (l.id === editingId ? payload : l)));
    } else {
      setLinks([...links, payload]);
    }
    setIsEditing(false);
  };

  const handleDelete = (id: string) => {
    setLinks(links.filter((l) => l.id !== id));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <LinkIcon className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'গুরুত্বপূর্ণ লিংকসমূহ পরিচালনা' : 'Important & Board Links'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'শিক্ষা মন্ত্রণালয়, মাউশি, শিক্ষা বোর্ড ও জরুরি সরকারি ওয়েবসাইটের লিঙ্ক পরিচালনা করুন।'
              : 'Configure Ministry, DSHE, Education Board, and academic portal hyperlinks.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'bn' ? 'নতুন লিংক যোগ করুন' : 'Add Link'}</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">ওয়েবসাইটের নাম</th>
                <th className="py-3 px-4">ক্যাটাগরি</th>
                <th className="py-3 px-4">URL লিংক</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {links.map((link) => (
                <tr key={link.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-bold text-slate-800">
                    {language === 'bn' ? link.titleBangla : link.titleEnglish}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-semibold">
                      {link.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-blue-600 font-mono flex items-center gap-1">
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline truncate max-w-xs">
                      {link.url}
                    </a>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(link.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
              <h2 className="text-base font-bold text-slate-900">লিংক যুক্ত করুন</h2>
              <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ওয়েবসাইট / প্রতিষ্ঠানের নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ওয়েবসাইট নাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">URL লিঙ্ক *</label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ক্যাটাগরি</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Government">Government (সরকারি)</option>
                  <option value="Board">Education Board (শিক্ষা বোর্ড)</option>
                  <option value="Portal">Educational Portal (বাতায়ন)</option>
                  <option value="Other">Other (অন্যান্য)</option>
                </select>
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
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-lg cursor-pointer"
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
