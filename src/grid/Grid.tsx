import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type React from 'react';
import Ribbon, { type RibbonActions } from './Ribbon';
import { addr, cellsIn, colName, key, norm, parseRange, rangeAddr, selRange } from '../engine/addr';
import { autoFill, copyCell } from '../engine/autofill';
import { cfLooks, describeRule } from '../engine/cf';
import {
  applyFilter,
  columnValues,
  fieldItems,
  findCells,
  goToSpecial,
  hasHeaderRow,
  readSource,
  refreshPivot,
  removeDuplicates,
  replaceAll,
  sortRange,
  type SortKey,
} from '../engine/data';
import { flashFill } from '../engine/flashfill';
import { runScript, scriptCode } from '../engine/scripts';
import { cellText, defaultDec, isTextNumber, parseInput, rawText } from '../engine/format';
import { SheetCalc, formulaProblem, normalizeFormula, shiftFormula, textToNumber, tokenize } from '../engine/formula';
import { ROW_H, colW, ctrlJump, currentRegion, filled, hasContent, replaceSheet, usedRange, withCells, makeSheet } from '../engine/sheet';
import {
  isError,
  type Cell,
  type CellStyle,
  type ChartDef,
  type ChartKind,
  type NumFmt,
  type PivotDef,
  type Pt,
  type Rng,
  type ScriptStep,
  type Selection,
  type Sheet,
  type TableDef,
  type ValidationDef,
  type Workbook,
} from '../engine/types';
import { ChartBox, chartData } from './ChartView';
import {
  Alert,
  CfDialog,
  CfFormulaDialog,
  CreateNamesDialog,
  DupsDialog,
  FilterMenu,
  FindDialog,
  FormatCellsDialog,
  GoToDialog,
  GoToSpecialDialog,
  Modal,
  NameManagerDialog,
  PasteSpecialDialog,
  PivotDialog,
  PrintTitlesDialog,
  ProtectDialog,
  ScriptDialog,
  ShareDialog,
  SortDialog,
  TableDialog,
  Top10Dialog,
  ValidationDialog,
  type DialogState,
} from './Dialogs';
import type { EditVia, GridEvent } from './events';
import { FN_HELP, fnAtCaret } from './fnhelp';
import PivotPane from './PivotPane';
import PrintPreview, { paginate } from './PrintPreview';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';

const HDR_W = 46;
const HDR_H = 24;

interface Props {
  wb: Workbook;
  onChange: (wb: Workbook, undoable: boolean) => void;
  onEvent: (e: GridEvent) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  /** Element above the page panels where the ribbon is drawn full width, like Excel */
  ribbonHost?: HTMLElement | null;
  title?: string;
}

interface Editing {
  text: string;
  mode: 'enter' | 'edit';
  where: 'cell' | 'bar';
}

interface Clip {
  sheet: number;
  range: Rng;
  cut: boolean;
  cells: (Cell | undefined)[][];
  /** Calculated values, for Paste Values */
  vals: (Cell | null)[][];
}

type Change = [number, number, Cell | null];

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

const TABLE_HEAD_BG = '#1f7a4c';
const TABLE_BAND_BG = '#e3f1e8';

const CELL_STYLES: Record<string, CellStyle | null> = {
  good: { bg: '#C6EFCE', fc: '#006100' },
  bad: { bg: '#FFC7CE', fc: '#9C0006' },
  neutral: { bg: '#FFEB9C', fc: '#9C5700' },
  input: { fill: 'input' },
  note: { fill: 'note' },
  header: { fill: 'header', bold: true },
  total: { fill: 'total', bold: true },
  normal: null,
};

function comboName(e: React.KeyboardEvent): string {
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  parts.push(e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key);
  return parts.join('+');
}

const fmtStat = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const inRng = (g: Rng, r: number, c: number) => r >= g.r1 && r <= g.r2 && c >= g.c1 && c <= g.c2;
const overlaps = (a: Rng, b: Rng) => a.r1 <= b.r2 && b.r1 <= a.r2 && a.c1 <= b.c2 && b.c1 <= a.c2;
const uid = () => Math.random().toString(36).slice(2, 9);

/** F4: cycle the reference under the caret A1 → $A$1 → A$1 → $A1 → A1. */
function toggleAbsolute(text: string, caret: number): { text: string; caret: number } | null {
  if (!text.startsWith('=')) return null;
  let toks;
  try {
    toks = tokenize(text.slice(1));
  } catch {
    return null;
  }
  const pos = caret - 1;
  const i = toks.findIndex((t) => t.t === 'ref' && pos >= t.s && pos <= t.e);
  if (i < 0) return null;
  // Toggle both ends of a range like B2:B6 together.
  const idx = [i];
  if (toks[i + 1]?.v === ':' && toks[i + 2]?.t === 'ref') idx.push(i + 2);
  if (toks[i - 1]?.v === ':' && toks[i - 2]?.t === 'ref') idx.unshift(i - 2);
  let out = text.slice(1);
  let shift = 0;
  let newCaret = caret;
  for (const j of idx) {
    const t = toks[j];
    const [ac, ar] = !t.ac && !t.ar ? [true, true] : t.ac && t.ar ? [false, true] : !t.ac && t.ar ? [true, false] : [false, false];
    const ref = `${ac ? '$' : ''}${colName(t.c!)}${ar ? '$' : ''}${t.r! + 1}`;
    const s = t.s + shift;
    const e = t.e + shift;
    out = out.slice(0, s) + ref + out.slice(e);
    shift += ref.length - (t.e - t.s);
    newCaret = s + ref.length + 1;
  }
  return { text: `=${out}`, caret: newCaret };
}

