/**
 * The Workflow Definition Language: the expressions Power Automate writes inside @{…}.
 * A small parser and evaluator with the functions the course uses, and errors worded like the real ones.
 */
import { ZONES } from './model';

export class ExprError extends Error {}

type Node =
  | { k: 'lit'; v: unknown }
  | { k: 'call'; name: string; args: Node[] }
  | { k: 'get'; on: Node; key: Node; safe: boolean };

/** What the expression can read: the trigger, earlier steps, loops and variables. */
export interface Scope {
  now: string;
  trigger: unknown;
  outputs: (step: string) => unknown;
  /** The current item of the loop with this name, or of the innermost one */
  item: (loop?: string) => unknown;
  variable: (name: string) => unknown;
  flowName: string;
  runId: string;
}

/* ------------------------------------------------------------------ parser */

type Tok = { t: 'str' | 'num' | 'id' | 'op'; v: string };

function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
    } else if (c === "'") {
      let s = '';
      i++;
      for (;;) {
        if (i >= src.length) throw new ExprError('The text in this expression has no closing quote (\').');
        if (src[i] === "'") {
          if (src[i + 1] !== "'") break;
          i++;
        }
        s += src[i++];
      }
      i++;
      out.push({ t: 'str', v: s });
    } else if (/\d/.test(c) || (c === '-' && /\d/.test(src[i + 1] ?? ''))) {
      const m = /^-?\d+(\.\d+)?/.exec(src.slice(i))!;
      out.push({ t: 'num', v: m[0] });
      i += m[0].length;
    } else if (/[A-Za-z_]/.test(c)) {
      const m = /^\w+/.exec(src.slice(i))!;
      out.push({ t: 'id', v: m[0] });
      i += m[0].length;
    } else if ('(),[]?.'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
    } else if (c === '"' || c === '“' || c === '”' || c === '‘' || c === '’') throw new ExprError('Text in an expression goes in straight single quotes, like \'Open\'.');
    else throw new ExprError(`The expression has a character it can't use: ${c}`);
  }
  return out;
}

export function parse(src: string): Node {
  const toks = lex(src);
  let i = 0;
  const op = (v: string) => toks[i]?.t === 'op' && toks[i].v === v;
  const need = (v: string) => {
    if (!op(v)) throw new ExprError(v === ')' ? 'The expression has a bracket that isn\'t closed.' : `The expression needs a ${v}.`);
    i++;
  };
  const primary = (): Node => {
    const t = toks[i++];
    if (!t) throw new ExprError('The expression isn\'t finished.');
    let n: Node;
    if (t.t === 'str') n = { k: 'lit', v: t.v };
    else if (t.t === 'num') n = { k: 'lit', v: Number(t.v) };
    else if (t.t === 'id') {
      if (op('(')) {
        i++;
        const args: Node[] = [];
        if (!op(')')) {
          args.push(primary());
          while (op(',')) {
            i++;
            args.push(primary());
          }
        }
        need(')');
        if (!FN_NAMES.has(t.v.toLowerCase())) throw new ExprError(`'${t.v}' isn't a function this practice knows. Check its spelling.`);
        n = { k: 'call', name: t.v.toLowerCase(), args };
      } else if (/^(true|false|null)$/i.test(t.v)) n = { k: 'lit', v: t.v.toLowerCase() === 'null' ? null : t.v.toLowerCase() === 'true' };
      else throw new ExprError(`'${t.v}' isn't valid here. Text goes in single quotes, and functions need brackets.`);
    } else throw new ExprError('The expression is invalid: a value is missing.');
    for (;;) {
      const safe = op('?');
      if (safe) i++;
      if (op('[')) {
        i++;
        const key = primary();
        need(']');
        n = { k: 'get', on: n, key, safe };
      } else if (op('.')) {
        i++;
        const id = toks[i++];
        if (id?.t !== 'id') throw new ExprError('The expression isn\'t finished.');
        n = { k: 'get', on: n, key: { k: 'lit', v: id.v }, safe };
      } else if (safe) throw new ExprError('After ? comes a field in square brackets, like ?[\'body/Title\'].');
      else return n;
    }
  };
  const n = primary();
  if (i < toks.length) throw new ExprError('The expression has something extra at the end. Check the commas and brackets.');
  return n;
}

/** Every call in an expression, for finding what it uses. */
export function calls(n: Node): { name: string; args: Node[] }[] {
  if (n.k === 'lit') return [];
  if (n.k === 'get') return [...calls(n.on), ...calls(n.key)];
  return [{ name: n.name, args: n.args }, ...n.args.flatMap(calls)];
}
export const litText = (n: Node | undefined) => (n?.k === 'lit' && typeof n.v === 'string' ? n.v : undefined);

