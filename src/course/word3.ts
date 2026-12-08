import { newDoc, p, paras, textOf, type Block, type Para } from '../word/model';
import { checkList, checkSpacing, checkStyles, CHANGEOVER, DOWNTIME, FIG_LINES, HIGHLIGHTS, OUTPUT_INTRO, paraText, phraseIs, PLAN, SIGNOFF, SUMMARY, TITLE } from './wordData';
import { quizCheck, type QuizQuestion, type WordModule } from './types';

const fix = (s: string) => s.replace(/\bLine 1(?!\d)/g, 'L01');
const FIGS = ['57,650', '58,000', '6.5 hours'];

const STYLES: QuizQuestion[] = [
  {
    q: 'Why apply Heading 1 instead of making a heading bold and bigger by hand?',
    options: ['It looks the same, so there is no difference', 'The heading appears in the Navigation pane and the contents, and every heading can be changed at once', 'Bold text can’t be printed'],
    answer: 1,
    why: 'Styles give you navigation, an automatic contents page and one place to change the look.',
  },
  {
    q: 'What should make the gap between paragraphs?',
    options: ['An empty paragraph (press Enter twice)', 'Space After in the paragraph settings, e.g. 6 pt', 'A row of spaces'],
    answer: 1,
    why: 'Space After gives even gaps that never end up at the top of a page.',
  },
  {
    q: 'In Word for the web you can’t drag a heading in the Navigation pane. How do you move a section?',
    options: ['Retype it in the new place', 'Select the heading and its text, cut (Ctrl + X) and paste (Ctrl + V) it in the new place', 'You can’t move sections in the browser'],
    answer: 1,
    why: 'Cut and paste moves the whole section. On desktop (and in this practice) you can also drag it in the Navigation pane.',
  },
];

