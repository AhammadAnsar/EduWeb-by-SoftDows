/**
 * SoftDows EduWeb - Dynamic Navigation & Menu Management CMS
 * Manage website header navigation tree, dropdowns, internal/external routes, ordering, and validation.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { useInstitution } from '@/src/context/InstitutionContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { MenuItem, MenuLinkType, DynamicPage } from '@/src/types';
import { DEFAULT_MENU_ITEMS } from '@/src/lib/services/defaultData';
import {
  Menu,
  Plus,
  Trash2,
  Save,
  CheckCircle,
  AlertCircle,
  CornerDownRight,
  X,
  ExternalLink,
  MoveUp,
  MoveDown,
  Edit2,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Link as LinkIcon,
  Layers,
  HelpCircle,
  AlertTriangle,
  FolderTree,
} from 'lucide-react';

interface MenuFormState {
  id?: string;
  parentId: string | null; // null for top-level, or parent item ID
  titleBangla: string;
  titleEnglish: string;
  linkType: MenuLinkType;
  url: string;
  target: '_self' | '_blank';
  badgeBangla: string;
  badgeEnglish: string;
  isEnabled: boolean;
}

const SYSTEM_CORE_ROUTES = [
  { group: 'Core Pages', groupBn: 'মূল পাতাসমূহ', routes: [
    { titleEn: 'Home', titleBn: 'হোম পেজ', url: '/' },
    { titleEn: 'About Institution', titleBn: 'প্রতিষ্ঠান পরিচিতি', url: '/about' },
    { titleEn: 'Academic Overview', titleBn: 'একাডেমিক তথ্য', url: '/academic' },
    { titleEn: 'Administration', titleBn: 'প্রশাসন', url: '/administration' },
    { titleEn: 'Notice Board', titleBn: 'নোটিশ বোর্ড', url: '/notices' },
    { titleEn: 'Results Archive', titleBn: 'ফলাফল কর্নার', url: '/results' },
    { titleEn: 'Photo Gallery', titleBn: 'ফটোগ্যালারি', url: '/gallery' },
    { titleEn: 'Downloads & Forms', titleBn: 'ডাউনলোড ও ফরম', url: '/downloads' },
    { titleEn: 'Contact Us', titleBn: 'যোগাযোগ', url: '/contact' },
    { titleEn: 'Website Search', titleBn: 'অনুসন্ধান', url: '/search' },
  ]},
  { group: 'Academic & Administration', groupBn: 'একাডেমিক ও প্রশাসনিক', routes: [
    { titleEn: 'Teachers Directory', titleBn: 'শিক্ষকবৃন্দের তালিকা', url: '/administration/teachers' },
    { titleEn: 'Staff Directory', titleBn: 'কর্মকর্তা ও কর্মচারী', url: '/administration/staff' },
    { titleEn: 'Management Committee', titleBn: 'ব্যবস্থাপনা কমিটি', url: '/administration/committee' },
    { titleEn: 'Class Routine', titleBn: 'ক্লাস রুটিন', url: '/academic/routine' },
    { titleEn: 'Syllabus & Curriculum', titleBn: 'সিলেবাস ও পাঠ্যক্রম', url: '/academic/syllabus' },
    { titleEn: 'Academic Calendar', titleBn: 'একাডেমিক ক্যালেন্ডার', url: '/academic/calendar' },
    { titleEn: 'Holiday List', titleBn: 'ছুটির তালিকা', url: '/academic/holidays' },
    { titleEn: 'Classes & Sections', titleBn: 'শ্রেণী ও শাখাসমূহ', url: '/academic/classes' },
  ]},
];

export const MenuNavigationPage: React.FC = () => {
  const { language, t, localize } = useLanguage();
  const { user, can } = useAuth();
  const { updateMenus: updateContextMenus } = useInstitution();

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [dynamicPages, setDynamicPages] = useState<DynamicPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit / Add Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [formData, setFormData] = useState<MenuFormState>({
    parentId: null,
    titleBangla: '',
    titleEnglish: '',
    linkType: 'internal',
    url: '/',
    target: '_self',
    badgeBangla: '',
    badgeEnglish: '',
    isEnabled: true,
  });
  const [formValidationErrors, setFormValidationErrors] = useState<{ [key: string]: string }>({});

  // Reset confirmation modal
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Load menu items and dynamic CMS pages
  const loadNavigationData = async () => {
    try {
      setLoading(true);
      const [fetchedMenus, fetchedPages] = await Promise.all([
        InstitutionService.getMenus(),
        InstitutionService.getPages().catch(() => []),
      ]);
      setMenuItems(fetchedMenus || []);
      setDynamicPages(fetchedPages || []);
      setHasUnsavedChanges(false);
    } catch (e: any) {
      setErrorMessage(e.message || 'Failed to load navigation configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNavigationData();
  }, []);

  // Compute all existing URLs and titles across the tree to prevent duplicates
  const allFlattenedItems = useMemo(() => {
    const items: Array<{ item: MenuItem; parentId: string | null }> = [];
    menuItems.forEach((top) => {
      items.push({ item: top, parentId: null });
      if (top.children && top.children.length > 0) {
        top.children.forEach((child) => {
          items.push({ item: child, parentId: top.id });
        });
      }
    });
    return items;
  }, [menuItems]);

  // Find valid parent options for a given item (prevents circular parent relationships)
  const getValidParentOptions = (currentItemId: string | null): MenuItem[] => {
    if (!currentItemId) {
      return menuItems; // All top level items can be parents
    }

    // Item cannot be its own parent, and children cannot be parents of other children (strict 2-level menu)
    return menuItems.filter((m) => m.id !== currentItemId);
  };

  // Open modal for creating new item
  const openAddModal = (defaultParentId: string | null = null) => {
    setEditingItemId(null);
    setFormData({
      parentId: defaultParentId,
      titleBangla: '',
      titleEnglish: '',
      linkType: 'internal',
      url: '/',
      target: '_self',
      badgeBangla: '',
      badgeEnglish: '',
      isEnabled: true,
    });
    setFormValidationErrors({});
    setModalOpen(true);
  };

  // Open modal for editing existing item
  const openEditModal = (item: MenuItem, parentId: string | null) => {
    setEditingItemId(item.id);
    setFormData({
      id: item.id,
      parentId: parentId,
      titleBangla: item.titleBangla || '',
      titleEnglish: item.titleEnglish || '',
      linkType: item.isExternal ? 'external' : 'internal',
      url: item.url || '/',
      target: item.target || (item.isExternal ? '_blank' : '_self'),
      badgeBangla: item.badgeBangla || '',
      badgeEnglish: item.badgeEnglish || '',
      isEnabled: item.isEnabled !== false,
    });
    setFormValidationErrors({});
    setModalOpen(true);
  };

  // Validation function
  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!formData.titleBangla.trim()) {
      errors.titleBangla = language === 'bn' ? 'মেনুর বাংলা নাম আবশ্যক' : 'Bangla title is required';
    }
    if (!formData.titleEnglish.trim()) {
      errors.titleEnglish = language === 'bn' ? 'মেনুর ইংরেজি নাম আবশ্যক' : 'English title is required';
    }

    const trimmedUrl = formData.url.trim();
    if (!trimmedUrl) {
      errors.url = language === 'bn' ? 'লিঙ্ক URL আবশ্যক' : 'URL is required';
    } else if (formData.linkType === 'external') {
      if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
        errors.url = language === 'bn' ? 'এক্সটার্নাল লিঙ্ক অবশ্যই http:// অথবা https:// দিয়ে শুরু হতে হবে' : 'External link must start with http:// or https://';
      }
    } else {
      // Internal Link Validation
      if (!trimmedUrl.startsWith('/')) {
        errors.url = language === 'bn' ? 'অভ্যন্তরীণ লিঙ্ক অবশ্যই / দিয়ে শুরু হতে হবে (যেমন: /notices)' : 'Internal link must start with a leading slash / (e.g. /notices)';
      } else if (/\s/.test(trimmedUrl)) {
        errors.url = language === 'bn' ? 'URL এ কোনো ফাঁকা স্পেস থাকা যাবে না' : 'URL must not contain blank spaces';
      }
    }

    // Check for duplicate titles or URLs within the same parent level
    const targetParentId = formData.parentId;
    const sameLevelItems = targetParentId
      ? menuItems.find((m) => m.id === targetParentId)?.children || []
      : menuItems;

    const duplicateTitle = sameLevelItems.find(
      (m) =>
        m.id !== editingItemId &&
        (m.titleBangla.trim().toLowerCase() === formData.titleBangla.trim().toLowerCase() ||
          m.titleEnglish.trim().toLowerCase() === formData.titleEnglish.trim().toLowerCase())
    );

    if (duplicateTitle) {
      errors.titleBangla = language === 'bn'
        ? 'এই স্তরে একই নামের মেনু আইটেম ইতিমধ্যে বিদ্যমান'
        : 'A menu item with the same title already exists at this level';
    }

    // Check duplicate internal route at the same level
    if (formData.linkType === 'internal') {
      const duplicateUrl = sameLevelItems.find(
        (m) => m.id !== editingItemId && !m.isExternal && m.url.trim() === trimmedUrl
      );
      if (duplicateUrl) {
        errors.url = language === 'bn'
          ? 'এই স্তরে একই URL বিশিষ্ট মেনু আইটেম ইতিমধ্যে রয়েছে'
          : 'A menu item with this internal route already exists at this level';
      }
    }

    setFormValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Add/Edit Form
  const handleSaveModalItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const isExternal = formData.linkType === 'external';
    const target = isExternal ? '_blank' : formData.target;

    if (editingItemId) {
      // UPDATE EXISTING ITEM
      // Check if parent has changed
      let currentItem: MenuItem | null = null;
      let oldParentId: string | null = null;

      menuItems.forEach((top) => {
        if (top.id === editingItemId) {
          currentItem = top;
          oldParentId = null;
        } else if (top.children) {
          const found = top.children.find((c) => c.id === editingItemId);
          if (found) {
            currentItem = found;
            oldParentId = top.id;
          }
        }
      });

      if (!currentItem) return;

      const updatedItemData: MenuItem = {
        ...currentItem,
        titleBangla: formData.titleBangla.trim(),
        titleEnglish: formData.titleEnglish.trim(),
        url: formData.url.trim(),
        isExternal,
        target,
        badgeBangla: formData.badgeBangla.trim() || undefined,
        badgeEnglish: formData.badgeEnglish.trim() || undefined,
        isEnabled: formData.isEnabled,
      };

      if (oldParentId === formData.parentId) {
        // Parent stayed the same
        if (oldParentId === null) {
          // Top level
          setMenuItems((prev) =>
            prev.map((m) => (m.id === editingItemId ? { ...updatedItemData, children: m.children } : m))
          );
        } else {
          // Child
          setMenuItems((prev) =>
            prev.map((top) => {
              if (top.id === oldParentId) {
                return {
                  ...top,
                  children: top.children?.map((c) => (c.id === editingItemId ? updatedItemData : c)),
                };
              }
              return top;
            })
          );
        }
      } else {
        // Parent changed! Move item
        let cleanTree = menuItems.map((top) => {
          if (top.id === editingItemId) {
            // Was top level, remove it
            return null;
          }
          if (top.children) {
            return {
              ...top,
              children: top.children.filter((c) => c.id !== editingItemId),
            };
          }
          return top;
        }).filter(Boolean) as MenuItem[];

        if (formData.parentId === null) {
          // Promoted to top level
          const newTopItem: MenuItem = {
            ...updatedItemData,
            displayOrder: cleanTree.length + 1,
            children: (currentItem as MenuItem).children || [],
          };
          cleanTree.push(newTopItem);
        } else {
          // Moved under a new parent
          cleanTree = cleanTree.map((top) => {
            if (top.id === formData.parentId) {
              const currentChildren = top.children || [];
              return {
                ...top,
                children: [
                  ...currentChildren,
                  { ...updatedItemData, displayOrder: currentChildren.length + 1, children: undefined },
                ],
              };
            }
            return top;
          });
        }

        setMenuItems(cleanTree);
      }
    } else {
      // ADD NEW ITEM
      const newItemId = 'menu-' + Date.now().toString(36) + '-' + Math.random().toString(36).substr(2, 4);
      const newItem: MenuItem = {
        id: newItemId,
        titleBangla: formData.titleBangla.trim(),
        titleEnglish: formData.titleEnglish.trim(),
        url: formData.url.trim(),
        isExternal,
        target,
        badgeBangla: formData.badgeBangla.trim() || undefined,
        badgeEnglish: formData.badgeEnglish.trim() || undefined,
        isEnabled: formData.isEnabled,
        displayOrder: 1,
      };

      if (formData.parentId === null) {
        // Add to top level
        newItem.displayOrder = menuItems.length + 1;
        setMenuItems([...menuItems, newItem]);
      } else {
        // Add as child
        setMenuItems((prev) =>
          prev.map((top) => {
            if (top.id === formData.parentId) {
              const children = top.children || [];
              newItem.displayOrder = children.length + 1;
              return {
                ...top,
                children: [...children, newItem],
              };
            }
            return top;
          })
        );
      }
    }

    setHasUnsavedChanges(true);
    setModalOpen(false);
  };

  // Delete item
  const handleDeleteItem = (itemId: string, parentId: string | null) => {
    if (parentId === null) {
      setMenuItems((prev) => prev.filter((m) => m.id !== itemId));
    } else {
      setMenuItems((prev) =>
        prev.map((top) => {
          if (top.id === parentId) {
            return {
              ...top,
              children: top.children?.filter((c) => c.id !== itemId),
            };
          }
          return top;
        })
      );
    }
    setHasUnsavedChanges(true);
  };

  // Toggle enable/disable
  const handleToggleEnable = (itemId: string, parentId: string | null) => {
    if (parentId === null) {
      setMenuItems((prev) =>
        prev.map((m) => (m.id === itemId ? { ...m, isEnabled: !m.isEnabled } : m))
      );
    } else {
      setMenuItems((prev) =>
        prev.map((top) => {
          if (top.id === parentId) {
            return {
              ...top,
              children: top.children?.map((c) => (c.id === itemId ? { ...c, isEnabled: !c.isEnabled } : c)),
            };
          }
          return top;
        })
      );
    }
    setHasUnsavedChanges(true);
  };

  // Move item up/down
  const handleMoveOrder = (itemId: string, parentId: string | null, direction: 'up' | 'down') => {
    if (parentId === null) {
      const idx = menuItems.findIndex((m) => m.id === itemId);
      if (idx === -1) return;
      if (direction === 'up' && idx === 0) return;
      if (direction === 'down' && idx === menuItems.length - 1) return;

      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      const reordered = [...menuItems];
      const temp = reordered[idx];
      reordered[idx] = reordered[targetIdx];
      reordered[targetIdx] = temp;

      // Re-assign displayOrder numbers
      const normalized = reordered.map((item, i) => ({ ...item, displayOrder: i + 1 }));
      setMenuItems(normalized);
    } else {
      setMenuItems((prev) =>
        prev.map((top) => {
          if (top.id === parentId && top.children) {
            const children = [...top.children];
            const idx = children.findIndex((c) => c.id === itemId);
            if (idx === -1) return top;
            if (direction === 'up' && idx === 0) return top;
            if (direction === 'down' && idx === children.length - 1) return top;

            const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
            const temp = children[idx];
            children[idx] = children[targetIdx];
            children[targetIdx] = temp;

            const normalizedChildren = children.map((child, i) => ({ ...child, displayOrder: i + 1 }));
            return { ...top, children: normalizedChildren };
          }
          return top;
        })
      );
    }
    setHasUnsavedChanges(true);
  };

  // Save to Firebase / Context
  const handleSaveToFirebase = async () => {
    if (!can('navigation.update')) return;

    try {
      setIsSaving(true);
      setErrorMessage(null);

      // Clean and normalize menu items
      const normalized = menuItems.map((top, topIndex) => ({
        ...top,
        displayOrder: topIndex + 1,
        children: top.children?.map((child, childIndex) => ({
          ...child,
          displayOrder: childIndex + 1,
        })),
      }));

      // Update via context (which saves to Firestore and broadcasts to entire public website)
      await updateContextMenus(normalized);

      setSavedSuccess(true);
      setHasUnsavedChanges(false);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save navigation menus to Firebase.');
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default standard school/college navigation
  const handleResetToDefaults = () => {
    setMenuItems(DEFAULT_MENU_ITEMS);
    setHasUnsavedChanges(true);
    setShowResetConfirm(false);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <FolderTree className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                {language === 'bn' ? 'ডাইনামিক মেনু ও নেভিগেশন ম্যানেজমেন্ট' : 'Dynamic Navigation & Menu CMS'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'bn'
                  ? 'পাবলিক ওয়েবসাইটের মূল হেডার, সাব-মেনু ড্রপডাউন এবং মোবাইল নেভিগেশন নিয়ন্ত্রণ করুন।'
                  : 'Manage top-level headers, dropdown hierarchies, internal routes, and external links.'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {can('navigation.update') && (
            <>
              <button
                id="btn-reset-menu-defaults"
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer"
                title={language === 'bn' ? 'ডিফল্ট মেনু কাঠামো রিস্টোর করুন' : 'Reset to Default Structure'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{language === 'bn' ? 'ডিফল্ট কাঠামো' : 'Reset Defaults'}</span>
              </button>

              <button
                id="btn-add-top-menu"
                type="button"
                onClick={() => openAddModal(null)}
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{language === 'bn' ? 'নতুন মেনু যোগ' : 'Add Top Menu'}</span>
              </button>

              <button
                id="btn-save-navigation"
                type="button"
                onClick={handleSaveToFirebase}
                disabled={isSaving}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold px-5 py-2 rounded-xl shadow-md cursor-pointer transition-all"
              >
                <Save className="w-4 h-4" />
                <span>
                  {isSaving
                    ? language === 'bn'
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Saving to Firebase...'
                    : savedSuccess
                    ? language === 'bn'
                      ? 'সংরক্ষিত!'
                      : 'Saved!'
                    : language === 'bn'
                    ? 'সংরক্ষণ করুন'
                    : 'Save Navigation'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Unsaved changes notice */}
      {hasUnsavedChanges && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {language === 'bn'
                ? 'আপনার নেভিগেশনে অসংরক্ষিত পরিবর্তন রয়েছে। ওয়েবসাইট আপডেট করতে "সংরক্ষণ করুন" বাটনে ক্লিক করুন।'
                : 'You have unsaved navigation changes. Click "Save Navigation" to apply changes to the live website.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSaveToFirebase}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs shrink-0 cursor-pointer shadow-xs"
          >
            {language === 'bn' ? 'এখনই সেভ করুন' : 'Save Now'}
          </button>
        </div>
      )}

      {/* Success / Error notification */}
      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2.5 text-xs font-semibold animate-fadeIn">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {language === 'bn'
              ? 'নেভিগেশন মেনু কনফিগারেশন সফলভাবে ফায়ারবেসে সংরক্ষিত ও ওয়েবসাইটে আপডেট হয়েছে।'
              : 'Navigation hierarchy successfully synced to Firebase and reflected on the live public site.'}
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-2.5 text-xs font-semibold animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Hierarchy Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800">
              {language === 'bn' ? 'মেনু আইটেম ও সাব-মেনু বিন্যাস' : 'Navigation Hierarchy & Dropdowns'}
            </h2>
            <span className="text-xs bg-slate-200 text-slate-700 font-mono px-2 py-0.5 rounded-full font-bold">
              {menuItems.length} {language === 'bn' ? 'টি মূল মেনু' : 'Top Items'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> {language === 'bn' ? 'সক্রিয়' : 'Enabled'}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-slate-300" /> {language === 'bn' ? 'নিষ্ক্রিয়' : 'Disabled'}
            </span>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="p-16 text-center">
            <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-500 font-semibold">
              {language === 'bn' ? 'নেভিগেশন মেনু ডাটা লোড হচ্ছে...' : 'Loading navigation menus...'}
            </p>
          </div>
        ) : menuItems.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Menu className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800">
                {language === 'bn' ? 'কোনো মেনু আইটেম পাওয়া যায়নি' : 'No menu items configured'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {language === 'bn'
                  ? 'ওয়েবসাইটের হেডারে প্রদর্শনের জন্য নতুন মেনু যোগ করুন অথবা ডিফল্ট শিক্ষা প্রতিষ্ঠান কাঠামো রিস্টোর করুন।'
                  : 'Add navigation items to display on the public website header or restore the standard school template.'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
              >
                {language === 'bn' ? 'ডিফল্ট কাঠামো লোড করুন' : 'Load Default Structure'}
              </button>
              <button
                type="button"
                onClick={() => openAddModal(null)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                {language === 'bn' ? 'প্রথম মেনু যোগ করুন' : 'Add First Menu'}
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {menuItems.map((topItem, topIdx) => {
              const children = topItem.children || [];
              const hasChildren = children.length > 0;

              return (
                <div
                  key={topItem.id}
                  className={`p-4 transition-colors ${
                    topItem.isEnabled ? 'bg-white' : 'bg-slate-50/70 opacity-75'
                  }`}
                >
                  {/* Top Level Item Row */}
                  <div className="flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
                    {/* Left: Reorder, Badge, Info */}
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Order Controls */}
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(topItem.id, null, 'up')}
                          disabled={topIdx === 0}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer rounded hover:bg-slate-100"
                          title="Move Up"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-5 h-5 rounded bg-slate-100 text-slate-600 font-mono text-[11px] font-bold flex items-center justify-center">
                          {topIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(topItem.id, null, 'down')}
                          disabled={topIdx === menuItems.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer rounded hover:bg-slate-100"
                          title="Move Down"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Info & Labels */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-slate-900 truncate">
                            {localize(topItem.titleBangla, topItem.titleEnglish)}
                          </h3>

                          {/* Secondary Language Title */}
                          <span className="text-xs text-slate-500">
                            ({language === 'bn' ? topItem.titleEnglish : topItem.titleBangla})
                          </span>

                          {/* Badges */}
                          {topItem.badgeBangla && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded-full">
                              {localize(topItem.badgeBangla, topItem.badgeEnglish)}
                            </span>
                          )}

                          {topItem.isExternal && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded">
                              <ExternalLink className="w-2.5 h-2.5" />
                              {language === 'bn' ? 'এক্সটার্নাল' : 'External'}
                            </span>
                          )}

                          {hasChildren && (
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full">
                              {children.length} {language === 'bn' ? 'টি সাব-মেনু' : 'Sub-items'}
                            </span>
                          )}
                        </div>

                        {/* URL path preview */}
                        <div className="flex items-center gap-2 text-xs text-emerald-700 font-mono mt-0.5">
                          <span className="truncate">{topItem.url}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
                      {/* Add child button */}
                      <button
                        type="button"
                        onClick={() => openAddModal(topItem.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg transition-colors cursor-pointer"
                        title={language === 'bn' ? 'সাব-মেনু আইটেম যোগ করুন' : 'Add Submenu Item'}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">{language === 'bn' ? 'সাব-মেনু' : 'Add Child'}</span>
                      </button>

                      {/* Enable/Disable Toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleEnable(topItem.id, null)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          topItem.isEnabled
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-slate-400 hover:bg-slate-200'
                        }`}
                        title={topItem.isEnabled ? 'Disable Menu' : 'Enable Menu'}
                      >
                        {topItem.isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => openEditModal(topItem, null)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {/* Delete Button */}
                      {can('navigation.update') && (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(topItem.id, null)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Children / Submenu items tree */}
                  {hasChildren && (
                    <div className="mt-3 pl-6 sm:pl-10 space-y-1.5 border-l-2 border-slate-200 ml-4 sm:ml-5">
                      {children.map((childItem, childIdx) => (
                        <div
                          key={childItem.id}
                          className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border text-xs transition-colors ${
                            childItem.isEnabled
                              ? 'bg-slate-50 border-slate-200/80'
                              : 'bg-slate-100/50 border-slate-200 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CornerDownRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

                            {/* Submenu order */}
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleMoveOrder(childItem.id, topItem.id, 'up')}
                                disabled={childIdx === 0}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                              >
                                <MoveUp className="w-3 h-3" />
                              </button>
                              <span className="text-[10px] text-slate-400 font-mono font-bold w-4 text-center">
                                {childIdx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleMoveOrder(childItem.id, topItem.id, 'down')}
                                disabled={childIdx === children.length - 1}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                              >
                                <MoveDown className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-800 truncate">
                                  {localize(childItem.titleBangla, childItem.titleEnglish)}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  ({language === 'bn' ? childItem.titleEnglish : childItem.titleBangla})
                                </span>
                                {childItem.badgeBangla && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded-full">
                                    {localize(childItem.badgeBangla, childItem.badgeEnglish)}
                                  </span>
                                )}
                                {childItem.isExternal && (
                                  <span className="inline-flex items-center gap-0.5 text-[9px] px-1 py-0.2 bg-blue-50 text-blue-700 rounded">
                                    <ExternalLink className="w-2.5 h-2.5" />
                                    ext
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-500 font-mono truncate block">
                                {childItem.url}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Toggle enable */}
                            <button
                              type="button"
                              onClick={() => handleToggleEnable(childItem.id, topItem.id)}
                              className={`p-1 rounded cursor-pointer ${
                                childItem.isEnabled ? 'text-emerald-600 hover:bg-emerald-100' : 'text-slate-400'
                              }`}
                              title={childItem.isEnabled ? 'Disable' : 'Enable'}
                            >
                              {childItem.isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            </button>

                            {/* Edit */}
                            <button
                              type="button"
                              onClick={() => openEditModal(childItem, topItem.id)}
                              className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(childItem.id, topItem.id)}
                              className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Menu Item Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-5 text-xs animate-fadeIn my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                  <Menu className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingItemId
                    ? language === 'bn'
                      ? 'মেনু আইটেম সম্পাদনা'
                      : 'Edit Menu Item'
                    : language === 'bn'
                    ? 'নতুন মেনু আইটেম যোগ'
                    : 'Add Menu Item'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModalItem} className="space-y-4">
              {/* Hierarchy / Parent Selection */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'মেনুর স্তর / প্যারেন্ট মেনু' : 'Menu Placement (Parent)'}
                </label>
                <select
                  value={formData.parentId || ''}
                  onChange={(e) => setFormData({ ...formData, parentId: e.target.value || null })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
                >
                  <option value="">{language === 'bn' ? '👑 মূল মেনু (Top-Level Header Item)' : '👑 Top-Level Main Menu'}</option>
                  {getValidParentOptions(editingItemId).map((p) => (
                    <option key={p.id} value={p.id}>
                      ↳ {language === 'bn' ? p.titleBangla : p.titleEnglish} {language === 'bn' ? 'এর অধীনে ড্রপডাউন' : 'Dropdown Child'}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  {formData.parentId
                    ? language === 'bn'
                      ? 'নির্বাচিত মূল মেনুর নিচে ড্রপডাউন সাব-মেনু হিসেবে প্রদর্শিত হবে।'
                      : 'Will appear as a child in the parent dropdown menu.'
                    : language === 'bn'
                    ? 'ওয়েবসাইটের মূল নেভিগেশন বারে দৃশ্যমান হবে।'
                    : 'Will appear directly on the primary desktop navigation bar.'}
                </p>
              </div>

              {/* Title Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'মেনু শিরোনাম (বাংলা) *' : 'Bangla Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ভর্তি তথ্য"
                    value={formData.titleBangla}
                    onChange={(e) => setFormData({ ...formData, titleBangla: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-xl text-xs ${
                      formValidationErrors.titleBangla ? 'border-rose-400 bg-rose-50' : 'border-slate-300'
                    }`}
                  />
                  {formValidationErrors.titleBangla && (
                    <p className="text-[10px] text-rose-600 mt-1">{formValidationErrors.titleBangla}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'মেনু শিরোনাম (English) *' : 'English Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Admission"
                    value={formData.titleEnglish}
                    onChange={(e) => setFormData({ ...formData, titleEnglish: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-xl text-xs ${
                      formValidationErrors.titleEnglish ? 'border-rose-400 bg-rose-50' : 'border-slate-300'
                    }`}
                  />
                  {formValidationErrors.titleEnglish && (
                    <p className="text-[10px] text-rose-600 mt-1">{formValidationErrors.titleEnglish}</p>
                  )}
                </div>
              </div>

              {/* Link Type Selector */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'bn' ? 'লিঙ্কের ধরন' : 'Link Type'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, linkType: 'internal', target: '_self' })}
                    className={`p-2 rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      formData.linkType === 'internal'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'অভ্যন্তরীণ পাতা' : 'Internal Page'}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, linkType: 'external', target: '_blank' })}
                    className={`p-2 rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      formData.linkType === 'external'
                        ? 'border-blue-500 bg-blue-50 text-blue-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'বহিরাগত লিঙ্ক' : 'External Link'}</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Quick Route Selector Helper (For Internal Links) */}
              {formData.linkType === 'internal' && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700">
                    {language === 'bn' ? 'বিদ্যমান পাতা বা রুট নির্বাচন করুন (কুইক পিকার):' : 'Select Registered Route (Quick Picker):'}
                  </label>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        setFormData({ ...formData, url: e.target.value });
                      }
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      {language === 'bn' ? '-- সিস্টেম অথবা ডাইনামিক পেজ বাছুন --' : '-- Choose System or Dynamic CMS Page --'}
                    </option>

                    {SYSTEM_CORE_ROUTES.map((sec, sIdx) => (
                      <optgroup key={sIdx} label={language === 'bn' ? sec.groupBn : sec.group}>
                        {sec.routes.map((r, rIdx) => (
                          <option key={rIdx} value={r.url}>
                            {language === 'bn' ? r.titleBn : r.titleEn} ({r.url})
                          </option>
                        ))}
                      </optgroup>
                    ))}

                    {dynamicPages.length > 0 && (
                      <optgroup label={language === 'bn' ? 'ডাইনামিক CMS পেজ' : 'Published Dynamic CMS Pages'}>
                        {dynamicPages
                          .filter((p) => p.status === 'published' || p.isPublished !== false)
                          .map((p) => (
                            <option key={p.id} value={`/pages/${p.slug}`}>
                              📄 {language === 'bn' ? p.titleBangla : p.titleEnglish} (/pages/{p.slug})
                            </option>
                          ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              )}

              {/* URL Input */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {formData.linkType === 'external'
                    ? language === 'bn'
                      ? 'এক্সটার্নাল লিঙ্ক URL *'
                      : 'External Target URL *'
                    : language === 'bn'
                    ? 'অভ্যন্তরীণ রুট পাথ (Route Path) *'
                    : 'Internal Route Path *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    formData.linkType === 'external'
                      ? 'https://moedu.gov.bd'
                      : '/about/history or /pages/facilities'
                  }
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-xl font-mono text-xs ${
                    formValidationErrors.url ? 'border-rose-400 bg-rose-50' : 'border-slate-300'
                  }`}
                />
                {formValidationErrors.url && (
                  <p className="text-[10px] text-rose-600 mt-1">{formValidationErrors.url}</p>
                )}
              </div>

              {/* Optional Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'ব্যাজ লেবেল (বাংলা - ঐচ্ছিক)' : 'Badge Label (Bangla - Optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: নতুন, জরুরি"
                    value={formData.badgeBangla}
                    onChange={(e) => setFormData({ ...formData, badgeBangla: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'bn' ? 'ব্যাজ লেবেল (English - Optional)' : 'Badge Label (English - Optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New, Urgent"
                    value={formData.badgeEnglish}
                    onChange={(e) => setFormData({ ...formData, badgeEnglish: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Visibility Switch */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="font-bold text-slate-800 block">
                    {language === 'bn' ? 'মেনু প্রদর্শন সক্রিয় করুন' : 'Enable Menu Visibility'}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {language === 'bn'
                      ? 'নিষ্ক্রিয় থাকলে এটি ওয়েবসাইটের হেডারে লুকানো থাকবে।'
                      : 'When disabled, this item is hidden from the public navigation.'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formData.isEnabled}
                  onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-xs cursor-pointer"
                >
                  {editingItemId
                    ? language === 'bn'
                      ? 'হালনাগাদ করুন'
                      : 'Update Item'
                    : language === 'bn'
                    ? 'আইটেম যুক্ত করুন'
                    : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 text-xs animate-fadeIn">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {language === 'bn' ? 'ডিফল্ট মেনু কাঠামো রিস্টোর করবেন?' : 'Reset to Default Navigation?'}
              </h3>
              <p className="text-slate-500 mt-1 leading-relaxed">
                {language === 'bn'
                  ? 'এটি আপনার বর্তমান মেনু বিন্যাস মুছে আদর্শ শিক্ষা প্রতিষ্ঠান ভিত্তিক নেভিগেশন কাঠামো রিস্টোর করবে। আপনি কি নিশ্চিত?'
                  : 'This will reset your navigation hierarchy to the standard institutional menu structure. Are you sure?'}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold cursor-pointer"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold shadow-xs cursor-pointer"
              >
                {language === 'bn' ? 'হ্যাঁ, রিস্টোর করুন' : 'Yes, Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
