import { makeSlide, tp } from '../ppt/model';
import type { Deck, Obj, Slide } from '../ppt/model';
import { animOrder, morphFrom, secRows, zoomSlides } from '../ppt/plus';
import type { CheckResult } from './types';
import { ACTION, at, bullets, CARDS, clean2, desk, did, no, objSays, only, pctChart, shape, shows, slideNo, textBox, yes } from './piData';
import { ISSUES, PLAN } from './pptData';
import { KPI } from './pi2';
import type { PptModule } from './types';
import { quizCheck } from './types';

const quiz = [
  { q: 'Morph fades a circle in, but you want the square to turn into it. What do you do?', options: ['Give both the same name, starting with !!', 'Make the transition longer', 'Group them'], answer: 0, why: 'The same !!name makes Morph treat them as one object.' },
  { q: 'Managers want to choose the topic order in the meeting. What helps most?', options: ['A longer agenda', 'Summary Zoom', 'More transitions'], answer: 1, why: 'Each tile opens a section and brings you back to the menu.' },
];

export const BREAK = 'A breakdown cost L02 6.5 hours';
export const STEPS3 = 'Three steps to a faster changeover';
const ASK = 'Which line lost the most time?';
export const BACKUP = 'Backup: L02 stops by day';

export function checkSections(d: Deck, want: [string, RegExp][]): CheckResult {
  const rows = secRows(d).filter((r) => r.id);
  if (!rows.length) return no('Right-click a slide on the left and choose Add Section.');
  for (const [name, first] of want) {
    const r = rows.find((x) => x.name.toLowerCase().includes(name.toLowerCase()));
    if (!r) return no(`Add a section with the name ${name}.`);
    if (!r.slides.some((s) => first.test(slideNo(s)))) return no(`The section ${name} should start at another slide. Right-click it › Remove Section, and add it again.`);
  }
  return yes;
}

/** A Morph slide whose objects really change from the slide before. */
export function morphs(d: Deck): { s: Slide; moved: Obj[] }[] {
  return d.slides.flatMap((s, i) => {
    if (!i || s.transition?.effect !== 'Morph') return [];
    const used = new Set<string>();
    const moved = s.objs.filter((o) => {
      const p = morphFrom(d.slides[i - 1], o, used);
      return p && o.kind !== 'title' && (Math.abs(p.x - o.x) + Math.abs(p.y - o.y) + Math.abs(p.w - o.w) + Math.abs(p.h - o.h) > 1 || p.fill !== o.fill || p.rot !== o.rot || p.shape !== o.shape);
    });
    return [{ s, moved }];
  });
}

/** A menu made of Zoom tiles that opens at least `n` sections. */
export const zoomMenu = (d: Deck, n = 3) => d.slides.find((s) => new Set(s.objs.filter((o) => o.zoom?.k === 'section' && zoomSlides(d, o.zoom).length).map((o) => o.zoom!.to)).size >= n);

const CARD6 = /6\.5 h/;

