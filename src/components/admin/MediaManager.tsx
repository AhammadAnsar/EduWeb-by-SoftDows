import React, { useState, useMemo, useRef } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { MediaAssetItem, MediaFolderType } from '../../types/school';
import {
  buildDefaultMediaLibrary,
  DEFAULT_HOSTING_CONFIG,
  formatBytesBn,
  optimizeUploadedFile
} from '../../utils/hostingSystemDefaults';
import {
  Upload,
  FolderOpen,
  Image as ImageIcon,
  FileText,
  Search,
  Copy,
  Check,
  Trash2,
  Eye,
  LayoutGrid,
  List,
  Award,
  Download,
  Plus,
  MoreHorizontal,
  SlidersHorizontal,
  X
} from 'lucide-react';

const FOLDER_OPTIONS: { id: 'all' | MediaFolderType; labelBn: string }[] = [
  { id: 'all', labelBn: 'সকল ফাইল' },
  { id: 'banners', labelBn: 'ব্যানার ও লোগো' },
  { id: 'staff', labelBn: 'শিক্ষক ও কমিটি' },
  { id: 'gallery', labelBn: 'ফটো গ্যালারি' },
  { id: 'notices', labelBn: 'নোটিশ ও পিডিএফ' },
  { id: 'documents', labelBn: 'একাডেমিক ডকুমেন্ট' }
];

const ALLOWED_MEDIA_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf'
]);

const MAX_MEDIA_FILE_BYTES = 12 * 1024 * 1024; // 12 MB safe limit

interface UploadQueueItem {
  id: string;
  file: File;
  folder: MediaFolderType;
  status: 'queued' | 'optimizing' | 'uploading' | 'done' | 'failed';
  errorReason?: string;
}

