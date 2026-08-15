/**
 * SoftDows EduWeb - Public About Us Page & Sub-routes
 * Handles /about, /about/history, /about/mission-vision, /about/facilities, /about/infrastructure.
 * Emits unique canonical URLs and structured page SEO metadata.
 */

import React from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useRouter, RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { formatLocalizedNumber } from '@/src/lib/utils/formatters';
import { School, Award, Target, BookOpen, Building2, CheckCircle2, ChevronRight } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath } = useRouter();

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);
  const cleanPath = currentPath.replace(/\/+$/, '') || '/about';

  // Compute unique SEO metadata per sub-route
  let pageTitle = language === 'bn' ? `প্রতিষ্ঠান পরিচিতি ও ইতিহাস` : `About Us & Institutional Heritage`;
  let pageDescription = language === 'bn'
    ? `${institutionName} এর পরিচিতি, ইতিহাস, লক্ষ্য ও উদ্দেশ্য, ক্যাম্পাস অবকাঠামো ও সুযোগ-সুবিধা সংক্রান্ত বিস্তারিত তথ্য।`
    : `Detailed overview, history, mission, vision, campus infrastructure, and facilities of ${institutionName}.`;

  if (cleanPath === '/about/history') {
    pageTitle = language === 'bn' ? `প্রতিষ্ঠানের ইতিহাস ও ঐতিহ্য` : `History & Heritage`;
    pageDescription = language === 'bn'
      ? `${institutionName} এর প্রতিষ্ঠা, ক্রমবিকাশ ও ঐতিহ্যের বিশদ বিবরণ।`
      : `Founding history, development, and heritage of ${institutionName}.`;
  } else if (cleanPath === '/about/mission-vision') {
    pageTitle = language === 'bn' ? `লক্ষ্য ও উদ্দেশ্য (Mission & Vision)` : `Mission & Vision`;
    pageDescription = language === 'bn'
      ? `${institutionName} এর শিক্ষা বিস্তারের লক্ষ্য, ভিশন ও আধুনিক দৃষ্টিভঙ্গি।`
      : `Educational mission, vision, and core values of ${institutionName}.`;
  } else if (cleanPath === '/about/facilities' || cleanPath === '/about/infrastructure') {
    pageTitle = language === 'bn' ? `ক্যাম্পাস অবকাঠামো ও সুযোগ-সুবিধা` : `Campus Facilities & Infrastructure`;
    pageDescription = language === 'bn'
      ? `${institutionName} এর বিজ্ঞানাগার, কম্পিউটার ল্যাব, কেন্দ্রীয় পাঠাগার ও খেলার মাঠের বিবরণ।`
      : `Science laboratories, computer labs, library, and sports grounds of ${institutionName}.`;
  }

  const subPages = [
    { path: '/about', label: language === 'bn' ? 'মূল পরিচিতি' : 'Overview' },
    { path: '/about/history', label: language === 'bn' ? 'প্রতিষ্ঠানের ইতিহাস' : 'History & Heritage' },
    { path: '/about/mission-vision', label: language === 'bn' ? 'লক্ষ্য ও উদ্দেশ্য' : 'Mission & Vision' },
    { path: '/about/facilities', label: language === 'bn' ? 'সুযোগ-সুবিধা ও ল্যাব' : 'Facilities & Labs' },
    { path: '/about/infrastructure', label: language === 'bn' ? 'ক্যাম্পাস ও অবকাঠামো' : 'Infrastructure' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Unique Page SEO Metadata */}
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        canonicalPath={cleanPath === '/about' ? '/about/' : cleanPath}
        ogType="website"
      />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-full font-semibold">
            <School className="w-3.5 h-3.5" />
            <span>{t('about')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {institutionName}
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/90 font-light">
            {localize(institution.taglineBangla, institution.taglineEnglish)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Navigation Submenu */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs sticky top-24 space-y-2">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 pb-2 border-b border-slate-100">
              {language === 'bn' ? 'পরিচিতি সূচিপত্র' : 'About Navigation'}
            </h2>
            <ul className="space-y-1">
              {subPages.map((sub, idx) => {
                const active = cleanPath === sub.path || (sub.path === '/about' && cleanPath === '/about');
                return (
                  <li key={idx}>
                    <RouterLink
                      to={sub.path}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-emerald-50 text-emerald-800 border-l-4 border-emerald-600'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-emerald-700'
                      }`}
                    >
                      <span>{sub.label}</span>
                      <ChevronRight className={`w-4 h-4 ${active ? 'text-emerald-700' : 'text-slate-400'}`} />
                    </RouterLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          {/* Default / History / Overview View */}
          {cleanPath === '/about' || cleanPath === '/about/history' ? (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {language === 'bn' ? 'প্রতিষ্ঠানের সংক্ষিপ্ত ইতিহাস ও ঐতিহ্য' : 'History and Heritage'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {t('estd')} {formatLocalizedNumber(institution.estdYear, language)} • {t('eiin')} {formatLocalizedNumber(institution.eiin, language)}
                </p>
              </div>

              <div className="prose prose-slate max-w-none text-sm text-slate-700 leading-relaxed space-y-4">
                <p>
                  {(institution.aboutBangla || institution.aboutEnglish)
                    ? localize(institution.aboutBangla || '', institution.aboutEnglish || '')
                    : language === 'bn'
                    ? `${institutionName} একটি স্বনামধন্য ও ঐতিহ্যবাহী বিদ্যাপীঠ। প্রতিষ্ঠানটি প্রতিষ্ঠার পর থেকেই এলাকায় গুনগত ও আধুনিক শিক্ষা বিস্তারে অগ্রণী ভূমিকা পালন করে আসছে। মনোরম প্রাকৃতিক পরিবেশে অবস্থিত এই প্রতিষ্ঠানে অভিজ্ঞ ও নিবেদিতপ্রাণ শিক্ষকবৃন্দের তত্ত্বাবধানে পাঠদান পরিচালিত হয়।`
                    : `${institutionName} is a distinguished and traditional seat of learning. Since its inception, the institution has played a pioneering role in spreading quality modern education in the region under the care of experienced and devoted teachers.`}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6 not-prose">
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-center">
                    <Award className="w-6 h-6 text-emerald-700 mx-auto mb-1" />
                    <p className="text-lg font-black text-emerald-900">{formatLocalizedNumber(institution.estdYear, language)}</p>
                    <p className="text-xs text-slate-600">{t('estd')}</p>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-center">
                    <Building2 className="w-6 h-6 text-amber-700 mx-auto mb-1" />
                    <p className="text-lg font-black text-amber-900">{formatLocalizedNumber('৩+ একর', language)}</p>
                    <p className="text-xs text-slate-600">{language === 'bn' ? 'ক্যাম্পাস এলাকা' : 'Campus Area'}</p>
                  </div>
                  <div className="bg-sky-50 border border-sky-200 p-4 rounded-xl text-center">
                    <Target className="w-6 h-6 text-sky-700 mx-auto mb-1" />
                    <p className="text-lg font-black text-sky-900">{formatLocalizedNumber('১০০%', language)}</p>
                    <p className="text-xs text-slate-600">{language === 'bn' ? 'ডিজিটাল ক্যাম্পাস' : 'Digital Campus'}</p>
                  </div>
                </div>

                <p>
                  {language === 'bn'
                    ? `আমাদের রয়েছে সুসজ্জিত বিজ্ঞানাগার, সমৃদ্ধ লাইব্রেরি, আধুনিক কম্পিউটার ল্যাব ও খেলাধুলার উন্মুক্ত মাঠ। পাঠ্যবইয়ের শিক্ষার পাশাপাশি সহশিক্ষা কার্যক্রমেও আমাদের শিক্ষার্থীরা জাতীয় ও বিভাগীয় পর্যায়ে কৃতিত্বের স্বাক্ষর রাখছে।`
                    : `We are equipped with modern science laboratories, a rich library, ICT computer lab and open playground. Along with curricular education, our students excel in co-curricular activities at national and regional levels.`}
                </p>
              </div>
            </div>
          ) : cleanPath === '/about/mission-vision' ? (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {language === 'bn' ? 'আমাদের লক্ষ্য ও উদ্দেশ্য' : 'Mission & Vision'}
                </h2>
              </div>

              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-xl space-y-2">
                  <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-emerald-700" />
                    <span>{language === 'bn' ? 'আমাদের ভিশন (Vision)' : 'Our Vision'}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {(institution.visionBangla || institution.visionEnglish)
                      ? localize(institution.visionBangla || '', institution.visionEnglish || '')
                      : language === 'bn'
                      ? 'প্রতিটি শিক্ষার্থীকে আধুনিক জ্ঞান, মানবিক মূল্যবোধ ও দক্ষতায় সমৃদ্ধ করে স্মার্ট বাংলাদেশের উপযোগী সচেতন নাগরিক হিসেবে গড়ে তোলা।'
                      : 'To nurture every student with modern knowledge, moral values, and skills to become conscious, competent global citizens.'}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>{language === 'bn' ? 'আমাদের মিশন (Mission)' : 'Our Mission'}</span>
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{language === 'bn' ? 'নৈতিক ও মানবিক গুণাবলির বিকাশ সাধন।' : 'Fostering moral, ethical, and human values.'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{language === 'bn' ? 'আইসিটি ও বিজ্ঞান শিক্ষার আধুনিক প্রযুক্তিনির্ভর প্রয়োগ।' : 'Integrating ICT and scientific methods in everyday learning.'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{language === 'bn' ? 'শৃঙ্খলাবোধ, ক্রীড়া ও সুস্থ সাংস্কৃতিক চর্চায় উৎসাহ প্রদান।' : 'Encouraging discipline, sports, and cultural engagement.'}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {language === 'bn' ? 'ক্যাম্পাস অবকাঠামো ও সুযোগ-সুবিধা' : 'Campus Infrastructure & Facilities'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: language === 'bn' ? 'আধুনিক বিজ্ঞান ল্যাব' : 'Science Labs', desc: language === 'bn' ? 'পদার্থ, রসায়ন ও জীববিজ্ঞানের জন্য পৃথক ব্যবহারিক ল্যাব।' : 'Practical labs for physics, chemistry and biology.' },
                  { title: language === 'bn' ? 'শেখ রাসেল ডিজিটাল কম্পিউটার ল্যাব' : 'Digital Computer Lab', desc: language === 'bn' ? 'উচ্চগতির ইন্টারনেট সুবিধাসহ অত্যাধুনিক কম্পিউটার ল্যাব।' : 'High speed internet equipped computer lab.' },
                  { title: language === 'bn' ? 'সমৃদ্ধ কেন্দ্রীয় পাঠাগার' : 'Central Library', desc: language === 'bn' ? 'হাজারো রেফারেন্স বই, সাহিত্য ও সাময়িকীর সমৃদ্ধ সংগ্রহ।' : 'Extensive collection of reference books and periodicals.' },
                  { title: language === 'bn' ? 'সুপ্রশস্ত খেলার মাঠ' : 'Sports Field', desc: language === 'bn' ? 'ফুটবল, ক্রিকেট ও বার্ষিক ক্রীড়া প্রতিযোগিতার জন্য সবুজ মাঠ।' : 'Open green field for football, cricket, and annual athletics.' },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-1">
                    <h3 className="text-sm font-bold text-emerald-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
