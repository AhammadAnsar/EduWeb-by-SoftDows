/**
 * SoftDows EduWeb - Dynamic SEO & Metadata Engine
 * Handles Document Titles, Meta Descriptions, Canonical URLs, Open Graph,
 * Twitter Cards, Robots Directives, and Schema.org JSON-LD Structured Data without duplicates.
 */

import { InstitutionSettings } from '@/src/types';

export interface BreadcrumbItemSchema {
  label: string;
  url?: string;
}

export interface SeoMetadataOptions {
  title?: string;
  description?: string;
  keywords?: string | string[];
  ogImage?: string;
  ogType?: 'website' | 'article' | 'profile';
  canonicalPath?: string;
  canonicalUrl?: string;
  institution?: InstitutionSettings;
  noIndex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  breadcrumbs?: BreadcrumbItemSchema[];
  lang?: 'bn' | 'en';
}

export interface ComputedSeoData {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: string;
  ogUrl: string;
  canonicalUrl: string;
  noIndex: boolean;
  schemaOrgOrg: object;
  schemaOrgPage: object;
  schemaOrgBreadcrumb?: object;
}

/**
 * Computes normalized SEO metadata based on institution settings and page options
 */
export function generateSeoMetadata(options: SeoMetadataOptions): ComputedSeoData {
  const {
    title,
    description,
    keywords,
    ogImage,
    ogType = 'website',
    canonicalPath,
    canonicalUrl: explicitCanonicalUrl,
    institution,
    noIndex,
    publishedTime,
    modifiedTime,
    author,
    breadcrumbs,
    lang = 'bn',
  } = options;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://eduweb.softdows.edu.bd';

  // Institution identification
  const instNameBn = institution?.nameBangla || 'শিক্ষা প্রতিষ্ঠান';
  const instNameEn = institution?.nameEnglish || 'Educational Institution';
  const instName = lang === 'bn' ? instNameBn : instNameEn;

  const instTaglineBn = institution?.taglineBangla || 'গুনগত ও আধুনিক শিক্ষার নির্ভরযোগ্য বিদ্যাপীঠ';
  const instTaglineEn = institution?.taglineEnglish || 'Excellence in Quality Modern Education';
  const instTagline = lang === 'bn' ? instTaglineBn : instTaglineEn;

  const eiinStr = institution?.eiin ? `EIIN: ${institution.eiin}` : '';
  const defaultLogo = institution?.logoUrl || `${origin}/favicon.ico`;

  // Compute final Document Title
  let fullTitle: string;
  if (title) {
    if (title.includes(instNameBn) || title.includes(instNameEn)) {
      fullTitle = title;
    } else {
      fullTitle = `${title} | ${instName}${eiinStr ? ` - ${eiinStr}` : ''}`;
    }
  } else {
    fullTitle = `${instName} | ${instTagline}${eiinStr ? ` (${eiinStr})` : ''}`;
  }

  // Compute Description
  let metaDescription = description;
  if (!metaDescription) {
    const address = lang === 'bn' ? institution?.contact?.addressBangla : institution?.contact?.addressEnglish;
    metaDescription = `${instName} এর অফিশিয়াল ওয়েব পোর্টাল। নোটিশ বোর্ড, ফলাফল, শিক্ষক তালিকা, একাডেমিক তথ্য ও ভর্তি সংক্রান্ত যাবতীয় তথ্য। ${address || ''}`.trim();
  }

  // Compute Keywords
  let metaKeywords = '';
  if (Array.isArray(keywords)) {
    metaKeywords = keywords.join(', ');
  } else if (typeof keywords === 'string') {
    metaKeywords = keywords;
  } else {
    metaKeywords = `${instNameBn}, ${instNameEn}, ${institution?.eiin || ''}, School, College, Education Board, Bangladesh, Notice Board, Results, Admission`;
  }

  // Canonical URL
  let resolvedCanonicalUrl: string;
  if (explicitCanonicalUrl) {
    resolvedCanonicalUrl = explicitCanonicalUrl;
  } else if (canonicalPath) {
    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    resolvedCanonicalUrl = `${origin}${cleanPath}`;
  } else if (typeof window !== 'undefined') {
    resolvedCanonicalUrl = window.location.href.split('?')[0].split('#')[0];
  } else {
    resolvedCanonicalUrl = `${origin}/`;
  }

  // OG Image (Absolute URL)
  let resolvedOgImage = ogImage || defaultLogo;
  if (resolvedOgImage.startsWith('/')) {
    resolvedOgImage = `${origin}${resolvedOgImage}`;
  }

  // Schema.org EducationalOrganization structured data
  const schemaOrgOrg = {
    '@context': 'https://schema.org',
    '@type': institution?.institutionType === 'college' ? 'CollegeOrUniversity' : 'School',
    name: instNameBn,
    alternateName: instNameEn,
    url: origin,
    logo: resolvedOgImage,
    identifier: institution?.eiin ? String(institution.eiin) : undefined,
    description: metaDescription,
    telephone: institution?.contact?.phonePrimary || undefined,
    email: institution?.contact?.email || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: institution?.contact?.addressBangla || institution?.contact?.addressEnglish || undefined,
      addressCountry: 'BD',
    },
  };

  // Schema.org WebPage structured data
  const schemaOrgPage = {
    '@context': 'https://schema.org',
    '@type': ogType === 'article' ? 'Article' : 'WebPage',
    name: fullTitle,
    description: metaDescription,
    url: resolvedCanonicalUrl,
    inLanguage: lang === 'bn' ? 'bn-BD' : 'en-US',
    isPartOf: {
      '@type': 'WebSite',
      name: instName,
      url: origin,
    },
    datePublished: publishedTime || undefined,
    dateModified: modifiedTime || publishedTime || undefined,
    author: author ? { '@type': 'Person', name: author } : { '@type': 'Organization', name: instName },
  };

  // Schema.org BreadcrumbList structured data
  let schemaOrgBreadcrumb: object | undefined = undefined;
  if (breadcrumbs && breadcrumbs.length > 0) {
    schemaOrgBreadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.label,
        item: crumb.url ? (crumb.url.startsWith('http') ? crumb.url : `${origin}${crumb.url}`) : resolvedCanonicalUrl,
      })),
    };
  }

  return {
    title: fullTitle,
    description: metaDescription,
    keywords: metaKeywords,
    ogTitle: fullTitle,
    ogDescription: metaDescription,
    ogImage: resolvedOgImage,
    ogType,
    ogUrl: resolvedCanonicalUrl,
    canonicalUrl: resolvedCanonicalUrl,
    noIndex: Boolean(noIndex),
    schemaOrgOrg,
    schemaOrgPage,
    schemaOrgBreadcrumb,
  };
}

