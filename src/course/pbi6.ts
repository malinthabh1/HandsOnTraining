import { roleFilters } from '../pbi/dax';
import type { Pbix } from '../pbi/model';
import { all, buildPbix, checkApp, checkPublished, checkRefresh, checkSaved, evalIn, fail, LINES, model, ok, ran, VIEWERS, viewedAs } from './pbiData';
import type { CheckResult } from './types';
import { quizCheck, type PbiModule, type QuizQuestion } from './types';

export const PLANT = 'Dulayl';
const PLANT_OUTPUT = LINES.filter((l) => l.plant === PLANT).reduce((a, l) => a + l.total, 0);

export function checkAccess(p: Pbix): CheckResult {
  const r = checkPublished(p);
  if (!r.pass) return r;
  const a = p.service.access.find((x) => x.who === VIEWERS);
  if (!a) return fail(`Give ${VIEWERS} access to the workspace as Viewer (Manage access).`);
  if (a.role !== 'Viewer') return fail(`${VIEWERS} only need to view: change their role from ${a.role} to Viewer (Manage access).`);
  return ok;
}

export function checkRole(p: Pbix): CheckResult {
  const role = p.roles.find((r) => r.name.trim().toLowerCase() === PLANT.toLowerCase());
  if (!role) return fail(`Create a role named ${PLANT}: Modeling › Manage roles › + New.`);
  const f = role.filters.find((x) => x.table.toLowerCase() === 'line');
  if (!f) return fail(`Put the ${PLANT} role’s filter on the Line table: [Plant] = "${PLANT}".`);
  let v: unknown;
  try {
    v = evalIn(p, 'SUM(Output[Pieces])', roleFilters(model(p), role.filters));
  } catch (e) {
    return fail(`The ${PLANT} role’s filter has an error: ${(e as Error).message}`);
  }
  if (v !== PLANT_OUTPUT) return fail(`The ${PLANT} role should keep only the ${PLANT} lines (L01, L02, L03). Use the filter [Plant] = "${PLANT}".`);
  return ok;
}

const SHARE: QuizQuestion[] = [
  {
    q: 'Forty supervisors need the report. What’s the best way to share it?',
    options: ['Share the report with each of them', 'Publish an app', 'Email them the .pbix'],
    answer: 1,
    why: 'An app gives many viewers one link and a navigation menu, and updates reach everyone at once.',
  },
  {
    q: 'The data is on a SQL server in the plant’s own server room. What does scheduled refresh need?',
    options: ['Nothing', 'An on-premises data gateway', 'A Premium licence'],
    answer: 1,
    why: 'Local servers and network drives need a gateway, which IT sets up. SharePoint, OneDrive and cloud databases don’t.',
  },
  {
    q: 'A workspace Member opens a report with row-level security. What do they see?',
    options: ['Only their rows', 'Everything: Admins and Members bypass RLS', 'Nothing'],
    answer: 1,
    why: 'RLS applies to viewers. Give people who should only see their rows the Viewer role or app access.',
  },
];