export default function Grid({ wb, onChange, onEvent, onUndo, onRedo, canUndo, canRedo, ribbonHost, title = 'Practice workbook' }: Props) {
  const lang = useLang();
  const sheetIdx = wb.active;
  const sheet = wb.sheets[sheetIdx];
  const sel = sheet.sel;
  const range = selRange(sel);
  const ranges = [range, ...(sel.more ?? [])];
  const hidden = sheet.hiddenRows ?? {};
  const frozen = sheet.frozenRows ?? 0;

  const [editing, setEditing] = useState<Editing | null>(null);
  const [clip, setClip] = useState<Clip | null>(null);
  const [fillTo, setFillTo] = useState<Pt | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [nameText, setNameText] = useState<string | null>(null);
  const [warnOpen, setWarnOpen] = useState(false);
  const gridlines = !sheet.noGrid;
  /** Steps captured while Automate › Record Actions is on */
  const [recording, setRecording] = useState(false);
  const recRef = useRef<ScriptStep[] | null>(null);
  const record = (st: ScriptStep) => recRef.current?.push(st);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [chartSel, setChartSel] = useState<string | null>(null);
  const [filterMenu, setFilterMenu] = useState<{ col: number; x: number; y: number } | null>(null);
  const [commentEdit, setCommentEdit] = useState<string | null>(null);
  const [painter, setPainter] = useState<Pick<Cell, 's' | 'fmt' | 'dec'> | null>(null);
  const [paneHidden, setPaneHidden] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const [caret, setCaret] = useState(0);
  const [pointRng, setPointRng] = useState<Rng | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const cellsRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLInputElement>(null);
  const barRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  // Invisible text field that holds keyboard focus for the grid, so IME and on-screen
  // keyboards (which send text, not key presses) can still start typing in a cell.
  const sinkRef = useRef<HTMLTextAreaElement>(null);
  const tabStartCol = useRef<number | null>(null);
  const lastCopied = useRef<string | null>(null);
  const pasteHandled = useRef(false);
  /** Reference inserted by clicking a cell while typing a formula (Excel's "Point" mode) */
  const pointing = useRef<{ s: number; e: number; anchor: Pt } | null>(null);
  const painterRef = useRef(painter);
  painterRef.current = painter;

  // Latest workbook for window-level mouse handlers that outlive a render.
  const latest = useRef(wb);
  latest.current = wb;

  const calc = useMemo(() => new SheetCalc(sheet, wb), [wb.sheets, wb.names]); // eslint-disable-line react-hooks/exhaustive-deps
  const looks = useMemo(() => cfLooks(sheet, calc), [calc, sheet.cf]); // eslint-disable-line react-hooks/exhaustive-deps

  const colX = useMemo(() => {
    const xs = [0];
    for (let c = 0; c < sheet.cols; c++) xs.push(xs[c] + colW(sheet, c));
    return xs;
  }, [sheet.colW, sheet.cols]); // eslint-disable-line react-hooks/exhaustive-deps
  const rowY = useMemo(() => {
    const ys = [0];
    for (let r = 0; r < sheet.rows; r++) ys.push(ys[r] + (hidden[r] ? 0 : ROW_H));
    return ys;
  }, [sheet.hiddenRows, sheet.rows]); // eslint-disable-line react-hooks/exhaustive-deps
  const totalW = colX[sheet.cols];
  const totalH = rowY[sheet.rows];
  const frozenH = rowY[frozen];

  const focusGrid = () => sinkRef.current?.focus({ preventScroll: true });

  /* ------------------------------------------------------------ state helpers */

  const cur = () => latest.current.sheets[latest.current.active];

  function commitWb(nextWb: Workbook, undoable: boolean) {
    latest.current = nextWb;
    onChange(nextWb, undoable);
  }

  function commitSheet(next: Sheet, undoable: boolean) {
    commitWb(replaceSheet(latest.current, latest.current.active, next), undoable);
  }

  const cmdEvent = (name: string, detail?: string) => onEvent({ type: 'cmd', sheet: cur().name, name, detail });

  function setSel(s: Selection, combo?: string) {
    const sh = cur();
    if (
      sh.sel.active.r === s.active.r &&
      sh.sel.active.c === s.active.c &&
      sh.sel.focus.r === s.focus.r &&
      sh.sel.focus.c === s.focus.c &&
      !s.more?.length &&
      !sh.sel.more?.length
    ) {
      if (combo) onEvent({ type: 'nav', combo, sheet: sh.name, to: s.focus, sel: selRange(s) });
      return;
    }
    commitSheet({ ...sh, sel: s }, false);
    setDropOpen(false);
    if (combo) onEvent({ type: 'nav', combo, sheet: sh.name, to: s.focus, sel: selRange(s) });
  }

  const alert = (title: string, text: string) => setDialog({ kind: 'alert', title, text });

  /** Protected sheet: refuse changes to locked cells, like Excel's warning box. */
  function blocked(rngs: Rng[]): boolean {
    const sh = cur();
    if (!sh.protected) return false;
    for (const g of rngs)
      for (const p of cellsIn(g))
        if (sh.cells[key(p.r, p.c)]?.locked !== false) {
          alert(
            'Microsoft Excel',
            "The cell or chart you're trying to change is on a protected sheet. To make a change, unprotect the sheet (Review › Unprotect Sheet).",
          );
          return true;
        }
    return false;
  }

  function sheetLocked(): boolean {
    if (!cur().protected) return false;
    alert('Microsoft Excel', "You can't use this command on a protected sheet. To use it, unprotect the sheet first (Review › Unprotect Sheet).");
    return true;
  }

  function applyCells(changes: Change[], via: EditVia, rng: Rng, nextSel?: Selection, sheetPatch?: (s: Sheet) => Sheet) {
    const sh = cur();
    if (sh.protected && blocked(changes.map(([r, c]) => ({ r1: r, c1: c, r2: r, c2: c })))) return false;
    let next = withCells(sh, changes);
    if (nextSel) next = { ...next, sel: nextSel };
    if (sheetPatch) next = sheetPatch(next);
    if (next.filter && Object.keys(next.filter.criteria).length) next = applyFilter(next);
    commitSheet(next, true);
    onEvent({ type: 'edit', sheet: sh.name, range: rng, via });
    return true;
  }

  function switchSheet(i: number, via: 'key' | 'click') {
    if (i < 0 || i >= wb.sheets.length) return;
    if (editing) commit('none');
    commitWb({ ...latest.current, active: i }, false);
    onEvent({ type: 'sheet', sheet: wb.sheets[i].name, via });
    setWarnOpen(false);
    setChartSel(null);
    setFilterMenu(null);
  }

  const clampPt = (p: Pt): Pt => ({
    r: Math.max(0, Math.min(sheet.rows - 1, p.r)),
    c: Math.max(0, Math.min(sheet.cols - 1, p.c)),
  });

  /** Next visible row in a direction (filtered rows are skipped). */
  function visRow(r: number, dir: number): number {
    let x = Math.max(0, Math.min(sheet.rows - 1, r));
    while (hidden[x] && x + dir >= 0 && x + dir < sheet.rows) x += dir;
    return x;
  }

  const tables = sheet.tables ?? [];
  const tableAt = (r: number, c: number, withTotal = true): TableDef | undefined =>
    tables.find((t) => r >= t.range.r1 && r <= t.range.r2 + (withTotal && t.totalRow ? 1 : 0) && c >= t.range.c1 && c <= t.range.c2);
  const pivotAt = (r: number, c: number): PivotDef | undefined =>
    (sheet.pivots ?? []).find((p) => (p.out && inRng(p.out, r, c)) || (p.at.r === r && p.at.c === c));
  const validationAt = (r: number, c: number) => (sheet.validations ?? []).find((v) => inRng(v.range, r, c));
  /** The choices of a drop-down: typed, or read from cells such as $G$2# */
  const dvList = (dv: ValidationDef): string[] =>
    dv.source
      ? calc
          .evalList(dv.source)
          .filter((v) => v !== null && v !== '' && !isError(v))
          .map((v) => cellText(v, undefined))
      : dv.list;

  /** The block a data command works on: the table, or the region around the active cell. */
  function dataRegion(): { g: Rng; header: boolean } {
    const sh = cur();
    const a = sh.sel.active;
    const t = tableAt(a.r, a.c, false);
    if (t) return { g: t.range, header: true };
    const g0 = selRange(sh.sel);
    const multi = g0.r1 !== g0.r2 || g0.c1 !== g0.c2;
    const g = multi && g0.c2 > g0.c1 ? g0 : currentRegion(sh, a);
    return { g, header: hasHeaderRow(sh, g) };
  }

  /* ------------------------------------------------------------------ editing */

  function startEdit(text: string, mode: Editing['mode'], where: Editing['where'] = 'cell') {
    const a = cur().sel.active;
    if (blocked([{ r1: a.r, c1: a.c, r2: a.r, c2: a.c }])) return;
    setEditing({ text, mode, where });
    setCaret(text.length);
    pointing.current = null;
    setPointRng(null);
    setWarnOpen(false);
    setDropOpen(false);
    setMsg(null);
  }

  function commit(move: 'down' | 'up' | 'right' | 'left' | 'none', all = false): boolean {
    if (!editing) return true;
    const text = editing.text;
    if (text.startsWith('=') && text.length > 1) {
      const problem = formulaProblem(text.slice(1));
      if (problem) {
        setMsg(`There's a problem with this formula: ${problem}. Press Esc to cancel.`);
        return false;
      }
    }
    const sh = cur();
    const a = sh.sel.active;
    // Data validation: only values from the list are allowed.
    const dv = validationAt(a.r, a.c);
    const dvl = dv ? dvList(dv) : [];
    if (dv && text.trim() && !dvl.some((x) => x.toLowerCase() === text.trim().toLowerCase())) {
      alert('Microsoft Excel', `This value doesn't match the data validation restrictions defined for this cell. Choose one of: ${dvl.join(', ')}.`);
      return false;
    }
    const targets = all ? ranges.flatMap((g) => [...cellsIn(g)]) : [a];
    const changes: Change[] = targets.map((p) => {
      const parsed = parseInput(dv ? dvl.find((x) => x.toLowerCase() === text.trim().toLowerCase()) ?? text : text, sh.cells[key(p.r, p.c)]);
      if (parsed?.f !== undefined && (p.r !== a.r || p.c !== a.c)) parsed.f = shiftFormula(parsed.f, p.r - a.r, p.c - a.c);
      if (parsed && sh.cells[key(p.r, p.c)]?.locked === false) parsed.locked = false;
      if (parsed && sh.cells[key(p.r, p.c)]?.dec !== undefined) parsed.dec = sh.cells[key(p.r, p.c)]!.dec;
      return [p.r, p.c, parsed];
    });

    // Tables grow when you type next to them, and a formula fills its whole column.
    let patch: ((s: Sheet) => Sheet) | undefined;
    if (!all && text !== '') {
      const t = tables.find(
        (x) =>
          (a.r === x.range.r1 && a.c === x.range.c2 + 1) || (!x.totalRow && a.r === x.range.r2 + 1 && a.c >= x.range.c1 && a.c <= x.range.c2),
      );
      if (t) {
        const grown: TableDef = { ...t, range: a.c === t.range.c2 + 1 ? { ...t.range, c2: a.c } : { ...t.range, r2: a.r } };
        patch = (s) => ({
          ...s,
          tables: (s.tables ?? []).map((x) => (x.name === t.name ? grown : x)),
          filter: s.filter && s.filter.range.r1 === t.range.r1 && s.filter.range.c1 === t.range.c1 ? { ...s.filter, range: grown.range } : s.filter,
        });
        setMsg(`The table grew to include ${a.c === t.range.c2 + 1 ? 'the new column' : 'the new row'}.`);
      }
      const body = tableAt(a.r, a.c, false);
      const parsed = changes[0][2];
      if (body && a.r > body.range.r1 && parsed?.f !== undefined) {
        let empty = true;
        for (let r = body.range.r1 + 1; r <= body.range.r2; r++) if (r !== a.r && hasContent(sh.cells[key(r, a.c)])) empty = false;
        if (empty && body.range.r2 > body.range.r1 + 1) {
          for (let r = body.range.r1 + 1; r <= body.range.r2; r++)
            if (r !== a.r) changes.push([r, a.c, { ...(sh.cells[key(r, a.c)] ?? {}), f: shiftFormula(parsed.f, r - a.r, 0) }]);
          setMsg('Calculated column: the table filled your formula down the whole column.');
        }
      }
    }
    setEditing(null);
    pointing.current = null;
    setPointRng(null);

    let nextSel: Selection | undefined;
    if (!all && move !== 'none') {
      let t: Pt = a;
      if (move === 'right') {
        if (tabStartCol.current === null) tabStartCol.current = a.c;
        t = { r: a.r, c: a.c + 1 };
      } else if (move === 'left') t = { r: a.r, c: a.c - 1 };
      else if (move === 'down') {
        t = { r: visRow(a.r + 1, 1), c: tabStartCol.current ?? a.c };
        tabStartCol.current = null;
      } else t = { r: visRow(a.r - 1, -1), c: a.c };
      t = clampPt(t);
      nextSel = { active: t, focus: t };
    } else if (all) nextSel = sh.sel;
    const ok = applyCells(changes, all ? 'ctrlEnter' : 'type', all ? range : norm(a, a), nextSel, patch);
    if (!ok) return true;
    if (!all) record({ kind: 'value', sheet: sh.name, r: a.r, c: a.c, text });
    if (clip && !clip.cut) setClip(null);
    focusGrid();
    return true;
  }

  function cancelEdit() {
    setEditing(null);
    setMsg(null);
    pointing.current = null;
    setPointRng(null);
    focusGrid();
  }

  useLayoutEffect(() => {
    if (editing?.where === 'cell' && editorRef.current && document.activeElement !== editorRef.current) {
      const el = editorRef.current;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editing]);

  const editorEl = () => (editing?.where === 'bar' ? barRef.current : editorRef.current);

  /** While typing a formula, a click on a cell inserts its address (or [@Column] inside a table). */
  function canPoint(): boolean {
    if (!editing || !editing.text.startsWith('=')) return false;
    const el = editorEl();
    const pos = el?.selectionStart ?? editing.text.length;
    if (pointing.current && pointing.current.e === pos) return true;
    const before = editing.text.slice(0, pos).trimEnd();
    return /[=(,+\-*/^&<>:]$/.test(before);
  }

  /** Clicking a PivotTable value while typing a formula writes GETPIVOTDATA, as Excel does. */
  function pivotRef(anchor: Pt, focus: Pt): string | null {
    if (anchor.r !== focus.r || anchor.c !== focus.c) return null;
    const p = pivotAt(anchor.r, anchor.c);
    if (!p?.out || p.cols.length || anchor.r <= p.at.r || anchor.c <= p.at.c) return null;
    const field = String(calc.value(p.at.r, anchor.c) ?? '');
    const item = String(calc.value(anchor.r, p.at.c) ?? '').trim();
    if (!field || !item) return null;
    const at = `$${colName(p.at.c)}$${p.at.r + 1}`;
    if (item.toLowerCase() === 'grand total') return `GETPIVOTDATA("${field}",${at})`;
    return `GETPIVOTDATA("${field}",${at},"${p.rows[0] ?? ''}","${item}")`;
  }

  function pointAt(anchor: Pt, focus: Pt) {
    if (!editing) return;
    const el = editorEl();
    const a = cur().sel.active;
    let ref: string;
    const t = tableAt(a.r, a.c, false);
    if (t && anchor.r === focus.r && anchor.c === focus.c && anchor.r === a.r && a.r > t.range.r1 && inRng(t.range, anchor.r, anchor.c) && anchor.r > t.range.r1) {
      ref = `[@${String(calc.value(t.range.r1, anchor.c) ?? '')}]`;
    } else ref = pivotRef(anchor, focus) ?? rangeAddr(norm(anchor, focus));
    const p = pointing.current;
    const pos = el?.selectionStart ?? editing.text.length;
    const s = p && p.e === pos ? p.s : pos;
    const e = p && p.e === pos ? p.e : pos;
    const text = editing.text.slice(0, s) + ref + editing.text.slice(e);
    pointing.current = { s, e: s + ref.length, anchor };
    setEditing({ ...editing, text, mode: 'enter' });
    setPointRng(norm(anchor, focus));
    requestAnimationFrame(() => {
      const el2 = editorEl();
      el2?.focus();
      el2?.setSelectionRange(s + ref.length, s + ref.length);
      setCaret(s + ref.length);
    });
  }

  /* --------------------------------------------------------------- clipboard */

  function copy(cut: boolean) {
    const g = range;
    const cells: (Cell | undefined)[][] = [];
    const vals: (Cell | null)[][] = [];
    const lines: string[] = [];
    for (let r = g.r1; r <= g.r2; r++) {
      if (hidden[r]) continue;
      const row: (Cell | undefined)[] = [];
      const vrow: (Cell | null)[] = [];
      const txt: string[] = [];
      for (let c = g.c1; c <= g.c2; c++) {
        const cell = sheet.cells[key(r, c)];
        const v = calc.value(r, c);
        row.push(cell);
        vrow.push(v === null || isError(v) ? (isError(v) ? { v: v.error } : null) : { v, ...(cell?.fmt ? { fmt: cell.fmt } : {}), ...(cell?.dec !== undefined ? { dec: cell.dec } : {}) });
        txt.push(cellText(v, cell));
      }
      cells.push(row);
      vals.push(vrow);
      lines.push(txt.join('\t'));
    }
    setClip({ sheet: sheetIdx, range: g, cut, cells, vals });
    const tsv = lines.join('\n');
    lastCopied.current = tsv;
    navigator.clipboard?.writeText(tsv).catch(() => {});
  }

  function pasteInternal(mode: 'all' | 'values' | 'formulas' | 'formats' = 'all') {
    if (!clip) {
      setMsg('Copy or cut some cells first (Ctrl + C), then paste.');
      return;
    }
    const a = sel.active;
    const h = clip.cells.length;
    const w = clip.cells[0].length;
    const changes: Change[] = [];
    const cutting = clip.cut && mode === 'all';
    if (cutting && clip.sheet === sheetIdx) for (const p of cellsIn(clip.range)) changes.push([p.r, p.c, null]);
    for (let i = 0; i < h; i++)
      for (let j = 0; j < w; j++) {
        const r = a.r + i;
        const c = a.c + j;
        if (r >= sheet.rows || c >= sheet.cols) continue;
        const src = clip.cells[i][j];
        const dr = r - (clip.range.r1 + i);
        const dc = c - (clip.range.c1 + j);
        const existing = sheet.cells[key(r, c)];
        let next: Cell | null;
        if (mode === 'values') next = clip.vals[i][j] ? { ...(existing?.s ? { s: existing.s } : {}), ...clip.vals[i][j]! } : existing?.s ? { s: existing.s } : null;
        else if (mode === 'formats') next = { ...(existing ?? {}), s: src?.s, fmt: src?.fmt, dec: src?.dec };
        else if (mode === 'formulas') {
          const cp = copyCell(src, dr, dc);
          next = cp ? { ...cp, s: existing?.s, fmt: existing?.fmt ?? cp.fmt } : null;
        } else next = cutting ? (src ? { ...src } : null) : copyCell(src, dr, dc);
        changes.push([r, c, next]);
      }
    const dest = norm(a, clampPt({ r: a.r + h - 1, c: a.c + w - 1 }));
    applyCells(changes, mode === 'values' ? 'pasteValues' : 'paste', dest, { active: a, focus: { r: dest.r2, c: dest.c2 } });
    if (cutting) setClip(null);
    if (mode === 'values') setMsg('Pasted values only: the results, without the formulas.');
  }

  function pasteText(text: string) {
    const rows = text.replace(/\r/g, '').replace(/\n$/, '').split('\n').map((l) => l.split('\t'));
    const a = sel.active;
    const changes: Change[] = [];
    rows.forEach((row, i) =>
      row.forEach((t, j) => {
        const r = a.r + i;
        const c = a.c + j;
        if (r < sheet.rows && c < sheet.cols) changes.push([r, c, parseInput(t, sheet.cells[key(r, c)])]);
      }),
    );
    const dest = norm(a, clampPt({ r: a.r + rows.length - 1, c: a.c + Math.max(...rows.map((r) => r.length)) - 1 }));
    applyCells(changes, 'paste', dest, { active: a, focus: { r: dest.r2, c: dest.c2 } });
  }

  function onPaste(e: React.ClipboardEvent) {
    if (editing) return;
    pasteHandled.current = true;
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    if (clip && (text === '' || text === lastCopied.current)) pasteInternal();
    else if (text) pasteText(text);
  }

  /* ------------------------------------------------------------- fill tools */

  function fillRange(target: Pt) {
    const g = range;
    const changes: Change[] = [];
    let ext: Rng | null = null;
    const down = target.r - g.r2;
    const up = g.r1 - target.r;
    const right = target.c - g.c2;
    const left = g.c1 - target.c;
    const vert = Math.max(down, up);
    const horiz = Math.max(right, left);
    if (vert <= 0 && horiz <= 0) return;
    if (vert >= horiz) {
      const n = vert;
      const dir = down > 0 ? 1 : -1;
      for (let c = g.c1; c <= g.c2; c++) {
        const src: (Cell | undefined)[] = [];
        for (let r = g.r1; r <= g.r2; r++) src.push(sheet.cells[key(r, c)]);
        if (dir < 0) src.reverse();
        autoFill(src, n, dir, 0).forEach((cell, i) => {
          const r = dir > 0 ? g.r2 + 1 + i : g.r1 - 1 - i;
          changes.push([r, c, cell]);
        });
      }
      ext = dir > 0 ? { ...g, r2: g.r2 + n } : { ...g, r1: g.r1 - n };
    } else {
      const n = horiz;
      const dir = right > 0 ? 1 : -1;
      for (let r = g.r1; r <= g.r2; r++) {
        const src: (Cell | undefined)[] = [];
        for (let c = g.c1; c <= g.c2; c++) src.push(sheet.cells[key(r, c)]);
        if (dir < 0) src.reverse();
        autoFill(src, n, 0, dir).forEach((cell, i) => {
          const c = dir > 0 ? g.c2 + 1 + i : g.c1 - 1 - i;
          changes.push([r, c, cell]);
        });
      }
      ext = dir > 0 ? { ...g, c2: g.c2 + n } : { ...g, c1: g.c1 - n };
    }
    applyCells(changes, 'autofill', ext, { active: { r: ext.r1, c: ext.c1 }, focus: { r: ext.r2, c: ext.c2 } });
  }

  function fillHandleDoubleClick() {
    const g = range;
    const side = [g.c1 - 1, g.c2 + 1].find((c) => c >= 0 && c < sheet.cols && filled(sheet, g.r2 + 1, c));
    if (side === undefined) {
      setMsg('Double-click fills down as far as the column next to it has data. Drag the handle instead.');
      return;
    }
    let end = g.r2;
    while (end + 1 < sheet.rows && filled(sheet, end + 1, side)) end++;
    fillRange({ r: end, c: g.c1 });
  }

  function fillCopy(dir: 'down' | 'right') {
    const g = range;
    const changes: Change[] = [];
    if (dir === 'down') {
      if (g.r1 === g.r2) return;
      for (let c = g.c1; c <= g.c2; c++)
        for (let r = g.r1 + 1; r <= g.r2; r++) changes.push([r, c, copyCell(sheet.cells[key(g.r1, c)], r - g.r1, 0)]);
    } else {
      if (g.c1 === g.c2) return;
      for (let r = g.r1; r <= g.r2; r++)
        for (let c = g.c1 + 1; c <= g.c2; c++) changes.push([r, c, copyCell(sheet.cells[key(r, g.c1)], 0, c - g.c1)]);
    }
    applyCells(changes, dir === 'down' ? 'fillDown' : 'fillRight', g);
  }

  function runFlashFill() {
    const a = sel.active;
    const region = currentRegion(sheet, a);
    const srcCols: number[] = [];
    for (let c = region.c1; c < a.c; c++) srcCols.push(c);
    if (!srcCols.length) for (let c = a.c + 1; c <= region.c2; c++) srcCols.push(c);
    if (!srcCols.length) {
      setMsg('Flash Fill needs data in the column next to this one.');
      return;
    }
    const rows: number[] = [];
    for (let r = region.r1; r <= region.r2; r++) {
      const head = sheet.cells[key(r, a.c)];
      if (r === region.r1 && (head?.s?.bold || head?.s?.fill === 'header')) continue;
      rows.push(r);
    }
    const sources = rows.map((r) =>
      srcCols
        .map((c) => cellText(calc.value(r, c), sheet.cells[key(r, c)]))
        .filter(Boolean)
        .join(' '),
    );
    const examples = rows.map((r) => {
      const v = calc.value(r, a.c);
      return v === null || v === '' ? null : cellText(v, sheet.cells[key(r, a.c)]);
    });
    if (examples.every((e) => e === null)) {
      setMsg('Type an example of the result you want in the first row, then press Ctrl + E.');
      return;
    }
    const res = flashFill(sources, examples);
    if (!res.ok) {
      setMsg("Flash Fill couldn't spot a pattern. Type one more example, then press Ctrl + E again.");
      return;
    }
    const changes: Change[] = [];
    rows.forEach((r, i) => {
      if (examples[i] === null && res.values[i] !== null) {
        const existing = sheet.cells[key(r, a.c)];
        changes.push([r, a.c, { ...(existing ?? {}), v: res.values[i]! }]);
      }
    });
    if (!changes.length) {
      setMsg('Nothing left to fill in this column.');
      return;
    }
    const rs = changes.map((x) => x[0]);
    const done: Rng = { r1: Math.min(...rs), c1: a.c, r2: Math.max(...rs), c2: a.c };
    if (applyCells(changes, 'flashfill', done)) setMsg(`Flash Fill filled ${changes.length} cells. Check them — it guesses from your examples.`);
  }

  function clearContents() {
    const changes: Change[] = [];
    for (const g of ranges)
      for (const p of cellsIn(g)) {
        const cell = sheet.cells[key(p.r, p.c)];
        if (!cell || !hasContent(cell)) continue;
        const { v: _v, f: _f, ...rest } = cell;
        void _v;
        void _f;
        changes.push([p.r, p.c, Object.keys(rest).length ? rest : null]);
      }
    if (changes.length) applyCells(changes, 'clear', range);
  }

  /** Change every selected cell (all ranges of a multi-selection). */
  function eachCell(fn: (cell: Cell, r: number, c: number) => Cell | null, via: EditVia = 'format') {
    const changes: Change[] = [];
    for (const g of ranges)
      for (const p of cellsIn(g)) {
        const cell = sheet.cells[key(p.r, p.c)] ?? {};
        const next = fn({ ...cell }, p.r, p.c);
        changes.push([p.r, p.c, next && Object.keys(next).length ? next : null]);
      }
    applyCells(changes, via, range);
    focusGrid();
  }

  function setFormat(fmt: NumFmt, dec?: number) {
    record({ kind: 'format', sheet: cur().name, range: selRange(cur().sel), fmt, ...(dec !== undefined ? { dec } : {}) });
    eachCell((cell) => {
      const next: Cell = { ...cell, fmt };
      if (dec === undefined) delete next.dec;
      else next.dec = dec;
      if (fmt === 'general') delete next.fmt;
      return next;
    });
  }

  function changeDecimals(d: number) {
    eachCell((cell, r, c) => {
      const v = calc.value(r, c);
      if (typeof v !== 'number') return cell;
      const fmt = cell.fmt ?? 'general';
      const now = cell.dec ?? defaultDec(fmt, v);
      return { ...cell, fmt: fmt === 'general' ? 'number' : fmt, dec: Math.max(0, Math.min(9, now + d)) };
    });
  }

  /** Apply a style change to every selected cell. */
  function styleRange(fn: (s: CellStyle) => CellStyle) {
    eachCell((cell) => ({ ...cell, s: fn({ ...cell.s }) }));
  }

  const activeCell0 = sheet.cells[key(sel.active.r, sel.active.c)];
  const activeStyle = activeCell0?.s;

  const toggle = (k: 'bold' | 'italic' | 'underline') => {
    const on = !activeStyle?.[k];
    styleRange((st) => ({ ...st, [k]: on }));
  };

  function clearRange(mode: 'all' | 'formats') {
    const changes: Change[] = [];
    for (const g of ranges)
      for (const p of cellsIn(g)) {
        const cell = sheet.cells[key(p.r, p.c)];
        if (!cell) continue;
        if (mode === 'all') changes.push([p.r, p.c, null]);
        else {
          const next: Cell = { ...cell };
          delete next.s;
          delete next.fmt;
          delete next.dec;
          changes.push([p.r, p.c, hasContent(next) ? next : null]);
        }
      }
    if (changes.length) applyCells(changes, 'clear', range);
    focusGrid();
  }

  /** AutoSum (and Average / Count / Max / Min): a formula over the numbers above or to the left. */
  function autoSum(fn = 'SUM') {
    const isNum = (r: number, c: number) => typeof calc.value(r, c) === 'number';
    const g = range;
    if (g.r2 > g.r1 && g.c1 === g.c2) {
      const r = g.r2 + 1;
      if (r < sheet.rows && !filled(sheet, r, g.c1)) {
        const f = `${fn}(${rangeAddr({ ...g })})`;
        applyCells([[r, g.c1, { ...(sheet.cells[key(r, g.c1)] ?? {}), f }]], 'type', { r1: r, c1: g.c1, r2: r, c2: g.c1 }, {
          active: { r, c: g.c1 },
          focus: { r, c: g.c1 },
        });
        focusGrid();
        return;
      }
    }
    const a0 = sel.active;
    let r1 = a0.r - 1;
    while (r1 - 1 >= 0 && isNum(r1 - 1, a0.c)) r1--;
    if (r1 >= 0 && isNum(a0.r - 1, a0.c)) {
      startEdit(`=${fn}(${rangeAddr({ r1, c1: a0.c, r2: a0.r - 1, c2: a0.c })})`, 'edit');
      return;
    }
    let c1 = a0.c - 1;
    if (c1 >= 0 && isNum(a0.r, c1)) {
      while (c1 - 1 >= 0 && isNum(a0.r, c1 - 1)) c1--;
      startEdit(`=${fn}(${rangeAddr({ r1: a0.r, c1, r2: a0.r, c2: a0.c - 1 })})`, 'edit');
      return;
    }
    startEdit(`=${fn}()`, 'edit');
  }

  const textNumCells = [...cellsIn(range)].filter((p) => {
    const cell = sheet.cells[key(p.r, p.c)];
    return isTextNumber(cell) && !cell!.ign;
  });

  function convertToNumber() {
    const changes: Change[] = textNumCells.map((p) => {
      const cell = sheet.cells[key(p.r, p.c)]!;
      const next: Cell = { ...cell, v: textToNumber(cell.v as string)! };
      if (next.fmt === 'text') delete next.fmt;
      return [p.r, p.c, next];
    });
    applyCells(changes, 'convert', range);
    setWarnOpen(false);
    focusGrid();
  }

  function ignoreError() {
    const changes: Change[] = textNumCells.map((p) => [p.r, p.c, { ...sheet.cells[key(p.r, p.c)], ign: true }]);
    applyCells(changes, 'ignore', range);
    setWarnOpen(false);
    focusGrid();
  }

  /* -------------------------------------------------------------- data tools */

  function doSort(keys: SortKey[], g: Rng, header: boolean) {
    if (sheetLocked()) return;
    let next = sortRange(cur(), g, keys, header);
    if (next.filter) next = applyFilter(next);
    commitSheet(next, true);
    onEvent({ type: 'edit', sheet: next.name, range: g, via: 'sort' });
    cmdEvent('sort', keys.map((k) => `${k.col}:${k.desc ? 'desc' : 'asc'}`).join(','));
    if (keys.length === 1) record({ kind: 'sort', sheet: next.name, range: g, col: keys[0].col, desc: keys[0].desc, header });
    focusGrid();
  }

  function quickSort(desc: boolean) {
    const { g, header } = dataRegion();
    if (g.r1 === g.r2 && g.c1 === g.c2 && !filled(sheet, g.r1, g.c1)) {
      setMsg('Click a cell inside your data first, then sort.');
      return;
    }
    const sg = selRange(sheet.sel);
    if (sg.r2 > sg.r1 && sg.c1 === sg.c2 && (g.c1 < sg.c1 || g.c2 > sg.c2))
      setMsg('Excel expanded the selection to the whole table, so each row stays together.');
    doSort([{ col: sel.active.c, desc }], g, header);
  }

  function setFilterOn(on: boolean) {
    const sh = cur();
    if (!on) {
      commitSheet(applyFilter({ ...sh, filter: undefined }), true);
      cmdEvent('filter', 'off');
      return;
    }
    const { g } = dataRegion();
    if (g.r1 === g.r2) {
      setMsg('Click a cell inside your data first, then turn on Filter.');
      return;
    }
    commitSheet({ ...sh, filter: { range: g, criteria: {} } }, true);
    cmdEvent('filter', 'on');
  }

  function setCriteria(col: number, crit: { values?: string[]; top?: number } | null) {
    const sh = cur();
    if (!sh.filter) return;
    const criteria = { ...sh.filter.criteria };
    if (crit) criteria[col] = crit;
    else delete criteria[col];
    const next = applyFilter({ ...sh, filter: { ...sh.filter, criteria } });
    commitSheet(next, true);
    cmdEvent('filterApply', crit ? `${col}:${crit.top ? `top${crit.top}` : (crit.values ?? []).join('|')}` : `${col}:clear`);
    const total = sh.filter.range.r2 - sh.filter.range.r1;
    const shown = total - Object.keys(next.hiddenRows ?? {}).length;
    setMsg(`${shown} of ${total} records found`);
    focusGrid();
  }

  function createTable(rs: string, headers: boolean) {
    const g = parseRange(rs.replace(/\$/g, ''));
    if (!g) return alert('Create Table', "That range isn't valid. Try something like A1:F6.");
    if (!headers) return alert('Create Table', 'Type a heading in the first row of each column first: this practice needs a header row.');
    if (tables.some((t) => overlaps(t.range, g))) return alert('Microsoft Excel', "A table can't overlap another table.");
    let n = 1;
    while (tables.some((t) => t.name === `Table${n}`)) n++;
    const t: TableDef = { name: `Table${n}`, range: g, totalRow: false, banded: true };
    const sh = cur();
    commitSheet({ ...sh, tables: [...tables, t], filter: { range: g, criteria: {} }, hiddenRows: undefined }, true);
    cmdEvent('table', `${t.name}:${rangeAddr(g)}`);
    setDialog(null);
    setMsg(`Created ${t.name}. Click inside it to see the Table Design tab.`);
    focusGrid();
  }

  function patchTable(name: string, fn: (t: TableDef) => TableDef, extra?: (s: Sheet, t: TableDef) => Sheet) {
    const sh = cur();
    const t0 = (sh.tables ?? []).find((t) => t.name === name);
    if (!t0) return;
    const t1 = fn(t0);
    let next: Sheet = { ...sh, tables: (sh.tables ?? []).map((t) => (t.name === name ? t1 : t)) };
    if (extra) next = extra(next, t1);
    commitSheet(next, true);
  }

  function toggleTotalRow(t: TableDef) {
    const r = t.range.r2 + 1;
    if (!t.totalRow) {
      for (let c = t.range.c1; c <= t.range.c2; c++)
        if (hasContent(sheet.cells[key(r, c)])) return alert('Microsoft Excel', 'The row under the table must be empty to add a Total Row.');
      const lastC = t.range.c2;
      const head = String(calc.value(t.range.r1, lastC) ?? '');
      const numeric = typeof calc.value(t.range.r1 + 1, lastC) === 'number';
      const src = sheet.cells[key(t.range.r2, lastC)];
      patchTable(t.name, (x) => ({ ...x, totalRow: true }), (s) =>
        withCells(s, [
          [r, t.range.c1, { v: 'Total' }],
          [r, lastC, { f: `SUBTOTAL(${numeric ? 109 : 103},[${head}])`, ...(src?.fmt && numeric ? { fmt: src.fmt, dec: src.dec } : {}) }],
        ]),
      );
      cmdEvent('totalRow', 'on');
    } else {
      patchTable(t.name, (x) => ({ ...x, totalRow: false }), (s) => {
        const ch: Change[] = [];
        for (let c = t.range.c1; c <= t.range.c2; c++) ch.push([r, c, null]);
        return withCells(s, ch);
      });
      cmdEvent('totalRow', 'off');
    }
    focusGrid();
  }

  function setTotalFn(t: TableDef, c: number, code: number | null) {
    const r = t.range.r2 + 1;
    const head = String(calc.value(t.range.r1, c) ?? '');
    const src = sheet.cells[key(t.range.r2, c)];
    applyCells(
      [[r, c, code === null ? null : { f: `SUBTOTAL(${code},[${head}])`, ...(src?.fmt && code !== 102 && code !== 103 ? { fmt: src.fmt, dec: src.dec } : {}) }]],
      'type',
      { r1: r, c1: c, r2: r, c2: c },
    );
    setDropOpen(false);
    focusGrid();
  }

  function makePivot(rs: string, where: 'new' | 'existing', loc: string) {
    const g = parseRange(rs.replace(/\$/g, ''));
    if (!g || g.r2 <= g.r1) return alert('PivotTable', 'Select a range with a header row and at least one row of data.');
    const src = cur();
    const def: PivotDef = { id: uid(), source: { sheet: src.name, range: g }, at: { r: 2, c: 0 }, rows: [], cols: [], values: [] };
    let nextWb = latest.current;
    let idx = nextWb.active;
    if (where === 'existing') {
      const p = parseRange(loc.replace(/\$/g, ''));
      if (!p) return alert('PivotTable', 'Type a cell for the PivotTable, like H3.');
      def.at = { r: p.r1, c: p.c1 };
    } else {
      let name = 'Pivot';
      let n = 2;
      while (nextWb.sheets.some((s) => s.name === name)) name = `Pivot (${n++})`;
      const sheets = nextWb.sheets.slice();
      idx = nextWb.active + 1;
      sheets.splice(idx, 0, makeSheet(name, { sel: { active: { r: 2, c: 0 }, focus: { r: 2, c: 0 } } }));
      nextWb = { sheets, active: idx };
    }
    const target = nextWb.sheets[idx];
    const withDef = refreshPivot({ ...target, pivots: [...(target.pivots ?? []), def] }, src, def);
    commitWb(replaceSheet({ ...nextWb, active: idx }, idx, withDef), true);
    cmdEvent('pivot', 'create');
    setDialog(null);
    setPaneHidden(false);
    setMsg('PivotTable created. Tick fields in the PivotTable Fields pane, or drag them into the areas.');
  }

  function updatePivot(def: PivotDef) {
    const sh = cur();
    const src = latest.current.sheets.find((s) => s.name === def.source.sheet);
    if (!src) return alert('PivotTable', `The source sheet "${def.source.sheet}" is missing.`);
    commitSheet(refreshPivot(sh, src, def), true);
    cmdEvent('pivotFields', JSON.stringify({ rows: def.rows, cols: def.cols, values: def.values, filter: def.filter, slicer: def.slicer?.value, group: def.group }));
  }

  function insertChart(kind: ChartKind) {
    const sh = cur();
    const a = sh.sel.active;
    let g: Rng;
    const pv = pivotAt(a.r, a.c);
    if (pv?.out && !pv.cols.length) {
      g = { r1: pv.at.r, c1: pv.at.c, r2: pv.out.r2 - 1, c2: pv.at.c + Math.max(1, pv.values.length) };
    } else {
      const g0 = selRange(sh.sel);
      g = g0.r1 !== g0.r2 || g0.c1 !== g0.c2 ? g0 : currentRegion(sh, a);
      const last = String(calc.value(g.r2, g.c1) ?? '').toLowerCase();
      if (g.r2 > g.r1 + 1 && (last === 'total' || last === 'grand total')) g = { ...g, r2: g.r2 - 1 };
    }
    if (g.r1 === g.r2 && g.c1 === g.c2) return setMsg('Select the labels and the numbers (with their headers) first, then insert a chart.');
    const c: ChartDef = { id: uid(), kind, range: g, title: '', x: colX[Math.min(sheet.cols - 1, g.c2 + 2)], y: rowY[g.r1], w: 440, h: 270, dataLabels: false, legend: false };
    const data = chartData(sh, calc, c);
    c.legend = data.series.length > 1 || kind === 'pie';
    c.title = data.series.length === 1 ? data.series[0].name : 'Chart Title';
    commitSheet({ ...sh, charts: [...(sh.charts ?? []), c] }, true);
    setChartSel(c.id);
    cmdEvent('chart', `${kind}:${rangeAddr(g)}`);
    setMsg('Chart inserted. Give it a title that says the point: double-click the title, or use the Chart Design tab.');
  }

  function patchChart(id: string, fn: (c: ChartDef) => ChartDef | null, undoable = true) {
    const sh = cur();
    const charts = (sh.charts ?? []).map((c) => (c.id === id ? fn(c) : c)).filter((c): c is ChartDef => !!c);
    commitSheet({ ...sh, charts }, undoable);
  }

  /* ------------------------------------------------------------- commands */

  const selChart = (sheet.charts ?? []).find((c) => c.id === chartSel) ?? null;

  /** Why a name can't be used (or null): Excel's rules, simplified. */
  function nameProblem(n: string, old?: string, quiet = false): string | null {
    if (!/^[A-Za-z_\\][A-Za-z0-9_.]*$/.test(n)) return 'A name starts with a letter or underscore and has no spaces, e.g. TargetEff.';
    if (/^[A-Za-z]{1,3}\d+$/.test(n) || /^[RrCc]$/.test(n)) return `"${n}" looks like a cell address. Pick another name.`;
    if (quiet) return null;
    const clash = Object.keys(latest.current.names ?? {}).find((x) => x.toLowerCase() === n.toLowerCase() && x !== old);
    return clash ? `The name "${clash}" already exists.` : null;
  }

  const sheetRef = (name: string) => (/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ? name : `'${name.replace(/'/g, "''")}'`);
  const absRange = (g: Rng) => (g.r1 === g.r2 && g.c1 === g.c2 ? `$${colName(g.c1)}$${g.r1 + 1}` : `$${colName(g.c1)}$${g.r1 + 1}:$${colName(g.c2)}$${g.r2 + 1}`);

  function defineFromNameBox(n: string) {
    const sh = cur();
    const g = selRange(sh.sel);
    const ref = `${sheetRef(sh.name)}!${absRange(g)}`;
    commitWb({ ...latest.current, names: { ...(latest.current.names ?? {}), [n]: ref } }, true);
    cmdEvent('defineName', `${n}=${ref}`);
    setMsg(`Name "${n}" now refers to ${ref}. Use it in formulas, e.g. =${n}*2.`);
  }

  function goToName(n: string) {
    const ref = latest.current.names?.[n] ?? '';
    const m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.+)$/.exec(ref);
    const target = m ? (m[1]?.replace(/''/g, "'") ?? m[2]) : cur().name;
    const g = parseRange((m ? m[3] : ref).replace(/\$/g, ''));
    if (!g) return setMsg(`${n} is not a range (it is =${ref}), so there's nothing to go to.`);
    const i = latest.current.sheets.findIndex((x) => x.name.toLowerCase() === target.toLowerCase());
    if (i < 0) return;
    if (i !== latest.current.active) switchSheet(i, 'click');
    const sh = latest.current.sheets[i];
    commitSheet({ ...sh, sel: { active: { r: g.r1, c: g.c1 }, focus: { r: g.r2, c: g.c2 } } }, false);
    onEvent({ type: 'namebox', sheet: sh.name, target: n });
  }

  function runCmd(name: string, arg?: string) {
    setMsg(null);
    const a = cur().sel.active;
    switch (name) {
      case 'pasteValues':
        return pasteInternal('values');
      case 'pasteFormulas':
        return pasteInternal('formulas');
      case 'pasteFormats':
        return pasteInternal('formats');
      case 'pasteSpecial':
        return clip ? setDialog({ kind: 'pasteSpecial' }) : setMsg('Copy some cells first (Ctrl + C), then use Paste Special.');
      case 'painter': {
        if (painter) return setPainter(null);
        const cell = cur().cells[key(a.r, a.c)];
        setPainter({ s: cell?.s, fmt: cell?.fmt, dec: cell?.dec });
        return setMsg('Format Painter: click or drag over the cells to paint. Esc cancels.');
      }
      case 'numfmt':
        if (arg === 'currency') return setFormat('currency', 2);
        if (arg === 'percent') return setFormat('percent', 0);
        return setFormat('number', 2);
      case 'dec':
        return changeDecimals(Number(arg));
      case 'border':
        return styleRange((st) => ({ ...st, border: arg === 'all' ? true : undefined }));
      case 'cellStyle': {
        const st = CELL_STYLES[arg ?? 'normal'];
        return eachCell((cell) => {
          const next = { ...cell };
          if (st) next.s = { ...st };
          else delete next.s;
          return next;
        });
      }
      case 'merge':
        setDialog({ kind: 'formatCells', tab: 'alignment' });
        return setMsg('Merging breaks sorting and selecting. Pick Center Across Selection instead: it looks the same.');
      case 'formatCells':
        return setDialog({ kind: 'formatCells', tab: (arg as 'number') ?? 'number' });
      case 'lockCell': {
        const locked = activeCell0?.locked !== false;
        eachCell((cell) => {
          const next = { ...cell };
          if (locked) next.locked = false;
          else delete next.locked;
          return next;
        });
        return setMsg(locked ? 'Cells unlocked: people can still type here once the sheet is protected.' : 'Cells locked.');
      }
      case 'protect':
        if (cur().protected) {
          commitSheet({ ...cur(), protected: false }, true);
          cmdEvent('protect', 'off');
          return setMsg('Sheet unprotected.');
        }
        return setDialog({ kind: 'protect' });
      case 'cf':
        if (sheetLocked()) return;
        if (arg === 'dataBar' || arg === 'colorScale') {
          commitSheet({ ...cur(), cf: [...(cur().cf ?? []), { id: uid(), range: selRange(cur().sel), kind: arg }] }, true);
          cmdEvent('cf', `${arg}:${rangeAddr(selRange(cur().sel))}`);
          return focusGrid();
        }
        return setDialog({ kind: 'cf', rule: arg as never });
      case 'cfClear': {
        const g = selRange(cur().sel);
        const cf = arg === 'sheet' ? [] : (cur().cf ?? []).filter((r) => !overlaps(r.range, g));
        commitSheet({ ...cur(), cf }, true);
        return setMsg('Rules cleared.');
      }
      case 'cfManage': {
        const rules = cur().cf ?? [];
        return alert('Conditional Formatting Rules Manager', rules.length ? rules.map((r, i) => `${i + 1}. ${describeRule(r)}`).join('\n') : 'There are no rules on this sheet yet.');
      }
      case 'table': {
        if (sheetLocked()) return;
        const t = tableAt(a.r, a.c);
        if (t) return setMsg(`This cell is already in ${t.name}.`);
        const g0 = selRange(cur().sel);
        const g = g0.r1 !== g0.r2 || g0.c1 !== g0.c2 ? g0 : currentRegion(cur(), a);
        return setDialog({ kind: 'table', range: `$${colName(g.c1)}$${g.r1 + 1}:$${colName(g.c2)}$${g.r2 + 1}` });
      }
      case 'tableTotal': {
        const t = tableAt(a.r, a.c);
        return t && toggleTotalRow(t);
      }
      case 'tableBanded': {
        const t = tableAt(a.r, a.c);
        return t && patchTable(t.name, (x) => ({ ...x, banded: !x.banded }));
      }
      case 'tableName': {
        const t = tableAt(a.r, a.c);
        const n = (arg ?? '').trim();
        if (!t || !n || n === t.name) return;
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(n) || /^[A-Za-z]{1,3}\d+$/.test(n)) return alert('Table Name', 'Use letters, numbers and underscores, starting with a letter, e.g. tblOutput.');
        patchTable(t.name, (x) => ({ ...x, name: n }));
        cmdEvent('tableName', n);
        return setMsg(`Table renamed to ${n}.`);
      }
      case 'tableConvert': {
        const t = tableAt(a.r, a.c);
        if (!t) return;
        const sh = cur();
        const ch: Change[] = [];
        for (let c = t.range.c1; c <= t.range.c2; c++) {
          const cell = sh.cells[key(t.range.r1, c)] ?? {};
          ch.push([t.range.r1, c, { ...cell, s: { ...cell.s, bold: true, bg: TABLE_HEAD_BG, fc: '#ffffff' } }]);
        }
        let next = withCells(sh, ch);
        next = { ...next, tables: (sh.tables ?? []).filter((x) => x.name !== t.name) };
        if (next.filter && next.filter.range.r1 === t.range.r1 && next.filter.range.c1 === t.range.c1) next = applyFilter({ ...next, filter: undefined });
        commitSheet(next, true);
        return setMsg('Converted to a normal range. The look stays; the table features are gone.');
      }
      case 'sort':
        return quickSort(arg === 'desc');
      case 'sortDialog':
        if (sheetLocked()) return;
        return setDialog({ kind: 'sort' });
      case 'filter':
        if (sheetLocked()) return;
        return setFilterOn(!cur().filter);
      case 'clearFilter': {
        const sh = cur();
        if (!sh.filter) return;
        commitSheet(applyFilter({ ...sh, filter: { ...sh.filter, criteria: {} } }), true);
        cmdEvent('filterApply', 'clear');
        return focusGrid();
      }
      case 'find':
        return setDialog({ kind: 'find', tab: 'find' });
      case 'replace':
        return setDialog({ kind: 'find', tab: 'replace' });
      case 'goto':
        return setDialog({ kind: 'goto' });
      case 'gotoSpecial':
        return setDialog({ kind: 'gotoSpecial' });
      case 'dups':
        if (sheetLocked()) return;
        return setDialog({ kind: 'dups' });
      case 'validation':
        if (sheetLocked()) return;
        return setDialog({ kind: 'validation' });
      case 'pivot': {
        const { g } = dataRegion();
        if (g.r1 === g.r2) return setMsg('Click a cell inside your data first, then insert a PivotTable.');
        return setDialog({ kind: 'pivot', range: `$${colName(g.c1)}$${g.r1 + 1}:$${colName(g.c2)}$${g.r2 + 1}` });
      }
      case 'pivotRefresh': {
        const pv = pivotAt(a.r, a.c) ?? cur().pivots?.[0];
        if (!pv) return;
        updatePivot(pv);
        record({ kind: 'refresh', sheet: cur().name });
        return setMsg('PivotTable refreshed from its source data.');
      }
      case 'pivotPane':
        return setPaneHidden((h) => !h);
      case 'slicer':
        return setDialog({ kind: 'slicer' });
      case 'chart':
        return insertChart(arg as ChartKind);
      case 'chartEl':
        if (!selChart) return;
        return patchChart(selChart.id, (c) =>
          arg === 'labels' ? { ...c, dataLabels: !c.dataLabels } : arg === 'legend' ? { ...c, legend: !c.legend } : { ...c, title: c.title ? '' : 'Chart Title' },
        );
      case 'chartTitle':
        if (!selChart) return;
        patchChart(selChart.id, (c) => ({ ...c, title: arg ?? '' }));
        return cmdEvent('chartTitle', arg);
      case 'chartType':
        return selChart && patchChart(selChart.id, (c) => ({ ...c, kind: arg as ChartKind }));
      case 'chartDelete':
        if (!selChart) return;
        patchChart(selChart.id, () => null);
        setChartSel(null);
        return focusGrid();
      case 'comment':
        if (!cur().comments?.[key(a.r, a.c)] && cur().protected) return sheetLocked();
        return setCommentEdit(cur().comments?.[key(a.r, a.c)]?.text ?? '');
      case 'deleteComment': {
        const sh = cur();
        if (!sh.comments?.[key(a.r, a.c)]) return setMsg('There is no comment on this cell.');
        const comments = { ...sh.comments };
        delete comments[key(a.r, a.c)];
        commitSheet({ ...sh, comments }, true);
        return focusGrid();
      }
      case 'orientation':
        commitSheet({ ...cur(), page: { ...cur().page, landscape: arg === 'landscape' } }, true);
        cmdEvent('pageSetup', `orientation:${arg}`);
        return setMsg(`Orientation: ${arg === 'landscape' ? 'Landscape' : 'Portrait'}. Check it with Ctrl + P.`);
      case 'fitWidth':
        commitSheet({ ...cur(), page: { ...cur().page, fitWidth: arg === '1' } }, true);
        cmdEvent('pageSetup', `fitWidth:${arg}`);
        return focusGrid();
      case 'printArea':
        commitSheet({ ...cur(), page: { ...cur().page, area: arg === 'set' ? selRange(cur().sel) : undefined } }, true);
        return setMsg(arg === 'set' ? `Print area set to ${rangeAddr(selRange(cur().sel))}.` : 'Print area cleared.');
      case 'printTitles':
        return setDialog({ kind: 'printTitles' });
      case 'preview': {
        const { pages } = paginate(cur());
        const p = cur().page ?? {};
        cmdEvent('preview', JSON.stringify({ pages: pages.length, landscape: !!p.landscape, fitWidth: !!p.fitWidth, titleRows: p.titleRows ?? 0 }));
        return setDialog({ kind: 'preview' });
      }
      case 'freeze': {
        const n = arg === 'top' ? 1 : arg === 'panes' ? a.r : 0;
        if (arg === 'panes' && a.r === 0) return setMsg('Click a cell below the rows you want to keep visible, then choose Freeze Panes.');
        commitSheet({ ...cur(), frozenRows: n || undefined }, true);
        cmdEvent('freeze', String(n));
        if (arg === 'panes' && a.c > 0) return setMsg(`Froze rows 1–${n}. (This practice freezes rows only, not columns.)`);
        return setMsg(n ? `Rows 1–${n} stay on screen when you scroll down.` : 'Panes unfrozen.');
      }
      case 'share':
        return setDialog({ kind: 'share' });
      case 'insertFn':
        return startEdit(arg ? `=${arg}(` : '=', 'enter');
      case 'nameManager':
        return setDialog({ kind: 'names' });
      case 'createNames':
        return setDialog({ kind: 'createNames' });
      case 'cfFormula':
        if (sheetLocked()) return;
        return setDialog({ kind: 'cfFormula' });
      case 'chartSeriesLine': {
        if (!selChart) return;
        const i = Number(arg);
        patchChart(selChart.id, (c) => {
          const on = (c.lineSeries ?? []).includes(i);
          const lineSeries = on ? (c.lineSeries ?? []).filter((x) => x !== i) : [...(c.lineSeries ?? []), i];
          return { ...c, kind: c.kind === 'column' || c.kind === 'bar' ? 'column' : c.kind, lineSeries: lineSeries.length ? lineSeries : undefined };
        });
        cmdEvent('chartCombo', arg);
        return setMsg('Combo chart: that series is now drawn as a line over the columns.');
      }
      case 'record': {
        if (recRef.current) return;
        recRef.current = [];
        setRecording(true);
        cmdEvent('recordStart');
        return setMsg('Recording… Do the routine once (sort, format, type the date), then click Stop in the Automate tab.');
      }
      case 'recordStop': {
        const steps = recRef.current;
        recRef.current = null;
        setRecording(false);
        if (!steps) return;
        const scripts = latest.current.scripts ?? [];
        let n = scripts.length + 1;
        while (scripts.some((x) => x.name === `Script ${n}`)) n++;
        const def = { name: `Script ${n}`, steps };
        commitWb({ ...latest.current, scripts: [...scripts, def] }, true);
        cmdEvent('scriptSaved', JSON.stringify(steps.map((x) => x.kind)));
        if (!steps.length) return setMsg(`${def.name} was saved, but no steps were recorded. Record again and do the routine while it's on.`);
        return setDialog({ kind: 'script', name: def.name });
      }
      case 'runScript': {
        const def = (latest.current.scripts ?? []).find((x) => x.name === arg);
        if (!def) return;
        if (cur().protected) return sheetLocked();
        commitWb(runScript(latest.current, def), true);
        cmdEvent('runScript', JSON.stringify({ name: def.name, steps: def.steps.map((x) => x.kind) }));
        return setMsg(`${def.name} ran: ${def.steps.length} step${def.steps.length === 1 ? '' : 's'} replayed on today's data.`);
      }
      case 'scriptOpen':
        return arg && setDialog({ kind: 'script', name: arg });
      case 'autoFn':
        return autoSum(arg);
    }
  }

  /* ---------------------------------------------------------------- keyboard */

  function onKeyDown(e: React.KeyboardEvent) {
    if (editing) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const k = e.key;
    const combo = comboName(e);
    setMsg(null);
    setCtxMenu(null);

    if (selChart && (k === 'Delete' || k === 'Backspace')) {
      e.preventDefault();
      runCmd('chartDelete');
      return;
    }
    if (k === 'Escape' && (selChart || painter)) {
      setChartSel(null);
      setPainter(null);
      return;
    }

    if (ARROWS[k]) {
      e.preventDefault();
      const [dr, dc] = ARROWS[k];
      if (e.altKey && k === 'ArrowDown') {
        if (dropItems) setDropOpen(true);
        return;
      }
      const from = e.shiftKey ? sel.focus : sel.active;
      let to = ctrl ? ctrlJump(sheet, from, dr, dc) : clampPt({ r: from.r + dr, c: from.c + dc });
      if (dr) to = { ...to, r: visRow(to.r, dr) };
      tabStartCol.current = null;
      setChartSel(null);
      setSel(e.shiftKey ? { active: sel.active, focus: to } : { active: to, focus: to }, combo);
      return;
    }

    if (ctrl && (k === 'PageDown' || k === 'PageUp')) {
      e.preventDefault();
      switchSheet(sheetIdx + (k === 'PageDown' ? 1 : -1), 'key');
      return;
    }

    if (e.altKey && !ctrl && e.key === '=') {
      e.preventDefault();
      autoSum();
      return;
    }

    if (ctrl && e.altKey && k.toLowerCase() === 'v') {
      e.preventDefault();
      runCmd('pasteSpecial');
      return;
    }

    if (ctrl && !e.altKey) {
      const lower = k.toLowerCase();
      if (e.shiftKey && !['Home', 'End', ' '].includes(k)) {
        let done = true;
        if (k === '%' || e.code === 'Digit5') runCmd('numfmt', 'percent');
        else if (k === '$' || e.code === 'Digit4') runCmd('numfmt', 'currency');
        else if (k === '!' || e.code === 'Digit1') runCmd('numfmt', 'comma');
        else if (lower === 'l') runCmd('filter');
        else if (lower === 'v') runCmd('pasteValues');
        else if (lower === 'f') runCmd('formatCells');
        else done = false;
        if (done) {
          onEvent({ type: 'nav', combo, sheet: sheet.name, to: sel.focus, sel: range });
          e.preventDefault();
          return;
        }
      }
      switch (lower) {
        case 'home': {
          const p = { r: 0, c: 0 };
          setSel({ active: e.shiftKey ? sel.active : p, focus: p }, combo);
          break;
        }
        case 'end': {
          const u = usedRange(sheet);
          const p = { r: u.r2, c: u.c2 };
          setSel({ active: e.shiftKey ? sel.active : p, focus: p }, combo);
          break;
        }
        case ' ':
          setSel({ active: { r: 0, c: sel.active.c }, focus: { r: sheet.rows - 1, c: sel.active.c } }, combo);
          break;
        case 'a': {
          const g = currentRegion(sheet, sel.active);
          const whole = g.r1 === range.r1 && g.r2 === range.r2 && g.c1 === range.c1 && g.c2 === range.c2;
          const t = whole ? { r1: 0, c1: 0, r2: sheet.rows - 1, c2: sheet.cols - 1 } : g;
          setSel({ active: { r: t.r1, c: t.c1 }, focus: { r: t.r2, c: t.c2 } }, combo);
          break;
        }
        case 'c':
          copy(false);
          break;
        case 'x':
          copy(true);
          break;
        case 'v':
          // Let the browser fire a paste event (it carries text from other apps); fall back to our clipboard.
          pasteHandled.current = false;
          setTimeout(() => {
            if (!pasteHandled.current) pasteInternal();
          }, 60);
          return;
        case 'z':
          onUndo();
          break;
        case 'y':
          onRedo();
          break;
        case 'e':
          runFlashFill();
          break;
        case 'd':
          fillCopy('down');
          break;
        case 'r':
          fillCopy('right');
          break;
        case 'b':
          toggle('bold');
          break;
        case 'i':
          toggle('italic');
          break;
        case 'u':
          toggle('underline');
          break;
        case 'g':
          runCmd('goto');
          break;
        case 'f':
          runCmd('find');
          break;
        case 'h':
          runCmd('replace');
          break;
        case 't':
        case 'l':
          runCmd('table');
          break;
        case '1':
          runCmd('formatCells');
          break;
        case 'p':
          runCmd('preview');
          break;
        case ';': {
          const now = new Date();
          const serial = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(1899, 11, 30)) / 86400000);
          const p = sel.active;
          applyCells([[p.r, p.c, { ...(sheet.cells[key(p.r, p.c)] ?? {}), v: serial, fmt: 'date' }]], 'type', norm(p, p));
          break;
        }
        case 'enter':
          break;
        default:
          return;
      }
      if (!['home', 'end', ' ', 'a'].includes(lower)) onEvent({ type: 'nav', combo, sheet: sheet.name, to: sel.focus, sel: range });
      e.preventDefault();
      return;
    }

    switch (k) {
      case ' ':
        if (e.shiftKey) {
          e.preventDefault();
          setSel({ active: { r: sel.active.r, c: 0 }, focus: { r: sel.active.r, c: sheet.cols - 1 } }, combo);
          return;
        }
        break;
      case 'Enter':
      case 'Tab': {
        e.preventDefault();
        const dr = k === 'Enter' ? (e.shiftKey ? -1 : 1) : 0;
        const dc = k === 'Tab' ? (e.shiftKey ? -1 : 1) : 0;
        let t = clampPt({ r: sel.active.r + dr, c: sel.active.c + dc });
        if (dr) t = { ...t, r: visRow(t.r, dr) };
        if (k === 'Enter' && !e.shiftKey && tabStartCol.current !== null) {
          t = { r: t.r, c: tabStartCol.current };
          tabStartCol.current = null;
        }
        setSel({ active: t, focus: t }, combo);
        return;
      }
      case 'Home': {
        e.preventDefault();
        const p = { r: sel.active.r, c: 0 };
        setSel({ active: e.shiftKey ? sel.active : p, focus: p }, combo);
        return;
      }
      case 'PageDown':
      case 'PageUp': {
        e.preventDefault();
        const step = k === 'PageDown' ? 20 : -20;
        const p = clampPt({ r: sel.active.r + step, c: sel.active.c });
        setSel({ active: p, focus: p }, combo);
        return;
      }
      case 'F2':
        e.preventDefault();
        if (e.shiftKey) runCmd('comment');
        else startEdit(rawText(sheet.cells[key(sel.active.r, sel.active.c)]), 'edit');
        return;
      case 'F5':
        e.preventDefault();
        runCmd('goto');
        return;
      case 'Delete':
        e.preventDefault();
        clearContents();
        return;
      case 'Backspace':
        e.preventDefault();
        startEdit('', 'enter');
        return;
      case 'Escape':
        setClip(null);
        setWarnOpen(false);
        setDropOpen(false);
        return;
    }

    if (k.length === 1 && !ctrl && !e.altKey) {
      e.preventDefault();
      startEdit(k, 'enter');
    }
  }

  function onEditorKey(e: React.KeyboardEvent<HTMLInputElement>) {
    const ctrl = e.ctrlKey || e.metaKey;
    if (e.key === 'Enter') {
      e.preventDefault();
      commit(e.shiftKey ? 'up' : 'down', ctrl);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      commit(e.shiftKey ? 'left' : 'right');
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    } else if (e.key === 'F4' && editing) {
      e.preventDefault();
      const el = e.currentTarget;
      const res = toggleAbsolute(editing.text, el.selectionStart ?? editing.text.length);
      if (res) {
        setEditing({ ...editing, text: res.text, mode: 'edit' });
        pointing.current = null;
        requestAnimationFrame(() => el.setSelectionRange(res.caret, res.caret));
        setCaret(res.caret);
        onEvent({ type: 'nav', combo: 'F4', sheet: sheet.name, to: sel.focus, sel: range });
      }
    } else if (editing?.mode === 'enter' && editing.where === 'cell' && ARROWS[e.key] && !e.shiftKey) {
      e.preventDefault();
      if (commit('none')) {
        const [dr, dc] = ARROWS[e.key];
        const s = cur().sel.active;
        const t = clampPt({ r: visRow(s.r + dr, dr || 1), c: s.c + dc });
        setSel({ active: t, focus: t });
      }
    } else if (e.key === 'F2') {
      e.preventDefault();
      setEditing({ ...editing!, mode: editing!.mode === 'enter' ? 'edit' : 'enter' });
    }
  }

  /* ------------------------------------------------------------------- mouse */

  function rowAt(y: number): number {
    let lo = 0;
    let hi = sheet.rows - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (rowY[mid] <= y) lo = mid;
      else hi = mid - 1;
    }
    return visRow(lo, 1);
  }

  function pointFromEvent(clientX: number, clientY: number): Pt {
    let rect = cellsRef.current!.getBoundingClientRect();
    const band = bandRef.current?.getBoundingClientRect();
    if (band && frozen && clientY >= band.top && clientY < band.bottom) rect = band;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let c = 0;
    while (c < sheet.cols - 1 && colX[c + 1] <= x) c++;
    return clampPt({ r: rowAt(Math.max(0, y)), c });
  }

  function applyPainter() {
    const p = painterRef.current;
    if (!p) return;
    setPainter(null);
    const g = selRange(cur().sel);
    const changes: Change[] = [];
    for (const q of cellsIn(g)) {
      const cell = cur().cells[key(q.r, q.c)] ?? {};
      const next: Cell = { ...cell, s: p.s, fmt: p.fmt, dec: p.dec };
      if (!p.s) delete next.s;
      if (!p.fmt) delete next.fmt;
      if (p.dec === undefined) delete next.dec;
      changes.push([q.r, q.c, hasContent(next) || next.s || next.fmt ? next : null]);
    }
    applyCells(changes, 'format', g);
  }

  function dragFrom(anchor: Pt, toPoint: (ev: MouseEvent) => Pt, more?: Rng[]) {
    const move = (ev: MouseEvent) => setSel({ active: anchor, focus: toPoint(ev), ...(more ? { more } : {}) });
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      if (painterRef.current) applyPainter();
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }

  function onCellsMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    setChartSel(null);
    setFilterMenu(null);
    setCtxMenu(null);
    const p = pointFromEvent(e.clientX, e.clientY);
    if (editing && canPoint()) {
      e.preventDefault();
      const anchor = p;
      pointAt(anchor, anchor);
      const move = (ev: MouseEvent) => pointAt(anchor, pointFromEvent(ev.clientX, ev.clientY));
      const up = () => {
        window.removeEventListener('mousemove', move);
        window.removeEventListener('mouseup', up);
      };
      window.addEventListener('mousemove', move);
      window.addEventListener('mouseup', up);
      return;
    }
    if (editing && !commit('none')) return;
    e.preventDefault();
    focusGrid();
    setWarnOpen(false);
    setMsg(null);
    setCommentEdit(null);
    tabStartCol.current = null;
    if (e.shiftKey) {
      setSel({ active: sel.active, focus: p });
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      const more = [...(sel.more ?? []), range];
      setSel({ active: p, focus: p, more });
      dragFrom(p, (ev) => pointFromEvent(ev.clientX, ev.clientY), more);
      return;
    }
    const pv = pivotAt(p.r, p.c);
    if (pv) setPaneHidden(false);
    setSel({ active: p, focus: p });
    dragFrom(p, (ev) => pointFromEvent(ev.clientX, ev.clientY));
  }

  function onColHeaderDown(e: React.MouseEvent, c: number) {
    e.preventDefault();
    if (editing && !commit('none')) return;
    focusGrid();
    const last = sheet.rows - 1;
    const anchorC = e.shiftKey ? sel.active.c : c;
    setSel({ active: { r: 0, c: anchorC }, focus: { r: last, c } });
    dragFrom({ r: 0, c: anchorC }, (ev) => ({ r: last, c: pointFromEvent(ev.clientX, ev.clientY).c }));
  }

  function onRowHeaderDown(e: React.MouseEvent, r: number) {
    e.preventDefault();
    if (editing && !commit('none')) return;
    focusGrid();
    const last = sheet.cols - 1;
    const anchorR = e.shiftKey ? sel.active.r : r;
    setSel({ active: { r: anchorR, c: 0 }, focus: { r, c: last } });
    dragFrom({ r: anchorR, c: 0 }, (ev) => ({ r: pointFromEvent(ev.clientX, ev.clientY).r, c: last }));
  }

  function onFillHandleDown(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.detail >= 2) return; // the double-click handler takes it
    let target: Pt | null = null;
    const move = (ev: MouseEvent) => {
      target = pointFromEvent(ev.clientX, ev.clientY);
      setFillTo(target);
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      setFillTo(null);
      if (target) fillRange(target);
      focusGrid();
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }

  function onContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    if (editing) return;
    const p = pointFromEvent(e.clientX, e.clientY);
    if (!inRng(range, p.r, p.c)) setSel({ active: p, focus: p });
    const box = cellsRef.current!.getBoundingClientRect();
    setCtxMenu({ x: e.clientX - box.left, y: e.clientY - box.top });
    focusGrid();
  }

  /* --------------- Ctrl+P anywhere on the page opens the practice preview, not the browser's print dialog */
  const runCmdRef = useRef(runCmd);
  runCmdRef.current = runCmd;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== 'p') return;
      e.preventDefault();
      runCmdRef.current('preview');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /* ---------------------------------------------------- keep active in view */

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const f = sel.focus;
    const x1 = colX[f.c];
    const x2 = colX[f.c + 1];
    const y1 = rowY[f.r];
    const y2 = rowY[f.r + 1];
    const viewW = el.clientWidth - HDR_W;
    const viewH = el.clientHeight - HDR_H;
    const top = f.r >= frozen ? frozenH : 0;
    if (y1 - top < el.scrollTop) el.scrollTop = Math.max(0, y1 - top);
    else if (y2 > el.scrollTop + viewH) el.scrollTop = y2 - viewH;
    if (x1 < el.scrollLeft) el.scrollLeft = x1;
    else if (x2 > el.scrollLeft + viewW) el.scrollLeft = x2 - viewW;
  }, [sel.focus.r, sel.focus.c, sheetIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setEditing(null);
    setMsg(null);
    setCommentEdit(null);
    setDropOpen(false);
  }, [sheetIdx]);

  /* ------------------------------------------------------------------ render */

  const rect = (g: Rng) => ({
    left: colX[g.c1],
    top: rowY[g.r1],
    width: colX[g.c2 + 1] - colX[g.c1],
    height: rowY[g.r2 + 1] - rowY[g.r1],
  });

  // Table looks: header, banded rows and total row are drawn under the cells.
  const tableBg: React.ReactNode[] = [];
  const tableHeadCells = new Set<string>();
  const tableTotalCells = new Set<string>();
  for (const t of tables) {
    const w = { left: colX[t.range.c1], width: colX[t.range.c2 + 1] - colX[t.range.c1] };
    tableBg.push(<div key={`th-${t.name}`} className="tbl-bg head" style={{ ...w, top: rowY[t.range.r1], height: rowY[t.range.r1 + 1] - rowY[t.range.r1] }} />);
    for (let c = t.range.c1; c <= t.range.c2; c++) tableHeadCells.add(key(t.range.r1, c));
    if (t.banded)
      for (let r = t.range.r1 + 1; r <= t.range.r2; r += 2)
        if (!hidden[r]) tableBg.push(<div key={`tb-${t.name}-${r}`} className="tbl-bg" style={{ ...w, top: rowY[r], height: ROW_H, background: TABLE_BAND_BG }} />);
    if (t.totalRow) {
      const r = t.range.r2 + 1;
      tableBg.push(<div key={`tt-${t.name}`} className="tbl-bg total" style={{ ...w, top: rowY[r], height: ROW_H }} />);
      for (let c = t.range.c1; c <= t.range.c2; c++) tableTotalCells.add(key(r, c));
    }
    tableBg.push(<div key={`tl-${t.name}`} className="tbl-outline" style={{ ...w, top: rowY[t.range.r1], height: rowY[t.range.r2 + 1 + (t.totalRow ? 1 : 0)] - rowY[t.range.r1] }} />);
  }

  const cellEls: { r: number; node: React.ReactNode }[] = [];
  for (const [k, cell] of Object.entries(sheet.cells)) {
    const [r, c] = k.split(',').map(Number);
    if (r >= sheet.rows || c >= sheet.cols || hidden[r]) continue;
    const v = calc.value(r, c);
    const text = cellText(v, cell);
    const look = looks.get(k);
    const head = tableHeadCells.has(k);
    if (!text && !cell.s?.fill && !cell.s?.bg && !cell.s?.border && !look) continue;
    const isNum = typeof v === 'number';
    let align = cell.s?.align ?? (isError(v) || typeof v === 'boolean' ? 'center' : isNum ? 'right' : 'left');
    let width = colW(sheet, c);
    // Center Across Selection: centre over the empty cells to the right that share the setting.
    if (align === 'centerAcross') {
      let cc = c + 1;
      while (cc < sheet.cols && !hasContent(sheet.cells[key(r, cc)]) && sheet.cells[key(r, cc)]?.s?.align === 'centerAcross') {
        width += colW(sheet, cc);
        cc++;
      }
      align = 'center';
    }
    const filledBg = !!(cell.s?.fill && cell.s.fill !== 'title') || !!cell.s?.bg || !!look?.bg;
    // Text spills into empty neighbours, as it does in Excel.
    const spills = !filledBg && cell.s?.align !== 'centerAcross' && !head;
    if (!isNum && align === 'left' && spills) {
      let cc = c + 1;
      while (cc < sheet.cols && !hasContent(sheet.cells[key(r, cc)]) && cc - c < 8 && !looks.get(key(r, cc))?.bg) {
        width += colW(sheet, cc);
        cc++;
      }
    }
    const cls = [
      'cell',
      cell.s?.fill ? `fill-${cell.s.fill}` : '',
      cell.s?.bold || head || tableTotalCells.has(k) ? 'bold' : '',
      cell.s?.italic ? 'italic' : '',
      cell.s?.underline ? 'underline' : '',
      cell.s?.color ? `color-${cell.s.color}` : '',
      cell.s?.border ? 'border' : '',
      isError(v) ? 'error' : '',
      isTextNumber(cell) && !cell.ign ? 'textnum' : '',
    ].join(' ');
    const bg = cell.s?.bg ?? look?.bg ?? (head ? TABLE_HEAD_BG : undefined);
    const fc = cell.s?.fc ?? look?.fc ?? (head && !cell.s?.bg ? '#ffffff' : undefined);
    const wide = (spills && !isNum && align === 'left') || cell.s?.align === 'centerAcross';
    cellEls.push({
      r,
      node: (
        <div
          key={k}
          className={cls}
          style={{
            left: colX[c],
            top: rowY[r],
            width: wide ? width : colW(sheet, c),
            textAlign: align as React.CSSProperties['textAlign'],
            zIndex: filledBg || head ? 1 : 2,
            ...(bg ? { background: bg } : {}),
            ...(fc ? { color: fc } : {}),
          }}
        >
          {look?.bar !== undefined && <span className="dbar" style={{ width: `${Math.max(2, look.bar * 100)}%` }} />}
          <span className="ctext">{text}</span>
        </div>
      ),
    });
  }

  // Dynamic arrays: draw the values a formula spilled into empty cells.
  const spills = calc.spillAreas();
  for (const sp of spills)
    for (let i = 0; i < sp.rows; i++)
      for (let j = 0; j < sp.cols; j++) {
        const r = sp.r + i;
        const c = sp.c + j;
        const k = key(r, c);
        if ((!i && !j) || sheet.cells[k] || hidden[r]) continue;
        const v = calc.value(r, c);
        const isNum = typeof v === 'number';
        cellEls.push({
          r,
          node: (
            <div
              key={`sp-${k}`}
              className={`cell ${isError(v) ? 'error' : ''}`}
              style={{ left: colX[c], top: rowY[r], width: colW(sheet, c), textAlign: isError(v) || typeof v === 'boolean' ? 'center' : isNum ? 'right' : 'left', zIndex: 2 }}
            >
              <span className="ctext">{cellText(v, undefined)}</span>
            </div>
          ),
        });
      }

  // Comment markers
  const commentEls = Object.keys(sheet.comments ?? {}).map((k) => {
    const [r, c] = k.split(',').map(Number);
    if (hidden[r]) return null;
    return <div key={`cm-${k}`} className="cmt-mark" style={{ left: colX[c + 1] - 7, top: rowY[r] }} title="Comment" />;
  });

  // Filter buttons on the header row
  const filterBtns: React.ReactNode[] = [];
  if (sheet.filter) {
    const f = sheet.filter;
    for (let c = f.range.c1; c <= f.range.c2; c++) {
      const active = !!f.criteria[c];
      filterBtns.push(
        <button
          key={`fb-${c}`}
          type="button"
          className={`filter-btn ${active ? 'on' : ''}`}
          title={active ? 'Filtered: click to change' : 'Filter and sort this column'}
          aria-label={`Filter ${String(calc.value(f.range.r1, c) ?? colName(c))}`}
          style={{ left: colX[c + 1] - 19, top: rowY[f.range.r1] + 3 }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (editing) commit('none');
            setFilterMenu(filterMenu?.col === c ? null : { col: c, x: Math.max(0, Math.min(colX[c + 1] - 19, totalW - 260)), y: rowY[f.range.r1] + ROW_H });
          }}
        >
          {active ? '⏷' : '▾'}
        </button>,
      );
    }
  }

  // Selection: shade everything except the active cell (four rectangles around it).
  const a = sel.active;
  const shade: Rng[] = [];
  if (range.r1 < a.r) shade.push({ ...range, r2: a.r - 1 });
  if (range.r2 > a.r) shade.push({ ...range, r1: a.r + 1 });
  if (range.c1 < a.c) shade.push({ r1: a.r, r2: a.r, c1: range.c1, c2: a.c - 1 });
  if (range.c2 > a.c) shade.push({ r1: a.r, r2: a.r, c1: a.c + 1, c2: range.c2 });
  for (const m of sel.more ?? []) shade.push(m);

  const selRect = rect(range);
  const fillPreview = fillTo
    ? (() => {
        const g = { ...range };
        const down = fillTo.r - range.r2;
        const up = range.r1 - fillTo.r;
        const right = fillTo.c - range.c2;
        const left = range.c1 - fillTo.c;
        if (Math.max(down, up) >= Math.max(right, left)) {
          if (down > 0) g.r2 = fillTo.r;
          else if (up > 0) g.r1 = fillTo.r;
        } else if (right > 0) g.c2 = fillTo.c;
        else if (left > 0) g.c1 = fillTo.c;
        return rect(g);
      })()
    : null;

  // Status bar: Average / Count / Sum of the visible selected cells, like Excel.
  let count = 0;
  let nums = 0;
  let sum = 0;
  for (const g of ranges)
    for (const p of cellsIn(g)) {
      if (hidden[p.r]) continue;
      const v = calc.value(p.r, p.c);
      if (v === null || v === '') continue;
      count++;
      if (typeof v === 'number') {
        nums++;
        sum += v;
      }
    }

  const activeCell = sheet.cells[key(a.r, a.c)];
  const activeSpill = calc.spillAt(a.r, a.c);
  const spillChild = !editing && !hasContent(activeCell) && activeSpill && (activeSpill.r !== a.r || activeSpill.c !== a.c) ? activeSpill : null;
  const barText = editing ? editing.text : spillChild ? `=${sheet.cells[key(spillChild.r, spillChild.c)]?.f ?? ''}` : rawText(activeCell);
  const activeFmt: NumFmt = activeCell?.fmt ?? 'general';
  const selCols = new Set<number>();
  const selRows = new Set<number>();
  for (let c = range.c1; c <= range.c2; c++) selCols.add(c);
  for (let r = range.r1; r <= range.r2; r++) selRows.add(r);
  const fullCol = range.r1 === 0 && range.r2 === sheet.rows - 1;
  const fullRow = range.c1 === 0 && range.c2 === sheet.cols - 1;

  const activeTable = tableAt(a.r, a.c);
  const totalRowTable = activeTable && activeTable.totalRow && a.r === activeTable.range.r2 + 1 ? activeTable : null;
  const activeValidation = validationAt(a.r, a.c);
  const activePivot = pivotAt(a.r, a.c) ?? null;
  const sheetPivot = activePivot ?? (sheet.pivots?.length === 1 ? sheet.pivots[0] : null);
  const comment = sheet.comments?.[key(a.r, a.c)];
  const helpFn = editing && editing.text.startsWith('=') ? fnAtCaret(editing.text, caret) : null;

  const pivotSource = useMemo(() => {
    if (!sheetPivot) return null;
    const src = wb.sheets.find((s) => s.name === sheetPivot.source.sheet);
    return src ? readSource(src, sheetPivot.source.range) : null;
  }, [sheetPivot, wb.sheets]);

  /** Cell drop-down: validation list or table total row function. */
  const dropItems: { label: string; onPick: () => void }[] | null = activeValidation
    ? dvList(activeValidation).map((v) => ({
        label: v,
        onPick: () => {
          applyCells([[a.r, a.c, { ...(activeCell ?? {}), v }]], 'type', norm(a, a));
          cmdEvent('pick', `${addr(a.r, a.c)}:${v}`);
          setDropOpen(false);
          focusGrid();
        },
      }))
    : totalRowTable && a.c > totalRowTable.range.c1
      ? (
          [
            ['None', null],
            ['Average', 101],
            ['Count', 103],
            ['Count Numbers', 102],
            ['Max', 104],
            ['Min', 105],
            ['Sum', 109],
          ] as [string, number | null][]
        ).map(([label, code]) => ({ label, onPick: () => setTotalFn(totalRowTable, a.c, code) }))
      : null;

  const ribbonActions: RibbonActions = {
    undo: onUndo,
    redo: onRedo,
    paste: () => {
      pasteInternal();
      focusGrid();
    },
    cut: () => {
      copy(true);
      focusGrid();
    },
    copy: () => {
      copy(false);
      focusGrid();
    },
    bold: () => toggle('bold'),
    italic: () => toggle('italic'),
    underline: () => toggle('underline'),
    fill: (c) => styleRange((st) => ({ ...st, bg: c ?? undefined })),
    fontColor: (c) => styleRange((st) => ({ ...st, fc: c ?? undefined })),
    align: (al) => styleRange((st) => ({ ...st, align: st.align === al ? undefined : al })),
    format: (f) => setFormat(f, f === 'number' || f === 'currency' || f === 'percent' ? 2 : undefined),
    autosum: () => autoSum(),
    fillDown: () => {
      fillCopy('down');
      focusGrid();
    },
    fillRight: () => {
      fillCopy('right');
      focusGrid();
    },
    flashFill: () => {
      runFlashFill();
      focusGrid();
    },
    clearAll: () => clearRange('all'),
    clearFormats: () => clearRange('formats'),
    clearContents: () => {
      clearContents();
      focusGrid();
    },
    toggleGridlines: () => {
      const off = !cur().noGrid;
      commitSheet({ ...cur(), noGrid: off || undefined }, true);
      cmdEvent('gridlines', off ? 'off' : 'on');
      focusGrid();
    },
    cmd: (n, arg) => {
      runCmd(n, arg);
      if (!['tableName', 'chartTitle', 'insertFn', 'autoFn', 'comment'].includes(n))
        requestAnimationFrame(() => {
          if (!document.querySelector('.dlg-overlay') && !document.querySelector('.cmt-edit') && !document.querySelector('.cell-editor')) focusGrid();
        });
    },
    later: (feature, where) => {
      setMsg(`${feature} is here in Excel too. It isn't part of this course's practice (${where}).`);
      focusGrid();
    },
  };

  const ribbon = (
    <Ribbon
      title={title}
      s={{
        bold: !!activeStyle?.bold,
        italic: !!activeStyle?.italic,
        underline: !!activeStyle?.underline,
        align: activeStyle?.align,
        fmt: activeFmt,
        gridlines,
        canUndo,
        canRedo,
        frozen,
        filterOn: !!sheet.filter,
        protected: !!sheet.protected,
        locked: activeCell?.locked !== false,
        painter: !!painter,
        landscape: !!sheet.page?.landscape,
        fitWidth: !!sheet.page?.fitWidth,
        hasComment: !!comment,
        table: activeTable
          ? {
              name: activeTable.name,
              totalRow: activeTable.totalRow,
              banded: activeTable.banded,
              filter: !!sheet.filter && sheet.filter.range.r1 === activeTable.range.r1 && sheet.filter.range.c1 === activeTable.range.c1,
            }
          : null,
        chart: selChart,
        chartSeries: selChart ? chartData(sheet, calc, selChart).series.map((x) => x.name) : [],
        pivot: !!activePivot,
        pivotPane: !!sheetPivot && !paneHidden,
        recording,
        scripts: (wb.scripts ?? []).map((x) => x.name),
      }}
      a={ribbonActions}
    />
  );

  const closeDialog = () => {
    setDialog(null);
    focusGrid();
  };

  /** Column choices for Sort and Remove Duplicates */
  const regionCols = (g: Rng, header: boolean) =>
    Array.from({ length: g.c2 - g.c1 + 1 }, (_, j) => {
      const c = g.c1 + j;
      const h = header ? calc.value(g.r1, c) : null;
      return { col: c, name: header && h !== null && h !== '' ? String(h) : `Column ${colName(c)}`, numeric: typeof calc.value(g.r1 + 1, c) === 'number' };
    });

  function renderDialog() {
    if (!dialog) return null;
    switch (dialog.kind) {
      case 'alert':
        return <Alert title={dialog.title} text={dialog.text} onClose={closeDialog} />;
      case 'cf': {
        const v = calc.value(a.r, a.c);
        return (
          <CfDialog
            rule={dialog.rule}
            suggest={typeof v === 'number' ? (activeFmt === 'percent' ? `${+(v * 100).toFixed(2)}%` : String(v)) : ''}
            onClose={closeDialog}
            onApply={(v1, v2, style) => {
              const g = selRange(cur().sel);
              commitSheet({ ...cur(), cf: [...(cur().cf ?? []), { id: uid(), range: g, kind: dialog.rule, v1, v2, style }] }, true);
              cmdEvent('cf', `${dialog.rule}:${rangeAddr(g)}:${v1 ?? ''}`);
              closeDialog();
            }}
          />
        );
      }
      case 'table':
        return <TableDialog range={dialog.range} onClose={closeDialog} onApply={createTable} />;
      case 'sort': {
        const { g, header } = dataRegion();
        const cols = regionCols(g, header);
        return (
          <SortDialog
            columns={cols}
            initial={Math.max(g.c1, Math.min(g.c2, a.c))}
            headers={header}
            onClose={closeDialog}
            onApply={(levels, h) => {
              setDialog(null);
              doSort(levels, g, h);
            }}
          />
        );
      }
      case 'find':
        return (
          <FindDialog
            tab={dialog.tab}
            onClose={closeDialog}
            onFindAll={(what, matchCase, whole) => {
              cmdEvent('find', what);
              return findCells(cur(), what, { matchCase, whole }).map((p) => ({
                addr: addr(p.r, p.c),
                text: rawText(cur().cells[key(p.r, p.c)]),
                go: () => setSel({ active: p, focus: p }),
              }));
            }}
            onReplaceAll={(what, withText, matchCase, whole) => {
              const { changes, count: n } = replaceAll(cur(), what, withText, { matchCase, whole });
              if (n) applyCells(changes, 'replace', usedRange(cur()));
              cmdEvent('replace', `${what}→${withText}:${n}`);
              return n;
            }}
          />
        );
      case 'goto':
        return (
          <GoToDialog
            onClose={closeDialog}
            onSpecial={() => setDialog({ kind: 'gotoSpecial' })}
            onGo={(ref) => {
              const g = parseRange(ref.replace(/\$/g, ''));
              if (!g || g.r2 >= sheet.rows || g.c2 >= sheet.cols) return false;
              setSel({ active: { r: g.r1, c: g.c1 }, focus: { r: g.r2, c: g.c2 } });
              onEvent({ type: 'namebox', sheet: sheet.name, target: rangeAddr(g) });
              closeDialog();
              return true;
            }}
          />
        );
      case 'gotoSpecial':
        return (
          <GoToSpecialDialog
            onClose={closeDialog}
            onApply={(kind) => {
              const g0 = selRange(cur().sel);
              const g = g0.r1 === g0.r2 && g0.c1 === g0.c2 ? usedRange(cur()) : g0;
              const found = goToSpecial(cur(), g, kind);
              if (!found.length) return alert('Microsoft Excel', 'No cells were found.');
              setSel({ active: { r: found[0].r1, c: found[0].c1 }, focus: { r: found[0].r2, c: found[0].c2 }, more: found.slice(1) });
              cmdEvent('gotoSpecial', `${kind}:${found.map(rangeAddr).join(',')}`);
              setDialog(null);
              focusGrid();
              const n = found.reduce((s, x) => s + (x.r2 - x.r1 + 1) * (x.c2 - x.c1 + 1), 0);
              setMsg(`${n} cell${n === 1 ? '' : 's'} selected. Type a value, then press Ctrl + Enter to fill them all.`);
            }}
          />
        );
      case 'dups': {
        const { g, header } = dataRegion();
        return (
          <DupsDialog
            columns={regionCols(g, header)}
            headers={header}
            onClose={closeDialog}
            onApply={(cols, h) => {
              const res = removeDuplicates(cur(), g, cols, h);
              commitSheet(res.sheet, true);
              onEvent({ type: 'edit', sheet: cur().name, range: g, via: 'dedupe' });
              cmdEvent('dups', `${res.removed}:${res.remain}`);
              alert(
                'Microsoft Excel',
                res.removed
                  ? `${res.removed} duplicate value${res.removed === 1 ? '' : 's'} found and removed; ${res.remain} unique values remain.`
                  : `No duplicate values found; ${res.remain} unique values remain.`,
              );
            }}
          />
        );
      }
      case 'validation':
        return (
          <ValidationDialog
            initial={activeValidation ? (activeValidation.source ? `=${activeValidation.source}` : activeValidation.list.join(', ')) : ''}
            onClose={closeDialog}
            onApply={(list, source) => {
              const g = selRange(cur().sel);
              const rest = (cur().validations ?? []).filter((v) => !overlaps(v.range, g));
              if (source) {
                const problem = formulaProblem(source);
                if (problem) return alert('Data Validation', `The source isn't a valid formula: ${problem}.`);
              }
              const ok = !!source || !!(list && list.length);
              commitSheet({ ...cur(), validations: ok ? [...rest, { range: g, list: list ?? [], ...(source ? { source } : {}) }] : rest }, true);
              cmdEvent('validation', source ? `${rangeAddr(g)}:=${source}` : list ? `${rangeAddr(g)}:${list.join('|')}` : 'clear');
              closeDialog();
              if (ok) setMsg('Drop-down added. Click a cell in the range and use its arrow (or Alt + Down).');
            }}
          />
        );
      case 'names': {
        const g = selRange(cur().sel);
        return (
          <NameManagerDialog
            names={Object.entries(latest.current.names ?? {})}
            suggestRef={`${sheetRef(cur().name)}!${absRange(g)}`}
            onClose={closeDialog}
            onSave={(n, ref, old) => {
              const problem = nameProblem(n, old);
              if (problem) return problem;
              const fp = formulaProblem(ref);
              if (fp) return `"Refers to" isn't a valid formula: ${fp}.`;
              const names = { ...(latest.current.names ?? {}) };
              if (old) delete names[old];
              names[n] = normalizeFormula(ref);
              commitWb({ ...latest.current, names }, true);
              cmdEvent('defineName', `${n}=${names[n]}`);
              return null;
            }}
            onDelete={(n) => {
              const names = { ...(latest.current.names ?? {}) };
              delete names[n];
              commitWb({ ...latest.current, names }, true);
              cmdEvent('deleteName', n);
            }}
          />
        );
      }
      case 'createNames':
        return (
          <CreateNamesDialog
            onClose={closeDialog}
            onApply={(from) => {
              const sh = cur();
              const g = selRange(sh.sel);
              const names = { ...(latest.current.names ?? {}) };
              const made: string[] = [];
              const add = (label: unknown, r: number, c: number) => {
                const n = String(label ?? '').trim().replace(/\s+/g, '_');
                if (!n || nameProblem(n, n in names ? n : undefined)) return;
                names[n] = `${sheetRef(sh.name)}!$${colName(c)}$${r + 1}`;
                made.push(n);
              };
              if (from === 'left') for (let r = g.r1; r <= g.r2; r++) add(calc.value(r, g.c1), r, g.c1 + 1);
              else for (let c = g.c1; c <= g.c2; c++) add(calc.value(g.r1, c), g.r1 + 1, c);
              closeDialog();
              if (!made.length) return setMsg('No names made: select the labels and the values together (e.g. J2:K4), with the labels in the left column.');
              commitWb({ ...latest.current, names }, true);
              made.forEach((n) => cmdEvent('defineName', `${n}=${names[n]}`));
              setMsg(`Created ${made.length} name${made.length > 1 ? 's' : ''}: ${made.join(', ')}. See them in Formulas › Name Manager.`);
            }}
          />
        );
      case 'cfFormula':
        return (
          <CfFormulaDialog
            range={rangeAddr(selRange(cur().sel))}
            onClose={closeDialog}
            onApply={(f, style) => {
              const problem = formulaProblem(f);
              if (problem) return alert('New Formatting Rule', `There's a problem with this formula: ${problem}.`);
              const g = selRange(cur().sel);
              commitSheet({ ...cur(), cf: [...(cur().cf ?? []), { id: uid(), range: g, kind: 'formula', f: normalizeFormula(f), style }] }, true);
              cmdEvent('cf', `formula:${rangeAddr(g)}:${f}`);
              closeDialog();
            }}
          />
        );
      case 'script': {
        const def = (latest.current.scripts ?? []).find((x) => x.name === dialog.name);
        if (!def) return null;
        return (
          <ScriptDialog
            name={def.name}
            code={scriptCode(def)}
            onClose={closeDialog}
            onRun={() => {
              closeDialog();
              runCmd('runScript', def.name);
            }}
            onDelete={() => {
              commitWb({ ...latest.current, scripts: (latest.current.scripts ?? []).filter((x) => x.name !== def.name) }, true);
              closeDialog();
            }}
          />
        );
      }
      case 'formatCells': {
        const v = calc.value(a.r, a.c);
        return (
          <FormatCellsDialog
            tab={dialog.tab}
            fmt={activeFmt}
            dec={activeCell?.dec}
            align={activeStyle?.align}
            locked={activeCell?.locked !== false}
            sample={typeof v === 'number' ? v : null}
            onClose={closeDialog}
            onApply={(p) => {
              setDialog(null);
              eachCell((cell) => {
                const next: Cell = { ...cell, fmt: p.fmt, s: { ...cell.s, align: p.align as CellStyle['align'] } };
                if (p.fmt === 'general') delete next.fmt;
                if (p.dec === undefined) delete next.dec;
                else next.dec = p.dec;
                if (!p.align) delete next.s!.align;
                if (next.s && !Object.values(next.s).some((x) => x !== undefined)) delete next.s;
                if (p.locked) delete next.locked;
                else next.locked = false;
                return next;
              });
              if (p.align === 'centerAcross') cmdEvent('centerAcross', rangeAddr(selRange(cur().sel)));
            }}
          />
        );
      }
      case 'pivot':
        return <PivotDialog range={dialog.range} onClose={closeDialog} onApply={makePivot} />;
      case 'printTitles':
        return (
          <PrintTitlesDialog
            initial={sheet.page?.titleRows ?? 0}
            onClose={closeDialog}
            onApply={(n) => {
              commitSheet({ ...cur(), page: { ...cur().page, titleRows: n || undefined } }, true);
              cmdEvent('pageSetup', `titleRows:${n}`);
              closeDialog();
              setMsg(n ? `Row${n > 1 ? 's' : ''} 1${n > 1 ? `–${n}` : ''} will print at the top of every page. Check with Ctrl + P.` : 'Print titles cleared.');
            }}
          />
        );
      case 'protect':
        return (
          <ProtectDialog
            onClose={closeDialog}
            onApply={() => {
              commitSheet({ ...cur(), protected: true }, true);
              cmdEvent('protect', 'on');
              closeDialog();
              setMsg('Sheet protected. Only unlocked cells can be changed.');
            }}
          />
        );
      case 'share':
        return <ShareDialog title={title} onClose={closeDialog} onShare={(to, perm, how) => cmdEvent('share', `${perm}|${how}|${to}`)} />;
      case 'top10':
        return (
          <Top10Dialog
            onClose={closeDialog}
            onApply={(n) => {
              setDialog(null);
              setCriteria(dialog.col, { top: n });
            }}
          />
        );
      case 'preview':
        return <PrintPreview sheet={sheet} calc={calc} onClose={closeDialog} onSettings={() => setDialog({ kind: 'printTitles' })} />;
      case 'pasteSpecial':
        return (
          <PasteSpecialDialog
            onClose={closeDialog}
            onApply={(m) => {
              setDialog(null);
              pasteInternal(m);
              focusGrid();
            }}
          />
        );
      case 'slicer': {
        const pv = activePivot ?? sheetPivot;
        if (!pv || !pivotSource) return <Alert title="Insert Slicer" text="Click inside a PivotTable first." onClose={closeDialog} />;
        return (
          <SlicerDialog
            fields={pivotSource.fields}
            onClose={closeDialog}
            onApply={(field) => {
              const out = pv.out ?? { r1: pv.at.r, c1: pv.at.c, r2: pv.at.r + 4, c2: pv.at.c + 2 };
              // Next to the PivotTable if that is on screen, otherwise inside the visible window (as Excel does).
              let x = colX[Math.min(sheet.cols - 1, out.c2 + 2)];
              let y = rowY[out.r1];
              const el = scrollRef.current;
              if (el) {
                x = Math.max(el.scrollLeft + 40, Math.min(x, el.scrollLeft + el.clientWidth - 190));
                y = Math.max(el.scrollTop + 30, Math.min(y, el.scrollTop + el.clientHeight - 220));
              }
              updatePivot({ ...pv, slicer: { field, value: null, x, y } });
              cmdEvent('slicer', field);
              closeDialog();
            }}
          />
        );
      }
    }
  }

  const overlay = (
    <>
      {shade.map((g, i) => (
        <div key={`sh${i}`} className="sel-shade" style={rect(g)} />
      ))}
      <div className="sel-border" style={selRect} />
      {(sel.more ?? []).map((g, i) => (
        <div key={`mb${i}`} className="sel-border thin" style={rect(g)} />
      ))}
    </>
  );

  return (
    <div className="xl">
      {ribbonHost ? createPortal(ribbon, ribbonHost) : ribbon}

      <div className="xl-fbar">
        <input
          ref={nameRef}
          className="namebox"
          aria-label="Name Box"
          value={nameText ?? (selChart ? 'Chart' : addr(a.r, a.c))}
          onFocus={(e) => {
            setNameText(addr(a.r, a.c));
            e.target.select();
          }}
          onChange={(e) => setNameText(e.target.value)}
          onBlur={() => setNameText(null)}
          onKeyDown={(e) => {
            // Stop the key here: focus moves to the grid mid-keypress, and Enter must not land there.
            if (e.key === 'Enter' || e.key === 'Escape') e.preventDefault();
            if (e.key === 'Enter') {
              const typed = (nameText ?? '').trim();
              const g = parseRange(typed.replace(/\$/g, ''));
              if (!g && typed && !nameProblem(typed, undefined, true)) {
                const existing = Object.keys(latest.current.names ?? {}).find((n) => n.toLowerCase() === typed.toLowerCase());
                if (existing) goToName(existing);
                else defineFromNameBox(typed);
                setNameText(null);
                focusGrid();
                return;
              }
              if (!g || g.r2 >= sheet.rows || g.c2 >= sheet.cols) {
                setMsg(`"${nameText}" isn't a cell on this sheet or a valid name. Try something like G1, D2:E5 or TargetEff.`);
                return;
              }
              setSel({ active: { r: g.r1, c: g.c1 }, focus: { r: g.r2, c: g.c2 } });
              onEvent({ type: 'namebox', sheet: sheet.name, target: rangeAddr(g) });
              setNameText(null);
              focusGrid();
            } else if (e.key === 'Escape') {
              setNameText(null);
              focusGrid();
            }
          }}
        />
        <span className="fx" aria-hidden>
          fx
        </span>
        <input
          ref={barRef}
          className={`formula ${spillChild ? 'ghost-f' : ''}`}
          aria-label="Formula bar"
          value={barText}
          onFocus={() => {
            if (!editing) startEdit(rawText(activeCell), 'edit', 'bar');
            else setEditing({ ...editing, where: 'bar', mode: 'edit' });
          }}
          onChange={(e) => {
            pointing.current = null;
            setEditing({ text: e.target.value, mode: 'edit', where: 'bar' });
            setCaret(e.target.selectionStart ?? e.target.value.length);
          }}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
          onKeyDown={onEditorKey}
        />
      </div>

      <div className="xl-main">
        <div className={`xl-scroll ${painter ? 'painting' : ''}`} ref={scrollRef} tabIndex={-1} onKeyDown={onKeyDown} onPaste={onPaste} aria-label={`Worksheet ${sheet.name}`}>
          <textarea
            ref={sinkRef}
            className="kb-sink"
            aria-label={`Worksheet ${sheet.name}, cell ${addr(a.r, a.c)}`}
            autoComplete="off"
            spellCheck={false}
            onInput={(e) => {
              const el = e.currentTarget;
              if ((e.nativeEvent as InputEvent).isComposing) return;
              const t = el.value.replace(/[\r\n]/g, '');
              if (t && !editing) startEdit(t, 'enter');
              el.value = '';
            }}
            onCompositionEnd={(e) => {
              const el = e.currentTarget;
              if (el.value && !editing) startEdit(el.value, 'enter');
              el.value = '';
            }}
          />
          <div style={{ width: HDR_W + totalW, height: HDR_H + totalH, position: 'relative' }}>
            <div className="xl-colhdr" style={{ width: HDR_W + totalW }}>
              <div
                className="corner"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setSel({ active: { r: 0, c: 0 }, focus: { r: sheet.rows - 1, c: sheet.cols - 1 } });
                }}
              />
              <div style={{ position: 'relative', width: totalW, height: HDR_H }}>
                {Array.from({ length: sheet.cols }, (_, c) => (
                  <div
                    key={c}
                    className={`hdr ${selCols.has(c) ? (fullCol ? 'full' : 'on') : ''}`}
                    style={{ left: colX[c], width: colW(sheet, c) }}
                    onMouseDown={(e) => onColHeaderDown(e, c)}
                  >
                    {colName(c)}
                  </div>
                ))}
              </div>
            </div>

            {frozen > 0 && (
              <div className="xl-frozen" style={{ height: frozenH, marginBottom: -frozenH, width: HDR_W + totalW }}>
                <div className="xl-rowhdr" style={{ height: frozenH }}>
                  {Array.from({ length: frozen }, (_, r) =>
                    hidden[r] ? null : (
                      <div key={r} className={`hdr ${selRows.has(r) ? (fullRow ? 'full' : 'on') : ''}`} style={{ top: rowY[r] }} onMouseDown={(e) => onRowHeaderDown(e, r)}>
                        {r + 1}
                      </div>
                    ),
                  )}
                </div>
                <div
                  ref={bandRef}
                  className={`xl-cells band ${gridlines ? '' : 'no-grid'}`}
                  style={{ width: totalW, height: frozenH }}
                  onMouseDown={onCellsMouseDown}
                  onContextMenu={onContextMenu}
                  onDoubleClick={() => !editing && startEdit(rawText(activeCell), 'edit')}
                >
                  {Array.from({ length: sheet.cols }, (_, c) => (
                    <div key={c} className="vline" style={{ left: colX[c + 1] - 1 }} />
                  ))}
                  {tableBg}
                  {cellEls.filter((x) => x.r < frozen).map((x) => x.node)}
                  {filterBtns}
                  {overlay}
                </div>
              </div>
            )}

            <div style={{ display: 'flex' }}>
              <div className="xl-rowhdr" style={{ height: totalH }}>
                {Array.from({ length: sheet.rows }, (_, r) =>
                  hidden[r] ? null : (
                    <div
                      key={r}
                      className={`hdr ${selRows.has(r) ? (fullRow ? 'full' : 'on') : ''} ${sheet.filter && Object.keys(sheet.filter.criteria).length && r > sheet.filter.range.r1 && r <= sheet.filter.range.r2 ? 'filtered' : ''}`}
                      style={{ top: rowY[r] }}
                      onMouseDown={(e) => onRowHeaderDown(e, r)}
                    >
                      {r + 1}
                    </div>
                  ),
                )}
              </div>
              <div
                className={`xl-cells ${gridlines ? '' : 'no-grid'}`}
                ref={cellsRef}
                style={{ width: totalW, height: totalH }}
                onMouseDown={onCellsMouseDown}
                onContextMenu={onContextMenu}
                onDoubleClick={(e) => {
                  if (editing) return;
                  const p = pointFromEvent(e.clientX, e.clientY);
                  if (p.r === a.r && p.c === a.c) startEdit(rawText(activeCell), 'edit');
                }}
              >
                {Array.from({ length: sheet.cols }, (_, c) => (
                  <div key={c} className="vline" style={{ left: colX[c + 1] - 1 }} />
                ))}
                {tableBg}
                {cellEls.map((x) => x.node)}
                {commentEls}
                {filterBtns}
                {overlay}
                {(range.r1 !== range.r2 || range.c1 !== range.c2) && <div className="active-cell" style={rect({ r1: a.r, c1: a.c, r2: a.r, c2: a.c })} />}
                {activeSpill && !editing && (
                  <div
                    className="spill-border"
                    title="Spill range: one formula in the top-left cell fills these cells"
                    style={rect({ r1: activeSpill.r, c1: activeSpill.c, r2: activeSpill.r + activeSpill.rows - 1, c2: activeSpill.c + activeSpill.cols - 1 })}
                  />
                )}
                {clip && clip.sheet === sheetIdx && <div className="marquee" style={rect(clip.range)} />}
                {pointRng && editing && <div className="point-rng" style={rect(pointRng)} />}
                {fillPreview && <div className="fill-preview" style={fillPreview} />}
                {!editing && !selChart && (
                  <div
                    className="fill-handle"
                    title="Fill handle: drag to fill, double-click to fill down"
                    style={{ left: selRect.left + selRect.width - 4, top: selRect.top + selRect.height - 4 }}
                    onMouseDown={onFillHandleDown}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      fillHandleDoubleClick();
                      focusGrid();
                    }}
                  />
                )}
                {dropItems && !editing && (
                  <button
                    type="button"
                    className="cell-dd-btn"
                    aria-label={activeValidation ? 'Pick from the list' : 'Total row function'}
                    title={activeValidation ? 'Pick from the list (Alt + Down)' : 'Choose a total: Sum, Average, Count…'}
                    style={{ left: colX[a.c + 1] + 1, top: rowY[a.r] + 2 }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDropOpen((o) => !o);
                    }}
                  >
                    ▾
                  </button>
                )}
                {dropOpen && dropItems && (
                  <div className="cell-dd" style={{ left: colX[a.c], top: rowY[a.r + 1], minWidth: colW(sheet, a.c) + 18 }} onMouseDown={(e) => e.stopPropagation()}>
                    {dropItems.map((it) => (
                      <button key={it.label} type="button" onClick={it.onPick}>
                        {it.label}
                      </button>
                    ))}
                  </div>
                )}
                {textNumCells.length > 0 && !editing && (
                  <button
                    className="warn-btn"
                    title="Number Stored as Text"
                    style={{ left: Math.max(0, selRect.left - 24), top: selRect.top }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => setWarnOpen((o) => !o)}
                  >
                    !
                  </button>
                )}
                {warnOpen && textNumCells.length > 0 && (
                  <div className="warn-menu" style={{ left: Math.max(0, selRect.left - 24), top: selRect.top + 24 }} onMouseDown={(e) => e.stopPropagation()}>
                    <div className="warn-title">Number Stored as Text</div>
                    <button onClick={convertToNumber}>Convert to Number</button>
                    <button onClick={ignoreError}>Ignore Error</button>
                  </div>
                )}
                {(sheet.charts ?? []).map((c) => (
                  <ChartBox
                    key={c.id}
                    c={c}
                    data={chartData(sheet, calc, c)}
                    selected={chartSel === c.id}
                    onSelect={() => {
                      if (editing) commit('none');
                      setChartSel(c.id);
                      focusGrid();
                    }}
                    onChange={(next) => {
                      const titleChanged = next.title !== c.title;
                      patchChart(c.id, () => next, titleChanged);
                      if (titleChanged) cmdEvent('chartTitle', next.title);
                    }}
                  />
                ))}
                {(sheet.pivots ?? [])
                  .filter((p) => p.slicer)
                  .map((p) => (
                    <Slicer
                      key={`sl-${p.id}`}
                      p={p}
                      items={pivotSource && p.id === sheetPivot?.id ? fieldItems(pivotSource, p.slicer!.field) : []}
                      onPick={(value) => updatePivot({ ...p, slicer: { ...p.slicer!, value } })}
                      onMove={(x, y) => updatePivot({ ...p, slicer: { ...p.slicer!, x, y } })}
                    />
                  ))}
                {comment && commentEdit === null && !editing && (
                  <div className="cmt-card" style={{ left: colX[a.c + 1] + 10, top: rowY[a.r] }} onMouseDown={(e) => e.stopPropagation()}>
                    <div className="cmt-author">{comment.author}</div>
                    <div className="cmt-text">
                      {comment.text.split(/(@\w[\w.-]*)/).map((part, i) =>
                        part.startsWith('@') ? (
                          <b key={i} className="mention">
                            {part}
                          </b>
                        ) : (
                          part
                        ),
                      )}
                    </div>
                    <div className="cmt-actions">
                      <button type="button" className="ghost sm" onClick={() => setCommentEdit(comment.text)}>
                        Edit
                      </button>
                      <button type="button" className="ghost sm" onClick={() => runCmd('deleteComment')}>
                        Delete
                      </button>
                    </div>
                  </div>
                )}
                {commentEdit !== null && (
                  <CommentEditor
                    left={colX[a.c + 1] + 10}
                    top={rowY[a.r]}
                    initial={commentEdit}
                    onCancel={() => {
                      setCommentEdit(null);
                      focusGrid();
                    }}
                    onPost={(text) => {
                      const sh = cur();
                      const comments = { ...(sh.comments ?? {}) };
                      if (text.trim()) comments[key(a.r, a.c)] = { text: text.trim(), author: 'You' };
                      else delete comments[key(a.r, a.c)];
                      commitSheet({ ...sh, comments }, true);
                      cmdEvent('comment', `${addr(a.r, a.c)}|${text.trim()}`);
                      setCommentEdit(null);
                      if (/@\w/.test(text)) setMsg('Practice only: in Excel, the person you @mentioned would get an email.');
                      focusGrid();
                    }}
                  />
                )}
                {filterMenu && sheet.filter && (
                  <FilterMenu
                    x={filterMenu.x}
                    y={filterMenu.y}
                    name={String(calc.value(sheet.filter.range.r1, filterMenu.col) ?? colName(filterMenu.col))}
                    values={columnValues(sheet, sheet.filter.range, filterMenu.col)}
                    selected={sheet.filter.criteria[filterMenu.col]?.values ?? null}
                    numeric={typeof calc.value(sheet.filter.range.r1 + 1, filterMenu.col) === 'number'}
                    onClose={() => setFilterMenu(null)}
                    onSort={(desc) => {
                      const col = filterMenu.col;
                      setFilterMenu(null);
                      doSort([{ col, desc }], sheet.filter!.range, true);
                    }}
                    onApply={(values) => {
                      const col = filterMenu.col;
                      setFilterMenu(null);
                      setCriteria(col, values ? { values } : null);
                    }}
                    onClear={() => {
                      const col = filterMenu.col;
                      setFilterMenu(null);
                      setCriteria(col, null);
                    }}
                    onTop10={() => {
                      const col = filterMenu.col;
                      setFilterMenu(null);
                      setDialog({ kind: 'top10', col });
                    }}
                  />
                )}
                {ctxMenu && (
                  <ContextMenu
                    x={ctxMenu.x}
                    y={ctxMenu.y}
                    onClose={() => setCtxMenu(null)}
                    items={[
                      { label: 'Cut', hint: 'Ctrl + X', run: () => copy(true) },
                      { label: 'Copy', hint: 'Ctrl + C', run: () => copy(false) },
                      { label: 'Paste', hint: 'Ctrl + V', run: () => pasteInternal() },
                      { label: 'Paste Values', hint: 'Ctrl + Shift + V', run: () => pasteInternal('values') },
                      null,
                      { label: 'Sort A to Z', run: () => quickSort(false) },
                      { label: 'Sort Z to A', run: () => quickSort(true) },
                      ...(sheet.filter && inRng(sheet.filter.range, a.r, a.c) && a.r > sheet.filter.range.r1
                        ? [{ label: "Filter by Selected Cell's Value", run: () => setCriteria(a.c, { values: [cellText(calc.value(a.r, a.c), activeCell) || '(Blanks)'] }) }]
                        : []),
                      null,
                      { label: comment ? 'Edit Comment' : 'New Comment', hint: 'Shift + F2', run: () => runCmd('comment') },
                      ...(comment ? [{ label: 'Delete Comment', run: () => runCmd('deleteComment') }] : []),
                      ...(activePivot ? [{ label: 'Refresh', run: () => runCmd('pivotRefresh') }] : []),
                      null,
                      { label: 'Format Cells…', hint: 'Ctrl + 1', run: () => runCmd('formatCells') },
                      ...(activeValidation ? [{ label: 'Pick From Drop-down List…', run: () => setDropOpen(true) }] : []),
                    ]}
                  />
                )}
                {editing && (
                  <input
                    ref={editorRef}
                    className="cell-editor"
                    aria-label={`Editing ${addr(a.r, a.c)}`}
                    value={editing.text}
                    readOnly={editing.where === 'bar'}
                    style={{
                      left: colX[a.c],
                      top: rowY[a.r],
                      minWidth: colW(sheet, a.c),
                      width: Math.max(colW(sheet, a.c), editing.text.length * 8 + 16),
                    }}
                    onChange={(e) => {
                      pointing.current = null;
                      setPointRng(null);
                      setEditing({ ...editing, text: e.target.value });
                      setCaret(e.target.selectionStart ?? e.target.value.length);
                    }}
                    onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
                    onKeyDown={onEditorKey}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                )}
                {helpFn && FN_HELP[helpFn] && (
                  <div className="fn-help" style={{ left: colX[a.c], top: rowY[a.r + 1] + 2 }}>
                    {FN_HELP[helpFn]}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {sheetPivot && pivotSource && !paneHidden && (
          <PivotPane
            def={sheetPivot}
            fields={pivotSource.fields}
            numeric={pivotSource.numeric}
            dates={pivotSource.dates}
            filterItems={sheetPivot.filter ? fieldItems(pivotSource, sheetPivot.filter.field) : []}
            onChange={updatePivot}
            onClose={() => {
              setPaneHidden(true);
              focusGrid();
            }}
          />
        )}
      </div>

      <div className="xl-tabs">
        {wb.sheets.map((s, i) => (
          <button
            key={s.name}
            className={i === sheetIdx ? 'tab on' : 'tab'}
            onClick={() => {
              switchSheet(i, 'click');
              focusGrid();
            }}
          >
            {s.protected && <span aria-label="protected">🔒 </span>}
            {s.name}
          </button>
        ))}
      </div>

      <div className="xl-status" aria-live="polite">
        <span className={msg ? 'msg' : 'ready'}>
          {msg ? msgIn(lang, msg) : (editing ? (pointRng ? 'Point' : editing.mode === 'enter' ? 'Enter' : 'Edit') : painter ? 'Format Painter: click or drag to paint' : 'Ready')}
        </span>
        {calc.circular && <span className="msg">Circular reference</span>}
        {sheet.filter && Object.keys(sheet.filter.criteria).length > 0 && <span className="filter-mode">Filter Mode</span>}
        <span className="stats">
          {count >= 2 && nums > 0 && <span>Average: {fmtStat(sum / nums)}</span>}
          {count >= 2 && <span>Count: {count.toLocaleString('en-US')}</span>}
          {count >= 2 && nums > 0 && <span>Sum: {fmtStat(sum)}</span>}
        </span>
      </div>
      {renderDialog()}
    </div>
  );
}

