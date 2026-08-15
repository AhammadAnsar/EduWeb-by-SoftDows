/**
 * SoftDows EduWeb - SEOHead Component
 * Declarative component for dynamic page SEO, Canonical URLs, and OpenGraph configuration.
 */

import React from 'react';
import { SeoMetadataOptions } from '@/src/lib/seo/seoHelper';
import { usePageSeo } from '@/src/lib/seo/usePageSeo';

export const SEOHead: React.FC<Partial<SeoMetadataOptions>> = (props) => {
  usePageSeo(props);
  return null;
};
