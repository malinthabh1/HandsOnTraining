import { newDoc } from '../word/model';
import { B, checkHeaderFooter, checkPicture, checkTable, checkToc, finishedBody, H1S, H2S, headTexts, ran, T, TITLE } from './wordData';
import { quizCheck, type QuizQuestion, type WordModule } from './types';

const LAYOUT: QuizQuestion[] = [
  {
    q: 'A document from a US template prints with the bottom cut off on your office printer. What is the first thing to check?',
    options: ['The font size', 'Layout › Size: A4 instead of Letter', 'The printer’s ink'],
    answer: 1,
    why: 'Many templates default to US Letter. We print on A4.',
  },
  {
    q: 'Which picture layout is the most predictable in a report?',
    options: ['In Line with Text: it moves with the text like a letter', 'Square: text flows around it', 'Behind Text'],
    answer: 0,
    why: 'In line pictures stay where you put them when text above changes.',
  },
  {
    q: 'A table runs over two pages. How do readers see the column headings on page 2?',
    options: ['Copy the header row onto page 2', 'Table Layout › Repeat Header Rows', 'Press Ctrl + Enter before the table'],
    answer: 1,
    why: 'Repeat Header Rows shows the header row at the top of every page the table is on, and keeps it there if the table moves.',
  },
];

