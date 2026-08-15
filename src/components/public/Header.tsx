/**
 * SoftDows EduWeb - Public Header & Navigation Bar
 * Features responsive branding, multi-level dropdowns, search trigger, and mobile drawer.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { TopBar } from '@/src/components/public/TopBar';
import { MenuItem } from '@/src/types';
import {
  Menu as MenuIcon,
  X,
  ChevronDown,
  Search,
  School,
  FileText,
  ExternalLink,
} from 'lucide-react';

export const Header: React.FC = () => {
  const { institution, menus } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath, navigate } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);
  const tagline = localize(institution.taglineBangla, institution.taglineEnglish);

  const toggleSubmenu = (id: string) => {
    setOpenSubmenuId(openSubmenuId === id ? null : id);
  };

  const isExternalUrl = (item: MenuItem) => {
    return item.isExternal || item.url.startsWith('http://') || item.url.startsWith('https://') || item.target === '_blank';
  };

  const renderItemBadge = (item: MenuItem) => {
    const badgeText = localize(item.badgeBangla, item.badgeEnglish);
    if (!badgeText) return null;
    return (
      <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 leading-none shadow-2xs shrink-0">
        {badgeText}
      </span>
    );
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Top Bar with contacts, EIIN, language toggle & admin link */}
      <TopBar />

      {/* Main Branding Header Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo and Institution Title */}
          <RouterLink to="/" className="flex items-center gap-3 sm:gap-4 group">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-emerald-50 border border-emerald-100 p-1.5 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              {institution.logoUrl ? (
                <img
                  src={institution.logoUrl}
                  alt={institutionName}
                  className="w-full h-full object-contain rounded-lg"
                  onError={(e) => {
                    // Fallback to School icon if image fails
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <School className="w-8 h-8 text-emerald-700" />
              )}
            </div>

            <div className="flex flex-col">
              <h1 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight group-hover:text-emerald-800 transition-colors">
                {institutionName}
              </h1>
              {tagline && (
                <p className="text-xs sm:text-sm text-slate-600 font-medium line-clamp-1">
                  {tagline}
                </p>
              )}
              <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500 font-medium">
                {institution.eiin && (
                  <span>
                    <strong className="text-slate-700">{t('eiin')}</strong>{' '}
                    <span className="font-mono">{formatLocalizedNumber(institution.eiin, language)}</span>
                  </span>
                )}
                {institution.estdYear && (
                  <span className="hidden sm:inline">
                    <strong className="text-slate-700">{t('estd')}</strong>{' '}
                    <span className="font-mono">{formatLocalizedNumber(institution.estdYear, language)}</span>
                  </span>
                )}
              </div>
            </div>
          </RouterLink>

          {/* Quick Actions (Search & Mobile Hamburger) */}
          <div className="flex items-center gap-2">
            <button
              id="btn-header-search"
              type="button"
              onClick={() => navigate('/search')}
              className="p-2 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title={t('search')}
              aria-label={t('search')}
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              id="btn-mobile-menu-toggle"
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Main Navigation Bar */}
      <nav className="hidden lg:block bg-emerald-800 text-white shadow-inner">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <ul className="flex items-center space-x-1 py-0.5">
            {menus
              .filter((m) => m.isEnabled)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((item) => {
                const hasChildren = item.children && item.children.filter((c) => c.isEnabled).length > 0;
                const isExternal = isExternalUrl(item);
                const isCurrentActive = !isExternal && (currentPath === item.url || (item.url !== '/' && currentPath.startsWith(item.url)));

                return (
                  <li key={item.id} className="relative group">
                    {isExternal ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-t text-emerald-50 hover:bg-emerald-700 hover:text-white transition-colors"
                      >
                        <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                        {renderItemBadge(item)}
                        <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                      </a>
                    ) : (
                      <RouterLink
                        to={item.url}
                        className={`flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-t transition-colors ${
                          isCurrentActive
                            ? 'bg-emerald-950 text-amber-300'
                            : 'text-emerald-50 hover:bg-emerald-700 hover:text-white'
                        }`}
                      >
                        <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                        {renderItemBadge(item)}
                        {hasChildren && <ChevronDown className="w-3.5 h-3.5 opacity-80 group-hover:rotate-180 transition-transform" />}
                      </RouterLink>
                    )}

                    {/* Dropdown Menu */}
                    {hasChildren && (
                      <div className="absolute left-0 top-full hidden group-hover:block bg-white text-slate-800 shadow-xl rounded-b-lg border border-slate-200 min-w-56 py-2 z-50 animate-fadeIn">
                        {item.children
                          ?.filter((sub) => sub.isEnabled)
                          .sort((a, b) => a.displayOrder - b.displayOrder)
                          .map((sub) => {
                            const isSubExternal = isExternalUrl(sub);
                            return isSubExternal ? (
                              <a
                                key={sub.id}
                                href={sub.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium transition-colors"
                              >
                                <span className="flex items-center gap-1.5">
                                  {localize(sub.titleBangla, sub.titleEnglish)}
                                  {renderItemBadge(sub)}
                                </span>
                                <ExternalLink className="w-3 h-3 text-slate-400" />
                              </a>
                            ) : (
                              <RouterLink
                                key={sub.id}
                                to={sub.url}
                                className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium transition-colors"
                              >
                                <span className="flex items-center gap-1.5">
                                  {localize(sub.titleBangla, sub.titleEnglish)}
                                  {renderItemBadge(sub)}
                                </span>
                              </RouterLink>
                            );
                          })}
                      </div>
                    )}
                  </li>
                );
              })}
          </ul>

          {/* Quick Notice Pill in Header */}
          <RouterLink
            to="/notices"
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-full transition-transform hover:scale-105 shadow-xs"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t('notices')}</span>
          </RouterLink>
        </div>
      </nav>

      {/* Mobile Responsive Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 text-slate-100 border-t border-slate-800 shadow-2xl px-4 py-3 max-h-[80vh] overflow-y-auto">
          <ul className="space-y-1">
            {menus
              .filter((m) => m.isEnabled)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((item) => {
                const hasChildren = item.children && item.children.filter((c) => c.isEnabled).length > 0;
                const isSubOpen = openSubmenuId === item.id;
                const isExternal = isExternalUrl(item);

                return (
                  <li key={item.id} className="border-b border-slate-800/80 pb-1">
                    <div className="flex items-center justify-between">
                      {isExternal ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-1.5 flex-1 py-2 text-sm font-semibold text-slate-200 hover:text-emerald-400 transition-colors"
                        >
                          <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                          {renderItemBadge(item)}
                          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                        </a>
                      ) : (
                        <RouterLink
                          to={item.url}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-1.5 flex-1 py-2 text-sm font-semibold text-slate-200 hover:text-emerald-400 transition-colors"
                        >
                          <span>{localize(item.titleBangla, item.titleEnglish)}</span>
                          {renderItemBadge(item)}
                        </RouterLink>
                      )}

                      {hasChildren && (
                        <button
                          type="button"
                          onClick={() => toggleSubmenu(item.id)}
                          className="p-2 text-slate-400 hover:text-white cursor-pointer"
                          aria-label="Toggle Submenu"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isSubOpen ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                    </div>

                    {/* Mobile Submenu accordion */}
                    {hasChildren && isSubOpen && (
                      <ul className="pl-4 pb-2 space-y-1 border-l-2 border-emerald-600 mt-1">
                        {item.children
                          ?.filter((sub) => sub.isEnabled)
                          .sort((a, b) => a.displayOrder - b.displayOrder)
                          .map((sub) => {
                            const isSubExternal = isExternalUrl(sub);
                            return (
                              <li key={sub.id}>
                                {isSubExternal ? (
                                  <a
                                    href={sub.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center justify-between py-1.5 text-xs text-slate-300 hover:text-emerald-300 transition-colors"
                                  >
                                    <span className="flex items-center gap-1">
                                      {localize(sub.titleBangla, sub.titleEnglish)}
                                      {renderItemBadge(sub)}
                                    </span>
                                    <ExternalLink className="w-3 h-3 text-slate-400" />
                                  </a>
                                ) : (
                                  <RouterLink
                                    to={sub.url}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-1 py-1.5 text-xs text-slate-300 hover:text-emerald-300 transition-colors"
                                  >
                                    <span>{localize(sub.titleBangla, sub.titleEnglish)}</span>
                                    {renderItemBadge(sub)}
                                  </RouterLink>
                                )}
                              </li>
                            );
                          })}
                      </ul>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      )}
    </header>
  );
};
