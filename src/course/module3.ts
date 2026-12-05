import { cellsIn, parseRange } from '../engine/addr';
import { dateSerial } from '../engine/format';
import type { CfRule, Rng } from '../engine/types';
import { sheetFrom, styled, type CourseModule, type SheetView } from './types';

const FMT = 'A Format';
const TBL = 'B Table';

const covers = (outer: Rng, inner: Rng) => outer.r1 <= inner.r1 && outer.r2 >= inner.r2 && outer.c1 <= inner.c1 && outer.c2 >= inner.c2;
const R = (a: string) => parseRange(a)!;

/** Every cell in a range passes a test; reports the first that doesn't. */
function each(_v: SheetView, range: string, test: (a: string) => string | null): string | null {
  for (const p of cellsIn(R(range))) {
    const a = `${String.fromCharCode(65 + p.c)}${p.r + 1}`;
    const bad = test(a);
    if (bad) return bad;
  }
  return null;
}

const ruleOn = (v: SheetView, kind: CfRule['kind'], range: string) => (v.raw.cf ?? []).filter((r) => r.kind === kind && covers(r.range, R(range)));

const LINES: [string, string, number, number][] = [
  ['L01', 'ST-104', 1250, 1200],
  ['L02', 'ST-221', 980, 1100],
  ['L03', 'ST-104', 1310, 1200],
  ['L04', 'ST-330', 1180, 1200],
  ['L05', 'ST-221', 1120, 1100],
];

