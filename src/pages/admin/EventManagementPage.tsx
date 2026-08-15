/**
 * SoftDows EduWeb - Institutional Events & Programs CMS
 * Manage upcoming/past events, sports tournaments, national observances, and seminars.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { slugify } from '@/src/lib/utils/slugify';
import { formatLocalizedDate } from '@/src/lib/utils/formatters';
import { InstitutionEvent } from '@/src/types';
import { Calendar, Plus, Search, Edit2, Trash2, MapPin, Clock, Save, X, Image as ImageIcon } from 'lucide-react';

export const EventManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { user, hasRole } = useAuth();

  const [events, setEvents] = useState<InstitutionEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [titleBangla, setTitleBangla] = useState('');
  const [titleEnglish, setTitleEnglish] = useState('');
  const [descriptionBangla, setDescriptionBangla] = useState('');
  const [descriptionEnglish, setDescriptionEnglish] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [eventTime, setEventTime] = useState('10:00 AM');
  const [locationBangla, setLocationBangla] = useState('বিদ্যালয় অডিটোরিয়াম');
  const [locationEnglish, setLocationEnglish] = useState('School Auditorium');
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getEvents();
      setEvents(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setTitleBangla('');
    setTitleEnglish('');
    setDescriptionBangla('');
    setDescriptionEnglish('');
    setEventDate(new Date().toISOString().split('T')[0]);
    setEventTime('10:00 AM');
    setLocationBangla('বিদ্যালয় প্রাঙ্গণ');
    setLocationEnglish('School Campus Ground');
    setFeaturedImageUrl('https://images.unsplash.com/photo-1577896851231-70ef18881754?w=600&auto=format&fit=crop&q=80');
    setIsEditing(true);
  };

  const openEditModal = (evt: InstitutionEvent) => {
    setEditingId(evt.id);
    setTitleBangla(evt.titleBangla || '');
    setTitleEnglish(evt.titleEnglish || '');
    setDescriptionBangla(evt.descriptionBangla || '');
    setDescriptionEnglish(evt.descriptionEnglish || '');
    setEventDate(evt.eventDate ? evt.eventDate.split('T')[0] : new Date().toISOString().split('T')[0]);
    setEventTime(evt.eventTime || '10:00 AM');
    setLocationBangla(evt.locationBangla || '');
    setLocationEnglish(evt.locationEnglish || '');
    setFeaturedImageUrl(evt.featuredImageUrl || '');
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBangla.trim() && !titleEnglish.trim()) return;

    try {
      setIsSaving(true);
      const payload: InstitutionEvent = {
        id: editingId || 'evt-' + Date.now(),
        tenantId: institution.tenantId,
        titleBangla: titleBangla.trim() || titleEnglish.trim(),
        titleEnglish: titleEnglish.trim() || titleBangla.trim(),
        slug: slugify(titleEnglish || titleBangla || 'event-' + Date.now()),
        descriptionBangla: descriptionBangla.trim(),
        descriptionEnglish: descriptionEnglish.trim(),
        eventDate: new Date(eventDate).toISOString(),
        eventTime,
        locationBangla,
        locationEnglish,
        featuredImageUrl,
        status: 'published',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await InstitutionService.saveEvent(payload);
      await loadEvents();
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const filtered = events.filter((e) =>
    e.titleBangla.toLowerCase().includes(search.toLowerCase()) ||
    e.titleEnglish.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-50 text-orange-600">
              <Calendar className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'অনুষ্ঠান ও ইভেন্ট পরিচালনা' : 'Events & Programs'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'বার্ষিক ক্রীড়া প্রতিযোগিতা, বিজ্ঞান মেলা, সাংস্কৃতিক অনুষ্ঠান ও জাতীয় দিবস কর্মসূচি।'
              : 'Create and organize school ceremonies, sports days, science fairs, and seminars.'}
          </p>
        </div>

        {hasRole('editor') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন ইভেন্ট যোগ করুন' : 'Create New Event'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400 text-sm">
            {language === 'bn' ? 'ইভেন্ট লোড হচ্ছে...' : 'Loading events...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">{t('noDataFound')}</p>
          </div>
        ) : (
          filtered.map((evt) => (
            <div key={evt.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col justify-between">
              <div>
                {evt.featuredImageUrl && (
                  <div className="h-40 overflow-hidden bg-slate-100">
                    <img src={evt.featuredImageUrl} alt={evt.titleBangla} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-orange-600 font-semibold font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatLocalizedDate(evt.eventDate, language)}</span>
                    {evt.eventTime && <span>• {evt.eventTime}</span>}
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 leading-snug">
                    {localize(evt.titleBangla, evt.titleEnglish)}
                  </h2>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {localize(evt.descriptionBangla, evt.descriptionEnglish)}
                  </p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{localize(evt.locationBangla, evt.locationEnglish)}</span>
                  </p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => openEditModal(evt)}
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{t('edit')}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-4 text-xs animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editingId ? 'ইভেন্ট সম্পাদনা' : 'নতুন ইভেন্ট যোগ করুন'}
              </h2>
              <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ইভেন্টের নাম (বাংলা) *</label>
                <input
                  type="text"
                  required
                  value={titleBangla}
                  onChange={(e) => setTitleBangla(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ইভেন্টের নাম (ইংরেজি)</label>
                <input
                  type="text"
                  value={titleEnglish}
                  onChange={(e) => setTitleEnglish(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">তারিখ</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">সময়</label>
                  <input
                    type="text"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    placeholder="e.g. 10:00 AM"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">স্থান / ভেন্যু (বাংলা)</label>
                <input
                  type="text"
                  value={locationBangla}
                  onChange={(e) => setLocationBangla(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ইমেজ ব্যানার URL</label>
                <input
                  type="url"
                  value={featuredImageUrl}
                  onChange={(e) => setFeaturedImageUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">সংক্ষিপ্ত বিবরণ (বাংলা)</label>
                <textarea
                  rows={3}
                  value={descriptionBangla}
                  onChange={(e) => setDescriptionBangla(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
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
