/**
 * Power BI Basics practice data: November 2026 output for five sewing lines (the example the
 * training deck uses throughout), the messy files it arrives in, the .pbix at each stage of the
 * course, and the checks the modules share.
 */
import { buildModel, colIx, evalScalar, findMeasure, findTable, measureValue, valueFilter, type Filt, type Model } from '../pbi/dax';
import { ranPbi, type PbiEvent } from '../pbi/ctx';
import {
  allApplied,
  newId,
  newPbix,
  runSteps,
  serial,
  type CalcCol,
  type CalcTable,
  type Data,
  type FieldRef,
  type Measure,
  type Page,
  type Pbix,
  type Query,
  type Rel,
  type Step,
  type Val,
  type Visual,
} from '../pbi/model';
import type { CheckResult } from './types';

export const FILE = 'Production Overview';
export const TEAM_WS = 'Production Reports';
export const VIEWERS = 'Line supervisors';

/* --------------------------------------------------------------------- data */

export const LINES = [
  { id: 1, line: 'L01', plant: 'Dulayl', total: 12170, target: 600, ops: 38 },
  { id: 2, line: 'L02', plant: 'Dulayl', total: 9950, target: 550, ops: 39 },
  { id: 3, line: 'L03', plant: 'Dulayl', total: 12800, target: 600, ops: 36 },
  { id: 4, line: 'L04', plant: 'Al Hassan', total: 11630, target: 600, ops: 38 },
  { id: 5, line: 'L05', plant: 'Al Hassan', total: 11100, target: 550, ops: 38 },
];
export const STYLES = [
  { id: 1, style: 'ST-104', sam: 24 },
  { id: 2, style: 'ST-221', sam: 26.5 },
  { id: 3, style: 'ST-118', sam: 22 },
  { id: 4, style: 'ST-305', sam: 25.7 },
];
export const TOTAL_OUTPUT = 57650;
export const TOTAL_TARGET = 58000;
/** Working days: Monday to Friday, 2–27 November 2026 (weeks 45–48). */
export const DAYS = Array.from({ length: 26 }, (_, i) => serial(2026, 11, 2 + i)).filter((d) => {
  const dow = new Date(Date.UTC(1899, 11, 30) + d * 864e5).getUTCDay();
  return dow >= 1 && dow <= 5;
});
const BREAKDOWN = serial(2026, 11, 4);
export const MINUTES_PER_DAY = 480;

const styleOf = (line: number, day: number) => (line === 1 ? 1 : line === 2 ? 2 : line === 3 ? (day < 10 ? 1 : 3) : line === 4 ? (day < 10 ? 3 : 4) : 4);

/** One row per line and day: [date, lineId, styleId, pieces, target, available min, remark]. */
export const OUTPUT: [number, number, number, number, number, number, string][] = (() => {
  const rows: [number, number, number, number, number, number, string][] = [];
  for (const l of LINES) {
    const raw = DAYS.map((d, i) => {
      if (l.id === 2 && d === BREAKDOWN) return null;
      const week = Math.floor(i / 5);
      return l.target * ([0.955, 0.99, 1.01, 1.035][week] + (((i * 7 + l.id * 3) % 5) - 2) * 0.012);
    });
    const fixed = l.id === 2 ? 180 : 0;
    const sum = raw.reduce<number>((a, b) => a + (b ?? 0), 0);
    const k = (l.total - fixed) / sum;
    const pieces = raw.map((r) => (r === null ? fixed : Math.round(r * k)));
    pieces[pieces.length - 1] += l.total - pieces.reduce((a, b) => a + b, 0);
    DAYS.forEach((d, i) =>
      rows.push([d, l.id, styleOf(l.id, i), pieces[i], l.target, l.ops * MINUTES_PER_DAY, l.id === 2 && d === BREAKDOWN ? 'Needle bar breakdown, 6.5 h stop' : '']),
    );
  }
  return rows.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
})();