const module3: CourseModule = {
  id: 'm3',
  num: 3,
  title: 'Formatting',
  tagline: 'Number formats, readable layouts, conditional formatting and tables',
  minutes: 15,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Number formats: same value, different look',
      table: {
        head: ['Format', 'Stored value', 'Displayed as'],
        rows: [
          ['General', '0.2564', '0.2564'],
          ['Number (Comma Style)', '1250', '1,250.00'],
          ['Currency', '1250', '$1,250.00'],
          ['Percentage', '0.2564', '26% or 25.6%'],
          ['Short date', '46328', '02-Nov-26'],
          ['Text', '00123', '00123 (zeros kept)'],
        ],
      },
      tip: 'Formatting changes how a value **looks**, never the value itself. Calculations always use the stored value. [[Ctrl + 1]] opens Format Cells for every option.',
    },
    {
      title: 'Format shortcuts',
      keys: [
        ['Ctrl + 1', 'Format Cells'],
        ['Ctrl + Shift + %', 'Percentage, no decimals'],
        ['Ctrl + Shift + $', 'Currency'],
        ['Ctrl + Shift + !', 'Comma Style (thousands separator)'],
        ['Ctrl + B', 'Bold'],
      ],
      tip: 'Home › Number › Increase Decimal / Decrease Decimal adds or removes one decimal place at a time.',
    },
    {
      title: 'Making data easy to read',
      body: [
        '**Headers stand out:** bold header row with a light fill. Keep to one font and two or three colours.',
        '**Avoid merging:** use **Center Across Selection** instead of Merge. Select the cells, [[Ctrl + 1]] › Alignment › Horizontal: Center Across Selection. It looks the same but doesn’t break sorting or copying.',
        '**Format Painter** copies a look in one click. **Home › Clear › Clear Formats** resets a messy range back to plain.',
      ],
    },
    {
      title: 'Conditional formatting',
      body: [
        'Changes a cell’s look automatically from its value, so problems jump out. Find it on **Home › Conditional Formatting**.',
        '**Highlight Cells Rules:** greater than, less than, between, text contains, duplicates. **Top/Bottom Rules:** top 10, above average. **Data Bars** and **Color Scales** shade by size.',
      ],
      tip: 'Type 95% (with the % sign) when the cells hold percentages: Excel stores 95% as 0.95.',
    },
    {
      title: 'Format as Table (Ctrl + T)',
      body: [
        'Click any cell in your data and press [[Ctrl + T]]. You get banded rows, a styled header and filter buttons in one go.',
        'Tables **grow with your data**: type in the next row or column and it joins the table, so formulas, charts and PivotTables include it.',
        '**Readable formulas:** `=[@Qty]/[@Target]` instead of `=B2/C2`, filled down the whole column automatically.',
        '**Table Design › Total Row** adds a total under the table; each cell has a drop-down for Sum, Average, Count…',
      ],
    },
  ],
  tasks: [
    {
      id: 'dates',
      title: 'Show dates as dates',
      sheet: FMT,
      steps: [
        'The Date column shows `46328`: that’s how Excel stores 2 November 2026.',
        'Select **A4:A8**.',
        'On **Home › Number**, pick **Short Date** from the format box (or use [[Ctrl + 1]] › Date).',
      ],
      hints: ['Dates are numbers counted from 1 Jan 1900. Changing the format only changes how they look.', 'The cells should show 02-Nov-26.'],
      success: 'The value didn’t change, only its look. That’s why you can subtract one date from another.',
      check: ({ sheet }) => {
        const v = sheet(FMT);
        const bad = each(v, 'A4:A8', (a) => (v.cell(a)?.fmt === 'date' ? null : `${a} still shows ${v.text(a)}. Give it a date format.`));
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'comma',
      title: 'Comma Style for quantities',
      sheet: FMT,
      steps: [
        'Select **D4:E9** (Qty and Target, including the totals).',
        'Click **Comma Style** ( **,** ) on Home › Number, or press [[Ctrl + Shift + !]].',
        'Optional: click **Decrease Decimal** twice so whole numbers show without `.00`.',
      ],
      hints: ['Comma Style adds a thousands separator: 1250 becomes 1,250.00.', 'Every cell from D4 to E9 needs the format, totals included.'],
      success: 'Thousands separators make large numbers far quicker to read.',
      check: ({ sheet }) => {
        const v = sheet(FMT);
        const bad = each(v, 'D4:E9', (a) => (v.cell(a)?.fmt === 'number' ? null : `${a} shows ${v.text(a)}. Give it Comma Style too.`));
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'percent',
      title: 'Efficiency as a percentage, 1 decimal',
      sheet: FMT,
      steps: [
        'Select **F4:F9**. They hold results like 0.8909.',
        'Press [[Ctrl + Shift + %]] (or click **%** on Home › Number).',
        'Click **Increase Decimal** once so L02 shows **89.1%**.',
      ],
      hints: ['Percentage with no decimals shows 89%. One more decimal place gives 89.1%.', 'Increase Decimal is the button with .0 → .00 and an arrow pointing left.'],
      success: '89.1% reads far faster than 0.8909, and calculations still use the full value.',
      check: ({ sheet }) => {
        const v = sheet(FMT);
        const bad = each(v, 'F4:F9', (a) => (v.cell(a)?.fmt === 'percent' ? null : `${a} shows ${v.text(a)}. Format it as a percentage.`));
        if (bad) return { pass: false, msg: bad };
        if (v.text('F5') !== '89.1%') return { pass: false, msg: `F5 shows ${v.text('F5')}. Use Increase / Decrease Decimal until it shows 89.1%.` };
        return { pass: true };
      },
    },
    {
      id: 'headers',
      title: 'Style the header and total rows',
      sheet: FMT,
      steps: [
        'Select the headers **A3:F3**. Make them **bold** ([[Ctrl + B]]) and give them a light **Fill Color**.',
        'Select the total row **A9:F9** and make it **bold**.',
      ],
      hints: ['Fill Color is the paint bucket on Home › Font. Pick a light colour so the text stays readable.', 'Cell Styles › Heading or Total also works.'],
      success: 'A clear header and total row show the reader where the data starts and ends.',
      check: ({ sheet }) => {
        const v = sheet(FMT);
        const head = each(v, 'A3:F3', (a) => {
          const s = v.cell(a)?.s;
          if (!s?.bold) return `${a} isn’t bold yet.`;
          return s.bg || (s.fill && s.fill !== 'title') ? null : `${a} needs a fill colour.`;
        });
        if (head) return { pass: false, msg: head };
        const tot = each(v, 'A9:F9', (a) => (v.cell(a)?.s?.bold ? null : `${a} in the total row isn’t bold yet.`));
        return tot ? { pass: false, msg: tot } : { pass: true };
      },
    },
    {
      id: 'center-across',
      title: 'Center the title without merging',
      sheet: FMT,
      steps: [
        'Select **A1:F1**.',
        'Press [[Ctrl + 1]], open the **Alignment** tab and set **Horizontal** to **Center Across Selection**.',
        'The title now sits over the table, and every cell is still its own cell.',
      ],
      hints: ['Merge & Center looks the same but breaks sorting, filtering and copying. Center Across Selection doesn’t.', 'Home › Merge & Center opens the same dialog in this practice.'],
      success: 'Same look as Merge & Center, none of the problems.',
      check: ({ sheet }) => {
        const v = sheet(FMT);
        const bad = each(v, 'A1:F1', (a) => (v.cell(a)?.s?.align === 'centerAcross' ? null : `${a} isn’t set to Center Across Selection yet. Select all of A1:F1 first.`));
        return bad ? { pass: false, msg: bad } : { pass: true };
      },
    },
    {
      id: 'cf-below',
      title: 'Highlight efficiency below 95%',
      sheet: FMT,
      steps: [
        'Select the efficiency results **F4:F8**.',
        '**Home › Conditional Formatting › Highlight Cells Rules › Less Than…**',
        'Type `95%` and keep **Light Red Fill with Dark Red Text**. Click OK.',
      ],
      hints: ['Type the % sign: 95 on its own means 9,500%.', 'Only L02 (89.1%) should turn red.'],
      success: 'Now problems jump out, and the colour updates by itself when the numbers change.',
      check: ({ sheet }) => {
        const v = sheet(FMT);
        const rules = ruleOn(v, 'lt', 'F4:F8');
        if (!rules.length) return { pass: false, msg: 'No “Less Than” rule covers F4:F8 yet.' };
        const r = rules[rules.length - 1];
        if (typeof r.v1 === 'number' && r.v1 >= 90 && r.v1 <= 100) return { pass: false, msg: 'The rule uses 95, which means 9,500%. Edit it to 95% (Conditional Formatting › Clear Rules, then try again).' };
        if (r.v1 !== 0.95) return { pass: false, msg: `The rule highlights values below ${r.v1}. It should be below 95%.` };
        return { pass: true };
      },
    },
    {
      id: 'databars',
      title: 'Data bars on quantities',
      sheet: FMT,
      steps: ['Select **D4:D8**: the five line quantities, not the total.', '**Home › Conditional Formatting › Data Bars**, pick a fill.'],
      hints: ['If the total is included, its long bar squashes the others. Select D4:D8 only.'],
      success: 'Bars compare values at a glance, right inside the cells.',
      check: ({ sheet }) => {
        const v = sheet(FMT);
        const rules = ruleOn(v, 'dataBar', 'D4:D8');
        if (!rules.length) return { pass: false, msg: 'No data bars on D4:D8 yet.' };
        if (rules.every((r) => r.range.r2 >= 8))
          return { pass: false, msg: 'The bars include the total in D9, so the line bars look tiny. Clear the rule (Conditional Formatting › Clear Rules) and select D4:D8 only.' };
        return { pass: true };
      },
    },
    {
      id: 'table',
      title: 'Clear the mess, then Format as Table',
      sheet: TBL,
      steps: [
        'This sheet has messy colours. Select **A1:D6** and choose **Home › Clear › Clear Formats**. (Eff % loses its % look too: that’s fine.)',
        'Click any cell in the data and press [[Ctrl + T]]. Check the range is `$A$1:$D$6` and “My table has headers” is ticked. OK.',
      ],
      hints: ['Clear Formats keeps the values and removes colours, borders and number formats.', 'Ctrl + L does the same as Ctrl + T.'],
      success: 'Banded rows, a header and filter buttons in one go, and the table will grow with your data.',
      check: ({ sheet }) => {
        const v = sheet(TBL);
        const messy = each(v, 'A1:D6', (a) => (v.cell(a)?.s?.bg || v.cell(a)?.s?.fc ? `${a} still has its old colours. Clear Formats first.` : null));
        if (messy) return { pass: false, msg: messy };
        const t = (v.raw.tables ?? [])[0];
        if (!t) return { pass: false, msg: 'There’s no table yet. Click inside the data and press Ctrl + T.' };
        if (!covers(t.range, R('A1:D6'))) return { pass: false, msg: 'The table should cover A1:D6, the header row included.' };
        return { pass: true };
      },
    },
    {
      id: 'table-grow',
      title: 'Watch the table grow',
      sheet: TBL,
      steps: [
        'Click **E1**, type `Gap` and press [[Enter]]. The table takes in the new column.',
        'In **E2**, type `=[@Qty]-[@Target]` and press [[Enter]]. (Or type `=` and click B2, `-`, click C2.)',
        'The formula fills the whole column by itself.',
      ],
      hints: ['[@Qty] means “Qty on this row”.', 'E3 (L02) should show -120.'],
      success: 'A calculated column: one formula, filled down automatically, and it reads like English.',
      check: ({ sheet }) => {
        const v = sheet(TBL);
        const t = (v.raw.tables ?? [])[0];
        if (!t) return { pass: false, msg: 'Make the table first (previous task).' };
        if (t.range.c2 < 4) return { pass: false, msg: 'The table doesn’t include column E yet. Type the header Gap in E1.' };
        for (let i = 0; i < LINES.length; i++) {
          const a = `E${i + 2}`;
          const want = LINES[i][2] - LINES[i][3];
          if (v.value(a) !== want) return { pass: false, msg: `${a} shows “${v.text(a)}”. It should be ${want} (Qty − Target).` };
        }
        return { pass: true };
      },
    },
    {
      id: 'total-row',
      title: 'Add a Total Row',
      sheet: TBL,
      steps: [
        'Click inside the table. The **Table Design** tab appears on the ribbon.',
        'Tick **Total Row**.',
        'Click the total cell under **Qty** (B7), open its drop-down arrow and choose **Sum**.',
      ],
      hints: ['Each Total Row cell has its own drop-down: Sum, Average, Count, Max, Min.', 'The Qty total should be 5,840.'],
      success: 'Total Row uses SUBTOTAL, so it adds only the rows still showing when you filter.',
      check: ({ sheet }) => {
        const v = sheet(TBL);
        const t = (v.raw.tables ?? [])[0];
        if (!t?.totalRow) return { pass: false, msg: 'Turn on Total Row in Table Design first.' };
        const a = `B${t.range.r2 + 2}`;
        if (v.value(a) !== 5840) return { pass: false, msg: `${a} shows “${v.text(a)}”. Pick Sum from its drop-down.` };
        if (!v.formula(a).includes('SUBTOTAL')) return { pass: false, msg: `Use the drop-down in ${a} rather than typing a number.` };
        return { pass: true };
      },
    },
  ],
  build() {
    const d = dateSerial(2026, 11, 2);
    const fmt = sheetFrom(
      FMT,
      [
        [styled('Daily output by line – week 45', { bold: true })],
        [],
        ['Date', 'Line', 'Style', 'Qty', 'Target', 'Eff %'],
        ...LINES.map(([l, st, q, t], i) => [d, l, st, q, t, `=D${i + 4}/E${i + 4}`]),
        ['Total', null, null, '=SUM(D4:D8)', '=SUM(E4:E8)', '=D9/E9'],
      ],
      { colW: { 0: 90 } },
    );
    const messy = ['#FFFF00', '#F4B084', '#00B0F0', '#92D050'];
    const tbl = sheetFrom(TBL, [
      ['Line', 'Qty', 'Target', 'Eff %'].map((h, j) => styled(h, { bg: messy[j], italic: j % 2 === 0, border: true })),
      ...LINES.map(([l, , q, t], i) => [
        styled(l, { bg: i % 2 ? '#FCE4D6' : undefined, fc: '#C00000' }),
        styled(q, { bg: i === 2 ? '#FFC000' : undefined, border: true }),
        styled(t, { fc: '#7030A0' }),
        styled(`=B${i + 2}/C${i + 2}`, { bg: '#E2EFDA', border: true }, { fmt: 'percent', dec: 0 }),
      ]),
    ]);
    return { sheets: [fmt, tbl], active: 0 };
  },
};

export default module3;
