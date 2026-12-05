import { dateSerial } from '../engine/format';
import { isError } from '../engine/types';
import { hdr, input, sheetFrom, styled, type CheckResult, type CourseModule, type SheetView } from './types';

const S = {
  fn: 'A Functions',
  ref: 'B References',
  iff: 'C IF',
  look: 'D XLOOKUP',
  ifs: 'E SUMIFS',
  txt: 'F Text & dates',
  err: 'G Errors',
};

const LINES: [string, number, number][] = [
  ['L01', 1250, 1200],
  ['L02', 980, 1100],
  ['L03', 1310, 1200],
  ['L04', 1180, 1200],
  ['L05', 1120, 1100],
];
const note = (t: string) => styled(t, { italic: true, color: 'muted' });

const near = (a: unknown, b: number) => typeof a === 'number' && Math.abs(a - b) < 1e-9;

/** A cell must hold a formula using `fn` that gives `want`. */
function expectFn(v: SheetView, a: string, fn: string | RegExp, want: number | string): string | null {
  const f = v.formula(a);
  const got = v.value(a);
  if (!f) return got === null || got === '' ? `${a} is still empty.` : `${a} holds a typed value. Type a formula starting with =.`;
  const uses = typeof fn === 'string' ? f.includes(`${fn}(`) : fn.test(f);
  if (!uses) return `${a} should use ${typeof fn === 'string' ? fn : 'the function in the step'}.`;
  if (isError(got)) return `${a} shows ${got.error}. Check the formula.`;
  const ok = typeof want === 'number' ? near(got, want) : got === want;
  return ok ? null : `${a} shows “${v.text(a)}” but should give ${typeof want === 'number' ? want.toLocaleString('en-US') : `“${want}”`}.`;
}

const first = (...xs: (string | null)[]): CheckResult => {
  const m = xs.find((x) => x);
  return m ? { pass: false, msg: m } : { pass: true };
};

