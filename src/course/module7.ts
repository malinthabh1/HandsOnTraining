import { dateSerial } from '../engine/format';
import { isError } from '../engine/types';
import { shareEvents } from './module6';
import { hdr, sheetFrom, styled, type CourseModule, type SheetView } from './types';

const DATA = 'Data';

const LINES: [string, string, number][] = [
  ['L01', 'ST-104', 1200],
  ['L02', 'ST-221', 1100],
  ['L03', 'ST-104', 1200],
  ['L04', 'ST-330', 1200],
  ['L05', 'ST-221', 1100],
];
const BUYER: Record<string, string> = { 'ST-104': 'Buyer A', 'ST-221': 'Buyer B', 'ST-330': 'Buyer C' };
const QTY = [
  [1250, 980, 1310, 1180, 1120],
  [1180, 1120, 1290, 1200, 1090],
  [1300, 1050, 1320, 1100, 1100],
];
const ROWS = QTY.flatMap((day, d) => day.map((q, i) => ({ day: 2 + d, line: LINES[i][0], style: LINES[i][1], qty: q, target: LINES[i][2] })));
const LAST = ROWS.length + 1; // last data row (1-based)

const table = (v: SheetView) => (v.raw.tables ?? []).find((t) => t.range.r1 === 0 && t.range.c1 === 0);

function column(v: SheetView, col: string, want: (r: (typeof ROWS)[number]) => string | number, label: string): string | null {
  for (let i = 0; i < ROWS.length; i++) {
    const a = `${col}${i + 2}`;
    const got = v.value(a);
    if (got === null || got === '') return `${a} is empty. ${label}`;
    if (isError(got)) return `${a} shows ${got.error}.`;
    const w = want(ROWS[i]);
    const ok = typeof w === 'number' ? typeof got === 'number' && Math.abs(got - w) < 1e-9 : got === w;
    if (!ok) return `${a} shows “${v.text(a)}” but should be “${typeof w === 'number' ? w.toFixed(3) : w}”.`;
  }
  return null;
}

