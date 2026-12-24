import { AT7, build, byName, callFlow, checkEach, checkNames, closedFlow, draftFlow, fail, isFail, isOverdue, ok, OVERDUE, reminderFlow, savedFlow, SHARED, stepsOf, TEST_ITEM, FINDINGS } from './flowData';
import { GROUP } from '../flow/model';
import { passes, triggerData } from '../flow/run';
import type { FlowCtx } from '../flow/ctx';
import { quizCheck, type FlowModule, type QuizQuestion } from './types';

export const OLDNAME = 'My flow 3';
export const REMINDER = 'Gemba - Daily overdue reminder';
export const CALL = 'Gemba - Call for safety help';
export const CLOSED = 'Gemba - Thank the team when closed';

const RULES: QuizQuestion[] = [
  {
    q: 'What counts towards the 6,000 requests a day on a Microsoft 365 licence?',
    options: ['Each flow you own', 'Each action that runs, loops included', 'Only the failed runs'],
    answer: 1,
    why: 'Every action counts, and a loop multiplies them. Filter early and avoid big loops.',
  },
  {
    q: 'An old tutorial tells you to open the Copilot pane in the flow designer. You can’t find it. Why?',
    options: ['Microsoft retired it on 30 November 2026', 'You need a Premium licence', 'It only works in the mobile app'],
    answer: 0,
    why: 'Flows built with it keep running, but the pane is gone. You build and edit in the designer itself.',
  },
  {
    q: 'An approval is still waiting after five weeks. What happened to the run?',
    options: ['It waits forever', 'It was approved automatically', 'It timed out: a run lasts up to 30 days'],
    answer: 2,
    why: 'A run can last up to 30 days, waiting included. Send a reminder before then.',
  },
  {
    q: 'You want to use a connector nobody has used here before. What first?',
    options: ['Build with it in your own trial environment', 'Ask the Digital Team: a data policy may block it, and it may be premium', 'Share your password with a colleague who has it'],
    answer: 1,
    why: 'Data policies decide which connectors may work together. Ask before you build on one.',
  },
];

/** The reminder, under its new name or still under the old one. */
const reminder = (s: FlowCtx['s']) => byName(s, REMINDER) ?? byName(s, OLDNAME);
const renamed = (s: FlowCtx['s']) => (byName(s, REMINDER) ? ok : fail(`Rename the flow to ${REMINDER} first (it was ${OLDNAME}).`));