/* ----------------------------------------------------------- small pieces */

function SlicerDialog({ fields, onClose, onApply }: { fields: string[]; onClose: () => void; onApply: (f: string) => void }) {
  const [f, setF] = useState(fields.find((x) => x.toLowerCase() === 'style') ?? fields[0]);
  return (
    <Modal title="Insert Slicers" onClose={onClose} onSubmit={() => onApply(f)}>
      <p className="dlg-text">Pick the field to filter with buttons:</p>
      {fields.map((x) => (
        <label key={x} className="dlg-check">
          <input type="radio" name="slc" checked={f === x} onChange={() => setF(x)} /> {x}
        </label>
      ))}
    </Modal>
  );
}

function Slicer({ p, items, onPick, onMove }: { p: PivotDef; items: string[]; onPick: (v: string | null) => void; onMove: (x: number, y: number) => void }) {
  const s = p.slicer!;
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const at = pos ?? { x: s.x, y: s.y };
  const startDrag = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const sx = e.clientX - s.x;
    const sy = e.clientY - s.y;
    let last = { x: s.x, y: s.y };
    const move = (ev: MouseEvent) => {
      last = { x: Math.max(0, ev.clientX - sx), y: Math.max(0, ev.clientY - sy) };
      setPos(last);
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      setPos(null);
      if (last.x !== s.x || last.y !== s.y) onMove(last.x, last.y);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };
  return (
    <div className="slicer" style={{ left: at.x, top: at.y }} onMouseDown={(e) => e.stopPropagation()}>
      <div className="slicer-head" onMouseDown={startDrag} title="Drag to move">
        <span>{s.field}</span>
        <button type="button" title="Clear Filter" aria-label="Clear slicer filter" disabled={s.value === null} onClick={() => onPick(null)}>
          ✕
        </button>
      </div>
      {items.map((it) => (
        <button key={it} type="button" className={s.value === null || s.value === it ? 'on' : ''} onClick={() => onPick(s.value === it ? null : it)}>
          {it}
        </button>
      ))}
    </div>
  );
}

