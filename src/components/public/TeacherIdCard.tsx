import React, { useEffect, useState } from 'react';
import { StaffMember, IdCardCustomizerConfig, SchoolProfile } from '../../types/school';
import { useSchool } from '../../context/SchoolContext';
import { buildIdCardQrPayload, generateQrDataUrl } from '../../utils/qrCodeHelper';
import { projectPublicStaffMember } from '../../utils/publicProjection';
import { formatSchoolAddress, formatShortLocation } from '../../utils/schoolCalculators';
import {
  resolveCardWebsiteDisplay,
  resolveEffectiveIdCardConfig,
} from '../../utils/idCardPdfGenerator';

interface TeacherIdCardProps {
  staff: StaffMember;
  side?: 'front' | 'back';
  scale?: number;
  customConfig?: Partial<IdCardCustomizerConfig>;
  profile?: SchoolProfile;
  idCardConfig?: Partial<IdCardCustomizerConfig>;
  onViewDetails?: (staff: StaffMember) => void;
  onPrintCard?: (staff: StaffMember) => void;
  language?: 'bn' | 'en';
}

/**
 * Official Vertical CR80 Teacher & Staff Identity Card (54mm x 85.6mm ratio -> 252px x 400px)
 *
 * Exact Institutional Specification:
 * - Front Side: পিডিএস আইডি (pdsId), যোগদানের তারিখ (joiningDate), bottom bar = Website address (no ID/SL repetition)
 * - Back Side: ইনডেক্স নম্বর (indexNo), এমপিও তারিখ (mpoDate ONLY), crisp scannable profile URL QR code
 */
