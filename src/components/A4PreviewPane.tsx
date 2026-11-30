import React, { useDeferredValue, useEffect, useRef, useState } from 'react';
import { Code2, LayoutGrid, SlidersHorizontal, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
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
  getPosterAspectSpec,
} from '../types/builder';
import { LABELS } from '../data/i18n';
import { getTemplateById } from '../data/templates';
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  applyPosterAutoFit,
  applySmartPageBreaks,
} from '../utils/pagination';
import { DocumentRenderer } from './DocumentRenderer';

let fontsLoadedOnce = false;
if (typeof document !== 'undefined' && document.fonts?.ready) {
  document.fonts.ready.then(() => {
    fontsLoadedOnce = true;
  });
}

interface A4PreviewPaneProps {
  mode: AppMode;
  pageFormat: PageFormat;
  language: DocLanguage;
  cv: CVData;
  biodata: BiodataData;
  jobApp: JobAppData;
  officeLetter: OfficeLetterData;
  poster: PosterData;
  invoice: InvoiceData;
  activeTemplateId: string;
  hasContent: boolean;
  customization: DocCustomization;
  onChangePageFormat: (fmt: PageFormat) => void;
  onChangePosterAspectRatio?: (ratio: PosterAspectRatio) => void;
  onOpenInvoiceCode?: () => void;
  onOpenTemplates: () => void;
  onOpenCustomize: () => void;
  onLoadSample: () => void;
}

