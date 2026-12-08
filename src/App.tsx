import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Download,
  Eye,
  FileDown,
  FileEdit,
  ImageDown,
  LayoutGrid,
  Loader2,
  Lock,
  MoreHorizontal,
  Printer,
  SkipForward,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AppMode,
  CustomSectionEntry,
  DocCustomization,
  DocLanguage,
  InvoiceData,
  JobAppData,
  OfficeLetterData,
  PageFormat,
  PosterAspectRatio,
  PosterData,
  WorkspaceState,
  getPosterAspectSpec,
} from './types/builder';
import { LABELS } from './data/i18n';
import {
  buildCvAutofillForInvoice,
  buildCvAutofillForJobApp,
  buildCvAutofillForOfficeLetter,
  clearWorkspaceStorage,
  createDefaultCustomization,
  createDefaultWorkspace,
  downloadWorkspaceBackup,
  hasAnyCVData,
  hasAnyDataForMode,
  hasAnyInvoiceData,
  hasText,
  loadWorkspaceFromStorage,
  parseBackupFile,
  saveWorkspaceToStorage,
} from './utils/storage';
import { exportElementToA4Pdf, exportElementToPng } from './utils/pdfExport';
import { PencilLogoMark } from './components/SketchChrome';
import { ModeStep } from './components/steps/ModeStep';
import { DocumentRenderer } from './components/DocumentRenderer';

// Heavy editor/gallery surfaces are code-split: they load only when their
// stage is reached, keeping them out of the initial bundle. Sample datasets
// are likewise imported on demand (see handleLoadSample).
const CVSteps = lazy(() => import('./components/steps/CVSteps').then((m) => ({ default: m.CVSteps })));
const BiodataSteps = lazy(() =>
  import('./components/steps/BiodataSteps').then((m) => ({ default: m.BiodataSteps }))
);
const JobAppSteps = lazy(() =>
  import('./components/steps/JobAppSteps').then((m) => ({ default: m.JobAppSteps }))
);
const OfficeLetterSteps = lazy(() =>
  import('./components/steps/OfficeLetterSteps').then((m) => ({ default: m.OfficeLetterSteps }))
);
const PosterSteps = lazy(() =>
  import('./components/steps/PosterSteps').then((m) => ({ default: m.PosterSteps }))
);
const InvoiceSteps = lazy(() =>
  import('./components/steps/InvoiceSteps').then((m) => ({ default: m.InvoiceSteps }))
);
const TemplateGallery = lazy(() =>
  import('./components/TemplateGallery').then((m) => ({ default: m.TemplateGallery }))
);
const CustomizePanel = lazy(() =>
  import('./components/CustomizePanel').then((m) => ({ default: m.CustomizePanel }))
);
const A4PreviewPane = lazy(() =>
  import('./components/A4PreviewPane').then((m) => ({ default: m.A4PreviewPane }))
);
const InvoiceCodeModal = lazy(() =>
  import('./components/InvoiceCodeModal').then((m) => ({ default: m.InvoiceCodeModal }))
);

import privacyLockImg from './assets/images/sketch_privacy_lock_1795659050240.jpg';

type AppStage = 'purpose' | 'templates' | 'editor';
type ExportSurface = 'capture' | 'print' | null;

const PRIVACY_ILLUS_SRC = privacyLockImg;

function getStepsForMode(
  mode: AppMode,
  language: DocLanguage,
  activeFormat: PageFormat
): string[] {
  const L = LABELS[language];
  const isBn = language === 'bn';
  switch (mode) {
    case 'cv':
      return activeFormat === '1-page' ? L.ui.cvSteps1P : L.ui.cvSteps2P;
    case 'biodata':
      return activeFormat === '1-page' ? L.ui.biodataSteps1P : L.ui.biodataSteps2P;
    case 'job_app':
      return isBn
        ? ['আবেদনকারী ও প্রাপক', 'বিষয় ও বক্তব্য', 'সংযুক্তি ও স্বাক্ষর', 'কাস্টমাইজ ও PDF']
        : ['Applicant & Recipient', 'Subject & Letter', 'Enclosures & Sign', 'Customize & PDF'];
    case 'office_letter':
      return isBn
        ? ['ধরন ও লেটারহেড', 'প্রাপক ও মূল চিঠি', 'স্বাক্ষর ও অনুলিপি', 'কাস্টমাইজ ও PDF']
        : ['Type & Letterhead', 'Recipient & Body', 'Sender, CC & Sign', 'Customize & PDF'];
    case 'poster':
      return isBn
        ? ['সাইজ, শিরোনাম ও ভাড়া', 'বিস্তারিত ও ছবি', 'ঠিকানা ও যোগাযোগ', 'কাস্টমাইজ ও ডাউনলোড']
        : ['Size, Headline & Rent', 'Specs & Photo', 'Contact & Options', 'Customize & Export'];
    case 'invoice':
      return isBn
        ? ['ব্যবসা ও ধরন', 'ক্রেতা ও পণ্য', 'ভ্যাট, পেমেন্ট ও স্বাক্ষর', 'কাস্টমাইজ ও PDF']
        : ['Business & Type', 'Client & Items', 'Totals & Payment', 'Customize & PDF'];
  }
}

function getActiveCustomization(w: WorkspaceState): DocCustomization {
  switch (w.mode) {
    case 'cv':
      return w.cvStyle;
    case 'biodata':
      return w.biodataStyle;
    case 'job_app':
      return w.jobAppStyle;
    case 'office_letter':
      return w.officeLetterStyle;
    case 'poster':
      return w.posterStyle;
    case 'invoice':
      return w.invoiceStyle;
  }
}

function getActiveTemplateId(w: WorkspaceState): string {
  switch (w.mode) {
    case 'cv':
      return w.cvTemplateId;
    case 'biodata':
      return w.biodataTemplateId;
    case 'job_app':
      return w.jobAppTemplateId;
    case 'office_letter':
      return w.officeLetterTemplateId;
    case 'poster':
      return w.posterTemplateId;
    case 'invoice':
      return w.invoiceTemplateId;
  }
}

function getActiveCustomSections(w: WorkspaceState): CustomSectionEntry[] {
  switch (w.mode) {
    case 'cv':
      return w.cv.customSections || [];
    case 'biodata':
      return w.biodata.customSections || [];
    case 'job_app':
      return w.jobApp.customSections || [];
    case 'office_letter':
      return w.officeLetter.customSections || [];
    case 'poster':
      return w.poster.customSections || [];
    case 'invoice':
      return w.invoice.customSections || [];
  }
}

function getActivePhotoState(w: WorkspaceState): { hasPhoto: boolean; showPhoto: boolean } {
  switch (w.mode) {
    case 'cv':
      return { hasPhoto: Boolean(w.cv.photo), showPhoto: w.cv.showPhoto };
    case 'biodata':
      return { hasPhoto: Boolean(w.biodata.photo), showPhoto: w.biodata.showPhoto };
    case 'poster':
      return { hasPhoto: Boolean(w.poster.photo), showPhoto: w.poster.showPhoto };
    case 'office_letter':
      return { hasPhoto: Boolean(w.officeLetter.orgLogo), showPhoto: w.officeLetter.showLogo };
    case 'invoice':
      return { hasPhoto: Boolean(w.invoice.logo), showPhoto: w.invoice.showLogo };
    default:
      return { hasPhoto: false, showPhoto: false };
  }
}

