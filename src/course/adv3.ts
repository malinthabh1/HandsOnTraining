import { SheetCalc } from '../engine/formula';
import type { PivotDef, Sheet, Workbook } from '../engine/types';
import { dataSheet, outputTable } from './advData';
import { quizCheck, type CourseModule, type QuizQuestion } from './types';

const DATA = 'Data';

/** Every PivotTable built on the Data sheet, with the sheet it sits on. */
export function pivotsOn(wb: Workbook, source = DATA): { host: Sheet; p: PivotDef }[] {
  return wb.sheets.flatMap((host) => (host.pivots ?? []).filter((p) => p.source.sheet === source).map((p) => ({ host, p })));
}

const byLine = (p: PivotDef) => p.rows.includes('Line') && p.values.some((v) => v.field === 'Qty');

const CONNECT: QuizQuestion[] = [
  {
    q: 'New days were added to tblOutput. What makes the PivotTables show them?',
    options: ['Nothing: PivotTables update by themselves', '**Data › Refresh All** (or PivotTable Analyze › Refresh)', 'Delete the PivotTable and build it again'],
    answer: 1,
    why: 'PivotTables keep a copy of the data. Refresh reads the source again; because the source is a table, the new rows are included without changing any range.',
  },
  {
    q: 'One Line slicer should filter both the summary PivotTable and the trend PivotChart. How?',
    options: ['Insert a second slicer for the chart', 'Slicer › **Report Connections**: tick every PivotTable built on the same data', 'Copy the slicer and paste it on the chart'],
    answer: 1,
    why: 'Report Connections lets one slicer (or timeline) drive every PivotTable built on the same source, so the whole page responds together.',
  },
  {
    q: 'What does a timeline do that a slicer does not?',
    options: ['It filters by date with a drag: days, months, quarters or years', 'It sorts the PivotTable', 'It refreshes the data every hour'],
    answer: 0,
    why: 'A timeline is a slicer for one date field: drag across the periods you want.',
  },
];