const ddmmyyyy = (n: number) => {
  const dt = new Date(Date.UTC(1899, 11, 30) + n * 864e5);
  return `${String(dt.getUTCDate()).padStart(2, '0')}/${String(dt.getUTCMonth() + 1).padStart(2, '0')}/${dt.getUTCFullYear()}`;
};

export const OUTPUT_HEAD = ['Date', 'LineID', 'StyleID', 'Pieces', 'Target', 'Available min', 'Shift', 'Remarks'];
export const DROP_COLS = ['Shift', 'Remarks'];
export const WHOLE_COLS = ['LineID', 'StyleID', 'Pieces', 'Target', 'Available min'];

/** The system export as it lands: headers in the first row, a blank row, a total row at the end. */
function rawOutput(): Data {
  const rows: Val[][] = [OUTPUT_HEAD];
  OUTPUT.forEach((r, i) => {
    rows.push([ddmmyyyy(r[0]), String(r[1]), String(r[2]), String(r[3]), String(r[4]), String(r[5]), 'A', r[6] || null]);
    if (i === 49) rows.push(Array(8).fill(null));
  });
  rows.push(Array(8).fill(null));
  rows.push([null, 'Total', null, String(TOTAL_OUTPUT), String(TOTAL_TARGET), String(OUTPUT.reduce((a, r) => a + r[5], 0)), null, null]);
  return { cols: OUTPUT_HEAD.map((_, i) => ({ name: `Column${i + 1}`, type: 'any' })), rows };
}

const WEEKS = ['W45', 'W46', 'W47', 'W48'];
function rawDowntime(): Data {
  return {
    cols: [{ name: 'Line', type: 'text' }, ...WEEKS.map((w) => ({ name: w, type: 'any' as const }))],
    rows: LINES.map((l) => [l.line, ...WEEKS.map((w) => (l.id === 2 && w === 'W45' ? '6.5' : '0'))]),
  };
}

const lineData = (): Data => ({
  cols: [
    { name: 'LineID', type: 'whole' },
    { name: 'Line', type: 'text' },
    { name: 'Plant', type: 'text' },
  ],
  rows: LINES.map((l) => [l.id, l.line, l.plant]),
});
const styleData = (): Data => ({
  cols: [
    { name: 'StyleID', type: 'whole' },
    { name: 'Style', type: 'text' },
    { name: 'SAM', type: 'decimal' },
  ],
  rows: STYLES.map((s) => [s.id, s.style, s.sam]),
});

export const Q_OUTPUT = 'q-output';
export const Q_DOWN = 'q-down';

export const OUTPUT_STEPS = (): Step[] => [
  { id: 's1', k: 'promote' },
  { id: 's2', k: 'remove', cols: DROP_COLS },
  { id: 's3', k: 'filter', col: 'LineID', exclude: ['Total', null] },
  { id: 's4', k: 'type', cols: [['Date', 'date'], ...WHOLE_COLS.map((c) => [c, 'whole'] as [string, 'whole'])] },
];
export const DOWN_STEPS = (): Step[] => [
  { id: 'd1', k: 'unpivot', keep: ['Line'] },
  {
    id: 'd2',
    k: 'rename',
    pairs: [
      ['Attribute', 'Week'],
      ['Value', 'Hours'],
    ],
  },
  { id: 'd3', k: 'type', cols: [['Hours', 'decimal']] },
];

function queries(clean: boolean): Query[] {
  const q = (id: string, name: string, from: string, source: Data, steps: Step[]): Query => ({ id, name, from, source, steps, applied: clean ? steps : null, load: true });
  return [
    q(Q_OUTPUT, clean ? 'Output' : 'Sheet1', 'Output_Nov2026.xlsx (SharePoint)', rawOutput(), clean ? OUTPUT_STEPS() : []),
    q('q-line', 'Line', 'Lines and styles.xlsx › Lines table', lineData(), []),
    q('q-style', 'Style', 'Lines and styles.xlsx › Styles table', styleData(), []),
    q(Q_DOWN, 'Downtime', 'Downtime_Nov2026.xlsx (SharePoint)', rawDowntime(), clean ? DOWN_STEPS() : []),
  ];
}

