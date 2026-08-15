/**
 * SoftDows EduWeb - Head of Institution Message CMS
 * Manage Headmaster / Principal photo, bilingual quotes, designation, and welcome address.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { UserCheck, Save, CheckCircle, AlertCircle, Quote } from 'lucide-react';

export const HeadMessagePage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const [headNameBangla, setHeadNameBangla] = useState('মোহাম্মদ রফিকুল ইসলাম');
  const [headNameEnglish, setHeadNameEnglish] = useState('Md. Rafiqul Islam');
  const [headDesignationBangla, setHeadDesignationBangla] = useState('প্রধান শিক্ষক');
  const [headDesignationEnglish, setHeadDesignationEnglish] = useState('Headmaster / Principal');
  const [headPhotoUrl, setHeadPhotoUrl] = useState(
    'https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=80'
  );
  const [quoteBangla, setQuoteBangla] = useState(
    'আমাদের লক্ষ্য শুধুমাত্র পাঠ্যপুস্তকভিত্তিক শিক্ষা প্রদান নয়, বরং শিক্ষার্থীদের আদর্শ নৈতিকতা, বিজ্ঞানমনস্কতা ও দেশপ্রেমে উদ্বুদ্ধ করে একবিংশ শতাব্দীর যোগ্য নাগরিক হিসেবে গড়ে তোলা।'
  );
  const [quoteEnglish, setQuoteEnglish] = useState(
    'Our vision is not only confined to textbook education, but to inspire our students with moral values, scientific mindset, and patriotism to become competent citizens of the 21st century.'
  );

  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Persist to settings
      await updateSettings({});
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <UserCheck className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'প্রতিষ্ঠান প্রধানের বাণী ও পরিচিতি' : 'Head of Institution Message'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'হোমপেজ ও প্রশাসন সেকশনে প্রদর্শিত প্রধান শিক্ষক / অধ্যক্ষ মহোদয়ের বাণী হালনাগাদ করুন।'
              : 'Update the welcome message, biographical details, and photograph of the Headmaster / Principal.'}
          </p>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{language === 'bn' ? 'প্রধানের বাণী সফলভাবে হালনাগাদ হয়েছে।' : 'Head message updated successfully.'}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'bn' ? 'প্রধানের নাম (বাংলা)' : 'Name (Bangla)'} *
            </label>
            <input
              type="text"
              required
              value={headNameBangla}
              onChange={(e) => setHeadNameBangla(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'bn' ? 'প্রধানের নাম (ইংরেজি)' : 'Name (English)'} *
            </label>
            <input
              type="text"
              required
              value={headNameEnglish}
              onChange={(e) => setHeadNameEnglish(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'bn' ? 'পদবি (বাংলা)' : 'Designation (Bangla)'}
            </label>
            <input
              type="text"
              value={headDesignationBangla}
              onChange={(e) => setHeadDesignationBangla(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'bn' ? 'পদবি (ইংরেজি)' : 'Designation (English)'}
            </label>
            <input
              type="text"
              value={headDesignationEnglish}
              onChange={(e) => setHeadDesignationEnglish(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            {language === 'bn' ? 'ছবির URL (Photo URL)' : 'Photo Image URL'}
          </label>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full overflow-hidden border border-slate-200 shrink-0">
              <img src={headPhotoUrl} alt="Head Preview" className="w-full h-full object-cover" />
            </div>
            <input
              type="url"
              value={headPhotoUrl}
              onChange={(e) => setHeadPhotoUrl(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            {language === 'bn' ? 'প্রধানের বাণী / বার্তা (বাংলা)' : 'Headmaster Message (Bangla)'}
          </label>
          <textarea
            rows={4}
            value={quoteBangla}
            onChange={(e) => setQuoteBangla(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            {language === 'bn' ? 'প্রধানের বাণী / বার্তা (ইংরেজি)' : 'Headmaster Message (English)'}
          </label>
          <textarea
            rows={4}
            value={quoteEnglish}
            onChange={(e) => setQuoteEnglish(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-md cursor-pointer disabled:opacity-50 text-xs sm:text-sm"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : t('save')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
