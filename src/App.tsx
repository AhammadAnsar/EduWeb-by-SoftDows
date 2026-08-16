/**
 * SoftDows EduWeb - Main Application Container & Route Dispatcher
 * Multi-Tenancy School/College Dynamic CMS & Education Website Platform
 */

import React from 'react';
import { LanguageProvider } from '@/src/context/LanguageContext';
import { InstitutionProvider, useInstitution } from '@/src/context/InstitutionContext';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { RouterProvider, useRouter, matchPath } from '@/src/lib/router/Router';
import { ErrorBoundary } from '@/src/components/shared/ErrorBoundary';

// Public Components
import { Header } from '@/src/components/public/Header';
import { Breadcrumbs } from '@/src/components/public/Breadcrumbs';
import { Footer } from '@/src/components/public/Footer';

// Public Pages
import { HomePage } from '@/src/pages/public/HomePage';
import { AboutPage } from '@/src/pages/public/AboutPage';
import { AcademicPage } from '@/src/pages/public/AcademicPage';
import { AdministrationPage } from '@/src/pages/public/AdministrationPage';
import { NoticesPage } from '@/src/pages/public/NoticesPage';
import { DownloadsPage } from '@/src/pages/public/DownloadsPage';
import { GalleryPage } from '@/src/pages/public/GalleryPage';
import { ResultsPage } from '@/src/pages/public/ResultsPage';
import { ContactPage } from '@/src/pages/public/ContactPage';
import { SearchPage } from '@/src/pages/public/SearchPage';
import { SitemapPage } from '@/src/pages/public/SitemapPage';
import { RobotsTxtPage } from '@/src/pages/public/RobotsTxtPage';
import { PageRenderer } from '@/src/components/public/PageRenderer';
import { NotFoundPage } from '@/src/pages/public/NotFoundPage';

// Admin Layout & Pages
import { AdminLayout } from '@/src/components/admin/AdminLayout';
import { AdminLoginPage } from '@/src/pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '@/src/pages/admin/AdminDashboardPage';
import { InstitutionInfoPage } from '@/src/pages/admin/InstitutionInfoPage';
import { HeadMessagePage } from '@/src/pages/admin/HeadMessagePage';
import { TeacherManagementPage } from '@/src/pages/admin/TeacherManagementPage';
import { StaffManagementPage } from '@/src/pages/admin/StaffManagementPage';
import { CommitteeManagementPage } from '@/src/pages/admin/CommitteeManagementPage';
import { AcademicManagementPage } from '@/src/pages/admin/AcademicManagementPage';
import { StatisticsManagementPage } from '@/src/pages/admin/StatisticsManagementPage';
import { NoticeManagementPage } from '@/src/pages/admin/NoticeManagementPage';
import { EventManagementPage } from '@/src/pages/admin/EventManagementPage';
import { GalleryManagementPage } from '@/src/pages/admin/GalleryManagementPage';
import { DownloadManagementPage } from '@/src/pages/admin/DownloadManagementPage';
import { ImportantLinksPage } from '@/src/pages/admin/ImportantLinksPage';
import { ThemeStylerPage } from '@/src/pages/admin/ThemeStylerPage';
import { HomepageLayoutPage } from '@/src/pages/admin/HomepageLayoutPage';
import { AdminSliderManagementPage } from '@/src/pages/admin/AdminSliderManagementPage';
import { DynamicPagesManagerPage } from '@/src/pages/admin/DynamicPagesManagerPage';
import { MenuNavigationPage } from '@/src/pages/admin/MenuNavigationPage';
import { MediaLibraryPage } from '@/src/pages/admin/MediaLibraryPage';
import { GeneralSettingsPage } from '@/src/pages/admin/GeneralSettingsPage';
import { HeaderSettingsPage } from '@/src/pages/admin/HeaderSettingsPage';
import { FooterSettingsPage } from '@/src/pages/admin/FooterSettingsPage';
import { SeoSettingsPage } from '@/src/pages/admin/SeoSettingsPage';
import { UserRoleManagementPage } from '@/src/pages/admin/UserRoleManagementPage';
import { AuditLogsPage } from '@/src/pages/admin/AuditLogsPage';
import { ThemeModeProvider } from '@/src/context/ThemeModeContext';

