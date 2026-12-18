/**
 * The practice Power BI file (.pbix): Power Query queries with their applied steps, the model
 * (calculated tables and columns, relationships, measures), the report pages, and what has been
 * done with it in the Power BI service. Everything is plain data, so it saves and undoes like the
 * other practice files.
 */

/* ------------------------------------------------------------------ values */

/** A cell: text, a number (dates are serial day numbers, like Excel) or blank. */
export type Val = string | number | null;

export type DType = 'any' | 'text' | 'whole' | 'decimal' | 'date';

export interface Col {
  name: string;
  type: DType;
}

export interface Data {
  cols: Col[];
  rows: Val[][];
}

export const TYPE_NAMES: Record<DType, string> = { any: 'Any', text: 'Text', whole: 'Whole number', decimal: 'Decimal number', date: 'Date' };
export const TYPE_ICON: Record<DType, string> = { any: 'ABC\n123', text: 'ABC', whole: '123', decimal: '1.2', date: '📅' };

const EPOCH = Date.UTC(1899, 11, 30);
export const serial = (y: number, m: number, d: number) => Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 864e5);
export function fromSerial(n: number) {
  const dt = new Date(EPOCH + n * 864e5);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), dow: dt.getUTCDay() };
}
const pad = (n: number) => String(n).padStart(2, '0');
export const dateText = (n: number) => {
  const { y, m, d } = fromSerial(n);
  return `${pad(d)}/${pad(m)}/${y}`;
};
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Parse dd/mm/yyyy (or yyyy-mm-dd) into a serial day; null if it isn't a date. */
export function parseDate(s: string): number | null {
  let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (m) return serial(+m[3], +m[2], +m[1]);
  m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (m) return serial(+m[1], +m[2], +m[3]);
  return null;
}

/** Convert a value to a data type; undefined when it can't be (Power Query shows Error). */
export function convert(v: Val, t: DType): Val | undefined {
  if (v === null || v === '') return null;
  switch (t) {
    case 'any':
      return v;
    case 'text':
      return typeof v === 'number' ? String(v) : v;
    case 'whole':
    case 'decimal': {
      const n = typeof v === 'number' ? v : Number(String(v).replace(/,/g, ''));
      if (!isFinite(n)) return undefined;
      return t === 'whole' ? Math.round(n) : n;
    }
    case 'date':
      return typeof v === 'number' ? v : (parseDate(v) ?? undefined);
  }
}

/** How a value shows in a data grid. */
export function showVal(v: Val | undefined, t: DType): string {
  if (v === undefined) return 'Error';
  if (v === null) return 'null';
  if (t === 'date' && typeof v === 'number') return dateText(v);
  if (typeof v === 'number') return t === 'decimal' ? String(Math.round(v * 1e6) / 1e6) : String(v);
  return v;
}

/* --------------------------------------------------------------- Power Query */

export type Step =
  | { id: string; k: 'promote'; name?: string }
  | { id: string; k: 'remove'; cols: string[]; name?: string }
  | { id: string; k: 'type'; cols: [string, DType][]; name?: string }
  | { id: string; k: 'filter'; col: string; exclude: Val[]; name?: string }
  | { id: string; k: 'blank'; name?: string }
  | { id: string; k: 'unpivot'; keep: string[]; name?: string }
  | { id: string; k: 'rename'; pairs: [string, string][]; name?: string };

export const STEP_NAMES: Record<Step['k'], string> = {
  promote: 'Promoted Headers',
  remove: 'Removed Columns',
  type: 'Changed Type',
  filter: 'Filtered Rows',
  blank: 'Removed Blank Rows',
  unpivot: 'Unpivoted Other Columns',
  rename: 'Renamed Columns',
};
export const stepName = (s: Step) => s.name || STEP_NAMES[s.k];

export interface Query {
  id: string;
  name: string;
  /** Where it comes from, shown as the Source step */
  from: string;
  source: Data;
  steps: Step[];
  /** The steps the model was last loaded with (Close & Apply); null if never loaded */
  applied: Step[] | null;
  /** Enable load: helper queries are turned off */
  load: boolean;
}

