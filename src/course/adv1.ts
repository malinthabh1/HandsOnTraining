import { isError } from '../engine/types';
import { GRAND_TOTAL, dataSheet, outputTable, tableAtA1, wrongValue } from './advData';
import { cmds, hdr, input, place, quizCheck, sheetFrom, styled, type CourseModule, type QuizQuestion, type SheetView } from './types';

const DATA = 'Data';
const LISTS = 'Lists';

const LINE_STYLES: [string, string][] = [
  ['L01', 'ST-104'],
  ['L01', 'ST-415'],
  ['L02', 'ST-221'],
  ['L03', 'ST-104'],
  ['L03', 'ST-330'],
];
const stylesOf = (line: string) => LINE_STYLES.filter(([l]) => l === line).map(([, s]) => s);

const NAMES: [string, string, number][] = [
  ['TargetEff', 'K2', 0.85],
  ['Minutes', 'K3', 480],
  ['Operators', 'K4', 18],
];

/** What a name gives when used in a formula on the Data sheet (undefined if it doesn't exist). */
function nameValue(v: SheetView, name: string) {
  const got = v.calc.evalFormula(name);
  return isError(got) && got.error === '#NAME?' ? undefined : got;
}

const HYGIENE: QuizQuestion[] = [
  {
    q: 'The Line column holds “L01”, “Line 1”, “L-1” and “l01”. What is the lasting fix?',
    options: ['Leave it: PivotTables group them anyway', 'Use one spelling everywhere and make the column a drop-down list', 'Colour the odd ones red'],
    answer: 1,
    why: 'A PivotTable sees four different lines. One spelling, enforced with a drop-down, keeps it clean as people type.',
  },
  {
    q: 'Quantities came in from another system as text (left-aligned, SUM gives 0). What do you do?',
    options: ['Convert them to numbers before any formula uses them', 'Type the totals by hand', 'Format the cells as Number and carry on'],
    answer: 0,
    why: 'Changing the format does not change text into a number. Convert first (the green triangle › Convert to Number, or VALUE).',
  },
  {
    q: 'Why keep the raw data as one flat table with one header row and no blank rows or merged cells?',
    options: ['It prints better', 'Tables, PivotTables, FILTER and slicers all expect it, so everything built on it keeps working', 'Excel refuses to open it otherwise'],
    answer: 1,
    why: 'Every advanced tool in this course reads a flat table. Merged cells and subtotal rows inside the data break sorting, filtering and PivotTables.',
  },
];

