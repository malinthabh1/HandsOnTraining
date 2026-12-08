/**
 * The Word practice editor: a page you type in (contentEditable), a Word-style ribbon, the
 * Navigation, Comments, Editor and Accessibility panes and the dialogs. The page is read back into
 * the document model after every change; commands that work on the whole document (Replace All,
 * contents, accept all…) change the model and the page is drawn again from it.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PauseRegular, PlayRegular, StopRegular } from '@fluentui/react-icons';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';
import type { WordEvent } from './ctx';
import {
  anchorComment,
  applyInline,
  blockOf,
  caretFromPoint,
  caretOffsets,
  changeCase,
  clearInline,
  closestEl,
  findAll,
  insertTracked,
  lookAt,
  markDeleted,
  offsetInBlock,
  paint,
  paintLook,
  pageRange,
  selectedBlocks,
  selectLineAt,
  selectRange,
  selectSentenceAt,
  setCaret,
  settleEl,
  spaceRanges,
  spellRanges,
  topBlock,
  type Match,
  toggleList,
  unlistItem,
} from './dom';
import { blocksFrom, blocksHtml, runsFrom, runsHtml, TAG } from './html';
import {
  accessibilityIssues,
  allText,
  buildToc,
  headings,
  moveSection,
  pageLayout,
  paras,
  replaceAll,
  revisions,
  settleRevisions,
  spellingIssues,
  textOf,
  wordCount,
  type Align,
  type Block,
  type PicBlock,
  type Run,
  type Style,
  type WordDoc,
} from './model';
import { AltTextDialog, Backstage, PicturesDialog, PrintDialog, RenameDialog, ReplaceDialog, SaveAsDialog, VersionsDialog, WordCountDialog, WShareDialog } from './WordDialogs';
import { AccessPane, CommentsPane, EditorPane, NavPane } from './WordPanes';
import WordRibbon, { type WState } from './WordRibbon';
import './word.css';

interface Props {
  doc: WordDoc;
  onChange: (doc: WordDoc, undoable: boolean) => void;
  onEvent: (e: WordEvent) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  ribbonHost: HTMLElement | null;
  title: string;
}

type Dialog =
  | null
  | { k: 'replace' }
  | { k: 'wordCount' }
  | { k: 'print' | 'pdf' }
  | { k: 'share' }
  | { k: 'alt'; idx: number }
  | { k: 'pictures' | 'icons' }
  | { k: 'saveAs' }
  | { k: 'rename' }
  | { k: 'versions' }
  | { k: 'file' };

type Pane = null | 'comments' | 'editor' | 'access';

const PAGE_W = { A4: 794, Letter: 816 };
const PAGE_H = { A4: 1123, Letter: 1056 };
const MARGIN = { normal: [96, 96], narrow: [48, 48], wide: [96, 192] } as const;
const STYLE_FOR_TAG: Record<string, Style> = { P: 'Normal', H1: 'Title', H2: 'Heading 1', H3: 'Heading 2' };

const hfHtml = (runs: Run[], fields: { page: number; pages: number }) => `<p>${runsHtml(runs, fields) || '<br>'}</p>`;

export default function WordEditor({ doc, onChange, onEvent, onUndo, onRedo, canUndo, canRedo, ribbonHost, title }: Props) {
  const lang = useLang();
  const pageRef = useRef<HTMLDivElement>(null);
  const hdrRef = useRef<HTMLDivElement>(null);
  const ftrRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const docRef = useRef(doc);
  docRef.current = doc;
  /** The last document read from the page: when the prop is this one, the page is already up to date. */
  const lastOut = useRef<WordDoc | null>(null);
  const lastPush = useRef(0);
  const savedRange = useRef<Range | null>(null);
  const afterRender = useRef<(() => void) | null>(null);
  const plainNext = useRef(false);

  const [tab, setTab] = useState('Home');
  const [marks, setMarks] = useState(false);
  const [nav, setNav] = useState(false);
  const [navTab, setNavTab] = useState<'headings' | 'results'>('headings');
  const [navFocus, setNavFocus] = useState(0);
  const [query, setQuery] = useState('');
  const [pane, setPane] = useState<Pane>(null);
  const [activeCm, setActiveCm] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number | 'fit'>('fit');
  const [fitZoom, setFitZoom] = useState(1);
  const [hfEdit, setHfEdit] = useState<null | 'header' | 'footer'>(null);
  const [pic, setPic] = useState<number | null>(null);
  const [picBox, setPicBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [painter, setPainter] = useState<{ look: Record<string, string | null>; sticky: boolean } | null>(null);
  const [reading, setReading] = useState<null | 'play' | 'pause'>(null);
  const [ignored, setIgnored] = useState<Set<string>>(new Set());
  const [pasteOpts, setPasteOpts] = useState<{ x: number; y: number; before: WordDoc; at: { start: number; end: number }; html: string; text: string; open: boolean } | null>(null);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number; word: string; fix: string; range: Range } | null>(null);
  const [sel, setSel] = useState({
    bold: false,
    italic: false,
    underline: false,
    style: 'Normal' as Style | null,
    align: 'left' as Align,
    list: null as 'bullet' | 'number' | null,
    font: 'Calibri',
    size: 11,
    after: 0,
    line: 1.15,
    table: null as WState['table'],
    blockIdx: 0,
  });
  const [, bump] = useState(0);

  const z = zoom === 'fit' ? fitZoom : zoom;
  const log = onEvent;
  const cmd = useCallback((name: string, detail?: string) => onEvent({ type: 'cmd', name, detail }), [onEvent]);
  const say = (m: string) => setMsg(m);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 6000);
    return () => clearTimeout(t);
  }, [msg]);

  /* ------------------------------------------------------------ model ⇄ page */

  const fields = useMemo(() => ({ page: 1, pages: pageLayout(doc).pages }), [doc]);

  const activeRoot = (): HTMLElement | null => {
    const s = window.getSelection();
    const n = s?.rangeCount ? s.getRangeAt(0).startContainer : null;
    for (const el of [pageRef.current, hdrRef.current, ftrRef.current]) if (el && n && el.contains(n)) return el;
    return null;
  };

  /** Read the page (and header and footer) back into the model. */
  const sync = useCallback(
    (force = false, extra: Partial<WordDoc> = {}, keepDom = true) => {
      const page = pageRef.current;
      if (!page) return docRef.current;
      const blocks = blocksFrom(page);
      const hp = hdrRef.current?.querySelector('p');
      const fp = ftrRef.current?.querySelector('p');
      const next: WordDoc = { ...docRef.current, blocks, header: hp ? runsFrom(hp) : docRef.current.header, footer: fp ? runsFrom(fp) : docRef.current.footer, ...extra };
      if (keepDom) lastOut.current = next;
      const now = Date.now();
      const undoable = force || now - lastPush.current > 1200;
      if (undoable) lastPush.current = now;
      docRef.current = next;
      onChange(next, undoable);
      return next;
    },
    [onChange],
  );

  /** Change the model directly; the page is drawn again if its blocks changed. */
  const commit = useCallback(
    (next: WordDoc, undoable = true) => {
      lastPush.current = Date.now();
      docRef.current = next;
      onChange(next, undoable);
    },
    [onChange],
  );

  // Draw the page from the model when the model changed somewhere else (undo, reset, Replace All…).
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    if (lastOut.current && lastOut.current.blocks === doc.blocks) return;
    const focused = document.activeElement === page;
    const at = focused ? caretOffsets(page) : null;
    page.innerHTML = blocksHtml(doc.blocks);
    lastOut.current = doc;
    if (at) setCaret(page, at.start, at.end);
    const fn = afterRender.current;
    afterRender.current = null;
    fn?.();
    bump((x) => x + 1);
  }, [doc.blocks]); // eslint-disable-line react-hooks/exhaustive-deps

  // Enter makes <p> paragraphs (the browser default is <div>).
  useEffect(() => {
    document.execCommand('defaultParagraphSeparator', false, 'p');
  }, []);

  // Header and footer: drawn when not being edited.
  const hfDrawn = useRef<{ h?: Run[]; f?: Run[]; pages?: number }>({});
  useLayoutEffect(() => {
    const h = hdrRef.current;
    const f = ftrRef.current;
    if (h && hfEdit !== 'header' && (hfDrawn.current.h !== doc.header || hfDrawn.current.pages !== fields.pages)) h.innerHTML = hfHtml(doc.header, fields);
    if (f && hfEdit !== 'footer' && (hfDrawn.current.f !== doc.footer || hfDrawn.current.pages !== fields.pages)) f.innerHTML = hfHtml(doc.footer, fields);
    hfDrawn.current = { h: doc.header, f: doc.footer, pages: fields.pages };
  }, [doc.header, doc.footer, fields, hfEdit]);

  /* --------------------------------------------------------------- selection */

  const refreshSel = useCallback(() => {
    const root = activeRoot();
    const page = pageRef.current;
    if (!root || !page) return;
    const r = pageRange(root);
    if (!r) return;
    savedRange.current = r.cloneRange();
    const block = blockOf(r.startContainer, root);
    const el = r.startContainer instanceof HTMLElement ? r.startContainer : r.startContainer.parentElement;
    const cs = el ? getComputedStyle(el) : null;
    const tableEl = closestEl(r.startContainer, 'table', page);
    const li = closestEl(r.startContainer, 'li', root);
    const bcs = block ? getComputedStyle(block) : null;
    const top = topBlock(r.startContainer, page);
    let blockIdx = 0;
    if (top && root === page) {
      for (const c of page.children) {
        if (c === top) break;
        blockIdx += /^(UL|OL)$/.test(c.tagName) ? c.querySelectorAll('li').length : 1;
      }
    }
    const ta = (block?.style.textAlign || bcs?.textAlign || 'left') as string;
    setSel({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      style: block ? (li ? 'Normal' : (STYLE_FOR_TAG[block.tagName] ?? 'Normal')) : null,
      align: (ta === 'center' || ta === 'right' || ta === 'justify' ? ta : 'left') as Align,
      list: li ? (li.parentElement?.tagName === 'OL' ? 'number' : 'bullet') : null,
      font: cs ? cs.fontFamily.split(',')[0].replace(/["']/g, '').trim() : 'Calibri',
      size: cs ? Math.round(parseFloat(cs.fontSize) * 0.75 * 2) / 2 : 11,
      after: block?.style.marginBottom ? Math.round(parseFloat(block.style.marginBottom)) : 0,
      line: block?.style.lineHeight ? Number(block.style.lineHeight) : 1.15,
      table: tableEl
        ? { header: tableEl.classList.contains('hdr'), banded: tableEl.classList.contains('band'), tstyle: tableEl.classList.contains('t-plain') ? 'plain' : tableEl.classList.contains('t-accent') ? 'accent' : 'grid', repeat: !!tableEl.dataset.repeat }
        : null,
      blockIdx,
    });
  }, []);

  useEffect(() => {
    const on = () => refreshSel();
    document.addEventListener('selectionchange', on);
    return () => document.removeEventListener('selectionchange', on);
  }, [refreshSel]);

  /** Put the selection back in the page (a ribbon drop-down may have taken focus). */
  const restore = (): HTMLElement | null => {
    const root = activeRoot();
    if (root) return root;
    const r = savedRange.current;
    const page = pageRef.current;
    if (!page) return null;
    const host = r ? [page, hdrRef.current, ftrRef.current].find((el) => el && el.contains(r.startContainer)) : null;
    if (r && host && document.contains(r.startContainer)) {
      host.focus({ preventScroll: true });
      const s = window.getSelection()!;
      s.removeAllRanges();
      s.addRange(r);
      return host;
    }
    page.focus({ preventScroll: true });
    return pageRef.current;
  };

  /* -------------------------------------------------------- decorations */

  const pageText = useMemo(() => allText(doc), [doc]);
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const t = setTimeout(() => {
      paint('wd-spell', spellRanges(page, ignored).map((x) => x.range));
      paint('wd-space', marks ? spaceRanges(page) : []);
    }, 250);
    return () => clearTimeout(t);
  }, [pageText, ignored, marks, doc.blocks]);

  const [matches, setMatches] = useState<Match[]>([]);
  useEffect(() => {
    const page = pageRef.current;
    if (!page || !nav) return paint('wd-find', []);
    const t = setTimeout(() => {
      const m = query ? findAll(page, query, {}) : [];
      setMatches(m);
      paint('wd-find', m.map((x) => rangeOf(x)));
    }, 150);
    return () => clearTimeout(t);
  }, [query, nav, pageText]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => ['wd-find', 'wd-spell', 'wd-space'].forEach((n) => paint(n, [])), []);

  // Fit the page to the window width.
  const pageW = doc.page.landscape ? PAGE_H[doc.page.size] : PAGE_W[doc.page.size];
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setFitZoom(Math.max(0.4, Math.min(1.25, (el.clientWidth - 48) / pageW))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [pageW]);

  // The selected picture's frame.
  useLayoutEffect(() => {
    const page = pageRef.current;
    const sheet = sheetRef.current;
    if (pic === null || !page || !sheet) return setPicBox(null);
    const img = page.querySelectorAll('img')[pic];
    if (!img) return setPic(null);
    page.querySelectorAll('.pic-p.sel').forEach((p) => p.classList.remove('sel'));
    img.parentElement?.classList.add('sel');
    const a = img.getBoundingClientRect();
    const b = sheet.getBoundingClientRect();
    setPicBox({ x: (a.left - b.left) / z, y: (a.top - b.top) / z, w: a.width / z, h: a.height / z });
  }, [pic, doc, z]);

  /* --------------------------------------------------------------- helpers */

  const rangeOf = (m: Match) => {
    const r = document.createRange();
    let i = 0;
    let sNode: Node = m.tb.block;
    let sOff = 0;
    let eNode: Node = m.tb.block;
    let eOff = 0;
    for (; i < m.tb.map.length; i++) {
      const { node, start } = m.tb.map[i];
      if (m.start >= start && m.start <= start + node.length) {
        sNode = node;
        sOff = m.start - start;
        break;
      }
    }
    for (let j = i; j < m.tb.map.length; j++) {
      const { node, start } = m.tb.map[j];
      if (m.end >= start && m.end <= start + node.length) {
        eNode = node;
        eOff = m.end - start;
        break;
      }
    }
    r.setStart(sNode, sOff);
    r.setEnd(eNode, eOff);
    return r;
  };

  /** The top-level element the caret is in, and whether the caret is at its very start. */
  const caretTop = () => {
    const page = pageRef.current!;
    const live = pageRange(page);
    const saved = savedRange.current && page.contains(savedRange.current.startContainer) ? savedRange.current : null;
    const r = live ?? saved;
    const top = !r
      ? (page.lastElementChild as HTMLElement | null)
      : r.startContainer === page
        ? ((page.children[r.startOffset] ?? page.lastElementChild) as HTMLElement | null)
        : topBlock(r.startContainer, page);
    const block = r ? blockOf(r.startContainer, page) : null;
    const atStart = !!(r && block && offsetInBlock(block, r.startContainer, r.startOffset) === 0);
    return { top, atStart, empty: !!top && /^(P|H1|H2|H3)$/.test(top.tagName) && !top.textContent && !top.querySelector('img') };
  };

  /** Insert a block element at the caret (replacing an empty paragraph), keeping a paragraph after it. */
  const insertBlockEl = (html: string, before?: boolean): HTMLElement | null => {
    const page = pageRef.current!;
    const holder = document.createElement('div');
    holder.innerHTML = html;
    const el = holder.firstElementChild as HTMLElement | null;
    if (!el) return null;
    const { top, atStart, empty } = caretTop();
    if (!top) page.appendChild(el);
    else if (empty) page.replaceChild(el, top);
    else if (before ?? atStart) page.insertBefore(el, top);
    else page.insertBefore(el, top.nextSibling);
    if (!el.nextElementSibling || !/^(P|H1|H2|H3|UL|OL)$/.test(el.nextElementSibling.tagName) || el.nextElementSibling.classList.contains('pic-p')) {
      const p = document.createElement('p');
      p.innerHTML = '<br>';
      page.insertBefore(p, el.nextSibling);
    }
    requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest' }));
    return el;
  };

  const focusPage = () => pageRef.current?.focus({ preventScroll: true });

  const selectWordAtCaret = () => {
    const s = window.getSelection() as Selection & { modify?: (a: string, d: string, g: string) => void };
    if (!s.rangeCount || !s.isCollapsed || !s.modify) return;
    s.modify('move', 'backward', 'word');
    s.modify('extend', 'forward', 'word');
  };

  /* ------------------------------------------------------------ commands */

  const setStyle = (style: Style) => {
    const root = restore();
    if (!root || root !== pageRef.current) return;
    const blocks = selectedBlocks(root).filter((b) => b.tagName !== 'TD');
    if (!blocks.length) return;
    const at = caretOffsets(root);
    blocks.forEach((b0) => {
      // A list item becomes its own paragraph again.
      if (b0.tagName === 'LI' && b0.parentElement?.parentElement !== root) return;
      const b = b0.tagName === 'LI' ? unlistItem(b0) : b0;
      const tag = TAG[style].toUpperCase();
      if (b.tagName === tag) return;
      const n = document.createElement(tag);
      n.innerHTML = b.innerHTML;
      if (b.getAttribute('style')) n.setAttribute('style', b.getAttribute('style')!);
      // Heading styles bring their own look: drop hand-made bold.
      if (style !== 'Normal') n.querySelectorAll('b,strong').forEach((x) => x.replaceWith(...x.childNodes));
      // Like Word: font and size set by hand on the whole paragraph give way to the new style.
      const full = n.textContent ?? '';
      n.querySelectorAll<HTMLElement>('span[style]').forEach((sp) => {
        if ((sp.textContent ?? '') !== full) return;
        sp.style.fontSize = '';
        sp.style.fontFamily = '';
        if (!sp.getAttribute('style')?.trim()) sp.removeAttribute('style');
        if (!sp.attributes.length) sp.replaceWith(...sp.childNodes);
      });
      b.replaceWith(n);
    });
    if (at) setCaret(root, at.start, at.end);
    sync(true);
    cmd('style', style);
    refreshSel();
  };

  const forBlocks = (fn: (b: HTMLElement) => void, name: string, detail?: string) => {
    const root = restore();
    if (!root) return;
    const bs = selectedBlocks(root);
    bs.forEach(fn);
    sync(true);
    cmd(name, detail);
    refreshSel();
  };

  const listCmd = (type: 'bullet' | 'number') => {
    const root = restore();
    if (!root || root !== pageRef.current) return;
    const at = caretOffsets(root);
    toggleList(root, selectedBlocks(root), type === 'bullet' ? 'UL' : 'OL');
    if (at) setCaret(root, at.start, at.end);
    sync(true);
    cmd('list', type);
    refreshSel();
  };

  const pageBreak = () => {
    const page = pageRef.current;
    if (!page) return;
    restore();
    const { top, atStart } = caretTop();
    if (top && !atStart && /^(P|H1|H2|H3)$/.test(top.tagName)) {
      document.execCommand('insertParagraph');
      const r = pageRange(page);
      const nt = r ? topBlock(r.startContainer, page) : null;
      const hr = document.createElement('hr');
      hr.className = 'pb';
      hr.contentEditable = 'false';
      if (nt) page.insertBefore(hr, nt);
    } else {
      const hr = document.createElement('hr');
      hr.className = 'pb';
      hr.contentEditable = 'false';
      if (top) page.insertBefore(hr, top);
      else page.appendChild(hr);
    }
    sync(true);
    cmd('pageBreak');
  };

  const insertTable = (rows: number, cols: number) => {
    const page = pageRef.current;
    if (!page) return;
    restore();
    const row = `<tr>${'<td><br></td>'.repeat(cols)}</tr>`;
    const el = insertBlockEl(`<table class="wt t-grid hdr"><tbody>${row.repeat(rows)}</tbody></table>`, false);
    const td = el?.querySelector('td');
    if (td) {
      focusPage();
      const r = document.createRange();
      r.setStart(td, 0);
      r.collapse(true);
      selectRange(r);
    }
    sync(true);
    cmd('table', `${rows}x${cols}`);
    setTab('Table Design');
  };

  const insertPicture = (id: string) => {
    const page = pageRef.current;
    if (!page) return;
    restore();
    const b: PicBlock = { k: 'img', pic: id, alt: '', wrap: 'inline', w: id === 'gear' || id === 'warning' ? 12 : 50 };
    const el = insertBlockEl(blocksHtml([b]), false);
    sync(true);
    cmd('picture', id);
    const idx = el ? [...page.querySelectorAll('img')].indexOf(el.querySelector('img')!) : -1;
    if (idx >= 0) {
      setPic(idx);
      setTab('Picture Format');
    }
  };

  const picEl = () => (pic === null ? null : (pageRef.current?.querySelectorAll('img')[pic] ?? null));

  const withTable = (fn: (t: HTMLTableElement, td: HTMLTableCellElement | null) => void, name: string, detail?: string) => {
    const page = pageRef.current;
    restore();
    const r = savedRange.current;
    const td = r ? (closestEl(r.startContainer, 'td', page!) as HTMLTableCellElement | null) : null;
    const t = r ? (closestEl(r.startContainer, 'table', page!) as HTMLTableElement | null) : null;
    if (!t) return say('Click in a table first.');
    fn(t, td);
    sync(true);
    cmd(name, detail);
    refreshSel();
  };

  const tocUpdate = (base = docRef.current, quiet = false) => {
    if (!base.blocks.some((b) => b.k === 'toc')) {
      if (!quiet) say('There is no table of contents yet. References > Table of Contents inserts one.');
      return;
    }
    const entries = buildToc(base);
    commit({ ...base, blocks: base.blocks.map((b): Block => (b.k === 'toc' ? { k: 'toc', entries } : b)) });
    if (!quiet) {
      cmd('tocUpdate');
      say('Table of contents updated.');
    }
  };

  const findNext = (what: string, o: { matchCase?: boolean; wholeWord?: boolean }): Match | null => {
    const page = pageRef.current!;
    const all = findAll(page, what, o);
    if (!all.length) return null;
    const cur = savedRange.current && page.contains(savedRange.current.startContainer) ? savedRange.current : null;
    const next =
      (cur &&
        all.find((m) => {
          const r = rangeOf(m);
          return r.compareBoundaryPoints(Range.START_TO_END, cur) > 0 && r.compareBoundaryPoints(Range.START_TO_START, cur) > 0;
        })) ||
      all[0];
    focusPage();
    selectRange(rangeOf(next));
    savedRange.current = rangeOf(next);
    return next;
  };

  const readAloud = () => {
    const synth = window.speechSynthesis;
    cmd('readAloud');
    if (!synth) return say('Read Aloud needs speech support in this browser. In Word, Review > Read Aloud reads your text out.');
    synth.cancel();
    const r = savedRange.current;
    const text = r && !r.collapsed ? r.toString() : allText(docRef.current);
    const u = new SpeechSynthesisUtterance(text.slice(0, 4000));
    u.lang = 'en-GB';
    u.onend = () => setReading(null);
    synth.speak(u);
    setReading('play');
  };

  const run = (name: string, arg?: string): void => {
    const page = pageRef.current;
    if (!page) return;
    const d = docRef.current;
    switch (name) {
      case 'noop':
        return;
      case 'undo':
        return onUndo();
      case 'redo':
        return onRedo();
      case 'tab':
        return setTab(arg ?? 'Home');
      case 'search':
        return cmd('search', arg);
      case 'later': {
        const [f, w] = (arg ?? '').split('|');
        return say(`“${f}” isn't part of this practice. You'll find it in ${w}.`);
      }
      case 'file':
        if (arg === 'saveas') return setDialog({ k: 'saveAs' });
        if (arg === 'rename') return setDialog({ k: 'rename' });
        return setDialog({ k: 'file' });
      case 'saveAs':
        return setDialog({ k: 'saveAs' });
      case 'rename':
        return setDialog({ k: 'rename' });
      case 'versions':
        cmd('versions');
        return setDialog({ k: 'versions' });
      case 'autosave':
        if (!d.cloud) {
          say('AutoSave works when the file is in OneDrive or SharePoint. Save it there first.');
          return setDialog({ k: 'saveAs' });
        }
        commit({ ...d, autosave: !d.autosave }, false);
        return cmd('autosave', d.autosave ? 'off' : 'on');
      case 'share':
        return setDialog({ k: 'share' });
      case 'print':
        return setDialog({ k: 'print' });
      case 'pdf':
        return setDialog({ k: 'pdf' });
      case 'wordCount':
        cmd('wordCount');
        return setDialog({ k: 'wordCount' });
      case 'replace':
        return setDialog({ k: 'replace' });
      case 'find':
        setNav(true);
        setNavTab('results');
        setNavFocus((x) => x + 1);
        return cmd('find');
      case 'nav':
        setNav((n) => !n);
        setNavTab('headings');
        return cmd('nav');
      case 'pane': {
        const p = arg as Pane;
        return setPane((cur) => (cur === p ? null : p));
      }
      case 'editor':
        setPane('editor');
        return cmd('editor');
      case 'accessibility':
        setPane('access');
        return cmd('accessibility');
      case 'readAloud':
        return readAloud();
      case 'marks':
        setMarks((m) => !m);
        return cmd('marks', marks ? 'off' : 'on');
      case 'zoom':
        if (arg === 'fit') return setZoom('fit');
        if (arg === '100') return setZoom(1);
        return setZoom(Math.max(0.5, Math.min(2, Math.round((z + (arg === 'in' ? 0.1 : -0.1)) * 10) / 10)));
      case 'ruler':
        return say('The ruler isn’t part of this practice. Use Increase Indent and Layout > Spacing instead.');
      case 'selectAll': {
        focusPage();
        const r = document.createRange();
        r.selectNodeContents(page);
        selectRange(r);
        return log({ type: 'select', kind: 'all' });
      }
      case 'bold':
      case 'italic':
      case 'underline':
        if (!restore()) return;
        document.execCommand(name);
        sync(true);
        return refreshSel();
      case 'font':
      case 'size':
      case 'color':
      case 'highlight': {
        const root = restore();
        if (!root) return;
        const prop = { font: 'font-family', size: 'font-size', color: 'color', highlight: 'background-color' }[name];
        const v = !arg ? null : name === 'size' ? `${arg}pt` : arg;
        if (!applyInline(root, { [prop]: v })) return say('Select some text first.');
        sync(true);
        cmd(name, arg);
        return refreshSel();
      }
      case 'grow':
      case 'shrink': {
        const root = restore();
        if (!root) return;
        const SZ = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36, 48, 72];
        const cur = sel.size;
        const v = name === 'grow' ? (SZ.find((x) => x > cur) ?? 72) : ([...SZ].reverse().find((x) => x < cur) ?? 8);
        if (!applyInline(root, { 'font-size': `${v}pt` })) return say('Select some text first.');
        sync(true);
        cmd('size', String(v));
        return refreshSel();
      }
      case 'case': {
        const root = restore();
        if (!root) return;
        if (!changeCase(root, arg as 'upper' | 'lower' | 'title' | 'sentence' | undefined)) return say('Select some text first.');
        sync(true);
        return cmd('case', arg);
      }
      case 'clearText':
      case 'clearAll': {
        const root = restore();
        if (!root) return;
        if (!clearInline(root)) return say('Select the text first.');
        if (name === 'clearAll' && root === page) {
          const at = caretOffsets(root);
          selectedBlocks(root).forEach((b) => {
            b.removeAttribute('style');
            if (/^H[1-6]$/.test(b.tagName)) {
              const p = document.createElement('p');
              p.innerHTML = b.innerHTML;
              b.replaceWith(p);
            }
          });
          if (at) setCaret(root, at.start, at.end);
        }
        sync(true);
        return cmd('clearFormat', name === 'clearAll' ? 'all' : 'text');
      }
      case 'painter': {
        if (painter) return setPainter(null);
        const root = restore();
        if (!root) return;
        setPainter({ look: lookAt(root), sticky: arg === 'sticky' });
        cmd('painter');
        return say('Format Painter: select the text to paint. Press Esc to stop.');
      }
      case 'cut':
      case 'copy':
        restore();
        document.execCommand(name);
        return;
      case 'paste':
        return void pasteFromClipboard(arg as 'keep' | 'merge' | 'text' | undefined);
      case 'style':
        return setStyle(arg as Style);
      case 'list':
        return listCmd(arg as 'bullet' | 'number');
      case 'indent':
      case 'outdent': {
        const root = restore();
        if (!root) return;
        const bs = selectedBlocks(root);
        if (bs.some((b) => b.tagName === 'LI')) {
          document.execCommand(name);
          sync(true);
          return cmd(name);
        }
        return forBlocks(
          (b) => {
            const cur = Math.round((parseFloat(b.style.marginLeft) || 0) / 1.27);
            const n = Math.max(0, cur + (name === 'indent' ? 1 : -1));
            b.style.marginLeft = n ? `${(n * 1.27).toFixed(2)}cm` : '';
          },
          name,
        );
      }
      case 'align':
        return forBlocks((b) => (b.style.textAlign = arg === 'left' ? '' : (arg ?? '')), 'align', arg);
      case 'after':
        return forBlocks((b) => (b.style.marginBottom = `${Number(arg)}pt`), 'spacing', arg);
      case 'line':
        return forBlocks((b) => (b.style.lineHeight = String(Number(arg))), 'lineSpacing', arg);
      case 'pageBreak':
        return pageBreak();
      case 'tablePick':
        setTab('Insert');
        return say('Insert > Table: drag over the grid to pick the size.');
      case 'table': {
        const [r, c] = (arg ?? '2x2').split('x').map(Number);
        return insertTable(r, c);
      }
      case 'tHeader':
        return withTable((t) => t.classList.toggle('hdr'), 'tHeader');
      case 'tBanded':
        return withTable((t) => t.classList.toggle('band'), 'tBanded');
      case 'tStyle':
        return withTable(
          (t) => {
            t.classList.remove('t-grid', 't-plain', 't-accent');
            t.classList.add(`t-${arg}`);
          },
          'tStyle',
          arg,
        );
      case 'tRepeat':
        return withTable((t) => (t.dataset.repeat ? delete t.dataset.repeat : (t.dataset.repeat = '1')), 'tRepeat');
      case 'tRow':
        return withTable(
          (t, td) => {
            const tr = td?.parentElement ?? t.rows[t.rows.length - 1];
            const n = document.createElement('tr');
            n.innerHTML = '<td><br></td>'.repeat(tr.children.length);
            tr.parentElement!.insertBefore(n, arg === 'above' ? tr : tr.nextSibling);
          },
          'tRow',
          arg,
        );
      case 'tCol':
        return withTable(
          (t, td) => {
            const ci = td ? td.cellIndex : t.rows[0].cells.length - 1;
            [...t.rows].forEach((row) => {
              const c = document.createElement('td');
              c.innerHTML = '<br>';
              row.insertBefore(c, arg === 'left' ? row.cells[ci] : (row.cells[ci]?.nextSibling ?? null));
            });
          },
          'tCol',
          arg,
        );
      case 'tDelRow':
        return withTable((t, td) => {
          if (t.rows.length <= 1) t.remove();
          else td?.parentElement?.remove();
        }, 'tDelRow');
      case 'tDelCol':
        return withTable((t, td) => {
          const ci = td?.cellIndex ?? -1;
          if (ci < 0) return;
          if (t.rows[0].cells.length <= 1) t.remove();
          else [...t.rows].forEach((row) => row.cells[ci]?.remove());
        }, 'tDelCol');
      case 'tDelTable':
        return withTable((t) => t.remove(), 'tDelTable');
      case 'pictures':
        return setDialog({ k: 'pictures' });
      case 'icons':
        return setDialog({ k: 'icons' });
      case 'altText':
        if (pic === null) return say('Select a picture first.');
        return setDialog({ k: 'alt', idx: pic });
      case 'wrap': {
        const img = picEl();
        if (!img) return say('Select a picture first.');
        img.dataset.wrap = arg;
        img.parentElement!.className = `pic-p wrap-${arg} sel`;
        sync(true);
        cmd('wrap', arg);
        return bump((x) => x + 1);
      }
      case 'picSize': {
        const img = picEl();
        if (!img) return;
        const w = Math.max(8, Math.min(100, (Number(img.dataset.w) || 50) + Number(arg)));
        img.dataset.w = String(w);
        img.style.width = `${w}%`;
        sync(true);
        cmd('picSize', String(w));
        return bump((x) => x + 1);
      }
      case 'picDelete': {
        const img = picEl();
        if (!img) return;
        img.parentElement?.remove();
        setPic(null);
        sync(true);
        return cmd('picDelete');
      }
      case 'header':
      case 'footer': {
        setPic(null);
        setHfEdit(name);
        cmd(name);
        requestAnimationFrame(() => {
          const el = name === 'header' ? hdrRef.current : ftrRef.current;
          if (!el) return;
          el.focus();
          const r = document.createRange();
          r.selectNodeContents(el.querySelector('p') ?? el);
          r.collapse(false);
          selectRange(r);
        });
        return;
      }
      case 'closeHf':
        setHfEdit(null);
        sync(true);
        return focusPage();
      case 'pageNumbers': {
        const plain = d.footer.filter((r) => !r.field && !/^(Page | of )$/.test(r.t));
        const footer: Run[] =
          arg === 'remove' ? plain : arg === 'plain' ? [...plain, ...(plain.length ? [{ t: '    ' }] : []), { t: '', field: 'page' }] : [...plain, ...(plain.length ? [{ t: '    ' }] : []), { t: 'Page ' }, { t: '', field: 'page' }, { t: ' of ' }, { t: '', field: 'pages' }];
        if (ftrRef.current) ftrRef.current.innerHTML = hfHtml(footer, fields);
        commit({ ...d, footer });
        cmd('pageNumbers', arg ?? 'xofy');
        return say(arg === 'remove' ? 'Page numbers removed.' : 'Page numbers added to the footer.');
      }
      case 'margins':
        commit({ ...d, page: { ...d.page, margins: arg as 'normal' } });
        return cmd('margins', arg);
      case 'orientation':
        commit({ ...d, page: { ...d.page, landscape: arg === 'landscape' } });
        return cmd('orientation', arg);
      case 'pageSize':
        commit({ ...d, page: { ...d.page, size: arg as 'A4' } });
        return cmd('pageSize', arg);
      case 'tocInsert': {
        restore();
        insertBlockEl(`<div class="toc" contenteditable="false" data-toc="[]"></div>`);
        const next = sync(true, {}, false);
        tocUpdate(next, true);
        cmd('tocInsert');
        return say('Table of contents inserted. After you change headings, use References > Update Table.');
      }
      case 'tocUpdate':
        return tocUpdate();
      case 'tocRemove':
        commit({ ...d, blocks: d.blocks.filter((b) => b.k !== 'toc') });
        return cmd('tocRemove');
      case 'comment':
        return newComment();
      case 'commentDelete':
        if (!activeCm) return say('Click a comment first.');
        return deleteComment(activeCm);
      case 'commentNav': {
        const list = d.comments.filter((c) => !c.resolved);
        if (!list.length) return say('There are no comments.');
        const i = list.findIndex((c) => c.id === activeCm);
        const next = list[(i + (arg === 'prev' ? -1 : 1) + list.length) % list.length];
        setPane('comments');
        setActiveCm(next.id);
        page.querySelector(`mark.cm[data-cm="${next.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      case 'track': {
        const on = arg ? arg === 'on' : !d.track;
        commit({ ...d, track: on }, false);
        cmd('track', on ? 'on' : 'off');
        return say(on ? 'Track Changes is on: your edits are marked.' : 'Track Changes is off.');
      }
      case 'accept':
      case 'reject':
        return settle(name === 'accept', arg ?? 'one');
      case 'changeNav': {
        const els = [...page.querySelectorAll<HTMLElement>('ins,del')];
        if (!els.length) return say('There are no tracked changes in the document.');
        const cur = savedRange.current;
        const after = (el: HTMLElement) => {
          if (!cur) return true;
          const r = document.createRange();
          r.selectNodeContents(el);
          return r.compareBoundaryPoints(Range.START_TO_END, cur) > 0;
        };
        const target = arg === 'prev' ? ([...els].reverse().find((el) => !after(el)) ?? els[els.length - 1]) : (els.find((el) => after(el) && !el.contains(cur?.startContainer ?? null)) ?? els[0]);
        focusPage();
        const r = document.createRange();
        r.selectNodeContents(target);
        selectRange(r);
        return;
      }
      default:
        return;
    }
  };

  /* ---------------------------------------------------------- track changes */

  const settle = (accept: boolean, scope: string): void => {
    const page = pageRef.current!;
    const d = docRef.current;
    if (scope === 'one') {
      restore();
      const r = savedRange.current;
      const el = r ? (closestEl(r.startContainer, 'ins,del', page) ?? [...page.querySelectorAll<HTMLElement>('ins,del')].find((x) => r.intersectsNode(x)) ?? null) : null;
      if (!el) return say('Put the cursor in a tracked change first (Review > Next).');
      settleEl(el, accept);
      sync(true);
      cmd(accept ? 'accept' : 'reject', 'one');
      return run('changeNav', 'next');
    }
    if (!revisions(d).length) return say('There are no tracked changes in the document.');
    const author = scope.startsWith('by:') ? scope.slice(3) : undefined;
    let next = settleRevisions(d, accept, author);
    if (scope === 'allStop') next = { ...next, track: false };
    commit(next);
    cmd(accept ? 'accept' : 'reject', scope);
    say(`${accept ? 'Accepted' : 'Rejected'} ${author ? `every change by ${author}` : 'every change'}.`);
  };

  /* -------------------------------------------------------------- comments */

  const newComment = () => {
    const page = pageRef.current!;
    const root = restore();
    if (root !== page) return say('Click in the document text first.');
    const r = pageRange(page);
    if (r?.collapsed) selectWordAtCaret();
    const id = `c${Date.now().toString(36)}`;
    if (!anchorComment(page, id)) return say('Select the text to comment on first.');
    const next = sync(true, {}, true);
    commit({ ...next, comments: [...next.comments, { id, author: 'You', text: '', replies: [], resolved: false }] }, false);
    lastOut.current = docRef.current;
    setPane('comments');
    setActiveCm(id);
  };

  const updComment = (id: string, fn: (c: WordDoc['comments'][number]) => WordDoc['comments'][number]) => {
    const d = docRef.current;
    const next = { ...d, comments: d.comments.map((c) => (c.id === id ? fn(c) : c)) };
    lastOut.current = lastOut.current && lastOut.current.blocks === d.blocks ? next : lastOut.current;
    commit(next);
  };

  const deleteComment = (id: string) => {
    const page = pageRef.current!;
    page.querySelectorAll(`mark.cm[data-cm="${id}"]`).forEach((m) => m.replaceWith(...m.childNodes));
    page.normalize();
    const next = sync(true);
    commit({ ...next, comments: next.comments.filter((c) => c.id !== id) }, false);
    lastOut.current = docRef.current;
    if (activeCm === id) setActiveCm(null);
    cmd('commentDelete');
  };

  /* ------------------------------------------------------------------ paste */

  async function pasteFromClipboard(how?: 'keep' | 'merge' | 'text') {
    const page = pageRef.current!;
    const root = restore();
    if (!root) return;
    let html = '';
    let text = '';
    try {
      if (how !== 'text' && navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const it of items) {
          if (it.types.includes('text/html')) html = await (await it.getType('text/html')).text();
          if (it.types.includes('text/plain')) text = await (await it.getType('text/plain')).text();
        }
      } else text = (await navigator.clipboard?.readText?.()) ?? '';
    } catch {
      return say('The browser blocked the Paste button. Press Ctrl + V to paste (Ctrl + Shift + V for text only).');
    }
    if (!html && !text) return say('The clipboard is empty.');
    root.focus();
    if (savedRange.current) selectRange(savedRange.current);
    insertPasted(root === page ? how ?? 'keep' : 'text', html, text);
  }

  /** Insert clipboard content at the caret the way a paste option says. */
  const insertPasted = (how: 'keep' | 'merge' | 'text', html: string, text: string) => {
    const page = pageRef.current!;
    if (docRef.current.track) {
      insertTracked(activeRoot() ?? page, text.replace(/\r?\n+/g, ' '));
      sync(true);
      return cmd('paste', how);
    }
    if (how === 'text' || !html) {
      const lines = text.replace(/\r/g, '').split('\n');
      lines.forEach((line, i) => {
        if (i) document.execCommand('insertParagraph');
        if (line) document.execCommand('insertText', false, line);
      });
    } else {
      const tmp = document.createElement('div');
      tmp.innerHTML = html.replace(/<!--[\s\S]*?-->/g, '');
      let blocks = blocksFrom(tmp).filter((b) => b.k !== 'toc');
      if (how === 'merge')
        blocks = blocks.map((b) => (b.k === 'p' ? { k: 'p', style: 'Normal', runs: b.runs.map((r) => ({ t: r.t, ...(r.b ? { b: true } : {}), ...(r.i ? { i: true } : {}), ...(r.u ? { u: true } : {}) })) } : b));
      const single = blocks.length === 1 && blocks[0].k === 'p' && !blocks[0].list;
      const out = single ? runsHtml((blocks[0] as { runs: Run[] }).runs) : blocksHtml(blocks).replace(/<p><br><\/p>$/, '');
      document.execCommand('insertHTML', false, out);
    }
    lastOut.current = null;
    sync(true, {}, false);
    cmd('paste', how);
  };

  /* ------------------------------------------------------------ page events */

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const onBefore = (e: InputEvent) => {
      const t = e.inputType;
      if (t === 'historyUndo' || t === 'historyRedo') {
        e.preventDefault();
        if (t === 'historyUndo') onUndo();
        else onRedo();
        return;
      }
      if (!docRef.current.track) return;
      const root = (e.currentTarget as HTMLElement) ?? page;
      if (t === 'insertText' || t === 'insertReplacementText') {
        e.preventDefault();
        insertTracked(root, e.data ?? e.dataTransfer?.getData('text/plain') ?? '');
        sync();
        return;
      }
      if (t === 'insertFromPaste' || t === 'insertFromDrop') {
        e.preventDefault();
        insertTracked(root, (e.dataTransfer?.getData('text/plain') ?? '').replace(/\r?\n+/g, ' '));
        sync(true);
        return;
      }
      if (t.startsWith('delete')) {
        e.preventDefault();
        const s = window.getSelection() as Selection & { modify?: (a: string, d: string, g: string) => void };
        if (!s.rangeCount) return;
        const back = !t.includes('Forward');
        if (s.isCollapsed && s.modify) s.modify('extend', back ? 'backward' : 'forward', t.includes('Word') ? 'word' : 'character');
        const r = s.getRangeAt(0);
        if (r.collapsed) return;
        const at = caretOffsets(root)!;
        const removed = markDeleted(root, r);
        setCaret(root, back ? at.start : at.end - removed);
        sync();
      }
    };
    const els = [page, hdrRef.current, ftrRef.current].filter(Boolean) as HTMLElement[];
    els.forEach((el) => el.addEventListener('beforeinput', onBefore as EventListener));
    return () => els.forEach((el) => el.removeEventListener('beforeinput', onBefore as EventListener));
  }, [onUndo, onRedo, sync]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    const ctrl = e.ctrlKey || e.metaKey;
    const page = pageRef.current!;
    const stop = () => {
      e.preventDefault();
      e.stopPropagation();
    };
    if (ctrl && (k === 'Home' || k === 'End')) {
      log({ type: 'key', combo: `Ctrl+${k}` });
      if (k === 'Home' && !e.shiftKey) requestAnimationFrame(() => canvasRef.current?.scrollTo({ top: 0 }));
    }
    if (k === 'Escape') {
      if (painter) setPainter(null);
      if (hfEdit) run('closeHf');
      if (reading) {
        window.speechSynthesis?.cancel();
        setReading(null);
      }
      setCtxMenu(null);
      setPasteOpts(null);
      return;
    }
    if (pic !== null && (k === 'Delete' || k === 'Backspace')) {
      stop();
      return run('picDelete');
    }
    if (pic !== null && !ctrl && !['Shift', 'Alt', 'Control', 'Meta'].includes(k)) {
      // Typing or moving the caret leaves the picture.
      pageRef.current?.querySelectorAll('.pic-p.sel').forEach((p) => p.classList.remove('sel'));
      setPic(null);
    }
    if (ctrl && !e.altKey && !e.shiftKey && (k === 'z' || k === 'Z')) return stop(), onUndo();
    if (ctrl && ((k === 'y' || k === 'Y') || (e.shiftKey && (k === 'z' || k === 'Z')))) return stop(), onRedo();
    if (ctrl && k === 'Enter') return stop(), pageBreak();
    if (ctrl && e.shiftKey && (e.code === 'Digit8' || k === '*' || k === '8')) return stop(), run('marks');
    if (ctrl && e.altKey && (e.code === 'Digit1' || k === '1')) return stop(), setStyle('Heading 1');
    if (ctrl && e.altKey && (e.code === 'Digit2' || k === '2')) return stop(), setStyle('Heading 2');
    if (ctrl && e.shiftKey && (k === 'n' || k === 'N')) return stop(), setStyle('Normal');
    if (ctrl && e.altKey && (k === 'm' || k === 'M' || e.code === 'KeyM')) return stop(), newComment();
    if (ctrl && !e.shiftKey && (k === ' ' || e.code === 'Space')) return stop(), run('clearText');
    if (ctrl && (k === ']' || e.code === 'BracketRight')) return stop(), run('grow');
    if (ctrl && (k === '[' || e.code === 'BracketLeft')) return stop(), run('shrink');
    if (e.shiftKey && k === 'F3') return stop(), run('case');
    if (k === 'F7' && !e.shiftKey) return stop(), run('editor');
    if (e.shiftKey && k === 'F7') return stop(), run('later', 'Thesaurus|Word (right-click a word > Synonyms)');
    if (ctrl && !e.shiftKey && (k === 'f' || k === 'F')) return stop(), run('find');
    if (ctrl && (k === 'h' || k === 'H')) return stop(), run('replace');
    if (ctrl && (k === 'p' || k === 'P')) return stop(), run('print');
    if (ctrl && !e.shiftKey && (k === 's' || k === 'S')) {
      stop();
      if (docRef.current.cloud) return say('Saved to OneDrive. (With AutoSave on, Word saves as you go.)');
      return setDialog({ k: 'saveAs' });
    }
    if (ctrl && !e.shiftKey && !e.altKey && ['l', 'e', 'r', 'j'].includes(k.toLowerCase())) {
      stop();
      return run('align', { l: 'left', e: 'center', r: 'right', j: 'justify' }[k.toLowerCase()]);
    }
    if (ctrl && !e.shiftKey && (k === 'a' || k === 'A')) {
      log({ type: 'select', kind: 'all' });
      return;
    }
    if (ctrl && e.shiftKey && (k === 'v' || k === 'V')) {
      plainNext.current = true;
      return;
    }
    if (e.altKey && (k === 'q' || k === 'Q')) {
      stop();
      return document.querySelector<HTMLInputElement>('[data-wd-search]')?.focus();
    }
    if (k === 'Tab') {
      const root = activeRoot();
      const r = root ? pageRange(root) : null;
      const td = r ? (closestEl(r.startContainer, 'td', page) as HTMLTableCellElement | null) : null;
      stop();
      if (td) {
        const t = td.closest('table')!;
        const cells = [...t.querySelectorAll('td')];
        let i = cells.indexOf(td) + (e.shiftKey ? -1 : 1);
        if (i >= cells.length) {
          const n = document.createElement('tr');
          n.innerHTML = '<td><br></td>'.repeat(t.rows[t.rows.length - 1].cells.length);
          t.tBodies[0].appendChild(n);
          sync(true);
          i = cells.length;
        }
        const next = t.querySelectorAll('td')[Math.max(0, i)];
        const nr = document.createRange();
        nr.selectNodeContents(next);
        if (!next.textContent) nr.collapse(true);
        selectRange(nr);
        return;
      }
      if (r && closestEl(r.startContainer, 'li', page)) {
        document.execCommand(e.shiftKey ? 'outdent' : 'indent');
        return;
      }
      if (!e.shiftKey) document.execCommand('insertText', false, '\t');
      return;
    }
    if (k === 'Backspace' || k === 'Delete') {
      const root = activeRoot();
      const r = root ? pageRange(root) : null;
      if (r?.collapsed && root === page) {
        const block = blockOf(r.startContainer, page);
        const top = topBlock(r.startContainer, page);
        if (block && top && !closestEl(block, 'td,li', page)) {
          const off = offsetInBlock(block, r.startContainer, r.startOffset);
          const len = (block.textContent ?? '').length;
          const sib = k === 'Backspace' && off === 0 ? top.previousElementSibling : k === 'Delete' && off === len ? top.nextElementSibling : null;
          if (sib && (sib.tagName === 'HR' || sib.classList.contains('toc') || sib.classList.contains('pic-p') || sib.tagName === 'TABLE')) {
            stop();
            if (sib.tagName === 'TABLE') return say('To delete a table, use Table Layout > Delete > Delete Table.');
            sib.remove();
            sync(true);
            return;
          }
        }
      }
    }
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const page = pageRef.current!;
    setCtxMenu(null);
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.tagName === 'IMG' && page.contains(target)) {
      e.preventDefault();
      setPic([...page.querySelectorAll('img')].indexOf(target as HTMLImageElement));
      setTab('Picture Format');
      return;
    }
    if (pic !== null) {
      page.querySelectorAll('.pic-p.sel').forEach((p) => p.classList.remove('sel'));
      setPic(null);
    }
    if (hfEdit) setHfEdit(null);
    if (target.closest('.toc-upd')) {
      e.preventDefault();
      return run('tocUpdate');
    }
    const tocE = target.closest<HTMLElement>('.toc-e');
    if (tocE && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      const text = tocE.querySelector('.toc-t')?.textContent ?? '';
      const h = [...page.querySelectorAll<HTMLElement>('h2,h3')].find((x) => (x.textContent ?? '').trim() === text);
      if (h) goTo(h);
      return cmd('tocJump');
    }
    if (e.ctrlKey || e.metaKey) {
      if (selectSentenceAt(page, e.clientX, e.clientY)) {
        e.preventDefault();
        log({ type: 'select', kind: 'sentence' });
      }
      return;
    }
    if (target === page) {
      const box = page.getBoundingClientRect();
      const padL = parseFloat(getComputedStyle(page).paddingLeft) * z;
      if (e.clientX < box.left + padL - 4) {
        e.preventDefault();
        page.focus({ preventScroll: true });
        if (selectLineAt(page, e.clientY)) log({ type: 'select', kind: 'line' });
      }
    }
  };

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const m = target.closest<HTMLElement>('mark.cm');
    if (m?.dataset.cm) {
      setPane('comments');
      setActiveCm(m.dataset.cm);
    }
    if (e.detail === 2) log({ type: 'select', kind: 'word' });
    if (e.detail === 3) log({ type: 'select', kind: 'paragraph' });
  };

  const onMouseUp = () => {
    if (!painter) return;
    const root = activeRoot();
    if (!root) return;
    const r = pageRange(root);
    if (!r || r.collapsed) return;
    paintLook(root, painter.look);
    sync(true);
    cmd('paint');
    if (!painter.sticky) setPainter(null);
  };

  const onPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (docRef.current.track) return; // handled in beforeinput
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    const root = activeRoot();
    if (!root) return;
    e.preventDefault();
    const before = docRef.current;
    const at = caretOffsets(root) ?? { start: 0, end: 0 };
    const how = plainNext.current || root !== pageRef.current ? 'text' : 'keep';
    plainNext.current = false;
    insertPasted(how, html, text);
    const r = pageRange(root);
    const rect = r?.getBoundingClientRect();
    const sheet = sheetRef.current?.getBoundingClientRect();
    if (rect && sheet && root === pageRef.current && html) setPasteOpts({ x: (rect.right - sheet.left) / z + 4, y: (rect.bottom - sheet.top) / z + 4, before, at, html, text, open: false });
  };

  const repaste = (how: 'keep' | 'merge' | 'text') => {
    const p = pasteOpts;
    if (!p) return;
    setPasteOpts(null);
    afterRender.current = () => {
      const page = pageRef.current!;
      page.focus({ preventScroll: true });
      setCaret(page, p.at.start, p.at.end);
      insertPasted(how, p.html, p.text);
    };
    lastOut.current = null;
    commit(p.before, false);
  };

  const onContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    const page = pageRef.current!;
    const p = caretFromPoint(e.clientX, e.clientY);
    if (!p) return;
    const hit = spellRanges(page, ignored).find((x) => {
      const r = x.range;
      return r.comparePoint(p.node, p.offset) === 0;
    });
    if (!hit) return;
    e.preventDefault();
    const sheet = sheetRef.current!.getBoundingClientRect();
    const fix = spellingIssues({ ...docRef.current, blocks: [{ k: 'p', style: 'Normal', runs: [{ t: hit.word }] }] })[0]?.fix ?? hit.word;
    setCtxMenu({ x: (e.clientX - sheet.left) / z, y: (e.clientY - sheet.top) / z, word: hit.word, fix, range: hit.range });
  };

  const goTo = (el: HTMLElement) => {
    el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    focusPage();
    const r = document.createRange();
    r.selectNodeContents(el);
    r.collapse(true);
    selectRange(r);
  };

  /* ---------------------------------------------------------------- panes */

  const heads = useMemo(() => headings(doc.blocks), [doc.blocks]);
  const spell = useMemo(() => spellingIssues(doc).filter((s) => !ignored.has(s.word.toLowerCase())), [doc, ignored]);
  const access = useMemo(() => accessibilityIssues(doc), [doc]);
  const layout = useMemo(() => pageLayout(doc), [doc]);
  const words = useMemo(() => wordCount(doc), [doc]);
  const authors = useMemo(() => [...new Set(revisions(doc).map((r) => r.author))], [doc]);

  const fixSpelling = (word: string, fix: string) => {
    const r = replaceAll(docRef.current, word, fix, { matchCase: true, wholeWord: true }, 0);
    if (!r.count) return;
    commit(r.doc);
    cmd('spellFix', `${word}>${fix}`);
  };

  const onAccessPick = (issue: string) => {
    const page = pageRef.current!;
    if (issue.startsWith('Missing alternative text')) {
      const imgs = [...page.querySelectorAll('img')];
      const i = imgs.findIndex((x) => !x.getAttribute('alt')?.trim());
      if (i >= 0) {
        imgs[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
        setPic(i);
        setDialog({ k: 'alt', idx: i });
      }
    } else if (issue.startsWith('No header row')) {
      const t = [...page.querySelectorAll('table')].find((x) => !x.classList.contains('hdr'));
      const td = t?.querySelector('td');
      if (td) {
        goTo(td);
        setTab('Table Design');
      }
    } else if (issue.startsWith('Use a heading style')) {
      const text = /“(.+)”/.exec(issue)?.[1] ?? '';
      const el = [...page.querySelectorAll<HTMLElement>('p')].find((x) => (x.textContent ?? '').trim() === text);
      if (el) goTo(el);
    }
  };

  /* ---------------------------------------------------------------- render */

  const state: WState = {
    ...sel,
    marks,
    canUndo,
    canRedo,
    pic: pic !== null ? (() => {
      const img = picEl();
      return img ? { wrap: img.dataset.wrap ?? 'inline', w: Number(img.dataset.w) || 50 } : null;
    })() : null,
    track: doc.track,
    nav,
    pane,
    page: doc.page,
    zoom: z,
    painter: !!painter,
    name: doc.name,
    cloud: doc.cloud,
    autosave: doc.autosave,
    authors,
    hasComments: doc.comments.length > 0,
  };

  const ribbon = <WordRibbon s={state} run={run} title={title} tab={tab} setTab={setTab} />;
  const [ml, mr] = MARGIN[doc.page.margins];
  const mt = doc.page.margins === 'narrow' ? 48 : 96;
  const cmCss = doc.comments
    .map((c) => `.wd-page mark.cm[data-cm="${c.id}"]{${c.id === activeCm ? 'background:#f9d77e;' : c.resolved ? 'background:transparent;' : ''}}`)
    .join('');
  const curPage = layout.pageOf[Math.min(sel.blockIdx, layout.pageOf.length - 1)] ?? 1;

  const renderDialog = () => {
    if (!dialog) return null;
    const close = () => setDialog(null);
    const d = docRef.current;
    switch (dialog.k) {
      case 'file':
        return <Backstage name={d.name} cloud={d.cloud} onClose={close} run={run} />;
      case 'replace':
        return (
          <ReplaceDialog
            onClose={() => {
              close();
              focusPage();
            }}
            onFindNext={(w, mc, ww) => (findNext(w, { matchCase: mc, wholeWord: ww }) ? null : 'Word couldn’t find it in the document.')}
            onReplace={(w, t, mc, ww) => {
              const page = pageRef.current!;
              const o = { matchCase: mc, wholeWord: ww };
              const all = findAll(page, w, o);
              const cur = savedRange.current;
              const k = cur ? all.findIndex((m) => {
                const r = rangeOf(m);
                return r.compareBoundaryPoints(Range.START_TO_START, cur) === 0 && r.compareBoundaryPoints(Range.END_TO_END, cur) === 0;
              }) : -1;
              if (k < 0) return findNext(w, o) ? null : 'Word couldn’t find it in the document.';
              const res = replaceAll(docRef.current, w, t, o, k);
              afterRender.current = () => {
                findNext(w, o);
              };
              commit(res.doc);
              cmd('replace', JSON.stringify({ what: w, with: t, ww, mc }));
              return null;
            }}
            onReplaceAll={(w, t, mc, ww) => {
              const res = replaceAll(docRef.current, w, t, { matchCase: mc, wholeWord: ww });
              if (!res.count) return 'Word couldn’t find anything to replace.';
              commit(res.doc);
              cmd('replaceAll', JSON.stringify({ what: w, with: t, ww, mc, n: res.count }));
              return `All done. We made ${res.count} replacement${res.count === 1 ? '' : 's'}.`;
            }}
          />
        );
      case 'wordCount': {
        const text = allText(d);
        const stats: [string, number][] = [
          ['Pages', layout.pages],
          ['Words', words],
          ['Characters (no spaces)', text.replace(/\s/g, '').length],
          ['Characters (with spaces)', text.replace(/\n/g, '').length],
          ['Paragraphs', paras(d).filter((p) => textOf(p.runs).trim()).length],
        ];
        return <WordCountDialog stats={stats} onClose={close} />;
      }
      case 'print':
      case 'pdf':
        return (
          <PrintDialog
            mode={dialog.k}
            pages={layout.pages}
            size={d.page.size}
            landscape={d.page.landscape}
            onClose={close}
            onDone={(range, printer) => cmd(printer.includes('PDF') ? 'pdf' : 'print', range)}
          />
        );
      case 'share':
        return <WShareDialog name={d.name} onClose={close} onShare={(to, perm, how) => cmd('share', `${perm}|${how}|${to}`)} />;
      case 'alt': {
        const img = pageRef.current?.querySelectorAll('img')[dialog.idx];
        return (
          <AltTextDialog
            initial={img?.getAttribute('alt') ?? ''}
            onClose={close}
            onSave={(alt) => {
              const el = pageRef.current?.querySelectorAll('img')[dialog.idx];
              if (!el) return;
              el.setAttribute('alt', alt);
              sync(true);
              cmd('altText', alt);
            }}
          />
        );
      }
      case 'pictures':
      case 'icons':
        return <PicturesDialog kind={dialog.k === 'pictures' ? 'stock' : 'icon'} onClose={close} onInsert={insertPicture} />;
      case 'saveAs':
        return (
          <SaveAsDialog
            name={d.name}
            cloud={d.cloud}
            onClose={close}
            onSave={(name, where) => {
              commit({ ...docRef.current, name, cloud: where === 'onedrive', autosave: where === 'onedrive' }, false);
              cmd('saveAs', `${where}|${name}`);
              say(where === 'onedrive' ? `Saved to OneDrive as “${name}”. AutoSave is on.` : `Saved as “${name}” on this PC. AutoSave stays off.`);
            }}
          />
        );
      case 'rename':
        return (
          <RenameDialog
            name={d.name}
            onClose={close}
            onSave={(name) => {
              commit({ ...docRef.current, name }, false);
              cmd('rename', name);
            }}
          />
        );
      case 'versions':
        return <VersionsDialog cloud={d.cloud} onClose={close} />;
      default:
        return null;
    }
  };

  return (
    <div className={`wd ${painter ? 'painting' : ''}`}>
      {ribbonHost ? createPortal(ribbon, ribbonHost) : ribbon}
      <style>{cmCss}</style>
      <div className="wd-main">
        {nav && (
          <NavPane
            heads={heads}
            tab={navTab}
            setTab={setNavTab}
            query={query}
            setQuery={setQuery}
            results={matches.map((m) => {
              const s = Math.max(0, m.start - 24);
              return `${s > 0 ? '…' : ''}${m.tb.text.slice(s, m.end + 30)}${m.end + 30 < m.tb.text.length ? '…' : ''}`;
            })}
            onPick={(blockIdx) => {
              const i = heads.findIndex((h) => h.index === blockIdx);
              const el = [...(pageRef.current?.querySelectorAll<HTMLElement>('h2,h3') ?? [])].filter((x) => (x.textContent ?? '').trim())[i];
              if (el) goTo(el);
            }}
            onMove={(from, to) => {
              const d = docRef.current;
              commit(moveSection(d, from, to < 0 ? d.blocks.length : to));
              cmd('navMove', textOf((d.blocks[from] as { runs: Run[] }).runs));
            }}
            onResult={(i) => {
              const m = matches[i];
              if (m) {
                focusPage();
                selectRange(rangeOf(m));
              }
            }}
            onClose={() => setNav(false)}
            focusSearch={navFocus}
          />
        )}
        <div className="wd-canvas" ref={canvasRef}>
          {reading && (
            <div className="wd-read" role="toolbar" aria-label="Read Aloud">
              <span>Read Aloud</span>
              <button
                type="button"
                aria-label={reading === 'play' ? 'Pause' : 'Play'}
                onClick={() => {
                  if (reading === 'play') {
                    window.speechSynthesis.pause();
                    setReading('pause');
                  } else {
                    window.speechSynthesis.resume();
                    setReading('play');
                  }
                }}
              >
                {reading === 'play' ? <PauseRegular /> : <PlayRegular />}
              </button>
              <button
                type="button"
                aria-label="Stop"
                onClick={() => {
                  window.speechSynthesis.cancel();
                  setReading(null);
                }}
              >
                <StopRegular />
              </button>
            </div>
          )}
          <div className="wd-sheet" ref={sheetRef} style={{ width: pageW, minHeight: doc.page.landscape ? PAGE_W[doc.page.size] : PAGE_H[doc.page.size], zoom: z }} data-size={doc.page.size}>
            <div
              className={`wd-hf wd-hdr ${hfEdit === 'header' ? 'editing' : ''} ${doc.header.length ? '' : 'empty'}`}
              ref={hdrRef}
              style={{ paddingLeft: ml, paddingRight: mr, height: mt }}
              contentEditable={hfEdit === 'header'}
              suppressContentEditableWarning
              spellCheck={false}
              onDoubleClick={() => run('header')}
              onInput={() => sync()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.preventDefault();
                onKeyDown(e);
              }}
              onPaste={onPaste}
              data-label="Header"
              aria-label="Header"
            />
            {hfEdit && (
              <button type="button" className="wd-hf-close" onMouseDown={(e) => e.preventDefault()} onClick={() => run('closeHf')}>
                Close Header and Footer
              </button>
            )}
            <div
              className={`wd-page ${marks ? 'marks' : ''} ${hfEdit ? 'dim' : ''}`}
              ref={pageRef}
              style={{ paddingLeft: ml, paddingRight: mr }}
              contentEditable
              suppressContentEditableWarning
              spellCheck={false}
              role="textbox"
              aria-multiline="true"
              aria-label="Document"
              onInput={() => {
                setPasteOpts(null);
                sync();
              }}
              onKeyDown={onKeyDown}
              onMouseDown={onMouseDown}
              onMouseUp={onMouseUp}
              onClick={onClick}
              onDoubleClick={() => hfEdit && setHfEdit(null)}
              onPaste={onPaste}
              onContextMenu={onContextMenu}
            />
            <div
              className={`wd-hf wd-ftr ${hfEdit === 'footer' ? 'editing' : ''} ${doc.footer.length ? '' : 'empty'}`}
              ref={ftrRef}
              style={{ paddingLeft: ml, paddingRight: mr, height: mt }}
              contentEditable={hfEdit === 'footer'}
              suppressContentEditableWarning
              spellCheck={false}
              onDoubleClick={() => run('footer')}
              onInput={() => sync()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.preventDefault();
                onKeyDown(e);
              }}
              onPaste={onPaste}
              data-label="Footer"
              aria-label="Footer"
            />
            {picBox && pic !== null && (
              <div className="wd-picframe" style={{ left: picBox.x, top: picBox.y, width: picBox.w, height: picBox.h }}>
                <span
                  className="wd-handle"
                  title="Drag to resize"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const img = picEl();
                    const page = pageRef.current;
                    if (!img || !page) return;
                    const startX = e.clientX;
                    const startW = Number(img.dataset.w) || 50;
                    const colW = (page.clientWidth - ml - mr) * z;
                    const move = (ev: MouseEvent) => {
                      const w = Math.max(8, Math.min(100, Math.round(startW + ((ev.clientX - startX) / colW) * 100)));
                      img.dataset.w = String(w);
                      img.style.width = `${w}%`;
                      bump((x) => x + 1);
                    };
                    const up = () => {
                      window.removeEventListener('mousemove', move);
                      window.removeEventListener('mouseup', up);
                      sync(true);
                      cmd('picSize', img.dataset.w);
                    };
                    window.addEventListener('mousemove', move);
                    window.addEventListener('mouseup', up);
                  }}
                />
                <LayoutOptions current={state.pic?.wrap ?? 'inline'} onPick={(w) => run('wrap', w)} />
              </div>
            )}
            {pasteOpts && (
              <div className="wd-pasteopts" style={{ left: pasteOpts.x, top: pasteOpts.y }}>
                <button type="button" className="wd-paste-btn" title="Paste Options" onMouseDown={(e) => e.preventDefault()} onClick={() => setPasteOpts({ ...pasteOpts, open: !pasteOpts.open })}>
                  (Ctrl) ▾
                </button>
                {pasteOpts.open && (
                  <div className="rb-menu" role="menu">
                    <div className="rb-menu-head">Paste Options</div>
                    <button type="button" role="menuitem" onMouseDown={(e) => e.preventDefault()} onClick={() => repaste('keep')}>
                      Keep Source Formatting (K)
                    </button>
                    <button type="button" role="menuitem" onMouseDown={(e) => e.preventDefault()} onClick={() => repaste('merge')}>
                      Merge Formatting (M)
                    </button>
                    <button type="button" role="menuitem" onMouseDown={(e) => e.preventDefault()} onClick={() => repaste('text')}>
                      Keep Text Only (T)
                    </button>
                  </div>
                )}
              </div>
            )}
            {ctxMenu && (
              <div className="rb-menu wd-ctx" role="menu" style={{ left: ctxMenu.x, top: ctxMenu.y }}>
                <button
                  type="button"
                  role="menuitem"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const page = pageRef.current!;
                    focusPage();
                    selectRange(ctxMenu.range);
                    if (docRef.current.track) insertTracked(page, ctxMenu.fix);
                    else document.execCommand('insertText', false, ctxMenu.fix);
                    sync(true);
                    cmd('spellFix', `${ctxMenu.word}>${ctxMenu.fix}`);
                    setCtxMenu(null);
                  }}
                >
                  <b>{ctxMenu.fix}</b>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setIgnored(new Set([...ignored, ctxMenu.word.toLowerCase()]));
                    setCtxMenu(null);
                  }}
                >
                  Ignore All
                </button>
              </div>
            )}
          </div>
        </div>
        {pane === 'comments' && (
          <CommentsPane
            comments={doc.comments}
            active={activeCm}
            setActive={(id) => {
              setActiveCm(id);
              pageRef.current?.querySelector(`mark.cm[data-cm="${id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }}
            onPost={(id, text) => {
              updComment(id, (c) => ({ ...c, text }));
              cmd('comment', text);
            }}
            onReply={(id, text) => {
              updComment(id, (c) => ({ ...c, replies: [...c.replies, { author: 'You', text }] }));
              cmd('reply', text);
            }}
            onResolve={(id, v) => {
              updComment(id, (c) => ({ ...c, resolved: v }));
              cmd(v ? 'resolve' : 'reopen', id);
            }}
            onDelete={deleteComment}
            onClose={() => setPane(null)}
          />
        )}
        {pane === 'editor' && (
          <EditorPane
            issues={spell}
            onFix={fixSpelling}
            onIgnore={(w) => setIgnored(new Set([...ignored, w.toLowerCase()]))}
            onGo={(w) => {
              const m = findAll(pageRef.current!, w, { matchCase: true, wholeWord: true })[0];
              if (m) {
                focusPage();
                selectRange(rangeOf(m));
              }
            }}
            onClose={() => setPane(null)}
          />
        )}
        {pane === 'access' && <AccessPane issues={access} onClose={() => setPane(null)} onPick={onAccessPick} />}
      </div>
      <div className="wd-status" aria-live="polite">
        <span>
          Page {curPage} of {layout.pages}
        </span>
        <button type="button" className="wd-sb-btn" onClick={() => run('wordCount')} title="Word Count">
          {words.toLocaleString('en-US')} words
        </button>
        <span>English (United States)</span>
        <button type="button" className="wd-sb-btn" onClick={() => run('accessibility')} title="Check Accessibility">
          {access.length ? 'Accessibility: Investigate' : 'Accessibility: Good to go'}
        </button>
        {doc.track && <span className="wd-sb-track">Track Changes: On</span>}
        {msg && <span className="msg">{msgIn(lang, msg)}</span>}
        <span className="wd-zoom">
          <button type="button" aria-label="Zoom out" onClick={() => run('zoom', 'out')}>
            −
          </button>
          <input type="range" min={50} max={200} step={10} value={Math.round(z * 100)} aria-label="Zoom" onChange={(e) => setZoom(Number(e.target.value) / 100)} />
          <button type="button" aria-label="Zoom in" onClick={() => run('zoom', 'in')}>
            +
          </button>
          <button type="button" className="wd-sb-btn" onClick={() => run('zoom', 'fit')} title="Fit the page width">
            {Math.round(z * 100)}%
          </button>
        </span>
      </div>
      {dialog?.k === 'replace' ? renderDialog() : dialog && renderDialog()}
    </div>
  );
}

function LayoutOptions({ current, onPick }: { current: string; onPick: (w: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="wd-layopt">
      <button type="button" title="Layout Options" aria-label="Layout Options" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen((o) => !o)}>
        ⊞
      </button>
      {open && (
        <div className="rb-menu" role="menu">
          <div className="rb-menu-head">Layout Options</div>
          {[
            ['inline', 'In Line with Text'],
            ['square', 'Square'],
            ['topBottom', 'Top and Bottom'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="menuitem"
              className={current === k ? 'on' : ''}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen(false);
                onPick(k);
              }}
            >
              {current === k ? '✓ ' : ''}
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
