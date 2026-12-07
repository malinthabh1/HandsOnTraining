/**
 * A small, dependency-free formula engine: tokenizer, Pratt parser and evaluator.
 * It covers the operators and the functions a beginner course needs, and follows
 * Excel's rules where they teach something (SUM skips numbers stored as text in a
 * range, references shift when copied, errors such as #DIV/0! propagate).
 */
import { colIndex, colName, key } from './addr';
import { hasContent } from './sheet';
import { isError, type CellError, type PivotDef, type Sheet, type TableDef, type Value, type Workbook } from './types';

/* ---------------------------------------------------------------- tokens */

interface Tok {
  t: 'num' | 'str' | 'bool' | 'ref' | 'func' | 'name' | 'err' | 'op' | '(' | ')' | ',' | 'sref';
  /** Structured reference parts: Table[Col] or [@Col] */
  table?: string;
  at?: boolean;
  s: number;
  e: number;
  v?: number | string | boolean;
  r?: number;
  c?: number;
  ar?: boolean;
  ac?: boolean;
  /** Sheet!A1: the sheet named before the reference */
  sheet?: string;
  /** A2#: the whole spilled range of A2 */
  spill?: boolean;
}

export class FormulaSyntaxError extends Error {}

const ERR_LITERALS = ['#DIV/0!', '#NAME?', '#REF!', '#VALUE!', '#N/A', '#NUM!', '#SPILL!', '#CALC!'];

export function tokenize(src: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  let sheetPrefix: string | undefined;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const rest = src.slice(i);
    let m: RegExpExecArray | null;
    if ((m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(rest))) {
      toks.push({ t: 'num', v: parseFloat(m[0]), s: i, e: i + m[0].length });
      i += m[0].length;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      let out = '';
      for (;;) {
        if (j >= src.length) throw new FormulaSyntaxError('Missing closing quote');
        if (src[j] === '"') {
          if (src[j + 1] === '"') {
            out += '"';
            j += 2;
            continue;
          }
          break;
        }
        out += src[j++];
      }
      toks.push({ t: 'str', v: out, s: i, e: j + 1 });
      i = j + 1;
      continue;
    }
    // A2# right after a reference: the spilled range of that cell
    if (ch === '#' && toks.length && toks[toks.length - 1].t === 'ref' && toks[toks.length - 1].e === i) {
      toks[toks.length - 1].spill = true;
      i++;
      continue;
    }
    if (ch === '#') {
      const lit = ERR_LITERALS.find((x) => rest.toUpperCase().startsWith(x));
      if (!lit) throw new FormulaSyntaxError('Unknown error literal');
      toks.push({ t: 'err', v: lit, s: i, e: i + lit.length });
      i += lit.length;
      continue;
    }
    // Structured references to a table column: tblOutput[Qty], [@Qty], tblOutput[@Qty]
    if ((m = /^([A-Za-z_][A-Za-z0-9_]*)?\[(@?)([^[\]]+)\]/.exec(rest))) {
      toks.push({ t: 'sref', v: m[3].trim(), table: m[1], at: m[2] === '@', s: i, e: i + m[0].length });
      i += m[0].length;
      continue;
    }
    // Sheet name before a reference: Data!A1 or 'My data'!A1
    if ((m = /^(?:'((?:[^']|'')+)'|([A-Za-z_][A-Za-z0-9_.]*))!(?=\$?[A-Za-z]{1,3}\$?\d)/.exec(rest))) {
      sheetPrefix = m[1] !== undefined ? m[1].replace(/''/g, "'") : m[2];
      i += m[0].length;
      continue;
    }
    // A cell reference must not run straight into more letters/digits or "(" (e.g. LOG10()).
    if ((m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_(])/.exec(rest))) {
      const r = parseInt(m[4], 10) - 1;
      if (r >= 0 && r < 1048576) {
        toks.push({
          t: 'ref',
          ac: m[1] === '$',
          c: colIndex(m[2]),
          ar: m[3] === '$',
          r,
          s: i,
          e: i + m[0].length,
          ...(sheetPrefix !== undefined ? { sheet: sheetPrefix } : {}),
        });
        sheetPrefix = undefined;
        i += m[0].length;
        continue;
      }
    }
    if ((m = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(rest))) {
      const word = m[0];
      const after = src.slice(i + word.length).trimStart();
      const up = word.toUpperCase();
      if (after.startsWith('(')) toks.push({ t: 'func', v: up, s: i, e: i + word.length });
      else if (up === 'TRUE' || up === 'FALSE')
        toks.push({ t: 'bool', v: up === 'TRUE', s: i, e: i + word.length });
      else toks.push({ t: 'name', v: word, s: i, e: i + word.length });
      i += word.length;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '<>') {
      toks.push({ t: 'op', v: two, s: i, e: i + 2 });
      i += 2;
      continue;
    }
    if ('+-*/^&=<>%:'.includes(ch)) {
      toks.push({ t: 'op', v: ch, s: i, e: i + 1 });
      i++;
      continue;
    }
    if (ch === '(' || ch === ')' || ch === ',') {
      toks.push({ t: ch, s: i, e: i + 1 });
      i++;
      continue;
    }
    throw new FormulaSyntaxError(`Unexpected "${ch}"`);
  }
  return toks;
}

/* ---------------------------------------------------------------- parser */

export type Node =
  | { k: 'num'; v: number }
  | { k: 'str'; v: string }
  | { k: 'bool'; v: boolean }
  | { k: 'err'; v: string }
  | { k: 'ref'; r: number; c: number; sheet?: string; spill?: boolean }
  | { k: 'range'; r1: number; c1: number; r2: number; c2: number; sheet?: string }
  | { k: 'blank' }
  | { k: 'name'; name: string }
  | { k: 'sref'; table?: string; col: string; at: boolean }
  | { k: 'fn'; name: string; args: Node[] }
  | { k: 'bin'; op: string; a: Node; b: Node }
  | { k: 'neg'; a: Node }
  | { k: 'pct'; a: Node };

const BP: Record<string, number> = {
  '=': 1, '<>': 1, '<': 1, '>': 1, '<=': 1, '>=': 1,
  '&': 2,
  '+': 3, '-': 3,
  '*': 4, '/': 4,
  '^': 5,
};

export function parse(src: string): Node {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];

  function prefix(): Node {
    const t = next();
    if (!t) throw new FormulaSyntaxError('Formula ends too early');
    switch (t.t) {
      case 'num':
        return { k: 'num', v: t.v as number };
      case 'str':
        return { k: 'str', v: t.v as string };
      case 'bool':
        return { k: 'bool', v: t.v as boolean };
      case 'err':
        return { k: 'err', v: t.v as string };
      case 'name':
        return { k: 'name', name: t.v as string };
      case 'sref':
        return { k: 'sref', table: t.table, col: t.v as string, at: !!t.at };
      case 'ref': {
        if (peek()?.t === 'op' && peek().v === ':') {
          next();
          const t2 = next();
          if (!t2 || t2.t !== 'ref') throw new FormulaSyntaxError('Incomplete range');
          return {
            k: 'range',
            r1: Math.min(t.r!, t2.r!),
            c1: Math.min(t.c!, t2.c!),
            r2: Math.max(t.r!, t2.r!),
            c2: Math.max(t.c!, t2.c!),
            ...(t.sheet !== undefined ? { sheet: t.sheet } : {}),
          };
        }
        return { k: 'ref', r: t.r!, c: t.c!, ...(t.sheet !== undefined ? { sheet: t.sheet } : {}), ...(t.spill ? { spill: true } : {}) };
      }
      case 'func': {
        if (next()?.t !== '(') throw new FormulaSyntaxError('Expected (');
        const args: Node[] = [];
        if (peek()?.t === ')') {
          next();
        } else {
          for (;;) {
            // An empty argument, as in XLOOKUP(x, a, b, , 0, -1)
            const nx = peek();
            args.push(nx && (nx.t === ',' || nx.t === ')') ? { k: 'blank' } : expr(0));
            const sep = next();
            if (!sep) throw new FormulaSyntaxError('Missing )');
            if (sep.t === ')') break;
            if (sep.t !== ',') throw new FormulaSyntaxError('Expected , or )');
          }
        }
        return { k: 'fn', name: t.v as string, args };
      }
      case '(': {
        const e = expr(0);
        if (next()?.t !== ')') throw new FormulaSyntaxError('Missing )');
        return e;
      }
      case 'op':
        if (t.v === '-') return { k: 'neg', a: expr(6) };
        if (t.v === '+') return expr(6);
        throw new FormulaSyntaxError(`Unexpected ${t.v}`);
      default:
        throw new FormulaSyntaxError(`Unexpected ${t.t}`);
    }
  }

  function expr(minBP: number): Node {
    let left = prefix();
    for (;;) {
      const t = peek();
      if (!t || t.t !== 'op') break;
      const op = t.v as string;
      if (op === '%') {
        if (7 <= minBP) break;
        next();
        left = { k: 'pct', a: left };
        continue;
      }
      const bp = BP[op];
      if (bp === undefined || bp <= minBP) break;
      next();
      left = { k: 'bin', op, a: left, b: expr(bp) };
    }
    return left;
  }

  const ast = expr(0);
  if (p < toks.length) throw new FormulaSyntaxError('Unexpected text after the formula');
  return ast;
}