const word3: WordModule = {
  id: 'w3',
  num: 3,
  app: 'word',
  course: 'word',
  title: 'Formatting & styles',
  tagline: 'Text and paragraph formatting, lists, and the most important Word skill: styles',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Formatting text',
      keys: [
        ['Ctrl + B / Ctrl + I / Ctrl + U', 'Bold, italic, underline'],
        ['Ctrl + ] / Ctrl + [', 'Bigger / smaller text'],
        ['Shift + F3', 'Change case: UPPER, lower, Title'],
        ['Ctrl + Space', 'Clear text formatting'],
      ],
      body: ['Body text in Calibri 11. Bold for key words, italic for names of documents. Font colour for one accent only. Highlight is for draft notes: remove it before sending.'],
      tip: 'Keep it simple: one font, two or three sizes, one accent colour. Use bold for emphasis, not underline, which looks like a link.',
    },
    {
      title: 'Formatting paragraphs',
      body: ['Paragraph settings apply to the whole paragraph: just click inside it. Left alignment is easiest to read; centre titles only.'],
      table: {
        head: ['Setting', 'Where', 'Good default'],
        rows: [
          ['Line spacing', 'Home › Line Spacing', '1.0 – 1.15'],
          ['Space after', 'Layout › Spacing After, or the Line Spacing menu', '6 pt after paragraphs: no empty lines'],
          ['Indent', 'Home › Increase / Decrease Indent', 'Indents, not spaces or tabs'],
        ],
      },
    },
    {
      title: 'Bullets and numbering',
      body: [
        '**Home › Bullets** or **Numbering**, or type `1.` or `-` and a space.',
        'Enter adds the next item; Enter twice ends the list. **Tab** moves an item down a level; **Shift + Tab** moves it up.',
        'Never type numbers or bullet symbols by hand: they don’t renumber when items move.',
      ],
    },
    {
      title: 'Styles: the most important Word skill',
      body: [
        '**Home › Styles**: click inside a paragraph, then click a style. Title for the title, Heading 1 for sections, Heading 2 for sub-sections, Normal for body text.',
        'Headings appear in **View › Navigation Pane**: click to jump, drag to move a whole section (desktop; in the browser, cut and paste).',
        'A contents page is built from headings automatically, and changing a style once updates every heading (desktop: right-click the style › Modify).',
      ],
      keys: [
        ['Ctrl + Alt + 1', 'Heading 1'],
        ['Ctrl + Alt + 2', 'Heading 2'],
        ['Ctrl + Shift + N', 'Normal'],
      ],
    },
  ],
  tasks: [
    {
      id: 'styles',
      title: 'Apply Title, Heading 1 and Heading 2',
      steps: [
        'Click in the first line and choose **Title** in Home › Styles.',
        'Apply **Heading 1** to the six section names: Summary, Output by line, Highlights, Issues and actions, Plan for December, Sign-off.',
        'Apply **Heading 2** to the two sub-sections: Downtime and Changeovers.',
      ],
      hints: ['Click inside a paragraph first: a style applies to the whole paragraph.', 'Shortcuts: Ctrl + Alt + 1 for Heading 1, Ctrl + Alt + 2 for Heading 2.'],
      success: 'Every heading is now real structure: the Navigation pane and a contents page can use it.',
      check: ({ doc }) => checkStyles(doc),
    },
    {
      id: 'move',
      title: 'Move Highlights above Output by line',
      steps: ['Open **View › Navigation Pane**.', 'Drag **Highlights** onto **Output by line**: the whole section moves above it.'],
      hints: ['Headings only appear in the pane once they use Heading styles (task 1).', 'In Word for the web, select the heading and its paragraphs, cut, and paste them above Output by line.'],
      success: 'The heading moved with all its text: that is what sections are for.',
      check: ({ doc }) => {
        const ps = paras(doc);
        const at = (t: string) => doc.blocks.findIndex((b) => b.k === 'p' && paraText(b) === t);
        const hi = at('Highlights');
        const out = at('Output by line');
        if (hi < 0 || out < 0) return { pass: false, msg: 'Keep the Highlights and Output by line headings.' };
        if (hi > out) return { pass: false, msg: 'Highlights is still below Output by line. Drag it up in the Navigation pane.' };
        const first = ps.find((b) => paraText(b).startsWith(HIGHLIGHTS[0].slice(0, 20)));
        const fi = first ? doc.blocks.indexOf(first) : -1;
        if (fi < hi || fi > out) return { pass: false, msg: 'The Highlights text should move with its heading.' };
        return { pass: true };
      },
    },
    {
      id: 'spacing',
      title: '6 pt after, and no empty lines',
      steps: [
        'Turn on **Show/Hide ¶** to see the empty paragraphs.',
        'Delete every empty paragraph (click on the ¶ and press Backspace).',
        'Select all the body text ([[Ctrl + A]] is fine) and set **Layout › Spacing After** to **6 pt** (or Home › Line Spacing › Add Space After Paragraph).',
      ],
      hints: ['An empty paragraph shows as a ¶ on its own line.', 'Ctrl + A then Spacing After 6 pt sets every paragraph at once.'],
      success: 'Even gaps from Space After: they never end up at the top of a page.',
      check: ({ doc }) => checkSpacing(doc),
    },
    {
      id: 'lists',
      title: 'Bulleted and numbered lists',
      steps: ['Select the four Highlights paragraphs and click **Home › Bullets**.', 'Select the three Plan for December paragraphs and click **Home › Numbering**.'],
      hints: ['Drag down the left margin to select several lines at once.', 'Numbering is for steps in order; bullets for items in any order.'],
      success: 'Real lists renumber themselves when items move.',
      check: ({ doc }) => {
        const a = checkList(doc, HIGHLIGHTS.map(fix), 'bullet');
        if (!a.pass) return a;
        return checkList(doc, PLAN.map(fix), 'number');
      },
    },
    {
      id: 'bold',
      title: 'Bold the key figures',
      steps: ['In the Summary, make **57,650**, **58,000** and **6.5 hours** bold ([[Ctrl + B]]).'],
      hints: ['Double-click a number to select it; for “6.5 hours”, drag over both words.'],
      success: 'Bold makes the numbers a reader looks for stand out.',
      check: ({ doc }) => {
        const s = paras(doc).find((b) => textOf(b.runs).startsWith('Output for the month'));
        if (!s) return { pass: false, msg: 'The Summary paragraph is missing. Undo or reset the document.' };
        const missing = FIGS.find((f) => !phraseIs({ ...doc, blocks: [s] }, f, (r) => !!r.b));
        if (missing) return { pass: false, msg: `Make “${missing}” bold in the Summary.` };
        return { pass: true };
      },
    },
    {
      id: 'quiz',
      title: 'Quick check: styles',
      steps: ['Answer the three questions.'],
      hints: ['Think about what Word can do with a heading that bold text can’t.'],
      success: 'Styles are what make a long document easy to work with.',
      quiz: STYLES,
      check: ({ answers }) => quizCheck('quiz', STYLES, answers),
    },
  ],
  build: () => {
    const E = (): Para => p('');
    const N = (t: string) => p(t);
    const BOLD = (t: string): Para => ({ k: 'p', style: 'Normal', runs: [{ t, b: true }] });
    const blocks: Block[] = [
      { k: 'p', style: 'Normal', runs: [{ t: TITLE, b: true, size: 16 }] },
      E(),
      N('Prepared for the weekly production meeting.'),
      E(),
      BOLD('Summary'),
      N(SUMMARY),
      E(),
      BOLD('Output by line'),
      N(fix(OUTPUT_INTRO)),
      ...FIG_LINES.map(N),
      E(),
      BOLD('Highlights'),
      ...HIGHLIGHTS.map((h) => N(fix(h))),
      E(),
      BOLD('Issues and actions'),
      E(),
      BOLD('Downtime'),
      N(DOWNTIME),
      E(),
      BOLD('Changeovers'),
      N(CHANGEOVER),
      E(),
      BOLD('Plan for December'),
      ...PLAN.map((x) => N(fix(x))),
      E(),
      BOLD('Sign-off'),
      N(SIGNOFF),
    ];
    return newDoc(blocks);
  },
};

export default word3;
