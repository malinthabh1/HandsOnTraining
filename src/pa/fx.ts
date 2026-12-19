/**
 * A small Power Fx: parse a formula, evaluate data properties, run behaviour properties
 * (Navigate, Patch, SubmitForm, Set…) and check formulas the way Power Apps Studio does,
 * including SharePoint delegation: a part that can't be delegated only sees the first
 * `rowLimit` items (500 by default).
 */
import { addItem, listItems, removeItem, writeItem } from './gemba';
import { allCtrls, fromSerial, MONTHS, DAYS, TODAY, serial, type Ctrl, type Item, type ListCol, type PaApp, type Screen } from './model';

/* ------------------------------------------------------------------ values */

export interface FxDate {
  k: 'date';
  n: number;
}
export interface FxRec {
  k: 'rec';
  f: Record<string, FxVal>;
  /** The data source a record came from, and its ID there */
  src?: string;
  id?: number;
  /** Defaults(source): a record that isn't saved yet */
  isNew?: boolean;
}
export interface FxTab {
  k: 'tab';
  rows: FxRec[];
  /** Still a query SharePoint can run (delegable), on this data source */
  src?: string;
}
export interface FxColor {
  k: 'color';
  c: string;
}
export interface FxEnum {
  k: 'enum';
  e: string;
  v: string;
}
export interface FxRef {
  k: 'ref';
  kind: 'ctrl' | 'screen' | 'enums';
  name: string;
}
export type FxVal = null | number | string | boolean | FxDate | FxRec | FxTab | FxColor | FxEnum | FxRef;

export class FxError extends Error {}
const err = (msg: string): never => {
  throw new FxError(msg);
};

export const isRec = (v: FxVal): v is FxRec => !!v && typeof v === 'object' && v.k === 'rec';
export const isTab = (v: FxVal): v is FxTab => !!v && typeof v === 'object' && v.k === 'tab';
export const isDate = (v: FxVal): v is FxDate => !!v && typeof v === 'object' && v.k === 'date';
export const isEnum = (v: FxVal, e?: string): v is FxEnum => !!v && typeof v === 'object' && v.k === 'enum' && (!e || v.e === e);
export const rec = (f: Record<string, FxVal>): FxRec => ({ k: 'rec', f });
export const tab = (rows: FxRec[], src?: string): FxTab => ({ k: 'tab', rows, src });
export const dateV = (n: number): FxDate => ({ k: 'date', n });

/* ------------------------------------------------------------------ enums */

export const COLORS: Record<string, string> = {
  Red: '#ff0000',
  DarkRed: '#8b0000',
  Green: '#008000',
  DarkGreen: '#006400',
  Blue: '#0000ff',
  Navy: '#000080',
  White: '#ffffff',
  Black: '#000000',
  Gray: '#808080',
  LightGray: '#d3d3d3',
  DarkGray: '#a9a9a9',
  Orange: '#ffa500',
  Yellow: '#ffff00',
  Purple: '#800080',
  Teal: '#008080',
  Silver: '#c0c0c0',
  Gold: '#ffd700',
  Transparent: 'rgba(0,0,0,0)',
};
export const ICONS = ['Add', 'ChevronRight', 'ChevronLeft', 'ArrowLeft', 'Cancel', 'Check', 'Edit', 'Trash', 'Search', 'Save', 'Information', 'Filter', 'Sort', 'Home', 'Person', 'Warning'];
const ENUMS: Record<string, string[]> = {
  Color: Object.keys(COLORS),
  DisplayMode: ['Edit', 'View', 'Disabled'],
  SortOrder: ['Ascending', 'Descending'],
  NotificationType: ['Success', 'Error', 'Warning', 'Information'],
  ScreenTransition: ['None', 'Fade', 'Cover', 'UnCover', 'CoverRight', 'UnCoverRight'],
  FormMode: ['Edit', 'New', 'View'],
  Icon: ICONS,
  DateTimeFormat: ['ShortDate', 'LongDate'],
  TextAlign: ['Left', 'Center', 'Right'],
  FontWeight: ['Normal', 'Semibold', 'Bold'],
};
export const ENUM_NAMES = Object.keys(ENUMS);

/* ------------------------------------------------------------------ tokens */

type Tok = { t: 'num' | 'str' | 'id' | 'op' | 'eof'; v: string; pos: number; end: number; quoted?: boolean };
const OPS2 = ['<=', '>=', '<>', '&&', '||'];
const OPS1 = '&+-*/=<>(){}[],;.:!^%@';

export function tokenize(src: string): Tok[] {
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
    if (c === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      i = e < 0 ? src.length : e + 2;
      continue;
    }
    const s = i;
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      while (i < src.length && /[0-9.]/.test(src[i])) i++;
      if (/[eE]/.test(src[i] ?? '') && /[-+0-9]/.test(src[i + 1] ?? '')) {
        i += 2;
        while (/[0-9]/.test(src[i] ?? '')) i++;
      }
      out.push({ t: 'num', v: src.slice(s, i), pos: s, end: i });
      continue;
    }
    if (c === '"' || c === '“' || c === '”') {
      let v = '';
      i++;
      for (;;) {
        if (i >= src.length) err('A text value is missing its closing quote (").');
        if (src[i] === '"' || src[i] === '”' || src[i] === '“') {
          if (src[i + 1] === '"') {
            v += '"';
            i += 2;
            continue;
          }
          i++;
          break;
        }
        v += src[i++];
      }
      out.push({ t: 'str', v, pos: s, end: i });
      continue;
    }
    if (c === "'") {
      const e = src.indexOf("'", i + 1);
      if (e < 0) err("A name in single quotes is missing its closing quote (').");
      out.push({ t: 'id', v: src.slice(i + 1, e), pos: s, end: e + 1, quoted: true });
      i = e + 1;
      continue;
    }
    if (/[A-Za-z_À-￿]/.test(c)) {
      while (i < src.length && /[A-Za-z0-9_À-￿]/.test(src[i])) i++;
      out.push({ t: 'id', v: src.slice(s, i), pos: s, end: i });
      continue;
    }
    const two = src.slice(i, i + 2);
    if (OPS2.includes(two)) {
      out.push({ t: 'op', v: two, pos: s, end: i + 2 });
      i += 2;
      continue;
    }
    if (OPS1.includes(c)) {
      out.push({ t: 'op', v: c, pos: s, end: i + 1 });
      i++;
      continue;
    }
    err(`Unexpected character “${c}”.`);
  }
  out.push({ t: 'eof', v: '', pos: src.length, end: src.length });
  return out;
}

/** Rename a control, screen or variable everywhere in a formula (not inside text, not after a dot). */
export function renameRefs(src: string, from: string, to: string): string {
  if (!src || !src.includes(from)) return src;
  let toks: Tok[];
  try {
    toks = tokenize(src);
  } catch {
    return src;
  }
  let out = '';
  let last = 0;
  toks.forEach((k, i) => {
    if (k.t !== 'id' || k.v !== from || (i > 0 && toks[i - 1].t === 'op' && toks[i - 1].v === '.')) return;
    out += src.slice(last, k.pos) + (k.quoted || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(to) ? `'${to}'` : to);
    last = k.end;
  });
  return out + src.slice(last);
}

/* ------------------------------------------------------------------ parser */

export type Node =
  | { t: 'num'; v: number }
  | { t: 'str'; v: string }
  | { t: 'id'; n: string; pos: number }
  | { t: 'mem'; o: Node; n: string; pos: number }
  | { t: 'call'; f: string; args: Node[]; pos: number }
  | { t: 'bin'; op: string; a: Node; b: Node; pos: number }
  | { t: 'un'; op: string; a: Node }
  | { t: 'rec'; fields: [string, Node][] }
  | { t: 'tab'; items: Node[] }
  | { t: 'chain'; items: Node[] };

const CMP = ['=', '<>', '<', '>', '<=', '>='];

export function parse(src: string): Node | null {
  const toks = tokenize(src);
  let i = 0;
  const peek = () => toks[i];
  const isOp = (v: string) => toks[i].t === 'op' && toks[i].v === v;
  const isKw = (v: string) => toks[i].t === 'id' && !toks[i].quoted && toks[i].v === v;
  const expect = (v: string) => {
    if (!isOp(v)) err(toks[i].t === 'eof' ? `Expected “${v}” before the end of the formula.` : `Expected “${v}” but found “${toks[i].v}”.`);
    i++;
  };
  if (toks[0].t === 'eof') return null;

  const chain = (): Node => {
    const items = [expr()];
    while (isOp(';')) {
      i++;
      if (toks[i].t === 'eof' || isOp(')') || isOp(',')) break;
      items.push(expr());
    }
    return items.length === 1 ? items[0] : { t: 'chain', items };
  };
  const expr = (): Node => or();
  const or = (): Node => {
    let a = and();
    while (isOp('||') || isKw('Or')) {
      const pos = peek().pos;
      i++;
      a = { t: 'bin', op: 'Or', a, b: and(), pos };
    }
    return a;
  };
  const and = (): Node => {
    let a = cmp();
    while (isOp('&&') || isKw('And')) {
      const pos = peek().pos;
      i++;
      a = { t: 'bin', op: 'And', a, b: cmp(), pos };
    }
    return a;
  };
  const cmp = (): Node => {
    let a = cat();
    for (;;) {
      const k = peek();
      if (k.t === 'op' && CMP.includes(k.v)) {
        i++;
        a = { t: 'bin', op: k.v, a, b: cat(), pos: k.pos };
      } else if (isKw('in') || isKw('exactin')) {
        i++;
        a = { t: 'bin', op: k.v, a, b: cat(), pos: k.pos };
      } else return a;
    }
  };
  const cat = (): Node => {
    let a = add();
    while (isOp('&')) {
      const pos = peek().pos;
      i++;
      a = { t: 'bin', op: '&', a, b: add(), pos };
    }
    return a;
  };
  const add = (): Node => {
    let a = mul();
    while (isOp('+') || isOp('-')) {
      const k = toks[i++];
      a = { t: 'bin', op: k.v, a, b: mul(), pos: k.pos };
    }
    return a;
  };
  const mul = (): Node => {
    let a = unary();
    while (isOp('*') || isOp('/')) {
      const k = toks[i++];
      a = { t: 'bin', op: k.v, a, b: unary(), pos: k.pos };
    }
    return a;
  };
  const unary = (): Node => {
    if (isOp('-')) {
      i++;
      return { t: 'un', op: '-', a: unary() };
    }
    if (isOp('!') || (isKw('Not') && !(toks[i + 1].t === 'op' && toks[i + 1].v === '('))) {
      i++;
      return { t: 'un', op: '!', a: unary() };
    }
    let a = primary();
    if (isOp('%')) {
      i++;
      a = { t: 'bin', op: '/', a, b: { t: 'num', v: 100 }, pos: 0 };
    }
    return a;
  };
  const primary = (): Node => {
    const k = peek();
    let n: Node;
    if (k.t === 'num') {
      i++;
      n = { t: 'num', v: Number(k.v) };
    } else if (k.t === 'str') {
      i++;
      n = { t: 'str', v: k.v };
    } else if (k.t === 'id') {
      i++;
      if (isOp('(') && !k.quoted) {
        i++;
        const args: Node[] = [];
        if (!isOp(')')) {
          args.push(chain());
          while (isOp(',')) {
            i++;
            args.push(chain());
          }
        }
        expect(')');
        n = { t: 'call', f: k.v, args, pos: k.pos };
      } else n = { t: 'id', n: k.v, pos: k.pos };
    } else if (isOp('(')) {
      i++;
      n = chain();
      expect(')');
    } else if (isOp('{')) {
      i++;
      const fields: [string, Node][] = [];
      while (!isOp('}')) {
        const f = peek();
        if (f.t !== 'id' && f.t !== 'str') err(`Expected a field name in the record but found “${f.v || 'the end'}”.`);
        i++;
        expect(':');
        fields.push([f.v, expr()]);
        if (!isOp(',')) break;
        i++;
      }
      expect('}');
      n = { t: 'rec', fields };
    } else if (isOp('[')) {
      i++;
      const items: Node[] = [];
      while (!isOp(']')) {
        items.push(expr());
        if (!isOp(',')) break;
        i++;
      }
      expect(']');
      n = { t: 'tab', items };
    } else if (k.t === 'eof') {
      return err('The formula isn’t finished: something is missing at the end.');
    } else return err(`Unexpected characters: “${k.v}”. Check for a missing comma, bracket or quote.`);
    while (isOp('.')) {
      i++;
      const m = peek();
      if (m.t !== 'id') err('Expected a name after the dot.');
      i++;
      n = { t: 'mem', o: n, n: m.v, pos: m.pos };
    }
    return n;
  };

  const root = chain();
  if (toks[i].t !== 'eof') err(`Unexpected characters: “${toks[i].v}”. Check for a missing comma, bracket or operator.`);
  return root;
}

