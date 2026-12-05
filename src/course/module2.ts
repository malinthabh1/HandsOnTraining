import { shiftFormula } from '../engine/formula';
import { addr } from '../engine/addr';
import { isTextNumber } from '../engine/format';
import { editedVia, hdr, input, sheetFrom, styled, type CourseModule, type SheetView } from './types';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const NAMES: [string, string][] = [
  ['PERERA', 'Kasun'],
  ['HADDAD', 'Rania'],
  ['SILVA', 'Nimal'],
  ['KHALIL', 'Omar'],
  ['FERNANDO', 'Dilani'],
  ['MANSOUR', 'Lina'],
  ['JAYAWARDENA', 'Ruwan'],
  ['SALEH', 'Yusuf'],
];
const proper = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

const IDS = ['00123', '00456', '00789', '01011', '00042'];

/** Compare a column of cells with what it should hold; report the first wrong cell. */
function expectColumn(v: SheetView, col: string, from: number, want: (string | number)[]): string | null {
  for (let i = 0; i < want.length; i++) {
    const a = `${col}${from + i}`;
    const got = v.value(a);
    if (got !== want[i]) {
      return got === null || got === ''
        ? `${a} is still empty.`
        : `${a} shows "${v.text(a)}" but should be "${want[i]}".`;
    }
  }
  return null;
}

