import { findPara, norm } from '../word/ctx';
import { allText, li, newDoc, p, paras, spellingIssues, textOf, type Para } from '../word/model';
import { B, CHANGEOVER, DOWNTIME, FIG_LINES, H1, H2, HIGHLIGHTS, OUTPUT_INTRO, PLAN, ran, SIGNOFF, TITLE } from './wordData';
import { quizCheck, type QuizQuestion, type WordModule } from './types';

const JOINED = 'Output for the month was 57,650 pieces, slightly below the target of 58,000. Three lines met or beat their target.';
const NOTE = 'Note from Kasun’s email: the spare feeder motor arrives on 2 December and will be kept in stores.';
const APPENDIX = 'Appendix: figures list';
const FIXES = ['received', 'achieved', 'operators', 'downtime', 'schedule'];

const HABITS: QuizQuestion[] = [
  {
    q: 'You need the next part of the report to start on a new page. What do you press?',
    options: ['Enter until the cursor reaches the next page', '[[Ctrl + Enter]]', '[[Shift + Enter]]'],
    answer: 1,
    why: 'Ctrl + Enter puts in a page break. Extra Enters move the moment anyone edits the text above.',
  },
  {
    q: 'You paste a paragraph from a web page and it brings a strange font and colour. Which paste option avoids that?',
    options: ['Keep Source Formatting', 'Keep Text Only', 'Merge Formatting is the only safe one'],
    answer: 1,
    why: 'Keep Text Only pastes plain text, which then takes the look of where you paste it.',
  },
  {
    q: 'You replace “Line 1” with “L01” without ticking Find whole words only. What happens to “Line 10”?',
    options: ['Nothing', 'It becomes “L010”', 'Word asks first'],
    answer: 1,
    why: 'Without whole words, “Line 1” inside “Line 10” matches too. Tick Find whole words only, and check a few before Replace All.',
  },
];

