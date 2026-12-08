import { findPara, PEOPLE } from '../word/ctx';
import { accessibilityIssues, buildToc, newDoc, originalTextOf, pageLayout, paras, revisions, textOf, type Block, type Para, type WordDoc } from '../word/model';
import { B, finishedBody, outputTable, pagesOf, phraseIs, ran, SUMMARY, T, TITLE } from './wordData';
import type { WordModule } from './types';

const RANIA = 'Rania Haddad';
const KASUN = 'Kasun Perera';

const hasMention = (t: string) => PEOPLE.some((p) => t.includes(`@${p}`) || t.includes(`@${p.split(' ')[0]}`));

const word5: WordModule = {
  id: 'w5',
  num: 5,
  app: 'word',
  course: 'word',
  title: 'Review, share & print',
  tagline: 'Comments, Track Changes, sharing, accessibility and PDF',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Comments and @mentions',
      body: [
        'Select text › **Review › New Comment** ([[Ctrl + Alt + M]]).',
        'Type **@** and a name to bring someone in: they get an email with a link to the spot.',
        '**Reply** inside the thread so the conversation stays together, and **Resolve** it when the point is closed.',
      ],
    },
    {
      title: 'Track Changes',
      body: [
        '**Review › Track Changes** (in the browser: the **Editing › Reviewing** switch at the top right). Additions show underlined, deletions crossed out, in each reviewer’s colour.',
        '**Review › Next**, then **Accept** or **Reject** each change. Accept and Reject also have “all changes by” one person.',
        'Before sending outside the company, check that no tracked changes or comments are left, and turn Track Changes off.',
      ],
    },
    {
      title: 'Share and work together',
      body: [
        '**Share › Specific people**, then **Can edit** or **Can view**. Send the link, not an attachment, so everyone works on one version.',
        'Several people can edit at once. **File › Version History** shows and restores earlier versions.',
        '**Review › Check Accessibility** lists missing alt text, tables without a header row and other problems.',
      ],
    },
    {
      title: 'Save as PDF and print',
      body: [
        'Browser: **File › Download as PDF** (or Print to PDF). Desktop: File › Save a Copy › PDF. Check the PDF before sending it.',
        '**Ctrl + P** shows every page. Print only what you need: Pages `2-3` or `2`.',
      ],
      tip: 'Final check before sending: spelling, Read Aloud, no tracked changes, page numbers, contents updated.',
    },
  ],
  tasks: [
    {
      id: 'comment',
      title: 'Comment and @mention',
      steps: [
        'In the **Downtime** section, select **6.5 hours**.',
        '**Review › New Comment** ([[Ctrl + Alt + M]]).',
        'Type `@` and pick a name (your partner, or Kasun), then a short question such as “can you confirm these hours?”. Click **Post**.',
      ],
      hints: ['Select both “6.5” and “hours” before New Comment.', 'After @, keep typing a name or press Tab to take the first suggestion.'],
      success: 'The person you mentioned would get an email that opens the report at this spot.',
      check: ({ doc }) => {
        const mine = doc.comments.filter((c) => c.author === 'You' && c.text.trim());
        if (!mine.length) return { pass: false, msg: 'Add a comment on “6.5 hours” (Review › New Comment) and post it.' };
        const on = mine.filter((c) => paras(doc).some((b) => textOf(b.runs).includes('6.5 hours') && phraseIs({ ...doc, blocks: [b] }, '6.5 hours', (r) => r.cm === c.id)));
        if (!on.length) return { pass: false, msg: 'Your comment should be on “6.5 hours”: select the whole phrase first.' };
        if (!on.some((c) => hasMention(c.text))) return { pass: false, msg: 'Mention someone in the comment: type @ and pick a name.' };
        return { pass: true };
      },
    },
    {
      id: 'reply',
      title: 'Reply to Rania and resolve',
      steps: ['Open **Comments** (top right). Rania asked a question about the Summary.', 'Reply to it, for example “Added below: downtime on L02.”', 'Click **Resolve thread**.'],
      hints: ['Click Rania’s comment card to see the Reply box.', 'Resolve keeps the thread but hides it from the margin.'],
      success: 'Replies keep the conversation in one place; resolving closes it without losing it.',
      check: ({ doc }) => {
        const c = doc.comments.find((x) => x.author === RANIA);
        if (!c) return { pass: false, msg: 'Rania’s comment is missing. Reset the document to get it back.' };
        if (!c.replies.some((r) => r.author === 'You' && r.text.trim())) return { pass: false, msg: 'Reply to Rania’s comment first.' };
        if (!c.resolved) return { pass: false, msg: 'Now resolve Rania’s thread.' };
        return { pass: true };
      },
    },
    {
      id: 'track',
      title: 'Track a correction',
      steps: [
        'Turn on **Review › Track Changes** (or switch **Editing** to **Reviewing** at the top right).',
        'In the Summary, the total should be **57,650**, not 57,560. Select `57,560` and type `57,650`.',
        'See the old number crossed out and the new one underlined.',
      ],
      hints: ['Check the status bar says Track Changes: On before you edit.', 'If you edited with tracking off, undo (Ctrl + Z), turn it on and edit again.'],
      success: 'The author sees exactly what you changed and can accept or reject it.',
      check: ({ doc }) => {
        const b = findPara(doc, 'Output for the month');
        if (!b) return { pass: false, msg: 'The Summary paragraph is missing. Undo or reset the document.' };
        if (!textOf(b.runs).includes('57,650')) return { pass: false, msg: 'Change 57,560 to 57,650 in the Summary.' };
        if (!originalTextOf(b.runs).includes('57,560') || !b.runs.some((r) => r.ins === 'You' || r.del === 'You'))
          return { pass: false, msg: 'The change isn’t tracked. Undo it, turn on Track Changes, and edit again.' };
        return { pass: true };
      },
    },
    {
      id: 'kasun',
      title: 'Accept or reject Kasun’s changes',
      steps: [
        'Kasun edited the report with Track Changes on: three changes, in Downtime, Changeovers and Sign-off.',
        'Use **Review › Next** to go to each of his changes, then **Accept** or **Reject** it.',
        'Or use **Accept › Accept All Changes by Kasun Perera**.',
      ],
      hints: ['Hover the Accept and Reject menus: they have one-change and all-changes options.', 'Your own tracked change from the last task can stay.'],
      success: 'Every change has a decision. Nothing of Kasun’s is left half-done.',
      check: ({ doc }) => {
        const left = revisions(doc).filter((r) => r.author === KASUN);
        if (left.length) return { pass: false, msg: `Kasun still has ${left.length} tracked change${left.length === 1 ? '' : 's'} to accept or reject.` };
        return { pass: true };
      },
    },
    {
      id: 'share',
      title: 'Share as Can view',
      steps: ['Click **Share** (top right).', 'Type your partner’s name, set **Can view**, and click **Send**.'],
      hints: ['A practice dialog: nothing is sent. Type a name like Partner, not an email address.'],
      success: 'They can read and comment, but not change the report.',
      check: (ctx) => {
        if (!ran(ctx, 'share')) return { pass: false, msg: 'Open Share and send it to your partner.' };
        if (!ran(ctx, 'share', (d) => d.startsWith('view|'))) return { pass: false, msg: 'Set the permission to Can view, then send.' };
        return { pass: true };
      },
    },
    {
      id: 'access',
      title: 'Check Accessibility and fix the issues',
      steps: ['**Review › Check Accessibility**.', 'Click each issue to go to it, and fix it (alt text for the chart picture, a header row for the table).', 'Done when the pane says no issues were found.'],
      hints: ['Alt text: select the picture › Picture Format › Alt Text.', 'Header row: click in the table › Table Design › Header Row.'],
      success: 'People who use screen readers can follow the whole report.',
      check: (ctx) => {
        if (!ran(ctx, 'accessibility')) return { pass: false, msg: 'Run Review › Check Accessibility.' };
        const issues = accessibilityIssues(ctx.doc);
        if (issues.length) return { pass: false, msg: `${issues.length} accessibility issue${issues.length === 1 ? '' : 's'} left: ${issues[0].split(':')[0]}.` };
        return { pass: true };
      },
    },
    {
      id: 'pdf',
      title: 'A PDF of the report pages',
      steps: ['Page 1 is the title and contents. Check the status bar for the number of pages.', '**File › Download as PDF**, choose **Pages** and type the report pages, e.g. `2-3`.', 'Click **Download**.'],
      hints: ['The report starts on page 2 (after the page break) and runs to the last page.', 'Type the range with a hyphen: 2-3.'],
      success: 'A read-only copy of exactly the pages people need.',
      check: (ctx) => {
        const pdfs = ctx.log.filter((e) => e.type === 'cmd' && e.name === 'pdf');
        if (!pdfs.length) return { pass: false, msg: 'Use File › Download as PDF (or Print with Microsoft Print to PDF).' };
        const pages = pageLayout(ctx.doc).pages;
        const want = Array.from({ length: pages - 1 }, (_, i) => i + 2);
        const okRange = pdfs.some((e) => {
          const got = pagesOf(e.type === 'cmd' ? (e.detail ?? 'all') : 'all', pages);
          return got.size === want.length && want.every((n) => got.has(n));
        });
        if (!okRange) return { pass: false, msg: `Make a PDF of the report pages only: Pages 2-${pages}.` };
        return { pass: true };
      },
    },
  ],
  build: () => {
    const summary: Para = {
      k: 'p',
      style: 'Normal',
      after: 6,
      runs: [{ t: 'Output for the month was 57,560 pieces, ' }, { t: 'slightly below the target of 58,000', cm: 'c1' }, { t: SUMMARY.slice(SUMMARY.indexOf('. Three')) }],
    };
    const body = finishedBody().map((b): Block => {
      if (b.k !== 'p') return b;
      const t = textOf(b.runs);
      if (t.startsWith('Output for the month')) return summary;
      if (t.startsWith('Line 2 lost 6.5 hours'))
        return { ...b, runs: [{ t: 'Line 2 lost 6.5 hours to machine downtime on 4 November when a feeder motor failed.' }, { t: ' The motor was six years old.', ins: KASUN }, { t: t.slice(t.indexOf(' Maintenance')) }] };
      if (t.startsWith('The style changeover'))
        return { ...b, runs: [{ t: 'The style changeover on Line 4 took ' }, { t: 'much ', ins: KASUN }, { t: t.slice(t.indexOf('longer')) }] };
      if (t.startsWith('Prepared by')) return { ...b, runs: [{ t: 'Prepared by Production Planning. Reviewed by ' }, { t: 'the ', del: KASUN }, { t: 'Factory Manager.' }] };
      return b;
    });
    const at = body.findIndex((b) => b.k === 'p' && textOf(b.runs).startsWith('Output against target'));
    const table = { ...outputTable(), header: false };
    const blocks: Block[] = [
      T(TITLE),
      B('Prepared for the weekly production meeting.'),
      { k: 'toc', entries: [] },
      { k: 'pb' },
      ...body.slice(0, at + 1),
      table,
      { k: 'img', pic: 'chart', alt: '', wrap: 'inline', w: 60 },
      ...body.slice(at + 1),
    ];
    const doc: WordDoc = newDoc(blocks, {
      name: 'Line Output Report – Nov 2026',
      cloud: true,
      autosave: true,
      header: [{ t: 'Line Output Report – Nov 2026' }],
      footer: [{ t: 'Page ' }, { t: '', field: 'page' }, { t: ' of ' }, { t: '', field: 'pages' }],
      comments: [{ id: 'c1', author: RANIA, text: 'Can we add one line on why we missed the target?', replies: [], resolved: false }],
    });
    return { ...doc, blocks: doc.blocks.map((b) => (b.k === 'toc' ? { k: 'toc', entries: buildToc(doc) } : b)) };
  },
};

export default word5;
