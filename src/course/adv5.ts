import { ROWS } from './advData';
import { cmds, hdr, input, quizCheck, sheetFrom, styled, type CourseModule, type QuizQuestion } from './types';
import type { GridEvent } from '../grid/events';

const REPORT = 'Report';
const INPUTS = 'Inputs';
const README = 'Read Me';

/** The report table: header in row 4, one row per line (12 Nov) in rows 5–9. */
const DAY12 = ROWS.filter((r) => r.day === 12);
const QTY_COL = 2;

const CHOOSE: QuizQuestion[] = [
  {
    q: 'You work in Excel for the web and want to automate a routine. Which tool?',
    options: ['A VBA macro', 'An Office Script (Automate tab)', 'A PivotTable'],
    answer: 1,
    why: 'VBA macros do not run in the browser. Office Scripts are TypeScript, stored in OneDrive, and run in Excel for the web.',
  },
  {
    q: 'The report should be sorted and stamped every morning at 7:00, without anyone opening it. How?',
    options: ['A Power Automate flow that runs the Office Script on a schedule', 'Leave the file open overnight', 'Ask someone to press Run each morning'],
    answer: 0,
    why: 'Power Automate (Automate › Automate Work) can run a script on a schedule or when a file arrives.',
  },
  {
    q: 'Two people filter the same shared workbook at the same time. How do they avoid changing each other’s view?',
    options: ['Each makes a copy of the file', '**View › Sheet View › New**: each gets a private view with its own sorting and filtering', 'Take turns'],
    answer: 1,
    why: 'A Sheet View changes only what you see; the data and other people’s views stay as they are.',
  },
  {
    q: 'Which of these still needs Excel desktop?',
    options: ['XLOOKUP and FILTER', 'Slicers on PivotTables', 'Goal Seek and Scenario Manager (What-If Analysis)'],
    answer: 2,
    why: 'What-If tools such as Goal Seek are desktop features. Open the file in the desktop app (Editing › Open in Desktop App) when you need them.',
  },
];

/** Index of the last event matching, or -1. */
const lastIdx = (log: GridEvent[], ok: (e: GridEvent) => boolean) => {
  for (let i = log.length - 1; i >= 0; i--) if (ok(log[i])) return i;
  return -1;
};