const flow6: FlowModule = {
  id: 'f6',
  num: 6,
  app: 'flow',
  course: 'flow',
  title: 'Share and good practice',
  tagline: 'Owners, names, trigger conditions and rules: flows that run when you’re away',
  minutes: 25,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Owners and sharing',
      body: [
        '**Co-owners** can edit the flow and see its runs. Add a **group**, not single people.',
        '**Run only users** can press the button of an instant flow, but can’t change it.',
        'Each action runs as the account behind its **connection**. An email sent through yours comes from you.',
        'Send team messages from a **shared mailbox**, not your own.',
      ],
      tip: 'When someone leaves, their account is disabled, and flows tied to it stop.',
    },
    {
      title: 'Name it and explain it',
      table: {
        head: ['Item', 'Do', 'Example'],
        rows: [
          ['Flow name', 'Area - what it does', 'Gemba - Daily overdue reminder'],
          ['Actions', 'Rename every card', 'Get overdue open findings'],
          ['Variables', 'var + purpose', 'varOverdueCount'],
          ['Notes', '… › Add a note on tricky steps', 'Filter uses internal column names'],
          ['Description', 'Purpose, owner, trigger, data', 'One paragraph on the flow’s page'],
        ],
      },
      tip: '“Send an email (V2) 3” tells the next person nothing. “Email owner of overdue finding” tells them everything.',
    },
    {
      title: 'Trigger conditions',
      body: [
        'In the trigger’s **Settings**, a **trigger condition** stops the flow from starting when it isn’t needed.',
        '`@equals(triggerOutputs()?[\'body/Status\'],\'Closed\')` runs the flow only for closed items.',
      ],
      tip: 'A condition inside the flow still uses a run each time. A trigger condition doesn’t.',
    },
    {
      title: 'Limits worth knowing',
      table: {
        head: ['Limit', 'What it means'],
        rows: [
          ['6,000 requests a day', 'For each Microsoft 365 user. Every action counts.'],
          ['28 days', 'How long run details are kept.'],
          ['30 days', 'The longest a run can last, waiting for approvals included.'],
          ['Unused flows', 'May be turned off after a warning email to the owner.'],
        ],
      },
    },
    {
      title: 'Governance and AI',
      body: [
        '**Environment:** build team flows where the Digital Team says, not in a trial.',
        '**Data policies:** some connectors may be blocked. Ask before you use a new one.',
        '**Solutions:** package important flows, to move and back them up.',
        '**AI:** Microsoft retired the Copilot pane in the flow designer on 30 November 2026. Existing flows keep running. Whatever helps you build a flow, you test it and you own it.',
      ],
    },
  ],
  tasks: [
    {
      id: 'names',
      title: 'Give the flow and its cards real names',
      steps: ['Edit **My flow 3**. Click its name at the top and change it to `Gemba - Daily overdue reminder`.', 'Rename each action to say what it does here, such as `Get overdue open findings`. Click a card, then its name at the top of the pane.', 'Save.'],
      hints: ['Three cards need a name: Get items, Apply to each and Send an email (V2).', 'The tokens follow the new names by themselves.'],
      success: 'Now the flow explains itself, and so will its run history.',
      check: ({ s }) => {
        const a = renamed(s);
        if (!a.pass) return a;
        const f = draftFlow(s, REMINDER);
        if (isFail(f)) return f;
        const n = checkNames(f.def);
        if (!n.pass) return n;
        const x = savedFlow(s, REMINDER);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'explain',
      title: 'Add a note and a description',
      steps: ['Select the card that gets the findings, then **…** › **Add a note**. Write why it filters. Save.', 'Go back to the flow’s page. In **Description**, write its purpose, who looks after it, when it runs and which list it uses.'],
      hints: ['The back arrow at the top left of the designer opens the flow’s page.', 'One or two sentences is enough.'],
      success: 'A flow you can understand in six months is a flow you can fix.',
      check: ({ s }) => {
        const f = reminder(s);
        if (!f) return renamed(s);
        const get = stepsOf(f.def, 'getItems')[0];
        if (!get?.note?.trim()) return fail('Add a note to the card that gets the findings: select it, then … › Add a note.');
        if (f.description.trim().length < 30) return fail('Write a description on the flow’s page: purpose, owner, when it runs and the list it uses.');
        const x = savedFlow(s, f.name);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'owners',
      title: 'Add co-owners',
      steps: ['On the flow’s page, under **Owners**, click **Add an owner**.', 'Add the group **Digital Team**.'],
      hints: ['Groups are at the top of the list.'],
      success: 'Anyone in the Digital Team can fix it when you’re away.',
      check: ({ s }) => {
        const f = reminder(s);
        if (!f) return renamed(s);
        if (f.owners.includes(GROUP)) return ok;
        return fail(f.owners.length > 1 ? 'Add the group Digital Team, not single people: groups survive staff changes.' : 'Add the group Digital Team as an owner of the reminder, on the flow’s page.');
      },
    },
    {
      id: 'mailbox',
      title: 'Send from the team’s mailbox',
      steps: ['The reminders come from your own address. In the loop, add **Send an email from a shared mailbox (V2)**, from `gemba@contoso.com`, with the same **To**, **Subject** and **Body**.', 'Delete the old email card. Give the new one a clear name, and save.'],
      hints: ['OwnerEmail, Title and DueDate are under the card that gets the findings.', 'The Body needs text too, such as Please close this finding, and the DueDate token.'],
      success: 'Replies go to the team, and nothing changes when you do.',
      check: ({ s }) => {
        const f = reminder(s);
        if (!f) return renamed(s);
        const r = checkEach(s, f, isOverdue, SHARED);
        if (!r.pass) return r;
        const n = checkNames(f.def);
        if (!n.pass) return n;
        const x = savedFlow(s, f.name);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'runonly',
      title: 'Let others press the button',
      steps: ['Open the page of **Gemba - Call for safety help**, an instant flow.', 'Under **Run only users**, add the group **Line supervisors**.'],
      hints: ['Run only users only appears for instant flows.', 'Don’t add them as owners: they need the button, not the design.'],
      success: 'Supervisors can run it. Only owners can change it.',
      check: ({ s }) => {
        const f = byName(s, CALL);
        if (!f) return fail('The flow is missing. Use Reset flows to bring it back.');
        if (f.owners.includes('Line supervisors')) return fail('Line supervisors are owners, so they can change the flow. Remove them there, and add them as run only users.');
        return f.runOnly.includes('Line supervisors') ? ok : fail('Add the group Line supervisors under Run only users.');
      },
    },
    {
      id: 'when',
      title: 'Run only when it matters',
      steps: [
        '**Gemba - Thank the team when closed** runs on every change to a finding. Edit it and select the trigger.',
        'In **Settings** › **Trigger conditions**, enter `@equals(triggerOutputs()?[\'body/Status\'],\'Closed\')`.',
        'Save. Then change a finding’s status in SharePoint to see when it runs.',
      ],
      hints: ['Settings is the second tab of the pane.', 'Straight single quotes, and the @ at the start.'],
      success: 'Fewer runs, fewer requests, and no thank-you for work that isn’t finished.',
      check: ({ s }) => {
        const f = draftFlow(s, CLOSED);
        if (isFail(f)) return f;
        const t = f.def.trigger;
        if (!t?.when?.trim()) return fail('Select the trigger, open Settings, and enter the trigger condition.');
        const on = (Status: string) => {
          const d = triggerData(t, { type: 'item', list: FINDINGS, item: { ...TEST_ITEM, Status }, created: false }, s.world.now);
          return !!d && passes(t, d, s.world);
        };
        if (!on('Closed')) return fail('With this condition, the flow doesn’t run for a closed finding. Check the quotes, the brackets and the word Closed.');
        if (on('Open') || on('In progress')) return fail('The flow still runs for findings that aren’t closed.');
        const x = savedFlow(s, CLOSED);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'solution',
      title: 'Put the reminder in a solution',
      steps: ['Open **Solutions** on the left.', 'Click **Add existing cloud flow**, and add the daily overdue reminder.'],
      hints: ['Leave the designer with the back arrow to see the menu on the left.'],
      success: 'It can now be moved to another environment and backed up, with its connections.',
      check: ({ s }) => (reminder(s)?.solution ? ok : fail('Add the daily overdue reminder to the solution, under Solutions.')),
    },
    {
      id: 'rules',
      title: 'Quick check: limits and rules',
      steps: ['Answer the four questions.'],
      hints: ['Limits and governance are the last two notes.'],
      success: 'Treat an important flow like any other system: known owners, agreed place, written down.',
      quiz: RULES,
      check: ({ answers }) => quizCheck('rules', RULES, answers),
    },
  ],
  build: () => build(reminderFlow(OLDNAME, OVERDUE, AT7, ['Get items', 'Apply to each', 'Send an email (V2)']), callFlow(CALL), closedFlow(CLOSED)),
};

export default flow6;
