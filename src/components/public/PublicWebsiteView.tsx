import React, { useState } from 'react';
import { useSchool, PAGE_METADATA } from '../../context/SchoolContext';
import { getPublicTypographyDataAttrs } from '../../utils/typographyEngine';
import { Header } from './Header';
import { NoticeTicker } from './NoticeTicker';
import { HeroSection } from './HeroSection';
import { StatsCounter } from './StatsCounter';
import { LeadershipMessages } from './LeadershipMessages';
import { RecentActivitiesSlider } from './RecentActivitiesSlider';
import { SocialMediaActivitySection } from './SocialMediaActivitySection';
import { ServiceBoxesSection } from './ServiceBoxesSection';
import { TeachersCarouselSection } from './TeachersCarouselSection';
import { MeritoriousSection } from './MeritoriousSection';
import { MeritoriousPage } from './MeritoriousPage';
import {
  HomeAboutSummary,
  HomeStudentsAcademicSummary,
  HomeFacilitiesGallerySummary
} from './HomeOverviewSections';
import { NoticeBoard } from './NoticeBoard';
import { AboutSection } from './AboutSection';
import { TeachersSection } from './TeachersSection';
import { ManagingCommittee } from './ManagingCommittee';
import { FormerCommitteePage } from './FormerCommitteePage';
import { StudentStatsSection } from './StudentStatsSection';
import { AcademicPortalDispatcher } from './AcademicPortalPages';
import { FacilitiesSection } from './FacilitiesSection';
import { CoCurricularSection } from './CoCurricularSection';
import { CitizenCharter } from './CitizenCharter';
import { PhotoGallery } from './PhotoGallery';
import { AdmissionPage } from './AdmissionPage';
import { AdmissionFormView } from './AdmissionFormView';
import { UpobrittiFormView } from './UpobrittiFormView';
import { FeesPage } from './FeesPage';
import { ContactSection } from './ContactSection';
import { OnlineSchoolSection } from './OnlineSchoolSection';
import { OnlineSchoolPage } from './OnlineSchoolPage';
import { Footer } from './Footer';
import { AdSlotRenderer } from './AdSlotRenderer';
import { LegalPolicyPage } from './LegalPolicyPage';
import { CookieConsentBar } from './CookieConsentBar';
import { NoticeModal } from './NoticeModal';
import { StaffModal } from './StaffModal';
import { NoticeItem, StaffMember, PageRoute } from '../../types/school';
import { ArrowUp, ChevronRight, Home } from 'lucide-react';

interface PublicWebsiteViewProps {
  /** Optional custom scroll-to-top callback (used by In-Memory Browser Tabs to scroll their own viewport). */
  onScrollToTop?: () => void;
}

