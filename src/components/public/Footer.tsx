/**
 * SoftDows EduWeb - Public Multi-Column Footer
 * Single source of truth rendering institution contact, quick links, ministry portals, and copyright.
 */

import React from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink } from '@/src/lib/router/Router';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import {
  School,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Facebook,
  Youtube,
  Twitter,
  ChevronRight,
  Shield,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const currentYear = new Date().getFullYear();

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);
  const institutionAddress = localize(institution.contact.addressBangla, institution.contact.addressEnglish);
  const tagline = localize(institution.taglineBangla, institution.taglineEnglish);

  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 pb-6 border-t-4 border-emerald-600">
      <div className="max-w-7xl mx-auto px-4">
        {/* 4 Main Grid Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Column 1: Institution Profile */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-emerald-900/60 border border-emerald-700/50 p-1 flex items-center justify-center shrink-0">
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
                  <School className="w-6 h-6 text-emerald-400" />
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-snug">{institutionName}</h3>
                <p className="text-xs text-emerald-400 font-mono">
                  {t('eiin')} {formatLocalizedNumber(institution.eiin, language)}
                </p>
              </div>
            </div>

            {tagline && <p className="text-xs text-slate-400 italic">{tagline}</p>}

            <div className="text-xs text-slate-400 space-y-1 pt-2">
              <p>
                <strong className="text-slate-200">{t('estd')}</strong>{' '}
                <span className="font-mono">{formatLocalizedNumber(institution.estdYear, language)}</span>
              </p>
              {institution.instituteCode && (
                <p>
                  <strong className="text-slate-200">{t('instituteCode')}</strong>{' '}
                  <span className="font-mono">{formatLocalizedNumber(institution.instituteCode, language)}</span>
                </p>
              )}
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2 pt-2">
              {institution.socialLinks.facebook && (
                <a
                  href={institution.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-slate-900 hover:bg-emerald-600 text-slate-300 hover:text-white transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {institution.socialLinks.youtube && (
                <a
                  href={institution.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-slate-900 hover:bg-red-600 text-slate-300 hover:text-white transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {institution.socialLinks.twitter && (
                <a
                  href={institution.socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-slate-900 hover:bg-sky-600 text-slate-300 hover:text-white transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-emerald-500 pl-2">
              {language === 'bn' ? 'প্রয়োজনীয় পাতা' : 'Quick Navigation'}
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                { label: t('about'), url: '/about' },
                { label: t('academic'), url: '/academic' },
                { label: t('teachersDirectory'), url: '/administration/teachers' },
                { label: t('notices'), url: '/notices' },
                { label: t('results'), url: '/results' },
                { label: t('gallery'), url: '/gallery' },
                { label: t('downloads'), url: '/downloads' },
                { label: t('contact'), url: '/contact' },
              ].map((link, idx) => (
                <li key={idx}>
                  <RouterLink
                    to={link.url}
                    className="flex items-center gap-1.5 text-slate-300 hover:text-emerald-400 transition-colors"
                  >
                    <ChevronRight className="w-3 h-3 text-emerald-500" />
                    <span>{link.label}</span>
                  </RouterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Important Official Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-amber-500 pl-2">
              {t('importantLinks')}
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                { label: 'শিক্ষা মন্ত্রণালয়', url: 'https://moedu.gov.bd' },
                { label: 'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)', url: 'https://dshe.gov.bd' },
                { label: 'ঢাকা শিক্ষা বোর্ড', url: 'https://dhakaeducationboard.gov.bd' },
                { label: 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)', url: 'https://nctb.gov.bd' },
                { label: 'ইএমআইএস (EMIS) পোর্টাল', url: 'https://emis.gov.bd' },
                { label: 'শিক্ষক বাতায়ন', url: 'https://teachers.gov.bd' },
              ].map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between text-slate-300 hover:text-amber-400 transition-colors group"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-amber-400" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Office Info */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-emerald-500 pl-2">
              {t('contact')}
            </h4>
            <div className="space-y-3 text-xs text-slate-300">
              {institutionAddress && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{institutionAddress}</span>
                </div>
              )}
              {institution.contact.phonePrimary && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a href={`tel:${institution.contact.phonePrimary}`} className="hover:text-emerald-300">
                    {institution.contact.phonePrimary}
                  </a>
                </div>
              )}
              {institution.contact.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a href={`mailto:${institution.contact.email}`} className="hover:text-emerald-300">
                    {institution.contact.email}
                  </a>
                </div>
              )}
              {institution.contact.emergencyHotline && (
                <div className="pt-2">
                  <span className="inline-block bg-amber-950/80 border border-amber-800 text-amber-300 px-2.5 py-1 rounded text-xs">
                    {t('emergencyHotline')} <strong>{institution.contact.emergencyHotline}</strong>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Sub-Footer Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {currentYear} <strong className="text-slate-200">{institutionName}</strong>. {t('allRightsReserved')}.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <RouterLink to="/sitemap" className="hover:text-emerald-400 transition-colors">
              {language === 'bn' ? 'সাইটম্যাপ' : 'Sitemap'}
            </RouterLink>
            <span>•</span>
            <RouterLink to="/robots.txt" className="hover:text-emerald-400 transition-colors">
              robots.txt
            </RouterLink>
            <span>•</span>
            <span className="text-emerald-400 font-medium">{t('poweredBy')}</span>
            <span>•</span>
            <RouterLink to="/admin/dashboard" className="hover:text-white flex items-center gap-1 text-slate-400">
              <Shield className="w-3 h-3" />
              <span>{t('adminLogin')}</span>
            </RouterLink>
          </div>
        </div>
      </div>
    </footer>
  );
};