export const TeacherIdCard: React.FC<TeacherIdCardProps> = ({
  staff: rawStaff,
  side = 'front',
  scale = 1,
  customConfig,
  idCardConfig,
}) => {
  const { data } = useSchool();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const staff = projectPublicStaffMember(rawStaff);
  const cfg = resolveEffectiveIdCardConfig(data, {
    ...(idCardConfig || {}),
    ...(customConfig || {}),
  });

  const fontScale = (cfg.fontSizeScale || 105) / 100;
  const isTeaching = staff.type === 'teaching';
  const primaryColor = cfg.primaryColor || '#006A4E';
  const accentColor = cfg.accentColor || '#F59E0B';

  const pdsDisplay =
    staff.publishPdsPublicly && staff.pdsId ? staff.pdsId : 'সংরক্ষিত';
  const indexDisplay =
    staff.publishPdsPublicly && (staff.indexNo || staff.pdsId)
      ? staff.indexNo || staff.pdsId || 'প্রযোজ্য নয়'
      : 'সংরক্ষিত';
  const joiningDateDisplay = staff.joiningDate || 'সংরক্ষিত';
  const mpoDateDisplay = staff.mpoDate || 'প্রযোজ্য নয়';

  const appointingAuthority =
    staff.appointingAuthority ||
    (staff.status?.includes('MPO') ? 'মাউশি / এনটিআরসিএ' : 'পরিচালনা পর্ষদ');
  const headmasterMobile =
    cfg.emergencyContactPhone ||
    data.profile.mobile ||
    data.profile.phone ||
    '';
  const contactMobile =
    staff.publishContactPublicly && staff.mobile
      ? staff.mobile
      : headmasterMobile || 'দপ্তরে সংরক্ষিত';

  const fullAddress = formatSchoolAddress(data.profile, 'bn');
  const shortLoc = formatShortLocation(data.profile);
  const websiteDisplay = resolveCardWebsiteDisplay(
    data.profile,
    cfg,
    data.hostingConfig,
    data.seo
  );

  useEffect(() => {
    let mounted = true;
    const payload = buildIdCardQrPayload(rawStaff, data.profile, {
      qrMode: cfg.qrMode || 'profile-url',
      seo: data.seo,
      hostingDomain: data.hostingConfig?.siteDomain,
    });
    generateQrDataUrl(payload, {
      darkColor: '#0f172a',
      lightColor: '#ffffff',
      margin: 1,
      width: 240,
    }).then((url) => {
      if (mounted) setQrDataUrl(url);
    });
    return () => {
      mounted = false;
    };
  }, [rawStaff, data.profile, data.seo, data.hostingConfig?.siteDomain, cfg.qrMode]);

  if (side === 'back') {
    return (
      <div
        className="relative bg-white rounded-2xl overflow-hidden shadow-md border border-slate-300 select-none flex flex-col justify-between text-slate-900 print:shadow-none"
        style={{
          width: `${252 * scale}px`,
          height: `${400 * scale}px`,
          fontSize: `${12 * scale * fontScale}px`,
        }}
      >
        {/* Subtle Security Watermark Background */}
        {cfg.showWatermark && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.045]">
            {data.profile.logoUrl && (
              <img
                src={data.profile.logoUrl}
                alt=""
                className="w-44 h-44 object-contain grayscale"
              />
            )}
          </div>
        )}

        {/* Top Official Verification Strip */}
        <div>
          <div
            className="text-white px-3 py-2 text-center"
            style={{
              backgroundColor: primaryColor,
              borderBottom: `2.5px solid ${accentColor}`,
            }}
          >
            <p className="text-[10.5px] font-extrabold tracking-wide leading-tight" style={{ color: '#FDE68A' }}>
              দাপ্তরিক পরিচয় ও ভেরিফিকেশন তথ্য
            </p>
            <p className="text-[9px] text-emerald-100 font-medium truncate">
              {data.profile.nameBn}
              {data.profile.eiin ? ` · EIIN: ${data.profile.eiin}` : ''}
            </p>
          </div>

          {/* Service Info Table on Back */}
          <div className="px-3.5 pt-2.5 space-y-1 text-[10px]">
            <div className="flex justify-between gap-2 border-b border-slate-200/80 pb-1">
              <span className="text-slate-500 font-semibold shrink-0">নিয়োগকারী কর্তৃপক্ষ:</span>
              <span className="font-bold text-slate-800 text-right truncate">{appointingAuthority}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-200/80 pb-1">
              <span className="text-slate-500 font-semibold shrink-0">শিক্ষাগত যোগ্যতা:</span>
              <span className="font-bold text-slate-800 text-right truncate max-w-[125px]">
                {staff.qualificationBn || 'সংরক্ষিত'}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-200/80 pb-1">
              <span className="text-slate-500 font-semibold shrink-0">ইনডেক্স নম্বর:</span>
              <span className="font-bold text-slate-900 font-mono tabular-nums">{indexDisplay}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-slate-200/80 pb-1">
              <span className="text-slate-500 font-semibold shrink-0">এমপিও তারিখ:</span>
              <span className="font-bold text-slate-900 tabular-nums">{mpoDateDisplay}</span>
            </div>
            {headmasterMobile && (
              <div className="flex justify-between gap-2 border-b border-slate-200/80 pb-1">
                <span className="text-slate-500 font-semibold shrink-0">জরুরি যোগাযোগ:</span>
                <span className="font-extrabold tabular-nums" style={{ color: primaryColor }}>
                  {headmasterMobile}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Center High-Clarity Scannable Profile QR Box */}
        <div className="px-3 my-1 flex items-center gap-2.5 bg-slate-50 border-y border-slate-200 py-2">
          <div className="w-[74px] h-[74px] rounded-lg bg-white border border-slate-300 p-1 shrink-0 flex items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Profile Verification QR"
                className="w-full h-full object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            ) : (
              <span className="text-[8px] text-slate-400 text-center">QR...</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold leading-tight" style={{ color: primaryColor }}>
              {cfg.qrMode === 'compact-contact'
                ? 'ডিজিটাল কন্টাক্ট QR'
                : 'অনলাইন প্রোফাইল ও যাচাই QR'}
            </p>
            <p className="text-[8.5px] text-slate-600 leading-snug mt-0.5">
              {cfg.qrMode === 'compact-contact'
                ? 'স্ক্যান করে শিক্ষকের পরিচয় ও অফিশিয়াল যোগাযোগ নম্বর দেখুন।'
                : 'ক্যামেরা দিয়ে স্ক্যান করলে সরাসরি ওয়েবসাইটে শিক্ষকের প্রোফাইল ওপেন হবে।'}
            </p>
          </div>
        </div>

        {/* Return Instruction & Official Address */}
        <div className="px-3.5 text-center space-y-1">
          <p className="text-[8px] text-slate-600 leading-snug bg-amber-50/80 border border-amber-200/70 rounded-lg p-1.5">
            {cfg.cardReturnInstructionBn}
          </p>
          <div className="text-[8.5px] leading-tight text-slate-700 font-semibold">
            <p className="font-extrabold truncate" style={{ color: primaryColor }}>
              {data.profile.nameBn}
            </p>
            {fullAddress && <p className="truncate">{fullAddress}</p>}
            <p className="text-[8px] text-slate-500 truncate">
              {[
                data.profile.email ? `ই-মেইল: ${data.profile.email}` : '',
                headmasterMobile ? `হেল্পলাইন: ${headmasterMobile}` : '',
              ]
                .filter(Boolean)
                .join(' | ')}
            </p>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="bg-slate-900 text-white px-3 py-1.5 flex items-center justify-between text-[8.5px]">
          <span className="text-amber-300 font-bold truncate">
            {data.profile.schoolCode ? `বিদ্যালয় কোড: ${data.profile.schoolCode}` : data.profile.nameBn}
          </span>
          {data.profile.estDate && <span className="shrink-0">স্থাপিত: {data.profile.estDate}</span>}
        </div>
      </div>
    );
  }

  // FRONT SIDE (Default)
  return (
    <div
      className="relative bg-white rounded-2xl overflow-hidden shadow-md border border-slate-300 select-none flex flex-col justify-between text-slate-900 print:shadow-none"
      style={{
        width: `${252 * scale}px`,
        height: `${400 * scale}px`,
        fontSize: `${12 * scale * fontScale}px`,
      }}
    >
      {/* Subtle Watermark */}
      {cfg.showWatermark && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.045]">
          {data.profile.logoUrl && (
            <img
              src={data.profile.logoUrl}
              alt=""
              className="w-44 h-44 object-contain grayscale"
            />
          )}
        </div>
      )}

      {/* 1. Institutional Header */}
      <div
        className="relative text-white pt-2.5 pb-3 px-2.5"
        style={{
          backgroundColor: primaryColor,
          borderBottom: `3px solid ${accentColor}`,
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="rounded-full bg-white p-0.5 shadow-sm shrink-0 flex items-center justify-center overflow-hidden border border-amber-300"
            style={{
              width: `${cfg.logoSizePx * scale}px`,
              height: `${cfg.logoSizePx * scale}px`,
            }}
          >
            {data.profile.logoUrl ? (
              <img
                src={data.profile.logoUrl}
                alt="Logo"
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xs font-black" style={{ color: primaryColor }}>
                Logo
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <h4 className="text-[12.5px] font-black leading-tight text-white truncate">
              {data.profile.nameBn}
            </h4>
            <p className="text-[8.5px] text-amber-200 font-semibold leading-tight truncate">
              {[shortLoc, data.profile.eiin ? `EIIN: ${data.profile.eiin}` : '']
                .filter(Boolean)
                .join(' · ')}
            </p>
            <div
              className="mt-1 inline-block px-2 py-0.5 rounded text-slate-950 text-[8.5px] font-extrabold uppercase tracking-wider"
              style={{ backgroundColor: accentColor }}
            >
              {isTeaching ? 'শিক্ষক পরিচয়পত্র' : 'কর্মচারী পরিচয়পত্র'}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Portrait & Primary Identity */}
      <div className="relative z-10 px-3 pt-2 flex flex-col items-center text-center">
        <div
          className="rounded-xl overflow-hidden border-2 shadow-sm bg-slate-100 flex items-center justify-center shrink-0"
          style={{
            width: `${cfg.photoWidthPx * scale}px`,
            height: `${cfg.photoHeightPx * scale}px`,
            borderColor: primaryColor,
          }}
        >
          {staff.photoUrl ? (
            <img
              src={staff.photoUrl}
              alt={staff.nameBn}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div
              className="w-full h-full bg-slate-50 flex flex-col items-center justify-center"
              style={{ color: primaryColor }}
            >
              <span className="text-3xl font-black">
                {(staff.nameBn || staff.nameEn || 'T').charAt(0)}
              </span>
              <span className="text-[8px] font-semibold mt-0.5">ছবি</span>
            </div>
          )}
        </div>

        {/* Name & Designation */}
        <h3 className="mt-1.5 text-[13.5px] font-black text-slate-950 leading-tight line-clamp-1">
          {staff.nameBn}
        </h3>
        <p className="text-[10.5px] font-extrabold leading-tight line-clamp-1" style={{ color: primaryColor }}>
          {staff.designationBn}
          {staff.subjectBn && staff.subjectBn !== 'প্রযোজ্য নয়' ? ` (${staff.subjectBn})` : ''}
        </p>
      </div>

      {/* 3. Mandatory Fields Grid */}
      <div className="relative z-10 px-3.5 py-1.5">
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 space-y-0.5 text-[9.5px]">
          <div className="flex justify-between items-center gap-2">
            <span className="text-slate-500 font-semibold shrink-0">পিডিএস আইডি:</span>
            <span className="font-extrabold text-slate-900 font-mono tabular-nums truncate">
              {pdsDisplay}
            </span>
          </div>
          <div className="flex justify-between items-center gap-2">
            <span className="text-slate-500 font-semibold shrink-0">যোগদানের তারিখ:</span>
            <span className="font-bold text-slate-800 tabular-nums truncate">
              {joiningDateDisplay}
            </span>
          </div>
          <div className="flex justify-between items-center gap-2">
            <span className="text-slate-500 font-semibold shrink-0">পদের ধরন:</span>
            <span className="font-bold text-slate-800 truncate">{staff.status || 'নিয়মিত'}</span>
          </div>
          <div className="flex justify-between items-center gap-2">
            <span className="text-slate-500 font-semibold shrink-0">যোগাযোগ:</span>
            <span className="font-extrabold tabular-nums truncate" style={{ color: primaryColor }}>
              {contactMobile}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Signatures Row (Cardholder + Head of Institution) */}
      <div className="relative z-10 px-3.5 pb-1.5 pt-0.5 flex items-end justify-between gap-2 text-[8.5px]">
        {cfg.showCardHolderSignature ? (
          <div className="text-center">
            <div className="h-5 flex items-end justify-center">
              <span className="text-[8px] italic text-slate-500 font-serif">
                {staff.nameBn.split(' ').slice(-1)[0]}
              </span>
            </div>
            <div className="border-t border-slate-400 pt-0.5 px-1 font-bold text-slate-700">
              কার্ডধারীর স্বাক্ষর
            </div>
          </div>
        ) : (
          <div />
        )}

        <div className="text-center">
          <div className="h-5 flex items-end justify-center">
            <span className="text-[8.5px] font-extrabold italic" style={{ color: primaryColor }}>
              {(data.profile.headNameBn || '').split(' ').slice(0, 2).join(' ')}
            </span>
          </div>
          <div className="border-t border-slate-800 pt-0.5 px-1.5 font-extrabold text-slate-900">
            {cfg.issuingAuthorityTitleBn || data.profile.headDesignationBn || 'প্রধান শিক্ষক'}
          </div>
        </div>
      </div>

      {/* 5. Bottom Website Address Bar (Replaces repetitive ID & Serial) */}
      <div
        className="text-white px-3 py-1.5 flex items-center justify-center text-[8.5px] font-bold tracking-wide"
        style={{
          backgroundColor: primaryColor,
          borderTop: `1.5px solid ${accentColor}`,
        }}
      >
        <span className="truncate font-mono">{websiteDisplay}</span>
      </div>
    </div>
  );
};
