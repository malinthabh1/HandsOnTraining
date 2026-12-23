import { LAYOUTS, makeSlide, tp } from '../ppt/model';
import { isReset } from '../ppt/plus';
import { bullets, checkBrand, checkFonts, checkKpi, checkLogo, checkStray, checkTakeaway, desk, no, only, outputTable, yes } from './piData';
import { ISSUES, PLAN, SUMMARY_BULLETS } from './pptData';
import type { PptModule } from './types';
import { quizCheck } from './types';

const quiz = [
  { q: 'The logo must be on every slide. Where do you put it?', options: ['On each slide', 'On the slide master', 'On the Title Only layout'], answer: 1, why: 'Every layout, and so every slide, follows the master.' },
  { q: 'Someone moved the title on slide 4 by hand. What puts it back?', options: ['Home › Reset', 'Delete the slide', 'Slide Master › Rename'], answer: 0, why: 'Reset puts the placeholders back where the layout has them.' },
];

export const STRAY = 'Comic Sans MS';

const pi1: PptModule = {
  id: 'pi1',
  num: 1,
  app: 'ppt',
  course: 'ppti',
  title: 'Slide Master & templates',
  tagline: 'Logo, colours, fonts and layouts in one place, saved as a template',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Work in the desktop app',
      body: ['PowerPoint for the web is good for writing slides together. This course uses features of the **desktop app**. **Open in Desktop App** opens the same file, and it stays in OneDrive.'],
      table: {
        head: ['PowerPoint for the web', 'Desktop app'],
        rows: [
          ['Layouts, themes, Designer, pictures', 'Slide Master and custom layouts'],
          ['Transitions and animations', 'Charts, Zoom, custom shows'],
          ['Comments, co-authoring, Speaker Coach', 'Presenter View, recording, video export'],
        ],
      },
    },
    {
      title: 'The Slide Master',
      body: [
        '**View › Slide Master**. The top slide is the **master**: fonts, colours, logo and footer for everything.',
        'The slides below it are the **layouts**, the slide types you pick from New Slide. Change a layout, and only the slides that use it change.',
        'Nobody can move a logo by accident when it is on the master. **Close Master View** takes you back.',
      ],
      tip: 'Home › Reset puts a slide’s placeholders back where its layout has them.',
    },
    {
      title: 'Custom layouts',
      body: [
        '**Insert Layout**, then **Rename** it so people know when to use it.',
        '**Insert Placeholder** adds a box to fill: Content, Text, Picture, Chart or Table.',
        'Delete layouts nobody uses. Fewer, well-named layouts are easier to choose from.',
      ],
    },
    {
      title: 'Theme colours and fonts',
      body: [
        '**Colors › Customize Colors** sets the six accents. Charts, tables and SmartArt use them by themselves.',
        '**Fonts › Customize Fonts** sets one heading font and one body font. Use fonts that every PC has.',
        '**Home › Replace › Replace Fonts** swaps a stray font in the whole deck.',
      ],
    },
    {
      title: 'Share it as a template',
      body: [
        '**File › Save As › PowerPoint Template (*.potx)**. Each new deck then starts from a clean copy.',
        'Keep it in a shared library, so everyone has the latest version.',
        'For an old deck: **Design › Browse for Themes**, then Reset the slides.',
      ],
    },
  ],
  tasks: [
    {
      id: 'logo',
      title: 'Put the logo on the master',
      steps: ['**View › Slide Master**, then click the **top slide** in the list.', '**Insert › Pictures**, then **Company logo**.', 'Make it small and drag it into a corner.'],
      hints: ['Drag a corner handle to resize it.', 'Click a few layouts to check that the logo covers no text.'],
      success: 'One logo, on every slide, and nobody can move it by accident.',
      check: checkLogo,
    },
    {
      id: 'colors',
      title: 'Set the company colours',
      steps: ['On the **Slide Master** tab: **Colors › Customize Colors**.', 'Accent 1: `#1F4E79`. Accent 2: `#ED7D31`. Click **Save**.'],
      hints: ['Type the code in the box beside the colour.', 'The same menu is on the Design tab.'],
      success: 'Every chart, table and shape now starts in your colours.',
      check: checkBrand,
    },
    {
      id: 'fonts',
      title: 'Set the company fonts',
      steps: ['**Fonts › Customize Fonts**.', 'Heading font: **Georgia**. Body font: **Calibri**. Click **Save**.'],
      hints: ['Fonts is beside Colors on the Slide Master tab.'],
      success: 'Two fonts for the whole deck, set in one place.',
      check: checkFonts,
    },
    {
      id: 'kpi',
      title: 'Build a KPI layout',
      steps: ['**Insert Layout**, then **Rename** it `KPI slide`.', '**Insert Placeholder › Text**, four times.'],
      hints: ['Each new placeholder goes into the next free place.', 'Drag them if two of them overlap.'],
      success: 'Four numbers in the same place, every month.',
      check: checkKpi,
    },
    {
      id: 'takeaway',
      title: 'Build a chart layout',
      steps: ['**Insert Layout**, then **Rename** it `Chart with takeaway`.', 'Add a **Chart** placeholder and, beside it, a **Text** placeholder for the message.'],
      hints: ['Make the text box narrow and drag it to the right of the chart.', 'Drag a side handle to change only the width.'],
      success: 'A chart always comes with its one-line message.',
      check: checkTakeaway,
    },
    {
      id: 'clean',
      title: 'Delete layouts nobody uses',
      steps: ['Click the **Comparison** layout and press **Delete** on the Slide Master tab.', 'Do the same for **Two Content**.'],
      hints: ['Point at a layout to see its name and whether slides use it.', 'PowerPoint keeps a layout that a slide still uses.'],
      success: 'A shorter list, and people pick the right layout.',
      check: ({ deck }) => {
        if (!deck.master) return no('Open View › Slide Master first.');
        const left = ['Comparison', 'Two Content'].find((n) => deck.master!.some((s) => s.layout === n));
        return left ? no(`The ${left} layout is still there. Click it, then Delete.`) : yes;
      },
    },
    {
      id: 'footer',
      title: 'Add the date and slide number',
      steps: ['**Insert › Header & Footer**.', 'Tick **Date and time**, **Slide number** and **Don’t show on title slide**.', 'Click **Apply to All**.'],
      hints: ['Apply changes one slide. Apply to All changes the deck.'],
      success: 'Slide numbers help people ask questions: “Can we go back to slide 4?”',
      check: ({ deck }) => {
        const f = deck.footer;
        if (!f) return no('Open Insert › Header & Footer, tick the boxes, then Apply to All.');
        if (!f.date) return no('Tick Date and time.');
        if (!f.num) return no('Tick Slide number.');
        if (!f.notTitle) return no('Tick Don’t show on title slide.');
        if (deck.slides.some((s) => !s.footer?.num || !s.footer.date)) return no('Some slides have no footer. Click Apply to All.');
        return yes;
      },
    },
    {
      id: 'repair',
      title: 'Repair the old slides',
      steps: ['**Close Master View**. The Summary slide uses Comic Sans MS: **Home › Replace › Replace Fonts**, and replace it with **Calibri**.', 'On **Issues and actions** somebody moved the boxes: click **Home › Reset**.'],
      hints: ['Set the theme fonts first, so Calibri is the body font.', 'Reset works on the slide you are on.'],
      success: 'The old slides follow the template again.',
      check: (ctx) => {
        const r = checkStray(ctx);
        if (!r.pass) return r;
        const i = ctx.deck.slides.findIndex((s) => !isReset(ctx.deck, s));
        return i < 0 ? yes : no(`The boxes on slide ${i + 1} are not where the layout has them. Open that slide and click Home › Reset.`);
      },
    },
    {
      id: 'potx',
      title: 'Save the template',
      steps: ['**File › Save As**. Name it `Plant review template`.', 'Save as type: **PowerPoint Template (*.potx)**.'],
      hints: ['Save as type is under the file name.'],
      success: 'Next month starts from this file, already in your colours.',
      check: ({ deck }) => {
        if (deck.type !== 'potx') return no('Save the deck as a PowerPoint Template (*.potx) with File › Save As.');
        if (!/template/i.test(deck.name)) return no('Put the word “template” in the file name, so people know what it is.');
        return yes;
      },
    },
    {
      id: 'quiz',
      title: 'Check: master or slide?',
      steps: ['Answer the two questions.'],
      hints: ['Ask yourself: should this change on one slide, or on all of them?'],
      success: 'Fix it in the Slide Master, not on every slide.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () => oldDeck(),
};

/** Last month's deck as it comes: no template, a stray font and boxes moved by hand. */
export function oldDeck() {
  const summary = bullets('Summary', SUMMARY_BULLETS);
  summary.objs = summary.objs.map((o) => (o.kind === 'body' ? { ...o, paras: o.paras!.map((p, i) => (i % 2 ? { ...p, runs: p.runs.map((r) => ({ ...r, font: STRAY })) } : p)) } : o));
  const issues = bullets('Issues and actions', []);
  issues.objs = issues.objs.map((o) => (o.kind === 'body' ? { ...o, x: 14, y: 31, w: 70, h: 56, paras: ISSUES.map(([t, l]) => tp(t, l)) } : { ...o, x: 10, y: 9 }));
  const out = only('Output by line');
  out.objs.push(outputTable());
  return desk([makeSlide('Title Slide', { title: [tp('Line Performance Review')], subtitle: [tp('November 2026 · Production Planning')] }), summary, out, issues, bullets('Plan for December', PLAN), only('Questions?')], {}, false);
}
export const OWN_LAYOUTS = (names: string[]) => names.filter((n) => !LAYOUTS.includes(n) && n !== '#master');

export default pi1;
