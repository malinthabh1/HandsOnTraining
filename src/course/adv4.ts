import { cfLooks } from '../engine/cf';
import { addr } from '../engine/addr';
import { GRAND_TARGET, GRAND_TOTAL, LINES, ROWS, dataSheet, outputTable, wrongValue } from './advData';
import { hdr, input, sheetFrom, styled, type CellSpec, type CourseModule, type SheetView } from './types';
import type { ChartDef } from '../engine/types';

const DASH = 'Dashboard';
/** Calculation table: header in row 7, lines in rows 8–12. */
const FIRST = 8;
const L02_ROWS = ROWS.filter((r) => r.line === 'L02');

/** Names of a chart's series: the header row of its range, after the first column. */
export function seriesNames(v: SheetView, c: ChartDef): string[] {
  const out: string[] = [];
  for (let col = c.range.c1 + 1; col <= c.range.c2; col++) out.push(String(v.value(addr(c.range.r1, col)) ?? ''));
  return out;
}

/** Rows of a block (0-based) whose every cell from c1 to c2 is painted by a rule; null if the paint is patchy. */
export function paintedRows(v: SheetView, r1: number, r2: number, c1: number, c2: number): number[] | null {
  const looks = cfLooks(v.raw, v.calc);
  const out: number[] = [];
  for (let r = r1; r <= r2; r++) {
    let n = 0;
    for (let c = c1; c <= c2; c++) if (looks.has(`${r},${c}`)) n++;
    if (n === c2 - c1 + 1) out.push(r);
    else if (n) return null;
  }
  return out;
}

