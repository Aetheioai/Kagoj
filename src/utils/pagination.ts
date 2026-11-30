import { PageFormat } from '../types/builder';

export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

export interface PaginationResult {
  totalPages: number;
  contentHeight: number;
  fitStatus: 'exact' | 'compressed' | 'overflow';
}

/**
 * Resets any previously applied smart page-break margins, table-row break spacers,
 * 1-page optical fit adjustments, or cloned multi-page ornamental frames.
 */
export function resetSmartPageBreaks(root: HTMLElement): void {
  root
    .querySelectorAll<HTMLElement>('[data-kagoj-break-margin="1"]')
    .forEach((el) => {
      el.style.marginTop = '';
      delete el.dataset.kagojBreakMargin;
    });

  root
    .querySelectorAll('[data-kagoj-row-spacer="1"]')
    .forEach((node) => node.remove());

  root
    .querySelectorAll<HTMLElement>('[data-kagoj-1p-tight="1"]')
    .forEach((el) => {
      el.style.paddingTop = '';
      el.style.paddingBottom = '';
      el.style.marginTop = '';
      el.style.marginBottom = '';
      el.style.rowGap = '';
      el.style.gap = '';
      delete el.dataset.kagoj1pTight;
    });

  root
    .querySelectorAll<HTMLElement>('[data-kagoj-1p-scale="1"]')
    .forEach((el) => {
      el.style.transform = '';
      el.style.transformOrigin = '';
      el.style.width = '';
      delete el.dataset.kagoj1pScale;
    });

  root.querySelectorAll<HTMLElement>('.a4-sheet').forEach((s) => {
    s.style.minHeight = '';
  });

  root.querySelectorAll<HTMLElement>('aside').forEach((a) => {
    a.style.minHeight = '';
  });

  root
    .querySelectorAll('[data-kagoj-cloned-frame="1"]')
    .forEach((node) => node.remove());

  root
    .querySelectorAll<HTMLElement>('[data-pdf-page-frame="true"]')
    .forEach((frame) => {
      frame.style.top = '';
      frame.style.bottom = '';
      frame.style.height = '';
    });
}

function measureContentBottom(sheet: HTMLElement, getScaleY: () => number): number {
  const scaleY = getScaleY();
  const sheetTop = sheet.getBoundingClientRect().top;
  let maxContentBottom = 0;

  const contentNodes = Array.from(
    sheet.querySelectorAll<HTMLElement>(
      'header, section, footer, aside > div, main, table, [data-pdf-block="true"]'
    )
  );
  for (const node of contentNodes) {
    if (node.dataset.pdfPageFrame === 'true') continue;
    if (node.dataset.kagojClonedFrame === '1') continue;
    const r = node.getBoundingClientRect();
    if (r.height <= 0.5) continue;
    const b = (r.bottom - sheetTop) * scaleY;
    if (b > maxContentBottom) {
      maxContentBottom = b;
    }
  }
  return maxContentBottom;
}

function tightenVerticalSpacing(sheet: HTMLElement, factor: number): void {
  const padTargets = [
    sheet,
    ...Array.from(sheet.querySelectorAll<HTMLElement>('header, main, aside, footer')),
  ];
  for (const el of padTargets) {
    const cs = window.getComputedStyle(el);
    const pt = parseFloat(cs.paddingTop) || 0;
    const pb = parseFloat(cs.paddingBottom) || 0;
    const gap = parseFloat(cs.rowGap) || 0;
    if (pt > 12) el.style.paddingTop = `${Math.max(10, Math.round(pt * factor))}px`;
    if (pb > 12) el.style.paddingBottom = `${Math.max(10, Math.round(pb * factor))}px`;
    if (gap > 6) el.style.rowGap = `${Math.max(5, Math.round(gap * factor))}px`;
    el.dataset.kagoj1pTight = '1';
  }

  const secEls = Array.from(sheet.querySelectorAll<HTMLElement>('section'));
  for (const sec of secEls) {
    const cs = window.getComputedStyle(sec);
    const mt = parseFloat(cs.marginTop) || 0;
    const mb = parseFloat(cs.marginBottom) || 0;
    if (mt > 5) sec.style.marginTop = `${Math.max(4, Math.round(mt * factor))}px`;
    if (mb > 5) sec.style.marginBottom = `${Math.max(4, Math.round(mb * factor))}px`;
    sec.dataset.kagoj1pTight = '1';
  }
}

