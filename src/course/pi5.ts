import { accessibilityIssues, newId } from '../ppt/model';
import type { Deck, Slide } from '../ppt/model';
import { fileSize, inspectDeck, isReset, repeatedTitles, secRows } from '../ppt/plus';
import type { PptCtx } from '../ppt/ctx';
import { at, bullets, checkStray, clean2, desk, no, only, pic, shape, shows, slideNo, textBox, withSections, yes } from './piData';
import { STEPS3, issuesSlide, kpiSlide, titleSlide } from './pi3';
import { FLOOR } from './pi2';
import type { CheckResult, PptModule } from './types';
import { quizCheck } from './types';

const quiz = [
  { q: 'You see a mistake on a colleague’s slide. What do you do?', options: ['Fix it and say nothing', 'Add a comment and @mention them', 'Make your own copy of the deck'], answer: 1, why: 'They know about it, and the thread shows what was decided.' },
  { q: 'Red and green bars show bad and good. What is missing?', options: ['Brighter colours', 'A label or a sign as well as the colour', 'An animation'], answer: 1, why: 'Some people can’t see the difference between red and green.' },
];

const DEFECT = 'Defect rate fell to 1.8%';
const NEXT = 'What we do next';

/** The whole deck played from the first slide to the end. */
export const fullRun = (ctx: PptCtx) => shows(ctx.log).some((r) => r[0].action === 'start' && r[0].detail === 'beginning' && r.some((e) => e.action === 'finished' && Number(e.detail) >= ctx.deck.slides.filter((s) => !s.hidden).length));

export function checkA11y(d: Deck): CheckResult {
  const e = accessibilityIssues(d).filter((i) => i.kind === 'error');
  if (e.length) return no(`Check Accessibility still lists ${e.length === 1 ? 'an error' : `${e.length} errors`}: ${e[0].text}.`);
  const r = repeatedTitles(d);
  return r.length ? no(`Two slides have the title “${slideNo(r[0])}”. Give each slide its own title.`) : yes;
}

export function checkPolish(ctx: PptCtx, mb = 6): CheckResult {
  const r = checkStray(ctx);
  if (!r.pass) return r;
  const i = ctx.deck.slides.findIndex((s) => !isReset(ctx.deck, s));
  if (i >= 0) return no(`The boxes on slide ${i + 1} are not where the layout has them. Open that slide and click Home › Reset.`);
  const size = fileSize(ctx.deck);
  return size > mb ? no(`The file is about ${size} MB. Compress all the pictures for Web or E-mail.`) : yes;
}