export const DATE_DAX = 'ADDCOLUMNS(\n  CALENDAR(DATE(2026,1,1), DATE(2027,12,31)),\n  "Month", FORMAT([Date], "MMM yyyy"),\n  "Week", WEEKNUM([Date], 2))';
export const MONTH_NO_DAX = "YEAR('Date'[Date]) * 100 + MONTH('Date'[Date])";

const rel = (one: [string, string], many: [string, string], cross: Rel['cross'] = 'single'): Rel => ({
  id: newId('r'),
  one: { table: one[0], col: one[1] },
  many: { table: many[0], col: many[1] },
  cross,
  active: true,
});

export const MEASURES: [string, string, Measure['format'], number][] = [
  ['Total Output', 'SUM(Output[Pieces])', 'whole', 0],
  ['Total Target', 'SUM(Output[Target])', 'whole', 0],
  ['% of Target', 'DIVIDE([Total Output], [Total Target])', 'percent', 1],
  ['Earned Minutes', 'SUMX(Output, Output[Pieces] * RELATED(Style[SAM]))', 'whole', 0],
  ['Efficiency', 'DIVIDE([Earned Minutes], SUM(Output[Available min]))', 'percent', 1],
  ['Downtime h', 'SUM(Downtime[Hours])', 'decimal', 1],
];

export const mField = (name: string): FieldRef => ({ table: 'Output', name, kind: 'measure' });
export const cField = (table: string, name: string): FieldRef => ({ table, name, kind: 'col' });

const vis = (type: Visual['type'], x: number, y: number, w: number, h: number, extra: Partial<Visual> = {}): Visual => ({ id: newId('v'), type, x, y, w, h, cat: [], vals: [], tips: [], titleOn: true, labels: false, ...extra });

export function finishedPage(): Page {
  return {
    id: newId('pg'),
    name: 'Overview',
    visuals: [
      vis('text', 24, 16, 760, 56, { text: 'Production overview – November 2026', titleOn: false }),
      vis('slicer', 1000, 16, 256, 160, { cat: [cField('Line', 'Line')] }),
      vis('card', 24, 88, 220, 110, { vals: [mField('Total Output')] }),
      vis('card', 264, 88, 220, 110, { vals: [mField('% of Target')] }),
      vis('card', 504, 88, 220, 110, { vals: [mField('Efficiency')] }),
      vis('card', 744, 88, 220, 110, { vals: [mField('Downtime h')] }),
      vis('line', 24, 220, 600, 300, { cat: [cField('Date', 'Week')], vals: [mField('Efficiency')], title: 'Efficiency by week' }),
      vis('bar', 648, 220, 608, 300, { cat: [cField('Line', 'Line')], vals: [mField('Total Output')], sort: { by: 'val', desc: true }, title: 'Output by line', labels: true }),
    ],
  };
}

export type Stage = 'raw' | 'clean' | 'model' | 'measures' | 'report';
const ORDER: Stage[] = ['raw', 'clean', 'model', 'measures', 'report'];

/** The .pbix at a stage of the course. */
export function buildPbix(stage: Stage): Pbix {
  const at = (s: Stage) => ORDER.indexOf(stage) >= ORDER.indexOf(s);
  const p = newPbix({ name: FILE, saved: 'local', queries: queries(at('clean')) });
  if (at('clean')) p.rels = [rel(['Line', 'Line'], ['Downtime', 'Line'], 'both')];
  if (at('model')) {
    const dt: CalcTable = { id: newId('t'), name: 'Date', expr: DATE_DAX };
    const mn: CalcCol = { id: newId('c'), table: 'Date', name: 'Month No', expr: MONTH_NO_DAX };
    p.calcTables = [dt];
    p.calcCols = [mn];
    p.dateTable = { table: 'Date', col: 'Date' };
    p.sortBy = { 'Date[Month]': 'Month No' };
    p.rels = [
      rel(['Line', 'LineID'], ['Output', 'LineID']),
      rel(['Style', 'StyleID'], ['Output', 'StyleID']),
      rel(['Date', 'Date'], ['Output', 'Date']),
      rel(['Line', 'Line'], ['Downtime', 'Line']),
    ];
  }
  if (at('measures')) p.measures = MEASURES.map(([name, expr, format, decimals]) => ({ id: newId('m'), table: 'Output', name, expr, format, decimals }));
  if (at('report')) p.pages = [finishedPage()];
  return p;
}

