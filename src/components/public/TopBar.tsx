/**
 * SoftDows EduWeb - Research-Backed Top Header Bar
 * Desktop (3 Parts): Left -> Date & Day | Center -> Social Media Icons | Right -> Theme Switcher, Admin Panel, Language Switch
 * Mobile: Left -> Date & Day | Right -> Search (Icon), Theme (Icon), Admin (Icon), Language (Icon) (Inline, No Wrap)
 * 100% Configurable from Header Settings CMS
 */

import React, { useMemo } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { useThemeMode } from '@/src/context/ThemeModeContext';
import { RouterLink } from '@/src/lib/router/Router';
import {
  Calendar,
  Globe,
  Shield,
  User,
  Sun,
  Moon,
  Search,
  Facebook,
  Youtube,
  Twitter,
  Linkedin,
  Instagram,
  MessageCircle,
} from 'lucide-react';

export const TopBar: React.FC = () => {
  const { institution } = useInstitution();
  const { language, toggleLanguage, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { isDark, toggleThemeMode } = useThemeMode();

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

  // If top bar is turned off in settings, do not render
  if (headerConfig.showTopBar === false) {
    return null;
  }

  // Format today's date & day
  const formattedDate = useMemo(() => {
    const now = new Date();
    if (language === 'bn') {
      const days = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
      const months = [
        'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
        'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
      ];
      const toBn = (n: number) => {
        const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
        return n.toString().split('').map((d) => bnDigits[parseInt(d, 10)] ?? d).join('');
      };
      return `${days[now.getDay()]}, ${toBn(now.getDate())} ${months[now.getMonth()]} ${toBn(now.getFullYear())}`;
    }
    return now.toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [language]);

  const socialLinks = institution.socialLinks || {};

  // Social list
  const activeSocials = useMemo(() => {
    const list: Array<{ id: string; name: string; url: string; icon: React.FC<{ className?: string }>; colorClass: string }> = [];
    if (socialLinks.facebook) {
      list.push({ id: 'fb', name: 'Facebook', url: socialLinks.facebook, icon: Facebook, colorClass: 'hover:text-[#1877F2] hover:bg-[#1877F2]/10' });
    }
    if (socialLinks.youtube) {
      list.push({ id: 'yt', name: 'YouTube', url: socialLinks.youtube, icon: Youtube, colorClass: 'hover:text-[#FF0000] hover:bg-[#FF0000]/10' });
    }
    if (socialLinks.twitter) {
      list.push({ id: 'tw', name: 'X (Twitter)', url: socialLinks.twitter, icon: Twitter, colorClass: 'hover:text-[#1DA1F2] hover:bg-[#1DA1F2]/10' });
    }
    if (socialLinks.linkedin) {
      list.push({ id: 'li', name: 'LinkedIn', url: socialLinks.linkedin, icon: Linkedin, colorClass: 'hover:text-[#0A66C2] hover:bg-[#0A66C2]/10' });
    }
    if (socialLinks.instagram) {
      list.push({ id: 'ig', name: 'Instagram', url: socialLinks.instagram, icon: Instagram, colorClass: 'hover:text-[#E4405F] hover:bg-[#E4405F]/10' });
    }
    if (socialLinks.whatsapp) {
      const waUrl = socialLinks.whatsapp.startsWith('http') || socialLinks.whatsapp.startsWith('wa.me')
        ? socialLinks.whatsapp
        : `https://wa.me/${socialLinks.whatsapp.replace(/[^0-9]/g, '')}`;
      list.push({ id: 'wa', name: 'WhatsApp', url: waUrl, icon: MessageCircle, colorClass: 'hover:text-[#25D366] hover:bg-[#25D366]/10' });
    }
    return list;
  }, [socialLinks]);

  return (
    <div className="w-full bg-slate-900 text-slate-200 border-b border-slate-800 text-xs py-1.5 transition-colors duration-200 relative z-50">
      {/* DESKTOP VIEW (Strictly Aligned with max-w-7xl mx-auto px-3 sm:px-4) */}
      <div className="hidden md:flex max-w-7xl mx-auto px-3 sm:px-4 items-center justify-between gap-4">
        {/* PART 1 (LEFT): Live Date & Day - Aligned Flush to Left Grid Guide */}
        <div className="flex items-center gap-2 min-w-0 text-slate-300">
          {headerConfig.showDate && (
            <div className="flex items-center gap-2 py-0.5 px-2 rounded-md bg-slate-800/60 border border-slate-700/60 text-[11px] font-medium tracking-wide">
              <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{formattedDate}</span>
            </div>
          )}
        </div>

        {/* PART 2 (CENTER): Social Media Icons */}
        {headerConfig.showSocialLinks && activeSocials.length > 0 && (
          <div className="flex items-center justify-center gap-1.5 flex-1">
            {activeSocials.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-slate-400 bg-slate-800/80 border border-slate-700/60 transition-all duration-200 hover:scale-105 hover:border-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${social.colorClass}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              );
            })}
          </div>
        )}

        {/* PART 3 (RIGHT): Theme Switch, Admin Panel, Language Switch */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Theme Toggle (Dark / Light) */}
          {headerConfig.showThemeToggle && (
            <button
              id="btn-topbar-theme-toggle"
              type="button"
              onClick={toggleThemeMode}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? (language === 'bn' ? 'লাইট মোড চালু করুন' : 'Switch to Light Mode') : (language === 'bn' ? 'ডার্ক মোড চালু করুন' : 'Switch to Dark Mode')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700/90 text-slate-300 hover:text-amber-300 border border-slate-700 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[11px] font-medium">{language === 'bn' ? 'লাইট' : 'Light'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-sky-300" />
                  <span className="text-[11px] font-medium">{language === 'bn' ? 'ডার্ক' : 'Dark'}</span>
                </>
              )}
            </button>
          )}

          {/* Admin Panel Link */}
          {headerConfig.showAdminLink && (
            isAuthenticated ? (
              <RouterLink
                id="link-topbar-admin-dashboard"
                to="/admin/"
                className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all shadow-xs border border-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                title={language === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Admin Dashboard'}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{t('dashboard')}</span>
              </RouterLink>
            ) : (
              <RouterLink
                id="link-topbar-admin-login"
                to="/admin/login"
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-300 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all border border-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                title={language === 'bn' ? 'অ্যাডমিন লগইন' : 'Admin Login'}
              >
                <User className="w-3.5 h-3.5" />
                <span>{t('adminLogin')}</span>
              </RouterLink>
            )
          )}

          {/* Language Switcher */}
          {headerConfig.showLanguageToggle && (
            <button
              id="btn-topbar-language-toggle"
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-md border border-slate-700 text-[11px] font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              aria-label="Toggle Bangla and English"
              title="বাংলা / English"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
          )}
        </div>
      </div>

      {/* MOBILE VIEW (Strictly Aligned with max-w-7xl mx-auto px-3 sm:px-4) */}
      <div className="flex md:hidden max-w-7xl mx-auto px-3 sm:px-4 items-center justify-between flex-nowrap whitespace-nowrap gap-2 w-full">
        {/* MOBILE LEFT: Date & Day Inline */}
        <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
          {headerConfig.showDate && (
            <div className="flex items-center gap-1.5 text-slate-300 text-[11px] font-medium tracking-wide truncate">
              <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{formattedDate}</span>
            </div>
          )}
        </div>

        {/* MOBILE RIGHT: Search, Theme, Admin, Language (Pure Icon Buttons - Strictly Inline, No Wrap) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Mobile Search Button */}
          {headerConfig.showSearchButton !== false && (
            <RouterLink
              to="/search"
              aria-label="Search"
              title={language === 'bn' ? 'অনুসন্ধান' : 'Search'}
              className="w-7 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 flex items-center justify-center border border-slate-700 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
            </RouterLink>
          )}

          {/* Theme Icon Button */}
          {headerConfig.showThemeToggle && (
            <button
              type="button"
              onClick={toggleThemeMode}
              aria-label="Toggle Theme"
              className="w-7 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-sky-300" />}
            </button>
          )}

          {/* Admin Icon Button */}
          {headerConfig.showAdminLink && (
            isAuthenticated ? (
              <RouterLink
                to="/admin/"
                aria-label="Admin Dashboard"
                title="Admin Dashboard"
                className="w-7 h-7 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white flex items-center justify-center border border-emerald-600 transition-colors shadow-2xs"
              >
                <Shield className="w-3.5 h-3.5" />
              </RouterLink>
            ) : (
              <RouterLink
                to="/admin/login"
                aria-label="Admin Login"
                title="Admin Login"
                className="w-7 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 flex items-center justify-center border border-slate-700 transition-colors"
              >
                <User className="w-3.5 h-3.5" />
              </RouterLink>
            )
          )}

          {/* Language Toggle Icon Button */}
          {headerConfig.showLanguageToggle && (
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle Language"
              title="বাংলা / English"
              className="h-7 px-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center gap-1 border border-slate-700 text-[10px] font-bold transition-colors cursor-pointer"
            >
              <Globe className="w-3 h-3 text-amber-400" />
              <span>{language === 'bn' ? 'EN' : 'বাং'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
