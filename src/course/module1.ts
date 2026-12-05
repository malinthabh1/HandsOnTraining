import { dateSerial } from '../engine/format';
import { place, sheetFrom, styled, hdr, input, usedKeys, type CourseModule } from './types';
import { sameRange, parseRange } from '../engine/addr';

const LINES = [
  { line: 'L01', style: 'Polo Shirt', target: 1200 },
  { line: 'L02', style: 'Crew Tee', target: 1100 },
  { line: 'L03', style: 'Hoodie', target: 1200 },
  { line: 'L04', style: 'Chino', target: 1000 },
  { line: 'L05', style: 'Dress Shirt', target: 1100 },
];

/** Deterministic production data: 10 working days x 5 lines = 50 rows (A1:E51 with the header). */
export function productionRows(): (string | number | { v: number; fmt: 'date' })[][] {
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const days: number[] = [];
  for (let d = 2; days.length < 10; d++) {
    const dow = new Date(Date.UTC(2026, 10, d)).getUTCDay();
    if (dow !== 0 && dow !== 6) days.push(d);
  }
  const rows: (string | number | { v: number; fmt: 'date' })[][] = [];
  for (const d of days)
    for (const l of LINES) {
      const qty = Math.round((l.target * (0.82 + rand() * 0.3)) / 5) * 5;
      rows.push([{ v: dateSerial(2026, 11, d), fmt: 'date' }, l.line, l.style, qty, l.target]);
    }
  return rows;
}

const qtyTotal = () => productionRows().reduce((s, r) => s + (r[3] as number), 0);