/* ------------------------------------------------------------------ helpers */

const lc = (s: string) => s.toLowerCase();
export const fail = (msg: string): CheckResult => ({ pass: false, msg });
export const ok: CheckResult = { pass: true };
export const all = (...checks: (() => CheckResult)[]): CheckResult => {
  for (const c of checks) {
    const r = c();
    if (!r.pass) return r;
  }
  return ok;
};
export const ran = (log: PbiEvent[], name: string, test?: (d: string) => boolean) => ranPbi(log, name, test);

export const outQuery = (p: Pbix) => p.queries.find((q) => q.id === Q_OUTPUT)!;
export const downQuery = (p: Pbix) => p.queries.find((q) => q.id === Q_DOWN)!;
export const model = (p: Pbix): Model => buildModel(p);
export const nearly = (a: unknown, b: number, tol = 0.0005) => typeof a === 'number' && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

export const EARNED = OUTPUT.reduce((a, r) => a + r[3] * STYLES.find((s) => s.id === r[2])!.sam, 0);
export const AVAILABLE = OUTPUT.reduce((a, r) => a + r[5], 0);
export const EFFICIENCY = EARNED / AVAILABLE;
export const lineTotal = (line: string) => LINES.find((l) => l.line === line)!.total;

/* ------------------------------------------------------------ Power Query */

export function checkPromoted(p: Pbix): CheckResult {
  const r = runSteps(outQuery(p).source, outQuery(p).steps);
  if (r.cols[0]?.name !== 'Date') return fail('The column headers are still Column1, Column2…: Home › Use First Row as Headers.');
  return ok;
}

export function checkQueryName(p: Pbix): CheckResult {
  return outQuery(p).name === 'Output' ? ok : fail(`Rename the query “${outQuery(p).name}” to Output (Query Settings › Name).`);
}

export function checkRemoved(p: Pbix): CheckResult {
  const r = runSteps(outQuery(p).source, outQuery(p).steps);
  const left = DROP_COLS.filter((c) => r.cols.some((x) => x.name === c));
  if (left.length) return fail(`Remove the ${left.join(' and ')} column${left.length > 1 ? 's' : ''}: the report doesn’t need ${left.length > 1 ? 'them' : 'it'}.`);
  const lost = OUTPUT_HEAD.filter((c) => !DROP_COLS.includes(c) && !r.cols.some((x) => x.name === c));
  if (lost.length) return fail(`Keep the ${lost[0]} column: the report needs it. Delete the step that removed it.`);
  return ok;
}

export function checkFiltered(p: Pbix): CheckResult {
  const r = runSteps(outQuery(p).source, outQuery(p).steps);
  const li = r.cols.findIndex((c) => c.name === 'LineID');
  if (li < 0) return fail('The LineID column is missing.');
  if (r.rows.some((x) => x[li] === 'Total')) return fail('Filter out the Total row: the LineID filter arrow › untick Total.');
  if (r.rows.some((x) => x.every((v) => v === null || v === ''))) return fail('Filter out the blank rows: untick (null) in the LineID filter, or Remove Rows › Remove Blank Rows.');
  if (r.rows.length !== OUTPUT.length) return fail(`The Output query should keep the ${OUTPUT.length} rows of data (it has ${r.rows.length}).`);
  return ok;
}