function CommentEditor({ left, top, initial, onPost, onCancel }: { left: number; top: number; initial: string; onPost: (t: string) => void; onCancel: () => void }) {
  const [t, setT] = useState(initial);
  return (
    <div className="cmt-card cmt-edit" style={{ left, top }} onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <div className="cmt-author">You</div>
      <textarea
        autoFocus
        aria-label="Comment"
        placeholder="Start a conversation. Type @ to mention someone."
        value={t}
        onChange={(e) => setT(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) onPost(t);
          if (e.key === 'Escape') onCancel();
        }}
      />
      <div className="cmt-actions">
        <button type="button" className="btn sm" onClick={() => onPost(t)}>
          Post
        </button>
        <button type="button" className="ghost sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function ContextMenu({ x, y, items, onClose }: { x: number; y: number; items: ({ label: string; hint?: string; run: () => void } | null)[]; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose();
    document.addEventListener('mousedown', down);
    return () => document.removeEventListener('mousedown', down);
  }, [onClose]);
  return (
    <div ref={ref} className="ctx-menu" style={{ left: x, top: y }} role="menu" onMouseDown={(e) => e.stopPropagation()}>
      {items.map((it, i) =>
        it ? (
          <button
            key={it.label}
            type="button"
            role="menuitem"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onClose();
              it.run();
            }}
          >
            <span>{it.label}</span>
            {it.hint && <span className="rb-hint">{it.hint}</span>}
          </button>
        ) : (
          <hr key={`s${i}`} />
        ),
      )}
    </div>
  );
}
