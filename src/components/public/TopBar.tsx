/**
 * SoftDows EduWeb - Public Top Bar
 * Displays institution emergency contacts, email, social links, language toggle, and admin portal link.
 */

import React from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { RouterLink } from '@/src/lib/router/Router';
import { Phone, Mail, Globe, Shield, User, HelpCircle } from 'lucide-react';

export const TopBar: React.FC = () => {
  const { institution } = useInstitution();
  const { language, toggleLanguage, t } = useLanguage();
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Contact snippets */}
        <div className="flex items-center flex-wrap gap-4 md:gap-6">
          {institution.contact.phonePrimary && (
            <a
              href={`tel:${institution.contact.phonePrimary}`}
              className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
              title="Institution Phone"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>{institution.contact.phonePrimary}</span>
            </a>
          )}
          {institution.contact.email && (
            <a
              href={`mailto:${institution.contact.email}`}
              className="hidden sm:flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
              title="Institution Email"
            >
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              <span>{institution.contact.email}</span>
            </a>
          )}
          {institution.eiin && (
            <span className="hidden md:inline-flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded text-slate-300 font-mono">
              <span className="text-slate-400">{t('eiin')}</span>
              <strong className="text-emerald-300 font-semibold">{institution.eiin}</strong>
            </span>
          )}
        </div>

        {/* Action controls: Language switch & Admin CMS Link */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Language Toggle Button */}
          <button
            id="btn-language-toggle"
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded border border-slate-700 font-medium transition-all cursor-pointer"
            aria-label="Toggle Bangla and English"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'bn' ? 'English' : 'বাংলা'}</span>
          </button>

          {/* Admin Control Link */}
          {isAuthenticated ? (
            <RouterLink
              id="link-topbar-admin-dashboard"
              to="/admin/dashboard"
              className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white px-2.5 py-1 rounded font-medium transition-colors shadow-sm"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{t('dashboard')}</span>
            </RouterLink>
          ) : (
            <RouterLink
              id="link-topbar-admin-login"
              to="/admin/login"
              className="flex items-center gap-1.5 hover:text-emerald-400 text-slate-300 px-2 py-1 rounded transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t('adminLogin')}</span>
            </RouterLink>
          )}
        </div>
      </div>
    </div>
  );
};
