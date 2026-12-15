import React, { useState, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Check,
  FileSpreadsheet,
  Copy,
  ChevronDown,
  ChevronUp,
  Layers,
  RefreshCw
} from 'lucide-react';
import {
  prepareFileForSmartImport,
  parseStructuredTextLocally,
  SmartExtractedSchoolData,
  PreparedSmartFile,
  SAMPLE_SMART_IMPORT_DOCUMENT,
  MASTER_AI_DATA_COLLECTION_PROMPT,
  toBnDigits
} from '../../utils/smartDataExtractor';
import {
  StaffMember,
  FormerTeacher,
  CommitteeMember,
  FormerCommitteeMember,
  ClassStudentStat,
  NoticeItem,
  BoardResultStat,
  MeritoriousStudent,
  AcademicCalendarItem,
  OnlineClassItem,
  FacilityItem,
  BuildingRecord,
  RoomAllocationItem,
  CoCurricularItem,
  CitizenCharterService,
  HistoricalMilestone,
  RecentActivityItem,
  ServiceBoxItem
} from '../../types/school';
import {
  DEFAULT_ADMISSION_PORTAL_DATA,
  AdmissionClassSeatFee,
  AdmissionRequiredDocItem
} from '../../data/admissionPortalData';
import {
  DEFAULT_FEES_PORTAL_DATA,
  ClassTuitionFeeRow
} from '../../data/feesPortalData';

interface SmartDataImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessToast: (msg: string) => void;
}

type ImportMergeMode = 'merge' | 'replace';

