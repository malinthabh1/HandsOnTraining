import { makeSlide, tp } from '../ppt/model';
import type { Deck, Obj } from '../ppt/model';
import { isGrey, pointFill, slideCm } from '../ppt/plus';
import type { PptCtx } from '../ppt/ctx';
import type { CheckResult } from './types';
import { at, CARDS, checkChartData, desk, did, lineChart, no, objSays, only, PCT_LINES, pic, shape, textBox, yes } from './piData';
import { SUMMARY_NOTES } from './pptData';
import type { PptModule } from './types';
import { quizCheck } from './types';

const quiz = [
  { q: 'Which slide title works best?', options: ['Output by line', 'November data', 'L02 missed target by 9.5%'], answer: 2, why: 'It says what the chart shows, so people get the point at once.' },
  { q: 'You use Subtract on two shapes. Which one stays?', options: ['The first one you selected', 'The bigger one', 'The one in front'], answer: 0, why: 'The first selected shape stays and keeps its formatting.' },
];

export const KPI = 'The month in three numbers';
export const FLOOR = 'The team behind the numbers';
export const HOW = 'How we change over in 40 minutes';
const FRAME = 'A frame made of two shapes';

/** The slide the action title goes on, before and after. */
export const outputSlide = (d: Deck) => at(d, /l02.*9\.5|output by line/i);

export function checkFocus(d: Deck): CheckResult {
  const s = outputSlide(d);
  const r = checkChartData(s);
  if (!r.pass) return r;
  const c = lineChart(s)!.chart!;
  const i = c.cats.findIndex((x) => /l02/i.test(x));
  const fills = c.cats.map((_, k) => pointFill(d, c, 0, k));
  if (fills.some((f, k) => k !== i && !isGrey(f))) return no('Make the bars grey first: select the chart, then Format › Shape Fill.');
  if (isGrey(fills[i])) return no('Now click the L02 bar once more, so only that bar is selected, and give it one strong colour.');
  if (!c.labels) return no('Turn on Data Labels on the Chart Design tab.');
  if (c.gridlines) return no('Turn off Gridlines. The labels show the numbers.');
  if (c.legend) return no('Turn off the Legend: there is only one series.');
  if (c.axis) return no('Turn off the Value Axis. The labels show the numbers.');
  return yes;
}

/** The three number cards: one size, in one row, with equal gaps. */
export function checkCards(d: Deck, title: string | RegExp = KPI): CheckResult {
  const s = at(d, title);
  const cards = s ? CARDS.map(([n]) => objSays(s, new RegExp(n.replace('.', '\\.')))) : [];
  if (!s || cards.some((c) => !c)) return no('The three number cards are missing. Undo or reset the deck.');
  const cs = (cards as Obj[]).sort((a, b) => a.x - b.x);
  const cm = slideCm(d);
  const w = (o: Obj) => (o.w / 100) * cm.w;
  const h = (o: Obj) => (o.h / 100) * cm.h;
  const bad = cs.find((o) => Math.abs(w(o) - 8) > 0.06 || Math.abs(h(o) - 5) > 0.06);
  if (bad) return no(`Every card should be 8 cm wide and 5 cm high. One is ${w(bad).toFixed(1)} × ${h(bad).toFixed(1)} cm.`);
  if (Math.max(...cs.map((o) => o.y)) - Math.min(...cs.map((o) => o.y)) > 0.4) return no('Line the cards up: select all three, then Arrange › Align Top.');
  const g1 = cs[1].x - cs[0].x - cs[0].w;
  const g2 = cs[2].x - cs[1].x - cs[1].w;
  if (g1 < 0 || g2 < 0) return no('Two cards overlap. Move one, then use Distribute Horizontally.');
  if (Math.abs(g1 - g2) > 0.6) return no('Make the gaps equal: Arrange › Distribute Horizontally.');
  return yes;
}

function checkPictures(ctx: PptCtx): CheckResult {
  const pics = at(ctx.deck, FLOOR)?.objs.filter((o) => o.kind === 'pic') ?? [];
  if (pics.length < 3) return no('Keep all three pictures on the slide. Undo or reset the deck.');
  const shapes = pics.map((p) => p.crop?.shape ?? '');
  const ratios = pics.map((p) => p.crop?.ratio ?? '');
  if (!shapes.every((x) => x && x === shapes[0]) && !ratios.every((x) => x && x === ratios[0])) return no('Give all three pictures the same crop: Picture Format › Crop › Aspect Ratio › 1:1.');
  if (!ctx.deck.compress) return no('Now Picture Format › Compress Pictures, for all the pictures in the file.');
  if (ctx.deck.compress !== 'Web' && ctx.deck.compress !== 'E-mail') return no('Choose Web (150 ppi) or E-mail (96 ppi) to make the file small.');
  return yes;
}