const parsed = new Map<string, Node | null | FxError>();
export function parseCached(src: string): Node | null {
  let r = parsed.get(src);
  if (r === undefined) {
    try {
      r = parse(src);
    } catch (e) {
      r = e instanceof FxError ? e : new FxError(String(e));
    }
    if (parsed.size > 4000) parsed.clear();
    parsed.set(src, r);
  }
  if (r instanceof FxError) throw r;
  return r;
}

/* ------------------------------------------------------------------ conversions */

export const fmtNum = (n: number) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(10))));
export function toText(v: FxVal): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return fmtNum(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (v.k === 'date') {
    const { y, m, d } = fromSerial(v.n);
    return `${d}/${m}/${y}`;
  }
  if (v.k === 'enum') return v.v;
  if (v.k === 'color') return v.c;
  if (v.k === 'rec') return err('Expected text but found a record. Use one of its fields, such as .Title.');
  if (v.k === 'tab') return err('Expected text but found a table. Use CountRows, First or Concat to get one value.');
  return err(`Expected text but found the ${v.kind === 'ctrl' ? 'control' : v.kind} ${v.name}. Use one of its properties, such as ${v.name}.Text.`);
}
export function toNum(v: FxVal): number {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string') {
    const n = Number(v.replace(/,/g, ''));
    return Number.isNaN(n) ? err(`Expected a number but found the text “${v}”.`) : n;
  }
  if (v.k === 'date') return v.n;
  return err('Expected a number.');
}
export function toBool(v: FxVal): boolean {
  if (v === null || v === undefined) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.toLowerCase() === 'true' ? true : v === '' || v.toLowerCase() === 'false' ? false : err(`Expected true or false but found “${v}”.`);
  return err('Expected true or false.');
}
export const blank = (v: FxVal) => v === null || v === undefined || v === '';
export function same(a: FxVal, b: FxVal): boolean {
  if (blank(a) && blank(b)) return true;
  if (blank(a) || blank(b)) return false;
  if (isDate(a) || isDate(b)) return toNum(a) === toNum(b);
  if (typeof a === 'number' || typeof b === 'number') {
    const x = typeof a === 'string' ? Number(a) : toNum(a);
    const y = typeof b === 'string' ? Number(b) : toNum(b);
    return x === y;
  }
  if (typeof a === 'boolean' || typeof b === 'boolean') return toBool(a) === toBool(b);
  if (typeof a === 'string' && typeof b === 'string') return a === b;
  if (isRec(a) && isRec(b)) return a.src && a.src === b.src ? a.id === b.id : JSON.stringify(a.f) === JSON.stringify(b.f);
  if (isEnum(a) && isEnum(b)) return a.e === b.e && a.v === b.v;
  if (typeof a === 'object' && typeof b === 'object' && a?.k === 'color' && b?.k === 'color') return a.c === b.c;
  if (typeof a === 'string' || typeof b === 'string') return toText(a) === toText(b);
  return false;
}
function order(a: FxVal, b: FxVal): number {
  if (blank(a) && blank(b)) return 0;
  if (typeof a === 'string' && typeof b === 'string') return a.localeCompare(b);
  if (typeof a === 'string' && blank(b)) return 1;
  if (blank(a) && typeof b === 'string') return -1;
  return toNum(a) - toNum(b);
}
export function colorOf(v: FxVal): string | null {
  if (v && typeof v === 'object' && v.k === 'color') return v.c;
  if (typeof v === 'string' && /^#|^rgb/.test(v)) return v;
  return null;
}

export function fmtDate(n: number, f: string): string {
  const { y, m, d, wd } = fromSerial(n);
  return f.replace(/dddd|ddd|dd|d|mmmm|mmm|mm|m|yyyy|yy/gi, (t) => {
    switch (t.toLowerCase()) {
      case 'dddd':
        return DAYS[wd];
      case 'ddd':
        return DAYS[wd].slice(0, 3);
      case 'dd':
        return String(d).padStart(2, '0');
      case 'd':
        return String(d);
      case 'mmmm':
        return MONTHS[m - 1];
      case 'mmm':
        return MONTHS[m - 1].slice(0, 3);
      case 'mm':
        return String(m).padStart(2, '0');
      case 'm':
        return String(m);
      case 'yyyy':
        return String(y);
      default:
        return String(y).slice(2);
    }
  });
}
function fmtNumber(n: number, f: string): string {
  const pct = f.includes('%');
  const x = pct ? n * 100 : n;
  const dec = (f.split('.')[1] ?? '').replace(/[^0#]/g, '').length;
  let s = x.toFixed(dec);
  if (f.includes(',')) {
    const [a, b] = s.split('.');
    s = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? `.${b}` : '');
  }
  return s + (pct ? '%' : '');
}

/* ------------------------------------------------------------------ runtime */

export interface Notice {
  msg: string;
  type: string;
}
export interface Runtime {
  /** The screen being shown */
  screen: string;
  stack: string[];
  vars: Record<string, FxVal>;
  /** Context variables, by screen name */
  locals: Record<string, Record<string, FxVal>>;
  cols: Record<string, FxRec[]>;
  /** What the user typed or picked, by control name */
  inputs: Record<string, FxVal>;
  /** Gallery selection: the row's key (`id:12` or `i:3`) */
  gal: Record<string, string>;
  forms: Record<string, 'edit' | 'new' | 'view'>;
  formErr: Record<string, string>;
  /** A form's record after a successful save (its LastSubmit), by form name */
  submitted: Record<string, FxRec>;
  notice: Notice | null;
  started: boolean;
}
export const newRuntime = (app: PaApp): Runtime => ({
  screen: app.screens[0]?.name ?? '',
  stack: [],
  vars: {},
  locals: {},
  cols: {},
  inputs: {},
  gal: {},
  forms: {},
  formErr: {},
  submitted: {},
  notice: null,
  started: false,
});

export interface Warn {
  msg: string;
}

const BEHAVIOUR = new Set([
  'Navigate',
  'Back',
  'Set',
  'UpdateContext',
  'Collect',
  'ClearCollect',
  'Clear',
  'Patch',
  'Remove',
  'SubmitForm',
  'NewForm',
  'EditForm',
  'ViewForm',
  'ResetForm',
  'Reset',
  'Notify',
  'Refresh',
  'Select',
  'Launch',
  'Exit',
]);
const DATA_FNS = new Set([
  'If',
  'Switch',
  'IsBlank',
  'IsEmpty',
  'Blank',
  'Filter',
  'Search',
  'LookUp',
  'Sort',
  'SortByColumns',
  'StartsWith',
  'EndsWith',
  'CountRows',
  'CountIf',
  'Sum',
  'Average',
  'Max',
  'Min',
  'Text',
  'Value',
  'Len',
  'Lower',
  'Upper',
  'Proper',
  'Left',
  'Right',
  'Mid',
  'Trim',
  'Concatenate',
  'Concat',
  'Substitute',
  'Today',
  'Now',
  'Date',
  'DateAdd',
  'DateDiff',
  'Year',
  'Month',
  'Day',
  'Weekday',
  'Round',
  'RoundUp',
  'RoundDown',
  'Abs',
  'User',
  'First',
  'Last',
  'FirstN',
  'LastN',
  'Index',
  'Distinct',
  'Table',
  'RGBA',
  'ColorValue',
  'Not',
  'And',
  'Or',
  'Defaults',
  'Coalesce',
  'ForAll',
  'IsNumeric',
]);
export const KNOWN_FNS = new Set([...BEHAVIOUR, ...DATA_FNS]);
/** Functions whose later arguments run once per row, with the row's fields in scope. */
const SCOPED = new Set(['Filter', 'LookUp', 'Sort', 'CountIf', 'Sum', 'Average', 'Max', 'Min', 'Concat', 'ForAll', 'Distinct']);

export const USER = { FullName: 'Sam Silva', Email: 'sam.silva@contoso.com' };

/** Every property each control type has, for checking names like btnSave.Fill. */
export const CTRL_PROPS: Record<string, string[]> = {
  label: ['Text', 'Size', 'Color', 'Fill', 'FontWeight', 'Align', 'Visible', 'X', 'Y', 'Width', 'Height', 'OnSelect'],
  button: ['Text', 'OnSelect', 'Fill', 'Color', 'DisplayMode', 'Visible', 'X', 'Y', 'Width', 'Height'],
  textInput: ['Default', 'Placeholder', 'DisplayMode', 'Visible', 'OnChange', 'X', 'Y', 'Width', 'Height', 'Value', 'Text'],
  dropdown: ['Items', 'Default', 'OnChange', 'DisplayMode', 'Visible', 'X', 'Y', 'Width', 'Height', 'Selected', 'SelectedText', 'Value'],
  datePicker: ['DefaultDate', 'DisplayMode', 'Visible', 'X', 'Y', 'Width', 'Height', 'SelectedDate', 'Value'],
  gallery: ['Items', 'OnSelect', 'TemplateSize', 'Fill', 'Visible', 'X', 'Y', 'Width', 'Height', 'Selected', 'AllItems'],
  form: ['DataSource', 'Item', 'DefaultMode', 'OnSuccess', 'OnFailure', 'Visible', 'X', 'Y', 'Width', 'Height', 'Valid', 'Mode', 'Error', 'LastSubmit', 'Unsaved'],
  icon: ['Icon', 'Color', 'OnSelect', 'AccessibleLabel', 'DisplayMode', 'Visible', 'X', 'Y', 'Width', 'Height'],
  rect: ['Fill', 'OnSelect', 'Visible', 'X', 'Y', 'Width', 'Height'],
};
const BEHAVIOUR_PROPS = new Set(['OnSelect', 'OnChange', 'OnSuccess', 'OnFailure', 'OnVisible', 'OnStart']);
export const isBehaviourProp = (p: string) => BEHAVIOUR_PROPS.has(p);

/** A form's card input, as the engine sees it. */
interface CardRef {
  form: Ctrl;
  field: string;
  col: ListCol | undefined;
}

/**
 * Evaluates one app with one runtime. Data properties are memoised per instance, so make a new
 * Fx after anything changes. Behaviour formulas change `app` (the list) and `rt` in place:
 * read them back after `run`.
 */
export class Fx {
  app: PaApp;
  rt: Runtime;
  /** Delegation warnings, by `control.Property` */
  warns = new Map<string, Warn[]>();
  private memo = new Map<string, FxVal>();
  private busy = new Set<string>();
  private rowsCache: FxRec[] | null = null;
  private where: string | null = null;
  private behaviour = false;
  private scopes: FxRec[] = [];
  private thisItem: FxRec | null = null;
  private screen = '';
  private self: string | null = null;
  private parent: string | null = null;
  private ctrls = new Map<string, { ctrl: Ctrl; screen: Screen; parent: Ctrl | null }>();
  private cards = new Map<string, CardRef>();
  private named = new Map<string, Node | null>();
  readonly limit: number;

  constructor(app: PaApp, rt: Runtime) {
    this.app = app;
    this.rt = rt;
    this.limit = app.rowLimit || 500;
    for (const x of allCtrls(app)) {
      this.ctrls.set(x.ctrl.name, x);
      for (const c of x.ctrl.cards ?? []) this.cards.set(c.input, { form: x.ctrl, field: c.field, col: this.listCol(c.field) });
    }
    for (const part of app.formulas.split(';')) {
      const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=([\s\S]*)$/.exec(part);
      if (!m) continue;
      try {
        this.named.set(m[1], parse(m[2]));
      } catch {
        this.named.set(m[1], null);
      }
    }
  }

  /* ---------------------------------------------------------- data */

  source(name: string) {
    return this.app.data.find((d) => d.name === name);
  }
  /** The list columns the app knows about (as of its last refresh). */
  knownCols(): ListCol[] {
    const ds = this.source(this.app.list.name);
    if (!ds) return [];
    return this.app.list.cols.filter((c) => !ds.cols || ds.cols.includes(c.name));
  }
  listCol(field: string) {
    return this.knownCols().find((c) => c.name === field || c.display === field);
  }
  private toFx(c: ListCol, v: Item[string]): FxVal {
    if (v === null || v === undefined || v === '') return null;
    return c.type === 'date' && typeof v === 'number' ? dateV(v) : (v as FxVal);
  }
  rows(): FxRec[] {
    if (this.rowsCache) return this.rowsCache;
    const cols = this.knownCols();
    this.rowsCache = listItems(this.app.list).map((it) => {
      const f: Record<string, FxVal> = { ID: Number(it.ID) };
      for (const c of cols) f[c.name] = this.toFx(c, it[c.name]);
      return { k: 'rec', f, src: this.app.list.name, id: Number(it.ID) };
    });
    return this.rowsCache;
  }
  private dropRows() {
    this.rowsCache = null;
    this.memo.clear();
  }

  /* ---------------------------------------------------------- public */

  /** Evaluate a control's data property (in a gallery row when `row` is given). */
  prop(name: string, prop: string, row?: FxRec | null): FxVal {
    const x = this.ctrls.get(name);
    if (!x) return err(`Name isn't valid. '${name}' isn't recognized.`);
    return this.ctrlProp(x.ctrl, prop, row ?? null);
  }

  /** A screen's property (Fill). */
  screenProp(s: Screen, prop: string): FxVal {
    const f = s.props[prop];
    if (!f?.trim()) return null;
    return this.evalIn(f, { screen: s.name, where: `${s.name}.${prop}` });
  }

  /** Evaluate a formula as if it were in a property: what the formula bar previews. */
  evalIn(src: string, o: { screen?: string; row?: FxRec | null; self?: string; parent?: string | null; where?: string }): FxVal {
    const node = parseCached(src);
    if (!node) return null;
    const save = [this.screen, this.thisItem, this.self, this.parent, this.where, this.scopes, this.behaviour] as const;
    this.screen = o.screen ?? this.screen;
    this.thisItem = o.row ?? null;
    this.self = o.self ?? null;
    this.parent = o.parent ?? null;
    this.where = o.where ?? null;
    this.scopes = [];
    this.behaviour = false;
    try {
      return this.ev(node);
    } finally {
      [this.screen, this.thisItem, this.self, this.parent, this.where, this.scopes, this.behaviour] = save;
    }
  }

  /** Run a behaviour formula (OnSelect…) in the context of a control or screen. */
  run(src: string, o: { screen: string; row?: FxRec | null; self?: string; parent?: string | null }) {
    const node = parseCached(src);
    if (!node) return;
    const save = [this.screen, this.thisItem, this.self, this.parent, this.where, this.scopes, this.behaviour] as const;
    this.screen = o.screen;
    this.thisItem = o.row ?? null;
    this.self = o.self ?? null;
    this.parent = o.parent ?? null;
    this.where = null;
    this.scopes = [];
    this.behaviour = true;
    try {
      this.ev(node);
    } finally {
      [this.screen, this.thisItem, this.self, this.parent, this.where, this.scopes, this.behaviour] = save;
      this.memo.clear();
    }
  }

  /** Run App.OnStart and the first screen's OnVisible, once. */
  start() {
    if (this.rt.started) return;
    this.rt.started = true;
    const first = this.app.screens[0];
    if (this.app.onStart.trim()) this.run(this.app.onStart, { screen: first?.name ?? '' });
    if (first?.props.OnVisible?.trim()) this.run(first.props.OnVisible, { screen: first.name });
  }

  /** Rows a gallery shows. */
  items(g: Ctrl): FxRec[] {
    const v = this.ctrlProp(g, 'Items', null);
    return isTab(v) ? v.rows : [];
  }
  rowKey(r: FxRec, i: number) {
    return r.src && r.id !== undefined ? `id:${r.id}` : `i:${i}`;
  }
  selected(g: Ctrl): FxRec | null {
    const rows = this.items(g);
    const k = this.rt.gal[g.name];
    const i = k ? rows.findIndex((r, j) => this.rowKey(r, j) === k) : -1;
    return rows[i >= 0 ? i : 0] ?? null;
  }
  formMode(f: Ctrl): 'edit' | 'new' | 'view' {
    const m = this.rt.forms[f.name];
    if (m) return m;
    try {
      const d = f.props.DefaultMode ? this.evalIn(f.props.DefaultMode, { screen: this.screenOf(f) }) : null;
      return isEnum(d, 'FormMode') ? (d.v.toLowerCase() as 'edit' | 'new' | 'view') : 'edit';
    } catch {
      return 'edit';
    }
  }
  /** The record a form shows (blank fields in new mode). */
  formItem(f: Ctrl): FxRec | null {
    if (this.formMode(f) === 'new') return this.defaults();
    const v = f.props.Item?.trim() ? this.ctrlProp(f, 'Item', null) : null;
    return isRec(v) ? v : null;
  }
  /** A card input's current value. */
  cardValue(input: string): FxVal {
    const c = this.cards.get(input);
    if (!c) return null;
    if (input in this.rt.inputs) return this.rt.inputs[input];
    const item = this.formItem(c.form);
    return item ? (item.f[c.col?.name ?? c.field] ?? null) : null;
  }
  isCard(name: string) {
    return this.cards.has(name);
  }
  cardInfo(name: string) {
    return this.cards.get(name);
  }
  formValid(f: Ctrl): string | null {
    const cols = this.knownCols();
    for (const c of cols.filter((x) => x.required)) {
      const card = f.cards?.find((k) => k.field === c.name);
      if (!card) return `${c.display} is required, but it isn’t a field in the form. Add it with Edit fields.`;
      if (blank(this.cardValue(card.input))) return `${c.display} is required.`;
    }
    for (const card of f.cards ?? []) {
      const col = this.listCol(card.field);
      const v = this.cardValue(card.input);
      if (col?.type === 'number' && !blank(v) && Number.isNaN(Number(toText(v)))) return `${col.display} must be a number.`;
    }
    return null;
  }
  defaults(): FxRec {
    const f: Record<string, FxVal> = { ID: null };
    for (const c of this.knownCols()) f[c.name] = null;
    return { k: 'rec', f, src: this.app.list.name, isNew: true };
  }
  screenOf(c: Ctrl) {
    return this.ctrls.get(c.name)?.screen.name ?? '';
  }

  /* ---------------------------------------------------------- controls */

  private ctrlProp(c: Ctrl, prop: string, row: FxRec | null): FxVal {
    const x = this.ctrls.get(c.name);
    const screen = x?.screen.name ?? this.screen;
    switch (c.type) {
      case 'textInput':
        if (prop === 'Value' || prop === 'Text') return c.name in this.rt.inputs ? this.rt.inputs[c.name] : toText(this.ctrlProp(c, 'Default', row));
        break;
      case 'datePicker':
        if (prop === 'SelectedDate' || prop === 'Value') return c.name in this.rt.inputs ? this.rt.inputs[c.name] : this.ctrlProp(c, 'DefaultDate', row);
        break;
      case 'dropdown':
        if (prop === 'Selected' || prop === 'Value' || prop === 'SelectedText') {
          const it = this.ctrlProp(c, 'Items', row);
          const rows = isTab(it) ? it.rows : [];
          const pick = c.name in this.rt.inputs ? toText(this.rt.inputs[c.name]) : c.props.Default?.trim() ? toText(this.ctrlProp(c, 'Default', row)) : null;
          const label = (r: FxRec) => toText(r.f.Value ?? Object.values(r.f)[0] ?? null);
          const r = (pick !== null ? rows.find((z) => label(z) === pick) : undefined) ?? rows[0] ?? null;
          return prop === 'Selected' ? r : r ? label(r) : null;
        }
        break;
      case 'gallery':
        if (prop === 'Selected') return this.selected(c);
        if (prop === 'AllItems') {
          const v = this.ctrlProp(c, 'Items', null);
          return isTab(v) ? tab(v.rows) : tab([]);
        }
        break;
      case 'form':
        if (prop === 'Valid') return !this.formValid(c);
        if (prop === 'Mode') return { k: 'enum', e: 'FormMode', v: { edit: 'Edit', new: 'New', view: 'View' }[this.formMode(c)] };
        if (prop === 'Error') return this.rt.formErr[c.name] ?? null;
        if (prop === 'LastSubmit') return this.rt.submitted[c.name] ?? null;
        if (prop === 'Unsaved') return (c.cards ?? []).some((k) => k.input in this.rt.inputs);
        break;
    }
    const src = c.props[prop];
    if (src === undefined || !src.trim()) return DEFAULT_VALUES[prop] ?? null;
    if (isBehaviourProp(prop)) return null;
    const key = `${c.name}.${prop}`;
    const memoable = !row;
    if (memoable && this.memo.has(key)) return this.memo.get(key)!;
    if (this.busy.has(key)) return err(`${key} refers to itself (a circular reference).`);
    this.busy.add(key);
    try {
      const v = this.evalIn(src, { screen, row, self: c.name, parent: x?.parent?.name ?? null, where: key });
      if (memoable) this.memo.set(key, v);
      return v;
    } finally {
      this.busy.delete(key);
    }
  }

  /* ---------------------------------------------------------- evaluation */

  private warn(msg: string) {
    if (!this.where) return;
    const list = this.warns.get(this.where) ?? [];
    if (!list.some((w) => w.msg === msg)) list.push({ msg });
    this.warns.set(this.where, list);
  }

  private lookupField(r: FxRec, n: string): FxVal | undefined {
    if (n in r.f) return r.f[n];
    if (r.src) {
      const c = this.listCol(n);
      if (c && c.name in r.f) return r.f[c.name];
    }
    return undefined;
  }

  private ev(n: Node): FxVal {
    switch (n.t) {
      case 'num':
        return n.v;
      case 'str':
        return n.v;
      case 'chain': {
        let v: FxVal = null;
        for (const it of n.items) v = this.ev(it);
        return v;
      }
      case 'rec': {
        const f: Record<string, FxVal> = {};
        for (const [k, v] of n.fields) f[k] = this.ev(v);
        return rec(f);
      }
      case 'tab':
        return tab(
          n.items.map((it) => {
            const v = this.ev(it);
            return isRec(v) ? v : rec({ Value: v });
          }),
        );
      case 'un':
        return n.op === '-' ? -toNum(this.ev(n.a)) : !toBool(this.ev(n.a));
      case 'bin':
        return this.bin(n);
      case 'id':
        return this.ident(n.n);
      case 'mem':
        return this.member(n);
      case 'call':
        return this.call(n);
    }
  }

  private ident(name: string): FxVal {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const v = this.lookupField(this.scopes[i], name);
      if (v !== undefined) return v;
    }
    if (name === 'ThisRecord' && this.scopes.length) return this.scopes[this.scopes.length - 1];
    if (name === 'ThisItem') {
      if (this.thisItem) return this.thisItem;
      return err('ThisItem only works inside a gallery, in the controls of its template.');
    }
    if (name === 'true') return true;
    if (name === 'false') return false;
    if (name === 'Self' && this.self) return { k: 'ref', kind: 'ctrl', name: this.self };
    if (name === 'Parent') {
      if (this.parent) return { k: 'ref', kind: 'ctrl', name: this.parent };
      return err('Parent only works for controls inside a gallery or a form.');
    }
    const loc = this.rt.locals[this.screen];
    if (loc && name in loc) return loc[name];
    if (name in this.rt.vars) return this.rt.vars[name];
    if (name in this.rt.cols) return tab(this.rt.cols[name]);
    if (this.named.has(name)) {
      const node = this.named.get(name);
      if (!node) return err(`The named formula ${name} has an error.`);
      const key = `App.Formulas.${name}`;
      if (this.busy.has(key)) return err(`${name} refers to itself (a circular reference).`);
      this.busy.add(key);
      try {
        const save = [this.scopes, this.thisItem] as const;
        this.scopes = [];
        this.thisItem = null;
        try {
          return this.ev(node);
        } finally {
          [this.scopes, this.thisItem] = save;
        }
      } finally {
        this.busy.delete(key);
      }
    }
    if (this.ctrls.has(name) || this.cards.has(name)) return { k: 'ref', kind: 'ctrl', name };
    if (this.app.screens.some((s) => s.name === name)) return { k: 'ref', kind: 'screen', name };
    if (this.source(name)) {
      if (name === this.app.list.name) return tab(this.rows(), name);
      return { k: 'ref', kind: 'enums', name };
    }
    if (name in ENUMS) return { k: 'ref', kind: 'enums', name };
    if (this.knownVar(name)) return null;
    return err(`Name isn't valid. '${name}' isn't recognized.`);
  }

  /** A variable some formula sets, even if it hasn't run yet: it's blank until then. */
  private knownVar(name: string) {
    return definedNames(this.app).has(name);
  }

  private member(n: Extract<Node, { t: 'mem' }>): FxVal {
    if (n.o.t === 'id' && n.o.n in ENUMS) {
      const e = n.o.n;
      if (!ENUMS[e].includes(n.n)) return err(`Name isn't valid. '${n.n}' isn't a value of ${e}.`);
      if (e === 'Color') return { k: 'color', c: COLORS[n.n] };
      return { k: 'enum', e, v: n.n };
    }
    if (n.o.t === 'id' && n.o.n === 'App') {
      if (n.n === 'ActiveScreen') return { k: 'ref', kind: 'screen', name: this.rt.screen };
      return err(`Name isn't valid. 'App.${n.n}' isn't recognized.`);
    }
    const o = this.ev(n.o);
    if (o === null) return null;
    if (isRec(o)) {
      const v = this.lookupField(o, n.n);
      if (v === undefined) return err(o.src ? `Name isn't valid. '${n.n}' isn't recognized. ${o.src} has no column with that name.` : `Name isn't valid. '${n.n}' isn't recognized.`);
      return v;
    }
    if (typeof o === 'object' && o.k === 'ref') {
      if (o.kind === 'ctrl') {
        if (this.cards.has(o.name)) {
          if (['Value', 'Text', 'SelectedDate', 'Selected'].includes(n.n)) {
            const v = this.cardValue(o.name);
            return n.n === 'Selected' ? rec({ Value: v }) : v;
          }
          return err(`Name isn't valid. '${n.n}' isn't a property of ${o.name}.`);
        }
        const x = this.ctrls.get(o.name)!;
        if (!(CTRL_PROPS[x.ctrl.type] ?? []).includes(n.n)) return err(`Name isn't valid. '${n.n}' isn't a property of ${o.name}.`);
        const inRow = x.parent && this.thisItem && this.parent === x.parent.name ? this.thisItem : null;
        return this.ctrlProp(x.ctrl, n.n, inRow);
      }
      return err(`Name isn't valid. '${n.n}' isn't recognized.`);
    }
    if (isTab(o)) return err(`${n.n}: expected a record but found a table. Use First(), LookUp() or a gallery's .Selected to get one record.`);
    return err(`Name isn't valid. '${n.n}' isn't recognized.`);
  }

  private bin(n: Extract<Node, { t: 'bin' }>): FxVal {
    if (n.op === 'And') return toBool(this.ev(n.a)) && toBool(this.ev(n.b));
    if (n.op === 'Or') return toBool(this.ev(n.a)) || toBool(this.ev(n.b));
    const a = this.ev(n.a);
    const b = this.ev(n.b);
    switch (n.op) {
      case '&':
        return toText(a) + toText(b);
      case '+':
        return isDate(a) ? dateV(a.n + toNum(b)) : toNum(a) + toNum(b);
      case '-':
        return isDate(a) && !isDate(b) ? dateV(a.n - toNum(b)) : toNum(a) - toNum(b);
      case '*':
        return toNum(a) * toNum(b);
      case '/': {
        const d = toNum(b);
        return d === 0 ? err('Division by zero.') : toNum(a) / d;
      }
      case '=':
        return same(a, b);
      case '<>':
        return !same(a, b);
      case '<':
        return order(a, b) < 0;
      case '>':
        return order(a, b) > 0;
      case '<=':
        return order(a, b) <= 0;
      case '>=':
        return order(a, b) >= 0;
      case 'in':
      case 'exactin': {
        if (isTab(b)) return b.rows.some((r) => (isRec(a) ? same(a, r) : same(a, r.f.Value ?? Object.values(r.f)[0] ?? null)));
        const s = toText(b);
        const t = toText(a);
        return n.op === 'in' ? s.toLowerCase().includes(t.toLowerCase()) : s.includes(t);
      }
    }
    return err(`Unknown operator ${n.op}.`);
  }

  /* ---------------------------------------------------------- delegation */

  /** Field names a scope over this table exposes. */
  private fieldsOf(t: FxTab): Set<string> {
    const s = new Set<string>();
    const r = t.rows[0];
    if (r) Object.keys(r.f).forEach((k) => s.add(k));
    if (t.src) {
      s.add('ID');
      for (const c of this.knownCols()) {
        s.add(c.name);
        s.add(c.display);
      }
    }
    return s;
  }
  private refsScope(n: Node, f: Set<string>): boolean {
    switch (n.t) {
      case 'id':
        return f.has(n.n) || n.n === 'ThisRecord';
      case 'mem':
        return this.refsScope(n.o, f);
      case 'call':
        return n.args.some((a) => this.refsScope(a, f));
      case 'bin':
        return this.refsScope(n.a, f) || this.refsScope(n.b, f);
      case 'un':
        return this.refsScope(n.a, f);
      case 'rec':
        return n.fields.some(([, v]) => this.refsScope(v, f));
      case 'tab':
        return n.items.some((v) => this.refsScope(v, f));
      case 'chain':
        return n.items.some((v) => this.refsScope(v, f));
      default:
        return false;
    }
  }
  private isField(n: Node, f: Set<string>) {
    return (n.t === 'id' && f.has(n.n)) || (n.t === 'mem' && n.o.t === 'id' && n.o.n === 'ThisRecord');
  }
  /** Why a condition can't be delegated to SharePoint, or null if it can. */
  private notDelegable(n: Node, f: Set<string>): string | null {
    if (!this.refsScope(n, f)) return null;
    switch (n.t) {
      case 'id':
      case 'mem':
        return null;
      case 'un':
        return this.notDelegable(n.a, f);
      case 'bin':
        if (n.op === 'And' || n.op === 'Or') return this.notDelegable(n.a, f) ?? this.notDelegable(n.b, f);
        if (CMP.includes(n.op)) {
          const fa = this.isField(n.a, f);
          const fb = this.isField(n.b, f);
          if ((fa && !this.refsScope(n.b, f)) || (fb && !this.refsScope(n.a, f))) return null;
          return 'this comparison';
        }
        if (n.op === 'in' || n.op === 'exactin') return `the “${n.op}” operator`;
        return `the “${n.op}” operator`;
      case 'call':
        if (n.f === 'StartsWith' && n.args.length === 2 && this.isField(n.args[0], f) && !this.refsScope(n.args[1], f)) return null;
        if (n.f === 'Not' && n.args.length === 1) return this.notDelegable(n.args[0], f);
        if ((n.f === 'And' || n.f === 'Or') && n.args.length) {
          for (const a of n.args) {
            const r = this.notDelegable(a, f);
            if (r) return r;
          }
          return null;
        }
        return `“${n.f}”`;
      default:
        return 'this condition';
    }
  }
  private delegFail(t: FxTab, what: string): FxTab {
    this.warn(`Delegation warning: ${what} can’t be delegated to SharePoint, so this formula only looks at the first ${this.limit} items of ${t.src}.`);
    return tab(t.rows.slice(0, this.limit));
  }

  /* ---------------------------------------------------------- functions */

  private argTab(n: Node, fn: string): FxTab {
    const v = this.ev(n);
    if (isTab(v)) return v;
    if (v === null) return tab([]);
    return err(`${fn} needs a table as its first argument, such as ${this.app.list.name}.`);
  }
  private withRow<T>(r: FxRec, f: () => T): T {
    this.scopes.push(r);
    try {
      return f();
    } finally {
      this.scopes.pop();
    }
  }
  private need(n: Extract<Node, { t: 'call' }>, min: number, max = min) {
    if (n.args.length < min || n.args.length > max)
      err(`Invalid number of arguments for ${n.f}: received ${n.args.length}, expected ${min === max ? min : max === 99 ? `${min} or more` : `${min} to ${max}`}.`);
  }
  private ctrlArg(n: Node, fn: string, type?: Ctrl['type']): Ctrl {
    const v = this.ev(n);
    if (v && typeof v === 'object' && v.k === 'ref' && v.kind === 'ctrl') {
      const c = this.ctrls.get(v.name)?.ctrl;
      if (c && (!type || c.type === type)) return c;
    }
    return err(`${fn} needs ${type === 'form' ? 'a form, such as frmFinding' : 'a control'}.`);
  }
  private behaviourOnly(fn: string) {
    if (!this.behaviour) err(`Behavior function in a non-behavior property. ${fn} can only be used in properties like OnSelect.`);
  }

  private call(n: Extract<Node, { t: 'call' }>): FxVal {
    const A = n.args;
    const f = n.f;
    if (BEHAVIOUR.has(f)) this.behaviourOnly(f);
    switch (f) {
      case 'If': {
        if (A.length < 2) this.need(n, 2, 99);
        let i = 0;
        for (; i + 1 < A.length; i += 2) if (toBool(this.ev(A[i]))) return this.ev(A[i + 1]);
        return i < A.length ? this.ev(A[i]) : null;
      }
      case 'Switch': {
        if (A.length < 3) this.need(n, 3, 99);
        const v = this.ev(A[0]);
        let i = 1;
        for (; i + 1 < A.length; i += 2) if (same(v, this.ev(A[i]))) return this.ev(A[i + 1]);
        return i < A.length ? this.ev(A[i]) : null;
      }
      case 'IsBlank':
        this.need(n, 1);
        return blank(this.ev(A[0]));
      case 'IsEmpty': {
        this.need(n, 1);
        const t = this.argTab(A[0], f);
        return t.rows.length === 0;
      }
      case 'IsNumeric': {
        this.need(n, 1);
        const v = this.ev(A[0]);
        return typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)));
      }
      case 'Blank':
        this.need(n, 0);
        return null;
      case 'Coalesce': {
        for (const a of A) {
          const v = this.ev(a);
          if (!blank(v)) return v;
        }
        return null;
      }
      case 'Not':
        this.need(n, 1);
        return !toBool(this.ev(A[0]));
      case 'And':
        return A.every((a) => toBool(this.ev(a)));
      case 'Or':
        return A.some((a) => toBool(this.ev(a)));

      /* tables */
      case 'Filter': {
        if (A.length < 2) this.need(n, 2, 99);
        let t = this.argTab(A[0], f);
        if (t.src) {
          const fl = this.fieldsOf(t);
          const why = A.slice(1).map((c) => this.notDelegable(c, fl)).find(Boolean);
          if (why) t = this.delegFail(t, why);
        }
        const rows = t.rows.filter((r) => this.withRow(r, () => A.slice(1).every((c) => toBool(this.ev(c)))));
        return tab(rows, t.src);
      }
      case 'LookUp': {
        this.need(n, 2, 3);
        let t = this.argTab(A[0], f);
        if (t.src) {
          const why = this.notDelegable(A[1], this.fieldsOf(t));
          if (why) t = this.delegFail(t, why);
        }
        const r = t.rows.find((x) => this.withRow(x, () => toBool(this.ev(A[1]))));
        if (!r) return null;
        return A[2] ? this.withRow(r, () => this.ev(A[2])) : r;
      }
      case 'Search': {
        if (A.length < 3) this.need(n, 3, 99);
        let t = this.argTab(A[0], f);
        if (t.src) t = this.delegFail(t, '“Search”');
        const q = toText(this.ev(A[1])).toLowerCase();
        const cols = A.slice(2).map((c) => toText(this.ev(c)));
        if (!q) return tab(t.rows);
        return tab(t.rows.filter((r) => cols.some((c) => toText(this.lookupField(r, c) ?? null).toLowerCase().includes(q))));
      }
      case 'Sort': {
        this.need(n, 2, 3);
        let t = this.argTab(A[0], f);
        if (t.src && !this.isField(A[1], this.fieldsOf(t))) t = this.delegFail(t, '“Sort” on a calculated value');
        const desc = A[2] ? isEnum(this.ev(A[2]), 'SortOrder') && (this.ev(A[2]) as FxEnum).v === 'Descending' : false;
        const keyed = t.rows.map((r) => [this.withRow(r, () => this.ev(A[1])), r] as const);
        keyed.sort((x, y) => (desc ? -1 : 1) * order(x[0], y[0]));
        return tab(
          keyed.map((x) => x[1]),
          t.src,
        );
      }
      case 'SortByColumns': {
        if (A.length < 2) this.need(n, 2, 99);
        const t = this.argTab(A[0], f);
        const keys: [string, boolean][] = [];
        for (let i = 1; i < A.length; i++) {
          const c = toText(this.ev(A[i]));
          let desc = false;
          if (i + 1 < A.length) {
            const o = this.ev(A[i + 1]);
            if (isEnum(o, 'SortOrder')) {
              desc = o.v === 'Descending';
              i++;
            }
          }
          if (t.rows[0] && this.lookupField(t.rows[0], c) === undefined) err(`SortByColumns: the column “${c}” doesn’t exist. Write the column’s name in quotes, such as "DueDate".`);
          keys.push([c, desc]);
        }
        const rows = [...t.rows].sort((x, y) => {
          for (const [c, d] of keys) {
            const o = order(this.lookupField(x, c) ?? null, this.lookupField(y, c) ?? null);
            if (o) return d ? -o : o;
          }
          return 0;
        });
        return tab(rows, t.src);
      }
      case 'CountRows': {
        this.need(n, 1);
        let t = this.argTab(A[0], f);
        if (t.src) t = this.delegFail(t, '“CountRows”');
        return t.rows.length;
      }
      case 'CountIf': {
        this.need(n, 2, 99);
        let t = this.argTab(A[0], f);
        if (t.src) t = this.delegFail(t, '“CountIf”');
        return t.rows.filter((r) => this.withRow(r, () => A.slice(1).every((c) => toBool(this.ev(c))))).length;
      }
      case 'Sum':
      case 'Average':
      case 'Max':
      case 'Min': {
        const first = A[0] ? this.ev(A[0]) : null;
        let nums: number[];
        if (isTab(first)) {
          this.need(n, 2);
          let t = first;
          if (t.src) t = this.delegFail(t, `“${f}”`);
          nums = t.rows.map((r) => this.withRow(r, () => this.ev(A[1]))).filter((v) => !blank(v)).map(toNum);
        } else nums = A.map((a, i) => (i === 0 ? first : this.ev(a))).filter((v) => !blank(v)).map(toNum);
        if (!nums.length) return f === 'Sum' ? 0 : null;
        if (f === 'Sum') return nums.reduce((a, b) => a + b, 0);
        if (f === 'Average') return nums.reduce((a, b) => a + b, 0) / nums.length;
        return f === 'Max' ? Math.max(...nums) : Math.min(...nums);
      }
      case 'Concat': {
        this.need(n, 2, 3);
        const t = this.argTab(A[0], f);
        const sep = A[2] ? toText(this.ev(A[2])) : '';
        return t.rows.map((r) => toText(this.withRow(r, () => this.ev(A[1])))).join(sep);
      }
      case 'ForAll': {
        this.need(n, 2);
        const t = this.argTab(A[0], f);
        return tab(
          t.rows.map((r) => {
            const v = this.withRow(r, () => this.ev(A[1]));
            return isRec(v) ? v : rec({ Value: v });
          }),
        );
      }
      case 'Distinct': {
        this.need(n, 2);
        let t = this.argTab(A[0], f);
        if (t.src) t = this.delegFail(t, '“Distinct”');
        const seen: FxVal[] = [];
        for (const r of t.rows) {
          const v = this.withRow(r, () => this.ev(A[1]));
          if (!seen.some((s) => same(s, v))) seen.push(v);
        }
        return tab(seen.map((v) => rec({ Value: v })));
      }
      case 'First':
      case 'Last': {
        this.need(n, 1);
        const t = this.argTab(A[0], f);
        return (f === 'First' ? t.rows[0] : t.rows[t.rows.length - 1]) ?? null;
      }
      case 'FirstN':
      case 'LastN': {
        this.need(n, 1, 2);
        const t = this.argTab(A[0], f);
        const k = A[1] ? toNum(this.ev(A[1])) : 1;
        return tab(f === 'FirstN' ? t.rows.slice(0, k) : t.rows.slice(-k));
      }
      case 'Index': {
        this.need(n, 2);
        const t = this.argTab(A[0], f);
        return t.rows[toNum(this.ev(A[1])) - 1] ?? err('Index: there is no row with that number.');
      }
      case 'Table':
        return tab(A.map((a) => this.ev(a)).filter(isRec));
      case 'Defaults': {
        this.need(n, 1);
        const t = this.ev(A[0]);
        if (!isTab(t) || t.src !== this.app.list.name) err('Defaults needs a data source, such as GembaFindings.');
        return this.defaults();
      }

      /* text */
      case 'StartsWith':
      case 'EndsWith': {
        this.need(n, 2);
        const s = toText(this.ev(A[0])).toLowerCase();
        const p = toText(this.ev(A[1])).toLowerCase();
        return f === 'StartsWith' ? s.startsWith(p) : s.endsWith(p);
      }
      case 'Text': {
        this.need(n, 1, 2);
        const v = this.ev(A[0]);
        if (!A[1]) return toText(v);
        const fm = this.ev(A[1]);
        if (blank(v)) return '';
        if (isEnum(fm, 'DateTimeFormat')) return isDate(v) ? fmtDate(v.n, fm.v === 'LongDate' ? 'dddd, mmmm d, yyyy' : 'd/m/yyyy') : toText(v);
        const s = toText(fm);
        if (isDate(v)) return fmtDate(v.n, s);
        if (typeof v === 'number') return fmtNumber(v, s);
        return toText(v);
      }
      case 'Value': {
        this.need(n, 1);
        const v = this.ev(A[0]);
        if (blank(v)) return null;
        return toNum(v);
      }
      case 'Len':
        this.need(n, 1);
        return toText(this.ev(A[0])).length;
      case 'Lower':
        this.need(n, 1);
        return toText(this.ev(A[0])).toLowerCase();
      case 'Upper':
        this.need(n, 1);
        return toText(this.ev(A[0])).toUpperCase();
      case 'Proper':
        this.need(n, 1);
        return toText(this.ev(A[0])).replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
      case 'Trim':
        this.need(n, 1);
        return toText(this.ev(A[0])).trim().replace(/\s+/g, ' ');
      case 'Left':
      case 'Right': {
        this.need(n, 2);
        const s = toText(this.ev(A[0]));
        const k = toNum(this.ev(A[1]));
        return f === 'Left' ? s.slice(0, k) : k ? s.slice(-k) : '';
      }
      case 'Mid': {
        this.need(n, 2, 3);
        const s = toText(this.ev(A[0]));
        const st = toNum(this.ev(A[1])) - 1;
        return A[2] ? s.substr(st, toNum(this.ev(A[2]))) : s.slice(st);
      }
      case 'Substitute': {
        this.need(n, 3);
        return toText(this.ev(A[0])).split(toText(this.ev(A[1]))).join(toText(this.ev(A[2])));
      }
      case 'Concatenate':
        return A.map((a) => toText(this.ev(a))).join('');

      /* dates and numbers */
      case 'Today':
        this.need(n, 0);
        return dateV(TODAY);
      case 'Now':
        this.need(n, 0);
        return dateV(TODAY);
      case 'Date':
        this.need(n, 3);
        return dateV(serial(toNum(this.ev(A[0])), toNum(this.ev(A[1])), toNum(this.ev(A[2]))));
      case 'DateAdd': {
        this.need(n, 2, 3);
        const d = this.ev(A[0]);
        if (blank(d)) return null;
        const k = toNum(this.ev(A[1]));
        const u = A[2] ? toText(this.ev(A[2])).toLowerCase() : 'days';
        const base = toNum(d);
        if (u.startsWith('month') || u.startsWith('year')) {
          const { y, m, d: dd } = fromSerial(base);
          const add = u.startsWith('year') ? k * 12 : k;
          return dateV(serial(y, m + add, dd));
        }
        return dateV(base + (u.startsWith('week') ? k * 7 : k));
      }
      case 'DateDiff': {
        this.need(n, 2, 3);
        const a = toNum(this.ev(A[0]));
        const b = toNum(this.ev(A[1]));
        const u = A[2] ? toText(this.ev(A[2])).toLowerCase() : 'days';
        if (u.startsWith('week')) return Math.trunc((b - a) / 7);
        if (u.startsWith('month')) {
          const x = fromSerial(a);
          const y = fromSerial(b);
          return (y.y - x.y) * 12 + (y.m - x.m);
        }
        if (u.startsWith('year')) return fromSerial(b).y - fromSerial(a).y;
        return Math.round(b - a);
      }
      case 'Year':
      case 'Month':
      case 'Day':
      case 'Weekday': {
        this.need(n, 1);
        const d = this.ev(A[0]);
        if (blank(d)) return null;
        const p = fromSerial(toNum(d));
        return f === 'Year' ? p.y : f === 'Month' ? p.m : f === 'Day' ? p.d : p.wd + 1;
      }
      case 'Round':
      case 'RoundUp':
      case 'RoundDown': {
        this.need(n, 2);
        const x = toNum(this.ev(A[0]));
        const k = 10 ** toNum(this.ev(A[1]));
        const fn = f === 'Round' ? Math.round : f === 'RoundUp' ? (v: number) => Math.sign(v) * Math.ceil(Math.abs(v)) : (v: number) => Math.sign(v) * Math.floor(Math.abs(v));
        return fn(x * k) / k;
      }
      case 'Abs':
        this.need(n, 1);
        return Math.abs(toNum(this.ev(A[0])));
      case 'User':
        this.need(n, 0);
        return rec({ FullName: USER.FullName, Email: USER.Email, Image: null });
      case 'RGBA': {
        this.need(n, 4);
        const [r, g, b, a] = A.map((x) => toNum(this.ev(x)));
        return { k: 'color', c: `rgba(${r},${g},${b},${a})` };
      }
      case 'ColorValue': {
        this.need(n, 1);
        const s = toText(this.ev(A[0]));
        return { k: 'color', c: COLORS[s] ?? s };
      }

      /* behaviour */
      case 'Navigate': {
        this.need(n, 1, 3);
        const v = this.ev(A[0]);
        if (!(v && typeof v === 'object' && v.k === 'ref' && v.kind === 'screen')) return err('Navigate needs a screen, such as Navigate(scrDetail).');
        if (A[1]) this.ev(A[1]);
        const ctx = A[2] ? this.ev(A[2]) : null;
        if (v.name !== this.rt.screen) this.rt.stack.push(this.rt.screen);
        this.rt.screen = v.name;
        if (isRec(ctx)) this.rt.locals[v.name] = { ...(this.rt.locals[v.name] ?? {}), ...ctx.f };
        const s = this.app.screens.find((x) => x.name === v.name);
        if (s?.props.OnVisible?.trim()) this.run(s.props.OnVisible, { screen: s.name });
        return true;
      }
      case 'Back': {
        this.need(n, 0, 1);
        const to = this.rt.stack.pop();
        if (to) {
          this.rt.screen = to;
          const s = this.app.screens.find((x) => x.name === to);
          if (s?.props.OnVisible?.trim()) this.run(s.props.OnVisible, { screen: s.name });
        }
        return true;
      }
      case 'Set': {
        this.need(n, 2);
        if (A[0].t !== 'id') return err('Set needs a variable name first, such as Set(varUser, User()).');
        const name = A[0].n;
        if (this.ctrls.has(name) || this.app.screens.some((s) => s.name === name) || this.source(name)) return err(`${name} is already the name of a control, screen or data source. Pick another name.`);
        this.rt.vars[name] = this.ev(A[1]);
        this.memo.clear();
        return true;
      }
      case 'UpdateContext': {
        this.need(n, 1);
        const v = this.ev(A[0]);
        if (!isRec(v)) return err('UpdateContext needs a record, such as UpdateContext({ showHelp: true }).');
        this.rt.locals[this.screen] = { ...(this.rt.locals[this.screen] ?? {}), ...v.f };
        this.memo.clear();
        return true;
      }
      case 'Collect':
      case 'ClearCollect': {
        if (A.length < 2) this.need(n, 2, 99);
        if (A[0].t !== 'id') return err(`${f} needs a collection name first, such as ${f}(colAreas, …).`);
        const name = A[0].n;
        if (name === this.app.list.name) return err(`Use Patch to add records to ${name}: Collect is for collections.`);
        const add: FxRec[] = [];
        for (const a of A.slice(1)) {
          const v = this.ev(a);
          if (isTab(v)) add.push(...v.rows);
          else if (isRec(v)) add.push(v);
          else add.push(rec({ Value: v }));
        }
        this.rt.cols[name] = [...(f === 'Collect' ? (this.rt.cols[name] ?? []) : []), ...add];
        this.memo.clear();
        return true;
      }
      case 'Clear': {
        this.need(n, 1);
        if (A[0].t !== 'id') return err('Clear needs a collection.');
        this.rt.cols[A[0].n] = [];
        this.memo.clear();
        return true;
      }
      case 'Patch': {
        if (A.length < 2) this.need(n, 2, 99);
        const t = this.ev(A[0]);
        if (!isTab(t) || t.src !== this.app.list.name) return err(`Patch needs a data source first, such as Patch(${this.app.list.name}, …).`);
        const base = this.ev(A[1]);
        if (!isRec(base)) return err(`Patch needs the record to change, such as galFindings.Selected, or Defaults(${this.app.list.name}) for a new one.`);
        const change: Item = {};
        for (const a of A.slice(2)) {
          const v = this.ev(a);
          if (!isRec(v)) return err('Patch needs records with the changes, such as { Status: "Closed" }.');
          Object.assign(change, this.toItem(v));
        }
        return this.write(base, change);
      }
      case 'Remove': {
        this.need(n, 2);
        const t = this.ev(A[0]);
        const r = this.ev(A[1]);
        if (!isTab(t) || t.src !== this.app.list.name || !isRec(r) || r.id === undefined) return err('Remove needs the data source and a record from it.');
        this.app = { ...this.app, list: removeItem(this.app.list, r.id) };
        this.dropRows();
        return true;
      }
      case 'NewForm':
      case 'EditForm':
      case 'ViewForm':
      case 'ResetForm': {
        this.need(n, 1);
        const fm = this.ctrlArg(A[0], f, 'form');
        if (f !== 'ResetForm') this.rt.forms[fm.name] = f === 'NewForm' ? 'new' : f === 'EditForm' ? 'edit' : 'view';
        for (const c of fm.cards ?? []) delete this.rt.inputs[c.input];
        delete this.rt.formErr[fm.name];
        this.memo.clear();
        return true;
      }
      case 'SubmitForm': {
        this.need(n, 1);
        return this.submit(this.ctrlArg(A[0], f, 'form'));
      }
      case 'Reset': {
        this.need(n, 1);
        const v = this.ev(A[0]);
        if (v && typeof v === 'object' && v.k === 'ref' && v.kind === 'ctrl') delete this.rt.inputs[v.name];
        this.memo.clear();
        return true;
      }
      case 'Notify': {
        this.need(n, 1, 3);
        const msg = toText(this.ev(A[0]));
        const ty = A[1] ? this.ev(A[1]) : null;
        this.rt.notice = { msg, type: isEnum(ty, 'NotificationType') ? ty.v : 'Information' };
        return true;
      }
      case 'Refresh':
        this.need(n, 1);
        this.ev(A[0]);
        this.dropRows();
        return true;
      case 'Select': {
        this.need(n, 1);
        const c = this.ctrlArg(A[0], f);
        const x = this.ctrls.get(c.name)!;
        if (c.props.OnSelect?.trim()) this.run(c.props.OnSelect, { screen: x.screen.name, row: c.type === 'gallery' ? this.selected(c) : null, self: c.name });
        return true;
      }
      case 'Launch':
        this.rt.notice = { msg: 'Practice: links don’t open here.', type: 'Information' };
        return true;
      case 'Exit':
        return true;
    }
    return err(`'${f}' is an unknown or unsupported function.`);
  }

  /** A Power Fx record of changes → list fields (internal names, list types). */
  private toItem(v: FxRec): Item {
    const out: Item = {};
    for (const [k, val] of Object.entries(v.f)) {
      if (k === 'ID') continue;
      const c = this.listCol(k) ?? this.app.list.cols.find((x) => x.name === k || x.display === k);
      if (!c) err(`The column '${k}' doesn’t exist in ${this.app.list.name}.`);
      const col = c as ListCol;
      if (!this.listCol(k)) err(`The app doesn’t know the column '${k}' yet. Refresh ${this.app.list.name} in the Data pane.`);
      out[col.name] = this.cell(col, val);
    }
    return out;
  }
  private cell(c: ListCol, v: FxVal): Item[string] {
    if (blank(v)) return null;
    if (c.type === 'number') {
      const n = Number(toText(v));
      return Number.isNaN(n) ? err(`${c.display} must be a number.`) : n;
    }
    if (c.type === 'date') return isDate(v) ? v.n : typeof v === 'number' ? v : err(`${c.display} must be a date.`);
    if (c.type === 'yesno') return toBool(v);
    if (isRec(v)) return toText(v.f.Value ?? null);
    return toText(v);
  }
  private write(base: FxRec, change: Item): FxRec {
    const l = this.app.list;
    for (const c of this.knownCols().filter((x) => x.required)) {
      const now = c.name in change ? change[c.name] : base.isNew ? null : (base.f[c.name] as Item[string]);
      if (now === null || now === '') err(`${c.display} is required, so the item wasn’t saved.`);
    }
    let id: number;
    if (base.isNew || base.id === undefined) {
      const [nl, nid] = addItem(l, change);
      this.app = { ...this.app, list: nl };
      id = nid;
    } else {
      id = base.id;
      this.app = { ...this.app, list: writeItem(l, id, change) };
    }
    this.dropRows();
    return this.rows().find((r) => r.id === id) ?? base;
  }
  private submit(fm: Ctrl): boolean {
    const x = this.ctrls.get(fm.name)!;
    const mode = this.formMode(fm);
    if (mode === 'view') return err(`${fm.name} is in view mode. Use EditForm or NewForm before SubmitForm.`);
    const ds = fm.props.DataSource?.trim() ? this.evalIn(fm.props.DataSource, { screen: x.screen.name }) : null;
    if (!isTab(ds) || ds.src !== this.app.list.name) return err(`${fm.name} has no data source. Set its DataSource to ${this.app.list.name}.`);
    const bad = this.formValid(fm);
    const fail = (msg: string) => {
      this.rt.formErr[fm.name] = msg;
      if (fm.props.OnFailure?.trim()) this.run(fm.props.OnFailure, { screen: x.screen.name, self: fm.name });
      return false;
    };
    if (bad) return fail(bad);
    const base = mode === 'new' ? this.defaults() : this.formItem(fm);
    if (!base) return fail(`${fm.name} has no record to save: set its Item, such as galFindings.Selected.`);
    const change: Item = {};
    for (const c of fm.cards ?? []) {
      const col = this.listCol(c.field);
      if (!col) continue;
      change[col.name] = this.cell(col, this.cardValue(c.input));
    }
    let saved: FxRec;
    try {
      saved = this.write(base, change);
    } catch (e) {
      return fail(e instanceof Error ? e.message : String(e));
    }
    for (const c of fm.cards ?? []) delete this.rt.inputs[c.input];
    delete this.rt.formErr[fm.name];
    this.rt.submitted[fm.name] = saved;
    if (mode === 'new') {
      this.rt.forms[fm.name] = 'edit';
      // the form now shows the new record, as Power Apps does after a new item is saved
    }
    this.memo.clear();
    if (fm.props.OnSuccess?.trim()) this.run(fm.props.OnSuccess, { screen: x.screen.name, self: fm.name });
    return true;
  }
}