/**
 * Waits until a lazy-loaded `.a4-sheet` is rendered inside a transient export/print container.
 */
function waitForMountedSheet(
  ref: React.RefObject<HTMLDivElement | null>,
  timeoutMs = 5000
): Promise<HTMLElement> {
  return new Promise((resolve, reject) => {
    const start = performance.now();

    const tick = () => {
      const container = ref.current;
      const sheet = container?.querySelector('.a4-sheet') as HTMLElement | null;
      if (container && sheet && sheet.offsetHeight > 0) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve(container));
        });
        return;
      }

      if (performance.now() - start > timeoutMs) {
        reject(new Error('Document render timed out before export.'));
        return;
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  });
}

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() =>
    loadWorkspaceFromStorage()
  );
  const [stage, setStage] = useState<AppStage>('purpose');
  const [editorStep, setEditorStep] = useState<number>(0);
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [showUtilityMenu, setShowUtilityMenu] = useState<boolean>(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState<boolean>(false);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [codeModalTemplateId, setCodeModalTemplateId] = useState<string | null>(null);
  const [invoiceCodeSample, setInvoiceCodeSample] = useState<InvoiceData | null>(null);
  const [exportSurface, setExportSurface] = useState<ExportSurface>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [toast, setToast] = useState<{ text: string; tone?: 'ok' | 'err' } | null>(null);

  const pdfCaptureRef = useRef<HTMLDivElement>(null);
  const printRootRef = useRef<HTMLDivElement>(null);
  const utilityMenuRef = useRef<HTMLDivElement>(null);

  const L = LABELS[workspace.language];
  const isBn = workspace.language === 'bn';

  const activeFormat: PageFormat =
    workspace.mode === 'cv'
      ? workspace.cvFormat
      : workspace.mode === 'biodata'
      ? workspace.biodataFormat
      : workspace.mode === 'poster'
      ? '1-page'
      : '2-page';

  const steps = getStepsForMode(workspace.mode, workspace.language, activeFormat);
  const customizeStepIndex = steps.length - 1;
  const safeEditorStep = Math.min(editorStep, customizeStepIndex);

  const activeCustomization = getActiveCustomization(workspace);
  const activeTemplateId = getActiveTemplateId(workspace);
  const activeCustomSections = getActiveCustomSections(workspace);
  const activePhotoState = getActivePhotoState(workspace);
  const hasSavedDraft = hasAnyDataForMode(workspace, workspace.mode);
  const hasCvData = hasAnyCVData(workspace.cv);
  const posterSpec = getPosterAspectSpec(workspace.posterStyle.posterAspectRatio);

  const draftModes = useMemo<Record<AppMode, boolean>>(
    () => ({
      cv: hasAnyDataForMode(workspace, 'cv'),
      biodata: hasAnyDataForMode(workspace, 'biodata'),
      job_app: hasAnyDataForMode(workspace, 'job_app'),
      office_letter: hasAnyDataForMode(workspace, 'office_letter'),
      poster: hasAnyDataForMode(workspace, 'poster'),
      invoice: hasAnyDataForMode(workspace, 'invoice'),
    }),
    [workspace]
  );

  useEffect(() => {
    document.documentElement.lang = workspace.language === 'bn' ? 'bn' : 'en';
  }, [workspace.language]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveWorkspaceToStorage(workspace);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [workspace]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Close utility popover on outside click or Escape
  useEffect(() => {
    if (!showUtilityMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (utilityMenuRef.current && !utilityMenuRef.current.contains(e.target as Node)) {
        setShowUtilityMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUtilityMenu(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showUtilityMenu]);

  const notify = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone });
  }, []);

  const goToStage = useCallback((nextStage: AppStage, targetEditorStep?: number) => {
    setStage(nextStage);
    setShowUtilityMenu(false);
    if (typeof targetEditorStep === 'number') {
      setEditorStep(targetEditorStep);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToEditorStep = useCallback(
    (idx: number) => {
      setEditorStep(Math.max(0, Math.min(customizeStepIndex, idx)));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [customizeStepIndex]
  );

  const switchMobilePane = useCallback((pane: 'edit' | 'preview') => {
    setMobilePane(pane);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setMode = useCallback(
    (mode: AppMode) => {
      setWorkspace((prev) => {
        const nextFormat: PageFormat =
          mode === 'cv'
            ? prev.cvFormat
            : mode === 'biodata'
            ? prev.biodataFormat
            : mode === 'poster'
            ? '1-page'
            : '2-page';
        const nextStepsLen = getStepsForMode(mode, prev.language, nextFormat).length;
        const nextMax = nextStepsLen - 1;
        setEditorStep((s) => (s === customizeStepIndex ? nextMax : Math.min(s, nextMax)));
        return { ...prev, mode };
      });
    },
    [customizeStepIndex]
  );

  const handleOpenTemplatesForMode = useCallback(
    (nextMode: AppMode) => {
      setMode(nextMode);
      goToStage('templates');
    },
    [setMode, goToStage]
  );

  const handleResumeDraftForMode = useCallback(
    (nextMode: AppMode) => {
      setMode(nextMode);
      setMobilePane('edit');
      goToStage('editor', 0);
    },
    [setMode, goToStage]
  );

  const setPageFormat = useCallback(
    (fmt: PageFormat) => {
      const wasOnCustomize = safeEditorStep === customizeStepIndex;
      const nextCustomizeIndex = fmt === '1-page' ? 3 : 4;
      setWorkspace((prev) =>
        prev.mode === 'cv'
          ? { ...prev, cvFormat: fmt }
          : prev.mode === 'biodata'
          ? { ...prev, biodataFormat: fmt }
          : { ...prev, cvFormat: fmt, biodataFormat: fmt }
      );
      setEditorStep((prevStep) => {
        if (wasOnCustomize) return nextCustomizeIndex;
        return Math.min(prevStep, nextCustomizeIndex);
      });
    },
    [safeEditorStep, customizeStepIndex]
  );

  const setLanguage = useCallback((language: DocLanguage) => {
    setWorkspace((prev) => ({ ...prev, language }));
  }, []);

  const setPosterAspectRatio = useCallback((posterAspectRatio: PosterAspectRatio) => {
    setWorkspace((prev) => ({
      ...prev,
      posterStyle: { ...prev.posterStyle, posterAspectRatio },
    }));
  }, []);

  const handleSelectTemplate = useCallback((id: string) => {
    setWorkspace((prev) => {
      switch (prev.mode) {
        case 'cv':
          return { ...prev, cvTemplateId: id };
        case 'job_app':
          return { ...prev, jobAppTemplateId: id };
        case 'office_letter':
          return { ...prev, officeLetterTemplateId: id };
        case 'poster':
          return { ...prev, posterTemplateId: id };
        case 'invoice':
          return { ...prev, invoiceTemplateId: id };
        case 'biodata': {
          const curPreset = prev.biodata.invocationPreset;
          let nextPreset = curPreset;
          if (curPreset !== 'custom' && curPreset !== 'none') {
            if (
              id === 'sindoor-alpona-hindu' ||
              id === 'banarasi-crimson-gold' ||
              id === 'marigold-gaye-holud'
            ) {
              nextPreset = 'om';
            } else if (id === 'shantiniketan-lotus' || id === 'kalighat-ivory-vermilion') {
              nextPreset = 'shri_durga_bn';
            } else if (
              id === 'cathedral-ivory-gold' ||
              id === 'olive-chapel-sage' ||
              id === 'midnight-stella-christian' ||
              id === 'dove-pearl-minimal'
            ) {
              nextPreset = 'christian_blessing';
            } else if (
              id === 'saffron-dharmachakra' ||
              id === 'bodhi-serenity-jade' ||
              id === 'chittagong-hill-weave' ||
              id === 'lotus-stupa-ivory'
            ) {
              nextPreset = 'buddhist_namo';
            } else if (
              id === 'islamic-geometric' ||
              id === 'andalusian-zellij-arch' ||
              id === 'mughal-arch-palace'
            ) {
              if (
                curPreset === 'om' ||
                curPreset === 'shri_durga_bn' ||
                curPreset === 'christian_blessing' ||
                curPreset === 'buddhist_namo'
              ) {
                nextPreset = prev.language === 'bn' ? 'bismillah_ar_bn' : 'bismillah_ar_en';
              }
            }
          }
          return {
            ...prev,
            biodataTemplateId: id,
            biodata:
              nextPreset !== curPreset
                ? { ...prev.biodata, invocationPreset: nextPreset }
                : prev.biodata,
          };
        }
      }
    });
  }, []);

  const updateActiveCustomization = useCallback((next: DocCustomization) => {
    setWorkspace((prev) => {
      switch (prev.mode) {
        case 'cv':
          return { ...prev, cvStyle: next };
        case 'biodata':
          return { ...prev, biodataStyle: next };
        case 'job_app':
          return { ...prev, jobAppStyle: next };
        case 'office_letter':
          return { ...prev, officeLetterStyle: next };
        case 'poster':
          return { ...prev, posterStyle: next };
        case 'invoice':
          return { ...prev, invoiceStyle: next };
      }
    });
  }, []);

  const updateCustomSections = useCallback((next: CustomSectionEntry[]) => {
    setWorkspace((prev) => {
      switch (prev.mode) {
        case 'cv':
          return { ...prev, cv: { ...prev.cv, customSections: next } };
        case 'biodata':
          return { ...prev, biodata: { ...prev.biodata, customSections: next } };
        case 'job_app':
          return { ...prev, jobApp: { ...prev.jobApp, customSections: next } };
        case 'office_letter':
          return { ...prev, officeLetter: { ...prev.officeLetter, customSections: next } };
        case 'poster':
          return { ...prev, poster: { ...prev.poster, customSections: next } };
        case 'invoice':
          return { ...prev, invoice: { ...prev.invoice, customSections: next } };
      }
    });
  }, []);

  const toggleActivePhoto = useCallback(() => {
    setWorkspace((prev) => {
      switch (prev.mode) {
        case 'cv':
          return { ...prev, cv: { ...prev.cv, showPhoto: !prev.cv.showPhoto } };
        case 'biodata':
          return { ...prev, biodata: { ...prev.biodata, showPhoto: !prev.biodata.showPhoto } };
        case 'poster':
          return { ...prev, poster: { ...prev.poster, showPhoto: !prev.poster.showPhoto } };
        case 'office_letter':
          return {
            ...prev,
            officeLetter: { ...prev.officeLetter, showLogo: !prev.officeLetter.showLogo },
          };
        case 'invoice':
          return { ...prev, invoice: { ...prev.invoice, showLogo: !prev.invoice.showLogo } };
        default:
          return prev;
      }
    });
  }, []);

  const openInvoiceCodeModal = useCallback(
    (tplId: string) => {
      setCodeModalTemplateId(tplId);
      if (!hasAnyInvoiceData(workspace.invoice)) {
        // Sample invoice data loads on demand instead of in the initial bundle.
        void import('./data/extraSamples')
          .then((m) =>
            setInvoiceCodeSample(workspace.language === 'bn' ? m.SAMPLE_INVOICE_BN : m.SAMPLE_INVOICE_EN)
          )
          .catch(() => undefined);
      }
    },
    [workspace.invoice, workspace.language]
  );

  const handleLoadSample = async () => {
    const current = workspace;
    try {
      if (current.mode === 'cv' || current.mode === 'biodata') {
        const samples = await import('./data/samples');
        if (current.mode === 'cv') {
          const sample =
            current.cvFormat === '1-page'
              ? current.language === 'bn'
                ? samples.SAMPLE_CV_1P_BN
                : samples.SAMPLE_CV_1P_EN
              : current.language === 'bn'
              ? samples.SAMPLE_CV_BN
              : samples.SAMPLE_CV_EN;
          setWorkspace((prev) => ({ ...prev, cv: structuredClone(sample) }));
        } else {
          const sample =
            current.biodataFormat === '1-page'
              ? current.language === 'bn'
                ? samples.SAMPLE_BIODATA_1P_BN
                : samples.SAMPLE_BIODATA_1P_EN
              : current.language === 'bn'
              ? samples.SAMPLE_BIODATA_BN
              : samples.SAMPLE_BIODATA_EN;
          setWorkspace((prev) => ({
            ...prev,
            biodata: {
              ...structuredClone(sample),
              invocationPreset: prev.biodata.invocationPreset,
            },
          }));
        }
      } else {
        const { getSampleForExtraMode } = await import('./data/extraSamples');
        if (current.mode === 'job_app') {
          setWorkspace((prev) => ({
            ...prev,
            jobApp: getSampleForExtraMode('job_app', prev.language) as JobAppData,
          }));
        } else if (current.mode === 'office_letter') {
          setWorkspace((prev) => ({
            ...prev,
            officeLetter: getSampleForExtraMode('office_letter', prev.language) as OfficeLetterData,
          }));
        } else if (current.mode === 'poster') {
          setWorkspace((prev) => ({
            ...prev,
            poster: getSampleForExtraMode('poster', prev.language) as PosterData,
          }));
        } else {
          setWorkspace((prev) => ({
            ...prev,
            invoice: getSampleForExtraMode('invoice', prev.language) as InvoiceData,
          }));
        }
      }
      notify(isBn ? 'নমুনা তথ্য লোড হয়েছে।' : 'Bangladeshi sample data loaded.');
    } catch {
      notify(isBn ? 'নমুনা লোড করা যায়নি।' : 'Could not load sample data.', 'err');
    }
  };

  const handleFillJobAppFromCv = () => {
    setWorkspace((prev) => ({
      ...prev,
      jobApp: buildCvAutofillForJobApp(prev.cv, prev.jobApp),
    }));
    notify(
      isBn
        ? 'আপনার সিভি থেকে নাম, ফোন, ইমেইল ও ঠিকানা বসানো হয়েছে।'
        : 'Filled applicant details from your saved CV.'
    );
  };

  const handleFillOfficeLetterFromCv = () => {
    setWorkspace((prev) => ({
      ...prev,
      officeLetter: buildCvAutofillForOfficeLetter(prev.cv, prev.officeLetter),
    }));
    notify(
      isBn
        ? 'আপনার সিভি থেকে প্রেরকের তথ্য বসানো হয়েছে।'
        : 'Filled sender details from your saved CV.'
    );
  };

  const handleFillInvoiceFromCv = () => {
    setWorkspace((prev) => ({
      ...prev,
      invoice: buildCvAutofillForInvoice(prev.cv, prev.invoice),
    }));
    notify(
      isBn
        ? 'আপনার সিভি থেকে যোগাযোগ ও স্বাক্ষর তথ্য বসানো হয়েছে।'
        : 'Filled business contact & signature from your saved CV.'
    );
  };

  const handleDownloadBackup = () => {
    downloadWorkspaceBackup(workspace);
    notify(
      isBn
        ? 'ব্যক্তিগত ব্যাকআপ (.json) ডাউনলোড হয়েছে।'
        : 'Private backup (.json) downloaded.'
    );
  };

  const handleRestoreBackup = async (file: File) => {
    try {
      const restored = await parseBackupFile(file);
      setWorkspace(restored);
      setStage('editor');
      setEditorStep(0);
      setShowPrivacyModal(false);
      notify(
        restored.language === 'bn'
          ? 'আপনার ব্যাকআপ সফলভাবে ফিরিয়ে আনা হয়েছে।'
          : 'Private backup restored.'
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Could not restore this backup file.',
        'err'
      );
    }
  };

  const handleConfirmClearAll = () => {
    clearWorkspaceStorage();
    setWorkspace((prev) => ({
      ...createDefaultWorkspace(),
      mode: prev.mode,
      language: prev.language,
      cvFormat: prev.cvFormat,
      biodataFormat: prev.biodataFormat,
    }));
    setStage('purpose');
    setEditorStep(0);
    setShowClearConfirm(false);
    setShowPrivacyModal(false);
    notify(
      isBn
        ? 'এই ব্রাউজার থেকে আপনার সব ব্যক্তিগত তথ্য মুছে ফেলা হয়েছে।'
        : 'Everything has been cleared cleanly from this browser.'
    );
  };

  const handleExportPdf = async () => {
    if (isExporting || isExportingPng) return;

    setIsExporting(true);
    setExportSurface('capture');
    try {
      const captureNode = await waitForMountedSheet(pdfCaptureRef);

      const clean = (s: string) =>
        s
          .trim()
          .replace(/[\\/:*?"<>|]+/g, '')
          .replace(/\s+/g, '-');

      let fileName = 'Kagoj-Document.pdf';
      switch (workspace.mode) {
        case 'cv': {
          const base = hasText(workspace.cv.fullName) ? clean(workspace.cv.fullName) : 'Kagoj';
          fileName = `${base}-CV-${workspace.cvFormat === '1-page' ? '1-Page' : '2-Page'}.pdf`;
          break;
        }
        case 'biodata': {
          const base = hasText(workspace.biodata.fullName)
            ? clean(workspace.biodata.fullName)
            : 'Kagoj';
          fileName = `${base}-Marriage-Biodata-${
            workspace.biodataFormat === '1-page' ? '1-Page' : '2-Page'
          }.pdf`;
          break;
        }
        case 'job_app': {
          const base = hasText(workspace.jobApp.senderName)
            ? clean(workspace.jobApp.senderName)
            : 'Kagoj';
          fileName = `${base}-Job-Application.pdf`;
          break;
        }
        case 'office_letter': {
          const base = hasText(workspace.officeLetter.senderName)
            ? clean(workspace.officeLetter.senderName)
            : 'Kagoj';
          fileName = `${base}-Official-Letter.pdf`;
          break;
        }
        case 'poster': {
          const base = hasText(workspace.poster.headline)
            ? clean(workspace.poster.headline)
            : 'TO-LET';
          const ratioSlug = posterSpec.id.replace(':', 'x');
          fileName = `${base}-Poster-${ratioSlug}.pdf`;
          break;
        }
        case 'invoice': {
          const base = hasText(workspace.invoice.invoiceNo)
            ? clean(workspace.invoice.invoiceNo)
            : hasText(workspace.invoice.businessName)
            ? clean(workspace.invoice.businessName)
            : 'Kagoj';
          fileName = `${base}-${workspace.invoice.docKind}.pdf`;
          break;
        }
      }

      const posterCustomSize =
        workspace.mode === 'poster'
          ? {
              widthPx: posterSpec.width,
              heightPx: posterSpec.height,
              widthMm: posterSpec.pdfWidthMm,
              heightMm: posterSpec.pdfHeightMm,
            }
          : undefined;

      await exportElementToA4Pdf(captureNode, fileName, activeFormat, posterCustomSize);
      notify(
        workspace.mode === 'poster'
          ? isBn
            ? `আপনার পোস্টার PDF (${posterSpec.shortBn}) ডাউনলোড হয়েছে!`
            : `Your ${posterSpec.shortEn} poster PDF has been downloaded!`
          : isBn
          ? 'আপনার A4 PDF সফলভাবে ডাউনলোড হয়েছে!'
          : 'Your A4 PDF has been downloaded!'
      );
    } catch (err) {
      console.error('PDF export failed:', err);
      notify(
        isBn
          ? 'PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Could not generate PDF. Please try again.',
        'err'
      );
    } finally {
      setExportSurface(null);
      setIsExporting(false);
    }
  };

  const handleExportPng = async () => {
    if (isExportingPng || isExporting || workspace.mode !== 'poster') return;

    setIsExportingPng(true);
    setExportSurface('capture');
    try {
      const captureNode = await waitForMountedSheet(pdfCaptureRef);

      const clean = (s: string) =>
        s
          .trim()
          .replace(/[\\/:*?"<>|]+/g, '')
          .replace(/\s+/g, '-');
      const base = hasText(workspace.poster.headline)
        ? clean(workspace.poster.headline)
        : 'TO-LET';
      const ratioSlug = posterSpec.id.replace(':', 'x');
      const fileName = `${base}-Poster-${ratioSlug}.png`;

      await exportElementToPng(captureNode, fileName, posterSpec.width, posterSpec.height);
      notify(
        isBn
          ? `আপনার PNG ছবি (${posterSpec.shortBn}) ডাউনলোড হয়েছে!`
          : `Your ${posterSpec.shortEn} PNG image has been downloaded!`
      );
    } catch (err) {
      console.error('PNG export failed:', err);
      notify(
        isBn
          ? 'PNG ছবি তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।'
          : 'Could not generate PNG image. Please try again.',
        'err'
      );
    } finally {
      setExportSurface(null);
      setIsExportingPng(false);
    }
  };

  const handlePrintVectorPdf = async () => {
    setShowUtilityMenu(false);
    setExportSurface('print');
    try {
      await waitForMountedSheet(printRootRef);
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const cleanup = () => {
        window.removeEventListener('afterprint', cleanup);
        setExportSurface(null);
      };
      window.addEventListener('afterprint', cleanup);
      window.print();
      window.setTimeout(cleanup, 1200);
    } catch {
      setExportSurface(null);
    }
  };

  const progressPct = Math.round(((safeEditorStep + 1) / steps.length) * 100);
  const isOptionalStep =
    safeEditorStep > 0 && safeEditorStep < customizeStepIndex && safeEditorStep >= 2;

  const journeyItems: Array<{ id: AppStage; num: string; labelEn: string; labelBn: string }> = [
    { id: 'purpose', num: '1', labelEn: 'Document', labelBn: 'ডকুমেন্ট' },
    { id: 'templates', num: '2', labelEn: 'Template', labelBn: 'টেমপ্লেট' },
    { id: 'editor', num: '3', labelEn: 'Edit & Export', labelBn: 'তথ্য ও PDF' },
  ];

  const stageRank = (s: AppStage) => (s === 'purpose' ? 0 : s === 'templates' ? 1 : 2);

  return (
    <>
      <div className="no-print min-h-[100dvh] flex flex-col">
        {/* Strict 3-Zone Editorial Top Bar (Single Row on ALL Screens) */}
        <header className="sticky top-0 z-30 bg-[#f8f6f1]/95 backdrop-blur-md border-b border-[#e5e0d8]">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-[52px] sm:h-14 flex items-center justify-between gap-2 sm:gap-4">
            {/* Zone 1: Mobile Back + Brand */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
              {stage !== 'purpose' && (
                <button
                  type="button"
                  onClick={() => goToStage(stage === 'editor' ? 'templates' : 'purpose')}
                  className="lg:hidden inline-flex items-center justify-center w-9 h-9 -ml-1 rounded-lg text-[#635e56] hover:text-[#1a1816] hover:bg-[#f0ece4] cursor-pointer transition-colors"
                  aria-label={isBn ? 'পেছনে যান' : 'Go back'}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => goToStage('purpose')}
                className="flex items-center gap-2 text-left cursor-pointer whitespace-nowrap shrink-0"
              >
                <PencilLogoMark className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
                <span className="editorial-heading text-xl sm:text-2xl font-bold text-[#1a1816] leading-none tracking-tight">
                  {isBn ? 'কাগজ' : 'Kagoj'}
                </span>
              </button>
            </div>

            {/* Zone 2: Desktop 3-Stage Editorial Stepper */}
            <nav
              aria-label="Creation steps"
              className="hidden lg:flex items-center gap-1 text-[13px] min-w-0"
            >
              {journeyItems.map((item, idx) => {
                const isActive = stage === item.id;
                const isCompleted = stageRank(stage) > stageRank(item.id);
                return (
                  <React.Fragment key={item.id}>
                    <button
                      type="button"
                      onClick={() => goToStage(item.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#eaf3f0] text-[#164e3f]'
                          : isCompleted
                          ? 'text-[#1a1816] hover:bg-[#f0ece4]'
                          : 'text-[#635e56] hover:text-[#1a1816] hover:bg-[#f0ece4]/70'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold inline-flex items-center justify-center tabular-nums shrink-0 ${
                          isActive
                            ? 'bg-[#164e3f] text-white'
                            : isCompleted
                            ? 'bg-[#1a1816] text-white'
                            : 'bg-[#e5e0d8] text-[#635e56]'
                        }`}
                      >
                        {item.num}
                      </span>
                      <span>{isBn ? item.labelBn : item.labelEn}</span>
                    </button>
                    {idx < journeyItems.length - 1 && (
                      <span className="text-[#c8c0b4] select-none px-0.5" aria-hidden="true">
                        /
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            {/* Zone 3: Language, Utility Menu & Desktop Primary Export */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLanguage(workspace.language === 'en' ? 'bn' : 'en')}
                className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-[#1a1816] bg-white border border-[#e5e0d8] rounded-lg hover:border-[#1a1816] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                aria-label={workspace.language === 'en' ? 'Switch to Bangla' : 'Switch to English'}
              >
                {workspace.language === 'en' ? 'বাংলা' : 'EN'}
              </button>

              {/* Desktop Export Controls (Mobile uses Bottom Thumb Bar in Editor) */}
              {stage === 'editor' && workspace.mode === 'poster' && (
                <button
                  type="button"
                  disabled={isExportingPng || isExporting}
                  onClick={handleExportPng}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold bg-white text-[#1a1816] border border-[#e5e0d8] hover:border-[#1a1816] rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
                  title={
                    isBn
                      ? 'ফেসবুক / হোয়াটসঅ্যাপের জন্য PNG ছবি ডাউনলোড'
                      : 'Download high-res PNG for Facebook & WhatsApp'
                  }
                >
                  {isExportingPng ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImageDown className="w-3.5 h-3.5 text-[#164e3f]" />
                  )}
                  <span>{isExportingPng ? '...' : 'PNG'}</span>
                </button>
              )}

              {stage === 'editor' && (
                <button
                  type="button"
                  disabled={isExporting || isExportingPng}
                  onClick={handleExportPdf}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] text-xs sm:text-[13px] font-semibold bg-[#164e3f] hover:bg-[#113d31] text-white rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileDown className="w-4 h-4" />
                  )}
                  <span>
                    {isExporting
                      ? isBn
                        ? 'তৈরি হচ্ছে...'
                        : 'Preparing...'
                      : workspace.mode === 'poster'
                      ? isBn
                        ? 'PDF ডাউনলোড'
                        : 'Download PDF'
                      : isBn
                      ? 'A4 PDF ডাউনলোড'
                      : 'Download PDF'}
                  </span>
                </button>
              )}

              {/* Compact Utility Popover Menu */}
              <div className="relative" ref={utilityMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowUtilityMenu((v) => !v)}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer transition-colors ${
                    showUtilityMenu
                      ? 'bg-[#1a1816] text-white border-[#1a1816]'
                      : 'bg-white text-[#1a1816] border-[#e5e0d8] hover:border-[#1a1816]'
                  }`}
                  aria-label={isBn ? 'অন্যান্য অপশন' : 'More options'}
                  aria-expanded={showUtilityMenu}
                  aria-haspopup="menu"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {showUtilityMenu && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 bg-white border border-[#e5e0d8] rounded-xl shadow-[0_12px_32px_rgba(26,24,22,0.12)] py-1.5 z-50"
                  >
                    {stage !== 'purpose' && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => goToStage('purpose')}
                        className="w-full px-3.5 py-2.5 text-left text-[13px] font-medium text-[#1a1816] hover:bg-[#f8f6f1] flex items-center gap-2.5 cursor-pointer"
                      >
                        <LayoutGrid className="w-4 h-4 text-[#635e56]" />
                        {isBn ? 'সব ডকুমেন্ট (৬টি)' : 'All Documents (6)'}
                      </button>
                    )}

                    {stage === 'editor' && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => goToStage('templates')}
                        className="w-full px-3.5 py-2.5 text-left text-[13px] font-medium text-[#1a1816] hover:bg-[#f8f6f1] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#635e56]" />
                        {isBn ? 'টেমপ্লেট পরিবর্তন করুন' : 'Change Template'}
                      </button>
                    )}

                    {stage === 'editor' && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handlePrintVectorPdf}
                        className="w-full px-3.5 py-2.5 text-left text-[13px] font-medium text-[#1a1816] hover:bg-[#f8f6f1] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Printer className="w-4 h-4 text-[#635e56]" />
                        {isBn ? 'প্রিন্ট / ভেক্টর PDF' : 'Print / Vector PDF'}
                      </button>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowUtilityMenu(false);
                        setShowPrivacyModal(true);
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-[13px] font-medium text-[#1a1816] hover:bg-[#f8f6f1] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Lock className="w-4 h-4 text-[#164e3f]" />
                      {isBn ? 'প্রাইভেসি ও ব্যাকআপ (.json)' : 'Privacy & Backup (.json)'}
                    </button>

                    <div className="my-1 border-t border-[#efeae2]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowUtilityMenu(false);
                        setShowClearConfirm(true);
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-[#b42318] hover:bg-[#fef3f2] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      {L.ui.clearEverything}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 sm:max-w-sm">
            <div
              className={`rounded-xl border px-4 py-3 flex items-center gap-2.5 text-sm font-medium shadow-[0_8px_24px_rgba(26,24,22,0.12)] ${
                toast.tone === 'err'
                  ? 'bg-[#fef3f2] border-[#fecdca] text-[#b42318]'
                  : 'bg-[#eaf3f0] border-[#b8d8cc] text-[#164e3f]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast.text}</span>
            </div>
          </div>
        )}

        {/* STAGE 1: 6-DOCUMENT STUDIO LAUNCHER */}
        {stage === 'purpose' && (
          <main className="flex-1 flex items-center">
            <div className="w-full">
              <ModeStep
                mode={workspace.mode}
                pageFormat={activeFormat}
                language={workspace.language}
                draftModes={draftModes}
                onOpenTemplatesForMode={handleOpenTemplatesForMode}
                onResumeDraftForMode={handleResumeDraftForMode}
                onSelectPageFormat={setPageFormat}
              />
            </div>
          </main>
        )}

        {/* STAGE 2: 119-TEMPLATE GALLERY */}
        {stage === 'templates' && (
          <main className="flex-1">
            <Suspense
              fallback={
                <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-hidden="true">
                  <div className="h-9 w-64 bg-[#f0ece4] rounded-lg animate-pulse mb-6" />
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="aspect-[794/1123] bg-white border border-[#e5e0d8] rounded-xl animate-pulse" />
                    ))}
                  </div>
                </div>
              }
            >
            <TemplateGallery
              mode={workspace.mode}
              pageFormat={activeFormat}
              language={workspace.language}
              cv={workspace.cv}
              biodata={workspace.biodata}
              jobApp={workspace.jobApp}
              officeLetter={workspace.officeLetter}
              poster={workspace.poster}
              invoice={workspace.invoice}
              selectedTemplateId={activeTemplateId}
              customization={activeCustomization}
              onSelectTemplate={handleSelectTemplate}
              onChangePageFormat={setPageFormat}
              onChangePosterAspectRatio={setPosterAspectRatio}
              onInspectInvoiceCode={openInvoiceCodeModal}
              onBackToPurpose={() => goToStage('purpose')}
              onContinueToEditor={(chosenId) => {
                if (chosenId) handleSelectTemplate(chosenId);
                setMobilePane('edit');
                goToStage('editor', 0);
              }}
            />
            </Suspense>
          </main>
        )}

        {/* STAGE 3: ADAPTIVE SPLIT STUDIO */}
        {stage === 'editor' && (
          <div className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[minmax(380px,44%)_minmax(0,1fr)] items-stretch">
            {/* LEFT PANE: Guided Step Form & Universal Customize */}
            <section
              className={`@container min-w-0 flex flex-col border-r-0 lg:border-r border-[#e5e0d8] bg-[#f8f6f1] pb-20 lg:pb-0 ${
                mobilePane === 'preview' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              {/* Clean Step Progress Bar */}
              <div className="px-4 sm:px-7 pt-5 pb-4 border-b border-[#e5e0d8]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold text-[#164e3f] tabular-nums">
                    {isBn
                      ? `ধাপ ${safeEditorStep + 1} / ${steps.length} · ${steps[safeEditorStep]}`
                      : `Step ${safeEditorStep + 1} of ${steps.length} · ${steps[safeEditorStep]}`}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#635e56] hover:text-[#164e3f] cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#b37416]" />
                      {L.ui.loadSample}
                    </button>
                    <span className="text-xs text-[#635e56] tabular-nums">{progressPct}%</span>
                  </div>
                </div>

                <div
                  className={`grid gap-1.5 ${
                    steps.length === 4 ? 'grid-cols-4' : 'grid-cols-5'
                  }`}
                  role="tablist"
                  aria-label="Form steps"
                >
                  {steps.map((label, idx) => {
                    const isActive = idx === safeEditorStep;
                    const isPast = idx < safeEditorStep;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => goToEditorStep(idx)}
                        title={label}
                        className="group py-1 text-left cursor-pointer focus-visible:outline-none"
                      >
                        <div
                          className={`h-1.5 rounded-full transition-colors ${
                            isActive
                              ? 'bg-[#164e3f]'
                              : isPast
                              ? 'bg-[#164e3f]/40 group-hover:bg-[#164e3f]/70'
                              : 'bg-[#e5e0d8] group-hover:bg-[#ccc4b8]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Form Body */}
              <div className="flex-1 px-4 sm:px-7 py-6 min-w-0">
                <Suspense
                  fallback={
                    <div className="space-y-3 animate-pulse" aria-hidden="true">
                      <div className="h-10 bg-[#f0ece4] rounded-lg" />
                      <div className="h-10 bg-[#f0ece4] rounded-lg" />
                      <div className="h-24 bg-[#f5f2eb] rounded-lg" />
                    </div>
                  }
                >
                {safeEditorStep < customizeStepIndex && workspace.mode === 'cv' && (
                  <CVSteps
                    step={safeEditorStep + 1}
                    pageFormat={activeFormat}
                    data={workspace.cv}
                    language={workspace.language}
                    photoShape={workspace.cvStyle.photoShape}
                    onChangePhotoShape={(photoShape) =>
                      updateActiveCustomization({ ...workspace.cvStyle, photoShape })
                    }
                    onChange={(cv) => setWorkspace((prev) => ({ ...prev, cv }))}
                  />
                )}

                {safeEditorStep < customizeStepIndex && workspace.mode === 'biodata' && (
                  <BiodataSteps
                    step={safeEditorStep + 1}
                    pageFormat={activeFormat}
                    data={workspace.biodata}
                    language={workspace.language}
                    photoShape={workspace.biodataStyle.photoShape}
                    onChangePhotoShape={(photoShape) =>
                      updateActiveCustomization({ ...workspace.biodataStyle, photoShape })
                    }
                    onChange={(biodata) => setWorkspace((prev) => ({ ...prev, biodata }))}
                  />
                )}

                {safeEditorStep < customizeStepIndex && workspace.mode === 'job_app' && (
                  <JobAppSteps
                    step={safeEditorStep + 1}
                    data={workspace.jobApp}
                    language={workspace.language}
                    hasCvData={hasCvData}
                    onFillFromCv={handleFillJobAppFromCv}
                    onChange={(jobApp) => setWorkspace((prev) => ({ ...prev, jobApp }))}
                  />
                )}

                {safeEditorStep < customizeStepIndex && workspace.mode === 'office_letter' && (
                  <OfficeLetterSteps
                    step={safeEditorStep + 1}
                    data={workspace.officeLetter}
                    language={workspace.language}
                    hasCvData={hasCvData}
                    onFillFromCv={handleFillOfficeLetterFromCv}
                    onChange={(officeLetter) => setWorkspace((prev) => ({ ...prev, officeLetter }))}
                  />
                )}

                {safeEditorStep < customizeStepIndex && workspace.mode === 'poster' && (
                  <PosterSteps
                    step={safeEditorStep + 1}
                    data={workspace.poster}
                    language={workspace.language}
                    customization={workspace.posterStyle}
                    onChangeCustomization={(posterStyle) =>
                      setWorkspace((prev) => ({ ...prev, posterStyle }))
                    }
                    onChange={(poster) => setWorkspace((prev) => ({ ...prev, poster }))}
                  />
                )}

                {safeEditorStep < customizeStepIndex && workspace.mode === 'invoice' && (
                  <InvoiceSteps
                    step={safeEditorStep + 1}
                    data={workspace.invoice}
                    language={workspace.language}
                    customization={workspace.invoiceStyle}
                    hasCvData={hasCvData}
                    onFillFromCv={handleFillInvoiceFromCv}
                    onChangeCustomization={(invoiceStyle) =>
                      setWorkspace((prev) => ({ ...prev, invoiceStyle }))
                    }
                    onChange={(invoice) => setWorkspace((prev) => ({ ...prev, invoice }))}
                  />
                )}

                {safeEditorStep === customizeStepIndex && (
                  <CustomizePanel
                    mode={workspace.mode}
                    pageFormat={activeFormat}
                    language={workspace.language}
                    templateId={activeTemplateId}
                    customization={activeCustomization}
                    showPhoto={activePhotoState.showPhoto}
                    hasPhoto={activePhotoState.hasPhoto}
                    customSections={activeCustomSections}
                    onChangeCustomization={updateActiveCustomization}
                    onTogglePhoto={toggleActivePhoto}
                    onChangeCustomSections={updateCustomSections}
                    onSwitchTemplate={() => goToStage('templates')}
                    onResetDefaults={() =>
                      updateActiveCustomization(createDefaultCustomization(workspace.mode))
                    }
                  />
                )}
                </Suspense>
              </div>

              {/* Clean Inline Form Step Footer */}
              <footer className="px-4 sm:px-7 py-4 bg-[#f8f6f1] border-t border-[#e5e0d8] flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (safeEditorStep === 0) {
                      goToStage('templates');
                    } else {
                      goToEditorStep(safeEditorStep - 1);
                    }
                  }}
                  className="px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold bg-white text-[#1a1816] border border-[#e5e0d8] hover:border-[#1a1816] rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {safeEditorStep === 0
                    ? isBn
                      ? 'টেমপ্লেট'
                      : 'Templates'
                    : L.ui.prevStep}
                </button>

                <div className="flex items-center gap-2 sm:gap-3">
                  {isOptionalStep && (
                    <button
                      type="button"
                      onClick={() => goToEditorStep(safeEditorStep + 1)}
                      className="text-xs font-semibold text-[#635e56] hover:text-[#1a1816] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap px-2 py-2"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{L.ui.skipStep}</span>
                      <span className="sm:hidden">{isBn ? 'এড়িয়ে যান' : 'Skip'}</span>
                    </button>
                  )}

                  {safeEditorStep < customizeStepIndex ? (
                    <button
                      type="button"
                      onClick={() => goToEditorStep(safeEditorStep + 1)}
                      className="px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold bg-[#1a1816] hover:bg-[#322e2a] text-white rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <span>{L.ui.nextStep}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      {workspace.mode === 'poster' && (
                        <button
                          type="button"
                          disabled={isExportingPng || isExporting}
                          onClick={handleExportPng}
                          className="px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold bg-white text-[#1a1816] border border-[#e5e0d8] hover:border-[#1a1816] rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-60"
                        >
                          {isExportingPng ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <ImageDown className="w-4 h-4 text-[#164e3f]" />
                          )}
                          <span>{isBn ? 'PNG ছবি' : 'PNG Image'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isExporting || isExportingPng}
                        onClick={handleExportPdf}
                        className="px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold bg-[#164e3f] hover:bg-[#113d31] text-white rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-60"
                      >
                        {isExporting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <FileDown className="w-4 h-4" />
                        )}
                        <span>
                          {isExporting
                            ? isBn
                              ? 'তৈরি হচ্ছে...'
                              : 'Preparing...'
                            : workspace.mode === 'poster'
                            ? isBn
                              ? 'PDF ডাউনলোড'
                              : 'Download PDF'
                            : isBn
                            ? 'A4 PDF ডাউনলোড'
                            : 'Download PDF'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </footer>
            </section>

            {/* RIGHT PANE: Live A4 Preview */}
            <aside
              className={`min-w-0 lg:sticky lg:top-[57px] lg:h-[calc(100dvh-57px)] lg:overflow-hidden flex flex-col pb-20 lg:pb-0 ${
                mobilePane === 'edit' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <Suspense
                fallback={
                  <div className="m-4 aspect-[794/1123] bg-white border border-[#e5e0d8] rounded-lg animate-pulse" aria-hidden="true" />
                }
              >
              <A4PreviewPane
                mode={workspace.mode}
                pageFormat={activeFormat}
                language={workspace.language}
                cv={workspace.cv}
                biodata={workspace.biodata}
                jobApp={workspace.jobApp}
                officeLetter={workspace.officeLetter}
                poster={workspace.poster}
                invoice={workspace.invoice}
                activeTemplateId={activeTemplateId}
                hasContent={hasSavedDraft}
                customization={activeCustomization}
                onChangePageFormat={setPageFormat}
                onChangePosterAspectRatio={setPosterAspectRatio}
                onOpenInvoiceCode={() => openInvoiceCodeModal(workspace.invoiceTemplateId)}
                onOpenTemplates={() => goToStage('templates')}
                onOpenCustomize={() => {
                  switchMobilePane('edit');
                  goToEditorStep(customizeStepIndex);
                }}
                onLoadSample={handleLoadSample}
              />
              </Suspense>
            </aside>
          </div>
        )}

        {/* MOBILE-ONLY BOTTOM THUMB BAR (Editor Stage Only — Keeps Mobile Sticky Chrome <= 13%) */}
        {stage === 'editor' && (
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#e5e0d8] px-3 pt-2 safe-bottom">
            <div className="flex items-center justify-between gap-2 max-w-xl mx-auto">
              {/* Segmented Edit / Preview Switcher */}
              <div className="inline-flex p-0.5 bg-[#f0ece4] border border-[#e5e0d8] rounded-xl flex-1 max-w-[230px]">
                <button
                  type="button"
                  onClick={() => switchMobilePane('edit')}
                  className={`flex-1 min-h-[40px] px-2.5 text-xs font-semibold rounded-[9px] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    mobilePane === 'edit'
                      ? 'bg-white text-[#1a1816] shadow-xs'
                      : 'text-[#635e56]'
                  }`}
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  <span>{isBn ? 'তথ্য' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchMobilePane('preview')}
                  className={`flex-1 min-h-[40px] px-2.5 text-xs font-semibold rounded-[9px] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    mobilePane === 'preview'
                      ? 'bg-white text-[#164e3f] shadow-xs'
                      : 'text-[#635e56]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isBn ? 'প্রিভিউ' : 'Preview'}</span>
                </button>
              </div>

              {/* Direct Thumb Export Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                {workspace.mode === 'poster' && (
                  <button
                    type="button"
                    disabled={isExportingPng || isExporting}
                    onClick={handleExportPng}
                    className="min-h-[40px] px-3 text-xs font-semibold bg-white text-[#1a1816] border border-[#e5e0d8] rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    {isExportingPng ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImageDown className="w-3.5 h-3.5 text-[#164e3f]" />
                    )}
                    <span>PNG</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={isExporting || isExportingPng}
                  onClick={handleExportPdf}
                  className="min-h-[40px] px-4 text-xs font-semibold bg-[#164e3f] text-white rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isExporting ? (isBn ? 'তৈরি...' : 'Saving...') : 'PDF'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Privacy & Backup Modal */}
        {showPrivacyModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-modal-title"
            className="fixed inset-0 z-50 bg-[#1a1816]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setShowPrivacyModal(false)}
          >
            <div
              className="bg-white border border-[#e5e0d8] rounded-2xl shadow-[0_20px_50px_rgba(26,24,22,0.18)] max-w-md w-full p-6 space-y-5 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-[#635e56] hover:text-[#1a1816] hover:bg-[#f0ece4] cursor-pointer transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-start gap-3.5 pr-6">
                <div className="w-12 h-12 shrink-0 overflow-hidden rounded-xl bg-[#f8f6f1] border border-[#e5e0d8] p-1">
                  <img
                    src={PRIVACY_ILLUS_SRC}
                    alt="Private local notebook padlock"
                    width={256}
                    height={256}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
                <div>
                  <h3
                    id="privacy-modal-title"
                    className="editorial-heading text-2xl font-bold text-[#1a1816] leading-snug"
                  >
                    {L.ui.privacyTitle}
                  </h3>
                  <p className="text-xs text-[#635e56] mt-1 leading-relaxed">
                    {L.ui.privacyDesc}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#efeae2]">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="px-3 py-2.5 min-h-[40px] text-xs font-semibold bg-white text-[#1a1816] border border-[#e5e0d8] hover:border-[#1a1816] rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {L.ui.saveBackup}
                  </button>

                  <label className="px-3 py-2.5 min-h-[40px] text-xs font-semibold bg-white text-[#1a1816] border border-[#e5e0d8] hover:border-[#1a1816] rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    {L.ui.restoreBackup}
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleRestoreBackup(f);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowPrivacyModal(false);
                    setShowClearConfirm(true);
                  }}
                  className="w-full py-2.5 text-xs font-semibold text-[#b42318] hover:bg-[#fef3f2] rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {L.ui.clearEverything}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Clear Everything Confirmation Modal */}
        {showClearConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-modal-title"
            className="fixed inset-0 z-50 bg-[#1a1816]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setShowClearConfirm(false)}
          >
            <div
              className="bg-white border border-[#e5e0d8] rounded-2xl shadow-[0_20px_50px_rgba(26,24,22,0.18)] max-w-md w-full p-6 space-y-4 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-[#635e56] hover:text-[#1a1816] hover:bg-[#f0ece4] cursor-pointer transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="pr-6">
                <h3
                  id="clear-modal-title"
                  className="editorial-heading text-2xl font-bold text-[#b42318]"
                >
                  {L.ui.confirmClearTitle}
                </h3>
                <p className="text-xs text-[#635e56] mt-1.5 leading-relaxed">
                  {L.ui.confirmClearBody}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="px-4 py-2 min-h-[38px] text-xs font-semibold bg-white text-[#1a1816] border border-[#e5e0d8] hover:border-[#1a1816] rounded-lg cursor-pointer transition-colors"
                >
                  {L.ui.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClearAll}
                  className="px-4 py-2 min-h-[38px] text-xs font-semibold bg-[#b42318] hover:bg-[#912018] text-white rounded-lg cursor-pointer transition-colors"
                >
                  {L.ui.confirmClearYes}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cash Memo / Invoice Template Code Modal */}
        {codeModalTemplateId && (
          <Suspense fallback={null}>
          <InvoiceCodeModal
            templateId={codeModalTemplateId}
            data={
              hasAnyInvoiceData(workspace.invoice)
                ? workspace.invoice
                : invoiceCodeSample ?? workspace.invoice
            }
            language={workspace.language}
            customization={workspace.invoiceStyle}
            onChangeTemplateId={(nextId) => {
              setCodeModalTemplateId(nextId);
              setWorkspace((prev) => ({ ...prev, invoiceTemplateId: nextId }));
            }}
            onClose={() => setCodeModalTemplateId(null)}
          />
          </Suspense>
        )}
      </div>

      {/* On-Demand Offscreen Unscaled Capture Surface (Mounted ONLY During PDF/PNG Export) */}
      {exportSurface === 'capture' && (
        <div
          aria-hidden="true"
          className="no-print"
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <div
            ref={pdfCaptureRef}
            style={{
              width: `${workspace.mode === 'poster' ? posterSpec.width : 794}px`,
              backgroundColor: '#ffffff',
            }}
          >
            <DocumentRenderer
              mode={workspace.mode}
              templateId={activeTemplateId}
              language={workspace.language}
              customization={activeCustomization}
              pageFormat={activeFormat}
              cv={workspace.cv}
              biodata={workspace.biodata}
              jobApp={workspace.jobApp}
              officeLetter={workspace.officeLetter}
              poster={workspace.poster}
              invoice={workspace.invoice}
            />
          </div>
        </div>
      )}

      {/* On-Demand Native Print Root (Mounted ONLY When Printing Vector PDF) */}
      {exportSurface === 'print' && (
        <div ref={printRootRef} className="print-only-root" aria-hidden="true">
          <DocumentRenderer
            mode={workspace.mode}
            templateId={activeTemplateId}
            language={workspace.language}
            customization={activeCustomization}
            pageFormat={activeFormat}
            cv={workspace.cv}
            biodata={workspace.biodata}
            jobApp={workspace.jobApp}
            officeLetter={workspace.officeLetter}
            poster={workspace.poster}
            invoice={workspace.invoice}
          />
        </div>
      )}
    </>
  );
}