const astCache = new Map<string, Node | FormulaSyntaxError>();
function parseCached(f: string): Node | FormulaSyntaxError {
  let n = astCache.get(f);
  if (!n) {
    try {
      n = parse(f);
    } catch (e) {
      n = e instanceof FormulaSyntaxError ? e : new FormulaSyntaxError(String(e));
    }
    if (astCache.size > 5000) astCache.clear();
    astCache.set(f, n);
  }
  return n;
}

/** Returns a message when the formula can't be entered, like Excel's "There's a problem" dialog. */
export function formulaProblem(f: string): string | null {
  const n = parseCached(f);
  return n instanceof FormulaSyntaxError ? n.message : null;
}

/* ------------------------------------------------ rewriting formula text */

function rewriteRefs(f: string, fn: (t: Tok) => string): string {
  let toks: Tok[];
  try {
    toks = tokenize(f);
  } catch {
    return f;
  }
  let out = '';
  let last = 0;
  for (const t of toks) {
    if (t.t === 'ref' || t.t === 'func') {
      out += f.slice(last, t.s) + fn(t);
      last = t.e;
    }
  }
  return out + f.slice(last);
}

const refText = (t: Tok, r: number, c: number) =>
  r < 0 || c < 0 ? '#REF!' : `${t.ac ? '$' : ''}${colName(c)}${t.ar ? '$' : ''}${r + 1}`;

/** Move relative references by (dr, dc), as copying or filling a formula does. $ parts stay put. */
export function shiftFormula(f: string, dr: number, dc: number): string {
  return rewriteRefs(f, (t) =>
    t.t === 'func'
      ? (t.v as string)
      : refText(t, t.ar ? t.r! : t.r! + dr, t.ac ? t.c! : t.c! + dc),
  );
}

/** Upper-cases function names and references the way Excel does after you press Enter. */
export function normalizeFormula(f: string): string {
  return shiftFormula(f, 0, 0);
}

/* ------------------------------------------------------------- evaluator */

class RangeV {
  constructor(
    public vals: Value[],
    public rows = vals.length,
    public cols = 1,
    /** Sheet row of the first value (-1 when not from a sheet) */
    public r1 = -1,
  ) {}
  at(i: number, j: number): Value {
    return this.vals[i * this.cols + j] ?? null;
  }
}
type EV = Value | RangeV;

/** Apply fn to every value of an array (or to a single value). */
function mapV(v: EV, fn: (x: Value) => Value): EV {
  if (!(v instanceof RangeV)) return fn(v);
  return new RangeV(v.vals.map(fn), v.rows, v.cols);
}

/** Combine two arrays value by value; a single row, column or value is repeated to fit, like Excel. */
function zipV(a: EV, b: EV, fn: (x: Value, y: Value) => Value): RangeV {
  const A = a instanceof RangeV ? a : new RangeV([a], 1, 1);
  const B = b instanceof RangeV ? b : new RangeV([b], 1, 1);
  const rows = Math.max(A.rows, B.rows);
  const cols = Math.max(A.cols, B.cols);
  const get = (x: RangeV, i: number, j: number): Value => {
    const ii = x.rows === 1 ? 0 : i;
    const jj = x.cols === 1 ? 0 : j;
    return ii < x.rows && jj < x.cols ? x.at(ii, jj) : err('#N/A');
  };
  const vals: Value[] = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) vals.push(fn(get(A, i, j), get(B, i, j)));
  return new RangeV(vals, rows, cols);
}

const err = (e: CellError['error']): CellError => ({ error: e });

export function generalText(n: number): string {
  if (Number.isInteger(n) && Math.abs(n) < 1e11) return String(n);
  const s = parseFloat(n.toPrecision(10));
  return String(s);
}

const NUMERIC_TEXT = /^[+-]?(\d{1,3}(,\d{3})+|\d+)?(\.\d+)?%?$/;

export function looksNumeric(s: string): boolean {
  const t = s.trim();
  return t !== '' && /\d/.test(t) && NUMERIC_TEXT.test(t);
}

export function textToNumber(s: string): number | null {
  if (!looksNumeric(s)) return null;
  const t = s.trim().replace(/,/g, '');
  return t.endsWith('%') ? parseFloat(t.slice(0, -1)) / 100 : parseFloat(t);
}

function toNum(v: Value): number | CellError {
  if (isError(v)) return v;
  if (v === null) return 0;
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const n = textToNumber(v);
  return n === null ? err('#VALUE!') : n;
}

function toText(v: Value): string | CellError {
  if (isError(v)) return v;
  if (v === null) return '';
  if (typeof v === 'number') return generalText(v);
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return v;
}

function toBool(v: Value): boolean | CellError {
  if (isError(v)) return v;
  if (typeof v === 'boolean') return v;
  if (v === null) return false;
  if (typeof v === 'number') return v !== 0;
  const u = v.toUpperCase();
  if (u === 'TRUE') return true;
  if (u === 'FALSE') return false;
  return err('#VALUE!');
}

function typeRank(v: Value): number {
  if (typeof v === 'number' || v === null) return 0;
  if (typeof v === 'string') return 1;
  return 2;
}

function compare(a: Value, b: Value): number {
  // Blank compares as 0 against numbers and "" against text, like Excel.
  if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
  if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
  const ra = typeRank(a);
  const rb = typeRank(b);
  if (ra !== rb) return ra - rb;
  if (typeof a === 'string') {
    const x = a.toLowerCase();
    const y = (b as string).toLowerCase();
    return x < y ? -1 : x > y ? 1 : 0;
  }
  return Number(a) - Number(b);
}

const round = (n: number, d: number) => {
  const f = Math.pow(10, d);
  return Math.round((n + Math.sign(n) * Number.EPSILON) * f) / f;
};

/** Thrown to abandon a speculative calculation that ran into a cell still being calculated. */
const SPECULATION = { speculation: true };

export interface SpillArea {
  r: number;
  c: number;
  rows: number;
  cols: number;
}

export class SheetCalc {
  private cache = new Map<string, Value>();
  private visiting = new Set<string>();
  /** Cells being calculated, innermost last (for [@Col] references) */
  private stack: { r: number; c: number }[] = [];
  /** LET variables and LAMBDA parameters in scope */
  private scopes: Map<string, EV>[] = [];
  /** Dynamic arrays: anchor cell → its result, and spilled cell → its anchor */
  private spills = new Map<string, RangeV>();
  private owner = new Map<string, string>();
  private anchors: string[] | null = null;
  private allPlaced = false;
  private spec = 0;
  private registry: Map<string, SheetCalc>;
  private depth = 0;
  circular = false;

  /** Pass the workbook to use defined names, other sheets (Data!A1) and tables on other sheets. */
  constructor(
    public sheet: Sheet,
    public wb?: Workbook,
    registry?: Map<string, SheetCalc>,
  ) {
    this.registry = registry ?? new Map();
    this.registry.set(sheet.name.toLowerCase(), this);
  }

  /** The calculator of another sheet of the same workbook (shares caches). */
  calcOf(name: string): SheetCalc | null {
    const k = name.toLowerCase();
    if (k === this.sheet.name.toLowerCase()) return this;
    const hit = this.registry.get(k);
    if (hit) return hit;
    const s = this.wb?.sheets.find((x) => x.name.toLowerCase() === k);
    return s ? new SheetCalc(s, this.wb, this.registry) : null;
  }