export function A4PreviewPane({
  mode,
  pageFormat,
  language,
  cv,
  biodata,
  jobApp,
  officeLetter,
  poster,
  invoice,
  activeTemplateId,
  hasContent,
  customization,
  onChangePageFormat,
  onChangePosterAspectRatio,
  onOpenInvoiceCode,
  onOpenTemplates,
  onOpenCustomize,
  onLoadSample,
}: A4PreviewPaneProps) {
  const L = LABELS[language];
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Defer live preview projection so typing stays instant 60fps
  const deferredCv = useDeferredValue(cv);
  const deferredBiodata = useDeferredValue(biodata);
  const deferredJobApp = useDeferredValue(jobApp);
  const deferredOfficeLetter = useDeferredValue(officeLetter);
  const deferredPoster = useDeferredValue(poster);
  const deferredInvoice = useDeferredValue(invoice);
  const deferredCustomization = useDeferredValue(customization);

  const [fitScale, setFitScale] = useState(0.62);
  const [visibleWidth, setVisibleWidth] = useState(0);
  const [zoomMode, setZoomMode] = useState<'fit' | 'actual'>('fit');
  const [pageCount, setPageCount] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX);
  const [fitStatus, setFitStatus] = useState<'exact' | 'compressed' | 'overflow'>('exact');

  const activeTemplate = getTemplateById(mode, activeTemplateId);
  const supportsPageFormatToggle = mode === 'cv' || mode === 'biodata';
  const effectivePageFormat: PageFormat =
    mode === 'poster' ? '1-page' : supportsPageFormatToggle ? pageFormat : '2-page';
  const posterSpec = getPosterAspectSpec(deferredCustomization.posterAspectRatio);
  const targetWidth = mode === 'poster' ? posterSpec.width : A4_WIDTH_PX;
  const targetHeight = mode === 'poster' ? posterSpec.height : sheetHeight;

  // Pick only the active document slice so pagination effect doesn't re-run for inactive modes
  const activeDocSlice =
    mode === 'cv'
      ? deferredCv
      : mode === 'biodata'
      ? deferredBiodata
      : mode === 'job_app'
      ? deferredJobApp
      : mode === 'office_letter'
      ? deferredOfficeLetter
      : mode === 'poster'
      ? deferredPoster
      : deferredInvoice;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth <= 0) return;
      setVisibleWidth(el.clientWidth);
      const style = window.getComputedStyle(el);
      const padX =
        (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
      const avail = Math.max(200, el.clientWidth - padX - 2);
      setFitScale(Math.min(1, avail / targetWidth));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [targetWidth]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || visibleWidth <= 0) return;

    let cancelled = false;
    let rafId = 0;

    const runLayout = () => {
      if (cancelled || !sheetRef.current) return;
      if (mode === 'poster') {
        applyPosterAutoFit(sheetRef.current);
        setPageCount(1);
        setSheetHeight(posterSpec.height);
        setFitStatus('exact');
        return;
      }

      const result = applySmartPageBreaks(sheetRef.current, {
        replicatePageFrames: true,
        pageFormat: effectivePageFormat,
      });
      setPageCount(result.totalPages);
      setSheetHeight(result.contentHeight);
      setFitStatus(result.fitStatus);
    };

    // Short debounce + RAF prevents synchronous layout thrashing during rapid typing
    const timer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(runLayout);
    }, 65);

    if (!fontsLoadedOnce && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        fontsLoadedOnce = true;
        if (!cancelled) {
          window.requestAnimationFrame(runLayout);
        }
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    mode,
    effectivePageFormat,
    activeDocSlice,
    activeTemplateId,
    language,
    deferredCustomization,
    posterSpec.height,
    visibleWidth,
  ]);

  const scale = zoomMode === 'actual' ? 1 : fitScale;

  return (
    <div className="flex flex-col flex-1 lg:h-full min-w-0">
      {/* Clean Single-Row Studio Desk Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#f8f6f1] border-b border-[#e5e0d8] min-w-0 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0 text-xs">
          <span className="font-semibold text-[#1a1816] truncate max-w-[140px] sm:max-w-[200px]">
            {language === 'bn' ? activeTemplate.nameBn : activeTemplate.name}
          </span>
          <span className="text-[#b8b1a5]" aria-hidden="true">
            ·
          </span>
          <span className="text-[#635e56] tabular-nums whitespace-nowrap shrink-0">
            {mode === 'poster'
              ? language === 'bn'
                ? posterSpec.shortBn
                : posterSpec.shortEn
              : `A4 · ${pageCount} ${
                  language === 'bn' ? 'পৃষ্ঠা' : pageCount === 1 ? 'page' : 'pages'
                }`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {supportsPageFormatToggle && (
            <div
              className="inline-flex bg-[#f0ece4] border border-[#e5e0d8] rounded-lg p-0.5"
              role="group"
              aria-label="Page format"
            >
              <button
                type="button"
                onClick={() => onChangePageFormat('1-page')}
                className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                  pageFormat === '1-page'
                    ? 'bg-white text-[#1a1816] shadow-xs'
                    : 'text-[#635e56] hover:text-[#1a1816]'
                }`}
              >
                {language === 'bn' ? '১ পৃষ্ঠা' : '1-Page'}
              </button>
              <button
                type="button"
                onClick={() => onChangePageFormat('2-page')}
                className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                  pageFormat === '2-page'
                    ? 'bg-white text-[#1a1816] shadow-xs'
                    : 'text-[#635e56] hover:text-[#1a1816]'
                }`}
              >
                {language === 'bn' ? '২ পৃষ্ঠা' : '2-Page'}
              </button>
            </div>
          )}

          {mode === 'poster' && onChangePosterAspectRatio && (
            <select
              value={posterSpec.id}
              onChange={(e) =>
                onChangePosterAspectRatio(e.target.value as PosterAspectRatio)
              }
              aria-label={language === 'bn' ? 'পোস্টারের সাইজ' : 'Poster aspect ratio'}
              className="px-2 py-1 text-xs font-semibold text-[#1a1816] bg-white border border-[#d6d0c6] rounded-lg cursor-pointer"
            >
              {POSTER_ASPECT_RATIOS.map((spec) => (
                <option key={spec.id} value={spec.id}>
                  {language === 'bn' ? spec.shortBn : spec.shortEn}
                </option>
              ))}
            </select>
          )}

          {mode === 'invoice' && onOpenInvoiceCode && (
            <button
              type="button"
              onClick={onOpenInvoiceCode}
              className="px-2.5 py-1.5 text-xs font-semibold text-[#1a1816] bg-white border border-[#e5e0d8] rounded-lg hover:border-[#164e3f] hover:text-[#164e3f] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'কোড' : 'Code'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenTemplates}
            className="px-2.5 py-1.5 text-xs font-medium text-[#1a1816] bg-white border border-[#e5e0d8] rounded-lg hover:border-[#1a1816] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#635e56]" />
            <span className="hidden sm:inline">{language === 'bn' ? 'টেমপ্লেট' : 'Templates'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="px-2.5 py-1.5 text-xs font-semibold text-[#164e3f] bg-[#eaf3f0] border border-[#164e3f]/20 rounded-lg hover:border-[#164e3f] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {language === 'bn' ? 'কাস্টমাইজ' : 'Customize'}
            </span>
          </button>

          <div className="inline-flex bg-[#f0ece4] border border-[#e5e0d8] rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setZoomMode('fit')}
              className={`px-2 py-1 text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                zoomMode === 'fit'
                  ? 'bg-white text-[#1a1816] shadow-xs'
                  : 'text-[#635e56] hover:text-[#1a1816]'
              }`}
              title={L.ui.fitWidth}
            >
              <ZoomOut className="w-3 h-3" />
              <span className="hidden sm:inline">{L.ui.fitWidth}</span>
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('actual')}
              className={`px-2 py-1 text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                zoomMode === 'actual'
                  ? 'bg-white text-[#1a1816] shadow-xs'
                  : 'text-[#635e56] hover:text-[#1a1816]'
              }`}
              title={L.ui.actualSize}
            >
              <ZoomIn className="w-3 h-3" />
              <span className="hidden sm:inline">100%</span>
            </button>
          </div>
        </div>
      </div>

      {/* Gentle 1-Page Overflow Notice (CV & Biodata only) */}
      {supportsPageFormatToggle && pageFormat === '1-page' && fitStatus === 'overflow' && (
        <div className="px-4 py-2 bg-[#fdf6e7] border-b border-[#e8d5a8] flex items-center justify-between gap-2 text-xs text-[#734a0a]">
          <span className="truncate">
            {language === 'bn'
              ? 'তথ্য ১ পৃষ্ঠার বেশি হয়ে গেছে — কিছু অংশ কমান অথবা ২ পৃষ্ঠায় যান।'
              : 'Content exceeds 1 page — trim a few lines or switch to 2-Page.'}
          </span>
          <button
            type="button"
            onClick={() => onChangePageFormat('2-page')}
            className="px-2.5 py-1 text-xs font-semibold bg-[#1a1816] text-white rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            {language === 'bn' ? '২ পৃষ্ঠা চালু করুন' : 'Switch to 2-Page'}
          </button>
        </div>
      )}

      {/* Subtle Sample Nudge when completely empty */}
      {!hasContent && (
        <div className="px-4 py-2 bg-white border-b border-[#e5e0d8] flex items-center justify-between gap-2 text-xs text-[#635e56]">
          <span className="truncate">
            {language === 'bn'
              ? 'বাম পাশে তথ্য লিখুন অথবা এক ক্লিকে নমুনা তথ্য দেখুন।'
              : 'Start typing on the left or preview with sample details.'}
          </span>
          <button
            type="button"
            onClick={onLoadSample}
            className="px-2.5 py-1 text-xs font-semibold bg-[#f8f6f1] border border-[#d6d0c6] hover:border-[#1a1816] rounded-md text-[#1a1816] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#164e3f]" />
            {L.ui.loadSample}
          </button>
        </div>
      )}

      {/* Scaled A4 Paper Canvas */}
      <div
        ref={containerRef}
        className={`flex-1 studio-desk p-3 sm:p-6 pb-24 lg:pb-8 ${
          zoomMode === 'actual'
            ? 'overflow-x-auto lg:overflow-auto'
            : 'overflow-visible lg:overflow-auto'
        }`}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div
          className="mx-auto bg-white shadow-[0_8px_30px_rgba(26,24,22,0.12)] ring-1 ring-black/6 overflow-hidden"
          style={{
            width: `${Math.floor(targetWidth * scale)}px`,
            height: `${Math.ceil(targetHeight * scale)}px`,
            position: 'relative',
          }}
        >
          <div
            ref={sheetRef}
            className="origin-top-left bg-white relative"
            style={{
              width: `${targetWidth}px`,
              transform: `scale(${scale})`,
            }}
          >
            <DocumentRenderer
              mode={mode}
              templateId={activeTemplateId}
              language={language}
              customization={deferredCustomization}
              pageFormat={effectivePageFormat}
              cv={deferredCv}
              biodata={deferredBiodata}
              jobApp={deferredJobApp}
              officeLetter={deferredOfficeLetter}
              poster={deferredPoster}
              invoice={deferredInvoice}
            />

            {Array.from({ length: Math.max(0, pageCount - 1) }).map((_, idx) => {
              const y = (idx + 1) * A4_HEIGHT_PX;
              return (
                <div
                  key={idx}
                  className="a4-page-guide pointer-events-none absolute left-0 right-0 flex items-center justify-center"
                  style={{ top: `${y - 8}px`, height: '16px', zIndex: 30 }}
                >
                  <div className="w-full h-[14px] bg-[#eae5dc] border-y border-[#d6d0c6] flex items-center justify-center">
                    <span className="bg-[#1a1816] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full tracking-wide">
                      {language === 'bn' ? `পৃষ্ঠা ${idx + 2}` : `Page ${idx + 2}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