const module1: CourseModule = {
  id: 'm1',
  num: 1,
  title: 'Getting started',
  tagline: 'The Excel window, workbooks and sheets, saving and moving around',
  minutes: 10,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The Excel window',
      body: [
        'The **ribbon** groups commands into tabs. **Home** has most of what you need every day.',
        'The **Name Box** shows the address of the selected cell. Type an address there and press Enter to jump to it.',
        'The **formula bar** shows what is really stored in a cell: the value, or the formula behind it.',
        'The **status bar** at the bottom shows the Sum, Average and Count of whatever you select, with no formula needed.',
      ],
    },
    {
      title: 'Workbooks, sheets, cells and ranges',
      table: {
        head: ['Term', 'Meaning', 'Example'],
        rows: [
          ['Workbook', 'The whole Excel file', 'Line Output – Nov 2026.xlsx'],
          ['Worksheet', 'One tab inside the workbook', 'Data'],
          ['Cell', 'One box: column letter + row number', 'B3'],
          ['Range', 'A block of cells, first:last', 'D2:E5 (8 cells)'],
        ],
      },
    },
    {
      title: 'Create, save and name your work',
      body: [
        'Save to **OneDrive or SharePoint** so AutoSave and version history protect you.',
        'Name files by what and when, for example `Line Output – Nov 2026`, not `Book1`.',
        'Keep an **.xlsx** master. **.csv** keeps only the values of one sheet; formatting and formulas are lost.',
      ],
    },
    {
      title: 'Moving around fast',
      keys: [
        ['Ctrl + Arrow', 'Jump to the edge of the data'],
        ['Ctrl + Shift + Arrow', 'Select to the edge of the data'],
        ['Ctrl + Home / End', 'Go to A1 / the last used cell'],
        ['Ctrl + PgUp / PgDn', 'Previous / next worksheet'],
        ['Ctrl + Space', 'Select the whole column'],
        ['Shift + Space', 'Select the whole row'],
        ['Ctrl + G  or  F5', 'Go To a cell'],
      ],
      tip: 'Ctrl + Arrow stops at blank cells, so it also helps you find gaps in your data.',
    },
  ],
  tasks: [
    {
      id: 'explore',
      title: 'Explore the sheets',
      sheet: 'Start Here',
      steps: [
        'Read the **Start Here** sheet.',
        'Visit the **Data** and **Output** sheets. In Excel, press [[Ctrl + Page Down]] to go to the next sheet.',
      ],
      hints: [
        'The sheet tabs are at the bottom of the grid.',
        'Your browser may use Ctrl + Page Down to switch browser tabs. If it does, click the sheet tabs here and use the shortcut in real Excel.',
      ],
      success: 'Each tab is a separate worksheet, and they all belong to the same workbook.',
      check: ({ log }) => {
        const seen = new Set(log.filter((e) => e.type === 'sheet').map((e) => (e as { sheet: string }).sheet));
        const missing = ['Data', 'Output'].filter((s) => !seen.has(s));
        return missing.length
          ? { pass: false, msg: `You still need to visit: ${missing.join(' and ')}.` }
          : { pass: true };
      },
    },
    {
      id: 'range',
      title: 'Select a range',
      sheet: 'Data',
      steps: [
        'On the **Data** sheet, select the range `D2:E5`: click **D2**, then drag to **E5** (or hold [[Shift]] and click E5).',
        'Look at the status bar. **Count** should be 8.',
      ],
      hints: ['A range is written first cell : last cell. D2:E5 covers columns D–E and rows 2–5.'],
      success: 'D2:E5 is 2 columns × 4 rows = 8 cells. The status bar counted them for you.',
      check: (ctx) => {
        const v = ctx.sheet('Data');
        if (ctx.activeSheet !== 'Data') return { pass: false, msg: 'Open the Data sheet first.' };
        return sameRange(v.sel, parseRange('D2:E5')!)
          ? { pass: true }
          : { pass: false, msg: `You have ${v.selAddr} selected. Select D2:E5.` };
      },
    },
    {
      id: 'jump',
      title: 'Jump to the end of the data',
      sheet: 'Data',
      steps: ['Click **A1** on the Data sheet.', 'Press [[Ctrl + Down]]. You should land on row 51.'],
      hints: [
        'Hold Ctrl, then tap the Down Arrow key once.',
        'Already past it? Press Ctrl + Home to go back to A1 and try again.',
      ],
      success: 'One keystroke instead of scrolling. It stops at the last filled cell before a blank.',
      check: ({ log, sheet }) => {
        const hit = log.some(
          (e) => e.type === 'nav' && e.sheet === 'Data' && e.combo === 'Ctrl+ArrowDown' && e.to.r === 50 && e.to.c === 0,
        );
        if (hit) return { pass: true };
        if (sheet('Data').active === 'A51')
          return { pass: false, msg: 'You are on A51. Now get there with Ctrl + Down: press Ctrl + Home, then Ctrl + Down.' };
        return { pass: false, msg: 'Click A1 on the Data sheet, then press Ctrl + Down Arrow.' };
      },
    },
    {
      id: 'select-all',
      title: 'Select all the data with the keyboard',
      sheet: 'Data',
      steps: [
        'Go back to **A1** ([[Ctrl + Home]]).',
        'Press [[Ctrl + Shift + Right]], then [[Ctrl + Shift + Down]].',
        'Check the status bar: **Count: 255**.',
      ],
      hints: [
        'Hold Ctrl and Shift together while you press the arrows. Shift selects as you jump.',
        'You need A1:E51 selected: 51 rows × 5 columns.',
      ],
      success: 'Count: 255 confirms you have the whole table: 51 rows × 5 columns, header included.',
      check: ({ sheet, log }) => {
        const v = sheet('Data');
        const right = sameRange(v.sel, parseRange('A1:E51')!);
        const keys = usedKeys(log, 'Data', ['Ctrl+Shift+ArrowDown', 'Ctrl+Shift+ArrowRight']);
        if (right && keys) return { pass: true };
        if (right) return { pass: false, msg: 'Right range! Now do it with Ctrl + Shift + arrows instead of the mouse.' };
        return { pass: false, msg: `You have ${v.selAddr} selected. Start at A1, then Ctrl + Shift + Right and Ctrl + Shift + Down.` };
      },
    },
    {
      id: 'namebox',
      title: 'Jump with the Name Box',
      sheet: 'Data',
      steps: [
        'Click the **Name Box** (left of the formula bar, showing the cell address).',
        'Type `G1` and press [[Enter]].',
      ],
      hints: ['You can also press Ctrl + G (or F5) to go to the Name Box here.'],
      success: 'The Name Box works for any address, even D500 or a range like D2:E5.',
      check: ({ log }) =>
        log.some((e) => e.type === 'namebox' && e.sheet === 'Data' && e.target === 'G1')
          ? { pass: true }
          : { pass: false, msg: 'Type G1 into the Name Box on the Data sheet and press Enter.' },
    },
    {
      id: 'status-sum',
      title: 'Read the status bar',
      sheet: 'Data',
      steps: [
        'Select all the Qty values: click **D2**, then press [[Ctrl + Shift + Down]].',
        'Read **Sum** in the status bar.',
        'Click the yellow cell **H3** and type that number, then press [[Enter]].',
      ],
      hints: ['D2:D51 holds 50 quantities. The Sum is at the bottom right of the grid.'],
      success: 'The status bar gives quick totals without writing a formula. Module 4 does the same with =SUM().',
      check: ({ sheet }) => {
        const v = sheet('Data').value('H3');
        if (v === null) return { pass: false, msg: 'H3 is still empty. Type the Sum you see in the status bar.' };
        return v === qtyTotal()
          ? { pass: true }
          : { pass: false, msg: `H3 shows ${String(v)}, which isn't the Sum of D2:D51. Select D2:D51 and read Sum again.` };
      },
    },
  ],
  build() {
    const start = sheetFrom(
      'Start Here',
      [
        [styled('Excel Basics — Practice Workbook', { bold: true, fill: 'title' })],
        [],
        [styled('How this works', { bold: true })],
        ['1. Pick a task in the panel on the right. It opens the sheet you need.'],
        ['2. Work in the grid as you would in Excel: click, type, use the keyboard.'],
        ['3. Tasks tick themselves off when you get them right. Press Check for feedback.'],
        [],
        [styled('Sheets in this workbook', { bold: true })],
        ['Data — 50 rows of daily production output by line'],
        ['Output — where the summary goes in later modules'],
      ],
      { colW: { 0: 520 } },
    );
    let data = sheetFrom('Data', [
      [hdr('Date'), hdr('Line'), hdr('Style'), hdr('Qty'), hdr('Target')],
      ...productionRows(),
    ], { colW: { 0: 96, 2: 104, 6: 230, 7: 110 } });
    data = place(data, {
      G1: styled('★ Task list', { bold: true, fill: 'note' }),
      G2: styled('Found it: you jumped here.', { fill: 'note', color: 'muted' }),
      G3: styled('Total Qty (from the status bar):', { bold: true }),
      H3: input(),
    });
    const output = sheetFrom('Output', [
      [styled('Output summary', { bold: true, fill: 'title' })],
      [],
      [hdr('Line'), hdr('Total Qty'), hdr('Efficiency')],
      ['L01'],
      ['L02'],
      ['L03'],
      ['L04'],
      ['L05'],
      [],
      [styled('You will fill this in with formulas in Module 4.', { italic: true, color: 'muted' })],
    ]);
    return { sheets: [start, data, output], active: 0 };
  },
};

export default module1;
