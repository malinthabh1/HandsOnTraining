import { alertFlow, attachFlow, auditFlow, AT7, build, byName, checkTryCatch, draftFlow, DUE, fail, FINDINGS, isFail, itemTrig, ok, OVERDUE, ran, ranWell, reminderFlow, savedFlow, stockFlow, tryEvent, tryItem, tryNow, whyFailed, withRuns } from './flowData';
import { INCOMING } from '../flow/defs';
import { triggerData } from '../flow/run';
import { quizCheck, type FlowModule, type QuizQuestion } from './types';
import { ALERT } from './flow2';
import { ATTACH, AUDITFLOW, REMIND } from './flow4';

export const STOCK = 'Stores - Weekly stock email';

const FAILED: QuizQuestion[] = [
  {
    q: 'Which card failed?',
    options: ['When an item is created', 'Email the owner', 'Both'],
    answer: 1,
    why: 'The trigger has a green tick. Email the owner is red: the flow stopped there.',
  },
  {
    q: 'What went wrong?',
    options: ['The owner’s mailbox is full', 'You have no access to the list', 'formatDateTime got nothing: the finding has no due date'],
    answer: 2,
    why: 'The message says the value is of type ‘Null’, which means empty. This finding was saved without a DueDate.',
  },
];
const ERRORS: QuizQuestion[] = [
  {
    q: 'A run fails with 429 Too many requests. What helps?',
    options: ['Filter more, and reduce loops', 'Turn on the flow', 'Give the account more access'],
    answer: 0,
    why: '429 means throttling: too many calls in a short time. Fetch and loop over less.',
  },
  {
    q: 'An action fails with 403 Forbidden. What do you check first?',
    options: ['The date format', 'Whether the connection’s account has access', 'Whether the file exists'],
    answer: 1,
    why: '401 and 403 are about access. 404 means something isn’t there, and 400 means a value is wrong.',
  },
  {
    q: 'How long is a run kept in the run history?',
    options: ['24 hours', '28 days', 'Forever'],
    answer: 1,
    why: '28 days. If you need a longer record, let the flow write to a list.',
  },
];