const DEFAULT_VALUES: Record<string, FxVal> = {
  Visible: true,
  DisplayMode: { k: 'enum', e: 'DisplayMode', v: 'Edit' },
  TemplateSize: 160,
};

/* ------------------------------------------------------------------ static checks */

/** Names that a formula somewhere in the app makes: variables, context variables, collections. */
const definedCache = new WeakMap<PaApp, Set<string>>();
export function definedNames(app: PaApp): Set<string> {
  const hit = definedCache.get(app);
  if (hit) return hit;
  const out = new Set<string>();
  const visit = (n: Node | null) => {
    if (!n) return;
    switch (n.t) {
      case 'call':
        if (['Set', 'Collect', 'ClearCollect'].includes(n.f) && n.args[0]?.t === 'id') out.add(n.args[0].n);
        if (n.f === 'UpdateContext' && n.args[0]?.t === 'rec') n.args[0].fields.forEach(([k]) => out.add(k));
        if (n.f === 'Navigate' && n.args[2]?.t === 'rec') n.args[2].fields.forEach(([k]) => out.add(k));
        n.args.forEach(visit);
        break;
      case 'chain':
        n.items.forEach(visit);
        break;
      case 'bin':
        visit(n.a);
        visit(n.b);
        break;
      case 'un':
        visit(n.a);
        break;
      case 'mem':
        visit(n.o);
        break;
      case 'rec':
        n.fields.forEach(([, v]) => visit(v));
        break;
      case 'tab':
        n.items.forEach(visit);
        break;
    }
  };
  const all = [app.onStart, ...app.screens.flatMap((s) => Object.values(s.props)), ...allCtrls(app).flatMap(({ ctrl }) => Object.values(ctrl.props))];
  for (const f of all) {
    try {
      visit(parse(f));
    } catch {
      /* a broken formula defines nothing */
    }
  }
  for (const part of app.formulas.split(';')) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(part);
    if (m) out.add(m[1]);
  }
  definedCache.set(app, out);
  return out;
}