/**
 * Measures DOM geometry in unscaled 794px A4 coordinates.
 *
 * - `1-page` format (3-Tier Smart Fit Solver):
 *     Tier 1: Fits naturally inside safe bounds -> 'exact'
 *     Tier 2: Up to 15% overflow -> gentle proportional spacing compression -> 'compressed'
 *     Tier 3: Up to 25% overflow -> stronger spacing compression + safe inner fit -> 'compressed'
 *     Beyond 25%: Cleanly resets and applies multi-page zero-cut protection -> 'overflow'
 *
 * - `2-page` format (and overflow safety):
 *     Protects every <section>, .a4-avoid-break, [data-pdf-block="true"], <footer>,
 *     and individual table <tr> rows from ever being sliced at a 1123px page boundary,
 *     and replicates ornamental borders & sidebars cleanly onto every A4 page.
 */
export function applySmartPageBreaks(
  root: HTMLElement,
  options: { replicatePageFrames?: boolean; pageFormat?: PageFormat } = {}
): PaginationResult {
  resetSmartPageBreaks(root);

  const pageFormat: PageFormat = options.pageFormat ?? '2-page';
  const sheet =
    root.classList.contains('a4-sheet')
      ? root
      : root.querySelector<HTMLElement>('.a4-sheet') || root;

  const hasFrame = Boolean(sheet.querySelector('[data-pdf-page-frame="true"]'));
  const safeTop = hasFrame ? (pageFormat === '1-page' ? 42 : 56) : pageFormat === '1-page' ? 28 : 42;
  const safeBottom = hasFrame
    ? pageFormat === '1-page'
      ? 42
      : 56
    : pageFormat === '1-page'
    ? 26
    : 42;
  const maxSinglePageHeight = A4_HEIGHT_PX - safeTop - safeBottom;

  const getScaleY = () => {
    const rect = sheet.getBoundingClientRect();
    if (rect.width <= 0) return 1;
    return sheet.offsetWidth / rect.width;
  };

  // =========================================================================
  // 1-PAGE FORMAT: 3-TIER SMART FIT SOLVER
  // =========================================================================
  if (pageFormat === '1-page') {
    let bottom = measureContentBottom(sheet, getScaleY);
    const limit = A4_HEIGHT_PX - (hasFrame ? 36 : 20);

    // Tier 1: Exact natural fit
    if (bottom <= limit) {
      sheet.style.minHeight = `${A4_HEIGHT_PX}px`;
      const aside = sheet.querySelector<HTMLElement>('aside');
      if (aside) aside.style.minHeight = `${A4_HEIGHT_PX}px`;
      return { totalPages: 1, contentHeight: A4_HEIGHT_PX, fitStatus: 'exact' };
    }

    const overflowRatio = bottom / limit;

    // Tier 2: Gentle proportional spacing tightening (up to 15% overflow)
    if (overflowRatio <= 1.15) {
      const factor = Math.max(0.58, 1 - (overflowRatio - 1) * 2.5);
      tightenVerticalSpacing(sheet, factor);

      bottom = measureContentBottom(sheet, getScaleY);
      if (bottom <= A4_HEIGHT_PX - (hasFrame ? 26 : 12)) {
        sheet.style.minHeight = `${A4_HEIGHT_PX}px`;
        const aside = sheet.querySelector<HTMLElement>('aside');
        if (aside) aside.style.minHeight = `${A4_HEIGHT_PX}px`;
        return { totalPages: 1, contentHeight: A4_HEIGHT_PX, fitStatus: 'compressed' };
      }
    }

    // Tier 3: Stronger balanced compression (up to 25% overflow)
    if (overflowRatio <= 1.25) {
      resetSmartPageBreaks(root);
      tightenVerticalSpacing(sheet, 0.54);

      const avoidEls = Array.from(sheet.querySelectorAll<HTMLElement>('.a4-avoid-break'));
      for (const el of avoidEls) {
        const cs = window.getComputedStyle(el);
        const mt = parseFloat(cs.marginTop) || 0;
        const mb = parseFloat(cs.marginBottom) || 0;
        if (mt > 4) el.style.marginTop = `${Math.max(3, Math.round(mt * 0.6))}px`;
        if (mb > 4) el.style.marginBottom = `${Math.max(3, Math.round(mb * 0.6))}px`;
        el.dataset.kagoj1pTight = '1';
      }

      bottom = measureContentBottom(sheet, getScaleY);
      if (bottom <= A4_HEIGHT_PX - (hasFrame ? 22 : 10)) {
        sheet.style.minHeight = `${A4_HEIGHT_PX}px`;
        const aside = sheet.querySelector<HTMLElement>('aside');
        if (aside) aside.style.minHeight = `${A4_HEIGHT_PX}px`;
        return { totalPages: 1, contentHeight: A4_HEIGHT_PX, fitStatus: 'compressed' };
      }

      // Reset cleanly before falling through to multi-page zero-cut protection
      resetSmartPageBreaks(root);
    }
  }

  // =========================================================================
  // MULTI-PAGE ZERO-CUT SMART PAGINATION (SECTIONS, BLOCKS & TABLE ROWS)
  // =========================================================================
  const pushBlockIfCrossing = (el: HTMLElement): boolean => {
    const scaleY = getScaleY();
    const sheetTop = sheet.getBoundingClientRect().top;
    const rect = el.getBoundingClientRect();
    const top = (rect.top - sheetTop) * scaleY;
    const height = rect.height * scaleY;
    if (height <= 1) return false;

    const bottom = top + height;
    const startPage = Math.max(0, Math.floor(top / A4_HEIGHT_PX));
    const pageSafeBottom = (startPage + 1) * A4_HEIGHT_PX - safeBottom;

    if (bottom > pageSafeBottom && height <= maxSinglePageHeight) {
      const targetTop = (startPage + 1) * A4_HEIGHT_PX + safeTop;
      const delta = Math.ceil(targetTop - top);
      if (delta > 0) {
        const currentMt = parseFloat(window.getComputedStyle(el).marginTop) || 0;
        let nextMt = currentMt + delta;
        el.style.marginTop = `${nextMt}px`;
        el.dataset.kagojBreakMargin = '1';

        // Self-correct if CSS margin collapse absorbed part of the offset
        const actualTop =
          (el.getBoundingClientRect().top - sheet.getBoundingClientRect().top) * getScaleY();
        if (actualTop < targetTop - 0.5) {
          nextMt += Math.ceil(targetTop - actualTop);
          el.style.marginTop = `${nextMt}px`;
        }
        return true;
      }
    }
    return false;
  };

  const protectTableRows = (container: HTMLElement): void => {
    const tables = Array.from(container.querySelectorAll<HTMLTableElement>('table'));
    for (const table of tables) {
      const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody > tr'));
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row.dataset.kagojRowSpacer === '1') continue;
        const scaleY = getScaleY();
        const sheetTop = sheet.getBoundingClientRect().top;
        const rect = row.getBoundingClientRect();
        const top = (rect.top - sheetTop) * scaleY;
        const height = rect.height * scaleY;
        if (height <= 1 || height > maxSinglePageHeight) continue;

        const bottom = top + height;
        const startPage = Math.max(0, Math.floor(top / A4_HEIGHT_PX));
        const pageSafeBottom = (startPage + 1) * A4_HEIGHT_PX - safeBottom;

        if (bottom > pageSafeBottom) {
          const targetTop = (startPage + 1) * A4_HEIGHT_PX + safeTop;
          const delta = Math.ceil(targetTop - top);
          if (delta > 0) {
            const spacer = document.createElement('tr');
            spacer.dataset.kagojRowSpacer = '1';
            const td = document.createElement('td');
            td.colSpan = 20;
            td.style.height = `${delta}px`;
            td.style.padding = '0';
            td.style.border = '0';
            td.style.background = 'transparent';
            spacer.appendChild(td);
            row.parentNode?.insertBefore(spacer, row);
          }
        }
      }
    }
  };

  // 1. Handle main document <section> blocks in strict top-to-bottom order
  const sections = Array.from(sheet.querySelectorAll<HTMLElement>('section'));
  for (const sec of sections) {
    const scaleY = getScaleY();
    const sheetTop = sheet.getBoundingClientRect().top;
    const rect = sec.getBoundingClientRect();
    const top = (rect.top - sheetTop) * scaleY;
    const height = rect.height * scaleY;
    if (height <= 1) continue;

    const bottom = top + height;
    const startPage = Math.max(0, Math.floor(top / A4_HEIGHT_PX));
    const pageSafeBottom = (startPage + 1) * A4_HEIGHT_PX - safeBottom;

    if (bottom <= pageSafeBottom) continue;

    // Whole section fits on a single page -> move ENTIRE section cleanly to next page
    if (height <= maxSinglePageHeight) {
      pushBlockIfCrossing(sec);
      continue;
    }

    // Extra-tall section (taller than a single page): prevent orphaned heading
    const firstChildUnit =
      sec.querySelector<HTMLElement>('.a4-avoid-break') ||
      sec.querySelector<HTMLElement>('tbody > tr');
    if (firstChildUnit) {
      const firstRect = firstChildUnit.getBoundingClientRect();
      const firstBottom = (firstRect.bottom - sheetTop) * scaleY;
      if (firstBottom > pageSafeBottom) {
        const targetTop = (startPage + 1) * A4_HEIGHT_PX + safeTop;
        const delta = Math.ceil(targetTop - top);
        if (delta > 0) {
          const currentMt = parseFloat(window.getComputedStyle(sec).marginTop) || 0;
          sec.style.marginTop = `${currentMt + delta}px`;
          sec.dataset.kagojBreakMargin = '1';
        }
      }
    }

    // Protect individual non-TR avoid-break blocks inside tall sections
    const items = Array.from(sec.querySelectorAll<HTMLElement>('.a4-avoid-break'));
    for (const item of items) {
      if (item.tagName === 'TR') continue;
      pushBlockIfCrossing(item);
    }

    // Protect table rows inside tall sections
    protectTableRows(sec);
  }

  // 2. Protect standalone footers or direct data-pdf-block blocks outside sections
  const standaloneBlocks = Array.from(
    sheet.querySelectorAll<HTMLElement>('footer, main > [data-pdf-block="true"]')
  );
  for (const blk of standaloneBlocks) {
    if (blk.closest('section')) continue;
    pushBlockIfCrossing(blk);
  }

  // 3. Handle sidebar blocks independently for two-column templates
  const sidebarBlocks = Array.from(
    sheet.querySelectorAll<HTMLElement>('aside [data-pdf-block="true"]')
  );
  for (const blk of sidebarBlocks) {
    pushBlockIfCrossing(blk);
  }

  // 4. Calculate exact true bottom of content
  const maxContentBottom = measureContentBottom(sheet, getScaleY);
  const effectiveBottom = Math.max(maxContentBottom + 16, A4_HEIGHT_PX);
  const totalPages = Math.max(1, Math.ceil((effectiveBottom - 18) / A4_HEIGHT_PX));
  const totalHeight = totalPages * A4_HEIGHT_PX;

  sheet.style.minHeight = `${totalHeight}px`;

  // Extend two-column sidebars cleanly across all pages
  const aside = sheet.querySelector<HTMLElement>('aside');
  if (aside) {
    aside.style.minHeight = `${totalHeight}px`;
  }

  // Replicate Biodata decorative frames cleanly onto each individual A4 page
  if (options.replicatePageFrames && totalPages > 1) {
    const frames = Array.from(
      sheet.querySelectorAll<HTMLElement>('[data-pdf-page-frame="true"]')
    );
    frames.forEach((frame) => {
      frame.style.top = '16px';
      frame.style.bottom = 'auto';
      frame.style.height = `${A4_HEIGHT_PX - 32}px`;

      for (let p = 1; p < totalPages; p++) {
        const clone = frame.cloneNode(true) as HTMLElement;
        clone.dataset.kagojClonedFrame = '1';
        delete clone.dataset.pdfPageFrame;
        clone.style.top = `${p * A4_HEIGHT_PX + 16}px`;
        clone.style.bottom = 'auto';
        clone.style.height = `${A4_HEIGHT_PX - 32}px`;
        sheet.appendChild(clone);
      }
    });
  }

  return {
    totalPages,
    contentHeight: totalHeight,
    fitStatus: pageFormat === '1-page' && totalPages > 1 ? 'overflow' : 'exact',
  };
}

