import { isError } from '../engine/types';
import { pivotsOn } from './adv3';
import { paintedRows, seriesNames } from './adv4';
import { BUYERS, GRAND_TOTAL, LINES, ROWS, dataSheet, tableAtA1, wrongValue } from './advData';
import { cmds, hdr, sheetFrom, styled, type CourseModule } from './types';

const DATA = 'Data';
const STYLES = 'Styles';
const DASH = 'Dashboard';
const BUYER = Object.fromEntries(BUYERS);
/** Summary on the Dashboard: header in row 3, lines in rows 4–8. */
const FIRST = 4;

const adv6: CourseModule = {
  id: 'a6',
  num: 6,
  course: 'advanced',
  title: 'Final project: line efficiency dashboard',
  tagline: 'Put the whole course together, from raw data to a dashboard that updates itself',
  minutes: 45,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'The **Data** sheet holds the raw output for 1–12 November 2026. Build the line efficiency dashboard from the training: tblOutput › a spilled summary › KPIs, a combo chart and a formula rule.',
        'Every step uses one module. Work in order; each task ticks itself off.',
        'The target efficiency lives in one named cell, **TargetEff**: change it and the highlighting follows.',
      ],
    },
    {
      title: 'Reminders',
      keys: [
        ['Ctrl + T', 'Format as Table'],
        ['F4', 'Toggle $ references'],
        ['Ctrl + Shift + %', 'Percentage'],
      ],
      body: [
        'Buyers are in **tblStyles** on the Styles sheet.',
        '`A4#` means the whole spill that starts in A4.',
        'A formula rule is written for the first row of the range, with $ before the column.',
      ],
    },
  ],
  tasks: [
    {
      id: 'setup',
      title: '1. Table tblOutput and the name TargetEff',
      sheet: DATA,
      steps: [
        'Click in the data › [[Ctrl + T]] › OK. Name the table `tblOutput` (Table Design).',
        'Click **I2** and name it `TargetEff` in the Name Box.',
      ],
      hints: ['I2 holds 95%.'],
      success: 'A structured source and a named input.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        const t = tableAtA1(v);
        if (!t || t.range.r2 < ROWS.length) return { pass: false, msg: 'Make the data A1:E61 into a table (Ctrl + T).' };
        if (t.name.toLowerCase() !== 'tbloutput') return { pass: false, msg: `The table is still called ${t.name}. Rename it to tblOutput.` };
        const n = v.calc.evalFormula('TargetEff');
        if (isError(n)) return { pass: false, msg: 'There is no name TargetEff yet.' };
        return n === 0.95 ? { pass: true } : { pass: false, msg: 'TargetEff should point to I2.' };
      },
    },
    {
      id: 'buyer',
      title: '2. Buyer column with XLOOKUP',
      sheet: DATA,
      steps: ['In **F1** type `Buyer`.', 'In **F2**: `=XLOOKUP([@Style],tblStyles[Style],tblStyles[Buyer],"Not found")`'],
      hints: ['The formula fills the whole column by itself.', 'ST-221 belongs to Buyer B.'],
      success: 'Each row knows its buyer.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        if (!/buyer/i.test(String(v.value('F1') ?? ''))) return { pass: false, msg: 'Type the header Buyer in F1.' };
        if (!v.formula('F2').includes('XLOOKUP')) return { pass: false, msg: 'Use XLOOKUP in F2.' };
        for (let i = 0; i < ROWS.length; i++) {
          const bad = wrongValue(v, `F${i + 2}`, BUYER[ROWS[i].style]);
          if (bad) return { pass: false, msg: bad };
        }
        return { pass: true };
      },
    },
    {
      id: 'summary',
      title: '3. Spilled summary on the Dashboard',
      sheet: DASH,
      steps: [
        '**A4**: `=SORT(UNIQUE(tblOutput[Line]))`',
        '**B4**: `=SUMIFS(tblOutput[Qty],tblOutput[Line],A4#)`',
        '**C4**: `=SUMIFS(tblOutput[Target],tblOutput[Line],A4#)`',
        '**D4**: `=LET(qty,B4#,target,C4#,IF(target=0,0,qty/target))` and format D4:D8 as %.',
      ],
      hints: ['Each formula spills down to row 8.', 'L02 is at 90.5%.'],
      success: 'A summary that grows when a new line appears.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        if (!v.formula('A4').includes('UNIQUE')) return { pass: false, msg: 'Use SORT(UNIQUE(…)) in A4.' };
        if (!v.formula('D4').includes('LET(')) return { pass: false, msg: 'Use LET in D4.' };
        for (let i = 0; i < LINES.length; i++) {
          const r = FIRST + i;
          const l = LINES[i];
          const bad = wrongValue(v, `A${r}`, l.line) ?? wrongValue(v, `B${r}`, l.total) ?? wrongValue(v, `C${r}`, l.target) ?? wrongValue(v, `D${r}`, l.total / l.target);
          if (bad) return { pass: false, msg: bad };
        }
        return v.cell('D4')?.fmt === 'percent' ? { pass: true } : { pass: false, msg: 'Format D4:D8 as a percentage.' };
      },
    },
    {
      id: 'kpi-chart',
      title: '4. KPI and combo chart',
      sheet: DASH,
      steps: [
        '**F4**: `=SUM(B4#)` (total output).',
        'Select **A3:C8** › **Insert › Column**, then **Chart Design › Series Chart Type** › Target as a line.',
        'Title the chart with its message, mentioning **L02**.',
      ],
      hints: ['F4 shows 57,650.'],
      success: 'The headline number and the picture behind it.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        const bad = wrongValue(v, 'F4', GRAND_TOTAL);
        if (bad) return { pass: false, msg: bad };
        const c = (v.raw.charts ?? []).find((x) => seriesNames(v, x).some((n) => /target/i.test(n)));
        if (!c) return { pass: false, msg: 'Insert a column chart from A3:C8.' };
        const ti = seriesNames(v, c).findIndex((n) => /target/i.test(n));
        if (!(c.lineSeries ?? []).includes(ti)) return { pass: false, msg: 'Show Target as a line: Chart Design › Series Chart Type.' };
        return /l02/i.test(c.title) ? { pass: true } : { pass: false, msg: 'Give the chart a title that states the answer and mentions L02.' };
      },
    },
    {
      id: 'cf',
      title: '5. Highlight lines below TargetEff',
      sheet: DASH,
      steps: ['Select **A4:D8** › **Conditional Formatting › New Rule… (use a formula)**.', 'Formula: `=$D4<TargetEff`, pick a red style › OK.'],
      hints: ['Only L02 is below 95%.'],
      success: 'Change TargetEff and the highlight follows.',
      check: ({ sheet }) => {
        const v = sheet(DASH);
        const rule = (v.raw.cf ?? []).find((r) => r.kind === 'formula');
        if (!rule) return { pass: false, msg: 'Add a rule with Conditional Formatting › New Rule… (use a formula).' };
        if (!/targeteff/i.test(rule.f ?? '')) return { pass: false, msg: 'Use the name TargetEff in the rule.' };
        const rows = paintedRows(v, FIRST - 1, FIRST + 3, 0, 3);
        return rows?.length === 1 && rows[0] === FIRST ? { pass: true } : { pass: false, msg: 'The rule should colour only the L02 row (row 5).' };
      },
    },
    {
      id: 'pivot',
      title: '6. PivotTable with % of total and a slicer',
      sheet: DATA,
      steps: [
        'From tblOutput: **Insert › PivotTable** › New Worksheet. Line in Rows, Qty in Values.',
        'Show Qty as **% of grand total**.',
        '**Insert Slicer** › Line, and click a line.',
      ],
      hints: ['L03 has the biggest share: 22.2%.'],
      success: 'An interactive view for anyone who wants to dig in.',
      check: ({ wb }) => {
        const p = pivotsOn(wb).find(({ p }) => p.rows.includes('Line'))?.p;
        if (!p) return { pass: false, msg: 'Make a PivotTable from tblOutput with Line in Rows.' };
        if (!p.values.some((x) => x.field === 'Qty' && x.showAs === 'pctTotal')) return { pass: false, msg: 'Show Qty as % of grand total.' };
        if (!p.slicer || p.slicer.field !== 'Line') return { pass: false, msg: 'Insert a slicer on Line.' };
        return p.slicer.value ? { pass: true } : { pass: false, msg: 'Click a line on the slicer.' };
      },
    },
    {
      id: 'script',
      title: '7. A script that stamps the date',
      sheet: DASH,
      steps: [
        'On the **Dashboard**: **Automate › Record Actions**.',
        'Click **H1**, type `=TODAY()` and press [[Enter]]. Then **Stop**.',
        'Run the script from **Automate › All Scripts**.',
      ],
      hints: ['H1 is where readers see when the dashboard was last refreshed.'],
      success: 'Course complete. Well done!',
      check: ({ wb, log }) => {
        const s = (wb.scripts ?? []).find((x) => x.steps.some((st) => st.kind === 'value' && st.sheet === DASH));
        if (!s) return { pass: false, msg: 'Record a script on the Dashboard that types in H1.' };
        return cmds(log, DASH, 'runScript').length ? { pass: true } : { pass: false, msg: 'Now run the script (Automate › All Scripts › Run).' };
      },
    },
  ],
  build() {
    const data = dataSheet({ colW: { 0: 90, 7: 130 } }, (r) => (r === 1 ? [null, null, 'Target efficiency', styled(0.95, { fill: 'input' }, { fmt: 'percent' })] : []));
    const styles = sheetFrom(STYLES, [[hdr('Style'), hdr('Buyer')], ...BUYERS], {
      tables: [{ name: 'tblStyles', range: { r1: 0, c1: 0, r2: BUYERS.length, c2: 1 }, totalRow: false, banded: true }],
    });
    const dash = sheetFrom(
      DASH,
      [
        [styled('Line efficiency — 1 to 12 Nov 2026', { bold: true, fill: 'title' }), null, null, null, null, null, styled('Last run', { italic: true, color: 'muted' }), { fmt: 'date' }],
        [],
        [hdr('Line'), hdr('Actual'), hdr('Target'), hdr('Efficiency'), null, hdr('Total output')],
      ],
      { colW: { 0: 100, 5: 110 } },
    );
    return { sheets: [data, styles, dash], active: 0 };
  },
};

export default adv6;
