/**
 * Data tools from the Data and Home tabs: sort, filter, remove duplicates,
 * find & replace, Go To Special and PivotTables. All work on plain Sheet objects
 * and return new ones, so the grid can undo them like any other edit.
 */
import { key } from './addr';
import { cellText, serialToDate } from './format';
import { SheetCalc, shiftFormula } from './formula';
import { hasContent } from './sheet';
import { isError, type Agg, type Cell, type PivotDef, type Rng, type Sheet, type ShowAs, type Value } from './types';

type Change = [number, number, Cell | null];

/* -------------------------------------------------------------------- sort */

/** Excel's sort order: numbers, then text (A–Z), then TRUE/FALSE, then errors; blanks always last. */
export function sortCompare(a: Value, b: Value): number {
  const blank = (v: Value) => v === null || v === '';
  if (blank(a) || blank(b)) return blank(a) === blank(b) ? 0 : blank(a) ? 1 : -1;
  const rank = (v: Value) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : typeof v === 'boolean' ? 2 : 3);
  const ra = rank(a);
  const rb = rank(b);
  if (ra !== rb) return ra - rb;
  if (typeof a === 'number') return a - (b as number);
  if (typeof a === 'string') return a.localeCompare(b as string, 'en', { sensitivity: 'base', numeric: true });
  if (typeof a === 'boolean') return Number(a) - Number(b);
  return 0;
}

/** Does the first row of the block look like headings? (text over data, or styled) */
export function hasHeaderRow(s: Sheet, g: Rng): boolean {
  if (g.r2 <= g.r1) return false;
  let allText = true;
  let styled = false;
  let belowDiffers = false;
  for (let c = g.c1; c <= g.c2; c++) {
    const h = s.cells[key(g.r1, c)];
    if (h?.s?.bold || h?.s?.fill === 'header' || h?.s?.bg) styled = true;
    if (!h || typeof h.v !== 'string' || h.f !== undefined) allText = false;
    const below = s.cells[key(g.r1 + 1, c)];
    if (below && (typeof below.v !== 'string' || below.f !== undefined)) belowDiffers = true;
  }
  return styled || (allText && belowDiffers);
}

export interface SortKey {
  col: number;
  desc: boolean;
}

export function sortRange(s: Sheet, g: Rng, keys: SortKey[], header: boolean): Sheet {
  const calc = new SheetCalc(s);
  const first = header ? g.r1 + 1 : g.r1;
  const rows: { r: number; cells: (Cell | undefined)[]; vals: Value[] }[] = [];
  for (let r = first; r <= g.r2; r++) {
    const cells: (Cell | undefined)[] = [];
    for (let c = g.c1; c <= g.c2; c++) cells.push(s.cells[key(r, c)]);
    rows.push({ r, cells, vals: keys.map((k) => calc.value(r, k.col)) });
  }
  const sorted = [...rows].sort((x, y) => {
    for (let i = 0; i < keys.length; i++) {
      const a = x.vals[i];
      const b = y.vals[i];
      const blankA = a === null || a === '';
      const blankB = b === null || b === '';
      if (blankA || blankB) {
        if (blankA !== blankB) return blankA ? 1 : -1;
        continue;
      }
      const c = sortCompare(a, b);
      if (c) return keys[i].desc ? -c : c;
    }
    return x.r - y.r;
  });
  const cells = { ...s.cells };
  sorted.forEach((row, i) => {
    const r = first + i;
    row.cells.forEach((cell, j) => {
      const k = key(r, g.c1 + j);
      if (!cell) delete cells[k];
      else cells[k] = cell.f !== undefined ? { ...cell, f: shiftFormula(cell.f, r - row.r, 0) } : cell;
    });
  });
  return { ...s, cells };
}

/* ------------------------------------------------------------------ filter */

export const BLANK_LABEL = '(Blanks)';

