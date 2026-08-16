/**
 * SoftDows EduWeb - Admin CMS Sidebar
 * Categorized navigation drawer for institution website management.
 */

import React from 'react';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import {
  LayoutDashboard,
  Layout,
  Globe,
  FileText,
  Menu as MenuIcon,
  Palette,
  Search,
  Bell,
  Calendar,
  Image,
  Download,
  Link,
  School,
  UserCheck,
  Users,
  Briefcase,
  BookOpen,
  PieChart,
  HardDrive,
  Settings,
  ShieldAlert,
  History,
  X,
} from 'lucide-react';

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { currentPath } = useRouter();
  const { language, t } = useLanguage();
  const { role, can, hasRole } = useAuth();

  const isCurrent = (path: string) => {
    const normCurrent = currentPath.replace(/\/+$/, '') || '/admin';
    const normTarget = path.replace(/\/+$/, '') || '/admin';
    return normCurrent === normTarget || (normTarget !== '/admin' && normCurrent.startsWith(normTarget));
  };

  const navSections = [
    {
      groupTitle: language === 'bn' ? 'মূল নিয়ন্ত্রণ' : 'Main Control',
      items: [
        { label: language === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard', path: '/admin/', icon: LayoutDashboard, permission: 'institution.read' },
        { label: language === 'bn' ? 'এসইও সেটিংস্' : 'SEO & Metadata', path: '/admin/seo', icon: Search, permission: 'settings.update' },
      ],
    },
    {
      groupTitle: language === 'bn' ? 'প্রতিষ্ঠান পরিচালনা' : 'Institution Management',
      items: [
        { label: language === 'bn' ? 'প্রতিষ্ঠান পরিচিতি' : 'Institution Info', path: '/admin/institution/', icon: School, permission: 'institution.read' },
        { label: language === 'bn' ? 'প্রধানের বাণী' : 'Headmaster Message', path: '/admin/institution/head-message', icon: UserCheck, permission: 'institution.read' },
        { label: language === 'bn' ? 'শিক্ষকবৃন্দ' : 'Teachers Directory', path: '/admin/institution/teachers', icon: Users, permission: 'teacher.create' },
        { label: language === 'bn' ? 'কর্মচারী ব্যবস্থাপনা' : 'Staff Members', path: '/admin/institution/staff', icon: Briefcase, permission: 'teacher.create' },
        { label: language === 'bn' ? 'কমিটি ও পরিচালনা' : 'Managing Committee', path: '/admin/institution/committee', icon: Users, permission: 'institution.read' },
        { label: language === 'bn' ? 'একাডেমিক তথ্য' : 'Academic Info', path: '/admin/institution/academic', icon: BookOpen, permission: 'institution.read' },
        { label: language === 'bn' ? 'পরিসংখ্যান ও ডাটা' : 'Statistics & Data', path: '/admin/institution/statistics', icon: PieChart, permission: 'institution.read' },
      ],
    },
    {
      groupTitle: language === 'bn' ? 'কনটেন্ট ও নোটিশ' : 'Content & Media',
      items: [
        { label: language === 'bn' ? 'নোটিশ ব্যবস্থাপনা' : 'Notice Board', path: '/admin/content/notices', icon: Bell, permission: 'notice.create' },
        { label: language === 'bn' ? 'ইভেন্ট ও ক্যালেন্ডার' : 'Events & Calendar', path: '/admin/content/events', icon: Calendar, permission: 'event.create' },
        { label: language === 'bn' ? 'গ্যালারি (ফটো/ভিডিও)' : 'Media Gallery', path: '/admin/content/gallery', icon: Image, permission: 'gallery.create' },
        { label: language === 'bn' ? 'ডাউনলোড ও ফরম' : 'Downloads & Forms', path: '/admin/content/downloads', icon: Download, permission: 'download.create' },
        { label: language === 'bn' ? 'গুরুত্বপূর্ণ লিংক' : 'Important Links', path: '/admin/content/links', icon: Link, permission: 'settings.update' },
        { label: language === 'bn' ? 'মিডিয়া লাইব্রেরি' : 'Media Library', path: '/admin/media', icon: HardDrive, permission: 'settings.update' },
      ],
    },
    {
      groupTitle: language === 'bn' ? 'ওয়েবসাইট পরিচালনা' : 'Website Management',
      items: [
        { label: language === 'bn' ? 'হোমপেজ লেআউট' : 'Homepage Layout', path: '/admin/homepage/', icon: Globe, permission: 'institution.read' },
        { label: language === 'bn' ? 'ডাইনামিক পাতাসমূহ' : 'Pages Manager', path: '/admin/pages/', icon: FileText, permission: 'page.create' },
        { label: language === 'bn' ? 'মেনু ও নেভিগেশন' : 'Menus & Navigation', path: '/admin/navigation/', icon: MenuIcon, permission: 'settings.update' },
      ],
    },
    {
      groupTitle: language === 'bn' ? 'ওয়েবসাইট সেটিংস' : 'Website Settings',
      items: [
        { label: language === 'bn' ? 'সাধারণ সেটিংস' : 'General Settings', path: '/admin/settings/general', icon: Settings, permission: 'settings.update' },
        { label: language === 'bn' ? 'হেডার সেটিংস' : 'Header Settings', path: '/admin/settings/header', icon: Layout, permission: 'settings.update' },
        { label: language === 'bn' ? 'ফুটার সেটিংস' : 'Footer Settings', path: '/admin/settings/footer', icon: Layout, permission: 'settings.update' },
        { label: language === 'bn' ? 'থিম, কালার ও ফন্ট' : 'Theme, Colors & Fonts', path: '/admin/settings/theme', icon: Palette, permission: 'theme.update' },
      ],
    },
    {
      groupTitle: language === 'bn' ? 'সিস্টেম ও ব্যবহারকারী' : 'System & Users',
      items: [
        { label: language === 'bn' ? 'ব্যবহারকারী ও রোল' : 'Users & Roles', path: '/admin/users', icon: ShieldAlert, permission: 'users.manage' },
        { label: language === 'bn' ? 'অডিট লগ' : 'Audit Logs', path: '/admin/system/audit-logs', icon: History, permission: 'audit.read' },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/70 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-black text-white text-base shadow-sm">
              S
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide">SoftDows EduWeb</h2>
              <p className="text-[10px] text-emerald-400 font-mono">CMS Control Center</p>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Section List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navSections.map((section, sIdx) => (
            <div key={sIdx}>
              <h3 className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                {section.groupTitle}
              </h3>
              <ul className="space-y-0.5">
                {section.items.map((item, idx) => {
                  const Icon = item.icon;
                  const active = isCurrent(item.path);

                  return (
                    <li key={idx}>
                      <RouterLink
                        to={item.path}
                        onClick={onCloseMobile}
                        className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                          active
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </RouterLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Sidebar Footer with Role info */}
        <div className="p-3 bg-slate-950/80 border-t border-slate-800 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Current Role:</span>
            <span className="px-2 py-0.5 rounded bg-emerald-900 text-emerald-300 font-mono text-[10px] uppercase font-bold">
              {role || 'Admin'}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
