import { buildPbix, checkSaved, fail, ok, ran } from './pbiData';
import { quizCheck, type PbiModule, type QuizQuestion } from './types';

const SAM: QuizQuestion[] = [
  {
    q: 'Open the Style table in Table view. What is the SAM (standard minutes) of style ST-221?',
    options: ['24', '26.5', '22'],
    answer: 1,
    why: 'ST-221 takes 26.5 standard minutes a piece. Table view shows the data the model holds, after Power Query has cleaned it.',
  },
];

const LICENCES: QuizQuestion[] = [
  {
    q: 'You build a report in Power BI Desktop with a Free licence. What can you do with it?',
    options: ['Share it with the whole team', 'Publish it to My workspace, for yourself', 'Publish it to a team workspace'],
    answer: 1,
    why: 'Free lets you build in Desktop and publish to My workspace for yourself. Sharing needs Pro.',
  },
  {
    q: 'You have Pro and share a report from a normal team workspace. Who else needs Pro?',
    options: ['Nobody', 'Only Admins of the workspace', 'Everyone who views it'],
    answer: 2,
    why: 'You and the people viewing need Pro, unless the workspace is on a Fabric (F64+) or Premium capacity, where free users can view.',
  },
];

const PLAN: QuizQuestion[] = [
  {
    q: 'What comes first when you plan a report?',
    options: ['Pick the visuals from the gallery', 'Who it’s for and which questions it must answer', 'Import every table you can find'],
    answer: 1,
    why: 'Audience and questions first, then agree the numbers, then find the data. Sketch the page before you build.',
  },
  {
    q: 'Which is a good question for a report to answer?',
    options: ['“Show everything about production”', '“Which line is behind target today?”', '“Use all the colours”'],
    answer: 1,
    why: 'A specific question tells you which numbers and visuals the page needs.',
  },
];

