/**
 * SoftDows EduWeb - Reusable Dynamic CMS Page Renderer
 * Renders any dynamic Firestore or system page via content blocks, SEO metadata, breadcrumbs, and 404 handling.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useAuth } from '@/src/context/AuthContext';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { DynamicPage, ContentBlock } from '@/src/types';
import { Breadcrumbs } from '@/src/components/public/Breadcrumbs';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { NotFoundPage } from '@/src/pages/public/NotFoundPage';
import { formatLocalizedDate } from '@/src/lib/utils/formatters';
import {
  FileText,
  Calendar,
  EyeOff,
  Archive,
  ArrowRight,
  Quote,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Layers,
} from 'lucide-react';

interface PageRendererProps {
  slug?: string;
  pageData?: DynamicPage | null;
}

// ----------------------------------------------------
// Content Block Sub-Components
// ----------------------------------------------------

const HeadingBlockRenderer: React.FC<{ block: Extract<ContentBlock, { type: 'heading' }> }> = ({ block }) => {
  const { language, localize } = useLanguage();
  const text = localize(block.textBangla, block.textEnglish);
  const subtitle = localize(block.subtitleBangla || '', block.subtitleEnglish || '');
  const alignClass =
    block.align === 'center' ? 'text-center' : block.align === 'right' ? 'text-right' : 'text-left';

  const level = Number(block.level) || 2;

  return (
    <div className={`space-y-2 my-4 ${alignClass}`}>
      {level === 1 && (
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
          {text}
        </h1>
      )}
      {level === 2 && (
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-emerald-600 rounded-full inline-block shrink-0" />
            <span>{text}</span>
          </h2>
        </div>
      )}
      {level === 3 && <h3 className="text-lg sm:text-xl font-bold text-slate-800">{text}</h3>}
      {level >= 4 && <h4 className="text-base sm:text-lg font-semibold text-slate-800">{text}</h4>}

      {subtitle && <p className="text-xs sm:text-sm text-slate-500 font-medium">{subtitle}</p>}
    </div>
  );
};

const RichTextBlockRenderer: React.FC<{ block: Extract<ContentBlock, { type: 'rich_text' }> }> = ({ block }) => {
  const { language } = useLanguage();
  const rawHtml = language === 'bn' ? (block.contentHtmlBangla || block.contentHtmlEnglish) : (block.contentHtmlEnglish || block.contentHtmlBangla);

  if (!rawHtml) return null;

  const isFormatted = rawHtml.includes('<p>') || rawHtml.includes('<div>') || rawHtml.includes('<ul>') || rawHtml.includes('<h');
  const safeContent = isFormatted ? rawHtml : rawHtml.replace(/\n/g, '<br />');

  return (
    <div
      className="prose prose-slate max-w-none text-xs sm:text-sm lg:text-base leading-relaxed text-slate-700 space-y-3"
      dangerouslySetInnerHTML={{ __html: safeContent }}
    />
  );
};

const ImageBlockRenderer: React.FC<{ block: Extract<ContentBlock, { type: 'image' }> }> = ({ block }) => {
  const { localize } = useLanguage();
  const caption = localize(block.captionBangla || '', block.captionEnglish || '');

  return (
    <figure className="my-6 space-y-2">
      <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-xs bg-slate-50">
        <img
          src={block.imageUrl}
          alt={block.altText || caption || 'Page illustration'}
          className="w-full h-auto max-h-[540px] object-cover hover:scale-[1.01] transition-transform duration-300"
          loading="lazy"
        />
      </div>
      {caption && (
        <figcaption className="text-center text-xs text-slate-500 font-medium italic pt-1">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

const ImageWithTextBlockRenderer: React.FC<{
  block: Extract<ContentBlock, { type: 'image_with_text' | 'image_text' }>;
}> = ({ block }) => {
  const { localize, language } = useLanguage();
  const title = localize(block.titleBangla || '', block.titleEnglish || '');
  const text = localize(block.textBangla, block.textEnglish);
  const isImageRight = block.imagePosition === 'right';

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-center my-6">
      <div
        className={`md:col-span-5 ${
          isImageRight ? 'md:order-2' : 'md:order-1'
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-slate-100">
          <img
            src={block.imageUrl}
            alt={title || 'Visual illustration'}
            className="w-full h-64 md:h-72 object-cover"
            loading="lazy"
          />
        </div>
      </div>

      <div
        className={`md:col-span-7 space-y-3 ${
          isImageRight ? 'md:order-1' : 'md:order-2'
        }`}
      >
        {title && (
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            {title}
          </h3>
        )}
        <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {text}
        </div>
      </div>
    </div>
  );
};

const QuoteBlockRenderer: React.FC<{
  block: Extract<ContentBlock, { type: 'quote' | 'quote_message' }>;
}> = ({ block }) => {
  const { localize } = useLanguage();
  const quote = localize(block.quoteBangla, block.quoteEnglish);
  const authorName = localize(block.authorNameBangla || '', block.authorNameEnglish || '');
  const authorDesignation = localize(
    block.authorDesignationBangla || '',
    block.authorDesignationEnglish || ''
  );

  return (
    <div className="my-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 shadow-md border border-emerald-900/30">
      <Quote className="absolute right-4 bottom-4 w-24 h-24 text-emerald-500/10 pointer-events-none" />
      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {block.authorPhotoUrl && (
          <img
            src={block.authorPhotoUrl}
            alt={authorName}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-emerald-500/40 shadow-sm shrink-0"
          />
        )}
        <div className="space-y-2.5 flex-1">
          <p className="text-sm sm:text-base lg:text-lg italic font-serif leading-relaxed text-emerald-50">
            “{quote}”
          </p>
          {(authorName || authorDesignation) && (
            <div className="pt-2 border-t border-emerald-800/40">
              {authorName && <p className="text-xs sm:text-sm font-bold text-emerald-300">{authorName}</p>}
              {authorDesignation && (
                <p className="text-xs text-slate-400">{authorDesignation}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CtaBlockRenderer: React.FC<{ block: Extract<ContentBlock, { type: 'cta' }> }> = ({ block }) => {
  const { localize } = useLanguage();
  const title = localize(block.titleBangla, block.titleEnglish);
  const subtitle = localize(block.subtitleBangla || '', block.subtitleEnglish || '');
  const btnText = localize(block.buttonTextBangla, block.buttonTextEnglish);
  const secBtnText = localize(
    block.secondaryButtonTextBangla || '',
    block.secondaryButtonTextEnglish || ''
  );

  const bgStyle = block.bgStyle || 'emerald';
  let bgClass = 'bg-gradient-to-r from-emerald-800 to-slate-900 text-white';
  let btnClass = 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold';
  let secBtnClass = 'bg-white/10 hover:bg-white/20 text-white font-medium';

  if (bgStyle === 'dark') {
    bgClass = 'bg-slate-900 text-white';
    btnClass = 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold';
    secBtnClass = 'bg-slate-800 hover:bg-slate-700 text-slate-200';
  } else if (bgStyle === 'slate') {
    bgClass = 'bg-slate-100 border border-slate-200 text-slate-900';
    btnClass = 'bg-emerald-700 hover:bg-emerald-800 text-white font-bold';
    secBtnClass = 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50';
  } else if (bgStyle === 'outline') {
    bgClass = 'bg-white border-2 border-emerald-600 text-slate-900';
    btnClass = 'bg-emerald-600 hover:bg-emerald-700 text-white font-bold';
    secBtnClass = 'bg-slate-100 hover:bg-slate-200 text-slate-800';
  }

  return (
    <div className={`rounded-2xl p-6 sm:p-8 shadow-md my-8 space-y-4 ${bgClass}`}>
      <div className="max-w-2xl space-y-1.5">
        <h3 className="text-lg sm:text-2xl font-bold tracking-tight">{title}</h3>
        {subtitle && <p className="text-xs sm:text-sm opacity-90 leading-relaxed">{subtitle}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        {block.buttonUrl && btnText && (
          <RouterLink
            to={block.buttonUrl}
            className={`inline-flex items-center gap-2 text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-all ${btnClass}`}
          >
            <span>{btnText}</span>
            <ArrowRight className="w-4 h-4" />
          </RouterLink>
        )}

        {block.secondaryButtonUrl && secBtnText && (
          <RouterLink
            to={block.secondaryButtonUrl}
            className={`inline-flex items-center gap-2 text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-all ${secBtnClass}`}
          >
            <span>{secBtnText}</span>
          </RouterLink>
        )}
      </div>
    </div>
  );
};

const DividerBlockRenderer: React.FC<{ block: Extract<ContentBlock, { type: 'divider' }> }> = ({ block }) => {
  const spacingClass =
    block.spacing === 'sm' ? 'my-4' : block.spacing === 'lg' ? 'my-10' : 'my-6';

  if (block.style === 'blank') {
    return <div className={spacingClass} />;
  }

  if (block.style === 'dots') {
    return (
      <div className={`flex items-center justify-center gap-2 text-slate-300 ${spacingClass}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
      </div>
    );
  }

  if (block.style === 'dashed') {
    return <hr className={`border-dashed border-slate-300 ${spacingClass}`} />;
  }

  if (block.style === 'gradient') {
    return (
      <div
        className={`h-0.5 w-full bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-60 ${spacingClass}`}
      />
    );
  }

  return <hr className={`border-slate-200 ${spacingClass}`} />;
};

// ----------------------------------------------------
// Main PageRenderer Component
// ----------------------------------------------------

export const PageRenderer: React.FC<PageRendererProps> = ({ slug: propSlug, pageData }) => {
  const { currentPath } = useRouter();
  const { language, t, localize } = useLanguage();
  const { institution } = useInstitution();
  const { isAuthenticated, hasRole } = useAuth();

  const [page, setPage] = useState<DynamicPage | null>(pageData || null);
  const [loading, setLoading] = useState(!pageData);

  // Derive target slug
  const targetSlug =
    propSlug ||
    currentPath
      .replace(/^\/pages\//, '')
      .replace(/^\/page\//, '')
      .replace(/^\/+|\/+$/g, '') ||
    'about';

  useEffect(() => {
    if (pageData) {
      setPage(pageData);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    InstitutionService.getPageBySlug(targetSlug).then((found) => {
      if (isMounted) {
        setPage(found);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [targetSlug, pageData]);

  // Dynamic document title & SEO metadata updates via centralized SEO engine
  const pageTitle = page ? localize(page.titleBangla, page.titleEnglish) : '';
  const pageSubtitle = page ? localize(page.subtitleBangla || '', page.subtitleEnglish || '') : '';
  const metaTitle = page?.seo?.metaTitle || (page ? `${pageTitle}` : '');
  const metaDescription =
    page?.seo?.metaDescription ||
    pageSubtitle ||
    (page?.contentBangla || page?.contentEnglish || '').slice(0, 160).replace(/<[^>]*>/g, '') ||
    '';
  const metaKeywords = page?.seo?.metaKeywords || undefined;
  const heroImage = page ? (page.bannerImageUrl || page.featuredImageUrl) : undefined;
  const canonicalPath = page?.slug ? `/pages/${page.slug}` : undefined;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4" role="status" aria-busy="true">
        <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-semibold">
          {language === 'bn' ? 'পেইজের তথ্য লোড হচ্ছে...' : 'Loading dynamic page content...'}
        </p>
      </div>
    );
  }

  // 404 Handling
  if (!page) {
    return <NotFoundPage />;
  }

  // Draft / Archived Access Control
  const isDraft = page.status === 'draft';
  const isArchived = page.status === 'archived';
  const canPreview = isAuthenticated && (hasRole('admin') || hasRole('editor'));

  if ((isDraft || isArchived) && !canPreview) {
    return <NotFoundPage />;
  }

  // Build breadcrumb items
  const categoryLabel = page.category
    ? page.category.charAt(0).toUpperCase() + page.category.slice(1)
    : t('pages', 'Pages');

  const breadcrumbItems = [
    { label: categoryLabel, url: `/${page.category || 'pages'}` },
    { label: pageTitle },
  ];

  const directContent =
    language === 'bn'
      ? page.contentBangla || page.contentEnglish
      : page.contentEnglish || page.contentBangla;

  return (
    <div className="space-y-6">
      {/* Unique Dynamic Page SEO Metadata */}
      <SEOHead
        title={metaTitle}
        description={metaDescription}
        keywords={metaKeywords}
        ogImage={page.seo?.ogImageUrl || heroImage}
        canonicalPath={canonicalPath}
        ogType="article"
        publishedTime={page.createdAt}
        modifiedTime={page.updatedAt || page.createdAt}
        breadcrumbs={breadcrumbItems}
      />

      {/* Semantic Breadcrumbs */}
      <Breadcrumbs items={breadcrumbItems} />

      {/* Admin Notice for Draft / Archived Mode */}
      {canPreview && (isDraft || isArchived) && (
        <div className="max-w-5xl mx-auto px-4">
          <div
            className={`flex items-center justify-between p-3.5 rounded-xl border text-xs font-semibold ${
              isDraft
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {isDraft ? <EyeOff className="w-4 h-4 text-amber-600" /> : <Archive className="w-4 h-4 text-rose-600" />}
              <span>
                {isDraft
                  ? language === 'bn'
                    ? 'খসড়া (Draft) মোড: এই পেইজটি এখনো সর্বসাধারণের জন্য প্রকাশিত হয়নি।'
                    : 'Draft Mode: This page is currently unpublished and visible only to editors.'
                  : language === 'bn'
                  ? 'আর্কাইভ (Archived) মোড: এই পেইজটি আর্কাইভ অবস্থায় সংরক্ষিত রয়েছে।'
                  : 'Archived Mode: This page is marked as archived.'}
              </span>
            </div>

            <RouterLink
              to="/admin/pages"
              className="px-2.5 py-1 bg-white border rounded-lg text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs font-bold"
            >
              {language === 'bn' ? 'এডিট করুন' : 'Edit in Admin'}
            </RouterLink>
          </div>
        </div>
      )}

      {/* Main Page Container */}
      <main className="max-w-5xl mx-auto px-4 pb-16 space-y-8">
        {/* Page Hero Header */}
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-950 text-white p-6 sm:p-10 shadow-lg border border-slate-800">
          {heroImage && (
            <div className="absolute inset-0 opacity-20 bg-center bg-cover pointer-events-none">
              <img
                src={heroImage}
                alt={pageTitle}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="relative z-10 space-y-3 max-w-3xl">
            {page.category && (
              <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-full font-semibold border border-emerald-500/30">
                <Layers className="w-3.5 h-3.5" />
                <span className="capitalize">{page.category}</span>
              </div>
            )}

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight">
              {pageTitle}
            </h1>

            {pageSubtitle && (
              <p className="text-sm sm:text-base text-emerald-100/90 font-light leading-relaxed">
                {pageSubtitle}
              </p>
            )}

            <div className="flex items-center gap-4 pt-2 text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {language === 'bn' ? 'সর্বশেষ হালনাগাদ:' : 'Last updated:'}{' '}
                  {formatLocalizedDate(page.updatedAt || page.createdAt, language)}
                </span>
              </span>
            </div>
          </div>
        </header>

        {/* Featured Banner (if distinct from hero) */}
        {page.featuredImageUrl && !page.bannerImageUrl && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-xs bg-slate-50">
            <img
              src={page.featuredImageUrl}
              alt={pageTitle}
              className="w-full h-64 sm:h-96 object-cover"
            />
          </div>
        )}

        {/* Page Content & Blocks Renderer */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
          {/* Direct Text / Rich Content if defined */}
          {directContent && (
            <div
              className="prose prose-slate max-w-none text-xs sm:text-sm lg:text-base leading-relaxed text-slate-700 whitespace-pre-line"
              dangerouslySetInnerHTML={{
                __html:
                  directContent.includes('<p>') || directContent.includes('<div>')
                    ? directContent
                    : directContent.replace(/\n/g, '<br />'),
              }}
            />
          )}

          {/* Sequential Dynamic Content Blocks */}
          {page.blocks && page.blocks.length > 0 && (
            <div className="space-y-6">
              {page.blocks.map((block) => {
                switch (block.type) {
                  case 'heading':
                    return <HeadingBlockRenderer key={block.id} block={block} />;
                  case 'rich_text':
                    return <RichTextBlockRenderer key={block.id} block={block} />;
                  case 'image':
                    return <ImageBlockRenderer key={block.id} block={block} />;
                  case 'image_with_text':
                  case 'image_text':
                    return <ImageWithTextBlockRenderer key={block.id} block={block} />;
                  case 'quote':
                  case 'quote_message':
                    return <QuoteBlockRenderer key={block.id} block={block} />;
                  case 'cta':
                    return <CtaBlockRenderer key={block.id} block={block} />;
                  case 'divider':
                    return <DividerBlockRenderer key={block.id} block={block} />;
                  case 'hero_banner':
                    return (
                      <div
                        key={block.id}
                        className="p-6 bg-slate-50 rounded-xl space-y-2 border border-slate-100"
                      >
                        <h3 className="text-lg font-bold text-slate-900">
                          {localize(block.titleBangla, block.titleEnglish)}
                        </h3>
                        {block.subtitleBangla && (
                          <p className="text-xs text-slate-600">
                            {localize(block.subtitleBangla, block.subtitleEnglish || '')}
                          </p>
                        )}
                        {block.ctaUrl && block.ctaTextEnglish && (
                          <RouterLink
                            to={block.ctaUrl}
                            className="inline-flex items-center gap-1 text-xs text-emerald-700 font-bold hover:underline pt-2"
                          >
                            <span>{localize(block.ctaTextBangla || '', block.ctaTextEnglish)}</span>
                            <ArrowRight className="w-3 h-3" />
                          </RouterLink>
                        )}
                      </div>
                    );
                  default:
                    return null;
                }
              })}
            </div>
          )}
        </article>
      </main>
    </div>
  );
};