/* ------------------------------------------------------------------ dates */

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = (n: number) => String(n).padStart(2, '0');

function when(v: unknown, fn: string): number {
  if (typeof v !== 'string' || v === '')
    throw new ExprError(`The template language function '${fn}' expects its first parameter to be a string that contains the time. The provided value is of type '${v === null || v === undefined ? 'Null' : typeof v === 'string' ? 'empty text' : 'Integer'}'.`);
  const t = /^\d{4}-\d\d-\d\d/.test(v) ? Date.parse(/T/.test(v) ? (/Z|[+-]\d\d:\d\d$/.test(v) ? v : `${v}Z`) : `${v}T00:00:00Z`) : NaN;
  if (Number.isNaN(t)) throw new ExprError(`In the template language function '${fn}', the value provided for date time string '${v}' was not valid. The datetime string must match ISO 8601 format.`);
  return t;
}

export function formatDate(ms: number, f = "yyyy-MM-ddTHH:mm:ss.fffffffZ"): string {
  const d = new Date(ms);
  const [y, mo, da, h, mi, s, wd] = [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCDay()];
  if (f === 'd') f = 'M/d/yyyy';
  if (f === 'D') f = 'dddd, MMMM d, yyyy';
  if (f === 't') f = 'h:mm tt';
  return f.replace(/'([^']*)'|yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|HH|H|hh|h|mm|m|ss|s|tt|f+/g, (m, q) => {
    if (q !== undefined) return q;
    switch (m) {
      case 'yyyy': return String(y);
      case 'yy': return two(y % 100);
      case 'MMMM': return MONTHS[mo];
      case 'MMM': return MONTHS[mo].slice(0, 3);
      case 'MM': return two(mo + 1);
      case 'M': return String(mo + 1);
      case 'dddd': return DAYS[wd];
      case 'ddd': return DAYS[wd].slice(0, 3);
      case 'dd': return two(da);
      case 'd': return String(da);
      case 'HH': return two(h);
      case 'H': return String(h);
      case 'hh': return two(h % 12 || 12);
      case 'h': return String(h % 12 || 12);
      case 'mm': return two(mi);
      case 'm': return String(mi);
      case 'ss': return two(s);
      case 's': return String(s);
      case 'tt': return h < 12 ? 'AM' : 'PM';
      default: return '0'.repeat(m.length);
    }
  });
}

/* ------------------------------------------------------------------ functions */

const zone = (z: unknown, fn: string) => {
  const hit = ZONES[String(z)];
  if (!hit) throw new ExprError(`In the function '${fn}', the time zone '${z}' isn't known here. Try '${Object.keys(ZONES)[2]}'.`);
  return hit.min * 60000;
};
const num = (v: unknown, fn: string) => {
  if (typeof v === 'number') return v;
  throw new ExprError(`The template language function '${fn}' expects numbers. The provided value is of type '${v === null || v === undefined ? 'Null' : 'String'}'.`);
};
export const isEmpty = (v: unknown) => v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length);
const same = (a: unknown, b: unknown) => (a ?? null) === (b ?? null) || JSON.stringify(a) === JSON.stringify(b);
export const toText = (v: unknown): string => (v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v));

type Fn = (a: unknown[], s: Scope) => unknown;
const cmp = (name: string, f: (d: number) => boolean): Fn => ([a, b]) => {
  if (typeof a === 'number' && typeof b === 'number') return f(a - b);
  if (typeof a === 'string' && typeof b === 'string') return f(a < b ? -1 : a > b ? 1 : 0);
  throw new ExprError(`The template language function '${name}' expects two parameters of matching types. The provided values are of type '${typeOf(a)}' and '${typeOf(b)}'.`);
};
const typeOf = (v: unknown) => (v === null || v === undefined ? 'Null' : typeof v === 'number' ? 'Integer' : typeof v === 'string' ? 'String' : Array.isArray(v) ? 'Array' : typeof v === 'boolean' ? 'Boolean' : 'Object');