const pbi1: PbiModule = {
  id: 'b1',
  num: 1,
  app: 'pbi',
  course: 'pbi',
  title: 'Getting started',
  tagline: 'Power BI Desktop and the service, licences and planning a report',
  minutes: 12,
  available: true,
  version: 1,
  learn: [
    {
      title: 'How a report is built',
      body: [
        'Every report follows the same steps: **get data**, **transform** it in Power Query, **model** it, **calculate** with DAX, **visualise** it, then **publish and share**.',
        'The first five happen in **Power BI Desktop**, a free Windows app. Publishing and sharing happen in the **Power BI service** (app.powerbi.com). Viewers can also use Teams or **Power BI Mobile**.',
      ],
      tip: 'This course uses one example throughout: November 2026 output by line, style and day from a garment plant.',
    },
    {
      title: 'Power BI Desktop at a glance',
      body: [
        'The **ribbon**: Get data, Transform data, New measure, Publish.',
        'The **views** on the left: **Report** (the canvas), **Table** (the data), **Model** (tables and relationships) and **DAX query**.',
        'The **canvas** is the report page. **Pages** are tabs along the bottom, like sheets in Excel.',
        'On the right: **Filters**, **Visualizations** (pick a visual, add fields, format it) and **Data** (every table, column and measure).',
      ],
    },
    {
      title: 'Desktop, service and licences',
      table: {
        head: ['Licence', 'You can', 'Good for'],
        rows: [
          ['Free', 'Use Desktop; publish to My workspace for yourself', 'Learning and personal analysis'],
          ['Pro', 'Publish to team workspaces and share with other Pro users', 'Most report builders'],
          ['Premium Per User', 'Pro features plus larger models and more refreshes', 'Heavier models'],
          ['Fabric / Premium capacity', 'Free users can view content shared from it', 'Sharing with many viewers'],
        ],
      },
      tip: 'Rule of thumb: to share a report, you and the people viewing it need Pro, unless the workspace is on a Fabric or Premium capacity.',
    },
    {
      title: 'Plan before you build',
      body: [
        '**Who is it for?** Supervisors on the floor read differently from managers in a review.',
        '**Which questions must it answer?** “Which line is behind target today?”, not “show everything”.',
        '**Which numbers prove it?** Output, target, % of target, efficiency: defined the same for everyone.',
        '**Where is the data?** Files, SharePoint lists, a database. Who owns it and how often it changes.',
        'Sketch the page on paper: KPIs at the top, a trend, a breakdown, detail at the bottom.',
      ],
    },
  ],
  tasks: [
    {
      id: 'views',
      title: 'Visit the Table and Model views',
      steps: ['Click the **Table view** icon on the left (the second one).', 'Then the **Model view** icon (the third).', 'Go back to **Report view** (the first).'],
      hints: ['The view icons run down the left edge of the window.', 'Hover over an icon to see its name.'],
      success: 'Report to build pages, Table to check data, Model for relationships, DAX query to test formulas.',
      check: ({ log }) => {
        const v = log.flatMap((e) => (e.name === 'view' ? [e.detail ?? ''] : []));
        const t = v.indexOf('Table');
        const m = v.indexOf('Model');
        if (t < 0) return fail('Open Table view: the second icon on the left.');
        if (m < 0) return fail('Now open Model view: the third icon on the left.');
        if (!v.slice(Math.max(t, m) + 1).includes('Report')) return fail('Go back to Report view: the first icon on the left.');
        return ok;
      },
    },
    {
      id: 'table',
      title: 'Look up a value in Table view',
      steps: ['Open **Table view**.', 'In the **Data** pane, click the **Style** table.', 'Find ST-221 and answer the question.'],
      hints: ['Click a table’s name in the Data pane to show it in Table view.', 'SAM is the last column of the Style table.'],
      success: 'Table view is the quickest way to check what the model really holds.',
      quiz: SAM,
      check: ({ log, answers }) => {
        if (!ran(log, 'view', (d) => d === 'Table')) return fail('Open Table view first: the second icon on the left.');
        return quizCheck('table', SAM, answers);
      },
    },
    {
      id: 'page',
      title: 'Add a page named By line',
      steps: ['In Report view, click **+** next to the page tabs at the bottom (or Insert › New page).', 'Double-click the new tab and type `By line`, then press [[Enter]].'],
      hints: ['Page tabs work like sheet tabs in Excel.', 'Double-click a tab to rename it.'],
      success: 'One page per question: an overview first, the detail on other pages.',
      check: ({ pbix }) => {
        if (pbix.pages.length < 2) return fail('Add a new page: + next to the page tabs.');
        if (!pbix.pages.some((p) => p.name.trim().toLowerCase() === 'by line')) return fail('Rename the new page By line: double-click its tab.');
        return ok;
      },
    },
    {
      id: 'licences',
      title: 'Quick check: licences',
      steps: ['Answer the two questions.'],
      hints: ['Free is for building and personal use; Pro is for sharing.'],
      success: 'Check with IT which licences you have before you promise a report to a large audience.',
      quiz: LICENCES,
      check: ({ answers }) => quizCheck('licences', LICENCES, answers),
    },
    {
      id: 'plan',
      title: 'Quick check: plan before you build',
      steps: ['Answer the two questions.'],
      hints: ['The most common beginner mistake is dragging fields until something looks good.'],
      success: 'Audience, questions, numbers, data: then sketch it.',
      quiz: PLAN,
      check: ({ answers }) => quizCheck('plan', PLAN, answers),
    },
    {
      id: 'save',
      title: 'Save the file to SharePoint',
      steps: ['Open **File › Save as**.', 'Keep the name `Production Overview` and choose **SharePoint – Production team site**.', 'Click **Save**.'],
      hints: ['The file is on this PC now: the title bar says so.', 'A file in SharePoint or OneDrive can be found by the team, and the published report can refresh from it.'],
      success: 'Saved to SharePoint: not on your laptop, where nobody else can reach it.',
      check: ({ pbix }) => checkSaved(pbix),
    },
  ],
  build: () => buildPbix('report'),
};

export default pbi1;