export function checkTypes(p: Pbix): CheckResult {
  const r = runSteps(outQuery(p).source, outQuery(p).steps);
  const t = (n: string) => r.cols.find((c) => c.name === n)?.type;
  if (t('Date') !== 'date') return fail('Set the Date column’s data type to Date.');
  const wrong = WHOLE_COLS.find((c) => t(c) !== 'whole');
  if (wrong) return fail(`Set the ${wrong} column’s data type to Whole number.`);
  if (r.rows.some((row) => row.some((v) => v === undefined))) return fail('Some cells show Error after changing the type. Filter out the Total and blank rows first.');
  return ok;
}

export function checkUnpivot(p: Pbix): CheckResult {
  const q = downQuery(p);
  const r = runSteps(q.source, q.steps);
  const names = r.cols.map((c) => c.name);
  if (names.some((n) => /^W4\d$/.test(n))) return fail('Downtime still has a column per week: select Line, then Transform › Unpivot Other Columns.');
  if (!names.includes('Week') || !names.includes('Hours')) return fail('Rename Attribute to Week and Value to Hours (double-click a column header).');
  if (r.cols.find((c) => c.name === 'Hours')?.type !== 'decimal') return fail('Set the Hours column’s data type to Decimal number: 6.5 isn’t a whole number.');
  return ok;
}

export function checkApplied(p: Pbix): CheckResult {
  if (!allApplied(p)) return fail('Click Close & Apply to load the cleaned data into the model.');
  const m = model(p);
  if (m.errors.length) return fail(`Loading failed: ${m.errors[0]}`);
  if (!findTable(m, 'Output')) return fail('There’s no Output table in the model: rename the query to Output, then Close & Apply.');
  return ok;
}

/* ------------------------------------------------------------------ model */

const hasRel = (p: Pbix, one: [string, string], many: [string, string]) =>
  p.rels.find(
    (r) =>
      r.active &&
      ((lc(r.one.table) === lc(one[0]) && lc(r.one.col) === lc(one[1]) && lc(r.many.table) === lc(many[0]) && lc(r.many.col) === lc(many[1])) ||
        (lc(r.many.table) === lc(one[0]) && lc(r.many.col) === lc(one[1]) && lc(r.one.table) === lc(many[0]) && lc(r.one.col) === lc(many[1]))),
  );

export function checkRel(p: Pbix, one: [string, string], many: [string, string]): CheckResult {
  const r = hasRel(p, one, many);
  if (!r) return fail(`Relate ${one[0]} to ${many[0]}: in Model view, drag ${one[0]}[${one[1]}] onto ${many[0]}[${many[1]}].`);
  if (lc(r.one.table) !== lc(one[0])) return fail(`The ${one[0]}–${many[0]} relationship points the wrong way: ${one[0]} is the “one” side.`);
  if (r.cross !== 'single') return fail(`Set the ${one[0]}–${many[0]} relationship’s cross-filter direction to Single.`);
  return ok;
}

export function checkSingleDirection(p: Pbix): CheckResult {
  const both = p.rels.find((r) => r.cross === 'both');
  return both ? fail(`The ${both.one.table}–${both.many.table} relationship filters in both directions. Double-click it and set Cross-filter direction to Single.`) : ok;
}

export function checkDateTable(p: Pbix): CheckResult {
  const m = model(p);
  const t = findTable(m, 'Date');
  if (!t) return fail('Create the Date table: Modeling › New table, then paste the formula.');
  const ix = colIx(t, 'Date');
  const ds = t.rows.map((r) => r[ix]).filter((v): v is number => typeof v === 'number');
  if (!ds.length || Math.min(...ds) > serial(2026, 1, 1) || Math.max(...ds) < serial(2026, 12, 31)) return fail('The Date table must cover every day of 2026.');
  if (colIx(t, 'Month') < 0 || colIx(t, 'Week') < 0) return fail('The Date table needs Month and Week columns: use the whole formula from the step.');
  return ok;
}

export function checkMarked(p: Pbix): CheckResult {
  if (!p.dateTable || lc(p.dateTable.table) !== 'date') return fail('Mark it as a date table: select the Date table, then Table tools › Mark as date table.');
  return ok;
}

