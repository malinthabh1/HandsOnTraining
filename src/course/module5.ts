import { dateSerial } from '../engine/format';
import type { PivotDef, Workbook } from '../engine/types';
import { cmds, editedVia, hdr, sheetFrom, styled, type CourseModule, type SheetView } from './types';

const S = { clean: 'A Clean', analyze: 'B Analyze', pivot: 'C Pivot data', chart: 'D Chart' };
const D = (day: number) => dateSerial(2026, 11, day);
const date = (day: number) => ({ v: D(day), fmt: 'date' as const });

/** Messy rows: [day, line as typed, style as typed, qty or null]. Rows 14–16 repeat 1, 7 and 11 once cleaned. */
const MESSY: [number, string, string, number | null][] = [
  [2, 'L01', 'ST-104', 1250],
  [2, 'Line-02', ' st-221', 980],
  [2, 'L03', 'ST-104 ', 1310],
  [2, 'Line-04', 'ST-330', null],
  [2, 'L05', 'st-221', 1120],
  [3, 'L01', ' ST-104', 1180],
  [3, 'Line-02', 'ST-221', 1120],
  [3, 'L03', 'st-104', null],
  [3, 'L04', 'ST-330  ', 1200],
  [3, 'Line-05', 'ST-221', 1090],
  [4, 'L01', 'ST-104', 1300],
  [4, 'L02', ' st-221 ', 1050],
  [4, 'Line-03', 'ST-104', 1290],
  [2, 'Line-01', ' st-104 ', 1250],
  [3, 'L02', 'st-221', 1120],
  [4, 'Line-01', 'ST-104', 1300],
];

/** Analyze sheet rows (unsorted): [day, line, style, qty] */
const ROWS: [number, string, string, number][] = [
  [3, 'L03', 'ST-104', 1290],
  [2, 'L01', 'ST-104', 1250],
  [4, 'L02', 'ST-221', 1050],
  [2, 'L05', 'ST-221', 1120],
  [3, 'L01', 'ST-104', 1180],
  [4, 'L04', 'ST-330', 1150],
  [2, 'L02', 'ST-221', 980],
  [4, 'L01', 'ST-104', 1300],
  [3, 'L05', 'ST-221', 1090],
  [2, 'L03', 'ST-104', 1310],
  [3, 'L04', 'ST-330', 1200],
  [4, 'L05', 'ST-221', 1100],
  [3, 'L02', 'ST-221', 1120],
  [2, 'L04', 'ST-330', 1130],
  [4, 'L03', 'ST-104', 1320],
];

const WEEK: [string, number][] = [
  ['L01', 3730],
  ['L02', 3150],
  ['L03', 3920],
  ['L04', 3480],
  ['L05', 3310],
];

/** Data rows of a list starting at row 2, until the first empty row in column A. */
function rowsOf(v: SheetView, cols: string): (string | number | null)[][] {
  const out: (string | number | null)[][] = [];
  for (let r = 2; r < 60; r++) {
    if (v.value(`A${r}`) === null && v.value(`B${r}`) === null) break;
    out.push([...cols].map((c) => v.value(`${c}${r}`) as string | number | null));
  }
  return out;
}

function pivotsFor(wb: Workbook, source: string): PivotDef[] {
  return wb.sheets.flatMap((s) => (s.pivots ?? []).filter((p) => p.source.sheet === source));
}

