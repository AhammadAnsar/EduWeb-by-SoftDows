import React, { useState, useEffect, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { CMS_SAVE_EVENT, CmsSaveEventDetail } from '../../utils/cmsSaveBridge';
import {
  HeaderFooterConfig,
  MenuItemConfig,
  MenuFolder,
  FooterBadgeItem,
  FooterGovLinkItem,
  FooterQuickLinkItem,
  CustomTopMenuItem,
  CustomFooterMenuItem,
  HeroBannerSlideItem,
  HeroBannerFitMode,
  HeroBannerTransitionStyle,
  HeroBannerTextPosition
} from '../../types/school';
import { defaultMenuItems, defaultSchoolData } from '../../data/defaultSchoolData';
import {
  Save,
  Check,
  PanelTop,
  Globe,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  RotateCcw,
  FolderTree,
  FolderPlus,
  Folder,
  Edit3,
  Layers,
  Image as ImageIcon,
  ExternalLink,
  ShieldCheck,
  Link2,
  Monitor,
  Smartphone
} from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { HeroBannerSlideStage } from '../public/HeroBannerEffects';
import { ACTION_FOCUS_EVENT, ActionFocusEventDetail } from '../../utils/actionPlanEngine';

export const HeaderFooterManager: React.FC = () => {
  const { data, updateHeaderFooter, updateProfile, updateMenuItems, setActiveAdminTab } = useSchool();

  // Primary Tab: 'header' | 'menu' | 'footer'
  const [activeMainTab, setActiveMainTab] = useState<'header' | 'menu' | 'footer'>('header');

  // Menu Management Sub-Tab: 'main_menu' | 'top_menu' | 'footer_menu'
  const [menuSubTab, setMenuSubTab] = useState<'main_menu' | 'top_menu' | 'footer_menu'>('main_menu');

  // Form State
  const [hfForm, setHfForm] = useState<HeaderFooterConfig>(data.headerFooter);
  const [menuItems, setMenuItems] = useState<MenuItemConfig[]>(
    data.menuItems && data.menuItems.length > 0 ? data.menuItems : defaultMenuItems
  );

  // Visual Identity Assets (Logo, Favicon, Hero Banner)
  const [logoUrl, setLogoUrl] = useState(data.profile.logoUrl);
  const [faviconUrl, setFaviconUrl] = useState(data.profile.faviconUrl);
  const [heroBannerUrl, setHeroBannerUrl] = useState(data.profile.heroBannerUrl);
  const [showHeroBanner, setShowHeroBanner] = useState<boolean>(
    data.profile.showHeroBanner !== false
  );
  const [heroBannerFitMode, setHeroBannerFitMode] = useState<HeroBannerFitMode>(
    data.profile.heroBannerFitMode || 'smart_contain'
  );
  const [heroBannerTransition, setHeroBannerTransition] = useState<HeroBannerTransitionStyle>(
    !data.profile.heroBannerTransition || data.profile.heroBannerTransition === 'cinematic_fade'
      ? 'random'
      : data.profile.heroBannerTransition
  );
  const [heroBannerTextPosition, setHeroBannerTextPosition] = useState<HeroBannerTextPosition>(
    data.profile.heroBannerTextPosition || 'top'
  );
  const [heroBannerIntervalMs, setHeroBannerIntervalMs] = useState<number>(
    data.profile.heroBannerIntervalMs || 4200
  );
  const [heroBannerSlides, setHeroBannerSlides] = useState<HeroBannerSlideItem[]>(() => {
    const existing =
      Array.isArray(data.profile.heroBannerSlides) && data.profile.heroBannerSlides.length > 0
        ? data.profile.heroBannerSlides
        : defaultSchoolData.profile.heroBannerSlides || [];
    const fiveSlots: HeroBannerSlideItem[] = [];
    for (let i = 0; i < 5; i++) {
      const defSlide = defaultSchoolData.profile.heroBannerSlides?.[i];
      fiveSlots.push(
        existing[i] || {
          id: `hb-${i + 1}`,
          imageUrl: i === 0 ? data.profile.heroBannerUrl || '' : '',
          titleBn: defSlide?.titleBn || '',
          titleEn: defSlide?.titleEn || '',
          subtitleBn: defSlide?.subtitleBn || '',
          subtitleEn: defSlide?.subtitleEn || '',
          textPosition: 'inherit'
        }
      );
    }
    return fiveSlots;
  });
  const [activeHeroSlot, setActiveHeroSlot] = useState<number>(0);

  const skipNextExternalSyncRef = useRef(false);
  const isFirstLiveSyncRef = useRef(true);

  // Sync local state if global data changes externally (e.g., reset or JSON import)
  useEffect(() => {
    if (skipNextExternalSyncRef.current) {
      skipNextExternalSyncRef.current = false;
      return;
    }
    isFirstLiveSyncRef.current = true;
    setHfForm(data.headerFooter);
    setLogoUrl(data.profile.logoUrl);
    setFaviconUrl(data.profile.faviconUrl);
    setHeroBannerUrl(data.profile.heroBannerUrl);
    setShowHeroBanner(data.profile.showHeroBanner !== false);
    setHeroBannerFitMode(data.profile.heroBannerFitMode || 'smart_contain');
    setHeroBannerTransition(
      !data.profile.heroBannerTransition ||
        data.profile.heroBannerTransition === 'cinematic_fade' ||
        data.profile.heroBannerTransition === 'silk_glide' ||
        data.profile.heroBannerTransition === 'soft_reveal'
        ? 'random'
        : data.profile.heroBannerTransition
    );
    setHeroBannerTextPosition(data.profile.heroBannerTextPosition || 'top');
    setHeroBannerIntervalMs(data.profile.heroBannerIntervalMs || 4200);
  }, [
    data.headerFooter,
    data.profile.logoUrl,
    data.profile.faviconUrl,
    data.profile.heroBannerUrl,
    data.profile.showHeroBanner,
    data.profile.heroBannerFitMode,
    data.profile.heroBannerTransition,
    data.profile.heroBannerTextPosition,
    data.profile.heroBannerIntervalMs
  ]);

  useEffect(() => {
    const handleFocus = (e: Event) => {
      const detail = (e as CustomEvent<ActionFocusEventDetail>).detail;
      if (detail?.moduleId === 'header_footer' && detail.subTab === 'header') {
        setActiveMainTab('header');
      }
    };
    window.addEventListener(ACTION_FOCUS_EVENT, handleFocus);
    return () => window.removeEventListener(ACTION_FOCUS_EVENT, handleFocus);
  }, []);

  // Custom Folders State
  const defaultFolders: MenuFolder[] = [
    { id: 'folder-about', labelBn: 'প্রতিষ্ঠান পরিচিতি', labelEn: 'About Us', iconName: 'Landmark', order: 1 },
    { id: 'folder-academic', labelBn: 'একাডেমিক ও ভর্তি', labelEn: 'Academics & Admission', iconName: 'BookOpen', order: 2 },
    { id: 'folder-students', labelBn: 'শিক্ষার্থী কর্নার', labelEn: 'Student Corner', iconName: 'Users', order: 3 },
    { id: 'folder-more', labelBn: 'অন্যান্য তথ্য', labelEn: 'More Information', iconName: 'Building2', order: 4 }
  ];
  const [customFolders, setCustomFolders] = useState<MenuFolder[]>(
    hfForm.customMenuFolders && hfForm.customMenuFolders.length > 0
      ? hfForm.customMenuFolders
      : defaultFolders
  );

  // Modal / Inline Form for Adding / Editing Folder
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [folderLabelBn, setFolderLabelBn] = useState('');
  const [folderLabelEn, setFolderLabelEn] = useState('');
  const [folderIcon, setFolderIcon] = useState('Landmark');
  const [isAddingFolder, setIsAddingFolder] = useState(false);

  const [saved, setSaved] = useState(false);
  const [folderError, setFolderError] = useState('');
  const [confirmResetMenu, setConfirmResetMenu] = useState(false);
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState<string | null>(null);

  // Top Menu Items
  const [topMenuItems, setTopMenuItems] = useState<CustomTopMenuItem[]>(
    hfForm.topMenuItems && hfForm.topMenuItems.length > 0
      ? hfForm.topMenuItems
      : [
          { id: 'top-hotlines', labelBn: 'জরুরি সেবা', url: '/contact/', iconName: 'Phone', visible: true, order: 1 },
          { id: 'top-batayon', labelBn: 'শিক্ষক বাতায়ন', url: 'https://teachers.gov.bd', iconName: 'Globe', visible: true, order: 2 },
          { id: 'top-admission', labelBn: 'ভর্তি তথ্য', url: '/admission/', iconName: 'ClipboardEdit', visible: true, order: 3 }
        ]
  );

  // Top Bar Menu Active/Disabled Toggle State
  const [showTopMenu, setShowTopMenu] = useState<boolean>(hfForm.showTopMenu !== false);

  // Footer Menu Items
  const [footerMenuItems, setFooterMenuItems] = useState<CustomFooterMenuItem[]>(
    hfForm.footerMenuItems && hfForm.footerMenuItems.length > 0
      ? hfForm.footerMenuItems
      : [
          { id: 'foot-home', labelBn: 'প্রচ্ছদ', url: '/', visible: true, order: 1 },
          { id: 'foot-about', labelBn: 'পরিচিতি ও ইতিহাস', url: '/about/', visible: true, order: 2 },
          { id: 'foot-notices', labelBn: 'নোটিশ বোর্ড', url: '/notices/', visible: true, order: 3 },
          { id: 'foot-teachers', labelBn: 'শিক্ষক ও কর্মচারী', url: '/teachers/', visible: true, order: 4 },
          { id: 'foot-contact', labelBn: 'যোগাযোগ', url: '/contact/', visible: true, order: 5 }
        ]
  );

  // Footer Badges (Dynamically mapped to profile EIIN, School Code, and Est Date)
  const [footerBadges, setFooterBadges] = useState<FooterBadgeItem[]>(
    hfForm.footerBadges && hfForm.footerBadges.length > 0
      ? hfForm.footerBadges
      : [
          { id: 'badge-eiin', labelBn: 'ইআইআইএন', valueBn: data.profile.eiin || '১০৫৮৭৬' },
          { id: 'badge-code', labelBn: 'বিদ্যালয় কোড', valueBn: data.profile.schoolCode || '৩৫৮৩' },
          { id: 'badge-est', labelBn: 'স্থাপিত', valueBn: data.profile.estDate || '১৯৯৩' }
        ]
  );

  // Footer Gov Links
  const [footerGovLinks, setFooterGovLinks] = useState<FooterGovLinkItem[]>(
    hfForm.footerGovLinks && hfForm.footerGovLinks.length > 0
      ? hfForm.footerGovLinks
      : [
          { id: 'gov-1', titleBn: 'শিক্ষা মন্ত্রণালয়', url: 'https://moedu.gov.bd/' },
          { id: 'gov-2', titleBn: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', url: 'https://dshe.gov.bd/' },
          { id: 'gov-3', titleBn: 'বাংলাদেশ শিক্ষাতথ্য ও পরিসংখ্যান ব্যুরো (ব্যানবেইস)', url: 'https://banbeis.gov.bd/' },
          { id: 'gov-4', titleBn: 'কুমিল্লা শিক্ষা বোর্ড', url: 'https://comillaboard.portal.gov.bd/' },
          { id: 'gov-5', titleBn: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (এনসিটিবি)', url: 'https://nctb.gov.bd/' },
          { id: 'gov-6', titleBn: 'শিক্ষক বাতায়ন', url: 'https://www.teachers.gov.bd/' }
        ]
  );

  // Footer Quick Links
  const [footerQuickLinks, setFooterQuickLinks] = useState<FooterQuickLinkItem[]>(
    hfForm.footerQuickLinks && hfForm.footerQuickLinks.length > 0
      ? hfForm.footerQuickLinks
      : [
          { id: 'ql-1', titleBn: 'প্রচ্ছদ', route: '/' },
          { id: 'ql-2', titleBn: 'প্রতিষ্ঠান পরিচিতি', route: '/about/' },
          { id: 'ql-3', titleBn: 'নোটিশ বোর্ড', route: '/notices/' },
          { id: 'ql-4', titleBn: 'শিক্ষক ও কর্মচারী', route: '/teachers/' },
          { id: 'ql-5', titleBn: 'পরিচালনা পর্ষদ', route: '/committee/' },
          { id: 'ql-6', titleBn: 'শিক্ষার্থী পরিসংখ্যান', route: '/students/' },
          { id: 'ql-7', titleBn: 'ভৌত অবকাঠামো', route: '/facilities/' },
          { id: 'ql-8', titleBn: 'ফটো গ্যালারি', route: '/gallery/' },
          { id: 'ql-9', titleBn: 'সিটিজেন চার্টার', route: '/charter/' },
          { id: 'ql-10', titleBn: 'একাডেমিক ও ফলাফল', route: '/academics/' },
          { id: 'ql-11', titleBn: 'ভর্তি তথ্য', route: '/admission/' },
          { id: 'ql-12', titleBn: 'যোগাযোগ', route: '/contact/' }
        ]
  );

  // Save Everything Handler
  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const updatedHf: HeaderFooterConfig = {
      ...hfForm,
      showTopMenu,
      customMenuFolders: customFolders,
      topMenuItems,
      footerMenuItems,
      footerBadges,
      footerGovLinks,
      footerQuickLinks
    };

    skipNextExternalSyncRef.current = true;
    updateHeaderFooter(updatedHf);
    updateMenuItems(menuItems);
    const primaryHeroImg =
      heroBannerSlides.find((s) => s.imageUrl && s.imageUrl.trim() !== '')?.imageUrl ||
      heroBannerUrl;

    updateProfile({
      logoUrl,
      faviconUrl,
      heroBannerUrl: primaryHeroImg,
      showHeroBanner,
      heroBannerFitMode,
      heroBannerTransition,
      heroBannerTextPosition,
      heroBannerIntervalMs,
      heroBannerSlides
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  // Real-time debounced live-preview sync so Header/Menu/Footer edits appear immediately
  useEffect(() => {
    if (isFirstLiveSyncRef.current) {
      isFirstLiveSyncRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      skipNextExternalSyncRef.current = true;
      updateHeaderFooter({
        ...hfForm,
        showTopMenu,
        customMenuFolders: customFolders,
        topMenuItems,
        footerMenuItems,
        footerBadges,
        footerGovLinks,
        footerQuickLinks
      });
      updateMenuItems(menuItems);
      const primaryHeroImg =
        heroBannerSlides.find((s) => s.imageUrl && s.imageUrl.trim() !== '')?.imageUrl ||
        heroBannerUrl;
      updateProfile({
        logoUrl,
        faviconUrl,
        heroBannerUrl: primaryHeroImg,
        showHeroBanner,
        heroBannerFitMode,
        heroBannerTransition,
        heroBannerTextPosition,
        heroBannerIntervalMs,
        heroBannerSlides
      });
    }, 240);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hfForm,
    showTopMenu,
    customFolders,
    topMenuItems,
    footerMenuItems,
    footerBadges,
    footerGovLinks,
    footerQuickLinks,
    menuItems,
    logoUrl,
    faviconUrl,
    heroBannerUrl,
    showHeroBanner,
    heroBannerFitMode,
    heroBannerTransition,
    heroBannerTextPosition,
    heroBannerIntervalMs,
    heroBannerSlides
  ]);

  const handleSaveRef = useRef(handleSave);
  handleSaveRef.current = handleSave;

  useEffect(() => {
    const onGlobalSave = (ev: Event) => {
      const custom = ev as CustomEvent<CmsSaveEventDetail>;
      if (custom.detail) custom.detail.handled = true;
      handleSaveRef.current();
    };
    window.addEventListener(CMS_SAVE_EVENT, onGlobalSave);
    return () => window.removeEventListener(CMS_SAVE_EVENT, onGlobalSave);
  }, []);

  // Menu Item Mutations
  const handleMenuItemChange = (id: string, field: keyof MenuItemConfig, value: any) => {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (field === 'parentGroup') {
            if (value === 'none') {
              return { ...item, parentGroup: 'none', parentId: undefined, folderId: undefined, parentGroupLabelBn: undefined };
            }
            if (value.startsWith('folder:')) {
              const folderId = value.replace('folder:', '');
              const targetFolder = customFolders.find((f) => f.id === folderId);
              return {
                ...item,
                parentGroup: folderId,
                folderId,
                parentId: undefined,
                parentGroupLabelBn: targetFolder?.labelBn || 'কাস্টম ফোল্ডার'
              };
            }
            if (value.startsWith('item:')) {
              const parentId = value.replace('item:', '');
              const parentItem = menuItems.find((m) => m.id === parentId);
              return {
                ...item,
                parentGroup: parentId,
                parentId,
                folderId: undefined,
                parentGroupLabelBn: parentItem?.labelBn || 'সাব-মেন্যু'
              };
            }
            return { ...item, parentGroup: value, folderId: value, parentId: undefined };
          }
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const moveMenuItem = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= menuItems.length) return;
    const updated = [...menuItems];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    const reordered = updated.map((m, i) => ({ ...m, order: i + 1 }));
    setMenuItems(reordered);
  };

  const handleResetMenuItems = () => {
    setMenuItems(defaultMenuItems);
    setCustomFolders(defaultFolders);
    setConfirmResetMenu(false);
  };

  // Custom Folder CRUD Handlers
  const handleOpenAddFolder = () => {
    setEditingFolderId(null);
    setFolderLabelBn('');
    setFolderLabelEn('');
    setFolderIcon('Landmark');
    setFolderError('');
    setIsAddingFolder(true);
  };

  const handleOpenEditFolder = (folder: MenuFolder) => {
    setEditingFolderId(folder.id);
    setFolderLabelBn(folder.labelBn);
    setFolderLabelEn(folder.labelEn || '');
    setFolderIcon(folder.iconName || 'Folder');
    setFolderError('');
    setIsAddingFolder(true);
  };

  const handleSaveFolder = () => {
    if (!folderLabelBn.trim()) {
      setFolderError('অনুগ্রহ করে ফোল্ডারের নাম প্রদান করুন।');
      return;
    }
    setFolderError('');

    if (editingFolderId) {
      setCustomFolders((prev) =>
        prev.map((f) =>
          f.id === editingFolderId
            ? { ...f, labelBn: folderLabelBn.trim(), labelEn: folderLabelEn.trim(), iconName: folderIcon }
            : f
        )
      );
    } else {
      const newFolderId = `folder-${Date.now()}`;
      const newFolder: MenuFolder = {
        id: newFolderId,
        labelBn: folderLabelBn.trim(),
        labelEn: folderLabelEn.trim() || undefined,
        iconName: folderIcon,
        order: customFolders.length + 1
      };
      setCustomFolders((prev) => [...prev, newFolder]);
    }

    setIsAddingFolder(false);
    setEditingFolderId(null);
    setFolderLabelBn('');
    setFolderLabelEn('');
  };

  const handleDeleteFolder = (folderId: string) => {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.folderId === folderId || item.parentGroup === folderId) {
          return {
            ...item,
            parentGroup: 'none',
            folderId: undefined,
            parentId: undefined,
            parentGroupLabelBn: undefined
          };
        }
        return item;
      })
    );
    setCustomFolders((prev) => prev.filter((f) => f.id !== folderId));
    setConfirmDeleteFolderId(null);
  };

  const handleTermChange = (idx: number, val: string) => {
    const updated = [...(hfForm.legalTermsPointsBn || [])];
    updated[idx] = val;
    setHfForm({ ...hfForm, legalTermsPointsBn: updated });
  };

  const handleAddTerm = () => {
    setHfForm({
      ...hfForm,
      legalTermsPointsBn: [
        ...(hfForm.legalTermsPointsBn || []),
        `${(hfForm.legalTermsPointsBn || []).length + 1}. নতুন আইনি শর্ত বা নীতিমালা এখানে লিখুন।`
      ]
    });
  };

  const handleRemoveTerm = (idx: number) => {
    setHfForm({
      ...hfForm,
      legalTermsPointsBn: (hfForm.legalTermsPointsBn || []).filter((_, i) => i !== idx)
    });
  };

  const rootMenuItems = menuItems.filter(
    (m) => (!m.parentGroup || m.parentGroup === 'none') && !m.parentId && !m.folderId
  );

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {/* ======================= TOP SAVE & STATUS HEADER ======================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs md:sticky md:top-0 z-20">
        <div>
          <h4 className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <PanelTop className="w-5 h-5 text-emerald-800 shrink-0" />
            <span>হেডার, মেন্যু ও ফুটার কাস্টমাইজেশন স্যুট</span>
          </h4>
          <p className="text-slate-500 text-xs mt-0.5">
            হেডার ডিজাইন, কাস্টম ফোল্ডারসহ মাল্টি-লেভেল ড্রপডাউন মেন্যু, ব্যানার এডস্ ও ফুটার উইজেট নিয়ন্ত্রণ করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSave()}
          className="hidden md:flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
        >
          {saved ? <Check className="w-4 h-4 text-amber-300" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'সফলভাবে সংরক্ষিত!' : 'সকল পরিবর্তন সংরক্ষণ করুন'}</span>
        </button>
      </div>

      {/* ======================= PRIMARY 3-TAB SELECTOR ======================= */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
        <button
          type="button"
          onClick={() => setActiveMainTab('header')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeMainTab === 'header'
              ? 'bg-emerald-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 bg-transparent'
          }`}
        >
          <PanelTop className="w-4 h-4 text-emerald-300" />
          <span>১. হেডার ও ওয়েবসাইট পরিচিতি</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('menu')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeMainTab === 'menu'
              ? 'bg-emerald-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 bg-transparent'
          }`}
        >
          <FolderTree className="w-4 h-4 text-amber-300" />
          <span>২. নেভিগেশন মেন্যু ম্যানেজমেন্ট</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('footer')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeMainTab === 'footer'
              ? 'bg-emerald-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 bg-transparent'
          }`}
        >
          <Globe className="w-4 h-4 text-teal-300" />
          <span>৩. ফুটার, উইজেট ও ব্র্যান্ডিং</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ======================= TAB 1: HEADER & IDENTITY ======================== */}
      {/* ========================================================================= */}
      {activeMainTab === 'header' && (
        <div className="space-y-6">
          {/* Sub-Section 1A: Header Layout & Sizing */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 font-black text-slate-900 text-sm border-b pb-3">
              <PanelTop className="w-4 h-4 text-emerald-800" />
              <span>হেডার ডিজাইন, সাইজ ও মেন্যু বার ভিজ্যুয়াল থিম</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Monitor className="w-4 h-4 text-emerald-700" />
                  <label className="font-bold text-slate-800 text-xs sm:text-sm">
                    ডেস্কটপ নামের সাইজ
                  </label>
                </div>
                <select
                  value={hfForm.titleSizeDesktop}
                  onChange={(e) =>
                    setHfForm({
                      ...hfForm,
                      titleSizeDesktop: e.target.value as HeaderFooterConfig['titleSizeDesktop']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs sm:text-sm"
                >
                  <option value="md">মাঝারি (Medium - 24px)</option>
                  <option value="lg">বড় (Large - 30px)</option>
                  <option value="xl">অতিরিক্ত বড় (Extra Large - 34px - প্রস্তাবিত)</option>
                  <option value="2xl">বিশাল ব্যানার সাইজ (2XL - 40px)</option>
                </select>
                <span className="text-[11px] text-slate-500 mt-1 block">কম্পিউটার/ল্যাপটপ স্ক্রিনের জন্য</span>
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Smartphone className="w-4 h-4 text-emerald-700" />
                  <label className="font-bold text-slate-800 text-xs sm:text-sm">
                    মোবাইল নামের সাইজ
                  </label>
                </div>
                <select
                  value={hfForm.titleSizeMobile || 'md'}
                  onChange={(e) =>
                    setHfForm({
                      ...hfForm,
                      titleSizeMobile: e.target.value as HeaderFooterConfig['titleSizeMobile']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs sm:text-sm"
                >
                  <option value="xs">অতি সংক্ষেপ / কমপ্যাক্ট (XS - 14px - দীর্ঘ নামের জন্য)</option>
                  <option value="sm">ছোট (Small - 16px)</option>
                  <option value="md">মাঝারি (Medium - 18px - স্ট্যান্ডার্ড)</option>
                  <option value="lg">বড় (Large - 21px - স্পষ্ট ও আকর্ষণীয়)</option>
                  <option value="xl">অতিরিক্ত বড় (Extra Large - 24px)</option>
                </select>
                <span className="text-[11px] text-slate-500 mt-1 block">মোবাইল ফোন ও ছোট স্ক্রিনের জন্য</span>
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-800 text-xs sm:text-sm">
                  ডেস্কটপ লোগো সাইজ ({hfForm.logoSizePx || 72}px)
                </label>
                <select
                  value={hfForm.logoSizePx || 72}
                  onChange={(e) => {
                    const px = Number(e.target.value) || 72;
                    const sizeKey: HeaderFooterConfig['logoSizeDesktop'] =
                      px <= 50 ? 'sm' : px <= 60 ? 'md' : px <= 76 ? 'lg' : 'xl';
                    const nextHf = {
                      ...hfForm,
                      logoSizePx: px,
                      logoSizeDesktop: sizeKey
                    };
                    setHfForm(nextHf);
                    updateHeaderFooter({ logoSizePx: px, logoSizeDesktop: sizeKey });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs sm:text-sm"
                >
                  <option value={48}>ছোট (48px)</option>
                  <option value={56}>মাঝারি ছোট (56px)</option>
                  <option value={64}>স্ট্যান্ডার্ড (64px)</option>
                  <option value={72}>বড় (72px - প্রস্তাবিত)</option>
                  <option value={84}>অতিরিক্ত বড় (84px)</option>
                  <option value={96}>বিশাল (96px)</option>
                  <option value={110}>জাম্বো লোগো (110px)</option>
                  <option value={120}>ম্যাক্সিমাম (120px)</option>
                </select>
                <span className="text-[11px] text-slate-500 mt-1 block">নিচে স্লাইডার দিয়েও কাস্টম সাইজ করা যাবে</span>
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-800 text-xs sm:text-sm">হেডার উচ্চতা ও প্যাডিং</label>
                <select
                  value={hfForm.headerPadding}
                  onChange={(e) => {
                    const val = e.target.value as HeaderFooterConfig['headerPadding'];
                    setHfForm({ ...hfForm, headerPadding: val });
                    updateHeaderFooter({ headerPadding: val });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs sm:text-sm"
                >
                  <option value="compact">কম্প্যাক্ট (Compact)</option>
                  <option value="normal">স্ট্যান্ডার্ড (Normal - প্রস্তাবিত)</option>
                  <option value="spacious">প্রশস্ত (Spacious)</option>
                </select>
                <span className="text-[11px] text-slate-500 mt-1 block">উপর ও নিচের মার্জিন</span>
              </div>
            </div>

            {/* ======================= LOGO SIZE SLIDER & DISPLAY MODE (BOXED vs TRANSPARENT) ======================= */}
            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-200/60 pb-2.5">
                <div>
                  <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-emerald-800" />
                    <span>হেডার লোগো সাইজ নিয়ন্ত্রণ ও ট্রান্সপারেন্ট / প্লেসহোল্ডার বক্স মোড</span>
                  </h5>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    লোগো ছোট দেখালে এখান থেকে সাইজ বাড়িয়ে নিন এবং লোগোর চারপাশের সাদা বক্স রাখবেন নাকি শুধু ট্রান্সপারেন্ট লোগো রাখবেন তা নির্ধারণ করুন।
                  </p>
                </div>
                <span className="font-mono tabular-nums text-[11px] font-bold text-emerald-900 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 shrink-0">
                  ডেস্কটপ: {hfForm.logoSizePx || 72}px · মোবাইল: {hfForm.logoSizeMobilePx || 48}px
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Display Style Selector: Boxed Placeholder vs Transparent Only */}
                <div className="lg:col-span-6 space-y-2">
                  <label className="block font-bold text-slate-800 text-xs">
                    লোগো ডিসপ্লে স্টাইল নির্বাচন করুন:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                        (hfForm.logoDisplayMode || 'boxed') === 'boxed'
                          ? 'bg-white border-emerald-700 shadow-2xs ring-1 ring-emerald-700'
                          : 'bg-white/70 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="logoDisplayMode"
                        checked={(hfForm.logoDisplayMode || 'boxed') === 'boxed'}
                        onChange={() => {
                          setHfForm({ ...hfForm, logoDisplayMode: 'boxed' });
                          updateHeaderFooter({ logoDisplayMode: 'boxed' });
                        }}
                        className="mt-0.5 w-4 h-4 accent-emerald-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block font-extrabold text-slate-900 text-xs">
                          প্লেসহোল্ডার বক্সসহ লোগো
                        </span>
                        <span className="block text-[10.5px] text-slate-500 mt-0.5 leading-snug">
                          লোগোর চারপাশে গোল সাদা ব্যাকগ্রাউন্ড বক্স ও বর্ডার থাকবে।
                        </span>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                        hfForm.logoDisplayMode === 'transparent'
                          ? 'bg-white border-emerald-700 shadow-2xs ring-1 ring-emerald-700'
                          : 'bg-white/70 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="logoDisplayMode"
                        checked={hfForm.logoDisplayMode === 'transparent'}
                        onChange={() => {
                          setHfForm({ ...hfForm, logoDisplayMode: 'transparent' });
                          updateHeaderFooter({ logoDisplayMode: 'transparent' });
                        }}
                        className="mt-0.5 w-4 h-4 accent-emerald-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block font-extrabold text-slate-900 text-xs">
                          শুধু ট্রান্সপারেন্ট লোগো
                        </span>
                        <span className="block text-[10.5px] text-slate-500 mt-0.5 leading-snug">
                          কোনো বক্স বা বর্ডার ছাড়া সরাসরি স্বচ্ছ লোগো বড় ও স্পষ্টভাবে দেখাবে।
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Desktop & Mobile Pixel Size Sliders */}
                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-800 text-xs flex items-center gap-1">
                        <Monitor className="w-3.5 h-3.5 text-emerald-700" />
                        <span>ডেস্কটপ লোগো সাইজ</span>
                      </label>
                      <span className="font-mono tabular-nums font-bold text-emerald-800 text-xs">
                        {hfForm.logoSizePx || 72}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={120}
                      step={2}
                      value={hfForm.logoSizePx || 72}
                      onChange={(e) => {
                        const px = Number(e.target.value) || 72;
                        setHfForm({ ...hfForm, logoSizePx: px });
                        updateHeaderFooter({ logoSizePx: px });
                      }}
                      className="w-full accent-emerald-700 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono tabular-nums mt-0.5">
                      <span>40px</span>
                      <span>72px</span>
                      <span>120px</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-800 text-xs flex items-center gap-1">
                        <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
                        <span>মোবাইল লোগো সাইজ</span>
                      </label>
                      <span className="font-mono tabular-nums font-bold text-emerald-800 text-xs">
                        {hfForm.logoSizeMobilePx || 48}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={32}
                      max={76}
                      step={2}
                      value={hfForm.logoSizeMobilePx || 48}
                      onChange={(e) => {
                        const px = Number(e.target.value) || 48;
                        setHfForm({ ...hfForm, logoSizeMobilePx: px });
                        updateHeaderFooter({ logoSizeMobilePx: px });
                      }}
                      className="w-full accent-emerald-700 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono tabular-nums mt-0.5">
                      <span>32px</span>
                      <span>48px</span>
                      <span>76px</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Header Typography & Logo Preview (Desktop vs Mobile) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                  <span>হেডার লোগো ও টাইপোগ্রাফি লাইভ প্রিভিউ (রিয়েলটাইম সমন্বয়)</span>
                </span>
                <span className="text-[11px] font-normal text-slate-500">
                  নিচে ডেস্কটপ ও মোবাইলে লোগো এবং প্রতিষ্ঠানের নাম কেমন দেখাবে তা তাৎক্ষণিক দেখুন
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Desktop Preview */}
                <div className="lg:col-span-7 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/40 p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                      <Monitor className="w-3.5 h-3.5 text-emerald-700" />
                      <span>ডেস্কটপ ভিউ প্রিভিউ</span>
                    </span>
                    <span className="text-[10px] font-mono tabular-nums font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      লোগো: {hfForm.logoSizePx || 72}px · {hfForm.logoDisplayMode === 'transparent' ? 'ট্রান্সপারেন্ট' : 'প্লেসহোল্ডার বক্স'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    {hfForm.logoDisplayMode === 'transparent' ? (
                      <div
                        style={{ height: `${hfForm.logoSizePx || 72}px` }}
                        className="flex items-center justify-center shrink-0"
                      >
                        <img
                          src={logoUrl || data.profile.logoUrl}
                          alt="Logo"
                          style={{
                            height: `${hfForm.logoSizePx || 72}px`,
                            width: 'auto',
                            maxWidth: `${Math.round((hfForm.logoSizePx || 72) * 1.8)}px`
                          }}
                          className="h-full w-auto object-contain"
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          width: `${hfForm.logoSizePx || 72}px`,
                          height: `${hfForm.logoSizePx || 72}px`
                        }}
                        className="rounded-full bg-white border-2 border-slate-200 p-1.5 shadow-inner flex items-center justify-center shrink-0"
                      >
                        <img
                          src={logoUrl || data.profile.logoUrl}
                          alt="Logo"
                          className="w-full h-full object-contain rounded-full"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3
                        className={`font-black text-slate-900 tracking-tight leading-tight transition-all line-clamp-1 ${
                          hfForm.titleSizeDesktop === 'md'
                            ? 'text-lg lg:text-xl'
                            : hfForm.titleSizeDesktop === 'lg'
                            ? 'text-xl lg:text-2xl'
                            : hfForm.titleSizeDesktop === 'xl'
                            ? 'text-2xl lg:text-3xl'
                            : 'text-2xl lg:text-4xl'
                        }`}
                      >
                        {data.profile.nameBn}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        ডাকঘর: {data.profile.postOffice}, উপজেলা: {data.profile.upazila}, জেলা: {data.profile.district}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mobile Preview */}
                <div className="lg:col-span-5 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
                      <span>মোবাইল ভিউ সিমুলেটর</span>
                    </span>
                    <span className="text-[10px] font-mono tabular-nums font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      লোগো: {hfForm.logoSizeMobilePx || 48}px
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-50/60 via-slate-50 to-amber-50/40 border border-slate-200 flex items-center justify-between gap-2">
                    {hfForm.logoDisplayMode === 'transparent' ? (
                      <div
                        style={{ height: `${hfForm.logoSizeMobilePx || 48}px` }}
                        className="flex items-center justify-center shrink-0"
                      >
                        <img
                          src={logoUrl || data.profile.logoUrl}
                          alt="Logo"
                          style={{
                            height: `${hfForm.logoSizeMobilePx || 48}px`,
                            width: 'auto',
                            maxWidth: `${Math.round((hfForm.logoSizeMobilePx || 48) * 1.7)}px`
                          }}
                          className="h-full w-auto object-contain"
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          width: `${hfForm.logoSizeMobilePx || 48}px`,
                          height: `${hfForm.logoSizeMobilePx || 48}px`
                        }}
                        className="rounded-full bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0"
                      >
                        <img
                          src={logoUrl || data.profile.logoUrl}
                          alt="Logo"
                          className="w-full h-full object-contain rounded-full"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 text-center">
                      <h4
                        style={{
                          fontSize:
                            (hfForm.titleSizeMobile || 'md') === 'xs'
                              ? '13px'
                              : (hfForm.titleSizeMobile || 'md') === 'sm'
                              ? '15px'
                              : (hfForm.titleSizeMobile || 'md') === 'md'
                              ? '17px'
                              : (hfForm.titleSizeMobile || 'md') === 'lg'
                              ? '20px'
                              : '23px'
                        }}
                        className="font-black text-slate-900 tracking-tight leading-tight truncate mx-auto transition-all"
                      >
                        {data.profile.nameBn}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate">
                        {data.profile.village}, {data.profile.upazila}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-slate-200/80 flex items-center justify-center text-slate-600 text-[10px] font-mono shrink-0">
                      ☰
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block font-bold mb-1 text-slate-800">মেন্যু বার কালার ও স্টাইল</label>
                <select
                  value={hfForm.menuStyle}
                  onChange={(e) =>
                    setHfForm({
                      ...hfForm,
                      menuStyle: e.target.value as HeaderFooterConfig['menuStyle']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold"
                >
                  <option value="emerald_solid">সরকারি পান্না সবুজ (Emerald Solid - প্রস্তাবিত)</option>
                  <option value="crimson_accent">লাল-সবুজ বর্ডার থিম (Crimson Accent)</option>
                  <option value="dark_slate">ডার্ক নেভি স্লেট (Dark Slate)</option>
                  <option value="white_bordered">মিনিমাল হোয়াইট বর্ডার (White Bordered)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-800">মেন্যু টেক্সট সাইজ</label>
                <select
                  value={hfForm.menuFontSize}
                  onChange={(e) =>
                    setHfForm({
                      ...hfForm,
                      menuFontSize: e.target.value as HeaderFooterConfig['menuFontSize']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold"
                >
                  <option value="sm">ছোট (Small - 12px)</option>
                  <option value="base">মাঝারি-বড় (Standard - 14px - প্রস্তাবিত)</option>
                  <option value="lg">বড় (Large - 15.5px)</option>
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hfForm.showMenuIcons}
                    onChange={(e) => setHfForm({ ...hfForm, showMenuIcons: e.target.checked })}
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span className="font-bold text-slate-800">
                    প্রতিটি মেন্যুর সাথে আইকন দেখান
                  </span>
                </label>
              </div>
            </div>

            {/* Desktop Menu Right-Side EMS Login Button */}
            <div className="pt-3 border-t border-slate-100">
              <label className="font-bold text-slate-800 block mb-2">
                ডেস্কটপ মেন্যুর ডানপাশে ‘ইএমএস লগইন’ বাটন
              </label>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                <label className="flex items-center gap-2.5 p-2 rounded-xl border border-emerald-200 bg-emerald-50/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hfForm.showEmsBtn}
                    onChange={(e) => setHfForm({ ...hfForm, showEmsBtn: e.target.checked })}
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span className="font-bold text-emerald-950">বাটন সক্রিয় রাখুন</span>
                </label>

                <div>
                  <input
                    type="text"
                    value={hfForm.emsBtnLabelBn}
                    onChange={(e) => setHfForm({ ...hfForm, emsBtnLabelBn: e.target.value })}
                    placeholder="বাটন টেক্সট (বাংলা)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    value={hfForm.emsBtnLabelEn}
                    onChange={(e) => setHfForm({ ...hfForm, emsBtnLabelEn: e.target.value })}
                    placeholder="Button Text (English)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>

                <div>
                  <input
                    type="url"
                    value={hfForm.emsBtnUrl}
                    onChange={(e) => setHfForm({ ...hfForm, emsBtnUrl: e.target.value })}
                    placeholder="URL (লগইন লিংক)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Section 1B: Hero Banner & Consolidated Ads Module Link */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
              <div>
                <h5 className="font-extrabold text-emerald-950 text-xs sm:text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-800" />
                  <span>সার্ভিস প্যাকেজ, মনিটাইজেশন সেটিংস্ ও এডস্ প্লেসমেন্টস্ এখন ১১তম গ্রুপে</span>
                </h5>
                <p className="text-[11px] text-emerald-900/80 mt-0.5">
                  ফ্রি বনাম পেইড সার্ভিস, মনিটাইজেশন ক্রেডেনশিয়াল এবং ৪টি এডস্ প্লেসমেন্ট স্লট নিয়ন্ত্রণ করতে ‘সার্ভিস ও মনিটাইজেশন’ গ্রুপে যান।
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveAdminTab('ads_service_package')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-900 hover:bg-emerald-950 text-white font-bold rounded-xl text-xs cursor-pointer shrink-0 transition-colors"
              >
                <span>সার্ভিস ও মনিটাইজেশন মডিউলে যান</span> →
              </button>
            </div>

            {/* Centralized Institutional Hero Banner (5-Image Smart Fit & Top/Bottom Text Position) */}
            <div data-action-anchor="header-hero" className="pt-2 space-y-4">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h5 className="font-extrabold text-slate-900 text-xs sm:text-sm flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-emerald-700" />
                    <span>হিরো ব্যানার মোড ও ৫-স্লাইড সেটিংস</span>
                  </h5>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold text-[11px]">
                    প্রস্তাবিত সাইজ: ১২৮০ × ৩৬০ পিক্সেল (স্মার্ট ফিট)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      showHeroBanner
                        ? 'bg-emerald-50/90 border-emerald-600 shadow-2xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="heroDisplayMode"
                      checked={showHeroBanner}
                      onChange={() => {
                        setShowHeroBanner(true);
                        updateProfile({ showHeroBanner: true });
                      }}
                      className="mt-0.5 w-4 h-4 accent-emerald-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block font-extrabold text-slate-900 text-xs">
                        অপশন ১: মূল প্রাতিষ্ঠানিক হিরো ব্যানার (উপরে)
                      </span>
                      <span className="block text-[11px] text-slate-600 mt-0.5">
                        উপরে ৫-ছবির ব্যানার ও নিচে নোটিশ বোর্ডের পাশে ‘এক নজরে পরিসংখ্যান’ থাকবে।
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      !showHeroBanner
                        ? 'bg-emerald-50/90 border-emerald-600 shadow-2xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="heroDisplayMode"
                      checked={!showHeroBanner}
                      onChange={() => {
                        setShowHeroBanner(false);
                        updateProfile({ showHeroBanner: false });
                      }}
                      className="mt-0.5 w-4 h-4 accent-emerald-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block font-extrabold text-slate-900 text-xs">
                        অপশন ২: নিচের হিরো স্লাইডার (উপরের ব্যানার বন্ধ)
                      </span>
                      <span className="block text-[11px] text-slate-600 mt-0.5">
                        উপরের ব্যানার বাদ যাবে এবং নোটিশ বোর্ডের পাশে ‘হিরো স্লাইডার’ থাকবে।
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* ফিট মোড, টেক্সট পজিশন, ট্রান্সজিশন ও সময় নিয়ন্ত্রণ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    টেক্সট পজিশন (উপরে / নিচে)
                  </label>
                  <select
                    value={heroBannerTextPosition}
                    onChange={(e) => {
                      const val = e.target.value as HeroBannerTextPosition;
                      setHeroBannerTextPosition(val);
                      updateProfile({ heroBannerTextPosition: val });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold text-emerald-950 text-xs"
                  >
                    <option value="top">উপরে ডানদিকে (সংক্ষিপ্ত শিরোনাম)</option>
                    <option value="bottom">নিচে বামদিকে (শিরোনাম ও ট্যাগলাইন)</option>
                    <option value="none">টেক্সট ছাড়া (শুধু পরিচ্ছন্ন ছবি)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    ছবি ফিট মোড
                  </label>
                  <select
                    value={heroBannerFitMode}
                    onChange={(e) => {
                      const val = e.target.value as HeroBannerFitMode;
                      setHeroBannerFitMode(val);
                      updateProfile({ heroBannerFitMode: val });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold text-xs"
                  >
                    <option value="smart_contain">স্মার্ট অটো-ফিট (প্রস্তাবিত)</option>
                    <option value="natural_auto">ছবির নিজস্ব উচ্চতা (Natural)</option>
                    <option value="cover_balanced">ওয়াইডস্ক্রিন কভার (1280×360)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    ট্রান্সজিশন অ্যানিমেশন (১৪টি ইফেক্ট)
                  </label>
                  <select
                    value={heroBannerTransition}
                    onChange={(e) => {
                      const val = e.target.value as HeroBannerTransitionStyle;
                      setHeroBannerTransition(val);
                      updateProfile({ heroBannerTransition: val });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold text-xs"
                  >
                    <option value="random">র‍্যান্ডম মুড (প্রতি স্লাইডে ভিন্ন - ডিফল্ট)</option>
                    <option value="wipe">১. Wipe (ওয়াইপ)</option>
                    <option value="split">২. Split (স্প্লিট - দ্বিখণ্ডিত)</option>
                    <option value="reveal">৩. Reveal (রিভিল - উন্মোচন)</option>
                    <option value="random_bars">৪. Random Bars (র‍্যান্ডম বারস)</option>
                    <option value="page_curl">৫. Page Curl (পেইজ কার্ল - পাতা উল্টানো)</option>
                    <option value="dissolve">৬. Dissolve (ডিজলভ - মসৃণ মিশ্রণ)</option>
                    <option value="peel_off">৭. Peel Off (পিল অফ - বাম/ডান)</option>
                    <option value="curtains">৮. Curtains (কার্টেনস - মঞ্চের পর্দা)</option>
                    <option value="fracture">৯. Fracture (ফ্র্যাকচার - জ্যামিতিক বিভাজন)</option>
                    <option value="crush">১০. Crush (ক্রাশ - ত্রিমাত্রিক সংকোচন)</option>
                    <option value="ripple">১১. Ripple (রিপল - পানির ঢেউ)</option>
                    <option value="honeycomb">১২. HoneyComb (হানিকম্ব - মৌচাক গ্রিড)</option>
                    <option value="switch">১৩. Switch (সুইচ - স্থান পরিবর্তন)</option>
                    <option value="flip">১৪. Flip (ফ্লিপ - থ্রিডি রোটেশন)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    স্লাইড স্পিড
                  </label>
                  <select
                    value={heroBannerIntervalMs}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 4200;
                      setHeroBannerIntervalMs(val);
                      updateProfile({ heroBannerIntervalMs: val });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold text-xs font-mono"
                  >
                    <option value={3200}>৩.২ সেকেন্ড (দ্রুত)</option>
                    <option value={4200}>৪.২ সেকেন্ড (স্ট্যান্ডার্ড)</option>
                    <option value={5500}>৫.৫ সেকেন্ড (ধীর)</option>
                    <option value={7000}>৭.০ সেকেন্ড</option>
                  </select>
                </div>
              </div>

              {/* ৫টি ছবির স্লট নির্বাচক ট্যাব */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {heroBannerSlides.map((slide, idx) => {
                      const hasImg = Boolean(slide.imageUrl && slide.imageUrl.trim() !== '');
                      const isSelected = activeHeroSlot === idx;
                      return (
                        <button
                          key={slide.id || idx}
                          type="button"
                          onClick={() => setActiveHeroSlot(idx)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-900 text-white border-emerald-900 shadow-2xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              hasImg ? 'bg-emerald-400' : 'bg-slate-300'
                            }`}
                          />
                          <span>স্লাইড #{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (defaultSchoolData.profile.heroBannerSlides) {
                        setHeroBannerSlides(defaultSchoolData.profile.heroBannerSlides);
                        setHeroBannerUrl(defaultSchoolData.profile.heroBannerUrl);
                        updateProfile({
                          heroBannerSlides: defaultSchoolData.profile.heroBannerSlides,
                          heroBannerUrl: defaultSchoolData.profile.heroBannerUrl
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-emerald-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>ডিফল্ট ব্যানার রিসেট</span>
                  </button>
                </div>

                {/* নির্বাচিত ছবির এডিটর ও লাইভ প্রিভিউ */}
                {(() => {
                  const currentSlot = heroBannerSlides[activeHeroSlot] || {
                    id: `hb-${activeHeroSlot + 1}`,
                    imageUrl: '',
                    titleBn: '',
                    titleEn: '',
                    subtitleBn: '',
                    subtitleEn: '',
                    textPosition: 'inherit'
                  };

                  const effectivePreviewPos =
                    currentSlot.textPosition && currentSlot.textPosition !== 'inherit'
                      ? currentSlot.textPosition
                      : heroBannerTextPosition;

                  const updateSlotField = (
                    field: keyof HeroBannerSlideItem,
                    val: string
                  ) => {
                    const next = [...heroBannerSlides];
                    next[activeHeroSlot] = {
                      ...currentSlot,
                      [field]: val
                    };
                    setHeroBannerSlides(next);
                    const patch: Partial<typeof data.profile> = { heroBannerSlides: next };
                    if (activeHeroSlot === 0 && field === 'imageUrl') {
                      setHeroBannerUrl(val);
                      patch.heroBannerUrl = val;
                    }
                    updateProfile(patch);
                  };

                  return (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="font-extrabold text-slate-900 text-xs">
                          স্লাইড #{activeHeroSlot + 1} সেটিংস
                        </span>
                        {currentSlot.imageUrl && (
                          <button
                            type="button"
                            onClick={() => updateSlotField('imageUrl', '')}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:text-red-800 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>ছবি মুছুন</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">
                            শিরোনাম (বাংলা)
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={currentSlot.titleBn || ''}
                            onChange={(e) => updateSlotField('titleBn', e.target.value)}
                            placeholder="যেমন: প্রধান একাডেমিক ভবন ও ক্যাম্পাস"
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold text-xs"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">
                            ট্যাগলাইন / সাবটাইটেল (নিচের পজিশনের জন্য)
                          </label>
                          <input
                            type="text"
                            maxLength={110}
                            value={currentSlot.subtitleBn || ''}
                            onChange={(e) => updateSlotField('subtitleBn', e.target.value)}
                            placeholder="যেমন: স্থাপিত: ১৯৯৩ খ্রি. | ইআইআইএন: ১০৫৮৭৬"
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">
                            এই স্লাইডের টেক্সট পজিশন
                          </label>
                          <select
                            value={currentSlot.textPosition || 'inherit'}
                            onChange={(e) => updateSlotField('textPosition', e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold text-xs"
                          >
                            <option value="inherit">গ্লোবাল পজিশন অনুসরণ করবে</option>
                            <option value="top">উপরে ডানদিকে (শুধু শিরোনাম)</option>
                            <option value="bottom">নিচে বামদিকে (শিরোনাম ও ট্যাগলাইন)</option>
                            <option value="none">টেক্সট ছাড়া (শুধু ছবি)</option>
                          </select>
                        </div>
                      </div>

                      <ImageUploader
                        label={`ব্যানার ছবি #${activeHeroSlot + 1} আপলোড`}
                        value={currentSlot.imageUrl}
                        onChange={(val) => updateSlotField('imageUrl', val)}
                        previewShape="banner"
                        maxWidth={1600}
                        helperText="আদর্শ সাইজ: ১২৮০ × ৩৬০ পিক্সেল"
                      />

                      {/* Live Interactive Transition & Smart Fit Preview */}
                      {currentSlot.imageUrl && (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-600 block">
                              লাইভ ট্রান্সজিশন ও ব্যানার প্রিভিউ ({effectivePreviewPos === 'top' ? 'উপরে ডানদিকে শিরোনাম' : effectivePreviewPos === 'bottom' ? 'নিচে শিরোনাম ও ট্যাগলাইন' : 'টেক্সট ছাড়া'}):
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveHeroSlot((prev) => (prev + 1) % heroBannerSlides.length)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-950 text-amber-300 font-bold text-[11px] cursor-pointer shadow-2xs transition-colors"
                            >
                              <span>▶ ট্রান্সজিশন টেস্ট করুন (পরবর্তী স্লাইড)</span>
                            </button>
                          </div>
                          <div className="relative rounded-xl overflow-hidden border border-slate-300 bg-slate-950 aspect-[1280/360]">
                            <HeroBannerSlideStage
                              slides={heroBannerSlides.filter(
                                (s) => s && s.imageUrl && s.imageUrl.trim() !== ''
                              )}
                              currentIndex={Math.max(
                                0,
                                heroBannerSlides
                                  .filter((s) => s && s.imageUrl && s.imageUrl.trim() !== '')
                                  .findIndex((s) => s.id === currentSlot.id)
                              )}
                              fitMode={heroBannerFitMode}
                              transitionStyle={heroBannerTransition}
                              globalTextPosition={heroBannerTextPosition}
                              isBn={true}
                              schoolNameBn={data.profile.nameBn}
                              schoolNameEn={data.profile.nameEn}
                              showEffectBadge={true}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Sub-Section 1C: Website Visual Assets & Link to Module 4 for Identity */}
          <div
            data-action-anchor="header-logo"
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
              <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-800" />
                <span>লোগো, ফেভিকন ও ব্র্যান্ডিং অ্যাসেট</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveAdminTab('profile')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-emerald-900 border border-slate-200 text-xs font-bold cursor-pointer transition-colors"
              >
                <span>প্রতিষ্ঠানের নাম, ঠিকানা ও ফোন পরিবর্তন (৪নং মডিউল)</span> →
              </button>
            </div>

            {/* Centralized Logo, Favicon, Dark Logo, and Placeholder Uploaders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ImageUploader
                label="মূল লোগো (Light Logo)"
                value={logoUrl}
                onChange={(val) => {
                  setLogoUrl(val);
                  updateProfile({ logoUrl: val });
                }}
                previewShape="circle"
                maxWidth={300}
                helperText="হেডার ও ফুটারে ব্যবহৃত হবে।"
              />

              <ImageUploader
                label="ব্রাউজার ফেভিকন (Favicon)"
                value={faviconUrl}
                onChange={(val) => {
                  setFaviconUrl(val);
                  updateProfile({ faviconUrl: val });
                }}
                previewShape="rounded"
                maxWidth={192}
                helperText="ব্রাউজার ট্যাবে শো করবে।"
              />

              <ImageUploader
                label="ডার্ক মোড লোগো (ঐচ্ছিক)"
                value={hfForm.darkModeLogoUrl || ''}
                onChange={(val) => {
                  setHfForm({ ...hfForm, darkModeLogoUrl: val });
                  updateHeaderFooter({ darkModeLogoUrl: val });
                }}
                previewShape="circle"
                maxWidth={300}
                helperText="ডার্ক ব্যাকগ্রাউন্ডের জন্য লোগো।"
              />

              <ImageUploader
                label="সাইট প্লেসহোল্ডার ইমেজ"
                value={hfForm.placeholderImageUrl || ''}
                onChange={(val) => {
                  setHfForm({ ...hfForm, placeholderImageUrl: val });
                  updateHeaderFooter({ placeholderImageUrl: val });
                }}
                previewShape="rounded"
                maxWidth={400}
                helperText="বিকল্প ব্যাকআপ ইমেজ।"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ===================== TAB 2: MENU MANAGEMENT ============================ */}
      {/* ========================================================================= */}
      {activeMainTab === 'menu' && (
        <div className="space-y-6">
          {/* Menu Management Sub-Tabs */}
          <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setMenuSubTab('main_menu')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                menuSubTab === 'main_menu'
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FolderTree className="w-4 h-4 text-emerald-300" />
              <span>মেইন মেন্যু বার ({menuItems.length}টি পাতা)</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuSubTab('top_menu')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                menuSubTab === 'top_menu'
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Link2 className="w-4 h-4 text-amber-300" />
              <span>টপ বার মেন্যু ({topMenuItems.length}টি লিংক)</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuSubTab('footer_menu')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                menuSubTab === 'footer_menu'
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="w-4 h-4 text-teal-300" />
              <span>ফুটার মেন্যু ({footerMenuItems.length}টি লিংক)</span>
            </button>
          </div>

          {/* ===================== SUB-TAB 2A: MAIN MENU & CUSTOM FOLDERS ===================== */}
          {menuSubTab === 'main_menu' && (
            <div className="space-y-6">
              {/* Dynamic Custom Folders Management Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                  <div>
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <Folder className="w-4 h-4 text-amber-600" />
                      <span>কাস্টম ফোল্ডার ম্যানেজমেন্ট (ব্যবহারকারী কর্তৃক ফোল্ডার তৈরি, এডিট ও ডিলিট)</span>
                    </h4>
                    <p className="text-slate-500 text-xs mt-0.5">
                      এখানে আপনার ইচ্ছামতো ফোল্ডার তৈরি করুন। সাব-মেন্যুগুলোকে এই ফোল্ডারগুলোর অধীনে সাজানো যাবে।
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenAddFolder}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs cursor-pointer shadow-2xs transition-colors shrink-0"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>নতুন ফোল্ডার তৈরি করুন</span>
                  </button>
                </div>

                {/* Inline Folder Adder/Editor */}
                {isAddingFolder && (
                  <div className="p-4 rounded-xl bg-amber-50/80 border-2 border-amber-300 space-y-3">
                    <h5 className="font-bold text-amber-950 text-xs flex items-center gap-2">
                      <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                      <span>{editingFolderId ? 'ফোল্ডার তথ্য পরিবর্তন করুন' : 'নতুন কাস্টম ফোল্ডার যোগ করুন'}</span>
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold mb-1 text-slate-700">ফোল্ডার নাম (বাংলায়) *</label>
                        <input
                          type="text"
                          value={folderLabelBn}
                          onChange={(e) => setFolderLabelBn(e.target.value)}
                          placeholder="যেমন: ভর্তি ও তথ্য"
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1 text-slate-700">ফোল্ডার নাম (ইংরেজিতে)</label>
                        <input
                          type="text"
                          value={folderLabelEn}
                          onChange={(e) => setFolderLabelEn(e.target.value)}
                          placeholder="Admission & Info"
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1 text-slate-700">আইকন প্রতীক</label>
                        <select
                          value={folderIcon}
                          onChange={(e) => setFolderIcon(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold text-slate-800"
                        >
                          <option value="Landmark">Landmark (প্রতিষ্ঠান)</option>
                          <option value="BookOpen">BookOpen (একাডেমিক)</option>
                          <option value="Users">Users (শিক্ষার্থী)</option>
                          <option value="Building2">Building2 (অবকাঠামো)</option>
                          <option value="GraduationCap">GraduationCap (শিক্ষা)</option>
                          <option value="Folder">Folder (সাধারণ ফোল্ডার)</option>
                          <option value="Award">Award (পুরস্কার/কৃতি)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleSaveFolder}
                        className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg text-xs cursor-pointer"
                      >
                        {editingFolderId ? 'হালনাগাদ সম্পন্ন করুন' : 'ফোল্ডার সংরক্ষণ করুন'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingFolder(false);
                          setEditingFolderId(null);
                          setFolderError('');
                        }}
                        className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg text-xs cursor-pointer"
                      >
                        বাতিল
                      </button>
                      {folderError && (
                        <span className="text-xs font-bold text-red-600 ml-2">{folderError}</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Existing Folders List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {customFolders.map((f) => {
                    const assignedCount = menuItems.filter(
                      (m) => m.folderId === f.id || m.parentGroup === f.id
                    ).length;

                    return (
                      <div
                        key={f.id}
                        className="p-3.5 rounded-xl border border-amber-200/90 bg-amber-50/50 flex flex-col justify-between gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Folder className="w-4 h-4 text-amber-700 shrink-0" />
                            <div className="min-w-0">
                              <h5 className="font-bold text-slate-900 truncate text-xs">{f.labelBn}</h5>
                              {f.labelEn && <span className="text-[10px] text-slate-500 truncate block">{f.labelEn}</span>}
                            </div>
                          </div>

                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-950 font-mono font-bold text-[10px] shrink-0">
                            {assignedCount}টি আইটেম
                          </span>
                        </div>

                        <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-amber-200/60">
                          <button
                            type="button"
                            onClick={() => handleOpenEditFolder(f)}
                            className="p-1 text-slate-600 hover:text-slate-900 hover:bg-amber-100 rounded cursor-pointer"
                            title="এডিট করুন"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteFolderId === f.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteFolder(f.id)}
                                className="px-2 py-0.5 bg-red-600 text-white rounded text-[10px] font-bold cursor-pointer"
                              >
                                নিশ্চিত মুছুন
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFolderId(null)}
                                className="px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                              >
                                না
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteFolderId(f.id)}
                              className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded cursor-pointer"
                              title="ডিলিট করুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Navigation Menu Management (Main Menu vs Submenu Hierarchy & Order) */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                  <div>
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <FolderTree className="w-4 h-4 text-emerald-800" />
                      <span>মেইন নেভিগেশন মেন্যু বিন্যাস</span>
                    </h4>
                  </div>

                  {confirmResetMenu ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetMenuItems}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs cursor-pointer"
                      >
                        নিশ্চিত রিসেট করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetMenu(false)}
                        className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-xl font-bold text-xs cursor-pointer"
                      >
                        বাতিল
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmResetMenu(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>ডিফল্ট মেন্যুতে ফেরত নিন</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2.5 pt-1">
                  {menuItems.map((item, index) => {
                    const isSubmenu = Boolean(
                      (item.parentGroup && item.parentGroup !== 'none') ||
                      item.parentId ||
                      item.folderId
                    );

                    let currentValue = 'none';
                    if (item.folderId) {
                      currentValue = `folder:${item.folderId}`;
                    } else if (item.parentId) {
                      currentValue = `item:${item.parentId}`;
                    } else if (item.parentGroup && item.parentGroup !== 'none') {
                      currentValue = `folder:${item.parentGroup}`;
                    }

                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 rounded-xl border transition-all ${
                          !isSubmenu
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-amber-50/40 border-amber-200/90'
                        } flex flex-col md:flex-row md:items-center justify-between gap-3`}
                      >
                        {/* Left: Position & Status Badge */}
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveMenuItem(index, 'up')}
                              disabled={index === 0}
                              className="p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-30 rounded cursor-pointer"
                              title="উপরে নিন"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveMenuItem(index, 'down')}
                              disabled={index === menuItems.length - 1}
                              className="p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-30 rounded cursor-pointer"
                              title="নিচে নিন"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-mono text-slate-500 font-bold w-5 text-center">
                            {index + 1}.
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[11px] ${
                              !isSubmenu
                                ? 'bg-[#005A43] text-white'
                                : 'bg-amber-700 text-white'
                            }`}
                          >
                            {!isSubmenu ? 'রুট মেইন মেন্যু' : 'সাব-মেন্যু'}
                          </span>
                        </div>

                        {/* Middle: Name Input in Bangla & English */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-w-0">
                          <div>
                            <input
                              type="text"
                              value={item.labelBn}
                              onChange={(e) => handleMenuItemChange(item.id, 'labelBn', e.target.value)}
                              placeholder="মেন্যু নাম (বাংলা)"
                              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold text-slate-900"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              value={item.labelEn}
                              onChange={(e) => handleMenuItemChange(item.id, 'labelEn', e.target.value)}
                              placeholder="Menu Name (English)"
                              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700"
                            />
                          </div>
                        </div>

                        {/* Right: Parent Selector Dropdown & Visibility */}
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={currentValue}
                            onChange={(e) => handleMenuItemChange(item.id, 'parentGroup', e.target.value)}
                            className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold text-slate-800 text-xs max-w-[210px]"
                          >
                            <option value="none">মেইন মেন্যু বার (স্বাধীন রুট)</option>
                            <optgroup label="কাস্টম ফোল্ডারের সাব-মেন্যু">
                              {customFolders.map((f) => (
                                <option key={f.id} value={`folder:${f.id}`}>
                                  {f.labelBn}
                                </option>
                              ))}
                            </optgroup>
                            <optgroup label="↳ অন্য কোনো মেন্যুর সাব-মেন্যু">
                              {rootMenuItems
                                .filter((m) => m.id !== item.id)
                                .map((m) => (
                                  <option key={m.id} value={`item:${m.id}`}>
                                    ↳ {m.labelBn}-এর সাব-মেন্যু
                                  </option>
                                ))}
                            </optgroup>
                          </select>

                          <button
                            type="button"
                            onClick={() => handleMenuItemChange(item.id, 'visible', !item.visible)}
                            className={`p-2 rounded-lg border font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                              item.visible
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200'
                                : 'bg-slate-100 text-slate-400 border-slate-300 hover:bg-slate-200'
                            }`}
                            title={item.visible ? 'মেন্যুতে দৃশ্যমান' : 'মেন্যুতে অদৃশ্য'}
                          >
                            {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ===================== SUB-TAB 2B: TOP BAR MENU ===================== */}
          {menuSubTab === 'top_menu' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
              {/* Active / Disabled Status Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">টপ বার মেন্যু সক্রিয়তা (Status)</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        showTopMenu
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      {showTopMenu ? '● সক্রিয় (Active)' : '○ নিষ্ক্রিয় (Disabled)'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    ইউজার চাইলে টপ বার মেন্যু অ্যাকটিভ রাখতে পারে অথবা ডিজেবল করতে পারে। ডিজেবল থাকলে ওয়েবসাইটে শীর্ষ লিংকগুলো প্রদর্শিত হবে না।
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTopMenu(!showTopMenu)}
                  className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer transition-colors shadow-2xs shrink-0 ${
                    showTopMenu
                      ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
                      : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                  }`}
                >
                  {showTopMenu ? '✓ অ্যাকটিভ (সক্রিয়)' : '✕ ডিজেবল (নিষ্ক্রিয়)'}
                </button>
              </div>

              {!showTopMenu && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs font-semibold">
                  টপ বার মেন্যু বর্তমানে নিষ্ক্রিয় (ডিজেবল) করা আছে। ওয়েবসাইটের শীর্ষবারে এই লিংকগুলো প্রদর্শিত হবে না। পুনরায় চালু করতে উপরের বাটনে ক্লিক করুন।
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-emerald-800" />
                    <span>ওয়েবসাইট টপ বার লিংক ম্যানেজমেন্ট (শীর্ষ স্ট্রিপ)</span>
                  </h4>
                  <p className="text-slate-500 text-xs mt-0.5">
                    ওয়েবসাইটের একেবারে উপরে প্রদর্শিত কুইক লিংক ও শর্টকাট বোতামসমূহ নিয়ন্ত্রণ করুন।
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newId = `top-${Date.now()}`;
                    setTopMenuItems((prev) => [
                      ...prev,
                      { id: newId, labelBn: 'নতুন লিংক', url: '#', visible: true, order: prev.length + 1 }
                    ]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs cursor-pointer shadow-2xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>নতুন লিংক যোগ করুন</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {topMenuItems.map((tItem, idx) => (
                  <div
                    key={tItem.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                      <input
                        type="text"
                        value={tItem.labelBn}
                        onChange={(e) =>
                          setTopMenuItems((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, labelBn: e.target.value } : item))
                          )
                        }
                        placeholder="লিংক নাম (বাংলা)"
                        className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                      />
                      <input
                        type="text"
                        value={tItem.url}
                        onChange={(e) =>
                          setTopMenuItems((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item))
                          )
                        }
                        placeholder="URL (লিংক ঠিকানা)"
                        className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-mono text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setTopMenuItems((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, visible: !item.visible } : item))
                          )
                        }
                        className={`p-2 rounded-lg border font-bold cursor-pointer ${
                          tItem.visible
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : 'bg-slate-200 text-slate-500 border-slate-300'
                        }`}
                        title={tItem.visible ? 'দৃশ্যমান' : 'লুকানো'}
                      >
                        {tItem.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setTopMenuItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===================== SUB-TAB 2C: FOOTER MENU ===================== */}
          {menuSubTab === 'footer_menu' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-800" />
                    <span>ফুটার বটম বার লিংক (ডাউন ফুটার নেভিগেশন)</span>
                  </h4>
                  <p className="text-slate-500 text-xs mt-0.5">
                    ফুটারের নিচের অংশে প্রদর্শিত কুইক লিংক মেন্যু পরিচালনা করুন।
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newId = `foot-${Date.now()}`;
                    setFooterMenuItems((prev) => [
                      ...prev,
                      { id: newId, labelBn: 'নতুন ফুটার লিংক', url: '/', visible: true, order: prev.length + 1 }
                    ]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs cursor-pointer shadow-2xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>নতুন লিংক যোগ করুন</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {footerMenuItems.map((fItem, idx) => (
                  <div
                    key={fItem.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                      <input
                        type="text"
                        value={fItem.labelBn}
                        onChange={(e) =>
                          setFooterMenuItems((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, labelBn: e.target.value } : item))
                          )
                        }
                        placeholder="লিংক নাম (বাংলা)"
                        className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                      />
                      <input
                        type="text"
                        value={fItem.url}
                        onChange={(e) =>
                          setFooterMenuItems((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item))
                          )
                        }
                        placeholder="URL (যেমন: /notices/ বা https://)"
                        className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-mono text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setFooterMenuItems((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, visible: !item.visible } : item))
                          )
                        }
                        className={`p-2 rounded-lg border font-bold cursor-pointer ${
                          fItem.visible
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : 'bg-slate-200 text-slate-500 border-slate-300'
                        }`}
                        title={fItem.visible ? 'দৃশ্যমান' : 'লুকানো'}
                      >
                        {fItem.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setFooterMenuItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ======================= TAB 3: FOOTER & BRANDING ======================== */}
      {/* ========================================================================= */}
      {activeMainTab === 'footer' && (
        <div className="space-y-6">
          {/* Sub-Section 3A: About Institution Footer Widget & Button Badges */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 font-black text-slate-900 text-sm border-b pb-3">
              <Globe className="w-4 h-4 text-emerald-800" />
              <span>প্রতিষ্ঠান সম্পর্কে উইজেট ও কাস্টম বাটন ব্যাজ (About Widget & Badges)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1 text-slate-800">
                  ফুটার প্রতিষ্ঠান বিবরণী টেক্সট (১-২ প্যারাগ্রাফ)
                </label>
                <textarea
                  rows={4}
                  value={hfForm.footerAboutTextBn || ''}
                  onChange={(e) => setHfForm({ ...hfForm, footerAboutTextBn: e.target.value })}
                  placeholder="প্রতিষ্ঠান সম্পর্কিত সংক্ষিপ্ত বিবরণ লিখুন..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 text-xs leading-relaxed"
                />
              </div>

              <div>
                <ImageUploader
                  label="ফুটার কাস্টম লোগো (ঐচ্ছিক)"
                  value={hfForm.footerCustomLogoUrl || ''}
                  onChange={(val) => setHfForm({ ...hfForm, footerCustomLogoUrl: val })}
                  previewShape="circle"
                  maxWidth={300}
                  helperText="খালি রাখলে মূল প্রাতিষ্ঠানিক লোগো স্বয়ংক্রিয়ভাবে ব্যবহৃত হবে।"
                />
              </div>
            </div>

            {/* Custom Button Badges (EIIN, School Code, Est Date, etc.) */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-slate-900 text-xs">
                    ফুটার পরিচিতি বাটন ব্যাজ (Custom Badges)
                  </h5>
                  <p className="text-[11px] text-slate-500">
                    ইআইআইএন ও কোডের পাশাপাশি নতুন বাটন ব্যাজ যোগ ও পরিবর্তন করুন।
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newId = `badge-${Date.now()}`;
                    setFooterBadges((prev) => [
                      ...prev,
                      { id: newId, labelBn: 'নতুন ব্যাজ', valueBn: '১০০%' }
                    ]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>নতুন বাটন ব্যাজ যোগ করুন</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {footerBadges.map((badge, bIdx) => (
                  <div
                    key={badge.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                  >
                    <div className="grid grid-cols-2 gap-1.5 flex-1 min-w-0">
                      <input
                        type="text"
                        value={badge.labelBn}
                        onChange={(e) =>
                          setFooterBadges((prev) =>
                            prev.map((b, i) => (i === bIdx ? { ...b, labelBn: e.target.value } : b))
                          )
                        }
                        placeholder="লেবেল (যেমন: EIIN)"
                        className="px-2 py-1 border border-slate-300 rounded bg-white font-semibold text-xs"
                      />
                      <input
                        type="text"
                        value={badge.valueBn}
                        onChange={(e) =>
                          setFooterBadges((prev) =>
                            prev.map((b, i) => (i === bIdx ? { ...b, valueBn: e.target.value } : b))
                          )
                        }
                        placeholder="মান (যেমন: ১০৫৮৭৬)"
                        className="px-2 py-1 border border-slate-300 rounded bg-white font-mono font-bold text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setFooterBadges((prev) => prev.filter((_, i) => i !== bIdx))}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer shrink-0"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sub-Section 3B: Quick Internal Pages & Official Gov Links */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Internal Pages */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                  <Layers className="w-4 h-4 text-emerald-800" />
                  <span>গুরুত্বপূর্ণ পাতা (Quick Links)</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newId = `ql-${Date.now()}`;
                    setFooterQuickLinks((prev) => [
                      ...prev,
                      { id: newId, titleBn: 'নতুন পাতা', route: '/' }
                    ]);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-bold rounded-lg text-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> যোগ করুন
                </button>
              </div>

              <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                {footerQuickLinks.map((qLink, qIdx) => (
                  <div key={qLink.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={qLink.titleBn}
                      onChange={(e) =>
                        setFooterQuickLinks((prev) =>
                          prev.map((item, i) => (i === qIdx ? { ...item, titleBn: e.target.value } : item))
                        )
                      }
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-semibold"
                    />
                    <select
                      value={qLink.route}
                      onChange={(e) =>
                        setFooterQuickLinks((prev) =>
                          prev.map((item, i) => (i === qIdx ? { ...item, route: e.target.value } : item))
                        )
                      }
                      className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-mono text-[11px]"
                    >
                      <option value="/">/</option>
                      <option value="/about/">/about/</option>
                      <option value="/teachers/">/teachers/</option>
                      <option value="/committee/">/committee/</option>
                      <option value="/students/">/students/</option>
                      <option value="/notices/">/notices/</option>
                      <option value="/academics/">/academics/</option>
                      <option value="/facilities/">/facilities/</option>
                      <option value="/charter/">/charter/</option>
                      <option value="/gallery/">/gallery/</option>
                      <option value="/admission/">/admission/</option>
                      <option value="/contact/">/contact/</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setFooterQuickLinks((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Gov Links */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                  <ExternalLink className="w-4 h-4 text-emerald-800" />
                  <span>সরকারি শিক্ষা বাতায়ন লিংক (Gov Links)</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newId = `gov-${Date.now()}`;
                    setFooterGovLinks((prev) => [
                      ...prev,
                      { id: newId, titleBn: 'নতুন সরকারি লিংক', url: 'https://' }
                    ]);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-bold rounded-lg text-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> যোগ করুন
                </button>
              </div>

              <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                {footerGovLinks.map((gLink, gIdx) => (
                  <div key={gLink.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={gLink.titleBn}
                      onChange={(e) =>
                        setFooterGovLinks((prev) =>
                          prev.map((item, i) => (i === gIdx ? { ...item, titleBn: e.target.value } : item))
                        )
                      }
                      placeholder="নাম"
                      className="w-1/2 px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-semibold"
                    />
                    <input
                      type="url"
                      value={gLink.url}
                      onChange={(e) =>
                        setFooterGovLinks((prev) =>
                          prev.map((item, i) => (i === gIdx ? { ...item, url: e.target.value } : item))
                        )
                      }
                      placeholder="https://"
                      className="w-1/2 px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-mono text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => setFooterGovLinks((prev) => prev.filter((_, i) => i !== gIdx))}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sub-Section 3C: Down Footer (Bottom Bar) & Softdows Attribution */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 font-black text-slate-900 text-sm border-b pb-3">
              <Globe className="w-4 h-4 text-emerald-800" />
              <span>ডাউন ফুটার (Bottom Bar) কনফিগারেশন ও ডেভেলপার তথ্য</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold mb-1 text-slate-800">ডাউন ফুটার প্রদর্শন মোড</label>
                <select
                  value={hfForm.downFooterMode || 'both'}
                  onChange={(e) =>
                    setHfForm({
                      ...hfForm,
                      downFooterMode: e.target.value as HeaderFooterConfig['downFooterMode']
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold"
                >
                  <option value="both">উভয়টি (ফুটার মেন্যু ও ডেভেলপার ক্রেডিট)</option>
                  <option value="developer">শুধুমাত্র ডেভেলপার ক্রেডিট (Softdows)</option>
                  <option value="footer_menu">শুধুমাত্র ফুটার মেন্যু লিংক</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-800">ডেভেলপার ব্র্যান্ড নাম</label>
                <input
                  type="text"
                  value={hfForm.developerBrandName}
                  onChange={(e) => setHfForm({ ...hfForm, developerBrandName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-800">ডেভেলপার ওয়েবসাইট লিংক</label>
                <input
                  type="url"
                  value={hfForm.developerUrl}
                  onChange={(e) => setHfForm({ ...hfForm, developerUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-slate-700">ডেভেলপার ট্যাগলাইন</label>
              <input
                type="text"
                value={hfForm.developerTaglineBn}
                onChange={(e) => setHfForm({ ...hfForm, developerTaglineBn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>

            {/* Official Claim & Legal Disclaimer Box */}
            <div className="pt-3 border-t border-slate-100 space-y-4">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hfForm.enableClaimSection}
                  onChange={(e) => setHfForm({ ...hfForm, enableClaimSection: e.target.checked })}
                  className="w-4 h-4 accent-emerald-700"
                />
                <span className="font-bold text-slate-900">
                  ফুটারে ‘বিনামূল্যে অফিশিয়াল ওয়েবসাইট ক্লেইম ও আইনি দায়মুক্তি’ সেকশন প্রদর্শন করুন
                </span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1 text-slate-700">ক্লেইম ব্যাজ শিরোনাম</label>
                  <input
                    type="text"
                    value={hfForm.claimBadgeBn}
                    onChange={(e) => setHfForm({ ...hfForm, claimBadgeBn: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-slate-700">ক্লেইম বাটন টেক্সট</label>
                  <input
                    type="text"
                    value={hfForm.claimButtonLabelBn}
                    onChange={(e) => setHfForm({ ...hfForm, claimButtonLabelBn: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700">ক্লেইম মেইন শিরোনাম</label>
                <input
                  type="text"
                  value={hfForm.claimTitleBn}
                  onChange={(e) => setHfForm({ ...hfForm, claimTitleBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700">ক্লেইম বিস্তারিত বিবরণী</label>
                <textarea
                  rows={3}
                  value={hfForm.claimTextBn}
                  onChange={(e) => setHfForm({ ...hfForm, claimTextBn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 leading-relaxed text-xs"
                />
              </div>

              {/* Legal Terms Points */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-900">আইনি ধারা ও শর্তাবলী পয়েন্টসমূহ</label>
                  <button
                    type="button"
                    onClick={handleAddTerm}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-900 rounded-md font-bold text-[11px] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> নতুন ধারা যোগ করুন
                  </button>
                </div>
                {(hfForm.legalTermsPointsBn || []).map((pt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pt}
                      onChange={(e) => handleTermChange(idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTerm(idx)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
