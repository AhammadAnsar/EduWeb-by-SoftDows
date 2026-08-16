/**
 * SoftDows EduWeb - Main Application Container & Route Dispatcher
 * Multi-Tenancy School/College Dynamic CMS & Education Website Platform
 */

import React, { Suspense } from 'react';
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
const HomePage = React.lazy(() => import('@/src/pages/public/HomePage').then(m => ({ default: m.HomePage })));
const AboutPage = React.lazy(() => import('@/src/pages/public/AboutPage').then(m => ({ default: m.AboutPage })));
const AcademicPage = React.lazy(() => import('@/src/pages/public/AcademicPage').then(m => ({ default: m.AcademicPage })));
const AdministrationPage = React.lazy(() => import('@/src/pages/public/AdministrationPage').then(m => ({ default: m.AdministrationPage })));
const NoticesPage = React.lazy(() => import('@/src/pages/public/NoticesPage').then(m => ({ default: m.NoticesPage })));
const DownloadsPage = React.lazy(() => import('@/src/pages/public/DownloadsPage').then(m => ({ default: m.DownloadsPage })));
const GalleryPage = React.lazy(() => import('@/src/pages/public/GalleryPage').then(m => ({ default: m.GalleryPage })));
const ResultsPage = React.lazy(() => import('@/src/pages/public/ResultsPage').then(m => ({ default: m.ResultsPage })));
const ContactPage = React.lazy(() => import('@/src/pages/public/ContactPage').then(m => ({ default: m.ContactPage })));
const SearchPage = React.lazy(() => import('@/src/pages/public/SearchPage').then(m => ({ default: m.SearchPage })));
const SitemapPage = React.lazy(() => import('@/src/pages/public/SitemapPage').then(m => ({ default: m.SitemapPage })));
const RobotsTxtPage = React.lazy(() => import('@/src/pages/public/RobotsTxtPage').then(m => ({ default: m.RobotsTxtPage })));
const PageRenderer = React.lazy(() => import('@/src/components/public/PageRenderer').then(m => ({ default: m.PageRenderer })));
const NotFoundPage = React.lazy(() => import('@/src/pages/public/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// Admin Layout & Pages
const AdminLayout = React.lazy(() => import('@/src/components/admin/AdminLayout').then(m => ({ default: m.AdminLayout })));
const AdminLoginPage = React.lazy(() => import('@/src/pages/admin/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = React.lazy(() => import('@/src/pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const InstitutionInfoPage = React.lazy(() => import('@/src/pages/admin/InstitutionInfoPage').then(m => ({ default: m.InstitutionInfoPage })));
const HeadMessagePage = React.lazy(() => import('@/src/pages/admin/HeadMessagePage').then(m => ({ default: m.HeadMessagePage })));
const TeacherManagementPage = React.lazy(() => import('@/src/pages/admin/TeacherManagementPage').then(m => ({ default: m.TeacherManagementPage })));
const StaffManagementPage = React.lazy(() => import('@/src/pages/admin/StaffManagementPage').then(m => ({ default: m.StaffManagementPage })));
const CommitteeManagementPage = React.lazy(() => import('@/src/pages/admin/CommitteeManagementPage').then(m => ({ default: m.CommitteeManagementPage })));
const AcademicManagementPage = React.lazy(() => import('@/src/pages/admin/AcademicManagementPage').then(m => ({ default: m.AcademicManagementPage })));
const StatisticsManagementPage = React.lazy(() => import('@/src/pages/admin/StatisticsManagementPage').then(m => ({ default: m.StatisticsManagementPage })));
const NoticeManagementPage = React.lazy(() => import('@/src/pages/admin/NoticeManagementPage').then(m => ({ default: m.NoticeManagementPage })));
const EventManagementPage = React.lazy(() => import('@/src/pages/admin/EventManagementPage').then(m => ({ default: m.EventManagementPage })));
const GalleryManagementPage = React.lazy(() => import('@/src/pages/admin/GalleryManagementPage').then(m => ({ default: m.GalleryManagementPage })));
const DownloadManagementPage = React.lazy(() => import('@/src/pages/admin/DownloadManagementPage').then(m => ({ default: m.DownloadManagementPage })));
const ImportantLinksPage = React.lazy(() => import('@/src/pages/admin/ImportantLinksPage').then(m => ({ default: m.ImportantLinksPage })));
const ThemeStylerPage = React.lazy(() => import('@/src/pages/admin/ThemeStylerPage').then(m => ({ default: m.ThemeStylerPage })));
const HomepageLayoutPage = React.lazy(() => import('@/src/pages/admin/HomepageLayoutPage').then(m => ({ default: m.HomepageLayoutPage })));
const AdminSliderManagementPage = React.lazy(() => import('@/src/pages/admin/AdminSliderManagementPage').then(m => ({ default: m.AdminSliderManagementPage })));
const DynamicPagesManagerPage = React.lazy(() => import('@/src/pages/admin/DynamicPagesManagerPage').then(m => ({ default: m.DynamicPagesManagerPage })));
const MenuNavigationPage = React.lazy(() => import('@/src/pages/admin/MenuNavigationPage').then(m => ({ default: m.MenuNavigationPage })));
const MediaLibraryPage = React.lazy(() => import('@/src/pages/admin/MediaLibraryPage').then(m => ({ default: m.MediaLibraryPage })));
const GeneralSettingsPage = React.lazy(() => import('@/src/pages/admin/GeneralSettingsPage').then(m => ({ default: m.GeneralSettingsPage })));
const HeaderSettingsPage = React.lazy(() => import('@/src/pages/admin/HeaderSettingsPage').then(m => ({ default: m.HeaderSettingsPage })));
const FooterSettingsPage = React.lazy(() => import('@/src/pages/admin/FooterSettingsPage').then(m => ({ default: m.FooterSettingsPage })));
const SeoSettingsPage = React.lazy(() => import('@/src/pages/admin/SeoSettingsPage').then(m => ({ default: m.SeoSettingsPage })));
const UserRoleManagementPage = React.lazy(() => import('@/src/pages/admin/UserRoleManagementPage').then(m => ({ default: m.UserRoleManagementPage })));
const AuditLogsPage = React.lazy(() => import('@/src/pages/admin/AuditLogsPage').then(m => ({ default: m.AuditLogsPage })));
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
      <div className="fixed inset-0 bg-slate-50 flex flex-col items-center justify-center z-[9999]">
        <div className="relative flex flex-col items-center justify-center">
          <div className="absolute inset-0 w-24 h-24 bg-emerald-100 rounded-full animate-ping opacity-75 m-auto"></div>
          <div className="relative w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl border border-emerald-100 mb-6">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">EduWeb Portal</h2>
            <div className="flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        </div>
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

    return <AdminLayout><Suspense fallback={<div className="flex justify-center p-10"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>{AdminView}</Suspense></AdminLayout>;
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
      <main className="flex-1"><Suspense fallback={<div className="flex justify-center p-20"><div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>{PublicView}</Suspense></main>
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
