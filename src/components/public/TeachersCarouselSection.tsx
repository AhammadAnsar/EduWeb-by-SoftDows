import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { StaffMember } from '../../types/school';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { isAuthenticPhotoUrl, getInitials } from '../../utils/publicMediaHelper';

interface TeachersCarouselSectionProps {
  onSelectStaff: (member: StaffMember) => void;
  onViewAll?: () => void;
}

export const TeachersCarouselSection: React.FC<TeachersCarouselSectionProps> = ({
  onSelectStaff,
  onViewAll,
}) => {
  const { data, navigateTo } = useSchool();
  const { staff } = data;

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
    } else {
      navigateTo('/teachers/');
    }
  };

  const teachersList = (staff || []).filter((s) => s.type === 'teaching');
  const displayList = teachersList.length > 0 ? teachersList : staff || [];

  const marqueeList = [...displayList, ...displayList];

  const teachersSec = data.sections.find(
    (s) => s.id === 'teachers_carousel' || s.id === 'teachers'
  );

  return (
    <section className="py-10 md:py-14 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 md:p-8 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-5 border-b border-slate-200">
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-[#005A43] text-xs font-bold uppercase tracking-wider mb-1.5">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{teachersSec?.badgeBn || 'শ্রদ্ধেয় শিক্ষকমণ্ডলী'}</span>
              </div>
              <h2 className="text-xl md:text-3xl font-bold text-slate-900">
                {teachersSec?.titleBn || 'অভিজ্ঞ শিক্ষকমণ্ডলী ও বিষয়ভিত্তিক প্যানেল'}
              </h2>
              {teachersSec?.subtitleBn && (
                <p className="text-xs text-slate-600 mt-1">{teachersSec.subtitleBn}</p>
              )}
            </div>

            <button
              onClick={handleViewAll}
              className="self-center sm:self-auto px-4 py-2.5 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white font-semibold text-xs md:text-sm transition-colors inline-flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>
                {teachersSec?.ctaTextBn || 'সকল শিক্ষক ও কর্মচারী'} (
                {String((staff || []).length).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])} জন)
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="relative w-full overflow-hidden rounded-xl py-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 md:w-12 bg-gradient-to-r from-[#F8FAFC] to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 md:w-12 bg-gradient-to-l from-[#F8FAFC] to-transparent z-10" />

            <div className="flex items-stretch gap-4 md:gap-5 w-max animate-[teacherScroll_85s_linear_infinite] hover:[animation-play-state:paused] px-2">
              {marqueeList.map((member, idx) => {
                const roleWithSubject =
                  member.subjectBn && !member.subjectBn.startsWith('প্রযোজ্য নয়')
                    ? `${member.designationBn} (${member.subjectBn})`
                    : member.designationBn;

                return (
                  <div
                    key={`${member.id}-${idx}`}
                    onClick={() => onSelectStaff(member)}
                    className="w-52 sm:w-56 md:w-60 shrink-0 bg-white rounded-xl border border-slate-200 hover:border-[#005A43] transition-colors cursor-pointer group p-4 sm:p-5 flex flex-col items-center text-center"
                  >
                    <div className="mb-3.5">
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-[#EDF5F2] border border-slate-200 flex items-center justify-center">
                        {isAuthenticPhotoUrl(member.photoUrl) ? (
                          <img
                            src={member.photoUrl}
                            alt={member.nameBn}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xl font-bold text-[#005A43]">
                            {getInitials(member.nameBn)}
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#005A43] transition-colors break-words leading-snug">
                      {member.nameBn}
                    </h3>

                    <p className="text-xs font-semibold text-[#005A43] mt-1 break-words leading-snug">
                      {roleWithSubject}
                    </p>

                    <div className="w-8 h-px bg-slate-200 my-2.5" />

                    <p className="text-xs text-slate-600 font-medium break-words leading-snug">
                      {member.qualificationBn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes teacherScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
};
