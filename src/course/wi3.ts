import { paras, textOf, type Block, type TableBlock } from '../word/model';
import { cellText, controls } from '../word/plus';
import type { WordModule } from './types';
import { desk, did, headAt, no, tableAfter, yes } from './wiData';
import { B, H1, SIGNOFF, T } from './wordData';

const RAW = ['Reason\tMinutes\tStops', 'Machine downtime\t390\t4', 'Style changeover\t245\t6', 'Waiting for fabric\t180\t5', 'No operator\t95\t3', 'Quality check\t310\t9'];

const longTable = (): TableBlock => ({
  k: 'table',
  header: true,
  banded: true,
  tstyle: 'grid',
  rows: [
    ['Date', 'Line', 'Reason', 'Minutes'],
    ...Array.from({ length: 34 }, (_, i) => [`${2 + Math.floor(i / 2)} Nov`, `L0${1 + (i % 5)}`, ['Machine downtime', 'Style changeover', 'Waiting for fabric', 'Quality check'][i % 4], String(12 + ((i * 17) % 60))]),
  ].map((r) => r.map((t, c) => ({ runs: [{ t }], ...(c === 3 ? { align: 'right' as const } : {}) }))),
});

const reasons = (doc: Parameters<typeof headAt>[0]) => tableAfter(doc, 'Reasons for lost time');

