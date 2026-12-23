/**
 * The PowerPoint practice editor: slide thumbnails, the slide you edit (placeholders, text boxes,
 * shapes, pictures, icons, tables and SmartArt you can select, drag, resize and type in), the notes
 * pane, Slide Sorter, Reading View, the Slide Show, a PowerPoint-style ribbon, panes and dialogs.
 * Text is edited in place (contentEditable) and read back into the deck after every change.
 */
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { createPortal } from 'react-dom';
import { CommentRegular, EyeOffRegular } from '@fluentui/react-icons';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';
import { Modal } from '../grid/Dialogs';
import { applyInline, caretOffsets, clearInline, lookAt, paint, paintLook, setCaret, spellRanges } from '../word/dom';
import { RenameDialog, SaveAsDialog, VersionsDialog, WShareDialog } from '../word/WordDialogs';
import { AccessPane, CommentsPane, EditorPane } from '../word/WordPanes';
import type { PptEvent, ShowAction } from './ctx';
import {
  accessibilityIssues,
  alignObjs,
  applyDesign,
  baseSize,
  cloneSlide,
  distributeObjs,
  isPlaceholder,
  makeSlide,
  moveSlide,
  newId,
  objText,
  paraText,
  replaceWord,
  rowsFromTsv,
  spellingIssues,
  STOCK,
  themeOf,
  updObj,
  updSlide,
  variantOf,
  withLayout,
  type Anim,
  type Deck,
  type LayoutName,
  type Obj,
  type PComment,
  type Run,
  type ShapeKind,
  type Slide,
  type TAlign,
  type TPara,
} from './model';
import { CoachReport, DesignerPane, PickDialog, PptBackstage, PptPrintDialog, SmartTextPane } from './PptDialogs';
import PptRibbon, { type PState } from './PptRibbon';
import SlideShow, { buildSteps } from './SlideShow';
import { addSection, fillChart, intoMaster, keepNames, layoutUsed, MASTER, outOfMaster, resetSlide, secRows, settleSections, slotsOf, fileSize } from './plus';
import { ChartView, MergeView } from './PlusBody';
import { lookOf, paintAnim, plusRun, withLook, withMaster, type Look, type PptApi } from './plusRun';
import { PLUS_PANES, PlusDialog, PlusPane, RecordView } from './PptPlus';
import ShowPlus, { type ShowOpts } from './ShowPlus';
import SlideView, { objClass, objStyle, ObjBody, shapeBack, SlideBack, slideW, SLIDE_H, themeVars } from './SlideView';
import { parasFrom, parasHtml, selectedParas } from './text';
import '../word/word.css';
import './ppt.css';

interface Props {
  deck: Deck;
  onChange: (deck: Deck, undoable: boolean) => void;
  onEvent: (e: PptEvent) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  ribbonHost: HTMLElement | null;
  title: string;
}

type Dialog =
  | null
  | { k: 'file' | 'saveAs' | 'rename' | 'versions' | 'share' | 'print' }
  | { k: 'alt'; id: string }
  | { k: 'pick'; kind: 'stock' | 'icon'; into?: string }
  | { k: 'plus'; name: string; arg?: string }
  | { k: 'coach'; slides: number; secs: number };
type Pane = null | 'comments' | 'access' | 'spelling' | 'designer' | 'smart' | 'selection' | 'format' | 'anim' | 'reuse' | 'reading';
type View = 'normal' | 'sorter' | 'reading' | 'master';
type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
interface Drag {
  mode: 'move' | 'resize' | 'rotate';
  ids: string[];
  handle?: Handle;
  dx: number;
  dy: number;
  keep?: boolean;
  /** Ctrl held: a copy is dropped */
  copy?: boolean;
}
interface CellSel {
  id: string;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

const PX = 96 / 72;
const HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
const PROMPT: Partial<Record<Obj['kind'], string>> = { title: 'Click to add title', subtitle: 'Click to add subtitle', body: 'Click to add text' };
const textual = (o: Obj) => !!o.paras && o.kind !== 'table' && o.kind !== 'smart';
const touch = (el: HTMLElement) => el.dispatchEvent(new Event('input', { bubbles: true }));
const cleanRun = (r: Run): Run => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined && v !== false)) as Run;

/* ------------------------------------------------------------------ text box */

function TextBox({
  o,
  layout,
  editable,
  onParas,
  onDown,
}: {
  o: Obj;
  layout: LayoutName;
  editable: boolean;
  onParas: (id: string, paras: TPara[]) => void;
  onDown: (e: React.PointerEvent) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<TPara[] | undefined>(undefined);
  const drawnLayout = useRef<string>('');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (last.current === o.paras && drawnLayout.current === layout + o.kind) return;
    const at = document.activeElement === el ? caretOffsets(el) : null;
    el.innerHTML = parasHtml(o, layout);
    if (at) setCaret(el, at.start, at.end);
    last.current = o.paras;
    drawnLayout.current = layout + o.kind;
  });

  const read = () => {
    const el = ref.current!;
    const paras = parasFrom(el);
    // Text typed straight into the box (not in a paragraph) gets its paragraph back.
    if ([...el.childNodes].some((n) => !(n instanceof HTMLElement && n.tagName === 'P')) && paras.length) {
      const at = caretOffsets(el);
      el.innerHTML = parasHtml({ ...o, paras }, layout);
      if (at) setCaret(el, at.start, at.end);
    }
    last.current = paras;
    onParas(o.id, paras);
  };

  return (
    <div
      ref={ref}
      className="pp-txt pp-edit-txt"
      data-kind={o.kind}
      data-prompt={PROMPT[o.kind] ?? ''}
      style={{ fontSize: `${baseSize(o, 0, layout)}pt` }}
      contentEditable={editable}
      suppressContentEditableWarning
      spellCheck={false}
      role="textbox"
      aria-multiline
      aria-label={PROMPT[o.kind]?.replace('Click to add ', '') ?? (o.kind === 'shape' ? 'Shape text' : 'Text box')}
      onPointerDown={onDown}
      onInput={read}
      onFocus={() => {
        const el = ref.current!;
        if (!el.textContent && !el.querySelector('p')) {
          el.innerHTML = `<p data-lvl="0" style="font-size:${baseSize(o, 0, layout)}pt"><br></p>`;
          setCaret(el, 0);
        }
      }}
      onBlur={() => {
        const el = ref.current!;
        if (!parasFrom(el).length) el.innerHTML = '';
      }}
    />
  );
}

/* --------------------------------------------------------------------- table */

function Cell({ t, ...rest }: { t: string } & React.TdHTMLAttributes<HTMLTableCellElement>) {
  const ref = useRef<HTMLTableCellElement>(null);
  useLayoutEffect(() => {
    if (ref.current && ref.current.textContent !== t) ref.current.textContent = t;
  }, [t]);
  return <td ref={ref} {...rest} />;
}

const inSel = (c: CellSel | null, id: string, r: number, k: number) =>
  !!c && c.id === id && r >= Math.min(c.r1, c.r2) && r <= Math.max(c.r1, c.r2) && k >= Math.min(c.c1, c.c2) && k <= Math.max(c.c1, c.c2);

/* -------------------------------------------------------------------- editor */

/** The object on the slide under the pointer, for clicks that land on a guide. */
const objUnder = (e: { clientX: number; clientY: number }) => document.elementsFromPoint(e.clientX, e.clientY).find((x) => !x.classList.contains('pq-guide') && x.closest('[data-obj]'));

