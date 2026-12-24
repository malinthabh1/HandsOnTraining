import { all, build, draftFlow, fail, FINDINGS, isFail, ok, ranWell, savedFlow, stepsOf, tryItem, tryNow, TZ, whyFailed } from './flowData';
import type { FlowCtx } from '../flow/ctx';
import type { Flow } from '../flow/model';
import { quizCheck, type CheckResult, type FlowModule, type QuizQuestion } from './types';

export const ALERT = 'Gemba - New finding alert';
export const COUNT = 'Stores - Monday count reminder';

const PICK: QuizQuestion[] = [
  {
    q: 'Which trigger starts a flow when a supplier’s email arrives?',
    options: ['Recurrence', 'When a new email arrives', 'When an item is created'],
    answer: 1,
    why: 'The Outlook trigger. Filter it by sender, subject or attachments, so only the right emails start the flow.',
  },
  {
    q: 'In a token, where does the value come from?',
    options: ['From the trigger or an earlier action of the same run', 'From the last run', 'You type it before each run'],
    answer: 0,
    why: 'Dynamic content is data from earlier steps. That’s why a step can’t use something that comes after it.',
  },
  {
    q: 'Why does the list keep the owner’s address in a Text column, OwnerEmail?',
    options: ['Person columns aren’t allowed in SharePoint', 'Text columns load faster', 'The flow can put it straight into To'],
    answer: 2,
    why: 'A plain email address works directly in To, with nothing to unpack.',
  },
];

const trial = (s: FlowCtx['s'], f: Flow): CheckResult | ReturnType<typeof tryItem> & object => {
  const r = tryItem(s, f);
  if (!r) return fail('In the trigger, pick the site Gemba Walk and the list GembaFindings.');
  return r;
};