const FN: Record<string, { min: number; max: number; f: Fn }> = {
  triggeroutputs: { min: 0, max: 0, f: (_, s) => s.trigger },
  triggerbody: { min: 0, max: 0, f: (_, s) => get(s.trigger, 'body', true) },
  outputs: { min: 1, max: 1, f: ([n], s) => s.outputs(String(n)) },
  body: { min: 1, max: 1, f: ([n], s) => get(s.outputs(String(n)), 'body', true) },
  items: { min: 1, max: 1, f: ([n], s) => s.item(String(n)) },
  item: { min: 0, max: 0, f: (_, s) => s.item() },
  variables: { min: 1, max: 1, f: ([n], s) => s.variable(String(n)) },
  workflow: { min: 0, max: 0, f: (_, s) => ({ name: s.flowName, tags: { flowDisplayName: s.flowName }, run: { name: s.runId } }) },
  utcnow: { min: 0, max: 1, f: ([f], s) => formatDate(Date.parse(s.now), f === undefined ? undefined : String(f)) },
  formatdatetime: { min: 1, max: 3, f: ([d, f]) => formatDate(when(d, 'formatDateTime'), f === undefined ? undefined : String(f)) },
  adddays: { min: 2, max: 3, f: ([d, n, f]) => formatDate(when(d, 'addDays') + num(n, 'addDays') * 864e5, f === undefined ? undefined : String(f)) },
  addhours: { min: 2, max: 3, f: ([d, n, f]) => formatDate(when(d, 'addHours') + num(n, 'addHours') * 36e5, f === undefined ? undefined : String(f)) },
  converttimezone: { min: 3, max: 4, f: ([d, a, b, f]) => formatDate(when(d, 'convertTimeZone') - zone(a, 'convertTimeZone') + zone(b, 'convertTimeZone'), f === undefined ? undefined : String(f)) },
  convertfromutc: { min: 2, max: 3, f: ([d, b, f]) => formatDate(when(d, 'convertFromUtc') + zone(b, 'convertFromUtc'), f === undefined ? undefined : String(f)) },
  startofday: { min: 1, max: 2, f: ([d, f]) => formatDate(Math.floor(when(d, 'startOfDay') / 864e5) * 864e5, f === undefined ? undefined : String(f)) },
  concat: { min: 1, max: 99, f: (a) => a.map(toText).join('') },
  if: { min: 3, max: 3, f: ([c, a, b]) => (bool(c, 'if') ? a : b) },
  equals: { min: 2, max: 2, f: ([a, b]) => same(a, b) },
  greater: { min: 2, max: 2, f: cmp('greater', (d) => d > 0) },
  greaterorequals: { min: 2, max: 2, f: cmp('greaterOrEquals', (d) => d >= 0) },
  less: { min: 2, max: 2, f: cmp('less', (d) => d < 0) },
  lessorequals: { min: 2, max: 2, f: cmp('lessOrEquals', (d) => d <= 0) },
  and: { min: 1, max: 99, f: (a) => a.every((x) => bool(x, 'and')) },
  or: { min: 1, max: 99, f: (a) => a.some((x) => bool(x, 'or')) },
  not: { min: 1, max: 1, f: ([a]) => !bool(a, 'not') },
  empty: { min: 1, max: 1, f: ([a]) => isEmpty(a) },
  coalesce: { min: 1, max: 99, f: (a) => a.find((x) => x !== null && x !== undefined) ?? null },
  length: {
    min: 1,
    max: 1,
    f: ([a]) => {
      if (typeof a === 'string' || Array.isArray(a)) return a.length;
      throw new ExprError(`The template language function 'length' expects its parameter to be an array or a string. The provided value is of type '${typeOf(a)}'.`);
    },
  },
  first: { min: 1, max: 1, f: ([a]) => (Array.isArray(a) ? a[0] : String(a)[0]) },
  last: { min: 1, max: 1, f: ([a]) => (Array.isArray(a) ? a[a.length - 1] : String(a).slice(-1)) },
  join: { min: 2, max: 2, f: ([a, b]) => (Array.isArray(a) ? a.map(toText).join(String(b)) : toText(a)) },
  contains: { min: 2, max: 2, f: ([a, b]) => (Array.isArray(a) ? a.includes(b) : toText(a).includes(toText(b))) },
  toupper: { min: 1, max: 1, f: ([a]) => toText(a).toUpperCase() },
  tolower: { min: 1, max: 1, f: ([a]) => toText(a).toLowerCase() },
  trim: { min: 1, max: 1, f: ([a]) => toText(a).trim() },
  replace: { min: 3, max: 3, f: ([a, b, c]) => toText(a).split(toText(b)).join(toText(c)) },
  string: { min: 1, max: 1, f: ([a]) => toText(a) },
  int: {
    min: 1,
    max: 1,
    f: ([a]) => {
      if (/^\s*-?\d+\s*$/.test(toText(a))) return Number(a);
      throw new ExprError(`The template language function 'int' was invoked with a parameter that is not valid. The value '${toText(a)}' cannot be converted to the target type.`);
    },
  },
  add: { min: 2, max: 2, f: ([a, b]) => num(a, 'add') + num(b, 'add') },
  sub: { min: 2, max: 2, f: ([a, b]) => num(a, 'sub') - num(b, 'sub') },
  mul: { min: 2, max: 2, f: ([a, b]) => num(a, 'mul') * num(b, 'mul') },
  div: { min: 2, max: 2, f: ([a, b]) => Math.trunc(num(a, 'div') / num(b, 'div')) },
};
const FN_NAMES = new Set(Object.keys(FN));
const bool = (v: unknown, fn: string) => {
  if (typeof v === 'boolean') return v;
  throw new ExprError(`The template language function '${fn}' expects a true or false value. The provided value is of type '${typeOf(v)}'.`);
};