const flow5: FlowModule = {
  id: 'f5',
  num: 5,
  app: 'flow',
  course: 'flow',
  title: 'Test, run and fix',
  tagline: 'Read the run history, fix common errors, and get an alert when a flow fails',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Test and run history',
      body: [
        '**Test** › **Manually** waits for you to do the trigger: add the item, send the email.',
        '**Test** › **Automatically** uses the data of a recent run again. It’s the quickest way to check a fix.',
        'The flow’s page has a **28-day run history**. Open a run to see what went in and out of each card. The red one failed.',
      ],
    },
    {
      title: 'Common errors',
      table: {
        head: ['You see', 'Usually means', 'Try'],
        rows: [
          ['401 or 403 Forbidden', 'The connection has no access', 'Check permissions, or the connection'],
          ['404 Not Found', 'The item, file or folder doesn’t exist', 'Check the site, list name or path'],
          ['400 Bad Request', 'A value or expression is wrong', 'Check dates, numbers and blank fields'],
          ['429 Too many requests', 'Too many calls, too fast', 'Filter more, and reduce loops'],
          ['The flow never starts', 'The trigger isn’t met, or the flow is off', 'Check the trigger, and that it’s on'],
        ],
      },
      tip: 'An error inside an expression shows as InvalidTemplate. It’s often a blank date or a blank number.',
    },
    {
      title: 'Hear about failures: Try and Catch',
      body: [
        'Put the main steps in a **Scope** named `Try`.',
        'Add a second **Scope** named `Catch` below it. In its **Settings**, under **Run after**, tick **Has failed** and **Has timed out**, and clear **Is successful**.',
        'In Catch, email or post to the flow’s owners, with the flow’s name.',
      ],
      tip: 'Flows fail quietly. Without an alert, the first you hear is a missed reminder.',
    },
    {
      title: 'Moving cards',
      body: ['Drag a card onto another **+**, or select it and use **…** › **Cut action**, then **+** › **Paste**.'],
    },
  ],
  tasks: [
    {
      id: 'read',
      title: 'Read a failed run',
      steps: ['On **My flows**, click the name **Gemba - New finding alert**.', 'In the **28-day run history**, open the run that **Failed**.', 'Read the message on the red card, then answer the two questions.'],
      hints: ['Click the flow’s name, not Edit, to see its page.', 'The failed card opens by itself on the left.'],
      success: 'The red card and its message tell you where and why. Start every fix there.',
      quiz: FAILED,
      check: ({ log, answers }) => (ran(log, 'openRun', (d) => d === `${ALERT}|Failed`) ? quizCheck('read', FAILED, answers) : fail('Open the failed run of Gemba - New finding alert, from its 28-day run history.')),
    },
    {
      id: 'blank',
      title: 'Fix the blank date',
      steps: [
        'Edit the flow and click **Email the owner**. In **Body**, click the purple date token.',
        'Change it to `if(empty(triggerOutputs()?[\'body/DueDate\']), \'no date\', formatDateTime(triggerOutputs()?[\'body/DueDate\'], \'dd MMM yyyy\'))` and click **Update**.',
        'Save. Then **Test** › **Automatically**: it runs again with the finding that failed.',
      ],
      hints: ['if takes three values: a test, the answer when it’s true, the answer when it’s false.', 'Automatically uses the most recent run, so test before you add new items.'],
      success: 'Fixed, and proved with the same data that broke it.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        const [a, b] = [tryItem(s, f), tryItem(s, f, { DueDate: null })];
        if (!a || !b) return fail('The trigger should still be When an item is created, on GembaFindings.');
        if (b.run.status === 'Failed') return fail('A finding with no due date still fails. Test for it with empty() before formatDateTime.');
        if (a.run.status === 'Failed') return whyFailed(a.run);
        if (!a.mails[0]?.body.includes('05 Dec 2026')) return fail('When there is a due date, the body should still show it, like 05 Dec 2026.');
        const x = savedFlow(s, ALERT);
        if (isFail(x)) return x;
        return ranWell(x.f, (r) => !(r.trig.body as { DueDate?: string }).DueDate) ? ok : fail('Now run it again with the finding that failed: Test › Automatically.');
      },
    },
    {
      id: 'notfound',
      title: 'Fix a 404 Not Found',
      steps: ['Open the failed run of **Supplier - Save attachments**, and read the message.', 'Look at the folders in **SharePoint** › **Documents**.', 'Correct the **Folder Path** in the flow, and save.'],
      hints: ['404 means the thing isn’t there. Compare the path with the folder’s name, letter by letter.', 'The card is inside the loop For each attachment.'],
      success: 'One missing letter. A path has to match exactly.',
      check: ({ s }) => {
        const f = draftFlow(s, ATTACH);
        if (isFail(f)) return f;
        const r = tryEvent(s, f, { type: 'mail', ...INCOMING[0] });
        if (!r) return fail('The supplier’s invoice email doesn’t start this flow. Check From: accounts@lankathreads.example.');
        if (r.run.status === 'Failed') return whyFailed(r.run);
        if (!r.files.some((x) => x.folder === 'Supplier docs')) return fail('Save the files in the folder /Supplier docs.');
        const x = savedFlow(s, ATTACH);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'forbidden',
      title: 'Fix a 403 Forbidden',
      steps: ['Open the failed run of **Stores - Weekly stock email**, and read the message.', 'Edit the flow and click **Email the stores team**. At the bottom of **Parameters**, change the connection to your own account.', 'Save, then **Test** › **Manually**.'],
      hints: ['The connection is the account that the card runs as.', 'Your own account is the one marked (you).'],
      success: 'That account belonged to someone who left. In the next module, you’ll make flows that don’t depend on one person.',
      check: ({ s }) => {
        const f = draftFlow(s, STOCK);
        if (isFail(f)) return f;
        const r = tryNow(s, f);
        if (r.run.status === 'Failed') return whyFailed(r.run);
        if (!r.mails.length) return fail('The flow should still email the stores team.');
        const x = savedFlow(s, STOCK);
        if (isFail(x)) return x;
        return ranWell(x.f) ? ok : fail('Now test it: Test › Manually. A scheduled flow runs at once when you test it.');
      },
    },
    {
      id: 'never',
      title: 'Fix a flow that never starts',
      steps: ['People submit the **5S audit** form, but nothing reaches the list. Open the page of **5S audit - Save to list**.', 'Find out why, and put it right.', 'Submit the form in the **Forms** tab, and look at the run.'],
      hints: ['There’s no failed run, so the flow never started.', 'Is it on?'],
      success: 'No runs at all means looking at the trigger, and at the On switch.',
      check: ({ s }) => {
        const f = byName(s, AUDITFLOW);
        if (!f) return fail('The flow is missing. Use Reset flows to bring it back.');
        if (!f.on) return fail('This flow is turned off. Click Turn on, on the flow’s page.');
        if (!f.runs.length) return fail('It’s on now. Submit the form in the Forms tab to start it.');
        return f.runs[0].status === 'Failed' ? whyFailed(f.runs[0]) : ok;
      },
    },
    {
      id: 'trycatch',
      title: 'Get an alert when a flow fails',
      steps: [
        'Edit **Gemba - Overdue reminder**. Under **Recurrence**, add a **Scope** and rename it `Try`.',
        'Move **Get overdue findings** and then **For each finding** into it: **…** › **Cut action**, then **+** › **Paste** inside the scope.',
        'Below **Try**, add another **Scope** named `Catch`. In its **Settings**, set **Run after** to **Has failed** and **Has timed out** only.',
        'Inside **Catch**, email `gemba@contoso.com` that this flow failed. Save.',
      ],
      hints: ['Click a card’s name at the top of the pane to rename it.', 'Tick Has failed and Has timed out first, then clear Is successful.', 'Keep the order inside Try: get the findings first, then the loop.'],
      success: 'Now you hear about a problem before the owners notice a missing reminder.',
      check: ({ s }) => {
        const f = draftFlow(s, REMIND);
        if (isFail(f)) return f;
        const r = checkTryCatch(s, f);
        if (!r.pass) return r;
        const x = savedFlow(s, REMIND);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'errors',
      title: 'Quick check: errors',
      steps: ['Answer the three questions.'],
      hints: ['The table of common errors is in the notes.'],
      success: 'Four numbers explain most failures: 400, 403, 404 and 429.',
      quiz: ERRORS,
      check: ({ answers }) => quizCheck('errors', ERRORS, answers),
    },
  ],
  build: () => {
    let s = build(alertFlow(ALERT, DUE), attachFlow(ATTACH, '/Suplier docs'), stockFlow(STOCK), auditFlow(AUDITFLOW, false), reminderFlow(REMIND, OVERDUE, AT7, ['Get overdue findings', 'For each finding', 'Email the owner']));
    s = withRuns(s, ALERT, [
      { at: '2026-12-15T04:12:00Z', trig: itemTrig(s, FINDINGS, 127) },
      { at: '2026-12-16T05:40:00Z', trig: itemTrig(s, FINDINGS, 128) },
      { at: '2026-12-17T08:25:00Z', trig: itemTrig(s, FINDINGS, 130) },
    ]);
    s = withRuns(s, ATTACH, [{ at: '2026-12-17T06:05:00Z', trig: triggerData(byName(s, ATTACH)!.def.trigger, { type: 'mail', ...INCOMING[0] }, '2026-12-17T06:05:00Z')! }]);
    s = withRuns(s, STOCK, [
      { at: '2026-12-11T01:30:00Z', trig: { body: {} } },
      { at: '2026-12-18T01:30:00Z', trig: { body: {} } },
    ]);
    return withRuns(s, REMIND, [
      { at: '2026-12-17T01:30:00Z', trig: { body: {} } },
      { at: '2026-12-18T01:30:00Z', trig: { body: {} } },
    ]);
  },
};

export default flow5;
