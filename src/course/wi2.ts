import { sections, textOf } from '../word/model';
import { captions, fieldsOf, hfOwner } from '../word/plus';
import type { WordModule } from './types';
import { quizCheck } from './types';
import { captionOf, checkFresh, cover, DAILY, desk, headAt, no, paraWith, reportBody, secOf, tableAfter, withToc, yes } from './wiData';

const quiz = [
  {
    q: 'You need two columns for half a page, then one column again. Which break?',
    options: ['Page break', 'Section break (Continuous)', 'Section break (Next Page)'],
    answer: 1,
    why: 'A continuous section break changes the layout without starting a new page.',
  },
  {
    q: 'Section 2 shows “Same as Previous” in its header. You want a different header there. What first?',
    options: ['Turn off Link to Previous', 'Delete the section break', 'Type over it, only section 2 changes'],
    answer: 0,
    why: 'While the sections are linked, typing in one header changes the other too.',
  },
];

const wi2: WordModule = {
  id: 'wi2',
  num: 2,
  app: 'word',
  course: 'wordi',
  title: 'Long documents',
  tagline: 'Sections, page numbers, captions, cross-references and lists',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Sections and breaks',
      table: {
        head: ['Break', 'Use it to', 'Insert'],
        rows: [
          ['Page break', 'Start the next text on a new page', 'Ctrl + Enter'],
          ['Section: Next Page', 'New page with its own layout or header', 'Layout › Breaks › Next Page'],
          ['Section: Continuous', 'Change columns part-way down a page', 'Layout › Breaks › Continuous'],
          ['Column break', 'Push text to the next column', 'Ctrl + Shift + Enter'],
        ],
      },
      body: ['The classic use is **one landscape page** for a wide table: a Next Page section break before it and one after it, click inside, then **Layout › Orientation › Landscape**.'],
      tip: 'Here the page turns landscape when the cursor is in a landscape section. The status bar shows the section number.',
    },
    {
      title: 'Headers and page numbers by section',
      body: [
        'Double-click the header to open **Header & Footer**. **Different First Page** hides the header on a cover.',
        'Untick **Link to Previous** to give a section its own header and footer.',
        '**Page Number › Format Page Numbers**: i, ii, iii for the front pages, then **Start at 1** for the body.',
      ],
    },
    {
      title: 'Captions and cross-references',
      body: [
        '**References › Insert Caption** numbers tables and figures for you.',
        '**Cross-reference** › Table › **Only label and number** writes “Table 2” in your text as a field.',
        'Add a table earlier, press [[Ctrl + A]] then [[F9]], and every number and reference is right again.',
        '**Insert Table of Figures** lists the captions with their pages.',
      ],
    },
    {
      title: 'Footnotes, contents and moving around',
      body: [
        '**Insert Footnote** ([[Ctrl + Alt + F]]): the number moves with its text. For reports with sources, **Manage Sources** and **Insert Citation** build the bibliography.',
        '**Table of Contents › Custom** sets how many levels show. Update the **entire table** before you send.',
        'Navigation Pane: drag headings to move sections. **View › Split** shows two parts of one document. **Insert › Bookmark** marks a spot you can link to with [[Ctrl + K]].',
      ],
      tip: 'Avoid master documents. One long, well-styled file is more reliable.',
    },
  ],
  tasks: [
    {
      id: 'sections',
      title: 'Give the wide table its own landscape page',
      steps: [
        'Click at the start of the heading **Daily output**. **Layout › Breaks › Next Page**.',
        'Click in the heading **Plan for December**, just after that table. **Layout › Breaks › Next Page** again.',
        'Click in the Daily output section. **Layout › Orientation › Landscape**.',
      ],
      hints: ['The status bar shows Section: 2 when the cursor is in the right place.', 'If the whole report turned landscape, one of the breaks is missing. Undo and add it.'],
      success: 'One landscape page inside a portrait report.',
      check: ({ doc }) => {
        const ss = sections(doc);
        const d = secOf(doc, headAt(doc, DAILY));
        const t = tableAfter(doc, DAILY);
        const p = secOf(doc, headAt(doc, 'Plan for December'));
        const s = secOf(doc, headAt(doc, 'Issues and actions'));
        if (d < 0 || p < 0 || !t) return no('The Daily output part is missing. Undo or reset the document.');
        if (d === s) return no('Put a Next Page section break before the Daily output heading.');
        if (d === p) return no('Put a second Next Page section break before Plan for December.');
        if (secOf(doc, t.i) !== d) return no('The Daily output heading and its table should be in the same section.');
        if (!ss[d].p.landscape) return no('Click in the Daily output section and choose Layout › Orientation › Landscape.');
        if (ss[s].p.landscape || ss[p].p.landscape) return no('Only the Daily output section should be landscape. Set the others back to Portrait.');
        return yes;
      },
    },
    {
      id: 'numbers',
      title: 'Number the front pages i, ii and the body from 1',
      steps: [
        'Click in the heading **Summary**. **Layout › Breaks › Next Page**, so the cover and contents are a section of their own.',
        'Click in the cover. **Insert › Page Number › Format Page Numbers**: choose **i, ii, iii**.',
        'Click in Summary. Format Page Numbers again: **1, 2, 3**, **Start at 1**.',
      ],
      hints: ['The dialog title shows which section you are changing.', 'The footer already has a page number field, so you only change its format.'],
      success: 'The contents page is ii and the report starts on page 1.',
      check: ({ doc }) => {
        const ss = sections(doc);
        const i = secOf(doc, headAt(doc, 'Summary'));
        if (i <= 0) return no('Put a Next Page section break before the Summary heading.');
        if (ss[0].p.fmt !== 'i') return no('Click in the cover and set its page number format to i, ii, iii.');
        if ((ss[i].p.fmt ?? '1') !== '1') return no('Click in Summary and set its page number format to 1, 2, 3.');
        if (ss[i].p.start !== 1) return no('Click in Summary and set the page numbering to Start at 1.');
        return yes;
      },
    },
    {
      id: 'headers',
      title: 'No header on the cover, a chapter name in the body',
      steps: [
        'Click in the cover, then double-click the header. Tick **Different First Page**. Close the header.',
        'Click in Summary and double-click the header. Untick **Link to Previous**.',
        'Delete the header text and insert **Quick Parts › StyleRef: Heading 1**.',
      ],
      hints: ['Do the page number task first: the cover must be its own section.', 'The Header label shows the section number, and “Same as Previous” while it is linked.'],
      success: 'The header shows the chapter you are in, and the cover stays clean.',
      check: ({ doc }) => {
        const ss = sections(doc);
        const i = secOf(doc, headAt(doc, 'Summary'));
        if (i <= 0) return no('Put a Next Page section break before the Summary heading.');
        if (!ss[0].p.first) return no('Click in the cover, open its header and tick Different First Page.');
        if (ss[i].p.link || hfOwner(doc, i) !== i) return no('Click in Summary, open the header and untick Link to Previous.');
        if (!ss[i].p.header.some((r) => r.field === 'styleref')) return no('Put a StyleRef field in the header of the Summary section (Quick Parts › StyleRef: Heading 1).');
        if (ss[0].p.header.some((r) => r.field === 'styleref')) return no('The first section’s header changed too. Undo, untick Link to Previous first, then edit.');
        return yes;
      },
    },
    {
      id: 'captions',
      title: 'Caption the two big tables',
      steps: ['Click in the table under **Output by line**. **References › Insert Caption**, type `Output by line`, above the table.', 'Click in the **Daily output** table and add the caption `Daily output`.'],
      hints: ['Type only the words. Word writes “Table 1 –” for you.', 'The label must be Table, not Figure.'],
      success: 'Table 1 and Table 2, numbered by Word.',
      check: ({ doc }) => {
        for (const [h, w] of [['Output by line', 'Output by line'], [DAILY, 'Daily output']] as const) {
          const t = tableAfter(doc, h);
          if (!t) return no('A table is missing. Undo or reset the document.');
          const c = captionOf(doc, t.i, 'Table');
          if (!c) return no(`Add a Table caption to the table under ${h}.`);
          if (!c.text.toLowerCase().includes(w.toLowerCase())) return no(`The caption of the ${h} table should say “${w}”.`);
        }
        return yes;
      },
    },
    {
      id: 'xref',
      title: 'Point to the table by its number',
      steps: ['Find “The day-by-day figures are in [table].” under Output by line.', 'Select `[table]`. **References › Cross-reference**: type **Table**, **Only label and number**, choose the Daily output caption, **Insert**.'],
      hints: ['Select the brackets too, so they are replaced.', 'Ctrl + F finds the sentence quickly.'],
      success: 'The sentence now says Table 2, and it is a field.',
      check: ({ doc }) => {
        const p = paraWith(doc, 'The day-by-day figures');
        if (!p) return no('The sentence about day-by-day figures is missing. Undo or reset the document.');
        const daily = captions(doc).find((c) => /daily output/i.test(c.text));
        const r = p.runs.find((x) => x.field === 'ref');
        if (!r) return no('Replace [table] with a cross-reference to the Daily output caption.');
        if (!daily || r.arg?.split('|')[0] !== daily.id) return no('The cross-reference points to another table. Delete it and choose the Daily output caption.');
        if (r.arg.split('|')[1] !== 'label') return no('Insert the reference as Only label and number.');
        if (textOf(p.runs).includes('[')) return no('Delete the [table] text that is left.');
        return yes;
      },
    },
    {
      id: 'update',
      title: 'Add an earlier table caption, then update',
      steps: ['The small table under **Summary** has no caption. Add `People by department`.', 'The sentence still says Table 2, but the table is now Table 3.', 'Press [[Ctrl + A]], then [[F9]].'],
      hints: ['Finish the captions and cross-reference tasks first.', 'References › Update All Fields does the same as Ctrl + A and F9.'],
      success: 'Every number and reference is right again.',
      check: ({ doc }) => {
        const t = tableAfter(doc, 'Summary');
        if (!t || !captionOf(doc, t.i, 'Table')) return no('Add a Table caption to the small table under Summary.');
        if (!fieldsOf(doc, 'ref').length) return no('Insert the cross-reference to Daily output first (the task before this one).');
        if (captions(doc).filter((c) => c.label === 'Table').length < 3) return no('All three tables need a caption.');
        return checkFresh(doc);
      },
    },
    {
      id: 'lists',
      title: 'A list of tables, and fresh contents',
      steps: ['Click in the empty line under the contents. **References › Insert Table of Figures › List of Tables**.', 'Update everything once more: [[Ctrl + A]], [[F9]].'],
      hints: ['The empty line is just above the Summary section.', 'Contents and lists are fields too, so F9 updates them.'],
      success: 'Readers find any table from the front page.',
      check: ({ doc }) => {
        const at = doc.blocks.findIndex((b) => b.k === 'toc' && b.of === 'Table');
        if (at < 0) return no('Insert a list of tables: References › Insert Table of Figures › List of Tables.');
        if (at > headAt(doc, 'Summary')) return no('Put the list of tables near the front, under the contents.');
        const b = doc.blocks[at];
        if (b.k === 'toc' && !b.entries.length) return no('The list of tables is empty. Add the captions first, then update.');
        return checkFresh(doc);
      },
    },
    {
      id: 'footnote',
      title: 'Explain a term in a footnote',
      steps: ['Under Downtime, click just after **feeder motor**.', '**References › Insert Footnote** and type a short explanation, such as `The motor that moves fabric under the needle.`'],
      hints: ['Ctrl + Alt + F is the shortcut.', 'The footnote number appears where the cursor was.'],
      success: 'The text stays short, and the detail is there for those who need it.',
      check: ({ doc }) => {
        const p = paraWith(doc, 'feeder motor');
        if (!p) return no('The Downtime paragraph is missing. Undo or reset the document.');
        const f = p.runs.find((r) => r.field === 'fn');
        if (!f) return no('Insert a footnote after “feeder motor” in the Downtime section.');
        if ((f.arg ?? '').trim().length < 8) return no('Write a short explanation in the footnote.');
        return yes;
      },
    },
    {
      id: 'quiz',
      title: 'Check: which break, which header',
      steps: ['Answer the two questions.'],
      hints: ['Look at the table of breaks in the lesson.'],
      success: 'Sections control layout; links control headers.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () =>
    withToc(
      desk('Monthly Production Report – Nov 2026', [...cover(), { k: 'pb' }, { k: 'toc', entries: [] }, { k: 'p', style: 'Normal', runs: [] }, ...reportBody({ tables: true })], {
        header: [{ t: 'Monthly Production Report' }],
        footer: [{ t: 'Page ' }, { t: '', field: 'page' }],
      }),
    ),
};

export default wi2;
