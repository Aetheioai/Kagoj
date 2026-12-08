import { AppMode } from '../types/builder';

/**
 * Template counts per mode, kept in sync with the template arrays in
 * `templates.ts` (CV / Biodata) and `extraTemplates.ts` (all other modes).
 *
 * The home screen (ModeStep) only needs these numbers for its cards, so it
 * imports this tiny module instead of the full template metadata arrays —
 * that keeps ~77 KB of template data out of the initial bundle. The gallery
 * still loads the real arrays from templates.ts / extraTemplates.ts on demand.
 *
 * If you add or remove a template, update the matching count here.
 */
export const TEMPLATE_COUNTS: Record<AppMode, number> = {
  cv: 22,
  biodata: 37,
  job_app: 15,
  office_letter: 15,
  poster: 15,
  invoice: 15,
};
