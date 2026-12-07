import { dateSerial } from '../engine/format';
import { wrongValue } from './advData';
import { hdr, input, quizCheck, sheetFrom, styled, type CellSpec, type CourseModule, type QuizQuestion, type SheetView } from './types';

const F = 'Formulas';

/** The 8-row sample from the deck, A1:D9. */
const SAMPLE: CellSpec[][] = [
  [hdr('Date'), hdr('Line'), hdr('Shift'), hdr('Qty')],
  ['02-Nov', 'L01', 'A', 640],
  ['02-Nov', 'L01', 'B', 610],
  ['02-Nov', 'L02', 'A', 520],
  ['02-Nov', 'L02', 'B', 470],
  ['03-Nov', 'L01', 'A', 655],
  ['03-Nov', 'L01', 'B', 600],
  ['03-Nov', 'L02', 'A', 540],
  ['03-Nov', 'L02', 'B', 505],
];

const EFF = 6730 / 8640;

/** Check a list of [cell, expected] pairs; the first problem wins. */
function expectAll(v: SheetView, pairs: [string, string | number][], tol?: number): string | null {
  for (const [a, w] of pairs) {
    const bad = wrongValue(v, a, w, tol);
    if (bad) return bad;
  }
  return null;
}

const uses = (v: SheetView, a: string, ...fns: string[]) => fns.every((f) => v.formula(a).includes(f));

const ERRORS: QuizQuestion[] = [
  {
    q: 'A lookup may not find the line. Which formula hides only that case and still shows real mistakes?',
    options: ['`=IFERROR(XLOOKUP(B2,A:A,C:C),"Not found")`', '`=IFNA(XLOOKUP(B2,A:A,C:C),"Not found")`', '`=XLOOKUP(B2,A:A,C:C)` and colour errors white'],
    answer: 1,
    why: 'IFERROR also hides typos (#NAME?) and deleted columns (#REF!). IFNA catches only #N/A, the normal “not found”. XLOOKUP’s 4th argument does the same.',
  },
  {
    q: 'A FILTER formula shows #SPILL!. What is the usual cause?',
    options: ['The data has errors in it', 'Something is typed in the cells where the answer needs to spill', 'FILTER found nothing'],
    answer: 1,
    why: 'Clear the cells in the way (click the warning › Select Obstructing Cells). When FILTER finds nothing it shows #CALC!, unless you give it the 3rd argument.',
  },
  {
    q: 'You are checking someone else’s sheet. Which shortcut shows every formula instead of its result?',
    options: ['Ctrl + the key left of 1 (grave accent)', '[[Ctrl + Shift + F]]', '[[F9]]'],
    answer: 0,
    why: 'Ctrl + grave accent (the key left of 1) toggles formula view. Press it again to go back.',
  },
];

