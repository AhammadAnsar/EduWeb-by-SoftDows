import React, { useState, useEffect, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  Save,
  Check,
  School,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  Landmark,
  Image as ImageIcon,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Award
} from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { HistoricalMilestone } from '../../types/school';
import { CMS_SAVE_EVENT, CmsSaveEventDetail } from '../../utils/cmsSaveBridge';

export const ProfileEditor: React.FC = () => {
  const { data, updateProfile, setActiveAdminTab } = useSchool();
  const [profile, setProfile] = useState(data.profile);
  const [saved, setSaved] = useState(false);

  const lastPushedProfileRef = useRef(data.profile);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    if (data.profile !== lastPushedProfileRef.current) {
      lastPushedProfileRef.current = data.profile;
      setProfile(data.profile);
    }
  }, [data.profile]);

  // Real-time debounced sync so typing updates the Live Preview Window immediately
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (profile === lastPushedProfileRef.current) return;

    const timer = setTimeout(() => {
      lastPushedProfileRef.current = profile;
      updateProfile(profile);
    }, 220);

    return () => clearTimeout(timer);
  }, [profile, updateProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lastPushedProfileRef.current = profile;
    updateProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  // Listen for Mobile Footer Universal Save button
  useEffect(() => {
    const onGlobalSave = (ev: Event) => {
      const custom = ev as CustomEvent<CmsSaveEventDetail>;
      if (custom.detail) custom.detail.handled = true;
      lastPushedProfileRef.current = profile;
      updateProfile(profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    };
    window.addEventListener(CMS_SAVE_EVENT, onGlobalSave);
    return () => window.removeEventListener(CMS_SAVE_EVENT, onGlobalSave);
  }, [profile, updateProfile]);

  const syncProfileOnBlur = () => {
    if (profile !== lastPushedProfileRef.current) {
      lastPushedProfileRef.current = profile;
      updateProfile(profile);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs text-slate-700">
      {/* Top Save Bar & Quick Link to Header Assets (Desktop inline Save; Mobile uses Footer Save) */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 md:sticky md:top-0 z-20 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-50 p-1 border border-emerald-200 flex items-center justify-center shrink-0">
            <img src={data.profile.logoUrl} alt="Logo" className="w-full h-full object-contain rounded-full" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm">
              প্রতিষ্ঠান পরিচিতি, ইতিহাস, ঠিকানা ও নেতৃত্বের বাণী
            </h4>
            <p className="text-[11px] text-slate-500">
              লোগো ও হিরো ব্যানার পরিবর্তনের জন্য{' '}
              <button
                type="button"
                onClick={() => setActiveAdminTab('header_footer')}
                className="text-[#005A43] font-bold underline cursor-pointer"
              >
                লোগো, হেডার ও ফুটার মডিউলে যান
              </button>
            </p>
          </div>
        </div>
        <button
          type="submit"
          className="hidden md:inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs cursor-pointer shrink-0 transition-colors"
        >
          {saved ? <Check className="w-4 h-4 text-amber-300" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'সফলভাবে সংরক্ষিত!' : 'পরিবর্তন সংরক্ষণ করুন'}</span>
        </button>
      </div>

      {/* 2. Basic Identity */}
      <div
        data-action-anchor="profile-identity"
        onBlur={syncProfileOnBlur}
        className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <School className="w-4 h-4 text-emerald-700" />
          <h4>প্রতিষ্ঠানের নাম ও সরকারি পরিচিতি</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">প্রতিষ্ঠানের নাম (বাংলায়) *</label>
            <input
              type="text"
              required
              value={profile.nameBn}
              onChange={(e) => setProfile({ ...profile, nameBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">প্রতিষ্ঠানের নাম (ইংরেজিতে - ব্লক লেটার) *</label>
            <input
              type="text"
              required
              value={profile.nameEn}
              onChange={(e) => setProfile({ ...profile, nameEn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block font-semibold mb-1">ইআইআইএন (EIIN) *</label>
            <input
              type="text"
              value={profile.eiin}
              onChange={(e) => setProfile({ ...profile, eiin: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">বিদ্যালয় কোড (School Code)</label>
            <input
              type="text"
              value={profile.schoolCode}
              onChange={(e) => setProfile({ ...profile, schoolCode: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">প্রতিষ্ঠার তারিখ *</label>
            <input
              type="text"
              value={profile.estDate}
              onChange={(e) => setProfile({ ...profile, estDate: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">এমপিও স্ট্যাটাস</label>
            <input
              type="text"
              value={profile.mpoStatus}
              onChange={(e) => setProfile({ ...profile, mpoStatus: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div>
            <label className="block font-semibold mb-1">নিম্ন মাধ্যমিক এমপিও তারিখ</label>
            <input
              type="text"
              value={profile.mpoDateLowerSecondary}
              onChange={(e) => setProfile({ ...profile, mpoDateLowerSecondary: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">মাধ্যমিক এমপিও তারিখ</label>
            <input
              type="text"
              value={profile.mpoDateSecondary}
              onChange={(e) => setProfile({ ...profile, mpoDateSecondary: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">স্বীকৃতির মেয়াদ</label>
            <input
              type="text"
              value={profile.recognitionValidUntil}
              onChange={(e) => setProfile({ ...profile, recognitionValidUntil: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-mono"
            />
          </div>
        </div>
      </div>

      {/* 3. Chairman / President of Managing Committee */}
      <div
        data-action-anchor="profile-chairman"
        onBlur={syncProfileOnBlur}
        className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <h4>সভাপতির তথ্য, ছবি ও বাণী (হোম পেজে বাম কলামে প্রদর্শিত হবে)</h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">সভাপতির নাম (বাংলায়) *</label>
            <input
              type="text"
              value={profile.chairmanNameBn || ''}
              onChange={(e) => setProfile({ ...profile, chairmanNameBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">সভাপতির পদবী / পরিচয় (বাংলায়)</label>
            <input
              type="text"
              value={profile.chairmanDesignationBn || ''}
              onChange={(e) => setProfile({ ...profile, chairmanDesignationBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        <ImageUploader
          label="সভাপতির প্রোফাইল ছবি"
          value={profile.chairmanPhoto || ''}
          onChange={(val) => {
            const next = { ...profile, chairmanPhoto: val };
            setProfile(next);
            updateProfile(next);
          }}
          previewShape="circle"
          maxWidth={400}
          helperText="এক্সপোর্ট জিপে /assets/images/chairman হিসেবে সংরক্ষিত হবে।"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">কার্ড হেডার ডানপাশের ট্যাগ (বাংলায়)</label>
            <input
              type="text"
              placeholder="পরিচালনা পর্ষদ"
              value={profile.chairmanSubRoleBn || ''}
              onChange={(e) => setProfile({ ...profile, chairmanSubRoleBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">নিচের লিংক বাটন টেক্সট (বাংলায়)</label>
            <input
              type="text"
              placeholder="পরিচালনা পর্ষদ দেখুন"
              value={profile.chairmanLinkTextBn || ''}
              onChange={(e) => setProfile({ ...profile, chairmanLinkTextBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">সভাপতির শুভেচ্ছা বাণী (বাংলায়) *</label>
          <textarea
            rows={4}
            value={profile.chairmanMessageBn || ''}
            onChange={(e) => setProfile({ ...profile, chairmanMessageBn: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
          />
        </div>
      </div>

      {/* 4. Head of Institution */}
      <div
        data-action-anchor="profile-head"
        onBlur={syncProfileOnBlur}
        className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <User className="w-4 h-4 text-emerald-700" />
          <h4>প্রতিষ্ঠান প্রধানের তথ্য, ছবি ও বাণী (হোম পেজে ডান কলামে প্রদর্শিত হবে)</h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">প্রধান শিক্ষকের নাম (বাংলা)</label>
            <input
              type="text"
              value={profile.headNameBn}
              onChange={(e) => setProfile({ ...profile, headNameBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">পদবী</label>
            <input
              type="text"
              value={profile.headDesignationBn}
              onChange={(e) => setProfile({ ...profile, headDesignationBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">কার্ড হেডার ডানপাশের ট্যাগ (বাংলায়)</label>
            <input
              type="text"
              placeholder="প্রধান শিক্ষক"
              value={profile.headSubRoleBn || ''}
              onChange={(e) => setProfile({ ...profile, headSubRoleBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">নিচের লিংক বাটন টেক্সট (বাংলায়)</label>
            <input
              type="text"
              placeholder="বিস্তারিত পরিচিতি দেখুন"
              value={profile.headLinkTextBn || ''}
              onChange={(e) => setProfile({ ...profile, headLinkTextBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        <ImageUploader
          label="প্রধান শিক্ষকের প্রোফাইল ছবি"
          value={profile.headPhoto}
          onChange={(val) => {
            const next = { ...profile, headPhoto: val };
            setProfile(next);
            updateProfile(next);
          }}
          previewShape="circle"
          maxWidth={400}
          helperText="এক্সপোর্ট জিপে /assets/images/headmaster হিসেবে সংরক্ষিত হবে।"
        />

        <div>
          <label className="block font-semibold mb-1">প্রধান শিক্ষকের স্বাগত বাণী</label>
          <textarea
            rows={4}
            value={profile.headMessageBn}
            onChange={(e) => setProfile({ ...profile, headMessageBn: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
          />
        </div>
      </div>

      {/* 5. Address & Geolocation */}
      <div
        data-action-anchor="profile-contact"
        onBlur={syncProfileOnBlur}
        className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <MapPin className="w-4 h-4 text-emerald-700" />
          <h4>ঠিকানা ও অবস্থান (ব্যানবেইস অনুযায়ী)</h4>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block font-semibold mb-1">বিভাগ</label>
            <input
              type="text"
              value={profile.division}
              onChange={(e) => setProfile({ ...profile, division: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">জেলা</label>
            <input
              type="text"
              value={profile.district}
              onChange={(e) => setProfile({ ...profile, district: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">উপজেলা / থানা</label>
            <input
              type="text"
              value={profile.upazila}
              onChange={(e) => setProfile({ ...profile, upazila: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">ডাকঘর ও পোস্ট কোড</label>
            <input
              type="text"
              value={`${profile.postOffice} - ${profile.postCode}`}
              onChange={(e) => {
                const parts = e.target.value.split('-');
                setProfile({
                  ...profile,
                  postOffice: parts[0]?.trim(),
                  postCode: parts[1]?.trim() || ''
                });
              }}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block font-semibold mb-1">ইউনিয়ন / পৌরসভা</label>
            <input
              type="text"
              value={profile.union}
              onChange={(e) => setProfile({ ...profile, union: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">ওয়ার্ড নং</label>
            <input
              type="text"
              value={profile.ward}
              onChange={(e) => setProfile({ ...profile, ward: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">মৌজা</label>
            <input
              type="text"
              value={profile.mouza}
              onChange={(e) => setProfile({ ...profile, mouza: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">সংসদীয় নির্বাচনী আসন</label>
            <input
              type="text"
              value={profile.constituencyName}
              onChange={(e) => setProfile({ ...profile, constituencyName: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">গ্রাম / মহল্লা / সড়ক</label>
            <input
              type="text"
              value={profile.village || ''}
              onChange={(e) => setProfile({ ...profile, village: e.target.value })}
              placeholder="যেমন: সদর সড়ক, ডাকঘর সংলগ্ন"
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* 6. Contact Info */}
      <div
        onBlur={syncProfileOnBlur}
        className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <Phone className="w-4 h-4 text-emerald-700" />
          <h4>যোগাযোগ ও হেল্পলাইন তথ্য</h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-1">অফিস ফোন</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">মোবাইল নম্বর</label>
            <input
              type="text"
              value={profile.mobile}
              onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">ই-মেইল</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
        </div>
      </div>

      {/* 7. History, Mission & Vision */}
      <div
        data-action-anchor="profile-history"
        onBlur={syncProfileOnBlur}
        className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
      >
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <Landmark className="w-4 h-4 text-emerald-700" />
          <h4>প্রতিষ্ঠার ইতিহাস, লক্ষ্য, উদ্দেশ্য ও ভূমি তথ্য</h4>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <ImageUploader
            label="‘বিদ্যালয়ের প্রতিষ্ঠার ইতিহাস ও পটভূমি’ বডি টেক্সটের উপরের ফিচার ছবি"
            value={profile.historyImageUrl || ''}
            onChange={(val) => setProfile({ ...profile, historyImageUrl: val })}
            previewShape="banner"
            maxWidth={1200}
            helperText="পরিচিতি পেইজে ‘বিদ্যালয়ের প্রতিষ্ঠার ইতিহাস ও পটভূমি’ লেখার ঠিক উপরে প্রদর্শিত হবে। খালি রাখলে ডিফল্ট ক্যাম্পাস ব্যানার ব্যবহৃত হবে (এক্সপোর্ট জিপে /assets/images/history-banner হিসেবে সংরক্ষিত হবে)।"
          />
          <div>
            <label className="block font-semibold mb-1">ইতিহাস ছবির নিচের ক্যাপশন (ঐচ্ছিক)</label>
            <input
              type="text"
              placeholder={`${profile.nameBn} মূল একাডেমিক ভবন ও সবুজ ক্যাম্পাস প্রাঙ্গণ`}
              value={profile.historyImageCaptionBn || ''}
              onChange={(e) => setProfile({ ...profile, historyImageCaptionBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">প্রতিষ্ঠার ইতিহাস (বাংলা)</label>
          <textarea
            rows={3}
            value={profile.historyBn}
            onChange={(e) => setProfile({ ...profile, historyBn: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">আমাদের লক্ষ্য (Mission)</label>
            <textarea
              rows={2}
              value={profile.missionBn}
              onChange={(e) => setProfile({ ...profile, missionBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">আমাদের উদ্দেশ্য (Vision)</label>
            <textarea
              rows={2}
              value={profile.visionBn}
              onChange={(e) => setProfile({ ...profile, visionBn: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-1">মোট জমি (শতক/শতাংশ)</label>
            <input
              type="number"
              value={profile.totalLandDecimals}
              onChange={(e) => setProfile({ ...profile, totalLandDecimals: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">খতিয়ান নম্বরসমূহ</label>
            <input
              type="text"
              value={profile.khatianNos}
              onChange={(e) => setProfile({ ...profile, khatianNos: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">দাগ নম্বরসমূহ</label>
            <input
              type="text"
              value={profile.dagNos}
              onChange={(e) => setProfile({ ...profile, dagNos: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-1">ভবনের আওতাধীন জমি (%)</label>
            <input
              type="number"
              step="0.5"
              value={profile.buildingCoveragePercent}
              onChange={(e) =>
                setProfile({ ...profile, buildingCoveragePercent: Number(e.target.value) })
              }
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">খেলার মাঠের আওতাধীন জমি (%)</label>
            <input
              type="number"
              step="0.5"
              value={profile.playgroundCoveragePercent}
              onChange={(e) =>
                setProfile({ ...profile, playgroundCoveragePercent: Number(e.target.value) })
              }
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">শহিদ মিনারের আওতাধীন জমি (%)</label>
            <input
              type="number"
              step="0.5"
              value={profile.shahidMinarCoveragePercent}
              onChange={(e) =>
                setProfile({ ...profile, shahidMinarCoveragePercent: Number(e.target.value) })
              }
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 font-mono"
            />
          </div>
        </div>

        {/* Supplementary Historical Milestones Manager (Zero Duplication with Section 2 Official Dates) */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h5 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#005A43]" />
                <span>অতিরিক্ত ঐতিহাসিক মাইলফলক ও অর্জনসমূহ (Timeline Milestones)</span>
              </h5>
              <p className="text-[11px] text-slate-500 mt-0.5">
                ব্যানবেইসের মূল ৪টি তারিখ (প্রতিষ্ঠা: <strong>{profile.estDate}</strong>, নিম্ন মাধ্যমিক এমপিও: <strong>{profile.mpoDateLowerSecondary}</strong>, মাধ্যমিক এমপিও: <strong>{profile.mpoDateSecondary}</strong>, স্বীকৃতি: <strong>{profile.recognitionValidUntil}</strong>) উপরের ২ নং সেকশন থেকে স্বয়ংক্রিয়ভাবে টাইমলাইনে যুক্ত হয়। এর বাইরে অন্যান্য ঐতিহাসিক অর্জন নিচে যোগ করতে পারেন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const currentList: HistoricalMilestone[] = profile.historyMilestones || [];
                const nextItem: HistoricalMilestone = {
                  id: `ms-${Date.now()}`,
                  yearBn: '২০২৫',
                  titleBn: 'নতুন প্রাতিষ্ঠানিক অর্জন বা মাইলফলক',
                  descriptionBn: 'মাইলফলকের সংক্ষিপ্ত বিবরণ এখানে লিখুন।',
                  badgeBn: 'অর্জন'
                };
                setProfile({
                  ...profile,
                  historyMilestones: [...currentList, nextItem]
                });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-xs cursor-pointer shrink-0 self-start"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন মাইলফলক যোগ করুন</span>
            </button>
          </div>

          <div className="space-y-3">
            {(profile.historyMilestones || []).map((ms, idx) => (
              <div
                key={ms.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <div className="sm:col-span-2">
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-0.5">
                      সাল / সময়কাল
                    </label>
                    <input
                      type="text"
                      value={ms.yearBn}
                      onChange={(e) => {
                        const updated = [...(profile.historyMilestones || [])];
                        updated[idx] = { ...ms, yearBn: e.target.value };
                        setProfile({ ...profile, historyMilestones: updated });
                      }}
                      className="w-full px-2.5 py-1.5 border rounded-lg bg-white font-mono text-xs"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-0.5">
                      মাইলফলক শিরোনাম
                    </label>
                    <input
                      type="text"
                      value={ms.titleBn}
                      onChange={(e) => {
                        const updated = [...(profile.historyMilestones || [])];
                        updated[idx] = { ...ms, titleBn: e.target.value };
                        setProfile({ ...profile, historyMilestones: updated });
                      }}
                      className="w-full px-2.5 py-1.5 border rounded-lg bg-white text-xs font-semibold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-0.5">
                      সংক্ষিপ্ত ট্যাগ
                    </label>
                    <input
                      type="text"
                      value={ms.badgeBn || ''}
                      onChange={(e) => {
                        const updated = [...(profile.historyMilestones || [])];
                        updated[idx] = { ...ms, badgeBn: e.target.value };
                        setProfile({ ...profile, historyMilestones: updated });
                      }}
                      className="w-full px-2.5 py-1.5 border rounded-lg bg-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-center justify-end gap-1 pt-4">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const updated = [...(profile.historyMilestones || [])];
                        if (idx <= 0) return;
                        [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
                        setProfile({ ...profile, historyMilestones: updated });
                      }}
                      className="p-1.5 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                      title="উপরে নিন"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (profile.historyMilestones || []).length - 1}
                      onClick={() => {
                        const updated = [...(profile.historyMilestones || [])];
                        if (idx >= updated.length - 1) return;
                        [updated[idx + 1], updated[idx]] = [updated[idx], updated[idx + 1]];
                        setProfile({ ...profile, historyMilestones: updated });
                      }}
                      className="p-1.5 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                      title="নিচে নিন"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (profile.historyMilestones || []).filter(
                          (item) => item.id !== ms.id
                        );
                        setProfile({ ...profile, historyMilestones: updated });
                      }}
                      className="p-1.5 rounded bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 cursor-pointer"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="মাইলফলকের বিস্তারিত বিবরণ"
                    value={ms.descriptionBn}
                    onChange={(e) => {
                      const updated = [...(profile.historyMilestones || [])];
                      updated[idx] = { ...ms, descriptionBn: e.target.value };
                      setProfile({ ...profile, historyMilestones: updated });
                    }}
                    className="w-full px-2.5 py-1.5 border rounded-lg bg-white text-xs text-slate-600"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 8. Glorious Education & Heritage Background / Vector Customizer */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2">
          <ImageIcon className="w-4 h-4 text-emerald-700" />
          <h4>‘গৌরবময় শিক্ষা ও ঐতিহ্য’ সেকশনের ব্যাকগ্রাউন্ড ছবি ও ভেক্টর ডিজাইন</h4>
        </div>

        <p className="text-slate-500 leading-relaxed">
          হোমপেজের <strong>‘গৌরবময় শিক্ষা ও ঐতিহ্য (পরিচিতি ও সংক্ষিপ্ত ইতিহাস)’</strong> সেকশনটির ব্যাকগ্রাউন্ডে রেডিমেড নান্দনিক ভেক্টর আর্ট অথবা কাস্টম ছবি (বা উভয়ই) সেট করতে পারবেন।
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-1">ব্যাকগ্রাউন্ড স্টাইল মোড</label>
            <select
              value={profile.heritageBgMode || 'vector'}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  heritageBgMode: e.target.value as 'vector' | 'image' | 'image_with_vector'
                })
              }
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-semibold"
            >
              <option value="vector">শুধুমাত্র রেডিমেড ভেক্টর প্যাটার্ন</option>
              <option value="image">কাস্টম ব্যাকগ্রাউন্ড ছবি</option>
              <option value="image_with_vector">কাস্টম ছবি + ভেক্টর ডিজাইন ওভারলে</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">ভেক্টর ডিজাইন থিম নির্বাচন</label>
            <select
              value={profile.heritageVectorPreset || 'classic_heritage'}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  heritageVectorPreset: e.target.value as
                    | 'classic_heritage'
                    | 'architectural_waves'
                    | 'botanical_emerald'
                })
              }
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white font-semibold"
            >
              <option value="classic_heritage">ঐতিহ্যবাহী একাডেমিক আর্চ ও জ্যামিতিক ভেক্টর</option>
              <option value="architectural_waves">আধুনিক ক্যাম্পাস ওয়েভ ও আর্কিটেকচারাল গ্রিড</option>
              <option value="botanical_emerald">সবুজ প্রকৃতি ও বোটানিক্যাল হেরিটেজ আর্ট</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">
              ব্যাকগ্রাউন্ড ওভারলে ঘনত্ব ({profile.heritageOverlayOpacity ?? 85}%)
            </label>
            <input
              type="range"
              min={60}
              max={96}
              step={2}
              value={profile.heritageOverlayOpacity ?? 85}
              onChange={(e) =>
                setProfile({ ...profile, heritageOverlayOpacity: Number(e.target.value) })
              }
              className="w-full accent-emerald-700 mt-2 cursor-pointer"
            />
            <span className="text-[10.5px] text-slate-400 block mt-0.5">
              লেখা স্পষ্ট রাখার জন্য ৮০% - ৯০% রাখা উত্তম
            </span>
          </div>
        </div>

        {(profile.heritageBgMode === 'image' || profile.heritageBgMode === 'image_with_vector') && (
          <div className="pt-2 border-t border-slate-100">
            <ImageUploader
              label="‘গৌরবময় শিক্ষা ও ঐতিহ্য’ সেকশনের কাস্টম ব্যাকগ্রাউন্ড ছবি বা ভেক্টর আপলোড"
              value={profile.heritageBgImageUrl || ''}
              onChange={(val) => setProfile({ ...profile, heritageBgImageUrl: val })}
              previewShape="banner"
              maxWidth={1400}
              helperText="এক্সপোর্ট জিপে /assets/images/heritage-bg হিসেবে স্বয়ংক্রিয়ভাবে যুক্ত হবে। খালি থাকলে ডিফল্ট ক্যাম্পাস ব্যানার ব্যবহৃত হবে।"
            />
          </div>
        )}
      </div>
    </form>
  );
};
