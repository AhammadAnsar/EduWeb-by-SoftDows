/**
 * Reusable Accessible Bangladesh Cascading Address Control
 * Shared across AdmissionFormView and UpobrittiFormView.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Loader2, AlertCircle, CheckCircle2, Globe } from 'lucide-react';
import {
  type AddressLocale,
  type BdAddressIndex,
  type BdDistrictShard,
  type GpsAddressCandidate,
  type GpsResolutionOutcome,
  type StructuredAddressValue,
  cascadeDistrictChange,
  cascadeDivisionChange,
  cascadeUpazilaChange,
  findDistrict,
  findDivision,
  findUnitInShard,
  findUpazilaInShard,
  formatPlaceLabel,
  formatPostOfficeValue,
  getDistrictsForDivision,
  getPostOfficesForSelection,
  getUnitsForUpazila,
  loadBdAddressIndex,
  loadDistrictShard,
  mergeGpsCandidateSafely,
  resolveCoordinatesOffline,
  resolveCoordinatesWithNominatim,
} from '../../utils/bangladeshAddressService';
import {
  queryGeolocationPermission,
  requestBrowserCoordinates,
  type PermissionQueryState,
} from '../../utils/bangladeshAddressResolver';

export type AddressControlField =
  | 'division'
  | 'district'
  | 'upazilaThana'
  | 'unionMunicipality'
  | 'postOfficeCode'
  | 'ward'
  | 'villageRoad'
  | 'houseHolding';

export interface BangladeshAddressControlProps {
  idPrefix: string;
  locale: AddressLocale;
  value: StructuredAddressValue;
  onChange: (next: StructuredAddressValue) => void;
  fields?: AddressControlField[];
  enableGps?: boolean;
  gpsPurposeLabel?: string;
  disabled?: boolean;
  compactGrid?: boolean;
}

const DEFAULT_FIELDS: AddressControlField[] = [
  'division',
  'district',
  'upazilaThana',
  'unionMunicipality',
  'postOfficeCode',
  'ward',
  'villageRoad',
  'houseHolding',
];

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#005A43]/25 focus:border-[#005A43] disabled:bg-slate-100 disabled:text-slate-500';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1';

export const BangladeshAddressControl: React.FC<BangladeshAddressControlProps> = ({
  idPrefix,
  locale,
  value,
  onChange,
  fields = DEFAULT_FIELDS,
  enableGps = false,
  gpsPurposeLabel,
  disabled = false,
  compactGrid = false,
}) => {
  const isBn = locale === 'bn';
  const [index, setIndex] = useState<BdAddressIndex | null>(null);
  const [shard, setShard] = useState<BdDistrictShard | null>(null);
  const [shardLoading, setShardLoading] = useState(false);

  const manuallyEditedRef = useRef<Set<string>>(new Set());
  const latestValueRef = useRef<StructuredAddressValue>(value);
  latestValueRef.current = value;

  const shardSeqRef = useRef(0);
  const gpsAutoAttemptedRef = useRef(false);

  const [gpsPermission, setGpsPermission] = useState<PermissionQueryState>('prompt');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsOutcome, setGpsOutcome] = useState<GpsResolutionOutcome | null>(null);
  const [showExternalConsent, setShowExternalConsent] = useState(false);
  const [pendingCoords, setPendingCoords] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);

  useEffect(() => {
    let active = true;
    loadBdAddressIndex()
      .then((idx) => {
        if (active) setIndex(idx);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeDivision = useMemo(() => {
    if (!index) return undefined;
    if (value.divisionId) return index.divisions.find((d) => d.id === value.divisionId);
    return value.division ? findDivision(index, value.division) : undefined;
  }, [index, value.divisionId, value.division]);

  const districtOptions = useMemo(() => {
    if (!index) return [];
    return getDistrictsForDivision(index, activeDivision?.id);
  }, [index, activeDivision?.id]);

  const activeDistrict = useMemo(() => {
    if (!index) return undefined;
    if (value.districtId) return index.districts.find((d) => d.id === value.districtId);
    return value.district ? findDistrict(index, value.district, activeDivision?.id) : undefined;
  }, [index, value.districtId, value.district, activeDivision?.id]);

  useEffect(() => {
    if (!activeDistrict?.id) {
      setShard(null);
      setShardLoading(false);
      return;
    }
    const seq = ++shardSeqRef.current;
    const controller = new AbortController();
    setShardLoading(true);
    loadDistrictShard(activeDistrict.id, { signal: controller.signal })
      .then((loaded) => {
        if (seq !== shardSeqRef.current) return;
        setShard(loaded);
        setShardLoading(false);
      })
      .catch(() => {
        if (seq !== shardSeqRef.current) return;
        setShard(null);
        setShardLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [activeDistrict?.id]);

  const upazilaOptions = useMemo(() => {
    if (!shard || !activeDistrict || shard.districtId !== activeDistrict.id) return [];
    return shard.upazilas;
  }, [shard, activeDistrict]);

  const activeUpazila = useMemo(() => {
    if (!shard || !activeDistrict || shard.districtId !== activeDistrict.id) return undefined;
    if (value.upazilaId) return shard.upazilas.find((u) => u.id === value.upazilaId);
    return value.upazilaThana ? findUpazilaInShard(shard, value.upazilaThana) : undefined;
  }, [shard, activeDistrict, value.upazilaId, value.upazilaThana]);

  const unitOptions = useMemo(() => {
    if (!shard || !activeUpazila) return [];
    return getUnitsForUpazila(shard, activeUpazila.id);
  }, [shard, activeUpazila]);

  const activeUnit = useMemo(() => {
    if (!shard || !activeUpazila) return undefined;
    if (value.unitId) return unitOptions.find((u) => u.id === value.unitId);
    return value.unionMunicipality
      ? findUnitInShard(shard, activeUpazila.id, value.unionMunicipality)
      : undefined;
  }, [shard, activeUpazila, unitOptions, value.unitId, value.unionMunicipality]);

  const postOfficeLookup = useMemo(() => {
    if (!shard || !activeUpazila) {
      return { unitMatched: [], upazilaLevel: [], hasAnyVerified: false };
    }
    return getPostOfficesForSelection(shard, activeUpazila.id, activeUnit?.id);
  }, [shard, activeUpazila, activeUnit?.id]);

  useEffect(() => {
    if (!enableGps || disabled) return;
    let active = true;
    queryGeolocationPermission().then((state) => {
      if (!active) return;
      setGpsPermission(state);
      const isEmpty = !latestValueRef.current.division.trim() && !latestValueRef.current.district.trim();
      if (state === 'granted' && isEmpty && !gpsAutoAttemptedRef.current && index) {
        gpsAutoAttemptedRef.current = true;
        void runGpsDetection(false);
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enableGps, disabled, index]);

  const applyCandidate = (candidate: GpsAddressCandidate, allowReplaceEmptyOnly: boolean) => {
    const current = latestValueRef.current;
    if (allowReplaceEmptyOnly) {
      onChange(mergeGpsCandidateSafely(current, candidate, manuallyEditedRef.current, locale));
    } else {
      onChange({
        ...current,
        division: locale === 'en' ? candidate.divisionEn : candidate.divisionBn,
        divisionId: candidate.divisionId,
        district: locale === 'en' ? candidate.districtEn : candidate.districtBn,
        districtId: candidate.districtId,
        upazilaThana: candidate.upazilaId
          ? locale === 'en'
            ? candidate.upazilaEn || ''
            : candidate.upazilaBn || ''
          : current.districtId === candidate.districtId
            ? current.upazilaThana
            : '',
        upazilaId:
          candidate.upazilaId ??
          (current.districtId === candidate.districtId ? current.upazilaId : undefined),
      });
    }
  };

  const runGpsDetection = async (userInitiated: boolean) => {
    if (!index) return;
    setGpsLoading(true);
    setShowExternalConsent(false);
    const fix = await requestBrowserCoordinates(10000);
    if (!fix.ok || typeof fix.lat !== 'number' || typeof fix.lng !== 'number') {
      setGpsLoading(false);
      setGpsOutcome({
        ok: false,
        origin: 'error',
        candidates: [],
        errorCode: fix.errorCode,
        messageEn: fix.messageEn || 'Location could not be determined.',
        messageBn: fix.messageBn || 'অবস্থান শনাক্ত করা যায়নি।',
      });
      return;
    }

    const offline = resolveCoordinatesOffline(index, fix.lat, fix.lng, fix.accuracyMeters);
    setPendingCoords({ lat: fix.lat, lng: fix.lng, accuracy: fix.accuracyMeters });
    setGpsOutcome(offline);
    setGpsLoading(false);

    if (offline.ok && offline.primary && !offline.uncertainBoundary) {
      applyCandidate(offline.primary, true);
    } else if (userInitiated && offline.ok && offline.primary && offline.candidates.length === 1) {
      applyCandidate(offline.primary, true);
    }
  };

  const runConsentedExternalLookup = async () => {
    if (!index || !pendingCoords) return;
    setGpsLoading(true);
    setShowExternalConsent(false);
    const res = await resolveCoordinatesWithNominatim(
      index,
      pendingCoords.lat,
      pendingCoords.lng,
      { accuracyMeters: pendingCoords.accuracy }
    );
    setPendingCoords(null);
    setGpsOutcome(res);
    setGpsLoading(false);
    if (res.ok && res.primary && !res.uncertainBoundary) {
      applyCandidate(res.primary, true);
    }
  };

  const hasField = (f: AddressControlField) => fields.includes(f);

  const handleDivisionChange = (raw: string) => {
    manuallyEditedRef.current.add('division');
    if (!index) {
      onChange({ ...value, division: raw, divisionId: undefined });
      return;
    }
    onChange(cascadeDivisionChange(index, value, raw, locale));
  };

  const handleDistrictChange = (raw: string) => {
    manuallyEditedRef.current.add('district');
    if (!index) {
      onChange({ ...value, district: raw, districtId: undefined });
      return;
    }
    onChange(cascadeDistrictChange(index, value, raw, locale, shard));
  };

  const handleUpazilaChange = (raw: string) => {
    manuallyEditedRef.current.add('upazilaThana');
    onChange(cascadeUpazilaChange(shard, value, raw, locale));
  };

  const handleUnitChange = (raw: string) => {
    manuallyEditedRef.current.add('unionMunicipality');
    const matched = shard && activeUpazila ? findUnitInShard(shard, activeUpazila.id, raw) : undefined;
    onChange({
      ...value,
      unionMunicipality: matched ? formatPlaceLabel(matched, locale) : raw,
      unitId: matched?.id,
    });
  };

  const handlePostOfficeChange = (raw: string) => {
    manuallyEditedRef.current.add('postOfficeCode');
    const allPos = [...postOfficeLookup.unitMatched, ...postOfficeLookup.upazilaLevel];
    const matched = allPos.find(
      (po) => formatPostOfficeValue(po, locale) === raw || po.id === raw
    );
    onChange({
      ...value,
      postOfficeCode: matched ? formatPostOfficeValue(matched, locale) : raw,
      postOfficeId: matched?.id,
    });
  };

  const unitLabel =
    activeUpazila?.areaType === 'metro_thana'
      ? isBn
        ? 'সিটি কর্পোরেশন / ওয়ার্ড'
        : 'City Corporation / Ward'
      : isBn
        ? 'ইউনিয়ন / পৌরসভা'
        : 'Union / Pourashava';

  return (
    <div className="space-y-3">
      {enableGps && !disabled && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                {gpsPurposeLabel || (isBn ? 'সক্রিয় ঠিকানা' : 'Active Address')}
              </span>
              {' — '}
              {isBn
                ? 'ঐচ্ছিক অবস্থান সহায়তা (ম্যানুয়াল এন্ট্রি সর্বদা চালু)'
                : 'Optional location helper (manual entry always available)'}
            </div>
            <button
              type="button"
              onClick={() => void runGpsDetection(true)}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#005A43]/30 bg-white text-xs font-semibold text-[#005A43] hover:bg-[#EDF5F2] disabled:opacity-60"
            >
              {gpsLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MapPin className="w-3.5 h-3.5" />
              )}
              <span>
                {gpsLoading
                  ? isBn
                    ? 'অবস্থান খোঁজা হচ্ছে...'
                    : 'Detecting...'
                  : isBn
                    ? 'অবস্থান শনাক্ত করুন'
                    : 'Detect Location'}
              </span>
            </button>
          </div>

          {gpsPermission === 'denied' && !gpsOutcome && (
            <p className="text-[11px] text-amber-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isBn
                  ? 'ব্রাউজারে লোকেশন অনুমতি বন্ধ আছে। নিচে থেকে নিজে ঠিকানা বেছে নিন বা লিখুন।'
                  : 'Browser location permission is blocked. Select or type manually below.'}
              </span>
            </p>
          )}

          {gpsOutcome && (
            <div
              className={`rounded-md px-3 py-2 text-xs space-y-2 ${
                gpsOutcome.ok
                  ? 'bg-[#EDF5F2] border border-[#C7DFD7] text-slate-900'
                  : 'bg-amber-50 border border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-start gap-1.5">
                {gpsOutcome.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#005A43]" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                )}
                <span>{isBn ? gpsOutcome.messageBn : gpsOutcome.messageEn}</span>
              </div>

              {gpsOutcome.ok && gpsOutcome.candidates.length > 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {gpsOutcome.candidates.map((cand) => (
                    <button
                      key={cand.districtId}
                      type="button"
                      onClick={() => applyCandidate(cand, false)}
                      className="px-2.5 py-1 rounded-md border border-[#C7DFD7] bg-white text-xs font-medium text-slate-900 hover:bg-[#EDF5F2]"
                    >
                      {isBn
                        ? `${cand.districtBn}, ${cand.divisionBn}`
                        : `${cand.districtEn}, ${cand.divisionEn}`}
                      {typeof cand.distanceKm === 'number' ? ` (~${cand.distanceKm} km)` : ''}
                    </button>
                  ))}
                </div>
              )}

              {gpsOutcome.origin === 'offline-centroid' && pendingCoords && !showExternalConsent && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowExternalConsent(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#005A43] underline underline-offset-2"
                  >
                    <Globe className="w-3 h-3" />
                    <span>
                      {isBn
                        ? 'অনলাইন ম্যাপ লুকআপ ব্যবহার করুন (অনুমতি সাপেক্ষে)'
                        : 'Refine area via online map lookup (consent required)'}
                    </span>
                  </button>
                </div>
              )}

              {showExternalConsent && pendingCoords && (
                <div className="rounded border border-slate-300 bg-white p-2.5 text-[11px] text-slate-700 space-y-2">
                  <p>
                    {isBn
                      ? 'এতে কেবল আপনার বর্তমান অবস্থানের অক্ষাংশ/দ্রাঘিমাংশ OpenStreetMap Nominatim-এ পাঠানো হবে। শিক্ষার্থীর কোনো ব্যক্তিগত তথ্য পাঠানো হয় না।'
                      : 'Only approximate coordinates are sent to OpenStreetMap Nominatim. No student details are transmitted or stored.'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void runConsentedExternalLookup()}
                      className="px-2.5 py-1 rounded bg-[#005A43] text-white font-semibold"
                    >
                      {isBn ? 'সম্মতি দিচ্ছি' : 'Confirm Lookup'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowExternalConsent(false);
                        setPendingCoords(null);
                      }}
                      className="px-2.5 py-1 rounded border border-slate-300 text-slate-700"
                    >
                      {isBn ? 'বাতিল' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div
        className={`grid grid-cols-1 ${
          compactGrid ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'
        } gap-3`}
      >
        {hasField('division') && (
          <div>
            <label htmlFor={`${idPrefix}-division`} className={LABEL_CLASS}>
              {isBn ? 'বিভাগ' : 'Division'}
            </label>
            <input
              id={`${idPrefix}-division`}
              list={`${idPrefix}-division-list`}
              type="text"
              value={value.division}
              disabled={disabled}
              onChange={(e) => handleDivisionChange(e.target.value)}
              placeholder={isBn ? 'বিভাগ নির্বাচন বা খুঁজুন' : 'Select or search division'}
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-division-list`}>
              {(index?.divisions || []).map((div) => (
                <option
                  key={div.id}
                  value={formatPlaceLabel(div, locale)}
                  label={`${div.nameBn} — ${div.nameEn}`}
                />
              ))}
            </datalist>
          </div>
        )}

        {hasField('district') && (
          <div>
            <label htmlFor={`${idPrefix}-district`} className={LABEL_CLASS}>
              {isBn ? 'জেলা' : 'District'}
            </label>
            <input
              id={`${idPrefix}-district`}
              list={`${idPrefix}-district-list`}
              type="text"
              value={value.district}
              disabled={disabled}
              onChange={(e) => handleDistrictChange(e.target.value)}
              placeholder={
                activeDivision
                  ? isBn
                    ? `${activeDivision.nameBn} বিভাগের জেলা`
                    : `District in ${activeDivision.nameEn}`
                  : isBn
                    ? 'জেলা নির্বাচন বা খুঁজুন'
                    : 'Select or search district'
              }
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-district-list`}>
              {districtOptions.map((dist) => (
                <option
                  key={dist.id}
                  value={formatPlaceLabel(dist, locale)}
                  label={`${dist.nameBn} — ${dist.nameEn}`}
                />
              ))}
            </datalist>
          </div>
        )}

        {hasField('upazilaThana') && (
          <div>
            <label htmlFor={`${idPrefix}-upazila`} className={LABEL_CLASS}>
              {isBn ? 'উপজেলা / থানা' : 'Upazila / Thana'}
              {shardLoading && (
                <span className="ml-1.5 text-[10px] font-normal text-slate-500">
                  {isBn ? '(লোড হচ্ছে...)' : '(loading...)'}
                </span>
              )}
            </label>
            <input
              id={`${idPrefix}-upazila`}
              list={`${idPrefix}-upazila-list`}
              type="text"
              value={value.upazilaThana}
              disabled={disabled}
              onChange={(e) => handleUpazilaChange(e.target.value)}
              placeholder={isBn ? 'উপজেলা / থানা লিখুন' : 'Select or type upazila'}
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-upazila-list`}>
              {upazilaOptions.map((upz) => (
                <option
                  key={upz.id}
                  value={formatPlaceLabel(upz, locale)}
                  label={`${upz.nameBn} — ${upz.nameEn}`}
                />
              ))}
            </datalist>
          </div>
        )}

        {hasField('unionMunicipality') && (
          <div>
            <label htmlFor={`${idPrefix}-union`} className={LABEL_CLASS}>
              {unitLabel}
            </label>
            <input
              id={`${idPrefix}-union`}
              list={`${idPrefix}-union-list`}
              type="text"
              value={value.unionMunicipality}
              disabled={disabled}
              onChange={(e) => handleUnitChange(e.target.value)}
              placeholder={isBn ? 'ইউনিয়ন / পৌরসভার নাম' : 'Union or municipality'}
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-union-list`}>
              {unitOptions.map((unit) => (
                <option
                  key={unit.id}
                  value={formatPlaceLabel(unit, locale)}
                  label={`${unit.nameBn} — ${unit.nameEn}`}
                />
              ))}
            </datalist>
          </div>
        )}

        {hasField('postOfficeCode') && (
          <div>
            <label htmlFor={`${idPrefix}-postoffice`} className={LABEL_CLASS}>
              {isBn ? 'ডাকঘর ও পোস্ট কোড' : 'Post Office & Postcode'}
            </label>
            <input
              id={`${idPrefix}-postoffice`}
              list={`${idPrefix}-postoffice-list`}
              type="text"
              value={value.postOfficeCode}
              disabled={disabled}
              onChange={(e) => handlePostOfficeChange(e.target.value)}
              placeholder={isBn ? 'যেমন: গুণবতী (৩৫৮৩)' : 'e.g. Gunabati (3583)'}
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-postoffice-list`}>
              {postOfficeLookup.unitMatched.map((po) => (
                <option
                  key={po.id}
                  value={formatPostOfficeValue(po, locale)}
                  label={`${po.nameBn} (${po.postcode})`}
                />
              ))}
              {postOfficeLookup.upazilaLevel.map((po) => (
                <option
                  key={po.id}
                  value={formatPostOfficeValue(po, locale)}
                  label={`${po.nameBn} (${po.postcode})`}
                />
              ))}
            </datalist>
          </div>
        )}

        {hasField('ward') && (
          <div>
            <label htmlFor={`${idPrefix}-ward`} className={LABEL_CLASS}>
              {isBn ? 'ওয়ার্ড নম্বর' : 'Ward No.'}
            </label>
            <input
              id={`${idPrefix}-ward`}
              type="text"
              value={value.ward}
              disabled={disabled}
              onChange={(e) => {
                manuallyEditedRef.current.add('ward');
                onChange({ ...value, ward: e.target.value });
              }}
              placeholder={isBn ? 'যেমন: ০৯' : 'e.g. 09'}
              className={INPUT_CLASS}
            />
          </div>
        )}

        {hasField('villageRoad') && (
          <div>
            <label htmlFor={`${idPrefix}-village`} className={LABEL_CLASS}>
              {isBn ? 'গ্রাম / মহল্লা / রাস্তা' : 'Village / Area / Road'}
            </label>
            <input
              id={`${idPrefix}-village`}
              type="text"
              value={value.villageRoad}
              disabled={disabled}
              onChange={(e) => {
                manuallyEditedRef.current.add('villageRoad');
                onChange({ ...value, villageRoad: e.target.value });
              }}
              placeholder={isBn ? 'গ্রাম বা রাস্তার নাম' : 'Village or road name'}
              className={INPUT_CLASS}
            />
          </div>
        )}

        {hasField('houseHolding') && (
          <div>
            <label htmlFor={`${idPrefix}-house`} className={LABEL_CLASS}>
              {isBn ? 'বাসা / বাড়ি / হোল্ডিং নং' : 'House / Holding No.'}
            </label>
            <input
              id={`${idPrefix}-house`}
              type="text"
              value={value.houseHolding}
              disabled={disabled}
              onChange={(e) => {
                manuallyEditedRef.current.add('houseHolding');
                onChange({ ...value, houseHolding: e.target.value });
              }}
              placeholder={isBn ? 'বাড়ির নাম বা হোল্ডিং নং' : 'House or holding no.'}
              className={INPUT_CLASS}
            />
          </div>
        )}
      </div>
    </div>
  );
};
