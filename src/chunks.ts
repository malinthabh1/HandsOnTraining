/**
 * The heavy parts of the app load on demand, so the home page appears quickly: the module page,
 * the spreadsheet grid (Excel modules) and the Word editor (Word modules). The home and course
 * pages also fetch them in the background once the browser is idle.
 */
export const loadModulePage = () => import('./pages/ModulePage');
export const loadGrid = () => import('./grid/Grid');
export const loadWordEditor = () => import('./word/WordEditor');
export const loadPptEditor = () => import('./ppt/PptEditor');
export const loadPbiEditor = () => import('./pbi/PbiEditor');
export const loadPaEditor = () => import('./pa/PaEditor');
export const loadFlowEditor = () => import('./flow/FlowEditor');
export const loadPcEditor = () => import('./pc/PcDesktop');

function idle(fn: () => void) {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 4000 });
  else setTimeout(fn, 1500);
}

/** Fetch what the next page will need. Failures are ignored: the page loads it again when opened. */
export function prefetchFor(course: string | undefined) {
  idle(() => {
    const quiet = (p: Promise<unknown>) => p.catch(() => undefined);
    quiet(loadModulePage());
    if (course === 'word' || course === 'wordi') quiet(loadWordEditor());
    else if (course === 'ppt' || course === 'ppti') quiet(loadPptEditor());
    else if (course === 'pbi') quiet(loadPbiEditor());
    else if (course === 'pa') quiet(loadPaEditor());
    else if (course === 'flow') quiet(loadFlowEditor());
    else if (course === 'pc' || course === 'pci') quiet(loadPcEditor());
    else if (course === 'basics' || course === 'advanced') quiet(loadGrid());
  });
}
