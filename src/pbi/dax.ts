/**
 * A small DAX engine for the practice: it builds the loaded model from the .pbix (queries after
 * Close & Apply, calculated tables and columns) and evaluates measures in filter context, the way
 * a visual, a slicer or CALCULATE sets it. It covers the functions the course teaches; anything
 * else gives the error Power BI would ("Failed to resolve name…").
 */
import { fromSerial, MONTHS, runSteps, serial, type Col, type DType, type Measure, type Pbix, type Rel, type Val } from './model';

export class DaxError extends Error {}

/* ------------------------------------------------------------------- model */

export interface MTable {
  name: string;
  cols: Col[];
  rows: Val[][];
  calc: boolean;
}

export interface Model {
  pbix: Pbix;
  tables: MTable[];
  rels: Rel[];
  measures: Measure[];
  /** Problems found while building (a calculated column that fails…) */
  errors: string[];
}

const lc = (s: string) => s.toLowerCase();
const cache = new WeakMap<Pbix, Model>();

export const findTable = (m: Model, name: string) => m.tables.find((t) => lc(t.name) === lc(name));
export const colIx = (t: MTable, name: string) => t.cols.findIndex((c) => lc(c.name) === lc(name));
export const findMeasure = (m: Model, name: string) => m.measures.find((x) => lc(x.name) === lc(name));

export function buildModel(p: Pbix): Model {
  const hit = cache.get(p);
  if (hit) return hit;
  const m: Model = { pbix: p, tables: [], rels: [], measures: p.measures, errors: [] };
  for (const q of p.queries) {
    if (!q.load || !q.applied) continue;
    const r = runSteps(q.source, q.applied);
    if (r.error) {
      m.errors.push(`${q.name}: ${r.error}`);
      continue;
    }
    m.tables.push({ name: q.name, cols: r.cols.map((c) => ({ ...c, type: c.type === 'any' ? 'text' : c.type })), rows: r.rows.map((row) => row.map((v) => (v === undefined ? null : v))), calc: false });
  }
  for (const ct of p.calcTables) {
    try {
      const tv = evalTable(m, ct.expr);
      m.tables.push({ name: ct.name, cols: tv.cols.map((c) => ({ name: c.name, type: c.type })), rows: tv.rows, calc: true });
    } catch (e) {
      m.errors.push(`${ct.name}: ${(e as Error).message}`);
    }
  }
  m.rels = p.rels.filter((r) => {
    const a = findTable(m, r.one.table);
    const b = findTable(m, r.many.table);
    return a && b && colIx(a, r.one.col) >= 0 && colIx(b, r.many.col) >= 0;
  });
  for (const cc of p.calcCols) {
    const t = findTable(m, cc.table);
    if (!t) continue;
    try {
      const vals = calcColumn(m, t, cc.expr);
      t.cols.push({ name: cc.name, type: typeOf(vals) });
      t.rows.forEach((r, i) => r.push(vals[i]));
    } catch (e) {
      m.errors.push(`${cc.table}[${cc.name}]: ${(e as Error).message}`);
    }
  }
  cache.set(p, m);
  return m;
}

function typeOf(vals: Val[]): DType {
  const nn = vals.filter((v) => v !== null);
  if (nn.length && nn.every((v) => typeof v === 'number')) return nn.every((v) => Number.isInteger(v)) ? 'whole' : 'decimal';
  return 'text';
}

/* ----------------------------------------------------------------- filters */

/** A filter on a table: some of its rows, or the values of one column. */
export interface Filt {
  table: string;
  col?: string;
  rows?: Set<number>;
  vals?: Set<string>;
}

export const vkey = (v: Val | boolean | undefined) => (v === null || v === undefined || v === '' ? '\u0000' : typeof v === 'number' ? `n${v}` : typeof v === 'boolean' ? `b${v}` : `s${v.toLowerCase()}`);

const visCache = new WeakMap<Filt[], Map<string, number[]>>();

/** The rows of a table that the filters (and relationships) leave visible. */
export function visibleRows(m: Model, filters: Filt[], table: string, path: string[] = []): number[] {
  let byT = visCache.get(filters);
  if (!byT) visCache.set(filters, (byT = new Map()));
  const ck = `${lc(table)}|${path.join(',')}`;
  const hit = byT.get(ck);
  if (hit) return hit;
  const t = findTable(m, table)!;
  let rows = t.rows.map((_, i) => i);
  for (const f of filters) {
    if (lc(f.table) !== lc(t.name)) continue;
    if (f.rows) rows = rows.filter((i) => f.rows!.has(i));
    else if (f.col && f.vals) {
      const c = colIx(t, f.col);
      if (c >= 0) rows = rows.filter((i) => f.vals!.has(vkey(t.rows[i][c])));
    }
  }
  const here = [...path, lc(t.name)];
  for (const r of m.rels) {
    if (!r.active) continue;
    let other: string | null = null;
    let mine = '';
    let theirs = '';
    if (lc(r.many.table) === lc(t.name)) [other, mine, theirs] = [r.one.table, r.many.col, r.one.col];
    else if (r.cross === 'both' && lc(r.one.table) === lc(t.name)) [other, mine, theirs] = [r.many.table, r.one.col, r.many.col];
    if (!other || here.includes(lc(other))) continue;
    const o = findTable(m, other)!;
    const ov = visibleRows(m, filters, other, here);
    if (ov.length === o.rows.length) continue;
    const oc = colIx(o, theirs);
    const keys = new Set(ov.map((i) => vkey(o.rows[i][oc])));
    const mc = colIx(t, mine);
    rows = rows.filter((i) => keys.has(vkey(t.rows[i][mc])));
  }
  byT.set(ck, rows);
  return rows;
}

