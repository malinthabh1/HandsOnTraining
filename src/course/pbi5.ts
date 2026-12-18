import { all, barByLine, buildPbix, checkBar, checkCards, checkSlicer, checkSorted, fail, ok, pageVisuals, ran, usesCol, usesMeasure } from './pbiData';
import { quizCheck, type PbiModule, type QuizQuestion } from './types';

export const CARDS = ['Total Output', '% of Target', 'Efficiency', 'Downtime h'];

const CHOOSE: QuizQuestion[] = [
  {
    q: 'How does efficiency change over November?',
    options: ['Line chart', 'Donut chart', 'Card'],
    answer: 0,
    why: 'Anything over time is a line chart.',
  },
  {
    q: 'Which line produced the most?',
    options: ['Pie chart', 'Bar chart, sorted largest first', 'Table'],
    answer: 1,
    why: 'Bars compare categories. Sorted, the answer is the top bar.',
  },
  {
    q: 'How are we doing on output this month: one number?',
    options: ['Card', 'Line chart', 'Map'],
    answer: 0,
    why: 'A card (or KPI) for the headline number.',
  },
  {
    q: 'When is a donut chart a good choice?',
    options: ['Whenever there are many categories', 'Sparingly, with two or three slices', 'For trends over time'],
    answer: 1,
    why: 'Parts of a whole are easier to read as a stacked bar. Keep pies and donuts to two or three slices.',
  },
];

const lineChart = (p: Parameters<typeof pageVisuals>[0]) => pageVisuals(p).find((v) => v.type === 'line' && usesCol(v.cat, 'Date', 'Week') && usesMeasure(v, 'Efficiency'));

