/**
 * SoftDows EduWeb - Public Dynamic Page View
 * Wraps the unified PageRenderer for dynamic routes (/pages/:slug, /page/:slug, and direct slugs).
 */

import React from 'react';
import { PageRenderer } from '@/src/components/public/PageRenderer';

export const DynamicPageView: React.FC<{ slug?: string }> = ({ slug }) => {
  return <PageRenderer slug={slug} />;
};