const module4: CourseModule = {
  id: 'm4',
  num: 4,
  title: 'Formulas & functions',
  tagline: 'References, essential functions, IF, XLOOKUP, SUMIFS and errors',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Anatomy of a formula',
      body: ['`=` starts every formula. `D2` is a reference: it uses whatever is in D2. `SUM( )` is a function with its arguments in brackets.'],
      table: {
        head: ['Operator', 'Meaning', 'Example'],
        rows: [
          ['+ -', 'Add, subtract', '=D2-E2'],
          ['* /', 'Multiply, divide', '=D2*1.1'],
          ['^', 'Power', '=2^3 → 8'],
          ['&', 'Join text', '=B2&"-"&C2'],
          ['= > < >= <= <>', 'Compare (TRUE/FALSE)', '=D2>=E2'],
        ],
      },
      tip: 'Brackets first, then powers, then × ÷, then + −. `=2+3*4` gives 14; `=(2+3)*4` gives 20.',
    },
    {
      title: 'Relative and absolute references',
      body: [
        '`B2` is **relative**: it shifts when the formula is copied. `$B$7` is **absolute**: it always points at B7. `$B7` and `B$7` lock only the column or only the row.',
        'Press [[F4]] while the cursor is on a reference to cycle B7 → $B$7 → B$7 → $B7.',
        'Point mode: while typing a formula, click a cell (or drag a range) and Excel types its address for you.',
      ],
    },
    {
      title: 'Essential functions',
      table: {
        head: ['Function', 'What it does', 'Example'],
        rows: [
          ['SUM', 'Adds numbers', '=SUM(B2:B6)'],
          ['AVERAGE', 'Mean of numbers', '=AVERAGE(B2:B6)'],
          ['MIN / MAX', 'Smallest / largest', '=MAX(B2:B6)'],
          ['COUNT', 'Counts numbers', '=COUNT(B2:B6)'],
          ['COUNTA', 'Counts non-empty cells', '=COUNTA(A2:A6)'],
          ['ROUND', 'Rounds to set decimals', '=ROUND(B2/1200*100,1)'],
        ],
      },
      tip: 'Select the cell under a column of numbers and press [[Alt + =]] for an instant SUM.',
    },
    {
      title: 'IF, IFS and XLOOKUP',
      body: [
        '`=IF(test, if true, if false)`, e.g. `=IF(B2>=C2,"On target","Below")`. Text goes in double quotes.',
        '`=IFS(E2>=1.05,"Excellent",E2>=1,"On target",TRUE,"Below")` checks several levels in order.',
        '`=XLOOKUP(what, where to look, what to return, "if missing")`, e.g. `=XLOOKUP(B2,$F$2:$F$4,$G$2:$G$4,"Not found")`. Lock the lookup table with $ so it doesn’t move when you fill down.',
      ],
    },
    {
      title: 'SUMIFS, COUNTIFS, AVERAGEIFS',
      body: [
        'Pattern: `=SUMIFS(sum_range, criteria_range1, criteria1, …)`. The range to add comes first, then pairs of “which column” and “what to look for”.',
        'Operators go in quotes: `">=1100"`. Join a date with `&`: `">="&DATE(2026,11,3)`.',
      ],
    },
    {
      title: 'Text, dates and errors',
      table: {
        head: ['You see', 'It means', 'Fix it by'],
        rows: [
          ['#DIV/0!', 'Dividing by zero or an empty cell', 'Check the reference, lock it with $'],
          ['#N/A', 'A lookup found no match', 'Check spelling and extra spaces (TRIM)'],
          ['#NAME?', 'Excel doesn’t know a name', 'Fix the function spelling or add quotes'],
          ['#VALUE!', 'Wrong type, e.g. text in a sum', 'Convert text to a number'],
        ],
      },
      tip: 'TRIM removes extra spaces, PROPER fixes capitals, TEXT(A2,"mmm-yyyy") shows a date as text, and NETWORKDAYS.INTL(start,end,7) counts working days with a Fri–Sat weekend.',
    },
  ],
  tasks: [
    {
      id: 'sum-avg',
      title: 'SUM, AVERAGE, MAX and MIN',
      sheet: S.fn,
      steps: [
        'In **E2**, type `=SUM(B2:B6)` and press [[Enter]]. Tip: type `=SUM(`, then drag over B2:B6 with the mouse.',
        'In **E3**, **E4** and **E5**, use **AVERAGE**, **MAX** and **MIN** on the same range.',
      ],
      hints: ['Start typing =AV and the function name pops up underneath with its arguments.', 'Answers: 5,840, 1,168, 1,310 and 980.'],
      success: 'Change a quantity in column B and watch all four update.',
      check: ({ sheet }) => {
        const v = sheet(S.fn);
        return first(expectFn(v, 'E2', 'SUM', 5840), expectFn(v, 'E3', 'AVERAGE', 1168), expectFn(v, 'E4', 'MAX', 1310), expectFn(v, 'E5', 'MIN', 980));
      },
    },
    {
      id: 'count-round',
      title: 'COUNT, COUNTA and ROUND',
      sheet: S.fn,
      steps: [
        'In **E6**, count the numbers in B2:B6 with **COUNT**.',
        'In **E7**, count the line names in A2:A6 with **COUNTA**.',
        'In **E8**, show L01’s efficiency as a percent with 1 decimal: `=ROUND(B2/1200*100,1)`.',
      ],
      hints: ['COUNT only counts numbers; COUNTA counts anything that isn’t empty.', 'E8 should show 104.2.'],
      success: 'COUNT vs COUNTA trips up many people: COUNT on the names column would give 0.',
      check: ({ sheet }) => {
        const v = sheet(S.fn);
        return first(expectFn(v, 'E6', /(^|[^A])COUNT\(/, 5), expectFn(v, 'E7', 'COUNTA', 5), expectFn(v, 'E8', 'ROUND', 104.2));
      },
    },
    {
      id: 'absolute',
      title: 'Lock the total with $',
      sheet: S.ref,
      steps: [
        'In **C2**, type `=B2/B7` and press [[Enter]]. Fill it down to C6: the copies show #DIV/0!.',
        'Go back to **C2** and press [[F2]]. Put the cursor on `B7` and press [[F4]] to make it `$B$7`. Press [[Enter]].',
        'Fill C2 down to **C6** again, then format C2:C6 as a percentage.',
      ],
      hints: ['Without $, C3 becomes =B3/B8, and B8 is empty.', 'C3 should read =B3/$B$7 and show 16.8%.'],
      success: 'B2 moved with each row; $B$7 stayed put. That’s the idea that unlocks Excel.',
      check: ({ sheet }) => {
        const v = sheet(S.ref);
        for (let r = 2; r <= 6; r++) {
          const a = `C${r}`;
          const f = v.formula(a);
          if (!f) return { pass: false, msg: `${a} is empty. Fill the formula down to C6.` };
          if (!new RegExp(`^B${r}/\\$?B\\$7$`).test(f))
            return { pass: false, msg: f.includes('B$7') ? `${a} has =${f}. It should divide B${r} by $B$7.` : `${a} has =${f}. The total reference needs $: press F4 on B7 in C2 and fill down again.` };
        }
        if (v.cell('C3')?.fmt !== 'percent') return { pass: false, msg: 'Right formulas! Now format C2:C6 as a percentage.' };
        return { pass: true };
      },
    },
    {
      id: 'if',
      title: 'Status with IF',
      sheet: S.iff,
      steps: ['In **D2**, type `=IF(B2>=C2,"On target","Below")`.', 'Fill it down to **D6**.'],
      hints: ['Text results go in double quotes.', 'L02 and L04 should say Below.'],
      success: 'IF turns numbers into a decision anyone can read.',
      check: ({ sheet }) => {
        const v = sheet(S.iff);
        return first(...LINES.map(([, q, t], i) => expectFn(v, `D${i + 2}`, 'IF', q >= t ? 'On target' : 'Below')));
      },
    },
    {
      id: 'ifs',
      title: 'Bonus: three levels with IFS',
      sheet: S.iff,
      steps: [
        'Column E has each line’s efficiency.',
        'In **F2**, type `=IFS(E2>=1.05,"Excellent",E2>=1,"On target",TRUE,"Below")` and fill down to **F6**.',
      ],
      hints: ['IFS stops at the first test that is TRUE. The last TRUE catches everything else.', 'Only L03 (109%) is Excellent.'],
      success: 'IFS is tidier than IF inside IF inside IF.',
      check: ({ sheet }) => {
        const v = sheet(S.iff);
        return first(
          ...LINES.map(([, q, t], i) => {
            const e = q / t;
            return expectFn(v, `F${i + 2}`, /IFS?\(/, e >= 1.05 ? 'Excellent' : e >= 1 ? 'On target' : 'Below');
          }),
        );
      },
    },
    {
      id: 'xlookup',
      title: 'Find the buyer with XLOOKUP',
      sheet: S.look,
      steps: [
        'In **C2**, type `=XLOOKUP(B2,$F$2:$F$4,$G$2:$G$4,"Not found")`.',
        'Fill it down to **C6**. ST-999 isn’t in the table, so it shows Not found instead of #N/A.',
      ],
      hints: ['What to find (B2), where to look (Style column), what to return (Buyer column), what to show if missing.', 'Without the $ signs the lookup table slides down as you fill.'],
      success: 'Lookups connect two lists. Older files use VLOOKUP for the same job.',
      check: ({ sheet }) => {
        const v = sheet(S.look);
        const want = ['Buyer A', 'Buyer B', 'Buyer A', 'Buyer C', 'Not found'];
        return first(...want.map((w, i) => expectFn(v, `C${i + 2}`, 'XLOOKUP', w)));
      },
    },
    {
      id: 'sumifs',
      title: 'Totals with conditions',
      sheet: S.ifs,
      steps: [
        '**G2**: total Qty for L01: `=SUMIFS(C2:C7,B2:B7,"L01")`',
        '**G3**: how many days had 1,100 or more: `=COUNTIFS(C2:C7,">=1100")`',
        '**G4**: average Qty for L02 with **AVERAGEIFS**.',
        '**G5**: L02 total from 3 Nov: `=SUMIFS(C2:C7,B2:B7,"L02",A2:A7,">="&DATE(2026,11,3))`',
      ],
      hints: ['The range to add or average comes first, then pairs of range + condition.', 'Answers: 3,730, 4, 1,050 and 2,170.'],
      success: 'SUMIFS answers “how much where…” without filtering or sorting anything.',
      check: ({ sheet }) => {
        const v = sheet(S.ifs);
        return first(expectFn(v, 'G2', 'SUMIFS', 3730), expectFn(v, 'G3', 'COUNTIFS', 4), expectFn(v, 'G4', 'AVERAGEIFS', 1050), expectFn(v, 'G5', 'SUMIFS', 2170));
      },
    },
    {
      id: 'text',
      title: 'Clean names with TRIM and PROPER',
      sheet: S.txt,
      steps: ['In **B2**, type `=PROPER(TRIM(A2))`.', 'Fill it down to **B6**.'],
      hints: ['TRIM removes spaces at the ends and doubled spaces in the middle; PROPER capitalises each word.'],
      success: 'Imported names are often messy. Extra spaces also make lookups fail.',
      check: ({ sheet }) => {
        const v = sheet(S.txt);
        const want = ['Kasun Perera', 'Rania Haddad', 'Nimal Silva', 'Omar Khalil', 'Dilani Fernando'];
        return first(...want.map((w, i) => expectFn(v, `B${i + 2}`, /TRIM\(|PROPER\(/, w)));
      },
    },
    {
      id: 'dates',
      title: 'Dates: TEXT, days between, working days',
      sheet: S.txt,
      steps: [
        '**E5**: show the start date as month-year text: `=TEXT(E3,"mmm-yyyy")`',
        '**E6**: days between the dates: `=E4-E3`',
        '**E7**: working days with a Fri–Sat weekend: `=NETWORKDAYS.INTL(E3,E4,7)`',
      ],
      hints: ['Dates are numbers, so subtracting gives days.', 'Answers: Nov-2026, 29 and 22.'],
      success: 'Weekend code 7 means Friday–Saturday; 1 is Saturday–Sunday.',
      check: ({ sheet }) => {
        const v = sheet(S.txt);
        return first(expectFn(v, 'E5', 'TEXT', 'Nov-2026'), expectFn(v, 'E6', /E4-E3/, 29), expectFn(v, 'E7', 'NETWORKDAYS.INTL', 22));
      },
    },
    {
      id: 'errors',
      title: 'Fix four errors',
      sheet: S.err,
      steps: [
        '**B8** shows #NAME?: fix the misspelt function.',
        '**D3** shows #VALUE!: B3 holds text. Type the number `980` in B3.',
        '**D4** shows #DIV/0!: click it and fix the reference to the target.',
        '**G2** shows #N/A: F2 has a hidden space. Retype `L03` in F2, or wrap the lookup value in TRIM.',
      ],
      hints: ['Click each error and read the formula bar.', 'When all four are fixed, B8 shows 5,840 and G2 shows 1,310.'],
      success: 'Each error tells you what went wrong. Read it before reaching for IFERROR.',
      check: ({ sheet }) => {
        const v = sheet(S.err);
        const err = ['B8', 'D3', 'D4', 'G2'].find((a) => isError(v.value(a)));
        if (err) return { pass: false, msg: `${err} still shows ${(v.value(err) as { error: string }).error}.` };
        return first(
          v.value('B3') === 980 ? null : 'B3 should hold the number 980.',
          expectFn(v, 'B8', 'SUM', 5840),
          near(v.value('D4'), 1310 / 1200) && /C4$/.test(v.formula('D4')) ? null : 'D4 should divide B4 by C4.',
          v.formula('G2').includes('IFERROR') ? 'Fix the cause rather than hiding it with IFERROR.' : null,
          v.value('G2') === 1310 ? null : `G2 shows “${v.text('G2')}”. It should find L03 and show 1,310.`,
        );
      },
    },
  ],
  build() {
    const fn = sheetFrom(
      S.fn,
      [
        [hdr('Line'), hdr('Qty'), null, hdr('Question'), hdr('Your formula')],
        [LINES[0][0], LINES[0][1], null, 'Total (SUM)', input()],
        [LINES[1][0], LINES[1][1], null, 'Average (AVERAGE)', input()],
        [LINES[2][0], LINES[2][1], null, 'Largest (MAX)', input()],
        [LINES[3][0], LINES[3][1], null, 'Smallest (MIN)', input()],
        [LINES[4][0], LINES[4][1], null, 'How many numbers (COUNT)', input()],
        [null, null, null, 'How many lines (COUNTA)', input()],
        [null, null, null, 'L01 % of 1,200, 1 dp (ROUND)', input()],
      ],
      { colW: { 3: 210, 4: 110 } },
    );
    const ref = sheetFrom(
      S.ref,
      [
        [hdr('Line'), hdr('Qty'), hdr('Share of total')],
        ...LINES.map(([l, q]) => [l, q, input()]),
        [styled('Total', { bold: true, fill: 'total' }), styled('=SUM(B2:B6)', { bold: true, fill: 'total' })],
      ],
      { colW: { 2: 120 } },
    );
    const iff = sheetFrom(
      S.iff,
      [
        [hdr('Line'), hdr('Qty'), hdr('Target'), hdr('Status'), hdr('Eff'), hdr('Level (bonus)')],
        ...LINES.map(([l, q, t], i) => [l, q, t, input(), styled(`=B${i + 2}/C${i + 2}`, {}, { fmt: 'percent', dec: 1 }), input()]),
      ],
      { colW: { 3: 100, 5: 110 } },
    );
    const styles = ['ST-104', 'ST-221', 'ST-104', 'ST-330', 'ST-999'];
    const look = sheetFrom(
      S.look,
      [
        [hdr('Line'), hdr('Style'), hdr('Buyer'), null, null, hdr('Style'), hdr('Buyer')],
        [LINES[0][0], styles[0], input(), null, null, 'ST-104', 'Buyer A'],
        [LINES[1][0], styles[1], input(), null, null, 'ST-221', 'Buyer B'],
        [LINES[2][0], styles[2], input(), null, null, 'ST-330', 'Buyer C'],
        [LINES[3][0], styles[3], input()],
        [LINES[4][0], styles[4], input()],
        [],
        [note('Lookup table: F1:G4')],
      ],
      { colW: { 2: 100 } },
    );
    const d = (day: number) => ({ v: dateSerial(2026, 11, day), fmt: 'date' as const });
    const ifs = sheetFrom(
      S.ifs,
      [
        [hdr('Date'), hdr('Line'), hdr('Qty'), null, hdr('Question'), null, hdr('Answer')],
        [d(2), 'L01', 1250, null, 'Total for L01?'],
        [d(2), 'L02', 980, null, 'Days with 1,100 or more?'],
        [d(3), 'L01', 1180, null, 'Average for L02?'],
        [d(3), 'L02', 1120, null, 'L02 total from 3 Nov?'],
        [d(4), 'L01', 1300],
        [d(4), 'L02', 1050],
      ],
      { colW: { 0: 90, 4: 180, 5: 20, 6: 100 } },
    );
    for (const a of ['G2', 'G3', 'G4', 'G5']) {
      const r = Number(a.slice(1)) - 1;
      ifs.cells[`${r},6`] = input();
    }
    const txt = sheetFrom(
      S.txt,
      [
        [hdr('Name (imported)'), hdr('Clean name'), null, hdr('Dates'), hdr('Result')],
        ['  kasun   perera', input(), null, null, null],
        ['RANIA HADDAD ', input(), null, 'Start', d(1)],
        [' nimal silva', input(), null, 'End', d(30)],
        ['omar  KHALIL', input(), null, 'Month as text (TEXT)', input()],
        ['Dilani fernando  ', input(), null, 'Days between', input()],
        [null, null, null, 'Working days (Fri–Sat off)', input()],
      ],
      { colW: { 0: 160, 1: 140, 3: 200, 4: 100 } },
    );
    const err = sheetFrom(
      S.err,
      [
        [hdr('Line'), hdr('Qty'), hdr('Target'), hdr('Eff'), null, hdr('Find line'), hdr('Qty found')],
        ['L01', 1250, 1200, styled('=B2/C2', {}, { fmt: 'percent', dec: 1 }), null, 'L03 ', '=XLOOKUP(F2,A2:A6,B2:B6)'],
        ['L02', '980 pcs', 1100, styled('=B3/C3', {}, { fmt: 'percent', dec: 1 })],
        ['L03', 1310, 1200, styled('=B4/C9', {}, { fmt: 'percent', dec: 1 })],
        ['L04', 1180, 1200, styled('=B5/C5', {}, { fmt: 'percent', dec: 1 })],
        ['L05', 1120, 1100, styled('=B6/C6', {}, { fmt: 'percent', dec: 1 })],
        [],
        [styled('Total', { bold: true, fill: 'total' }), styled('=SUMM(B2:B6)', { bold: true, fill: 'total' })],
      ],
      { colW: { 5: 90, 6: 90 } },
    );
    return { sheets: [fn, ref, iff, look, ifs, txt, err], active: 0 };
  },
};

export default module4;
