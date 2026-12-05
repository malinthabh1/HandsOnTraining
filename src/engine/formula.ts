/**
 * A small, dependency-free formula engine: tokenizer, Pratt parser and evaluator.
 * It covers the operators and the functions a beginner course needs, and follows
 * Excel's rules where they teach something (SUM skips numbers stored as text in a
 * range, references shift when copied, errors such as #DIV/0! propagate).
 */
import { colIndex, colName, key } from './addr';
import { isError, type CellError, type Sheet, type Value } from './types';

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
}

export class FormulaSyntaxError extends Error {}

const ERR_LITERALS = ['#DIV/0!', '#NAME?', '#REF!', '#VALUE!', '#N/A', '#NUM!'];

export function tokenize(src: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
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
        });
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
  | { k: 'ref'; r: number; c: number }
  | { k: 'range'; r1: number; c1: number; r2: number; c2: number }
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
          };
        }
        return { k: 'ref', r: t.r!, c: t.c! };
      }
      case 'func': {
        if (next()?.t !== '(') throw new FormulaSyntaxError('Expected (');
        const args: Node[] = [];
        if (peek()?.t === ')') {
          next();
        } else {
          for (;;) {
            args.push(expr(0));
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

export class SheetCalc {
  private cache = new Map<string, Value>();
  private visiting = new Set<string>();
  /** Cells being calculated, innermost last (for [@Col] references) */
  private stack: { r: number; c: number }[] = [];
  circular = false;

  constructor(public sheet: Sheet) {}

  value(r: number, c: number): Value {
    const k = key(r, c);
    const hit = this.cache.get(k);
    if (hit !== undefined) return hit;
    const cell = this.sheet.cells[k];
    let v: Value;
    if (!cell) v = null;
    else if (cell.f === undefined) v = cell.v ?? null;
    else if (this.visiting.has(k)) {
      this.circular = true;
      return 0;
    } else {
      this.visiting.add(k);
      this.stack.push({ r, c });
      v = this.evalFormula(cell.f);
      this.stack.pop();
      this.visiting.delete(k);
    }
    this.cache.set(k, v);
    return v;
  }

  evalFormula(f: string): Value {
    const ast = parseCached(f);
    if (ast instanceof FormulaSyntaxError) return err('#NAME?');
    const v = this.ev(ast);
    if (v instanceof RangeV) return v.vals.length === 1 ? (v.vals[0] ?? 0) : err('#VALUE!');
    return v === null ? 0 : v;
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
      case 'err':
        return err(n.v as CellError['error']);
      case 'name':
        return err('#NAME?');
      case 'sref':
        return this.sref(n);
      case 'ref':
        return this.value(n.r, n.c);
      case 'range': {
        const vals: Value[] = [];
        for (let r = n.r1; r <= n.r2; r++)
          for (let c = n.c1; c <= n.c2; c++) vals.push(this.value(r, c));
        return new RangeV(vals, n.r2 - n.r1 + 1, n.c2 - n.c1 + 1, n.r1);
      }
      case 'neg': {
        const x = toNum(this.scalar(n.a));
        return isError(x) ? x : -x;
      }
      case 'pct': {
        const x = toNum(this.scalar(n.a));
        return isError(x) ? x : x / 100;
      }
      case 'bin':
        return this.binary(n.op, this.scalar(n.a), this.scalar(n.b));
      case 'fn':
        return this.call(n.name, n.args);
    }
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

  private call(name: string, args: Node[]): Value {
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
        const c = toBool(this.scalar(args[0]));
        if (isError(c)) return c;
        if (c) return this.scalar(args[1]) ?? 0;
        return args[2] ? (this.scalar(args[2]) ?? 0) : false;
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

  private call2(name: string, args: Node[]): Value {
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
        const want = this.scalar(args[0]);
        if (isError(want)) return want;
        const look = this.range(args[1]);
        const ret = this.range(args[2]);
        const mode = args[4] ? num(4) : 0;
        if (isError(mode)) return mode;
        const vertical = look.cols === 1;
        const n = vertical ? look.rows : look.cols;
        let hit = -1;
        if (mode === 2 || mode === 0) {
          const m = typeof want === 'string' && mode === 2 ? matcher(want) : null;
          for (let i = 0; i < n; i++) {
            const v = look.vals[i];
            if (m ? m(v) : !isError(v) && v !== null && compare(v, want) === 0) {
              hit = i;
              break;
            }
          }
        } else {
          // -1: exact or next smaller; 1: exact or next larger
          let best: Value = null;
          for (let i = 0; i < n; i++) {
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
        if (hit < 0) return args[3] ? (this.scalar(args[3]) ?? 0) : err('#N/A');
        if (vertical) {
          if (ret.cols === 1) return ret.vals[hit] ?? null;
          return ret.at(hit, 0);
        }
        return ret.rows === 1 ? (ret.vals[hit] ?? null) : ret.at(0, hit);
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
        return err('#NAME?');
    }
  }

  /** SUMIF(S), COUNTIF(S), AVERAGEIF(S) */
  private ifs(name: string, args: Node[]): Value {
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
