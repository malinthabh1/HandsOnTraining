import type { PptCtx } from '../ppt/ctx';
import { newId } from '../ppt/model';
import { inspectDeck, layoutNames } from '../ppt/plus';
import { ACTION, checkBrand, checkFonts, checkKpi, checkLogo, checkTakeaway, clean2, every, no, only, PCT_LINES, pcmds, shape, slideNo, textBox, yes, CARDS } from './piData';
import { oldDeck, OWN_LAYOUTS } from './pi1';
import { checkCards, checkFocus, KPI, outputSlide } from './pi2';
import { morphs, zoomMenu } from './pi3';
import { checkCustom, recorded } from './pi4';
import { checkA11y, checkPolish, fullRun } from './pi5';
import type { PptModule } from './types';

const pi6: PptModule = {
  id: 'pi6',
  num: 6,
  app: 'ppt',
  course: 'ppti',
  title: 'Final project: the monthly review, done properly',
  tagline: 'Template, clear chart, Zoom menu, custom show and a recording',
  minutes: 60,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Your project',
      body: [
        'This is last month’s review: no template, a stray font, boxes in the wrong place and a chart that is still a list of numbers.',
        'Build it again with everything from the five modules. The steps say **what** to do. The **how** is yours.',
        'Do the parts in order. Each one uses the one before.',
      ],
    },
    {
      title: 'What good looks like',
      table: {
        head: ['Part', 'Result'],
        rows: [
          ['Template', 'Brand colours and fonts, the logo on the master, three layouts of your own'],
          ['Design', 'A title that says the point, one colour in the chart, cards in a row'],
          ['Interactive', 'A Summary Zoom menu, and Morph from the numbers to the detail'],
          ['Presenting', 'A short show for management'],
          ['Recording', 'Two slides with your camera, exported as a video'],
          ['Checks', 'Accessible, clean, labelled and tested from start to end'],
        ],
      },
    },
  ],
  tasks: [
    {
      id: 'template',
      title: 'Build the template',
      steps: [
        'Colours: Accent 1 `#1F4E79`, Accent 2 `#ED7D31`. Fonts: **Georgia** and **Calibri**.',
        'Company logo in a corner of the **master**.',
        'Three layouts of your own: `KPI slide` (four text boxes), `Chart with takeaway` (chart and text), and one more of your choice.',
      ],
      hints: ['Everything is on the Slide Master tab.', 'Ideas for the third layout: Agenda, Picture left, Closing slide.'],
      success: 'Every new slide starts in the company design.',
      check: (ctx) =>
        every(
          () => checkBrand(ctx),
          () => checkFonts(ctx),
          () => checkLogo(ctx),
          () => checkKpi(ctx),
          () => checkTakeaway(ctx),
          () => (OWN_LAYOUTS(layoutNames(ctx.deck)).length < 3 ? no('Add one more layout of your own, so there are three.') : yes),
        ),
    },
    {
      id: 'design',
      title: 'Numbers people understand at once',
      steps: [
        'Slide **Output by line**: write an action title about L02 and 9.5%, and turn the list into a bar chart. Grey bars, L02 in one colour, data labels, no gridlines, legend or axis.',
        '**The month in three numbers**: the three cards **8 × 5 cm**, in one row, with equal gaps.',
      ],
      hints: ['Copy the figures, then delete their text box before you insert the chart: the chart takes its place.', 'Clear the sheet before you paste the figures.'],
      success: 'One look is enough to see the problem.',
      check: ({ deck }) =>
        every(
          () => (/l02/i.test(outputSlide(deck) ? clean2(outputSlide(deck)!.objs.find((o) => o.kind === 'title') ?? outputSlide(deck)!.objs[0]) : '') ? yes : no('Change the title from the topic to the conclusion: L02 missed target by 9.5%.')),
          () => checkFocus(deck),
          () => (outputSlide(deck)!.objs.some((o) => o.kind === 'text' && /L01/.test(clean2(o))) ? no('Delete the text box with the figures. The chart shows them now.') : yes),
          () => checkCards(deck),
        ),
    },
    {
      id: 'interactive',
      title: 'A menu and a Morph',
      steps: [
        'Duplicate **The month in three numbers**, let the **6.5 h** card grow on the copy, give it its own title and apply **Morph** (0.5 to 1.5 seconds).',
        'Make at least three **sections**. Insert a **Summary Zoom** for them and give the menu a title.',
      ],
      hints: ['Make the Morph first, then the sections, then the Zoom.'],
      success: 'The audience can choose, and the detail grows out of the number.',
      check: ({ deck }) => {
        const m = morphs(deck).find((x) => x.moved.some((o) => /6\.5 h/.test(clean2(o))));
        if (!m) return no('Duplicate the numbers slide, make the 6.5 h card bigger on the copy and give the copy the Morph transition.');
        if (m.s.transition!.dur < 0.5 || m.s.transition!.dur > 1.5) return no('Set the duration between 0.5 and 1.5 seconds.');
        if (deck.slides.filter((s) => slideNo(s) === slideNo(m.s)).length > 1) return no('Give the copy a title of its own, so no two slides have the same title.');
        const z = zoomMenu(deck);
        if (!z) return no('Insert a Summary Zoom that opens at least three sections.');
        return z.objs.some((o) => o.kind === 'title' && clean2(o)) ? yes : no('Give the menu slide a title.');
      },
    },
    {
      id: 'show',
      title: 'The show for management',
      steps: ['Make a custom show with **Management** in its name. It has the numbers slide, the L02 chart and the plan for December.', 'Run it once.'],
      hints: ['Slide Show › Custom Slide Show › New.'],
      success: 'Ten minutes, three slides, one decision.',
      check: (ctx) => checkCustom(ctx, [KPI, ACTION, 'Plan for December']),
    },
    {
      id: 'record',
      title: 'Record two slides and export them',
      steps: ['Insert a **Cameo** on a slide.', 'Record at least **two slides** with the camera on.', 'Export a **1080p** video with your recorded timings and narrations.'],
      hints: ['File › Export: Create a Video.'],
      success: 'People who miss the meeting still get the message.',
      check: (ctx) => {
        if (!ctx.deck.slides.some((s) => s.objs.some((o) => o.kind === 'cameo'))) return no('Insert a Cameo on one of the slides.');
        const n = recorded(ctx.deck).filter((s) => s.rec!.cam).length;
        if (n < 2) return no(`Record two slides with the camera on (${n} of 2).`);
        return pcmds(ctx.log, 'video-export').some((e) => e.detail === '1080p|yes') ? yes : no('Export a Full HD (1080p) video that uses the recorded timings and narrations.');
      },
    },
    {
      id: 'final',
      title: 'The final checks',
      steps: [
        'Pass **Check Accessibility**, with a different title on every slide.',
        'No stray fonts, every slide reset, and no comments or personal information in the file.',
        'Set the label **Internal**, then run the whole show from start to end.',
      ],
      hints: ['The chart needs alt text too.', 'In the inspector, keep the notes: you still have to present.'],
      success: 'A template, a clear story and a tested show. Well done: you finished PowerPoint Intermediate!',
      check: (ctx: PptCtx) =>
        every(
          () => checkA11y(ctx.deck),
          () => checkPolish(ctx, 12),
          () => {
            const i = inspectDeck(ctx.deck);
            if (i.comments) return no('There are still comments in the file. Remove them in the Document Inspector.');
            return i.props ? no('The document properties still hold a name. Remove them in the Document Inspector.') : yes;
          },
          () => (ctx.deck.label === 'Internal' ? yes : no('Set the sensitivity label to Internal.')),
          () => (fullRun(ctx) ? yes : no('Run the show from the beginning to the last slide.')),
        ),
    },
  ],
  build: () => {
    const d = oldDeck();
    const kpi = only(KPI, { notes: 'We made 57,650 pieces, 99.4% of target. The missing pieces come from one breakdown on L02.' });
    kpi.objs.push(shape('round', 7, 30, 22, 24, CARDS[0]), shape('round', 38, 36, 26, 30, CARDS[1]), shape('round', 71, 33, 20, 22, CARDS[2]));
    const out = only('Output by line');
    out.objs.push(textBox(6, 26, 44, 40, PCT_LINES));
    const s = d.slides;
    const slides = [s[0], s[1], kpi, out, s[3], s[4], s[5]];
    return {
      ...d,
      slides,
      props: { author: 'Kasun Perera', company: 'Production Planning' },
      comments: [{ id: newId('c'), author: 'Kasun Perera', text: 'Please use the new company colours this month.', replies: [], resolved: false, slide: s[0].id }],
    };
  },
};

export default pi6;