/** A field, or a path of fields ('body/Title'). */
function get(on: unknown, key: unknown, safe: boolean): unknown {
  if (on === null || on === undefined) {
    if (safe) return null;
    throw new ExprError(`The template language expression cannot be evaluated because property '${key}' cannot be selected on a value that's empty.`);
  }
  if (Array.isArray(on)) {
    if (typeof key === 'number') return on[key] ?? null;
    throw new ExprError(`The template language expression cannot be evaluated because property '${key}' cannot be selected on a list. Use Apply to each.`);
  }
  const o = on as Record<string, unknown>;
  const k = String(key);
  if (k in o) return o[k];
  const cut = k.indexOf('/');
  if (cut > 0) return get(o[k.slice(0, cut)], k.slice(cut + 1), safe);
  if (safe) return null;
  throw new ExprError(`The template language expression cannot be evaluated because property '${k}' doesn't exist. Available properties are '${Object.keys(o).join(', ')}'.`);
}

export function evaluate(n: Node, s: Scope): unknown {
  if (n.k === 'lit') return n.v;
  if (n.k === 'get') return get(evaluate(n.on, s), evaluate(n.key, s), n.safe);
  const fn = FN[n.name];
  // if() only works out the side it needs, so if(empty(x), 'none', formatDateTime(x)) is safe.
  if (n.name === 'if' && n.args.length === 3) return bool(evaluate(n.args[0], s), 'if') ? evaluate(n.args[1], s) : evaluate(n.args[2], s);
  if (n.args.length < fn.min || n.args.length > fn.max) throw new ExprError(countMsg(n.name, fn.min, fn.max, n.args.length));
  return fn.f(n.args.map((a) => evaluate(a, s)), s);
}
const NICE: Record<string, string> = { formatdatetime: 'formatDateTime', adddays: 'addDays', addhours: 'addHours', utcnow: 'utcNow', converttimezone: 'convertTimeZone', convertfromutc: 'convertFromUtc', greaterorequals: 'greaterOrEquals', lessorequals: 'lessOrEquals', triggeroutputs: 'triggerOutputs', triggerbody: 'triggerBody' };
const countMsg = (name: string, min: number, max: number, got: number) =>
  `'${NICE[name] ?? name}' needs ${min === max ? min : max === 99 ? `at least ${min}` : `${min} to ${max}`} value${min === 1 && max === 1 ? '' : 's'} in its brackets, and it has ${got}.`;

/** Problems visible without running: syntax, unknown functions and the number of values. */
export function lint(src: string): string | null {
  try {
    const n = parse(src);
    for (const c of calls(n)) {
      const fn = FN[c.name];
      if (c.args.length < fn.min || c.args.length > fn.max) return countMsg(c.name, fn.min, fn.max, c.args.length);
    }
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : 'The expression is invalid.';
  }
}

/* ------------------------------------------------------------------ text with @{…} in it */

export type Part = { text: string } | { x: string };

/** Split "Finding: @{triggerBody()?['Title']}" into its text and expressions. */
export function split(src: string): Part[] {
  const out: Part[] = [];
  let text = '';
  let i = 0;
  while (i < src.length) {
    if (src.startsWith('@{', i)) {
      let j = i + 2;
      let q = false;
      while (j < src.length && (q || src[j] !== '}')) {
        if (src[j] === "'") q = !q;
        j++;
      }
      if (j < src.length) {
        if (text) out.push({ text });
        text = '';
        out.push({ x: src.slice(i + 2, j) });
        i = j + 1;
        continue;
      }
    }
    text += src[i++];
  }
  if (text) out.push({ text });
  return out;
}

export const exprsIn = (src: string) => split(src).flatMap((p) => ('x' in p ? [p.x] : []));

/** A parameter's value: one expression alone keeps its type, anything else is text. */
export function fillIn(src: string, s: Scope): unknown {
  const parts = split(src);
  if (parts.length === 1 && 'x' in parts[0]) return evaluate(parse(parts[0].x), s);
  return parts.map((p) => ('x' in p ? toText(evaluate(parse(p.x), s)) : p.text)).join('');
}
