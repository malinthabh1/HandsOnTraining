import { buildApp, checkDescribed, checkLoadLess, checkNames, checkPublished, checkShared, fail, GROUP, COOWNER, ok } from './paData';
import { latest, type PaApp } from '../pa/model';
import { quizCheck, type CheckResult, type PaModule, type QuizQuestion } from './types';

const PRACTICE: QuizQuestion[] = [
  {
    q: 'Which name follows the naming convention for the findings gallery?',
    options: ['Gallery1_3', 'galFindings', 'Findings Gallery'],
    answer: 1,
    why: 'A short prefix for the control type (gal), then what it shows. No spaces, so it’s easy to use in formulas.',
  },
  {
    q: 'The app is slow to open. What helps most?',
    options: ['A bigger OnStart that loads everything up front', 'Load less: a light OnStart, delegable filters, fewer controls, small images', 'More screens'],
    answer: 1,
    why: 'Load only what a screen needs, when it needs it. Use Monitor to see what’s slow.',
  },
  {
    q: 'Copilot wrote a formula for you. Who is responsible for it?',
    options: ['Copilot', 'Microsoft', 'You: check it, test it and understand it before you publish'],
    answer: 2,
    why: 'Copilot helps you start faster, but the maker owns the app and everything in it.',
  },
];

/** The last version saved before this module: the untidy one, which is live. */
const START_VERSION = 2;

/** Shared with the group, with a co-owner, and no longer person by person. */
function checkGroupOnly(a: PaApp): CheckResult {
  const r = checkShared(a);
  if (!r.pass) return r;
  const solo = a.shares.find((s) => s.role === 'User' && s.who !== GROUP);
  if (solo) return fail(`Stop sharing with ${solo.who} one by one: they’re in ${GROUP}. Share › Stop sharing.`);
  return ok;
}

const pa6: PaModule = {
  id: 'c6',
  num: 6,
  app: 'pa',
  course: 'pa',
  title: 'Good practice',
  tagline: 'Naming, performance and governance: an app others can run',
  minutes: 18,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Name everything',
      table: {
        head: ['Prefix', 'For', 'Example'],
        rows: [
          ['scr', 'Screen', 'scrBrowse'],
          ['gal', 'Gallery', 'galFindings'],
          ['frm', 'Form', 'frmFinding'],
          ['btn', 'Button', 'btnSave'],
          ['txt', 'Text input', 'txtSearch'],
          ['drp', 'Drop down', 'drpStatus'],
          ['lbl', 'Label', 'lblCount'],
          ['var / loc / col', 'Global variable / context variable / collection', 'varUser, locHelp, colAreas'],
        ],
      },
      tip: 'Renaming in the tree view updates every formula that uses the name.',
    },
    {
      title: 'Performance',
      body: [
        '**Load less.** Let delegable filters bring back only the rows a screen needs. Don’t copy the whole list into a collection.',
        '**A light OnStart.** Every second there is a second people wait. Use App.Formulas for values you need everywhere.',
        '**Fewer controls** per screen, **small images**, and no LookUp inside gallery rows (it runs once per row).',
        '**Monitor** shows each call to the data and how long it took.',
      ],
    },
    {
      title: 'Governance',
      body: [
        'Build in the right **environment** (not your personal default for team apps). Follow your company’s **data policies**.',
        'At least one **co-owner**, and share with a **group**. Write a one-paragraph **description**: what it does, who owns it, which data it uses.',
        '**Copilot** can draft screens and formulas, but you stay responsible: read, test and understand everything before you publish.',
      ],
    },
  ],
  tasks: [
    {
      id: 'names',
      title: 'Name the screens and controls',
      steps: [
        'In the tree view, rename **Screen1**, **Screen2** and **Screen3** to `scrBrowse`, `scrDetail` and `scrEdit`.',
        'Rename the gallery, forms, buttons, text input, drop-down and **Label1** / **Label7** with prefixes: `galFindings`, `frmFinding`, `frmDetail`, `btnNew`, `btnSave`, `txtSearch`, `drpStatus`, `lblHeader`, `lblCount`…',
      ],
      hints: ['Double-click a name in the tree view to rename it.', 'Select a control on the canvas to find it in the tree view.'],
      success: 'Anyone can read the formulas now, including you in six months.',
      check: ({ app }) => checkNames(app),
    },
    {
      id: 'load',
      title: 'Stop copying the whole list',
      steps: ['Select **App** in the tree view and delete the `ClearCollect(colAll, GembaFindings)` in **OnStart**.', 'In the gallery’s **Items**, use `GembaFindings` instead of `colAll`.'],
      hints: ['ClearCollect from SharePoint copies only the first 500 items.', 'App checker shows a warning for it too.'],
      success: 'The app opens faster, sees every finding, and is always up to date.',
      check: ({ app }) => checkLoadLess(app),
    },
    {
      id: 'describe',
      title: 'Describe the app',
      steps: ['Open **Settings**.', 'In **Description**, say what the app does, who owns it and which list it uses, for example: `Log Gemba walk findings and track them until closed. Owner: Production. Data: GembaFindings list on the Gemba Walk site.`'],
      hints: ['A sentence or two is enough.'],
      success: 'Admins and future makers know what the app is for and who to ask.',
      check: ({ app }) => checkDescribed(app),
    },
    {
      id: 'share',
      title: 'Share with a group and a co-owner',
      steps: [`Click **Share**. Add **${GROUP}** as a User and **${COOWNER}** as a **Co-owner**, with an email invitation.`, 'Stop sharing with **Nimali Silva** and **Ruwan Jayasinghe**: they’re in the group.'],
      hints: ['Stop sharing is in the Shared with list, at the bottom of the Share dialog.'],
      success: 'Group sharing, and two owners: no app that only one person can fix.',
      check: ({ app }) => checkGroupOnly(app),
    },
    {
      id: 'publish',
      title: 'Save and publish the tidy version',
      steps: ['Press [[Ctrl + S]], then **Publish › Publish** › **Publish this version**.'],
      hints: ['App checker should be clear first.'],
      success: 'The tidy, faster version is live.',
      check: ({ app }) => (latest(app) <= START_VERSION ? fail('Save the tidy version first: Ctrl + S. Then publish it.') : checkPublished(app)),
    },
    {
      id: 'quiz',
      title: 'Quick check: good practice',
      steps: ['Answer the three questions.'],
      hints: ['Short prefixes, light loading, a named owner.'],
      success: 'An app the team can trust and keep running.',
      quiz: PRACTICE,
      check: ({ answers }) => quizCheck('quiz', PRACTICE, answers),
    },
  ],
  build: () => buildApp('messy'),
};

export default pa6;