  value(r: number, c: number): Value {
    const k = key(r, c);
    const hit = this.cache.get(k);
    if (hit !== undefined) return hit;
    const cell = this.sheet.cells[k];
    let v: Value;
    if (!cell || cell.f === undefined) {
      if (cell && hasContent(cell)) v = cell.v ?? null;
      else {
        const s = this.spilledValue(k);
        v = s === undefined ? (cell?.v ?? null) : s;
      }
    } else if (this.visiting.has(k)) {
      if (this.spec > 0) throw SPECULATION;
      this.circular = true;
      return 0;
    } else {
      this.visiting.add(k);
      this.stack.push({ r, c });
      const saved = this.scopes;
      this.scopes = [];
      let res: EV;
      try {
        res = this.evalAny(cell.f);
      } finally {
        this.scopes = saved;
        this.stack.pop();
        this.visiting.delete(k);
      }
      v = this.place(r, c, k, res);
    }
    this.cache.set(k, v);
    return v;
  }

  /** Put a formula's result in its cell; an array spills into the empty cells below and to the right. */
  private place(r: number, c: number, k: string, res: EV): Value {
    if (!(res instanceof RangeV)) return res === null ? 0 : res;
    if (res.vals.length === 1) return res.vals[0] ?? 0;
    if (!res.vals.length) return err('#CALC!');
    const cells: string[] = [];
    for (let i = 0; i < res.rows; i++)
      for (let j = 0; j < res.cols; j++) {
        if (!i && !j) continue;
        const rr = r + i;
        const cc = c + j;
        if (rr >= this.sheet.rows || cc >= this.sheet.cols) return err('#SPILL!');
        const kk = key(rr, cc);
        if (hasContent(this.sheet.cells[kk])) return err('#SPILL!');
        const o = this.owner.get(kk);
        if (o && o !== k) return err('#SPILL!');
        cells.push(kk);
      }
    this.spills.set(k, res);
    for (const kk of cells) this.owner.set(kk, k);
    return res.vals[0] ?? 0;
  }

  /** Make sure every formula has had its chance to spill. */
  private placeAll() {
    if (this.allPlaced) return;
    if (!this.anchors) this.anchors = Object.keys(this.sheet.cells).filter((k) => this.sheet.cells[k].f !== undefined);
    let skipped = false;
    for (const k of this.anchors) {
      if (this.cache.has(k)) continue;
      if (this.visiting.has(k)) {
        skipped = true;
        continue;
      }
      const [r, c] = k.split(',').map(Number);
      this.spec++;
      try {
        this.value(r, c);
      } catch (e) {
        if (e !== SPECULATION) throw e;
        skipped = true;
      } finally {
        this.spec--;
      }
    }
    if (!skipped) this.allPlaced = true;
  }

  private spilledValue(k: string): Value | undefined {
    this.placeAll();
    const a = this.owner.get(k);
    if (!a) return undefined;
    const arr = this.spills.get(a)!;
    const [ar, ac] = a.split(',').map(Number);
    const [r, c] = k.split(',').map(Number);
    const v = arr.at(r - ar, c - ac);
    return v === null ? 0 : v;
  }

  /** Every spilled range on the sheet (for drawing them). */
  spillAreas(): SpillArea[] {
    this.placeAll();
    return [...this.spills.entries()].map(([k, v]) => {
      const [r, c] = k.split(',').map(Number);
      return { r, c, rows: v.rows, cols: v.cols };
    });
  }

  /** The spill a cell belongs to (its anchor or one of its spilled cells). */
  spillAt(r: number, c: number): SpillArea | null {
    const k = key(r, c);
    this.value(r, c);
    const a = this.spills.has(k) ? k : this.owner.get(k);
    if (!a) return null;
    const arr = this.spills.get(a)!;
    const [ar, ac] = a.split(',').map(Number);
    return { r: ar, c: ac, rows: arr.rows, cols: arr.cols };
  }

  private spillRef(r: number, c: number): EV {
    const v = this.value(r, c);
    const arr = this.spills.get(key(r, c));
    if (arr) return arr;
    if (isError(v) && v.error === '#SPILL!') return v;
    return err('#REF!');
  }

  private evalAny(f: string): EV {
    const ast = parseCached(f);
    if (ast instanceof FormulaSyntaxError) return err('#NAME?');
    return this.ev(ast);
  }

  /** Evaluate a formula (without "=") as if it were in no cell; arrays give their first value. */
  evalFormula(f: string): Value {
    const v = this.evalAny(f);
    if (v instanceof RangeV) return v.vals.length === 1 ? (v.vals[0] ?? 0) : err('#VALUE!');
    return v === null ? 0 : v;
  }

  /** Evaluate a formula as if typed in cell (r, c): used by conditional formatting rules. */
  evalAt(f: string, r: number, c: number): Value {
    this.stack.push({ r, c });
    try {
      const v = this.evalAny(f);
      if (v instanceof RangeV) return v.vals[0] ?? 0;
      return v === null ? 0 : v;
    } finally {
      this.stack.pop();
    }
  }

  /** Every value a formula returns, in order (a drop-down list source such as $G$2#). */
  evalList(f: string): Value[] {
    const v = this.evalAny(f);
    return v instanceof RangeV ? v.vals : [v];
  }

  private scalar(n: Node): Value {
    const v = this.ev(n);
    if (v instanceof RangeV) return v.vals.length === 1 ? v.vals[0] : err('#VALUE!');
    return v;
  }

  private ev(n: Node): EV {
    switch (n.k) {
      case 'num':
      case 'str':
      case 'bool':
        return n.v;
      case 'blank':
        return null;
      case 'err':
        return err(n.v as CellError['error']);
      case 'name':
        return this.name(n.name);
      case 'sref':
        return this.sref(n);
      case 'ref': {
        const calc = n.sheet === undefined ? this : this.calcOf(n.sheet);
        if (!calc) return err('#REF!');
        return n.spill ? calc.spillRef(n.r, n.c) : calc.value(n.r, n.c);
      }
      case 'range': {
        const calc = n.sheet === undefined ? this : this.calcOf(n.sheet);
        if (!calc) return err('#REF!');
        const vals: Value[] = [];
        for (let r = n.r1; r <= n.r2; r++) for (let c = n.c1; c <= n.c2; c++) vals.push(calc.value(r, c));
        return new RangeV(vals, n.r2 - n.r1 + 1, n.c2 - n.c1 + 1, n.r1);
      }
      case 'neg':
        return mapV(this.ev(n.a), (x) => {
          const y = toNum(x);
          return isError(y) ? y : -y;
        });
      case 'pct':
        return mapV(this.ev(n.a), (x) => {
          const y = toNum(x);
          return isError(y) ? y : y / 100;
        });
      case 'bin': {
        const a = this.ev(n.a);
        const b = this.ev(n.b);
        if (!(a instanceof RangeV) && !(b instanceof RangeV)) return this.binary(n.op, a, b);
        return zipV(a, b, (x, y) => this.binary(n.op, x, y));
      }
      case 'fn':
        return this.call(n.name, n.args);
    }
  }