export function checkMonthSort(p: Pbix): CheckResult {
  const m = model(p);
  const t = findTable(m, 'Date');
  if (!t || colIx(t, 'Month No') < 0) return fail(`Add a Month No column to Date: Table tools › New column, then \`Month No = ${MONTH_NO_DAX}\`.`);
  const by = Object.entries(p.sortBy).find(([k]) => lc(k) === 'date[month]')?.[1];
  if (!by || lc(by) !== 'month no') return fail('Select the Month column, then Column tools › Sort by column › Month No.');
  return ok;
}

/* ------------------------------------------------------------------- DAX */

export interface MeasureSpec {
  name: string;
  /** The value with no filters (or under `scope`) */
  total: number;
  /** Where the whole-month value is read, when “no filters” isn’t the month (YTD runs to 2027) */
  scope?: Filt;
  /** A filter and the value under it, e.g. line L02 */
  under?: [Filt, number, string?];
  format?: Measure['format'];
  /** Text that must appear in the formula, e.g. DIVIDE */
  uses?: string[];
  /** Text the formula must not contain, with the message */
  avoid?: [RegExp, string];
}

export const L02 = valueFilter('Line', 'Line', ['L02']);

export function checkMeasure(p: Pbix, s: MeasureSpec): CheckResult {
  const m = model(p);
  const ms = findMeasure(m, s.name);
  if (!ms) {
    const col = p.calcCols.find((c) => lc(c.name) === lc(s.name));
    if (col) return fail(`${s.name} is a calculated column. Delete it and create a measure instead: Home › New measure.`);
    return fail(`Create a measure named ${s.name}: Home › New measure.`);
  }
  const body = ms.expr.replace(/\s+/g, '').toUpperCase();
  for (const u of s.uses ?? []) if (!body.includes(u.replace(/\s+/g, '').toUpperCase())) return fail(`${s.name} should use ${u}.`);
  if (s.avoid && s.avoid[0].test(ms.expr)) return fail(s.avoid[1]);
  const r = measureValue(m, s.name, s.scope ? [s.scope] : []);
  if (r.error) return fail(`${s.name} returns an error: ${r.error}`);
  if (!nearly(r.v, s.total)) return fail(`${s.name} should be ${fmtCheck(s.total, s.format)} for the whole month, but it shows ${fmtCheck(r.v, s.format)}.`);
  if (s.under) {
    const u = measureValue(m, s.name, [s.under[0]]);
    if (!nearly(u.v, s.under[1])) return fail(`${s.name} should be ${fmtCheck(s.under[1], s.format)} for ${s.under[2] ?? 'L02'}, but it shows ${fmtCheck(u.v, s.format)}. Check the formula.`);
  }
  if (s.format && ms.format !== s.format) return fail(`Format ${s.name} as ${s.format === 'percent' ? 'a percentage' : s.format === 'whole' ? 'a whole number' : 'a decimal number'}: Measure tools › Format.`);
  return ok;
}

function fmtCheck(v: unknown, f?: Measure['format']) {
  if (typeof v !== 'number') return v === null || v === undefined ? '(Blank)' : String(v);
  if (f === 'percent') return `${(v * 100).toFixed(1)}%`;
  return Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2);
}

export const evalIn = (p: Pbix, expr: string, filters: Filt[] = []) => evalScalar(model(p), expr, filters);

/* ---------------------------------------------------------------- visuals */

export const pageVisuals = (p: Pbix) => p.pages.flatMap((pg) => pg.visuals);
export const usesMeasure = (v: Visual, name: string) => v.vals.some((f) => f.kind === 'measure' && lc(f.name) === lc(name));
export const usesCol = (fs: FieldRef[], table: string, name: string) => fs.some((f) => f.kind === 'col' && lc(f.table) === lc(table) && lc(f.name) === lc(name));

export function checkCards(p: Pbix, names: string[]): CheckResult {
  const cards = pageVisuals(p).filter((v) => v.type === 'card');
  for (const n of names) {
    if (!cards.some((c) => usesMeasure(c, n))) {
      const implicit = cards.find((c) => c.vals.some((f) => f.kind === 'col'));
      if (implicit) return fail(`A card shows a column (${implicit.vals[0].name}) instead of a measure. Use the measures in the Data pane (the calculator icon).`);
      return fail(`Add a card that shows ${n}: Visualizations › Card, then tick ${n} in the Data pane.`);
    }
  }
  return ok;
}