export const MediaManager: React.FC = () => {
  const {
    data,
    addMediaAsset,
    updateMediaAsset,
    deleteMediaAsset,
    updateProfile,
    addGalleryItem,
    addNotice,
    updateHostingConfig,
    currentCmsUser
  } = useSchool();

  const mediaList = useMemo(
    () =>
      data.mediaLibrary && data.mediaLibrary.length > 0
        ? data.mediaLibrary
        : buildDefaultMediaLibrary(data),
    [data]
  );

  const hostingCfg = data.hostingConfig || DEFAULT_HOSTING_CONFIG;

  const [selectedFolder, setSelectedFolder] = useState<'all' | MediaFolderType>('all');
  const [uploadFolder, setUploadFolder] = useState<MediaFolderType>('gallery');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAssetItem | null>(null);
  const [showOptimizerSettings, setShowOptimizerSettings] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const triggerToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => {
      setToastText((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const filteredMedia = useMemo(() => {
    return mediaList.filter((item) => {
      const folderMatch = selectedFolder === 'all' || item.folder === selectedFolder;
      if (!folderMatch) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.titleBn.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.mimeType.toLowerCase().includes(q)
      );
    });
  }, [mediaList, selectedFolder, searchQuery]);

  const storageMetrics = useMemo(() => {
    const totalOptimizedBytes = mediaList.reduce((acc, m) => acc + (m.sizeBytes || 0), 0);
    const totalOriginalBytes = mediaList.reduce(
      (acc, m) => acc + (m.originalSizeBytes || m.sizeBytes || 0),
      0
    );
    const savedBytes = Math.max(0, totalOriginalBytes - totalOptimizedBytes);
    const savedPercent =
      totalOriginalBytes > 0 ? Math.round((savedBytes / totalOriginalBytes) * 100) : 0;
    const imageCount = mediaList.filter((m) => m.mimeType.startsWith('image/')).length;
    const pdfCount = mediaList.filter((m) => m.mimeType.includes('pdf')).length;
    return {
      totalOptimizedBytes,
      savedBytes,
      savedPercent,
      imageCount,
      pdfCount
    };
  }, [mediaList]);

  const updateQueueStatus = (
    id: string,
    patch: Partial<Pick<UploadQueueItem, 'status' | 'errorReason'>>
  ) => {
    setUploadQueue((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
  };

  const processSingleUploadQueueItem = async (item: UploadQueueItem): Promise<boolean> => {
    const { file, folder: targetFolder, id: queueId } = item;
    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const inferredMime = isPdf ? 'application/pdf' : file.type;

    if (!ALLOWED_MEDIA_MIME_TYPES.has(inferredMime) && !file.type.startsWith('image/')) {
      updateQueueStatus(queueId, {
        status: 'failed',
        errorReason: 'অসমর্থিত ফাইল ফরম্যাট (শুধু JPG, PNG, WebP, SVG বা PDF অনুমোদিত)'
      });
      return false;
    }

    if (file.size <= 0 || file.size > MAX_MEDIA_FILE_BYTES) {
      updateQueueStatus(queueId, {
        status: 'failed',
        errorReason: 'ফাইলের আকার ১২ মেগাবাইটের বেশি বা খালি ফাইল'
      });
      return false;
    }

    try {
      updateQueueStatus(queueId, { status: 'optimizing', errorReason: undefined });

      const optimized = await optimizeUploadedFile(file, {
        autoCompress: hostingCfg.autoCompressImages !== false,
        maxWidthPx: hostingCfg.maxImageWidthPx || 1600,
        qualityPercent: hostingCfg.imageQualityPercent || 82
      });

      if (!isPdf && (!optimized.dataUrl || !optimized.dataUrl.startsWith('data:image/'))) {
        updateQueueStatus(queueId, {
          status: 'failed',
          errorReason: 'ছবিটি ডিকোড করা যায়নি'
        });
        return false;
      }

      let storedUrl = optimized.dataUrl;

      // If running on a live hosted backend (PHP or Node), push to /api/v1/media/upload
      if ((window as unknown as Record<string, unknown>).__EDUSITE_STANDALONE_CMS__) {
        updateQueueStatus(queueId, { status: 'uploading' });
        let serverAccepted = false;
        let serverError = '';

        for (const endpoint of ['/api/v1/media/upload', '/api/media-upload']) {
          try {
            const resp = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fileName: file.name,
                folder: targetFolder,
                mimeType: optimized.mimeType,
                dataUrl: optimized.dataUrl
              })
            });
            if (resp.ok) {
              const payload = (await resp.json().catch(() => null)) as Record<string, unknown> | null;
              if (payload && typeof payload.url === 'string' && payload.url.trim()) {
                storedUrl = payload.url.trim();
              }
              serverAccepted = true;
              break;
            } else {
              serverError = `সার্ভার স্ট্যাটাস ${resp.status}`;
            }
          } catch (netErr) {
            serverError = netErr instanceof Error ? netErr.message : 'সার্ভার সংযোগ বিচ্ছিন্ন';
          }
        }

        if (!serverAccepted && serverError) {
          updateQueueStatus(queueId, {
            status: 'failed',
            errorReason: `হোস্টিং সার্ভারে আপলোড ব্যর্থ (${serverError})`
          });
          return false;
        }
      }

      const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      addMediaAsset({
        fileName: file.name,
        titleBn: cleanTitle,
        url: storedUrl,
        mimeType: optimized.mimeType,
        folder: targetFolder,
        sizeBytes: optimized.sizeBytes,
        originalSizeBytes: optimized.originalSizeBytes,
        dimensions: optimized.dimensions,
        uploadedBy: currentCmsUser?.fullNameBn || data.profile.headNameBn || 'সুপার অ্যাডমিন'
      });

      updateQueueStatus(queueId, { status: 'done', errorReason: undefined });
      return true;
    } catch (err) {
      updateQueueStatus(queueId, {
        status: 'failed',
        errorReason: err instanceof Error ? err.message : 'অপ্টিমাইজেশন ব্যর্থ হয়েছে'
      });
      return false;
    }
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);

    const batchItems: UploadQueueItem[] = Array.from(files).map((file, idx) => {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      return {
        id: `up-${Date.now()}-${idx}`,
        file,
        folder: isPdf ? 'notices' : uploadFolder,
        status: 'queued'
      };
    });

    setUploadQueue((prev) => [
      ...batchItems,
      ...prev.filter((item) => item.status === 'failed').slice(0, 10)
    ]);

    let uploadedCount = 0;
    let failedCount = 0;

    try {
      for (const item of batchItems) {
        const ok = await processSingleUploadQueueItem(item);
        if (ok) uploadedCount++;
        else failedCount++;
      }

      if (uploadedCount > 0 && failedCount === 0) {
        triggerToast(
          `${uploadedCount}টি ফাইল স্বয়ংক্রিয় অপ্টিমাইজেশনসহ মিডিয়া লাইব্রেরিতে সংরক্ষিত হয়েছে!`
        );
      } else if (uploadedCount > 0 && failedCount > 0) {
        triggerToast(
          `${uploadedCount}টি ফাইল সংরক্ষিত হয়েছে, ${failedCount}টি ফাইলে ত্রুটি রয়েছে (পুনরায় চেষ্টা করুন)।`
        );
      } else if (failedCount > 0) {
        triggerToast(`${failedCount}টি ফাইল আপলোড ব্যর্থ হয়েছে। নিচের তালিকা থেকে পুনরায় চেষ্টা করুন।`);
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRetryUploadItem = async (queueId: string) => {
    const target = uploadQueue.find((q) => q.id === queueId);
    if (!target || isUploading) return;
    setIsUploading(true);
    try {
      const ok = await processSingleUploadQueueItem(target);
      if (ok) {
        triggerToast(`"${target.file.name}" সফলভাবে মিডিয়া লাইব্রেরিতে যুক্ত হয়েছে!`);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyUrl = (item: MediaAssetItem) => {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
    triggerToast(`"${item.titleBn}"-এর লিংক কপি করা হয়েছে।`);
  };

  const handleApplyToSite = (
    item: MediaAssetItem,
    target: 'logo' | 'hero_banner' | 'gallery' | 'notice'
  ) => {
    setOpenMenuId(null);
    if (target === 'logo') {
      updateProfile({ logoUrl: item.url });
      triggerToast(`"${item.titleBn}" প্রতিষ্ঠানের লোগো হিসেবে সেট করা হয়েছে!`);
    } else if (target === 'hero_banner') {
      const currentSlides = data.profile.heroBannerSlides || [];
      updateProfile({
        heroBannerUrl: item.url,
        heroBannerSlides: [
          {
            id: `hb-${Date.now()}`,
            imageUrl: item.url,
            titleBn: item.titleBn,
            subtitleBn: data.profile.nameBn,
            textPosition: 'inherit'
          },
          ...currentSlides
        ]
      });
      triggerToast(`"${item.titleBn}" টপ হিরো ব্যানারে যুক্ত করা হয়েছে!`);
    } else if (target === 'gallery') {
      addGalleryItem({
        titleBn: item.titleBn,
        titleEn: item.fileName,
        category: 'campus',
        imageUrl: item.url,
        captionBn: item.titleBn
      });
      triggerToast(`"${item.titleBn}" ফটো গ্যালারিতে যুক্ত করা হয়েছে!`);
    } else if (target === 'notice') {
      const todayIso = new Date().toISOString().slice(0, 10);
      addNotice({
        titleBn: `${item.titleBn} সংক্রান্ত বিজ্ঞপ্তি`,
        titleEn: item.fileName,
        date: todayIso,
        endDate: 'চলমান',
        category: 'general',
        isPinned: true,
        contentBn: `সংশ্লিষ্ট সকলের অবগতির জন্য জানানো যাচ্ছে যে, "${item.titleBn}" সংক্রান্ত দাপ্তরিক ফাইল/বিজ্ঞপ্তি সংযুক্ত করা হলো।`,
        contentEn: `Official notice attachment: ${item.fileName}`,
        fileAttachment: item.url,
        attachmentFileName: item.fileName
      });
      triggerToast(`"${item.titleBn}" সংযুক্তিসহ নতুন নোটিশ প্রকাশ করা হয়েছে!`);
    }
  };

  const getFolderLabelBn = (folder: MediaFolderType) => {
    return FOLDER_OPTIONS.find((f) => f.id === folder)?.labelBn || 'সাধারণ';
  };

  return (
    <div className="space-y-4 text-xs text-slate-700">
      {toastText && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 font-medium flex items-center justify-between">
          <span>{toastText}</span>
          <button
            type="button"
            onClick={() => setToastText(null)}
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {uploadQueue.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 text-xs">
              আপলোড কিউ ({uploadQueue.filter((q) => q.status === 'done').length}/{uploadQueue.length} সম্পন্ন)
            </span>
            <button
              type="button"
              onClick={() => setUploadQueue([])}
              className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              তালিকা পরিষ্কার করুন
            </button>
          </div>
          <div className="divide-y divide-slate-100 max-h-40 overflow-y-auto">
            {uploadQueue.map((q) => (
              <div key={q.id} className="py-1.5 flex items-center justify-between gap-2 text-[11px]">
                <div className="min-w-0 flex-1">
                  <span className="font-medium text-slate-800 truncate block">{q.file.name}</span>
                  {q.errorReason && (
                    <span className="text-rose-600 block">{q.errorReason}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {q.status === 'queued' && (
                    <span className="text-slate-500">অপেক্ষমাণ...</span>
                  )}
                  {q.status === 'optimizing' && (
                    <span className="text-amber-700 font-semibold">অপ্টিমাইজ হচ্ছে...</span>
                  )}
                  {q.status === 'uploading' && (
                    <span className="text-blue-700 font-semibold">আপলোড হচ্ছে...</span>
                  )}
                  {q.status === 'done' && (
                    <span className="text-emerald-700 font-semibold">সম্পন্ন ✓</span>
                  )}
                  {q.status === 'failed' && (
                    <button
                      type="button"
                      onClick={() => void handleRetryUploadItem(q.id)}
                      disabled={isUploading}
                      className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold cursor-pointer"
                    >
                      পুনরায় চেষ্টা করুন
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Action & Storage Summary Strip */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
            <span className="font-sans font-bold text-slate-900 text-sm">
              মিডিয়া ও ডকুমেন্ট লাইব্রেরি
            </span>
            <span aria-hidden="true">·</span>
            <span>মোট ফাইল: {mediaList.length}টি</span>
            <span aria-hidden="true">·</span>
            <span>ছবি: {storageMetrics.imageCount}টি</span>
            <span aria-hidden="true">·</span>
            <span>পিডিএফ: {storageMetrics.pdfCount}টি</span>
            <span aria-hidden="true">·</span>
            <span>স্টোরেজ: {formatBytesBn(storageMetrics.totalOptimizedBytes)}</span>
            {storageMetrics.savedPercent > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 font-semibold">
                  অটো-কম্প্রেশন সাশ্রয়: {storageMetrics.savedPercent}% ({formatBytesBn(storageMetrics.savedBytes)})
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value as MediaFolderType)}
            aria-label="আপলোড ফোল্ডার নির্বাচন"
            className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-slate-800 font-medium text-xs"
          >
            <option value="banners">ফোল্ডার: ব্যানার ও লোগো</option>
            <option value="staff">ফোল্ডার: শিক্ষক ও কমিটি</option>
            <option value="gallery">ফোল্ডার: ফটো গ্যালারি</option>
            <option value="notices">ফোল্ডার: নোটিশ ও পিডিএফ</option>
            <option value="documents">ফোল্ডার: একাডেমিক ডকুমেন্ট</option>
          </select>

          <button
            type="button"
            onClick={() => setShowOptimizerSettings((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <span>অপ্টিমাইজার</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,application/pdf"
            onChange={(e) => void handleFilesSelected(e.target.files)}
            className="hidden"
          />

          {/* Single Primary CTA */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isUploading ? 'আপলোড ও অপ্টিমাইজ হচ্ছে...' : 'ছবি / পিডিএফ আপলোড'}</span>
          </button>
        </div>
      </div>

      {/* Auto Image Optimizer Configuration Bar */}
      {showOptimizerSettings && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex items-center justify-between gap-2 p-2.5 rounded border border-slate-200 bg-slate-50">
            <span className="font-medium text-slate-800">অটো WebP ইমেজ কম্প্রেশন</span>
            <input
              type="checkbox"
              checked={hostingCfg.autoCompressImages !== false}
              onChange={(e) =>
                updateHostingConfig({ autoCompressImages: e.target.checked })
              }
              className="w-4 h-4 accent-slate-900"
            />
          </label>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded border border-slate-200 bg-slate-50">
            <span className="font-medium text-slate-800">সর্বোচ্চ প্রস্থ (Max Width):</span>
            <select
              value={hostingCfg.maxImageWidthPx || 1600}
              onChange={(e) =>
                updateHostingConfig({ maxImageWidthPx: Number(e.target.value) })
              }
              className="px-2 py-1 rounded border border-slate-300 bg-white font-mono text-xs"
            >
              <option value={1280}>1280 px (Fastest)</option>
              <option value={1600}>1600 px (Balanced HD)</option>
              <option value={1920}>1920 px (Full HD)</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded border border-slate-200 bg-slate-50">
            <span className="font-medium text-slate-800">ছবির মান (Quality):</span>
            <select
              value={hostingCfg.imageQualityPercent || 82}
              onChange={(e) =>
                updateHostingConfig({ imageQualityPercent: Number(e.target.value) })
              }
              className="px-2 py-1 rounded border border-slate-300 bg-white font-mono text-xs"
            >
              <option value={75}>75% (High Savings)</option>
              <option value={82}>82% (Recommended)</option>
              <option value={90}>90% (Maximum Clarity)</option>
            </select>
          </div>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md">
          {FOLDER_OPTIONS.map((folder) => {
            const active = selectedFolder === folder.id;
            const count =
              folder.id === 'all'
                ? mediaList.length
                : mediaList.filter((m) => m.folder === folder.id).length;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setSelectedFolder(folder.id)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {folder.labelBn} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ফাইলের নাম খুঁজুন..."
              className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:bg-white focus:border-slate-400"
            />
          </div>

          <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
              }`}
              title="টেবিল ভিউ"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
              }`}
              title="গ্রিড ভিউ"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Media Items View */}
      {filteredMedia.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center space-y-2">
          <FolderOpen className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-slate-700 font-semibold">এই ফোল্ডারে কোনো মিডিয়া ফাইল পাওয়া যায়নি</p>
          <p className="text-slate-500 text-[11px]">
            উপরের "ছবি / পিডিএফ আপলোড" বাটনে ক্লিক করে নতুন ছবি বা নোটিশ পিডিএফ যুক্ত করুন।
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white rounded-lg border border-slate-200 overflow-visible">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                  <th className="py-2.5 px-3">প্রিভিউ ও ফাইলের শিরোনাম</th>
                  <th className="py-2.5 px-3">ফোল্ডার</th>
                  <th className="py-2.5 px-3">ধরন ও মাপ</th>
                  <th className="py-2.5 px-3 text-right">ফাইল সাইজ</th>
                  <th className="py-2.5 px-3">আপলোডকারী</th>
                  <th className="py-2.5 px-3 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredMedia.map((item) => {
                  const isPdf = item.mimeType.includes('pdf');
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            onClick={() => setPreviewAsset(item)}
                            className="w-10 h-10 rounded border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer"
                          >
                            {isPdf ? (
                              <FileText className="w-5 h-5 text-rose-700" />
                            ) : (
                              <img
                                src={item.url}
                                alt={item.titleBn}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <input
                              type="text"
                              value={item.titleBn}
                              onChange={(e) =>
                                updateMediaAsset(item.id, { titleBn: e.target.value })
                              }
                              className="font-semibold text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:border-slate-300 border border-transparent rounded px-1 py-0.5 w-full truncate"
                            />
                            <p className="text-[11px] text-slate-500 font-mono truncate px-1">
                              {item.fileName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <select
                          value={item.folder}
                          onChange={(e) =>
                            updateMediaAsset(item.id, {
                              folder: e.target.value as MediaFolderType
                            })
                          }
                          className="text-[11px] bg-slate-100 border border-slate-200 rounded px-2 py-1 text-slate-700"
                        >
                          {FOLDER_OPTIONS.filter((f) => f.id !== 'all').map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.labelBn}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                        {isPdf ? 'PDF ডকুমেন্ট' : item.dimensions || 'Image'}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[11px] text-slate-800 whitespace-nowrap tabular-nums">
                        {formatBytesBn(item.sizeBytes)}
                      </td>
                      <td className="py-2 px-3 text-[11px] text-slate-600 whitespace-nowrap">
                        {item.uploadedBy}
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap relative">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(item)}
                            className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium cursor-pointer"
                            title="লিংক কপি করুন"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setPreviewAsset(item)}
                            className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium cursor-pointer"
                            title="প্রিভিউ দেখুন"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                              }
                              className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                              title="ওয়েবসাইটে ব্যবহার বা ডিলিট"
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>

                            {openMenuId === item.id && (
                              <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-30 text-left text-xs">
                                {!isPdf && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleApplyToSite(item, 'hero_banner')}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5 text-slate-500" />
                                      <span>হিরো ব্যানারে যুক্ত করুন</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleApplyToSite(item, 'gallery')}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer"
                                    >
                                      <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                                      <span>ফটো গ্যালারিতে যুক্ত করুন</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleApplyToSite(item, 'logo')}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer"
                                    >
                                      <Award className="w-3.5 h-3.5 text-slate-500" />
                                      <span>প্রতিষ্ঠানের লোগো করুন</span>
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleApplyToSite(item, 'notice')}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer"
                                >
                                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                                  <span>নতুন নোটিশে সংযুক্ত করুন</span>
                                </button>
                                <div className="my-1 border-t border-slate-100" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    deleteMediaAsset(item.id);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-rose-50 text-rose-700 flex items-center gap-2 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>ফাইল মুছে ফেলুন</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredMedia.map((item) => {
            const isPdf = item.mimeType.includes('pdf');
            return (
              <div
                key={item.id}
                className="bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col justify-between"
              >
                <div
                  onClick={() => setPreviewAsset(item)}
                  className="aspect-video bg-slate-100 border-b border-slate-200 flex items-center justify-center overflow-hidden cursor-pointer"
                >
                  {isPdf ? (
                    <div className="text-center p-4">
                      <FileText className="w-8 h-8 text-rose-700 mx-auto mb-1" />
                      <span className="text-[11px] font-mono text-slate-600">PDF Document</span>
                    </div>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.titleBn}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-2.5 space-y-1.5">
                  <p className="font-semibold text-slate-900 truncate" title={item.titleBn}>
                    {item.titleBn}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
                    <span>{getFolderLabelBn(item.folder)}</span>
                    <span>{formatBytesBn(item.sizeBytes)}</span>
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item)}
                      className="text-[11px] text-slate-700 hover:text-slate-950 font-medium cursor-pointer"
                    >
                      {copiedId === item.id ? 'কপি হয়েছে ✓' : 'লিংক কপি'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMediaAsset(item.id)}
                      className="text-[11px] text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      মুছুন
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full overflow-hidden border border-slate-200">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm truncate">
                {previewAsset.titleBn}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 max-h-[65vh] overflow-y-auto flex items-center justify-center">
              {previewAsset.mimeType.includes('pdf') ? (
                <iframe
                  src={previewAsset.url}
                  title={previewAsset.titleBn}
                  className="w-full h-96 rounded border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewAsset.url}
                  alt={previewAsset.titleBn}
                  className="max-h-[55vh] w-auto object-contain rounded"
                />
              )}
            </div>
            <div className="px-4 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="text-slate-500 font-mono tabular-nums">
                <span>{previewAsset.fileName}</span>
                <span className="mx-1.5">·</span>
                <span>{formatBytesBn(previewAsset.sizeBytes)}</span>
                {previewAsset.dimensions && (
                  <>
                    <span className="mx-1.5">·</span>
                    <span>{previewAsset.dimensions}</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewAsset.url}
                  download={previewAsset.fileName}
                  className="flex items-center gap-1 px-3 py-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-800 font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ডাউনলোড</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyUrl(previewAsset)}
                  className="px-3 py-1.5 rounded bg-slate-900 text-white font-semibold cursor-pointer"
                >
                  লিংক কপি করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