const adv4: CourseModule = {
  id: 'a4',
  num: 4,
  course: 'advanced',
  title: 'Dashboards',
  tagline: 'KPIs, an actual-vs-target combo chart, formula rules and a drop-down that drives the detail',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Layout principles',
      body: [
        'A dashboard is a decision tool, not a data dump. It answers the questions people ask every morning, on one screen.',
        '**KPIs first:** the 3–5 numbers people check, across the top. **Main chart** in the biggest space. **Detail** below. Filters in one column.',
        '**Every chart answers a question:** its title states the answer, such as “L02 is below target”.',
        '**Quiet design:** grey for context, one accent colour for what needs action. Turn off gridlines (**View › Gridlines**).',
      ],
    },
    {
      title: 'Three layers',
      body: [
        '**Data** (tblOutput) › **calculations** (SUMIFS per line, % of target, status) › **dashboard** (KPIs and charts that only display).',
        'Formulas on another sheet can read the table by name: `=SUMIFS(tblOutput[Qty],tblOutput[Line],A8)`.',
      ],
    },
    {
      title: 'Actual vs target in one chart',
      body: [
        'Select Line, Actual and Target › **Insert › Column**. Both series appear as bars.',
        'With the chart selected: **Chart Design › Series Chart Type** › show **Target** as a line. Bars show what was made, the line shows what was planned.',
      ],
    },
    {
      title: 'Formatting that follows your rules',
      body: [
        '**Home › Conditional Formatting › New Rule (use a formula)**. Write the formula for the first row of the range; it must give TRUE or FALSE.',
        'A $ before the column keeps every cell looking at the same column, so the whole row is judged by one value.',
      ],
      table: {
        head: ['Rule formula', 'Applied to', 'Result'],
        rows: [
          ['`=$D8<0.95`', 'A8:E12', 'Lines below 95% of target turn red'],
          ['`=$A2=MAX($A$2:$A$61)`', 'A2:E61', 'The latest date stands out'],
          ['`=ISBLANK($D2)`', 'D2:D61', 'Missing quantities stand out'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'calc',
      title: 'Fill the calculation table',
      sheet: DASH,
      steps: [
        'In **B8**: `=SUMIFS(tblOutput[Qty],tblOutput[Line],A8)` and fill down to B12.',
        'In **D8**: `=B8/C8` (format as %). In **E8**: `=IF(D8>=1,"On target","Below")`. Fill both down.',
      ],
      hints: ['Targets are already in C8:C12.', 'L01 made 12,170; L02 is at 90.5% of its target.'],
      success: 'Every number on the dashboard will come from here.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        for (let i = 0; i < LINES.length; i++) {
          const r = FIRST + i;
          const l = LINES[i];
          const bad =
            wrongValue(v, `B${r}`, l.total) ?? wrongValue(v, `D${r}`, l.total / l.target) ?? wrongValue(v, `E${r}`, l.total >= l.target ? 'On target' : 'Below');
          if (bad) return { pass: false, msg: bad };
        }
        return v.formula('B8').includes('TBLOUTPUT') ? { pass: true } : { pass: false, msg: 'B8 should read the table: SUMIFS(tblOutput[Qty],…).' };
      },
    },
    {
      id: 'kpis',
      title: 'Four KPI cells',
      sheet: DASH,
      steps: [
        '**A4** total output: `=SUM(B8:B12)`',
        '**B4** efficiency: `=A4/SUM(C8:C12)` (format as %)',
        '**C4** lines on target: `=COUNTIF(E8:E12,"On target")`',
        '**D4** needs action: `=XLOOKUP(MIN(D8:D12),D8:D12,A8:A12)`',
      ],
      hints: ['Expected: 57,650 · 99.4% · 3 · L02.'],
      success: 'The four numbers people look for first.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        const bad = wrongValue(v, 'A4', GRAND_TOTAL) ?? wrongValue(v, 'B4', GRAND_TOTAL / GRAND_TARGET) ?? wrongValue(v, 'C4', 3) ?? wrongValue(v, 'D4', 'L02');
        if (bad) return { pass: false, msg: bad };
        return v.cell('B4')?.fmt === 'percent' ? { pass: true } : { pass: false, msg: 'Format B4 as a percentage.' };
      },
    },
    {
      id: 'combo',
      title: 'Actual vs target combo chart',
      sheet: DASH,
      steps: [
        'Select **A7:C12** › **Insert › Column**.',
        'With the chart selected: **Chart Design › Series Chart Type** › Show “Target” as a line.',
        'Give it a title that says the answer, and mention **L02**.',
      ],
      hints: ['A title like “L02 is the only line clearly below target” tells the reader what to see.'],
      success: 'Gaps between plan and output are visible at a glance.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        const charts = v.raw.charts ?? [];
        if (!charts.length) return { pass: false, msg: 'Insert a column chart from A7:C12.' };
        const c = charts.find((x) => seriesNames(v, x).some((n) => /target/i.test(n))) ?? charts[0];
        const names = seriesNames(v, c);
        const ti = names.findIndex((n) => /target/i.test(n));
        if (ti < 0 || !names.some((n) => /actual/i.test(n))) return { pass: false, msg: 'The chart should show both Actual and Target (select A7:C12).' };
        if (!(c.lineSeries ?? []).includes(ti)) return { pass: false, msg: 'Show Target as a line: Chart Design › Series Chart Type.' };
        return /l02/i.test(c.title) ? { pass: true } : { pass: false, msg: 'Give the chart a title that states the answer and mentions L02.' };
      },
    },
    {
      id: 'cf-rule',
      title: 'A formula rule for lines below 95%',
      sheet: DASH,
      steps: [
        'Select **A8:E12** › **Home › Conditional Formatting › New Rule… (use a formula)**.',
        'Formula: `=$D8<0.95`, pick a red style › OK.',
      ],
      hints: ['Only the L02 row should turn red: L04 is at 96.9%.', 'Without the $ before D, each column would look at a different column.'],
      success: 'The one line that needs action stands out.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        const rules = (v.raw.cf ?? []).filter((r) => r.kind === 'formula');
        if (!rules.length) return { pass: false, msg: 'Add a rule with Conditional Formatting › New Rule… (use a formula).' };
        const rows = paintedRows(v, FIRST - 1, FIRST + 3, 0, 4);
        if (rows?.length === 1 && rows[0] === FIRST) return { pass: true };
        return { pass: false, msg: 'The rule should colour only the L02 row (A9:E9). Check the $ and the 0.95.' };
      },
    },
    {
      id: 'detail',
      title: 'Detail table driven by a drop-down',
      sheet: DASH,
      steps: [
        '**B15** has a Line drop-down (L02 now).',
        'In **A17**: `=FILTER(tblOutput,tblOutput[Line]=B15)`',
        'Pick another line in B15 and watch the detail change, then set it back to **L02**.',
      ],
      hints: ['Column A is already formatted as dates.', 'L02 has 12 rows, one per day.'],
      success: 'One sheet shows any line’s detail.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        if (!v.formula('A17').includes('FILTER')) return { pass: false, msg: 'Type the FILTER formula in A17.' };
        if (v.value('B15') !== 'L02') return { pass: false, msg: 'Set B15 back to L02.' };
        const last = 17 + L02_ROWS.length - 1;
        const bad = wrongValue(v, 'A17', L02_ROWS[0].date) ?? wrongValue(v, 'B17', 'L02') ?? wrongValue(v, `D${last}`, L02_ROWS[L02_ROWS.length - 1].qty);
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'gridlines',
      title: 'Turn off gridlines',
      sheet: DASH,
      steps: ['On the **Dashboard** sheet: **View › Gridlines** (untick).'],
      hints: ['Gridlines are for working; dashboards look calmer without them.'],
      success: 'A clean page that reads like a report.',
      check: ({ sheet }) => (sheet(DASH).raw.noGrid ? { pass: true } : { pass: false, msg: 'Turn off gridlines on the Dashboard sheet (View tab).' }),
    },
  ],
  build() {
    const data = dataSheet({ tables: [outputTable('tblOutput')] });
    const rows: CellSpec[][] = [
      [styled('Line Output — 1 to 12 Nov 2026', { bold: true, fill: 'title' })],
      [],
      [hdr('Output'), hdr('Efficiency'), hdr('Lines on target'), hdr('Needs action')],
      [input(), input(), input(), input()],
      [],
      [styled('Calculations', { bold: true })],
      [hdr('Line'), hdr('Actual'), hdr('Target'), hdr('% of target'), hdr('Status')],
      ...LINES.map((l) => [l.line, null, l.target] as CellSpec[]),
      [],
      [],
      [styled('Line', { bold: true }), input('L02')],
      [styled('Detail for the line in B15', { italic: true, color: 'muted' })],
    ];
    let dash = sheetFrom(DASH, rows, { colW: { 0: 100, 1: 90, 2: 110, 3: 100, 4: 90 } });
    // Dates spill into column A from row 17.
    const cells = { ...dash.cells };
    for (let r = 16; r < 16 + 14; r++) cells[`${r},0`] = { ...(cells[`${r},0`] ?? {}), fmt: 'date' };
    dash = { ...dash, cells, validations: [{ range: { r1: 14, c1: 1, r2: 14, c2: 1 }, list: LINES.map((l) => l.line) }] };
    return { sheets: [data, dash], active: 1 };
  },
};

export default adv4;