const pi5: PptModule = {
  id: 'pi5',
  num: 5,
  app: 'ppt',
  course: 'ppti',
  title: 'Collaborate & polish',
  tagline: 'Many authors, one accessible deck, and the last checks',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Many people, one deck',
      body: [
        '**One section for each owner**, with the name in the section title.',
        '**Comments and @mentions**: ask, reply, resolve. Don’t change someone else’s slide without telling them.',
        '**Home › Reuse Slides** brings in slides from another deck, in your design.',
        '**File › Info › Version History** brings back an older version.',
        'One person does the last check, so the deck looks like one deck.',
      ],
    },
    {
      title: 'Accessibility in depth',
      table: {
        head: ['Check', 'Why'],
        rows: [
          ['Alt text on pictures and charts', 'A screen reader reads it aloud'],
          ['Decorative pictures marked', 'The screen reader skips them'],
          ['Reading order', 'Text is read in the right order'],
          ['A different title on every slide', 'People can find a slide by its title'],
          ['Links that say where they go', '“Click here” says nothing'],
          ['Captions on videos', 'For people who can’t hear the sound'],
          ['Not only colour', 'Add a label or a sign'],
        ],
      },
    },
    {
      title: 'The last checks before you share',
      body: [
        '1. **Spelling** and **Replace Fonts**.',
        '2. **Reset** the slides.',
        '3. **Inspect Document**: comments, notes and personal information.',
        '4. **Compress Pictures** and trim videos.',
        '5. The **sensitivity label**.',
        '6. The **whole show**, once: every link, Zoom, animation and video.',
      ],
      tip: 'Inspect a copy. You may still need your notes and comments.',
    },
  ],
  tasks: [
    {
      id: 'owner',
      title: 'Give a section to its owner',
      steps: ['Right-click the section **Untitled Section** › **Rename Section**.', 'Name it `Quality – Rania Haddad`.'],
      hints: ['The section headings are in the slide list on the left.'],
      success: 'Everyone knows who to ask.',
      check: ({ deck }) => {
        if (secRows(deck).some((r) => /untitled/i.test(r.name))) return no('One section is still called Untitled Section. Rename it.');
        return secRows(deck).some((r) => /quality/i.test(r.name) && /rania/i.test(r.name)) ? yes : no('Put the topic and the owner in the name: Quality – Rania Haddad.');
      },
    },
    {
      id: 'comment',
      title: 'Answer a comment',
      steps: ['Open **Review › Show Comments**. Kasun asks about the L02 figure.', 'Reply and mention Kasun: `@Kasun Perera Yes, 6.5 hours is right.`', '**Resolve** the thread.'],
      hints: ['Click the comment first: the Reply box appears under it. Type @ and choose a name.'],
      success: 'Kasun gets a message, and the question is closed.',
      check: ({ deck }) => {
        const c = deck.comments.find((x) => x.author === 'Kasun Perera');
        if (!c) return no('Kasun’s comment is gone. Undo or reset the deck.');
        const mine = c.replies.filter((r) => r.author === 'You' && r.text.trim());
        if (!mine.length) return no('Reply to Kasun’s comment.');
        if (!mine.some((r) => /@kasun/i.test(r.text))) return no('Mention Kasun in your reply with @Kasun Perera.');
        return c.resolved ? yes : no('Now resolve the thread.');
      },
    },
    {
      id: 'reuse',
      title: 'Bring in a slide from the quality team',
      steps: ['Click the slide **How quality looks**, then **Home › Reuse Slides**.', 'Open **Quality Review – Nov 2026.pptx** and click **Defect rate fell to 1.8%**.', 'Leave **Keep source formatting** unticked, so the slide takes your design.'],
      hints: ['The slide goes in after the one you are on.', 'If it looks dark, press Ctrl + Z and untick the box.'],
      success: 'Their content, your design.',
      check: ({ deck }) => {
        const s = at(deck, DEFECT);
        if (!s) return no('Insert the slide Defect rate fell to 1.8% from Reuse Slides.');
        return s.look ? no('The slide kept its old design. Undo, untick Keep source formatting and insert it again.') : yes;
      },
    },
    {
      id: 'reading',
      title: 'Fix the reading order',
      steps: ['On **Three steps to a faster changeover**: **Review › Reading Order Pane**.', 'Put the title first, then steps 1, 2 and 3.'],
      hints: ['The arrows move an object up or down in the list.', 'The slide looks the same. Only the order for screen readers changes.'],
      success: 'A screen reader now tells the story in the right order.',
      check: ({ deck }) => {
        const s = at(deck, STEPS3);
        if (!s) return no('The slide is missing. Undo or reset the deck.');
        if (s.objs[0].kind !== 'title') return no('The title should be first in the Reading Order pane.');
        const steps = s.objs.filter((o) => o.kind === 'shape').map((o) => clean2(o)[0]);
        return steps.join('') === '123' ? yes : no('Put the steps in the order 1, 2, 3.');
      },
    },
    {
      id: 'alt',
      title: 'Pass the accessibility check',
      steps: ['**Review › Check Accessibility**, and work through the list.', 'Write alt text for the photo of the team. Mark the small **factory** picture in the corner as **decorative**.', 'Two slides have the title **What we do next**. Change one of them.'],
      hints: ['Right-click a picture › View Alt Text.', 'Good alt text says what matters in the picture, in one sentence.'],
      success: 'Everyone can use the deck, and you can find each slide by its title.',
      check: ({ deck }) => {
        const p = at(deck, FLOOR)?.objs.find((o) => o.pic === 'factory');
        const r = checkA11y(deck);
        if (!r.pass) return r;
        return p && !p.decorative ? no('The small factory picture says nothing new. Mark it as decorative.') : yes;
      },
    },
    {
      id: 'link',
      title: 'Write a link that says where it goes',
      steps: ['On **How quality looks** there is a link that says “Click here”.', 'Select the box, press [[Ctrl + K]], and change **Text to display** to `November defect list (Excel)`.'],
      hints: ['Click the border of the box, so the whole box is selected.'],
      success: 'The link makes sense, even when someone hears only the link.',
      check: ({ deck }) => {
        const o = deck.slides.flatMap((s) => s.objs).find((x) => x.link?.k === 'file');
        if (!o) return no('The link to the Excel file is gone. Undo or reset the deck.');
        const t = clean2(o);
        return /click|^here|^link$/i.test(t) || t.length < 8 ? no('The text should say what opens, not “Click here”.') : yes;
      },
    },
    {
      id: 'polish',
      title: 'Fonts, layout and file size',
      steps: ['**Replace Fonts**: Arial becomes **Calibri**.', 'Reset the slide **Issues and actions**.', 'Select a picture, then **Compress Pictures** for all pictures: **Web** or **E-mail**.'],
      hints: ['If the file is still too big, compress all the pictures for E-mail.', 'Untick Apply only to this picture.'],
      success: 'One look, and a file that fits in an e-mail.',
      check: (ctx) => checkPolish(ctx),
    },
    {
      id: 'inspect',
      title: 'Inspect the document',
      steps: ['The deck goes to a customer. **File › Info: Inspect Document**, then **Inspect**.', '**Remove All** on every line that has a problem.'],
      hints: ['Do the comment task first: this step deletes the comments.', 'Notes can hold things a customer should not read.'],
      success: 'No comments, no notes, no names and no hidden objects.',
      check: ({ deck }) => {
        const i = inspectDeck(deck);
        if (i.comments) return no('There are still comments in the file. Remove them in the Document Inspector.');
        if (i.props) return no('The document properties still hold a name. Remove them in the Document Inspector.');
        if (i.off) return no('There is still a hidden object on a slide. Remove it in the Document Inspector.');
        return i.notes ? no('There are still presentation notes. Remove them in the Document Inspector.') : yes;
      },
    },
    {
      id: 'final',
      title: 'Add the label and run the whole show',
      steps: ['**Review › Sensitivity › Confidential**, because it is for one customer only.', 'Press [[F5]] and go through every slide to the end.'],
      hints: ['Keep pressing the Right arrow until you see “End of slide show”.'],
      success: 'You have seen everything the audience will see.',
      check: (ctx) => {
        if (ctx.deck.label !== 'Confidential') return no('Set the sensitivity label to Confidential.');
        return fullRun(ctx) ? yes : no('Run the show from the beginning to the last slide.');
      },
    },
    {
      id: 'quiz',
      title: 'Check: working together',
      steps: ['Answer the two questions.'],
      hints: ['Read the first two lessons again.'],
      success: 'Clear rules make a clear deck.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () => {
    const issues: Slide = issuesSlide();
    issues.objs = issues.objs.map((o) => (o.kind === 'body' ? { ...o, x: 12, y: 32, w: 74, h: 54, paras: o.paras!.map((p, i) => (i === 1 ? { ...p, runs: p.runs.map((r) => ({ ...r, font: 'Arial' })) } : p)) } : o));
    const quality = bullets('How quality looks', ['Target: fewer than 2% defects', 'The quality team checks every line each day']);
    quality.objs.push(textBox(6, 86, 30, 8, ['Click here'], { link: { k: 'file', to: 'Defects Nov 2026.xlsx' } }));
    const steps = only(STEPS3);
    steps.objs = [shape('arrow', 66, 36, 28, 34, ['3 Check']), shape('arrow', 6, 36, 28, 34, ['1 Prepare']), ...steps.objs, shape('arrow', 36, 36, 28, 34, ['2 Change'])];
    const floor = only(FLOOR);
    floor.objs.push(pic('team', 18, 26, 46, 62), pic('factory', 80, 74, 14, 16));
    const kpi = kpiSlide();
    kpi.objs.push(textBox(30, 80, 40, 9, ['Old figure: 57,200. Don’t show.'], { off: true, name: 'Old note' }));
    const d = desk([titleSlide(), kpi, issues, quality, steps, bullets(NEXT, ['Run the changeover checklist on L04', 'Add the needle-bar check on L02']), floor, bullets(NEXT, ['Next review: 8 January', 'Bring your questions'])], {
      props: { author: 'Kasun Perera', company: 'Production Planning' },
    });
    d.comments = [{ id: newId('c'), author: 'Kasun Perera', text: 'Is 6.5 hours the right figure for L02? The board says 6.', replies: [], resolved: false, slide: issues.id }];
    return withSections(d, [
      ['The month in three numbers', 'Results – Planning'],
      ['How quality looks', 'Untitled Section'],
      [STEPS3, 'Changeover – Kasun Perera'],
    ]);
  },
};

export default pi5;
