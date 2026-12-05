import { dateSerial } from '../engine/format';
import type { GridEvent } from '../grid/events';
import { hdr, input, quizCheck, sheetFrom, styled, type CourseModule, type QuizQuestion } from './types';

const REPORT = 'A Report';
const TEMPLATE = 'B Template';

const LINES = ['L01', 'L02', 'L03', 'L04', 'L05'];
const STYLE: Record<string, [string, string]> = {
  L01: ['ST-104', 'Buyer A'],
  L02: ['ST-221', 'Buyer B'],
  L03: ['ST-104', 'Buyer A'],
  L04: ['ST-330', 'Buyer C'],
  L05: ['ST-221', 'Buyer B'],
};
const TARGET: Record<string, number> = { L01: 1200, L02: 1100, L03: 1200, L04: 1200, L05: 1100 };

/** 12 days × 5 lines; the busiest row is L03 on 9 Nov. */
const REPORT_ROWS = Array.from({ length: 60 }, (_, i) => {
  const day = 2 + Math.floor(i / 5);
  const line = LINES[i % 5];
  let qty = TARGET[line] - 140 + ((i * 37) % 23) * 10;
  if (day === 9 && line === 'L03') qty = 1420;
  return { day, line, qty, defects: (i * 7) % 9 };
});
const MAX_ROW = REPORT_ROWS.findIndex((r) => r.qty === 1420) + 2;

export const shareEvents = (log: GridEvent[]) =>
  log.filter((e): e is Extract<GridEvent, { type: 'cmd' }> => e.type === 'cmd' && e.name === 'share').map((e) => (e.detail ?? '').split('|'));

const HABITS: QuizQuestion[] = [
  {
    q: 'A target rate of 7.5% is used in many formulas. Where should it go?',
    options: ['Typed into each formula, e.g. `=D2*1.075`', 'In one labelled cell, referenced with $ (e.g. `=D2*(1+$B$1)`)', 'In a comment, so people know it'],
    answer: 1,
    why: 'When the rate changes you edit one labelled cell and every formula follows. Numbers hidden in formulas get missed.',
  },
  {
    q: 'Your list has an empty row in the middle. What happens when you sort or filter?',
    options: ['Nothing, Excel ignores it', 'Excel may treat it as two separate lists and leave half the data out', 'Excel deletes the empty row'],
    answer: 1,
    why: 'Excel finds “the data” by looking for the edges. A blank row is an edge, so sorts, filters and PivotTables can miss everything below it.',
  },
  {
    q: 'What’s the best way to mark which orders are late?',
    options: ['Colour the late rows red', 'A Status column with “Late” / “On time” (colour can be added on top)', 'Bold the late rows'],
    answer: 1,
    why: 'Colour alone can’t be filtered easily, counted with COUNTIFS or read by everyone. A Status column can; conditional formatting can colour it.',
  },
  {
    q: 'Where do raw data, calculations and the finished report belong?',
    options: ['All on one sheet so everything is together', 'On separate sheets', 'In separate workbooks emailed to each other'],
    answer: 1,
    why: 'Separate sheets keep the raw list clean for sorting and PivotTables, and the report easy to print and share.',
  },
];

