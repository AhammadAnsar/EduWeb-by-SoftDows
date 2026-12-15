import React, { useState, useEffect, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { PageRoute } from '../../types/school';
import { defaultMenuItems } from '../../data/defaultSchoolData';
import {
  Phone,
  Mail,
  ShieldCheck,
  Menu,
  X,
  GraduationCap,
  Home,
  Landmark,
  Bell,
  Users2,
  Users,
  Building2,
  Image,
  FileCheck,
  BookOpen,
  ClipboardEdit,
  PhoneCall,
  LockKeyhole,
  CalendarDays,
  Award,
  Laptop,
  History,
  ChevronDown,
  Compass,
  Layers,
  FileText,
  Clock,
  CalendarCheck,
  ClipboardCheck,
  Library,
  FolderDown,
  CreditCard
} from 'lucide-react';

interface HeaderProps {
  activePage?: PageRoute;
  onNavigate?: (page: PageRoute) => void;
}

const toBanglaDigits = (num: number | string): string => {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num ?? '').replace(/\d/g, (d) => bnDigits[Number(d)]);
};

const getTodayBanglaDate = (): string => {
  try {
    return new Intl.DateTimeFormat('bn-BD', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
  } catch {
    return 'মঙ্গলবার, ২০ অক্টোবর ২০২৬';
  }
};

export const Header: React.FC<HeaderProps> = ({ activePage, onNavigate }) => {
  const { data, currentRoute, navigateTo } = useSchool();
  const { profile, headerFooter } = data;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Smart Hide-on-Scroll-Down / Show-on-Scroll-Up Sticky Header State
  const headerRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const targetWin = headerRef.current?.ownerDocument?.defaultView || window;
    const handleScroll = () => {
      const currentScrollY = targetWin.scrollY;
      if (currentScrollY <= 60) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY.current + 6 && !mobileMenuOpen) {
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY.current - 6) {
        setIsVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    targetWin.addEventListener('scroll', handleScroll, { passive: true });
    return () => targetWin.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  const activeRoute = activePage || currentRoute;
  const handleNavClick = (page: PageRoute) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      navigateTo(page);
    }
    setMobileMenuOpen(false);
  };

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpandedDropdowns, setMobileExpandedDropdowns] = useState<Record<string, boolean>>({});

  const toggleMobileDropdown = (label: string) => {
    setMobileExpandedDropdowns((prev) => ({
      ...prev,
      [label]: !prev[label]
    }));
  };

  type NavLink = {
    type: 'link';
    id: PageRoute;
    label: string;
    icon: React.ReactNode;
  };

  type NavDropdown = {
    type: 'dropdown';
    label: string;
    targetRoute?: PageRoute;
    icon: React.ReactNode;
    children: {
      id: PageRoute;
      label: string;
      icon: React.ReactNode;
    }[];
  };

  const menuItemsToUse = data.menuItems && data.menuItems.length > 0 ? data.menuItems : defaultMenuItems;

  const getNavIcon = (iconName: string) => {
    const iconClass = 'w-3.5 h-3.5 shrink-0';
    switch (iconName) {
      case 'Home':
        return <Home className={iconClass} />;
      case 'Landmark':
        return <Landmark className={iconClass} />;
      case 'GraduationCap':
        return <GraduationCap className={iconClass} />;
      case 'Users2':
        return <Users2 className={iconClass} />;
      case 'BookOpen':
        return <BookOpen className={iconClass} />;
      case 'ClipboardEdit':
        return <ClipboardEdit className={iconClass} />;
      case 'Bell':
        return <Bell className={iconClass} />;
      case 'Award':
        return <Award className={iconClass} />;
      case 'Users':
        return <Users className={iconClass} />;
      case 'Building2':
        return <Building2 className={iconClass} />;
      case 'FileCheck':
        return <FileCheck className={iconClass} />;
      case 'Image':
        return <Image className={iconClass} />;
      case 'PhoneCall':
        return <PhoneCall className={iconClass} />;
      case 'Laptop':
        return <Laptop className={iconClass} />;
      case 'History':
        return <History className={iconClass} />;
      case 'Compass':
        return <Compass className={iconClass} />;
      case 'Layers':
        return <Layers className={iconClass} />;
      case 'FileText':
        return <FileText className={iconClass} />;
      case 'Clock':
        return <Clock className={iconClass} />;
      case 'CalendarCheck':
        return <CalendarCheck className={iconClass} />;
      case 'CalendarDays':
        return <CalendarDays className={iconClass} />;
      case 'ClipboardCheck':
        return <ClipboardCheck className={iconClass} />;
      case 'Library':
        return <Library className={iconClass} />;
      case 'ShieldCheck':
        return <ShieldCheck className={iconClass} />;
      case 'FolderDown':
        return <FolderDown className={iconClass} />;
      case 'CreditCard':
        return <CreditCard className={iconClass} />;
      default:
        return <BookOpen className={iconClass} />;
    }
  };

  type NavItem = NavLink | NavDropdown;

  const buildDynamicNavItems = (): NavItem[] => {
    const visibleItems = [...menuItemsToUse]
      .filter((m) => m.visible !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    // Custom folders from CMS configuration (with fallback defaults)
    const customFolders =
      headerFooter?.customMenuFolders && headerFooter.customMenuFolders.length > 0
        ? headerFooter.customMenuFolders
        : [
            { id: 'folder-about', labelBn: 'প্রতিষ্ঠান পরিচিতি', order: 1, iconName: 'Landmark' },
            { id: 'folder-academic', labelBn: 'একাডেমিক ও ভর্তি', order: 2, iconName: 'BookOpen' },
            { id: 'folder-students', labelBn: 'শিক্ষার্থী কর্নার', order: 3, iconName: 'Users' },
            { id: 'folder-more', labelBn: 'অন্যান্য তথ্য', order: 4, iconName: 'Building2' }
          ];

    // Helper folder lookup map
    const folderMap = new Map<string, { label: string; icon: React.ReactNode }>();
    customFolders.forEach((f) => {
      folderMap.set(f.id, { label: f.labelBn, icon: getNavIcon(f.iconName || 'Folder') });
      if (f.id.startsWith('folder-')) {
        folderMap.set(f.id.replace('folder-', ''), { label: f.labelBn, icon: getNavIcon(f.iconName || 'Folder') });
      }
    });

    const mainList: NavItem[] = [];
    const seenItems = new Set<string>();

    visibleItems.forEach((item) => {
      if (seenItems.has(item.id)) return;

      const isChildOfAnotherItem = Boolean(item.parentId);
      const isAssignedToFolder = Boolean(item.folderId || (item.parentGroup && item.parentGroup !== 'none'));

      // Case 1: Independent Root Menu Item
      if (!isChildOfAnotherItem && !isAssignedToFolder) {
        seenItems.add(item.id);

        // Check if other visible items have this item as their parentId!
        const directChildren = visibleItems.filter((c) => c.parentId === item.id);
        if (directChildren.length > 0) {
          // Direct parent with children: Hover opens submenu dropdown; clicking navigates to parent page!
          mainList.push({
            type: 'dropdown',
            label: item.labelBn,
            targetRoute: item.route as PageRoute,
            icon: getNavIcon(item.iconName),
            children: directChildren.map((c) => {
              seenItems.add(c.id);
              return {
                id: c.route as PageRoute,
                label: c.labelBn,
                icon: getNavIcon(c.iconName)
              };
            })
          });
        } else {
          mainList.push({
            type: 'link',
            id: item.route as PageRoute,
            label: item.labelBn,
            icon: getNavIcon(item.iconName)
          });
        }
      } else if (isAssignedToFolder && !isChildOfAnotherItem) {
        // Case 2: Custom Folder Dropdown
        const folderKey = item.folderId || item.parentGroup || '';
        const folderMeta = folderMap.get(folderKey) || {
          label: item.parentGroupLabelBn || 'মেন্যু',
          icon: <ChevronDown className="w-3.5 h-3.5 shrink-0" />
        };

        const folderChildren = visibleItems.filter(
          (c) =>
            !seenItems.has(c.id) &&
            ((c.folderId && c.folderId === folderKey) ||
              (c.parentGroup && c.parentGroup === folderKey) ||
              (folderKey.startsWith('folder-') && c.parentGroup === folderKey.replace('folder-', '')) ||
              (!folderKey.startsWith('folder-') && c.folderId === `folder-${folderKey}`))
        );

        if (folderChildren.length > 0) {
          folderChildren.forEach((c) => seenItems.add(c.id));
          mainList.push({
            type: 'dropdown',
            label: folderMeta.label,
            targetRoute: folderChildren[0]?.route as PageRoute,
            icon: folderMeta.icon,
            children: folderChildren.map((c) => ({
              id: c.route as PageRoute,
              label: c.labelBn,
              icon: getNavIcon(c.iconName)
            }))
          });
        }
      }
    });

    return mainList;
  };

  const navigationItems = buildDynamicNavItems();

  const flatNavItems = [...menuItemsToUse]
    .filter((m) => m.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((item) => ({
      id: item.route,
      label: item.labelBn,
      icon: getNavIcon(item.iconName)
    }));

  const desktopTitleSizeClass = {
    md: 'md:text-2xl lg:text-3xl leading-[1.4]',
    lg: 'md:text-3xl lg:text-[36px] leading-[1.4]',
    xl: 'md:text-3xl lg:text-[40px] xl:text-[44px] leading-[1.4]',
    '2xl': 'md:text-4xl lg:text-[44px] xl:text-[48px] leading-[1.4]'
  }[headerFooter?.titleSizeDesktop || 'xl'];

  // Mobile Institutional Title Size: Controlled dynamically via CMS
  const mobileTitleSizeConfig: Record<string, string> = {
    xs: 'clamp(0.85rem, 3.6vw, 1.05rem)',  // Extra Small (13.5px - 16.5px)
    sm: 'clamp(1.0rem, 4.3vw, 1.25rem)',   // Small (16px - 20px)
    md: 'clamp(1.15rem, 5.0vw, 1.45rem)',  // Medium (18.5px - 23px - default)
    lg: 'clamp(1.32rem, 5.8vw, 1.7rem)',   // Large (21px - 27px)
    xl: 'clamp(1.5rem, 6.6vw, 1.95rem)'    // Extra Large (24px - 31px)
  };

  const selectedMobileSize = headerFooter?.titleSizeMobile || 'md';
  const mobileTitleFontSize = mobileTitleSizeConfig[selectedMobileSize] || mobileTitleSizeConfig.md;

  const legacyDesktopPxMap: Record<string, number> = {
    sm: 48,
    md: 56,
    lg: 72,
    xl: 88
  };
  const desktopLogoPx =
    headerFooter?.logoSizePx && headerFooter.logoSizePx >= 36
      ? Number(headerFooter.logoSizePx)
      : legacyDesktopPxMap[headerFooter?.logoSizeDesktop || 'lg'] || 72;

  const mobileLogoPx =
    headerFooter?.logoSizeMobilePx && headerFooter.logoSizeMobilePx >= 28
      ? Number(headerFooter.logoSizeMobilePx)
      : Math.max(38, Math.min(68, Math.round(desktopLogoPx * 0.66)));

  const isTransparentLogo = headerFooter?.logoDisplayMode === 'transparent';

  const headerPaddingClass = {
    compact: 'py-2.5 md:py-3',
    normal: 'py-3 md:py-4',
    spacious: 'py-3.5 md:py-6'
  }[headerFooter?.headerPadding || 'normal'];

  const menuStyle = headerFooter?.menuStyle || 'emerald_solid';

  const getNavInlineStyle = (): React.CSSProperties => {
    if (menuStyle === 'white_bordered' || menuStyle === 'dark_slate') {
      return {};
    }
    return {
      backgroundColor: 'var(--theme-primary)'
    };
  };

  const navBarBgClass =
    {
      emerald_solid: 'text-white border-t border-white/15',
      crimson_accent: 'text-white border-t-2 border-red-600',
      dark_slate: 'bg-slate-900 text-white border-t border-slate-800',
      white_bordered: 'bg-slate-50 text-slate-800 border-t border-slate-200'
    }[menuStyle] || 'text-white border-t border-white/15';

  const getDesktopMenuItemClass = (isActive: boolean) => {
    if (menuStyle === 'white_bordered') {
      return isActive
        ? 'bg-slate-900 text-white font-semibold shadow-2xs'
        : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-950';
    }
    return isActive
      ? 'bg-white text-slate-950 font-semibold shadow-2xs'
      : 'text-white/95 hover:bg-white/15 hover:text-white';
  };

  const menuTextSizeClass = {
    sm: 'text-[11.5px] xl:text-[12.5px]',
    base: 'text-[12px] xl:text-[13px]',
    lg: 'text-[12.5px] xl:text-[13.5px]'
  }[headerFooter?.menuFontSize || 'base'];

  const showMenuIcons = headerFooter?.showMenuIcons ?? true;
  const showEmsButton = headerFooter?.showEmsBtn ?? true;
  const emsLabel = headerFooter?.emsBtnLabelBn || 'ইএমএস লগইন';
  const emsUrl = headerFooter?.emsBtnUrl || 'https://biddalok.nicetrix.com/app';
  const todayBanglaDate = getTodayBanglaDate();

  return (
    <header
      ref={headerRef}
      className={`w-full bg-white shadow-2xs sticky top-0 z-40 border-b border-slate-200 transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Mobile Top Bar: Left = Today's Date in Bangla, Right = EMS Login with Icon */}
      <div
        style={{ backgroundColor: 'var(--theme-primary-dark)' }}
        className="md:hidden text-white text-[11px] py-1.5 px-3 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-white/90 font-medium truncate">
            <CalendarDays className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">{todayBanglaDate}</span>
          </div>

          {showEmsButton && (
            <a
              href={emsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-[10.5px] shadow-2xs shrink-0"
            >
              <LockKeyhole className="w-3 h-3 text-slate-900 stroke-[2.4]" />
              <span>{emsLabel}</span>
            </a>
          )}
        </div>
      </div>

      {/* Top Official Identification Bar - Desktop Only */}
      <div
        style={{ backgroundColor: 'var(--theme-primary-dark)' }}
        className="hidden md:block text-white text-xs py-1.5 px-4 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2 font-mono tabular-nums">
          <div className="flex items-center flex-wrap gap-3 md:gap-4 font-sans">
            <span className="flex items-center gap-1.5 font-semibold text-amber-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>ইআইআইএন: {toBanglaDigits(profile.eiin)}</span>
            </span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="text-white/90">
              বিদ্যালয় কোড: {toBanglaDigits(profile.schoolCode)}
            </span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="text-white/90">
              প্রতিষ্ঠাকাল: {toBanglaDigits(profile.estDate)}
            </span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="text-white/90">এমপিও স্ট্যাটাস: {profile.mpoStatus}</span>
            <span className="text-white/90 hidden lg:inline-flex items-center gap-1.5 border-l border-white/20 pl-4">
              <CalendarDays className="w-3.5 h-3.5 text-amber-300" />
              <span>{todayBanglaDate}</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {headerFooter?.showTopMenu !== false &&
              headerFooter?.topMenuItems &&
              headerFooter.topMenuItems.filter((t) => t.visible !== false).length > 0 && (
              <div className="flex items-center gap-3 border-r border-white/20 pr-4">
                {headerFooter.topMenuItems
                  .filter((t) => t.visible !== false)
                  .map((t) => (
                    <a
                      key={t.id}
                      href={t.url}
                      target={t.openInNewTab ? '_blank' : '_self'}
                      rel="noopener noreferrer"
                      className="text-white/90 hover:text-amber-300 font-sans font-medium text-xs transition-colors"
                    >
                      {t.labelBn}
                    </a>
                  ))}
              </div>
            )}
            <a
              href={`tel:${profile.phone}`}
              className="flex items-center gap-1 hover:text-amber-300 transition-colors"
            >
              <Phone className="w-3 h-3" />
              <span>{toBanglaDigits(profile.phone)}</span>
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-1 hover:text-amber-300 transition-colors"
            >
              <Mail className="w-3 h-3" />
              <span>{profile.email}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Institutional Banner — Crisp Editorial Masthead */}
      <div className="bg-white border-b border-slate-200">
        <div className={`max-w-7xl mx-auto px-3 sm:px-4 ${headerPaddingClass}`}>
        {/* MOBILE VIEW: Centered Logo + Single-Line Shrink-to-Fit Name + Centered Address + Right Hamburger */}
        <div className="flex md:hidden items-center justify-between gap-2 relative">
          <button
            onClick={() => handleNavClick('/')}
            style={
              isTransparentLogo
                ? { height: `${mobileLogoPx}px` }
                : { width: `${mobileLogoPx}px`, height: `${mobileLogoPx}px` }
            }
            className={
              isTransparentLogo
                ? 'flex items-center justify-center shrink-0 cursor-pointer bg-transparent p-0 border-0'
                : 'rounded-full bg-white border border-slate-200 flex items-center justify-center p-1 shrink-0 shadow-2xs cursor-pointer'
            }
            aria-label="প্রচ্ছদ"
          >
            <img
              src={profile.logoUrl || undefined}
              alt={profile.nameBn}
              style={
                isTransparentLogo
                  ? {
                      height: `${mobileLogoPx}px`,
                      width: 'auto',
                      maxWidth: `${Math.round(mobileLogoPx * 1.75)}px`
                    }
                  : undefined
              }
              className={
                isTransparentLogo
                  ? 'h-full w-auto object-contain'
                  : 'w-full h-full object-contain rounded-full'
              }
            />
          </button>

          {/* Center Smart-Fit Name & Address (Dynamic Scaling + Multi-line Wrap) */}
          <div
            onClick={() => handleNavClick('/')}
            className="flex-1 min-w-0 text-center px-1 cursor-pointer"
          >
            <h1
              style={{ fontSize: mobileTitleFontSize }}
              className="font-bold text-slate-900 tracking-tight leading-snug pt-0.5 pb-0.5 break-words mx-auto"
            >
              {profile.nameBn}
            </h1>
            <p className="text-[11px] text-slate-600 leading-snug break-words">
              {profile.village}, {profile.upazila}, {profile.district}
            </p>
          </div>

          {/* Right Hamburger Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 shrink-0 cursor-pointer"
            aria-label="মেন্যু"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* DESKTOP VIEW: Row-Centered Large Bangla Name (No English Name) + Right Action Buttons */}
        <div className="hidden md:flex items-center justify-between gap-6">
          <div
            onClick={() => handleNavClick('/')}
            className="flex items-center gap-4 cursor-pointer group min-w-0"
          >
            {isTransparentLogo ? (
              <div
                style={{ height: `${desktopLogoPx}px` }}
                className="flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
              >
                <img
                  src={profile.logoUrl || undefined}
                  alt={profile.nameBn}
                  style={{
                    height: `${desktopLogoPx}px`,
                    width: 'auto',
                    maxWidth: `${Math.round(desktopLogoPx * 1.85)}px`
                  }}
                  className="h-full w-auto object-contain"
                />
              </div>
            ) : (
              <div
                style={{ width: `${desktopLogoPx}px`, height: `${desktopLogoPx}px` }}
                className="rounded-full bg-white border-2 border-slate-200 flex items-center justify-center p-1.5 shadow-inner shrink-0 group-hover:scale-105 transition-transform"
              >
                <img
                  src={profile.logoUrl || undefined}
                  alt={profile.nameBn}
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
            )}

            <div className="min-w-0 flex flex-col justify-center">
              <h1
                className={`${desktopTitleSizeClass} pt-1.5 pb-1 font-extrabold text-slate-900 tracking-tight transition-colors break-words leading-snug`}
              >
                {profile.nameBn}
              </h1>
              <p className="text-xs lg:text-sm text-slate-600 font-medium leading-snug break-words">
                ডাকঘর: {profile.postOffice} ({toBanglaDigits(profile.postCode)}), উপজেলা: {profile.upazila}, জেলা: {profile.district}
              </p>
            </div>
          </div>

          {/* Desktop Right Action Buttons: Admission Form, Upobritti Form & EMS Login */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleNavClick('/admission/form')}
              style={{ backgroundColor: 'var(--theme-primary)' }}
              className="px-3.5 py-2 rounded-lg hover:opacity-95 text-white font-semibold text-xs lg:text-[13px] transition-opacity flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4 text-emerald-200" />
              <span>ভর্তি ফরম</span>
            </button>

            <button
              onClick={() => handleNavClick('/upobritti/form')}
              className="px-3.5 py-2 rounded-lg bg-[#EDF5F2] hover:bg-emerald-100 text-[#005A43] border border-[#005A43]/25 font-semibold text-xs lg:text-[13px] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>উপবৃত্তি ফরম</span>
            </button>

            {showEmsButton && (
              <a
                href={emsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs lg:text-[13px] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                title="বিদ্যালোক ইএমএস লগইন"
              >
                <LockKeyhole className="w-3.5 h-3.5 text-emerald-300" />
                <span>{emsLabel}</span>
              </a>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Navigation Bar - Desktop (Boxed Layout Friendly with Unclipped Dropdowns & Left Alignment) */}
      <nav style={getNavInlineStyle()} className={`hidden md:block ${navBarBgClass} relative z-30`}>
        <div className="max-w-7xl mx-auto px-4">
          <ul className="flex items-center justify-start flex-wrap py-1.5 gap-1 md:gap-1.5 lg:gap-2">
            {navigationItems.map((item) => {
              if (item.type === 'link') {
                const isActive = activeRoute === item.id;
                return (
                  <li key={item.id} className="shrink-0">
                    <button
                      onClick={() => {
                        handleNavClick(item.id);
                        setOpenDropdown(null);
                      }}
                      className={`px-3 py-1.5 rounded-md ${menuTextSizeClass} whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${getDesktopMenuItemClass(
                        isActive
                      )}`}
                    >
                      {showMenuIcons && (
                        <span
                          style={
                            isActive && menuStyle !== 'white_bordered'
                              ? { color: 'var(--theme-primary)' }
                              : undefined
                          }
                          className={isActive ? '' : 'opacity-85'}
                        >
                          {item.icon}
                        </span>
                      )}
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              }

              // Dropdown Menu Item
              const isChildActive =
                item.targetRoute === activeRoute || item.children.some((c) => c.id === activeRoute);
              const isOpen = openDropdown === item.label;
              const isMegaDropdown = item.children.length > 6;

              return (
                <li
                  key={item.label}
                  className="relative shrink-0 group"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (item.targetRoute) {
                        handleNavClick(item.targetRoute);
                        setOpenDropdown(null);
                      } else if (item.children?.[0]?.id) {
                        handleNavClick(item.children[0].id);
                        setOpenDropdown(null);
                      } else {
                        setOpenDropdown(isOpen ? null : item.label);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-md ${menuTextSizeClass} whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${getDesktopMenuItemClass(
                      isChildActive
                    )}`}
                  >
                    {showMenuIcons && (
                      <span className={isChildActive ? '' : 'opacity-85'}>
                        {item.icon}
                      </span>
                    )}
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu Popup */}
                  <div
                    className={`absolute left-0 top-full pt-1.5 z-50 transition-all duration-200 ${
                      isOpen
                        ? 'opacity-100 visible translate-y-0 pointer-events-auto'
                        : 'opacity-0 invisible -translate-y-1 pointer-events-none'
                    }`}
                  >
                    <div
                      className={`${
                        isMegaDropdown
                          ? 'w-[min(460px,calc(100vw-2rem))]'
                          : 'w-[min(240px,calc(100vw-2rem))]'
                      } bg-slate-900/95 backdrop-blur-md text-white rounded-xl shadow-2xl border border-white/10 p-2`}
                    >
                      {isMegaDropdown && item.targetRoute && (
                        <button
                          type="button"
                          onClick={() => {
                            handleNavClick(item.targetRoute!);
                            setOpenDropdown(null);
                          }}
                          className={`w-full mb-1.5 pb-2 border-b border-white/10 flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            activeRoute === item.targetRoute
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-white/5 text-amber-300 hover:bg-white/15'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-left leading-snug">
                            {item.icon}
                            <span>মূল {item.label} ওভারভিউ পেইজ (সকল সেকশন)</span>
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-black/25 shrink-0">হাব পেইজ</span>
                        </button>
                      )}

                      <div className={isMegaDropdown ? 'grid grid-cols-1 sm:grid-cols-2 gap-1' : 'space-y-0.5'}>
                        {item.children.map((child) => {
                          const isChildSelected = activeRoute === child.id;
                          return (
                            <button
                              key={child.id}
                              onClick={() => {
                                handleNavClick(child.id);
                                setOpenDropdown(null);
                              }}
                              className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left cursor-pointer ${
                                isChildSelected
                                  ? 'bg-amber-400 text-slate-950 font-bold'
                                  : 'text-slate-200 hover:bg-white/15 hover:text-white'
                              }`}
                            >
                              <span className={`mt-0.5 shrink-0 ${isChildSelected ? 'text-slate-950' : 'text-amber-300'}`}>
                                {child.icon}
                              </span>
                              <span className="break-words leading-snug">{child.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div
          style={{ backgroundColor: 'var(--theme-primary)' }}
          className="md:hidden text-white border-t border-white/15 px-4 py-3 space-y-1.5 shadow-xl"
        >
          <div className="pb-2 mb-2 border-b border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/85 font-mono tabular-nums">
            <span>ইআইআইএন: {toBanglaDigits(profile.eiin)}</span>
            <span>কোড: {toBanglaDigits(profile.schoolCode)}</span>
            <span>স্থাপিত: {toBanglaDigits(profile.estDate)}</span>
          </div>
          {/* Mobile Hierarchical Navigation in 2-Column Grid with Accordion Sub-Menus */}
          <div className="grid grid-cols-2 gap-1.5 items-start">
            {navigationItems.map((item) => {
              if (item.type === 'link') {
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`col-span-1 text-left px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-between gap-1 cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : 'text-white/95 hover:bg-white/15'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {showMenuIcons && <span className="shrink-0">{item.icon}</span>}
                      <span className="break-words leading-tight">{item.label}</span>
                    </span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-950 shrink-0" />
                    )}
                  </button>
                );
              }

              // Dropdown Item with Accordion Sub-Menu (expands to col-span-2 when opened so sub-items fit comfortably)
              const isChildActive =
                item.targetRoute === activeRoute || item.children.some((c) => c.id === activeRoute);
              const isExpanded =
                mobileExpandedDropdowns[item.label] !== undefined
                  ? mobileExpandedDropdowns[item.label]
                  : false;

              return (
                <div
                  key={item.label}
                  className={`${
                    isExpanded ? 'col-span-2' : 'col-span-1'
                  } rounded-lg border transition-all overflow-hidden ${
                    isChildActive
                      ? 'bg-slate-950/70 border-amber-400/80'
                      : 'bg-black/20 border-white/15'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleMobileDropdown(item.label)}
                    aria-label={`${item.label} সাব-মেন্যু ${isExpanded ? 'সংকোচন' : 'প্রসারণ'} করুন`}
                    className={`w-full text-left px-2.5 py-2 text-xs font-semibold flex items-center justify-between gap-1 cursor-pointer transition-colors ${
                      isChildActive ? 'text-amber-300 font-bold' : 'text-white hover:text-amber-200'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {showMenuIcons && <span className="shrink-0">{item.icon}</span>}
                      <span className="break-words leading-tight">{item.label}</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-amber-300' : 'text-white/70'
                      }`}
                    />
                  </button>

                  {/* Expandable Sub-Menu Accordion */}
                  {isExpanded && (
                    <div className="bg-slate-950/95 border-t border-white/10 p-1.5 space-y-1 max-h-72 overflow-y-auto">
                      {item.targetRoute && (
                        <button
                          type="button"
                          onClick={() => handleNavClick(item.targetRoute!)}
                          className={`w-full text-left px-2 py-1.5 rounded-md text-[11px] font-bold flex items-center justify-between transition-colors cursor-pointer ${
                            activeRoute === item.targetRoute
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-amber-300 hover:bg-white/10'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <Layers className="w-3 h-3 shrink-0" />
                            <span className="break-words leading-snug">মূল {item.label}</span>
                          </span>
                        </button>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-0.5">
                        {item.children.map((child, cIdx) => {
                          const isChildSelected = activeRoute === child.id;
                          return (
                            <button
                              key={child.id}
                              onClick={() => handleNavClick(child.id)}
                              className={`w-full text-left px-2 py-1.5 rounded text-[11px] transition-all flex items-start gap-1.5 cursor-pointer ${
                                isChildSelected
                                  ? 'bg-amber-400 text-slate-950 font-bold shadow-xs'
                                  : 'text-slate-200 hover:bg-white/15 hover:text-white'
                              }`}
                            >
                              <span
                                className={`text-[10px] font-mono shrink-0 font-bold mt-0.5 ${
                                  isChildSelected ? 'text-slate-950' : 'text-amber-300'
                                }`}
                              >
                                {toBanglaDigits(cIdx + 1 < 10 ? `0${cIdx + 1}` : cIdx + 1)}.
                              </span>
                              <span className="break-words leading-snug">{child.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 mt-2 border-t border-white/15 grid grid-cols-2 gap-2">
            <button
              onClick={() => handleNavClick('/admission/form')}
              className="py-2.5 px-3 rounded-lg bg-white text-[#004433] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>ভর্তি ফরম (PDF)</span>
            </button>
            <button
              onClick={() => handleNavClick('/upobritti/form')}
              className="py-2.5 px-3 rounded-lg bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-white/25 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>উপবৃত্তি ফরম</span>
            </button>
          </div>
          {showEmsButton && (
            <div className="pt-1.5">
              <a
                href={emsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-lg bg-slate-950 text-white font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <LockKeyhole className="w-3.5 h-3.5 text-emerald-300" />
                <span>{emsLabel}</span>
              </a>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