  /** A LET variable, a defined name (cell, constant or LAMBDA) or a table name. */
  private name(raw: string): EV {
    const nm = raw.toLowerCase();
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const hit = this.scopes[i].get(nm);
      if (hit !== undefined) return hit;
    }
    const def = this.nameDef(nm);
    if (def !== undefined) {
      const ast = parseCached(def);
      if (ast instanceof FormulaSyntaxError) return err('#NAME?');
      if (ast.k === 'fn' && ast.name === 'LAMBDA') return err('#CALC!');
      if (this.depth > 20) return err('#NAME?');
      this.depth++;
      const saved = this.scopes;
      this.scopes = [];
      try {
        return this.ev(ast);
      } finally {
        this.scopes = saved;
        this.depth--;
      }
    }
    const t = this.findTable(nm);
    if (t) {
      const vals: Value[] = [];
      for (let r = t.t.range.r1 + 1; r <= t.t.range.r2; r++) for (let c = t.t.range.c1; c <= t.t.range.c2; c++) vals.push(t.calc.value(r, c));
      return new RangeV(vals, t.t.range.r2 - t.t.range.r1, t.t.range.c2 - t.t.range.c1 + 1, t.t.range.r1 + 1);
    }
    return err('#NAME?');
  }

  private nameDef(nm: string): string | undefined {
    const names = this.wb?.names;
    if (!names) return undefined;
    for (const [k, v] of Object.entries(names)) if (k.toLowerCase() === nm) return v;
    return undefined;
  }

  /** A table by name: on this sheet first, then anywhere in the workbook. */
  private findTable(nm: string): { t: TableDef; calc: SheetCalc } | null {
    const local = (this.sheet.tables ?? []).find((x) => x.name.toLowerCase() === nm);
    if (local) return { t: local, calc: this };
    for (const s of this.wb?.sheets ?? []) {
      if (s === this.sheet) continue;
      const t = (s.tables ?? []).find((x) => x.name.toLowerCase() === nm);
      if (t) return { t, calc: this.calcOf(s.name)! };
    }
    return null;
  }

  private binary(op: string, a: Value, b: Value): Value {
    if (isError(a)) return a;
    if (isError(b)) return b;
    if (op === '&') {
      const x = toText(a);
      const y = toText(b);
      if (isError(x)) return x;
      if (isError(y)) return y;
      return x + y;
    }
    if (BP[op] === 1) {
      const c = compare(a, b);
      switch (op) {
        case '=': return c === 0;
        case '<>': return c !== 0;
        case '<': return c < 0;
        case '>': return c > 0;
        case '<=': return c <= 0;
        case '>=': return c >= 0;
      }
    }
    const x = toNum(a);
    const y = toNum(b);
    if (isError(x)) return x;
    if (isError(y)) return y;
    switch (op) {
      case '+': return x + y;
      case '-': return x - y;
      case '*': return x * y;
      case '/': return y === 0 ? err('#DIV/0!') : x / y;
      case '^': {
        const p = Math.pow(x, y);
        return Number.isFinite(p) ? p : err('#NUM!');
      }
    }
    return err('#VALUE!');
  }

  /** Numbers from the arguments. In ranges, only real numbers count (text, TRUE/FALSE and blanks are skipped). */
  private numbers(args: Node[]): number[] | CellError {
    const out: number[] = [];
    for (const a of args) {
      const v = this.ev(a);
      if (v instanceof RangeV) {
        for (const x of v.vals) {
          if (isError(x)) return x;
          if (typeof x === 'number') out.push(x);
        }
      } else {
        if (v === null) continue;
        const x = toNum(v);
        if (isError(x)) return x;
        out.push(x);
      }
    }
    return out;
  }

  private flat(args: Node[]): Value[] {
    const out: Value[] = [];
    for (const a of args) {
      const v = this.ev(a);
      if (v instanceof RangeV) out.push(...v.vals);
      else out.push(v);
    }
    return out;
  }

  private call(name: string, args: Node[]): EV {
    const argc = (min: number, max = min) => args.length >= min && args.length <= max;
    const num = (i: number) => toNum(this.scalar(args[i]));
    const txt = (i: number) => toText(this.scalar(args[i]));

    switch (name) {
      case 'SUM': {
        const ns = this.numbers(args);
        return isError(ns) ? ns : ns.reduce((s, x) => s + x, 0);
      }
      case 'AVERAGE': {
        const ns = this.numbers(args);
        if (isError(ns)) return ns;
        return ns.length ? ns.reduce((s, x) => s + x, 0) / ns.length : err('#DIV/0!');
      }
      case 'MIN':
      case 'MAX': {
        const ns = this.numbers(args);
        if (isError(ns)) return ns;
        if (!ns.length) return 0;
        return name === 'MIN' ? Math.min(...ns) : Math.max(...ns);
      }
      case 'COUNT': {
        let n = 0;
        for (const a of args) {
          const v = this.ev(a);
          if (v instanceof RangeV) n += v.vals.filter((x) => typeof x === 'number').length;
          else if (v !== null && !isError(v) && !isError(toNum(v))) n++;
        }
        return n;
      }
      case 'COUNTA':
        return this.flat(args).filter((x) => x !== null && x !== '').length;
      case 'COUNTBLANK':
        return this.flat(args).filter((x) => x === null || x === '').length;
      case 'ROUND': {
        if (!argc(2)) return err('#VALUE!');
        const x = num(0);
        const d = num(1);
        if (isError(x)) return x;
        if (isError(d)) return d;
        return round(x, Math.trunc(d));
      }
      case 'ABS':
      case 'INT': {
        if (!argc(1)) return err('#VALUE!');
        const x = num(0);
        if (isError(x)) return x;
        return name === 'ABS' ? Math.abs(x) : Math.floor(x);
      }
      case 'IF': {
        if (!argc(2, 3)) return err('#VALUE!');
        const cond = this.ev(args[0]);
        if (cond instanceof RangeV && cond.vals.length > 1) {
          // An array condition gives an array of answers.
          const yes = this.ev(args[1]);
          const no = args[2] ? this.ev(args[2]) : false;
          const pick = (v: EV, i: number): Value => (v instanceof RangeV ? (v.vals.length === 1 ? v.vals[0] : (v.vals[i] ?? err('#N/A'))) : v);
          return new RangeV(
            cond.vals.map((x, i) => {
              const b = toBool(x);
              return isError(b) ? b : (b ? pick(yes, i) : pick(no, i)) ?? 0;
            }),
            cond.rows,
            cond.cols,
          );
        }
        const c = toBool(cond instanceof RangeV ? cond.vals[0] : cond);
        if (isError(c)) return c;
        if (c) return this.ev(args[1]) ?? 0;
        return args[2] ? (this.ev(args[2]) ?? 0) : false;
      }
      case 'AND':
      case 'OR': {
        const vals = this.flat(args).filter((x) => x !== null);
        let acc = name === 'AND';
        for (const v of vals) {
          const b = toBool(v);
          if (isError(b)) return b;
          acc = name === 'AND' ? acc && b : acc || b;
        }
        return acc;
      }
      case 'NOT': {
        const b = toBool(this.scalar(args[0]));
        return isError(b) ? b : !b;
      }
      case 'LEN': {
        const s = txt(0);
        return isError(s) ? s : s.length;
      }
      case 'UPPER':
      case 'LOWER':
      case 'PROPER':
      case 'TRIM': {
        const s = txt(0);
        if (isError(s)) return s;
        if (name === 'UPPER') return s.toUpperCase();
        if (name === 'LOWER') return s.toLowerCase();
        if (name === 'TRIM') return s.trim().replace(/ +/g, ' ');
        return s.toLowerCase().replace(/(^|[^a-z])([a-z])/g, (_m, p, ch) => p + ch.toUpperCase());
      }
      case 'LEFT':
      case 'RIGHT': {
        const s = txt(0);
        if (isError(s)) return s;
        const n = args[1] ? num(1) : 1;
        if (isError(n)) return n;
        if (n < 0) return err('#VALUE!');
        return name === 'LEFT' ? s.slice(0, n) : n === 0 ? '' : s.slice(-n);
      }
      case 'MID': {
        if (!argc(3)) return err('#VALUE!');
        const s = txt(0);
        const st = num(1);
        const n = num(2);
        if (isError(s)) return s;
        if (isError(st)) return st;
        if (isError(n)) return n;
        if (st < 1 || n < 0) return err('#VALUE!');
        return s.substr(st - 1, n);
      }
      case 'CONCAT':
      case 'CONCATENATE': {
        let out = '';
        for (const v of this.flat(args)) {
          const t = toText(v);
          if (isError(t)) return t;
          out += t;
        }
        return out;
      }
      default:
        return this.call2(name, args);
    }
  }

  private sref(n: { table?: string; col: string; at: boolean }): EV {
    const tables = this.sheet.tables ?? [];
    const here = this.stack[this.stack.length - 1];
    if (n.table && !n.at && !tables.some((x) => x.name.toLowerCase() === n.table!.toLowerCase())) {
      // A table on another sheet: tblOutput[Qty] works from anywhere in the workbook.
      const hit = this.findTable(n.table.toLowerCase());
      return hit ? hit.calc.sref(n) : err('#REF!');
    }
    const t = n.table
      ? tables.find((x) => x.name.toLowerCase() === n.table!.toLowerCase())
      : here && tables.find((x) => here.r >= x.range.r1 && here.r <= x.range.r2 + 1 && here.c >= x.range.c1 && here.c <= x.range.c2);
    if (!t) return err('#REF!');
    let col = -1;
    for (let c = t.range.c1; c <= t.range.c2; c++) {
      const h = this.value(t.range.r1, c);
      if (h !== null && String(isError(h) ? h.error : h).trim().toLowerCase() === n.col.toLowerCase()) col = c;
    }
    if (col < 0) return err('#REF!');
    if (n.at) {
      if (!here || here.r <= t.range.r1 || here.r > t.range.r2) return err('#VALUE!');
      return this.value(here.r, col);
    }
    const vals: Value[] = [];
    for (let r = t.range.r1 + 1; r <= t.range.r2; r++) vals.push(this.value(r, col));
    return new RangeV(vals, vals.length, 1, t.range.r1 + 1);
  }

  private range(n: Node | undefined): RangeV {
    if (!n) return new RangeV([]);
    const v = this.ev(n);
    return v instanceof RangeV ? v : new RangeV([v], 1, 1);
  }

  private call2(name: string, args: Node[]): EV {
    const num = (i: number) => toNum(this.scalar(args[i]));
    switch (name) {
      case 'IFERROR':
      case 'IFNA': {
        if (args.length !== 2) return err('#VALUE!');
        const v = this.scalar(args[0]);
        if (isError(v) && (name === 'IFERROR' || v.error === '#N/A')) return this.scalar(args[1]) ?? 0;
        return v ?? 0;
      }
      case 'IFS': {
        if (args.length < 2 || args.length % 2) return err('#VALUE!');
        for (let i = 0; i < args.length; i += 2) {
          const c = toBool(this.scalar(args[i]));
          if (isError(c)) return c;
          if (c) return this.scalar(args[i + 1]) ?? 0;
        }
        return err('#N/A');
      }
      case 'ISBLANK':
        return this.scalar(args[0]) === null;
      case 'ISNUMBER':
        return typeof this.scalar(args[0]) === 'number';
      case 'ISTEXT':
        return typeof this.scalar(args[0]) === 'string';
      case 'ISERROR':
        return isError(this.scalar(args[0]));
      case 'VALUE': {
        const v = this.scalar(args[0]);
        if (typeof v === 'number') return v;
        if (isError(v)) return v;
        const n = textToNumber(String(v ?? ''));
        return n === null ? err('#VALUE!') : n;
      }
      case 'SUBSTITUTE': {
        const s = toText(this.scalar(args[0]));
        const a = toText(this.scalar(args[1]));
        const b = toText(this.scalar(args[2]));
        if (isError(s)) return s;
        if (isError(a)) return a;
        if (isError(b)) return b;
        return a === '' ? s : s.split(a).join(b);
      }
      case 'XLOOKUP': {
        if (args.length < 3) return err('#VALUE!');
        const want0 = this.ev(args[0]);
        if (want0 instanceof RangeV && want0.vals.length > 1) {
          // Several lookup values (e.g. A4#): one answer each, spilled.
          const vals = want0.vals.map((w) => {
            const r = this.call2('XLOOKUP', [litNode(w), ...args.slice(1)]);
            return r instanceof RangeV ? (r.vals[0] ?? 0) : r;
          });
          return new RangeV(vals, want0.rows, want0.cols);
        }
        const want = want0 instanceof RangeV ? want0.vals[0] : want0;
        if (isError(want)) return want;
        const look = this.range(args[1]);
        const ret = this.range(args[2]);
        const mode = this.has(args, 4) ? num(4) : 0;
        if (isError(mode)) return mode;
        const search = this.has(args, 5) ? num(5) : 1;
        if (isError(search)) return search;
        const vertical = look.cols === 1;
        const n = vertical ? look.rows : look.cols;
        const order = [...Array(n).keys()];
        if (search < 0) order.reverse();
        let hit = -1;
        if (mode === 2 || mode === 0) {
          const m = typeof want === 'string' && mode === 2 ? matcher(want) : null;
          for (const i of order) {
            const v = look.vals[i];
            if (m ? m(v) : !isError(v) && v !== null && compare(v, want) === 0) {
              hit = i;
              break;
            }
          }
        } else {
          // -1: exact or next smaller; 1: exact or next larger
          let best: Value = null;
          for (const i of order) {
            const v = look.vals[i];
            if (v === null || isError(v) || typeRank(v) !== typeRank(want)) continue;
            const c = compare(v, want);
            if (c === 0) {
              hit = i;
              break;
            }
            if ((mode < 0 && c < 0 && (best === null || compare(v, best) > 0)) || (mode > 0 && c > 0 && (best === null || compare(v, best) < 0))) {
              best = v;
              hit = i;
            }
          }
        }
        if (hit < 0) return this.has(args, 3) ? (this.ev(args[3]) ?? 0) : err('#N/A');
        if (vertical) {
          if (ret.cols === 1) return ret.vals[hit] ?? null;
          // A whole row of results
          return new RangeV(ret.vals.slice(hit * ret.cols, hit * ret.cols + ret.cols), 1, ret.cols);
        }
        if (ret.rows === 1) return ret.vals[hit] ?? null;
        // A whole column of results (the inner lookup of a two-way XLOOKUP)
        return new RangeV([...Array(ret.rows).keys()].map((i) => ret.at(i, hit)), ret.rows, 1);
      }
      case 'VLOOKUP': {
        if (args.length < 3 || args.length > 4) return err('#VALUE!');
        const want = this.scalar(args[0]);
        if (isError(want)) return want;
        const t = this.range(args[1]);
        const col = num(2);
        if (isError(col)) return col;
        if (col < 1 || col > t.cols) return err('#REF!');
        let approx = true;
        if (args[3]) {
          const b = toBool(this.scalar(args[3]));
          if (isError(b)) return b;
          approx = b;
        }
        let hit = -1;
        if (!approx) {
          const m = typeof want === 'string' ? matcher(want) : null;
          for (let i = 0; i < t.rows; i++) {
            const v = t.at(i, 0);
            if (m ? m(v) : v !== null && !isError(v) && compare(v, want) === 0) {
              hit = i;
              break;
            }
          }
        } else {
          for (let i = 0; i < t.rows; i++) {
            const v = t.at(i, 0);
            if (v === null || isError(v) || typeRank(v) !== typeRank(want)) continue;
            if (compare(v, want) <= 0) hit = i;
            else break;
          }
        }
        return hit < 0 ? err('#N/A') : t.at(hit, col - 1);
      }
      case 'SUMIF':
      case 'COUNTIF':
      case 'AVERAGEIF':
      case 'SUMIFS':
      case 'COUNTIFS':
      case 'AVERAGEIFS':
        return this.ifs(name, args);
      case 'DATE': {
        const y = num(0);
        const m = num(1);
        const d = num(2);
        if (isError(y)) return y;
        if (isError(m)) return m;
        if (isError(d)) return d;
        return Math.round((Date.UTC(Math.trunc(y), Math.trunc(m) - 1, Math.trunc(d)) - EPOCH) / DAY_MS);
      }
      case 'TODAY': {
        const now = new Date();
        return Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - EPOCH) / DAY_MS);
      }
      case 'YEAR':
      case 'MONTH':
      case 'DAY':
      case 'WEEKDAY': {
        const x = num(0);
        if (isError(x)) return x;
        const d = new Date(EPOCH + Math.floor(x) * DAY_MS);
        if (name === 'YEAR') return d.getUTCFullYear();
        if (name === 'MONTH') return d.getUTCMonth() + 1;
        if (name === 'DAY') return d.getUTCDate();
        return d.getUTCDay() + 1;
      }
      case 'EOMONTH': {
        const x = num(0);
        const m = num(1);
        if (isError(x)) return x;
        if (isError(m)) return m;
        const d = new Date(EPOCH + Math.floor(x) * DAY_MS);
        return Math.round((Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + Math.trunc(m) + 1, 0) - EPOCH) / DAY_MS);
      }
      case 'TEXT': {
        if (args.length !== 2) return err('#VALUE!');
        const v = this.scalar(args[0]);
        const f = toText(this.scalar(args[1]));
        if (isError(v)) return v;
        if (isError(f)) return f;
        const n = typeof v === 'number' ? v : typeof v === 'string' ? textToNumber(v) : null;
        if (n === null) return toText(v);
        return textFormat(n, f);
      }
      case 'NETWORKDAYS':
      case 'NETWORKDAYS.INTL': {
        const s = num(0);
        const e = num(1);
        if (isError(s)) return s;
        if (isError(e)) return e;
        let weekend = new Set([0, 6]);
        let holArg: Node | undefined = args[2];
        if (name === 'NETWORKDAYS.INTL') {
          holArg = args[3];
          if (args[2]) {
            const w = this.scalar(args[2]);
            const set = weekendSet(w);
            if (!set) return err('#VALUE!');
            weekend = set;
          }
        }
        const hol = new Set<number>();
        if (holArg) for (const h of this.range(holArg).vals) if (typeof h === 'number') hol.add(Math.floor(h));
        const a = Math.floor(Math.min(s, e));
        const b = Math.floor(Math.max(s, e));
        let n = 0;
        for (let d = a; d <= b; d++) {
          const wd = new Date(EPOCH + d * DAY_MS).getUTCDay();
          if (!weekend.has(wd) && !hol.has(d)) n++;
        }
        return s > e ? -n : n;
      }
      case 'SUBTOTAL': {
        const code = num(0);
        if (isError(code)) return code;
        const fn = Math.trunc(code) % 100;
        const vals: Value[] = [];
        for (const a of args.slice(1)) {
          const r = this.range(a);
          r.vals.forEach((v, i) => {
            const row = r.r1 + Math.floor(i / r.cols);
            if (r.r1 >= 0 && this.sheet.hiddenRows?.[row]) return;
            vals.push(v);
          });
        }
        for (const v of vals) if (isError(v)) return v;
        const ns = vals.filter((v): v is number => typeof v === 'number');
        switch (fn) {
          case 1:
            return ns.length ? ns.reduce((s, x) => s + x, 0) / ns.length : err('#DIV/0!');
          case 2:
            return ns.length;
          case 3:
            return vals.filter((v) => v !== null && v !== '').length;
          case 4:
            return ns.length ? Math.max(...ns) : 0;
          case 5:
            return ns.length ? Math.min(...ns) : 0;
          case 9:
            return ns.reduce((s, x) => s + x, 0);
          default:
            return err('#VALUE!');
        }
      }
      default:
        return this.call3(name, args);
    }
  }

  /** True when argument i was given (not left empty). */
  private has(args: Node[], i: number): boolean {
    return !!args[i] && args[i].k !== 'blank';
  }

  /** Dynamic arrays, lookups, LET/LAMBDA, text and date functions from Excel Advanced. */
  private call3(name: string, args: Node[]): EV {
    const num = (i: number) => toNum(this.scalar(args[i]));
    const txt = (i: number) => toText(this.scalar(args[i]));
    const opt = (i: number, d: number) => (this.has(args, i) ? num(i) : d);
    switch (name) {
      case 'LET': {
        if (args.length < 3 || args.length % 2 === 0) return err('#VALUE!');
        const scope = new Map<string, EV>();
        this.scopes.push(scope);
        try {
          for (let i = 0; i < args.length - 1; i += 2) {
            const a = args[i];
            if (a.k !== 'name') return err('#VALUE!');
            scope.set(a.name.toLowerCase(), this.ev(args[i + 1]));
          }
          return this.ev(args[args.length - 1]);
        } finally {
          this.scopes.pop();
        }
      }
      case 'LAMBDA':
        // A LAMBDA on its own needs a name (Name Manager) or values to work on.
        return err('#CALC!');
      case 'ROWS':
      case 'COLUMNS': {
        const v = this.range(args[0]);
        return name === 'ROWS' ? v.rows : v.cols;
      }
      case 'CHOOSE': {
        const i = num(0);
        if (isError(i)) return i;
        const k = Math.trunc(i);
        if (k < 1 || k >= args.length) return err('#VALUE!');
        return this.ev(args[k]);
      }
      case 'TRANSPOSE': {
        const v = this.range(args[0]);
        const vals: Value[] = [];
        for (let j = 0; j < v.cols; j++) for (let i = 0; i < v.rows; i++) vals.push(v.at(i, j));
        return new RangeV(vals, v.cols, v.rows);
      }
      case 'INDEX': {
        const v = this.range(args[0]);
        const r = opt(1, 0);
        const c = opt(2, 0);
        if (isError(r)) return r;
        if (isError(c)) return c;
        let row = Math.trunc(r);
        let col = Math.trunc(c);
        // INDEX(list, n) on a single row or column picks the nth item.
        if (!this.has(args, 2) && v.rows === 1 && v.cols > 1) {
          col = row;
          row = 1;
        }
        if (row < 0 || col < 0 || row > v.rows || col > v.cols) return err('#REF!');
        if (row === 0 && col === 0) return v;
        if (row === 0) return new RangeV([...Array(v.rows).keys()].map((i) => v.at(i, col - 1)), v.rows, 1);
        if (col === 0) return v.cols === 1 ? v.at(row - 1, 0) : new RangeV(v.vals.slice((row - 1) * v.cols, row * v.cols), 1, v.cols);
        return v.at(row - 1, col - 1);
      }
      case 'MATCH': {
        if (args.length < 2) return err('#VALUE!');
        const want = this.scalar(args[0]);
        if (isError(want)) return want;
        const v = this.range(args[1]);
        const type = opt(2, 1);
        if (isError(type)) return type;
        if (type === 0) {
          const m = typeof want === 'string' ? matcher(want) : null;
          const i = v.vals.findIndex((x) => (m ? m(x) : x !== null && !isError(x) && compare(x, want) === 0));
          return i < 0 ? err('#N/A') : i + 1;
        }
        let hit = -1;
        v.vals.forEach((x, i) => {
          if (x === null || isError(x) || typeRank(x) !== typeRank(want)) return;
          const c = compare(x, want);
          if (type > 0 ? c <= 0 : c >= 0) hit = i;
        });
        return hit < 0 ? err('#N/A') : hit + 1;
      }
      case 'FILTER': {
        if (args.length < 2) return err('#VALUE!');
        const v = this.range(args[0]);
        const inc = this.range(args[1]);
        const keep = (x: Value): boolean | CellError => {
          if (isError(x)) return x;
          if (typeof x === 'number') return x !== 0;
          const b = toBool(x);
          return isError(b) ? false : b;
        };
        let out: Value[] = [];
        let rows = 0;
        let cols = v.cols;
        if (inc.vals.length === v.rows && (inc.cols === 1 || v.rows === 1)) {
          for (let i = 0; i < v.rows; i++) {
            const k = keep(inc.vals[i]);
            if (isError(k)) return k;
            if (k) {
              out.push(...v.vals.slice(i * v.cols, (i + 1) * v.cols));
              rows++;
            }
          }
        } else if (inc.vals.length === v.cols && inc.rows === 1) {
          const picked: number[] = [];
          for (let j = 0; j < v.cols; j++) {
            const k = keep(inc.vals[j]);
            if (isError(k)) return k;
            if (k) picked.push(j);
          }
          rows = picked.length ? v.rows : 0;
          cols = picked.length;
          out = [];
          for (let i = 0; i < v.rows && cols; i++) for (const j of picked) out.push(v.at(i, j));
        } else return err('#VALUE!');
        if (!rows || !cols) return this.has(args, 2) ? this.ev(args[2]) : err('#CALC!');
        return new RangeV(out, rows, cols);
      }
      case 'SORT': {
        const v = this.range(args[0]);
        const idx = opt(1, 1);
        const order = opt(2, 1);
        if (isError(idx)) return idx;
        if (isError(order)) return order;
        const byCol = this.has(args, 3) && toBool(this.scalar(args[3])) === true;
        const k = Math.trunc(idx) - 1;
        if (byCol) {
          if (k < 0 || k >= v.rows) return err('#VALUE!');
          const cols = [...Array(v.cols).keys()].sort((a, b) => sortCmp(v.at(k, a), v.at(k, b), order < 0));
          const out: Value[] = [];
          for (let i = 0; i < v.rows; i++) for (const j of cols) out.push(v.at(i, j));
          return new RangeV(out, v.rows, v.cols);
        }
        if (k < 0 || k >= v.cols) return err('#VALUE!');
        const rows = [...Array(v.rows).keys()].sort((a, b) => sortCmp(v.at(a, k), v.at(b, k), order < 0));
        return new RangeV(rows.flatMap((i) => v.vals.slice(i * v.cols, (i + 1) * v.cols)), v.rows, v.cols);
      }
      case 'SORTBY': {
        const v = this.range(args[0]);
        const keys: { by: RangeV; desc: boolean }[] = [];
        for (let i = 1; i < args.length; i += 2) {
          const by = this.range(args[i]);
          if (by.vals.length !== v.rows) return err('#VALUE!');
          const o = this.has(args, i + 1) ? num(i + 1) : 1;
          if (isError(o)) return o;
          keys.push({ by, desc: o < 0 });
        }
        const rows = [...Array(v.rows).keys()].sort((a, b) => {
          for (const k of keys) {
            const c = sortCmp(k.by.vals[a], k.by.vals[b], k.desc);
            if (c) return c;
          }
          return 0;
        });
        return new RangeV(rows.flatMap((i) => v.vals.slice(i * v.cols, (i + 1) * v.cols)), v.rows, v.cols);
      }
      case 'UNIQUE': {
        const v = this.range(args[0]);
        const once = this.has(args, 2) && toBool(this.scalar(args[2])) === true;
        const sig = (i: number) => v.vals.slice(i * v.cols, (i + 1) * v.cols).map((x) => (isError(x) ? x.error : String(x ?? '').toLowerCase())).join('\u0001');
        const count = new Map<string, number>();
        for (let i = 0; i < v.rows; i++) count.set(sig(i), (count.get(sig(i)) ?? 0) + 1);
        const seen = new Set<string>();
        const out: Value[] = [];
        let rows = 0;
        for (let i = 0; i < v.rows; i++) {
          const s = sig(i);
          if (seen.has(s) || (once && count.get(s)! > 1)) continue;
          seen.add(s);
          out.push(...v.vals.slice(i * v.cols, (i + 1) * v.cols));
          rows++;
        }
        return rows ? new RangeV(out, rows, v.cols) : err('#CALC!');
      }
      case 'SEQUENCE': {
        const rows = num(0);
        const cols = opt(1, 1);
        const start = opt(2, 1);
        const step = opt(3, 1);
        for (const x of [rows, cols, start, step]) if (isError(x)) return x;
        const R = Math.trunc(rows as number);
        const C = Math.trunc(cols as number);
        if (R < 1 || C < 1 || R * C > 10000) return err('#VALUE!');
        const vals: Value[] = [];
        for (let i = 0; i < R * C; i++) vals.push((start as number) + i * (step as number));
        return new RangeV(vals, R, C);
      }
      case 'SUMPRODUCT': {
        if (!args.length) return err('#VALUE!');
        const arrs = args.map((a) => this.range(a));
        const n = arrs[0].vals.length;
        if (arrs.some((x) => x.vals.length !== n)) return err('#VALUE!');
        let sum = 0;
        for (let i = 0; i < n; i++) {
          let p = 1;
          for (const x of arrs) {
            const v = x.vals[i];
            if (isError(v)) return v;
            p *= typeof v === 'number' ? v : 0;
          }
          sum += p;
        }
        return sum;
      }
      case 'SWITCH': {
        if (args.length < 3) return err('#VALUE!');
        const v = this.scalar(args[0]);
        if (isError(v)) return v;
        let i = 1;
        for (; i + 1 < args.length; i += 2) {
          const w = this.scalar(args[i]);
          if (!isError(w) && compare(v, w) === 0) return this.ev(args[i + 1]) ?? 0;
        }
        return i < args.length ? (this.ev(args[i]) ?? 0) : err('#N/A');
      }
      case 'TEXTSPLIT': {
        const s = txt(0);
        const d = txt(1);
        if (isError(s)) return s;
        if (isError(d)) return d;
        if (d === '') return s;
        const rowD = this.has(args, 2) ? txt(2) : '';
        if (isError(rowD)) return rowD;
        const lines = rowD ? s.split(rowD) : [s];
        const grid = lines.map((l) => l.split(d));
        const cols = Math.max(...grid.map((g) => g.length));
        const vals: Value[] = [];
        for (const g of grid) for (let j = 0; j < cols; j++) vals.push(j < g.length ? g[j] : err('#N/A'));
        return new RangeV(vals, grid.length, cols);
      }
      case 'TEXTBEFORE':
      case 'TEXTAFTER': {
        const s = txt(0);
        const d = txt(1);
        const inst = opt(2, 1);
        if (isError(s)) return s;
        if (isError(d)) return d;
        if (isError(inst)) return inst;
        const n = Math.trunc(inst);
        if (n === 0 || d === '') return err('#VALUE!');
        const parts = s.split(d);
        if (parts.length - 1 < Math.abs(n)) return this.has(args, 5) ? this.ev(args[5]) : err('#N/A');
        const cut = n > 0 ? n : parts.length - 1 + n + 1;
        return name === 'TEXTBEFORE' ? parts.slice(0, cut).join(d) : parts.slice(cut).join(d);
      }
      case 'TEXTJOIN': {
        if (args.length < 3) return err('#VALUE!');
        const d = txt(0);
        if (isError(d)) return d;
        const skip = toBool(this.scalar(args[1]));
        if (isError(skip)) return skip;
        const parts: string[] = [];
        for (const v of this.flat(args.slice(2))) {
          const t = toText(v);
          if (isError(t)) return t;
          if (skip && t === '') continue;
          parts.push(t);
        }
        return parts.join(d);
      }
      case 'EDATE': {
        const x = num(0);
        const m = num(1);
        if (isError(x)) return x;
        if (isError(m)) return m;
        const d = new Date(EPOCH + Math.floor(x) * DAY_MS);
        const y = d.getUTCFullYear();
        const mo = d.getUTCMonth() + Math.trunc(m);
        const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
        return Math.round((Date.UTC(y, mo, Math.min(d.getUTCDate(), last)) - EPOCH) / DAY_MS);
      }
      case 'WORKDAY':
      case 'WORKDAY.INTL': {
        const s0 = num(0);
        const n0 = num(1);
        if (isError(s0)) return s0;
        if (isError(n0)) return n0;
        let weekend = new Set([0, 6]);
        let holArg: Node | undefined = args[2];
        if (name === 'WORKDAY.INTL') {
          holArg = args[3];
          if (this.has(args, 2)) {
            const set = weekendSet(this.scalar(args[2]));
            if (!set) return err('#VALUE!');
            weekend = set;
          }
        }
        if (weekend.size >= 7) return err('#VALUE!');
        const hol = new Set<number>();
        if (holArg && holArg.k !== 'blank') for (const h of this.range(holArg).vals) if (typeof h === 'number') hol.add(Math.floor(h));
        let d = Math.floor(s0);
        let left = Math.trunc(n0);
        const dir = left < 0 ? -1 : 1;
        while (left !== 0) {
          d += dir;
          const wd = new Date(EPOCH + d * DAY_MS).getUTCDay();
          if (!weekend.has(wd) && !hol.has(d)) left -= dir;
        }
        return d;
      }
      case 'ISNA': {
        const v = this.scalar(args[0]);
        return isError(v) && v.error === '#N/A';
      }
      case 'GETPIVOTDATA':
        return this.pivotData(args);
      default: {
        // A LAMBDA saved under a name in Name Manager: =EFF(qty, target)
        const def = this.nameDef(name.toLowerCase());
        if (def === undefined) return err('#NAME?');
        const ast = parseCached(def);
        if (ast instanceof FormulaSyntaxError || ast.k !== 'fn' || ast.name !== 'LAMBDA' || !ast.args.length) return err('#NAME?');
        const params = ast.args.slice(0, -1);
        if (params.some((p) => p.k !== 'name')) return err('#VALUE!');
        if (args.length !== params.length) return err('#VALUE!');
        if (this.depth > 20) return err('#NUM!');
        const scope = new Map<string, EV>();
        params.forEach((p, i) => scope.set((p as { name: string }).name.toLowerCase(), this.ev(args[i])));
        const saved = this.scopes;
        this.scopes = [scope];
        this.depth++;
        try {
          return this.ev(ast.args[ast.args.length - 1]);
        } finally {
          this.scopes = saved;
          this.depth--;
        }
      }
    }
  }

  /** GETPIVOTDATA("Sum of Qty", A3, "Line", "L03"): read a value out of a PivotTable by its labels. */
  private pivotData(args: Node[]): Value {
    if (args.length < 2 || args.length % 2) return err('#REF!');
    const field = toText(this.scalar(args[0]));
    if (isError(field)) return field;
    const at = args[1];
    if (at.k !== 'ref' && at.k !== 'range') return err('#REF!');
    const calc = at.sheet === undefined ? this : this.calcOf(at.sheet);
    if (!calc) return err('#REF!');
    const r0 = at.k === 'ref' ? at.r : at.r1;
    const c0 = at.k === 'ref' ? at.c : at.c1;
    const p: PivotDef | undefined = (calc.sheet.pivots ?? []).find(
      (x) => (x.out && r0 >= x.out.r1 && r0 <= x.out.r2 && c0 >= x.out.c1 && c0 <= x.out.c2) || (x.at.r === r0 && x.at.c === c0),
    );
    if (!p || !p.out) return err('#REF!');
    const label = (r: number, c: number) => String(calc.value(r, c) ?? '').trim().toLowerCase();
    let col = -1;
    for (let c = p.at.c + 1; c <= p.out.c2; c++) if (label(p.at.r, c) === field.trim().toLowerCase()) col = c;
    if (col < 0) return err('#REF!');
    let want = 'grand total';
    if (args.length >= 4) {
      const item = toText(this.scalar(args[3]));
      if (isError(item)) return item;
      want = item.trim().toLowerCase();
    }
    for (let r = p.at.r + 1; r <= p.out.r2; r++) if (label(r, p.at.c) === want) return calc.value(r, col);
    return err('#REF!');
  }

  /** SUMIF(S), COUNTIF(S), AVERAGEIF(S) */
  private ifs(name: string, args: Node[]): EV {
    // An array of criteria (e.g. F2#) gives one answer per criterion, spilled.
    const critIdx = name === 'SUMIFS' || name === 'AVERAGEIFS' ? 2 : name === 'COUNTIFS' ? 1 : 1;
    if (args[critIdx]) {
      const crit = this.ev(args[critIdx]);
      if (crit instanceof RangeV && crit.vals.length > 1) {
        const vals = crit.vals.map((cv) => {
          const sub = args.slice();
          sub[critIdx] = litNode(cv);
          const r = this.ifs(name, sub);
          return r instanceof RangeV ? (r.vals[0] ?? 0) : r;
        });
        return new RangeV(vals, crit.rows, crit.cols);
      }
    }
    let target: RangeV | null = null;
    const pairs: [RangeV, Value][] = [];
    if (name === 'SUMIFS' || name === 'AVERAGEIFS') {
      if (args.length < 3 || args.length % 2 === 0) return err('#VALUE!');
      target = this.range(args[0]);
      for (let i = 1; i < args.length; i += 2) pairs.push([this.range(args[i]), this.scalar(args[i + 1])]);
    } else if (name === 'COUNTIFS') {
      if (args.length < 2 || args.length % 2) return err('#VALUE!');
      for (let i = 0; i < args.length; i += 2) pairs.push([this.range(args[i]), this.scalar(args[i + 1])]);
    } else {
      if (args.length < 2 || args.length > 3) return err('#VALUE!');
      pairs.push([this.range(args[0]), this.scalar(args[1])]);
      if (name !== 'COUNTIF') target = args[2] ? this.range(args[2]) : pairs[0][0];
    }
    const size = pairs[0][0].vals.length;
    if (pairs.some(([r]) => r.vals.length !== size) || (target && target.vals.length !== size)) return err('#VALUE!');
    const tests = pairs.map(([r, c]) => [r, matcher(c)] as const);
    let n = 0;
    let sum = 0;
    for (let i = 0; i < size; i++) {
      if (!tests.every(([r, m]) => m(r.vals[i]))) continue;
      if (!target) {
        n++;
        continue;
      }
      const v = target.vals[i];
      if (isError(v)) return v;
      if (typeof v === 'number') {
        n++;
        sum += v;
      }
    }
    if (name.startsWith('COUNT')) return n;
    if (name.startsWith('SUM')) return sum;
    return n ? sum / n : err('#DIV/0!');
  }
}

