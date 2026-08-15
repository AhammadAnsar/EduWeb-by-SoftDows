/**
 * SoftDows EduWeb - usePageSeo Hook
 * React hook for declaratively setting page title, description, canonical, OG tags, and structured data.
 */

import { useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { applyDocumentMetadata, SeoMetadataOptions } from './seoHelper';

export function usePageSeo(options: Partial<SeoMetadataOptions>) {
  const { institution } = useInstitution();
  const { language } = useLanguage();

  useEffect(() => {
    applyDocumentMetadata({
      institution,
      lang: language,
      ...options,
    });
  }, [
    institution,
    language,
    options.title,
    options.description,
    options.canonicalPath,
    options.canonicalUrl,
    options.ogImage,
    options.ogType,
    options.noIndex,
    options.keywords,
  ]);
}
