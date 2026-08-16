/**
 * SoftDows EduWeb - Main Public Header & Navigation Bar
 * Professional High-Contrast Left-Aligned Architecture:
 * - Desktop: Left -> Dynamic Logo + [Institution Name, Address (* ঠিকানা), Mobile (* মোবাইল নম্বর)] | Right -> Header Action Button + Search
 * - Mobile: Strictly Single Row [Left: Logo | Middle: Institution Name + Address & Phone | Right: Hamburger Menu]
 * - Followed by Left-Aligned Desktop Menu Bar & Left-Aligned "ঘোষণা" (Notice Ticker) Bar
 */

import React, { useState, useEffect, useRef } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { TopBar } from '@/src/components/public/TopBar';
import { NoticeTicker } from '@/src/components/public/NoticeTicker';
import { MenuItem } from '@/src/types';
import {
  Menu as MenuIcon,
  X,
  ChevronDown,
  Search,
  School,
  ExternalLink,
  Sparkles,
  ArrowRight,
  MapPin,
  Phone,
  GraduationCap,
} from 'lucide-react';

export const Header: React.FC = () => {
  const { institution, menus } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);

  const headerConfig = institution.headerConfig || {
    showTopBar: true,
    showDate: true,
    showSocialLinks: true,
    showThemeToggle: true,
    showAdminLink: true,
    showLanguageToggle: true,
    showEiinBadge: true,
    showEstdBadge: true,
    showInstituteCodeBadge: true,
    showTagline: true,
    showSearchButton: true,
    showContactHotline: true,
    showActionButton: true,
    actionButtonType: 'admission' as const,
    actionButtonTextBangla: 'অনলাইন ভর্তি',
    actionButtonTextEnglish: 'Online Admission',
    actionButtonUrl: '/admission',
    isSticky: true,
    smartHideOnScrollDown: true,
    headerVariant: 'standard' as const,
  };

  // Smart sticky header states (hide on scroll down, show on scroll up)
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const lastScrollYRef = useRef<number>(0);

  const isSticky = headerConfig.isSticky !== false;
  const smartHide = headerConfig.smartHideOnScrollDown !== false;

  useEffect(() => {
    if (!isSticky || !smartHide) {
      setIsVisible(true);
      return;
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const prevScrollY = lastScrollYRef.current;

      // Always show when near the top of the page
      if (currentScrollY <= 60) {
        setIsVisible(true);
      } else if (currentScrollY > prevScrollY && currentScrollY - prevScrollY > 5) {
        // Scrolling Down - hide header (unless mobile menu is actively open)
        if (!mobileMenuOpen) {
          setIsVisible(false);
        }
      } else if (prevScrollY > currentScrollY && prevScrollY - currentScrollY > 5) {
        // Scrolling Up - show header
        setIsVisible(true);
      }

      lastScrollYRef.current = currentScrollY <= 0 ? 0 : currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen, isSticky, smartHide]);

  // Close mobile menu and reset visibility on route change
  useEffect(() => {
    setIsVisible(true);
    setMobileMenuOpen(false);
  }, [currentPath]);

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);
  const institutionAddress =
    localize(institution.contact?.addressBangla, institution.contact?.addressEnglish) || '';
  const institutionPhone =
    institution.contact?.phonePrimary ||
    institution.contact?.emergencyHotline ||
    institution.contact?.phoneSecondary ||
    '';

  const actionButtonText = localize(
    headerConfig.actionButtonTextBangla || 'অনলাইন ভর্তি',
    headerConfig.actionButtonTextEnglish || 'Online Admission'
  );
  const actionButtonUrl = headerConfig.actionButtonUrl || '/admission';

  const toggleSubmenu = (id: string) => {
    setOpenSubmenuId(openSubmenuId === id ? null : id);
  };

  const isExternalUrl = (item: MenuItem) => {
    return item.isExternal || item.url.startsWith('http://') || item.url.startsWith('https://') || item.target === '_blank';
  };

  const isCurrentActive = (itemUrl: string) => {
    if (itemUrl === '/' || itemUrl === '') {
      return currentPath === '/' || currentPath === '';
    }
    return currentPath.startsWith(itemUrl);
  };

  const renderItemBadge = (item: MenuItem) => {
    const badgeText = localize(item.badgeBangla, item.badgeEnglish);
    if (!badgeText) return null;
    return (
      <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-400 text-emerald-950 leading-none shadow-xs shrink-0">
        {badgeText}
      </span>
    );
  };

  // Sticky header positioning classes
  const stickyClass = isSticky
    ? `sticky top-0 z-40 transition-transform duration-300 ease-in-out will-change-transform ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`
    : 'relative z-40';

  return (
    <header className={`bg-white border-b border-slate-200 shadow-sm ${stickyClass}`}>
      {/* 1. Top Bar with localized date, social links, theme toggle, admin & language */}
      <TopBar />

      {/* 2. Main Institution Header (Professional, Tight-Padded, Left-Aligned) */}
      <div className="bg-white relative z-30 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3.5">
          <div className="flex items-center justify-between gap-3 sm:gap-6">
            
            {/* Left Cluster: Dynamic Logo + [Institution Name & (Address + Phone)] */}
            <div className="flex items-center gap-3 sm:gap-4 lg:gap-4.5 min-w-0 flex-1">
              
              {/* Dynamic Institution Logo (Left-Middle Aligned) */}
              <RouterLink
                to="/"
                className="shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl"
                title={institutionName}
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-18 lg:h-18 rounded-xl bg-white border border-slate-200/90 p-1 flex items-center justify-center shrink-0 shadow-2xs group-hover:shadow-xs transition-all">
                  {institution.logoUrl ? (
                    <img
                      src={institution.logoUrl}
                      alt={institutionName}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <School className="w-7 h-7 sm:w-10 sm:h-10 text-emerald-600" />
                  )}
                </div>
              </RouterLink>

              {/* Institution Identity: Name & [Address, Phone] - No Tagline, No EIIN */}
              <div className="min-w-0 flex-1 text-center sm:text-left px-1 sm:px-0">
                <RouterLink to="/" className="group block focus:outline-none">
                  <h1 className="text-[clamp(14px,3.5vw,18px)] sm:text-lg md:text-xl lg:text-2xl font-black text-slate-900 tracking-tight leading-snug sm:leading-tight group-hover:text-emerald-700 transition-colors text-balance break-words">
                    {institutionName}
                  </h1>
                </RouterLink>

                {/* Sub Row: Address (* ঠিকানা) & Mobile (* মোবাইল নম্বর) */}
                {(institutionAddress || institutionPhone) && (
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 sm:gap-x-4 gap-y-1 mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-600 font-medium">
                    {/* Address */}
                    {institutionAddress && (
                      <div className="flex items-start sm:items-center gap-1 text-slate-600">
                        <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
                        <span className="line-clamp-2 max-w-xs md:max-w-md text-center sm:text-left">
                          {institutionAddress}
                        </span>
                      </div>
                    )}

                    {/* Mobile Number */}
                    {institutionPhone && (
                      <div className="flex items-center gap-1 text-slate-600 font-mono">
                        <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                        <a
                          href={`tel:${institutionPhone}`}
                          className="hover:text-emerald-700 hover:underline transition-colors"
                          title={language === 'bn' ? 'কল করুন' : 'Call'}
                        >
                          {institutionPhone}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Cluster: Action CTA Button (Desktop) & Search & Hamburger (Mobile) */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              
              {/* Primary Action Button (Desktop / Tablet) */}
              {headerConfig.showActionButton !== false && actionButtonText && (
                <RouterLink
                  to={actionButtonUrl}
                  className="hidden md:inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm shadow-2xs hover:shadow-xs transition-all duration-150 transform hover:-translate-y-0.5 border border-emerald-500/20 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-emerald-200 shrink-0" />
                  <span>{actionButtonText}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-80 shrink-0" />
                </RouterLink>
              )}

              {/* Desktop Search Button */}
              {headerConfig.showSearchButton !== false && (
                <RouterLink
                  to="/search"
                  id="btn-header-search-trigger"
                  className="hidden md:flex p-2.5 rounded-xl text-slate-600 bg-slate-50 hover:bg-slate-100 hover:text-emerald-700 transition-all cursor-pointer border border-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  aria-label={t('search')}
                  title={t('search')}
                >
                  <Search className="w-4 h-4" />
                </RouterLink>
              )}

              {/* Mobile Hamburger Button (Strictly in the same row on right) */}
              <button
                id="btn-mobile-menu-toggle"
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-700 bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer border border-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center shrink-0"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* 3. Main Desktop Navigation Bar (Strict Left-Aligned) */}
      <nav className="hidden lg:block bg-emerald-900 border-t border-emerald-950/20 text-white relative z-20 shadow-inner">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex items-center justify-between">
            {/* Primary Desktop Menu Items List (Starts from Left) */}
            <ul className="flex items-center gap-1 py-1">
              {menus
                .filter((m) => m.isEnabled)
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((item) => {
                  const hasChildren = item.children && item.children.filter((c) => c.isEnabled).length > 0;
                  const isExternal = isExternalUrl(item);
                  const active = isCurrentActive(item.url);

                  return (
                    <li key={item.id} className="relative group">
                      {/* Main Level Menu Link */}
                      {isExternal ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-emerald-50 hover:text-white hover:bg-white/10 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                          <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                          {renderItemBadge(item)}
                          <ExternalLink className="w-3 h-3 text-emerald-300 group-hover:text-amber-300" />
                        </a>
                      ) : (
                        <RouterLink
                          to={item.url}
                          className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                            active
                              ? 'bg-white/20 text-amber-300 shadow-xs'
                              : 'text-emerald-50 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                          {renderItemBadge(item)}
                          {hasChildren && (
                            <ChevronDown className="w-3.5 h-3.5 text-emerald-300 group-hover:rotate-180 group-hover:text-amber-300 transition-transform duration-200" />
                          )}
                        </RouterLink>
                      )}

                      {/* Dropdown Menu (Tier 2 Submenu) */}
                      {hasChildren && (
                        <div className="absolute left-0 top-full pt-1 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-200 ease-out z-50 min-w-[240px]">
                          <div className="bg-white text-slate-800 rounded-xl shadow-xl border border-slate-100 py-1.5 overflow-hidden ring-1 ring-black/5">
                            <ul className="space-y-0.5">
                              {item.children
                                ?.filter((sub) => sub.isEnabled)
                                .sort((a, b) => a.displayOrder - b.displayOrder)
                                .map((sub) => {
                                  const isSubExternal = isExternalUrl(sub);
                                  const isSubActive = isCurrentActive(sub.url);

                                  return (
                                    <li key={sub.id}>
                                      {isSubExternal ? (
                                        <a
                                          href={sub.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                                        >
                                          <span className="flex items-center gap-2">
                                            {localize(sub.titleBangla, sub.titleEnglish)}
                                            {renderItemBadge(sub)}
                                          </span>
                                          <ExternalLink className="w-3 h-3 text-slate-400" />
                                        </a>
                                      ) : (
                                        <RouterLink
                                          to={sub.url}
                                          className={`flex items-center justify-between px-4 py-2 text-xs font-medium transition-colors ${
                                            isSubActive
                                              ? 'bg-emerald-50 text-emerald-800 font-semibold'
                                              : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                                          }`}
                                        >
                                          <span className="flex items-center gap-2">
                                            {localize(sub.titleBangla, sub.titleEnglish)}
                                            {renderItemBadge(sub)}
                                          </span>
                                        </RouterLink>
                                      )}
                                    </li>
                                  );
                                })}
                            </ul>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
            </ul>

            {/* Quick Action Pill on Navbar */}
            <div className="flex items-center gap-2">
              <RouterLink
                to="/notices"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 bg-emerald-950/60 hover:bg-emerald-950 px-3 py-1.5 rounded-lg border border-emerald-700/40 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{t('latestNotices')}</span>
              </RouterLink>
            </div>
          </div>
        </div>
      </nav>

      {/* 4. Mobile Responsive Navigation Drawer */}
      <div
        className={`lg:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-200 shadow-2xl z-40 overflow-hidden transition-all duration-300 ease-in-out origin-top ${
          mobileMenuOpen ? 'opacity-100 scale-y-100 max-h-[85vh]' : 'opacity-0 scale-y-0 max-h-0 pointer-events-none'
        }`}
      >
        <div className="max-h-[80vh] overflow-y-auto px-4 py-3">
          {/* Mobile Action Button (Admission / Action CTA) */}
          {headerConfig.showActionButton !== false && actionButtonText && (
            <div className="mb-3">
              <RouterLink
                to={actionButtonUrl}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-sm"
              >
                <GraduationCap className="w-4 h-4" />
                <span>{actionButtonText}</span>
              </RouterLink>
            </div>
          )}

          <ul className="space-y-1">
            {menus
              .filter((m) => m.isEnabled)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((item) => {
                const hasChildren = item.children && item.children.filter((c) => c.isEnabled).length > 0;
                const isSubOpen = openSubmenuId === item.id;
                const isExternal = isExternalUrl(item);

                return (
                  <li key={item.id} className="border-b border-slate-100 last:border-0">
                    <div className="flex items-center justify-between">
                      {isExternal ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 flex-1 py-3 text-sm font-bold text-slate-700 hover:text-emerald-600 transition-colors focus:outline-none"
                        >
                          <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                          {renderItemBadge(item)}
                          <ExternalLink className="w-4 h-4 text-slate-400" />
                        </a>
                      ) : (
                        <RouterLink
                          to={item.url}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 flex-1 py-3 text-sm font-bold text-slate-700 hover:text-emerald-600 transition-colors focus:outline-none"
                        >
                          <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                          {renderItemBadge(item)}
                        </RouterLink>
                      )}

                      {hasChildren && (
                        <button
                          type="button"
                          onClick={() => toggleSubmenu(item.id)}
                          className="p-3 text-slate-400 hover:text-emerald-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                          aria-label="Toggle Submenu"
                        >
                          <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${isSubOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                        </button>
                      )}
                    </div>

                    {/* Mobile Submenu accordion */}
                    {hasChildren && (
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          isSubOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                        }`}
                      >
                        <ul className="pl-3 pb-3 space-y-1 border-l-2 border-slate-100 ml-1 mt-1">
                          {item.children
                            ?.filter((sub) => sub.isEnabled)
                            .sort((a, b) => a.displayOrder - b.displayOrder)
                            .map((sub) => {
                              const isSubExternal = isExternalUrl(sub);

                              if (isSubExternal) {
                                return (
                                  <li key={sub.id}>
                                    <a
                                      href={sub.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => setMobileMenuOpen(false)}
                                      className="flex items-center justify-between py-2.5 px-3 text-sm font-medium text-slate-500 hover:text-emerald-700 hover:bg-slate-50 rounded-md transition-colors focus:outline-none"
                                    >
                                      <span className="flex items-center gap-1.5">
                                        {localize(sub.titleBangla, sub.titleEnglish)}
                                        {renderItemBadge(sub)}
                                      </span>
                                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                                    </a>
                                  </li>
                                );
                              }

                              return (
                                <li key={sub.id}>
                                  <RouterLink
                                    to={sub.url}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-1.5 py-2.5 px-3 text-sm font-medium text-slate-500 hover:text-emerald-700 hover:bg-slate-50 rounded-md transition-colors focus:outline-none"
                                  >
                                    <span>{localize(sub.titleBangla, sub.titleEnglish)}</span>
                                    {renderItemBadge(sub)}
                                  </RouterLink>
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      </div>

      {/* 5. Left-Aligned Announcement (ঘোষণা) News Ticker Bar */}
      <NoticeTicker />
    </header>
  );
};