const pi3: PptModule = {
  id: 'pi3',
  num: 3,
  app: 'ppt',
  course: 'ppti',
  title: 'Animation & interactivity',
  tagline: 'Morph, the Animation Pane, triggers, Zoom menus and links',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Morph',
      body: [
        '1. Duplicate the slide with [[Ctrl + D]].',
        '2. On the copy, move, resize or recolour objects.',
        '3. On the copy: **Transitions › Morph**. Keep it between 0.5 and 1.5 seconds.',
        '**Effect Options**: Objects, Words or Characters.',
      ],
      tip: 'Two different shapes? Give both the same name, starting with !!, in the Selection Pane. Morph then always matches them.',
    },
    {
      title: 'The Animation Pane',
      table: {
        head: ['Part', 'What it does'],
        rows: [
          ['On Click', 'Waits for your click'],
          ['With Previous', 'Plays together with the one before'],
          ['After Previous', 'Plays by itself when the one before ends'],
          ['Duration and Delay', 'How long it takes, and how long it waits'],
          ['Trigger', 'Plays when you click one object'],
          ['Animation Painter', 'Copies an animation to another object'],
        ],
      },
      tip: 'Entrance reveals, emphasis points, exit removes. One idea for each animation, never decoration.',
    },
    {
      title: 'Zoom',
      body: [
        '**Summary Zoom** makes a menu slide with a tile for each section. Click a tile to show that section, then you come back to the menu.',
        '**Section Zoom** jumps into one section. **Slide Zoom** jumps to one slide.',
        'The tiles are live: they change when the slides change.',
      ],
    },
    {
      title: 'Links and backup slides',
      body: [
        '[[Ctrl + K]] › **Place in This Document** links to a slide. A link can also open the Excel file or a web page.',
        '**Action buttons** go to the next slide, back or home.',
        'Hide detail slides at the end and link to them. You show them only when someone asks.',
      ],
    },
    {
      title: 'Sections',
      body: ['Right-click a slide › **Add Section**. Name sections by topic or by presenter. Collapse them for an overview, and move a section to move all its slides.'],
    },
  ],
  tasks: [
    {
      id: 'sections',
      title: 'Make three sections',
      steps: ['Right-click **The month in three numbers** › **Add Section**, name `Results`.', 'Right-click **Issues and actions** › **Add Section**, name `Issues`.', 'Right-click **Plan for December** › **Add Section**, name `Plan`.'],
      hints: ['Section is also on the Home tab.', 'A section starts at the slide you right-click.'],
      success: 'The deck has a structure, and Zoom can use it.',
      check: ({ deck }) =>
        checkSections(deck, [
          ['Results', /month in three/i],
          ['Issues', /issues and actions/i],
          ['Plan', /plan for december/i],
        ]),
    },
    {
      id: 'morph',
      title: 'Grow a card with Morph',
      steps: ['Click the thumbnail of **The month in three numbers** and press [[Ctrl + D]].', 'On the copy, make the **6.5 h** card much bigger and change its title to `Downtime was the problem`.', 'On the copy: **Transitions › Morph**, duration **1** second.'],
      hints: ['Morph goes on the second slide, not on the first.', 'The other cards can become smaller or move away.'],
      success: 'The card grows into its own story.',
      check: ({ deck }) => {
        const i = deck.slides.findIndex((s) => s === at(deck, KPI));
        const n = deck.slides[i + 1];
        if (!n || !objSays(n, CARD6) || n === at(deck, /issues and/i)) return no('Duplicate the slide The month in three numbers with Ctrl + D.');
        if (slideNo(n) === slideNo(deck.slides[i])) return no('Give the copy a title of its own, such as Downtime was the problem.');
        if (n.transition?.effect !== 'Morph') return no('Give the copy the Morph transition.');
        if (!morphs(deck).find((m) => m.s === n)?.moved.some((o) => CARD6.test(clean2(o)))) return no('On the copy, make the 6.5 h card bigger or move it.');
        if (n.transition.dur < 0.5 || n.transition.dur > 1.5) return no('Set the duration between 0.5 and 1.5 seconds.');
        return yes;
      },
    },
    {
      id: 'match',
      title: 'Match two different shapes',
      steps: ['**Issues and actions** has a small rectangle “6.5 h”. The next slide has a big circle. Open the Selection Pane with [[Alt + F10]].', 'Name both shapes `!!Downtime`.', 'Give the slide with the circle the **Morph** transition.'],
      hints: ['Type the name exactly the same on both slides.', 'Without the name, the circle only fades in.'],
      success: 'The rectangle turns into the circle, because the names match.',
      check: ({ deck }) => {
        const b = at(deck, BREAK);
        const a = at(deck, 'Issues and actions');
        const x = a?.objs.find((o) => o.shape && CARD6.test(clean2(o)));
        const y = b?.objs.find((o) => o.shape === 'oval');
        if (!a || !b || !x || !y) return no('The rectangle or the circle is missing. Undo or reset the deck.');
        if (!x.name?.startsWith('!!')) return no('Name the small rectangle on Issues and actions !!Downtime.');
        if (y.name?.toLowerCase() !== x.name.toLowerCase()) return no(`Give the circle the same name: ${x.name}.`);
        if (deck.slides.indexOf(b) !== deck.slides.indexOf(a) + 1) return no('The slide with the circle must come right after Issues and actions.');
        return b.transition?.effect === 'Morph' ? yes : no('Give the slide with the circle the Morph transition.');
      },
    },
    {
      id: 'pane',
      title: 'One click, three steps',
      steps: ['On **Three steps to a faster changeover**, give shape 1 the **Fade** animation.', 'Click **Animation Painter**, then shape 2. Do the same for shape 3.', 'In the **Animation Pane**, check the order 1, 2, 3. Set shapes 2 and 3 to **After Previous** with a **Delay** of 0.5.'],
      hints: ['Select a shape before you change Start, Duration or Delay.', 'The arrows in the pane move an animation earlier or later.'],
      success: 'One click plays the whole process, step by step.',
      check: (ctx) => {
        const s = at(ctx.deck, STEPS3);
        const list = s ? animOrder(s).filter((o) => o.kind === 'shape') : [];
        if (list.length < 3) return no(`All three shapes need the animation (${list.length} of 3).`);
        if (!did(ctx, 'animPainter')) return no('Copy the animation with Animation Painter.');
        if (list.some((o) => o.anim!.effect !== list[0].anim!.effect)) return no('Give all three shapes the same animation.');
        if (list.some((o, i) => !clean2(o).startsWith(String(i + 1)))) return no('Put the animations in the order 1, 2, 3 in the Animation Pane.');
        const late = list.slice(1).find((o) => o.anim!.start !== 'after' || !o.anim!.delay);
        return late ? no(`Shape ${clean2(late)[0]} should start After Previous, with a short delay.`) : yes;
      },
    },
    {
      id: 'trigger',
      title: 'Show the answer with a trigger',
      steps: ['On **Which line lost the most time?**, give the **answer** box the **Appear** animation.', '**Trigger › On Click of** › the **Show answer** button.'],
      hints: ['Select the answer box, not the button.', 'The names in the list are the names in the Selection Pane.'],
      success: 'The answer waits until you click the button.',
      check: ({ deck }) => {
        const s = at(deck, ASK);
        const a = s && objSays(s, /^L02/);
        const b = s && objSays(s, /show answer/i);
        if (!a || !b) return no('The answer or the button is missing. Undo or reset the deck.');
        if (!a.anim) return no('Select the answer box and give it an entrance animation.');
        return a.anim.trigger === b.id ? yes : no('Set the trigger to On Click of the Show answer button.');
      },
    },
    {
      id: 'chartanim',
      title: 'Reveal the chart bar by bar',
      steps: ['On **L02 missed target by 9.5%**, give the chart the **Fade** animation.', '**Animations › Effect Options › By Category**.'],
      hints: ['Select the chart and pick the animation first.'],
      success: 'You can talk about one line at a time.',
      check: ({ deck }) => {
        const c = at(deck, ACTION)?.objs.find((o) => o.chart);
        if (!c?.anim) return no('Select the chart and pick an entrance animation.');
        return c.anim.byCat ? yes : no('Choose Effect Options › By Category on the Animations tab.');
      },
    },
    {
      id: 'zoom',
      title: 'Build a menu with Summary Zoom',
      steps: ['**Insert › Zoom › Summary Zoom**.', 'The first slide of each section is ticked. **Untick the title slide**, then **Insert**.', 'Give the new slide the title `What do you want to see?`.'],
      hints: ['Make the three sections first.'],
      success: 'A menu slide: the audience chooses the order.',
      check: ({ deck }) => {
        const s = zoomMenu(deck);
        if (!s) return no('Insert a Summary Zoom with a tile for Results, Issues and Plan.');
        if (s.objs.some((o) => o.zoom && zoomSlides(deck, o.zoom)[0] === deck.slides[0])) return no('The title slide has a tile too. Delete that tile, or undo and untick the title slide.');
        return slideNo(s) ? yes : no('Give the menu slide a title.');
      },
    },
    {
      id: 'link',
      title: 'Hide a backup slide and link to it',
      steps: ['The last slide is a backup. Right-click it › **Hide Slide**.', 'On **L02 missed target by 9.5%**, select the **See the stops by day** box. [[Ctrl + K]] › **Place in This Document** › the backup slide.', 'On the backup slide, add **Insert › Action Buttons › Go Home**, or a link back.'],
      hints: ['A hidden slide is skipped in the show, but a link still opens it.', 'Click the border of the box, so the whole box is selected.'],
      success: 'The detail is ready when someone asks, and out of the way when nobody does.',
      check: ({ deck }) => {
        const b = at(deck, BACKUP);
        if (!b) return no('The backup slide is missing. Undo or reset the deck.');
        if (!b.hidden) return no('Hide the backup slide: right-click it › Hide Slide.');
        if (!at(deck, ACTION)?.objs.some((o) => o.link?.k === 'slide' && o.link.to === b.id)) return no('Link the See the stops by day box to the backup slide.');
        return b.objs.some((o) => o.link && ['slide', 'first', 'prev'].includes(o.link.k)) ? yes : no('Add a way back on the backup slide: Insert › Action Buttons › Go Home.');
      },
    },
    {
      id: 'run',
      title: 'Try the menu in the show',
      steps: ['Press [[F5]] and go to the menu slide.', 'Click a tile. Go through its slides until you are **back at the menu**.', 'Click another tile, then press [[Esc]].'],
      hints: ['Use the Right arrow to move through the section.', 'After the last slide of the section, one more step returns to the menu.'],
      success: 'You can present in any order.',
      check: (ctx) => {
        const runs = shows(ctx.log);
        if (!runs.some((r) => r.some((e) => e.action === 'zoom'))) return no('Start the show and click a tile on the menu slide.');
        if (!runs.some((r) => r.some((e) => e.action === 'return'))) return no('Go to the end of that section, so the show returns to the menu.');
        return runs.some((r) => r.some((e) => e.action === 'return') && r.filter((e) => e.action === 'zoom').length > 1) ? yes : no('Back at the menu, click a second tile in the same show.');
      },
    },
    {
      id: 'quiz',
      title: 'Check: Morph and Zoom',
      steps: ['Answer the two questions.'],
      hints: ['Read the tip about !! in the lesson.'],
      success: 'Movement that explains, and a deck you can steer.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () => {
    const issues = issuesSlide();
    issues.objs.push(shape('rect', 80, 72, 14, 14, ['6.5 h']));
    const brk = only(BREAK);
    brk.objs.push(shape('oval', 34, 28, 32, 56, ['6.5 h', 'lost in one week'], { fill: '#ED7D31' }));
    const steps = only(STEPS3);
    steps.objs.push(shape('arrow', 6, 36, 28, 34, ['1 Prepare']), shape('arrow', 36, 36, 28, 34, ['2 Change']), shape('arrow', 66, 36, 28, 34, ['3 Check']));
    const ask = only(ASK);
    ask.objs.push(shape('round', 34, 32, 32, 14, ['Show answer'], { name: 'Show answer button' }), textBox(24, 56, 52, 16, ['L02: 6.5 hours in one week'], { name: 'Answer' }));
    const chart = only(ACTION);
    chart.objs.push({ ...pctChart('Bar chart: L02 reached 90.5% of target, the lowest of five lines'), h: 56 }, textBox(62, 84, 32, 9, ['See the stops by day']));
    return desk([titleSlide(), kpiSlide(), chart, issues, brk, bullets('Plan for December', PLAN), steps, ask, backupSlide()]);
  },
};