const pbi6: PbiModule = {
  id: 'b6',
  num: 6,
  app: 'pbi',
  course: 'pbi',
  title: 'Publish & share',
  tagline: 'Workspaces, refresh, sharing and security',
  minutes: 20,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Publish to a workspace',
      body: [
        '1. Save the .pbix in SharePoint or OneDrive, not on your laptop. 2. **Home › Publish** to a **team workspace**, not My workspace. 3. Open it in the service (app.powerbi.com) and check every page and slicer. 4. Package it as an **app**.',
        'Publishing sends the report and its **semantic model** (the data and measures) to the workspace.',
      ],
      table: {
        head: ['Workspace role', 'Can'],
        rows: [
          ['Admin', 'Everything, including access'],
          ['Member', 'Publish, edit, share'],
          ['Contributor', 'Publish and edit content'],
          ['Viewer', 'View and interact only'],
        ],
      },
    },
    {
      title: 'Keep the data fresh',
      body: [
        '**Semantic model › Settings › Refresh**: up to 8 a day with Pro.',
        'SharePoint, OneDrive and Azure SQL refresh with no gateway. Local SQL servers and network drives need an **on-premises data gateway**.',
        'Set the data source **credentials** once. Turn on **failure notifications**: fix a failed refresh before people notice. Show the last refresh time on the report.',
      ],
    },
    {
      title: 'Share it the right way',
      table: {
        head: ['Way', 'When'],
        rows: [
          ['App', 'Many viewers: one link, a navigation menu, updates in one go'],
          ['Share a report', 'A few colleagues'],
          ['Teams tab', 'In the channel where the team already works'],
          ['Subscription', 'Email a snapshot of a page every morning'],
          ['Export', 'PDF or PowerPoint for meetings; Excel for the data behind a visual'],
        ],
      },
      tip: 'Never “Publish to web” for company data: it makes the report public on the internet, with no sign-in.',
    },
    {
      title: 'Security basics',
      body: [
        '**Row-level security**: same report, different rows. **Modeling › Manage roles**: add a role with a DAX filter such as `[Plant] = "Dulayl"` on Line. Test it with **View as**, then add people to the role in the service.',
        'Workspace Admins and Members bypass RLS: give viewers the Viewer role or app access.',
        'Apply the right sensitivity label. Give the least access people need. Check who has access every few months.',
      ],
    },
  ],
  tasks: [
    {
      id: 'save',
      title: 'Save the .pbix to SharePoint',
      steps: ['**File › Save as**, choose **SharePoint – Production team site**, **Save**.'],
      hints: ['On this PC, nobody else can find it, and you’re the only backup.'],
      success: 'Saved where the team can find it.',
      check: ({ pbix }) => checkSaved(pbix),
    },
    {
      id: 'publish',
      title: 'Publish to the team workspace',
      steps: ['Click **Home › Publish**.', 'Choose **Production Reports** and click **Select**.', 'Click **Open ‘Production Overview.pbix’ in Power BI**.'],
      hints: ['My workspace is only for you: shared content belongs in a team workspace.', 'Publish again to replace it in another workspace.'],
      success: 'The report and its semantic model are in the service.',
      check: ({ pbix }) => checkPublished(pbix),
    },
    {
      id: 'check',
      title: 'Check the published report',
      steps: ['In the service, open the **Production Overview** report from the workspace.', 'Click a line in the slicer and a bar: it works just like in Desktop.'],
      hints: ['Back in Desktop, the Power BI service ↗ button at the top right opens the service again.'],
      success: 'Always click through the published report once, as a viewer would.',
      check: ({ pbix, log }) => all(() => checkPublished(pbix), () => (ran(log, 'svcOpen', (d) => d === 'report') ? ok : fail('Open the report in the service: click its name in the workspace.'))),
    },
    {
      id: 'access',
      title: 'Give the supervisors the right role',
      steps: [`In the workspace, click **Manage access**.`, `${VIEWERS} are **Member**: change them to **Viewer**, then **Done**.`],
      hints: ['Members can edit, share and delete content. Supervisors only need to look.'],
      success: 'Least access: viewers view, builders build.',
      check: ({ pbix }) => checkAccess(pbix),
    },
    {
      id: 'refresh',
      title: 'Schedule the refresh',
      steps: [
        'In the workspace, open the semantic model’s **… › Settings**.',
        'Under **Data source credentials**, click **Edit credentials** and sign in.',
        'Turn on **scheduled refresh**, add two times (for example 06:00 and 14:00), tick **Send refresh failure notifications**, then **Apply**.',
      ],
      hints: ['The semantic model is the second row in the workspace list.', 'SharePoint is a cloud source: no gateway needed.'],
      success: 'Fresh data twice a day, and an email if a refresh fails.',
      check: ({ pbix }) => checkRefresh(pbix),
    },
    {
      id: 'rls',
      title: 'Row-level security for the Dulayl plant',
      steps: [
        'Back in Desktop (**← Power BI Desktop** at the top left), click **Modeling › Manage roles**.',
        `Click **+ New**, name the role \`${PLANT}\`, choose the **Line** table and type \`[Plant] = "${PLANT}"\`, then **Save**.`,
        `Click **Modeling › View as**, pick **${PLANT}**, **OK**: only L01, L02 and L03 are left.`,
      ],
      hints: ['The filter on Line flows to Output through the relationship.', 'Stop viewing returns to the full data.'],
      success: 'One report, and each plant sees only its own rows.',
      check: ({ pbix, log }) => all(() => checkRole(pbix), () => (viewedAs(log, PLANT) ? ok : fail(`Test the role: Modeling › View as › ${PLANT}.`))),
    },
    {
      id: 'app',
      title: 'Share it as an app',
      steps: ['Open the service again (**Power BI service ↗**, top right).', `In the workspace, click **Create app**, choose **${VIEWERS}** as the audience and **Publish app**.`, 'Don’t use Publish to web.'],
      hints: ['If you tried Publish to web, delete the embed code in the semantic model’s Settings.'],
      success: 'One link for every supervisor, and updates reach them all at once.',
      check: ({ pbix }) => checkApp(pbix),
    },
    {
      id: 'quiz',
      title: 'Quick check: sharing, refresh and security',
      steps: ['Answer the three questions.'],
      hints: ['Think about who can see what.'],
      success: 'Published to a team workspace, refresh scheduled, shared as an app.',
      quiz: SHARE,
      check: ({ answers }) => quizCheck('quiz', SHARE, answers),
    },
  ],
  build: () => buildPbix('report'),
};

export default pbi6;
