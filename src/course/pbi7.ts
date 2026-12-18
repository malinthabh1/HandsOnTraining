import {
  all,
  buildPbix,
  checkApp,
  checkApplied,
  checkBar,
  checkCards,
  checkDateTable,
  checkFiltered,
  checkMarked,
  checkMeasure,
  checkPromoted,
  checkPublished,
  checkQueryName,
  checkRefresh,
  checkRel,
  checkRemoved,
  checkSaved,
  checkSingleDirection,
  checkSlicer,
  checkSorted,
  checkTypes,
  checkUnpivot,
  EFFICIENCY,
  L02,
  lineTotal,
  TOTAL_OUTPUT,
  TOTAL_TARGET,
} from './pbiData';
import { DATE_LINE } from './pbi3';
import { quizCheck, type PbiModule, type QuizQuestion } from './types';

const CHECKLIST: QuizQuestion[] = [
  {
    q: 'What do you agree and sketch before you open Power BI Desktop?',
    options: ['The colours and the theme', 'The audience, the questions and the key numbers', 'The workspace name'],
    answer: 1,
    why: 'Plan the questions before you build: the rest of the checklist follows from them.',
  },
  {
    q: 'Next month’s export has the same mess: a Total row and two extra columns. What do you do?',
    options: ['Clean it again by hand', 'Nothing: Power Query repeats the steps on refresh', 'Ask for a new report'],
    answer: 1,
    why: 'Clean once in Power Query, refresh forever.',
  },
];

const L02_PCT = lineTotal('L02') / (550 * 20);