/**
 * Safely updates or creates a unique meta tag without duplicating
 */
function setMetaTag(attributeName: 'name' | 'property', attributeValue: string, content: string) {
  if (typeof document === 'undefined') return;

  // Search existing meta tag by attribute
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, attributeValue);
    element.setAttribute('data-managed-seo', 'true');
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Safely updates or creates the canonical link tag without duplicating
 */
function setCanonicalTag(url: string) {
  if (typeof document === 'undefined') return;

  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('data-managed-seo', 'true');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * Safely updates or creates JSON-LD structured script tags without duplicating
 */
function setJsonLdScript(id: string, data: object) {
  if (typeof document === 'undefined') return;

  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.setAttribute('data-managed-seo', 'true');
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

/**
 * Applies complete, valid, non-duplicated SEO metadata to document.head in client runtime
 */
export function applyDocumentMetadata(options: SeoMetadataOptions) {
  if (typeof document === 'undefined') return;

  const data = generateSeoMetadata(options);

  // 1. Document Title
  document.title = data.title;

  // 2. Standard Search Meta
  setMetaTag('name', 'description', data.description);
  setMetaTag('name', 'keywords', data.keywords);
  setMetaTag('name', 'robots', data.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

  // 3. Canonical Tag
  setCanonicalTag(data.canonicalUrl);

  // 4. OpenGraph Tags
  setMetaTag('property', 'og:title', data.ogTitle);
  setMetaTag('property', 'og:description', data.ogDescription);
  setMetaTag('property', 'og:image', data.ogImage);
  setMetaTag('property', 'og:url', data.ogUrl);
  setMetaTag('property', 'og:type', data.ogType);
  setMetaTag('property', 'og:site_name', options.institution?.nameBangla || 'SoftDows EduWeb');
  setMetaTag('property', 'og:locale', options.lang === 'bn' ? 'bn_BD' : 'en_US');

  // 5. Twitter Card Tags
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', data.ogTitle);
  setMetaTag('name', 'twitter:description', data.ogDescription);
  setMetaTag('name', 'twitter:image', data.ogImage);

  // 6. Schema.org JSON-LD Structured Data
  setJsonLdScript('seo-schema-org', data.schemaOrgOrg);
  setJsonLdScript('seo-schema-page', data.schemaOrgPage);
  if (data.schemaOrgBreadcrumb) {
    setJsonLdScript('seo-schema-breadcrumb', data.schemaOrgBreadcrumb);
  } else {
    // Remove previous breadcrumb script if none on current page
    const oldBreadcrumb = document.getElementById('seo-schema-breadcrumb');
    if (oldBreadcrumb) {
      oldBreadcrumb.remove();
    }
  }
}
