import { PageFormat } from '../types/builder';
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  applyPosterAutoFit,
  applySmartPageBreaks,
} from './pagination';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

export interface CustomSinglePageSize {
  widthPx: number;
  heightPx: number;
  widthMm: number;
  heightMm: number;
}

async function waitForCloneAssets(clone: HTMLElement): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue if font readiness rejects
    }
  }

  const imgs = Array.from(clone.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) {
        return typeof img.decode === 'function'
          ? img.decode().catch(() => undefined)
          : Promise.resolve();
      }
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
        window.setTimeout(resolve, 2500);
      });
    })
  );
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
}

function getSafePixelRatio(
  widthPx: number,
  heightPx: number,
  desiredRatio: number,
  isCompactDevice: boolean
): number {
  // Guard iOS Safari / mobile browser canvas memory cap (~16.7M pixels max)
  const maxCanvasPixels = isCompactDevice ? 12_500_000 : 28_000_000;
  const maxRatio = Math.sqrt(maxCanvasPixels / Math.max(1, widthPx * heightPx));
  return Math.max(1.25, Math.min(desiredRatio, Number(maxRatio.toFixed(2))));
}

/**
 * Dynamically loads html-to-image + jsPDF on demand, clones the unscaled document
 * into an isolated offscreen host, runs deterministic zero-cut pagination (or poster
 * auto-fit), captures with mobile memory safety, and slices pages with zero drift.
 */
export async function exportElementToA4Pdf(
  sourceElement: HTMLElement,
  filename: string,
  pageFormat: PageFormat = '2-page',
  customSize?: CustomSinglePageSize
): Promise<void> {
  const [{ toCanvas }, { jsPDF }] = await Promise.all([
    import('html-to-image'),
    import('jspdf'),
  ]);

  const targetWidthPx = customSize ? customSize.widthPx : A4_WIDTH_PX;

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '0';
  host.style.top = '0';
  host.style.width = '0';
  host.style.height = '0';
  host.style.overflow = 'hidden';
  host.style.pointerEvents = 'none';
  host.style.zIndex = '-1';

  const clone = sourceElement.cloneNode(true) as HTMLElement;
  clone.style.width = `${targetWidthPx}px`;
  clone.style.transform = 'none';
  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    await waitForCloneAssets(clone);

    const sheetEl = clone.querySelector<HTMLElement>('.a4-sheet') || clone;
    const sheetBg = window.getComputedStyle(sheetEl).backgroundColor || '#ffffff';

    const isCompactDevice =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent));

    // Exact custom aspect-ratio single-page PDF (Posters in A4/1:1/4:5/9:16/16:9/Landscape)
    if (customSize) {
      applyPosterAutoFit(clone);

      const pixelRatio = getSafePixelRatio(
        customSize.widthPx,
        customSize.heightPx,
        isCompactDevice ? 1.85 : 2.15,
        isCompactDevice
      );

      const captureOptions = {
        width: customSize.widthPx,
        height: customSize.heightPx,
        pixelRatio,
        backgroundColor: sheetBg,
        cacheBust: false,
        preferredFontFormat: 'woff2' as const,
        filter: (node: HTMLElement) =>
          !(node instanceof HTMLElement && node.classList.contains('a4-page-guide')),
      };

      let canvas: HTMLCanvasElement;
      try {
        canvas = await toCanvas(clone, captureOptions);
      } catch {
        canvas = await toCanvas(clone, { ...captureOptions, skipFonts: true });
      }

      const orientation =
        customSize.widthMm > customSize.heightMm ? 'landscape' : 'portrait';
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [customSize.widthMm, customSize.heightMm],
        compress: true,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      pdf.addImage(
        imgData,
        'JPEG',
        0,
        0,
        customSize.widthMm,
        customSize.heightMm,
        undefined,
        'FAST'
      );

      const safeName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
      triggerBlobDownload(pdf.output('blob'), safeName);
      return;
    }

    // Standard 1-Page / Multi-Page A4 export with zero-cut smart pagination
    const { totalPages, contentHeight } = applySmartPageBreaks(clone, {
      replicatePageFrames: true,
      pageFormat,
    });

    const desiredRatio = isCompactDevice ? (totalPages > 1 ? 1.75 : 1.95) : 2.2;
    const pixelRatio = getSafePixelRatio(
      A4_WIDTH_PX,
      contentHeight,
      desiredRatio,
      isCompactDevice
    );

    const captureOptions = {
      width: A4_WIDTH_PX,
      height: contentHeight,
      pixelRatio,
      backgroundColor: sheetBg,
      cacheBust: false,
      preferredFontFormat: 'woff2' as const,
      filter: (node: HTMLElement) =>
        !(node instanceof HTMLElement && node.classList.contains('a4-page-guide')),
    };

    let canvas: HTMLCanvasElement;
    try {
      canvas = await toCanvas(clone, captureOptions);
    } catch {
      canvas = await toCanvas(clone, { ...captureOptions, skipFonts: true });
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    // Exact unrounded page ratio prevents cumulative 1-3px drift on Page 2+
    const scaleY = canvas.height / contentHeight;
    const exactPageHeightPx = A4_HEIGHT_PX * scaleY;

    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
      const sy = Math.round(pageIndex * exactPageHeightPx);
      const nextSy = Math.round((pageIndex + 1) * exactPageHeightPx);
      const targetSliceH = Math.max(1, nextSy - sy);
      const sh = Math.min(targetSliceH, canvas.height - sy);
      if (sh <= 4) break;

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = targetSliceH;
      const ctx = pageCanvas.getContext('2d');
      if (!ctx) continue;

      ctx.fillStyle = sheetBg;
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);

      const imgData = pageCanvas.toDataURL('image/jpeg', 0.95);
      if (pageIndex > 0) {
        pdf.addPage('a4', 'portrait');
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST');
    }

    const safeName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    triggerBlobDownload(pdf.output('blob'), safeName);
  } finally {
    document.body.removeChild(host);
  }
}