const adv1: CourseModule = {
  id: 'a1',
  num: 1,
  course: 'advanced',
  title: 'Data foundations',
  tagline: 'Structured tables, named inputs and drop-downs that depend on each other',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Why foundations come first',
      body: [
        'Every dashboard, PivotTable and formula in this course reads the same raw data: **tblOutput**, the output of five lines for 1–12 November 2026.',
        'If the raw data is clean and structured, everything built on it keeps working when new rows arrive. If it is not, every report needs fixing by hand.',
        'Three habits: keep the data in a **named table**, put the numbers you change in **named input cells**, and stop typos at the source with **drop-down lists**.',
      ],
    },
    {
      title: 'Structured references',
      body: [
        'A table has a name. Give it a meaningful one in **Table Design › Table Name**: `tblOutput` instead of Table1.',
        'Formulas then refer to columns by name, and they grow with the table:',
      ],
      table: {
        head: ['You write', 'It means'],
        rows: [
          ['`tblOutput[Qty]`', 'The whole Qty column (data only, not the header or total)'],
          ['`[@Qty]`', 'The Qty on this row (inside the table)'],
          ['`tblOutput[#Totals]`', 'The Total Row'],
        ],
      },
      tip: '`=SUM(tblOutput[Qty])` never needs changing when new days are added.',
    },
    {
      title: 'Named inputs',
      body: [
        'A value used in many formulas (a target efficiency, the minutes in a shift) belongs in one labelled cell with a name.',
        '**Name Box:** select the cell, type a name such as `TargetEff` in the Name Box (left of the formula bar) and press [[Enter]].',
        '**Create from Selection:** select the labels and the values together, then **Formulas › Create from Selection › Left column**. One click names them all.',
        '**Name Manager** (Formulas tab) lists every name, where it points, and lets you edit or delete them.',
      ],
      tip: '`=Operators*Minutes` explains itself; `=$K$4*$K$3` does not.',
    },
    {
      title: 'Dependent drop-downs',
      body: [
        'A drop-down list (Data › Data Validation › List) stops spelling mistakes. A **dependent** drop-down shows only the choices that fit an earlier one: pick L03, and only the styles made on L03 appear.',
        'Build it in two steps: a FILTER formula lists the matching styles, then the second drop-down uses that spill as its source with `#`:',
        '`=FILTER(tblLineStyles[Style],tblLineStyles[Line]=E2)` in G2, and the validation source `=$G$2#`.',
        'The `#` means “the whole spill, however long it is today”.',
      ],
    },
  ],
  tasks: [
    {
      id: 'tbl',
      title: 'Name the table tblOutput and add a Total Row',
      sheet: DATA,
      steps: [
        'Click any cell in the data on the **Data** sheet.',
        '**Table Design › Table Name**: type `tblOutput` and press [[Enter]].',
        'Tick **Total Row** in Table Design.',
      ],
      hints: ['Table names have no spaces. The tbl prefix tells everyone it is a table.', 'The Total Row appears under the last day; it shows the sum of Target.'],
      success: 'Formulas can now say tblOutput[Qty] instead of D2:D61.',
      check: ({ sheet }) => {
        const t = tableAtA1(sheet(DATA));
        if (!t) return { pass: false, msg: 'The data on the Data sheet should be a table.' };
        if (t.name.toLowerCase() !== 'tbloutput') return { pass: false, msg: `The table is still called ${t.name}. Rename it to tblOutput in Table Design.` };
        return t.totalRow ? { pass: true } : { pass: false, msg: 'Now tick Total Row in Table Design.' };
      },
    },
    {
      id: 'names',
      title: 'Name the three input cells',
      sheet: DATA,
      steps: [
        'Click **K2**, type `TargetEff` in the **Name Box** and press [[Enter]].',
        'Select **J3:K4** (labels and values) › **Formulas › Create from Selection** › Left column › OK.',
        'Open **Formulas › Name Manager** to see all three.',
      ],
      hints: ['Click the Name Box first: it shows K2 until you type over it.', 'Create from Selection uses the labels in J3:J4 as the names.'],
      success: 'TargetEff, Minutes and Operators can now be used in any formula.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        for (const [n, a, want] of NAMES) {
          const got = nameValue(v, n);
          if (got === undefined) return { pass: false, msg: `There is no name ${n} yet.` };
          if (got !== want) return { pass: false, msg: `${n} should point to ${a}.` };
        }
        return { pass: true };
      },
    },
    {
      id: 'use-names',
      title: 'Use the names in formulas',
      sheet: DATA,
      steps: [
        'In **K6** type `=Operators*Minutes` (the minutes available in one shift).',
        'In **K7** type `=SUM(tblOutput[Qty])`.',
      ],
      hints: ['While typing a name, Excel suggests it: press Tab to accept.', 'K6 should show 8,640 and K7 57,650.'],
      success: 'Formulas anyone can read, and that keep working as the data grows.',
      check: ({ sheet }) => {
        const v = sheet(DATA);
        const f6 = v.formula('K6');
        if (!f6.includes('OPERATORS') || !f6.includes('MINUTES')) return { pass: false, msg: 'K6 should use the names: =Operators*Minutes.' };
        const bad6 = wrongValue(v, 'K6', 8640);
        if (bad6) return { pass: false, msg: bad6 };
        if (!v.formula('K7').includes('TBLOUTPUT[QTY]')) return { pass: false, msg: 'K7 should use the structured reference tblOutput[Qty].' };
        const bad7 = wrongValue(v, 'K7', GRAND_TOTAL);
        return bad7 ? { pass: false, msg: bad7 } : { pass: true };
      },
    },
    {
      id: 'filter-styles',
      title: 'List the styles of the chosen line with FILTER',
      sheet: LISTS,
      steps: [
        'On the **Lists** sheet, **E2** already has a Line drop-down.',
        'In **G2** type `=FILTER(tblLineStyles[Style],tblLineStyles[Line]=E2)` and press [[Enter]].',
        'The answer spills down: one cell per style. Change E2 and watch it update.',
      ],
      hints: ['Only G2 holds the formula; the cells below are its spill (the blue border).', 'For L01 you should see ST-104 and ST-415.'],
      success: 'One formula, as many answers as there are styles.',
      check: ({ sheet }) => {
        const v = sheet(LISTS);
        if (!v.formula('G2').includes('FILTER')) return { pass: false, msg: 'Type the FILTER formula in G2.' };
        const want = stylesOf(String(v.value('E2') ?? ''));
        const got = want.map((_, i) => v.value(`G${i + 2}`));
        if (want.some((w, i) => got[i] !== w)) return { pass: false, msg: `G2 should list the styles of ${String(v.value('E2'))}: ${want.join(', ')}.` };
        return { pass: true };
      },
    },
    {
      id: 'dependent',
      title: 'Make the Style drop-down depend on the Line',
      sheet: LISTS,
      steps: [
        'Select **F2** › **Data › Data Validation** › List.',
        'Source: `=$G$2#` › OK.',
        'Pick **L03** in E2, then open the F2 drop-down and pick one of its styles.',
      ],
      hints: ['The # makes the list as long as the spill, so new styles appear by themselves.', 'L03 makes ST-104 and ST-330.'],
      success: 'Nobody can pick a style that the line does not make.',
      check: ({ sheet, log }) => {
        const v = sheet(LISTS);
        const dv = (v.raw.validations ?? []).find((d) => d.range.r1 <= 1 && d.range.r2 >= 1 && d.range.c1 <= 5 && d.range.c2 >= 5);
        if (!dv) return { pass: false, msg: 'Add a drop-down list to F2 (Data › Data Validation).' };
        if ((dv.source ?? '').replace(/[\s$]/g, '').toUpperCase() !== 'G2#') return { pass: false, msg: 'Use =$G$2# as the source of the F2 list.' };
        if (v.value('E2') !== 'L03') return { pass: false, msg: 'Pick L03 in E2.' };
        const f2 = String(v.value('F2') ?? '');
        if (!stylesOf('L03').includes(f2)) return { pass: false, msg: 'Now pick a style for L03 in F2.' };
        return cmds(log, LISTS, 'pick').some((e) => (e.detail ?? '').startsWith('F2:')) ? { pass: true } : { pass: false, msg: 'Pick the style from the F2 drop-down arrow.' };
      },
    },
    {
      id: 'hygiene',
      title: 'Quiz: data hygiene',
      sheet: DATA,
      steps: ['Answer the three questions below.'],
      hints: ['Think about what a PivotTable or SUM would make of the data.'],
      success: 'Clean data in, trustworthy reports out.',
      quiz: HYGIENE,
      check: ({ answers }) => quizCheck('hygiene', HYGIENE, answers),
    },
  ],
  build() {
    const data = place(dataSheet({ tables: [outputTable('Table1')], colW: { 0: 90, 9: 120 } }), {
      J1: hdr('Inputs'),
      K1: hdr('Value'),
      J2: 'Target efficiency',
      K2: styled(0.85, { fill: 'input' }, { fmt: 'percent' }),
      J3: 'Minutes',
      K3: input(480),
      J4: 'Operators',
      K4: input(18),
      J6: 'Minutes per shift',
      J7: 'Total output',
    });
    const lists = sheetFrom(
      LISTS,
      [
        [hdr('Line'), hdr('Style'), null, null, hdr('Line'), hdr('Style'), styled('Styles of this line', { italic: true, color: 'muted' })],
        ...LINE_STYLES.map(([l, s], i) => (i === 0 ? [l, s, null, null, input('L01'), input()] : [l, s])),
      ],
      {
        tables: [{ name: 'tblLineStyles', range: { r1: 0, c1: 0, r2: LINE_STYLES.length, c2: 1 }, totalRow: false, banded: true }],
        validations: [{ range: { r1: 1, c1: 4, r2: 1, c2: 4 }, list: ['L01', 'L02', 'L03'] }],
        colW: { 6: 130 },
      },
    );
    return { sheets: [data, lists], active: 0 };
  },
};

export default adv1;