const pbi7: PbiModule = {
  id: 'b7',
  num: 7,
  app: 'pbi',
  course: 'pbi',
  title: 'Final project: your first report',
  tagline: 'From the raw export to a shared report, following the checklist',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'The production manager wants a one-page **Production overview** for November 2026 that line supervisors can open every morning.',
        'It must answer: How much did we make against target? How efficient were we? Which line is behind?',
        'You start from the raw files: the export, the line and style lists and the downtime sheet. Nothing is cleaned, modelled or measured yet.',
      ],
      tip: 'Each task is one line of the checklist. Use the notes from Modules 2 to 6 if you get stuck.',
    },
    {
      title: 'Your first report: a checklist',
      table: {
        head: ['', 'Step', 'Module'],
        rows: [
          ['1', 'Audience, questions and the key numbers agreed and sketched', '1'],
          ['2', 'Data in SharePoint, cleaned in Power Query, types set', '2'],
          ['3', 'Star schema, one-to-many relationships and a marked date table', '3'],
          ['4', 'Measures for every number, formatted, using DIVIDE', '4'],
          ['5', 'KPIs, trend and breakdown on a clean page with a few slicers', '5'],
          ['6', 'Published to a team workspace, refresh scheduled, shared as an app', '6'],
        ],
      },
    },
    {
      title: 'Key takeaways',
      body: ['Plan the questions before you build.', 'Clean once in Power Query, refresh forever.', 'Star schema plus a date table.', 'Measures for every number you show.'],
      tip: 'Q&A, the old “ask a question” box, retires in December 2026 in favour of Copilot.',
    },
  ],
  tasks: [
    {
      id: 'plan',
      title: '1. Plan it',
      steps: ['Read the brief in the notes, then answer the two questions.'],
      hints: ['Audience, questions, numbers, data.'],
      success: 'Supervisors, three questions, four numbers: output, % of target, efficiency, by line.',
      quiz: CHECKLIST,
      check: ({ answers }) => quizCheck('plan', CHECKLIST, answers),
    },
    {
      id: 'clean',
      title: '2. Clean the data in Power Query',
      steps: [
        '**Transform data**. On Sheet1: use the first row as headers, name it `Output`, remove Shift and Remarks, filter out the Total and blank rows, set Date to Date and the number columns to Whole number.',
        'Unpivot **Downtime** (Line stays), rename the columns `Week` and `Hours`, set Hours to Decimal number.',
        '**Close & Apply**.',
      ],
      hints: ['Filter the rows before you set the types, or the Total row shows Error.', 'Unpivot Other Columns, with Line selected.'],
      success: 'Clean tables in the model, and the same steps run on every refresh.',
      check: ({ pbix }) =>
        all(
          () => checkPromoted(pbix),
          () => checkQueryName(pbix),
          () => checkRemoved(pbix),
          () => checkFiltered(pbix),
          () => checkTypes(pbix),
          () => checkUnpivot(pbix),
          () => checkApplied(pbix),
        ),
    },
    {
      id: 'model',
      title: '3. Build the star schema',
      steps: [
        'In Model view, relate **Line[LineID]** and **Style[StyleID]** to Output.',
        `Create the Date table (\`${DATE_LINE}\`), mark it as a date table and relate **Date[Date]** to **Output[Date]**.`,
        'Keep every cross-filter direction **Single**.',
      ],
      hints: ['Modeling › New table for the Date table.', 'Drag key onto key in Model view.'],
      success: 'A star: Output in the middle, Line, Style and Date around it.',
      check: ({ pbix }) =>
        all(
          () => checkRel(pbix, ['Line', 'LineID'], ['Output', 'LineID']),
          () => checkRel(pbix, ['Style', 'StyleID'], ['Output', 'StyleID']),
          () => checkDateTable(pbix),
          () => checkMarked(pbix),
          () => checkRel(pbix, ['Date', 'Date'], ['Output', 'Date']),
          () => checkSingleDirection(pbix),
        ),
    },
    {
      id: 'measures',
      title: '4. Write the measures',
      steps: [
        'Create **Total Output**, **Total Target**, **% of Target** (with DIVIDE) and **Efficiency** (earned minutes over available minutes).',
        'Format % of Target and Efficiency as percentages with 1 decimal place.',
      ],
      hints: ['Efficiency needs earned minutes: SUMX(Output, Output[Pieces] * RELATED(Style[SAM])).', 'You can create Earned Minutes as its own measure and reuse it.'],
      success: '57,650 pieces, 99.4% of target, 77.9% efficiency.',
      check: ({ pbix }) =>
        all(
          () => checkMeasure(pbix, { name: 'Total Output', total: TOTAL_OUTPUT, under: [L02, lineTotal('L02')] }),
          () => checkMeasure(pbix, { name: 'Total Target', total: TOTAL_TARGET }),
          () => checkMeasure(pbix, { name: '% of Target', total: TOTAL_OUTPUT / TOTAL_TARGET, under: [L02, L02_PCT], uses: ['DIVIDE'], format: 'percent' }),
          () => checkMeasure(pbix, { name: 'Efficiency', total: EFFICIENCY, uses: ['DIVIDE'], format: 'percent' }),
        ),
    },
    {
      id: 'page',
      title: '5. Design the overview page',
      steps: [
        'Cards for **Total Output**, **% of Target** and **Efficiency** along the top.',
        'A bar chart of **Total Output by Line**, sorted largest first.',
        'A **Line** slicer. Optional: a title text box and a line chart of Efficiency by week.',
      ],
      hints: ['Click the empty canvas before you pick the next visual.', 'More options (…) › Sort axis on the bar chart.'],
      success: 'KPIs, the breakdown and a slicer: the supervisors’ three questions, answered on one page.',
      check: ({ pbix }) =>
        all(
          () => checkCards(pbix, ['Total Output', '% of Target', 'Efficiency']),
          () => checkBar(pbix),
          () => checkSorted(pbix),
          () => checkSlicer(pbix),
        ),
    },
    {
      id: 'share',
      title: '6. Publish and share',
      steps: [
        'Save the .pbix to **SharePoint**, then **Publish** to **Production Reports**.',
        'In the service: set the credentials, schedule two refreshes a day with failure notifications.',
        'Create an app for **Line supervisors**.',
      ],
      hints: ['The semantic model’s … › Settings holds credentials and refresh.', 'Not Publish to web.'],
      success: 'Your first report is live: fresh every morning, one link for every supervisor.',
      check: ({ pbix }) =>
        all(
          () => checkSaved(pbix),
          () => checkPublished(pbix),
          () => checkRefresh(pbix),
          () => checkApp(pbix),
        ),
    },
  ],
  build: () => buildPbix('raw'),
};

export default pbi7;
