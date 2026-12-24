import { alertFlow, build, byName, fail, itemTrig, ok, ran, savedFlow, isFail, tryItem, whyFailed, withRuns, FINDINGS, T } from './flowData';
import { quizCheck, type FlowModule, type QuizQuestion } from './types';

export const NOTIFY = 'Gemba - Notify owner on new finding';

const READ: QuizQuestion[] = [
  {
    q: 'What starts this flow?',
    options: ['A new email in the Inbox', 'A new item in the GembaFindings list', 'A button in the mobile app'],
    answer: 1,
    why: 'The trigger is the first card: When an item is created, on the GembaFindings list.',
  },
  {
    q: 'Who gets the email?',
    options: ['Always the same person', 'Everyone in the team', 'The address in OwnerEmail of the new finding'],
    answer: 2,
    why: 'To holds a token, OwnerEmail. It’s filled in from the new item each time the flow runs.',
  },
];
const TYPES: QuizQuestion[] = [
  {
    q: 'A report should go out every Monday at 7:00. Which type of flow?',
    options: ['Automated cloud flow', 'Instant cloud flow', 'Scheduled cloud flow'],
    answer: 2,
    why: 'Scheduled flows start at set times, with the Recurrence trigger.',
  },
  {
    q: 'Something should happen each time a form is submitted. Which type?',
    options: ['Automated cloud flow', 'Instant cloud flow', 'Desktop flow'],
    answer: 0,
    why: 'Automated flows start on an event: a new item, a new email, a submitted form.',
  },
  {
    q: 'How many triggers does a flow have?',
    options: ['One', 'One for each action', 'As many as you like'],
    answer: 0,
    why: 'Every flow has exactly one trigger, then actions that run from top to bottom.',
  },
];
const LICENCES: QuizQuestion[] = [
  {
    q: 'Your scheduled flow uses SharePoint, Outlook and Teams. Which licence does it need?',
    options: ['Microsoft 365 is enough', 'Power Automate Premium for you', 'Power Automate Premium for everyone who gets the email'],
    answer: 0,
    why: 'These are standard connectors, and Microsoft 365 covers them.',
  },
  {
    q: 'An instant flow reads a SQL Server table. Who needs Power Automate Premium?',
    options: ['Nobody', 'Only the owner', 'The owner and everyone who runs it'],
    answer: 2,
    why: 'SQL Server is a premium connector. For instant flows, everyone who runs them needs the licence.',
  },
];
const PLAN: QuizQuestion[] = [
  {
    q: 'Which answer to “What starts it?” is clear enough to build from?',
    options: ['When something is wrong on the floor', 'A new finding with severity 4 or 5', 'Regularly'],
    answer: 1,
    why: 'Be exact: an event, a button or a time. This one names the list event and the condition.',
  },
  {
    q: 'The flow should tell the maintenance team. Who should it write to?',
    options: ['The technician you know best', 'A group or shared mailbox', 'Yourself, and you forward it'],
    answer: 1,
    why: 'People move and go on leave. Groups and shared mailboxes keep the flow working.',
  },
];

