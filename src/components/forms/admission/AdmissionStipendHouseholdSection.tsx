/**
 * Step 6: HSP-MIS Stipend Account (BB Scheduled Banks / MFS / BEFTN Routing)
 * & 8-Row Socioeconomic Household Survey with Rural/Urban Provenance Presets
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Building2, CheckCircle2, RotateCcw, Smartphone } from 'lucide-react';
import type { AdmissionFormData } from '../../../data/admissionFormSchema';
import { resolveAccountOwnerEnglishName } from '../../../data/admissionFormSchema';
import {
  applyHouseholdPresetSwitch,
  HOUSEHOLD_RULE_TABLE,
  type HouseholdFieldKey,
  type HouseholdPresetContext,
} from '../../../data/admissionHouseholdRules';
import {
  loadBranchesForBank,
  loadMfsProviders,
  loadScheduledBanks,
  searchBranches,
  validateBeftnRoutingNumber,
  type BdBankBranchRecord,
  type BdMfsProvider,
  type BdScheduledBank,
} from '../../../utils/bangladeshBankService';
import {
  DigitIdInput,
  ScriptAwareNameInput,
  validateAccountNumber,
  validateParentNid,
} from '../SharedFormControls';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#005A43] focus:ring-2 focus:ring-[#005A43]/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-900 mb-1';

interface AdmissionStipendHouseholdSectionProps {
  data: AdmissionFormData;
  locale: 'bn' | 'en';
  onUpdate: (patch: Partial<AdmissionFormData>) => void;
}

export const AdmissionStipendHouseholdSection: React.FC<AdmissionStipendHouseholdSectionProps> = ({
  data,
  locale,
  onUpdate,
}) => {
  const isBn = locale === 'bn';
  const [banks, setBanks] = useState<BdScheduledBank[]>([]);
  const [mfsList, setMfsList] = useState<BdMfsProvider[]>([]);
  const [branches, setBranches] = useState<BdBankBranchRecord[]>([]);
  const [branchSearch, setBranchSearch] = useState('');

  useEffect(() => {
    let active = true;
    loadScheduledBanks().then((res) => active && setBanks(res.banks));
    loadMfsProviders().then((res) => active && setMfsList(res.providers));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!data.bankId) {
      setBranches([]);
      return;
    }
    loadBranchesForBank(data.bankId).then((shard) => {
      if (active) setBranches(shard?.branches || []);
    });
    return () => {
      active = false;
    };
  }, [data.bankId]);

  const filteredBranches = useMemo(
    () => searchBranches(branches, branchSearch),
    [branches, branchSearch]
  );

  const routingCheck = validateBeftnRoutingNumber(data.routingNumber);

  const handleRoleChange = (role: AdmissionFormData['accountHolderRole']) => {
    const simulated: AdmissionFormData = { ...data, accountHolderRole: role };
    const suggestedName = resolveAccountOwnerEnglishName(simulated);
    let suggestedNid = data.accountHolderNid;
    if (role === 'mother' && data.motherNid) suggestedNid = data.motherNid;
    else if (role === 'father' && data.fatherNid) suggestedNid = data.fatherNid;
    else if (role === 'guardian' && data.guardianNid) suggestedNid = data.guardianNid;
    else if (role === 'student' && data.birthRegNo) suggestedNid = data.birthRegNo;

    onUpdate({
      accountHolderRole: role,
      accountHolderNameEn: suggestedName || data.accountHolderNameEn,
      accountHolderNid: suggestedNid,
    });
  };

  const handleBankSelect = (bankId: string) => {
    const found = banks.find((b) => b.id === bankId);
    onUpdate({
      bankId,
      bankName: found ? (isBn ? found.nameBn : found.nameEn) : '',
      branchName: '',
      routingNumber: '',
    });
    setBranchSearch('');
  };

  const handlePresetSwitch = (preset: HouseholdPresetContext) => {
    const nextHousehold = applyHouseholdPresetSwitch(
      data.household,
      data.householdUserEdited,
      preset
    );
    onUpdate({
      householdPreset: preset,
      household: nextHousehold,
    });
  };

  const handleHouseholdRowChange = (key: HouseholdFieldKey, value: string) => {
    onUpdate({
      household: { ...data.household, [key]: value },
      householdUserEdited: { ...data.householdUserEdited, [key]: true },
    });
  };

  const resetHouseholdEdits = () => {
    const fresh = applyHouseholdPresetSwitch(
      {
        houseType: '',
        electricity: '',
        toilet: '',
        waterSource: '',
        landHolding: '',
        incomeSource: '',
        monthlyIncome: '',
        householdAssets: '',
      },
      {},
      data.householdPreset
    );
    onUpdate({
      household: fresh,
      householdUserEdited: {},
    });
  };

  return (
    <div className="space-y-6">
      {/* HSP-MIS Stipend Eligibility & Financial Account */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {isBn
                ? 'উপবৃত্তি (HSP-MIS) ও আর্থিক হিসাব তথ্য'
                : 'HSP-MIS Stipend & Financial Account'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'বাংলাদেশ ব্যাংক তালিকাভুক্ত ব্যাংক, এজেন্ট ব্যাংকিং বা মোবাইল ফিন্যান্সিয়াল সার্ভিস (MFS)'
                : 'Bangladesh Bank scheduled bank, agent banking, or MFS account'}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={data.stipendEligible}
              onChange={(e) =>
                onUpdate({
                  stipendEligible: e.target.checked,
                  stipendUserEdited: true,
                })
              }
              className="w-4 h-4 accent-[#005A43]"
            />
            <span>{isBn ? 'উপবৃত্তির জন্য আবেদন করতে ইচ্ছুক' : 'Apply for HSP-MIS Stipend'}</span>
          </label>
        </div>

        {data.stipendEligible && (
          <div className="space-y-4">
            {/* Channel Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'mfs', labelBn: 'মোবাইল ব্যাংকিং (MFS)', labelEn: 'Mobile Banking (MFS)', icon: Smartphone },
                  { id: 'bank', labelBn: 'তফসিলি ব্যাংক হিসাব', labelEn: 'Scheduled Bank', icon: Building2 },
                  { id: 'agent', labelBn: 'এজেন্ট ব্যাংকিং', labelEn: 'Agent Banking', icon: Building2 },
                ] as const
              ).map((ch) => {
                const Icon = ch.icon;
                const active = data.paymentChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onUpdate({ paymentChannel: ch.id })}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors ${
                      active
                        ? 'bg-[#EDF5F2] border-[#005A43] text-[#005A43]'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{isBn ? ch.labelBn : ch.labelEn}</span>
                  </button>
                );
              })}
            </div>

            {/* Account Holder */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="adm-acc-role" className={LABEL_CLASS}>
                  {isBn ? 'হিসাবধারীর সম্পর্ক' : 'Account Holder Role'}
                </label>
                <select
                  id="adm-acc-role"
                  value={data.accountHolderRole}
                  onChange={(e) =>
                    handleRoleChange(e.target.value as AdmissionFormData['accountHolderRole'])
                  }
                  className={INPUT_CLASS}
                >
                  <option value="mother">{isBn ? 'মাতা (অগ্রাধিকার)' : 'Mother (Preferred)'}</option>
                  <option value="father">{isBn ? 'পিতা' : 'Father'}</option>
                  <option value="guardian">{isBn ? 'আইনানুগ অভিভাবক' : 'Legal Guardian'}</option>
                  <option value="student">{isBn ? 'শিক্ষার্থী নিজ' : 'Student Self'}</option>
                </select>
              </div>

              <ScriptAwareNameInput
                id="adm-acc-name"
                label={isBn ? 'হিসাবধারীর নাম (ইংরেজি বড় অক্ষরে)' : 'Account Holder Name (UPPERCASE)'}
                script="en"
                locale={locale}
                uppercaseHint
                value={data.accountHolderNameEn}
                onChange={(val) => onUpdate({ accountHolderNameEn: val })}
                placeholder="e.g. FATEMA BEGUM"
              />

              <DigitIdInput
                id="adm-acc-nid"
                label={isBn ? 'হিসাবধারীর এনআইডি নম্বর' : 'Account Holder NID'}
                locale={locale}
                value={data.accountHolderNid}
                onChange={(val) => onUpdate({ accountHolderNid: val })}
                validator={validateParentNid}
                placeholder="10 / 13 / 17 digits"
              />
            </div>

            {data.paymentChannel === 'mfs' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-mfs" className={LABEL_CLASS}>
                    {isBn ? 'MFS সেবাদাতা প্রতিষ্ঠান' : 'MFS Provider'}
                  </label>
                  <select
                    id="adm-mfs"
                    value={data.mfsProvider}
                    onChange={(e) => onUpdate({ mfsProvider: e.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="">{isBn ? '-- নির্বাচন করুন --' : '-- Select --'}</option>
                    {mfsList.map((m) => (
                      <option key={m.id} value={isBn ? m.nameBn : m.nameEn}>
                        {isBn ? m.nameBn : m.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <DigitIdInput
                  id="adm-mfs-acc"
                  label={isBn ? 'সক্রিয় মোবাইল হিসাব নম্বর (১১ ডিজিট)' : 'Active MFS Account No. (11 digits)'}
                  locale={locale}
                  value={data.accountNumber}
                  onChange={(val) => onUpdate({ accountNumber: val })}
                  validator={validateAccountNumber}
                  placeholder="01XXXXXXXXX"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="adm-bank" className={LABEL_CLASS}>
                      {isBn ? 'তফসিলি ব্যাংক (বাংলাদেশ ব্যাংক তালিকা)' : 'Scheduled Bank'}
                    </label>
                    <select
                      id="adm-bank"
                      value={data.bankId}
                      onChange={(e) => handleBankSelect(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      <option value="">{isBn ? '-- ব্যাংক নির্বাচন করুন --' : '-- Select Bank --'}</option>
                      {banks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {isBn ? b.nameBn : b.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="adm-branch" className={LABEL_CLASS}>
                      {isBn ? 'শাখার নাম' : 'Branch Name'}
                    </label>
                    <input
                      id="adm-branch"
                      type="text"
                      value={data.branchName}
                      onChange={(e) => {
                        onUpdate({ branchName: e.target.value });
                        setBranchSearch(e.target.value);
                      }}
                      placeholder={isBn ? 'শাখার নাম লিখুন বা নিচ থেকে বাছুন' : 'Type or pick branch'}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                {filteredBranches.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {filteredBranches.slice(0, 6).map((br) => (
                      <button
                        key={br.routingNumber}
                        type="button"
                        onClick={() =>
                          onUpdate({
                            branchName: isBn ? br.branchNameBn : br.branchNameEn,
                            routingNumber: br.routingNumber,
                          })
                        }
                        className="px-2.5 py-1 text-[11px] font-medium bg-slate-50 hover:bg-[#EDF5F2] border border-slate-200 hover:border-[#005A43] rounded-md text-slate-800"
                      >
                        {isBn ? br.branchNameBn : br.branchNameEn} ({br.routingNumber})
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="adm-routing" className={LABEL_CLASS}>
                      {isBn ? 'BEFTN রাউটিং নম্বর (৯ ডিজিট)' : 'BEFTN Routing Number (9 digits)'}
                    </label>
                    <input
                      id="adm-routing"
                      type="text"
                      inputMode="numeric"
                      value={data.routingNumber}
                      onChange={(e) => onUpdate({ routingNumber: e.target.value })}
                      placeholder="200191638"
                      className={`${INPUT_CLASS} font-mono tabular-nums ${
                        !routingCheck.valid ? 'border-red-400' : ''
                      }`}
                    />
                    {!routingCheck.valid && (
                      <p role="alert" className="mt-1 text-xs text-red-700 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{isBn ? routingCheck.messageBn : routingCheck.messageEn}</span>
                      </p>
                    )}
                  </div>

                  <DigitIdInput
                    id="adm-bank-acc"
                    label={isBn ? 'ব্যাংক হিসাব নম্বর (১১–১৭ ডিজিট)' : 'Bank Account Number (11–17 digits)'}
                    locale={locale}
                    value={data.accountNumber}
                    onChange={(val) => onUpdate({ accountNumber: val })}
                    validator={validateAccountNumber}
                    placeholder="0001234567890"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 8-Row Socioeconomic Household Survey */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {isBn ? 'পারিবারিক আর্থ-সামাজিক মূল্যায়ন (৮ সারি)' : 'Household Socioeconomic Assessment (8 Rows)'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'গ্রামীণ বা শহুরে প্রিসেট বেছে নিন—নিজের সম্পাদিত ঘরগুলো সুরক্ষিত থাকবে।'
                : 'Switch Rural/Urban defaults safely without overwriting your manual edits.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'rural', bn: 'গ্রামীণ প্রিসেট', en: 'Rural' },
                { id: 'urban', bn: 'শহুরে প্রিসেট', en: 'Urban' },
                { id: 'blank', bn: 'খালি রাখুন', en: 'Blank' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetSwitch(p.id)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border ${
                  data.householdPreset === p.id
                    ? 'bg-[#005A43] text-white border-[#005A43]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {isBn ? p.bn : p.en}
              </button>
            ))}
            {Object.keys(data.householdUserEdited).length > 0 && (
              <button
                type="button"
                onClick={resetHouseholdEdits}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md"
                title={isBn ? 'ম্যানুয়াল পরিবর্তন রিসেট করুন' : 'Reset manual edits'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isBn ? 'রিসেট' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {HOUSEHOLD_RULE_TABLE.map((row) => {
            const edited = Boolean(data.householdUserEdited[row.key]);
            return (
              <div key={row.key} className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor={`hh-${row.key}`} className="text-xs font-semibold text-slate-900">
                    {row.slBn}. {isBn ? row.labelBn : row.labelEn}
                  </label>
                  {edited && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#005A43]">
                      <CheckCircle2 className="w-3 h-3" />
                      {isBn ? 'সম্পাদিত' : 'Edited'}
                    </span>
                  )}
                </div>
                <select
                  id={`hh-${row.key}`}
                  value={data.household[row.key] || ''}
                  onChange={(e) => handleHouseholdRowChange(row.key, e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="">{isBn ? '-- নির্বাচন করুন --' : '-- Select --'}</option>
                  {row.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isBn ? opt.labelBn : opt.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
