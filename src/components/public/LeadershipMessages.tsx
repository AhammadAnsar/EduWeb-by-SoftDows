import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Award, ShieldCheck, ArrowRight, X } from 'lucide-react';
import { getInitials, isAuthenticPhotoUrl } from '../../utils/publicMediaHelper';

export const LeadershipMessages: React.FC = () => {
  const { data, language, currentRoute, navigateTo } = useSchool();
  const isBn = language === 'bn';
  const msgSec = data.sections.find((s) => s.id === 'messages');

  const [activeModal, setActiveModal] = useState<'chairman' | 'headmaster' | null>(null);

  const chairman = {
    name: isBn ? data.profile.chairmanNameBn : data.profile.chairmanNameEn || data.profile.chairmanNameBn,
    designation: isBn ? data.profile.chairmanDesignationBn : data.profile.chairmanDesignationEn || data.profile.chairmanDesignationBn,
    message: isBn ? data.profile.chairmanMessageBn : data.profile.chairmanMessageEn || data.profile.chairmanMessageBn,
    photo: data.profile.chairmanPhoto || '',
    subRole: (isBn ? data.profile.chairmanSubRoleBn : data.profile.chairmanSubRoleEn) || (isBn ? 'পরিচালনা পর্ষদ' : 'Managing Committee'),
    linkText: (isBn ? data.profile.chairmanLinkTextBn : data.profile.chairmanLinkTextEn) || (isBn ? 'পরিচালনা পর্ষদ দেখুন' : 'View Committee'),
    linkRoute: '/committee/' as const
  };

  const isAboutPage = currentRoute === '/about/';
  const headmaster = {
    name: isBn ? data.profile.headNameBn : data.profile.headNameEn || data.profile.headNameBn,
    designation: isBn ? data.profile.headDesignationBn : data.profile.headDesignationEn || data.profile.headDesignationBn,
    message: isBn ? data.profile.headMessageBn : data.profile.headMessageEn || data.profile.headMessageBn,
    photo: data.profile.headPhoto || '',
    subRole: (isBn ? data.profile.headSubRoleBn : data.profile.headSubRoleEn) || (isBn ? 'প্রধান শিক্ষক' : 'Head of Institution'),
    linkText: isAboutPage
      ? isBn
        ? 'শিক্ষক ও কর্মচারী ডিরেক্টরি দেখুন'
        : 'View Teachers Directory'
      : (isBn ? data.profile.headLinkTextBn : data.profile.headLinkTextEn) || (isBn ? 'বিস্তারিত পরিচিতি দেখুন' : 'About School'),
    linkRoute: (isAboutPage ? '/teachers/' : '/about/') as '/teachers/' | '/about/'
  };

  const selectedPerson = activeModal === 'chairman' ? chairman : activeModal === 'headmaster' ? headmaster : null;

  const renderPortrait = (photoUrl: string, name: string, subRole: string) => {
    if (isAuthenticPhotoUrl(photoUrl)) {
      return (
        <img
          src={photoUrl}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top"
        />
      );
    }
    return (
      <div className="w-full h-full bg-[#EDF5F2] flex flex-col items-center justify-center p-4 text-center">
        <span className="w-16 h-16 rounded-full bg-[#005A43] text-white font-bold text-xl flex items-center justify-center">
          {getInitials(name)}
        </span>
        <span className="mt-2.5 text-[11px] font-semibold text-[#004433] leading-snug">
          {subRole}
        </span>
      </div>
    );
  };

  return (
    <section className="py-10 md:py-14 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: Chairman */}
          <article className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-[#004433] text-white px-5 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-200 shrink-0" />
                  <h3 className="font-bold text-sm sm:text-base text-white tracking-tight">
                    {isBn ? msgSec?.titleBn || 'সভাপতির বাণী' : "President's Message"}
                  </h3>
                </div>
                <span className="text-xs text-emerald-200/90 font-medium">{chairman.subRole}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch">
                <div className="p-4 shrink-0 flex items-center justify-center">
                  <div className="w-full max-w-[220px] sm:w-[175px] h-[220px] sm:h-[210px] rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
                    {renderPortrait(chairman.photo, chairman.name, chairman.subRole)}
                  </div>
                </div>

                <div className="p-4 sm:py-4 sm:pr-5 sm:pl-0 flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <h4 className="font-bold text-base sm:text-lg text-slate-900 leading-snug">
                      {chairman.name}
                    </h4>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#005A43] mt-0.5 leading-snug">
                      {chairman.designation}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {isBn ? data.profile.nameBn : data.profile.nameEn}
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed mt-3 line-clamp-4">
                      {chairman.message}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal('chairman')}
                className="px-4 py-1.5 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                {isBn ? msgSec?.ctaTextBn || 'সম্পূর্ণ বাণী পড়ুন' : 'Read Full Message'}
              </button>

              <a
                href={chairman.linkRoute}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(chairman.linkRoute);
                }}
                className="text-xs font-semibold text-[#005A43] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{chairman.linkText}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </article>

          {/* Card 2: Head of Institution */}
          <article className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-[#004433] text-white px-5 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Award className="w-4 h-4 text-emerald-200 shrink-0" />
                  <h3 className="font-bold text-sm sm:text-base text-white tracking-tight">
                    {isBn ? msgSec?.secondaryTitleBn || 'প্রতিষ্ঠান প্রধানের বাণী' : "Headmaster's Message"}
                  </h3>
                </div>
                <span className="text-xs text-emerald-200/90 font-medium">{headmaster.subRole}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch">
                <div className="p-4 shrink-0 flex items-center justify-center">
                  <div className="w-full max-w-[220px] sm:w-[175px] h-[220px] sm:h-[210px] rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
                    {renderPortrait(headmaster.photo, headmaster.name, headmaster.subRole)}
                  </div>
                </div>

                <div className="p-4 sm:py-4 sm:pr-5 sm:pl-0 flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <h4 className="font-bold text-base sm:text-lg text-slate-900 leading-snug">
                      {headmaster.name}
                    </h4>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#005A43] mt-0.5 leading-snug">
                      {headmaster.designation}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {isBn ? data.profile.nameBn : data.profile.nameEn}
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed mt-3 line-clamp-4">
                      {headmaster.message}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal('headmaster')}
                className="px-4 py-1.5 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                {isBn ? msgSec?.ctaTextBn || 'সম্পূর্ণ বাণী পড়ুন' : 'Read Full Message'}
              </button>

              <a
                href={headmaster.linkRoute}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(headmaster.linkRoute);
                }}
                className="text-xs font-semibold text-[#005A43] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{headmaster.linkText}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </article>
        </div>
      </div>

      {/* Full Message Modal */}
      {selectedPerson && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#004433] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {activeModal === 'chairman' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-200" />
                ) : (
                  <Award className="w-5 h-5 text-emerald-200" />
                )}
                <div>
                  <h3 className="font-bold text-base">
                    {activeModal === 'chairman'
                      ? isBn ? 'সভাপতির বাণী' : "President's Message"
                      : isBn ? 'প্রতিষ্ঠান প্রধানের বাণী' : "Headmaster's Message"}
                  </h3>
                  <p className="text-xs text-emerald-200/90">{selectedPerson.subRole}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  {renderPortrait(selectedPerson.photo, selectedPerson.name, selectedPerson.subRole)}
                </div>
                <div>
                  <h4 className="font-bold text-base text-slate-900">{selectedPerson.name}</h4>
                  <p className="text-xs font-semibold text-[#005A43]">{selectedPerson.designation}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isBn ? data.profile.nameBn : data.profile.nameEn}
                  </p>
                </div>
              </div>

              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedPerson.message}
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-lg bg-[#005A43] text-white text-xs font-semibold cursor-pointer hover:bg-[#004433]"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