const flow1: FlowModule = {
  id: 'f1',
  num: 1,
  app: 'flow',
  course: 'flow',
  title: 'Getting started',
  tagline: 'Types of flows, the designer, licences and a plan',
  minutes: 18,
  available: true,
  version: 1,
  learn: [
    {
      title: 'What Power Automate is for',
      body: [
        'Power Automate runs routine work for you. A **flow** starts by itself, then sends emails, posts in Teams, updates lists or asks for approval.',
        'Every flow has **one trigger** (what starts it) and then **actions** (what it does), from top to bottom.',
      ],
      tip: 'This course continues the Gemba walk example from Power Apps Basics: findings in a SharePoint list, each with an owner and a due date.',
    },
    {
      title: 'Types of flows',
      table: {
        head: ['Type', 'Starts', 'Example'],
        rows: [
          ['Automated', 'On an event', 'A new list item, email or form response'],
          ['Instant', 'On a button', 'In the mobile app, Teams or a Power App'],
          ['Scheduled', 'At set times', 'Every morning at 7:00'],
          ['Desktop', 'On a Windows PC', 'Repeats clicks and typing (a separate topic)'],
        ],
      },
    },
    {
      title: 'The flow designer at a glance',
      body: [
        'The flow is a column of **cards**: the trigger first, then the actions.',
        'Select a card, and its settings open in the **configuration pane** on the left: Parameters, Settings, Code view and About.',
        'The **+** between two cards adds a step there.',
        'At the top: **Flow checker** finds errors, **Save** keeps your changes, and **Test** runs the flow.',
      ],
      keys: [
        ['Ctrl + S', 'Save the flow'],
        ['Ctrl + Z', 'Undo'],
        ['Ctrl + Y', 'Redo'],
      ],
      tip: 'In this practice, the tabs at the top are the apps your flows work with: SharePoint, Outlook, Teams, Forms and a Power App. You can add an item or read an email there and watch your flow react.',
    },
    {
      title: 'Licences and connectors',
      table: {
        head: ['Connector', 'Type', 'Licence'],
        rows: [
          ['SharePoint, Outlook, Teams, OneDrive, Excel', 'Standard', 'Microsoft 365'],
          ['Forms, Planner, Approvals, Notifications', 'Standard', 'Microsoft 365'],
          ['SQL Server, Dataverse', 'Premium', 'Power Automate Premium'],
          ['HTTP, custom connectors, gateway data', 'Premium', 'Power Automate Premium'],
        ],
      },
      tip: 'A premium connector needs a Premium licence for the flow’s owner. For an instant flow, everyone who runs it needs one too.',
    },
    {
      title: 'Plan before you build',
      body: [
        '**What starts it?** An event, a button or a time. Be exact.',
        '**What should happen?** Each step, in order.',
        '**Who and where?** People, channels, lists and folders. Use groups, not names.',
        '**What can go wrong?** Missing data, no owner, a weekend. Decide what happens then.',
      ],
      tip: 'Draw it as boxes on paper first. It takes five minutes and saves hours.',
    },
  ],
  tasks: [
    {
      id: 'open',
      title: 'Open a flow in the designer',
      steps: ['On **My flows**, click **Edit** beside **Gemba - Notify owner on new finding**.', 'Click the first card, **When an item is created**, and read its parameters.', 'Then click **Send an email (V2)**.'],
      hints: ['The first card is the trigger.', 'The settings of the card you click open on the left.'],
      success: 'One trigger, one action. The orange tokens are filled in from the new item on every run.',
      check: ({ log }) => {
        if (!ran(log, 'select', (d) => d === 'When an item is created')) return fail('Open the flow with Edit, then click the trigger card, When an item is created.');
        if (!ran(log, 'select', (d) => d === 'Send an email (V2)')) return fail('Now click the card Send an email (V2).');
        return ok;
      },
    },
    {
      id: 'read',
      title: 'Read the flow',
      steps: ['Look at both cards and answer the two questions.'],
      hints: ['The trigger’s List Name tells you what it watches.', 'Look at the To field of the email.'],
      success: 'You can read any flow this way: what starts it, then what happens, top to bottom.',
      quiz: READ,
      check: ({ answers }) => quizCheck('read', READ, answers),
    },
    {
      id: 'run',
      title: 'Watch it run',
      steps: ['Open the **SharePoint** tab at the top. In **GembaFindings**, click **New** and save a finding.', 'Click **See the run** in the message that appears.', 'Open the **Outlook** tab and read the email your flow sent.'],
      hints: ['An example finding is filled in, so you can save it as it is.', 'If the message has gone, open the flow’s name on My flows: every run is in the 28-day run history.'],
      success: 'You added a row, and the owner had an email a moment later. Nobody had to remember to send it.',
      check: ({ s, log }) => {
        const f = byName(s, NOTIFY);
        if (!f) return fail('The flow is missing. Use Reset flows to bring it back.');
        const r = f.runs.find((x) => Number((x.trig.body as { ID?: number })?.ID) > 130);
        if (!r) return fail('Add a new item to GembaFindings in the SharePoint tab: New, then Save.');
        if (r.status !== 'Succeeded') return whyFailed(r);
        if (!ran(log, 'openRun')) return fail('Open the run: See the run in the message, or the 28-day run history on the flow’s page.');
        if (!ran(log, 'app', (d) => d === 'outlook')) return fail('Open the Outlook tab to see the email that was sent.');
        return ok;
      },
    },
    {
      id: 'edit',
      title: 'Change the subject and save',
      steps: ['Open the flow in the designer and click **Send an email (V2)**.', 'Put `Gemba: ` at the start of the **Subject**, before `New finding:`. Keep the **Title** token.', 'Press [[Ctrl + S]], or click **Save**.'],
      hints: ['Click at the very start of the Subject field, then type.', 'Not saved shows beside the flow’s name until you save.'],
      success: 'Your own words and tokens mix freely. A change only counts from the next run after you save.',
      check: ({ s }) => {
        const x = savedFlow(s, NOTIFY);
        const f = byName(s, NOTIFY);
        if (!f) return fail('The flow is missing. Use Reset flows to bring it back.');
        const r = tryItem(s, f);
        if (!r) return fail('The trigger should still be When an item is created, on GembaFindings.');
        if (r.run.status === 'Failed') return whyFailed(r.run);
        const m = r.mails[0]?.subject ?? '';
        if (!/^gemba:/i.test(m)) return fail(`The subject reads “${m}”. Start it with Gemba:`);
        if (!m.includes('Test finding')) return fail('The subject lost its Title token. Click the lightning icon beside Subject and pick Title.');
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'types',
      title: 'Quick check: types of flows',
      steps: ['Answer the three questions.'],
      hints: ['An event, a button or a time?'],
      success: 'The type is named after what starts the flow.',
      quiz: TYPES,
      check: ({ answers }) => quizCheck('types', TYPES, answers),
    },
    {
      id: 'licences',
      title: 'Quick check: licences',
      steps: ['Answer the two questions.'],
      hints: ['Standard connectors come with Microsoft 365.'],
      success: 'Look for the Premium label before you build on a connector.',
      quiz: LICENCES,
      check: ({ answers }) => quizCheck('licences', LICENCES, answers),
    },
    {
      id: 'plan',
      title: 'Quick check: plan the flow',
      steps: ['Answer the two questions.'],
      hints: ['Think about someone else having to build it from your words.'],
      success: 'What starts it, what happens, who and where, what can go wrong: four lines before you open the designer.',
      quiz: PLAN,
      check: ({ answers }) => quizCheck('plan', PLAN, answers),
    },
  ],
  build: () => {
    const f = alertFlow(NOTIFY, '');
    const [mail] = f.def.steps;
    const def = { ...f.def, steps: [{ ...mail, name: 'Send an email (V2)', p: { ...mail.p, body: `Area: ${T('Area')}\nSeverity: ${T('Severity')}\nDue: ${T('DueDate')}` } }] };
    const s = build({ ...f, def, saved: def });
    return withRuns(s, NOTIFY, [
      { at: '2026-12-15T04:12:00Z', trig: itemTrig(s, FINDINGS, 127) },
      { at: '2026-12-16T05:40:00Z', trig: itemTrig(s, FINDINGS, 128) },
    ]);
  },
};

export default flow1;