const word4: WordModule = {
  id: 'w4',
  num: 4,
  app: 'word',
  course: 'word',
  title: 'Tables, pictures & layout',
  tagline: 'Structure, visuals and a page that prints right',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Tables',
      body: [
        '**Insert › Table**, then drag over the grid for columns × rows. **Tab** moves to the next cell; Tab in the last cell adds a row.',
        '**Table Design**: tick **Header Row**, pick a style. **Table Layout**: insert or delete rows and columns, **Repeat Header Rows** for long tables.',
        'Right-align numbers so the digits line up.',
      ],
      tip: 'Word for the web can’t convert text to a table: insert the table first, then type or paste.',
    },
    {
      title: 'Pictures and icons',
      body: [
        '**Insert › Pictures**: This Device, Stock Images or Online Pictures. **Icons** are under Insert too.',
        'Resize from a corner handle so the picture keeps its proportions.',
        'The **Layout Options** button next to a picture decides how text flows: **In Line with Text** moves like a letter (safest for reports), **Square** lets text flow around, **Top and Bottom** keeps the picture on its own line.',
        'Always add **Alt Text** (right-click › Alt Text): it describes the picture for screen readers.',
      ],
    },
    {
      title: 'Page setup',
      table: {
        head: ['Setting', 'Where', 'Use'],
        rows: [
          ['Size', 'Layout › Size › A4', 'US templates often default to Letter and print badly'],
          ['Margins', 'Layout › Margins › Normal', '2.54 cm suits most documents'],
          ['Orientation', 'Layout › Orientation', 'Portrait for text; Landscape for wide tables'],
          ['Page break', 'Ctrl + Enter', 'A new page cleanly, no Enter-Enter-Enter'],
        ],
      },
      tip: 'One landscape page in a portrait document needs a section break: desktop app only.',
    },
    {
      title: 'Headers, footers and contents',
      body: [
        '**Insert › Header** or **Footer**, or double-click the top or bottom margin. Press Esc or double-click the page to go back.',
        '**Insert › Page Number › Page X of Y** puts page numbers in the footer: they update themselves.',
        '**References › Table of Contents** builds the contents from your Heading styles. After changing headings: **References › Update Table** (or the Update Table button on the contents).',
        'Ctrl + click an entry to jump to that section.',
      ],
    },
  ],
  tasks: [
    {
      id: 'table',
      title: 'Build the output table',
      steps: [
        'Click in the empty line under the figures in **Output by line**.',
        '**Insert › Table**, 4 columns × 6 rows.',
        'Type the headings `Line`, `Output`, `Target`, `% of target`, then the five lines from the figures above. Press [[Tab]] to move between cells.',
        'In **Table Design**, keep **Header Row** ticked. Select the number cells and **Align Right**.',
      ],
      hints: ['Type exactly what the figures say: L01, 12,170, 12,000, 101.4% and so on.', 'Select the number cells by dragging from 12,170 to the last %, then Table Layout › Align Right (or Ctrl + R).'],
      success: 'A real table: columns line up, and screen readers read the header row.',
      check: ({ doc }) => checkTable(doc),
    },
    {
      id: 'picture',
      title: 'Add a picture with alt text',
      steps: [
        'Click in an empty paragraph, then **Insert › Pictures › Stock Images** (or **Insert › Icons**) and insert one.',
        'With the picture selected, use **Layout Options** (⊞) or **Picture Format › Wrap Text** and choose **In Line with Text**.',
        '**Picture Format › Alt Text**: describe the picture in a few words.',
      ],
      hints: ['Click the picture to select it: the Picture Format tab appears.', 'Alt text such as “Bar chart of output by line for November”.'],
      success: 'In line with text and described: it moves with the report and screen readers can read it.',
      check: ({ doc }) => checkPicture(doc),
    },
    {
      id: 'page',
      title: 'A4 with Normal margins',
      steps: ['The document came from a US template. Set **Layout › Size › A4**.', 'Set **Layout › Margins › Normal**.', 'Keep **Portrait**.'],
      hints: ['Both are on the Layout tab, Page Setup group.'],
      success: 'It will print right on our A4 paper.',
      check: ({ doc }) => {
        if (doc.page.size !== 'A4') return { pass: false, msg: 'Set Layout › Size to A4.' };
        if (doc.page.margins !== 'normal') return { pass: false, msg: 'Set Layout › Margins to Normal.' };
        if (doc.page.landscape) return { pass: false, msg: 'Set Layout › Orientation back to Portrait.' };
        return { pass: true };
      },
    },
    {
      id: 'hf',
      title: 'Header and page numbers',
      steps: [
        'Double-click the top margin (or **Insert › Header**) and type `Line Output Report – Nov 2026`.',
        '**Insert › Page Number › Page X of Y (Bottom)**.',
        'Click **Close Header and Footer** (or press Esc).',
      ],
      hints: ['The header is the grey area above the text.', 'Page X of Y updates itself as pages are added.'],
      success: 'Every printed page now says what it is and where it belongs.',
      check: ({ doc }) => checkHeaderFooter(doc),
    },
    {
      id: 'toc',
      title: 'A contents page that stays up to date',
      steps: [
        'Click at the end of the line under the title (“Prepared for…”), then **References › Table of Contents › Automatic Table**.',
        'Rename a heading: for example change **Sign-off** to `Approval`.',
        'Click **References › Update Table** (or Update Table on the contents) and check the new name appears.',
      ],
      hints: ['The contents only list paragraphs with Heading styles.', 'Ctrl + click an entry to jump to that section.'],
      success: 'The contents follow the headings: one click keeps them right.',
      check: (ctx) => {
        const r = checkToc(ctx.doc);
        if (!r.pass) return r;
        const known = new Set([...H1S, ...H2S]);
        if (!headTexts(ctx.doc).some((h) => !known.has(h))) return { pass: false, msg: 'Now rename one heading (e.g. Sign-off to Approval) and update the table.' };
        if (!ran(ctx, 'tocUpdate')) return { pass: false, msg: 'Click References › Update Table after renaming.' };
        return { pass: true };
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: layout',
      steps: ['Answer the three questions.'],
      hints: ['Think about what happens when someone adds text above.'],
      success: 'Tables, pictures and page setup done right print right.',
      quiz: LAYOUT,
      check: ({ answers }) => quizCheck('quiz', LAYOUT, answers),
    },
  ],
  build: () =>
    newDoc([T(TITLE), B('Prepared for the weekly production meeting.'), ...finishedBody({ figures: true }).flatMap((b) => (b.k === 'p' && b.runs[0]?.t.startsWith('L05:') ? [b, B('')] : [b]))], {
      page: { size: 'Letter', margins: 'narrow', landscape: false },
    }),
};

export default word4;