export const barByLine = (p: Pbix) => pageVisuals(p).find((v) => (v.type === 'bar' || v.type === 'column') && usesCol(v.cat, 'Line', 'Line') && usesMeasure(v, 'Total Output'));

export function checkBar(p: Pbix): CheckResult {
  const b = barByLine(p);
  if (b) return ok;
  const any = pageVisuals(p).find((v) => v.type === 'bar' || v.type === 'column');
  if (any && !usesCol(any.cat, 'Line', 'Line')) return fail('Put Line[Line] on the bar chart’s Y-axis.');
  if (any && !usesMeasure(any, 'Total Output')) return fail('Put the Total Output measure on the bar chart’s X-axis.');
  return fail('Add a bar chart: Visualizations › Clustered bar chart, Line on the Y-axis and Total Output on the X-axis.');
}

export function checkSorted(p: Pbix): CheckResult {
  const b = barByLine(p);
  if (!b) return checkBar(p);
  if (!(b.sort?.by === 'val' && b.sort.desc)) return fail('Sort the bars largest first: More options (…) › Sort axis › Total Output, then Sort descending.');
  return ok;
}

export function checkSlicer(p: Pbix): CheckResult {
  const s = pageVisuals(p).find((v) => v.type === 'slicer' && v.cat.length);
  if (!s) return fail('Add a slicer: Visualizations › Slicer, then tick Line (in the Line table).');
  if (!usesCol(s.cat, 'Line', 'Line') && !usesCol(s.cat, 'Line', 'Plant')) return fail('Make the slicer filter by line: put Line[Line] in its Field.');
  return ok;
}

/* ---------------------------------------------------------------- service */

export function checkSaved(p: Pbix): CheckResult {
  if (p.saved !== 'cloud') return fail('Save the .pbix to SharePoint or OneDrive: File › Save as › SharePoint.');
  return ok;
}

export function checkPublished(p: Pbix): CheckResult {
  if (!p.service.workspace) return fail('Publish the report: Home › Publish.');
  if (p.service.workspace === 'My workspace') return fail(`Shared reports belong in a team workspace. Publish again and pick ${TEAM_WS}.`);
  if (p.service.workspace !== TEAM_WS) return fail(`Publish to the ${TEAM_WS} workspace, where the production team works.`);
  return ok;
}

export function checkRefresh(p: Pbix): CheckResult {
  const r = p.service.refresh;
  if (!p.service.workspace) return fail('Publish the report first: Home › Publish.');
  if (!r.signedIn) return fail('Set the data source credentials first: semantic model Settings › Data source credentials › Edit credentials.');
  if (!r.on) return fail('Turn on scheduled refresh in the semantic model’s settings.');
  if (r.times.length < 2) return fail('Add at least two refresh times a day, for example 06:00 and 14:00.');
  if (!r.notify) return fail('Tick “Send refresh failure notifications” so you hear about a failed refresh before your viewers do.');
  return ok;
}

export function checkNoWeb(p: Pbix): CheckResult {
  return p.service.web ? fail('Publish to web made the report public on the internet. Delete the embed code (Settings › Manage embed codes) and share it inside the company instead.') : ok;
}

export function checkApp(p: Pbix): CheckResult {
  if (!p.service.workspace) return fail('Publish the report first: Home › Publish.');
  if (!p.service.app) return fail(`Share it as an app: in the workspace, Create app, then give ${VIEWERS} access.`);
  if (p.service.app.audience !== VIEWERS) return fail(`Give ${VIEWERS} access to the app (the Audience tab).`);
  return checkNoWeb(p);
}

export const viewedAs = (log: PbiEvent[], role: string) => ran(log, 'viewAs', (d) => lc(d) === lc(role));