export function displayAt(s: Sheet, calc: SheetCalc, r: number, c: number): string {
  const t = cellText(calc.value(r, c), s.cells[key(r, c)]);
  return t === '' ? BLANK_LABEL : t;
}

/** Distinct values of a filter column, sorted the way Excel lists them. */
export function columnValues(s: Sheet, g: Rng, c: number): string[] {
  const calc = new SheetCalc(s);
  const seen = new Map<string, Value>();
  for (let r = g.r1 + 1; r <= g.r2; r++) {
    const t = displayAt(s, calc, r, c);
    if (!seen.has(t)) seen.set(t, calc.value(r, c));
  }
  return [...seen.entries()].sort((a, b) => sortCompare(a[1], b[1])).map((e) => e[0]);
}

/** Work out which rows the filter hides. */
export function applyFilter(s: Sheet): Sheet {
  const f = s.filter;
  if (!f) {
    const { hiddenRows: _h, ...rest } = s;
    void _h;
    return rest;
  }
  const calc = new SheetCalc(s);
  const hidden: Record<number, true> = {};
  for (const [cs, crit] of Object.entries(f.criteria)) {
    const c = Number(cs);
    if (crit.values) {
      const allowed = new Set(crit.values);
      for (let r = f.range.r1 + 1; r <= f.range.r2; r++) if (!allowed.has(displayAt(s, calc, r, c))) hidden[r] = true;
    }
    if (crit.top) {
      const nums: number[] = [];
      for (let r = f.range.r1 + 1; r <= f.range.r2; r++) {
        const v = calc.value(r, c);
        if (typeof v === 'number') nums.push(v);
      }
      nums.sort((a, b) => b - a);
      const cut = nums[Math.min(crit.top, nums.length) - 1] ?? Infinity;
      for (let r = f.range.r1 + 1; r <= f.range.r2; r++) {
        const v = calc.value(r, c);
        if (typeof v !== 'number' || v < cut) hidden[r] = true;
      }
    }
  }
  return { ...s, hiddenRows: hidden };
}

/* -------------------------------------------------------- remove duplicates */

export function removeDuplicates(s: Sheet, g: Rng, cols: number[], header: boolean): { sheet: Sheet; removed: number; remain: number } {
  const calc = new SheetCalc(s);
  const first = header ? g.r1 + 1 : g.r1;
  const seen = new Set<string>();
  const keep: number[] = [];
  for (let r = first; r <= g.r2; r++) {
    const sig = cols.map((c) => cellText(calc.value(r, c), s.cells[key(r, c)]).trim().toLowerCase()).join('\u0001');
    if (seen.has(sig)) continue;
    seen.add(sig);
    keep.push(r);
  }
  const cells = { ...s.cells };
  for (let r = first; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) delete cells[key(r, c)];
  keep.forEach((src, i) => {
    const r = first + i;
    for (let c = g.c1; c <= g.c2; c++) {
      const cell = s.cells[key(src, c)];
      if (cell) cells[key(r, c)] = cell.f !== undefined ? { ...cell, f: shiftFormula(cell.f, r - src, 0) } : cell;
    }
  });
  return { sheet: { ...s, cells }, removed: g.r2 - first + 1 - keep.length, remain: keep.length };
}

/* ---------------------------------------------------------- find & replace */

export interface FindOpts {
  matchCase: boolean;
  whole: boolean;
}

const escapeRe = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function findRe(what: string, o: FindOpts, global = false): RegExp {
  // Excel's find understands * and ? wildcards.
  const src = what
    .split(/(~[*?~]|[*?])/)
    .map((part) => (part === '*' ? '.*' : part === '?' ? '.' : part.startsWith('~') && part.length === 2 ? escapeRe(part[1]) : escapeRe(part)))
    .join('');
  return new RegExp(o.whole ? `^${src}$` : src, `${o.matchCase ? '' : 'i'}${global ? 'g' : ''}`);
}