const adv2: CourseModule = {
  id: 'a2',
  num: 2,
  course: 'advanced',
  title: 'Advanced formulas',
  tagline: 'XLOOKUP patterns, INDEX/MATCH, dynamic arrays, LET, SUMPRODUCT and the new text functions',
  minutes: 45,
  available: true,
  version: 1,
  learn: [
    {
      title: 'XLOOKUP beyond the basics',
      body: [
        '**Several conditions:** multiply TRUE/FALSE arrays so only rows where every condition is true become 1, then look up 1: `=XLOOKUP(1,(B2:B9="L02")*(C2:C9="B"),D2:D9)` gives 470.',
        '**Last match:** the 6th argument, search mode, set to -1 searches from the bottom: `=XLOOKUP("L01",B2:B9,D2:D9,,0,-1)` gives the latest L01 entry, 600.',
        '**Two-way:** an inner XLOOKUP returns a whole column, the outer one picks the row from it.',
      ],
    },
    {
      title: 'INDEX and MATCH',
      body: [
        'Older files use INDEX/MATCH everywhere, and it works in every version of Excel, so you must be able to read it.',
        '`MATCH("Feb",B12:D12,0)` gives the position of Feb (2). `INDEX(range,row,column)` returns what is at that position.',
        'Together: `=INDEX(B13:D15,MATCH("L03",A13:A15,0),MATCH("Feb",B12:D12,0))` gives L03 in February, 25,400.',
      ],
    },
    {
      title: 'Dynamic arrays',
      body: [
        'One formula, many answers: the results **spill** into the cells below and to the right. You only edit the top-left cell.',
        'Refer to a whole spill with `#`: `=SUMIFS(D2:D9,B2:B9,N2#)` gives one total per line in N2#, and grows when a new line appears.',
        'If anything is in the way, the formula shows **#SPILL!**. Clear the cells and it spills again.',
      ],
      table: {
        head: ['Function', 'Example', 'Gives'],
        rows: [
          ['FILTER', '`=FILTER(A2:D9,B2:B9="L02")`', 'Only the L02 rows'],
          ['SORT', '`=SORT(FILTER(A2:D9,B2:B9="L02"),4,-1)`', 'Those rows, biggest Qty first'],
          ['UNIQUE', '`=UNIQUE(B2:B9)`', 'Each line once'],
          ['SEQUENCE', '`=SEQUENCE(12)`', 'The numbers 1 to 12'],
        ],
      },
    },
    {
      title: 'LET, LAMBDA and SUMPRODUCT',
      body: [
        '**LET** names the parts of a long formula, so each part is worked out once and the formula reads like a sentence: `=LET(earned,SUMPRODUCT(B19:B20,C19:C20),earned/(Operators*Minutes))`.',
        '**LAMBDA** turns a formula into your own function. Save it in Name Manager as `EFF` with `=LAMBDA(qty,target,IF(target=0,0,qty/target))`, then use `=EFF(D2,E2)`.',
        '**SUMPRODUCT** multiplies row by row and adds: standard minutes earned are `=SUMPRODUCT(B19:B20,C19:C20)`. It also counts with conditions: `=SUMPRODUCT((B2:B9="L01")*(D2:D9>600))`.',
      ],
    },
    {
      title: 'Text and dates',
      body: [
        '`TEXTSPLIT` splits one value into cells, `TEXTBEFORE` and `TEXTAFTER` pull out the part before or after a separator (-1 = the last one), `TEXTJOIN` combines a list.',
        '`WORKDAY.INTL(start,days,7)` adds working days with a Friday–Saturday weekend (code 7). `EOMONTH` gives month-end, `EDATE` moves by whole months.',
      ],
      tip: 'Use SWITCH instead of nested IFs when one value picks the answer: `=SWITCH(C2,"A","Morning","B","Evening","Unknown")`.',
    },
  ],
  tasks: [
    {
      id: 'xlookup',
      title: 'XLOOKUP with two conditions, then the last match',
      sheet: F,
      steps: [
        'In **G2**: `=XLOOKUP(1,(B2:B9="L02")*(C2:C9="B"),D2:D9)`',
        'In **G3**: `=XLOOKUP("L01",B2:B9,D2:D9,,0,-1)`',
      ],
      hints: ['The two commas in a row leave “if not found” empty.', 'Answers: 470 and 600.'],
      success: 'Two lookups that a plain VLOOKUP cannot do.',
      check: ({ sheet }) => {
        const v = sheet(F);
        if (!uses(v, 'G2', 'XLOOKUP') || !uses(v, 'G3', 'XLOOKUP')) return { pass: false, msg: 'Use XLOOKUP in G2 and G3.' };
        const bad = expectAll(v, [['G2', 470], ['G3', 600]]);
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'index-match',
      title: 'Two-way lookup with INDEX and MATCH',
      sheet: F,
      steps: ['In **G12**: `=INDEX(B13:D15,MATCH("L03",A13:A15,0),MATCH("Feb",B12:D12,0))`'],
      hints: ['The first MATCH finds the row, the second the column.', 'L03 in February is 25,400.'],
      success: 'You can now read the lookups in any older workbook.',
      check: ({ sheet }) => {
        const v = sheet(F);
        if (!uses(v, 'G12', 'INDEX', 'MATCH')) return { pass: false, msg: 'Use INDEX and MATCH in G12.' };
        const bad = wrongValue(v, 'G12', 25400);
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'spill',
      title: 'Spill the L02 rows, biggest first',
      sheet: F,
      steps: ['In **I2**: `=SORT(FILTER(A2:D9,B2:B9="L02"),4,-1)`', 'Click a cell inside the answer: the blue border shows the spill.'],
      hints: ['4 means sort by the 4th column (Qty), -1 means largest first.', 'Keep I2:L5 empty, or you get #SPILL!.'],
      success: 'Four rows and four columns from one formula.',
      check: ({ sheet }) => {
        const v = sheet(F);
        if (!uses(v, 'I2', 'SORT', 'FILTER')) return { pass: false, msg: 'Type the SORT(FILTER(…)) formula in I2.' };
        const bad = expectAll(v, [['I2', '03-Nov'], ['L2', 540], ['L5', 470], ['K5', 'B']]);
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'summary',
      title: 'A summary that builds itself: UNIQUE and N2#',
      sheet: F,
      steps: ['In **N2**: `=SORT(UNIQUE(B2:B9))`', 'In **O2**: `=SUMIFS(D2:D9,B2:B9,N2#)`'],
      hints: ['N2# means the whole spill that starts in N2.', 'L01 totals 2,505 and L02 2,035.'],
      success: 'Add a new line to the data and the summary grows by itself.',
      check: ({ sheet }) => {
        const v = sheet(F);
        if (!uses(v, 'N2', 'UNIQUE')) return { pass: false, msg: 'Use UNIQUE in N2.' };
        if (!uses(v, 'O2', 'SUMIFS', 'N2#')) return { pass: false, msg: 'O2 should use SUMIFS with N2# as the criteria.' };
        const bad = expectAll(v, [['N2', 'L01'], ['N3', 'L02'], ['O2', 2505], ['O3', 2035]]);
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'sumproduct-let',
      title: 'Efficiency with SUMPRODUCT, then the same with LET',
      sheet: F,
      steps: [
        'In **G18**: `=SUMPRODUCT(B19:B20,C19:C20)/(Operators*Minutes)` (Operators and Minutes are names for J18 and J19).',
        'In **G19** write the same with LET: `=LET(earned,SUMPRODUCT(B19:B20,C19:C20),available,Operators*Minutes,earned/available)`',
        'Format both as a percentage.',
      ],
      hints: ['Standard minutes earned: 320 × 12.5 + 150 × 18.2 = 6,730.', 'Both should show about 77.9%.'],
      success: 'Same answer, but the LET version explains itself.',
      check: ({ sheet }) => {
        const v = sheet(F);
        if (!uses(v, 'G18', 'SUMPRODUCT')) return { pass: false, msg: 'Use SUMPRODUCT in G18.' };
        if (!uses(v, 'G19', 'LET(')) return { pass: false, msg: 'Use LET in G19.' };
        const bad = expectAll(v, [['G18', EFF], ['G19', EFF]], 1e-4);
        if (bad) return { pass: false, msg: bad };
        return v.cell('G18')?.fmt === 'percent' && v.cell('G19')?.fmt === 'percent' ? { pass: true } : { pass: false, msg: 'Format G18 and G19 as a percentage.' };
      },
    },
    {
      id: 'text-dates',
      title: 'Text and working days',
      sheet: F,
      steps: [
        'In **G23**: `=TEXTAFTER(G22,"|",-1)` (the colour code at the end).',
        'In **G24**: `=TEXTJOIN(", ",TRUE,UNIQUE(B2:B9))`',
        'In **G25**: `=WORKDAY.INTL(DATE(2026,11,2),10,7)` and format it as a date.',
      ],
      hints: ['G23 shows BLK, G24 shows L01, L02.', 'Code 7 means Friday and Saturday are the weekend: the answer is 16-Nov-26.'],
      success: 'No more LEFT(MID(FIND())) chains.',
      check: ({ sheet }) => {
        const v = sheet(F);
        if (!uses(v, 'G23', 'TEXTAFTER')) return { pass: false, msg: 'Use TEXTAFTER in G23.' };
        if (!uses(v, 'G24', 'TEXTJOIN')) return { pass: false, msg: 'Use TEXTJOIN in G24.' };
        if (!uses(v, 'G25', 'WORKDAY.INTL')) return { pass: false, msg: 'Use WORKDAY.INTL in G25.' };
        const bad = expectAll(v, [['G23', 'BLK'], ['G24', 'L01, L02'], ['G25', dateSerial(2026, 11, 16)]]);
        if (bad) return { pass: false, msg: bad };
        return v.cell('G25')?.fmt === 'date' ? { pass: true } : { pass: false, msg: 'Format G25 as a date.' };
      },
    },
    {
      id: 'errors',
      title: 'Quiz: errors done right',
      sheet: F,
      steps: ['Answer the three questions below.'],
      hints: ['Catch only the error you expect.'],
      success: 'Real mistakes stay visible; expected gaps are handled.',
      quiz: ERRORS,
      check: ({ answers }) => quizCheck('errors', ERRORS, answers),
    },
  ],
  build() {
    const muted = (t: string) => styled(t, { italic: true, color: 'muted' });
    const rows: CellSpec[][] = SAMPLE.map((r) => [...r]);
    const put = (r: number, c: number, x: CellSpec) => {
      while (rows.length <= r) rows.push([]);
      while (rows[r].length < c) rows[r].push(null);
      rows[r][c] = x;
    };
    // Answers go in column G, labels in F.
    put(0, 5, hdr('Question'));
    put(0, 6, hdr('Answer'));
    put(1, 5, 'L02, shift B');
    put(2, 5, 'Latest L01');
    put(0, 8, muted('I2: L02 rows, biggest first'));
    put(0, 13, hdr('Line'));
    put(0, 14, hdr('Qty'));
    // Line × month table, A12:D15.
    [
      ['Line', 'Jan', 'Feb', 'Mar'],
      ['L01', 24800, 23900, 25600],
      ['L02', 21300, 22100, 20900],
      ['L03', 26100, 25400, 27000],
    ].forEach((r, i) => r.forEach((x, c) => put(11 + i, c, i === 0 ? hdr(String(x)) : x)));
    put(11, 5, 'L03 in Feb');
    // Styles and standard minutes, A18:C20; inputs in I18:J19.
    [
      ['Style', 'Qty', 'SMV'],
      ['ST-104', 320, 12.5],
      ['ST-221', 150, 18.2],
    ].forEach((r, i) => r.forEach((x, c) => put(17 + i, c, i === 0 ? hdr(String(x)) : x)));
    put(17, 5, 'Efficiency');
    put(18, 5, 'With LET');
    put(17, 8, 'Operators');
    put(17, 9, input(18));
    put(18, 8, 'Minutes');
    put(18, 9, input(480));
    // Text and dates.
    put(21, 5, 'Code');
    put(21, 6, 'L01|ST-104|BLK');
    put(22, 5, 'Colour');
    put(23, 5, 'Lines');
    put(24, 5, '+10 working days');
    const s = sheetFrom(F, rows, { colW: { 5: 120, 6: 110 } });
    return { sheets: [s], active: 0, names: { Operators: `${F}!$J$18`, Minutes: `${F}!$J$19` } };
  },
};

export default adv2;