export const titleSlide = () => makeSlide('Title Slide', { title: [tp('Line Performance Review')], subtitle: [tp('November 2026 · Production Planning')] }, { notes: 'Welcome everyone. Today is about November output, and about what we do next.' });
export function kpiSlide(): Slide {
  const s = only(KPI, { notes: 'We made 57,650 pieces, 99.4% of target. The missing pieces come from one breakdown on L02.' });
  ['!!KPI_Output', '!!KPI_Target', '!!KPI_Downtime'].forEach((name, i) => s.objs.push(shape('round', 8.5 + i * 29.7, 36, 23.62, 26.25, CARDS[i], { name })));
  return s;
}
export function issuesSlide(): Slide {
  const s = bullets('Issues and actions', [], { notes: 'Two issues, each with an action and an owner.' });
  return { ...s, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, paras: ISSUES.map(([t, l]) => tp(t, l)) } : o)) };
}
export function backupSlide(): Slide {
  const s = only(BACKUP);
  const row = (r: string[]) => r.map((t) => ({ t }));
  s.objs.push({ id: `${s.id}t`, kind: 'table', x: 6, y: 26, w: 70, h: 46, table: { style: 'medium', header: true, banded: true, rows: [row(['Date', 'Stop', 'Hours']), row(['3 Nov', 'Needle bar broken', '4.0']), row(['4 Nov', 'Waiting for the part', '2.0']), row(['6 Nov', 'Restart and test', '0.5'])] } });
  return s;
}

export default pi3;