/** Run the steps; a value that fails to convert becomes undefined (Error). */
export function runSteps(src: Data, steps: Step[]): { cols: Col[]; rows: (Val | undefined)[][]; error?: string } {
  let cols = src.cols.map((c) => ({ ...c }));
  let rows: (Val | undefined)[][] = src.rows.map((r) => [...r]);
  const ix = (n: string) => cols.findIndex((c) => c.name === n);
  for (const s of steps) {
    switch (s.k) {
      case 'promote': {
        const head = rows[0] ?? [];
        const used = new Set<string>();
        cols = cols.map((_c, i) => {
          let n = head[i] === null || head[i] === undefined || head[i] === '' ? `Column${i + 1}` : String(head[i]);
          while (used.has(n)) n += '_1';
          used.add(n);
          return { name: n, type: 'any' as DType };
        });
        rows = rows.slice(1);
        break;
      }
      case 'remove': {
        const keep = cols.map((c, i) => (s.cols.includes(c.name) ? -1 : i)).filter((i) => i >= 0);
        if (s.cols.some((n) => ix(n) < 0)) return { cols, rows, error: `The column '${s.cols.find((n) => ix(n) < 0)}' of the table wasn't found.` };
        cols = keep.map((i) => cols[i]);
        rows = rows.map((r) => keep.map((i) => r[i]));
        break;
      }
      case 'type':
        for (const [n, t] of s.cols) {
          const i = ix(n);
          if (i < 0) return { cols, rows, error: `The column '${n}' of the table wasn't found.` };
          cols[i] = { ...cols[i], type: t };
          rows = rows.map((r) => {
            const o = [...r];
            o[i] = r[i] === undefined ? undefined : convert(r[i] as Val, t);
            return o;
          });
        }
        break;
      case 'filter': {
        const i = ix(s.col);
        if (i < 0) return { cols, rows, error: `The column '${s.col}' of the table wasn't found.` };
        const out = new Set(s.exclude.map((v) => (v === null ? '\u0000' : String(v))));
        rows = rows.filter((r) => !out.has(r[i] === null || r[i] === undefined ? '\u0000' : String(r[i])));
        break;
      }
      case 'blank':
        rows = rows.filter((r) => r.some((v) => v !== null && v !== ''));
        break;
      case 'unpivot': {
        const keepI = s.keep.map(ix);
        if (keepI.some((i) => i < 0)) return { cols, rows, error: `The column '${s.keep[keepI.indexOf(-1)]}' of the table wasn't found.` };
        const other = cols.map((_, i) => i).filter((i) => !keepI.includes(i));
        const next: (Val | undefined)[][] = [];
        for (const r of rows) for (const i of other) if (r[i] !== null && r[i] !== '') next.push([...keepI.map((k) => r[k]), cols[i].name, r[i]]);
        cols = [...keepI.map((k) => cols[k]), { name: 'Attribute', type: 'text' }, { name: 'Value', type: 'any' }];
        rows = next;
        break;
      }
      case 'rename':
        for (const [from, to] of s.pairs) {
          const i = ix(from);
          if (i < 0) return { cols, rows, error: `The column '${from}' of the table wasn't found.` };
          cols[i] = { ...cols[i], name: to };
        }
        break;
    }
  }
  return { cols, rows };
}

/* ------------------------------------------------------------------- model */

export type Cross = 'single' | 'both';

export interface Rel {
  id: string;
  /** The "one" side: a dimension key */
  one: { table: string; col: string };
  /** The "many" side: usually the fact table */
  many: { table: string; col: string };
  cross: Cross;
  active: boolean;
}

export type NumFormat = 'auto' | 'whole' | 'decimal' | 'percent';

export interface Measure {
  id: string;
  table: string;
  name: string;
  expr: string;
  format: NumFormat;
  decimals: number;
}

export interface CalcCol {
  id: string;
  table: string;
  name: string;
  expr: string;
}

export interface CalcTable {
  id: string;
  name: string;
  expr: string;
}

/* ------------------------------------------------------------------ report */

export type VisualType = 'card' | 'bar' | 'column' | 'line' | 'donut' | 'table' | 'slicer' | 'text';

export const VISUAL_NAMES: Record<VisualType, string> = {
  card: 'Card',
  bar: 'Clustered bar chart',
  column: 'Clustered column chart',
  line: 'Line chart',
  donut: 'Donut chart',
  table: 'Table',
  slicer: 'Slicer',
  text: 'Text box',
};

/** A field in a visual: a column (summed if numeric and in Values) or a measure. */
export interface FieldRef {
  table: string;
  name: string;
  kind: 'col' | 'measure';
}

export interface Visual {
  id: string;
  type: VisualType;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Axis / category / slicer field */
  cat: FieldRef[];
  /** Values (measures, or columns summed) */
  vals: FieldRef[];
  tips: FieldRef[];
  sort?: { by: 'cat' | 'val'; desc: boolean };
  title?: string;
  titleOn: boolean;
  labels: boolean;
  /** Slicer: the ticked values (none = all) */
  picked?: string[];
  /** Text box */
  text?: string;
}

