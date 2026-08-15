/**
 * SoftDows EduWeb - Dynamic Pages CMS & Block Builder
 * Full Page CRUD, Status lifecycle (Draft, Published, Archived), Unique slug enforcement,
 * SEO meta tags, Featured Image, and Comprehensive Content Block Builder.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { slugify } from '@/src/lib/utils/slugify';
import { formatLocalizedDate } from '@/src/lib/utils/formatters';
import { DynamicPage, ContentBlock, PageStatus, PageSeo } from '@/src/types';
import {
  FileText,
  Plus,
  Search,
  Edit2,
  Trash2,
  Globe,
  Save,
  X,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Layers,
  Heading,
  AlignLeft,
  Image as ImageIcon,
  LayoutTemplate,
  Quote,
  Megaphone,
  Minus,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Archive,
  Copy,
  Sparkles,
  Search as SearchIcon,
  Tag,
  Link2,
} from 'lucide-react';

export const DynamicPagesManagerPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { hasRole, user } = useAuth();

  const [pages, setPages] = useState<DynamicPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PageStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modal / Editor State
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeEditorTab, setActiveEditorTab] = useState<'content' | 'blocks' | 'media' | 'seo'>('content');

  // Basic Page State
  const [titleBangla, setTitleBangla] = useState('');
  const [titleEnglish, setTitleEnglish] = useState('');
  const [subtitleBangla, setSubtitleBangla] = useState('');
  const [subtitleEnglish, setSubtitleEnglish] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<string>('about');
  const [status, setStatus] = useState<PageStatus>('published');
  const [showInNav, setShowInNav] = useState(false);
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [contentBangla, setContentBangla] = useState('');
  const [contentEnglish, setContentEnglish] = useState('');

  // SEO State
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');

  // Content Blocks State
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [editingBlockIndex, setEditingBlockIndex] = useState<number | null>(null);
  const [blockTypeToAdd, setBlockTypeToAdd] = useState<ContentBlock['type'] | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');
  const [slugError, setSlugError] = useState('');

  const loadPages = async () => {
    try {
      setLoading(true);
      const data = await InstitutionService.getDynamicPages();
      setPages(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPages();
  }, []);

  // Slug Uniqueness Validation
  const validateSlug = (candidateSlug: string, currentId: string | null): boolean => {
    const clean = slugify(candidateSlug);
    if (!clean) {
      setSlugError(language === 'bn' ? 'স্লাগ খালি রাখা যাবে না।' : 'Slug cannot be empty.');
      return false;
    }
    const duplicate = pages.find(
      (p) => p.id !== currentId && p.slug?.trim().toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      setSlugError(
        language === 'bn'
          ? `স্লাগ "${clean}" অন্য একটি পেইজে ইতিমধ্যে ব্যবহৃত হচ্ছে!`
          : `Slug "${clean}" is already in use by another page!`
      );
      return false;
    }
    setSlugError('');
    return true;
  };

  const openCreateModal = () => {
    setEditingId(null);
    setTitleBangla('');
    setTitleEnglish('');
    setSubtitleBangla('');
    setSubtitleEnglish('');
    setSlug('');
    setCategory('custom');
    setStatus('published');
    setShowInNav(false);
    setFeaturedImageUrl('');
    setBannerImageUrl('');
    setContentBangla('');
    setContentEnglish('');
    setMetaTitle('');
    setMetaDescription('');
    setMetaKeywords('');
    setOgImageUrl('');
    setCanonicalUrl('');
    setBlocks([]);
    setEditingBlockIndex(null);
    setBlockTypeToAdd(null);
    setSlugError('');
    setActiveEditorTab('content');
    setIsEditing(true);
  };

  const openEditModal = (p: DynamicPage) => {
    setEditingId(p.id);
    setTitleBangla(p.titleBangla || '');
    setTitleEnglish(p.titleEnglish || '');
    setSubtitleBangla(p.subtitleBangla || '');
    setSubtitleEnglish(p.subtitleEnglish || '');
    setSlug(p.slug || '');
    setCategory(p.category || 'custom');
    setStatus((p.status as PageStatus) || (p.isPublished ? 'published' : 'draft'));
    setShowInNav(p.showInNav || false);
    setFeaturedImageUrl(p.featuredImageUrl || '');
    setBannerImageUrl(p.bannerImageUrl || '');
    setContentBangla(p.contentBangla || '');
    setContentEnglish(p.contentEnglish || '');

    // SEO
    setMetaTitle(p.seo?.metaTitle || '');
    setMetaDescription(p.seo?.metaDescription || '');
    setMetaKeywords(p.seo?.metaKeywords || '');
    setOgImageUrl(p.seo?.ogImageUrl || '');
    setCanonicalUrl(p.seo?.canonicalUrl || '');

    setBlocks(p.blocks || []);
    setEditingBlockIndex(null);
    setBlockTypeToAdd(null);
    setSlugError('');
    setActiveEditorTab('content');
    setIsEditing(true);
  };

  const handleTitleChange = (val: string, isBn: boolean) => {
    if (isBn) {
      setTitleBangla(val);
      if (!editingId && !slug) {
        const generated = slugify(val);
        setSlug(generated);
        validateSlug(generated, editingId);
      }
    } else {
      setTitleEnglish(val);
      if (!editingId) {
        const generated = slugify(val);
        setSlug(generated);
        validateSlug(generated, editingId);
      }
    }
  };

  const handleSlugChange = (val: string) => {
    setSlug(val);
    validateSlug(val, editingId);
  };

  // ----------------------------------------------------
  // Block Operations
  // ----------------------------------------------------

  const addNewBlock = (type: ContentBlock['type']) => {
    const newId = `block-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    let createdBlock: ContentBlock;

    switch (type) {
      case 'heading':
        createdBlock = {
          id: newId,
          type: 'heading',
          level: 2,
          textBangla: 'নতুন শিরোনাম',
          textEnglish: 'New Section Heading',
          subtitleBangla: '',
          subtitleEnglish: '',
          align: 'left',
        };
        break;
      case 'rich_text':
        createdBlock = {
          id: newId,
          type: 'rich_text',
          contentHtmlBangla: '<p>এখানে আপনার বিস্তারিত তথ্যাবলি লিখুন...</p>',
          contentHtmlEnglish: '<p>Write your detailed page content here...</p>',
        };
        break;
      case 'image':
        createdBlock = {
          id: newId,
          type: 'image',
          imageUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&auto=format&fit=crop&q=80',
          captionBangla: '',
          captionEnglish: '',
          altText: 'Page Image',
          aspectRatio: 'video',
        };
        break;
      case 'image_with_text':
        createdBlock = {
          id: newId,
          type: 'image_with_text',
          titleBangla: 'ছবির শিরোনাম',
          titleEnglish: 'Image Section Title',
          textBangla: 'এখানে ছবির বিবরণ ও প্রাসঙ্গিক লেখা লিখুন।',
          textEnglish: 'Write descriptive text accompanying the visual graphic.',
          imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80',
          imagePosition: 'left',
        };
        break;
      case 'quote':
        createdBlock = {
          id: newId,
          type: 'quote',
          quoteBangla: 'শিক্ষা মানুষকে আলোকিত ও মানবিক করে গড়ে তোলে।',
          quoteEnglish: 'Education enlightens the human soul and mind.',
          authorNameBangla: 'অধ্যক্ষ / প্রধান শিক্ষক',
          authorNameEnglish: 'Principal / Headmaster',
          authorDesignationBangla: 'প্রতিষ্ঠান প্রধান',
          authorDesignationEnglish: 'Head of Institution',
          authorPhotoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80',
        };
        break;
      case 'cta':
        createdBlock = {
          id: newId,
          type: 'cta',
          titleBangla: 'জরুরি তথ্যের জন্য যোগাযোগ করুন',
          titleEnglish: 'Contact Us for Admissions or Inquiries',
          subtitleBangla: 'আমাদের প্রতিনিধি সর্বদা আপনার সহায়তায় প্রস্তুত।',
          subtitleEnglish: 'Our admissions desk is always here to assist you.',
          buttonTextBangla: 'যোগাযোগ ফর্ম',
          buttonTextEnglish: 'Contact Us',
          buttonUrl: '/contact',
          secondaryButtonTextBangla: 'নোটিশ দেখুন',
          secondaryButtonTextEnglish: 'View Notices',
          secondaryButtonUrl: '/notices',
          bgStyle: 'emerald',
        };
        break;
      case 'divider':
        createdBlock = {
          id: newId,
          type: 'divider',
          style: 'gradient',
          spacing: 'md',
        };
        break;
      default:
        return;
    }

    setBlocks([...blocks, createdBlock]);
    setEditingBlockIndex(blocks.length);
    setBlockTypeToAdd(null);
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === blocks.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...blocks];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setBlocks(updated);
    if (editingBlockIndex === index) setEditingBlockIndex(targetIndex);
  };

  const removeBlock = (index: number) => {
    const updated = blocks.filter((_, i) => i !== index);
    setBlocks(updated);
    if (editingBlockIndex === index) setEditingBlockIndex(null);
    else if (editingBlockIndex !== null && editingBlockIndex > index) {
      setEditingBlockIndex(editingBlockIndex - 1);
    }
  };

  const updateBlockField = (index: number, fields: Partial<ContentBlock>) => {
    const updated = [...blocks];
    updated[index] = { ...updated[index], ...fields } as ContentBlock;
    setBlocks(updated);
  };

  // ----------------------------------------------------
  // Save Handler
  // ----------------------------------------------------

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBangla.trim() && !titleEnglish.trim()) {
      alert(language === 'bn' ? 'অনুগ্রহ করে পেইজের শিরোনাম প্রদান করুন।' : 'Please provide a page title.');
      return;
    }

    const finalSlug = slugify(slug || titleEnglish || titleBangla || 'page-' + Date.now());
    if (!validateSlug(finalSlug, editingId)) {
      return;
    }

    try {
      setIsSaving(true);

      const seoPayload: PageSeo = {
        metaTitle: metaTitle.trim() || `${titleEnglish || titleBangla} | ${institution.nameEnglish}`,
        metaDescription: metaDescription.trim() || subtitleEnglish || subtitleBangla,
        metaKeywords: metaKeywords.trim(),
        ogImageUrl: ogImageUrl.trim() || featuredImageUrl || bannerImageUrl,
        canonicalUrl: canonicalUrl.trim(),
      };

      const payload: DynamicPage = {
        id: editingId || `page-${finalSlug}-${Date.now().toString(36)}`,
        tenantId: institution.tenantId,
        titleBangla: titleBangla.trim() || titleEnglish.trim(),
        titleEnglish: titleEnglish.trim() || titleBangla.trim(),
        subtitleBangla: subtitleBangla.trim(),
        subtitleEnglish: subtitleEnglish.trim(),
        slug: finalSlug,
        category,
        status,
        isPublished: status === 'published',
        showInNav,
        featuredImageUrl: featuredImageUrl.trim(),
        bannerImageUrl: bannerImageUrl.trim(),
        contentBangla,
        contentEnglish,
        blocks,
        seo: seoPayload,
        createdAt: editingId
          ? pages.find((p) => p.id === editingId)?.createdAt || new Date().toISOString()
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        updatedBy: user?.email || 'admin',
      };

      await InstitutionService.saveDynamicPage(payload, user?.uid || 'admin');
      await loadPages();
      setSaveSuccessMessage(
        language === 'bn'
          ? 'পেইজটি সফলভাবে সংরক্ষিত হয়েছে!'
          : 'Page saved successfully!'
      );
      setTimeout(() => {
        setSaveSuccessMessage('');
        setIsEditing(false);
      }, 1000);
    } finally {
      setIsSaving(false);
    }
  };

  // Filtered List
  const filteredPages = useMemo(() => {
    return pages.filter((p) => {
      const matchesSearch =
        searchQuery === '' ||
        p.titleBangla?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.titleEnglish?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.slug?.toLowerCase().includes(searchQuery.toLowerCase());

      const pageStatus = (p.status as PageStatus) || (p.isPublished ? 'published' : 'draft');
      const matchesStatus = statusFilter === 'all' || pageStatus === statusFilter;

      const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCat;
    });
  }, [pages, searchQuery, statusFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <FileText className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'ডাইনামিক পেইজ ও সিএমএস ম্যানেজার' : 'Dynamic Page CMS & Block Builder'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'ওয়েবসাইটের সকল কাস্টম ও সিস্টেম পেইজ তৈরি, ড্রাফট/পাবলিশ ও কনটেন্ট ব্লক ব্যবস্থাপনা করুন।'
              : 'Create and manage modular pages with unique slugs, rich content blocks, SEO metadata, and draft lifecycles.'}
          </p>
        </div>

        {hasRole('editor') && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন পেইজ তৈরি করুন' : 'Create New Page'}</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'bn' ? 'পেইজের নাম বা স্লাগ খুঁজুন...' : 'Search pages or slugs...'
            }
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-emerald-600"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto">
          <div className="flex p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {st === 'all'
                  ? language === 'bn'
                    ? 'সকল'
                    : 'All'
                  : st === 'published'
                  ? language === 'bn'
                    ? 'প্রকাশিত'
                    : 'Published'
                  : st === 'draft'
                  ? language === 'bn'
                    ? 'খসড়া'
                    : 'Draft'
                  : language === 'bn'
                  ? 'আর্কাইভ'
                  : 'Archived'}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 font-semibold focus:outline-emerald-600"
          >
            <option value="all">{language === 'bn' ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
            <option value="about">About</option>
            <option value="academic">Academic</option>
            <option value="administration">Administration</option>
            <option value="campus">Campus</option>
            <option value="custom">Custom</option>
          </select>
        </div>
      </div>

      {/* Pages Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 font-semibold">
            {language === 'bn' ? 'পেইজ তালিকা লোড হচ্ছে...' : 'Loading pages...'}
          </p>
        </div>
      ) : filteredPages.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">
            {language === 'bn' ? 'কোনো পেইজ পাওয়া যায়নি' : 'No pages found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {language === 'bn'
              ? 'আপনার অনুসন্ধান অনুযায়ী কোনো পেইজ পাওয়া যায়নি।'
              : 'Try changing your search terms or filters.'}
          </p>
          {hasRole('editor') && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'bn' ? 'নতুন পেইজ তৈরি করুন' : 'Create New Page'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">পেইজের শিরোনাম ও ক্যাটাগরি</th>
                  <th className="py-3 px-4">URL Slug</th>
                  <th className="py-3 px-4">স্ট্যাটাস</th>
                  <th className="py-3 px-4">ব্লক সংখ্যা</th>
                  <th className="py-3 px-4">সর্বশেষ আপডেট</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPages.map((p) => {
                  const pStatus = (p.status as PageStatus) || (p.isPublished ? 'published' : 'draft');
                  const blockCount = p.blocks?.length || 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-900 text-sm">
                            {localize(p.titleBangla, p.titleEnglish)}
                          </p>
                          <div className="flex items-center gap-2">
                            {p.category && (
                              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                {p.category}
                              </span>
                            )}
                            {p.isSystemCore && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                                System
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-mono text-emerald-700 font-semibold bg-emerald-50 px-2 py-1 rounded">
                          /{p.slug}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            pStatus === 'published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : pStatus === 'draft'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {pStatus === 'published' && <CheckCircle2 className="w-3 h-3" />}
                          {pStatus === 'draft' && <EyeOff className="w-3 h-3" />}
                          {pStatus === 'archived' && <Archive className="w-3 h-3" />}
                          <span>{pStatus}</span>
                        </span>
                      </td>

                      <td className="py-3 px-4 text-slate-600 font-mono">
                        <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold">
                          <Layers className="w-3 h-3 text-slate-400" />
                          <span>{blockCount} Blocks</span>
                        </span>
                      </td>

                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                        {formatLocalizedDate(p.updatedAt || p.createdAt, language)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`/${p.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded-lg inline-flex items-center gap-1 font-semibold"
                            title="View Live Page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          {hasRole('editor') && (
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer inline-flex items-center gap-1 font-semibold"
                              title="Edit Page"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>{t('edit')}</span>
                            </button>
                          )}

                          {hasRole('admin') && !p.isSystemCore && (
                            <button
                              type="button"
                              onClick={async () => {
                                if (
                                  window.confirm(
                                    language === 'bn'
                                      ? 'আপনি কি নিশ্চিতভাবে এই পেইজটি মুছে ফেলতে চান?'
                                      : 'Are you sure you want to delete this page?'
                                  )
                                ) {
                                  await InstitutionService.deleteDynamicPage(p.id, user?.uid || 'admin');
                                  await loadPages();
                                }
                              }}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer inline-flex items-center gap-1 font-semibold"
                              title="Delete Page"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Editor Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col text-xs animate-fadeIn overflow-hidden my-auto border border-slate-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-200 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {editingId
                      ? language === 'bn'
                        ? 'পেইজ সম্পাদনা ও কনটেন্ট বিল্ডার'
                        : 'Edit Dynamic Page'
                      : language === 'bn'
                      ? 'নতুন ডাইনামিক পেইজ তৈরি'
                      : 'Create New Dynamic Page'}
                  </h2>
                  <p className="text-[11px] text-slate-500 font-mono">
                    /{slug || 'new-slug'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 bg-white px-4 pt-2 gap-2 text-xs font-bold">
              {[
                { id: 'content', label: language === 'bn' ? '১. মূল তথ্য ও বিবরণ' : '1. Page Content', icon: AlignLeft },
                { id: 'blocks', label: language === 'bn' ? '২. কনটেন্ট ব্লকস' : '2. Content Blocks', icon: Layers, badge: blocks.length },
                { id: 'media', label: language === 'bn' ? '৩. ব্যানার ও মিডিয়া' : '3. Media & Header', icon: ImageIcon },
                { id: 'seo', label: language === 'bn' ? '৪. এসইও (SEO)' : '4. SEO & Meta', icon: SearchIcon },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeEditorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveEditorTab(tab.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-600 text-emerald-800'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span className="px-1.5 py-0.2 bg-slate-100 rounded-full text-[10px] text-slate-700">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {saveSuccessMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{saveSuccessMessage}</span>
                </div>
              )}

              {/* TAB 1: BASIC CONTENT & SLUG */}
              {activeEditorTab === 'content' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        পেইজ শিরোনাম (বাংলা) *
                      </label>
                      <input
                        type="text"
                        required
                        value={titleBangla}
                        onChange={(e) => handleTitleChange(e.target.value, true)}
                        placeholder="যেমন: বিজ্ঞান গবেষণাগার পরিচিতি"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        পেইজ শিরোনাম (ইংরেজি) *
                      </label>
                      <input
                        type="text"
                        required
                        value={titleEnglish}
                        onChange={(e) => handleTitleChange(e.target.value, false)}
                        placeholder="e.g. Science Laboratory Facilities"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        উপ-শিরোনাম / সাবটাইটেল (বাংলা)
                      </label>
                      <input
                        type="text"
                        value={subtitleBangla}
                        onChange={(e) => setSubtitleBangla(e.target.value)}
                        placeholder="সংক্ষিপ্ত এক লাইনের পরিচিতি"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        উপ-শিরোনাম / সাবটাইটেল (ইংরেজি)
                      </label>
                      <input
                        type="text"
                        value={subtitleEnglish}
                        onChange={(e) => setSubtitleEnglish(e.target.value)}
                        placeholder="Short one-line page summary"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Slug & Status */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                        <span>URL Slug (অনন্য স্লাগ) *</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          /{slug || 'your-slug'}
                        </span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-slate-400 font-mono">/</span>
                        <input
                          type="text"
                          required
                          value={slug}
                          onChange={(e) => handleSlugChange(e.target.value)}
                          placeholder="unique-page-slug"
                          className={`w-full pl-7 pr-3 py-2 border rounded-xl font-mono text-xs ${
                            slugError
                              ? 'border-rose-400 bg-rose-50/50'
                              : 'border-slate-300 focus:ring-2 focus:ring-emerald-500'
                          }`}
                        />
                      </div>
                      {slugError && (
                        <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{slugError}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">স্ট্যাটাস (Status)</label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as PageStatus)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="published">Published (প্রকাশিত)</option>
                        <option value="draft">Draft (খসড়া)</option>
                        <option value="archived">Archived (আর্কাইভ)</option>
                      </select>
                    </div>
                  </div>

                  {/* Direct Prose/HTML Content */}
                  <div className="pt-2 space-y-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        মূল বিস্তারিত টেক্সট / বিবরণ (বাংলা)
                      </label>
                      <textarea
                        rows={4}
                        value={contentBangla}
                        onChange={(e) => setContentBangla(e.target.value)}
                        placeholder="পেইজের সাধারণ টেক্সট বিবরণী লিখুন..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        মূল বিস্তারিত টেক্সট / বিবরণ (ইংরেজি)
                      </label>
                      <textarea
                        rows={3}
                        value={contentEnglish}
                        onChange={(e) => setContentEnglish(e.target.value)}
                        placeholder="Write standard body paragraph in English..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CONTENT BLOCKS BUILDER */}
              {activeEditorTab === 'blocks' && (
                <div className="space-y-6">
                  {/* Top block action bar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {language === 'bn' ? 'ডাইনামিক কনটেন্ট ব্লকস' : 'Dynamic Content Blocks'}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {language === 'bn'
                          ? 'শিরোনাম, সমৃদ্ধ টেক্সট, ছবি, কোট, সিটিএ বা ডিভাইডার যোগ করুন ও সাজান।'
                          : 'Assemble your page layout sequentially with modular building blocks.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            addNewBlock(e.target.value as any);
                            e.target.value = '';
                          }
                        }}
                        className="text-xs bg-emerald-600 text-white font-bold px-3 py-2 rounded-xl cursor-pointer hover:bg-emerald-500 shadow-xs"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          + {language === 'bn' ? 'নতুন ব্লক যোগ করুন' : 'Add Content Block'}
                        </option>
                        <option value="heading">Heading (শিরোনাম)</option>
                        <option value="rich_text">Rich Text (সমৃদ্ধ টেক্সট)</option>
                        <option value="image">Image (ছবি)</option>
                        <option value="image_with_text">Image + Text (ছবি ও লেখা)</option>
                        <option value="quote">Quote (উদ্ধৃতি / বাণী)</option>
                        <option value="cta">CTA Call-to-Action (অ্যাকশন বোতাম)</option>
                        <option value="divider">Divider (বিভাজক লাইন)</option>
                      </select>
                    </div>
                  </div>

                  {/* Block List */}
                  {blocks.length === 0 ? (
                    <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-3">
                      <Layers className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-slate-500 font-medium">
                        {language === 'bn'
                          ? 'এখনো কোনো কনটেন্ট ব্লক যোগ করা হয়নি।'
                          : 'No content blocks added yet. Click "+ Add Content Block" above to begin.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {blocks.map((block, idx) => {
                        const isExpanded = editingBlockIndex === idx;

                        return (
                          <div
                            key={block.id}
                            className={`rounded-xl border transition-all ${
                              isExpanded
                                ? 'border-emerald-500 bg-white shadow-sm ring-1 ring-emerald-500'
                                : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                            }`}
                          >
                            {/* Block Header */}
                            <div className="flex items-center justify-between p-3.5 select-none">
                              <div
                                className="flex items-center gap-2.5 cursor-pointer flex-1"
                                onClick={() => setEditingBlockIndex(isExpanded ? null : idx)}
                              >
                                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-mono text-[10px] font-bold flex items-center justify-center">
                                  {idx + 1}
                                </span>
                                <span className="font-bold text-slate-800 uppercase text-[11px] tracking-wider bg-slate-200/70 px-2 py-0.5 rounded">
                                  {block.type.replace(/_/g, ' ')}
                                </span>

                                <span className="text-slate-500 truncate max-w-xs sm:max-w-md">
                                  {block.type === 'heading' && (block.textBangla || block.textEnglish)}
                                  {block.type === 'rich_text' && '(Rich Text Content)'}
                                  {block.type === 'image' && (block.captionEnglish || block.imageUrl)}
                                  {block.type === 'image_with_text' && (block.titleEnglish || block.titleBangla)}
                                  {block.type === 'quote' && (block.authorNameEnglish || block.quoteEnglish)}
                                  {block.type === 'cta' && (block.titleEnglish || block.buttonTextEnglish)}
                                  {block.type === 'divider' && `Divider (${block.style || 'solid'})`}
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => moveBlock(idx, 'up')}
                                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                                  title="Move Up"
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === blocks.length - 1}
                                  onClick={() => moveBlock(idx, 'down')}
                                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                                  title="Move Down"
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeBlock(idx)}
                                  className="p-1 text-rose-400 hover:text-rose-600 rounded"
                                  title="Delete Block"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Block Form Fields (Expanded) */}
                            {isExpanded && (
                              <div className="p-4 border-t border-slate-200 bg-white rounded-b-xl space-y-4 text-xs animate-fadeIn">
                                {/* Heading Block Form */}
                                {block.type === 'heading' && (
                                  <div className="space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div className="sm:col-span-2">
                                        <label className="block font-bold text-slate-700 mb-1">শিরোনাম (বাংলা)</label>
                                        <input
                                          type="text"
                                          value={block.textBangla}
                                          onChange={(e) => updateBlockField(idx, { textBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-bold text-slate-700 mb-1">Heading Level</label>
                                        <select
                                          value={block.level || 2}
                                          onChange={(e) => updateBlockField(idx, { level: Number(e.target.value) } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        >
                                          <option value={1}>H1 - Large Display</option>
                                          <option value={2}>H2 - Major Section</option>
                                          <option value={3}>H3 - Sub-heading</option>
                                          <option value={4}>H4 - Small Heading</option>
                                        </select>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Heading (English)</label>
                                        <input
                                          type="text"
                                          value={block.textEnglish}
                                          onChange={(e) => updateBlockField(idx, { textEnglish: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Alignment</label>
                                        <select
                                          value={block.align || 'left'}
                                          onChange={(e) => updateBlockField(idx, { align: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        >
                                          <option value="left">Left Aligned</option>
                                          <option value="center">Center Aligned</option>
                                          <option value="right">Right Aligned</option>
                                        </select>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* Rich Text Block Form */}
                                {block.type === 'rich_text' && (
                                  <div className="space-y-3">
                                    <div>
                                      <label className="block font-bold text-slate-700 mb-1">কনটেন্ট HTML / টেক্সট (বাংলা)</label>
                                      <textarea
                                        rows={4}
                                        value={block.contentHtmlBangla}
                                        onChange={(e) => updateBlockField(idx, { contentHtmlBangla: e.target.value } as any)}
                                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono text-xs"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-bold text-slate-700 mb-1">Content HTML / Text (English)</label>
                                      <textarea
                                        rows={4}
                                        value={block.contentHtmlEnglish}
                                        onChange={(e) => updateBlockField(idx, { contentHtmlEnglish: e.target.value } as any)}
                                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono text-xs"
                                      />
                                    </div>
                                  </div>
                                )}

                                {/* Image Block Form */}
                                {block.type === 'image' && (
                                  <div className="space-y-3">
                                    <div>
                                      <label className="block font-bold text-slate-700 mb-1">Image URL</label>
                                      <input
                                        type="url"
                                        value={block.imageUrl}
                                        onChange={(e) => updateBlockField(idx, { imageUrl: e.target.value } as any)}
                                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                                      />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">ক্যাপশন (বাংলা)</label>
                                        <input
                                          type="text"
                                          value={block.captionBangla || ''}
                                          onChange={(e) => updateBlockField(idx, { captionBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Caption (English)</label>
                                        <input
                                          type="text"
                                          value={block.captionEnglish || ''}
                                          onChange={(e) => updateBlockField(idx, { captionEnglish: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                    </div>
                                    {block.imageUrl && (
                                      <div className="h-28 rounded-lg overflow-hidden border border-slate-200 w-48 bg-slate-100">
                                        <img src={block.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Image + Text Block Form */}
                                {(block.type === 'image_with_text' || block.type === 'image_text') && (
                                  <div className="space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div className="sm:col-span-2">
                                        <label className="block font-bold text-slate-700 mb-1">Image URL</label>
                                        <input
                                          type="url"
                                          value={block.imageUrl}
                                          onChange={(e) => updateBlockField(idx, { imageUrl: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-bold text-slate-700 mb-1">Image Position</label>
                                        <select
                                          value={block.imagePosition || 'left'}
                                          onChange={(e) => updateBlockField(idx, { imagePosition: e.target.value as any } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-semibold"
                                        >
                                          <option value="left">Left (ছবি বামে)</option>
                                          <option value="right">Right (ছবি ডানে)</option>
                                        </select>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">শিরোনাম (বাংলা)</label>
                                        <input
                                          type="text"
                                          value={block.titleBangla || ''}
                                          onChange={(e) => updateBlockField(idx, { titleBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Title (English)</label>
                                        <input
                                          type="text"
                                          value={block.titleEnglish || ''}
                                          onChange={(e) => updateBlockField(idx, { titleEnglish: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">বিবরণ টেক্সট (বাংলা)</label>
                                        <textarea
                                          rows={3}
                                          value={block.textBangla}
                                          onChange={(e) => updateBlockField(idx, { textBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Description (English)</label>
                                        <textarea
                                          rows={3}
                                          value={block.textEnglish}
                                          onChange={(e) => updateBlockField(idx, { textEnglish: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* Quote Block Form */}
                                {(block.type === 'quote' || block.type === 'quote_message') && (
                                  <div className="space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block font-bold text-slate-700 mb-1">উদ্ধৃতি / বাণী (বাংলা)</label>
                                        <textarea
                                          rows={3}
                                          value={block.quoteBangla}
                                          onChange={(e) => updateBlockField(idx, { quoteBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-bold text-slate-700 mb-1">Quote Text (English)</label>
                                        <textarea
                                          rows={3}
                                          value={block.quoteEnglish}
                                          onChange={(e) => updateBlockField(idx, { quoteEnglish: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">বক্তার নাম</label>
                                        <input
                                          type="text"
                                          value={block.authorNameBangla || ''}
                                          onChange={(e) => updateBlockField(idx, { authorNameBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">পদবী / পরিচয়</label>
                                        <input
                                          type="text"
                                          value={block.authorDesignationBangla || ''}
                                          onChange={(e) => updateBlockField(idx, { authorDesignationBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">বক্তার ছবি URL</label>
                                        <input
                                          type="url"
                                          value={block.authorPhotoUrl || ''}
                                          onChange={(e) => updateBlockField(idx, { authorPhotoUrl: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* CTA Block Form */}
                                {block.type === 'cta' && (
                                  <div className="space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block font-bold text-slate-700 mb-1">শিরোনাম (বাংলা)</label>
                                        <input
                                          type="text"
                                          value={block.titleBangla}
                                          onChange={(e) => updateBlockField(idx, { titleBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-bold text-slate-700 mb-1">Title (English)</label>
                                        <input
                                          type="text"
                                          value={block.titleEnglish}
                                          onChange={(e) => updateBlockField(idx, { titleEnglish: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Button Text (BN)</label>
                                        <input
                                          type="text"
                                          value={block.buttonTextBangla}
                                          onChange={(e) => updateBlockField(idx, { buttonTextBangla: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Button Text (EN)</label>
                                        <input
                                          type="text"
                                          value={block.buttonTextEnglish}
                                          onChange={(e) => updateBlockField(idx, { buttonTextEnglish: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                                        />
                                      </div>
                                      <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Button URL</label>
                                        <input
                                          type="text"
                                          value={block.buttonUrl}
                                          onChange={(e) => updateBlockField(idx, { buttonUrl: e.target.value } as any)}
                                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* Divider Block Form */}
                                {block.type === 'divider' && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block font-bold text-slate-700 mb-1">Divider Style</label>
                                      <select
                                        value={block.style || 'solid'}
                                        onChange={(e) => updateBlockField(idx, { style: e.target.value as any } as any)}
                                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-semibold"
                                      >
                                        <option value="solid">Solid Line</option>
                                        <option value="gradient">Emerald Gradient</option>
                                        <option value="dots">Triple Dots</option>
                                        <option value="dashed">Dashed Line</option>
                                        <option value="blank">Blank Spacing</option>
                                      </select>
                                    </div>
                                    <div>
                                      <label className="block font-bold text-slate-700 mb-1">Spacing Size</label>
                                      <select
                                        value={block.spacing || 'md'}
                                        onChange={(e) => updateBlockField(idx, { spacing: e.target.value as any } as any)}
                                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-semibold"
                                      >
                                        <option value="sm">Small Spacing</option>
                                        <option value="md">Medium Spacing</option>
                                        <option value="lg">Large Spacing</option>
                                      </select>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: MEDIA & CATEGORY */}
              {activeEditorTab === 'media' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        ক্যাটাগরি (Category)
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold"
                      >
                        <option value="about">About (পরিচিতি)</option>
                        <option value="academic">Academic (একাডেমিক)</option>
                        <option value="administration">Administration (প্রশাসন)</option>
                        <option value="campus">Campus (ক্যাম্পাস ও ল্যাব)</option>
                        <option value="custom">Custom (সাধারণ কাস্টম পেইজ)</option>
                      </select>
                    </div>

                    <div className="flex items-center pt-6">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={showInNav}
                          onChange={(e) => setShowInNav(e.target.checked)}
                          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="font-semibold text-slate-700">
                          {language === 'bn'
                            ? 'মূল নেভিগেশন মেন্যুতে অন্তর্ভুক্ত করুন'
                            : 'Include in Main Navigation Bar'}
                        </span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      ফিচার্ড ইমেজ / কভার ছবি URL
                    </label>
                    <input
                      type="url"
                      value={featuredImageUrl}
                      onChange={(e) => setFeaturedImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                    />
                    {featuredImageUrl && (
                      <div className="mt-2 h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-w-sm">
                        <img src={featuredImageUrl} alt="Featured" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      টপ ব্যানার ব্যাকগ্রাউন্ড ইমেজ URL
                    </label>
                    <input
                      type="url"
                      value={bannerImageUrl}
                      onChange={(e) => setBannerImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {/* TAB 4: SEO & METADATA */}
              {activeEditorTab === 'seo' && (
                <div className="space-y-4">
                  {/* Google SERP Preview */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Search Engine SERP Preview
                    </p>
                    <p className="text-blue-700 text-sm font-semibold hover:underline cursor-pointer truncate">
                      {metaTitle || `${titleEnglish || titleBangla || 'Page Title'} | ${institution.nameEnglish}`}
                    </p>
                    <p className="text-emerald-700 text-[11px] font-mono">
                      https://sample-edu.gov.bd/{slug || 'page-slug'}
                    </p>
                    <p className="text-slate-600 text-xs line-clamp-2">
                      {metaDescription || subtitleEnglish || subtitleBangla || 'Sample description for search engines.'}
                    </p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Meta Title (এসইও শিরোনাম)</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {metaTitle.length}/60 chars
                      </span>
                    </label>
                    <input
                      type="text"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      placeholder="Page Title | Institution Name"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Meta Description (এসইও বিবরণ)</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {metaDescription.length}/160 chars
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      placeholder="Concise summary for search engines and social shares..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Meta Keywords (কমা দিয়ে লিখুন)
                      </label>
                      <input
                        type="text"
                        value={metaKeywords}
                        onChange={(e) => setMetaKeywords(e.target.value)}
                        placeholder="school, college, lab, syllabus, dhaka"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Social Share / OG Image URL
                      </label>
                      <input
                        type="url"
                        value={ogImageUrl}
                        onChange={(e) => setOgImageUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Actions Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-all cursor-pointer"
                >
                  {t('cancel')}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={isSaving || !!slugError}
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? 'Saving...' : t('save')}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