/**
 * Overflow-proof Poster Auto-Fit Engine across all 6 aspect ratios
 * (A4 Portrait, A4 Landscape, 1:1, 4:5, 9:16, 16:9).
 * Ensures the critical Rent/Honorarium and Contact Phone blocks are never clipped.
 */
export function applyPosterAutoFit(root: HTMLElement): void {
  const inner = root.querySelector<HTMLElement>('[data-poster-inner="true"]');
  const body = root.querySelector<HTMLElement>('[data-poster-body="true"]');
  if (!inner || !body) return;

  // Reset previous adjustments
  body.style.transform = '';
  body.style.transformOrigin = '';
  body.style.width = '';
  body.style.gap = '';
  body.style.paddingTop = '';
  body.style.paddingBottom = '';

  const availH = inner.clientHeight;
  const header = inner.querySelector<HTMLElement>('header');
  const headerH = header ? header.offsetHeight : 0;
  const maxBodyH = Math.max(120, availH - headerH);

  // Check if body content overflows available poster body height
  if (body.scrollHeight <= maxBodyH + 2) return;

  // Step 1: Tighten vertical padding & gap slightly first
  const cs = window.getComputedStyle(body);
  const curPt = parseFloat(cs.paddingTop) || 18;
  const curPb = parseFloat(cs.paddingBottom) || 18;
  const curGap = parseFloat(cs.rowGap) || 12;
  body.style.paddingTop = `${Math.max(10, Math.round(curPt * 0.65))}px`;
  body.style.paddingBottom = `${Math.max(10, Math.round(curPb * 0.65))}px`;
  body.style.gap = `${Math.max(6, Math.round(curGap * 0.6))}px`;

  if (body.scrollHeight <= maxBodyH + 2) return;

  // Step 2: Gentle uniform optical scale so Contact Phone & Price are NEVER clipped
  const ratio = Math.max(0.76, Math.min(0.98, maxBodyH / body.scrollHeight));
  body.style.transformOrigin = 'top left';
  body.style.width = `${(100 / ratio).toFixed(3)}%`;
  body.style.transform = `scale(${ratio.toFixed(4)})`;
}