const module5: CourseModule = {
  id: 'm5',
  num: 5,
  title: 'Analyze & visualize',
  tagline: 'Sort, filter, clean data, PivotTables and charts',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Sort and filter',
      body: [
        '**Click one cell in the data**, not a whole column: Excel detects the whole range so each row stays together.',
        '**Quick sort:** Data › A→Z or Z→A sorts by the column you clicked. **Multi-level:** Data › Sort › Add Level, e.g. by Line, then by Date.',
        '**Filter:** [[Ctrl + Shift + L]] adds buttons to every header. Filter by value, or Number Filters › Top 10.',
      ],
      tip: 'SUM adds hidden rows too. `=SUBTOTAL(109,D2:D16)` (or a table’s Total Row) adds only the rows still showing.',
    },
    {
      title: 'Clean and control your data',
      body: [
        '**Find & Replace** ([[Ctrl + H]]) fixes the same mistake everywhere at once.',
        '**TRIM / UPPER / PROPER** in a helper column, then **Paste Values** ([[Ctrl + Shift + V]]) over the original.',
        '**Remove Duplicates** (Data tab) deletes repeated rows permanently: work on a copy.',
        '**Go To Special › Blanks** ([[F5]] › Special) selects every empty cell; type a value and press [[Ctrl + Enter]] to fill them all.',
        '**Data Validation › List** makes a drop-down so people can only pick valid entries.',
      ],
    },
    {
      title: 'PivotTables',
      body: [
        'Click in your data › **Insert › PivotTable** › New Worksheet › OK.',
        'Tick fields, or drag them into **Rows**, **Columns**, **Values** and **Filters**. Line to Rows and Qty to Values gives “Sum of Qty” by line.',
        'Same answers as SUMIFS, without writing a formula. **Refresh** when the data changes (right-click › Refresh).',
        'A **Slicer** (PivotTable Analyze › Insert Slicer) gives clickable filter buttons.',
      ],
    },
    {
      title: 'Choosing and building a chart',
      table: {
        head: ['Question', 'Chart'],
        rows: [
          ['Compare categories', 'Column or bar'],
          ['Trend over time', 'Line'],
          ['Parts of one whole (≤ 5 slices)', 'Pie'],
        ],
      },
      body: [
        'Select the labels and numbers with their headers › **Insert › Column**.',
        '**Write a title that says the point:** “L03 led output this week” beats “Chart 1”. Remove clutter (no legend for one series) and add **data labels**.',
      ],
    },
  ],
  tasks: [
    {
      id: 'replace',
      title: 'Find & Replace the line codes',
      sheet: S.clean,
      steps: [
        'This list was combined from three reports: some lines say `Line-02` instead of `L02`.',
        'Press [[Ctrl + H]]. Find what: `Line-`. Replace with: `L` (so `Line-02` becomes `L02`).',
        'Click **Replace All**.',
      ],
      hints: ['Replace All fixes every cell at once; Excel tells you how many it changed.', 'Column B should have only L01–L05 afterwards.'],
      success: 'One step instead of editing seven cells by hand, and no typos.',
      check: ({ sheet, log }) => {
        const v = sheet(S.clean);
        const bad = rowsOf(v, 'B').findIndex(([b]) => String(b ?? '').startsWith('Line'));
        if (bad >= 0) return { pass: false, msg: `B${bad + 2} still says ${v.text(`B${bad + 2}`)}.` };
        if (!cmds(log, S.clean, 'replace').length) return { pass: false, msg: 'Right result, but try it with Find & Replace (Ctrl + H): that’s the skill here.' };
        return { pass: true };
      },
    },
    {
      id: 'styles',
      title: 'Clean the styles: TRIM, UPPER, Paste Values',
      sheet: S.clean,
      steps: [
        'Styles have stray spaces and small letters (` st-221`). In **E2** type `=UPPER(TRIM(C2))` and fill down to the last row.',
        'Copy the results ([[Ctrl + C]]), click **C2** and **Paste Values** ([[Ctrl + Shift + V]], or Home › Paste ▾ › Values).',
        'Delete the helper column E ([[Delete]]).',
      ],
      hints: ['Paste Values pastes the results without the formulas, so you can delete the helper column.', 'Every style should read exactly ST-104, ST-221 or ST-330.'],
      success: 'Helper column → Paste Values → delete the helper: the standard way to clean a column.',
      check: ({ sheet }) => {
        const v = sheet(S.clean);
        const rows = rowsOf(v, 'C');
        for (let i = 0; i < rows.length; i++) {
          const a = `C${i + 2}`;
          const t = String(rows[i][0] ?? '');
          if (v.cell(a)?.f !== undefined) return { pass: false, msg: `${a} holds a formula. Paste Values over column C so it holds plain text.` };
          if (t !== t.trim().toUpperCase() || t.includes('  ')) return { pass: false, msg: `${a} is “${t}”: still has spaces or small letters.` };
        }
        if (rowsOf(v, 'E').some(([e]) => e !== null && e !== '')) return { pass: false, msg: 'Nearly: clear the helper column E.' };
        return { pass: true };
      },
    },
    {
      id: 'dups',
      title: 'Remove duplicate rows',
      sheet: S.clean,
      steps: [
        'Now that codes are clean, three rows are exact repeats.',
        'Click in the data › **Data › Remove Duplicates**. Keep every column ticked › OK.',
        'Excel reports **3 duplicate values removed; 13 unique values remain**.',
      ],
      hints: ['Do the two cleaning tasks first: “Line-01” and “L01” aren’t duplicates until they match.', 'Remove Duplicates is permanent. In real work, copy the sheet first.'],
      success: '13 clean, unique rows. Cleaning first is what made the duplicates visible.',
      check: ({ sheet, log }) => {
        const v = sheet(S.clean);
        const rows = rowsOf(v, 'ABCD');
        const keys = rows.map((r) => r.join('|'));
        if (new Set(keys).size !== keys.length) return { pass: false, msg: 'There are still repeated rows. Clean B and C first, then Remove Duplicates.' };
        if (rows.length !== 13) return { pass: false, msg: `There are ${rows.length} rows. There should be 13.` };
        return editedVia(log, S.clean, 'dedupe') ? { pass: true } : { pass: false, msg: 'Use Data › Remove Duplicates for this one.' };
      },
    },
    {
      id: 'blanks',
      title: 'Fill the blanks with Go To Special',
      sheet: S.clean,
      steps: [
        'Select the Qty cells **D2** down to the last row.',
        'Press [[F5]] › **Special…** › **Blanks** › OK. Only the empty cells stay selected.',
        'Type `0` and press [[Ctrl + Enter]] to fill them all at once.',
      ],
      hints: ['Home › Find & Select › Go To Special does the same.', 'Two cells are blank.'],
      success: 'Go To Special finds the gaps in seconds, even in thousands of rows.',
      check: ({ sheet, log }) => {
        const v = sheet(S.clean);
        const rows = rowsOf(v, 'D');
        const blank = rows.findIndex(([q]) => q === null || q === '');
        if (blank >= 0) return { pass: false, msg: `D${blank + 2} is still blank.` };
        if (!rows.some(([q]) => q === 0)) return { pass: false, msg: 'Fill the blank quantities with 0.' };
        if (!cmds(log, S.clean, 'gotoSpecial').length) return { pass: false, msg: 'Right result, but try Go To Special › Blanks: that’s the skill here.' };
        return { pass: true };
      },
    },
    {
      id: 'validation',
      title: 'A drop-down list for Line',
      sheet: S.clean,
      steps: [
        'Select the Line cells **B2:B14**.',
        '**Data › Data Validation**. Allow: List. Source: `L01,L02,L03,L04,L05`. OK.',
        'Click B2 and use its arrow (or [[Alt + Down]]). Try typing `L9` too: Excel refuses it.',
      ],
      hints: ['Separate the items with commas.'],
      success: 'Validation stops bad data at the source, before it needs cleaning.',
      check: ({ sheet }) => {
        const v = sheet(S.clean);
        const dv = (v.raw.validations ?? []).find((x) => x.range.c1 <= 1 && x.range.c2 >= 1 && x.range.r1 <= 1 && x.range.r2 >= 13);
        if (!dv) return { pass: false, msg: 'No drop-down covers B2:B14 yet.' };
        const want = ['L01', 'L02', 'L03', 'L04', 'L05'];
        const got = dv.list.map((x) => x.toUpperCase()).sort();
        return got.join() === want.join() ? { pass: true } : { pass: false, msg: `The list is ${dv.list.join(', ')}. It should be L01, L02, L03, L04, L05.` };
      },
    },
    {
      id: 'sort',
      title: 'Sort by Line, then by Date',
      sheet: S.analyze,
      steps: [
        'Click any **one** cell in the data.',
        '**Data › Sort**. Sort by **Line**, A to Z. Click **Add Level**: then by **Date**, Oldest to Newest. OK.',
      ],
      hints: ['Don’t select just one column: the other columns would stay where they are and rows would be scrambled.', 'Row 2 should be L01 on 02-Nov-26; row 4 is L01 on 04-Nov-26.'],
      success: 'Sorted on two levels with every row kept together.',
      check: ({ sheet, log }) => {
        const v = sheet(S.analyze);
        const want = [...ROWS].sort((a, b) => a[1].localeCompare(b[1]) || a[0] - b[0]);
        for (let i = 0; i < want.length; i++) {
          const r = i + 2;
          if (v.value(`B${r}`) !== want[i][1] || v.value(`A${r}`) !== D(want[i][0]))
            return { pass: false, msg: `Row ${r} should be ${want[i][1]} on ${String(want[i][0]).padStart(2, '0')}-Nov-26. Sort by Line, then add a level for Date.` };
          if (v.value(`D${r}`) !== want[i][3]) return { pass: false, msg: `Row ${r} has the wrong Qty: the rows got scrambled. Undo (Ctrl + Z) and sort from one cell.` };
        }
        return cmds(log, S.analyze, 'sort').length ? { pass: true } : { pass: false, msg: 'Use Data › Sort.' };
      },
    },
    {
      id: 'filter',
      title: 'Filter to L02 and total what’s visible',
      sheet: S.analyze,
      steps: [
        'Press [[Ctrl + Shift + L]] to turn on filter buttons.',
        'Open the **Line** button, untick **(Select All)**, tick **L02**, OK.',
        'In **G1** (row 1 stays visible), type `=SUBTOTAL(109,D2:D16)`. Compare with `=SUM(D2:D16)` in **H1**.',
      ],
      hints: ['SUBTOTAL 109 skips hidden rows; SUM doesn’t.', 'G1 should show 3,150.', 'Rows 2–16 that don’t match the filter are hidden, so type the formula in row 1.'],
      success: 'The status bar and SUBTOTAL show filtered totals. SUM still adds everything.',
      check: ({ sheet }) => {
        const v = sheet(S.analyze);
        const f = v.raw.filter;
        if (!f) return { pass: false, msg: 'Turn on the filter buttons first (Ctrl + Shift + L).' };
        const c = f.criteria[1];
        if (!c?.values || c.values.join() !== 'L02') return { pass: false, msg: 'Filter the Line column to show only L02.' };
        if (!v.formula('G1').includes('SUBTOTAL')) return { pass: false, msg: 'Now type =SUBTOTAL(109,D2:D16) in G1.' };
        return v.value('G1') === 3150 ? { pass: true } : { pass: false, msg: `G1 shows ${v.text('G1')}. It should be 3,150.` };
      },
    },
    {
      id: 'top10',
      title: 'Show the top 3 days',
      sheet: S.analyze,
      steps: [
        'Clear the Line filter: its button › **Clear Filter From “Line”**.',
        'Open the **Qty** button › **Number Filters › Top 10…** Change 10 to `3`. OK.',
      ],
      hints: ['Clear the L02 filter first, or you get the top 3 of L02 only.'],
      success: 'Top 10 can show any number of top (or bottom) items.',
      check: ({ sheet }) => {
        const v = sheet(S.analyze);
        const f = v.raw.filter;
        if (!f?.criteria[3]?.top) return { pass: false, msg: 'Use Qty › Number Filters › Top 10 and type 3.' };
        if (f.criteria[3].top !== 3) return { pass: false, msg: `It shows the top ${f.criteria[3].top}. Change it to 3.` };
        if (Object.keys(f.criteria).length > 1) return { pass: false, msg: 'Another column is still filtered. Clear the Line filter.' };
        return { pass: true };
      },
    },
    {
      id: 'freeze',
      title: 'Freeze the header row',
      sheet: S.analyze,
      steps: ['**View › Freeze Panes › Freeze Top Row**.', 'Scroll down: the headers stay on screen.'],
      hints: ['To freeze several rows, click the cell under them and choose Freeze Panes.'],
      success: 'Headers stay visible however far you scroll.',
      check: ({ sheet }) => ((sheet(S.analyze).raw.frozenRows ?? 0) === 1 ? { pass: true } : { pass: false, msg: 'Freeze the top row (View › Freeze Panes).' }),
    },
    {
      id: 'pivot',
      title: 'PivotTable: Qty by Line',
      sheet: S.pivot,
      steps: [
        'Click any cell in the data › **Insert › PivotTable** › New Worksheet › OK.',
        'In the **PivotTable Fields** pane, tick **Line** (goes to Rows) and **Qty** (goes to Values).',
        'You get **Sum of Qty**: L01 3,730, L02 3,150, the same as SUMIFS in Module 4.',
      ],
      hints: ['You can also drag fields from the list into the Rows and Values boxes.'],
      success: 'Six rows or six thousand: same few clicks.',
      check: ({ wb }) => {
        const p = pivotsFor(wb, S.pivot);
        if (!p.length) return { pass: false, msg: 'Insert a PivotTable from this sheet’s data first.' };
        const ok = p.some((x) => x.rows.includes('Line') && x.values.some((y) => y.field === 'Qty' && y.agg === 'sum'));
        return ok ? { pass: true } : { pass: false, msg: 'Put Line in Rows and Qty in Values (Sum).' };
      },
    },
    {
      id: 'pivot-cols',
      title: 'Add Date to Columns, then a slicer',
      sheet: S.pivot,
      steps: [
        'On the Pivot sheet, drag **Date** into the **Columns** box: each day appears side by side.',
        'With a pivot cell selected: **PivotTable Analyze › Insert Slicer** › **Style** › OK.',
        'Click **ST-221** on the slicer to filter the PivotTable.',
      ],
      hints: ['Open the field pane again with PivotTable Analyze › Field List if you closed it.'],
      success: 'Slicers are filters anyone can click, ideal for reports.',
      check: ({ wb }) => {
        const p = pivotsFor(wb, S.pivot);
        if (!p.some((x) => x.cols.includes('Date'))) return { pass: false, msg: 'Drag Date into Columns.' };
        const s = p.find((x) => x.slicer);
        if (!s) return { pass: false, msg: 'Insert a slicer on Style (PivotTable Analyze › Insert Slicer).' };
        if (s.slicer!.field !== 'Style') return { pass: false, msg: 'The slicer should be on Style.' };
        return s.slicer!.value ? { pass: true } : { pass: false, msg: 'Click a style on the slicer to filter.' };
      },
    },
    {
      id: 'chart',
      title: 'Column chart with a title that says the point',
      sheet: S.chart,
      steps: [
        'Select **A1:B6** (labels and numbers, with headers).',
        '**Insert › Column**.',
        'Double-click the chart title and type `L03 led output this week` (or Chart Design › Chart Title).',
        '**Chart Design › Add Chart Element › Data Labels**.',
      ],
      hints: ['One series needs no legend.', 'A good title states the conclusion, so the reader gets it in a second.'],
      success: 'Title + data labels + no clutter: the message lands in a second.',
      check: ({ sheet }) => {
        const v = sheet(S.chart);
        const c = (v.raw.charts ?? []).find((x) => x.range.r1 === 0 && x.range.c1 === 0 && x.range.r2 >= 5);
        if (!c) return { pass: false, msg: 'Insert a chart from A1:B6.' };
        if (c.kind !== 'column') return { pass: false, msg: 'Use a column chart: it compares categories.' };
        if (!/L03/i.test(c.title)) return { pass: false, msg: `The title is “${c.title || '(none)'}”. Make it say the point, e.g. “L03 led output this week”.` };
        return c.dataLabels ? { pass: true } : { pass: false, msg: 'Add data labels (Chart Design › Add Chart Element).' };
      },
    },
  ],
  build() {
    const clean = sheetFrom(
      S.clean,
      [[hdr('Date'), hdr('Line'), hdr('Style'), hdr('Qty')], ...MESSY.map(([d, l, s, q]) => [date(d), l, s, q])],
      { colW: { 0: 90 } },
    );
    const analyze = sheetFrom(
      S.analyze,
      [[hdr('Date'), hdr('Line'), hdr('Style'), hdr('Qty')], ...ROWS.map(([d, l, s, q]) => [date(d), l, s, q])],
      { colW: { 0: 90, 6: 100 } },
    );
    const pivot = sheetFrom(
      S.pivot,
      [
        [hdr('Date'), hdr('Line'), hdr('Style'), hdr('Qty')],
        [date(2), 'L01', 'ST-104', 1250],
        [date(2), 'L02', 'ST-221', 980],
        [date(3), 'L01', 'ST-104', 1180],
        [date(3), 'L02', 'ST-221', 1120],
        [date(4), 'L01', 'ST-330', 1300],
        [date(4), 'L02', 'ST-221', 1050],
      ],
      { colW: { 0: 90 } },
    );
    const chart = sheetFrom(S.chart, [
      [hdr('Line'), hdr('Weekly Qty')],
      ...WEEK.map(([l, q]) => [l, styled(q, {}, { fmt: 'number', dec: 0 })]),
    ]);
    return { sheets: [clean, analyze, pivot, chart], active: 0 };
  },
};

export default module5;