/* ------------------------------------------------------------- helpers */

/** A literal formula node holding a value (used to feed one array item back into a function). */
function litNode(v: Value): Node {
  if (v === null) return { k: 'str', v: '' };
  if (isError(v)) return { k: 'err', v: v.error };
  if (typeof v === 'number') return { k: 'num', v };
  if (typeof v === 'boolean') return { k: 'bool', v };
  return { k: 'str', v };
}

/** Sort order for SORT and SORTBY: numbers, then text, then TRUE/FALSE; blanks always last. */
function sortCmp(a: Value, b: Value, desc: boolean): number {
  const blankA = a === null || a === '';
  const blankB = b === null || b === '';
  if (blankA || blankB) return blankA === blankB ? 0 : blankA ? 1 : -1;
  if (isError(a) || isError(b)) return isError(a) === isError(b) ? 0 : isError(a) ? 1 : -1;
  const c = compare(a, b);
  return desc ? -c : c;
}

const DAY_MS = 86400000;
const EPOCH = Date.UTC(1899, 11, 30);

function weekendSet(w: Value): Set<number> | null {
  if (typeof w === 'string' && /^[01]{7}$/.test(w)) {
    const s = new Set<number>();
    [...w].forEach((ch, i) => ch === '1' && s.add((i + 1) % 7));
    return s;
  }
  const k = typeof w === 'number' ? Math.trunc(w) : w === null ? 1 : NaN;
  if (k >= 1 && k <= 7) return new Set([(k + 5) % 7, (k + 6) % 7]);
  if (k >= 11 && k <= 17) return new Set([k - 11]);
  return null;
}