export interface Where {
  /** The control (or screen, or 'App') the formula belongs to */
  owner: string;
  prop: string;
  /** Inside a gallery's template: ThisItem works */
  inGallery?: string | null;
  inForm?: boolean;
}

/** The first error in a formula, as the formula bar shows it, or null. */
export function checkFormula(app: PaApp, src: string, w: Where): string | null {
  if (!src.trim()) return null;
  let node: Node | null;
  try {
    node = parse(src);
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
  if (!node) return null;
  const behaviour = isBehaviourProp(w.prop);
  const ctrls = new Map(allCtrls(app).map((x) => [x.ctrl.name, x]));
  const cardInputs = new Set(allCtrls(app).flatMap(({ ctrl }) => (ctrl.cards ?? []).map((c) => c.input)));
  const vars = definedNames(app);
  const ds = app.data.find((d) => d.name === app.list.name);
  const cols = ds ? app.list.cols.filter((c) => !ds.cols || ds.cols.includes(c.name)) : [];
  const colNames = new Set(['ID', ...cols.flatMap((c) => [c.name, c.display])]);
  const colOk = (n: string) => colNames.has(n);
  /** Does this expression give rows of the list? Then its fields can be checked. */
  const listRooted = (n: Node): boolean => {
    if (n.t === 'id') return n.n === app.list.name && !!ds;
    if (n.t === 'call' && ['Filter', 'Sort', 'SortByColumns', 'Search', 'FirstN', 'LastN'].includes(n.f)) return !!n.args[0] && listRooted(n.args[0]);
    return false;
  };
  const galleryListRooted = (g: string) => {
    const c = ctrls.get(g)?.ctrl;
    if (!c || c.type !== 'gallery' || !c.props.Items?.trim()) return false;
    try {
      const it = parse(c.props.Items);
      return !!it && listRooted(it);
    } catch {
      return false;
    }
  };
  const recordOfList = (n: Node): boolean => {
    if (n.t === 'id' && n.n === 'ThisItem') return !!w.inGallery && galleryListRooted(w.inGallery);
    if (n.t === 'mem' && n.n === 'Selected' && n.o.t === 'id') return galleryListRooted(n.o.n);
    if (n.t === 'call' && (n.f === 'LookUp' || n.f === 'First' || n.f === 'Last') && n.args.length && n.f !== 'LookUp') return listRooted(n.args[0]);
    if (n.t === 'call' && n.f === 'LookUp' && n.args.length === 2) return listRooted(n.args[0]);
    return false;
  };
  let first: string | null = null;
  const bad = (m: string) => {
    if (!first) first = m;
  };
  const walk = (n: Node, scoped: number, scopeCols: Set<string> | null) => {
    switch (n.t) {
      case 'num':
      case 'str':
        return;
      case 'id': {
        const x = n.n;
        if (scoped && (scopeCols ? scopeCols.has(x) : true)) return;
        if (scoped && x === 'ThisRecord') return;
        if (['true', 'false', 'Self', 'App'].includes(x)) return;
        if (x === 'ThisItem') {
          if (!w.inGallery) bad('ThisItem only works inside a gallery, in the controls of its template.');
          return;
        }
        if (x === 'Parent') {
          if (!w.inGallery && !w.inForm) bad('Parent only works for controls inside a gallery or a form.');
          return;
        }
        if (ctrls.has(x) || cardInputs.has(x) || app.screens.some((s) => s.name === x) || app.data.some((d) => d.name === x) || x in ENUMS || vars.has(x)) return;
        if (x === app.list.name) return bad(`Name isn't valid. '${x}' isn't recognized. Add it in the Data pane first.`);
        return bad(`Name isn't valid. '${x}' isn't recognized.`);
      }
      case 'mem': {
        if (n.o.t === 'id' && n.o.n in ENUMS) {
          if (!ENUMS[n.o.n].includes(n.n)) bad(`Name isn't valid. '${n.n}' isn't a value of ${n.o.n}.`);
          return;
        }
        if (n.o.t === 'id' && n.o.n === 'App') {
          if (n.n !== 'ActiveScreen') bad(`Name isn't valid. 'App.${n.n}' isn't recognized.`);
          return;
        }
        if (n.o.t === 'id' && ctrls.has(n.o.n) && !(scoped && scopeCols?.has(n.o.n))) {
          const c = ctrls.get(n.o.n)!.ctrl;
          if (!(CTRL_PROPS[c.type] ?? []).includes(n.n)) bad(`Name isn't valid. '${n.n}' isn't a property of ${c.name}.`);
          return;
        }
        if (n.o.t === 'id' && cardInputs.has(n.o.n)) {
          if (!['Value', 'Text', 'SelectedDate', 'Selected'].includes(n.n)) bad(`Name isn't valid. '${n.n}' isn't a property of ${n.o.n}.`);
          return;
        }
        if (recordOfList(n.o) && !colOk(n.n)) bad(`Name isn't valid. '${n.n}' isn't recognized. ${app.list.name} has no column with that name.`);
        walk(n.o, scoped, scopeCols);
        return;
      }
      case 'call': {
        if (!KNOWN_FNS.has(n.f)) return bad(`'${n.f}' is an unknown or unsupported function.`);
        if (BEHAVIOUR.has(n.f) && !behaviour) bad(`Behavior function in a non-behavior property. ${n.f} can only be used in properties like OnSelect.`);
        if ((n.f === 'Set' || n.f === 'Collect' || n.f === 'ClearCollect' || n.f === 'Clear') && n.args[0]?.t === 'id') {
          n.args.slice(1).forEach((a) => walk(a, scoped, scopeCols));
          return;
        }
        if (n.f === 'UpdateContext' && n.args[0]?.t === 'rec') {
          n.args[0].fields.forEach(([, v]) => walk(v, scoped, scopeCols));
          return;
        }
        if (n.f === 'SortByColumns' || n.f === 'Search') {
          if (n.args[0]) walk(n.args[0], scoped, scopeCols);
          if (n.f === 'SortByColumns' && n.args[0] && listRooted(n.args[0]))
            n.args.slice(1).forEach((a) => {
              if (a.t === 'str' && !colOk(a.v)) bad(`SortByColumns: the column “${a.v}” doesn’t exist in ${app.list.name}.`);
              if (a.t === 'id' && colOk(a.n)) bad(`SortByColumns needs the column name in quotes: "${a.n}".`);
            });
          n.args.slice(1).forEach((a) => (a.t === 'id' && colOk(a.n) ? null : walk(a, scoped, scopeCols)));
          return;
        }
        if (SCOPED.has(n.f) && n.args.length > 1 && !(n.f === 'Sum' && n.args.length !== 2)) {
          walk(n.args[0], scoped, scopeCols);
          const sc = listRooted(n.args[0]) ? colNames : null;
          n.args.slice(1).forEach((a) => walk(a, scoped + 1, sc));
          return;
        }
        if (n.f === 'Patch' && n.args.length >= 3 && listRooted(n.args[0])) {
          n.args.forEach((a, i) => {
            if (i >= 2 && a.t === 'rec') {
              a.fields.forEach(([k, v]) => {
                if (!colOk(k)) bad(`The column '${k}' doesn’t exist in ${app.list.name}.`);
                walk(v, scoped, scopeCols);
              });
            } else walk(a, scoped, scopeCols);
          });
          return;
        }
        n.args.forEach((a) => walk(a, scoped, scopeCols));
        return;
      }
      case 'bin':
        walk(n.a, scoped, scopeCols);
        walk(n.b, scoped, scopeCols);
        return;
      case 'un':
        walk(n.a, scoped, scopeCols);
        return;
      case 'rec':
        n.fields.forEach(([, v]) => walk(v, scoped, scopeCols));
        return;
      case 'tab':
      case 'chain':
        n.items.forEach((v) => walk(v, scoped, scopeCols));
        return;
    }
  };
  walk(node, 0, null);
  return first;
}

/** Every formula in the app, with where it lives. */
export function appFormulas(app: PaApp): (Where & { src: string; screen: string })[] {
  const out: (Where & { src: string; screen: string })[] = [];
  if (app.onStart.trim()) out.push({ owner: 'App', prop: 'OnStart', src: app.onStart, screen: app.screens[0]?.name ?? '' });
  for (const s of app.screens) {
    for (const [p, f] of Object.entries(s.props)) if (f?.trim()) out.push({ owner: s.name, prop: p, src: f, screen: s.name });
    for (const c of s.ctrls) {
      for (const [p, f] of Object.entries(c.props)) if (f?.trim()) out.push({ owner: c.name, prop: p, src: f, screen: s.name, inForm: c.type === 'form' });
      for (const k of c.children ?? []) for (const [p, f] of Object.entries(k.props)) if (f?.trim()) out.push({ owner: k.name, prop: p, src: f, screen: s.name, inGallery: c.name });
    }
  }
  return out;
}

export interface Issue {
  kind: 'error' | 'warning' | 'accessibility';
  owner: string;
  prop: string;
  msg: string;
  screen: string;
}

/** What App checker lists: formula errors, delegation warnings and missing accessible labels. */
/** The kind of value a property needs: a message when the formula gives the wrong kind. */
export function typeError(prop: string, v: FxVal): string | null {
  if (v === null || v === undefined) return null;
  const isColor = typeof v === 'object' && v.k === 'color';
  switch (prop) {
    case 'Fill':
    case 'Color':
      return isColor ? null : 'Expected a Color value, such as Color.Red or RGBA(0, 120, 212, 1).';
    case 'Visible':
      return typeof v === 'boolean' ? null : 'Expected a true or false value.';
    case 'DisplayMode':
      return isEnum(v, 'DisplayMode') ? null : 'Expected a DisplayMode value, such as DisplayMode.Edit.';
    case 'DefaultMode':
      return isEnum(v, 'FormMode') ? null : 'Expected a FormMode value, such as FormMode.Edit.';
    case 'Icon':
      return isEnum(v, 'Icon') ? null : 'Expected an Icon value, such as Icon.Add.';
    case 'Items':
    case 'DataSource':
      return isTab(v) ? null : 'Expected a table, such as GembaFindings.';
    case 'Item':
      return isRec(v) ? null : 'Expected a record, such as galFindings.Selected.';
    case 'Size':
    case 'TemplateSize':
      return typeof v === 'number' ? null : 'Expected a number.';
  }
  return null;
}

export function appIssues(app: PaApp): Issue[] {
  const out: Issue[] = [];
  const fx = new Fx(app, newRuntime(app));
  for (const f of appFormulas(app)) {
    const e = checkFormula(app, f.src, f);
    if (e) {
      out.push({ kind: 'error', owner: f.owner, prop: f.prop, msg: e, screen: f.screen });
      continue;
    }
    if (isBehaviourProp(f.prop) || f.owner === 'App') continue;
    try {
      let v: FxVal = null;
      if (f.inGallery) {
        const g = allCtrls(app).find((x) => x.ctrl.name === f.inGallery)!.ctrl;
        const row = fx.items(g)[0];
        if (row) v = fx.prop(f.owner, f.prop, row);
      } else if (app.screens.some((s) => s.name === f.owner)) v = fx.screenProp(app.screens.find((s) => s.name === f.owner)!, f.prop);
      else v = fx.prop(f.owner, f.prop);
      const t = typeError(f.prop, v);
      if (t) out.push({ kind: 'error', owner: f.owner, prop: f.prop, msg: t, screen: f.screen });
    } catch (e) {
      out.push({ kind: 'error', owner: f.owner, prop: f.prop, msg: e instanceof Error ? e.message : String(e), screen: f.screen });
    }
  }
  for (const [key, ws] of fx.warns) {
    const [owner, prop] = key.split('.');
    const screen = allCtrls(app).find((x) => x.ctrl.name === owner)?.screen.name ?? owner;
    for (const w of ws) out.push({ kind: 'warning', owner, prop, msg: w.msg, screen });
  }
  for (const { ctrl, screen } of allCtrls(app))
    if (ctrl.type === 'icon' && !ctrl.props.AccessibleLabel?.trim().replace(/^"+|"+$/g, ''))
      out.push({ kind: 'accessibility', owner: ctrl.name, prop: 'AccessibleLabel', msg: `${ctrl.name} has no accessible label, so a screen reader can’t say what it does. Set its AccessibleLabel.`, screen: screen.name });
  return out;
}
