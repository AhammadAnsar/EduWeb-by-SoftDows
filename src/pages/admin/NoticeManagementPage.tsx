/**
 * SoftDows EduWeb - Notice Management CMS
 * Complete CRUD for institutional notices with bilingual content, categories, priority levels, attachments, and publishing workflows.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { useRouter } from '@/src/lib/router/Router';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { slugify } from '@/src/lib/utils/slugify';
import { formatLocalizedDate, formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { NoticeItem, NoticeCategory, ContentStatus, NoticeAttachment } from '@/src/types';
import {
  Bell,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  Archive,
  Paperclip,
  Save,
  X,
  AlertCircle,
  FileText,
} from 'lucide-react';

const CATEGORIES: NoticeCategory[] = ['General', 'Academic', 'Exam', 'Admission', 'Holiday', 'Tender'];

export const NoticeManagementPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { user, hasRole } = useAuth();
  const { queryParams, navigate } = useRouter();

  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Form modal state
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form field state
  const [titleBangla, setTitleBangla] = useState('');
  const [titleEnglish, setTitleEnglish] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('General');
  const [priority, setPriority] = useState<'normal' | 'urgent' | 'highlight'>('normal');
  const [publishDate, setPublishDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [summaryBangla, setSummaryBangla] = useState('');
  const [summaryEnglish, setSummaryEnglish] = useState('');
  const [contentHtmlBangla, setContentHtmlBangla] = useState('');
  const [contentHtmlEnglish, setContentHtmlEnglish] = useState('');
  const [status, setStatus] = useState<ContentStatus>('published');
  const [attachments, setAttachments] = useState<NoticeAttachment[]>([]);
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadNotices = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getNotices('all');
      setNotices(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  // Handle URL search action=new or edit=xyz
  useEffect(() => {
    const action = queryParams.get('action');
    const editId = queryParams.get('edit');
    if (action === 'new') {
      openCreateModal();
    } else if (editId) {
      const noticeToEdit = notices.find((n) => n.id === editId);
      if (noticeToEdit) {
        openEditModal(noticeToEdit);
      }
    }
  }, [queryParams, notices]);

  const openCreateModal = () => {
    setEditingId(null);
    setTitleBangla('');
    setTitleEnglish('');
    setCategory('General');
    setPriority('normal');
    setPublishDate(new Date().toISOString().split('T')[0]);
    setSummaryBangla('');
    setSummaryEnglish('');
    setContentHtmlBangla('');
    setContentHtmlEnglish('');
    setStatus('published');
    setAttachments([]);
    setFormError(null);
    setIsEditing(true);
  };

  const openEditModal = (item: NoticeItem) => {
    setEditingId(item.id);
    setTitleBangla(item.titleBangla || '');
    setTitleEnglish(item.titleEnglish || '');
    setCategory(item.category || 'General');
    setPriority(item.priority || 'normal');
    setPublishDate(item.publishDate ? item.publishDate.split('T')[0] : new Date().toISOString().split('T')[0]);
    setSummaryBangla(item.summaryBangla || '');
    setSummaryEnglish(item.summaryEnglish || '');
    setContentHtmlBangla(item.contentHtmlBangla || '');
    setContentHtmlEnglish(item.contentHtmlEnglish || '');
    setStatus(item.status || 'published');
    setAttachments(item.attachments || []);
    setFormError(null);
    setIsEditing(true);
  };

  const handleAddAttachment = () => {
    if (!newAttachmentName.trim() || !newAttachmentUrl.trim()) return;
    const newAttach: NoticeAttachment = {
      id: 'att-' + Date.now(),
      fileName: newAttachmentName.trim(),
      fileUrl: newAttachmentUrl.trim(),
      fileSizeBytes: 1024 * 150, // default placeholder size
      fileType: newAttachmentUrl.endsWith('.pdf') ? 'pdf' : 'doc',
    };
    setAttachments([...attachments, newAttach]);
    setNewAttachmentName('');
    setNewAttachmentUrl('');
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(attachments.filter((a) => a.id !== id));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBangla.trim() && !titleEnglish.trim()) {
      setFormError(language === 'bn' ? 'অনুগ্রহ করে অন্তত একটি ভাষায় নোটিশের শিরোনাম প্রদান করুন।' : 'Please provide a notice title.');
      return;
    }

    try {
      setIsSaving(true);
      setFormError(null);

      const noticeSlug = slugify(titleEnglish || titleBangla || 'notice-' + Date.now());

      const noticePayload: NoticeItem = {
        id: editingId || 'not-' + Date.now(),
        tenantId: institution.tenantId,
        titleBangla: titleBangla.trim() || titleEnglish.trim(),
        titleEnglish: titleEnglish.trim() || titleBangla.trim(),
        slug: noticeSlug,
        category,
        priority,
        publishDate: new Date(publishDate).toISOString(),
        contentHtmlBangla: contentHtmlBangla.trim() || summaryBangla.trim(),
        contentHtmlEnglish: contentHtmlEnglish.trim() || summaryEnglish.trim(),
        summaryBangla: summaryBangla.trim(),
        summaryEnglish: summaryEnglish.trim(),
        attachments,
        status,
        viewsCount: editingId ? (notices.find((n) => n.id === editingId)?.viewsCount || 0) : 0,
        seo: {
          metaTitle: titleBangla || titleEnglish,
          metaDescription: summaryBangla || summaryEnglish || titleBangla,
        },
        createdAt: editingId ? (notices.find((n) => n.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        createdBy: user?.displayName || 'Admin',
        updatedAt: new Date().toISOString(),
        updatedBy: user?.displayName || 'Admin',
      };

      await InstitutionService.saveNotice(noticePayload, user?.displayName || 'Admin');
      await loadNotices();
      setIsEditing(false);
      navigate('/admin/content/notices');
    } catch (err: any) {
      setFormError(err.message || 'Failed to save notice.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(language === 'bn' ? 'আপনি কি নিশ্চিতভাবে এই নোটিশটি মুছে ফেলতে চান?' : 'Are you sure you want to delete this notice?')) {
      return;
    }
    await InstitutionService.deleteNotice(id, user?.displayName || 'Admin');
    await loadNotices();
  };

  // Filtered list
  const filteredNotices = notices.filter((n) => {
    const matchesSearch =
      n.titleBangla.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.titleEnglish.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || n.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || n.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Bell className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'নোটিশ বোর্ড পরিচালনা' : 'Notices Management'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'বিদ্যালয়ের সকল প্রাতিষ্ঠানিক, একাডেমিক ও জরুরি নোটিশ তৈরি, সংশোধন এবং প্রকাশ করুন।'
              : 'Create, edit, categorize, and publish institutional announcements.'}
          </p>
        </div>

        {hasRole('editor') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন নোটিশ তৈরি করুন' : 'Add New Notice'}</span>
          </button>
        )}
      </div>

      {/* Filters Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'bn' ? 'শিরোনাম বা ক্যাটাগরি দিয়ে খুঁজুন...' : 'Search by title or category...'}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-emerald-500"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-slate-200 rounded-lg bg-white focus:outline-emerald-500"
          >
            <option value="all">{language === 'bn' ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-slate-200 rounded-lg bg-white focus:outline-emerald-500"
          >
            <option value="all">{language === 'bn' ? 'সকল স্ট্যাটাস' : 'All Status'}</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Table of Notices */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            {language === 'bn' ? 'নোটিশ লোড হচ্ছে...' : 'Loading notices...'}
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">{t('noDataFound')}</p>
            <p className="text-xs text-slate-400">
              {language === 'bn' ? 'কোনো নোটিশ খুঁজে পাওয়া যায়নি।' : 'No notices match your filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">{language === 'bn' ? 'শিরোনাম' : 'Title'}</th>
                  <th className="py-3 px-4">{language === 'bn' ? 'ক্যাটাগরি' : 'Category'}</th>
                  <th className="py-3 px-4">{language === 'bn' ? 'অগ্রাধিকার' : 'Priority'}</th>
                  <th className="py-3 px-4">{language === 'bn' ? 'প্রকাশকাল' : 'Date'}</th>
                  <th className="py-3 px-4">{language === 'bn' ? 'সংযুক্তি' : 'Files'}</th>
                  <th className="py-3 px-4">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                  <th className="py-3 px-4 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredNotices.map((notice) => (
                  <tr key={notice.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs sm:max-w-md">
                      <p className="font-bold text-slate-900 truncate">
                        {localize(notice.titleBangla, notice.titleEnglish)}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">slug: {notice.slug}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold text-[11px]">
                        {notice.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {notice.priority === 'urgent' && (
                        <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-bold text-[10px] uppercase">
                          Urgent
                        </span>
                      )}
                      {notice.priority === 'highlight' && (
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold text-[10px] uppercase">
                          Highlight
                        </span>
                      )}
                      {notice.priority === 'normal' && (
                        <span className="text-slate-400 text-[11px]">Normal</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono">
                      {formatLocalizedDate(notice.publishDate, language)}
                    </td>
                    <td className="py-3.5 px-4">
                      {notice.attachments && notice.attachments.length > 0 ? (
                        <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                          <Paperclip className="w-3 h-3 text-slate-500" />
                          <span>{notice.attachments.length}</span>
                        </span>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          notice.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : notice.status === 'draft'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {notice.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(notice)}
                          className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit Notice"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {hasRole('admin') && (
                          <button
                            type="button"
                            onClick={() => handleDelete(notice.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Notice"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notice Form Modal Drawer */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-bold text-slate-900">
                  {editingId
                    ? language === 'bn'
                      ? 'নোটিশ সম্পাদনা'
                      : 'Edit Notice'
                    : language === 'bn'
                    ? 'নতুন নোটিশ তৈরি'
                    : 'Create New Notice'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Bilingual Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'শিরোনাম (বাংলা)' : 'Title (Bangla)'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={titleBangla}
                    onChange={(e) => setTitleBangla(e.target.value)}
                    placeholder="যেমন: বার্ষিক পরীক্ষার সময়সূচি প্রকাশ"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'শিরোনাম (ইংরেজি)' : 'Title (English)'}
                  </label>
                  <input
                    type="text"
                    value={titleEnglish}
                    onChange={(e) => setTitleEnglish(e.target.value)}
                    placeholder="e.g. Annual Examination Routine 2026"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
                  />
                </div>
              </div>

              {/* Category, Priority, Date, Status */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'অগ্রাধিকার' : 'Priority'}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                    <option value="highlight">Highlight</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'প্রকাশকাল' : 'Publish Date'}
                  </label>
                  <input
                    type="date"
                    value={publishDate}
                    onChange={(e) => setPublishDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'স্ট্যাটাস' : 'Status'}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ContentStatus)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Summaries */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'সংক্ষিপ্ত সারসংক্ষেপ (বাংলা)' : 'Summary (Bangla)'}
                  </label>
                  <textarea
                    rows={2}
                    value={summaryBangla}
                    onChange={(e) => setSummaryBangla(e.target.value)}
                    placeholder="সংক্ষিপ্ত বিবরণ যা নোটিশ কার্ডে প্রদর্শিত হবে..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'সংক্ষিপ্ত সারসংক্ষেপ (ইংরেজি)' : 'Summary (English)'}
                  </label>
                  <textarea
                    rows={2}
                    value={summaryEnglish}
                    onChange={(e) => setSummaryEnglish(e.target.value)}
                    placeholder="Short overview shown in notice preview cards..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
                  />
                </div>
              </div>

              {/* Full Content */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'বিস্তারিত নোটিশ বিবরণ (বাংলা)' : 'Notice Content (Bangla)'}
                </label>
                <textarea
                  rows={4}
                  value={contentHtmlBangla}
                  onChange={(e) => setContentHtmlBangla(e.target.value)}
                  placeholder="সম্পূর্ণ নোটিশের বিষয়বস্তু..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-emerald-600"
                />
              </div>

              {/* Document Attachments Manager */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <label className="block font-semibold text-slate-800">
                  {language === 'bn' ? 'সংযুক্ত ফাইলসমূহ (PDF / নোটিশ কপি)' : 'Attachments (PDF / Scanned Copy)'}
                </label>

                {attachments.length > 0 && (
                  <div className="space-y-1.5">
                    {attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <Paperclip className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="font-semibold text-slate-800">{att.fileName}</span>
                          <span className="text-[10px] text-slate-400 truncate max-w-xs">{att.fileUrl}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(att.id)}
                          className="text-rose-600 hover:text-rose-800 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newAttachmentName}
                    onChange={(e) => setNewAttachmentName(e.target.value)}
                    placeholder="ফাইলের নাম (যেমন: exam_routine.pdf)"
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg"
                  />
                  <input
                    type="url"
                    value={newAttachmentUrl}
                    onChange={(e) => setNewAttachmentUrl(e.target.value)}
                    placeholder="ফাইল লিংক URL (যেমন: https://...)"
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleAddAttachment}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-4 py-2 rounded-lg shrink-0 cursor-pointer"
                  >
                    + সংযুক্তি যোগ করুন
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-lg font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : t('save')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
