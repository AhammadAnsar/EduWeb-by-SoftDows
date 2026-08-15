/**
 * SoftDows EduWeb - Dynamic Public Homepage
 * Fully database-driven homepage layout rendering dynamic sections:
 * 1. Hero
 * 2. About
 * 3. Quick Information
 * 4. Statistics
 * 5. Head Message (with proper placeholder/configuration & empty state)
 * 6. Important Links (with proper placeholder/configuration & empty state)
 * 7. Contact
 *
 * Each major institutional section remains independently routable.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { DEFAULT_HOMEPAGE_LAYOUT } from '@/src/lib/services/defaultData';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { HomepageSectionConfig, HomepageLayout, ImportantLink } from '@/src/types';
import {
  School,
  Sparkles,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Users,
  Award,
  BookOpen,
  GraduationCap,
  Building2,
  Clock,
  HelpCircle,
  Link as LinkIcon,
  ChevronRight,
  Calendar,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();

  const [layout, setLayout] = useState<HomepageLayout>(DEFAULT_HOMEPAGE_LAYOUT);
  const [sections, setSections] = useState<HomepageSectionConfig[]>([]);
  const [links, setLinks] = useState<ImportantLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      InstitutionService.getHomepageLayout(),
      InstitutionService.getImportantLinks(),
    ])
      .then(([fetchedLayout, fetchedLinks]) => {
        if (isMounted) {
          setLayout(fetchedLayout);
          const enabledSections = [...(fetchedLayout.sections || [])]
            .filter((s) => s.isEnabled)
            .sort((a, b) => a.displayOrder - b.displayOrder);
          setSections(enabledSections);
          setLinks(fetchedLinks || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn('Failed to load homepage sections, using defaults:', err);
        if (isMounted) {
          const defaultEnabled = [...DEFAULT_HOMEPAGE_LAYOUT.sections]
            .filter((s) => s.isEnabled)
            .sort((a, b) => a.displayOrder - b.displayOrder);
          setSections(defaultEnabled);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const instName = localize(institution.nameBangla, institution.nameEnglish);
  const instAddress = localize(institution.contact?.addressBangla, institution.contact?.addressEnglish);

  // --- SECTION RENDERERS ---

  // 1. HERO SECTION
  const renderHeroSection = (sec: HomepageSectionConfig) => {
    const title = localize(sec.titleBangla, sec.titleEnglish) || instName;
    const subtitle = localize(sec.subtitleBangla, sec.subtitleEnglish) || localize(institution.taglineBangla, institution.taglineEnglish);
    const bgImage = sec.imageUrl || institution.bannerUrl;
    const primaryBtnText = localize(sec.buttonTextBangla, sec.buttonTextEnglish) || (language === 'bn' ? 'প্রতিষ্ঠান পরিচিতি' : 'About Us');
    const primaryBtnUrl = sec.buttonUrl || '/about';
    const secondaryBtnText = localize(sec.secondaryButtonTextBangla, sec.secondaryButtonTextEnglish) || (language === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board');
    const secondaryBtnUrl = sec.secondaryButtonUrl || '/notices';

    return (
      <section
        key={sec.id}
        className="relative bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white py-16 sm:py-24 px-4 overflow-hidden border-b border-emerald-900/40"
      >
        {/* Optional background image overlay */}
        {bgImage && (
          <div
            className="absolute inset-0 opacity-15 bg-cover bg-center mix-blend-luminosity"
            style={{ backgroundImage: `url(${bgImage})` }}
          />
        )}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:18px_18px]" />

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs px-3.5 py-1.5 rounded-full font-semibold shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('estd')} {formatLocalizedNumber(institution.estdYear, language)}</span>
              {institution.eiin && (
                <>
                  <span>•</span>
                  <span>{t('eiin')}: {formatLocalizedNumber(institution.eiin, language)}</span>
                </>
              )}
              {institution.instituteCode && (
                <>
                  <span>•</span>
                  <span>{language === 'bn' ? 'কোড' : 'Code'}: {formatLocalizedNumber(institution.instituteCode, language)}</span>
                </>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white drop-shadow-xs">
              {title}
            </h1>

            {subtitle && (
              <p className="text-base sm:text-xl text-emerald-100/90 font-light max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}

            <div className="flex flex-wrap gap-3.5 pt-2">
              <RouterLink
                to={primaryBtnUrl}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-emerald-600/30 transition-all flex items-center gap-2 text-sm"
              >
                <span>{primaryBtnText}</span>
                <ArrowRight className="w-4 h-4" />
              </RouterLink>

              <RouterLink
                to={secondaryBtnUrl}
                className="bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold px-6 py-3 rounded-xl transition-all flex items-center gap-2 text-sm"
              >
                <span>{secondaryBtnText}</span>
                <ChevronRight className="w-4 h-4 text-emerald-400" />
              </RouterLink>

              <RouterLink
                to="/academic"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2 text-sm"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t('academic')}</span>
              </RouterLink>
            </div>
          </div>

          {/* Quick Institutional Summary Card */}
          <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-2xl backdrop-blur-sm space-y-4">
            <h2 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <School className="w-4 h-4" />
              <span>{language === 'bn' ? 'প্রতিষ্ঠান সংক্ষেপ' : 'Institution Summary'}</span>
            </h2>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
                <p className="text-xl font-black text-white font-mono">
                  {formatLocalizedNumber(institution.estdYear, language)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{t('estd')}</p>
              </div>

              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
                <p className="text-xl font-black text-amber-400 font-mono">
                  {formatLocalizedNumber(institution.eiin || '123456', language)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{t('eiin')}</p>
              </div>

              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
                <p className="text-xl font-black text-emerald-400 font-mono">
                  {formatLocalizedNumber('1500+', language)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{language === 'bn' ? 'শিক্ষার্থী' : 'Students'}</p>
              </div>

              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
                <p className="text-xl font-black text-sky-400 font-mono">
                  {formatLocalizedNumber('45+', language)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{language === 'bn' ? 'শিক্ষকমণ্ডলী' : 'Teachers'}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 space-y-1.5">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">{instAddress}</span>
              </p>
              {institution.contact?.phonePrimary && (
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{institution.contact.phonePrimary}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  };

  // 2. ABOUT SECTION
  const renderAboutSection = (sec: HomepageSectionConfig) => {
    const title = localize(sec.titleBangla, sec.titleEnglish) || (language === 'bn' ? 'আমাদের প্রতিষ্ঠান সম্পর্কে' : 'About Our Institution');
    const subtitle = localize(sec.subtitleBangla, sec.subtitleEnglish);
    const content = localize(sec.contentBangla, sec.contentEnglish) || localize(institution.aboutBangla, institution.aboutEnglish);
    const imageUrl = sec.imageUrl || 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=80';
    const btnText = localize(sec.buttonTextBangla, sec.buttonTextEnglish) || (language === 'bn' ? 'বিস্তারিত পরিচিতি' : 'Read Full Overview');
    const btnUrl = sec.buttonUrl || '/about';

    if (!content && !imageUrl) {
      return (
        <section key={sec.id} className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-slate-500 space-y-2">
            <School className="w-8 h-8 mx-auto text-slate-400" />
            <h3 className="text-sm font-bold text-slate-800">{title}</h3>
            <p className="text-xs">{language === 'bn' ? 'প্রতিষ্ঠান পরিচিতির তথ্য এখনও যুক্ত করা হয়নি।' : 'About section content not configured yet.'}</p>
          </div>
        </section>
      );
    }

    return (
      <section key={sec.id} className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {imageUrl && (
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-lg aspect-4/3 group">
                <img
                  src={imageUrl}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white text-xs font-semibold bg-slate-950/40 backdrop-blur-xs px-3 py-1.5 rounded-lg">
                  {instName}
                </div>
              </div>
            </div>
          )}

          <div className={`${imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
            <div className="space-y-1.5">
              <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider">
                {language === 'bn' ? 'পরিচিতি ও পটভূমি' : 'About Us'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {title}
              </h2>
              {subtitle && <p className="text-sm text-slate-500 font-medium">{subtitle}</p>}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {content}
            </p>

            <div className="pt-2">
              <RouterLink
                to={btnUrl}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all"
              >
                <span>{btnText}</span>
                <ArrowRight className="w-4 h-4" />
              </RouterLink>
            </div>
          </div>
        </div>
      </section>
    );
  };

  // 3. QUICK INFORMATION SECTION
  const renderQuickInfoSection = (sec: HomepageSectionConfig) => {
    const title = localize(sec.titleBangla, sec.titleEnglish) || (language === 'bn' ? 'এক নজরে প্রতিষ্ঠান' : 'Institution At a Glance');
    const subtitle = localize(sec.subtitleBangla, sec.subtitleEnglish) || (language === 'bn' ? 'গুরুত্বপূর্ণ প্রাতিষ্ঠানিক পরিচিতি ও প্রশাসনিক তথ্য' : 'Administrative metadata & highlights');

    const infoCards = [
      {
        icon: <School className="w-5 h-5 text-emerald-700" />,
        label: language === 'bn' ? 'ইআইআইএন (EIIN)' : 'EIIN Number',
        value: formatLocalizedNumber(institution.eiin || '123456', language),
      },
      {
        icon: <Building2 className="w-5 h-5 text-blue-700" />,
        label: language === 'bn' ? 'বিদ্যালয় কোড' : 'Institute Code',
        value: formatLocalizedNumber(institution.instituteCode || '4501', language),
      },
      {
        icon: <Calendar className="w-5 h-5 text-purple-700" />,
        label: language === 'bn' ? 'স্থাপিত সন' : 'Established',
        value: formatLocalizedNumber(institution.estdYear || 1985, language),
      },
      {
        icon: <Award className="w-5 h-5 text-amber-700" />,
        label: language === 'bn' ? 'শিক্ষা বোর্ড' : 'Education Board',
        value: language === 'bn' ? 'ঢাকা শিক্ষা বোর্ড' : 'Dhaka Board',
      },
      {
        icon: <Clock className="w-5 h-5 text-teal-700" />,
        label: language === 'bn' ? 'কার্যক্রম শিফট' : 'Shift / Timing',
        value: language === 'bn' ? 'প্রভাতি ও দিবা শাখা' : 'Morning & Day Shift',
      },
      {
        icon: <GraduationCap className="w-5 h-5 text-rose-700" />,
        label: language === 'bn' ? 'শিক্ষা স্তর' : 'Academic Level',
        value: language === 'bn' ? 'মাধ্যমিক ও উচ্চ মাধ্যমিক' : 'Secondary & Higher Sec.',
      },
    ];

    return (
      <section key={sec.id} className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{title}</h2>
            <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {infoCards.map((card, idx) => (
              <div
                key={idx}
                className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-2xs text-center space-y-2 hover:border-emerald-300 transition-colors"
              >
                <div className="w-9 h-9 mx-auto rounded-xl bg-slate-50 flex items-center justify-center">
                  {card.icon}
                </div>
                <div>
                  <p className="text-sm sm:text-base font-black text-slate-900 font-mono">{card.value}</p>
                  <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{card.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // 4. STATISTICS SECTION
  const renderStatisticsSection = (sec: HomepageSectionConfig) => {
    const title = localize(sec.titleBangla, sec.titleEnglish) || (language === 'bn' ? 'শিক্ষা পরিসংখ্যান ও অর্জন' : 'Academic Statistics & Milestones');
    const subtitle = localize(sec.subtitleBangla, sec.subtitleEnglish) || (language === 'bn' ? 'আমাদের শিক্ষার্থী, শিক্ষক এবং সাম্প্রতিক ফলাফল' : 'Student demographics and achievements');
    const btnText = localize(sec.buttonTextBangla, sec.buttonTextEnglish) || (language === 'bn' ? 'সম্পূর্ণ পরিসংখ্যান' : 'View Full Statistics');
    const btnUrl = sec.buttonUrl || '/academic/statistics';

    const cfg = sec.customConfig || {};
    const statsList = [
      {
        label: language === 'bn' ? 'মোট শিক্ষার্থী' : 'Total Students',
        value: cfg.studentsCount || (language === 'bn' ? '১৫০০+' : '1,500+'),
        sub: language === 'bn' ? 'ছাত্র ও ছাত্রী' : 'Boys & Girls',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      },
      {
        label: language === 'bn' ? 'শিক্ষক ও কর্মচারী' : 'Faculty & Staff',
        value: cfg.teachersCount || (language === 'bn' ? '৪৫+' : '45+'),
        sub: language === 'bn' ? 'প্রশিক্ষিত শিক্ষক' : 'Certified Educators',
        color: 'text-blue-700 bg-blue-50 border-blue-200',
      },
      {
        label: language === 'bn' ? 'পাবলিক পাসের হার' : 'Board Pass Rate',
        value: cfg.passRate || (language === 'bn' ? '৯৮.৫%' : '98.5%'),
        sub: language === 'bn' ? 'এসএসসি / এইচএসসি' : 'SSC & HSC Exams',
        color: 'text-amber-700 bg-amber-50 border-amber-200',
      },
      {
        label: language === 'bn' ? 'শ্রেণীকক্ষ ও ল্যাব' : 'Classrooms & Labs',
        value: cfg.classroomsCount || (language === 'bn' ? '৩২+' : '32+'),
        sub: language === 'bn' ? 'মাল্টিমিডিয়া ক্লাসরুম' : 'Digital Classrooms',
        color: 'text-purple-700 bg-purple-50 border-purple-200',
      },
    ];

    return (
      <section key={sec.id} className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-800/60 pb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">{title}</h2>
              <p className="text-xs sm:text-sm text-emerald-200/80 mt-0.5">{subtitle}</p>
            </div>

            <RouterLink
              to={btnUrl}
              className="inline-flex items-center gap-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 text-xs font-semibold px-4 py-2 rounded-xl transition-all self-start sm:self-auto"
            >
              <span>{btnText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </RouterLink>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statsList.map((st, i) => (
              <div
                key={i}
                className="bg-slate-800/80 border border-slate-700/60 p-5 rounded-2xl text-center space-y-1 backdrop-blur-xs"
              >
                <p className="text-2xl sm:text-4xl font-black text-white font-mono">{st.value}</p>
                <p className="text-xs sm:text-sm font-bold text-emerald-400">{st.label}</p>
                <p className="text-[11px] text-slate-400">{st.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // 5. HEAD OF INSTITUTION MESSAGE SECTION
  const renderHeadMessageSection = (sec: HomepageSectionConfig) => {
    const title = localize(sec.titleBangla, sec.titleEnglish) || (language === 'bn' ? 'প্রতিষ্ঠান প্রধানের বাণী' : 'Message from Head of Institution');
    const authorName = localize(sec.authorNameBangla, sec.authorNameEnglish) || (language === 'bn' ? 'মোহাম্মদ রফিকুল ইসলাম' : 'Md. Rafiqul Islam');
    const authorDesignation = localize(sec.authorDesignationBangla, sec.authorDesignationEnglish) || (language === 'bn' ? 'প্রধান শিক্ষক / অধ্যক্ষ' : 'Headmaster / Principal');
    const message = localize(sec.contentBangla, sec.contentEnglish);
    const photoUrl = sec.imageUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80';
    const btnText = localize(sec.buttonTextBangla, sec.buttonTextEnglish) || (language === 'bn' ? 'সম্পূর্ণ বাণী পড়ুন' : 'Read Full Message');
    const btnUrl = sec.buttonUrl || '/administration/head';

    if (!message && !authorName) {
      return (
        <section key={sec.id} className="max-w-7xl mx-auto px-4 py-4">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-slate-500 space-y-2">
            <Users className="w-8 h-8 mx-auto text-slate-400" />
            <h3 className="text-sm font-bold text-slate-800">{title}</h3>
            <p className="text-xs">{language === 'bn' ? 'প্রধানের বাণী এখনো কনফিগার করা হয়নি।' : 'Head message not configured yet.'}</p>
          </div>
        </section>
      );
    }

    return (
      <section key={sec.id} className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 flex flex-col items-center text-center space-y-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-200/60">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-emerald-600 shadow-md">
              <img
                src={photoUrl}
                alt={authorName}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{authorName}</h3>
              <p className="text-xs text-emerald-700 font-semibold">{authorDesignation}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{instName}</p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                {language === 'bn' ? 'অভিভাবক ও শিক্ষার্থীদের উদ্দেশ্যে' : 'Official Message'}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{title}</h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic border-l-3 border-emerald-600 pl-4 py-1">
              {message || (language === 'bn'
                ? '“আমাদের লক্ষ্য শিক্ষার্থীদের আদর্শ নৈতিকতা, বিজ্ঞানমনস্কতা ও দেশপ্রেমে উদ্বুদ্ধ করে একবিংশ শতাব্দীর যোগ্য নাগরিক হিসেবে গড়ে তোলা।”'
                : '"Our mission is to inspire students with moral integrity, scientific curiosity, and patriotic responsibility to thrive in the modern world."')}
            </p>

            <div>
              <RouterLink
                to={btnUrl}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl transition-colors"
              >
                <span>{btnText}</span>
                <ChevronRight className="w-4 h-4" />
              </RouterLink>
            </div>
          </div>
        </div>
      </section>
    );
  };

  // 6. IMPORTANT LINKS SECTION
  const renderImportantLinksSection = (sec: HomepageSectionConfig) => {
    const title = localize(sec.titleBangla, sec.titleEnglish) || (language === 'bn' ? 'জরুরি ও গুরুত্বপূর্ণ লিংক' : 'Important Official Portals');
    const subtitle = localize(sec.subtitleBangla, sec.subtitleEnglish) || (language === 'bn' ? 'শিক্ষা মন্ত্রণালয়, শিক্ষা বোর্ড ও প্রয়োজনীয় ই-সেবা' : 'Official education services & boards');
    const btnText = localize(sec.buttonTextBangla, sec.buttonTextEnglish) || (language === 'bn' ? 'সকল লিংক' : 'All Links');
    const btnUrl = sec.buttonUrl || '/links';

    return (
      <section key={sec.id} className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            </div>

            <RouterLink
              to={btnUrl}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 self-start sm:self-auto"
            >
              <span>{btnText}</span>
              <ChevronRight className="w-4 h-4" />
            </RouterLink>
          </div>

          {links.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-2">
              <LinkIcon className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-semibold">{language === 'bn' ? 'কোনো লিংক যুক্ত করা হয়নি।' : 'No links configured yet.'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {links.slice(0, 6).map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200/70 hover:border-emerald-400 hover:shadow-xs text-slate-700 hover:text-emerald-800 transition-all group"
                >
                  <div className="space-y-0.5 pr-2">
                    <p className="text-xs font-bold line-clamp-1">{localize(link.titleBangla, link.titleEnglish)}</p>
                    <p className="text-[10px] text-slate-400 font-mono truncate">{link.url.replace(/^https?:\/\//, '')}</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  };

  // 7. CONTACT SECTION
  const renderContactSection = (sec: HomepageSectionConfig) => {
    const title = localize(sec.titleBangla, sec.titleEnglish) || (language === 'bn' ? 'যোগাযোগ ও অবস্থান' : 'Contact & Location');
    const subtitle = localize(sec.subtitleBangla, sec.subtitleEnglish) || (language === 'bn' ? 'যে কোনো প্রয়োজনে সরাসরি আমাদের ক্যাম্পাসে আসুন বা যোগাযোগ করুন' : 'Reach out to our administrative desk');
    const btnText = localize(sec.buttonTextBangla, sec.buttonTextEnglish) || (language === 'bn' ? 'যোগাযোগের পাতা' : 'Contact Us Page');
    const btnUrl = sec.buttonUrl || '/contact';

    return (
      <section key={sec.id} className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                {language === 'bn' ? 'ক্যাম্পাস হেল্পডেস্ক' : 'Get In Touch'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{title}</h2>
              <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">{language === 'bn' ? 'ক্যাম্পাস ঠিকানা' : 'Campus Address'}</p>
                  <p className="text-slate-500 mt-0.5">{instAddress}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {institution.contact?.phonePrimary && (
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <Phone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">{language === 'bn' ? 'ফোন নম্বর' : 'Phone'}</p>
                      <p className="text-slate-500 font-mono text-[11px]">{institution.contact.phonePrimary}</p>
                    </div>
                  </div>
                )}

                {institution.contact?.email && (
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <Mail className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">{language === 'bn' ? 'ইমেইল' : 'Email'}</p>
                      <p className="text-slate-500 font-mono text-[11px] truncate">{institution.contact.email}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <RouterLink
                to={btnUrl}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all"
              >
                <span>{btnText}</span>
                <ArrowRight className="w-4 h-4" />
              </RouterLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-slate-100 border border-slate-200 rounded-2xl h-64 overflow-hidden relative flex items-center justify-center p-6 text-center">
              <div className="space-y-2">
                <MapPin className="w-8 h-8 text-emerald-600 mx-auto" />
                <h3 className="text-xs font-bold text-slate-800">{instName}</h3>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">{instAddress}</p>
                <a
                  href={institution.contact?.googleMapsEmbedUrl || `https://maps.google.com/?q=${encodeURIComponent(instAddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline pt-2"
                >
                  <span>{language === 'bn' ? 'গুগল ম্যাপে দেখুন' : 'Open in Google Maps'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  // Dispatcher for individual dynamic sections
  const renderSection = (sec: HomepageSectionConfig) => {
    switch (sec.sectionType) {
      case 'hero':
      case 'hero_slider':
        return renderHeroSection(sec);
      case 'about':
      case 'about_brief':
        return renderAboutSection(sec);
      case 'quick_info':
      case 'institution_quick_info':
        return renderQuickInfoSection(sec);
      case 'statistics':
      case 'student_statistics_summary':
        return renderStatisticsSection(sec);
      case 'head_message':
      case 'head_of_institution_quote':
        return renderHeadMessageSection(sec);
      case 'important_links':
      case 'important_links_grid':
        return renderImportantLinksSection(sec);
      case 'contact':
      case 'campus_map_contact':
        return renderContactSection(sec);
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 space-y-3">
        <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-slate-500 font-semibold">{language === 'bn' ? 'হোমপেজ লোড হচ্ছে...' : 'Loading Homepage...'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      <SEOHead
        title={localize(institution.nameBangla, institution.nameEnglish)}
        description={localize(institution.taglineBangla, institution.taglineEnglish)}
        canonicalPath="/"
        ogType="website"
      />
      {sections.map((sec) => renderSection(sec))}
    </div>
  );
};