export interface Page {
  id: string;
  name: string;
  visuals: Visual[];
}

export const THEMES = ['Default', 'Executive', 'Frontier', 'Innovate', 'Highrise'] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_COLORS: Record<Theme, string[]> = {
  Default: ['#118DFF', '#12239E', '#E66C37', '#6B007B', '#E044A7'],
  Executive: ['#3257A8', '#37A794', '#8B3D88', '#DD6B7F', '#6B91C9'],
  Frontier: ['#36473A', '#6F9B5B', '#A4B494', '#C9A27E', '#7B5C43'],
  Innovate: ['#00A0B0', '#6A4A3C', '#CC333F', '#EB6841', '#EDC951'],
  Highrise: ['#1E3A5F', '#4B6C8A', '#93A9BD', '#F2A541', '#B2675E'],
};

/* ----------------------------------------------------------------- service */

export type WsRole = 'Admin' | 'Member' | 'Contributor' | 'Viewer';

export interface Service {
  /** The workspace the report was published to */
  workspace: string | null;
  access: { who: string; role: WsRole }[];
  refresh: { on: boolean; times: string[]; notify: boolean; signedIn: boolean };
  app: { audience: string } | null;
  shares: string[];
  /** Publish to web: public on the internet */
  web: boolean;
  label: string | null;
  /** People added to each RLS role in the service */
  roleMembers: Record<string, string[]>;
}

export interface Role {
  id: string;
  name: string;
  /** DAX filter per table, e.g. Line: [Plant] = "Dulayl" */
  filters: { table: string; expr: string }[];
}

export interface Pbix {
  name: string;
  /** Where the .pbix is saved: not yet, on this PC, or in SharePoint / OneDrive */
  saved: 'none' | 'local' | 'cloud';
  queries: Query[];
  calcTables: CalcTable[];
  calcCols: CalcCol[];
  rels: Rel[];
  measures: Measure[];
  /** Marked as a date table: table and its date column */
  dateTable: { table: string; col: string } | null;
  /** Sort by column: `${table}[${col}]` → sort column */
  sortBy: Record<string, string>;
  /** Column formats chosen in Column tools (whole, percent…) */
  colFormat: Record<string, NumFormat>;
  pages: Page[];
  theme: Theme;
  roles: Role[];
  service: Service;
}

export const WORKSPACES = ['My workspace', 'Production Reports', 'Finance', 'HR Analytics'];
export const PEOPLE = ['Line supervisors', 'Production managers', 'Kasun Perera', 'Rania Haddad', 'Planning team'];

let seq = 0;
export const newId = (p = 'x') => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

export const emptyService = (): Service => ({
  workspace: null,
  access: [],
  refresh: { on: false, times: [], notify: false, signedIn: false },
  app: null,
  shares: [],
  web: false,
  label: null,
  roleMembers: {},
});

export function newPbix(extra: Partial<Pbix> = {}): Pbix {
  return {
    name: 'Untitled',
    saved: 'none',
    queries: [],
    calcTables: [],
    calcCols: [],
    rels: [],
    measures: [],
    dateTable: null,
    sortBy: {},
    colFormat: {},
    pages: [{ id: newId('pg'), name: 'Page 1', visuals: [] }],
    theme: 'Default',
    roles: [],
    service: emptyService(),
    ...extra,
  };
}

/** True when every loaded query's steps have been applied (Close & Apply). */
export const allApplied = (p: Pbix) => p.queries.every((q) => !q.load || JSON.stringify(q.applied) === JSON.stringify(q.steps));

export const fieldKey = (f: FieldRef) => `${f.table}[${f.name}]`;
export const sameField = (a: FieldRef, b: FieldRef) => a.kind === b.kind && a.table.toLowerCase() === b.table.toLowerCase() && a.name.toLowerCase() === b.name.toLowerCase();

/* ---------------------------------------------------------------- formatting */

const grp = (n: number, dp: number) => n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });

/** A number shown the way a measure's format says. */
export function fmtNum(v: Val | boolean | undefined, f: NumFormat = 'auto', dp = 0): string {
  if (v === null || v === undefined || v === '') return '(Blank)';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'string') return v;
  if (!isFinite(v)) return 'Infinity';
  switch (f) {
    case 'whole':
      return grp(Math.round(v), 0);
    case 'decimal':
      return grp(v, dp);
    case 'percent':
      return `${grp(v * 100, dp)}%`;
    default:
      return Number.isInteger(v) ? grp(v, 0) : grp(v, 2);
  }
}
