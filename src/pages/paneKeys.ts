/** The part of the practice that listens for keys: the grid's key sink, the Word page, or the editor itself. */
const editor = () => document.querySelector<HTMLElement>('.practice .kb-sink, .practice .pcx, .practice .pp, .practice .bi, .practice .pa, .practice .flo') ?? document.querySelector<HTMLElement>('.practice [contenteditable=true]');

/** Copying text from the notes, and the browser's zoom, tab and reload keys, stay with the browser. */
const BROWSER = new Set(['c', 'x', 'v', 'a', 't', 'w', 'n', 'r', 'tab', '+', '-', '=', '0', 'control', 'alt', 'shift']);

function cyclePanes(back: boolean) {
  const stops = [editor(), document.querySelector<HTMLElement>('.tasks .task.open .task-head'), document.querySelector<HTMLElement>('.topbar .back')];
  const at = document.activeElement;
  const i = at?.closest('.practice, .ribbon-host') ? 0 : at?.closest('.tasks') ? 1 : at?.closest('.topbar') ? 2 : -1;
  const next = stops[i < 0 ? 0 : (i + (back ? 2 : 1)) % 3];
  if (next && !next.matches('a, button, textarea, [contenteditable], [tabindex]')) next.tabIndex = -1;
  next?.focus({ preventScroll: true });
}

/**
 * F6 moves between the practice, the tasks and the header (Tab belongs to the grid and the page).
 * App shortcuts pressed while the focus is on the tasks or notes go to the practice, so F5 or Ctrl + S
 * work after clicking a task instead of reloading or saving the web page.
 */
export function paneKeys(e: KeyboardEvent, hasOwnBodyKeys: boolean) {
  if (document.querySelector('.dlg-overlay, .pp-show, .pp-coach, .pq-pv')) return;
  if (e.key === 'F6' && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    e.stopImmediatePropagation();
    return cyclePanes(e.shiftKey);
  }
  const t = e.target instanceof HTMLElement ? e.target : null;
  const onPage = !t || t === document.body;
  if (onPage ? hasOwnBodyKeys : !t.closest('.tasks, .learn, .topbar') || t.closest('input[type=text], textarea, select')) return;
  const fn = /^F([1-9]|10)$/.test(e.key);
  const mod = (e.ctrlKey || e.metaKey) && (!BROWSER.has(e.key.toLowerCase()) || e.altKey);
  if (!fn && !mod) return;
  const to = editor();
  if (!to) return;
  to.focus({ preventScroll: true });
  const copy = new KeyboardEvent('keydown', { key: e.key, code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, shiftKey: e.shiftKey, bubbles: true, cancelable: true });
  if (!to.dispatchEvent(copy)) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }
}
