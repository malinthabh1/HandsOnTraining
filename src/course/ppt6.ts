import {
  all,
  buildDeck,
  checkAccessibility,
  checkAllTitles,
  checkAlt,
  checkAnimation,
  checkCoach,
  checkIcons,
  checkOutputLayout,
  checkPdf,
  checkShareView,
  checkSmartArt,
  checkSpelling,
  checkSummaryNotes,
  checkSummaryShort,
  checkTable,
  checkTheme,
  checkTransitions,
  checkWidescreen,
} from './pptData';
import type { PptModule } from './types';
import { shows } from '../ppt/ctx';

const ppt6: PptModule = {
  id: 'p6',
  num: 6,
  app: 'ppt',
  course: 'ppt',
  title: 'Final project',
  tagline: 'Turn the rough deck into a finished monthly review, then present and share it',
  minutes: 30,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'This is the rough deck from module 2 again. Turn it into a finished monthly review, using everything from the course.',
        'The tasks on the right tick themselves off as you go, in any order.',
      ],
      tip: 'Stuck? Each task names the module that taught it.',
    },
    {
      title: 'Key habits',
      body: [
        'Layouts and placeholders, a title on every slide.',
        'One idea per slide: details in the notes.',
        'A theme for the look; align what’s on the slide.',
        'Rehearse, then share a link or a PDF.',
      ],
    },
  ],
  tasks: [
    {
      id: 'structure',
      title: 'Widescreen, the right layouts, a title on every slide (module 2)',
      steps: ['Make the slides **Widescreen (16:9)**.', 'Give **Output by line** the **Title Only** layout and a real title.', 'Make sure every slide has a title.'],
      hints: ['Design › Slide Size; Home › Layout.', 'Review › Check Accessibility finds slides without titles.'],
      success: 'The structure is right.',
      check: (ctx) => all(checkWidescreen(ctx), checkOutputLayout(ctx), checkAllTitles(ctx)),
    },
    {
      id: 'text',
      title: 'Short bullets on the slides, details in the notes (modules 2 & 4)',
      steps: ['Turn the Summary paragraph into short bullets.', 'Put the details in the Summary notes.', 'Fix the spelling.'],
      hints: ['About 6 words per bullet.', 'Review › Spelling.'],
      success: 'Easy to read, with the details ready in your notes.',
      check: (ctx) => all(checkSummaryShort(ctx), checkSummaryNotes(ctx), checkSpelling(ctx)),
    },
    {
      id: 'visuals',
      title: 'A theme, the output table, icons with alt text, a SmartArt plan (module 3)',
      steps: ['Apply a theme and a variant.', 'Put the figures in a 4 × 6 table.', 'Add aligned, recoloured icons to the highlights, with alt text.', 'Turn the plan into a SmartArt process.'],
      hints: ['Paste the figures lines into the first table cell.', 'Arrange › Align › Align Left lines the icons up.'],
      success: 'A consistent look, and visuals that carry the message.',
      check: (ctx) => all(checkTheme(ctx), checkTable(ctx), checkIcons(ctx), checkAlt(ctx), checkSmartArt(ctx)),
    },
    {
      id: 'motion',
      title: 'One transition for all slides, highlights one by one (module 4)',
      steps: ['Pick a transition and click **Apply To All**.', 'Animate the Highlights bullets **By Paragraph**.'],
      hints: ['Transitions tab; Animations › Effect Options.'],
      success: 'Movement with a purpose.',
      check: (ctx) => all(checkTransitions(ctx), checkAnimation(ctx)),
    },
    {
      id: 'present',
      title: 'Rehearse with Speaker Coach and present it once (module 4)',
      steps: ['**Slide Show › Rehearse with Coach**, at least three slides.', 'Then present it **From Beginning** to the end (Esc after the last slide).'],
      hints: ['Right arrow moves on; Esc ends.'],
      success: 'Rehearsed and delivered.',
      check: (ctx) => {
        const c = checkCoach(ctx);
        if (!c.pass) return c;
        const ran = shows(ctx.log).some((s) => s[0]?.action === 'start' && s[0].detail === 'beginning' && s.some((e) => e.action === 'end'));
        return ran ? { pass: true } : { pass: false, msg: 'Present the deck: Slide Show › From Beginning, then Esc at the end.' };
      },
    },
    {
      id: 'final',
      title: 'Final check, share the link, save a PDF (module 5)',
      steps: ['Run **Check Accessibility** and fix every error.', 'Delete any comments left in the deck.', 'Share it as **Can view** and save a **PDF**.'],
      hints: ['Comments pane › Delete thread.', 'File › Export › Download as PDF.'],
      success: 'Finished, checked and shared. Well done!',
      check: (ctx) =>
        all(
          checkAccessibility(ctx),
          ctx.deck.comments.length ? { pass: false, msg: 'Delete the comments left in the deck before sending it.' } : { pass: true },
          checkShareView(ctx),
          checkPdf(ctx),
        ),
    },
  ],
  build: () => {
    const d = buildDeck({});
    // A leftover comment to clear before sending.
    d.comments = [{ id: 'c-left', author: 'Rania Haddad', text: 'Draft: check the L03 figure before Friday.', replies: [], resolved: false, slide: d.slides[2].id }];
    return d;
  },
};

export default ppt6;
