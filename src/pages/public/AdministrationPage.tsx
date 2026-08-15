/**
 * SoftDows EduWeb - Public Administration, Faculty & Staff Hub
 * Handles /administration, /administration/head, /administration/teachers, /administration/staff, /administration/management-committee.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useRouter, RouterLink } from '@/src/lib/router/Router';
import { SEOHead } from '@/src/components/shared/SEOHead';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { TeacherProfile, StaffProfile } from '@/src/types';
import { Users, UserCheck, Briefcase, Mail, Phone, ChevronRight, School, Award } from 'lucide-react';

export const AdministrationPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { currentPath } = useRouter();

  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('All');

  const cleanPath = currentPath.replace(/\/+$/, '') || '/administration';
  const instName = localize(institution.nameBangla, institution.nameEnglish);

  useEffect(() => {
    let isMounted = true;
    Promise.all([InstitutionService.getTeachers(), InstitutionService.getStaff()]).then(
      ([tList, sList]) => {
        if (isMounted) {
          setTeachers(tList);
          setStaff(sList);
        }
      }
    );
    return () => {
      isMounted = false;
    };
  }, []);

  const subPages = [
    { path: '/administration', label: language === 'bn' ? 'প্রশাসনিক পরিচিতি' : 'Overview' },
    { path: '/administration/head', label: language === 'bn' ? 'প্রতিষ্ঠান প্রধানের বাণী' : 'Principal Message' },
    { path: '/administration/teachers', label: language === 'bn' ? 'শিক্ষকমণ্ডলীর তালিকা' : 'Faculty Directory' },
    { path: '/administration/staff', label: language === 'bn' ? 'কর্মকর্তা ও কর্মচারীবৃন্দ' : 'Support Staff' },
    { path: '/administration/management-committee', label: language === 'bn' ? 'ম্যানেজিং / গভর্নিং বডি' : 'Managing Committee' },
  ];

  const filteredTeachers =
    selectedDept === 'All' ? teachers : teachers.filter((t) => t.department === selectedDept);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <SEOHead
        title={language === 'bn' ? 'প্রশাসন ও সম্মানিত শিক্ষক-কর্মচারীবৃন্দ' : 'Administration & Faculty Directory'}
        description={`${instName} এর প্রশাসন, পরিচালনা পর্ষদ, প্রধান শিক্ষকের বাণী এবং শিক্ষক ও কর্মচারীবৃন্দের তালিকা।`}
        canonicalPath={cleanPath}
      />
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-full font-semibold">
            <Users className="w-3.5 h-3.5" />
            <span>{t('administration')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            {language === 'bn' ? 'প্রশাসন ও সম্মানিত শিক্ষক-কর্মচারীবৃন্দ' : 'Administration & Faculty Members'}
          </h1>
          <p className="text-sm sm:text-base text-indigo-100/90 font-light">
            {language === 'bn'
              ? 'আমাদের অভিজ্ঞ শিক্ষকমণ্ডলী ও দক্ষ প্রশাসনিক কর্মকর্তা-কর্মচারীদের পরিচিতি।'
              : 'Directory of experienced educators and dedicated administrative personnel.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Submenu Navigation */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs sticky top-24 space-y-2">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 pb-2 border-b border-slate-100">
              {language === 'bn' ? 'প্রশাসন সূচিপত্র' : 'Administration Menu'}
            </h2>
            <ul className="space-y-1">
              {subPages.map((sub, idx) => {
                const active = currentPath === sub.path || (sub.path === '/administration' && currentPath === '/administration/');
                return (
                  <li key={idx}>
                    <RouterLink
                      to={sub.path}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-indigo-50 text-indigo-900 border-l-4 border-indigo-600'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-indigo-800'
                      }`}
                    >
                      <span>{sub.label}</span>
                      <ChevronRight className={`w-4 h-4 ${active ? 'text-indigo-700' : 'text-slate-400'}`} />
                    </RouterLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          {/* Headmaster Message View */}
          {currentPath === '/administration/head' ? (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{t('headMessage')}</h2>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-2 border-emerald-600 shadow-md shrink-0">
                  <img
                    src="https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop&q=80"
                    alt="Head of Institution"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2 text-center sm:text-left">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                    {language === 'bn' ? 'মোহাম্মদ রফিকুল ইসলাম' : 'Md. Rafiqul Islam'}
                  </h3>
                  <p className="text-sm font-semibold text-emerald-800">
                    {language === 'bn' ? 'প্রধান শিক্ষক / অধ্যক্ষ' : 'Headmaster / Principal'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? 'এম.এ (ইংরেজি), বি.এড (প্রথম শ্রেণি) - ঢাকা বিশ্ববিদ্যালয়'
                      : 'M.A (English), B.Ed (1st Class) - University of Dhaka'}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3 text-xs text-slate-600 justify-center sm:justify-start">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-emerald-600" />
                      <span>headmaster@sample-edu.gov.bd</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="prose prose-slate max-w-none text-sm text-slate-700 leading-relaxed space-y-4 pt-2">
                <p>
                  {language === 'bn'
                    ? 'বিসমিল্লাহির রাহমানির রাহিম। ঐতিহ্যবাহী এই শিক্ষা প্রতিষ্ঠানের প্রধান হিসেবে আমি সকল শিক্ষার্থী, অভিভাবক ও শুভানুধ্যায়ীদের আন্তরিক শুভেচ্ছা জানাই। প্রতিষ্ঠার পর থেকেই আমাদের মূল ব্রত শিক্ষার্থীদের মানসম্মত শিক্ষা, শৃঙ্খলা ও আদর্শ নৈতিকতায় সমৃদ্ধ করা।'
                    : 'In the name of Allah, Most Gracious, Most Merciful. As the head of this esteemed institution, I extend my heartfelt greetings to all students, guardians, and well-wishers. Since our establishment, our motto has been imparting quality education, discipline, and ethical values.'}
                </p>
                <p>
                  {language === 'bn'
                    ? 'আজকের ডিজিটাল বিশ্বে আমাদের শিক্ষার্থীরা যাতে বিশ্বমানের সাথে তাল মিলিয়ে এগিয়ে যেতে পারে, সেজন্য আমরা আধুনিক প্রযুক্তিভিত্তিক শিক্ষা এবং সহশিক্ষা কার্যক্রমে সর্বদা গুরুত্বারোপ করে থাকি।'
                    : 'To ensure our students keep pace with global technological advancements, we prioritize technology-integrated smart learning and active co-curricular engagement.'}
                </p>
              </div>
            </div>
          ) : currentPath === '/administration/teachers' ? (
            /* Teacher Directory View */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-900">{t('teachersDirectory')}</h2>

                {/* Department filter chips */}
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  {['All', 'Science', 'Arts', 'Commerce', 'Language'].map((dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setSelectedDept(dept)}
                      className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                        selectedDept === dept
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              {filteredTeachers.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl text-slate-500">
                  <Users className="w-10 h-10 mx-auto text-slate-400 mb-2 opacity-50" />
                  <p className="text-sm font-medium">{t('noDataFound')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="p-4 border border-slate-200 rounded-xl bg-white hover:border-emerald-500 transition-all shadow-2xs flex items-center gap-4"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                        <img
                          src={teacher.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                          alt={teacher.nameEnglish}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 truncate">
                          {localize(teacher.nameBangla, teacher.nameEnglish)}
                        </h3>
                        <p className="text-xs text-emerald-700 font-medium truncate">
                          {localize(teacher.designationBangla, teacher.designationEnglish)}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {teacher.subjectBangla || teacher.subjectEnglish}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Staff / Committee Default */
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900">
                {currentPath.includes('staff') ? t('staffDirectory') : t('managementCommittee')}
              </h2>
              <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl text-slate-600">
                <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-60" />
                <p className="text-sm font-semibold">
                  {language === 'bn'
                    ? 'তথ্য নিয়মিত হালনাগাদ করা হচ্ছে।'
                    : 'The directory is routinely updated by the administration.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