const AppContent: React.FC = () => {
  const { currentPath, navigate } = useRouter();
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const { institution, loading: instLoading } = useInstitution();

  // Admin Routes Checking
  const isAdminRoute = currentPath.startsWith('/admin');

  // Public & Admin Loading Block
  if (instLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-500 font-mono">Loading / লোড হচ্ছে...</p>
      </div>
    );
  }

  if (isAdminRoute && authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-6 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-300 font-mono">Verifying Access...</p>
      </div>
    );
  }

  // Admin Login Page
  if (currentPath === '/admin/login' || currentPath === '/admin/login/') {
    return <AdminLoginPage />;
  }

  // Admin Logout Route
  if (currentPath === '/admin/logout' || currentPath === '/admin/logout/') {
    if (isAuthenticated) {
      logout();
    }
    return <AdminLoginPage />;
  }

  // Admin Protected Routes
  if (isAdminRoute) {
    if (!isAuthenticated) {
      return <AdminLoginPage />;
    }

    const adminPath = currentPath.replace(/\/+$/, '') || '/admin';
    let AdminView: React.ReactNode = <AdminDashboardPage />;

    if (adminPath === '/admin' || adminPath === '/admin/dashboard') {
      AdminView = <AdminDashboardPage />;
    } else if (adminPath === '/admin/institution' || adminPath === '/admin/institution/info') {
      AdminView = <InstitutionInfoPage />;
    } else if (adminPath === '/admin/institution/head-message') {
      AdminView = <HeadMessagePage />;
    } else if (adminPath === '/admin/institution/teachers') {
      AdminView = <TeacherManagementPage />;
    } else if (adminPath === '/admin/institution/staff') {
      AdminView = <StaffManagementPage />;
    } else if (adminPath === '/admin/institution/committee') {
      AdminView = <CommitteeManagementPage />;
    } else if (adminPath === '/admin/institution/academic') {
      AdminView = <AcademicManagementPage />;
    } else if (adminPath === '/admin/institution/statistics') {
      AdminView = <StatisticsManagementPage />;
    } else if (adminPath === '/admin/content/notices') {
      AdminView = <NoticeManagementPage />;
    } else if (adminPath === '/admin/content/events') {
      AdminView = <EventManagementPage />;
    } else if (adminPath === '/admin/content/gallery') {
      AdminView = <GalleryManagementPage />;
    } else if (adminPath === '/admin/content/downloads') {
      AdminView = <DownloadManagementPage />;
    } else if (adminPath === '/admin/content/links' || adminPath === '/admin/content/important-links') {
      AdminView = <ImportantLinksPage />;
    } else if (adminPath === '/admin/settings/theme' || adminPath === '/admin/website/theme' || adminPath === '/admin/theme') {
      AdminView = <ThemeStylerPage />;
    } else if (adminPath === '/admin/homepage/slider') {
      AdminView = <AdminSliderManagementPage />;
    } else if (adminPath === '/admin/homepage' || adminPath === '/admin/website/homepage') {
      AdminView = <HomepageLayoutPage />;
    } else if (adminPath === '/admin/pages' || adminPath === '/admin/website/pages') {
      AdminView = <DynamicPagesManagerPage />;
    } else if (adminPath === '/admin/navigation' || adminPath === '/admin/website/menu' || adminPath === '/admin/website/menus') {
      AdminView = <MenuNavigationPage />;
    } else if (adminPath === '/admin/media') {
      AdminView = <MediaLibraryPage />;
    } else if (adminPath === '/admin/settings' || adminPath === '/admin/settings/general') {
      AdminView = <GeneralSettingsPage />;
    } else if (adminPath === '/admin/settings/header' || adminPath === '/admin/website/header') {
      AdminView = <HeaderSettingsPage />;
    } else if (adminPath === '/admin/settings/footer' || adminPath === '/admin/website/footer') {
      AdminView = <FooterSettingsPage />;
    } else if (adminPath === '/admin/seo' || adminPath === '/admin/settings/seo' || adminPath === '/admin/website/seo') {
      AdminView = <SeoSettingsPage />;
    } else if (adminPath === '/admin/users' || adminPath === '/admin/users/roles') {
      AdminView = <UserRoleManagementPage />;
    } else if (adminPath === '/admin/users/audit' || adminPath === '/admin/system/audit-logs' || adminPath === '/admin/audit') {
      AdminView = <AuditLogsPage />;
    }

    return <AdminLayout>{AdminView}</AdminLayout>;
  }

  // Public Routes Dispatcher
  let PublicView: React.ReactNode = <HomePage />;

  // Normalize path without trailing slash for matching
  const normPath = currentPath.replace(/\/+$/, '') || '/';

  if (normPath === '/' || normPath === '') {
    PublicView = <HomePage />;
  } else if (normPath === '/about') {
    PublicView = <PageRenderer slug="about" />;
  } else if (normPath.startsWith('/about/')) {
    PublicView = <AboutPage />;
  } else if (normPath === '/academic') {
    PublicView = <PageRenderer slug="academic" />;
  } else if (normPath.startsWith('/academic/')) {
    PublicView = <AcademicPage />;
  } else if (normPath === '/administration') {
    PublicView = <PageRenderer slug="administration" />;
  } else if (normPath.startsWith('/administration/') || normPath === '/teachers') {
    PublicView = <AdministrationPage />;
  } else if (normPath === '/contact') {
    PublicView = <PageRenderer slug="contact" />;
  } else if (normPath.startsWith('/contact/')) {
    PublicView = <ContactPage />;
  } else if (normPath.startsWith('/notices')) {
    PublicView = <NoticesPage />;
  } else if (normPath.startsWith('/downloads')) {
    PublicView = <DownloadsPage />;
  } else if (normPath.startsWith('/gallery')) {
    PublicView = <GalleryPage />;
  } else if (normPath.startsWith('/results')) {
    PublicView = <ResultsPage />;
  } else if (normPath.startsWith('/search')) {
    PublicView = <SearchPage />;
  } else if (normPath === '/sitemap' || normPath === '/sitemap.xml') {
    PublicView = <SitemapPage />;
  } else if (normPath === '/robots.txt') {
    PublicView = <RobotsTxtPage />;
  } else {
    // Check dynamic page matcher /pages/:slug or /page/:slug
    const pagesMatch = matchPath('/pages/:slug', currentPath);
    const pageMatch = matchPath('/page/:slug', currentPath);

    if (pagesMatch.matched && pagesMatch.params.slug) {
      PublicView = <PageRenderer slug={pagesMatch.params.slug} />;
    } else if (pageMatch.matched && pageMatch.params.slug) {
      PublicView = <PageRenderer slug={pageMatch.params.slug} />;
    } else {
      // Dynamic fallback for direct root slugs (e.g. /campus-facilities, /rules-regulations)
      const directSlug = normPath.replace(/^\//, '');
      PublicView = <PageRenderer slug={directSlug} />;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-600 selection:text-white">
      <Header />
      <Breadcrumbs />
      <main className="flex-1">{PublicView}</main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeModeProvider>
        <LanguageProvider>
          <InstitutionProvider>
            <AuthProvider>
              <RouterProvider>
                <AppContent />
              </RouterProvider>
            </AuthProvider>
          </InstitutionProvider>
        </LanguageProvider>
      </ThemeModeProvider>
    </ErrorBoundary>
  );
}