export default function PptEditor({ deck: real, onChange, onEvent, onUndo, onRedo, canUndo, canRedo, ribbonHost, title }: Props) {
  const lang = useLang();
  const [view, setView] = useState<View>('normal');
  // In Slide Master view the master and its layouts take the place of the slides, so every tool works on them.
  const master = view === 'master';
  const deck = useMemo(() => (master ? intoMaster(real) : real), [master, real]);
  const realRef = useRef(real);
  realRef.current = real;
  const masterRef = useRef(master);
  masterRef.current = master;
  const backTo = useRef('');
  const deckRef = useRef(deck);
  deckRef.current = deck;
  const lastPush = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const clip = useRef<Obj[] | null>(null);
  const cellAnchor = useRef<{ id: string; r: number; c: number } | null>(null);

  const [curId, setCurId] = useState(deck.slides[0]?.id ?? '');
  const [sel, setSel] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const editingRef = useRef(editing);
  editingRef.current = editing;
  const [tab, setTab] = useState('Home');
  const [notesOpen, setNotesOpen] = useState(false);
  const [pane, setPane] = useState<Pane>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [show, setShow] = useState<null | { start: number; coach: boolean; id: number }>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [cellSel, setCellSel] = useState<CellSel | null>(null);
  const [painter, setPainter] = useState<null | { look?: Record<string, string | null>; runs?: Run }>(null);
  const [activeCm, setActiveCm] = useState<string | null>(null);
  const [ignored, setIgnored] = useState<Set<string>>(new Set());
  const [menu, setMenu] = useState<null | { x: number; y: number; items: { label: string; run: () => void; bold?: boolean }[] }>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const dragSlide = useRef<number | null>(null);
  const [fit, setFit] = useState({ w: 800, h: 450 });
  const [txt, setTxt] = useState({ bold: false, italic: false, underline: false, font: '', size: 18, align: 'left' as TAlign });
  const [preview, setPreview] = useState(0);
  /* desktop app */
  /** In a chart: 'all' after the first click on a bar, then "series,category" for one bar */
  const [point, setPoint] = useState<string | null>(null);
  const bar = point === 'all' ? null : point;
  const [plusShow, setPlusShow] = useState<null | (ShowOpts & { id: number })>(null);
  const [recFrom, setRecFrom] = useState<number | null>(null);
  const [animPaint, setAnimPaint] = useState<null | { anim?: Anim }>(null);
  const look = useRef<Look | null>(null);
  /** Ctrl + D again repeats the distance to the last copy */
  const lastDup = useRef<{ from: Obj[]; to: string[] } | null>(null);
  const [guideDrag, setGuideDrag] = useState<null | { v: number[]; h: number[] }>(null);

  const curIdx = Math.max(0, deck.slides.findIndex((s) => s.id === curId));
  const cur: Slide | undefined = deck.slides[curIdx];
  const curIdxRef = useRef(curIdx);
  // The slide can be gone after an undo: then the one before it is opened.
  if (deck.slides[curIdx]?.id === curId) curIdxRef.current = curIdx;
  useEffect(() => {
    if (!deck.slides.some((s) => s.id === curId) && deck.slides.length) setCurId(deck.slides[Math.max(0, Math.min(curIdxRef.current - 1, deck.slides.length - 1))].id);
  }, [deck.slides, curId]);
  // Keep the current slide in view in the list, for example after a Summary Zoom is added above it.
  useEffect(() => {
    thumbsRef.current?.querySelector('.pp-thumb.on')?.scrollIntoView({ block: 'nearest' });
  }, [curId, deck.slides.length]);

  const W = slideW(deck);
  const selObjs = useMemo(() => (cur ? cur.objs.filter((o) => sel.includes(o.id)) : []), [cur, sel]);

  const cmd = useCallback((name: string, detail?: string) => onEvent({ type: 'cmd', name, detail }), [onEvent]);
  const say = (m: string) => setMsg(m);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 7000);
    return () => clearTimeout(t);
  }, [msg]);

  /* ----------------------------------------------------------- model changes */

  const commit = useCallback(
    (to: Deck, undoable = true) => {
      const next = keepNames(deckRef.current, to);
      lastPush.current = Date.now();
      deckRef.current = next;
      onChange(masterRef.current ? outOfMaster(next, realRef.current) : next, undoable);
    },
    [onChange],
  );
  /** Typing: one undo step per pause. */
  const commitSoft = (next: Deck) => {
    const now = Date.now();
    const undoable = now - lastPush.current > 1200;
    if (undoable) lastPush.current = now;
    deckRef.current = next;
    onChange(masterRef.current ? outOfMaster(next, realRef.current) : next, undoable);
  };
  const curSlide = () => deckRef.current.slides.find((s) => s.id === curId) ?? deckRef.current.slides[0];
  const editSlide = (fn: (s: Slide) => Slide, undoable = true) => {
    const s = curSlide();
    if (s) commit(updSlide(deckRef.current, s.id, fn), undoable);
  };
  const editObjs = (ids: string[], fn: (o: Obj) => Obj) => editSlide((s) => ({ ...s, objs: s.objs.map((o) => (ids.includes(o.id) ? fn(o) : o)) }));

  const goSlide = (id: string) => {
    setCurId(id);
    setSel([]);
    setEditing(null);
    setCellSel(null);
    setPoint(null);
  };

  /* ------------------------------------------------------------ canvas size */

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setFit({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);
  const aspect = W / SLIDE_H;
  const stageW = Math.max(240, Math.min(fit.w - 56, (fit.h - 40) * aspect));
  const k = stageW / (W * PX);

  /* -------------------------------------------------------- text selection */

  const editEl = (): HTMLElement | null => (editingRef.current ? (stageRef.current?.querySelector<HTMLElement>(`[data-obj="${editingRef.current}"] .pp-edit-txt`) ?? null) : null);

  useEffect(() => {
    const on = () => {
      const s = window.getSelection();
      const node = s?.rangeCount ? s.getRangeAt(0).startContainer : null;
      const el = node instanceof Element ? node : node?.parentElement;
      const box = el?.closest<HTMLElement>('.pp-edit-txt');
      if (!box || !s) return;
      savedRange.current = s.getRangeAt(0).cloneRange();
      const cs = getComputedStyle(el!);
      const p = el!.closest<HTMLElement>('p');
      const ta = p?.style.textAlign;
      setTxt({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        font: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
        size: Math.round(parseFloat(cs.fontSize) * 0.75),
        align: ta === 'center' || ta === 'right' ? ta : 'left',
      });
    };
    document.addEventListener('selectionchange', on);
    return () => document.removeEventListener('selectionchange', on);
  }, []);

  /** Put the caret back in the box being edited (a drop-down may have taken focus). */
  const restoreText = (): HTMLElement | null => {
    const el = editEl();
    if (!el) return null;
    const s = window.getSelection()!;
    if (!(s.rangeCount && el.contains(s.getRangeAt(0).startContainer))) {
      el.focus({ preventScroll: true });
      const r = savedRange.current;
      if (r && el.contains(r.startContainer)) {
        s.removeAllRanges();
        s.addRange(r);
      }
    }
    return el;
  };
  const hasRange = (el: HTMLElement) => {
    const s = window.getSelection();
    return !!s && s.rangeCount > 0 && !s.getRangeAt(0).collapsed && el.contains(s.getRangeAt(0).commonAncestorContainer);
  };

  const onParas = useCallback(
    (id: string, paras: TPara[]) => {
      const s = deckRef.current.slides.find((x) => x.objs.some((o) => o.id === id));
      if (s) commitSoft(updSlide(deckRef.current, s.id, (x) => updObj(x, id, (o) => ({ ...o, paras }))));
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  /* ------------------------------------------------------------ spelling */

  const spell = useMemo(() => spellingIssues(deck).filter((i) => !ignored.has(i.word.toLowerCase())), [deck, ignored]);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || view !== 'normal') return paint('wd-spell', []);
    const t = setTimeout(() => paint('wd-spell', [...stage.querySelectorAll<HTMLElement>('.pp-edit-txt, .pp-table')].flatMap((r) => spellRanges(r, ignored).map((x) => x.range))), 200);
    return () => clearTimeout(t);
  }, [deck, curId, ignored, view, k]);
  useEffect(() => () => paint('wd-spell', []), []);

  /* --------------------------------------------------------- pointer: objects */

  const groupOf = (o: Obj, s: Slide) => (o.group ? s.objs.filter((x) => x.group === o.group).map((x) => x.id) : [o.id]);

  const pick = (o: Obj, shift: boolean) => {
    const s = curSlide();
    const ids = groupOf(o, s);
    if (shift) setSel((p) => (ids.every((i) => p.includes(i)) ? p.filter((i) => !ids.includes(i)) : [...p, ...ids.filter((i) => !p.includes(i))]));
    else if (!ids.every((i) => sel.includes(i)) || sel.length !== ids.length) setSel(ids);
    return shift ? null : ids;
  };

  const startDrag = (e: React.PointerEvent, mode: Drag['mode'], ids: string[], handle?: Handle) => {
    const rect = stageRef.current!.getBoundingClientRect();
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    let last: Drag = { mode, ids, handle, dx: 0, dy: 0 };
    const move = (ev: PointerEvent) => {
      const dx = ((ev.clientX - sx) / rect.width) * 100;
      const dy = ((ev.clientY - sy) / rect.height) * 100;
      if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 3) return;
      moved = true;
      last = { mode, ids, handle, dx, dy, keep: ev.shiftKey, copy: mode === 'move' && ev.ctrlKey && !!deckRef.current.desktop };
      if (mode === 'rotate') {
        const o = curSlide().objs.find((x) => x.id === ids[0])!;
        const cx = rect.left + ((o.x + o.w / 2) / 100) * rect.width;
        const cy = rect.top + ((o.y + o.h / 2) / 100) * rect.height;
        const a = (Math.atan2(ev.clientX - cx, cy - ev.clientY) * 180) / Math.PI;
        last.dx = ((Math.round(a / (ev.shiftKey ? 15 : 1)) * (ev.shiftKey ? 15 : 1)) % 360 + 360) % 360;
      } else if (mode === 'move') snap(last);
      setDrag(last);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setDrag(null);
      if (!moved) return;
      const s = curSlide();
      if (last.copy) {
        const src = s.objs.filter((o) => ids.includes(o.id));
        const copies = src.map((o) => ({ ...geom(o, last), id: newId(), mid: undefined, group: undefined }));
        addObjs(copies, 'duplicate');
        lastDup.current = { from: src, to: copies.map((o) => o.id) };
        return;
      }
      commit(updSlide(deckRef.current, s.id, (x) => ({ ...x, objs: x.objs.map((o) => (ids.includes(o.id) ? geom(o, last) : o)) })));
      cmd(mode, ids.join(','));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  /** Drawing guides pull an object's edges and centre when they come close. */
  function snap(d: Drag) {
    const g = deckRef.current.guides;
    if (!g?.on || d.ids.length !== 1) return;
    const o = curSlide().objs.find((x) => x.id === d.ids[0]);
    if (!o) return;
    const near = (at: number[], lines: number[]) => {
      for (const l of lines) for (const a of at) if (Math.abs(a - l) < 0.8) return l - a;
      return 0;
    };
    d.dx += near([o.x + d.dx, o.x + o.w / 2 + d.dx, o.x + o.w + d.dx], g.v);
    d.dy += near([o.y + d.dy, o.y + o.h / 2 + d.dy, o.y + o.h + d.dy], g.h);
  }

  /** An object's place while it is being dragged or resized. */
  function geom(o: Obj, d: Drag | null): Obj {
    if (!d || !d.ids.includes(o.id)) return o;
    if (d.mode === 'move') return { ...o, x: o.x + d.dx, y: o.y + d.dy };
    if (d.mode === 'rotate') return { ...o, rot: d.dx || undefined };
    const h = d.handle!;
    let { x, y, w, h: hh } = o;
    if (h.includes('e')) w = o.w + d.dx;
    if (h.includes('w')) {
      w = o.w - d.dx;
      x = o.x + d.dx;
    }
    if (h.includes('s')) hh = o.h + d.dy;
    if (h.includes('n')) {
      hh = o.h - d.dy;
      y = o.y + d.dy;
    }
    // Corners keep the proportions of pictures and icons (and of anything with Shift held).
    if (h.length === 2 && (o.kind === 'pic' || o.kind === 'icon' || d.keep)) {
      hh = (w * o.h) / o.w;
      if (h.includes('n')) y = o.y + o.h - hh;
    }
    w = Math.max(2, w);
    hh = Math.max(2, hh);
    return { ...o, x, y, w, h: hh };
  }

  const frameDown = (e: React.PointerEvent, o: Obj) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    if (animPaint) {
      editObjs([o.id], (x) => paintAnim(animPaint.anim, x));
      setAnimPaint(null);
      setSel([o.id]);
      setMsg(null);
      cmd('animPainter', o.id);
      return;
    }
    setPoint(null);
    if (painter?.runs && textual(o)) {
      editObjs([o.id], (x) => ({ ...x, paras: x.paras!.map((p) => ({ ...p, runs: p.runs.map((r) => cleanRun({ t: r.t, ...painter.runs })) })) }));
      setPainter(null);
      cmd('painter', 'box');
      return;
    }
    (document.activeElement as HTMLElement | null)?.blur?.();
    setEditing(null);
    setCellSel(null);
    const ids = pick(o, e.shiftKey);
    canvasRef.current?.focus({ preventScroll: true });
    if (ids) startDrag(e, 'move', ids);
  };

  const textDown = (e: React.PointerEvent, o: Obj) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (o.kind === 'shape' && editing !== o.id) return frameDown(e, o);
    if (e.shiftKey) {
      e.preventDefault();
      pick(o, true);
      return;
    }
    setCellSel(null);
    if (!(sel.length === 1 && sel[0] === o.id)) setSel([o.id]);
    setEditing(o.id);
  };

  const stageDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.pp-eo, .pp-cmt-mark')) return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    setSel([]);
    setEditing(null);
    setCellSel(null);
    setMenu(null);
    canvasRef.current?.focus({ preventScroll: true });
  };

  const editText = (id: string) => {
    setSel([id]);
    setEditing(id);
    requestAnimationFrame(() => {
      const el = stageRef.current?.querySelector<HTMLElement>(`[data-obj="${id}"] .pp-edit-txt`);
      if (!el) return;
      el.focus();
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
      const s = window.getSelection()!;
      s.removeAllRanges();
      s.addRange(r);
    });
  };

  // Format Painter: paint when the mouse is let go over selected text.
  useEffect(() => {
    if (!painter?.look) return;
    const up = () =>
      setTimeout(() => {
        const s = window.getSelection();
        const node = s?.rangeCount ? s.getRangeAt(0).commonAncestorContainer : null;
        const el = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('.pp-edit-txt');
        if (!el || !hasRange(el)) return;
        if (paintLook(el, painter.look!)) {
          touch(el);
          cmd('painter', 'text');
        }
        setPainter(null);
      }, 0);
    document.addEventListener('mouseup', up);
    return () => document.removeEventListener('mouseup', up);
  }, [painter]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ------------------------------------------------------------- tables */

  const setTable = (id: string, fn: (rows: Obj['table']) => Obj['table']) => editObjs([id], (o) => ({ ...o, table: fn(o.table) }));
  const cellText = (id: string, r: number, c: number, t: string) => {
    const s = curSlide();
    commitSoft(updSlide(deckRef.current, s.id, (x) => updObj(x, id, (o) => ({ ...o, table: { ...o.table!, rows: o.table!.rows.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? { ...cell, t } : cell)) : row)) } }))));
  };
  const focusCell = (id: string, r: number, c: number) =>
    requestAnimationFrame(() => {
      const td = stageRef.current?.querySelector<HTMLElement>(`[data-obj="${id}"] td[data-r="${r}"][data-c="${c}"]`);
      if (!td) return;
      td.focus();
      const rg = document.createRange();
      rg.selectNodeContents(td);
      rg.collapse(false);
      const s = window.getSelection()!;
      s.removeAllRanges();
      s.addRange(rg);
    });

  const pasteCells = (o: Obj, r0: number, c0: number, text: string) => {
    const rows = rowsFromTsv(text);
    setTable(o.id, (t) => {
      const out = t!.rows.map((row) => row.map((c) => ({ ...c })));
      const cols = Math.max(out[0]?.length ?? 0, c0 + Math.max(...rows.map((x) => x.length)));
      for (const row of out) while (row.length < cols) row.push({ t: '' });
      rows.forEach((vals, i) => {
        while (out.length <= r0 + i) out.push(Array.from({ length: cols }, () => ({ t: '' })));
        vals.forEach((v, j) => (out[r0 + i][c0 + j] = { ...out[r0 + i][c0 + j], t: v }));
      });
      return { ...t!, rows: out };
    });
    cmd('pasteTable', `${rows.length}x${rows[0]?.length ?? 0}`);
  };

  const cellProps = (o: Obj, active: boolean) => (r: number, c: number): React.TdHTMLAttributes<HTMLTableCellElement> & { 'data-r': number; 'data-c': number } => ({
    'data-r': r,
    'data-c': c,
    className: inSel(cellSel, o.id, r, c) && cellSel && (cellSel.r1 !== cellSel.r2 || cellSel.c1 !== cellSel.c2) ? 'csel' : undefined,
    contentEditable: active,
    suppressContentEditableWarning: true,
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      setEditing(null);
      cellAnchor.current = { id: o.id, r, c };
      setCellSel({ id: o.id, r1: r, c1: c, r2: r, c2: c });
      if (!active) {
        e.preventDefault();
        setSel([o.id]);
        focusCell(o.id, r, c);
      }
    },
    onPointerEnter: (e) => {
      const a = cellAnchor.current;
      if (!(e.buttons & 1) || !a || a.id !== o.id || (a.r === r && a.c === c)) return;
      window.getSelection()?.removeAllRanges();
      setCellSel({ id: o.id, r1: a.r, c1: a.c, r2: r, c2: c });
    },
    onPointerUp: () => (cellAnchor.current = null),
    onInput: (e) => cellText(o.id, r, c, (e.target as HTMLElement).textContent ?? ''),
    onPaste: (e) => {
      const text = e.clipboardData.getData('text/plain');
      if (/[\t\n]/.test(text.trim())) {
        e.preventDefault();
        pasteCells(o, r, c, text);
      }
    },
  });

  /* ----------------------------------------------------------- commands */

  const textTargets = () => (editingRef.current ? selObjs.filter((o) => o.id === editingRef.current) : selObjs).filter(textual);
  /** Change every run of the selected text boxes (when no text is selected inside one). */
  const runsAll = (fn: (r: Run, o: Obj, p: TPara) => Run) => {
    const ids = textTargets().map((o) => o.id);
    if (!ids.length) return say('Select a text box or placeholder first, or select some text in one.');
    editObjs(ids, (o) => ({ ...o, paras: o.paras!.map((p) => ({ ...p, runs: p.runs.map((r) => cleanRun(fn(r, o, p))) })) }));
  };
  const parasAll = (fn: (p: TPara, o: Obj) => TPara) => {
    const ids = textTargets().map((o) => o.id);
    if (!ids.length) return false;
    editObjs(ids, (o) => ({ ...o, paras: o.paras!.map((p) => fn(p, o)) }));
    return true;
  };
  /** Desktop app: what the shared commands work on. */
  const api: PptApi = {
    deck: () => deckRef.current,
    commit,
    cmd,
    say,
    slide: () => curSlide(),
    sel: () => sel.flatMap((id) => curSlide().objs.find((o) => o.id === id) ?? []),
    select: (ids) => (setEditing(null), setPoint(null), setSel(ids)),
    go: (id) => (view !== 'normal' && view !== 'master' && setView('normal'), goSlide(id)),
    open: (name, arg) => setDialog({ k: 'plus', name, arg }),
  };
  const openPick = (kind: 'stock' | 'icon', into?: string) => setDialog({ k: 'pick', kind, into });
  /** Click an empty picture, chart or table placeholder to fill it. */
  const fillPh = (o: Obj) => {
    if (o.ph === 'picture') return openPick('stock', o.id);
    if (o.ph === 'chart') return api.open('chart', o.id);
    editObjs([o.id], (x) => ({ ...x, kind: 'table', table: { rows: Array.from({ length: 4 }, () => Array.from({ length: 3 }, () => ({ t: '' }))), style: 'medium', header: true, banded: true } }));
  };
  const enterMaster = () => {
    backTo.current = curSlide().id;
    const next = withMaster(realRef.current);
    if (next !== realRef.current) onChange(next, false);
    realRef.current = next;
    // Like PowerPoint, the layout of the slide you were on comes up first.
    const l = next.master!.find((s) => s.layout === curSlide().layout) ?? next.master![0];
    setView('master');
    setPane(null);
    setNotesOpen(false);
    goSlide(l.id);
    setTab('Slide Master');
    cmd('slideMaster');
  };
  const leaveMaster = () => {
    setView('normal');
    goSlide(backTo.current || realRef.current.slides[0].id);
    setTab('Home');
    cmd('closeMaster');
  };
  const startPlus = (o: Omit<ShowOpts, 'start'> & { from: 'beginning' | 'current' }) => {
    const s = deckRef.current.slides;
    let start = o.from === 'beginning' ? 0 : curIdx;
    if (o.from === 'beginning') while (start < s.length - 1 && s[start].hidden) start++;
    const id = Date.now();
    onEvent({ type: 'show', action: 'start', detail: o.custom ? `custom:${deckRef.current.shows?.find((x) => x.id === o.custom)?.name}` : o.rehearse ? 'rehearse' : o.from, show: id });
    if (o.presenter) onEvent({ type: 'show', action: 'presenter', show: id });
    setPlusShow({ start, presenter: o.presenter, custom: o.custom, rehearse: o.rehearse, id });
    setMenu(null);
    if (!o.presenter) document.documentElement.requestFullscreen?.().catch(() => undefined);
  };
  const layoutOf = (o: Obj) => (curSlide()?.objs.includes(o) ? curSlide().layout : undefined);

  const inlineCss = (css: Record<string, string | null>, model: (r: Run, o: Obj, p: TPara) => Run) => {
    const el = restoreText();
    if (el && hasRange(el)) {
      applyInline(el, css);
      touch(el);
    } else runsAll(model);
  };

  const setLevel = (delta: number) => {
    const el = restoreText();
    if (el) {
      const o = curSlide().objs.find((x) => x.id === editingRef.current)!;
      selectedParas(el).forEach((p) => {
        const lvl = Math.max(0, Math.min(4, (Number(p.dataset.lvl) || 0) + delta));
        p.dataset.lvl = String(lvl);
        p.style.fontSize = `${baseSize(o, lvl, curSlide().layout)}pt`;
      });
      touch(el);
    } else if (!parasAll((p) => ({ ...p, lvl: Math.max(0, Math.min(4, p.lvl + delta)) }))) say('Click in a bullet first.');
    cmd(delta > 0 ? 'indent' : 'outdent');
  };

  const setAlign = (a: TAlign) => {
    const t = selObjs.length === 1 && selObjs[0].kind === 'table' ? selObjs[0] : null;
    if (t) {
      const cs = cellSel?.id === t.id ? cellSel : null;
      setTable(t.id, (tb) => ({
        ...tb!,
        rows: tb!.rows.map((row, r) => row.map((c, ci) => (!cs || inSel(cs, t.id, r, ci) ? { ...c, align: a === 'left' ? undefined : a } : c)).map((c) => cleanRun(c as unknown as Run) as unknown as typeof c)),
      }));
      cmd('cellAlign', a);
      return;
    }
    const el = restoreText();
    if (el) {
      selectedParas(el).forEach((p) => (p.style.textAlign = a === 'left' ? '' : a));
      touch(el);
    } else if (!parasAll((p) => ({ ...p, align: a === 'left' ? undefined : a }))) return say('Click in some text first.');
    cmd('align-text', a);
  };

  const addObjs = (objs: Obj[], label: string) => {
    editSlide((s) => ({ ...s, objs: [...s.objs, ...objs] }));
    setSel(objs.map((o) => o.id));
    setEditing(null);
    cmd(label, objs.map((o) => o.pic ?? o.kind).join(','));
  };
  /** Height in % that makes a box square on screen. */
  const sq = (w: number) => (w * W) / SLIDE_H;

  const startShow = (from: 'beginning' | 'current', coach = false) => {
    if (masterRef.current) return say('Close Master View first.');
    // With a projector chosen, PowerPoint opens Presenter View on the laptop.
    if (!coach && deckRef.current.desktop) return startPlus({ from, presenter: !!deckRef.current.setup?.presenter && /projector/i.test(deckRef.current.setup.monitor) && !deckRef.current.setup.kiosk });
    const s = deckRef.current.slides;
    let start = from === 'beginning' ? 0 : curIdx;
    if (from === 'beginning') while (start < s.length - 1 && s[start].hidden) start++;
    const id = Date.now();
    if (!coach) onEvent({ type: 'show', action: 'start', detail: from, show: id });
    setShow({ start, coach, id });
    setMenu(null);
    if (!coach) document.documentElement.requestFullscreen?.().catch(() => undefined);
    else document.documentElement.requestFullscreen?.().catch(() => undefined);
  };

  const deleteObjs = (ids: string[]) => {
    editSlide((s) => ({
      ...s,
      // A placeholder with text is emptied first, like PowerPoint; an empty one goes.
      objs: s.objs.flatMap((o) => (!ids.includes(o.id) ? [o] : isPlaceholder(o) && objText(o).trim() ? [{ ...o, paras: [] }] : [])),
    }));
    setSel([]);
    setEditing(null);
    cmd('delete', ids.length ? curSlide().objs.filter((o) => ids.includes(o.id)).map((o) => o.kind).join(',') : '');
  };

  const newSlide = (layout?: LayoutName) => {
    if (masterRef.current) return run('insertLayout');
    const c = curSlide();
    const l = layout ?? (!c || c.layout === 'Title Slide' ? 'Title and Content' : c.layout);
    const d = deckRef.current;
    const s = d.desktop ? makeSlide(l, {}, { ...(d.footer ? { footer: d.footer } : {}), ...(c?.sec ? { sec: c.sec } : {}) }, slotsOf(d, l)) : makeSlide(l);
    const at = c ? d.slides.indexOf(c) + 1 : d.slides.length;
    commit({ ...d, slides: [...d.slides.slice(0, at), s, ...d.slides.slice(at)] });
    goSlide(s.id);
    cmd('newSlide', l);
  };
  const deleteSlide = (i: number) => {
    const d = deckRef.current;
    if (d.slides.length <= 1) return say('A presentation needs at least one slide.');
    const s = d.slides[i];
    if (d.inMaster) {
      if (s.layout === MASTER) return say('The master itself can’t be deleted here.');
      if (layoutUsed(realRef.current, s.layout)) return say(`“${s.layout}” is used by a slide, so it can’t be deleted.`);
    }
    commit({ ...settleSections({ ...d, slides: d.slides.filter((_, j) => j !== i) }), comments: d.comments.filter((c) => c.slide !== s.id) });
    setCurId(d.slides[Math.min(i, d.slides.length - 2) + (i >= d.slides.length - 1 ? 0 : 1)]?.id ?? d.slides[0].id);
    cmd(d.inMaster ? 'deleteLayout' : 'deleteSlide', d.inMaster ? s.layout : String(i + 1));
  };
  const dupSlide = (i: number) => {
    const d = deckRef.current;
    const s = cloneSlide(d.slides[i]);
    if (d.inMaster) s.layout = `1_${s.layout}`;
    commit({ ...d, slides: [...d.slides.slice(0, i + 1), s, ...d.slides.slice(i + 1)] });
    goSlide(s.id);
    cmd('duplicateSlide', String(i + 1));
  };
  const moveTo = (from: number, to: number) => {
    if (to === from || to === from + 1) return;
    commit(settleSections(moveSlide(deckRef.current, from, to > from ? to - 1 : to)));
    cmd('moveSlide', `${from + 1}>${(to > from ? to - 1 : to) + 1}`);
  };

  const comment = () => {
    const c = curSlide();
    const d = deckRef.current;
    const draft = d.comments.find((x) => x.author === 'You' && !x.text.trim() && x.slide === c.id);
    const id = draft?.id ?? newId('c');
    if (!draft) commit({ ...d, comments: [...d.comments, { id, author: 'You', text: '', replies: [], resolved: false, slide: c.id }] }, false);
    setPane('comments');
    setActiveCm(id);
    cmd('newComment', String(curIdx + 1));
  };
  const updComment = (id: string, fn: (c: PComment) => PComment) => commit({ ...deckRef.current, comments: deckRef.current.comments.map((c) => (c.id === id ? fn(c) : c)) });

  const toSmart = (layout: 'process' | 'cycle' | 'list') => {
    const o = (editingRef.current ? curSlide().objs.find((x) => x.id === editingRef.current) : selObjs.length === 1 ? selObjs[0] : undefined) ?? undefined;
    if (!o || !textual(o) || o.kind === 'title') return say('Click in the bulleted list you want to convert first.');
    const items = (o.paras ?? []).map(paraText).map((t) => t.trim()).filter(Boolean);
    if (!items.length) return say('The box has no text to convert. Type the points first, or use Insert › SmartArt.');
    const sm: Obj = { id: newId(), kind: 'smart', x: o.x, y: o.y, w: o.w, h: Math.min(o.h, 60), smart: { layout, items } };
    editSlide((s) => ({ ...s, objs: s.objs.map((x) => (x.id === o.id ? sm : x)) }));
    setEditing(null);
    setSel([sm.id]);
    setTab('SmartArt Design');
    cmd('toSmart', layout);
  };

  const run = (name: string, arg?: string): void => {
    setMenu(null);
    const d = deckRef.current;
    const s = curSlide();
    switch (name) {
      case 'undo':
        return onUndo();
      case 'redo':
        return onRedo();
      case 'tab':
        return setTab(arg ?? 'Home');
      case 'file':
        return setDialog({ k: 'file' });
      case 'saveAs':
      case 'rename':
      case 'versions':
      case 'share':
      case 'print':
        return setDialog({ k: name });
      case 'pdf':
        cmd('pdf');
        return say('Practice only: nothing was downloaded. In PowerPoint, Download as PDF saves a read-only copy of the deck.');
      case 'later': {
        const [f, w] = (arg ?? '').split('|');
        return say(`“${f}” isn't part of this practice. You'll find it in ${w}.`);
      }
      case 'autosave':
        if (!d.cloud) {
          say('AutoSave needs the file in OneDrive. Save it there first.');
          return setDialog({ k: 'saveAs' });
        }
        commit({ ...d, autosave: !d.autosave }, false);
        return cmd('autosave', d.autosave ? 'off' : 'on');
      case 'pane':
        setPane((p) => (p === arg ? null : (arg as Pane)));
        return cmd('pane', arg);
      case 'show':
        return startShow(arg === 'current' ? 'current' : 'beginning');
      case 'coach':
        cmd('coachStart');
        return startShow('current', true);
      case 'view':
        if (masterRef.current) leaveMaster();
        setView(arg as View);
        setSel([]);
        setEditing(null);
        return cmd('view', arg);
      case 'notes':
        setNotesOpen((o) => !o);
        return cmd('notes', notesOpen ? 'off' : 'on');
      case 'newSlide':
        return newSlide(arg as LayoutName | undefined);
      case 'layout':
        if (d.inMaster) return say('Close Master View first.');
        editSlide((x) => withLayout(x, arg as LayoutName, slotsOf(d, arg as LayoutName)));
        setSel([]);
        setEditing(null);
        return cmd('layout', arg);
      case 'resetSlide':
        if (d.inMaster) return say('Close Master View first.');
        editSlide((x) => resetSlide(d, x));
        return cmd('resetSlide');
      case 'hide':
        editSlide((x) => ({ ...x, hidden: !x.hidden }));
        return cmd('hide', s.hidden ? 'off' : 'on');
      /* text */
      case 'bold':
      case 'italic':
      case 'underline': {
        const el = restoreText();
        const key = name === 'bold' ? 'b' : name === 'italic' ? 'i' : 'u';
        if (el && hasRange(el)) {
          document.execCommand(name);
          touch(el);
        } else {
          const all = textTargets().every((o) => o.paras!.every((p) => p.runs.every((r) => r[key])));
          runsAll((r) => ({ ...r, [key]: !all }));
        }
        return cmd(name);
      }
      case 'font':
        inlineCss({ 'font-family': arg ?? null }, (r) => ({ ...r, font: arg }));
        return cmd('font', arg);
      case 'size':
        inlineCss({ 'font-size': `${arg}pt` }, (r) => ({ ...r, size: Number(arg) }));
        return cmd('size', arg);
      case 'grow':
      case 'shrink': {
        const step = name === 'grow' ? 2 : -2;
        const next = Math.max(8, (txt.size || 18) + step);
        inlineCss({ 'font-size': `${next}pt` }, (r, o, p) => ({ ...r, size: Math.max(8, (r.size ?? baseSize(o, p.lvl, layoutOf(o))) + step) }));
        return cmd(name);
      }
      case 'color':
        inlineCss({ color: arg || null }, (r) => ({ ...r, color: arg || undefined }));
        return cmd('color', arg);
      case 'clearFmt': {
        const el = restoreText();
        if (el && hasRange(el)) {
          clearInline(el);
          touch(el);
        } else runsAll((r) => ({ t: r.t }));
        return cmd('clearFmt');
      }
      case 'bullets': {
        const el = restoreText();
        if (el) {
          const ps = selectedParas(el);
          const o = s.objs.find((x) => x.id === editingRef.current)!;
          const on = ps.some((p) => (p.dataset.b ? p.dataset.b === '1' : o.kind === 'body'));
          ps.forEach((p) => (p.dataset.b = on ? '0' : '1'));
          touch(el);
        } else parasAll((p, o) => ({ ...p, bullet: !(p.bullet ?? o.kind === 'body') }));
        return cmd('bullets');
      }
      case 'indent':
        return setLevel(1);
      case 'outdent':
        return setLevel(-1);
      case 'talign':
        return setAlign(arg as TAlign);
      case 'painter': {
        if (painter) return setPainter(null);
        const el = restoreText();
        if (el) {
          setPainter({ look: lookAt(el) });
          return say('Format Painter is on: drag over the text that should look like this.');
        }
        const o = textTargets()[0];
        if (!o) return say('Click in text that has the look you want first.');
        const r0 = o.paras?.[0]?.runs[0];
        setPainter({ runs: cleanRun({ ...(r0 ?? {}), t: '' }) });
        return say('Format Painter is on: click the box that should look like this.');
      }
      case 'cut':
      case 'copy':
        if (editEl()) {
          restoreText();
          document.execCommand(name);
          return;
        }
        if (!selObjs.length) return say('Select something first.');
        clip.current = selObjs.map((o) => ({ ...o }));
        if (name === 'cut') deleteObjs(sel);
        return cmd(name, 'objects');
      case 'paste':
        if (editEl() || !clip.current) return say('Press Ctrl + V to paste: the browser doesn’t let buttons read the clipboard.');
        return addObjs(clip.current.map((o) => ({ ...o, id: newId(), x: o.x + 2, y: o.y + 2, group: undefined })), 'paste');
      /* insert */
      case 'textbox': {
        const o: Obj = { id: newId(), kind: 'text', x: 30, y: 40, w: 40, h: 12, paras: [] };
        editSlide((x) => ({ ...x, objs: [...x.objs, o] }));
        cmd('textbox');
        return editText(o.id);
      }
      case 'shape':
        return addObjs([{ id: newId(), kind: 'shape', shape: arg as ShapeKind, x: 40, y: 38, w: 20, h: arg === 'oval' || arg === 'rect' ? sq(20) / 1.6 : 18, paras: [] }], 'shape');
      case 'pictures':
        return openPick('stock');
      case 'icons':
        return openPick('icon');
      case 'table': {
        const [r, c] = (arg ?? '2x2').split('x').map(Number);
        const t: Obj = { id: newId(), kind: 'table', x: 6, y: 26, w: 88, h: Math.min(66, r * 9), table: { rows: Array.from({ length: r }, () => Array.from({ length: c }, () => ({ t: '' }))), style: 'medium', header: true, banded: true } };
        addObjs([t], 'table');
        setTab('Table Design');
        focusCell(t.id, 0, 0);
        return;
      }
      case 'smart': {
        const o: Obj = { id: newId(), kind: 'smart', x: 8, y: 28, w: 84, h: 46, smart: { layout: (arg as 'process') ?? 'process', items: ['', '', ''] } };
        addObjs([o], 'smart');
        setTab('SmartArt Design');
        return setPane('smart');
      }
      case 'toSmart':
        return toSmart(arg as 'process');
      case 'smartText':
        return setPane((p) => (p === 'smart' ? null : 'smart'));
      case 'smartAdd':
        editObjs(sel, (o) => (o.smart ? { ...o, smart: { ...o.smart, items: [...o.smart.items, ''] } } : o));
        return setPane('smart');
      case 'smartLayout':
        editObjs(sel, (o) => (o.smart ? { ...o, smart: { ...o.smart, layout: arg as 'process' } } : o));
        return cmd('smartLayout', arg);
      case 'comment':
        return comment();
      /* arrange */
      case 'order': {
        if (!sel.length) return say('Select an object first.');
        editSlide((x) => {
          const objs = [...x.objs];
          const ids = new Set(sel);
          if (arg === 'front') return { ...x, objs: [...objs.filter((o) => !ids.has(o.id)), ...objs.filter((o) => ids.has(o.id))] };
          if (arg === 'back') return { ...x, objs: [...objs.filter((o) => ids.has(o.id)), ...objs.filter((o) => !ids.has(o.id))] };
          const dir = arg === 'forward' ? 1 : -1;
          const order = dir > 0 ? [...objs.keys()].reverse() : [...objs.keys()];
          for (const i of order) {
            const j = i + dir;
            if (ids.has(objs[i].id) && j >= 0 && j < objs.length && !ids.has(objs[j].id)) [objs[i], objs[j]] = [objs[j], objs[i]];
          }
          return { ...x, objs };
        });
        return cmd('order', arg);
      }
      case 'group': {
        if (sel.length < 2) return say('Select two or more objects to group (Shift + click).');
        const g = newId('g');
        editObjs(sel, (o) => ({ ...o, group: g }));
        return cmd('group');
      }
      case 'ungroup':
        editObjs(sel, (o) => ({ ...o, group: undefined }));
        return cmd('ungroup');
      case 'align': {
        if (!selObjs.length) return say('Select the objects to line up first (Shift + click each one).');
        const placed = alignObjs(selObjs, arg as 'left');
        editObjs(sel, (o) => placed.find((p) => p.id === o.id) ?? o);
        if (selObjs.length === 1) say('One object lines up with the slide. Select several to line them up with each other.');
        return cmd('align', arg);
      }
      case 'distribute': {
        if (selObjs.length < 3) return say('Select three or more objects to distribute.');
        const placed = distributeObjs(selObjs, arg as 'h');
        editObjs(sel, (o) => placed.find((p) => p.id === o.id) ?? o);
        return cmd('distribute', arg);
      }
      case 'fill':
        if (selObjs.length === 1 && selObjs[0].chart) {
          editObjs(sel, (o) => ({ ...o, chart: fillChart(o.chart!, arg || undefined, bar ?? undefined) }));
          return cmd('chartFill', `${bar ?? 'all'}|${arg}`);
        }
        if (!selObjs.length) return say('Select a shape or icon first.');
        editObjs(sel, (o) => (o.kind === 'shape' || o.kind === 'icon' ? { ...o, fill: arg || (o.kind === 'icon' ? '#000000' : undefined) } : o));
        return cmd('fill', arg);
      case 'alt': {
        const o = selObjs.find((x) => x.kind === 'pic' || x.kind === 'icon' || x.kind === 'smart' || x.kind === 'shape' || x.kind === 'chart' || x.kind === 'video' || x.kind === 'zoom' || x.kind === 'cameo');
        if (!o) return say('Select a picture, icon or shape first.');
        return setDialog({ k: 'alt', id: o.id });
      }
      /* design */
      case 'theme':
        commit({ ...d, theme: arg!, variant: 0 });
        return cmd('theme', arg);
      case 'variant':
        commit({ ...d, variant: Number(arg) });
        return cmd('variant', arg);
      case 'slideSize':
        commit({ ...d, size: arg as Deck['size'] });
        return cmd('slideSize', arg);
      case 'designer':
        setPane((p) => (p === 'designer' ? null : 'designer'));
        return cmd('designer');
      /* transitions */
      case 'transition':
        editSlide((x) => ({ ...x, transition: arg === 'None' ? undefined : { effect: arg as 'Fade', dur: x.transition?.dur ?? 1 } }));
        setPreview((p) => p + 1);
        return cmd('transition', arg);
      case 'duration': {
        const v = Math.max(0.25, Math.min(5, Number(arg) || 1));
        return editSlide((x) => (x.transition ? { ...x, transition: { ...x.transition, dur: v } } : x));
      }
      case 'transitionAll':
        commit({ ...d, slides: d.slides.map((x) => ({ ...x, transition: s.transition ? { ...s.transition } : undefined })) });
        say(s.transition ? `${s.transition.effect} is now on every slide.` : 'Every slide now has no transition.');
        return cmd('transitionAll', s.transition?.effect ?? 'None');
      case 'previewTransition':
        return setPreview((p) => p + 1);
      /* animations */
      case 'anim': {
        const ids = editingRef.current ? [editingRef.current] : sel;
        if (!ids.length) return say('Select a placeholder, picture or shape first.');
        editObjs(ids, (o) => ({ ...o, anim: arg === 'None' ? undefined : { effect: arg as Anim['effect'], byPara: o.anim?.byPara ?? false, start: o.anim?.start ?? 'click' } }));
        return cmd('anim', arg);
      }
      case 'byPara':
        editObjs(sel, (o) => (o.anim ? { ...o, anim: { ...o.anim, byPara: arg === 'on' && !!o.paras } } : o));
        return cmd('byPara', arg);
      case 'animStart':
        editObjs(sel, (o) => (o.anim ? { ...o, anim: { ...o.anim, start: arg as Anim['start'] } } : o));
        return cmd('animStart', arg);
      case 'previewAnim':
        return say('Animations play in the Slide Show: Slide Show › From Current Slide, then click to step through them.');
      /* review */
      case 'spelling':
        setPane((p) => (p === 'spelling' ? null : 'spelling'));
        return cmd('spelling');
      case 'accessibility':
        setPane((p) => (p === 'access' ? null : 'access'));
        return cmd('accessibility');
      /* tables */
      case 'tableStyle':
        editObjs(sel, (o) => (o.table ? { ...o, table: { ...o.table, style: arg as 'medium' } } : o));
        return cmd('tableStyle', arg);
      case 'tableOpt':
        editObjs(sel, (o) => (o.table ? { ...o, table: { ...o.table, [arg!]: !o.table[arg as 'header'] } } : o));
        return cmd('tableOpt', arg);
      case 'row':
      case 'col': {
        const t = selObjs.find((o) => o.table);
        if (!t) return;
        const at = cellSel?.id === t.id ? (name === 'row' ? Math.max(cellSel.r1, cellSel.r2) : Math.max(cellSel.c1, cellSel.c2)) : name === 'row' ? t.table!.rows.length - 1 : t.table!.rows[0].length - 1;
        setTable(t.id, (tb) => {
          let rows = tb!.rows;
          if (name === 'row') rows = arg === 'delete' ? (rows.length > 1 ? rows.filter((_, i) => i !== at) : rows) : [...rows.slice(0, at + 1), rows[0].map(() => ({ t: '' })), ...rows.slice(at + 1)];
          else rows = arg === 'delete' ? (rows[0].length > 1 ? rows.map((r) => r.filter((_, i) => i !== at)) : rows) : rows.map((r) => [...r.slice(0, at + 1), { t: '' }, ...r.slice(at + 1)]);
          return { ...tb!, rows };
        });
        setCellSel(null);
        return cmd(name, arg);
      }
      /* desktop app */
      case 'slideMaster':
        return enterMaster();
      case 'closeMaster':
        return leaveMaster();
      case 'deleteSheet':
        return deleteSlide(curIdx);
      case 'selectAll':
        return setSel(s.objs.map((o) => o.id));
      case 'rehearse':
        return startPlus({ from: 'beginning', rehearse: true });
      case 'presenter':
        return startPlus({ from: 'current', presenter: true });
      case 'record':
        return setRecFrom(arg === 'current' ? curIdx : 0);
      case 'animPainter': {
        if (animPaint) return (setMsg(null), setAnimPaint(null));
        const o = selObjs.find((x) => x.anim);
        if (!o) return say('Select an object that has an animation first.');
        setAnimPaint({ anim: o.anim });
        return say('Animation Painter is on: click the object that should move the same way.');
      }
      default:
        if (d.desktop) plusRun(name, arg, api);
    }
  };

  /* ----------------------------------------------------------- keyboard */

  const onKey = (e: React.KeyboardEvent) => {
    if (show || plusShow || recFrom !== null) return;
    const t = e.target as HTMLElement;
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const stop = () => {
      e.preventDefault();
      e.stopPropagation();
    };
    if (t.closest('.dlg, .wd-backstage')) return;
    if (t.closest('.wd-pane, .rb-body, .rb-top')) {
      // F-keys work from everywhere. On a pane's buttons, so do Delete and the Ctrl shortcuts.
      const typing = !!t.closest('input, select, textarea, [contenteditable=true]');
      const list = deck.desktop && !typing && !!t.closest('.wd-pane') && (e.key === 'Delete' || mod);
      if (!list && !/^F([57]|9|10)$/.test(e.key)) return;
    }
    if (t.closest('.pp-notes')) {
      if (mod && key === 'm') {
        stop();
        newSlide();
      }
      return;
    }
    if (mod && key === 'z' && !e.shiftKey) return (stop(), onUndo());
    if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) return (stop(), onRedo());
    if (mod && e.altKey && key === 'm') return (stop(), comment());
    if (mod && key === 'm') return (stop(), newSlide());
    if (e.key === 'F5' && e.altKey && deck.desktop) return (stop(), master ? say('Close Master View first.') : startPlus({ from: 'beginning', presenter: true }));
    if (e.key === 'F5') return (stop(), startShow(e.shiftKey ? 'current' : 'beginning'));
    if (e.key === 'F7') return (stop(), run('spelling'));
    if (deck.desktop) {
      if (e.altKey && e.key === 'F9') return (stop(), run('guides'));
      if (e.altKey && e.key === 'F10') return (stop(), run('pane', 'selection'));
      if (mod && key === 'k') return (stop(), run('dlg', 'link'));
      if (mod && e.shiftKey && key === 'c') {
        const o = api.sel()[0];
        if (!o) return;
        stop();
        look.current = lookOf(o);
        cmd('copyFmt', o.id);
        return say('Formatting copied. Select another object and press Ctrl + Shift + V.');
      }
      if (mod && e.shiftKey && key === 'v' && look.current && sel.length && !hasRange(t)) {
        stop();
        editObjs(sel, (o) => withLook(o, look.current!));
        return cmd('pasteFmt', sel.join(','));
      }
    }

    const textEl = t.closest<HTMLElement>('.pp-edit-txt');
    if (textEl) {
      const o = cur?.objs.find((x) => x.id === textEl.closest<HTMLElement>('[data-obj]')?.dataset.obj);
      if (e.key === 'Tab') {
        stop();
        const s = window.getSelection();
        const r = s?.rangeCount ? s.getRangeAt(0) : null;
        const p = r ? (r.startContainer instanceof Element ? r.startContainer : r.startContainer.parentElement)?.closest('p') : null;
        const atStart = !!(r && p && r.collapsed && (() => {
          const pre = document.createRange();
          pre.selectNodeContents(p);
          pre.setEnd(r.startContainer, r.startOffset);
          return pre.toString() === '';
        })());
        if (o?.kind === 'text' && !e.shiftKey && !atStart && r?.collapsed) {
          document.execCommand('insertText', false, '\t');
          return;
        }
        return setLevel(e.shiftKey ? -1 : 1);
      }
      if (e.key === 'Escape') {
        stop();
        textEl.blur();
        setEditing(null);
        canvasRef.current?.focus({ preventScroll: true });
        return;
      }
      if (mod && ['b', 'i', 'u'].includes(key)) return (stop(), run(key === 'b' ? 'bold' : key === 'i' ? 'italic' : 'underline'));
      if (mod && ['l', 'e', 'r'].includes(key)) return (stop(), setAlign(key === 'l' ? 'left' : key === 'e' ? 'center' : 'right'));
      if (mod && e.key === ' ') return (stop(), run('clearFmt'));
      if (mod && (e.key === ']' || (e.shiftKey && (e.key === '>' || e.key === '.')))) return (stop(), run('grow'));
      if (mod && (e.key === '[' || (e.shiftKey && (e.key === '<' || e.key === ',')))) return (stop(), run('shrink'));
      if (mod && key === 'v' && e.shiftKey) return;
      return;
    }

    const cell = t.closest<HTMLElement>('td[data-r]');
    if (cell) {
      const tbl = selObjs.find((o) => o.table);
      if (!tbl) return;
      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);
      if (e.key === 'Tab') {
        stop();
        const cols = tbl.table!.rows[0].length;
        let nr = r;
        let nc = c + (e.shiftKey ? -1 : 1);
        if (nc >= cols) {
          nc = 0;
          nr++;
        } else if (nc < 0) {
          nc = cols - 1;
          nr--;
        }
        if (nr < 0) return;
        if (nr >= tbl.table!.rows.length) setTable(tbl.id, (tb) => ({ ...tb!, rows: [...tb!.rows, tb!.rows[0].map(() => ({ t: '' }))] }));
        setCellSel({ id: tbl.id, r1: nr, c1: nc, r2: nr, c2: nc });
        return focusCell(tbl.id, nr, nc);
      }
      if (mod && ['l', 'e', 'r'].includes(key)) return (stop(), setAlign(key === 'l' ? 'left' : key === 'e' ? 'center' : 'right'));
      if (e.key === 'Escape') {
        stop();
        cell.blur();
        setCellSel(null);
        canvasRef.current?.focus({ preventScroll: true });
      }
      return;
    }

    if (t.closest('.pp-thumbs, .pp-sorter')) {
      const n = deck.slides.length;
      if ((e.key === 'ArrowDown' || e.key === 'ArrowRight') && !mod) return (stop(), goSlide(deck.slides[Math.min(n - 1, curIdx + 1)].id));
      if ((e.key === 'ArrowUp' || e.key === 'ArrowLeft') && !mod) return (stop(), goSlide(deck.slides[Math.max(0, curIdx - 1)].id));
      if (mod && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        stop();
        const to = curIdx + (e.key === 'ArrowDown' ? 2 : -1);
        if (to >= 0 && to <= n) moveTo(curIdx, to);
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') return (stop(), deleteSlide(curIdx));
      if (e.key === 'Enter') return (stop(), newSlide());
      if (mod && key === 'd') return (stop(), dupSlide(curIdx));
      return;
    }

    // Objects on the slide.
    if (!cur) return;
    if (mod && key === 'a') {
      stop();
      setSel(cur.objs.map((o) => o.id));
      return;
    }
    if (mod && key === 'v' && clip.current) return (stop(), run('paste'));
    if (!sel.length) return;
    if (e.key === 'Delete' || e.key === 'Backspace') return (stop(), deleteObjs(sel));
    if (e.key === 'Escape') return (stop(), setSel([]));
    if (e.key.startsWith('Arrow')) {
      stop();
      const st = e.shiftKey ? 2 : 0.5;
      const dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0;
      const dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
      editObjs(sel, (o) => ({ ...o, x: o.x + dx, y: o.y + dy }));
      return;
    }
    if (mod && key === 'd') {
      stop();
      const last = lastDup.current;
      const again = deck.desktop && last && last.to.length === sel.length && last.to.every((id) => sel.includes(id));
      const step = again ? { x: selObjs[0].x - (last.from[0]?.x ?? 0), y: selObjs[0].y - (last.from[0]?.y ?? 0) } : { x: 2, y: 2 };
      const copies = selObjs.map((o) => ({ ...o, id: newId(), x: o.x + step.x, y: o.y + step.y, group: undefined }));
      addObjs(copies, 'duplicate');
      lastDup.current = { from: selObjs, to: copies.map((o) => o.id) };
      return;
    }
    if (mod && key === 'g') return (stop(), run(e.shiftKey ? 'ungroup' : 'group'));
    if (mod && (key === 'c' || key === 'x')) return (stop(), run(key === 'c' ? 'copy' : 'cut'));
    if ((e.key === 'Enter' || e.key === 'F2') && selObjs.length === 1 && textual(selObjs[0])) return (stop(), editText(selObjs[0].id));
    if (e.key === 'Tab') {
      stop();
      const i = cur.objs.findIndex((o) => o.id === sel[sel.length - 1]);
      const o = cur.objs[(i + (e.shiftKey ? -1 + cur.objs.length : 1)) % cur.objs.length];
      setSel([o.id]);
    }
  };

  /* -------------------------------------------------------------- context menus */

  const objMenu = (e: React.MouseEvent, o: Obj) => {
    // A misspelt word under the pointer gets its fix first.
    const root = (e.target as HTMLElement).closest<HTMLElement>('.pp-edit-txt, .pp-table');
    const hit = root ? spellRanges(root, ignored).find(({ range }) => [...range.getClientRects()].some((r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)) : undefined;
    e.preventDefault();
    e.stopPropagation();
    if (!sel.includes(o.id)) setSel([o.id]);
    const items: { label: string; run: () => void; bold?: boolean }[] = [];
    if (hit) {
      const fix = spellingIssues({ ...deckRef.current, slides: [{ ...curSlide(), objs: [{ ...o, paras: [{ runs: [{ t: hit.word }], lvl: 0 }], table: undefined, smart: undefined }] }] })[0]?.fix ?? hit.word;
      items.push(
        {
          label: fix,
          bold: true,
          run: () => {
            const one = replaceWord({ ...deckRef.current, slides: [{ ...curSlide(), objs: [o] }] }, hit.word, fix).slides[0].objs[0];
            editObjs([o.id], () => one);
            cmd('spellFix', `${hit.word}>${fix}`);
          },
        },
        { label: 'Ignore All', run: () => setIgnored(new Set([...ignored, hit.word.toLowerCase()])) },
      );
    }
    if (o.kind === 'pic' || o.kind === 'icon' || o.kind === 'smart' || o.kind === 'shape') items.push({ label: 'View Alt Text…', run: () => setDialog({ k: 'alt', id: o.id }) });
    items.push(
      { label: 'Bring to Front', run: () => run('order', 'front') },
      { label: 'Send to Back', run: () => run('order', 'back') },
      { label: 'New Comment', run: () => comment() },
      { label: 'Delete', run: () => deleteObjs([o.id]) },
    );
    setMenu({ x: e.clientX, y: e.clientY, items });
  };

  const secMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: 'Rename Section', run: () => run('dlg', `secName|${id}`) },
        { label: 'Remove Section', run: () => run('secRemove', id) },
        { label: 'Move Section Up', run: () => run('secUp', id) },
        { label: 'Move Section Down', run: () => run('secDown', id) },
        { label: 'Collapse All', run: () => run('secAll', 'close') },
        { label: 'Expand All', run: () => run('secAll', 'open') },
      ],
    });
  };
  const slideMenu = (e: React.MouseEvent, i: number) => {
    e.preventDefault();
    goSlide(deck.slides[i].id);
    const s = deck.slides[i];
    if (deck.inMaster)
      return setMenu({
        x: e.clientX,
        y: e.clientY,
        items: [
          { label: 'Insert Layout', run: () => run('insertLayout') },
          ...(s.layout === MASTER ? [] : [{ label: 'Rename Layout', run: () => run('dlg', 'layoutName') }, { label: 'Duplicate Layout', run: () => dupSlide(i) }, { label: 'Delete Layout', run: () => deleteSlide(i) }]),
        ],
      });
    setMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: 'New Slide', run: () => newSlide() },
        { label: 'Duplicate Slide', run: () => dupSlide(i) },
        { label: 'Delete Slide', run: () => deleteSlide(i) },
        {
          label: s.hidden ? 'Show Slide' : 'Hide Slide',
          run: () => {
            commit(updSlide(deckRef.current, s.id, (x) => ({ ...x, hidden: !x.hidden })));
            cmd('hide', s.hidden ? 'off' : 'on');
          },
        },
        ...(deck.desktop
          ? [
              {
                label: 'Add Section',
                run: () => {
                  const r = addSection(deckRef.current, i);
                  commit(r.deck);
                  cmd('secAdd');
                  api.open('secName', r.id);
                },
              },
            ]
          : []),
      ],
    });
  };
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !(e.target as HTMLElement).closest('.pp-menu') && setMenu(null);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  /* ---------------------------------------------------------- slide drag (thumbs) */

  const thumbDnD = (i: number) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      dragSlide.current = i;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(i));
    },
    onDragOver: (e: React.DragEvent) => {
      if (dragSlide.current === null) return;
      e.preventDefault();
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const horiz = view === 'sorter';
      const after = horiz ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
      setDropAt(i + (after ? 1 : 0));
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      if (dragSlide.current !== null && dropAt !== null) moveTo(dragSlide.current, dropAt);
      dragSlide.current = null;
      setDropAt(null);
    },
    onDragEnd: () => {
      dragSlide.current = null;
      setDropAt(null);
    },
  });

  /* ----------------------------------------------------------------- render */

  const access = useMemo(() => accessibilityIssues(deck), [deck]);
  const errors = access.filter((a) => a.kind === 'error');
  const editObj = editing ? cur?.objs.find((o) => o.id === editing) : undefined;
  const ribbonSel = editObj ? [editObj] : selObjs;
  const first = ribbonSel.find(textual);
  const r0 = first?.paras?.[0]?.runs[0];
  const state: PState = {
    name: deck.name,
    cloud: deck.cloud,
    autosave: deck.autosave,
    canUndo,
    canRedo,
    bold: editing ? txt.bold : !!first && first.paras!.length > 0 && first.paras!.every((p) => p.runs.every((r) => r.b)),
    italic: editing ? txt.italic : !!r0?.i,
    underline: editing ? txt.underline : !!r0?.u,
    font: editing && txt.font ? txt.font : (r0?.font ?? themeOf(deck).font.split(',')[0]),
    size: editing ? txt.size : (r0?.size ?? (first ? baseSize(first, 0, cur?.layout) : 18)),
    align: editing ? txt.align : (first?.paras?.[0]?.align ?? 'left'),
    sel: ribbonSel,
    editing: !!editing,
    deck,
    transition: cur?.transition ?? { effect: 'None', dur: 1 },
    hidden: !!cur?.hidden,
    painter: !!painter,
    pane,
    notes: notesOpen,
    view,
    slide: cur?.id,
    point: bar,
    animPainter: !!animPaint,
  };
  const ribbon = <PptRibbon s={state} run={run} title={title} tab={tab} setTab={setTab} />;

  const steps = cur && tab === 'Animations' ? buildSteps(cur) : [];
  const tags = new Map<string, number[]>();
  steps.forEach((st, i) => st.forEach((it) => tags.set(it.id, [...(tags.get(it.id) ?? []), i + 1])));
  const slideComments = deck.comments.filter((c) => c.slide === cur?.id && c.text.trim());
  const orderedComments = [...deck.comments].sort((a, b) => deck.slides.findIndex((s) => s.id === a.slide) - deck.slides.findIndex((s) => s.id === b.slide));
  const smartObj = selObjs.length === 1 && selObjs[0].smart ? selObjs[0] : null;
  const notesBox = (
    <div className="pp-notes">
      <textarea
        aria-label="Speaker notes"
        placeholder="Click to add notes"
        value={cur?.notes ?? ''}
        onChange={(e) => cur && commitSoft(updSlide(deckRef.current, cur.id, (x) => ({ ...x, notes: e.target.value })))}
      />
    </div>
  );

  const stage = cur && (
    <div className="pp-stage" ref={stageRef} style={{ width: stageW, height: SLIDE_H * PX * k }} onPointerDown={stageDown}>
      <div
        key={`pv${preview}`}
        className={`pp-base pp-edit ${preview ? `tr-${(cur.transition?.effect ?? 'none').toLowerCase()}` : ''} ${painter ? 'painting' : ''}`}
        data-design={cur.design}
        data-layout={cur.layout}
        style={{ ...themeVars(deck, cur), width: `${W}pt`, height: `${SLIDE_H}pt`, transform: `scale(${k})`, ['--k' as string]: k, animationDuration: `${cur.transition?.dur ?? 1}s` }}
      >
        <SlideBack deck={deck} slide={cur} />
        {cur.objs.map((o0) => {
          if (o0.off) return null;
          const o = geom(o0, drag);
          const isSel = sel.includes(o.id);
          const isEdit = editing === o.id;
          const empty = isPlaceholder(o) && !objText(o).trim();
          return (
            <div
              key={o.id}
              data-obj={o.id}
              className={`${objClass(o)} pp-eo ${isSel ? 'sel' : ''} ${isEdit ? 'editing' : ''} ${empty ? 'ph-empty' : ''} ${o.group ? 'grouped' : ''}`}
              style={{ ...objStyle(o), ...shapeBack(o) }}
              onPointerDown={(e) => frameDown(e, o0)}
              onDoubleClick={() => (o.kind === 'shape' ? editText(o.id) : o.kind === 'smart' ? setPane('smart') : o.kind === 'ph' && !master ? fillPh(o0) : o.kind === 'chart' ? run('dlg', `chartData|${o.id}`) : undefined)}
              onContextMenu={(e) => objMenu(e, o0)}
            >
              <div className="pp-ring" aria-hidden />
              {o.merge && <MergeView o={o} />}
              {textual(o) ? (
                <TextBox o={o} layout={cur.layout} editable={o.kind !== 'shape' || isEdit} onParas={onParas} onDown={(e) => textDown(e, o0)} />
              ) : o.kind === 'table' ? (
                <table className={`pp-table st-${o.table!.style} ${o.table!.header ? 'hdr' : ''} ${o.table!.banded ? 'band' : ''}`}>
                  <tbody>
                    {o.table!.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((c, ci) => (
                          <Cell key={ci} t={c.t} style={c.align && c.align !== 'left' ? { textAlign: c.align } : undefined} {...cellProps(o, isSel)(r, ci)} />
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : o.kind === 'chart' ? (
                <ChartView o={o} deck={deck} pt={isSel ? point : null} onPick={isSel ? (p) => setPoint((was) => (was ? p : 'all')) : undefined} />
              ) : (
                <ObjBody o={o} slide={cur} deck={deck} />
              )}
              {o.kind === 'ph' && !master && (
                <button type="button" className="pq-fillph" aria-label={`Insert ${o.ph}`} onPointerDown={(e) => e.stopPropagation()} onClick={() => fillPh(o0)}>
                  Click to add {o.ph}
                </button>
              )}
              {tags.get(o.id) && (
                <span className="pp-anim-tags" aria-label={`Animation order ${tags.get(o.id)!.join(', ')}`}>
                  {tags.get(o.id)!.map((n) => (
                    <i key={n}>{n}</i>
                  ))}
                </span>
              )}
              {isSel && sel.length === 1 && !drag && (
                <>
                  {HANDLES.map((h) => (
                    <span
                      key={h}
                      className={`pp-h h-${h}`}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        startDrag(e, 'resize', [o.id], h);
                      }}
                    />
                  ))}
                  {deck.desktop && o.kind !== 'table' && (
                    <span
                      className="pp-h pq-rot"
                      title="Rotate. Hold Shift for steps of 15°."
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        startDrag(e, 'rotate', [o.id]);
                      }}
                    />
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
      {deck.guides?.on &&
        (['v', 'h'] as const).flatMap((ax) =>
          (guideDrag ?? deck.guides!)[ax].map((at, i) => (
            <span
              key={`${ax}${i}`}
              className={`pq-guide ${ax}`}
              style={ax === 'v' ? { left: `${at}%` } : { top: `${at}%` }}
              title="Guide: drag to move, Ctrl + drag to add another"
              onDoubleClick={(e) => {
                const under = objUnder(e);
                if (under) (e.stopPropagation(), under.dispatchEvent(new MouseEvent('dblclick', e.nativeEvent)));
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                // An object under the guide wins, as in PowerPoint.
                const under = objUnder(e);
                if (under) return void under.dispatchEvent(new PointerEvent('pointerdown', e.nativeEvent));
                const r = stageRef.current!.getBoundingClientRect();
                const g = deckRef.current.guides!;
                const extra = e.ctrlKey;
                let now = { v: g.v, h: g.h };
                const mv = (ev: PointerEvent) => {
                  const p = Math.round((ax === 'v' ? (ev.clientX - r.left) / r.width : (ev.clientY - r.top) / r.height) * 1000) / 10;
                  now = { v: g.v, h: g.h, [ax]: extra ? [...g[ax], p] : g[ax].map((x, j) => (j === i ? p : x)) };
                  setGuideDrag(now);
                };
                const up = () => {
                  window.removeEventListener('pointermove', mv);
                  window.removeEventListener('pointerup', up);
                  setGuideDrag(null);
                  // Dragged off the slide: the guide is gone.
                  const ok = (l: number[]) => l.filter((x) => x >= 0 && x <= 100);
                  commit({ ...deckRef.current, guides: { on: true, v: ok(now.v), h: ok(now.h) } });
                  cmd('guide', extra ? 'add' : 'move');
                };
                window.addEventListener('pointermove', mv);
                window.addEventListener('pointerup', up);
              }}
            />
          )),
        )}
      {slideComments.map((c, i) => (
        <button
          key={c.id}
          type="button"
          className="pp-cmt-mark"
          style={{ top: 6 + i * 26 }}
          title={`Comment by ${c.author}`}
          aria-label={`Comment by ${c.author}`}
          onClick={() => {
            setPane('comments');
            setActiveCm(c.id);
          }}
        >
          <CommentRegular />
        </button>
      ))}
    </div>
  );

  const rows = master ? [] : secRows(deck);
  const shut = new Set(rows.filter((r) => r.closed).flatMap((r) => r.slides.map((s) => s.id)));
  const secHead = (s: Slide) => {
    const r = rows.find((x) => x.slides[0]?.id === s.id);
    return (
      r && (
        <button type="button" className="pq-sec" aria-expanded={!r.closed} title="Right-click for section commands" onClick={() => r.id && run('secClose', r.id)} onContextMenu={(e) => r.id && secMenu(e, r.id)}>
          <i aria-hidden>{r.closed ? '▸' : '▾'}</i> {r.name} <small>{r.closed ? r.slides.length : ''}</small>
        </button>
      )
    );
  };
  const thumbs = (
    <div className={`pp-thumbs ${master ? 'pq-sheets' : ''}`} ref={thumbsRef} tabIndex={0} aria-label={master ? 'Slide Master and layouts' : 'Slides'} role="listbox">
      {deck.slides.map((s, i) => (
        <Fragment key={s.id}>
        {rows.length > 0 && secHead(s)}
        {!shut.has(s.id) && <div
          role="option"
          aria-selected={s.id === cur?.id}
          aria-label={master ? (i ? `Layout: ${s.layout}` : 'Slide Master') : `Slide ${i + 1}${s.hidden ? ', hidden' : ''}`}
          title={master ? (i ? `${s.layout} Layout${layoutUsed(real, s.layout) ? ', used by slides' : ', not used'}` : 'Slide Master: every layout follows it') : undefined}
          className={`pp-thumb ${master && i ? 'pq-lay' : ''} ${s.id === cur?.id ? 'on' : ''} ${s.hidden ? 'hidden' : ''} ${dropAt === i ? 'drop-before' : ''} ${dropAt === i + 1 && i === deck.slides.length - 1 ? 'drop-after' : ''}`}
          onMouseDown={() => goSlide(s.id)}
          onContextMenu={(e) => slideMenu(e, i)}
          {...thumbDnD(i)}
        >
          <span className="pp-thumb-n">{master ? (i ? '' : 1) : i + 1}</span>
          <SlideView deck={deck} slide={s} width={master && i ? 126 : 150} />
          {master && i > 0 && <span className="pq-layn">{s.layout}</span>}
          {s.hidden && <EyeOffRegular className="pp-thumb-hid" aria-hidden />}
          {s.transition && <span className="pp-thumb-fx" title={`Transition: ${s.transition.effect}`} aria-hidden>★</span>}
          {deck.comments.some((c) => c.slide === s.id && c.text.trim() && !c.resolved) && <CommentRegular className="pp-thumb-cmt" aria-hidden />}
        </div>}
        </Fragment>
      ))}
    </div>
  );

  const dlg = (() => {
    if (!dialog) return null;
    const close = () => setDialog(null);
    switch (dialog.k) {
      case 'file':
        return <PptBackstage name={deck.name} cloud={deck.cloud} mb={deck.desktop ? fileSize(real) : undefined} onClose={close} run={run} />;
      case 'saveAs':
        return (
          <SaveAsDialog
            name={deck.name}
            cloud={deck.cloud}
            ext=".pptx"
            {...(deck.desktop ? { types: [['pptx', 'PowerPoint Presentation (*.pptx)'], ['potx', 'PowerPoint Template (*.potx)'], ['png', 'PNG Portable Network Graphics (*.png)']] as [string, string][], type: deck.type ?? 'pptx' } : {})}
            example="Line Performance – Nov 2026"
            onClose={close}
            onSave={(name, where, type) => {
              if (type === 'png') {
                cmd('png', name);
                return say('Practice only: PowerPoint asks “All Slides or Just This One?” and saves pictures.');
              }
              if (type) cmd('saveType', type);
              commit({ ...deckRef.current, name, cloud: where === 'onedrive', autosave: where === 'onedrive', ...(type ? { type: type as Deck['type'] } : {}) }, false);
              cmd('saveAs', `${where}|${name}`);
              say(where === 'onedrive' ? `Saved to OneDrive as “${name}”. AutoSave is on.` : `Saved as “${name}” on this PC. AutoSave stays off.`);
            }}
          />
        );
      case 'rename':
        return (
          <RenameDialog
            name={deck.name}
            onClose={close}
            onSave={(name) => {
              commit({ ...deckRef.current, name }, false);
              cmd('rename', name);
            }}
          />
        );
      case 'versions':
        return <VersionsDialog cloud={deck.cloud} onClose={close} />;
      case 'share':
        return <WShareDialog name={deck.name} app="PowerPoint" onClose={close} onShare={(to, perm, how) => cmd('share', `${to}|${perm}|${how}`)} />;
      case 'print':
        return <PptPrintDialog deck={deck} onClose={close} onPrint={(l, per, printer) => cmd('print', `${l}|${per}|${printer}`)} />;
      case 'pick':
        return (
          <PickDialog
            kind={dialog.kind}
            logo={deck.desktop}
            onClose={close}
            onInsert={(ids) => {
              if (dialog.into) editObjs([dialog.into], (o) => ({ ...o, kind: 'pic', pic: ids[0], alt: '' }));
              else if (dialog.kind === 'stock') {
                const w = 34;
                const h = (((w / 100) * W * 180) / 320 / SLIDE_H) * 100;
                addObjs([{ id: newId(), kind: 'pic', pic: ids[0], x: 50 - w / 2, y: 50 - h / 2, w, h, alt: '' }], 'picture');
              } else addObjs(ids.map((id, i) => ({ id: newId(), kind: 'icon', pic: id, x: 30 + i * 8, y: 40, w: 5, h: sq(5), fill: '#000000', alt: '' })), 'icon');
            }}
          />
        );
      case 'alt': {
        const o = cur?.objs.find((x) => x.id === dialog.id);
        if (!o) return null;
        return <AltDialog o={o} onClose={close} onSave={(alt, decorative) => (editObjs([o.id], (x) => ({ ...x, alt, decorative: decorative || undefined })), cmd('alt', decorative ? 'decorative' : alt))} />;
      }
      case 'plus':
        return <PlusDialog key={`${dialog.name}${dialog.arg ?? ''}`} name={dialog.name} arg={dialog.arg} api={api} onClose={close} onShow={(id) => startPlus({ from: 'beginning', custom: id })} />;
      case 'coach':
        return <CoachReport slides={dialog.slides} secs={dialog.secs} onClose={close} />;
      default:
        return null;
    }
  })();

  const readIdx = curIdx;
  const center =
    view === 'sorter' ? (
      <div className="pp-sorter" tabIndex={0} role="listbox" aria-label="Slide Sorter">
        {deck.slides.map((s, i) => (
          <div
            key={s.id}
            role="option"
            aria-selected={s.id === cur?.id}
            className={`pp-sort ${s.id === cur?.id ? 'on' : ''} ${s.hidden ? 'hidden' : ''} ${dropAt === i ? 'drop-before' : ''}`}
            onMouseDown={() => goSlide(s.id)}
            onDoubleClick={() => run('view', 'normal')}
            onContextMenu={(e) => slideMenu(e, i)}
            {...thumbDnD(i)}
          >
            <SlideView deck={deck} slide={s} width={210} />
            <span className="pp-sort-n">
              {i + 1}
              {s.hidden && <EyeOffRegular aria-label="Hidden" />}
            </span>
          </div>
        ))}
      </div>
    ) : view === 'reading' ? (
      <div
        className="pp-reading"
        ref={canvasRef}
        tabIndex={0}
        autoFocus
        onKeyDown={(e) => {
          if (e.key === 'Escape') run('view', 'normal');
          else if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) cur && goSlide(deck.slides[Math.min(deck.slides.length - 1, readIdx + 1)].id);
          else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) cur && goSlide(deck.slides[Math.max(0, readIdx - 1)].id);
          else return;
          e.preventDefault();
        }}
      >
        <div className="pp-reading-slide" onClick={() => goSlide(deck.slides[Math.min(deck.slides.length - 1, readIdx + 1)].id)}>
          {cur && <SlideView deck={deck} slide={cur} width={stageW} />}
        </div>
        <div className="pp-reading-bar">
          <button type="button" aria-label="Previous slide" onClick={() => goSlide(deck.slides[Math.max(0, readIdx - 1)].id)}>
            ‹
          </button>
          <span>
            Slide {readIdx + 1} of {deck.slides.length}
          </span>
          <button type="button" aria-label="Next slide" onClick={() => goSlide(deck.slides[Math.min(deck.slides.length - 1, readIdx + 1)].id)}>
            ›
          </button>
          <button type="button" onClick={() => run('view', 'normal')}>
            Normal view (Esc)
          </button>
        </div>
      </div>
    ) : (
      <>
        {thumbs}
        <div className="pp-center">
          <div
            className="pp-canvas"
            ref={canvasRef}
            tabIndex={-1}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) stageDown(e);
            }}
          >
            {stage}
          </div>
          {notesOpen && notesBox}
        </div>
      </>
    );

  return (
    <div className={`wd pp ${painter ? 'painting' : ''}`} onKeyDown={onKey}>
      {ribbonHost ? createPortal(ribbon, ribbonHost) : ribbon}
      <div className="wd-main pp-main">
        {center}
        {pane === 'comments' && (
          <CommentsPane
            comments={orderedComments}
            active={activeCm}
            setActive={(id) => {
              setActiveCm(id);
              const c = deck.comments.find((x) => x.id === id);
              if (c && c.slide !== cur?.id) goSlide(c.slide);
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
            onDelete={(id) => {
              commit({ ...deckRef.current, comments: deckRef.current.comments.filter((c) => c.id !== id) });
              cmd('deleteComment', id);
            }}
            onClose={() => setPane(null)}
          />
        )}
        {pane === 'spelling' && (
          <EditorPane
            issues={spell}
            onFix={(w, f) => {
              commit(replaceWord(deckRef.current, w, f));
              cmd('spellFix', `${w}>${f}`);
            }}
            onIgnore={(w) => setIgnored(new Set([...ignored, w.toLowerCase()]))}
            onGo={(w) => {
              const s = deck.slides.find((x) => spellingIssues({ ...deck, slides: [x] }).some((i) => i.word === w));
              if (s) goSlide(s.id);
            }}
            onClose={() => setPane(null)}
          />
        )}
        {pane === 'access' && (
          <AccessPane
            issues={access.map((a) => `${a.text}${a.kind === 'warning' ? ' (warning)' : ''}`)}
            onClose={() => setPane(null)}
            onPick={(it) => {
              const a = access.find((x) => it.startsWith(x.text));
              if (!a) return;
              const s = deck.slides[a.slide];
              if (s) goSlide(s.id);
              if (a.obj) setTimeout(() => setSel([a.obj!]), 0);
              if (view !== 'normal') setView('normal');
            }}
          />
        )}
        {pane === 'designer' && cur && (
          <DesignerPane
            deck={deck}
            slide={cur}
            onPick={(id) => {
              editSlide((x) => applyDesign(x, id));
              cmd('design', id);
            }}
            onClose={() => setPane(null)}
          />
        )}
        {pane && PLUS_PANES.includes(pane) && cur && <PlusPane name={pane} api={api} run={run} onClose={() => setPane(null)} />}
        {pane === 'smart' && smartObj && (
          <SmartTextPane
            items={smartObj.smart!.items}
            onChange={(items) => {
              const s = curSlide();
              commitSoft(updSlide(deckRef.current, s.id, (x) => updObj(x, smartObj.id, (o) => ({ ...o, smart: { ...o.smart!, items } }))));
            }}
            onClose={() => setPane(null)}
          />
        )}
      </div>
      <div className="wd-status pp-status" aria-live="polite">
        <span>
          {master ? (curIdx ? 'Layout' : 'Slide Master') : `Slide ${curIdx + 1} of ${deck.slides.length}`}
        </span>
        {deck.label && <span>{deck.label}</span>}
        <span>English (United States)</span>
        <button type="button" className="wd-sb-btn" onClick={() => run('accessibility')} title="Check Accessibility">
          {errors.length ? 'Accessibility: Investigate' : 'Accessibility: Good to go'}
        </button>
        {msg && <span className="msg" title={msgIn(lang, msg)}>{msgIn(lang, msg)}</span>}
        <span className="pp-sb-right">
          <button type="button" className={`wd-sb-btn ${notesOpen ? 'on' : ''}`} aria-pressed={notesOpen} onClick={() => run('notes')} title="Notes">
            Notes
          </button>
          <button type="button" className={`wd-sb-btn ${view === 'normal' ? 'on' : ''}`} onClick={() => run('view', 'normal')} title="Normal" aria-label="Normal view">
            ▭
          </button>
          <button type="button" className={`wd-sb-btn ${view === 'sorter' ? 'on' : ''}`} onClick={() => run('view', 'sorter')} title="Slide Sorter" aria-label="Slide Sorter">
            ▦
          </button>
          <button type="button" className={`wd-sb-btn ${view === 'reading' ? 'on' : ''}`} onClick={() => run('view', 'reading')} title="Reading View" aria-label="Reading View">
            ▯
          </button>
          <button type="button" className="wd-sb-btn" onClick={() => run('show', 'current')} title="Slide Show (from the current slide)" aria-label="Slide Show">
            ▶
          </button>
        </span>
      </div>
      {menu && (
        <div className="rb-menu pp-menu" role="menu" style={{ position: 'fixed', left: menu.x, top: menu.y }}>
          {menu.items.map((it) => (
            <button key={it.label} type="button" role="menuitem" onMouseDown={(e) => e.preventDefault()} onClick={() => (setMenu(null), it.run())}>
              {it.bold ? <b>{it.label}</b> : it.label}
            </button>
          ))}
        </div>
      )}
      {dlg}
      {plusShow && (
        <ShowPlus
          key={plusShow.id}
          deck={deck}
          opts={plusShow}
          onAction={(action, detail) => onEvent({ type: 'show', action, detail, show: plusShow.id })}
          onEnd={({ timings }) => {
            const reh = plusShow.rehearse;
            setPlusShow(null);
            if (reh && Object.keys(timings).length) api.open('timings', JSON.stringify(timings));
          }}
        />
      )}
      {recFrom !== null && (
        <RecordView
          deck={deck}
          start={recFrom}
          onEnd={(recs) => {
            setRecFrom(null);
            const n = Object.keys(recs).length;
            if (!n) return;
            commit({ ...deckRef.current, slides: deckRef.current.slides.map((x) => (recs[x.id] ? { ...x, rec: { ...recs[x.id], at: Date.now() }, timing: recs[x.id].secs } : x)) });
            cmd('record', String(n));
          }}
        />
      )}
      {show && (
        <SlideShow
          key={show.id}
          deck={deck}
          start={show.start}
          coach={show.coach}
          onAction={(a: ShowAction, detail?: string) => onEvent({ type: 'show', action: a, detail, show: show.id })}
          onEnd={({ visited, secs }) => {
            setShow(null);
            if (show.coach) {
              cmd('coach', String(visited));
              setDialog({ k: 'coach', slides: visited, secs });
            }
          }}
        />
      )}
    </div>
  );
}

function AltDialog({ o, onClose, onSave }: { o: Obj; onClose: () => void; onSave: (alt: string, decorative: boolean) => void }) {
  const [alt, setAlt] = useState(o.alt ?? '');
  const [dec, setDec] = useState(!!o.decorative);
  return (
    <Modal
      title="Alt Text"
      onClose={onClose}
      okLabel="Save"
      onSubmit={() => {
        onSave(dec ? '' : alt.trim(), dec);
        onClose();
      }}
    >
      <p className="dlg-text">How would you describe this {o.kind === 'icon' ? 'icon' : o.kind === 'pic' ? 'picture' : o.kind === 'chart' ? 'chart' : 'object'} to someone who can’t see it? One or two sentences.</p>
      <textarea className="wd-alt" aria-label="Alt text" rows={3} value={alt} disabled={dec} onChange={(e) => setAlt(e.target.value)} placeholder={o.kind === 'pic' ? `e.g. ${STOCK[o.pic ?? '']?.label ?? 'A photo'}` : 'e.g. Trophy icon for the best line'} autoFocus />
      <label className="pp-check">
        <input type="checkbox" checked={dec} onChange={(e) => setDec(e.target.checked)} /> Mark as decorative <small>(adds nothing to the message: screen readers skip it)</small>
      </label>
    </Modal>
  );
}

export { variantOf };