const pbi5: PbiModule = {
  id: 'b5',
  num: 5,
  app: 'pbi',
  course: 'pbi',
  title: 'Visualise',
  tagline: 'The right visual, clear pages and easy filtering',
  minutes: 22,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Choose the right visual',
      table: {
        head: ['Question', 'Visual', 'Example'],
        rows: [
          ['How are we doing on one number?', 'Card / KPI', 'Output 57,650 · 99.4% of target'],
          ['How do items compare?', 'Bar or column chart', 'Output by line'],
          ['How does it change over time?', 'Line chart', 'Efficiency by week'],
          ['What makes up the total?', 'Stacked bar (or donut, sparingly)', 'Defects by type'],
          ['What are the exact numbers?', 'Table or matrix', 'Line × week with totals'],
        ],
      },
      tip: 'Start from the question, not the gallery. Avoid 3D, gauges for everything, and maps unless location matters.',
    },
    {
      title: 'Build and format a visual',
      body: [
        '1. Click an empty spot on the canvas, then a visual in **Visualizations**.',
        '2. Drop in the fields: tick them in the **Data** pane, or drag them onto the canvas or into the wells (Y-axis, X-axis…).',
        '3. Sort it: **More options (…) › Sort axis**.',
        '4. Format it: a title that says what it shows, data labels instead of gridlines, one colour. Less is more.',
      ],
    },
    {
      title: 'Slicers, filters and interactions',
      body: [
        '**Slicers** sit on the page for viewers: date, plant, line. Keep them few and obvious.',
        'The **Filters** pane filters a visual, a page or all pages. **Click a bar** and the other visuals filter to it (cross-filtering); **Format › Edit interactions** controls that.',
        '**View › Sync slicers** keeps a date slicer the same on every page.',
        '**Drill down** goes plant › line › week › day; **drill through** jumps to a detail page; **tooltips** add context on hover.',
      ],
    },
    {
      title: 'Design a clear page',
      body: [
        'Most important numbers top left. Overview first, detail lower down or on another page.',
        'Same colours mean the same thing everywhere. Highlight only what needs attention.',
        'A title that says what the page shows. Use the company theme: **View › Themes**.',
      ],
    },
  ],
  tasks: [
    {
      id: 'cards',
      title: 'Four KPI cards',
      steps: [
        'Click **Card** in Visualizations, then tick **Total Output** in the Data pane (the calculator icon).',
        'Click an empty spot of the canvas and repeat for **% of Target**, **Efficiency** and **Downtime h**.',
        'Line the cards up along the top of the page.',
      ],
      hints: ['With a visual selected, ticking a field adds it to that visual. Click the empty canvas first to start a new one.', 'Use the measures, not the Pieces column: measures carry their format.'],
      success: 'The headline numbers, top left, where everyone reads first.',
      check: ({ pbix }) => checkCards(pbix, CARDS),
    },
    {
      id: 'bar',
      title: 'A bar chart of output by line',
      steps: ['Click an empty spot, then **Clustered bar chart**.', 'Tick **Line** in the Line table (it goes to the Y-axis) and **Total Output** (the X-axis).', 'Resize it with the handle at the bottom right.'],
      hints: ['Or drag Line onto the Y-axis well and Total Output onto the X-axis well.'],
      success: 'One bar per line.',
      check: ({ pbix }) => checkBar(pbix),
    },
    {
      id: 'sort',
      title: 'Sort the bars largest first',
      steps: ['Hover over the bar chart and click **More options (…)**.', 'Choose **Sort axis › Total Output**, then **Sort descending**.'],
      hints: ['The … button is at the top right of the visual.'],
      success: 'L03 on top, L02 at the bottom: the ranking is obvious at a glance.',
      check: ({ pbix }) => checkSorted(pbix),
    },
    {
      id: 'format',
      title: 'Give it a clear title and data labels',
      steps: ['Select the bar chart and open **Format visual** in Visualizations.', 'Type the title `Output by line`.', 'Turn on **Data labels**.'],
      hints: ['The automatic title “Total Output by Line” works, but a short title of your own reads better.'],
      success: 'Data labels instead of gridlines: viewers read the exact number.',
      check: ({ pbix }) => {
        const b = barByLine(pbix);
        if (!b) return checkBar(pbix);
        if (!b.titleOn || (b.title ?? '').trim().toLowerCase() !== 'output by line') return fail('Type the bar chart’s title: Output by line (Format visual › Title text).');
        if (!b.labels) return fail('Turn on the bar chart’s data labels (Format visual).');
        return ok;
      },
    },
    {
      id: 'line',
      title: 'A line chart of efficiency by week',
      steps: ['Click an empty spot, then **Line chart**.', 'Tick **Week** in the Date table (the X-axis) and **Efficiency** (the Y-axis).'],
      hints: ['Week comes from the Date table, so every fact table can use it.', 'If Week lands in the wrong well, drag it to the X-axis.'],
      success: 'Efficiency climbs from week 45 to week 48.',
      check: ({ pbix }) => {
        if (lineChart(pbix)) return ok;
        const l = pageVisuals(pbix).find((v) => v.type === 'line');
        if (!l) return fail('Add a line chart: Visualizations › Line chart.');
        if (!usesCol(l.cat, 'Date', 'Week')) return fail('Put Date[Week] on the line chart’s X-axis.');
        return fail('Put the Efficiency measure on the line chart’s Y-axis.');
      },
    },
    {
      id: 'slicer',
      title: 'Add a Line slicer and try it',
      steps: ['Click an empty spot, then **Slicer**, and tick **Line** in the Line table.', 'Tick **L02** in the slicer: every visual filters to L02.', 'Click a bar in the bar chart too: the other visuals filter to that line.'],
      hints: ['Clear selections returns to all lines.', 'Click the same bar again to stop cross-filtering.'],
      success: 'Slicers and cross-filtering let viewers explore without changing the report.',
      check: ({ pbix, log }) =>
        all(
          () => checkSlicer(pbix),
          () => (ran(log, 'slicer', (d) => d !== '') ? ok : fail('Tick a line in the slicer to try it.')),
          () => (ran(log, 'crossFilter', (d) => d !== '') ? ok : fail('Click a bar in a chart: the other visuals filter to it.')),
        ),
    },
    {
      id: 'theme',
      title: 'Apply a theme',
      steps: ['Open the **View** tab and pick a theme other than **Default**.'],
      hints: ['In your company, use the company theme so every report looks the same.'],
      success: 'One theme gives every visual the same fonts and colours.',
      check: ({ pbix }) => (pbix.theme !== 'Default' ? ok : fail('Pick a theme on the View tab.')),
    },
    {
      id: 'quiz',
      title: 'Quick check: choose the right visual',
      steps: ['Answer the four questions.'],
      hints: ['Start from the question.'],
      success: 'KPIs, a trend and a breakdown on a clean page with a few slicers.',
      quiz: CHOOSE,
      check: ({ answers }) => quizCheck('quiz', CHOOSE, answers),
    },
  ],
  build: () => buildPbix('measures'),
};

export default pbi5;