const wi3: WordModule = {
  id: 'wi3',
  num: 3,
  app: 'word',
  course: 'wordi',
  title: 'Tables, graphics & fields',
  tagline: 'Tables that behave, pictures that stay put, fields and a form',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Tables that behave',
      body: [
        '**Insert › Table › Convert Text to Table** turns tab-separated lines into a table.',
        '**Table Layout › Sort** orders the rows. **Formula** `=SUM(ABOVE)` adds a column; update it with [[F9]].',
        'Long tables: tick **Repeat Header Rows**, and untick **Allow row to break across pages**. **AutoFit to Window** fills the page width.',
      ],
      tip: 'For real calculations use Excel, then paste or link the table.',
    },
    {
      title: 'Pictures that stay where you put them',
      body: [
        '**In Line with Text** is the safest choice. **Top and Bottom** suits wide figures with captions.',
        'A floating picture has an **anchor**: it moves with that paragraph. **Position** places it relative to the margin, and **Lock anchor** ties it to its paragraph.',
        'The **Selection Pane** ([[Alt + F10]]) selects, hides and reorders overlapping objects.',
      ],
    },
    {
      title: 'Fields and Quick Parts',
      body: ['A field is a small formula in the text. Insert one with **Insert › Quick Parts**. Never type a date, file name or page number into a header.'],
      table: {
        head: ['Field code', 'Shows'],
        rows: [
          ['{ DATE \\@ "d MMMM yyyy" }', 'Today’s date'],
          ['{ FILENAME }', 'The file name'],
          ['{ PAGE } of { NUMPAGES }', 'Page 3 of 12'],
          ['{ STYLEREF "Heading 1" }', 'The current chapter'],
        ],
      },
      keys: [
        ['Alt + F9', 'Show or hide all field codes'],
        ['F9', 'Update the selected fields'],
        ['F3', 'Insert the Quick Part whose name you just typed'],
      ],
    },
    {
      title: 'Fillable forms',
      body: [
        'The **Developer** tab has content controls: Plain Text, Drop-Down List, Date Picker, Check Box. In Word, turn the tab on in **File › Options › Customize Ribbon**.',
        '**Properties** gives a control its title, choices and instruction text.',
        '**Restrict Editing › Filling in forms › Start Enforcing** lets people fill in the controls and nothing else.',
      ],
      tip: 'To collect answers from many people, use Microsoft Forms. Word forms suit papers that are printed or signed.',
    },
  ],
  tasks: [
    {
      id: 'convert',
      title: 'Turn text into a table',
      steps: ['Under **Reasons for lost time**, select the six lines from `Reason` to `Quality check`.', '**Insert › Table › Convert Text to Table**.'],
      hints: ['Drag from the start of “Reason” to the end of the “Quality check” line.', 'The columns are separated by tabs. Show ¶ to check where the lines end.'],
      success: 'Three columns and six rows, with no retyping.',
      check: ({ doc }) => {
        const t = reasons(doc);
        const next = headAt(doc, 'Stops in November');
        if (!t || t.i > next) return no('Select the six lines and use Insert › Table › Convert Text to Table.');
        if (t.t.rows[0].length !== 3 || t.t.rows.length < 6) return no('The table should have 3 columns and 6 rows. Undo and select all six lines.');
        return yes;
      },
    },
    {
      id: 'sort',
      title: 'Sort it and add a total',
      steps: [
        'Click in the new table. **Table Layout › Sort**: by **Minutes**, **Descending**.',
        'Add a row at the bottom and type `Total` in the first cell.',
        'Click in the Minutes cell of that row. **Table Layout › Formula**, `=SUM(ABOVE)`.',
      ],
      hints: ['Tab in the last cell adds a row.', 'The formula adds the numbers directly above it, so the row must be the last one.'],
      success: 'The biggest reason is on top, and Word did the sum: 1,220 minutes.',
      check: ({ doc }) => {
        const t = reasons(doc)?.t;
        if (!t || t.rows[0].length !== 3) return no('Convert the text to a table first.');
        const body = t.rows.slice(1).filter((_, i) => !/^total/i.test(cellText(t, i + 1, 0)) && cellText(t, i + 1, 0));
        const mins = body.map((r) => Number(textOf(r[1].runs)));
        if (mins.length < 5 || mins.some((m, i) => i > 0 && m > mins[i - 1])) return no('Sort the table by Minutes, Descending.');
        const last = t.rows.length - 1;
        if (!/^total/i.test(cellText(t, last, 0))) return no('Add a last row that starts with Total.');
        const f = t.rows[last][1].runs.find((r) => r.field === 'formula');
        if (!f) return no('Put the formula =SUM(ABOVE) in the Minutes cell of the Total row.');
        if (f.t.replace(',', '') !== '1220') return no('The total should be 1,220. Update the field with F9, or check the numbers above.');
        return yes;
      },
    },
    {
      id: 'long',
      title: 'Prepare the long table',
      steps: ['Click in the table under **Stops in November**.', 'On **Table Layout**, click **Repeat Header Rows** and untick **Allow row to break across pages**.', 'Tick **AutoFit to Window**.'],
      hints: ['The Table Layout tab shows only while the cursor is in a table.'],
      success: 'Every page starts with the headings, and no row is cut in half.',
      check: ({ doc }) => {
        const t = tableAfter(doc, 'Stops in November')?.t;
        if (!t) return no('The long table is missing. Undo or reset the document.');
        if (!t.repeat) return no('Turn on Repeat Header Rows for the Stops in November table.');
        if (!t.noBreak) return no('Untick Allow row to break across pages for the Stops in November table.');
        if (!t.fit) return no('Tick AutoFit to Window for the Stops in November table.');
        return yes;
      },
    },
    {
      id: 'picture',
      title: 'Pin the chart in place',
      steps: ['Click the chart picture. **Picture Format › Wrap Text › Top and Bottom**.', '**Position › Centered relative to margin**.', 'Tick **Lock anchor**.'],
      hints: ['Position works on floating pictures, so change the wrapping first.'],
      success: 'The chart sits in the middle and stays with its paragraph.',
      check: ({ doc }) => {
        const p = doc.blocks.find((b): b is Extract<Block, { k: 'img' }> => b.k === 'img');
        if (!p) return no('The chart picture is missing. Undo or reset the document.');
        if (p.wrap !== 'topBottom') return no('Set the chart’s wrapping to Top and Bottom.');
        if (p.pos !== 'center') return no('Set the chart’s position to Centered relative to margin.');
        if (!p.lock) return no('Tick Lock anchor for the chart.');
        return yes;
      },
    },
    {
      id: 'fields',
      title: 'A footer that fills itself in',
      steps: ['Double-click the footer. **Quick Parts › FileName**.', 'Type a space, then **Quick Parts › Date**. Close the footer.', 'Press [[Alt + F9]] to see the codes, and again to hide them.'],
      hints: ['Click in the document text before Alt + F9.', 'Both fields are in the Quick Parts menu on the Header & Footer tab.'],
      success: 'Rename the file or print it tomorrow: the footer is still right.',
      check: (ctx) => {
        const f = ctx.doc.footer;
        if (!f.some((r) => r.field === 'filename')) return no('Insert the FileName field in the footer (Quick Parts › FileName).');
        if (!f.some((r) => r.field === 'date')) return no('Insert the Date field in the footer (Quick Parts › Date).');
        if (!did(ctx, 'codes')) return no('Press Alt + F9 to look at the field codes, then press it again.');
        return yes;
      },
    },
    {
      id: 'parts',
      title: 'Save the sign-off as a Quick Part',
      steps: ['Select the paragraph under **Sign-off**. **Insert › Quick Parts › Save Selection to Quick Part Gallery**, name `signoff`.', 'On the empty line under **Second approval**, type `signoff` and press [[F3]].'],
      hints: ['Select the whole sentence, from Prepared to Manager.', 'The name must be alone on its line. You can also choose it from the Quick Parts menu.'],
      success: 'Any standard text is now one word and one key away.',
      check: (ctx) => {
        const { doc } = ctx;
        const part = doc.parts?.find((p) => p.name.toLowerCase() === 'signoff');
        if (!part) return no('Save the sign-off paragraph as a Quick Part named signoff.');
        if (!part.blocks.some((b) => b.k === 'p' && textOf(b.runs).includes('Prepared by'))) return no('The Quick Part doesn’t hold the sign-off sentence. Select the sentence and save it again with the same name.');
        const at = headAt(doc, 'Second approval');
        const end = headAt(doc, 'Gemba walk form');
        if (!doc.blocks.slice(at, end).some((b) => b.k === 'p' && textOf(b.runs).includes('Prepared by'))) return no('Insert the signoff Quick Part under Second approval (type signoff, then F3).');
        return yes;
      },
    },
    {
      id: 'form',
      title: 'Build the Gemba walk form',
      steps: [
        'After **Area:**, insert **Developer › Drop-Down List**. Open its **Properties**: title `Area`, items `Cutting`, `Sewing`, `Finishing`.',
        'After **Date:**, insert a **Date Picker**, title `Date`.',
        'After **Finding:**, insert **Plain Text**, title `Finding`. After **Closed:**, insert a **Check Box**.',
      ],
      hints: ['Click a control you just added to open its Properties.', 'Type one list item per line. Right-click a control to change its Properties later.'],
      success: 'A form with choices instead of free typing.',
      check: ({ doc }) => {
        const inLine = (label: string) => paras(doc).find((p) => textOf(p.runs).startsWith(label));
        const types = { 'Area:': 'list', 'Date:': 'date', 'Finding:': 'text', 'Closed:': 'check' } as const;
        for (const [label, type] of Object.entries(types)) {
          const p = inLine(label);
          if (!p) return no('A line of the form is missing. Undo or reset the document.');
          const c = controls({ ...doc, blocks: [p] });
          if (!c.some((x) => x.type === type)) return no(`Add the right control after “${label}”: ${{ list: 'Drop-Down List', date: 'Date Picker', text: 'Plain Text', check: 'Check Box' }[type]}.`);
          if (type === 'list' && !['Cutting', 'Sewing', 'Finishing'].every((i) => c.some((x) => x.items?.some((y) => y.toLowerCase() === i.toLowerCase())))) return no('Give the Area list its three items: Cutting, Sewing and Finishing.');
          if (type !== 'check' && !c.some((x) => x.title)) return no(`Give the control after “${label}” a title in Properties.`);
        }
        return yes;
      },
    },
    {
      id: 'protect',
      title: 'Lock the form and fill it in',
      steps: ['Do this last. **Developer › Restrict Editing**: choose **Filling in forms**, then **Yes, Start Enforcing Protection**.', 'Fill in the form: choose an area and a date.', 'Try to type anywhere else: you can’t.'],
      hints: ['Stop Protection in the same pane opens the document again.', 'Click a control to fill it in.'],
      success: 'People can only touch the parts you want them to fill in.',
      check: ({ doc }) => {
        if (doc.protect !== 'forms') return no('Start enforcing Filling in forms in the Restrict Editing pane.');
        const cs = controls(doc);
        if (!cs.some((c) => c.type === 'list' && c.value)) return no('Fill in the form: choose an area from the list.');
        if (!cs.some((c) => c.type === 'date' && c.value)) return no('Fill in the form: choose a date.');
        return yes;
      },
    },
  ],
  build: () =>
    desk('Lost time report – Nov 2026', [
      T('Lost Time Report – November 2026'),
      H1('Reasons for lost time'),
      B('Minutes lost on all lines, by reason.'),
      ...RAW.map((t) => B(t, 0)),
      H1('Stops in November'),
      longTable(),
      H1('Trend'),
      B('Output compared with target for the five lines.'),
      { k: 'img', pic: 'chart', alt: 'Bar chart of output by line with a target line', wrap: 'inline', w: 55 },
      B('Line 2 is the only line far below its target.'),
      H1('Sign-off'),
      B(SIGNOFF),
      H1('Second approval'),
      { k: 'p', style: 'Normal', runs: [] },
      H1('Gemba walk form'),
      B('Area: '),
      B('Date: '),
      B('Finding: '),
      B('Closed: '),
    ]),
};

export default wi3;