const adv3: CourseModule = {
  id: 'a3',
  num: 3,
  course: 'advanced',
  title: 'Advanced PivotTables',
  tagline: 'Show Values As, grouping by week, slicers and GETPIVOTDATA',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Show Values As',
      body: [
        'The same Qty can be shown in different ways. Drag Qty into **Values** more than once, then change how each copy is shown.',
        'In the PivotTable Fields pane, each value has an **aggregate** (Sum, Count, Average…) and a **Show as** choice.',
      ],
      table: {
        head: ['Show as', 'Answers'],
        rows: [
          ['% of grand total', 'What share of the output did each line make?'],
          ['Running total', 'How much had we made by this line (or date)?'],
          ['Rank (largest first)', 'Which line came first, second…?'],
        ],
      },
      tip: 'L03 made 22.2% of the output and ranks first; L02 ranks last.',
    },
    {
      title: 'Grouping dates',
      body: [
        'Sixty daily rows are too many to read. Put **Date** in Rows, then group it by **7 days** (weeks) or **months** from the Group choice next to the field.',
        'The data stays daily; only the PivotTable adds up by week.',
      ],
    },
    {
      title: 'Slicers and timelines',
      body: [
        '**PivotTable Analyze › Insert Slicer** adds clickable buttons for a field. Click L02 to see only L02; Ctrl-click to pick several.',
        '**Report Connections** on a slicer connects it to other PivotTables on the same data, so one click filters the whole page.',
        'A **timeline** (desktop and web) does the same for dates with a drag.',
      ],
    },
    {
      title: 'GETPIVOTDATA and refresh',
      body: [
        'Type `=` and click a value inside a PivotTable: Excel writes a GETPIVOTDATA formula, such as `=GETPIVOTDATA("Sum of Qty",$A$3,"Line","L03")`.',
        'It reads the value by its labels, so it stays right when the PivotTable is filtered, sorted or rearranged: perfect for KPI cells.',
        'PivotTables do not update by themselves: **Data › Refresh All** after new data arrives.',
      ],
      tip: 'Replace "L03" with a cell such as $F$1 that holds a Line drop-down, and one KPI cell can show any line.',
    },
  ],
  tasks: [
    {
      id: 'pivot',
      title: 'PivotTable of Qty by Line',
      sheet: DATA,
      steps: ['Click in **tblOutput** › **Insert › PivotTable** › New Worksheet › OK.', 'Tick **Line** (Rows) and **Qty** (Values).'],
      hints: ['L03 made the most: 12,800.'],
      success: 'Five lines, one number each.',
      check: ({ wb }) =>
        pivotsOn(wb).some(({ p }) => byLine(p)) ? { pass: true } : { pass: false, msg: 'Make a PivotTable from tblOutput with Line in Rows and Qty in Values.' },
    },
    {
      id: 'show-as',
      title: 'Add % of total and Rank',
      sheet: DATA,
      steps: [
        'Drag **Qty** into **Values** two more times.',
        'On the second copy, set **Show as** to **% of grand total**.',
        'On the third copy, set **Show as** to **Rank (largest first)**.',
      ],
      hints: ['Each value chip in the Values area has its own Show as box.', 'L03 is 22.2% and rank 1.'],
      success: 'Totals, shares and ranking side by side.',
      check: ({ wb }) => {
        const p = pivotsOn(wb).find(({ p }) => byLine(p))?.p;
        if (!p) return { pass: false, msg: 'Make the PivotTable of Qty by Line first.' };
        const qty = p.values.filter((v) => v.field === 'Qty');
        if (!qty.some((v) => v.showAs === 'pctTotal')) return { pass: false, msg: 'Show one copy of Qty as % of grand total.' };
        if (!qty.some((v) => v.showAs === 'rank')) return { pass: false, msg: 'Show another copy of Qty as Rank (largest first).' };
        return { pass: true };
      },
    },
    {
      id: 'getpivotdata',
      title: 'Read L03 with GETPIVOTDATA',
      sheet: DATA,
      steps: [
        'On the PivotTable sheet, click an empty cell to the right of the PivotTable and type `=`.',
        'Click the **Sum of Qty** value of **L03** and press [[Enter]].',
      ],
      hints: ['Excel writes the GETPIVOTDATA formula for you.', 'The answer is 12,800.'],
      success: 'A KPI cell that stays right however the PivotTable changes.',
      check: ({ wb }) => {
        for (const { host } of pivotsOn(wb)) {
          const calc = new SheetCalc(host, wb);
          for (const [k, c] of Object.entries(host.cells)) {
            if (!c.f || !/GETPIVOTDATA/i.test(c.f)) continue;
            const [r, col] = k.split(',').map(Number);
            if (calc.value(r, col) === 12800) return { pass: true };
          }
        }
        return { pass: false, msg: 'Type = and click the L03 value in the PivotTable: the answer should be 12,800.' };
      },
    },
    {
      id: 'group-week',
      title: 'A second PivotTable by week',
      sheet: DATA,
      steps: [
        'Make another PivotTable from tblOutput (New Worksheet).',
        'Tick **Date** (Rows) and **Qty** (Values).',
        'Next to Date in the Rows area, choose **Group: Days (7)**.',
      ],
      hints: ['The first week, 01-Nov to 07-Nov, totals 33,644.'],
      success: 'Sixty rows of data, two lines of answer.',
      check: ({ wb }) => {
        const all = pivotsOn(wb);
        const p = all.find(({ p }) => p.rows.includes('Date'));
        if (!p) return { pass: false, msg: 'Make a PivotTable with Date in Rows and Qty in Values.' };
        return p.p.group?.field === 'Date' && p.p.group.by === 'week' ? { pass: true } : { pass: false, msg: 'Group Date by Days (7) in the Rows area.' };
      },
    },
    {
      id: 'slicer',
      title: 'Slicer on Line: show L02',
      sheet: DATA,
      steps: ['Click in the PivotTable of Qty by Line › **PivotTable Analyze › Insert Slicer** › Line.', 'Click **L02** on the slicer.'],
      hints: ['Click the button again (or Clear) to see every line.'],
      success: 'One click to focus on the line that needs attention.',
      check: ({ wb }) => {
        const s = pivotsOn(wb).find(({ p }) => p.slicer)?.p.slicer;
        if (!s) return { pass: false, msg: 'Insert a slicer on Line (PivotTable Analyze › Insert Slicer).' };
        if (s.field !== 'Line') return { pass: false, msg: 'The slicer should be on Line.' };
        return s.value === 'L02' ? { pass: true } : { pass: false, msg: 'Click L02 on the slicer.' };
      },
    },
    {
      id: 'connect',
      title: 'Quiz: refresh and connections',
      sheet: DATA,
      steps: ['Answer the three questions below.'],
      hints: ['Think about what a PivotTable keeps and what it reads again.'],
      success: 'Your PivotTables will stay up to date and work together.',
      quiz: CONNECT,
      check: ({ answers }) => quizCheck('connect', CONNECT, answers),
    },
  ],
  build() {
    return { sheets: [dataSheet({ tables: [outputTable('tblOutput')] })], active: 0 };
  },
};

export default adv3;
