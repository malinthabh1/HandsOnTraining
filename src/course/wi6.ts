import { paras, sections, textOf } from '../word/model';
import { builtIn, captions, controls, fieldsOf, hfOwner, inspect } from '../word/plus';
import type { WordModule } from './types';
import { quizCheck } from './types';
import { captionOf, checkFresh, cover, DAILY, desk, did, headAt, no, NOTES, paraWith, reportBody, secOf, tableAfter, withToc, yes } from './wiData';
import { B } from './wordData';

const P1 = 'December plan – first version.docx';
const P2 = 'December plan – final version.docx';

const quiz = [
  {
    q: 'What changed about Line 2 in the final version?',
    options: ['Its target went from 11,000 to 10,500', 'It was moved to another building', 'Its target went from 10,500 to 11,000'],
    answer: 0,
    why: 'Compare shows 11,000 crossed out and 10,500 underlined.',
  },
];

const wi6: WordModule = {
  id: 'wi6',
  num: 6,
  app: 'word',
  course: 'wordi',
  title: 'Final project',
  tagline: 'Turn a rough report into a professional document',
  minutes: 45,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'The practice document is the monthly production report. The text is finished, but everything else is rough: no numbering, no captions, one page layout and a typed footer.',
        'Make it ready for management, using the whole course. Each task checks one part.',
      ],
    },
    {
      title: 'Checklist',
      table: {
        head: ['Step', 'From'],
        rows: [
          ['Your own style, numbered headings, company theme', 'Module 1'],
          ['Clean cover, i and ii in front, then 1, 2, 3', 'Module 2'],
          ['One landscape section for the wide table', 'Module 2'],
          ['Captions and cross-references', 'Module 2'],
          ['Fields in the footer, a sign-off form', 'Module 3'],
          ['Compare, inspect and a PDF with bookmarks', 'Module 5'],
        ],
      },
      tip: 'Add the section breaks before you change headers and page numbers. For mail merge practice, reset Module 4 and merge the letters again.',
    },
  ],
  tasks: [
    {
      id: 'styles',
      title: 'Styles, numbers and theme',
      steps: ['Make a new style for the “Note:” paragraphs and apply it to all three.', 'Number the headings with a multilevel list.', 'Apply the **Company** theme.'],
      hints: ['Choose any name and look for the style.', 'Apply it once, then use F4.'],
      success: 'The whole look now lives in the styles.',
      check: ({ doc }) => {
        const own = Object.keys(builtIn(doc));
        const left = NOTES.filter((n) => {
          const p = paras(doc).find((x) => textOf(x.runs).trim() === n);
          return !p?.cs || own.includes(p.cs) || !doc.styles?.[p.cs];
        });
        if (left.length) return no(`Make your own style and apply it to the “Note:” paragraphs (${left.length} left).`);
        if (!doc.numbered) return no('Number the headings with Home › Multilevel List.');
        if (doc.theme !== 'Company') return no('Apply the Company theme on the Design tab.');
        return yes;
      },
    },
    {
      id: 'front',
      title: 'Cover, front pages and page numbers',
      steps: ['Start a new section at the **Summary** heading.', 'Front section: page numbers i, ii, iii and **Different First Page**.', 'Body: page numbers 1, 2, 3, starting at 1.'],
      hints: ['Layout › Breaks › Next Page with the cursor in Summary.', 'Different First Page is on the Header & Footer tab.'],
      success: 'A clean cover, and the report starts on page 1.',
      check: ({ doc }) => {
        const ss = sections(doc);
        const i = secOf(doc, headAt(doc, 'Summary'));
        if (i <= 0) return no('Put a Next Page section break before the Summary heading.');
        if (ss[0].p.fmt !== 'i') return no('Number the front section i, ii, iii.');
        if (!ss[0].p.first) return no('Tick Different First Page in the front section, so the cover has no header.');
        if ((ss[i].p.fmt ?? '1') !== '1' || ss[i].p.start !== 1) return no('Number the body 1, 2, 3 and start it at 1.');
        return yes;
      },
    },
    {
      id: 'landscape',
      title: 'A landscape page for the wide table',
      steps: ['Give **Daily output** and its table a section of their own.', 'Turn only that section to landscape.', 'Make its header row repeat on every page.'],
      hints: ['You need a break before Daily output and another before Plan for December.', 'Repeat Header Rows is on the Table Layout tab.'],
      success: 'The wide table fits, and the rest stays portrait.',
      check: ({ doc }) => {
        const ss = sections(doc);
        const d = secOf(doc, headAt(doc, DAILY));
        const t = tableAfter(doc, DAILY);
        const before = secOf(doc, headAt(doc, 'Issues and actions'));
        const next = secOf(doc, headAt(doc, 'Plan for December'));
        if (d < 0 || !t) return no('The Daily output part is missing. Undo or reset the document.');
        if (d === before || d === next || secOf(doc, t.i) !== d) return no('Put Next Page section breaks before Daily output and before Plan for December.');
        if (!ss[d].p.landscape) return no('Turn the Daily output section to landscape.');
        if (ss.some((s, i) => i !== d && s.p.landscape)) return no('Only the Daily output section should be landscape.');
        if (!t.t.repeat) return no('Turn on Repeat Header Rows for the Daily output table.');
        return yes;
      },
    },
    {
      id: 'captions',
      title: 'Captions, a reference and a list',
      steps: ['Add a Table caption to all three tables.', 'Replace `[table]` with a cross-reference to the Daily output caption.', 'Insert a **List of Tables** on the front pages, then update every field.'],
      hints: ['The three tables are under Summary, Output by line and Daily output.', 'Ctrl + A, then F9, as the last step.'],
      success: 'Every number in the report looks after itself.',
      check: ({ doc }) => {
        for (const h of ['Summary', 'Output by line', DAILY]) {
          const t = tableAfter(doc, h);
          if (!t || !captionOf(doc, t.i, 'Table')) return no(`Add a Table caption to the table under ${h}.`);
        }
        const t = tableAfter(doc, DAILY)!;
        const cap = captionOf(doc, t.i, 'Table')!;
        const p = paraWith(doc, 'The day-by-day figures');
        if (!p?.runs.some((r) => r.field === 'ref' && r.arg?.split('|')[0] === cap.id)) return no('Replace [table] with a cross-reference to the Daily output caption.');
        if (textOf(p.runs).includes('[')) return no('Delete the [table] text that is left.');
        const at = doc.blocks.findIndex((b) => b.k === 'toc' && b.of === 'Table');
        if (at < 0 || at > headAt(doc, 'Summary')) return no('Insert a List of Tables on the front pages.');
        if (captions(doc).length < 3) return no('All three tables need a caption.');
        return checkFresh(doc);
      },
    },
    {
      id: 'footer',
      title: 'Fields in the footer',
      steps: ['The footer has a typed file name and date. Delete them.', 'Insert the **FileName** and **Date** fields instead. Keep the page number.'],
      hints: ['Double-click the footer, then use Quick Parts.', 'While sections are linked, one change is enough for all of them.'],
      success: 'Nothing in the footer needs typing again.',
      check: ({ doc }) => {
        const ss = sections(doc);
        const f = ss[hfOwner(doc, Math.max(0, secOf(doc, headAt(doc, 'Summary'))))].p.footer;
        for (const [k, n] of [['filename', 'FileName'], ['date', 'Date'], ['page', 'Page']] as const) if (!f.some((r) => r.field === k)) return no(`Put the ${n} field in the footer of the report pages.`);
        if (/draft|november/i.test(f.filter((r) => !r.field).map((r) => r.t).join(''))) return no('Delete the typed file name and date from the footer.');
        return yes;
      },
    },
    {
      id: 'form',
      title: 'A sign-off form',
      steps: ['After **Name:**, add a Plain Text control.', 'After **Date:**, add a Date Picker.', 'After **Approved:**, add a Check Box.'],
      hints: ['The three lines are at the end of the report.', 'All the controls are on the Developer tab.'],
      success: 'The manager clicks and fills in, and changes nothing else.',
      check: ({ doc }) => {
        for (const [label, type, name] of [['Name:', 'text', 'Plain Text'], ['Date:', 'date', 'Date Picker'], ['Approved:', 'check', 'Check Box']] as const) {
          const p = paras(doc).find((x) => textOf(x.runs).startsWith(label));
          if (!p) return no('A line of the sign-off form is missing. Undo or reset the document.');
          if (!controls({ ...doc, blocks: [p] }).some((c) => c.type === type)) return no(`Add a ${name} control after “${label}”.`);
        }
        return yes;
      },
    },
    {
      id: 'compare',
      title: 'Check the plan against its first version',
      steps: ['**Review › Compare**: the first version of the December plan with the final version.', 'Answer the question.'],
      hints: ['Original is the older file.'],
      success: 'You know exactly what management approved.',
      quiz,
      check: (ctx) => {
        if (!did(ctx, 'compare', (d) => d === `${P1}|${P2}`)) return no('Compare the first version (original) with the final version (revised).');
        return quizCheck('compare', quiz, ctx.answers);
      },
    },
    {
      id: 'finish',
      title: 'Inspect and publish',
      steps: ['**File › Inspect Document** and remove what it finds.', 'Add the label **Sensitivity: Internal**.', 'Make a PDF with bookmarks from the headings.'],
      hints: ['The label is in the Info part of the File page.'],
      success: 'A professional report, ready to send. Well done!',
      check: (ctx) => {
        const i = inspect(ctx.doc);
        if (i.comments || i.revisions || i.props) return no('Run Inspect Document and remove the comments and the personal information.');
        if (ctx.doc.label !== 'Internal') return no('Add the sensitivity label Internal on the File page.');
        if (!did(ctx, 'pdfBookmarks')) return no('Make a PDF with “Create bookmarks using: Headings” ticked.');
        if (fieldsOf(ctx.doc, 'ref').some((r) => r.t.startsWith('Error'))) return no('A cross-reference is broken. Fix it and make the PDF again.');
        return yes;
      },
    },
  ],
  build: () => {
    const body = reportBody({ notes: true, tables: true });
    const c = body.findIndex((b) => b.k === 'p' && textOf(b.runs).startsWith('People at work'));
    const at = body[c];
    if (at.k === 'p') body[c] = { ...at, runs: at.runs.map((r) => ({ ...r, cm: 'c1' })) };
    return withToc(
      desk('Production report draft', [...cover(), { k: 'pb' }, { k: 'toc', entries: [] }, { k: 'p', style: 'Normal', runs: [] }, ...body, B('Name: '), B('Date: '), B('Approved: ')], {
        header: [{ t: 'Monthly Production Report' }],
        footer: [{ t: 'Report draft.docx, November 2026. Page ' }, { t: '', field: 'page' }],
        comments: [{ id: 'c1', author: 'Rania Haddad', text: 'Are these numbers from the end of the month?', replies: [{ author: 'Kasun Perera', text: 'Yes, 30 November.' }], resolved: true }],
        props: { author: 'Kasun Perera', company: 'Production Planning' },
        others: [
          { name: P1, paras: ['Plan for December', 'Line 1 keeps its target of 12,000 pieces.', 'Line 2 has a target of 11,000 pieces.', 'The changeover checklist starts on Line 4.'] },
          { name: P2, paras: ['Plan for December', 'Line 1 keeps its target of 12,000 pieces.', 'Line 2 has a target of 10,500 pieces.', 'The changeover checklist starts on Line 4.'] },
        ],
      }),
    );
  },
};

export default wi6;