const pi2: PptModule = {
  id: 'pi2',
  num: 2,
  app: 'ppt',
  course: 'ppti',
  title: 'Advanced design',
  tagline: 'Action titles, clear charts, exact alignment, merged shapes, video',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Design rules that always work',
      table: {
        head: ['Rule', 'What it means'],
        rows: [
          ['Alignment', 'Every object lines up with something'],
          ['Contrast', 'The important thing looks clearly different'],
          ['Repetition', 'Same colours, fonts and places on every slide'],
          ['Proximity', 'Related things are close together'],
          ['White space', 'Empty space makes the message clear'],
          ['One message', 'The title says the point, not the topic'],
        ],
      },
      tip: '“L02 missed target by 9.5%” says more than “Output by line”.',
    },
    {
      title: 'Line things up exactly',
      keys: [
        ['Alt + F9', 'Show or hide the guides'],
        ['Alt + F10', 'Selection Pane: name, hide and reorder objects'],
        ['Ctrl + drag', 'Copy an object, or add a guide'],
        ['Ctrl + D again', 'One more copy, with the same spacing'],
        ['Shift while rotating', 'Turn in steps of 15 degrees'],
        ['Ctrl + Shift + C / V', 'Copy and paste formatting'],
      ],
      body: ['**Shape Format › Align** lines objects up and makes the gaps equal. **Size & Position** takes exact numbers.'],
    },
    {
      title: 'Merge Shapes',
      body: ['Select the shape to **keep** first, then [[Shift]] + click the other one. **Shape Format › Merge Shapes**.'],
      table: {
        head: ['Command', 'Result'],
        rows: [
          ['Union', 'One shape from both'],
          ['Combine', 'Both, with a hole where they overlap'],
          ['Fragment', 'Every piece on its own'],
          ['Intersect', 'Only the part they share'],
          ['Subtract', 'The first shape, minus the second'],
        ],
      },
    },
    {
      title: 'Charts that make a point',
      body: [
        '1. The slide title says the conclusion.',
        '2. Grey for the background, one colour for the point.',
        '3. Data labels, so you can remove the gridlines and the axis.',
        '**Chart Design › Edit Data** changes the figures. You can also paste a chart from Excel with a link.',
      ],
    },
    {
      title: 'Pictures and video',
      body: [
        'Crop all pictures to the same ratio or shape. **Remove Background** works well for product photos.',
        '**Compress Pictures** makes a big file small enough to send.',
        'For a video: **Trim Video**, start **Automatically** or on click, and add **captions** when people speak.',
      ],
    },
  ],
  tasks: [
    {
      id: 'title',
      title: 'Write an action title',
      steps: ['On slide 2 the title is only a topic: “Output by line”.', 'Change it to `L02 missed target by 9.5%`.'],
      hints: ['L02 made 90.5% of its target. 100 − 90.5 = 9.5.'],
      success: 'People know the point before they read the chart.',
      check: ({ deck }) => {
        const s = outputSlide(deck);
        if (!s) return no('The slide needs a title that names L02 and 9.5%.');
        return at(deck, /l02/i) && at(deck, /9\.5\s*%/) ? yes : no('Change the title from the topic to the conclusion: L02 missed target by 9.5%.');
      },
    },
    {
      id: 'chart',
      title: 'Insert a bar chart',
      steps: ['The text box on slide 2 holds the figures. Click in it, press [[Ctrl + A]] and [[Ctrl + C]]. Then click its border and press [[Delete]].', '**Insert › Chart › Clustered Bar**.', 'Click **Clear the sheet**, click cell **A1** and press [[Ctrl + V]]. Close the sheet.'],
      hints: ['You can also type: L01 101.4, L02 90.5, L03 106.7, L04 96.9, L05 100.9.', 'Chart Design › Edit Data opens the sheet again.'],
      success: 'A real chart: change a number and the bar moves.',
      check: ({ deck }) => {
        const s = outputSlide(deck);
        const r = checkChartData(s);
        if (!r.pass) return r;
        return s!.objs.some((o) => o.kind === 'text' && /L01/.test((o.paras ?? []).map((p) => p.runs.map((x) => x.t).join('')).join(' '))) ? no('Delete the text box with the figures. The chart shows them now.') : yes;
      },
    },
    {
      id: 'focus',
      title: 'Grey for all, one colour for the point',
      steps: [
        'Select the chart. **Format › Shape Fill**: grey.',
        'Click the **L02** bar twice, slowly: the first click selects all the bars, the second only that one. Fill it **orange**.',
        '**Chart Design**: turn **Data Labels** on, and **Gridlines**, **Legend** and **Value Axis** off.',
      ],
      hints: ['The Format tab says whether all the bars or one bar is selected.', 'Turn the chart title off too: the slide title says it.'],
      success: 'Everyone looks at L02 first.',
      check: ({ deck }) => checkFocus(deck),
    },
    {
      id: 'align',
      title: 'Three cards in a perfect row',
      steps: ['On **The month in three numbers**, press [[Alt + F9]] to show the guides.', 'Select the three cards. **Size & Position**: height **5** cm, width **8** cm.', '**Arrange › Align Top**, then **Arrange › Distribute Horizontally**.'],
      hints: ['Shift + click selects more than one object.', 'Press Enter after each number in the Format pane.'],
      success: 'Exact sizes and equal gaps look calm and planned.',
      check: (ctx) => {
        const r = checkCards(ctx.deck);
        if (!r.pass) return r;
        return did(ctx, 'guides') ? yes : no('The cards are right. Now press Alt + F9 to see the guides.');
      },
    },
    {
      id: 'names',
      title: 'Name the cards',
      steps: ['Press [[Alt + F10]] for the **Selection Pane**.', 'Double-click each name: `!!KPI_Output` (57,650), `!!KPI_Target` (99.4%) and `!!KPI_Downtime` (6.5 h).'],
      hints: ['Click a card to see which name is marked in the pane.', 'The two exclamation marks tell Morph to match the objects. You need that in the next module.'],
      success: 'Good names make animations and Morph much easier.',
      check: ({ deck }) => {
        const s = at(deck, KPI);
        for (const [i, n] of ['!!KPI_Output', '!!KPI_Target', '!!KPI_Downtime'].entries()) {
          const o = s && objSays(s, new RegExp(CARDS[i][0].replace('.', '\\.')));
          if (o?.name?.toLowerCase() !== n.toLowerCase()) return no(`Name the ${CARDS[i][0]} card ${n} in the Selection Pane.`);
        }
        return yes;
      },
    },
    {
      id: 'merge',
      title: 'Cut a hole with Merge Shapes',
      steps: ['On **A frame made of two shapes**, click the big **rectangle** first.', '[[Shift]] + click the **circle** on it.', '**Shape Format › Merge Shapes › Subtract**.'],
      hints: ['The order matters. If the circle stays, press Ctrl + Z and start with the rectangle.'],
      success: 'A custom frame, made from two basic shapes.',
      check: ({ deck }) => {
        const o = at(deck, FRAME)?.objs.find((x) => x.merge);
        if (!o) return no('Select the rectangle, Shift + click the circle, then Merge Shapes › Subtract.');
        if (o.merge!.op !== 'subtract') return no('That was a different command. Press Ctrl + Z, then choose Subtract.');
        return o.merge!.parts[0].shape === 'oval' ? no('The circle stayed. Press Ctrl + Z and select the rectangle first.') : yes;
      },
    },
    {
      id: 'pictures',
      title: 'Same crop, smaller file',
      steps: ['On **The team behind the numbers**, select the three pictures. **Picture Format › Crop › Aspect Ratio › 1:1**.', '**Compress Pictures**: untick **Apply only to this picture** and choose **Web (150 ppi)**.'],
      hints: ['Crop to Shape works too, if all three have the same shape.'],
      success: 'The pictures look like one set, and the file is small enough to send.',
      check: checkPictures,
    },
    {
      id: 'video',
      title: 'Add a short video',
      steps: ['On **How we change over in 40 minutes**: **Insert › Video › Stock Videos**.', '**Playback › Trim Video**: keep **10 seconds** or less.', 'Start: **Automatically**. Then click **Insert Captions**.'],
      hints: ['The Playback tab shows when the video is selected.', 'Set the end time to 10 in Trim Video.'],
      success: 'Short, starts by itself, and everyone can follow it.',
      check: ({ deck }) => {
        const v = at(deck, HOW)?.objs.find((o) => o.video)?.video;
        if (!v) return no('Insert a stock video on the slide How we change over in 40 minutes.');
        if (v.to - v.from > 10) return no(`The video plays for ${v.to - v.from} seconds. Trim it to 10 or less.`);
        if (!v.auto) return no('Set Start to Automatically on the Playback tab.');
        return v.captions ? yes : no('Click Insert Captions on the Playback tab.');
      },
    },
    {
      id: 'quiz',
      title: 'Check: design choices',
      steps: ['Answer the two questions.'],
      hints: ['Read the design rules in the lesson again.'],
      success: 'Say the point in the title, and show it with one colour.',
      quiz,
      check: ({ answers }) => quizCheck('quiz', quiz, answers),
    },
  ],
  build: () => {
    const out = only('Output by line');
    out.objs.push(textBox(6, 26, 44, 40, PCT_LINES));
    const kpi = only(KPI, { notes: SUMMARY_NOTES });
    kpi.objs.push(shape('round', 7, 30, 22, 24, CARDS[0]), shape('round', 36, 38, 27, 30, CARDS[1]), shape('round', 72, 33, 20, 22, CARDS[2]));
    const frame = only(FRAME);
    frame.objs.push(shape('rect', 25, 30, 50, 54), shape('oval', 39, 38, 22, 38, [], { fill: '#ED7D31' }));
    const floor = only(FLOOR);
    floor.objs.push(pic('sewing', 6, 28, 28, 38, 'Operators at a sewing line'), pic('team', 38, 30, 24, 52, 'The team in a meeting'), pic('factory', 66, 28, 28, 30, 'The factory floor'));
    return desk([makeSlide('Title Slide', { title: [tp('Line Performance Review')], subtitle: [tp('November 2026 · Production Planning')] }), out, kpi, frame, floor, only(HOW)]);
  },
};

export default pi2;