export const PublicWebsiteView: React.FC<PublicWebsiteViewProps> = ({ onScrollToTop }) => {
  const { data, language, currentRoute, isUnknownRoute, navigateTo } = useSchool();
  const isBn = language === 'bn';

  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

  const handleScrollToTop = () => {
    if (onScrollToTop) {
      onScrollToTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Multi-page inner page breadcrumb banner (bound dynamically to theme primary dark)
  const renderPageBanner = (route: PageRoute) => {
    if (route === '/' || route === '/cms' || route === '/studio') return null;
    const meta = PAGE_METADATA[route] || {
      titleBn: data.profile.nameBn,
      titleEn: data.profile.nameEn
    };

    if (route === '/teachers/') {
      return (
        <div
          style={{ backgroundColor: 'var(--theme-primary-dark)' }}
          className="text-white py-3 px-4 border-b border-white/10"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-white/80">
            <div className="flex items-center gap-1.5">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/');
                }}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{isBn ? 'প্রচ্ছদ' : 'Home'}</span>
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
              <span className="text-amber-300 font-semibold">
                {isBn ? 'জনবল' : 'Teachers & Staff'}
              </span>
            </div>
            <span className="text-[11px] font-mono text-white/60 hidden sm:inline">
              ইআইআইএন: {data.profile.eiin}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div
        style={{ backgroundColor: 'var(--theme-primary-dark)' }}
        className="text-white py-5 px-4 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-white/70 mb-1">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/');
                }}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{isBn ? 'প্রচ্ছদ' : 'Home'}</span>
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
              <span className="text-amber-300 font-medium">
                {isBn ? meta.titleBn : meta.titleEn}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              {isBn ? meta.titleBn : meta.titleEn}
            </h2>
          </div>

          <div className="text-xs text-white/75 font-mono tabular-nums shrink-0">
            <span>ইআইআইএন: {data.profile.eiin}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>কোড: {data.profile.schoolCode}</span>
          </div>
        </div>
      </div>
    );
  };

  // Render individual Home Page block by section ID
  const renderHomeBlock = (secId: string) => {
    switch (secId) {
      case 'ticker':
        return <NoticeTicker key="ticker" onSelectNotice={setSelectedNotice} />;
      case 'hero':
        return <HeroSection key="hero" onSelectNotice={setSelectedNotice} />;
      case 'stats': {
        const hasTopBannerSlides =
          (Array.isArray(data.profile.heroBannerSlides) &&
            data.profile.heroBannerSlides.some(
              (s) => s && s.imageUrl && s.imageUrl.trim() !== ''
            )) ||
          Boolean(data.profile.heroBannerUrl);
        if (data.profile.showHeroBanner !== false && hasTopBannerSlides) {
          return null;
        }
        return <StatsCounter key="stats" />;
      }
      case 'messages':
        return <LeadershipMessages key="messages" />;
      case 'recent_activities':
        return <RecentActivitiesSlider key="recent_activities" />;
      case 'online_school':
        return <OnlineSchoolSection key="online_school" />;
      case 'social_media':
        return <SocialMediaActivitySection key="social_media" />;
      case 'service_boxes':
        return <ServiceBoxesSection key="service_boxes" />;
      case 'about_summary':
      case 'about':
        return <HomeAboutSummary key="about_summary" />;
      case 'teachers_carousel':
      case 'teachers':
        return (
          <TeachersCarouselSection
            key="teachers_carousel"
            onSelectStaff={setSelectedStaff}
          />
        );
      case 'meritorious_calendar':
      case 'meritorious':
        return <MeritoriousSection key="meritorious_section" />;
      case 'students_summary':
      case 'students':
        return <HomeStudentsAcademicSummary key="students_summary" />;
      case 'gallery_summary':
      case 'gallery':
        return <HomeFacilitiesGallerySummary key="gallery_summary" />;
      default:
        return null;
    }
  };

  // Render active page based on currentRoute
  const renderCurrentPageContent = () => {
    if (isUnknownRoute) {
      return (
        <section className="py-16 px-4">
          <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs space-y-4">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 font-mono font-bold text-lg">
              404
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {isBn ? 'পাতাটি খুঁজে পাওয়া যায়নি' : 'Page Not Found'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {isBn
                ? 'আপনি যে ঠিকানায় প্রবেশ করতে চাচ্ছেন তা বিদ্যমান নেই অথবা স্থানান্তরিত হয়েছে।'
                : 'The requested page address does not exist or may have been moved.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{isBn ? 'মূল পাতায় ফিরুন' : 'Back to Home'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/notices/')}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                {isBn ? 'নোটিশ বোর্ড' : 'Notice Board'}
              </button>
            </div>
          </div>
        </section>
      );
    }

    switch (currentRoute) {
      case '/': {
        const homeSectionOrder = [...data.sections]
          .filter((s) => s.visible)
          .sort((a, b) => a.order - b.order);

        const infeedAfterIdx = Math.max(
          1,
          Math.min(
            homeSectionOrder.length - 1,
            (data.adsConfig?.infeedAfterSectionOrder ?? 4) - 1
          )
        );

        return (
          <>
            {homeSectionOrder.map((sec, idx) => {
              const block = renderHomeBlock(sec.id);
              if (!block) return null;
              const toneClass = sec.bgStyle ? `section-tone-${sec.bgStyle}` : '';
              const renderedBlock =
                sec.id === 'ticker' ||
                sec.id === 'about_summary' ||
                sec.id === 'meritorious_calendar' ||
                sec.id === 'meritorious' ? (
                  block
                ) : (
                  <div className={toneClass}>{block}</div>
                );

              return (
                <React.Fragment key={sec.id}>
                  {renderedBlock}
                  {idx === infeedAfterIdx && <AdSlotRenderer zone="home_infeed" />}
                </React.Fragment>
              );
            })}
          </>
        );
      }

      case '/about/':
        return (
          <>
            {renderPageBanner('/about/')}
            <AboutSection />
          </>
        );

      case '/teachers/':
        return (
          <>
            {renderPageBanner('/teachers/')}
            <TeachersSection onSelectStaff={setSelectedStaff} />
          </>
        );

      case '/committee/':
        return <ManagingCommittee />;

      case '/former-committee/':
        return <FormerCommitteePage />;

      case '/students/':
        return (
          <>
            {renderPageBanner('/students/')}
            <StudentStatsSection />
          </>
        );

      case '/meritorious/':
        return <MeritoriousPage />;

      case '/academics/':
      case '/academic/overview/':
      case '/academic/classes/':
      case '/academic/curriculum/':
      case '/academic/syllabus/':
      case '/academic/routine/':
      case '/academic/exam-routine/':
      case '/academic/calendar/':
      case '/academic/assessment/':
      case '/academic/results/':
      case '/academic/resources/':
      case '/academic/policies/':
      case '/academic/documents/':
        return <AcademicPortalDispatcher route={currentRoute} />;

      case '/notices/':
        return (
          <>
            {renderPageBanner('/notices/')}
            <NoticeBoard onSelectNotice={setSelectedNotice} />
          </>
        );

      case '/facilities/':
        return (
          <>
            {renderPageBanner('/facilities/')}
            <FacilitiesSection />
            <CoCurricularSection />
          </>
        );

      case '/charter/':
        return (
          <>
            {renderPageBanner('/charter/')}
            <CitizenCharter />
          </>
        );

      case '/gallery/':
        return (
          <>
            {renderPageBanner('/gallery/')}
            <PhotoGallery />
          </>
        );

      case '/admission/':
        return (
          <>
            {renderPageBanner('/admission/')}
            <AdmissionPage />
          </>
        );

      case '/admission/form':
        return <AdmissionFormView />;

      case '/upobritti/form':
        return <UpobrittiFormView />;

      case '/fees/':
        return <FeesPage />;

      case '/contact/':
        return (
          <>
            {renderPageBanner('/contact/')}
            <ContactSection />
          </>
        );

      case '/online-school/':
        return <OnlineSchoolPage />;

      case '/privacy-policy/':
        return (
          <>
            {renderPageBanner('/privacy-policy/')}
            <LegalPolicyPage kind="privacy" />
          </>
        );

      case '/terms/':
        return (
          <>
            {renderPageBanner('/terms/')}
            <LegalPolicyPage kind="terms" />
          </>
        );

      case '/disclaimer/':
        return (
          <>
            {renderPageBanner('/disclaimer/')}
            <LegalPolicyPage kind="disclaimer" />
          </>
        );

      default:
        return null;
    }
  };

  const typoDataAttrs = getPublicTypographyDataAttrs(data.theme);

  return (
    <div
      {...typoDataAttrs}
      className="public-website-root min-h-screen w-full max-w-[100vw] overflow-x-clip flex flex-col bg-slate-50 text-slate-800 print:bg-white"
    >
      {/* 1. Public Header */}
      <Header />

      {/* Zone 1: Safe Header Bottom Ad Slot */}
      <AdSlotRenderer zone="header_bottom" />

      {/* 2. Active Page Body */}
      <main className="flex-1 min-w-0 max-w-full overflow-x-hidden">
        {renderCurrentPageContent()}

        {/* Zone 3: Safe Sub-Page Bottom Ad Slot */}
        {currentRoute !== '/' && <AdSlotRenderer zone="page_bottom" />}
      </main>

      {/* Zone 4: Safe Footer Top Ad Slot */}
      <AdSlotRenderer zone="footer_top" />

      {/* 3. Public Footer */}
      <Footer />

      {/* Non-Intrusive Cookie & AdSense Transparency Bar */}
      <CookieConsentBar />

      {/* 4. Interactive Modals */}
      <NoticeModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
        language={language}
      />

      <StaffModal
        staff={selectedStaff}
        onClose={() => setSelectedStaff(null)}
        language={language}
      />

      {/* Scroll Top Button */}
      <div className="fixed bottom-5 right-5 z-40 print:hidden">
        <button
          type="button"
          onClick={handleScrollToTop}
          className="p-2.5 bg-white text-slate-700 hover:text-emerald-900 rounded-full shadow-md border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
          title="উপরে যান"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
