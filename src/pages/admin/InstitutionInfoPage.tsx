/**
 * SoftDows EduWeb - Institution Basic Info & Profile Settings CMS
 * Manages institution name, EIIN, codes, tagline, logo, addresses, contacts, and social links.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionSettings } from '@/src/types';
import {
  School,
  Building,
  Phone,
  Mail,
  MapPin,
  Globe,
  Save,
  CheckCircle,
  AlertCircle,
  Image,
  Share2,
} from 'lucide-react';

export const InstitutionInfoPage: React.FC = () => {
  const { institution, updateSettings } = useInstitution();
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const [nameBangla, setNameBangla] = useState(institution.nameBangla || '');
  const [nameEnglish, setNameEnglish] = useState(institution.nameEnglish || '');
  const [eiin, setEiin] = useState(institution.eiin || '');
  const [instituteCode, setInstituteCode] = useState(institution.instituteCode || '');
  const [estdYear, setEstdYear] = useState<number>(institution.estdYear || 1990);
  const [taglineBangla, setTaglineBangla] = useState(institution.taglineBangla || '');
  const [taglineEnglish, setTaglineEnglish] = useState(institution.taglineEnglish || '');
  const [logoUrl, setLogoUrl] = useState(institution.logoUrl || '');
  const [faviconUrl, setFaviconUrl] = useState(institution.faviconUrl || '');
  const [monogramUrl, setMonogramUrl] = useState(institution.monogramUrl || '');

  // Contacts
  const [addressBangla, setAddressBangla] = useState(institution.contact?.addressBangla || '');
  const [addressEnglish, setAddressEnglish] = useState(institution.contact?.addressEnglish || '');
  const [phonePrimary, setPhonePrimary] = useState(institution.contact?.phonePrimary || '');
  const [phoneSecondary, setPhoneSecondary] = useState(institution.contact?.phoneSecondary || '');
  const [email, setEmail] = useState(institution.contact?.email || '');
  const [websiteUrl, setWebsiteUrl] = useState(institution.contact?.websiteUrl || '');
  const [emergencyHotline, setEmergencyHotline] = useState(institution.contact?.emergencyHotline || '');

  // Social Links
  const [facebook, setFacebook] = useState(institution.socialLinks?.facebook || '');
  const [youtube, setYoutube] = useState(institution.socialLinks?.youtube || '');
  const [twitter, setTwitter] = useState(institution.socialLinks?.twitter || '');

  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const updatedData: Partial<InstitutionSettings> = {
        nameBangla: nameBangla.trim(),
        nameEnglish: nameEnglish.trim(),
        eiin: eiin.trim(),
        instituteCode: instituteCode.trim(),
        estdYear: Number(estdYear) || 1990,
        taglineBangla: taglineBangla.trim(),
        taglineEnglish: taglineEnglish.trim(),
        logoUrl: logoUrl.trim(),
        faviconUrl: faviconUrl.trim(),
        monogramUrl: monogramUrl.trim(),
        contact: {
          addressBangla: addressBangla.trim(),
          addressEnglish: addressEnglish.trim(),
          phonePrimary: phonePrimary.trim(),
          phoneSecondary: phoneSecondary.trim(),
          email: email.trim(),
          websiteUrl: websiteUrl.trim(),
          emergencyHotline: emergencyHotline.trim(),
        },
        socialLinks: {
          facebook: facebook.trim(),
          youtube: youtube.trim(),
          twitter: twitter.trim(),
        },
      };

      await updateSettings(updatedData);
      setSuccessMessage(
        language === 'bn'
          ? 'প্রতিষ্ঠানের তথ্য ও প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে।'
          : 'Institution information updated successfully.'
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <School className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'প্রতিষ্ঠান পরিচিতি ও সেটিংস' : 'Institution Profile & Settings'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'বিদ্যালয়ের নাম, ইআইআইএন, যোগাযোগের ঠিকানা এবং প্রাতিষ্ঠানিক তথ্য হালনাগাদ করুন।'
              : 'Configure core school metadata, EIIN, contact details, and social channels.'}
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-2.5 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Names & Identifiers */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Building className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? '১. প্রতিষ্ঠানের নাম ও কোড' : '1. Basic Identity & Codes'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'প্রতিষ্ঠানের নাম (বাংলা)' : 'Institution Name (Bangla)'} *
              </label>
              <input
                type="text"
                required
                value={nameBangla}
                onChange={(e) => setNameBangla(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'প্রতিষ্ঠানের নাম (ইংরেজি)' : 'Institution Name (English)'} *
              </label>
              <input
                type="text"
                required
                value={nameEnglish}
                onChange={(e) => setNameEnglish(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">EIIN Number *</label>
              <input
                type="text"
                required
                value={eiin}
                onChange={(e) => setEiin(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'ইনস্টিটিউট কোড' : 'Institute / Board Code'}
              </label>
              <input
                type="text"
                value={instituteCode}
                onChange={(e) => setInstituteCode(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'প্রতিষ্ঠা সাল' : 'Established Year'}
              </label>
              <input
                type="number"
                value={estdYear}
                onChange={(e) => setEstdYear(parseInt(e.target.value) || 1990)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'লোগো URL (Logo Image URL)' : 'Logo Image URL'}
              </label>
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-emerald-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'ট্যাগলাইন / মূলমন্ত্র (বাংলা)' : 'Tagline / Motto (Bangla)'}
              </label>
              <input
                type="text"
                value={taglineBangla}
                onChange={(e) => setTaglineBangla(e.target.value)}
                placeholder="যেমন: জ্ঞানের আলোয় আলোকিত সুন্দর আগামী"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'ট্যাগলাইন / মূলমন্ত্র (ইংরেজি)' : 'Tagline / Motto (English)'}
              </label>
              <input
                type="text"
                value={taglineEnglish}
                onChange={(e) => setTaglineEnglish(e.target.value)}
                placeholder="e.g. Empowering minds for a prosperous tomorrow"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact Details */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Phone className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? '২. যোগাযোগের তথ্য ও ঠিকানা' : '2. Contact Information & Address'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'ঠিকানা (বাংলা)' : 'Address (Bangla)'} *
              </label>
              <textarea
                rows={2}
                value={addressBangla}
                onChange={(e) => setAddressBangla(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'ঠিকানা (ইংরেজি)' : 'Address (English)'} *
              </label>
              <textarea
                rows={2}
                value={addressEnglish}
                onChange={(e) => setAddressEnglish(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'প্রাথমিক ফোন' : 'Primary Phone'}
              </label>
              <input
                type="tel"
                value={phonePrimary}
                onChange={(e) => setPhonePrimary(e.target.value)}
                placeholder="+8801700000000"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'জরুরি হটলাইন' : 'Emergency Hotline'}
              </label>
              <input
                type="tel"
                value={emergencyHotline}
                onChange={(e) => setEmergencyHotline(e.target.value)}
                placeholder="16xxx or mobile number"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'অফিসিয়াল ইমেইল' : 'Official Email'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="info@institution.edu.bd"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'bn' ? 'অফিসিয়াল ওয়েবসাইট' : 'Website URL'}
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://school.edu.bd"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Social Channels */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Share2 className="w-4 h-4 text-emerald-700" />
            <span>{language === 'bn' ? '৩. সামাজিক যোগাযোগ মাধ্যম' : '3. Social Channels'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Facebook Page URL</label>
              <input
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="https://facebook.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">YouTube Channel URL</label>
              <input
                type="url"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Twitter / X URL</label>
              <input
                type="url"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="https://twitter.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50 text-xs sm:text-sm"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : t('save')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