/** Cells whose contents (the formula for formula cells, else the shown text) contain the search text. */
export function findCells(s: Sheet, what: string, o: FindOpts): { r: number; c: number }[] {
  if (!what) return [];
  const re = findRe(what, o);
  const calc = new SheetCalc(s);
  const out: { r: number; c: number }[] = [];
  for (const [k, cell] of Object.entries(s.cells)) {
    if (!hasContent(cell)) continue;
    const [r, c] = k.split(',').map(Number);
    const text = cell.f !== undefined ? `=${cell.f}` : cellText(calc.value(r, c), cell);
    if (re.test(text)) out.push({ r, c });
  }
  return out.sort((a, b) => a.r - b.r || a.c - b.c);
}

export function replaceAll(s: Sheet, what: string, withText: string, o: FindOpts): { changes: Change[]; count: number } {
  const changes: Change[] = [];
  if (!what) return { changes, count: 0 };
  const re = findRe(what, o, true);
  for (const p of findCells(s, what, o)) {
    const cell = s.cells[key(p.r, p.c)]!;
    if (cell.f !== undefined) {
      changes.push([p.r, p.c, { ...cell, f: cell.f.replace(re, withText).replace(/^=/, '') }]);
    } else {
      const text = typeof cell.v === 'string' ? cell.v : cellText(cell.v ?? null, cell);
      const next = o.whole ? withText : text.replace(re, withText);
      const n = typeof cell.v === 'number' && /^-?\d+(\.\d+)?$/.test(next) ? Number(next) : next;
      changes.push([p.r, p.c, { ...cell, v: n }]);
    }
  }
  return { changes, count: changes.length };
}

/* ---------------------------------------------------------- Go To Special */

export type SpecialKind = 'blanks' | 'constants' | 'formulas';

/** The matching cells, merged into vertical runs per column, like Excel selects them. */
export function goToSpecial(s: Sheet, g: Rng, kind: SpecialKind): Rng[] {
  const out: Rng[] = [];
  for (let c = g.c1; c <= g.c2; c++) {
    let start = -1;
    for (let r = g.r1; r <= g.r2 + 1; r++) {
      const cell = r <= g.r2 ? s.cells[key(r, c)] : undefined;
      const hit =
        r <= g.r2 &&
        (kind === 'blanks' ? !hasContent(cell) : kind === 'formulas' ? cell?.f !== undefined : hasContent(cell) && cell!.f === undefined);
      if (hit && start < 0) start = r;
      if (!hit && start >= 0) {
        out.push({ r1: start, c1: c, r2: r - 1, c2: c });
        start = -1;
      }
    }
  }
  return out;
}

/* --------------------------------------------------------------- pivots */

export const AGG_LABEL: Record<Agg, string> = {
  sum: 'Sum',
  count: 'Count',
  average: 'Average',
  max: 'Max',
  min: 'Min',
};

export interface PivotSource {
  fields: string[];
  /** Column of each field in the source */
  cols: number[];
  records: { vals: Value[]; text: string[] }[];
  numeric: boolean[];
  /** Fields holding dates (they can be grouped by week or month) */
  dates: boolean[];
}

export function readSource(src: Sheet, g: Rng): PivotSource {
  const calc = new SheetCalc(src);
  const fields: string[] = [];
  const cols: number[] = [];
  for (let c = g.c1; c <= g.c2; c++) {
    const h = calc.value(g.r1, c);
    if (h === null || h === '') continue;
    fields.push(String(isError(h) ? h.error : h));
    cols.push(c);
  }
  const records: PivotSource['records'] = [];
  for (let r = g.r1 + 1; r <= g.r2; r++) {
    const vals = cols.map((c) => calc.value(r, c));
    if (vals.every((v) => v === null || v === '')) continue;
    records.push({ vals, text: cols.map((c, i) => cellText(vals[i], src.cells[key(r, c)])) });
  }
  const numeric = cols.map((_, i) => {
    const vs = records.map((x) => x.vals[i]).filter((v) => v !== null && v !== '');
    return vs.length > 0 && vs.every((v) => typeof v === 'number') && !records.some((_x, j) => j < 3 && src.cells[key(g.r1 + 1 + j, cols[i])]?.fmt === 'date');
  });
  const dates = cols.map((c, i) => !numeric[i] && records.length > 0 && typeof records[0].vals[i] === 'number' && src.cells[key(g.r1 + 1, c)]?.fmt === 'date');
  return { fields, cols, records, numeric, dates };
}

