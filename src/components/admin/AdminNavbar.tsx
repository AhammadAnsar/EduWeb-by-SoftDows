/**
 * SoftDows EduWeb - Admin CMS Top Navigation Bar
 * Features tenant indicator, quick link to public view, role switch tester, and language toggle.
 */

import React, { useState } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { UserRole } from '@/src/types';
import {
  Menu as MenuIcon,
  ExternalLink,
  Globe,
  User,
  LogOut,
  ChevronDown,
  Shield,
  Building,
} from 'lucide-react';

interface AdminNavbarProps {
  onToggleMobileSidebar: () => void;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({ onToggleMobileSidebar }) => {
  const { institution } = useInstitution();
  const { language, toggleLanguage, localize } = useLanguage();
  const { user, role, loginAs, logout } = useAuth();
  const { navigate } = useRouter();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);

  const handleRoleChange = (newRole: UserRole) => {
    loginAs(newRole);
    setRoleMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
      <div className="px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Tenant Status */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Toggle Sidebar"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-2.5 py-1 rounded-md font-medium">
              <Building className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-semibold truncate max-w-xs">{institutionName}</span>
              {institution.eiin && <span className="font-mono text-emerald-600 font-bold">({institution.eiin})</span>}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          {/* Public Live View Button */}
          <RouterLink
            to="/"
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1.5 rounded-md font-medium transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline">{language === 'bn' ? 'ওয়েবসাইট দেখুন' : 'Live Website'}</span>
          </RouterLink>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-2.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer"
            title="Toggle Language"
          >
            <Globe className="w-3.5 h-3.5 text-amber-600" />
            <span>{language === 'bn' ? 'English' : 'বাংলা'}</span>
          </button>

          {/* Role Switcher & User Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs">
                {user?.displayName ? user.displayName.charAt(0) : 'A'}
              </div>
              <div className="hidden sm:block text-xs">
                <p className="font-bold text-slate-800 leading-tight">{user?.displayName || 'Administrator'}</p>
                <p className="text-[10px] text-slate-500 uppercase font-mono">{role}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 shadow-xl rounded-lg py-2 z-50 text-xs animate-fadeIn">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-900">{user?.displayName}</p>
                  <p className="text-slate-500 text-[11px] truncate">{user?.email}</p>
                </div>

                <div className="p-2 border-b border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-1">
                    {language === 'bn' ? 'রোল পরিবর্তন টেস্ট করুন' : 'Test RBAC Role:'}
                  </p>
                  {(['super_admin', 'admin', 'editor', 'publisher', 'viewer'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleChange(r)}
                      className={`w-full text-left px-2.5 py-1.5 rounded text-xs flex items-center justify-between ${
                        role === r ? 'bg-emerald-50 text-emerald-800 font-bold' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="capitalize">{r.replace('_', ' ')}</span>
                      {role === r && <Shield className="w-3 h-3 text-emerald-600" />}
                    </button>
                  ))}
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate('/admin/login');
                    }}
                    className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'লগআউট' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
