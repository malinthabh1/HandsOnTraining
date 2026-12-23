import { paras, revisions, textOf, type Block, type Para } from '../word/model';
import { allRuns, inspect } from '../word/plus';
import type { WordModule } from './types';
import { quizCheck } from './types';
import { desk, did, no, paraWith, yes } from './wiData';
import { B, CHANGEOVER, H1, H2, SIGNOFF, T } from './wordData';

const RANIA = 'Rania Haddad';
const KASUN = 'Kasun Perera';

export const V1 = 'Changeover checklist v1.docx';
export const V2 = 'Changeover checklist v2.docx';
const OLD = ['Changeover checklist', 'Bring the new thread and trims before the last piece is finished.', 'The mechanic sets the first machine 30 minutes before the change.', 'Check the first 10 pieces with quality.', 'Record the changeover time on the board.'];
const NEW = ['Changeover checklist', 'Bring the new thread and trims before the last piece is finished.', 'The mechanic sets the first machine 45 minutes before the change.', 'Check the first 10 pieces with quality.', 'Tell planning when the line is running.', 'Record the changeover time on the board.'];

const quiz = [
  {
    q: 'Version 2 was edited without tracking. What changed about the mechanic?',
    options: ['30 minutes became 45 minutes', 'The mechanic was removed', 'Nothing changed'],
    answer: 0,
    why: 'Compare marks 30 as deleted and 45 as inserted.',
  },
  {
    q: 'Which line is new in version 2?',
    options: ['Check the first 10 pieces with quality.', 'Tell planning when the line is running.', 'Record the changeover time on the board.'],
    answer: 1,
    why: 'The whole line is underlined as an insertion.',
  },
];

const DATES = ['11/04/2026', '11/12/2026', '11/20/2026'];
const FIXED = ['04/11/2026', '12/11/2026', '20/11/2026'];

