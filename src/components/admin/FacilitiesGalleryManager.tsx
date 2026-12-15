import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { defaultSchoolData } from '../../data/defaultSchoolData';
import {
  GalleryItem,
  BuildingRecord,
  RoomAllocationItem,
  CoCurricularItem
} from '../../types/school';
import {
  Plus,
  Trash2,
  X,
  Building2,
  Droplets,
  Award,
  Image as ImageIcon,
  Info
} from 'lucide-react';
import { ImageUploader } from './ImageUploader';

type SubTabId = 'facilities' | 'buildings_rooms' | 'wash_ict' | 'cocurricular_gallery';

export const FacilitiesGalleryManager: React.FC = () => {
  const {
    data,
    addFacility,
    updateFacility,
    deleteFacility,
    addGalleryItem,
    deleteGalleryItem,
    updateInfrastructureConfig
  } = useSchool();

  const [activeSubTab, setActiveSubTab] = useState<SubTabId>('facilities');

  const infra = data.infrastructureConfig || defaultSchoolData.infrastructureConfig!;
  const buildings = infra.buildings || [];
  const roomAllocations = infra.roomAllocations || [];
  const washAndUtility =
    infra.washAndUtility || defaultSchoolData.infrastructureConfig!.washAndUtility;
  const coCurricularItems = infra.coCurricularItems || [];

  // 1. Facility Form state
  const [isAddingFacility, setIsAddingFacility] = useState(false);
  const [facForm, setFacForm] = useState({
    titleBn: '',
    titleEn: '',
    descriptionBn: '',
    descriptionEn: '',
    iconName: 'Building2',
    countBadge: '',
    imageUrl: ''
  });

  // 2. Building Form state
  const [isAddingBuilding, setIsAddingBuilding] = useState(false);
  const [buildingForm, setBuildingForm] = useState<Omit<BuildingRecord, 'id'>>({
    nameBn: '',
    typeBn: 'পাকা (RCC)',
    foundationBn: '৩ তলা ভিত',
    floorsBn: '১ তলা',
    roomsCountBn: '০৬টি কক্ষ',
    agencyBn: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)',
    conditionBn: 'উত্তম ও সচল',
    imageUrl: ''
  });

  // 3. Room Allocation Form state
  const [isAddingRoom, setIsAddingRoom] = useState(false);
  const [roomForm, setRoomForm] = useState<Omit<RoomAllocationItem, 'id'>>({
    roomTypeBn: '',
    countBn: '০১টি কক্ষ',
    usageBn: '',
    capacityOrNoteBn: ''
  });

  // 4. Co-Curricular Form state
  const [isAddingCoCurricular, setIsAddingCoCurricular] = useState(false);
  const [coForm, setCoForm] = useState({
    titleBn: '',
    titleEn: '',
    badgeBn: '',
    descriptionBn: '',
    highlightsText: '',
    iconName: 'Sparkles' as CoCurricularItem['iconName'],
    imageUrl: ''
  });

  // 5. Gallery Form state
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [photoForm, setPhotoForm] = useState({
    titleBn: '',
    titleEn: '',
    category: 'campus' as GalleryItem['category'],
    imageUrl: '',
    captionBn: ''
  });

  // Handlers for Facilities
  const handleFacilitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!facForm.titleBn) return;
    addFacility({
      ...facForm,
      imageUrl: facForm.imageUrl || data.profile.heroBannerUrl
    });
    setFacForm({
      titleBn: '',
      titleEn: '',
      descriptionBn: '',
      descriptionEn: '',
      iconName: 'Building2',
      countBadge: '',
      imageUrl: ''
    });
    setIsAddingFacility(false);
  };

  // Handlers for Buildings
  const handleAddBuilding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildingForm.nameBn) return;
    const newB: BuildingRecord = {
      ...buildingForm,
      imageUrl: buildingForm.imageUrl || data.profile.heroBannerUrl,
      id: 'b-' + Date.now()
    };
    updateInfrastructureConfig({
      buildings: [...buildings, newB]
    });
    setBuildingForm({
      nameBn: '',
      typeBn: 'পাকা (RCC)',
      foundationBn: '৩ তলা ভিত',
      floorsBn: '১ তলা',
      roomsCountBn: '০৬টি কক্ষ',
      agencyBn: 'শিক্ষা প্রকৌশল অধিদপ্তর (EED)',
      conditionBn: 'উত্তম ও সচল',
      imageUrl: ''
    });
    setIsAddingBuilding(false);
  };

  const handleUpdateBuilding = (id: string, patch: Partial<BuildingRecord>) => {
    updateInfrastructureConfig({
      buildings: buildings.map((b) => (b.id === id ? { ...b, ...patch } : b))
    });
  };

  const handleDeleteBuilding = (id: string) => {
    updateInfrastructureConfig({
      buildings: buildings.filter((b) => b.id !== id)
    });
  };

  // Handlers for Room Allocations
  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomForm.roomTypeBn) return;
    const newR: RoomAllocationItem = {
      ...roomForm,
      id: 'r-' + Date.now()
    };
    updateInfrastructureConfig({
      roomAllocations: [...roomAllocations, newR]
    });
    setRoomForm({
      roomTypeBn: '',
      countBn: '০১টি কক্ষ',
      usageBn: '',
      capacityOrNoteBn: ''
    });
    setIsAddingRoom(false);
  };

  const handleUpdateRoom = (id: string, patch: Partial<RoomAllocationItem>) => {
    updateInfrastructureConfig({
      roomAllocations: roomAllocations.map((r) => (r.id === id ? { ...r, ...patch } : r))
    });
  };

  const handleDeleteRoom = (id: string) => {
    updateInfrastructureConfig({
      roomAllocations: roomAllocations.filter((r) => r.id !== id)
    });
  };

  // Handlers for WASH & Utility
  const handleWashChange = (field: keyof typeof washAndUtility, value: string) => {
    updateInfrastructureConfig({
      washAndUtility: {
        ...washAndUtility,
        [field]: value
      }
    });
  };

  // Handlers for Co-Curricular
  const handleAddCoCurricular = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coForm.titleBn) return;
    const highlightsBn = coForm.highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const newCo: CoCurricularItem = {
      id: 'cc-' + Date.now(),
      titleBn: coForm.titleBn,
      titleEn: coForm.titleEn || coForm.titleBn,
      badgeBn: coForm.badgeBn || 'সক্রিয় কার্যক্রম',
      descriptionBn: coForm.descriptionBn,
      highlightsBn,
      iconName: coForm.iconName,
      imageUrl: coForm.imageUrl || data.profile.heroBannerUrl
    };
    updateInfrastructureConfig({
      coCurricularItems: [...coCurricularItems, newCo]
    });
    setCoForm({
      titleBn: '',
      titleEn: '',
      badgeBn: '',
      descriptionBn: '',
      highlightsText: '',
      iconName: 'Sparkles',
      imageUrl: ''
    });
    setIsAddingCoCurricular(false);
  };

  const handleUpdateCoCurricular = (id: string, patch: Partial<CoCurricularItem>) => {
    updateInfrastructureConfig({
      coCurricularItems: coCurricularItems.map((c) => (c.id === id ? { ...c, ...patch } : c))
    });
  };

  const handleDeleteCoCurricular = (id: string) => {
    updateInfrastructureConfig({
      coCurricularItems: coCurricularItems.filter((c) => c.id !== id)
    });
  };

  // Handlers for Gallery
  const handlePhotoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.titleBn || !photoForm.imageUrl) return;
    addGalleryItem(photoForm);
    setPhotoForm({ titleBn: '', titleEn: '', category: 'campus', imageUrl: '', captionBn: '' });
    setIsAddingPhoto(false);
  };

  return (
    <div className="space-y-6 text-xs text-slate-700">
      {/* Sub-Tab Navigation Bar */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('facilities')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer ${
            activeSubTab === 'facilities'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>১. ল্যাব ও সুবিধাদি কার্ড (ছবিসহ)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('buildings_rooms')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer ${
            activeSubTab === 'buildings_rooms'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>২. ভবন ও কক্ষ বিন্যাস (BANBEIS)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('wash_ict')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer ${
            activeSubTab === 'wash_ict'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>৩. ওয়াশ ব্লক, নিরাপদ পানি ও আইসিটি</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('cocurricular_gallery')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold transition-colors cursor-pointer ${
            activeSubTab === 'cocurricular_gallery'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>৪. সহশিক্ষা কার্যক্রম ও ফটো গ্যালারি</span>
        </button>
      </div>

      {/* Zero-Duplication Smart Mapping Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-emerald-950">
        <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">স্মার্ট অটো-ম্যাপিং (ডুপ্লিকেশন মুক্ত):</span> জমির মোট পরিমাণ (
          <strong>{data.profile.totalLandDecimals} শতক</strong>), ভবন আচ্ছাদন (
          <strong>{data.profile.buildingCoveragePercent}</strong>) এবং খেলার মাঠের অনুপাত (
          <strong>{data.profile.playgroundCoveragePercent}</strong>) সরাসরি{' '}
          <span className="underline font-semibold">প্রতিষ্ঠান প্রোফাইল ও ব্যানবেইস</span> ট্যাব থেকে
          স্বয়ংক্রিয়ভাবে অবকাঠামো পেইজে যুক্ত হচ্ছে।
        </div>
      </div>

      {/* SUB-TAB 1: FACILITIES CARDS */}
      {activeSubTab === 'facilities' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                ক্যাম্পাস অবকাঠামো ও ল্যাব সুবিধা ব্যবস্থাপনা (ছবিসহ)
              </h4>
              <p className="text-slate-500">মোট সুবিধা: {data.facilities.length}টি</p>
            </div>
            <button
              onClick={() => setIsAddingFacility(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন সুবিধা যোগ</span>
            </button>
          </div>

          {isAddingFacility && (
            <form
              onSubmit={handleFacilitySubmit}
              className="p-4 bg-slate-50 rounded-xl border border-emerald-500 space-y-3"
            >
              <div className="flex justify-between font-bold text-sm text-emerald-900">
                <h5>নতুন অবকাঠামো বা ল্যাব সুবিধা যুক্ত করুন (ছবিসহ)</h5>
                <button
                  type="button"
                  onClick={() => setIsAddingFacility(false)}
                  className="text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">সুবিধার নাম (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={facForm.titleBn}
                    onChange={(e) => setFacForm({ ...facForm, titleBn: e.target.value })}
                    placeholder="যেমন: কম্পিউটার ও রোবোটিক্স ল্যাব"
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ব্যাজ / সংখ্যা (Badge)</label>
                  <input
                    type="text"
                    value={facForm.countBadge}
                    onChange={(e) => setFacForm({ ...facForm, countBadge: e.target.value })}
                    placeholder="যেমন: ১টি ল্যাব / ২০টি পিসি"
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">বিবরণ (বাংলা) *</label>
                <textarea
                  rows={2}
                  required
                  value={facForm.descriptionBn}
                  onChange={(e) => setFacForm({ ...facForm, descriptionBn: e.target.value })}
                  className="w-full px-3 py-1.5 border rounded bg-white"
                />
              </div>

              <ImageUploader
                label="সুবিধার ছবি আপলোড করুন (অথবা খালি রাখলে ডিফল্ট ক্যাম্পাস ব্যানার ব্যবহৃত হবে)"
                value={facForm.imageUrl}
                onChange={(val) => setFacForm({ ...facForm, imageUrl: val })}
                previewShape="banner"
                maxWidth={1000}
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingFacility(false)}
                  className="px-3 py-1 bg-slate-200 rounded"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1 bg-emerald-800 text-white font-bold rounded"
                >
                  যোগ করুন
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.facilities.map((fac) => (
              <div
                key={fac.id}
                className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-16/10 bg-slate-200 relative overflow-hidden">
                    <img
                      src={fac.imageUrl || data.profile.heroBannerUrl}
                      alt={fac.titleBn}
                      className="w-full h-full object-cover"
                    />
                    {fac.countBadge && (
                      <span className="absolute top-2 right-2 text-[10px] font-bold bg-emerald-900/90 text-white px-2 py-0.5 rounded-full">
                        {fac.countBadge}
                      </span>
                    )}
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <input
                        type="text"
                        value={fac.titleBn}
                        onChange={(e) => updateFacility(fac.id, { titleBn: e.target.value })}
                        className="font-bold text-slate-900 text-xs bg-white border border-slate-200 rounded px-2 py-1 w-full"
                      />
                      <button
                        onClick={() => deleteFacility(fac.id)}
                        className="p-1.5 rounded text-red-600 hover:bg-red-50 shrink-0 cursor-pointer"
                        title="মুছুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={fac.countBadge || ''}
                      onChange={(e) => updateFacility(fac.id, { countBadge: e.target.value })}
                      placeholder="ব্যাজ (যেমন: ৩,৭০০+ বই)"
                      className="w-full text-[11px] text-emerald-800 font-semibold bg-white border border-slate-200 rounded px-2 py-1"
                    />
                    <textarea
                      rows={2}
                      value={fac.descriptionBn}
                      onChange={(e) => updateFacility(fac.id, { descriptionBn: e.target.value })}
                      className="w-full text-[11px] text-slate-600 bg-white border border-slate-200 rounded px-2 py-1"
                    />
                    <ImageUploader
                      label="ছবি পরিবর্তন"
                      value={fac.imageUrl || ''}
                      onChange={(val) => updateFacility(fac.id, { imageUrl: val })}
                      previewShape="banner"
                      maxWidth={1000}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: BUILDINGS & ROOM ALLOCATIONS */}
      {activeSubTab === 'buildings_rooms' && (
        <div className="space-y-6">
          {/* Building Inventory Editor */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  ভবন তালিকা ও কাঠামোগত বিবরণী (Building Inventory)
                </h4>
                <p className="text-slate-500">মোট তালিকাভুক্ত ভবন: {buildings.length}টি</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingBuilding(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন ভবন যুক্ত করুন</span>
              </button>
            </div>

            {isAddingBuilding && (
              <form
                onSubmit={handleAddBuilding}
                className="p-4 bg-slate-50 rounded-xl border border-emerald-500 space-y-3"
              >
                <div className="flex justify-between font-bold text-sm text-emerald-900">
                  <h5>নতুন ভবনের তথ্য যোগ করুন</h5>
                  <button
                    type="button"
                    onClick={() => setIsAddingBuilding(false)}
                    className="text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">ভবনের নাম *</label>
                    <input
                      type="text"
                      required
                      value={buildingForm.nameBn}
                      onChange={(e) => setBuildingForm({ ...buildingForm, nameBn: e.target.value })}
                      placeholder="যেমন: একাডেমিক ভবন-০৩"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">ভবনের ধরন</label>
                    <input
                      type="text"
                      value={buildingForm.typeBn}
                      onChange={(e) => setBuildingForm({ ...buildingForm, typeBn: e.target.value })}
                      placeholder="পাকা (RCC) / আধা-পাকা"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">ভিত (Foundation)</label>
                    <input
                      type="text"
                      value={buildingForm.foundationBn}
                      onChange={(e) =>
                        setBuildingForm({ ...buildingForm, foundationBn: e.target.value })
                      }
                      placeholder="যেমন: ৩ তলা ভিত"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">তলা সংখ্যা</label>
                    <input
                      type="text"
                      value={buildingForm.floorsBn}
                      onChange={(e) =>
                        setBuildingForm({ ...buildingForm, floorsBn: e.target.value })
                      }
                      placeholder="যেমন: ১ তলা"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">কক্ষ সংখ্যা</label>
                    <input
                      type="text"
                      value={buildingForm.roomsCountBn}
                      onChange={(e) =>
                        setBuildingForm({ ...buildingForm, roomsCountBn: e.target.value })
                      }
                      placeholder="যেমন: ৮টি কক্ষ"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">বর্তমান অবস্থা</label>
                    <input
                      type="text"
                      value={buildingForm.conditionBn}
                      onChange={(e) =>
                        setBuildingForm({ ...buildingForm, conditionBn: e.target.value })
                      }
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">বাস্তবায়নকারী সংস্থা / অর্থায়ন *</label>
                  <input
                    type="text"
                    required
                    value={buildingForm.agencyBn}
                    onChange={(e) => setBuildingForm({ ...buildingForm, agencyBn: e.target.value })}
                    placeholder="যেমন: শিক্ষা প্রকৌশল অধিদপ্তর (EED)"
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <ImageUploader
                  label="ভবনের ছবি আপলোড করুন (ঐচ্ছিক — খালি রাখলে ক্যাম্পাস ব্যানার ব্যবহৃত হবে)"
                  value={buildingForm.imageUrl || ''}
                  onChange={(val) => setBuildingForm({ ...buildingForm, imageUrl: val })}
                  previewShape="banner"
                  maxWidth={1000}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingBuilding(false)}
                    className="px-3 py-1 bg-slate-200 rounded"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1 bg-emerald-800 text-white font-bold rounded"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {buildings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-16/9 bg-slate-200 relative overflow-hidden">
                    <img
                      src={b.imageUrl || data.profile.heroBannerUrl}
                      alt={b.nameBn}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 right-2 text-[10px] font-bold bg-emerald-950/90 text-amber-300 px-2 py-0.5 rounded">
                      {b.roomsCountBn}
                    </span>
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div className="flex justify-between items-center gap-2">
                      <input
                        type="text"
                        value={b.nameBn}
                        onChange={(e) => handleUpdateBuilding(b.id, { nameBn: e.target.value })}
                        className="font-bold text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1 w-full text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteBuilding(b.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer shrink-0"
                        title="মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={b.typeBn}
                        onChange={(e) => handleUpdateBuilding(b.id, { typeBn: e.target.value })}
                        placeholder="ধরন"
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                      />
                      <input
                        type="text"
                        value={b.floorsBn}
                        onChange={(e) => handleUpdateBuilding(b.id, { floorsBn: e.target.value })}
                        placeholder="তলা"
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                      />
                      <input
                        type="text"
                        value={b.roomsCountBn}
                        onChange={(e) =>
                          handleUpdateBuilding(b.id, { roomsCountBn: e.target.value })
                        }
                        placeholder="কক্ষ সংখ্যা"
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={b.foundationBn}
                        onChange={(e) =>
                          handleUpdateBuilding(b.id, { foundationBn: e.target.value })
                        }
                        placeholder="ভিত"
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                      />
                      <input
                        type="text"
                        value={b.conditionBn}
                        onChange={(e) => handleUpdateBuilding(b.id, { conditionBn: e.target.value })}
                        placeholder="অবস্থা"
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                      />
                    </div>
                    <input
                      type="text"
                      value={b.agencyBn}
                      onChange={(e) => handleUpdateBuilding(b.id, { agencyBn: e.target.value })}
                      placeholder="বাস্তবায়নকারী সংস্থা / অর্থায়ন"
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                    />
                    <ImageUploader
                      label="ভবনের ছবি পরিবর্তন"
                      value={b.imageUrl || ''}
                      onChange={(val) => handleUpdateBuilding(b.id, { imageUrl: val })}
                      previewShape="banner"
                      maxWidth={1000}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Room Allocation Table Editor */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  কক্ষের ধরন ও ব্যবহারিক বিন্যাস সারণি (Room Allocation Table)
                </h4>
                <p className="text-slate-500">মোট কক্ষ ক্যাটাগরি: {roomAllocations.length}টি</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingRoom(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন কক্ষ ক্যাটাগরি যোগ</span>
              </button>
            </div>

            {isAddingRoom && (
              <form
                onSubmit={handleAddRoom}
                className="p-4 bg-slate-50 rounded-xl border border-emerald-500 space-y-3"
              >
                <div className="flex justify-between font-bold text-sm text-emerald-900">
                  <h5>নতুন কক্ষ বিন্যাস সারি যুক্ত করুন</h5>
                  <button
                    type="button"
                    onClick={() => setIsAddingRoom(false)}
                    className="text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">কক্ষের ধরন / নাম *</label>
                    <input
                      type="text"
                      required
                      value={roomForm.roomTypeBn}
                      onChange={(e) => setRoomForm({ ...roomForm, roomTypeBn: e.target.value })}
                      placeholder="যেমন: বিজ্ঞানাগার (Science Lab)"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">কক্ষ সংখ্যা *</label>
                    <input
                      type="text"
                      required
                      value={roomForm.countBn}
                      onChange={(e) => setRoomForm({ ...roomForm, countBn: e.target.value })}
                      placeholder="যেমন: ০১টি কক্ষ"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">প্রধান ব্যবহার *</label>
                    <input
                      type="text"
                      required
                      value={roomForm.usageBn}
                      onChange={(e) => setRoomForm({ ...roomForm, usageBn: e.target.value })}
                      placeholder="যেমন: পদার্থ, রসায়ন ও জীববিজ্ঞান ব্যবহারিক ক্লাস"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">সক্ষমতা ও সরঞ্জাম বিবরণী</label>
                    <input
                      type="text"
                      value={roomForm.capacityOrNoteBn}
                      onChange={(e) =>
                        setRoomForm({ ...roomForm, capacityOrNoteBn: e.target.value })
                      }
                      placeholder="যেমন: প্রজেক্টর, সাউন্ড সিস্টেম ও বেঞ্চ"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingRoom(false)}
                    className="px-3 py-1 bg-slate-200 rounded"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1 bg-emerald-800 text-white font-bold rounded"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5">
              {roomAllocations.map((rm) => (
                <div
                  key={rm.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    value={rm.roomTypeBn}
                    onChange={(e) => handleUpdateRoom(rm.id, { roomTypeBn: e.target.value })}
                    className="sm:col-span-3 font-bold text-slate-900 bg-white border border-slate-200 rounded px-2 py-1"
                    placeholder="কক্ষের ধরন"
                  />
                  <input
                    type="text"
                    value={rm.countBn}
                    onChange={(e) => handleUpdateRoom(rm.id, { countBn: e.target.value })}
                    className="sm:col-span-2 font-bold text-emerald-900 bg-white border border-slate-200 rounded px-2 py-1 text-center"
                    placeholder="সংখ্যা"
                  />
                  <input
                    type="text"
                    value={rm.usageBn}
                    onChange={(e) => handleUpdateRoom(rm.id, { usageBn: e.target.value })}
                    className="sm:col-span-3 bg-white border border-slate-200 rounded px-2 py-1"
                    placeholder="ব্যবহার"
                  />
                  <input
                    type="text"
                    value={rm.capacityOrNoteBn}
                    onChange={(e) =>
                      handleUpdateRoom(rm.id, { capacityOrNoteBn: e.target.value })
                    }
                    className="sm:col-span-3 bg-white border border-slate-200 rounded px-2 py-1"
                    placeholder="সক্ষমতা ও সরঞ্জাম"
                  />
                  <div className="sm:col-span-1 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => handleDeleteRoom(rm.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: WASH BLOCK, SAFE WATER & ICT UTILITIES */}
      {activeSubTab === 'wash_ict' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-6">
          <div className="border-b pb-3">
            <h4 className="font-bold text-slate-900 text-sm">
              ওয়াশ ব্লক, টয়লেট, নিরাপদ পানীয় জল ও আইসিটি ইউটিলিটি ব্যবস্থাপনা
            </h4>
            <p className="text-slate-500">
              ব্যানবেইস জরিপের স্যানিটেশন ও ডিজিটাল অবকাঠামো সংক্রান্ত তথ্যসমূহ এখান থেকে হালনাগাদ
              করুন
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* WASH & Water */}
            <div className="p-4 rounded-xl bg-sky-50/50 border border-sky-200/80 space-y-3">
              <h5 className="font-bold text-sky-950 text-xs uppercase tracking-wider">
                ওয়াশ ব্লক, টয়লেট ও নিরাপদ পানীয় জল
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">মোট স্যানিটারি টয়লেট</label>
                  <input
                    type="text"
                    value={washAndUtility.totalToiletsBn}
                    onChange={(e) => handleWashChange('totalToiletsBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ছাত্রদের টয়লেট</label>
                  <input
                    type="text"
                    value={washAndUtility.boysToiletsBn}
                    onChange={(e) => handleWashChange('boysToiletsBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ছাত্রীদের পৃথক টয়লেট</label>
                  <input
                    type="text"
                    value={washAndUtility.girlsToiletsBn}
                    onChange={(e) => handleWashChange('girlsToiletsBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">শিক্ষক ও স্টাফ টয়লেট</label>
                  <input
                    type="text"
                    value={washAndUtility.staffToiletsBn}
                    onChange={(e) => handleWashChange('staffToiletsBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">হাত ধোয়ার স্টেশন (Handwash)</label>
                <input
                  type="text"
                  value={washAndUtility.handwashStationsBn}
                  onChange={(e) => handleWashChange('handwashStationsBn', e.target.value)}
                  className="w-full px-3 py-1.5 border rounded bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">খাবার পানির উৎস</label>
                <input
                  type="text"
                  value={washAndUtility.waterSourceBn}
                  onChange={(e) => handleWashChange('waterSourceBn', e.target.value)}
                  className="w-full px-3 py-1.5 border rounded bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">আর্সেনিক পরীক্ষা ও পানির মান</label>
                <input
                  type="text"
                  value={washAndUtility.arsenicStatusBn}
                  onChange={(e) => handleWashChange('arsenicStatusBn', e.target.value)}
                  className="w-full px-3 py-1.5 border rounded bg-white"
                />
              </div>
            </div>

            {/* ICT, Power & Security */}
            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-3">
              <h5 className="font-bold text-emerald-950 text-xs uppercase tracking-wider">
                আইসিটি, মাল্টিমিডিয়া, সিসিটিভি ও বিদ্যুৎ সুবিধা
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">কম্পিউটার / পিসি সংখ্যা</label>
                  <input
                    type="text"
                    value={washAndUtility.computersCountBn}
                    onChange={(e) => handleWashChange('computersCountBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">মাল্টিমিডিয়া শ্রেণিকক্ষ</label>
                  <input
                    type="text"
                    value={washAndUtility.multimediaRoomsBn}
                    onChange={(e) => handleWashChange('multimediaRoomsBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ইন্টারনেট ও ওয়াই-ফাই</label>
                  <input
                    type="text"
                    value={washAndUtility.internetSpeedBn}
                    onChange={(e) => handleWashChange('internetSpeedBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">সিসিটিভি (CCTV) ক্যামেরা</label>
                  <input
                    type="text"
                    value={washAndUtility.cctvCountBn}
                    onChange={(e) => handleWashChange('cctvCountBn', e.target.value)}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">বিদ্যুৎ ও পাওয়ার ব্যাকআপ</label>
                <input
                  type="text"
                  value={washAndUtility.powerSourceBn}
                  onChange={(e) => handleWashChange('powerSourceBn', e.target.value)}
                  className="w-full px-3 py-1.5 border rounded bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">সীমানা প্রাচীর ও গেট নিরাপত্তা</label>
                <input
                  type="text"
                  value={washAndUtility.boundaryWallBn}
                  onChange={(e) => handleWashChange('boundaryWallBn', e.target.value)}
                  className="w-full px-3 py-1.5 border rounded bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: CO-CURRICULAR & PHOTO GALLERY */}
      {activeSubTab === 'cocurricular_gallery' && (
        <div className="space-y-6">
          {/* Co-Curricular Activities Editor */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  সহশিক্ষা ও সামাজিক কার্যক্রম ব্যবস্থাপনা (Co-Curricular Activities)
                </h4>
                <p className="text-slate-500">মোট কার্যক্রম কার্ড: {coCurricularItems.length}টি</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingCoCurricular(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন সহশিক্ষা কার্যক্রম যোগ</span>
              </button>
            </div>

            {isAddingCoCurricular && (
              <form
                onSubmit={handleAddCoCurricular}
                className="p-4 bg-slate-50 rounded-xl border border-emerald-500 space-y-3"
              >
                <div className="flex justify-between font-bold text-sm text-emerald-900">
                  <h5>নতুন সহশিক্ষা কার্যক্রম যুক্ত করুন</h5>
                  <button
                    type="button"
                    onClick={() => setIsAddingCoCurricular(false)}
                    className="text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">কার্যক্রমের শিরোনাম (বাংলা) *</label>
                    <input
                      type="text"
                      required
                      value={coForm.titleBn}
                      onChange={(e) => setCoForm({ ...coForm, titleBn: e.target.value })}
                      placeholder="যেমন: বিতর্ক ও কুইজ ক্লাব"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">ব্যাজ (Badge)</label>
                    <input
                      type="text"
                      value={coForm.badgeBn}
                      onChange={(e) => setCoForm({ ...coForm, badgeBn: e.target.value })}
                      placeholder="যেমন: ৩০ জন সদস্য"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">আইকন স্টাইল</label>
                    <select
                      value={coForm.iconName}
                      onChange={(e) =>
                        setCoForm({
                          ...coForm,
                          iconName: e.target.value as CoCurricularItem['iconName']
                        })
                      }
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    >
                      <option value="Shield">স্কাউট / শিল্ড (Shield)</option>
                      <option value="Trophy">ক্রীড়া / ট্রফি (Trophy)</option>
                      <option value="Trees">বৃক্ষরোপণ / প্রকৃতি (Trees)</option>
                      <option value="HeartHandshake">সামাজিক সুরক্ষা (HeartHandshake)</option>
                      <option value="Sparkles">সাংস্কৃতিক / ক্লাব (Sparkles)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">বিবরণ (বাংলা) *</label>
                  <textarea
                    rows={2}
                    required
                    value={coForm.descriptionBn}
                    onChange={(e) => setCoForm({ ...coForm, descriptionBn: e.target.value })}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    মূল পয়েন্টসমূহ (প্রতি লাইনে একটি করে লিখুন)
                  </label>
                  <textarea
                    rows={3}
                    value={coForm.highlightsText}
                    onChange={(e) => setCoForm({ ...coForm, highlightsText: e.target.value })}
                    placeholder={'স্কাউট দল: ১৫ জন শিক্ষার্থী\nগার্লস ইন গাইড: ১৫ জন শিক্ষার্থী'}
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <ImageUploader
                  label="সহশিক্ষা কার্যক্রমের ছবি আপলোড করুন (ঐচ্ছিক)"
                  value={coForm.imageUrl}
                  onChange={(val) => setCoForm({ ...coForm, imageUrl: val })}
                  previewShape="banner"
                  maxWidth={1000}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingCoCurricular(false)}
                    className="px-3 py-1 bg-slate-200 rounded"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1 bg-emerald-800 text-white font-bold rounded"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {coCurricularItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-16/9 bg-slate-200 relative overflow-hidden">
                    <img
                      src={item.imageUrl || data.profile.heroBannerUrl}
                      alt={item.titleBn}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 right-2 text-[10px] font-bold bg-emerald-950/90 text-emerald-200 px-2 py-0.5 rounded">
                      {item.badgeBn}
                    </span>
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div className="flex justify-between items-center gap-2">
                      <input
                        type="text"
                        value={item.titleBn}
                        onChange={(e) =>
                          handleUpdateCoCurricular(item.id, { titleBn: e.target.value })
                        }
                        className="font-bold text-slate-900 bg-white border border-slate-200 rounded px-2.5 py-1 w-full"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteCoCurricular(item.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer shrink-0"
                        title="মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={item.badgeBn}
                        onChange={(e) =>
                          handleUpdateCoCurricular(item.id, { badgeBn: e.target.value })
                        }
                        placeholder="ব্যাজ"
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                      />
                      <select
                        value={item.iconName}
                        onChange={(e) =>
                          handleUpdateCoCurricular(item.id, {
                            iconName: e.target.value as CoCurricularItem['iconName']
                          })
                        }
                        className="bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                      >
                        <option value="Shield">Shield (স্কাউট)</option>
                        <option value="Trophy">Trophy (ক্রীড়া)</option>
                        <option value="Trees">Trees (বৃক্ষরোপণ)</option>
                        <option value="HeartHandshake">HeartHandshake (সুরক্ষা)</option>
                        <option value="Sparkles">Sparkles (ক্লাব)</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={item.descriptionBn}
                      onChange={(e) =>
                        handleUpdateCoCurricular(item.id, { descriptionBn: e.target.value })
                      }
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                    />
                    <textarea
                      rows={2}
                      value={(item.highlightsBn || []).join('\n')}
                      onChange={(e) =>
                        handleUpdateCoCurricular(item.id, {
                          highlightsBn: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean)
                        })
                      }
                      placeholder="প্রতি লাইনে একটি করে বুলেট পয়েন্ট"
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px]"
                    />
                    <ImageUploader
                      label="সহশিক্ষা কার্যক্রমের ছবি পরিবর্তন"
                      value={item.imageUrl || ''}
                      onChange={(val) => handleUpdateCoCurricular(item.id, { imageUrl: val })}
                      previewShape="banner"
                      maxWidth={1000}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Photo Gallery Manager */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-800" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    ফটো ও চিত্র গ্যালারি ব্যবস্থাপনা (লোকাল আপলোড)
                  </h4>
                  <p className="text-slate-500">মোট ছবি: {data.gallery.length}টি</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddingPhoto(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন ছবি আপলোড</span>
              </button>
            </div>

            {isAddingPhoto && (
              <form
                onSubmit={handlePhotoSubmit}
                className="p-4 bg-slate-50 rounded-xl border border-emerald-500 space-y-3"
              >
                <div className="flex justify-between font-bold text-sm text-emerald-900">
                  <h5>গ্যালারিতে নতুন ছবি আপলোড করুন</h5>
                  <button
                    type="button"
                    onClick={() => setIsAddingPhoto(false)}
                    className="text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">ছবির শিরোনাম (বাংলা) *</label>
                    <input
                      type="text"
                      required
                      value={photoForm.titleBn}
                      onChange={(e) => setPhotoForm({ ...photoForm, titleBn: e.target.value })}
                      placeholder="যেমন: বিজ্ঞান মেলা ২০২৬"
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">ক্যাটাগরি</label>
                    <select
                      value={photoForm.category}
                      onChange={(e) =>
                        setPhotoForm({
                          ...photoForm,
                          category: e.target.value as GalleryItem['category']
                        })
                      }
                      className="w-full px-3 py-1.5 border rounded bg-white"
                    >
                      <option value="campus">ক্যাম্পাস ও ভবন</option>
                      <option value="academic">একাডেমিক কার্যক্রম</option>
                      <option value="sports">খেলাধুলা ও ক্রীড়া</option>
                      <option value="cultural">সাংস্কৃতিক অনুষ্ঠান</option>
                      <option value="national_days">জাতীয় দিবসসমূহ</option>
                    </select>
                  </div>
                </div>

                <ImageUploader
                  label="গ্যালারি ছবি নির্বাচন করুন *"
                  value={photoForm.imageUrl}
                  onChange={(val) => setPhotoForm({ ...photoForm, imageUrl: val })}
                  previewShape="banner"
                  maxWidth={1200}
                  helperText="এক্সপোর্ট জিপে /assets/images/ ফোল্ডারে যুক্ত হবে এবং Cloudflare Static থেকে লোড হবে।"
                />

                <div>
                  <label className="block font-semibold mb-1">ক্যাপশন / বিবরণ (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={photoForm.captionBn}
                    onChange={(e) => setPhotoForm({ ...photoForm, captionBn: e.target.value })}
                    placeholder="সংক্ষিপ্ত বিবরণী"
                    className="w-full px-3 py-1.5 border rounded bg-white"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingPhoto(false)}
                    className="px-3 py-1 bg-slate-200 rounded"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={!photoForm.imageUrl}
                    className="px-4 py-1 bg-emerald-800 text-white font-bold rounded disabled:opacity-50"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {data.gallery.map((g) => (
                <div
                  key={g.id}
                  className="group relative rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-square"
                >
                  <img src={g.imageUrl} alt={g.titleBn} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between text-white">
                    <span className="text-[10px] font-bold line-clamp-2">{g.titleBn}</span>
                    <button
                      onClick={() => deleteGalleryItem(g.id)}
                      className="p-1 rounded bg-red-600 text-white self-end hover:bg-red-700"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