const module2: CourseModule = {
  id: 'm2',
  num: 2,
  title: 'Entering data',
  tagline: 'Data types, editing, AutoFill, Flash Fill and pasting',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The four kinds of data',
      table: {
        head: ['Kind', 'Lines up', 'Example'],
        rows: [
          ['Text', 'Left', 'L01, Polo Shirt'],
          ['Numbers', 'Right', '1,250'],
          ['Dates & times', 'Right (stored as numbers)', '02-Nov-26'],
          ['Formulas', 'Show their result', '=C2*10'],
        ],
      },
      tip: 'A number sitting on the left was stored as text, and SUM will skip it. Look for the green triangle and choose Convert to Number.',
    },
    {
      title: 'Entering and editing',
      keys: [
        ['Enter / Tab', 'Confirm and move down / right'],
        ['F2', 'Edit inside the cell (or double-click)'],
        ['Esc', 'Cancel and keep the original'],
        ['Ctrl + Enter', 'Fill every selected cell at once'],
        ['Ctrl + Z / Y', 'Undo / redo'],
        ['Delete', 'Clear contents, keep formatting'],
      ],
      tip: 'Type across a row with Tab, then press Enter: Excel returns to the column where you started.',
    },
    {
      title: 'AutoFill and Flash Fill',
      body: [
        '**AutoFill:** drag the **fill handle** (the small square at the bottom-right of the selection) to continue a pattern: days, months, numbers with a step. Formulas are copied with their references adjusted.',
        'Double-click the fill handle to fill down to the end of the data next to it.',
        '**Flash Fill ([[Ctrl + E]]):** type one or two examples of the result you want and Excel fills the rest. Always check the results, because it is guessing from your examples.',
      ],
    },
    {
      title: 'Copy, paste and Paste Special',
      keys: [
        ['Ctrl + C / X / V', 'Copy / cut / paste'],
        ['Ctrl + Alt + V', 'Paste Special (Values, Formats, Transpose…)'],
        ['Ctrl + D', 'Fill down from the top cell of the selection'],
      ],
      tip: 'Paste Values gives results without formulas, which is what you want when sending figures to someone else.',
    },
    {
      title: 'Leading zeros and long IDs',
      body: [
        'Excel turns `00123` into the number 123. To keep the zeros, set the cells to **Text** *before* typing (Home › Number format › Text).',
        'Excel keeps only 15 digits of a number, so store barcodes and long IDs as text too.',
      ],
    },
  ],
  tasks: [
    {
      id: 'autofill-series',
      title: 'AutoFill days, numbers and months',
      sheet: 'A AutoFill',
      steps: [
        'Click **B2** (Mon) and drag the fill handle down to row 13.',
        'Select **C2:C3** (10, 20) so Excel can see the step, then drag the fill handle down to row 13.',
        'Fill **D2** (Jan) down to row 13. Tip: double-click the fill handle and it fills to the end of column A.',
      ],
      hints: [
        'The fill handle is the small square at the bottom-right corner of the selection. The pointer turns into a thin +.',
        'For the numbers, select both 10 and 20 first. With one number Excel just copies it.',
        'Row 13 should end with Fri, 120 and Dec.',
      ],
      success: 'AutoFill knows days, months and number steps, and codes like L01 → L02 too.',
      check: ({ sheet, log }) => {
        const v = sheet('A AutoFill');
        const want = (list: string[]) => Array.from({ length: 11 }, (_, i) => list[(i + 1) % list.length]);
        const problem =
          expectColumn(v, 'B', 3, want(DAYS)) ??
          expectColumn(v, 'C', 4, Array.from({ length: 10 }, (_, i) => 30 + i * 10)) ??
          expectColumn(v, 'D', 3, want(MONTHS));
        if (problem) return { pass: false, msg: problem };
        if (!editedVia(log, 'A AutoFill', 'autofill'))
          return { pass: false, msg: 'Right values, but try it with the fill handle: that is the skill here.' };
        return { pass: true };
      },
    },
    {
      id: 'autofill-formula',
      title: 'Copy a formula with the fill handle',
      sheet: 'A AutoFill',
      steps: [
        'Click **E2**. The formula bar shows `=C2*10`.',
        'Double-click (or drag) the fill handle to fill the formula down to row 13.',
        'Click **E13** and look at the formula bar: the reference moved to `C13`.',
      ],
      hints: [
        'Fill the numbers in column C first, or the formulas will multiply empty cells.',
        'E13 should show 1,200 and the formula =C13*10.',
      ],
      success: 'Relative references move with the formula. Module 4 shows how $ stops them moving.',
      check: ({ sheet }) => {
        const v = sheet('A AutoFill');
        for (let r = 3; r <= 13; r++) {
          const a = `E${r}`;
          const f = v.cell(a)?.f;
          const want = shiftFormula('C2*10', r - 2, 0);
          if (f === undefined)
            return { pass: false, msg: v.value(a) === null ? `${a} is still empty.` : `${a} holds a typed value. It should hold the formula =${want}.` };
          if (f !== want) return { pass: false, msg: `${a} has =${f}. It should be =${want}.` };
        }
        return v.value('E13') === 1200
          ? { pass: true }
          : { pass: false, msg: 'The formulas are right, but finish column C first so E13 shows 1,200.' };
      },
    },
    {
      id: 'flashfill-names',
      title: 'Flash Fill names into First Last',
      sheet: 'B Flash Fill',
      steps: [
        'Column A has names exported as `SURNAME, First`. **B2** shows the result we want: `Kasun Perera`.',
        'Click **B3** and press [[Ctrl + E]].',
        'Check every name Excel filled in.',
      ],
      hints: ['Flash Fill is also on the ribbon here (⚡ Flash Fill), like Data › Flash Fill in Excel.'],
      success: 'One example was enough. Flash Fill results are plain values: they won’t update if column A changes.',
      check: ({ sheet, log }) => {
        const v = sheet('B Flash Fill');
        const problem = expectColumn(v, 'B', 2, NAMES.map(([s, f]) => `${f} ${proper(s)}`));
        if (problem) return { pass: false, msg: problem };
        if (!editedVia(log, 'B Flash Fill', 'flashfill'))
          return { pass: false, msg: 'Names are right. Now try clearing B3:B9 and let Ctrl + E do it.' };
        return { pass: true };
      },
    },
    {
      id: 'flashfill-initials',
      title: 'Your own example: initial and surname',
      sheet: 'B Flash Fill',
      steps: [
        'Finish the previous task first. Column C builds on column B.',
        'In **C2** type `K. Perera` and press [[Enter]].',
        'With **C3** selected, press [[Ctrl + E]].',
      ],
      hints: [
        'Type the example exactly: capital K, full stop, space, Perera.',
        'If Flash Fill guesses wrong, fix one more row by hand and press Ctrl + E again.',
      ],
      success: 'You taught Excel a new pattern from one example.',
      check: ({ sheet }) => {
        const v = sheet('B Flash Fill');
        const problem = expectColumn(v, 'C', 2, NAMES.map(([s, f]) => `${f[0]}. ${proper(s)}`));
        return problem ? { pass: false, msg: problem } : { pass: true };
      },
    },
    {
      id: 'ctrl-enter',
      title: 'Fill a selection with Ctrl + Enter',
      sheet: 'C Ctrl+Enter',
      steps: [
        'Every operator here works shift **A**.',
        'Select **C2:C11**.',
        'Type `A` and press [[Ctrl + Enter]] (not just Enter).',
      ],
      hints: [
        'Click C2, then Shift + click C11 to select the range.',
        'Plain Enter only fills one cell. Ctrl + Enter fills them all.',
      ],
      success: 'Type once, fill many. It works on any selection, even cells you pick one by one.',
      check: ({ sheet, log }) => {
        const v = sheet('C Ctrl+Enter');
        const problem = expectColumn(v, 'C', 2, Array(10).fill('A'));
        if (problem) return { pass: false, msg: problem };
        if (!editedVia(log, 'C Ctrl+Enter', 'ctrlEnter'))
          return { pass: false, msg: 'All A. Now do it in one go: clear C2:C11 (Delete), select it, type A and press Ctrl + Enter.' };
        return { pass: true };
      },
    },
    {
      id: 'text-numbers',
      title: 'Fix numbers stored as text',
      sheet: 'D Text numbers',
      steps: [
        'The Total in **B8** is `=SUM(B2:B6)` and shows 3,550. That is wrong.',
        'Find the quantities that sit on the **left** with a green triangle. They are stored as text, so SUM skips them.',
        'Select them, click the **!** warning button and choose **Convert to Number**.',
      ],
      hints: [
        'Select B2:B6 to catch them all at once, then use the ! button.',
        'Watch the status bar: Count is 5 but Sum only adds the real numbers.',
        'The correct total is 5,840.',
      ],
      success: 'Total is 5,840. Text-numbers usually arrive from other systems or PDFs, so check alignment after every paste.',
      check: ({ sheet }) => {
        const v = sheet('D Text numbers');
        const left = ['B2', 'B3', 'B4', 'B5', 'B6'].filter((a) => isTextNumber(v.cell(a)));
        if (left.length) return { pass: false, msg: `Still stored as text: ${left.join(', ')}.` };
        if (v.cell('B8')?.f === undefined) return { pass: false, msg: 'B8 should still hold the SUM formula. Press Ctrl + Z to undo.' };
        return v.value('B8') === 5840
          ? { pass: true }
          : { pass: false, msg: `The total shows ${v.text('B8')}. It should be 5,840. Check the quantities weren’t changed.` };
      },
    },
    {
      id: 'leading-zeros',
      title: 'Keep leading zeros',
      sheet: 'E Leading zeros',
      steps: [
        'Select **B2:B6**.',
        'Set **Number format** on the ribbon to **Text**.',
        'Type each ID from column C into column B, for example `00123`.',
      ],
      hints: [
        'Try typing 00123 in a General cell first: Excel turns it into 123.',
        'Set the format before typing. Changing it afterwards doesn’t bring the zeros back.',
        'The green triangle on IDs is expected. Choose Ignore Error if it bothers you.',
      ],
      success: 'IDs stay as text. They aren’t for adding up, so that’s correct.',
      check: ({ sheet }) => {
        const v = sheet('E Leading zeros');
        for (let i = 0; i < IDS.length; i++) {
          const a = addr(i + 1, 1);
          const got = v.value(a);
          if (got === null) return { pass: false, msg: `${a} is still empty.` };
          if (typeof got === 'number')
            return { pass: false, msg: `${a} shows ${got}: the zeros were dropped. Set the cell to Text, then type ${IDS[i]} again.` };
          if (got !== IDS[i]) return { pass: false, msg: `${a} shows "${got}" but should be ${IDS[i]}.` };
        }
        return { pass: true };
      },
    },
  ],
  build() {
    const a = sheetFrom(
      'A AutoFill',
      [
        [hdr('#'), hdr('Day'), hdr('Number'), hdr('Month'), hdr('Formula ×10')],
        [1, styled('Mon', { bold: true }), styled(10, { bold: true }), styled('Jan', { bold: true }), styled('=C2*10', { bold: true })],
        [2, input(), styled(20, { bold: true }), input(), input()],
        ...Array.from({ length: 10 }, (_, i) => [i + 3, input(), input(), input(), input()]),
      ],
      { colW: { 0: 44, 4: 110 } },
    );
    const b = sheetFrom(
      'B Flash Fill',
      [
        [hdr('Name (as exported)'), hdr('First Last'), hdr('Initial + surname')],
        ...NAMES.map(([s, f], i) => [`${s}, ${f}`, i === 0 ? styled('Kasun Perera', { bold: true }) : input(), input()]),
      ],
      { colW: { 0: 170, 1: 140, 2: 150 } },
    );
    const ops = ['Ama', 'Bilal', 'Chathu', 'Dina', 'Eshan', 'Farah', 'Gihan', 'Hana', 'Imran', 'Janani'];
    const c = sheetFrom(
      'C Ctrl+Enter',
      [[hdr('Operator'), hdr('Line'), hdr('Shift')], ...ops.map((o, i) => [o, `L0${(i % 5) + 1}`, input()])],
      { colW: { 0: 110 } },
    );
    const d = sheetFrom('D Text numbers', [
      [hdr('Line'), hdr('Qty')],
      ['L01', 1250],
      ['L02', 980],
      ['L03', '1310'],
      ['L04', 1320],
      ['L05', '980'],
      [],
      [styled('Total', { bold: true, fill: 'total' }), styled('=SUM(B2:B6)', { bold: true, fill: 'total' }, { fmt: 'number' })],
    ]);
    const e = sheetFrom(
      'E Leading zeros',
      [
        [hdr('Employee'), hdr('Employee ID'), hdr('ID to type')],
        ...['Kasun Perera', 'Rania Haddad', 'Nimal Silva', 'Omar Khalil', 'Dilani Fernando'].map((n, i) => [
          n,
          input(),
          styled(IDS[i], { color: 'muted', italic: true }, { fmt: 'text', ign: true }),
        ]),
      ],
      { colW: { 0: 130, 1: 110, 2: 100 } },
    );
    return { sheets: [a, b, c, d, e], active: 0 };
  },
};

export default module2;