/**
 * Exports a single-sheet element (ideal for To-Let / Tuition Posters in 1:1, 4:5, 9:16, 16:9, A4)
 * directly to a high-resolution PNG image ready for Facebook groups & WhatsApp sharing.
 */
export async function exportElementToPng(
  sourceElement: HTMLElement,
  filename: string,
  widthPx: number,
  heightPx: number
): Promise<void> {
  const { toCanvas } = await import('html-to-image');

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '0';
  host.style.top = '0';
  host.style.width = '0';
  host.style.height = '0';
  host.style.overflow = 'hidden';
  host.style.pointerEvents = 'none';
  host.style.zIndex = '-1';

  const clone = sourceElement.cloneNode(true) as HTMLElement;
  clone.style.width = `${widthPx}px`;
  clone.style.transform = 'none';
  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    await waitForCloneAssets(clone);
    applyPosterAutoFit(clone);

    const sheetEl = clone.querySelector<HTMLElement>('.a4-sheet') || clone;
    const sheetBg = window.getComputedStyle(sheetEl).backgroundColor || '#ffffff';

    const isCompactDevice =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent));

    const pixelRatio = getSafePixelRatio(
      widthPx,
      heightPx,
      isCompactDevice ? 1.8 : 2,
      isCompactDevice
    );

    const captureOptions = {
      width: widthPx,
      height: heightPx,
      pixelRatio,
      backgroundColor: sheetBg,
      cacheBust: false,
      preferredFontFormat: 'woff2' as const,
      filter: (node: HTMLElement) =>
        !(node instanceof HTMLElement && node.classList.contains('a4-page-guide')),
    };

    let canvas: HTMLCanvasElement;
    try {
      canvas = await toCanvas(clone, captureOptions);
    } catch {
      canvas = await toCanvas(clone, { ...captureOptions, skipFonts: true });
    }

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) throw new Error('Could not generate PNG image.');

    const safeName = filename.endsWith('.png') ? filename : `${filename}.png`;
    triggerBlobDownload(blob, safeName);
  } finally {
    document.body.removeChild(host);
  }
}