function aggregate(vals: Value[], agg: Agg): number {
  const ns = vals.filter((v): v is number => typeof v === 'number');
  switch (agg) {
    case 'count':
      return vals.filter((v) => v !== null && v !== '').length;
    case 'average':
      return ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : 0;
    case 'max':
      return ns.length ? Math.max(...ns) : 0;
    case 'min':
      return ns.length ? Math.min(...ns) : 0;
    default:
      return ns.reduce((a, b) => a + b, 0);
  }
}

export const SHOW_AS_LABEL: Record<ShowAs, string> = {
  none: 'No Calculation',
  pctTotal: '% of Grand Total',
  running: 'Running Total In',
  rank: 'Rank Largest to Smallest',
};

const SHOW_AS_SHORT: Record<ShowAs, string> = { none: '', pctTotal: '% of total', running: 'Running total', rank: 'Rank' };

export const valueLabel = (v: { field: string; agg: Agg; showAs?: ShowAs }) =>
  v.showAs && v.showAs !== 'none' ? `${SHOW_AS_SHORT[v.showAs]} (${v.field})` : `${AGG_LABEL[v.agg]} of ${v.field}`;

const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dm = (n: number) => {
  const d = serialToDate(n);
  return `${String(d.getUTCDate()).padStart(2, '0')}-${MON3[d.getUTCMonth()]}`;
};

