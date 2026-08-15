/**
 * SoftDows EduWeb - Semantic Accessible Breadcrumb Navigation
 * Emits clean HTML structure (ol/li), ARIA landmarks, aria-current="page",
 * and injects Schema.org BreadcrumbList structured data into document.head.
 */

import React, { useEffect, useMemo } from 'react';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { useLanguage } from '@/src/context/LanguageContext';
import { useInstitution } from '@/src/context/InstitutionContext';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  url?: string;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  const { currentPath } = useRouter();
  const { language, t } = useLanguage();
  const { institution } = useInstitution();

  const isHome = currentPath === '/' || currentPath === '';

  // Generate resolved breadcrumb list
  const breadcrumbList = useMemo<BreadcrumbItem[]>(() => {
    if (isHome) return [];

    const list: BreadcrumbItem[] = [
      { label: language === 'bn' ? 'হোম' : 'Home', url: '/' },
    ];

    if (items && items.length > 0) {
      items.forEach((item) => list.push(item));
    } else {
      const segments = currentPath.split('/').filter(Boolean);
      let cumulative = '';

      segments.forEach((seg, idx) => {
        cumulative += `/${seg}`;
        const isLast = idx === segments.length - 1;

        let label = seg.replace(/-/g, ' ');
        // Localized mapping for standard educational paths
        if (seg === 'about') label = language === 'bn' ? 'প্রতিষ্ঠান পরিচিতি' : 'About Us';
        else if (seg === 'academic') label = language === 'bn' ? 'একাডেমিক' : 'Academic';
        else if (seg === 'administration') label = language === 'bn' ? 'প্রশাসন' : 'Administration';
        else if (seg === 'teachers') label = language === 'bn' ? 'শিক্ষকবৃন্দ' : 'Teachers';
        else if (seg === 'staff') label = language === 'bn' ? 'কর্মচারীবৃন্দ' : 'Staff';
        else if (seg === 'committee') label = language === 'bn' ? 'ব্যবস্থাপনা কমিটি' : 'Managing Committee';
        else if (seg === 'notices') label = language === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board';
        else if (seg === 'downloads') label = language === 'bn' ? 'ডাউনলোড ও ফরম' : 'Downloads';
        else if (seg === 'gallery') label = language === 'bn' ? 'ফটোগ্যালারি' : 'Photo Gallery';
        else if (seg === 'results') label = language === 'bn' ? 'ফলাফল কর্নার' : 'Results';
        else if (seg === 'contact') label = language === 'bn' ? 'যোগাযোগ' : 'Contact Us';
        else if (seg === 'search') label = language === 'bn' ? 'অনুসন্ধান' : 'Search';
        else if (seg === 'sitemap') label = language === 'bn' ? 'সাইটম্যাপ' : 'Sitemap';
        else if (seg === 'robots.txt') label = 'Robots.txt';
        else if (seg === 'pages' || seg === 'page') label = language === 'bn' ? 'পেইজ' : 'Pages';
        else if (seg === 'history') label = language === 'bn' ? 'ইতিহাস ও ঐতিহ্য' : 'History & Heritage';
        else if (seg === 'mission-vision') label = language === 'bn' ? 'লক্ষ্য ও উদ্দেশ্য' : 'Mission & Vision';
        else if (seg === 'facilities') label = language === 'bn' ? 'সুযোগ-সুবিধা' : 'Facilities';
        else if (seg === 'infrastructure') label = language === 'bn' ? 'ক্যাম্পাস ও অবকাঠামো' : 'Infrastructure';
        else if (seg === 'routine') label = language === 'bn' ? 'ক্লাস রুটিন' : 'Class Routine';
        else if (seg === 'syllabus') label = language === 'bn' ? 'সিলেবাস' : 'Syllabus';
        else if (seg === 'calendar') label = language === 'bn' ? 'একাডেমিক ক্যালেন্ডার' : 'Academic Calendar';
        else if (seg === 'holidays') label = language === 'bn' ? 'ছুটির তালিকা' : 'Holidays';
        else if (seg === 'classes') label = language === 'bn' ? 'শ্রেণী ও শাখা' : 'Classes & Sections';
        else {
          label = label.charAt(0).toUpperCase() + label.slice(1);
        }

        list.push({
          label,
          url: isLast ? undefined : cumulative,
        });
      });
    }

    return list;
  }, [currentPath, items, language, isHome]);

  // Inject Schema.org BreadcrumbList structured data
  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (breadcrumbList.length > 0) {
      const origin = window.location.origin;
      const schemaData = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbList.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.label,
          item: crumb.url ? (crumb.url.startsWith('http') ? crumb.url : `${origin}${crumb.url}`) : window.location.href,
        })),
      };

      let script = document.getElementById('seo-schema-breadcrumb') as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = 'seo-schema-breadcrumb';
        script.type = 'application/ld+json';
        script.setAttribute('data-managed-seo', 'true');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(schemaData);
    } else {
      const oldScript = document.getElementById('seo-schema-breadcrumb');
      if (oldScript) {
        oldScript.remove();
      }
    }
  }, [breadcrumbList]);

  if (isHome || breadcrumbList.length === 0) return null;

  return (
    <nav
      aria-label={language === 'bn' ? 'ব্রেডক্রাম্ব নেভিগেশন' : 'Breadcrumb Navigation'}
      className="bg-slate-100/90 border-b border-slate-200 text-xs py-2.5 px-4"
    >
      <div className="max-w-7xl mx-auto">
        <ol className="flex items-center flex-wrap gap-2 text-slate-600">
          {breadcrumbList.map((item, index) => {
            const isLast = index === breadcrumbList.length - 1;

            return (
              <li key={index} className="inline-flex items-center gap-2">
                {index > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                )}

                {item.url && !isLast ? (
                  <RouterLink
                    to={item.url}
                    className="inline-flex items-center gap-1 hover:text-emerald-700 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-emerald-600 rounded px-1"
                  >
                    {index === 0 && <Home className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </RouterLink>
                ) : (
                  <span
                    aria-current="page"
                    className="font-bold text-slate-900 truncate max-w-xs sm:max-w-md px-1"
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
};