const word2: WordModule = {
  id: 'w2',
  num: 2,
  app: 'word',
  course: 'word',
  title: 'Typing & editing',
  tagline: 'Type it right once, fix it fast: ¶ marks, page breaks, paste options, Replace and Editor',
  minutes: 20,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Typing the right way',
      body: [
        '**Let text wrap.** Keep typing at the end of a line. Press Enter only to start a new paragraph.',
        '**Shift + Enter** starts a new line in the same paragraph, for example in an address.',
        '**Ctrl + Enter** starts a new page. Never press Enter many times to reach the next page.',
        '**Show ¶** (Ctrl + Shift + 8) shows what is really there: every Enter as ¶, and spaces highlighted.',
        'Don’t line things up with spaces: use Tab, alignment or a table. Spaces never line up on paper.',
      ],
    },
    {
      title: 'Copy, paste and Format Painter',
      table: {
        head: ['Paste option', 'What happens', 'Use it when'],
        rows: [
          ['Keep Source Formatting', 'Pasted text keeps its own look', 'Copying between your own documents'],
          ['Merge Formatting', 'Takes on the look of where you paste', 'Adding text into a styled section'],
          ['Keep Text Only', 'Plain text, no formatting at all', 'Pasting from email, web pages or PDFs'],
        ],
      },
      body: ['The Paste Options button appears after you paste. **Ctrl + Shift + V** pastes text only straight away.'],
      tip: 'Text already pasted with a strange look? Select it and press Ctrl + Space, or Home › Clear All Formatting.',
    },
    {
      title: 'Find and Replace',
      keys: [
        ['Ctrl + F', 'Find: every match listed in the Navigation pane'],
        ['Ctrl + H', 'Replace'],
      ],
      body: ['Check the first few matches one by one, then **Replace All**. Under **More >>**, **Find whole words only** and **Match case** avoid unwanted changes.'],
      tip: 'Replacing “Line 1” without Find whole words only also changes “Line 10” to “L010”.',
    },
    {
      title: 'Editor and proofing',
      body: [
        'A red squiggle is a spelling mistake: right-click it for suggestions.',
        '**Review › Editor** (F7) checks the whole document and lists every suggestion.',
        '**Review › Read Aloud** reads your text out: the easiest way to catch missing words. Dictate (Home › Dictate) types what you say.',
      ],
    },
  ],
  tasks: [
    {
      id: 'join',
      title: 'Show ¶ and fix the marked paragraph',
      steps: [
        'Turn on **Home › Show/Hide ¶** ([[Ctrl + Shift + 8]]).',
        'The yellow paragraph under Summary was typed with Enter at the end of each line. Delete those Enters (click at the start of a line, then Backspace) so it is one paragraph.',
        'Remove the double spaces too: with ¶ on, every space is highlighted.',
      ],
      hints: ['Click just before “the target”, press Backspace, and type a space if the words join up.', 'Look for two spaces in a row after “pieces,” and “58,000.”.'],
      success: 'One paragraph that wraps on its own: it stays tidy whatever you change above it.',
      check: (ctx) => {
        if (!ran(ctx, 'marks', (d) => d === 'on')) return { pass: false, msg: 'Turn on Show/Hide ¶ first (Ctrl + Shift + 8).' };
        const b = findPara(ctx.doc, 'Output for the month');
        if (!b) return { pass: false, msg: 'The Summary paragraph is missing. Undo or reset the document.' };
        const raw = textOf(b.runs);
        if (!norm(raw).includes(JOINED)) {
          if (paras(ctx.doc).some((x) => /^\s*(the target of 58,000|their target\.)/.test(textOf(x.runs)))) return { pass: false, msg: 'The Summary paragraph is still split over several lines. Delete the Enters inside it.' };
          return { pass: false, msg: `The paragraph should read: ${JOINED}` };
        }
        if (/ {2,}/.test(raw)) return { pass: false, msg: 'There are still double spaces in the Summary paragraph.' };
        if (raw.includes('\n')) return { pass: false, msg: 'There is still a line break (Shift + Enter) inside the paragraph.' };
        return { pass: true };
      },
    },
    {
      id: 'break',
      title: 'Replace the empty lines with a page break',
      steps: [
        'Scroll to the end. Someone pressed Enter many times to push **Appendix: figures list** onto a new page.',
        'Delete the empty paragraphs (each shows as ¶): click on one and press Backspace, until none are left.',
        'Click at the start of **Appendix: figures list** and press [[Ctrl + Enter]].',
      ],
      hints: ['Backspace on an empty ¶ line removes it. Don’t delete into the heading itself.', 'A page break shows as a dotted line labelled Page Break.'],
      success: 'The appendix now always starts on its own page, however much text changes above it.',
      check: ({ doc }) => {
        const ai = doc.blocks.findIndex((b) => b.k === 'p' && norm(textOf(b.runs)).startsWith(APPENDIX));
        const si = doc.blocks.findIndex((b) => b.k === 'p' && norm(textOf(b.runs)) === SIGNOFF);
        if (ai < 0) return { pass: false, msg: 'Keep the “Appendix: figures list” heading.' };
        if (si < 0 || si > ai) return { pass: false, msg: 'Keep the Sign-off text above the appendix.' };
        const between = doc.blocks.slice(si + 1, ai);
        if (between.some((b) => b.k === 'p' && !textOf(b.runs).trim())) return { pass: false, msg: 'Delete the empty paragraphs between Sign-off and the appendix.' };
        if (!between.some((b) => b.k === 'pb')) return { pass: false, msg: 'Now click at the start of the appendix heading and press Ctrl + Enter.' };
        return { pass: true };
      },
    },
    {
      id: 'clear',
      title: 'Clear the pasted formatting',
      steps: [
        'Under **Downtime**, the note from an email was pasted with Keep Source Formatting: a different font, size and colour.',
        'Select the whole note (triple-click it).',
        'Press [[Ctrl + Space]], or **Home › Clear All Formatting**.',
      ],
      hints: ['Triple-click selects the whole paragraph.', 'Next time, paste with Keep Text Only (Ctrl + Shift + V).'],
      success: 'The note matches the rest of the report. Keep Text Only would have avoided it.',
      check: ({ doc }) => {
        const b = findPara(doc, 'Note from Kasun');
        if (!b) return { pass: false, msg: 'The note from Kasun’s email is missing. Undo or reset the document.' };
        const bad = b.runs.find((r) => r.t.trim() && (r.font || r.size || r.color || r.hl || r.i || r.b || r.u));
        if (bad) return { pass: false, msg: 'Part of the note still has its own font, size or colour. Select all of it and clear the formatting.' };
        if (b.style !== 'Normal') return { pass: false, msg: 'The note should be Normal text.' };
        return { pass: true };
      },
    },
    {
      id: 'replace',
      title: 'Replace “Line 1” with “L01”',
      steps: [
        'Press [[Ctrl + H]] (Home › Replace).',
        'Find what: `Line 1`  Replace with: `L01`.',
        'Click **More >>** and tick **Find whole words only**, so “Line 10” is left alone.',
        'Click **Replace All**.',
      ],
      hints: ['There are three “Line 1” in the report, and one “Line 10” that must not change.', 'If you replaced without whole words, Ctrl + Z undoes it.'],
      success: 'Three replacements, and “Line 10” untouched. Whole words only matters with numbers.',
      check: ({ doc }) => {
        const text = allText(doc);
        if (/L010/.test(text)) return { pass: false, msg: '“Line 10” turned into “L010”. Undo (Ctrl + Z), then tick Find whole words only.' };
        if (!/Line 10/.test(text)) return { pass: false, msg: 'Keep “Line 10” as it is.' };
        if (/\bLine 1(?!\d)/.test(text)) return { pass: false, msg: 'There is still “Line 1” in the document. Replace All with L01.' };
        if ((text.match(/\bL01\b/g) ?? []).length < 4) return { pass: false, msg: 'Replace “Line 1” with “L01”, not delete it.' };
        return { pass: true };
      },
    },
    {
      id: 'spell',
      title: 'Fix five spelling mistakes',
      steps: ['Open **Review › Editor** (or press F7).', 'Click the right word for each suggestion, or right-click a red squiggle and pick the suggestion.'],
      hints: ['There are five: in Highlights, Summary, Downtime, Changeovers and Plan.', 'You can also just retype a word.'],
      success: 'No more squiggles. Editor can’t catch a wrong word spelled right, though: read it too.',
      check: ({ doc }) => {
        const issues = spellingIssues(doc);
        if (issues.length) return { pass: false, msg: `${issues.length} spelling mistake${issues.length === 1 ? '' : 's'} left, such as “${issues[0].word}”.` };
        const text = allText(doc).toLowerCase();
        const gone = FIXES.find((w) => !text.includes(w));
        if (gone) return { pass: false, msg: `Correct the word instead of deleting it (“${gone}” is missing).` };
        return { pass: true };
      },
    },
    {
      id: 'listen',
      title: 'Listen with Read Aloud',
      steps: ['Click in the Summary, then **Review › Read Aloud**. Stop it with the ■ button.', 'Answer the three questions.'],
      hints: ['Read Aloud reads the selected text, or the whole document.', 'No sound? It still counts: the browser may have no voice installed.'],
      success: 'Read Aloud is the best last check before sending.',
      quiz: HABITS,
      check: (ctx) => {
        if (!ran(ctx, 'readAloud')) return { pass: false, msg: 'Start Review › Read Aloud.' };
        return quizCheck('listen', HABITS, ctx.answers);
      },
    },
  ],
  build: () => {
    const hl = '#ffff00';
    const split = (t: string): Para => ({ k: 'p', style: 'Normal', runs: [{ t, hl }] });
    return newDoc([
      p(TITLE, 'Title'),
      B('Prepared for the weekly production meeting.'),
      H1('Summary'),
      split('Output for the month was 57,650 pieces,  slightly below'),
      split('the target of 58,000.  Three lines met or beat'),
      split('their target.'),
      B('Line 2 lost 6.5 hours to machine downtme, and a slow style changeover on Line 4 cost most of a shift.'),
      H1('Highlights'),
      ...HIGHLIGHTS.map((h) => li(h.replace('met their targets', 'acheived their targets'))),
      H1('Output by line'),
      B(OUTPUT_INTRO),
      ...FIG_LINES.map((f) => B(f, 0)),
      H1('Issues and actions'),
      H2('Downtime'),
      B(DOWNTIME.replace('received', 'recieved')),
      { k: 'p', style: 'Normal', runs: [{ t: NOTE, font: 'Times New Roman', size: 13, color: '#1f497d', i: true }] },
      H2('Changeovers'),
      B(CHANGEOVER.replace('operators', 'operaters')),
      H1('Plan for December'),
      ...PLAN.map((x) => li(x.replace('schedule', 'shedule'), 'number')),
      H1('Sign-off'),
      B(SIGNOFF),
      ...Array.from({ length: 7 }, () => p('')),
      H1(APPENDIX),
      B('Daily figures from the line output sheet, 1–30 November 2026, are attached to the email.'),
    ]);
  },
};

export default word2;