const module6: CourseModule = {
  id: 'm6',
  num: 6,
  title: 'Print, share & good habits',
  tagline: 'Printing, collaboration, protection and best practice',
  minutes: 10,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Printing that works first time',
      body: [
        '**Orientation:** Page Layout › Orientation › Landscape for wide data.',
        '**Fit to one page wide:** Page Layout › Width: 1 page, so no columns spill onto extra pages.',
        '**Print Titles:** Page Layout › Print Titles › Rows to repeat at top: `$1:$1` puts the header on every page.',
        '**Print Area:** select a range › Page Layout › Print Area › Set, to print only what’s needed.',
        '**Preview first:** [[Ctrl + P]] shows exactly what will print. Export to PDF from the same place.',
      ],
    },
    {
      title: 'Share, collaborate and protect',
      body: [
        '**Share a link:** Share › Specific people › **Can view** or **Can edit**. No more attachments.',
        '**Comments & @mentions:** right-click › New Comment ([[Shift + F2]]). Typing @name emails that person a link to the cell.',
        '**Version history:** File › Info › Version History restores an earlier copy.',
        '**Protect a sheet:** unlock the input cells first ([[Ctrl + 1]] › Protection › untick Locked), then Review › Protect Sheet. Only unlocked cells can be changed.',
      ],
    },
    {
      title: 'Good spreadsheet habits',
      table: {
        head: ['Do', 'Avoid'],
        rows: [
          ['One header row with clear, unique names', 'Blank rows or columns inside data'],
          ['One kind of data per column', 'Merged cells in data ranges'],
          ['Separate sheets for data, calculations, report', 'Numbers typed into formulas (=D2*1.075)'],
          ['Rates and targets in labelled cells', 'Several tables on one sheet'],
          ['Tables (Ctrl + T) for every list', 'Colour as the only way to mark status'],
        ],
      },
    },
    {
      title: 'Shortcuts worth learning',
      keys: [
        ['Ctrl + Arrow', 'Jump to edge of data'],
        ['Ctrl + Shift + Arrow', 'Select to edge'],
        ['Ctrl + D', 'Fill down'],
        ['Ctrl + ;', 'Insert today’s date'],
        ['Ctrl + 1', 'Format Cells'],
        ['Alt + =', 'AutoSum'],
        ['Ctrl + T', 'Format as Table'],
        ['F4', 'Toggle $ references'],
        ['Ctrl + Shift + L', 'Filters on / off'],
        ['Ctrl + P', 'Print preview'],
      ],
      tip: 'Pick three shortcuts and use them for a week. Ctrl + Arrow, Ctrl + T and F4 give the biggest return.',
    },
  ],
  tasks: [
    {
      id: 'print',
      title: 'Set up the report for printing',
      sheet: REPORT,
      steps: [
        'Press [[Ctrl + P]] first: the report spills onto extra pages and later pages have no headers. Close the preview.',
        '**Page Layout › Orientation › Landscape**.',
        '**Page Layout › Width › 1 page**.',
        '**Page Layout › Print Titles**: Rows to repeat at top `$1:$1`. OK.',
        'Press [[Ctrl + P]] again and page through: every page has the header row.',
      ],
      hints: ['The check looks for a Print Preview after all three settings are made.', 'Use the arrows under the page (or Page Down) to move between pages.'],
      success: 'Landscape, one page wide, headers on every page: it prints right first time.',
      check: ({ sheet, log }) => {
        const p = sheet(REPORT).raw.page ?? {};
        if (!p.landscape) return { pass: false, msg: 'Set the orientation to Landscape.' };
        if (!p.fitWidth) return { pass: false, msg: 'Set Width to 1 page (Page Layout › Scale to Fit).' };
        if ((p.titleRows ?? 0) < 1) return { pass: false, msg: 'Set Print Titles: rows to repeat at top $1:$1.' };
        const seen = log.some((e) => {
          if (e.type !== 'cmd' || e.sheet !== REPORT || e.name !== 'preview') return false;
          const d = JSON.parse(e.detail ?? '{}');
          return d.landscape && d.fitWidth && d.titleRows >= 1;
        });
        return seen ? { pass: true } : { pass: false, msg: 'All set. Now check it in Print Preview (Ctrl + P).' };
      },
    },
    {
      id: 'share',
      title: 'Share a view-only link',
      sheet: REPORT,
      steps: [
        'Click **Share** (top right of the ribbon).',
        'Under **Specific people**, type a partner’s name or email, set **Can view**, and click **Send**.',
        'Practice only: nothing is actually sent.',
      ],
      hints: ['Can view means they can read and comment but not change anything.'],
      success: 'A link to one shared file beats emailing copies: everyone sees the latest version.',
      check: ({ log }) => {
        const ev = shareEvents(log);
        if (!ev.length) return { pass: false, msg: 'Open Share and send to someone.' };
        const ok = ev.some(([perm, how, to]) => perm === 'view' && how === 'people' && !!to);
        return ok ? { pass: true } : { pass: false, msg: 'Share with Specific people and set the permission to Can view.' };
      },
    },
    {
      id: 'comment',
      title: 'Comment with an @mention',
      sheet: REPORT,
      steps: [
        'Find the highest Qty in the report (tip: click column F and look, or sort a copy).',
        'Right-click that Qty cell › **New Comment** (or [[Shift + F2]]).',
        'Type something like `@Ama great output on L03 – what changed?` and click **Post**.',
      ],
      hints: ['The highest output is 1,420.', 'Comments sit on a cell; a purple corner marks them.'],
      success: 'The @mention would email your colleague a link straight to that cell.',
      check: ({ sheet }) => {
        const cm = sheet(REPORT).raw.comments ?? {};
        const entries = Object.entries(cm);
        if (!entries.length) return { pass: false, msg: 'Add a comment first (right-click › New Comment).' };
        const onRow = entries.find(([k]) => Number(k.split(',')[0]) + 1 === MAX_ROW);
        if (!onRow) return { pass: false, msg: 'Put the comment on the row with the highest Qty (1,420).' };
        return /@\w/.test(onRow[1].text) ? { pass: true } : { pass: false, msg: 'Mention someone with @name in the comment.' };
      },
    },
    {
      id: 'protect',
      title: 'Unlock the inputs, protect the sheet',
      sheet: TEMPLATE,
      steps: [
        'Select the yellow input cells **B2:C6**.',
        'Press [[Ctrl + 1]] › **Protection** › untick **Locked** › OK. (Or Home › Format › Lock Cell.)',
        '**Review › Protect Sheet** › OK.',
        'Try typing in D2: Excel refuses. Type in B2: it works.',
      ],
      hints: ['Every cell is locked by default, but locking only applies once the sheet is protected.', 'Unlock first, then protect. To change things later: Review › Unprotect Sheet.'],
      success: 'People can fill in the yellow cells but can’t break the formulas.',
      check: ({ sheet }) => {
        const v = sheet(TEMPLATE);
        for (const col of ['B', 'C'])
          for (let r = 2; r <= 6; r++) if (v.cell(`${col}${r}`)?.locked !== false) return { pass: false, msg: `${col}${r} is still locked. Unlock B2:C6 first.` };
        for (let r = 2; r <= 6; r++) if (v.cell(`D${r}`)?.locked === false) return { pass: false, msg: `D${r} holds a formula and should stay locked.` };
        return v.raw.protected ? { pass: true } : { pass: false, msg: 'Now protect the sheet: Review › Protect Sheet.' };
      },
    },
    {
      id: 'habits',
      title: 'Quiz: good spreadsheet habits',
      sheet: REPORT,
      steps: ['Answer the four questions below. The Learn notes on good habits will help.'],
      hints: ['Think about what happens when someone else takes over the workbook.'],
      success: 'These habits make workbooks reliable and easy for someone else to take over.',
      quiz: HABITS,
      check: ({ answers }) => quizCheck('habits', HABITS, answers),
    },
  ],
  build() {
    const report = sheetFrom(
      REPORT,
      [
        ['Date', 'Line', 'Style', 'Buyer', 'Operators', 'Qty', 'Target', 'Eff %', 'Defects'].map(hdr),
        ...REPORT_ROWS.map((x, i) => [
          { v: dateSerial(2026, 11, x.day), fmt: 'date' as const },
          x.line,
          STYLE[x.line][0],
          STYLE[x.line][1],
          18 + (i % 4),
          styled(x.qty, {}, { fmt: 'number', dec: 0 }),
          styled(TARGET[x.line], {}, { fmt: 'number', dec: 0 }),
          styled(`=F${i + 2}/G${i + 2}`, {}, { fmt: 'percent', dec: 1 }),
          x.defects,
        ]),
      ],
      { colW: { 0: 90 }, rows: 80 },
    );
    const template = sheetFrom(
      TEMPLATE,
      [
        [hdr('Line'), hdr('Target'), hdr('Qty'), hdr('Eff %')],
        ...LINES.map((l, i) => [l, input(TARGET[l]), input(), styled(`=IF(C${i + 2}="","",C${i + 2}/B${i + 2})`, {}, { fmt: 'percent', dec: 1 })]),
      ],
    );
    return { sheets: [report, template], active: 0 };
  },
};

export default module6;
