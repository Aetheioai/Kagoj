import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  Maximize2,
  Minimize2,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  AppMode,
  BiodataData,
  CVData,
  DocCustomization,
  DocLanguage,
  InvoiceData,
  JobAppData,
  OfficeLetterData,
  POSTER_ASPECT_RATIOS,
  PageFormat,
  PosterAspectRatio,
  PosterData,
  TemplateMeta,
  getPosterAspectSpec,
} from '../types/builder';
import { LABELS } from '../data/i18n';
import { getTemplateById, getTemplatesForMode } from '../data/templates';
import { EXTRA_CATEGORIES_BN, EXTRA_CATEGORIES_EN } from '../data/extraTemplates';
import {
  SAMPLE_BIODATA_1P_BN,
  SAMPLE_BIODATA_1P_EN,
  SAMPLE_BIODATA_BN,
  SAMPLE_BIODATA_EN,
  SAMPLE_CV_1P_BN,
  SAMPLE_CV_1P_EN,
  SAMPLE_CV_BN,
  SAMPLE_CV_EN,
} from '../data/samples';
import {
  SAMPLE_INVOICE_BN,
  SAMPLE_INVOICE_EN,
  SAMPLE_JOB_APP_BN,
  SAMPLE_JOB_APP_EN,
  SAMPLE_OFFICE_LETTER_BN,
  SAMPLE_OFFICE_LETTER_EN,
  SAMPLE_POSTER_TOLET_BN,
  SAMPLE_POSTER_TOLET_EN,
  SAMPLE_POSTER_TUITION_BN,
  SAMPLE_POSTER_TUITION_EN,
} from '../data/extraSamples';
import {
  hasAnyBiodataData,
  hasAnyCVData,
  hasAnyInvoiceData,
  hasAnyJobAppData,
  hasAnyOfficeLetterData,
  hasAnyPosterData,
  toBanglaDigits,
} from '../utils/storage';
import { DocumentRenderer } from './DocumentRenderer';

/**
 * Viewport-Gated Lazy Miniature A4 Preview.
 * Only mounts the full 794px template DOM once the card nears the viewport,
 * and shares a single scale factor calculated by the parent grid (1 ResizeObserver
 * instead of 37 separate observers).
 */