const flow2: FlowModule = {
  id: 'f2',
  num: 2,
  app: 'flow',
  course: 'flow',
  title: 'Triggers and actions',
  tagline: 'Build your first flow: a trigger, an email, dynamic content and a test',
  minutes: 28,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Triggers you’ll use most',
      table: {
        head: ['Trigger', 'Starts when'],
        rows: [
          ['When an item is created', 'A new row is added to a SharePoint list. There’s also “created or modified”.'],
          ['When a new email arrives', 'Outlook gets an email. Filter by sender, subject or attachments.'],
          ['When a new response is submitted', 'Someone answers a form in Microsoft Forms.'],
          ['Recurrence', 'It’s time: every day at 7:00, every Monday.'],
          ['Manually trigger a flow', 'Someone presses the button in the mobile app or Teams.'],
          ['When Power Apps calls a flow', 'A button in your app runs it.'],
        ],
      },
    },
    {
      title: 'Actions you’ll use most',
      table: {
        head: ['Action', 'Does'],
        rows: [
          ['Send an email (V2)', 'Sends from your mailbox, or a shared one'],
          ['Post message in a chat or channel', 'Posts in Teams as the Flow bot or as you'],
          ['Create item, Update item', 'Adds or changes a row in a list'],
          ['Get items', 'Gets many rows, with a filter'],
          ['Create file', 'Saves a file in SharePoint or OneDrive'],
          ['Start and wait for an approval', 'Asks, waits, then acts on the outcome'],
        ],
      },
      tip: 'After clicking +, search for an action by name. You rarely need to browse the connectors.',
    },
    {
      title: 'Dynamic content',
      body: [
        'Click in a field, then the **lightning icon** beside it (or type `/`), and pick a value from the trigger or an earlier action.',
        'It appears as a **token**, such as Title. Each run fills it in with that run’s data.',
        'Mix tokens with your own words: `New finding: ` and then the **Title** token.',
      ],
      tip: 'Keep email addresses in a Text column such as OwnerEmail. The flow can put it straight into To.',
    },
    {
      title: 'Your first flow, step by step',
      body: [
        '**1. Create** › Automated cloud flow. Give it a clear name and choose the trigger.',
        '**2. Trigger:** pick the site and the list.',
        '**3. Action:** Send an email (V2), with tokens from the trigger.',
        '**4. Save and test:** add an item to the list, then look at the run.',
      ],
    },
  ],
  tasks: [
    {
      id: 'create',
      title: 'Create an automated flow',
      steps: ['Click **New flow** (or **Create** on the left), then **Automated cloud flow**.', 'Name it `Gemba - New finding alert`.', 'Choose the trigger **When an item is created**, from SharePoint, and click **Create**.'],
      hints: ['New flow is at the top right of My flows.', 'To change the name later, click it at the top of the designer.'],
      success: 'The designer opens with your trigger, the first card of the flow.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        return f.def.trigger?.type === 'spCreated' ? ok : fail('This flow should start with When an item is created. Delete the trigger card, then add that one.');
      },
    },
    {
      id: 'trigger',
      title: 'Point the trigger at the list',
      steps: ['Click the trigger card.', 'Set **Site Address** to **Gemba Walk** and **List Name** to **GembaFindings**.'],
      hints: ['Both are drop-down lists in the pane on the left.'],
      success: 'Now the flow watches one list, and it knows that list’s columns.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        const t = f.def.trigger;
        if (!t?.p.site) return fail('Set Site Address to Gemba Walk.');
        return t.p.list === FINDINGS ? ok : fail('Set List Name to GembaFindings.');
      },
    },
    {
      id: 'email',
      title: 'Email the owner',
      steps: ['Click **+** under the trigger, and add **Send an email (V2)**.', 'In **To**, insert the **OwnerEmail** token: click in the field, then the lightning icon.', 'In **Subject**, type `New finding: ` and insert the **Title** token after it.'],
      hints: ['Type email in the search box of Add an action.', 'The tokens are under the trigger’s name in the list. Search for owner to find it quickly.'],
      success: 'The right person gets the email, and the subject says what it’s about.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        if (!stepsOf(f.def, 'sendMail').length) return fail('Add Send an email (V2): click + under the trigger and search for email.');
        const r = trial(s, f);
        if (isFail(r)) return r;
        if (r.run.status === 'Failed') return whyFailed(r.run);
        const m = r.mails[0];
        if (m?.to !== 'kasun.perera@contoso.com') return fail('To should hold the OwnerEmail token, so each finding’s own owner gets the email.');
        if (!m.subject.includes('Test finding')) return fail('Insert the Title token in Subject.');
        return /^new finding:\s/i.test(m.subject) ? ok : fail(`For the finding “Test finding”, the subject reads “${m.subject}”. It should read “New finding: Test finding”.`);
      },
    },
    {
      id: 'body',
      title: 'Put the details in the body',
      steps: ['In **Body**, write three lines with a token on each: `Area: ` and **Area**, `Severity: ` and **Severity**, `Due: ` and **DueDate**.', 'Press [[Enter]] for a new line.'],
      hints: ['Type the word, insert the token, press Enter, and repeat.', 'If a token lands in the wrong place, click just after it and press Backspace.'],
      success: 'The owner can act without opening the list.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        const r = trial(s, f);
        if (isFail(r)) return r;
        const b = r.mails[0]?.body ?? '';
        if (!b) return fail('Write the email’s Body, with the tokens Area, Severity and DueDate.');
        if (!b.includes('Packing')) return fail('The body is missing the Area token.');
        if (!/\b5\b/.test(b.replace(/2026-12-05/g, ''))) return fail('The body is missing the Severity token.');
        return b.includes('2026-12-05') || /5 Dec/.test(b) ? ok : fail('The body is missing the DueDate token.');
      },
    },
    {
      id: 'test',
      title: 'Save it and test it',
      steps: ['Click **Save**.', 'Click **Test**, choose **Manually**, and click **Test**.', 'The flow now waits. Click **Open SharePoint**, add a new item to **GembaFindings**, and click **See the run**.'],
      hints: ['Test is only available once the flow is saved.', 'If Save shows errors, click one in the flow checker to go to its card.'],
      success: 'Green ticks on every card. Click a card to see exactly what went in and what came out.',
      check: ({ s }) => {
        const x = savedFlow(s, ALERT);
        if (isFail(x)) return x;
        if (ranWell(x.f)) return ok;
        const last = x.f.runs[0];
        return last?.status === 'Failed' ? whyFailed(last) : fail('The flow, as saved now, hasn’t run yet. Test it, then add an item to GembaFindings.');
      },
    },
    {
      id: 'teams',
      title: 'Post in Teams too',
      steps: ['Click **Edit**, then **+** under the email, and add **Post message in a chat or channel**.', 'Post as **Flow bot**, in a **Channel**: team **Gemba Walk**, channel **Gemba findings**.', 'In **Message**, include the **Title** token. Then save.'],
      hints: ['Every field with a * needs a value before you can save.', 'Type Teams in the search box to find the action.'],
      success: 'One trigger can start as many actions as you need, in order.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        if (!stepsOf(f.def, 'teamsPost').length) return fail('Add Post message in a chat or channel, from Microsoft Teams.');
        const r = trial(s, f);
        if (isFail(r)) return r;
        if (r.run.status === 'Failed') return whyFailed(r.run);
        if (r.posts[0]?.channel !== 'Gemba findings') return fail('Post in the team Gemba Walk, channel Gemba findings.');
        if (!r.posts[0].text.includes('Test finding')) return fail('Include the Title token in the Teams message.');
        const x = savedFlow(s, ALERT);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'schedule',
      title: 'Build a scheduled flow',
      steps: [
        'Create a **Scheduled cloud flow** named `Stores - Monday count reminder`. Repeat every **1 Week**, on **Monday**.',
        'In the **Recurrence** card, set the **Time Zone** to **(UTC+05:30) Sri Jayawardenepura**, **At These Hours** to `7` and **At These Minutes** to `0`.',
        'Add **Send an email (V2)** to `stores@contoso.com`, with a subject and a body of your own. Save.',
      ],
      hints: ['Create is on the left. Leave the designer with the back arrow first.', 'If you leave the time zone blank, 7 means 7:00 UTC, which is 12:30 in Sri Lanka.'],
      success: 'A flow nobody has to start. Always set the time zone, or it runs at the wrong hour.',
      check: ({ s }) => {
        const f = draftFlow(s, COUNT);
        if (isFail(f)) return f;
        const t = f.def.trigger;
        if (t?.type !== 'recurrence') return fail('This flow should start with Recurrence. Create it as a scheduled cloud flow.');
        return all(
          () => (t.p.freq === 'Week' && Number(t.p.interval) === 1 ? ok : fail('Set Recurrence to run every 1 Week.')),
          () => (t.p.days === 'Monday' ? ok : fail('Under On These Days, tick Monday only.')),
          () => (t.p.tz === TZ || t.p.tz === 'India Standard Time' ? ok : fail('Set the Time Zone in Recurrence to (UTC+05:30) Sri Jayawardenepura. Without it, times are UTC.')),
          () => (t.p.hours?.trim() === '7' ? ok : fail('In Recurrence, set At These Hours to 7.')),
          () => (!(t.p.mins ?? '').trim() || Number(t.p.mins) === 0 ? ok : fail('In Recurrence, set At These Minutes to 0.')),
          () => {
            const r = tryNow(s, f);
            if (r.run.status === 'Failed') return whyFailed(r.run);
            return r.mails.some((m) => m.to.trim().toLowerCase() === 'stores@contoso.com') ? ok : fail('Add Send an email (V2), with stores@contoso.com in To.');
          },
          () => {
            const x = savedFlow(s, COUNT);
            return isFail(x) ? x : ok;
          },
        );
      },
    },
    {
      id: 'pick',
      title: 'Quick check: triggers and tokens',
      steps: ['Answer the three questions.'],
      hints: ['A step can only use what ran before it.'],
      success: 'Trigger, actions, tokens: that’s every flow. Next, making it decide.',
      quiz: PICK,
      check: ({ answers }) => quizCheck('pick', PICK, answers),
    },
  ],
  build: () => build(),
};

export default flow2;