const adv5: CourseModule = {
  id: 'a5',
  num: 5,
  course: 'advanced',
  title: 'Automation and collaboration',
  tagline: 'Record an Office Script, run it on new data, protect inputs and document the workbook',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Office Scripts',
      body: [
        'An **Office Script** records what you do (sort, format, type) and plays it back on today’s data. It is the web version of a macro.',
        '**Automate › Record Actions**, do the routine once, then **Stop**. The script is saved and its code is shown: TypeScript you can read and edit.',
        '**Automate › All Scripts** lists them; click **Run** to play one back.',
      ],
      tip: 'Record on a copy first, and keep the routine short: one script, one job.',
    },
    {
      title: 'Scripts, VBA and Power Automate',
      table: {
        head: ['Tool', 'Runs in', 'Use it for'],
        rows: [
          ['VBA macro', 'Excel desktop only', 'Old workbooks (.xlsm); not in the browser'],
          ['Office Script', 'Excel for the web (and desktop)', 'Repeating a routine on new data'],
          ['Power Automate', 'The cloud', 'Running a script on a schedule or when a file arrives'],
        ],
      },
    },
    {
      title: 'Working together',
      body: [
        '**Protect** the sheet so formulas can’t be broken: unlock the input cells first ([[Ctrl + 1]] › Protection), then **Review › Protect Sheet**.',
        '**Sheet View** (View tab) lets each person sort and filter a shared file without disturbing others.',
        '**Comments** and **@mentions** ask a question right on the cell. **Version History** brings back an older copy.',
        'A **Read Me** sheet says what the workbook is for, who owns it, when it was updated and where the data comes from.',
      ],
    },
  ],
  tasks: [
    {
      id: 'record',
      title: 'Record a script: sort and stamp the report',
      sheet: REPORT,
      steps: [
        'On the **Report** sheet: **Automate › Record Actions**.',
        'Click a cell in the Qty column › **Data › Sort Largest to Smallest**.',
        'Click **B1** and type `=TODAY()`, press [[Enter]].',
        '**Automate › Stop**. Read the code that appears.',
      ],
      hints: ['Only the steps done while recording are saved.', 'If you made a mistake, record again: the newest script counts.'],
      success: 'Your routine is now one click away.',
      check: ({ wb }) => {
        const s = (wb.scripts ?? []).filter((x) => x.steps.some((st) => st.sheet === REPORT)).at(-1);
        if (!s) return { pass: false, msg: 'Record a script on the Report sheet (Automate › Record Actions).' };
        if (!s.steps.some((st) => st.kind === 'sort' && st.col === QTY_COL && st.desc)) return { pass: false, msg: 'The script should sort by Qty, largest first. Record again.' };
        if (!s.steps.some((st) => st.kind === 'value' && st.r === 0 && st.c === 1)) return { pass: false, msg: 'The script should also type in B1. Record again.' };
        return { pass: true };
      },
    },
    {
      id: 'run',
      title: 'New data, then run the script',
      sheet: REPORT,
      steps: [
        'Change one quantity in **C5:C9**, as if a late figure came in (e.g. make the smallest the biggest).',
        '**Automate › All Scripts** › your script › **Run**.',
      ],
      hints: ['The table is sorted again with the new number in its place.'],
      success: 'Recorded once, run as often as you like.',
      check: ({ wb, log, sheet }) => {
        const saved = lastIdx(log, (e) => e.type === 'cmd' && e.sheet === REPORT && e.name === 'scriptSaved');
        const edit = lastIdx(log, (e) => e.type === 'edit' && e.sheet === REPORT && e.via === 'type' && e.range.c1 <= QTY_COL && e.range.c2 >= QTY_COL && e.range.r1 >= 4);
        const ran = cmds(log, REPORT, 'runScript').length ? lastIdx(log, (e) => e.type === 'cmd' && e.sheet === REPORT && e.name === 'runScript') : -1;
        if (!(wb.scripts ?? []).length || saved < 0) return { pass: false, msg: 'Record the script first.' };
        if (edit < saved) return { pass: false, msg: 'Change a quantity in C5:C9 after recording.' };
        if (ran < edit) return { pass: false, msg: 'Now run the script (Automate › All Scripts › Run).' };
        const v = sheet(REPORT);
        for (let r = 5; r < 9; r++) {
          const a = Number(v.value(`C${r}`));
          const b = Number(v.value(`C${r + 1}`));
          if (a < b) return { pass: false, msg: 'The report should be sorted by Qty, largest first. Run the script again.' };
        }
        return { pass: true };
      },
    },
    {
      id: 'protect',
      title: 'Protect the Inputs sheet, inputs still editable',
      sheet: INPUTS,
      steps: ['Select **B2:B4** › [[Ctrl + 1]] › Protection › untick **Locked** › OK.', '**Review › Protect Sheet**.'],
      hints: ['B6 holds a formula and should stay locked.'],
      success: 'People can change the inputs but not the formulas.',
      check: ({ sheet }) => {
        const v = sheet(INPUTS);
        for (let r = 2; r <= 4; r++) if (v.cell(`B${r}`)?.locked !== false) return { pass: false, msg: `B${r} is still locked. Unlock B2:B4 first.` };
        if (v.cell('B6')?.locked === false) return { pass: false, msg: 'B6 holds a formula and should stay locked.' };
        return v.raw.protected ? { pass: true } : { pass: false, msg: 'Now protect the sheet: Review › Protect Sheet.' };
      },
    },
    {
      id: 'readme',
      title: 'Fill in the Read Me sheet',
      sheet: README,
      steps: ['On **Read Me**, fill **B2:B5**: what the workbook is for, who owns it, when it was last updated, and where the data comes from.'],
      hints: ['A sentence each is enough. The next person to open the file will thank you.'],
      success: 'The workbook explains itself.',
      check: ({ sheet }) => {
        const v = sheet(README);
        for (let r = 2; r <= 5; r++) if (!String(v.value(`B${r}`) ?? '').trim()) return { pass: false, msg: `B${r} is still empty.` };
        return { pass: true };
      },
    },
    {
      id: 'choose',
      title: 'Quiz: the right tool',
      sheet: REPORT,
      steps: ['Answer the four questions below.'],
      hints: ['Think about where each tool runs.'],
      success: 'You know which tool fits which job.',
      quiz: CHOOSE,
      check: ({ answers }) => quizCheck('choose', CHOOSE, answers),
    },
  ],
  build() {
    const report = sheetFrom(
      REPORT,
      [
        [styled('Last run', { bold: true }), { fmt: 'date' }],
        [styled('Output on 12 Nov 2026', { italic: true, color: 'muted' })],
        [],
        [hdr('Line'), hdr('Style'), hdr('Qty'), hdr('Target')],
        ...DAY12.map((r) => [r.line, r.style, r.qty, r.target]),
      ],
      { colW: { 1: 100 } },
    );
    const inputs = sheetFrom(
      INPUTS,
      [
        [hdr('Input'), hdr('Value')],
        ['Target efficiency', styled(0.95, { fill: 'input' }, { fmt: 'percent' })],
        ['Minutes', input(480)],
        ['Operators', input(18)],
        [],
        ['Available minutes', '=B3*B4'],
      ],
      { colW: { 0: 140 } },
    );
    const readme = sheetFrom(
      README,
      [[hdr('About this workbook'), hdr('')], ['Purpose', input()], ['Owner', input()], ['Last updated', input()], ['Data source', input()]],
      { colW: { 0: 130, 1: 320 } },
    );
    return { sheets: [report, inputs, readme], active: 0 };
  },
};

export default adv5;