function LazyMiniCanvas({
  canvasWidth,
  canvasHeight,
  scale,
  accent,
  measureRef,
  children,
}: {
  canvasWidth: number;
  canvasHeight: number;
  scale: number;
  accent: string;
  measureRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
}) {
  const localRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node;
      if (typeof measureRef === 'function') {
        measureRef(node);
      } else if (measureRef && 'current' in measureRef) {
        (measureRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [measureRef]
  );

  useEffect(() => {
    const el = localRef.current;
    if (!el || hasEntered) return;

    if (typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEntered]);

  return (
    <div
      ref={setRefs}
      className="w-full bg-white border border-[#e5e0d8] overflow-hidden relative rounded-md"
      style={{ aspectRatio: `${canvasWidth} / ${canvasHeight}` }}
    >
      {hasEntered ? (
        <div
          className="origin-top-left pointer-events-none select-none"
          style={{
            width: `${canvasWidth}px`,
            height: `${canvasHeight}px`,
            transform: `scale(${scale})`,
          }}
        >
          {children}
        </div>
      ) : (
        <div className="w-full h-full p-4 flex flex-col justify-between bg-white">
          <div className="space-y-2.5">
            <div className="h-2.5 w-2/3 rounded-sm opacity-25" style={{ backgroundColor: accent }} />
            <div className="h-1.5 w-1/2 rounded-sm bg-[#e5e0d8]" />
            <div className="h-px w-full bg-[#f0ece4] my-2" />
            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-sm bg-[#f0ece4]" />
              <div className="h-1.5 w-5/6 rounded-sm bg-[#f0ece4]" />
              <div className="h-1.5 w-4/5 rounded-sm bg-[#f0ece4]" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-sm bg-[#f5f2eb]" />
            <div className="h-1.5 w-3/4 rounded-sm bg-[#f5f2eb]" />
          </div>
        </div>
      )}
    </div>
  );
}

interface TemplateCardProps {
  tpl: TemplateMeta;
  mode: AppMode;
  language: DocLanguage;
  pageFormat: PageFormat;
  isSelected: boolean;
  thumbWidth: number;
  thumbHeight: number;
  thumbScale: number;
  measureRef?: React.Ref<HTMLDivElement>;
  customization: DocCustomization;
  cv: CVData;
  biodata: BiodataData;
  jobApp: JobAppData;
  officeLetter: OfficeLetterData;
  poster: PosterData;
  invoice: InvoiceData;
  onUseTemplate: (id: string) => void;
  onOpenPreview: (id: string) => void;
  onInspectInvoiceCode?: (id: string) => void;
}

const TemplateCard = memo(function TemplateCard({
  tpl,
  mode,
  language,
  pageFormat,
  isSelected,
  thumbWidth,
  thumbHeight,
  thumbScale,
  measureRef,
  customization,
  cv,
  biodata,
  jobApp,
  officeLetter,
  poster,
  invoice,
  onUseTemplate,
  onOpenPreview,
  onInspectInvoiceCode,
}: TemplateCardProps) {
  const isBn = language === 'bn';

  return (
    <article
      onClick={() => onUseTemplate(tpl.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onUseTemplate(tpl.id);
        }
      }}
      className={`group text-left p-2.5 sm:p-3 rounded-xl cursor-pointer transition-all duration-150 relative flex flex-col border ${
        isSelected
          ? 'bg-[#eaf3f0]/55 border-[#164e3f] ring-1 ring-[#164e3f]'
          : 'bg-white border-[#e5e0d8] hover:border-[#1a1816]/45 hover:shadow-[0_4px_14px_rgba(26,24,22,0.06)]'
      }`}
    >
      <div className="relative mb-2.5">
        <LazyMiniCanvas
          canvasWidth={thumbWidth}
          canvasHeight={thumbHeight}
          scale={thumbScale}
          accent={tpl.accent}
          measureRef={measureRef}
        >
          <DocumentRenderer
            mode={mode}
            templateId={tpl.id}
            language={language}
            customization={customization}
            pageFormat={pageFormat}
            cv={cv}
            biodata={biodata}
            jobApp={jobApp}
            officeLetter={officeLetter}
            poster={poster}
            invoice={invoice}
          />
        </LazyMiniCanvas>

        {isSelected && (
          <div className="absolute top-2 left-2 w-6 h-6 bg-[#164e3f] text-white flex items-center justify-center rounded-full shadow-xs">
            <Check className="w-3.5 h-3.5" />
          </div>
        )}

        {/* Single Clean Preview Button (no duplicate buttons) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenPreview(tpl.id);
          }}
          title={isBn ? 'বড় করে প্রিভিউ দেখুন' : 'Preview template'}
          aria-label={isBn ? 'বড় করে প্রিভিউ দেখুন' : 'Preview template'}
          className="absolute top-2 right-2 px-2 py-1.5 min-h-[32px] rounded-lg bg-[#1a1816]/80 text-white text-[11px] font-medium inline-flex items-center gap-1 shadow-xs opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer hover:bg-[#164e3f]"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isBn ? 'প্রিভিউ' : 'Preview'}</span>
        </button>
      </div>

      <div className="px-0.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
              style={{ backgroundColor: tpl.accent }}
            />
            <h3 className="text-xs sm:text-[13px] font-semibold text-[#1a1816] truncate">
              {isBn ? tpl.nameBn : tpl.name}
            </h3>
          </div>
          <p className="hidden sm:line-clamp-1 text-xs text-[#635e56] mt-0.5 pl-4">
            {isBn ? tpl.descriptionBn : tpl.description}
          </p>
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUseTemplate(tpl.id);
            }}
            className={`flex-1 py-1.5 px-2.5 min-h-[36px] text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
              isSelected
                ? 'bg-[#164e3f] text-white'
                : 'bg-[#f8f6f1] text-[#1a1816] border border-[#e5e0d8] group-hover:bg-[#1a1816] group-hover:text-white group-hover:border-[#1a1816]'
            }`}
          >
            <span className="truncate">{isBn ? 'ব্যবহার করুন' : 'Use Template'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>

          {mode === 'invoice' && onInspectInvoiceCode && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspectInvoiceCode(tpl.id);
              }}
              title={
                isBn
                  ? 'এই ক্যাশ মেমো টেমপ্লেটের HTML / React কোড দেখুন'
                  : 'View HTML / React code'
              }
              aria-label={isBn ? 'কোড দেখুন' : 'View code'}
              className="p-2 min-h-[36px] min-w-[36px] text-xs font-semibold rounded-lg border border-[#e5e0d8] bg-white text-[#635e56] hover:border-[#164e3f] hover:text-[#164e3f] inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
});

interface TemplateGalleryProps {
  mode: AppMode;
  pageFormat: PageFormat;
  language: DocLanguage;
  cv: CVData;
  biodata: BiodataData;
  jobApp: JobAppData;
  officeLetter: OfficeLetterData;
  poster: PosterData;
  invoice: InvoiceData;
  selectedTemplateId: string;
  customization: DocCustomization;
  onSelectTemplate: (id: string) => void;
  onChangePageFormat: (fmt: PageFormat) => void;
  onChangePosterAspectRatio?: (ratio: PosterAspectRatio) => void;
  onInspectInvoiceCode?: (templateId: string) => void;
  onBackToPurpose: () => void;
  onContinueToEditor: (templateId?: string) => void;
}

export function TemplateGallery({
  mode,
  pageFormat,
  language,
  cv,
  biodata,
  jobApp,
  officeLetter,
  poster,
  invoice,
  selectedTemplateId,
  customization,
  onSelectTemplate,
  onChangePageFormat,
  onChangePosterAspectRatio,
  onInspectInvoiceCode,
  onBackToPurpose,
  onContinueToEditor,
}: TemplateGalleryProps) {
  const L = LABELS[language];
  const isBn = language === 'bn';
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewTemplateId, setPreviewTemplateId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [previewZoom, setPreviewZoom] = useState<'fit' | number>('fit');
  const [fitScale, setFitScale] = useState<number>(0.85);
  const [thumbScale, setThumbScale] = useState<number>(0.3);
  // Incremental rendering: only the first page of template cards (each a full
  // 794px A4 DOM scaled down) mounts up front; more load as you scroll.
  const GALLERY_PAGE_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState<number>(GALLERY_PAGE_SIZE);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const previewStageRef = useRef<HTMLDivElement>(null);
  const firstThumbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveCategory('all');
    setSearchQuery('');
    setPreviewTemplateId(null);
  }, [mode]);

  const templates = useMemo(() => getTemplatesForMode(mode), [mode]);
  const categories = useMemo<Record<string, string>>(() => {
    if (mode === 'cv') return L.ui.cvCategories;
    if (mode === 'biodata') return L.ui.biodataCategories;
    return isBn ? EXTRA_CATEGORIES_BN[mode] : EXTRA_CATEGORIES_EN[mode];
  }, [mode, isBn, L.ui.cvCategories, L.ui.biodataCategories]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((t) => {
      if (activeCategory !== 'all' && t.category !== activeCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.nameBn.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.descriptionBn.toLowerCase().includes(q)
      );
    });
  }, [templates, activeCategory, searchQuery]);

  useEffect(() => {
    setVisibleCount(GALLERY_PAGE_SIZE);
  }, [mode, activeCategory, searchQuery, pageFormat]);

  const visibleTemplates = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  // Load the next page of cards when the sentinel nears the viewport.
  // Re-observes on visibleCount change so a still-visible sentinel keeps loading.
  useEffect(() => {
    if (visibleCount >= filtered.length) return;
    const el = loadMoreRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisibleCount(filtered.length);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((c) => Math.min(filtered.length, c + GALLERY_PAGE_SIZE));
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleCount, filtered.length]);

  // Stable customization object for gallery thumbnails (clears custom accent so each template shows native palette)
  const galleryCustomization = useMemo<DocCustomization>(
    () => ({ ...customization, accentColor: '' }),
    [customization]
  );

  const previewCV = useMemo(() => {
    if (hasAnyCVData(cv)) return cv;
    if (pageFormat === '1-page') return isBn ? SAMPLE_CV_1P_BN : SAMPLE_CV_1P_EN;
    return isBn ? SAMPLE_CV_BN : SAMPLE_CV_EN;
  }, [cv, isBn, pageFormat]);

  const hasUserBiodata = useMemo(() => hasAnyBiodataData(biodata), [biodata]);
  const previewBiodata = useMemo(() => {
    if (hasUserBiodata) return biodata;
    if (pageFormat === '1-page') return isBn ? SAMPLE_BIODATA_1P_BN : SAMPLE_BIODATA_1P_EN;
    return isBn ? SAMPLE_BIODATA_BN : SAMPLE_BIODATA_EN;
  }, [biodata, hasUserBiodata, isBn, pageFormat]);

  const previewJobApp = useMemo(
    () => (hasAnyJobAppData(jobApp) ? jobApp : isBn ? SAMPLE_JOB_APP_BN : SAMPLE_JOB_APP_EN),
    [jobApp, isBn]
  );

  const previewOfficeLetter = useMemo(
    () =>
      hasAnyOfficeLetterData(officeLetter)
        ? officeLetter
        : isBn
        ? SAMPLE_OFFICE_LETTER_BN
        : SAMPLE_OFFICE_LETTER_EN,
    [officeLetter, isBn]
  );

  const hasUserPoster = useMemo(() => hasAnyPosterData(poster), [poster]);
  const samplePosterTolet = useMemo(
    () => (hasUserPoster ? poster : isBn ? SAMPLE_POSTER_TOLET_BN : SAMPLE_POSTER_TOLET_EN),
    [hasUserPoster, poster, isBn]
  );
  const samplePosterTuition = useMemo(
    () => (hasUserPoster ? poster : isBn ? SAMPLE_POSTER_TUITION_BN : SAMPLE_POSTER_TUITION_EN),
    [hasUserPoster, poster, isBn]
  );

  const previewInvoice = useMemo(
    () => (hasAnyInvoiceData(invoice) ? invoice : isBn ? SAMPLE_INVOICE_BN : SAMPLE_INVOICE_EN),
    [invoice, isBn]
  );

  // Memoized biodata variants so memoized TemplateCard doesn't receive fresh objects per render
  const biodataVariants = useMemo(
    () => ({
      default: previewBiodata,
      om: hasUserBiodata ? previewBiodata : { ...previewBiodata, invocationPreset: 'om' as const },
      durga: hasUserBiodata
        ? previewBiodata
        : { ...previewBiodata, invocationPreset: 'shri_durga_bn' as const },
      christian: hasUserBiodata
        ? previewBiodata
        : { ...previewBiodata, invocationPreset: 'christian_blessing' as const },
      buddhist: hasUserBiodata
        ? previewBiodata
        : { ...previewBiodata, invocationPreset: 'buddhist_namo' as const },
    }),
    [previewBiodata, hasUserBiodata]
  );

  const getThumbnailBiodata = useCallback(
    (tplId: string): BiodataData => {
      if (hasUserBiodata) return biodataVariants.default;
      if (
        tplId === 'sindoor-alpona-hindu' ||
        tplId === 'banarasi-crimson-gold' ||
        tplId === 'marigold-gaye-holud'
      ) {
        return biodataVariants.om;
      }
      if (tplId === 'shantiniketan-lotus' || tplId === 'kalighat-ivory-vermilion') {
        return biodataVariants.durga;
      }
      if (
        tplId === 'cathedral-ivory-gold' ||
        tplId === 'olive-chapel-sage' ||
        tplId === 'midnight-stella-christian' ||
        tplId === 'dove-pearl-minimal'
      ) {
        return biodataVariants.christian;
      }
      if (
        tplId === 'saffron-dharmachakra' ||
        tplId === 'bodhi-serenity-jade' ||
        tplId === 'chittagong-hill-weave' ||
        tplId === 'lotus-stupa-ivory'
      ) {
        return biodataVariants.buddhist;
      }
      return biodataVariants.default;
    },
    [hasUserBiodata, biodataVariants]
  );

  const headingByMode: Record<AppMode, { en: string; bn: string }> = {
    cv: { en: 'Bangladeshi CV Templates', bn: 'বাংলাদেশি সিভি টেমপ্লেট' },
    biodata: { en: 'Marriage Biodata Templates', bn: 'বিবাহের বায়োডাটা টেমপ্লেট' },
    job_app: { en: 'Job Application Templates', bn: 'চাকরির আবেদনপত্র টেমপ্লেট' },
    office_letter: { en: 'Office Letter Templates', bn: 'দরখাস্ত ও চিঠির টেমপ্লেট' },
    poster: { en: 'To-Let & Tuition Posters', bn: 'টু-লেট ও টিউশন পোস্টার' },
    invoice: { en: 'Invoice & Cash Memo Templates', bn: 'ইনভয়েস ও ক্যাশ মেমো টেমপ্লেট' },
  };

  const supportsPageFormatToggle = mode === 'cv' || mode === 'biodata';
  const posterSpec = getPosterAspectSpec(customization.posterAspectRatio);
  const thumbWidth = mode === 'poster' ? posterSpec.width : 794;
  const thumbHeight = mode === 'poster' ? posterSpec.height : 1077;
  const isWidePoster =
    mode === 'poster' &&
    (posterSpec.id === 'a4-landscape' || posterSpec.id === '16:9');

  // Single shared ResizeObserver measuring column width for the entire grid
  useEffect(() => {
    const el = firstThumbRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) {
        setThumbScale(el.clientWidth / thumbWidth);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [thumbWidth, filtered.length, visibleCount, isWidePoster]);

  const previewIndex = useMemo(
    () => (previewTemplateId ? filtered.findIndex((t) => t.id === previewTemplateId) : -1),
    [filtered, previewTemplateId]
  );
  const previewTemplate = useMemo(
    () => (previewTemplateId ? getTemplateById(mode, previewTemplateId) : null),
    [mode, previewTemplateId]
  );

  const openPreview = useCallback((id: string) => {
    setPreviewTemplateId(id);
    setIsFullscreen(false);
    setPreviewZoom('fit');
  }, []);

  const handleUseTemplate = useCallback(
    (id: string) => {
      onSelectTemplate(id);
      onContinueToEditor(id);
    },
    [onSelectTemplate, onContinueToEditor]
  );

  const handleCodeInspect = useCallback(
    (id: string) => {
      onSelectTemplate(id);
      onInspectInvoiceCode?.(id);
    },
    [onSelectTemplate, onInspectInvoiceCode]
  );

  useEffect(() => {
    if (!previewTemplateId) return;
    const el = previewStageRef.current;
    if (!el) return;
    const updateScale = () => {
      const pad = window.innerWidth < 640 ? 24 : 56;
      const availW = Math.max(240, el.clientWidth - pad);
      const next = Math.min(1.15, availW / thumbWidth);
      setFitScale(next);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [previewTemplateId, isFullscreen, thumbWidth]);

  useEffect(() => {
    if (!previewTemplateId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          setPreviewTemplateId(null);
        }
      } else if (e.key === 'ArrowLeft' && previewIndex > 0) {
        setPreviewTemplateId(filtered[previewIndex - 1].id);
      } else if (
        e.key === 'ArrowRight' &&
        previewIndex >= 0 &&
        previewIndex < filtered.length - 1
      ) {
        setPreviewTemplateId(filtered[previewIndex + 1].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewTemplateId, isFullscreen, previewIndex, filtered]);

  const effectivePreviewScale = previewZoom === 'fit' ? fitScale : previewZoom;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
      {/* Gallery Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#e5e0d8]">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBackToPurpose}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#635e56] hover:text-[#1a1816] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isBn ? 'সব ডকুমেন্ট' : 'All document types'}
          </button>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="editorial-heading text-3xl sm:text-4xl text-[#1a1816] leading-tight">
              {isBn ? headingByMode[mode].bn : headingByMode[mode].en}
            </h1>
            <span className="text-xs sm:text-sm text-[#635e56] tabular-nums">
              {isBn
                ? `${toBanglaDigits(filtered.length)} / ${toBanglaDigits(templates.length)}টি ডিজাইন`
                : `${filtered.length} of ${templates.length} templates`}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#635e56]">
            {mode === 'poster'
              ? isBn
                ? 'যেকোনো অনুপাত বেছে নিন — প্রিন্টের PDF বা সোশ্যাল মিডিয়ার PNG ডাউনলোড করুন।'
                : 'Choose any size ratio below — export print-ready PDF or crisp PNG.'
              : isBn
              ? 'যেকোনো ডিজাইনে ক্লিক করে সরাসরি এডিট শুরু করুন।'
              : 'Click any template to open the editor immediately, or preview full-size first.'}
          </p>
        </div>

        {/* Contextual Format Switcher */}
        {supportsPageFormatToggle && (
          <div className="inline-flex p-1 bg-[#f0ece4] border border-[#e5e0d8] rounded-lg self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => onChangePageFormat('1-page')}
              className={`px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                pageFormat === '1-page'
                  ? 'bg-white text-[#1a1816] shadow-xs'
                  : 'text-[#635e56] hover:text-[#1a1816]'
              }`}
            >
              {L.ui.onePageLabel}
            </button>
            <button
              type="button"
              onClick={() => onChangePageFormat('2-page')}
              className={`px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                pageFormat === '2-page'
                  ? 'bg-white text-[#1a1816] shadow-xs'
                  : 'text-[#635e56] hover:text-[#1a1816]'
              }`}
            >
              {L.ui.twoPageLabel}
            </button>
          </div>
        )}

        {mode === 'poster' && onChangePosterAspectRatio && (
          <div
            className="inline-flex p-1 bg-[#f0ece4] border border-[#e5e0d8] rounded-lg overflow-x-auto max-w-full no-scrollbar self-start md:self-auto shrink-0"
            role="group"
            aria-label="Poster aspect ratio"
          >
            {POSTER_ASPECT_RATIOS.map((spec) => {
              const active = posterSpec.id === spec.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => onChangePosterAspectRatio(spec.id)}
                  className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#164e3f] text-white'
                      : 'text-[#635e56] hover:text-[#1a1816]'
                  }`}
                >
                  {isBn ? spec.shortBn : spec.shortEn}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5">
          {Object.entries(categories).map(([key, label]) => {
            const isActive = activeCategory === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveCategory(key)}
                className={`px-3 py-1.5 min-h-[38px] text-xs sm:text-[13px] font-medium rounded-lg border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#1a1816] text-white border-[#1a1816]'
                    : 'bg-white text-[#635e56] border-[#e5e0d8] hover:border-[#1a1816] hover:text-[#1a1816]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#8c867c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? 'টেমপ্লেট খুঁজুন...' : 'Search templates...'}
            className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm bg-white border border-[#e5e0d8] rounded-lg text-[#1a1816] placeholder:text-[#9e978c] focus:outline-none focus:border-[#164e3f]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8c867c] hover:text-[#1a1816] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Responsive Lazy Template Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#e5e0d8] rounded-xl py-12 px-6 text-center space-y-2">
          <p className="text-sm font-semibold text-[#1a1816]">
            {isBn ? 'কোনো টেমপ্লেট পাওয়া যায়নি' : 'No matching templates found'}
          </p>
          <p className="text-xs text-[#635e56]">
            {isBn ? 'অন্য শব্দ দিয়ে খুঁজুন অথবা সব ক্যাটাগরি দেখুন।' : 'Try a different keyword or reset the category filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
            }}
            className="mt-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1a1816] text-white cursor-pointer"
          >
            {isBn ? 'সব টেমপ্লেট দেখুন' : 'Show all templates'}
          </button>
        </div>
      ) : (
        <div
          className={
            isWidePoster
              ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5'
              : 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-5'
          }
        >
          {visibleTemplates.map((tpl, idx) => (
            <TemplateCard
              key={tpl.id}
              tpl={tpl}
              mode={mode}
              language={language}
              pageFormat={pageFormat}
              isSelected={tpl.id === selectedTemplateId}
              thumbWidth={thumbWidth}
              thumbHeight={thumbHeight}
              thumbScale={thumbScale}
              measureRef={idx === 0 ? firstThumbRef : undefined}
              customization={galleryCustomization}
              cv={previewCV}
              biodata={getThumbnailBiodata(tpl.id)}
              jobApp={previewJobApp}
              officeLetter={previewOfficeLetter}
              poster={tpl.category === 'tuition' ? samplePosterTuition : samplePosterTolet}
              invoice={previewInvoice}
              onUseTemplate={handleUseTemplate}
              onOpenPreview={openPreview}
              onInspectInvoiceCode={onInspectInvoiceCode ? handleCodeInspect : undefined}
            />
          ))}
        </div>
      )}

      {/* Load-more sentinel + button (progressive gallery rendering) */}
      {visibleCount < filtered.length && (
        <div ref={loadMoreRef} className="flex justify-center pt-1 pb-2">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((c) => Math.min(filtered.length, c + GALLERY_PAGE_SIZE))
            }
            className="px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold rounded-lg bg-white text-[#1a1816] border border-[#e5e0d8] hover:border-[#1a1816] cursor-pointer transition-colors"
          >
            {isBn
              ? `আরো টেমপ্লেট দেখুন (${toBanglaDigits(filtered.length - visibleCount)})`
              : `Load more templates (${filtered.length - visibleCount} more)`}
          </button>
        </div>
      )}

      {/* Template Preview & Full-Screen Modal */}
      {previewTemplate && (
        <div
          className={`fixed inset-0 z-50 bg-[#1a1816]/75 backdrop-blur-xs flex items-center justify-center ${
            isFullscreen ? 'p-0' : 'p-2 sm:p-5'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={isBn ? previewTemplate.nameBn : previewTemplate.name}
          onClick={() => setPreviewTemplateId(null)}
        >
          <div
            className={`bg-white border border-[#e5e0d8] shadow-2xl flex flex-col overflow-hidden ${
              isFullscreen
                ? 'w-screen h-screen rounded-none'
                : 'w-full max-w-6xl h-[92dvh] rounded-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-[#e5e0d8] bg-[#f8f6f1] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
                  style={{ backgroundColor: previewTemplate.accent }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-semibold text-[#1a1816] truncate">
                      {isBn ? previewTemplate.nameBn : previewTemplate.name}
                    </h2>
                    {previewIndex >= 0 && (
                      <span className="text-xs text-[#635e56] tabular-nums shrink-0">
                        {isBn
                          ? `${toBanglaDigits(previewIndex + 1)} / ${toBanglaDigits(filtered.length)}`
                          : `${previewIndex + 1} / ${filtered.length}`}
                      </span>
                    )}
                  </div>
                  <p className="hidden sm:block text-xs text-[#635e56] truncate max-w-xl">
                    {isBn ? previewTemplate.descriptionBn : previewTemplate.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {supportsPageFormatToggle && (
                  <div className="hidden md:inline-flex p-0.5 bg-[#f0ece4] border border-[#e5e0d8] rounded-lg">
                    <button
                      type="button"
                      onClick={() => onChangePageFormat('1-page')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                        pageFormat === '1-page'
                          ? 'bg-white text-[#1a1816] shadow-xs'
                          : 'text-[#635e56] hover:text-[#1a1816]'
                      }`}
                    >
                      {L.ui.onePageLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangePageFormat('2-page')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                        pageFormat === '2-page'
                          ? 'bg-white text-[#1a1816] shadow-xs'
                          : 'text-[#635e56] hover:text-[#1a1816]'
                      }`}
                    >
                      {L.ui.twoPageLabel}
                    </button>
                  </div>
                )}

                <div className="inline-flex items-center bg-[#f0ece4] border border-[#e5e0d8] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewZoom((z) => {
                        const curr = z === 'fit' ? fitScale : z;
                        return Math.max(0.45, Number((curr - 0.15).toFixed(2)));
                      })
                    }
                    title={isBn ? 'ছোট করুন' : 'Zoom out'}
                    className="p-1.5 text-[#1a1816] hover:bg-white rounded-md cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewZoom((z) => (z === 'fit' ? 1 : 'fit'))}
                    className="px-2 py-1 text-xs font-semibold text-[#1a1816] hover:bg-white rounded-md cursor-pointer min-w-[46px] text-center tabular-nums"
                    title={isBn ? 'ফিট বা ১০০%' : 'Toggle Fit / 100%'}
                  >
                    {previewZoom === 'fit'
                      ? isBn
                        ? 'ফিট'
                        : 'Fit'
                      : `${Math.round(effectivePreviewScale * 100)}%`}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewZoom((z) => {
                        const curr = z === 'fit' ? fitScale : z;
                        return Math.min(1.5, Number((curr + 0.15).toFixed(2)));
                      })
                    }
                    title={isBn ? 'বড় করুন' : 'Zoom in'}
                    className="p-1.5 text-[#1a1816] hover:bg-white rounded-md cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFullscreen((v) => !v)}
                  title={isFullscreen ? 'Exit full screen' : 'Full screen'}
                  className="hidden sm:inline-flex p-2 rounded-lg border border-[#e5e0d8] bg-white text-[#1a1816] hover:border-[#1a1816] cursor-pointer transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewTemplateId(null)}
                  title={isBn ? 'বন্ধ করুন' : 'Close'}
                  aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
                  className="p-2 rounded-lg border border-[#e5e0d8] bg-white text-[#1a1816] hover:bg-[#f0ece4] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Preview Stage */}
            <div
              ref={previewStageRef}
              className="flex-1 overflow-auto studio-desk relative flex justify-center items-start py-5 sm:py-8 px-3 sm:px-6"
            >
              <div
                className="relative shrink-0 shadow-[0_12px_36px_rgba(26,24,22,0.18)] ring-1 ring-black/8 bg-white"
                style={{
                  width: `${Math.round(thumbWidth * effectivePreviewScale)}px`,
                  minHeight: `${Math.round(thumbHeight * effectivePreviewScale)}px`,
                }}
              >
                <div
                  className="origin-top-left"
                  style={{
                    width: `${thumbWidth}px`,
                    transform: `scale(${effectivePreviewScale})`,
                  }}
                >
                  <DocumentRenderer
                    mode={mode}
                    templateId={previewTemplate.id}
                    language={language}
                    customization={galleryCustomization}
                    pageFormat={pageFormat}
                    cv={previewCV}
                    biodata={getThumbnailBiodata(previewTemplate.id)}
                    jobApp={previewJobApp}
                    officeLetter={previewOfficeLetter}
                    poster={
                      previewTemplate.category === 'tuition'
                        ? samplePosterTuition
                        : samplePosterTolet
                    }
                    invoice={previewInvoice}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 sm:px-5 py-3 border-t border-[#e5e0d8] bg-[#f8f6f1] flex items-center justify-between gap-2.5 shrink-0 safe-bottom">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={previewIndex <= 0}
                  onClick={() => {
                    if (previewIndex > 0) setPreviewTemplateId(filtered[previewIndex - 1].id);
                  }}
                  className="px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#e5e0d8] bg-white text-[#1a1816] hover:border-[#1a1816] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">{isBn ? 'আগেরটি' : 'Previous'}</span>
                </button>
                <button
                  type="button"
                  disabled={previewIndex < 0 || previewIndex >= filtered.length - 1}
                  onClick={() => {
                    if (previewIndex >= 0 && previewIndex < filtered.length - 1) {
                      setPreviewTemplateId(filtered[previewIndex + 1].id);
                    }
                  }}
                  className="px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#e5e0d8] bg-white text-[#1a1816] hover:border-[#1a1816] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                >
                  <span className="hidden sm:inline">{isBn ? 'পরেরটি' : 'Next'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const id = previewTemplate.id;
                  setPreviewTemplateId(null);
                  handleUseTemplate(id);
                }}
                className="px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold rounded-lg bg-[#164e3f] hover:bg-[#123f33] text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>{isBn ? 'এই টেমপ্লেট ব্যবহার করুন' : 'Use This Template'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