const module7: CourseModule = {
  id: 'm7',
  num: 7,
  title: 'Capstone: build a report',
  tagline: 'Put every module together: table, formulas, highlights, pivot, chart and sharing',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'The **Data** sheet holds a week of output: date, line, style, quantity and target. Turn it into a report someone else can trust and read in a minute.',
        'Six steps, one per module. Beginners can stop after step 3; everyone else should finish all six.',
        'Work in order: each step builds on the one before. The tasks tick themselves off as you go.',
      ],
    },
    {
      title: 'Reminders',
      keys: [
        ['Ctrl + T', 'Format as Table'],
        ['Ctrl + Shift + %', 'Percentage'],
        ['F4', 'Toggle $ references'],
        ['Ctrl + P', 'Print preview'],
      ],
      body: [
        'Inside a table, `=[@Qty]/[@Target]` fills the whole column by itself.',
        'Lookup table for buyers: **K1:L4**. Lock it with $ in XLOOKUP.',
        'Below 95%: type `95%` in the Less Than box.',
      ],
    },
  ],
  tasks: [
    {
      id: 'table',
      title: '1. Format as Table and freeze the header',
      sheet: DATA,
      steps: ['Click in the data and press [[Ctrl + T]] › OK.', '**View › Freeze Panes › Freeze Top Row**.'],
      hints: ['The table should cover A1:E16.'],
      success: 'A table that grows with the data, and headers that stay in view.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        const t = table(v);
        if (!t || t.range.r2 < LAST - 1 || t.range.c2 < 4) return { pass: false, msg: 'Make the data A1:E16 into a table (Ctrl + T).' };
        return (v.raw.frozenRows ?? 0) >= 1 ? { pass: true } : { pass: false, msg: 'Now freeze the top row (View › Freeze Panes).' };
      },
    },
    {
      id: 'eff',
      title: '2. Efficiency column as a percentage',
      sheet: DATA,
      steps: [
        'In **F1** type `Efficiency`. The table grows to include it.',
        'In **F2** type `=[@Qty]/[@Target]` and press [[Enter]]: it fills down by itself.',
        'Select F2:F16 and format as a percentage with 1 decimal.',
      ],
      hints: ['Typing = then clicking D2 inside a table also gives [@Qty].'],
      success: 'One readable formula for the whole column.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        if (!/eff/i.test(String(v.value('F1') ?? ''))) return { pass: false, msg: 'Type the header Efficiency in F1.' };
        const t = table(v);
        if (!t || t.range.c2 < 5) return { pass: false, msg: 'Column F should be part of the table. Make the table first, then type the header in F1.' };
        const bad = column(v, 'F', (r) => r.qty / r.target, 'Fill in the efficiency formula.');
        if (bad) return { pass: false, msg: bad };
        for (let r = 2; r <= LAST; r++) if (v.cell(`F${r}`)?.fmt !== 'percent') return { pass: false, msg: `F${r} isn’t formatted as a percentage yet.` };
        return { pass: true };
      },
    },
    {
      id: 'cf',
      title: '3. Highlight efficiency below 95%',
      sheet: DATA,
      steps: ['Select **F2:F16**.', '**Home › Conditional Formatting › Highlight Cells Rules › Less Than** › `95%` › OK.'],
      hints: ['Two cells should turn red: L02 on 2 Nov and L04 on 4 Nov.'],
      success: 'Problems now jump off the page.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        const r = (v.raw.cf ?? []).find((x) => x.kind === 'lt' && x.range.c1 <= 5 && x.range.c2 >= 5 && x.range.r1 <= 1 && x.range.r2 >= LAST - 1);
        if (!r) return { pass: false, msg: 'Add a Less Than rule covering F2:F16.' };
        return r.v1 === 0.95 ? { pass: true } : { pass: false, msg: `The rule uses ${r.v1}. Type 95% (with the % sign).` };
      },
    },
    {
      id: 'status-buyer',
      title: '4. Status with IF, Buyer with XLOOKUP',
      sheet: DATA,
      steps: [
        '**G1** `Status`. **G2**: `=IF([@Qty]>=[@Target],"On target","Below")`',
        '**H1** `Buyer`. **H2**: `=XLOOKUP([@Style],$K$2:$K$4,$L$2:$L$4,"Not found")`',
      ],
      hints: ['Each formula fills its column automatically inside the table.', 'L02 on 02-Nov-26 is Below and its buyer is Buyer B.'],
      success: 'Decisions and lookups, readable by anyone.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        const a = column(v, 'G', (r) => (r.qty >= r.target ? 'On target' : 'Below'), 'Fill in the IF formula.');
        if (a) return { pass: false, msg: a };
        if (!v.formula('H2').includes('XLOOKUP')) return { pass: false, msg: 'Use XLOOKUP for the Buyer in H2.' };
        const b = column(v, 'H', (r) => BUYER[r.style], 'Fill in the XLOOKUP formula.');
        return b ? { pass: false, msg: b } : { pass: true };
      },
    },
    {
      id: 'pivot-chart',
      title: '5. PivotTable of Qty by Line, then a chart',
      sheet: DATA,
      steps: [
        'Click in the table › **Insert › PivotTable** › New Worksheet › OK. Line to Rows, Qty to Values.',
        'Click a cell in the PivotTable › **Insert › Column**.',
        'Give the chart a title that says the point (which line led?).',
      ],
      hints: ['L03 led the week with 3,920.', 'A title like “Sum of Qty” describes, it doesn’t tell.'],
      success: 'Summary and story in two clicks.',
      check: ({ wb }) => {
        const host = wb.sheets.find((s) => (s.pivots ?? []).some((p) => p.source.sheet === DATA && p.rows.includes('Line') && p.values.some((x) => x.field === 'Qty')));
        if (!host) return { pass: false, msg: 'Make a PivotTable from the Data sheet with Line in Rows and Qty in Values.' };
        const c = (host.charts ?? [])[0];
        if (!c) return { pass: false, msg: 'Insert a column chart from the PivotTable.' };
        if (c.kind !== 'column' && c.kind !== 'bar') return { pass: false, msg: 'Use a column chart to compare the lines.' };
        const t = c.title.trim().toLowerCase();
        if (!t || ['chart title', 'sum of qty', 'total', 'qty'].includes(t)) return { pass: false, msg: 'Give the chart a title that states the point.' };
        return { pass: true };
      },
    },
    {
      id: 'print-share',
      title: '6. One page wide, then share view-only',
      sheet: DATA,
      steps: ['On the **Data** sheet: **Page Layout › Width › 1 page**. Check with [[Ctrl + P]].', '**Share** › Specific people › **Can view** › Send.'],
      hints: ['Practice only: nothing is sent.'],
      success: 'Report built end to end. Well done!',
      check: ({ sheet, log }) => {
        if (!sheet(DATA).raw.page?.fitWidth) return { pass: false, msg: 'Set Width to 1 page on the Data sheet.' };
        return shareEvents(log).some(([perm, how, to]) => perm === 'view' && how === 'people' && !!to)
          ? { pass: true }
          : { pass: false, msg: 'Now share it with Specific people as Can view.' };
      },
    },
  ],
  build() {
    const data = sheetFrom(
      DATA,
      [
        [...['Date', 'Line', 'Style', 'Qty', 'Target'].map(hdr), null, null, null, null, null, hdr('Style'), hdr('Buyer')],
        ...ROWS.map((r, i) => {
          const row: unknown[] = [{ v: dateSerial(2026, 11, r.day), fmt: 'date' as const }, r.line, r.style, r.qty, r.target];
          const lk = Object.entries(BUYER)[i];
          if (lk) row.push(null, null, null, null, null, lk[0], lk[1]);
          return row as never[];
        }),
        [],
        [styled('Lookup table for buyers: K1:L4', { italic: true, color: 'muted' })],
      ],
      { colW: { 0: 90, 5: 90, 6: 90, 7: 90 } },
    );
    return { sheets: [data], active: 0 };
  },
};

export default module7;