function wildcardRe(p: string): RegExp {
  let src = '';
  for (let i = 0; i < p.length; i++) {
    const ch = p[i];
    if (ch === '~' && i + 1 < p.length) src += p[++i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    else if (ch === '*') src += '.*';
    else if (ch === '?') src += '.';
    else src += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${src}$`, 'is');
}

/** Criteria such as 5, ">=1000", "L0*", "<>", "" used by COUNTIF/SUMIFS. */
export function matcher(crit: Value): (v: Value) => boolean {
  if (isError(crit)) {
    const ce = crit.error;
    return (v) => isError(v) && v.error === ce;
  }
  if (crit === null) crit = '';
  if (typeof crit === 'number') return (v) => typeof v === 'number' ? v === crit : typeof v === 'string' && textToNumber(v) === crit;
  if (typeof crit === 'boolean') return (v) => v === crit;
  const m = /^(<=|>=|<>|<|>|=)?([\s\S]*)$/.exec(crit)!;
  const op = m[1] ?? '=';
  const rest = m[2];
  const n = rest.trim() === '' ? null : textToNumber(rest);
  if (n !== null) {
    return (v) => {
      if (typeof v !== 'number') return op === '<>';
      switch (op) {
        case '=': return v === n;
        case '<>': return v !== n;
        case '<': return v < n;
        case '>': return v > n;
        case '<=': return v <= n;
        default: return v >= n;
      }
    };
  }
  if (op === '=' || op === '<>') {
    if (rest === '') return op === '=' ? (v) => v === null || v === '' : (v) => v !== null && v !== '';
    const re = wildcardRe(rest);
    const hit = (v: Value) => !isError(v) && v !== null && typeof v !== 'number' && re.test(String(v));
    return op === '=' ? hit : (v) => !hit(v);
  }
  return (v) => {
    if (typeof v !== 'string') return false;
    const c = compare(v, rest);
    return op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0;
  };
}

const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** A small subset of Excel's TEXT() format codes: dates (d, dd, ddd, dddd, m…mmmm, yy, yyyy) and numbers (0, 0.0, #,##0, 0%). */
export function textFormat(n: number, f: string): string {
  if (/[dmy]/i.test(f) && !/[0#]/.test(f)) {
    const d = new Date(EPOCH + Math.floor(n) * DAY_MS);
    return f.replace(/yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d/gi, (t) => {
      const l = t.toLowerCase();
      switch (l) {
        case 'yyyy': return String(d.getUTCFullYear());
        case 'yy': return String(d.getUTCFullYear()).slice(2);
        case 'mmmm': return MON[d.getUTCMonth()];
        case 'mmm': return MON[d.getUTCMonth()].slice(0, 3);
        case 'mm': return String(d.getUTCMonth() + 1).padStart(2, '0');
        case 'm': return String(d.getUTCMonth() + 1);
        case 'dddd': return DOW[d.getUTCDay()];
        case 'ddd': return DOW[d.getUTCDay()].slice(0, 3);
        case 'dd': return String(d.getUTCDate()).padStart(2, '0');
        default: return String(d.getUTCDate());
      }
    });
  }
  const m = /^([^0#]*)([#0,]*)(?:\.(0+))?(%?)(.*)$/.exec(f);
  if (!m || !m[2]) return generalText(n);
  const pct = m[4] === '%';
  const dec = m[3]?.length ?? 0;
  const x = pct ? n * 100 : n;
  const body = x.toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
    useGrouping: m[2].includes(','),
  });
  return `${m[1]}${body}${m[4]}${m[5]}`;
}