/** Group a date field into weeks (7 days from the first date, as Excel's "Days: 7") or months. */
export function groupSource(src: PivotSource, group: PivotDef['group']): PivotSource {
  if (!group) return src;
  const fi = src.fields.indexOf(group.field);
  if (fi < 0) return src;
  const dates = src.records.map((r) => r.vals[fi]).filter((v): v is number => typeof v === 'number');
  if (!dates.length) return src;
  const start = Math.floor(Math.min(...dates));
  const records = src.records.map((rec) => {
    const v = rec.vals[fi];
    if (typeof v !== 'number') return rec;
    let raw: number;
    let text: string;
    if (group.by === 'week') {
      raw = start + Math.floor((Math.floor(v) - start) / 7) * 7;
      text = `${dm(raw)} – ${dm(raw + 6)}`;
    } else {
      const d = serialToDate(v);
      raw = d.getUTCFullYear() * 12 + d.getUTCMonth();
      text = `${MON3[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
    }
    const vals = rec.vals.slice();
    const texts = rec.text.slice();
    vals[fi] = raw;
    texts[fi] = text;
    return { vals, text: texts };
  });
  return { ...src, records };
}

/** Distinct values of a field (text + first raw value for sorting). */
function distinct(src: PivotSource, fi: number, recs = src.records): { text: string; raw: Value }[] {
  const m = new Map<string, Value>();
  for (const r of recs) if (!m.has(r.text[fi])) m.set(r.text[fi], r.vals[fi]);
  return [...m.entries()].map(([text, raw]) => ({ text, raw })).sort((a, b) => sortCompare(a.raw, b.raw));
}

export function fieldItems(src: PivotSource, field: string): string[] {
  const fi = src.fields.indexOf(field);
  return fi < 0 ? [] : distinct(src, fi).map((d) => d.text || BLANK_LABEL);
}

/** Lay out a PivotTable in compact form, the way Excel draws it. */
export function computePivot(src0: PivotSource, def: PivotDef): { changes: Change[]; out: Rng } {
  const src = groupSource(src0, def.group);
  const H = (v: string): Cell => ({ v, s: { bold: true, fill: 'header' } });
  const T = (v: string | number, fmt?: Cell['fmt'], dec?: number): Cell => ({ v, s: { bold: true, fill: 'total' }, ...(fmt ? { fmt } : {}), ...(dec !== undefined ? { dec } : {}) });
  const grid = new Map<string, Cell>();
  const put = (r: number, c: number, cell: Cell) => grid.set(key(r, c), cell);
  const fIdx = (f: string) => src.fields.indexOf(f);
  let recs = src.records;
  const at = { ...def.at };

  if (def.filter) {
    const fi = fIdx(def.filter.field);
    put(at.r - 2, at.c, { v: def.filter.field, s: { bold: true } });
    put(at.r - 2, at.c + 1, { v: def.filter.value ?? '(All)', s: { fill: 'input' } });
    if (fi >= 0 && def.filter.value !== null) recs = recs.filter((r) => (r.text[fi] || BLANK_LABEL) === def.filter!.value);
  }

  if (def.slicer && def.slicer.value !== null) {
    const si = fIdx(def.slicer.field);
    if (si >= 0) recs = recs.filter((r) => (r.text[si] || BLANK_LABEL) === def.slicer!.value);
  }
  const values = def.values.filter((v) => fIdx(v.field) >= 0);
  const rows = def.rows.filter((f) => fIdx(f) >= 0);
  const cols = def.cols.filter((f) => fIdx(f) >= 0);
  const numFmt = (agg: Agg): [Cell['fmt'], number | undefined] => (agg === 'average' ? ['number', 1] : ['number', undefined]);

  const cellOf = (vals: Value[], v: { agg: Agg }, bold = false): Cell => {
    const [fmt, dec] = numFmt(v.agg);
    const n = aggregate(vals, v.agg);
    return bold ? T(n, fmt, dec) : { v: n, fmt, ...(dec !== undefined ? { dec } : {}) };
  };
  const pick = (rs: typeof recs, field: string) => rs.map((r) => r.vals[fIdx(field)]);

  if (!rows.length && !cols.length && !values.length) {
    put(at.r, at.c, { v: 'PivotTable1', s: { bold: true } });
    put(at.r + 1, at.c, { v: 'Pick fields in the PivotTable Fields pane to build a report.', s: { color: 'muted', italic: true } });
  } else if (!cols.length) {
    // Header
    let r = at.r;
    put(r, at.c, H(rows.length ? 'Row Labels' : ''));
    values.forEach((v, j) => put(r, at.c + 1 + j, H(valueLabel(v))));
    if (!values.length && !rows.length) put(r, at.c, H('Values'));
    r++;
    const walk = (level: number, rs: typeof recs) => {
      const fi = fIdx(rows[level]);
      for (const item of distinct(src, fi, rs)) {
        const sub = rs.filter((x) => x.text[fi] === item.text);
        const label = `${'   '.repeat(level)}${item.text || BLANK_LABEL}`;
        const outer = level < rows.length - 1;
        put(r, at.c, { v: label, s: outer ? { bold: true } : undefined });
        values.forEach((v, j) => put(r, at.c + 1 + j, outer ? { ...cellOf(pick(sub, v.field), v), s: { bold: true } } : cellOf(pick(sub, v.field), v)));
        r++;
        if (outer) walk(level + 1, sub);
      }
    };
    const first = r;
    if (rows.length) walk(0, recs);
    put(r, at.c, T('Grand Total'));
    values.forEach((v, j) => put(r, at.c + 1 + j, cellOf(pick(recs, v.field), v, true)));
    // Show Values As: turn each value column into a share, a running total or a rank.
    values.forEach((v, j) => {
      if (!v.showAs || v.showAs === 'none') return;
      const c = at.c + 1 + j;
      const grand = grid.get(key(r, c))?.v as number;
      const leaf = [];
      for (let rr = first; rr < r; rr++) if (!grid.get(key(rr, at.c))?.s?.bold || rows.length === 1) leaf.push(rr);
      const nums = leaf.map((rr) => Number(grid.get(key(rr, c))?.v ?? 0));
      let run = 0;
      leaf.forEach((rr, i) => {
        const n = nums[i];
        if (v.showAs === 'pctTotal') put(rr, c, { v: grand ? n / grand : 0, fmt: 'percent', dec: 1 });
        else if (v.showAs === 'running') put(rr, c, { v: (run += n), fmt: 'number', dec: 0 });
        else put(rr, c, { v: 1 + nums.filter((x) => x > n).length });
      });
      for (let rr = first; rr < r; rr++) if (!leaf.includes(rr)) put(rr, c, { v: '', s: { bold: true } });
      put(r, c, v.showAs === 'pctTotal' ? { ...T(1, 'percent', 1) } : T(''));
    });
  } else {
    const v = values[0] ?? null;
    const cf = fIdx(cols[0]);
    const colItems = distinct(src, cf, recs);
    let r = at.r;
    put(r, at.c, H(v ? valueLabel(v) : ''));
    put(r, at.c + 1, H('Column Labels'));
    for (let j = 2; j <= colItems.length + 1; j++) put(r, at.c + j, H(''));
    r++;
    put(r, at.c, H(rows.length ? 'Row Labels' : ''));
    colItems.forEach((ci, j) => put(r, at.c + 1 + j, H(ci.text || BLANK_LABEL)));
    put(r, at.c + 1 + colItems.length, H('Grand Total'));
    r++;
    const line = (rs: typeof recs, label: string, total: boolean) => {
      put(r, at.c, total ? T(label) : { v: label });
      colItems.forEach((ci, j) => {
        const sub = rs.filter((x) => x.text[cf] === ci.text);
        if (v && sub.length) put(r, at.c + 1 + j, cellOf(pick(sub, v.field), v, total));
        else if (total) put(r, at.c + 1 + j, T(''));
      });
      if (v) put(r, at.c + 1 + colItems.length, cellOf(pick(rs, v.field), v, true));
      r++;
    };
    if (rows.length) {
      const fi = fIdx(rows[0]);
      for (const item of distinct(src, fi, recs)) line(recs.filter((x) => x.text[fi] === item.text), item.text || BLANK_LABEL, false);
    }
    line(recs, 'Grand Total', true);
  }

  let r1 = Infinity;
  let c1 = Infinity;
  let r2 = -1;
  let c2 = -1;
  for (const k of grid.keys()) {
    const [r, c] = k.split(',').map(Number);
    r1 = Math.min(r1, r);
    c1 = Math.min(c1, c);
    r2 = Math.max(r2, r);
    c2 = Math.max(c2, c);
  }
  const out: Rng = { r1, c1, r2, c2 };
  const changes: Change[] = [...grid.entries()].map(([k, cell]) => {
    const [r, c] = k.split(',').map(Number);
    return [r, c, cell];
  });
  return { changes, out };
}

/** Rewrite a pivot's cells on its sheet from the source sheet. */
export function refreshPivot(target: Sheet, source: Sheet, def: PivotDef): Sheet {
  const cells = { ...target.cells };
  if (def.out) for (let r = def.out.r1; r <= def.out.r2; r++) for (let c = def.out.c1; c <= def.out.c2; c++) delete cells[key(r, c)];
  const { changes, out } = computePivot(readSource(source, def.source.range), def);
  for (const [r, c, cell] of changes) if (cell) cells[key(r, c)] = cell;
  const pivots = (target.pivots ?? []).map((p) => (p.id === def.id ? { ...def, out } : p));
  return { ...target, cells, pivots };
}
