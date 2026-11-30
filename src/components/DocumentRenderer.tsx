import React, { Suspense, lazy, memo } from 'react';
import {
  AppMode,
  BiodataData,
  CVData,
  DocCustomization,
  DocLanguage,
  InvoiceData,
  JobAppData,
  OfficeLetterData,
  PageFormat,
  PosterData,
} from '../types/builder';

const LazyCVRenderer = lazy(() =>
  import('./templates/CVTemplates').then((m) => ({
    default: m.CVTemplateRenderer,
  }))
);

const LazyBiodataRenderer = lazy(() =>
  import('./templates/BiodataTemplates').then((m) => ({
    default: m.BiodataTemplateRenderer,
  }))
);

const LazyJobAppRenderer = lazy(() =>
  import('./templates/JobAppTemplates').then((m) => ({
    default: m.JobAppTemplateRenderer,
  }))
);

const LazyOfficeLetterRenderer = lazy(() =>
  import('./templates/OfficeLetterTemplates').then((m) => ({
    default: m.OfficeLetterTemplateRenderer,
  }))
);

const LazyPosterRenderer = lazy(() =>
  import('./templates/PosterTemplates').then((m) => ({
    default: m.PosterTemplateRenderer,
  }))
);

const LazyInvoiceRenderer = lazy(() =>
  import('./templates/InvoiceTemplates').then((m) => ({
    default: m.InvoiceTemplateRenderer,
  }))
);

export interface DocumentRendererProps {
  mode: AppMode;
  templateId: string;
  language: DocLanguage;
  customization?: DocCustomization;
  pageFormat?: PageFormat;
  cv: CVData;
  biodata: BiodataData;
  jobApp: JobAppData;
  officeLetter: OfficeLetterData;
  poster: PosterData;
  invoice: InvoiceData;
}

export const DocumentRenderer = memo(function DocumentRenderer({
  mode,
  templateId,
  language,
  customization,
  pageFormat,
  cv,
  biodata,
  jobApp,
  officeLetter,
  poster,
  invoice,
}: DocumentRendererProps) {
  const fallback = (
    <div className="a4-sheet flex flex-col justify-between p-12 bg-white">
      <div className="space-y-6 animate-pulse">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-2.5 flex-1">
            <div className="h-7 w-56 bg-[#f0ece4] rounded" />
            <div className="h-4 w-72 bg-[#f5f2eb] rounded" />
          </div>
          <div className="w-20 h-24 bg-[#f0ece4] rounded" />
        </div>
        <div className="h-px bg-[#eae5dc]" />
        <div className="space-y-3">
          <div className="h-3.5 w-36 bg-[#ece7de] rounded" />
          <div className="h-3 w-full bg-[#f5f2eb] rounded" />
          <div className="h-3 w-11/12 bg-[#f5f2eb] rounded" />
          <div className="h-3 w-4/5 bg-[#f5f2eb] rounded" />
        </div>
        <div className="space-y-3 pt-4">
          <div className="h-3.5 w-44 bg-[#ece7de] rounded" />
          <div className="h-3 w-full bg-[#f5f2eb] rounded" />
          <div className="h-3 w-10/12 bg-[#f5f2eb] rounded" />
        </div>
      </div>
    </div>
  );

  return (
    <div data-doc-lang={language} className="contents">
      <Suspense fallback={fallback}>
        {mode === 'cv' && (
          <LazyCVRenderer
            data={cv}
            templateId={templateId}
            language={language}
            customization={customization}
            pageFormat={pageFormat || '2-page'}
          />
        )}
        {mode === 'biodata' && (
          <LazyBiodataRenderer
            data={biodata}
            templateId={templateId}
            language={language}
            customization={customization}
            pageFormat={pageFormat || '2-page'}
          />
        )}
        {mode === 'job_app' && (
          <LazyJobAppRenderer
            data={jobApp}
            templateId={templateId}
            language={language}
            customization={customization}
          />
        )}
        {mode === 'office_letter' && (
          <LazyOfficeLetterRenderer
            data={officeLetter}
            templateId={templateId}
            language={language}
            customization={customization}
          />
        )}
        {mode === 'poster' && (
          <LazyPosterRenderer
            data={poster}
            templateId={templateId}
            language={language}
            customization={customization}
          />
        )}
        {mode === 'invoice' && (
          <LazyInvoiceRenderer
            data={invoice}
            templateId={templateId}
            language={language}
            customization={customization}
          />
        )}
      </Suspense>
    </div>
  );
});