/* ------------------------------------------------------------------ parser */

type Node =
  | { k: 'num'; v: number }
  | { k: 'str'; v: string }
  | { k: 'col'; table?: string; col: string }
  | { k: 'tbl'; name: string }
  | { k: 'call'; fn: string; args: Node[] }
  | { k: 'bin'; op: string; l: Node; r: Node }
  | { k: 'neg'; e: Node }
  | { k: 'let'; vars: [string, Node][]; body: Node };

interface Tok {
  t: 'num' | 'str' | 'id' | 'qt' | 'br' | 'op' | 'end';
  v: string;
}

function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      const m = /^[0-9]*\.?[0-9]+(e[+-]?[0-9]+)?/i.exec(src.slice(i))!;
      out.push({ t: 'num', v: m[0] });
      i += m[0].length;
      continue;
    }
    if (c === '"') {
      let s = '';
      i++;
      while (i < src.length) {
        if (src[i] === '"' && src[i + 1] === '"') {
          s += '"';
          i += 2;
        } else if (src[i] === '"') break;
        else s += src[i++];
      }
      if (src[i] !== '"') throw new DaxError('The string is missing its closing quotation mark (").');
      i++;
      out.push({ t: 'str', v: s });
      continue;
    }
    if (c === "'") {
      const j = src.indexOf("'", i + 1);
      if (j < 0) throw new DaxError("The table name is missing its closing quote (').");
      out.push({ t: 'qt', v: src.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    if (c === '[') {
      const j = src.indexOf(']', i + 1);
      if (j < 0) throw new DaxError('A column or measure name is missing its closing bracket (]).');
      out.push({ t: 'br', v: src.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    const op = /^(<>|<=|>=|==|&&|\|\||[-+*/^&=<>(),])/.exec(src.slice(i));
    if (op) {
      out.push({ t: 'op', v: op[0] });
      i += op[0].length;
      continue;
    }
    const id = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(src.slice(i));
    if (id) {
      out.push({ t: 'id', v: id[0] });
      i += id[0].length;
      continue;
    }
    throw new DaxError(`The syntax for '${c}' is incorrect.`);
  }
  out.push({ t: 'end', v: '' });
  return out;
}

const PREC: Record<string, number> = { '||': 1, '&&': 2, '=': 3, '==': 3, '<>': 3, '<': 3, '>': 3, '<=': 3, '>=': 3, '&': 4, '+': 5, '-': 5, '*': 6, '/': 6, '^': 7 };

export function parse(src: string): Node {
  const toks = lex(src);
  let p = 0;
  const peek = () => toks[p];
  const take = () => toks[p++];
  const expect = (v: string) => {
    const t = take();
    if (t.v !== v || t.t !== 'op') throw new DaxError(t.t === 'end' ? `The expression is incomplete: a '${v}' is missing.` : `The syntax for '${t.v}' is incorrect.`);
  };
  function expr(min = 0): Node {
    let l = unary();
    for (;;) {
      const t = peek();
      const pr = t.t === 'op' ? PREC[t.v] : undefined;
      if (pr === undefined || pr < min) break;
      take();
      const r = expr(pr + 1);
      l = { k: 'bin', op: t.v === '==' ? '=' : t.v, l, r };
    }
    return l;
  }
  function unary(): Node {
    const t = peek();
    if (t.t === 'op' && t.v === '-') {
      take();
      return { k: 'neg', e: unary() };
    }
    if (t.t === 'op' && t.v === '+') {
      take();
      return unary();
    }
    return primary();
  }
  function primary(): Node {
    const t = take();
    switch (t.t) {
      case 'num':
        return { k: 'num', v: Number(t.v) };
      case 'str':
        return { k: 'str', v: t.v };
      case 'br':
        return { k: 'col', col: t.v };
      case 'qt':
        if (peek().t === 'br') return { k: 'col', table: t.v, col: take().v };
        return { k: 'tbl', name: t.v };
      case 'id': {
        const up = t.v.toUpperCase();
        if (up === 'VAR') {
          const vars: [string, Node][] = [];
          let name = t;
          for (;;) {
            const n = take();
            if (n.t !== 'id') throw new DaxError(`The syntax for '${n.v}' is incorrect.`);
            expect('=');
            vars.push([n.v, expr()]);
            name = take();
            if (name.t === 'id' && name.v.toUpperCase() === 'VAR') continue;
            if (name.t === 'id' && name.v.toUpperCase() === 'RETURN') break;
            throw new DaxError('A VAR needs a RETURN after it.');
          }
          return { k: 'let', vars, body: expr() };
        }
        if (peek().t === 'br') return { k: 'col', table: t.v, col: take().v };
        if (peek().t === 'op' && peek().v === '(') {
          take();
          const args: Node[] = [];
          if (!(peek().t === 'op' && peek().v === ')')) {
            for (;;) {
              args.push(expr());
              const n = take();
              if (n.t === 'op' && n.v === ')') break;
              if (!(n.t === 'op' && n.v === ',')) throw new DaxError(n.t === 'end' ? "The expression is incomplete: a ')' is missing." : `The syntax for '${n.v}' is incorrect.`);
            }
          } else take();
          return { k: 'call', fn: up, args };
        }
        if (up === 'TRUE' || up === 'FALSE') return { k: 'call', fn: up, args: [] };
        return { k: 'tbl', name: t.v };
      }
      case 'op':
        if (t.v === '(') {
          const e = expr();
          expect(')');
          return e;
        }
        throw new DaxError(`The syntax for '${t.v}' is incorrect.`);
      default:
        throw new DaxError('The expression is incomplete.');
    }
  }
  const e = expr();
  if (peek().t !== 'end') throw new DaxError(`The syntax for '${peek().v}' is incorrect.`);
  return e;
}

/* --------------------------------------------------------------- evaluation */

export interface TCol {
  name: string;
  type: DType;
  /** The model column the values come from, for filtering */
  from?: { table: string; col: string };
}

export interface TableVal {
  cols: TCol[];
  rows: Val[][];
  /** Rows of a model table, by index */
  base?: { table: string; idx: number[] };
}

type Scalar = Val | boolean;
type Res = Scalar | TableVal;

interface RowCtx {
  tv: TableVal;
  r: number;
}

interface Ctx {
  filters: Filt[];
  rows: RowCtx[];
  vars: Map<string, Res>;
  depth: number;
}

const isTable = (x: Res): x is TableVal => typeof x === 'object' && x !== null && 'cols' in x;

function baseTable(m: Model, name: string): TableVal {
  const t = findTable(m, name);
  if (!t) throw new DaxError(`Failed to resolve name '${name}'. It is not a valid table, variable, or function name.`);
  return { cols: t.cols.map((c) => ({ ...c, from: { table: t.name, col: c.name } })), rows: t.rows, base: { table: t.name, idx: t.rows.map((_, i) => i) } };
}

function visibleTable(m: Model, ctx: Ctx, name: string): TableVal {
  const all = baseTable(m, name);
  const idx = visibleRows(m, ctx.filters, all.base!.table);
  return { cols: all.cols, rows: idx.map((i) => all.rows[i]), base: { table: all.base!.table, idx } };
}

function colRef(m: Model, n: Extract<Node, { k: 'col' }>, ctx: Ctx): { table: MTable; c: number } {
  let tname = n.table;
  if (!tname) {
    // [Column] with no table: the innermost row context that has it.
    for (let i = ctx.rows.length - 1; i >= 0; i--) {
      const col = ctx.rows[i].tv.cols.find((c) => lc(c.name) === lc(n.col));
      if (col?.from) {
        tname = col.from.table;
        break;
      }
    }
    if (!tname) throw new DaxError(`Column '${n.col}' needs its table: write it as Table[${n.col}].`);
  }
  const t = findTable(m, tname);
  if (!t) throw new DaxError(`Failed to resolve name '${tname}'. It is not a valid table, variable, or function name.`);
  const c = colIx(t, n.col);
  if (c < 0) throw new DaxError(`Column '${n.col}' in table '${t.name}' cannot be found or may not be used in this expression.`);
  return { table: t, c };
}

/** The values of a column under the filters. */
function colValues(m: Model, n: Node, ctx: Ctx): { vals: Val[]; table: MTable; c: number } {
  if (n.k !== 'col') throw new DaxError('This function takes a column, such as Output[Pieces].');
  const { table, c } = colRef(m, n, ctx);
  const idx = visibleRows(m, ctx.filters, table.name);
  return { vals: idx.map((i) => table.rows[i][c]), table, c };
}

const num = (v: Res, fn: string): number | null => {
  if (v === null || v === '') return null;
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (isTable(v)) throw new DaxError(`${fn}: a table of multiple values was supplied where a single value was expected.`);
  const n = Number(v);
  if (!isFinite(n)) throw new DaxError(`Cannot convert value '${v}' of type Text to type Number.`);
  return n;
};
const truthy = (v: Res) => !!(typeof v === 'string' ? v : v);

/** Turn the row context into filters (context transition): CALCULATE and measure references do this. */
function transition(ctx: Ctx): Filt[] {
  if (!ctx.rows.length) return ctx.filters;
  const out = [...ctx.filters];
  for (const rc of ctx.rows) {
    if (rc.tv.base) out.push({ table: rc.tv.base.table, rows: new Set([rc.tv.base.idx[rc.r]]) });
    else
      rc.tv.cols.forEach((c, i) => {
        if (c.from) out.push({ table: c.from.table, col: c.from.col, vals: new Set([vkey(rc.tv.rows[rc.r][i])]) });
      });
  }
  return out;
}

function evalMeasure(m: Model, ms: Measure, ctx: Ctx): Scalar {
  if (ctx.depth > 24) throw new DaxError(`A circular dependency was detected: ${ms.name}.`);
  const r = ev(m, parse(ms.expr), { filters: transition(ctx), rows: [], vars: new Map(), depth: ctx.depth + 1 });
  if (isTable(r)) throw new DaxError(`The measure '${ms.name}' returns a table, but a measure must return a single value.`);
  return r;
}

const dateOf = (v: Res) => {
  const n = num(v, 'date');
  return n === null ? null : fromSerial(Math.floor(n));
};

/** WEEKNUM with return type 1 (weeks start Sunday) or 2 (Monday). */
function weeknum(n: number, type: number) {
  const { y } = fromSerial(n);
  const jan1 = serial(y, 1, 1);
  const start = type === 2 ? 1 : 0;
  const off = (fromSerial(jan1).dow - start + 7) % 7;
  return Math.floor((n - jan1 + off) / 7) + 1;
}

const SHORT = MONTHS.map((x) => x.slice(0, 3));
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatDax(v: Scalar, f: string): string {
  if (v === null) return '';
  if (typeof v === 'number' && /[ymd]/i.test(f) && !/[0#]/.test(f)) {
    const d = fromSerial(Math.floor(v));
    return f.replace(/yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d/gi, (t) => {
      const u = t.toLowerCase();
      if (u === 'yyyy') return String(d.y);
      if (u === 'yy') return String(d.y).slice(2);
      if (u === 'mmmm') return MONTHS[d.m - 1];
      if (u === 'mmm') return SHORT[d.m - 1];
      if (u === 'mm') return String(d.m).padStart(2, '0');
      if (u === 'm') return String(d.m);
      if (u === 'dddd') return DAYS[d.dow];
      if (u === 'ddd') return DAYS[d.dow].slice(0, 3);
      if (u === 'dd') return String(d.d).padStart(2, '0');
      return String(d.d);
    });
  }
  if (typeof v === 'number') {
    const pct = f.includes('%');
    const dp = (/\.(0+)/.exec(f)?.[1].length ?? 0);
    const x = pct ? v * 100 : v;
    const s = f.includes(',') ? x.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) : x.toFixed(dp);
    return pct ? `${s}%` : s;
  }
  return String(v);
}

/** The single column a True/False filter tests, e.g. Line[Line] = "L02". */
function filterColumn(n: Node, out: Extract<Node, { k: 'col' }>[] = []): Extract<Node, { k: 'col' }>[] {
  if (n.k === 'col') out.push(n);
  else if (n.k === 'bin') {
    filterColumn(n.l, out);
    filterColumn(n.r, out);
  } else if (n.k === 'neg') filterColumn(n.e, out);
  else if (n.k === 'call') n.args.forEach((a) => filterColumn(a, out));
  return out;
}

const REMOVERS = new Set(['ALL', 'REMOVEFILTERS', 'ALLSELECTED']);

/** CALCULATE's filter arguments, evaluated in the outer context, applied to the filters. */
function calcFilters(m: Model, args: Node[], ctx: Ctx): Filt[] {
  let out = transition(ctx);
  const dt = m.pbix.dateTable;
  for (const a of args) {
    if (a.k === 'call' && REMOVERS.has(a.fn)) {
      if (!a.args.length) out = [];
      for (const x of a.args) {
        if (x.k === 'tbl') out = out.filter((f) => lc(f.table) !== lc(x.name));
        else if (x.k === 'col') {
          const { table } = colRef(m, x, ctx);
          out = out.filter((f) => !(lc(f.table) === lc(table.name) && f.col && lc(f.col) === lc(x.col)));
        }
      }
      continue;
    }
    if (a.k === 'call' && a.fn === 'KEEPFILTERS') {
      out = [...out, ...calcFilters(m, a.args, { ...ctx, rows: [] }).filter((f) => !ctx.filters.includes(f))];
      continue;
    }
    const isBool = a.k === 'bin' && ['=', '<>', '<', '>', '<=', '>=', '&&', '||'].includes(a.op);
    if (isBool || (a.k === 'call' && (a.fn === 'NOT' || a.fn === 'AND' || a.fn === 'OR'))) {
      const cols = filterColumn(a);
      const keys = new Set(cols.map((c) => `${lc(c.table ?? '')}|${lc(c.col)}`));
      if (keys.size !== 1)
        throw new DaxError('The expression contains multiple columns, but only a single column can be used in a True/False expression that is used as a table filter expression.');
      const { table, c } = colRef(m, cols[0], ctx);
      const distinct = [...new Map(table.rows.map((r) => [vkey(r[c]), r[c]])).values()];
      const tv: TableVal = { cols: [{ ...table.cols[c], from: { table: table.name, col: table.cols[c].name } }], rows: distinct.map((v) => [v]) };
      const keep = new Set<string>();
      distinct.forEach((v, i) => {
        if (truthy(ev(m, a, { ...ctx, rows: [...ctx.rows, { tv, r: i }] }) as Scalar)) keep.add(vkey(v));
      });
      const cn = table.cols[c].name;
      out = out.filter((f) => !(lc(f.table) === lc(table.name) && f.col && lc(f.col) === lc(cn)));
      out.push({ table: table.name, col: cn, vals: keep });
      continue;
    }
    const tv = ev(m, a, ctx);
    if (!isTable(tv)) throw new DaxError('CALCULATE needs filters such as Line[Line] = "L02", ALL(Line) or a table.');
    if (tv.base) {
      out = out.filter((f) => lc(f.table) !== lc(tv.base!.table));
      out.push({ table: tv.base.table, rows: new Set(tv.base.idx) });
      continue;
    }
    tv.cols.forEach((col, i) => {
      if (!col.from) return;
      const t = col.from.table;
      const onDate = dt && lc(dt.table) === lc(t);
      out = out.filter((f) => !(lc(f.table) === lc(t) && (onDate || (f.col && lc(f.col) === lc(col.from!.col)))));
      out.push({ table: t, col: col.from.col, vals: new Set(tv.rows.map((r) => vkey(r[i]))) });
    });
  }
  return out;
}

function datesTable(m: Model, n: Node, ctx: Ctx, pick: (vis: number[], all: number[]) => number[]): TableVal {
  if (n.k !== 'col') throw new DaxError("Time intelligence needs a date column, such as 'Date'[Date].");
  const { table, c } = colRef(m, n, ctx);
  const vis = visibleRows(m, ctx.filters, table.name).map((i) => table.rows[i][c]).filter((v): v is number => typeof v === 'number');
  const all = [...new Set(table.rows.map((r) => r[c]).filter((v): v is number => typeof v === 'number'))].sort((a, b) => a - b);
  return { cols: [{ name: table.cols[c].name, type: 'date', from: { table: table.name, col: table.cols[c].name } }], rows: pick(vis, all).map((v) => [v]) };
}

function aggregate(fn: string, vals: Val[]): Scalar {
  const nums = vals.filter((v): v is number => typeof v === 'number');
  switch (fn) {
    case 'SUM':
      return nums.length ? nums.reduce((a, b) => a + b, 0) : null;
    case 'AVERAGE':
      return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
    case 'MIN':
      return nums.length ? Math.min(...nums) : null;
    case 'MAX':
      return nums.length ? Math.max(...nums) : null;
    case 'COUNT':
      return nums.length || null;
    case 'COUNTA':
      return vals.filter((v) => v !== null && v !== '').length || null;
    case 'DISTINCTCOUNT':
      return new Set(vals.map(vkey)).size || null;
  }
  return null;
}

function ev(m: Model, n: Node, ctx: Ctx): Res {
  switch (n.k) {
    case 'num':
      return n.v;
    case 'str':
      return n.v;
    case 'neg': {
      const v = num(ev(m, n.e, ctx), '-');
      return v === null ? null : -v;
    }
    case 'let': {
      const vars = new Map(ctx.vars);
      for (const [k, e] of n.vars) vars.set(lc(k), ev(m, e, { ...ctx, vars }));
      return ev(m, n.body, { ...ctx, vars });
    }
    case 'tbl': {
      const v = ctx.vars.get(lc(n.name));
      if (v !== undefined) return v;
      return visibleTable(m, ctx, n.name);
    }
    case 'col': {
      if (!n.table) {
        const v = ctx.vars.get(lc(n.col));
        if (v !== undefined) return v;
        // A bare [Name]: a column of the row context, else a measure.
        for (let i = ctx.rows.length - 1; i >= 0; i--) {
          const rc = ctx.rows[i];
          const ci = rc.tv.cols.findIndex((c) => lc(c.name) === lc(n.col));
          if (ci >= 0) return rc.tv.rows[rc.r][ci];
        }
        const ms = findMeasure(m, n.col);
        if (ms) return evalMeasure(m, ms, ctx);
        throw new DaxError(`The value for '${n.col}' cannot be determined. Either the column doesn't exist, or there is no current row for this column.`);
      }
      const t = findTable(m, n.table);
      if (!t) throw new DaxError(`Failed to resolve name '${n.table}'. It is not a valid table, variable, or function name.`);
      if (colIx(t, n.col) < 0) {
        const ms = findMeasure(m, n.col);
        if (ms) return evalMeasure(m, ms, ctx);
        throw new DaxError(`Column '${n.col}' in table '${t.name}' cannot be found or may not be used in this expression.`);
      }
      for (let i = ctx.rows.length - 1; i >= 0; i--) {
        const rc = ctx.rows[i];
        const ci = rc.tv.cols.findIndex((c) => c.from && lc(c.from.table) === lc(t.name) && lc(c.from.col) === lc(n.col));
        if (ci >= 0) return rc.tv.rows[rc.r][ci];
      }
      throw new DaxError(`A single value for column '${n.col}' in table '${t.name}' cannot be determined. Use an aggregation such as SUM, or a measure.`);
    }
    case 'bin': {
      if (n.op === '&&' || n.op === '||') {
        const l = truthy(ev(m, n.l, ctx) as Scalar);
        if (n.op === '&&' && !l) return false;
        if (n.op === '||' && l) return true;
        return truthy(ev(m, n.r, ctx) as Scalar);
      }
      const a = ev(m, n.l, ctx);
      const b = ev(m, n.r, ctx);
      if (isTable(a) || isTable(b)) throw new DaxError('A table of multiple values was supplied where a single value was expected.');
      if (n.op === '&') return `${a ?? ''}${b ?? ''}`;
      if (['=', '<>', '<', '>', '<=', '>='].includes(n.op)) {
        const x = typeof a === 'string' && typeof b === 'string' ? a.toLowerCase() : a === null ? (typeof b === 'string' ? '' : 0) : a;
        const y = typeof a === 'string' && typeof b === 'string' ? b.toLowerCase() : b === null ? (typeof a === 'string' ? '' : 0) : b;
        switch (n.op) {
          case '=':
            return x === y;
          case '<>':
            return x !== y;
          case '<':
            return (x as number) < (y as number);
          case '>':
            return (x as number) > (y as number);
          case '<=':
            return (x as number) <= (y as number);
          default:
            return (x as number) >= (y as number);
        }
      }
      const x = num(a, n.op);
      const y = num(b, n.op);
      if (x === null && y === null) return null;
      switch (n.op) {
        case '+':
          return (x ?? 0) + (y ?? 0);
        case '-':
          return (x ?? 0) - (y ?? 0);
        case '*':
          return x === null || y === null ? null : x * y;
        case '/':
          if (!y) return x === null ? null : Infinity;
          return (x ?? 0) / y;
        default:
          return Math.pow(x ?? 0, y ?? 0);
      }
    }
    case 'call':
      return call(m, n, ctx);
  }
}

function call(m: Model, n: Extract<Node, { k: 'call' }>, ctx: Ctx): Res {
  const A = n.args;
  const arity = (min: number, max = min) => {
    if (A.length < min || A.length > max)
      throw new DaxError(`Too ${A.length < min ? 'few' : 'many'} arguments were passed to the ${n.fn} function. The ${A.length < min ? 'minimum' : 'maximum'} argument count for the function is ${A.length < min ? min : max}.`);
  };
  const sc = (i: number) => {
    const v = ev(m, A[i], ctx);
    if (isTable(v)) throw new DaxError(`${n.fn}: a table of multiple values was supplied where a single value was expected.`);
    return v;
  };
  const tab = (i: number) => {
    const v = ev(m, A[i], ctx);
    if (!isTable(v)) throw new DaxError(`${n.fn} needs a table as its first argument, such as Output.`);
    return v;
  };
  const iterate = (tv: TableVal, i: number) => tv.rows.map((_, r) => ev(m, A[i], { ...ctx, rows: [...ctx.rows, { tv, r }] }) as Scalar);
  switch (n.fn) {
    case 'TRUE':
      return true;
    case 'FALSE':
      return false;
    case 'BLANK':
      return null;
    case 'SUM':
    case 'AVERAGE':
    case 'COUNT':
    case 'COUNTA':
    case 'DISTINCTCOUNT':
      arity(1);
      if (A[0].k !== 'col') throw new DaxError(`The ${n.fn} function only accepts a column reference as an argument.`);
      {
        const { vals, table, c } = colValues(m, A[0], ctx);
        if ((n.fn === 'SUM' || n.fn === 'AVERAGE') && table.cols[c].type === 'text')
          throw new DaxError(`The function ${n.fn} cannot work with values of type String.`);
        return aggregate(n.fn, vals);
      }
    case 'MIN':
    case 'MAX':
      arity(1, 2);
      if (A.length === 2) {
        const a = num(sc(0), n.fn);
        const b = num(sc(1), n.fn);
        if (a === null) return b;
        if (b === null) return a;
        return n.fn === 'MIN' ? Math.min(a, b) : Math.max(a, b);
      }
      return aggregate(n.fn, colValues(m, A[0], ctx).vals);
    case 'COUNTROWS':
      arity(1);
      return tab(0).rows.length || null;
    case 'SUMX':
    case 'AVERAGEX':
    case 'MINX':
    case 'MAXX':
    case 'COUNTX': {
      arity(2);
      const vals = iterate(tab(0), 1) as Val[];
      return aggregate(n.fn === 'COUNTX' ? 'COUNT' : n.fn.slice(0, -1), vals);
    }
    case 'DIVIDE': {
      arity(2, 3);
      const a = num(sc(0), n.fn);
      const b = num(sc(1), n.fn);
      if (!b) return A[2] ? sc(2) : null;
      return a === null ? null : a / b;
    }
    case 'IF': {
      arity(2, 3);
      return truthy(sc(0)) ? sc(1) : A[2] ? sc(2) : null;
    }
    case 'AND':
      arity(2);
      return truthy(sc(0)) && truthy(sc(1));
    case 'OR':
      arity(2);
      return truthy(sc(0)) || truthy(sc(1));
    case 'NOT':
      arity(1);
      return !truthy(sc(0));
    case 'ISBLANK':
      arity(1);
      return sc(0) === null;
    case 'ABS': {
      arity(1);
      const v = num(sc(0), n.fn);
      return v === null ? null : Math.abs(v);
    }
    case 'ROUND': {
      arity(2);
      const v = num(sc(0), n.fn);
      const d = num(sc(1), n.fn) ?? 0;
      return v === null ? null : Math.round(v * 10 ** d) / 10 ** d;
    }
    case 'RELATED': {
      arity(1);
      if (A[0].k !== 'col' || !A[0].table) throw new DaxError('RELATED takes a column from another table, such as RELATED(Style[SAM]).');
      const target = findTable(m, A[0].table);
      if (!target) throw new DaxError(`Failed to resolve name '${A[0].table}'. It is not a valid table, variable, or function name.`);
      const tc = colIx(target, A[0].col);
      if (tc < 0) throw new DaxError(`Column '${A[0].col}' in table '${target.name}' cannot be found or may not be used in this expression.`);
      const rc = [...ctx.rows].reverse().find((x) => x.tv.base);
      if (!rc) throw new DaxError('RELATED needs a row: use it inside SUMX or a calculated column.');
      // Walk many → one, up to two steps (fact → dimension → its dimension).
      const walk = (tname: string, row: Val[], seen: string[]): Val | undefined => {
        if (lc(tname) === lc(target.name)) return row[tc];
        for (const r of m.rels) {
          if (!r.active || lc(r.many.table) !== lc(tname) || seen.includes(lc(r.one.table))) continue;
          const t = findTable(m, tname)!;
          const o = findTable(m, r.one.table)!;
          const key = vkey(row[colIx(t, r.many.col)]);
          const oc = colIx(o, r.one.col);
          const orow = o.rows.find((x) => vkey(x[oc]) === key);
          if (!orow) {
            if (lc(o.name) === lc(target.name)) return null;
            continue;
          }
          const v = walk(o.name, orow, [...seen, lc(o.name)]);
          if (v !== undefined) return v;
        }
        return undefined;
      };
      const t0 = rc.tv.base!.table;
      const v = walk(t0, rc.tv.rows[rc.r], [lc(t0)]);
      if (v === undefined) throw new DaxError(`The column '${target.name}[${A[0].col}]' either doesn't exist or doesn't have a relationship to any table available in the current context.`);
      return v;
    }
    case 'CALCULATE': {
      if (!A.length) arity(1);
      const filters = calcFilters(m, A.slice(1), ctx);
      const v = ev(m, A[0], { filters, rows: [], vars: ctx.vars, depth: ctx.depth + 1 });
      if (isTable(v)) throw new DaxError('CALCULATE returns a single value; use CALCULATETABLE for a table.');
      return v;
    }
    case 'CALCULATETABLE': {
      const filters = calcFilters(m, A.slice(1), ctx);
      const v = ev(m, A[0], { filters, rows: [], vars: ctx.vars, depth: ctx.depth + 1 });
      if (!isTable(v)) throw new DaxError('CALCULATETABLE needs a table expression as its first argument.');
      return v;
    }
    case 'ALL':
    case 'REMOVEFILTERS':
    case 'ALLSELECTED': {
      arity(1, 9);
      if (A[0].k === 'tbl') return baseTable(m, A[0].name);
      if (A[0].k !== 'col') throw new DaxError(`${n.fn} takes a table or a column.`);
      const { table, c } = colRef(m, A[0], ctx);
      const vals = [...new Map(table.rows.map((r) => [vkey(r[c]), r[c]])).values()];
      return { cols: [{ ...table.cols[c], from: { table: table.name, col: table.cols[c].name } }], rows: vals.map((v) => [v]) };
    }
    case 'VALUES':
    case 'DISTINCT': {
      arity(1);
      if (A[0].k === 'tbl') return visibleTable(m, ctx, A[0].name);
      const { vals, table, c } = colValues(m, A[0], ctx);
      const d = [...new Map(vals.map((v) => [vkey(v), v])).values()];
      return { cols: [{ ...table.cols[c], from: { table: table.name, col: table.cols[c].name } }], rows: d.map((v) => [v]) };
    }
    case 'SELECTEDVALUE':
    case 'HASONEVALUE': {
      arity(1, 2);
      const d = [...new Set(colValues(m, A[0], ctx).vals)];
      if (n.fn === 'HASONEVALUE') return d.length === 1;
      return d.length === 1 ? d[0] : A[1] ? sc(1) : null;
    }
    case 'FILTER': {
      arity(2);
      const tv = tab(0);
      const keep = iterate(tv, 1).map(truthy);
      return { cols: tv.cols, rows: tv.rows.filter((_, i) => keep[i]), base: tv.base && { table: tv.base.table, idx: tv.base.idx.filter((_, i) => keep[i]) } };
    }
    case 'DATE': {
      arity(3);
      return serial(num(sc(0), n.fn) ?? 1900, num(sc(1), n.fn) ?? 1, num(sc(2), n.fn) ?? 1);
    }
    case 'YEAR':
    case 'MONTH':
    case 'DAY': {
      arity(1);
      const d = dateOf(sc(0));
      return d === null ? null : n.fn === 'YEAR' ? d.y : n.fn === 'MONTH' ? d.m : d.d;
    }
    case 'WEEKDAY': {
      arity(1, 2);
      const d = dateOf(sc(0));
      const t = A[1] ? (num(sc(1), n.fn) ?? 1) : 1;
      return d === null ? null : t === 2 ? ((d.dow + 6) % 7) + 1 : d.dow + 1;
    }
    case 'WEEKNUM': {
      arity(1, 2);
      const v = num(sc(0), n.fn);
      return v === null ? null : weeknum(Math.floor(v), A[1] ? (num(sc(1), n.fn) ?? 1) : 1);
    }
    case 'FORMAT':
      arity(2);
      return formatDax(sc(0), String(sc(1) ?? ''));
    case 'CALENDAR': {
      arity(2);
      const a = num(sc(0), n.fn);
      const b = num(sc(1), n.fn);
      if (a === null || b === null || b < a) throw new DaxError('The start date in CALENDAR function can not be later than the end date.');
      if (b - a > 366 * 30) throw new DaxError('CALENDAR: keep the date range to a few years.');
      return { cols: [{ name: 'Date', type: 'date' }], rows: Array.from({ length: b - a + 1 }, (_, i) => [a + i]) };
    }
    case 'CALENDARAUTO': {
      const ds: number[] = [];
      for (const t of m.tables) t.cols.forEach((c, i) => c.type === 'date' && t.rows.forEach((r) => typeof r[i] === 'number' && ds.push(r[i] as number)));
      if (!ds.length) throw new DaxError('CALENDARAUTO found no dates in the model.');
      const lo = fromSerial(Math.min(...ds)).y;
      const hi = fromSerial(Math.max(...ds)).y;
      const a = serial(lo, 1, 1);
      return { cols: [{ name: 'Date', type: 'date' }], rows: Array.from({ length: serial(hi, 12, 31) - a + 1 }, (_, i) => [a + i]) };
    }
    case 'ADDCOLUMNS': {
      if (A.length < 3 || A.length % 2 === 0) throw new DaxError('ADDCOLUMNS takes a table, then pairs of "Name", expression.');
      const tv = tab(0);
      const cols = [...tv.cols];
      const rows = tv.rows.map((r) => [...r]);
      for (let i = 1; i < A.length; i += 2) {
        if (A[i].k !== 'str') throw new DaxError('ADDCOLUMNS: each new column needs a name in quotes, such as "Month".');
        const cur: TableVal = { cols: [...cols], rows, base: tv.base };
        const vals = rows.map((_, r) => ev(m, A[i + 1], { ...ctx, rows: [...ctx.rows, { tv: cur, r }] }) as Val);
        cols.push({ name: (A[i] as { v: string }).v, type: typeOf(vals) });
        rows.forEach((r, j) => r.push(vals[j]));
      }
      return { cols, rows, base: tv.base };
    }
    case 'SUMMARIZECOLUMNS': {
      const lead = A.findIndex((a) => !(a.k === 'col' && a.table));
      const groups = (lead < 0 ? A : A.slice(0, lead)) as Extract<Node, { k: 'col' }>[];
      const rest = A.slice(groups.length);
      if (rest.length % 2) throw new DaxError('SUMMARIZECOLUMNS takes columns, then pairs of "Name", expression.');
      const refs = groups.map((g) => colRef(m, g, ctx));
      let combos: Val[][] = [[]];
      for (const r of refs) {
        const vals = [...new Map(visibleRows(m, ctx.filters, r.table.name).map((i) => [vkey(r.table.rows[i][r.c]), r.table.rows[i][r.c]])).values()];
        combos = combos.flatMap((c) => vals.map((v) => [...c, v]));
      }
      const cols: TCol[] = refs.map((r) => ({ ...r.table.cols[r.c], from: { table: r.table.name, col: r.table.cols[r.c].name } }));
      const out: Val[][] = [];
      for (const c of combos) {
        const filters = [...ctx.filters, ...refs.map((r, i) => ({ table: r.table.name, col: r.table.cols[r.c].name, vals: new Set([vkey(c[i])]) }))];
        const vals = [];
        for (let i = 0; i < rest.length; i += 2) vals.push(ev(m, rest[i + 1], { ...ctx, filters, rows: [] }) as Val);
        if (rest.length && vals.every((v) => v === null)) continue;
        out.push([...c, ...vals]);
      }
      for (let i = 0; i < rest.length; i += 2) cols.push({ name: rest[i].k === 'str' ? (rest[i] as { v: string }).v : `Value${i / 2 + 1}`, type: 'decimal' });
      return { cols, rows: out };
    }
    case 'DATESYTD':
    case 'DATESMTD':
      arity(1, 2);
      return datesTable(m, A[0], ctx, (vis, all) => {
        if (!vis.length) return [];
        const hi = Math.max(...vis);
        const d = fromSerial(hi);
        const lo = n.fn === 'DATESYTD' ? serial(d.y, 1, 1) : serial(d.y, d.m, 1);
        return all.filter((x) => x >= lo && x <= hi);
      });
    case 'SAMEPERIODLASTYEAR':
      arity(1);
      return datesTable(m, A[0], ctx, (vis, all) => {
        const have = new Set(all);
        return [...new Set(vis)]
          .map((v) => {
            const d = fromSerial(v);
            return serial(d.y - 1, d.m, Math.min(d.d, d.m === 2 ? 28 : d.d));
          })
          .filter((x) => have.has(x));
      });
    case 'TOTALYTD':
    case 'TOTALMTD': {
      arity(2, 3);
      const dates = { k: 'call' as const, fn: n.fn === 'TOTALYTD' ? 'DATESYTD' : 'DATESMTD', args: [A[1]] };
      return call(m, { k: 'call', fn: 'CALCULATE', args: [A[0], dates, ...A.slice(2)] }, ctx);
    }
    default:
      throw new DaxError(`Failed to resolve name '${n.fn}'. It is not a valid table, variable, or function name.`);
  }
}

/* --------------------------------------------------------------- public API */

const emptyCtx = (filters: Filt[] = []): Ctx => ({ filters, rows: [], vars: new Map(), depth: 0 });

/** Evaluate a scalar expression (a measure body) under filters. */
export function evalScalar(m: Model, expr: string, filters: Filt[] = []): Val | boolean {
  const v = ev(m, parse(expr), emptyCtx(filters));
  if (isTable(v)) throw new DaxError('The expression refers to multiple columns. Multiple columns cannot be converted to a scalar value.');
  return v;
}

/** Evaluate a table expression (a calculated table, a DAX query). */
export function evalTable(m: Model, expr: string, filters: Filt[] = []): TableVal {
  const v = ev(m, parse(expr), emptyCtx(filters));
  if (!isTable(v)) throw new DaxError('The expression specified in the query is not a valid table expression.');
  return v;
}

/** A calculated column's values, row by row. */
export function calcColumn(m: Model, t: MTable, expr: string): Val[] {
  const node = parse(expr);
  const tv = baseTable(m, t.name);
  return t.rows.map((_, r) => {
    const v = ev(m, node, { ...emptyCtx(), rows: [{ tv, r }] });
    if (isTable(v)) throw new DaxError('A calculated column must return a single value for each row.');
    return typeof v === 'boolean' ? (v ? 'True' : 'False') : v;
  });
}

/** A measure's value under filters; errors come back as the message. */
export function measureValue(m: Model, name: string, filters: Filt[] = []): { v: Val | boolean; error?: string } {
  const ms = findMeasure(m, name);
  if (!ms) return { v: null, error: `Measure '${name}' not found.` };
  try {
    return { v: evalMeasure(m, ms, emptyCtx(filters)) };
  } catch (e) {
    return { v: null, error: (e as Error).message };
  }
}

/** Check an expression without running it on data: syntax and names. */
export function checkExpr(m: Model, expr: string, kind: 'measure' | 'column' | 'table', table?: string): string | null {
  try {
    if (kind === 'table') evalTable(m, expr);
    else if (kind === 'column') calcColumn(m, findTable(m, table!)!, expr);
    else evalScalar(m, expr);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

/** A filter on one value of a column (a bar, a slicer item…). */
export const valueFilter = (table: string, col: string, vals: Val[]): Filt => ({ table, col, vals: new Set(vals.map(vkey)) });

/** Split "Name = expression" as typed in the formula bar. */
export function splitDef(text: string): { name: string; expr: string } | null {
  const i = text.indexOf('=');
  if (i < 0) return null;
  const name = text.slice(0, i).trim().replace(/^'(.*)'$/, '$1');
  const expr = text.slice(i + 1).trim();
  if (!name || !expr) return null;
  return { name, expr };
}

/** The row filter an RLS role puts on a table, for View as. */
export function roleFilters(m: Model, filters: { table: string; expr: string }[]): Filt[] {
  const out: Filt[] = [];
  for (const f of filters) {
    const t = findTable(m, f.table);
    if (!t || !f.expr.trim()) continue;
    const keep = calcColumn(m, t, f.expr);
    out.push({ table: t.name, rows: new Set(keep.map((v, i) => (v && v !== 'False' ? i : -1)).filter((i) => i >= 0)) });
  }
  return out;
}