const wi5: WordModule = {
  id: 'wi5',
  num: 5,
  app: 'word',
  course: 'wordi',
  title: 'Review & automate',
  tagline: 'Compare versions, clean text in seconds, record a macro, lock the file',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Review with more control',
      body: [
        '**Show Markup › Specific People** shows one reviewer’s changes. **Accept All Changes Shown** then accepts only those.',
        '**Simple Markup**, **All Markup** and **No Markup** change only the view. The changes are still in the file.',
        '**Review › Compare** marks every difference between two versions, even when someone edited without tracking. **Combine** joins the copies of several reviewers.',
      ],
    },
    {
      title: 'Find and Replace does more than words',
      body: ['[[Ctrl + H]] › **More >>** has special characters, formats and wildcards. Test on a copy first.'],
      table: {
        head: ['Find what', 'Replace with', 'What it does'],
        rows: [
          ['^p^p', '^p', 'Removes empty paragraphs'],
          ['^l', '^p', 'Turns line breaks into paragraphs'],
          ['two spaces', 'one space', 'Removes double spaces'],
          ['([0-9]{1,2})/([0-9]{1,2})/([0-9]{4})', '\\2/\\1/\\3', 'Swaps month and day (Use wildcards on)'],
          ['Format: Highlight', 'Format: Not Highlight', 'Removes all highlighting'],
        ],
      },
    },
    {
      title: 'Macros',
      body: [
        '**View › Macros › Record Macro**: give it a name and a key, do the steps once, then **Stop Recording**. Your key replays them.',
        'Use the **keyboard** to select while recording, such as [[Ctrl + A]].',
        'Word keeps a new macro in your own Normal template, so it works in all your documents. Under **Store macro in**, choose the document to send the macro with it. That file must be saved as **.docm**.',
      ],
      tip: 'Macros run code. Enable them only in files you trust. Your company may block them.',
    },
    {
      title: 'Protect and finish',
      table: {
        head: ['Tool', 'Use it to'],
        rows: [
          ['Inspect Document', 'Remove comments, tracked changes and personal information'],
          ['Restrict Editing', 'Allow only comments, tracked changes or forms'],
          ['Encrypt with Password', 'Lock the file. A lost password can’t be recovered'],
          ['Mark as Final', 'Say it is finished. This is not real protection'],
          ['Sensitivity label', 'Show who may see it: Internal, Confidential'],
        ],
      },
      body: ['In the PDF options, **Create bookmarks using Headings** gives a long PDF a clickable outline.'],
    },
  ],
  tasks: [
    {
      id: 'reviewer',
      title: 'Handle one reviewer at a time',
      steps: [
        '**Review › Show Markup**: untick **Kasun Perera**, so you see only Rania’s changes.',
        '**Accept › Accept All Changes Shown**.',
        'Show all reviewers again. Kasun changed the target to 59,000, which is wrong: click in it and **Reject**. A replacement is two changes, the old text and the new, so reject both.',
      ],
      hints: ['Accept All Changes Shown leaves the reviewers you unticked alone.', 'The right target is 58,000.'],
      success: 'Trusted edits accepted in one step, the wrong one rejected.',
      check: (ctx) => {
        const { doc } = ctx;
        if (!did(ctx, 'markupBy', (d) => d === RANIA)) return no('In Show Markup, untick Kasun Perera so that only Rania’s changes show.');
        const left = revisions(doc);
        if (left.some((r) => r.author === RANIA)) return no('Accept all the changes by Rania Haddad.');
        const p = paraWith(doc, 'Output for the month');
        if (!p || !paraWith(doc, 'below the target by 350 pieces')) return no('Rania’s changes should be accepted, not rejected. Undo and accept them.');
        if (left.some((r) => r.author === KASUN)) return no('Now reject Kasun’s change to the target.');
        if (!textOf(p.runs).includes('58,000')) return no('The target should be 58,000. Undo, and reject Kasun’s change.');
        return yes;
      },
    },
    {
      id: 'compare',
      title: 'Compare two versions',
      steps: ['**Review › Compare**. Original: **Changeover checklist v1**. Revised: **Changeover checklist v2**.', 'Read the marked changes, then answer the two questions.'],
      hints: ['If you swap the two files, insertions show as deletions.'],
      success: 'Nothing slips through, even when somebody forgot Track Changes.',
      quiz,
      check: (ctx) => {
        if (!did(ctx, 'compare', (d) => d === `${V1}|${V2}`)) return no('Compare version 1 (original) with version 2 (revised).');
        return quizCheck('compare', quiz, ctx.answers);
      },
    },
    {
      id: 'spaces',
      title: 'Remove empty lines and double spaces',
      steps: ['[[Ctrl + H]]. Find `^p^p`, replace with `^p`, **Replace All**.', 'Then find two spaces, replace with one space, **Replace All**.'],
      hints: ['Turn on ¶ to see the empty paragraphs and the spaces.', 'In Word, repeat Replace All until it finds nothing.'],
      success: 'Pasted text cleaned in two steps.',
      check: ({ doc }) => {
        if (paras(doc).some((p) => !p.list && !p.runs.some((r) => r.field || r.t.trim()))) return no('There are still empty paragraphs. Replace ^p^p with ^p.');
        if (paras(doc).some((p) => /[^ ] {2,}[^ ]/.test(textOf(p.runs)))) return no('There are still double spaces. Replace two spaces with one.');
        return yes;
      },
    },
    {
      id: 'dates',
      title: 'Swap month and day with wildcards',
      steps: ['The stops use month/day dates, such as 11/04/2026. You want day/month.', '[[Ctrl + H]] › **More >>** › tick **Use wildcards**.', 'Find `([0-9]{1,2})/([0-9]{1,2})/([0-9]{4})`, replace with `\\2/\\1/\\3`, **Replace All** once.'],
      hints: ['Each pair of brackets is a numbered part. \\2 is the second part.', 'If you run it twice, the dates swap back.'],
      success: 'Every date changed at once: 04/11/2026.',
      check: ({ doc }) => {
        const text = paras(doc).map((p) => textOf(p.runs)).join('\n');
        if (DATES.some((d) => text.includes(d))) return no('Some dates are still month/day. Use the wildcard search, once.');
        if (FIXED.some((d) => !text.includes(d))) return no('The three dates should read 04/11/2026, 12/11/2026 and 20/11/2026. Undo and try again.');
        return yes;
      },
    },
    {
      id: 'highlight',
      title: 'Remove all highlighting',
      steps: ['[[Ctrl + H]], with both boxes empty. Click in **Find what**, then **More >>** › **Format › Highlight**.', 'Click in **Replace with**, then **Format › Not Highlight**. **Replace All**.'],
      hints: ['Untick Use wildcards first.', 'The Format button acts on the box you clicked last.'],
      success: 'All the yellow is gone, and the text stays.',
      check: ({ doc }) => (allRuns(doc).some((r) => r.hl) ? no('Some text is still highlighted. Replace Highlight with Not Highlight.') : yes),
    },
    {
      id: 'macro',
      title: 'Record a macro and run it',
      steps: [
        '**View › Macros › Record Macro**, name `CleanLayout`, key **Alt+1**.',
        'Press [[Ctrl + A]], then on **Layout** set **Spacing After** to 6 pt. **Stop Recording**.',
        'Press [[Alt + 1]] to run it. Then **File › Save As › Word Macro-Enabled Document (*.docm)**.',
      ],
      hints: ['The yellow bar at the top has a Stop Recording button.', 'View › Macros › View Macros shows the recorded code and runs it.'],
      success: 'A job you do every week is now one key.',
      check: (ctx) => {
        const ms = ctx.doc.macros ?? [];
        if (!ms.length) return no('Record a macro: View › Macros › Record Macro, then Stop Recording.');
        const m = ms.find((x) => x.steps.some((s) => s.name === 'selectAll') && x.steps.some((s) => s.name !== 'selectAll'));
        if (!m) return no('The macro should select everything with Ctrl + A and then set the spacing. Record it again under a new name.');
        if (!did(ctx, 'macroRun', (d) => d === m.name)) return no('Run your macro with its key, or from View › Macros.');
        if (ctx.doc.kind !== 'docm') return no('Save the file as a Word Macro-Enabled Document (*.docm), or the macro is lost.');
        return yes;
      },
    },
    {
      id: 'inspect',
      title: 'Inspect before you send',
      steps: ['**File › Inspect Document**.', '**Remove All** for every line that has a problem.'],
      hints: ['Finish the reviewer task first: Remove All accepts every change that is left.', 'The author’s name is in the document properties.'],
      success: 'No hidden comments and no personal information go outside.',
      check: (ctx) => {
        if (!did(ctx, 'inspect')) return no('Open File › Inspect Document.');
        const i = inspect(ctx.doc);
        if (i.comments) return no('There are still comments in the file. Remove them in the Document Inspector.');
        if (i.revisions) return no('There are still tracked changes in the file.');
        if (i.props) return no('The document properties still hold a name. Remove them in the Document Inspector.');
        return yes;
      },
    },
    {
      id: 'finish',
      title: 'Allow comments only, and make the PDF',
      steps: ['Do this last. **Review › Restrict Editing**: **Comments**, then **Yes, Start Enforcing Protection**.', '**File › Export** (Create PDF/XPS) and tick **Create bookmarks using: Headings**.'],
      hints: ['Stop Protection in the same pane lets you edit again.'],
      success: 'Reviewers can comment but not change, and the PDF has a clickable outline.',
      check: (ctx) => {
        if (ctx.doc.protect !== 'comments') return no('Start enforcing Comments in the Restrict Editing pane.');
        if (!did(ctx, 'pdfBookmarks')) return no('Make a PDF with “Create bookmarks using: Headings” ticked.');
        return yes;
      },
    },
  ],
  build: () => {
    const summary: Para = {
      k: 'p',
      style: 'Normal',
      runs: [
        { t: 'Output for the month was 57,650 pieces, ' },
        { t: 'slightly below target', del: RANIA },
        { t: 'below the target by 350 pieces', ins: RANIA },
        { t: '. The target was ' },
        { t: '58,000', del: KASUN },
        { t: '59,000', ins: KASUN },
        { t: ' pieces.  Three lines met their target.' },
      ],
    };
    const empty = (): Block => ({ k: 'p', style: 'Normal', runs: [] });
    return desk(
      'Production report for the customer',
      [
        T('Production Report – November 2026'),
        empty(),
        H1('Summary'),
        summary,
        empty(),
        empty(),
        H1('Stops in the month'),
        B(`${DATES[0]}: Line 2 stopped for 6.5 hours.  A feeder motor failed.`, 0),
        B(`${DATES[1]}: Line 4 lost most of a shift to a changeover.`, 0),
        B(`${DATES[2]}: Line 1 waited 40 minutes for fabric.`, 0),
        empty(),
        H2('Changeovers'),
        { k: 'p', style: 'Normal', runs: [{ t: CHANGEOVER.slice(0, CHANGEOVER.indexOf('Action')) }, { t: CHANGEOVER.slice(CHANGEOVER.indexOf('Action')), hl: '#ffff00' }] },
        {
          k: 'p',
          style: 'Normal',
          runs: [{ t: 'The new checklist starts in ' }, { t: 'December', cm: 'c1' }, { t: '.  ' }, { t: 'Training is planned for two groups.', hl: '#ffff00' }, { t: ' ' }, { t: 'All mechanics will join. ', ins: RANIA }],
        },
        empty(),
        H1('Sign-off'),
        B(SIGNOFF, 0),
      ],
      {
        comments: [{ id: 'c1', author: KASUN, text: 'Internal note: the customer doesn’t know about this delay yet.', replies: [], resolved: false }],
        props: { author: KASUN, company: 'Production Planning' },
        others: [
          { name: V1, paras: OLD },
          { name: V2, paras: NEW },
        ],
      },
    );
  },
};

export default wi5;