export const SmartDataImporterModal: React.FC<SmartDataImporterModalProps> = ({
  isOpen,
  onClose,
  onSuccessToast
}) => {
  const { data, importDatabase, updateProjectMeta, activeProjectId } = useSchool();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [pastedText, setPastedText] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<SmartExtractedSchoolData | null>(null);
  const [importMode, setImportMode] = useState<ImportMergeMode>('replace');
  const [promptCopied, setPromptCopied] = useState<boolean>(false);
  const [showPromptViewer, setShowPromptViewer] = useState<boolean>(false);
  const [selectedSections, setSelectedSections] = useState<Set<string>>(
    new Set([
      'profile',
      'home_portal',
      'staff',
      'committee',
      'students',
      'admission_fees',
      'results_merit',
      'notices',
      'facilities_charter_seo'
    ])
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleCopyMasterPrompt = async () => {
    try {
      await navigator.clipboard.writeText(MASTER_AI_DATA_COLLECTION_PROMPT);
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 2600);
    } catch {
      setShowPromptViewer(true);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setSelectedFiles((prev) => [...prev, ...files]);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleLoadSampleDoc = () => {
    setPastedText(SAMPLE_SMART_IMPORT_DOCUMENT);
    setErrorMsg(null);
  };

  const mergeExtractedResults = (
    primary: SmartExtractedSchoolData,
    fallback: SmartExtractedSchoolData
  ): SmartExtractedSchoolData => {
    const mergedProfile = {
      ...(fallback.profile || {}),
      ...Object.fromEntries(
        Object.entries(primary.profile || {}).filter(([, v]) =>
          typeof v === 'string'
            ? v.trim().length > 0
            : typeof v === 'number' && v > 0
        )
      )
    };

    const pickArr = <T,>(a?: T[], b?: T[]): T[] =>
      a && a.length > 0 ? a : b && b.length > 0 ? b : [];

    return {
      profile: mergedProfile,
      historyMilestones: pickArr(primary.historyMilestones, fallback.historyMilestones),
      serviceBoxes: pickArr(primary.serviceBoxes, fallback.serviceBoxes),
      recentActivities: pickArr(primary.recentActivities, fallback.recentActivities),
      staff: pickArr(primary.staff, fallback.staff),
      formerTeachers: pickArr(primary.formerTeachers, fallback.formerTeachers),
      committee: pickArr(primary.committee, fallback.committee),
      formerCommittee: pickArr(primary.formerCommittee, fallback.formerCommittee),
      studentStats: pickArr(primary.studentStats, fallback.studentStats),
      admissionConfig: {
        ...(fallback.admissionConfig || {}),
        ...(primary.admissionConfig || {})
      },
      admissionClasses: pickArr(primary.admissionClasses, fallback.admissionClasses),
      feesConfig: {
        ...(fallback.feesConfig || {}),
        ...(primary.feesConfig || {})
      },
      feeRows: pickArr(primary.feeRows, fallback.feeRows),
      boardResults: pickArr(primary.boardResults, fallback.boardResults),
      meritoriousStudents: pickArr(primary.meritoriousStudents, fallback.meritoriousStudents),
      academicCalendar: pickArr(primary.academicCalendar, fallback.academicCalendar),
      onlineClasses: pickArr(primary.onlineClasses, fallback.onlineClasses),
      notices: pickArr(primary.notices, fallback.notices),
      facilities: pickArr(primary.facilities, fallback.facilities),
      infrastructure: {
        buildings: pickArr(
          primary.infrastructure?.buildings,
          fallback.infrastructure?.buildings
        ),
        roomAllocations: pickArr(
          primary.infrastructure?.roomAllocations,
          fallback.infrastructure?.roomAllocations
        ),
        coCurricularItems: pickArr(
          primary.infrastructure?.coCurricularItems,
          fallback.infrastructure?.coCurricularItems
        )
      },
      citizenCharter: pickArr(primary.citizenCharter, fallback.citizenCharter),
      seo: {
        ...(fallback.seo || {}),
        ...(primary.seo || {})
      }
    };
  };

  const handleExtractData = async () => {
    if (selectedFiles.length === 0 && !pastedText.trim()) {
      setErrorMsg('অনুগ্রহ করে অন্তত একটি ফাইল (PDF, Excel, Word, ছবি) নির্বাচন করুন অথবা এআই থেকে পাওয়া ডাটা পেস্ট করুন।');
      return;
    }

    setIsExtracting(true);
    setErrorMsg(null);

    try {
      const preparedFiles: PreparedSmartFile[] = [];
      for (const f of selectedFiles) {
        const prep = await prepareFileForSmartImport(f);
        preparedFiles.push(prep);
      }

      const combinedLocalText = [
        ...preparedFiles.map((pf) => pf.textContent || '').filter(Boolean),
        pastedText.trim()
      ]
        .filter(Boolean)
        .join('\n\n');

      const localParsed = combinedLocalText
        ? parseStructuredTextLocally(combinedLocalText)
        : {};

      const hasBinaryFiles = preparedFiles.some((pf) => Boolean(pf.base64Data));
      const localHasRichJson =
        Object.keys(localParsed.profile || {}).length >= 3 &&
        ((localParsed.staff?.length || 0) > 0 || (localParsed.studentStats?.length || 0) > 0);

      let apiParsed: SmartExtractedSchoolData = {};
      if (hasBinaryFiles || !localHasRichJson) {
        try {
          const res = await fetch('/api/smart-import/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              files: preparedFiles,
              customText: pastedText.trim()
            })
          });

          if (res.ok) {
            const payload = await res.json();
            if (payload?.extracted) {
              apiParsed = payload.extracted as SmartExtractedSchoolData;
            }
          } else if (!combinedLocalText) {
            const errPayload = await res.json().catch(() => ({}));
            throw new Error(
              errPayload?.error || 'ফাইল থেকে ডাটা রিড করতে সমস্যা হয়েছে।'
            );
          }
        } catch (apiErr) {
          if (!combinedLocalText) {
            throw apiErr;
          }
        }
      }

      const finalExtracted = mergeExtractedResults(apiParsed, localParsed);

      const hasProfileFields =
        Object.values(finalExtracted.profile || {}).some((v) =>
          typeof v === 'string' ? v.trim().length > 0 : typeof v === 'number' && v > 0
        ) || (finalExtracted.historyMilestones?.length || 0) > 0;

      const hasHomePortal =
        (finalExtracted.serviceBoxes?.length || 0) > 0 ||
        (finalExtracted.recentActivities?.length || 0) > 0;

      const hasStaff =
        (finalExtracted.staff?.length || 0) > 0 ||
        (finalExtracted.formerTeachers?.length || 0) > 0;

      const hasCommittee =
        (finalExtracted.committee?.length || 0) > 0 ||
        (finalExtracted.formerCommittee?.length || 0) > 0;

      const hasStudents = (finalExtracted.studentStats?.length || 0) > 0;

      const hasAdmissionOrFees =
        (finalExtracted.admissionClasses?.length || 0) > 0 ||
        (finalExtracted.feeRows?.length || 0) > 0 ||
        Object.values(finalExtracted.admissionConfig || {}).some((v) =>
          Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim().length > 0
        ) ||
        Object.values(finalExtracted.feesConfig || {}).some(
          (v) => typeof v === 'string' && v.trim().length > 0
        );

      const hasResultsOrAcademic =
        (finalExtracted.boardResults?.length || 0) > 0 ||
        (finalExtracted.meritoriousStudents?.length || 0) > 0 ||
        (finalExtracted.academicCalendar?.length || 0) > 0 ||
        (finalExtracted.onlineClasses?.length || 0) > 0;

      const hasNotices = (finalExtracted.notices?.length || 0) > 0;

      const hasFacilitiesCharterSeo =
        (finalExtracted.facilities?.length || 0) > 0 ||
        (finalExtracted.infrastructure?.buildings?.length || 0) > 0 ||
        (finalExtracted.infrastructure?.roomAllocations?.length || 0) > 0 ||
        (finalExtracted.infrastructure?.coCurricularItems?.length || 0) > 0 ||
        (finalExtracted.citizenCharter?.length || 0) > 0 ||
        Object.values(finalExtracted.seo || {}).some(
          (v) => typeof v === 'string' && v.trim().length > 0
        );

      const hasAnyData =
        hasProfileFields ||
        hasHomePortal ||
        hasStaff ||
        hasCommittee ||
        hasStudents ||
        hasAdmissionOrFees ||
        hasResultsOrAcademic ||
        hasNotices ||
        hasFacilitiesCharterSeo;

      if (!hasAnyData) {
        setErrorMsg('প্রদত্ত ফাইল বা টেক্সট থেকে কোনো প্রাতিষ্ঠানিক ডাটা শনাক্ত করা যায়নি। স্পষ্ট ফাইল বা এআই আউটপুট পেস্ট করুন।');
        setIsExtracting(false);
        return;
      }

      const nextSelected = new Set<string>();
      if (hasProfileFields) nextSelected.add('profile');
      if (hasHomePortal) nextSelected.add('home_portal');
      if (hasStaff) nextSelected.add('staff');
      if (hasCommittee) nextSelected.add('committee');
      if (hasStudents) nextSelected.add('students');
      if (hasAdmissionOrFees) nextSelected.add('admission_fees');
      if (hasResultsOrAcademic) nextSelected.add('results_merit');
      if (hasNotices) nextSelected.add('notices');
      if (hasFacilitiesCharterSeo) nextSelected.add('facilities_charter_seo');

      setSelectedSections(nextSelected);
      setExtractedData(finalExtracted);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'ডকুমেন্ট রিড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
      setErrorMsg(msg);
    } finally {
      setIsExtracting(false);
    }
  };

  const toggleSection = (secId: string) => {
    setSelectedSections((prev) => {
      const next = new Set(prev);
      if (next.has(secId)) {
        next.delete(secId);
      } else {
        next.add(secId);
      }
      return next;
    });
  };

  const handleApplyExtractedData = () => {
    if (!extractedData) return;

    const nextDb = { ...data };
    let appliedGroupsCount = 0;

    // 1. Profile, Headmaster Message, Chairman Message, BANBEIS/Land & Milestones + Header/Footer Auto-Sync
    if (selectedSections.has('profile')) {
      const ep = extractedData.profile || {};
      const cleanPatch: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(ep)) {
        if (typeof v === 'string' && v.trim().length > 0) {
          cleanPatch[k] = v.trim();
        } else if (typeof v === 'number' && v > 0) {
          cleanPatch[k] = v;
        }
      }
      if (typeof cleanPatch.mobile === 'string' && !cleanPatch.phone) {
        cleanPatch.phone = cleanPatch.mobile;
      }
      if (typeof cleanPatch.mpoCode === 'string' && !cleanPatch.mpoStatus) {
        cleanPatch.mpoStatus = `এমপিওভুক্ত (${cleanPatch.mpoCode})`;
      }

      if (
        Array.isArray(extractedData.historyMilestones) &&
        extractedData.historyMilestones.length > 0
      ) {
        const mappedMilestones: HistoricalMilestone[] = extractedData.historyMilestones
          .filter((m) => m.titleBn && m.titleBn.trim())
          .map((m, idx) => ({
            id: `smart-ms-${Date.now()}-${idx}`,
            yearBn: m.yearBn?.trim() || '২০২৫',
            titleBn: m.titleBn.trim(),
            descriptionBn: m.descriptionBn?.trim() || m.titleBn.trim(),
            badgeBn: m.badgeBn?.trim() || 'অর্জন'
          }));

        cleanPatch.historyMilestones =
          importMode === 'replace'
            ? mappedMilestones
            : [...(nextDb.profile.historyMilestones || []), ...mappedMilestones];
      }

      nextDb.profile = {
        ...nextDb.profile,
        ...(cleanPatch as Partial<typeof nextDb.profile>)
      };

      // Sync HeaderFooter slogan, about text & copyright with updated profile
      nextDb.headerFooter = {
        ...nextDb.headerFooter,
        ...(typeof ep.mottoBn === 'string' && ep.mottoBn.trim()
          ? { topBarSloganBn: ep.mottoBn.trim() }
          : {}),
        ...(typeof ep.historyBn === 'string' && ep.historyBn.trim()
          ? { footerAboutTextBn: ep.historyBn.trim().slice(0, 240) }
          : {}),
        ...(typeof ep.nameBn === 'string' && ep.nameBn.trim()
          ? {
              copyrightBn: `© ${toBnDigits(new Date().getFullYear())} ${ep.nameBn.trim()}। সর্বস্বত্ব সংরক্ষিত।`
            }
          : {})
      };

      appliedGroupsCount += 1;

      if (activeProjectId) {
        updateProjectMeta(activeProjectId, {
          ...(typeof cleanPatch.nameBn === 'string' ? { nameBn: cleanPatch.nameBn } : {}),
          ...(typeof cleanPatch.nameEn === 'string' ? { nameEn: cleanPatch.nameEn } : {}),
          ...(typeof cleanPatch.eiin === 'string' ? { eiin: cleanPatch.eiin } : {}),
          ...(typeof cleanPatch.headNameBn === 'string' ? { headNameBn: cleanPatch.headNameBn } : {})
        });
      }
    }

    // 2. Home Service Boxes & Recent Activities
    if (selectedSections.has('home_portal')) {
      let updatedHome = false;

      if (Array.isArray(extractedData.serviceBoxes) && extractedData.serviceBoxes.length > 0) {
        const existingBoxes = nextDb.serviceBoxes || [];
        const mappedBoxes: ServiceBoxItem[] = extractedData.serviceBoxes
          .filter((sb) => sb.titleBn && sb.titleBn.trim())
          .map((sb, idx) => {
            const templateBox = existingBoxes[idx] || existingBoxes[0];
            const itemsList = Array.isArray(sb.itemsBn) ? sb.itemsBn : [];
            return {
              id: templateBox?.id || `smart-sb-${Date.now()}-${idx}`,
              titleBn: sb.titleBn.trim(),
              titleEn: templateBox?.titleEn || sb.titleBn.trim(),
              headerColor: templateBox?.headerColor || 'emerald',
              iconType: templateBox?.iconType || 'academic',
              links: itemsList.map((label, lIdx) => ({
                id: `smart-sbl-${idx}-${lIdx}`,
                labelBn: label,
                labelEn: label,
                route: templateBox?.links?.[lIdx]?.route || '/notices/'
              })),
              footerBtnTextBn: templateBox?.footerBtnTextBn || 'সকল তথ্য দেখুন',
              footerRoute: templateBox?.footerRoute || '/notices/'
            };
          });

        if (mappedBoxes.length > 0) {
          nextDb.serviceBoxes =
            importMode === 'replace'
              ? mappedBoxes
              : [...mappedBoxes, ...existingBoxes.slice(mappedBoxes.length)];
          updatedHome = true;
        }
      }

      if (
        Array.isArray(extractedData.recentActivities) &&
        extractedData.recentActivities.length > 0
      ) {
        const mappedActivities: RecentActivityItem[] = extractedData.recentActivities
          .filter((ra) => ra.titleBn && ra.titleBn.trim())
          .map((ra, idx) => ({
            id: `smart-act-${Date.now()}-${idx}`,
            titleBn: ra.titleBn.trim(),
            titleEn: ra.titleBn.trim(),
            summaryBn: ra.descriptionBn?.trim() || ra.titleBn.trim(),
            dateBn: ra.dateBn?.trim() || new Date().toLocaleDateString('bn-BD'),
            imageUrl:
              nextDb.recentActivities?.[idx]?.imageUrl ||
              nextDb.profile.heroBannerUrl ||
              nextDb.profile.logoUrl
          }));

        if (mappedActivities.length > 0) {
          nextDb.recentActivities =
            importMode === 'replace'
              ? mappedActivities
              : [...mappedActivities, ...(nextDb.recentActivities || [])];
          updatedHome = true;
        }
      }

      if (updatedHome) {
        appliedGroupsCount += 1;
      }
    }

    // 3. Staff Roster & Former Teachers
    if (selectedSections.has('staff')) {
      let updatedStaff = false;

      if (Array.isArray(extractedData.staff) && extractedData.staff.length > 0) {
        const mappedStaff: StaffMember[] = extractedData.staff
          .filter((s) => s.nameBn && s.nameBn.trim())
          .map((s, idx) => ({
            id: `smart-staff-${Date.now()}-${idx}`,
            sl: idx + 1,
            nameBn: s.nameBn.trim(),
            nameEn: s.nameEn?.trim() || s.nameBn.trim(),
            type: s.type === 'non-teaching' ? 'non-teaching' : 'teaching',
            designationBn: s.designationBn?.trim() || 'সহকারী শিক্ষক',
            designationEn:
              s.designationBn?.includes('প্রধান') && !s.designationBn?.includes('সহকারী')
                ? 'Headmaster'
                : 'Assistant Teacher',
            subjectBn: s.subjectBn?.trim() || 'সাধারণ',
            subjectEn: '',
            status: 'কর্মরত',
            gender: 'male',
            birthDate: '',
            nid: '',
            mobile: s.mobile?.trim() || nextDb.profile.mobile || '',
            mpoDate: s.mpoDate?.trim() || '',
            pdsId: s.pdsId?.trim() || '',
            bloodGroup: s.bloodGroup?.trim() || '',
            bioBn: s.bioBn?.trim() || '',
            qualificationBn: s.qualificationBn?.trim() || 'স্নাতক / বিএড',
            qualificationEn: 'BA, B.Ed',
            photoUrl: nextDb.profile.logoUrl || '',
            joiningDate: s.joiningDate?.trim() || '',
            email: s.email?.trim() || ''
          }));

        if (mappedStaff.length > 0) {
          nextDb.staff =
            importMode === 'replace'
              ? mappedStaff
              : [...(nextDb.staff || []), ...mappedStaff].map((item, i) => ({
                  ...item,
                  sl: i + 1
                }));
          updatedStaff = true;
        }
      }

      if (
        Array.isArray(extractedData.formerTeachers) &&
        extractedData.formerTeachers.length > 0
      ) {
        const mappedFormerTeachers: FormerTeacher[] = extractedData.formerTeachers
          .filter((ft) => ft.nameBn && ft.nameBn.trim())
          .map((ft, idx) => ({
            id: `smart-ft-${Date.now()}-${idx}`,
            sl: idx + 1,
            nameBn: ft.nameBn.trim(),
            nameEn: ft.nameBn.trim(),
            designationBn: ft.designationBn?.trim() || 'প্রাক্তন প্রধান শিক্ষক',
            subjectBn: ft.subjectBn?.trim() || 'প্রশাসন',
            tenureBn: ft.tenureBn?.trim() || '১৯৯৫ – ২০২০',
            joiningYearBn: '',
            retirementYearBn: '',
            statusBn: 'অবসরপ্রাপ্ত',
            qualificationBn: ft.qualificationBn?.trim() || 'স্নাতকোত্তর, বি.এড',
            photoUrl: nextDb.profile.logoUrl || '',
            memoryNoteBn:
              ft.memoryNoteBn?.trim() ||
              'বিদ্যালয়ের শিক্ষা বিস্তার ও সার্বিক উন্নয়নে গুরুত্বপূর্ণ অবদান রেখেছেন।'
          }));

        if (mappedFormerTeachers.length > 0) {
          nextDb.formerTeachers =
            importMode === 'replace'
              ? mappedFormerTeachers
              : [...(nextDb.formerTeachers || []), ...mappedFormerTeachers];
          updatedStaff = true;
        }
      }

      if (updatedStaff) {
        appliedGroupsCount += 1;
      }
    }

    // 4. Managing Committee & Former Committee (+ Auto-Sync Chairman Name to Profile)
    if (selectedSections.has('committee')) {
      let updatedComm = false;

      if (Array.isArray(extractedData.committee) && extractedData.committee.length > 0) {
        const mappedCommittee: CommitteeMember[] = extractedData.committee
          .filter((c) => c.nameBn && c.nameBn.trim())
          .map((c, idx) => ({
            id: `smart-comm-${Date.now()}-${idx}`,
            sl: idx + 1,
            nameBn: c.nameBn.trim(),
            nameEn: c.nameEn?.trim() || c.nameBn.trim(),
            roleBn: c.roleBn?.trim() || 'অভিভাবক সদস্য',
            roleEn: c.roleBn?.includes('সভাপতি') ? 'Chairman' : 'Committee Member',
            categoryBn: c.roleBn?.includes('সভাপতি')
              ? 'সভাপতি'
              : c.roleBn?.includes('সদস্য সচিব')
              ? 'সদস্য সচিব'
              : c.roleBn?.includes('শিক্ষক')
              ? 'শিক্ষক প্রতিনিধি'
              : c.roleBn?.includes('দাতা')
              ? 'দাতা/প্রতিষ্ঠাতা সদস্য'
              : 'অভিভাবক সদস্য',
            type: c.type?.trim() || 'নিয়মিত',
            approvalDate: c.approvalDate?.trim() || '০১/০১/২০২৬',
            expireDate: c.expireDate?.trim() || '৩১/১২/২০২৭',
            gender: 'male',
            mobile: c.mobile?.trim() || '',
            occupationBn: c.occupationBn?.trim() || 'সমাজসেবক',
            qualificationBn: c.qualificationBn?.trim() || 'স্নাতক',
            photoUrl: nextDb.profile.logoUrl || ''
          }));

        if (mappedCommittee.length > 0) {
          nextDb.committee =
            importMode === 'replace'
              ? mappedCommittee
              : [...(nextDb.committee || []), ...mappedCommittee].map((item, i) => ({
                  ...item,
                  sl: i + 1
                }));

          // If Chairman name was found in committee roster and not already in extracted profile, sync to profile.chairmanNameBn
          const chairmanFromRoster = mappedCommittee.find((m) =>
            m.roleBn.includes('সভাপতি')
          );
          if (chairmanFromRoster && !extractedData.profile?.chairmanNameBn) {
            nextDb.profile = {
              ...nextDb.profile,
              chairmanNameBn: chairmanFromRoster.nameBn,
              chairmanNameEn: chairmanFromRoster.nameEn || chairmanFromRoster.nameBn,
              chairmanDesignationBn: `${chairmanFromRoster.roleBn}, পরিচালনা পর্ষদ`
            };
          }

          updatedComm = true;
        }
      }

      if (
        Array.isArray(extractedData.formerCommittee) &&
        extractedData.formerCommittee.length > 0
      ) {
        const mappedFormerComm: FormerCommitteeMember[] = extractedData.formerCommittee
          .filter((fc) => fc.nameBn && fc.nameBn.trim())
          .map((fc, idx) => ({
            id: `smart-fc-${Date.now()}-${idx}`,
            sl: idx + 1,
            nameBn: fc.nameBn.trim(),
            nameEn: fc.nameBn.trim(),
            roleBn: fc.roleBn?.trim() || 'প্রাক্তন সভাপতি',
            roleEn: 'Former Chairman',
            category: fc.roleBn?.includes('সভাপতি') ? 'chairman' : 'member',
            tenureBn: fc.tenureBn?.trim() || '২০২০ – ২০২৫',
            occupationBn: fc.occupationBn?.trim() || 'সমাজসেবক ও শিক্ষানুরাগী',
            contributionBn:
              fc.contributionBn?.trim() ||
              'বিদ্যালয়ের অবকাঠামো ও শিক্ষার মানোন্নয়নে গুরুত্বপূর্ণ অবদান রেখেছেন।',
            photoUrl: nextDb.profile.logoUrl || ''
          }));

        if (mappedFormerComm.length > 0) {
          nextDb.formerCommittee =
            importMode === 'replace'
              ? mappedFormerComm
              : [...(nextDb.formerCommittee || []), ...mappedFormerComm];
          updatedComm = true;
        }
      }

      if (updatedComm) {
        appliedGroupsCount += 1;
      }
    }

    // 5. Student Enrollment Stats
    if (
      selectedSections.has('students') &&
      Array.isArray(extractedData.studentStats) &&
      extractedData.studentStats.length > 0
    ) {
      const mappedStats: ClassStudentStat[] = extractedData.studentStats
        .filter((st) => st.classNameBn && st.classNameBn.trim())
        .map((st, idx) => {
          const boys = Number(st.boys) || 0;
          const girls = Number(st.girls) || 0;
          const total = Number(st.totalStudents) || boys + girls;
          const stipendTotal = Number(st.stipendHolders) || Math.round(total * 0.4);
          return {
            gradeBn: st.classNameBn.trim(),
            gradeEn: `Class ${idx + 6}`,
            totalStudents: total,
            femaleStudents: girls,
            boys,
            girls,
            science: Number(st.science) || 0,
            humanities: Number(st.humanities) || 0,
            business: Number(st.business) || 0,
            stipendTotal,
            stipendFemale:
              Number(st.stipendFemale) || Math.min(girls, Math.round(stipendTotal * 0.65)),
            specialNeeds: Number(st.specialNeeds) || 0
          };
        });

      if (mappedStats.length > 0) {
        nextDb.studentStats = mappedStats;
        appliedGroupsCount += 1;
      }
    }

    // 6. Admission Portal (Config + Seats) & Fees Portal (Bank Config + Tuition Chart)
    if (selectedSections.has('admission_fees')) {
      let updatedAdmOrFee = false;
      const currentAdm = nextDb.admissionPortal || DEFAULT_ADMISSION_PORTAL_DATA;
      const admCfg = extractedData.admissionConfig || {};

      const mappedAdmRows: AdmissionClassSeatFee[] = Array.isArray(
        extractedData.admissionClasses
      )
        ? extractedData.admissionClasses.map((row, idx) => ({
            id: `smart-adm-${Date.now()}-${idx}`,
            classNameBn: row.classNameBn.trim(),
            departmentBn: row.departmentBn?.trim() || 'সাধারণ শাখা',
            shiftBn: 'দিবা শিফট',
            sectionLimitBn: `সর্বোচ্চ ${toBnDigits(row.totalSeats || 55)} জন`,
            totalSeats: Number(row.totalSeats) || 55,
            vacantSeats: Number(row.vacantSeats) || 25,
            sessionFeeBn: row.sessionFeeBn || '৭০০ ৳',
            admissionFeeBn: row.admissionFeeBn || '৩০০ ৳',
            monthlyTuitionBn: row.monthlyTuitionBn || '১৫০ ৳',
            minAgeRuleBn: row.minAgeRuleBn || '১১+ বছর',
            eligibilityNoteBn:
              row.eligibilityNoteBn || 'পূর্ববর্তী শ্রেণি উত্তীর্ণ ও অনলাইন জন্ম নিবন্ধন সনদ'
          }))
        : [];

      const mappedReqDocs: AdmissionRequiredDocItem[] = Array.isArray(admCfg.requiredDocuments)
        ? admCfg.requiredDocuments
            .filter((d) => typeof d === 'string' && d.trim())
            .map((docTitle, idx) => ({
              id: `smart-doc-${Date.now()}-${idx}`,
              titleBn: docTitle.trim(),
              detailBn: 'ভর্তি ফরমের সাথে সত্যায়িত ফটোকপি জমা দিতে হবে',
              isMandatory: true
            }))
        : [];

      if (
        mappedAdmRows.length > 0 ||
        Object.values(admCfg).some((v) =>
          Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim()
        )
      ) {
        nextDb.admissionPortal = {
          ...currentAdm,
          ...(admCfg.academicSessionBn ? { academicSessionBn: admCfg.academicSessionBn } : {}),
          ...(admCfg.applicationStartDateBn
            ? { applicationStartDateBn: admCfg.applicationStartDateBn }
            : {}),
          ...(admCfg.applicationDeadlineBn
            ? { applicationDeadlineBn: admCfg.applicationDeadlineBn }
            : {}),
          ...(admCfg.lotteryOrResultDateBn
            ? { lotteryOrResultDateBn: admCfg.lotteryOrResultDateBn }
            : {}),
          ...(admCfg.admissionConfirmDeadlineBn
            ? { admissionConfirmDeadlineBn: admCfg.admissionConfirmDeadlineBn }
            : {}),
          ...(admCfg.applicationFeeBn ? { applicationFeeBn: admCfg.applicationFeeBn } : {}),
          ...(admCfg.helplinePhoneBn ? { helplinePhoneBn: admCfg.helplinePhoneBn } : {}),
          ...(admCfg.officeHoursBn ? { officeHoursBn: admCfg.officeHoursBn } : {}),
          ...(admCfg.headmasterNoteBn ? { headmasterNoteBn: admCfg.headmasterNoteBn } : {}),
          ...(mappedAdmRows.length > 0
            ? {
                classSeatFees:
                  importMode === 'replace'
                    ? mappedAdmRows
                    : [...(currentAdm.classSeatFees || []), ...mappedAdmRows]
              }
            : {}),
          ...(mappedReqDocs.length > 0
            ? {
                requiredDocuments:
                  importMode === 'replace'
                    ? mappedReqDocs
                    : [...(currentAdm.requiredDocuments || []), ...mappedReqDocs]
              }
            : {})
        };
        updatedAdmOrFee = true;
      }

      const currentFees = nextDb.feesPortal || DEFAULT_FEES_PORTAL_DATA;
      const feesCfg = extractedData.feesConfig || {};
      const mappedFeeRows: ClassTuitionFeeRow[] = Array.isArray(extractedData.feeRows)
        ? extractedData.feeRows.map((row, idx) => {
            const monthlyNum = Number(row.monthlyTuitionNum) || 150;
            const sessionNum = Number(row.sessionFeeNum) || 700;
            const admNum = Number(row.admissionOrRenewalFeeNum) || 300;
            const halfExam = Number(row.halfYearlyExamFeeNum) || 250;
            const annualExam = Number(row.annualExamFeeNum) || 250;
            const totalAdm = monthlyNum + sessionNum + admNum;
            return {
              id: `smart-fee-${Date.now()}-${idx}`,
              classNameBn: row.classNameBn.trim(),
              departmentBn: row.departmentBn?.trim() || 'সাধারণ বিভাগ',
              monthlyTuitionBn: `${toBnDigits(monthlyNum)} টাকা`,
              monthlyTuitionNum: monthlyNum,
              govMaxMonthlyBn: `${toBnDigits(monthlyNum)} টাকা (অনুমোদিত)`,
              sessionFeeBn: `${toBnDigits(sessionNum)} টাকা`,
              sessionFeeNum: sessionNum,
              admissionOrRenewalFeeBn: `${toBnDigits(admNum)} টাকা`,
              admissionOrRenewalFeeNum: admNum,
              halfYearlyExamFeeBn: `${toBnDigits(halfExam)} টাকা`,
              halfYearlyExamFeeNum: halfExam,
              annualExamFeeBn: `${toBnDigits(annualExam)} টাকা`,
              annualExamFeeNum: annualExam,
              boardRegOrFormFeeBn: 'বোর্ড নির্ধারিত',
              totalAtAdmissionBn: `${toBnDigits(totalAdm)} টাকা`,
              totalAtAdmissionNum: totalAdm,
              remarksBn: 'সরকারি টিউশন ফি নীতিমালা অনুযায়ী',
              visible: true
            };
          })
        : [];

      if (
        mappedFeeRows.length > 0 ||
        Object.values(feesCfg).some((v) => typeof v === 'string' && v.trim())
      ) {
        nextDb.feesPortal = {
          ...currentFees,
          ...(feesCfg.academicYearBn ? { academicYearBn: feesCfg.academicYearBn } : {}),
          ...(feesCfg.bankNameBn ? { bankNameBn: feesCfg.bankNameBn } : {}),
          ...(feesCfg.bankBranchBn ? { bankBranchBn: feesCfg.bankBranchBn } : {}),
          ...(feesCfg.bankAccountNameBn
            ? { bankAccountNameBn: feesCfg.bankAccountNameBn }
            : {}),
          ...(feesCfg.bankAccountNoBn ? { bankAccountNoBn: feesCfg.bankAccountNoBn } : {}),
          ...(feesCfg.bankRoutingNoBn ? { bankRoutingNoBn: feesCfg.bankRoutingNoBn } : {}),
          ...(feesCfg.mobileBankingInfoBn
            ? { mobileBankingInfoBn: feesCfg.mobileBankingInfoBn }
            : {}),
          ...(feesCfg.accountsOfficerNameBn
            ? { accountsOfficerNameBn: feesCfg.accountsOfficerNameBn }
            : {}),
          ...(feesCfg.accountsHelplineBn
            ? { accountsHelplineBn: feesCfg.accountsHelplineBn }
            : {}),
          ...(feesCfg.paymentDeadlineNoteBn
            ? { paymentDeadlineNoteBn: feesCfg.paymentDeadlineNoteBn }
            : {}),
          ...(mappedFeeRows.length > 0
            ? {
                classFeeRows:
                  importMode === 'replace'
                    ? mappedFeeRows
                    : [...(currentFees.classFeeRows || []), ...mappedFeeRows]
              }
            : {})
        };
        updatedAdmOrFee = true;
      }

      if (updatedAdmOrFee) {
        appliedGroupsCount += 1;
      }
    }

    // 7. Board Results, Meritorious Students, Academic Calendar & Online Classes
    if (selectedSections.has('results_merit')) {
      let updatedResOrMerit = false;

      if (Array.isArray(extractedData.boardResults) && extractedData.boardResults.length > 0) {
        const mappedBoard: BoardResultStat[] = extractedData.boardResults.map((br, idx) => ({
          id: `smart-br-${Date.now()}-${idx}`,
          yearBn: br.year || '২০২৫',
          examNameBn: br.examNameBn || 'এসএসসি',
          totalExaminees: Number(br.totalCandidates) || 65,
          passed: Number(br.totalPassed) || 62,
          gpa5Count: Number(br.gpa5Count) || 8,
          passRateBn: br.passRate || '৯৫.৩৮%'
        }));
        nextDb.boardResults =
          importMode === 'replace'
            ? mappedBoard
            : [...mappedBoard, ...(nextDb.boardResults || [])];
        updatedResOrMerit = true;
      }

      if (
        Array.isArray(extractedData.meritoriousStudents) &&
        extractedData.meritoriousStudents.length > 0
      ) {
        const mappedMerit: MeritoriousStudent[] = extractedData.meritoriousStudents.map(
          (ms, idx) => ({
            id: `smart-ms-${Date.now()}-${idx}`,
            nameBn: ms.nameBn.trim(),
            nameEn: ms.nameEn?.trim() || ms.nameBn.trim(),
            examNameBn: ms.examNameBn || 'এসএসসি',
            passingYearBn: ms.examYearBn || '২০২৫',
            gpaBn: ms.resultBn || 'জিপিএ ৫.০০',
            groupBn: ms.groupBn || 'বিজ্ঞান',
            achievementBn: ms.achievementBn || 'কৃতিত্বপূর্ণ ফলাফল',
            currentInstitutionBn: ms.currentInstitutionBn || '',
            photoUrl: nextDb.profile.logoUrl || ''
          })
        );
        nextDb.meritoriousStudents =
          importMode === 'replace'
            ? mappedMerit
            : [...mappedMerit, ...(nextDb.meritoriousStudents || [])];
        updatedResOrMerit = true;
      }

      if (
        Array.isArray(extractedData.academicCalendar) &&
        extractedData.academicCalendar.length > 0
      ) {
        const mappedCal: AcademicCalendarItem[] = extractedData.academicCalendar.map(
          (ac, idx) => ({
            id: `smart-cal-${Date.now()}-${idx}`,
            titleBn: ac.titleBn.trim(),
            titleEn: ac.titleBn.trim(),
            startDate: ac.startDate?.trim() || '০১ জানুয়ারি ২০২৬',
            endDate: ac.endDate?.trim() || ac.startDate?.trim() || '০১ জানুয়ারি ২০২৬',
            type:
              ac.type === 'holiday' || ac.type === 'exam' || ac.type === 'event'
                ? ac.type
                : 'event'
          })
        );
        nextDb.academicCalendar =
          importMode === 'replace'
            ? mappedCal
            : [...mappedCal, ...(nextDb.academicCalendar || [])];
        updatedResOrMerit = true;
      }

      if (
        Array.isArray(extractedData.onlineClasses) &&
        extractedData.onlineClasses.length > 0
      ) {
        const mappedOnline: OnlineClassItem[] = extractedData.onlineClasses.map((oc, idx) => ({
          id: `smart-oc-${Date.now()}-${idx}`,
          titleBn: oc.topicBn?.trim() || `${oc.classNameBn} - ${oc.subjectBn}`,
          subjectBn: oc.subjectBn.trim(),
          gradeBn: oc.classNameBn.trim(),
          teacherNameBn: oc.teacherNameBn?.trim() || 'বিষয়ভিত্তিক শিক্ষক',
          videoUrl: oc.meetingLink?.trim() || 'https://meet.google.com/',
          dateBn: oc.scheduleBn?.trim() || 'নিয়মিত ক্লাস',
          descriptionBn: `${oc.platformBn || 'অনলাইন ক্লাস'}: ${oc.topicBn || oc.subjectBn}`,
          category: 'video',
          source: 'school',
          visible: true,
          order: idx + 1
        }));
        nextDb.onlineClasses =
          importMode === 'replace'
            ? mappedOnline
            : [...mappedOnline, ...(nextDb.onlineClasses || [])];
        updatedResOrMerit = true;
      }

      if (updatedResOrMerit) {
        appliedGroupsCount += 1;
      }
    }

    // 8. Official Notices
    if (
      selectedSections.has('notices') &&
      Array.isArray(extractedData.notices) &&
      extractedData.notices.length > 0
    ) {
      const mappedNotices: NoticeItem[] = extractedData.notices
        .filter((n) => n.titleBn && n.titleBn.trim())
        .map((n, idx) => ({
          id: `smart-notice-${Date.now()}-${idx}`,
          titleBn: n.titleBn.trim(),
          titleEn: n.titleBn.trim(),
          date: n.date?.trim() || new Date().toLocaleDateString('bn-BD'),
          endDate: 'চলমান',
          refNo: n.refNo?.trim() || `দপ্তর/নোটিশ/২০২৬/${toBnDigits(101 + idx)}`,
          category: n.category || 'general',
          summaryBn: (n.contentBn || n.titleBn).slice(0, 160),
          summaryEn: '',
          contentBn: n.contentBn?.trim() || n.titleBn.trim(),
          contentEn: '',
          isPinned: idx === 0
        }));

      if (mappedNotices.length > 0) {
        nextDb.notices =
          importMode === 'replace'
            ? mappedNotices
            : [...mappedNotices, ...(nextDb.notices || [])];
        appliedGroupsCount += 1;
      }
    }

    // 9. Campus Facilities, Physical Infrastructure (Buildings/Rooms/Co-Curricular), Citizen Charter & SEO
    if (selectedSections.has('facilities_charter_seo')) {
      let updatedFacCharterSeo = false;

      if (
        Array.isArray(extractedData.facilities) &&
        extractedData.facilities.length > 0
      ) {
        const mappedFacilities: FacilityItem[] = extractedData.facilities
          .filter((f) => f.titleBn && f.titleBn.trim())
          .map((f, idx) => ({
            id: `smart-fac-${Date.now()}-${idx}`,
            titleBn: f.titleBn.trim(),
            titleEn: f.titleBn.trim(),
            descriptionBn: f.descriptionBn?.trim() || f.titleBn.trim(),
            descriptionEn: '',
            iconName: 'Building2'
          }));

        if (mappedFacilities.length > 0) {
          nextDb.facilities =
            importMode === 'replace'
              ? mappedFacilities
              : [...mappedFacilities, ...(nextDb.facilities || [])];
          updatedFacCharterSeo = true;
        }
      }

      if (extractedData.infrastructure) {
        const currentInfra = nextDb.infrastructureConfig || {
          buildings: [],
          roomAllocations: [],
          washAndUtility: {
            totalToiletsBn: '৮ টি',
            boysToiletsBn: '৩ টি',
            girlsToiletsBn: '৩ টি',
            staffToiletsBn: '২ টি',
            handwashStationsBn: '৪ টি',
            waterSourceBn: 'গভীর নলকূপ ও সাবমারসিবল পাম্প',
            arsenicStatusBn: 'আর্সেনিকমুক্ত ও নিরাপদ',
            computersCountBn: `${toBnDigits(nextDb.profile.totalComputers || 20)} টি`,
            multimediaRoomsBn: `${toBnDigits(nextDb.profile.multimediaClassrooms || 4)} টি`,
            internetSpeedBn: 'ব্রডব্যান্ড ও ওয়াই-ফাই সংযুক্ত',
            cctvCountBn: '১৬ টি সিসিটিভি ক্যামেরা',
            powerSourceBn: 'পল্লী বিদ্যুৎ ও আইপিএস ব্যাকআপ',
            boundaryWallBn: 'চারপাশে পাকা সীমানা প্রাচীর বেষ্টিত'
          },
          coCurricularItems: []
        };

        const mappedBuildings: BuildingRecord[] = Array.isArray(
          extractedData.infrastructure.buildings
        )
          ? extractedData.infrastructure.buildings.map((b, idx) => ({
              id: `smart-bld-${Date.now()}-${idx}`,
              nameBn: b.nameBn.trim(),
              typeBn: b.typeBn?.trim() || 'পাকা (RCC)',
              foundationBn: b.floorsBn?.trim() || '৪ তলা ভিত',
              floorsBn: b.floorsBn?.trim() || '৩ তলা',
              roomsCountBn: b.totalRoomsBn?.trim() || '১০ টি কক্ষ',
              agencyBn: b.remarksBn?.trim() || 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)',
              conditionBn: b.conditionBn?.trim() || 'ভালো ও সচল'
            }))
          : [];

        const mappedRooms: RoomAllocationItem[] = Array.isArray(
          extractedData.infrastructure.roomAllocations
        )
          ? extractedData.infrastructure.roomAllocations.map((r, idx) => ({
              id: `smart-rm-${Date.now()}-${idx}`,
              roomTypeBn: r.categoryBn.trim(),
              countBn: r.countBn?.trim() || '১০ টি',
              usageBn: r.capacityBn?.trim() || 'নিয়মিত পাঠদান',
              capacityOrNoteBn:
                r.equipmentBn?.trim() || 'বৈদ্যুতিক পাখা, পর্যাপ্ত আলো-বাতাস ও বেঞ্চ সমৃদ্ধ'
            }))
          : [];

        const mappedCoCurricular: CoCurricularItem[] = Array.isArray(
          extractedData.infrastructure.coCurricularItems
        )
          ? extractedData.infrastructure.coCurricularItems.map((cc, idx) => ({
              id: `smart-cc-${Date.now()}-${idx}`,
              titleBn: cc.titleBn.trim(),
              titleEn: cc.titleBn.trim(),
              descriptionBn: cc.descriptionBn?.trim() || cc.titleBn.trim(),
              badgeBn: cc.scheduleBn?.trim() || 'সহশিক্ষা',
              iconName: 'Trophy'
            }))
          : [];

        if (
          mappedBuildings.length > 0 ||
          mappedRooms.length > 0 ||
          mappedCoCurricular.length > 0
        ) {
          nextDb.infrastructureConfig = {
            ...currentInfra,
            ...(mappedBuildings.length > 0
              ? {
                  buildings:
                    importMode === 'replace'
                      ? mappedBuildings
                      : [...currentInfra.buildings, ...mappedBuildings]
                }
              : {}),
            ...(mappedRooms.length > 0
              ? {
                  roomAllocations:
                    importMode === 'replace'
                      ? mappedRooms
                      : [...currentInfra.roomAllocations, ...mappedRooms]
                }
              : {}),
            ...(mappedCoCurricular.length > 0
              ? {
                  coCurricularItems:
                    importMode === 'replace'
                      ? mappedCoCurricular
                      : [...currentInfra.coCurricularItems, ...mappedCoCurricular]
                }
              : {})
          };
          updatedFacCharterSeo = true;
        }
      }

      if (
        Array.isArray(extractedData.citizenCharter) &&
        extractedData.citizenCharter.length > 0
      ) {
        const mappedCharter: CitizenCharterService[] = extractedData.citizenCharter
          .filter((cc) => cc.serviceNameBn && cc.serviceNameBn.trim())
          .map((cc, idx) => ({
            id: `smart-cc-srv-${Date.now()}-${idx}`,
            sl: idx + 1,
            category: 'admission_academic',
            serviceNameBn: cc.serviceNameBn.trim(),
            documentsBn: cc.requirementsBn?.trim() || 'প্রয়োজনীয় আবেদনপত্র ও সনদপত্র',
            feeBn: cc.feeBn?.trim() || 'বিনামূল্যে / নির্ধারিত ফি',
            requiredTimeBn: cc.timelineBn?.trim() || '১ - ৩ কার্যদিবস',
            responsibleOfficerBn: cc.responsiblePersonBn?.trim() || 'প্রধান শিক্ষক ও অফিস সহকারী'
          }));

        if (mappedCharter.length > 0) {
          nextDb.citizenCharter =
            importMode === 'replace'
              ? mappedCharter
              : [...(nextDb.citizenCharter || []), ...mappedCharter].map((item, i) => ({
                  ...item,
                  sl: i + 1
                }));
          updatedFacCharterSeo = true;
        }
      }

      if (extractedData.seo) {
        const s = extractedData.seo;
        if (s.metaTitle || s.metaDescription || s.keywords) {
          nextDb.seo = {
            ...nextDb.seo,
            ...(s.metaTitle?.trim() ? { metaTitle: s.metaTitle.trim() } : {}),
            ...(s.metaDescription?.trim() ? { metaDescription: s.metaDescription.trim() } : {}),
            ...(s.keywords?.trim() ? { keywords: s.keywords.trim() } : {})
          };
          updatedFacCharterSeo = true;
        }
      }

      if (updatedFacCharterSeo) {
        appliedGroupsCount += 1;
      }
    }

    importDatabase(nextDb);
    onSuccessToast(
      `স্মার্ট ইমপোর্ট ও ডিপ্লয় সম্পন্ন: ${toBnDigits(appliedGroupsCount)}টি মডিউলের পূর্ণাঙ্গ ডাটা ওয়েবসাইটে বসে গেছে`
    );
    onClose();
  };

  const profileFieldsEntries = Object.entries(extractedData?.profile || {}).filter(([, val]) =>
    typeof val === 'string' ? val.trim().length > 0 : typeof val === 'number' && val > 0
  );

  const PROFILE_FIELD_LABELS: Record<string, string> = {
    nameBn: 'প্রতিষ্ঠানের নাম (বাংলা)',
    nameEn: 'প্রতিষ্ঠানের নাম (ইংরেজি)',
    eiin: 'EIIN নম্বর',
    schoolCode: 'বিদ্যালয় কোড',
    mpoCode: 'এমপিও কোড',
    mpoStatus: 'এমপিও স্ট্যাটাস',
    estDate: 'স্থাপিত সাল/তারিখ',
    type: 'প্রতিষ্ঠানের ধরন',
    level: 'শিক্ষা স্তর',
    management: 'ব্যবস্থাপনা',
    mpoDateLowerSecondary: 'নিম্ন মাধ্যমিক এমপিও তারিখ',
    mpoDateSecondary: 'মাধ্যমিক এমপিও তারিখ',
    recognitionValidUntil: 'স্বীকৃতির মেয়াদ',
    division: 'বিভাগ',
    district: 'জেলা',
    upazila: 'উপজেলা / থানা',
    postOffice: 'ডাকঘর',
    postCode: 'পোস্ট কোড',
    union: 'ইউনিয়ন / পৌরসভা',
    ward: 'ওয়ার্ড নং',
    mouza: 'মৌজা',
    village: 'গ্রাম / সড়ক',
    constituencyName: 'সংসদীয় আসন',
    phone: 'অফিস ফোন',
    mobile: 'মোবাইল নম্বর',
    altMobile: 'বিকল্প মোবাইল',
    email: 'ইমেইল ঠিকানা',
    website: 'ওয়েবসাইট',
    mottoBn: 'প্রতিষ্ঠানের মূলমন্ত্র (Slogan)',
    officeHoursBn: 'অফিস সময়সূচি',
    breakingNews: 'ব্রেকিং নিউজ / স্ক্রল ঘোষণা',
    chairmanNameBn: 'সভাপতির নাম (বাংলা)',
    chairmanNameEn: 'সভাপতির নাম (ইংরেজি)',
    chairmanDesignationBn: 'সভাপতির পদবী ও পরিচয়',
    chairmanDesignationEn: 'সভাপতির পদবী (ইংরেজি)',
    chairmanSubRoleBn: 'সভাপতি কার্ড ট্যাগ',
    chairmanMessageBn: 'সভাপতির শুভেচ্ছা বাণী',
    headNameBn: 'প্রধান শিক্ষকের নাম (বাংলা)',
    headNameEn: 'প্রধান শিক্ষকের নাম (ইংরেজি)',
    headDesignationBn: 'প্রধান শিক্ষকের পদবী',
    headDesignationEn: 'প্রধান শিক্ষকের পদবী (ইংরেজি)',
    headSubRoleBn: 'প্রধান শিক্ষক কার্ড ট্যাগ',
    headQualificationBn: 'প্রধান শিক্ষকের যোগ্যতা',
    headMessageBn: 'প্রধান শিক্ষকের স্বাগত বাণী',
    historyBn: 'প্রতিষ্ঠার বিস্তারিত ইতিহাস',
    missionBn: 'আমাদের লক্ষ্য (Mission)',
    visionBn: 'আমাদের উদ্দেশ্য (Vision)',
    totalLandDecimals: 'মোট জমি (শতাংশ)',
    khatianNos: 'খতিয়ান নম্বরসমূহ',
    dagNos: 'দাগ নম্বরসমূহ',
    buildingCoveragePercent: 'ভবনের আওতাধীন জমি (%)',
    playgroundCoveragePercent: 'খেলার মাঠের জমি (%)',
    shahidMinarCoveragePercent: 'শহীদ মিনারের জমি (%)',
    totalBuildings: 'মোট ভবন',
    totalClassrooms: 'মোট শ্রেণিকক্ষ',
    multimediaClassrooms: 'মাল্টিমিডিয়া ক্লাসরুম',
    totalComputers: 'কম্পিউটার সংখ্যা',
    libraryBooks: 'লাইব্রেরির বই সংখ্যা'
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-xs text-slate-700">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              পূর্ণাঙ্গ স্মার্ট ডাটা ইমপোর্ট ও এআই মাস্টার প্রম্পট (১০০% সিএমএস কভারেজ)
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              প্রধান শিক্ষক ও সভাপতির বাণী থেকে শুরু করে ব্যানবেইস, শিক্ষক, কমিটি, শিক্ষার্থী, ভর্তি, ফি, অবকাঠামো ও সিটিজেন চার্টারসহ সব ডাটা ১-ক্লিকে ওয়েবসাইটে ডিপ্লয় করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {!extractedData ? (
            <>
              {/* Ready-to-Go Master AI Prompt Bar */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h3 className="font-semibold text-slate-900 text-xs">
                      যেকোনো এআই (ChatGPT / Claude / Gemini) দিয়ে ১০০% পূর্ণাঙ্গ ডাটা তৈরির রেডি মাস্টার প্রম্পট
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      প্রম্পটটি কপি করে যেকোনো এআই-তে প্রতিষ্ঠানের কাঁচা তথ্যসহ দিন — প্রধান শিক্ষক ও সভাপতির বাণীসহ ১২টি মডিউলের কোনো ডাটাই বাদ যাবে না
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyMasterPrompt}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer transition-colors"
                    >
                      {promptCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>মাস্টার প্রম্পট কপি হয়েছে</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>রেডি প্রম্পট কপি করুন</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPromptViewer((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium cursor-pointer transition-colors"
                    >
                      <span>{showPromptViewer ? 'লুকান' : 'প্রম্পট দেখুন'}</span>
                      {showPromptViewer ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {showPromptViewer && (
                  <div className="pt-2 border-t border-slate-200 space-y-1.5">
                    <textarea
                      readOnly
                      rows={9}
                      value={MASTER_AI_DATA_COLLECTION_PROMPT}
                      onFocus={(e) => e.currentTarget.select()}
                      className="w-full p-2.5 rounded-md border border-slate-200 bg-white font-mono text-[11px] text-slate-700 leading-relaxed focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* File Dropzone */}
              <div className="border border-dashed border-slate-300 rounded-lg p-4 bg-slate-50/50 text-center space-y-2">
                <div className="w-8 h-8 rounded-md bg-white border border-slate-200 mx-auto flex items-center justify-center text-slate-700">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-xs">
                    প্রতিষ্ঠানের ফাইল আপলোড করুন (PDF, Excel, Word, ছবি বা টেক্সট)
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    একাধিক ফাইল একসাথে সিলেক্ট করতে পারেন (.pdf, .xlsx, .csv, .docx, .jpg, .png)
                  </p>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>ফাইল নির্বাচন করুন</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.xlsx,.xls,.csv,.tsv,.docx,.txt,.json,.png,.jpg,.jpeg,.webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleLoadSampleDoc}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium cursor-pointer transition-colors"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
                    <span>নমুনা ডাটা লোড করে টেস্ট করুন</span>
                  </button>
                </div>
              </div>

              {/* Selected Files List */}
              {selectedFiles.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-slate-800">
                    নির্বাচিত ফাইলসমূহ ({toBnDigits(selectedFiles.length)}টি)
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-md bg-white">
                    {selectedFiles.map((file, idx) => (
                      <div
                        key={`${file.name}-${idx}`}
                        className="px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate font-medium text-slate-800">
                            {file.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono shrink-0">
                            ({Math.max(1, Math.round(file.size / 1024))} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct AI Output / Text / Table Paste Box */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-800">
                    এআই থেকে পাওয়া আউটপুট (JSON বা বাংলা টেক্সট টেবিল) অথবা ওয়ার্ড/এক্সেল টেক্সট এখানে পেস্ট করুন
                  </label>
                  {pastedText && (
                    <button
                      type="button"
                      onClick={() => setPastedText('')}
                      className="text-[11px] text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      মুছুন
                    </button>
                  )}
                </div>
                <textarea
                  rows={7}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="উপরের রেডি প্রম্পট দিয়ে এআই থেকে পাওয়া উত্তর (JSON বা বাংলা টেক্সট টেবিল) সরাসরি এখানে পেস্ট করুন..."
                  className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none text-xs leading-relaxed"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </>
          ) : (
            /* Extracted Data Preview, Merge/Replace Mode Selector & Section Checkboxes */
            <div className="space-y-3.5">
              {/* Top Preview Bar + Merge vs Replace Selector */}
              <div className="bg-slate-50 p-3.5 rounded-md border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-slate-900">
                      এক্সট্র্যাক্ট করা ডাটার প্রিভিউ — যে মডিউলগুলো ওয়েবসাইটে ডিপ্লয় করতে চান টিক দিন
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExtractedData(null)}
                    className="text-slate-600 hover:text-slate-900 font-medium underline cursor-pointer shrink-0"
                  >
                    পিছনে যান
                  </button>
                </div>

                {/* Merge vs Full Replace Option */}
                <div className="pt-2.5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">
                    ডাটা এন্ট্রি মোড নির্বাচন করুন:
                  </span>
                  <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setImportMode('replace')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                        importMode === 'replace'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>সম্পূর্ণ রিপ্লেস (আগের ডেমো ডাটা প্রতিস্থাপন)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportMode('merge')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                        importMode === 'merge'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Layers className="w-3 h-3" />
                      <span>স্মার্ট মার্জ (আগের তালিকার সাথে যুক্ত)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 1. Profile, Chairman Message, Headmaster Message, BANBEIS & Milestones Preview */}
              {(profileFieldsEntries.length > 0 ||
                (extractedData.historyMilestones?.length || 0) > 0) && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('profile')}
                        onChange={() => toggleSection('profile')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ১. প্রতিষ্ঠান পরিচিতি, প্রধান শিক্ষক ও সভাপতির বাণী, ব্যানবেইস ও জমি (
                        {toBnDigits(profileFieldsEntries.length)}টি ফিল্ড
                        {(extractedData.historyMilestones?.length || 0) > 0
                          ? ` + ${toBnDigits(extractedData.historyMilestones!.length)}টি মাইলফলক`
                          : ''}
                        )
                      </span>
                    </div>
                  </label>
                  <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-white max-h-60 overflow-y-auto">
                    {profileFieldsEntries.map(([key, val]) => (
                      <div key={key} className="text-[11px] border-b border-slate-100 pb-1">
                        <span className="text-slate-400">
                          {PROFILE_FIELD_LABELS[key] || key}:{' '}
                        </span>
                        <span className="font-medium text-slate-800 line-clamp-2">
                          {String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Home Service Boxes & Recent Activities Preview */}
              {((extractedData.serviceBoxes?.length || 0) > 0 ||
                (extractedData.recentActivities?.length || 0) > 0) && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('home_portal')}
                        onChange={() => toggleSection('home_portal')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ২. হোম ই-সেবা বক্স ও সাম্প্রতিক কার্যক্রম
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white text-[11px] text-slate-600 space-y-1">
                    {(extractedData.serviceBoxes?.length || 0) > 0 && (
                      <div>
                        ই-সেবা বক্স: {toBnDigits(extractedData.serviceBoxes!.length)}টি ক্যাটাগরি
                      </div>
                    )}
                    {(extractedData.recentActivities?.length || 0) > 0 && (
                      <div>
                        সাম্প্রতিক কার্যক্রম ও সংবাদ:{' '}
                        {toBnDigits(extractedData.recentActivities!.length)}টি ইভেন্ট
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 3. Staff & Former Teachers Preview */}
              {((extractedData.staff?.length || 0) > 0 ||
                (extractedData.formerTeachers?.length || 0) > 0) && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('staff')}
                        onChange={() => toggleSection('staff')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ৩. শিক্ষক-কর্মচারী ({toBnDigits(extractedData.staff?.length || 0)} জন) ও প্রাক্তন শিক্ষক (
                        {toBnDigits(extractedData.formerTeachers?.length || 0)} জন)
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white max-h-36 overflow-y-auto divide-y divide-slate-100">
                    {(extractedData.staff || []).map((st, i) => (
                      <div key={i} className="py-1 flex items-center justify-between text-[11px]">
                        <span className="font-medium text-slate-900">
                          {st.nameBn} — <span className="text-slate-500">{st.designationBn}</span>
                        </span>
                        <span className="text-slate-500">
                          {[st.subjectBn, st.qualificationBn, st.mobile].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Committee & Former Committee Preview */}
              {((extractedData.committee?.length || 0) > 0 ||
                (extractedData.formerCommittee?.length || 0) > 0) && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('committee')}
                        onChange={() => toggleSection('committee')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ৪. পরিচালনা পর্ষদ ({toBnDigits(extractedData.committee?.length || 0)} জন) ও প্রাক্তন সভাপতি/সদস্য (
                        {toBnDigits(extractedData.formerCommittee?.length || 0)} জন)
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white divide-y divide-slate-100">
                    {(extractedData.committee || []).map((cm, i) => (
                      <div key={i} className="py-1 flex items-center justify-between text-[11px]">
                        <span className="font-medium text-slate-900">
                          {cm.nameBn} — <span className="text-slate-500">{cm.roleBn}</span>
                        </span>
                        <span className="text-slate-500">
                          {[cm.occupationBn, cm.mobile].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. Student Stats Preview */}
              {(extractedData.studentStats?.length || 0) > 0 && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('students')}
                        onChange={() => toggleSection('students')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ৫. শ্রেণিভিত্তিক শিক্ষার্থী ও উপবৃত্তি পরিসংখ্যান (
                        {toBnDigits(extractedData.studentStats!.length)}টি শ্রেণি)
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {extractedData.studentStats!.map((st, i) => (
                      <div
                        key={i}
                        className="p-2 rounded border border-slate-100 bg-slate-50/60 text-[11px]"
                      >
                        <div className="font-semibold text-slate-900">{st.classNameBn}</div>
                        <div className="text-slate-500 mt-0.5">
                          ছাত্র: {toBnDigits(st.boys)} · ছাত্রী: {toBnDigits(st.girls)} · মোট:{' '}
                          {toBnDigits(st.totalStudents || st.boys + st.girls)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. Admission & Fees Preview */}
              {((extractedData.admissionClasses?.length || 0) > 0 ||
                (extractedData.feeRows?.length || 0) > 0 ||
                Object.keys(extractedData.admissionConfig || {}).length > 0 ||
                Object.keys(extractedData.feesConfig || {}).length > 0) && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('admission_fees')}
                        onChange={() => toggleSection('admission_fees')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ৬. ভর্তি পোর্টাল, আসন সংখ্যা, টিউশন ফি ও ব্যাংক হিসাব
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white text-[11px] text-slate-600 space-y-1">
                    {extractedData.admissionConfig?.academicSessionBn && (
                      <div>
                        ভর্তি শিক্ষাবর্ষ: {extractedData.admissionConfig.academicSessionBn} (আবেদন ফি:{' '}
                        {extractedData.admissionConfig.applicationFeeBn || 'নির্ধারিত'})
                      </div>
                    )}
                    {(extractedData.admissionClasses?.length || 0) > 0 && (
                      <div>
                        ভর্তি আসন তথ্য: {toBnDigits(extractedData.admissionClasses!.length)}টি শ্রেণি
                      </div>
                    )}
                    {extractedData.feesConfig?.bankNameBn && (
                      <div>
                        ব্যাংক হিসাব: {extractedData.feesConfig.bankNameBn} (
                        {extractedData.feesConfig.bankAccountNoBn || ''})
                      </div>
                    )}
                    {(extractedData.feeRows?.length || 0) > 0 && (
                      <div>
                        টিউশন ও সেশন ফি চার্ট: {toBnDigits(extractedData.feeRows!.length)}টি শ্রেণি
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 7. Board Results, Meritorious, Academic Calendar & Online Classes Preview */}
              {((extractedData.boardResults?.length || 0) > 0 ||
                (extractedData.meritoriousStudents?.length || 0) > 0 ||
                (extractedData.academicCalendar?.length || 0) > 0 ||
                (extractedData.onlineClasses?.length || 0) > 0) && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('results_merit')}
                        onChange={() => toggleSection('results_merit')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ৭. বোর্ড ফলাফল, কৃতি শিক্ষার্থী, একাডেমিক ক্যালেন্ডার ও অনলাইন ক্লাস
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white text-[11px] text-slate-600 space-y-1">
                    {(extractedData.boardResults?.length || 0) > 0 && (
                      <div>
                        পাবলিক পরীক্ষার ফলাফল: {toBnDigits(extractedData.boardResults!.length)}টি সাল
                      </div>
                    )}
                    {(extractedData.meritoriousStudents?.length || 0) > 0 && (
                      <div>
                        কৃতি শিক্ষার্থী: {toBnDigits(extractedData.meritoriousStudents!.length)} জন
                      </div>
                    )}
                    {(extractedData.academicCalendar?.length || 0) > 0 && (
                      <div>
                        একাডেমিক ক্যালেন্ডার ইভেন্ট:{' '}
                        {toBnDigits(extractedData.academicCalendar!.length)}টি
                      </div>
                    )}
                    {(extractedData.onlineClasses?.length || 0) > 0 && (
                      <div>
                        অনলাইন ক্লাস রুটিন: {toBnDigits(extractedData.onlineClasses!.length)}টি
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 8. Notices Preview */}
              {(extractedData.notices?.length || 0) > 0 && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('notices')}
                        onChange={() => toggleSection('notices')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ৮. অফিশিয়াল নোটিশ বোর্ড ({toBnDigits(extractedData.notices!.length)}টি নোটিশ)
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white divide-y divide-slate-100">
                    {extractedData.notices!.map((nt, i) => (
                      <div key={i} className="py-1 text-[11px]">
                        <div className="font-medium text-slate-900">{nt.titleBn}</div>
                        <div className="text-slate-500 line-clamp-1">{nt.contentBn}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 9. Facilities, Infrastructure, Citizen Charter & SEO Preview */}
              {((extractedData.facilities?.length || 0) > 0 ||
                (extractedData.infrastructure?.buildings?.length || 0) > 0 ||
                (extractedData.infrastructure?.roomAllocations?.length || 0) > 0 ||
                (extractedData.citizenCharter?.length || 0) > 0 ||
                Boolean(extractedData.seo?.metaTitle)) && (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <label className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSections.has('facilities_charter_seo')}
                        onChange={() => toggleSection('facilities_charter_seo')}
                        className="w-3.5 h-3.5 accent-slate-900 rounded"
                      />
                      <span className="font-semibold text-slate-900">
                        ৯. ভৌত অবকাঠামো, ভবন তালিকা, সিটিজেন চার্টার ও এসইও
                      </span>
                    </div>
                  </label>
                  <div className="p-3 bg-white text-[11px] text-slate-600 space-y-1">
                    {(extractedData.facilities?.length || 0) > 0 && (
                      <div>
                        ক্যাম্পাস সুবিধাসমূহ: {toBnDigits(extractedData.facilities!.length)}টি
                      </div>
                    )}
                    {(extractedData.infrastructure?.buildings?.length || 0) > 0 && (
                      <div>
                        ভবন ও কক্ষ বিন্যাস:{' '}
                        {toBnDigits(extractedData.infrastructure!.buildings!.length)}টি ভবন,{' '}
                        {toBnDigits(extractedData.infrastructure?.roomAllocations?.length || 0)}টি কক্ষ ক্যাটাগরি
                      </div>
                    )}
                    {(extractedData.citizenCharter?.length || 0) > 0 && (
                      <div>
                        সিটিজেন চার্টার সেবা: {toBnDigits(extractedData.citizenCharter!.length)}টি সেবা প্রতিশ্রুতি
                      </div>
                    )}
                    {extractedData.seo?.metaTitle && (
                      <div>এসইও টাইটেল: {extractedData.seo.metaTitle}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
          >
            বাতিল করুন
          </button>

          {!extractedData ? (
            <button
              type="button"
              disabled={isExtracting}
              onClick={handleExtractData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold cursor-pointer transition-colors"
            >
              {isExtracting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>ডাটা রিড ও যাচাই হচ্ছে...</span>
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  <span>ডাটা রিড ও প্রিভিউ দেখুন</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled={selectedSections.size === 0}
              onClick={handleApplyExtractedData}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold cursor-pointer transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>১-ক্লিকে ওয়েবসাইটে অটো-এন্ট্রি ও ডিপ্লয় করুন</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
