import { wcmds } from '../word/ctx';
import { accessibilityIssues, allText, newDoc, p, revisions, spellingIssues, type Block, type Para } from '../word/model';
import { checkHeaderFooter, checkList, checkPicture, checkSpacing, checkStyles, checkTable, checkToc, CHANGEOVER, DOWNTIME, FIG_LINES, HIGHLIGHTS, OUTPUT_INTRO, PLAN, ran, SIGNOFF, SUMMARY, TITLE } from './wordData';
import type { WordModule } from './types';

const word6: WordModule = {
  id: 'w6',
  num: 6,
  app: 'word',
  course: 'word',
  title: 'Final project',
  tagline: 'Turn a page of plain text into a finished, shareable monthly report',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'The practice document is the November line output report as it was first typed: no styles, empty lines for spacing, spelling mistakes, old line codes and a US page size.',
        'Turn it into the finished report, using everything from the course. Each task checks one part; do them in any order.',
      ],
    },
    {
      title: 'Checklist',
      table: {
        head: ['Step', 'From'],
        rows: [
          ['Title, Heading 1 and Heading 2 styles; 6 pt after, no empty lines', 'Module 3'],
          ['Fix spelling; standardise “Line 1” to “L01” with Replace (whole words)', 'Module 2'],
          ['Output table, a picture with alt text, bulleted and numbered lists', 'Modules 3–4'],
          ['A4, header, page numbers, a table of contents', 'Module 4'],
          ['A comment, one tracked change, then accept everything', 'Module 5'],
          ['Check Accessibility, then a PDF', 'Module 5'],
        ],
      },
      tip: 'Final check before sending: spelling, Read Aloud, no tracked changes, page numbers, contents updated.',
    },
  ],
  tasks: [
    {
      id: 'styles',
      title: 'Styles and spacing',
      steps: [
        'Apply **Title** to the title, **Heading 1** to the six section names and **Heading 2** to Downtime and Changeovers.',
        'Delete the empty paragraphs and give the body text **6 pt** space after.',
      ],
      hints: ['Show ¶ (Ctrl + Shift + 8) to see the empty paragraphs.', 'Ctrl + A, then Layout › Spacing After 6 pt.'],
      success: 'Structure first: everything else builds on the styles.',
      check: ({ doc }) => {
        const a = checkStyles(doc);
        return a.pass ? checkSpacing(doc) : a;
      },
    },
    {
      id: 'clean',
      title: 'Spelling and line codes',
      steps: ['Fix every spelling mistake (Review › Editor).', 'Replace `Line 1` with `L01` (Find whole words only, so Line 10 stays).'],
      hints: ['Five spelling mistakes.', 'More >> › Find whole words only, then Replace All.'],
      success: 'Clean text and one spelling of every line code.',
      check: ({ doc }) => {
        const s = spellingIssues(doc);
        if (s.length) return { pass: false, msg: `${s.length} spelling mistake${s.length === 1 ? '' : 's'} left, such as “${s[0].word}”.` };
        const text = allText(doc);
        if (/L010/.test(text) || !/Line 10/.test(text)) return { pass: false, msg: 'Keep “Line 10” as it is (Find whole words only).' };
        if (/\bLine 1(?!\d)/.test(text)) return { pass: false, msg: 'There is still “Line 1” in the document. Replace All with L01.' };
        return { pass: true };
      },
    },
    {
      id: 'visuals',
      title: 'Table, picture and lists',
      steps: [
        'Under **Output by line**, insert the 4-column output table with a header row (numbers right-aligned).',
        'Insert a picture or icon, **In Line with Text**, with alt text.',
        'Make the Highlights a **bulleted** list and the Plan a **numbered** list.',
      ],
      hints: ['Table: Insert › Table, 4 × 6, then type with Tab.', 'Picture: Insert › Pictures › Stock Images, then Picture Format › Alt Text.'],
      success: 'The figures are readable at a glance.',
      check: ({ doc }) => {
        for (const r of [checkTable(doc), checkPicture(doc), checkList(doc, HIGHLIGHTS.map(fix), 'bullet'), checkList(doc, PLAN.map(fix), 'number')]) if (!r.pass) return r;
        return { pass: true };
      },
    },
    {
      id: 'layout',
      title: 'A4, header, page numbers and contents',
      steps: ['Set **A4** and **Normal** margins.', 'Header with the report title; **Page X of Y** in the footer.', 'A **table of contents** under the title, up to date.'],
      hints: ['Layout › Size and Margins.', 'Insert › Page Number › Page X of Y; References › Table of Contents.'],
      success: 'It prints right and readers can find their way.',
      check: ({ doc }) => {
        if (doc.page.size !== 'A4' || doc.page.margins !== 'normal' || doc.page.landscape) return { pass: false, msg: 'Set the page to A4, Normal margins, Portrait.' };
        const h = checkHeaderFooter(doc);
        return h.pass ? checkToc(doc) : h;
      },
    },
    {
      id: 'review',
      title: 'Comment, track a change, accept everything',
      steps: [
        'Add a comment somewhere with an **@mention**.',
        'Turn on **Track Changes** and make one edit.',
        '**Accept › Accept All Changes and Stop Tracking**.',
      ],
      hints: ['Review › New Comment, type @ and a name.', 'Accept All Changes and Stop Tracking turns Track Changes off too.'],
      success: 'Reviewed, and nothing half-finished left in the file.',
      check: (ctx) => {
        const { doc, log } = ctx;
        if (!doc.comments.some((c) => c.author === 'You' && /@\p{L}/u.test(c.text))) return { pass: false, msg: 'Add a comment with an @mention.' };
        const on = log.findIndex((e) => e.type === 'cmd' && e.name === 'track' && e.detail === 'on');
        if (on < 0) return { pass: false, msg: 'Turn on Track Changes and make one edit.' };
        if (!wcmds(log.slice(on), 'accept').length) return { pass: false, msg: 'Accept the changes: Review › Accept › Accept All Changes and Stop Tracking.' };
        if (revisions(doc).length) return { pass: false, msg: 'There are still tracked changes. Accept them all.' };
        if (doc.track) return { pass: false, msg: 'Turn Track Changes off before sending.' };
        return { pass: true };
      },
    },
    {
      id: 'final',
      title: 'Final check and PDF',
      steps: ['**Review › Check Accessibility** and fix anything it finds.', '**File › Download as PDF**.'],
      hints: ['No issues means alt text on every picture and a header row on every table.'],
      success: 'Finished: a clear, accessible report, ready to send as a PDF.',
      check: (ctx) => {
        if (!ran(ctx, 'accessibility')) return { pass: false, msg: 'Run Review › Check Accessibility.' };
        const issues = accessibilityIssues(ctx.doc);
        if (issues.length) return { pass: false, msg: `${issues.length} accessibility issue${issues.length === 1 ? '' : 's'} left: ${issues[0].split(':')[0]}.` };
        if (!ran(ctx, 'pdf')) return { pass: false, msg: 'Now File › Download as PDF.' };
        return { pass: true };
      },
    },
  ],
  build: () => {
    const E = (): Para => p('');
    const N = (t: string) => p(t);
    const BOLD = (t: string): Para => ({ k: 'p', style: 'Normal', runs: [{ t, b: true }] });
    const blocks: Block[] = [
      N(TITLE),
      E(),
      N('Prepared for the weekly production meeting.'),
      E(),
      BOLD('Summary'),
      N(SUMMARY.replace('downtime', 'downtme')),
      E(),
      BOLD('Highlights'),
      ...HIGHLIGHTS.map((h) => N(h.replace('met their targets', 'acheived their targets'))),
      E(),
      BOLD('Output by line'),
      N(OUTPUT_INTRO),
      ...FIG_LINES.map(N),
      E(),
      BOLD('Issues and actions'),
      E(),
      BOLD('Downtime'),
      N(DOWNTIME.replace('received', 'recieved')),
      E(),
      BOLD('Changeovers'),
      N(CHANGEOVER.replace('operators', 'operaters')),
      E(),
      BOLD('Plan for December'),
      ...PLAN.map((x) => N(x.replace('schedule', 'shedule'))),
      E(),
      BOLD('Sign-off'),
      N(SIGNOFF),
    ];
    return newDoc(blocks, { page: { size: 'Letter', margins: 'normal', landscape: false } });
  },
};

function fix(s: string) {
  return s.replace(/\bLine 1(?!\d)/g, 'L01');
}

export default word6;
