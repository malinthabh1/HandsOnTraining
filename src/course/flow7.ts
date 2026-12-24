import { all, build, checkDaily, checkEach, checkNames, checkRows, checkTryCatch, draftFlow, fail, allFindings, isFail, isOverdue, ok, ranWell, savedFlow, SHARED, tryNow, whyFailed } from './flowData';
import { GROUP, type Item } from '../flow/model';
import { quizCheck, type FlowModule, type QuizQuestion } from './types';

export const PROJECT = 'Gemba - Daily critical reminder';
const critical = (i: Item) => isOverdue(i) && Number(i.Severity) >= 4;
const FILTER = "Status eq 'Open' and Severity ge 4 and DueDate lt '@{utcNow()}'";

const READY: QuizQuestion[] = [
  {
    q: 'What do you write down before you open the designer?',
    options: ['The trigger, the steps, the people and what can go wrong', 'The name of each variable', 'The colour of the cards'],
    answer: 0,
    why: 'Plain words first. If you can’t say it in four lines, it isn’t ready to build.',
  },
  {
    q: 'Your flow has worked for months. You’re going on leave for three weeks. What keeps it safe?',
    options: ['Leaving your password with a colleague', 'Turning it off until you’re back', 'Co-owners, a shared mailbox and an alert when it fails'],
    answer: 2,
    why: 'Others can fix it, it doesn’t depend on your mailbox, and somebody hears when it fails.',
  },
  {
    q: 'Where is the best place to leave out findings you don’t need?',
    options: ['In a condition inside the loop', 'In Get items, with a filter', 'In the email'],
    answer: 1,
    why: 'Filter early: fewer items, fewer requests and a faster flow.',
  },
];

const flow7: FlowModule = {
  id: 'f7',
  num: 7,
  app: 'flow',
  course: 'flow',
  title: 'Final project: the critical reminder',
  tagline: 'Plan, build, protect, test and share one flow from start to finish',
  minutes: 40,
  available: true,
  version: 1,
  learn: [
    {
      title: 'The brief',
      body: [
        'Every morning at 7:00, each owner of an **open** finding with **severity 4 or 5** that is **past its due date** gets an email from the Gemba mailbox.',
        'The Gemba findings channel in Teams gets **one** message with the number of critical findings.',
        'If the flow fails, `gemba@contoso.com` hears about it.',
      ],
      tip: 'Build it in small steps, and save after each one.',
    },
    {
      title: 'The plan as boxes',
      body: ['**Recurrence:** every day, 07:00, Sri Lanka time.', '**Get items:** open, severity 4 or more, overdue.', '**Apply to each:** email the owner.', '**Teams:** one message with the count.', '**Try and Catch** around it all.'],
    },
    {
      title: 'Useful pieces',
      table: {
        head: ['For', 'Use'],
        rows: [
          ['Severity 4 or more', 'Severity ge 4 (no quotes: it’s a number)'],
          ['Past its due date', 'DueDate lt \'@{utcNow()}\''],
          ['A readable date', 'formatDateTime(…, \'dd MMM yyyy\')'],
          ['How many items', 'length(…) around the value of Get items'],
        ],
      },
    },
    {
      title: 'Your checklist for every flow',
      body: [
        '1. Trigger, steps, people and exceptions written down first.',
        '2. A clear trigger, renamed actions, and tokens checked.',
        '3. Filter in Get items. Conditions and loops only where needed.',
        '4. The right pattern: approval, reminder, Forms or Power Apps.',
        '5. Tested, with a Try and Catch alert to the owners.',
        '6. Co-owners, a shared mailbox, a description, and no premium surprises.',
      ],
    },
  ],
  tasks: [
    {
      id: 'schedule',
      title: 'Start the flow on time',
      steps: ['Create a **Scheduled cloud flow** named `Gemba - Daily critical reminder` that repeats every **1 Day**.', 'In **Recurrence**, set the time zone to **(UTC+05:30) Sri Jayawardenepura**, the hour to `7` and the minute to `0`.'],
      hints: ['Create › Scheduled cloud flow.', 'The hour and time zone are in the Recurrence card.'],
      success: 'The first box of the plan is done.',
      check: ({ s }) => {
        const f = draftFlow(s, PROJECT);
        return isFail(f) ? f : checkDaily(f);
      },
    },
    {
      id: 'filter',
      title: 'Get the critical overdue findings',
      steps: ['Add **Get items** for **GembaFindings**.', 'Filter for findings that are open, have severity 4 or more, and are past their due date.'],
      hints: ['Join three tests with and.', 'Severity is a number, so 4 has no quotes: Severity ge 4.', 'The date test is the one from the overdue reminder: DueDate lt \'@{utcNow()}\'.'],
      success: 'Three findings, out of 130.',
      check: ({ s }) => {
        const f = draftFlow(s, PROJECT);
        return isFail(f) ? f : checkRows(s, f, critical, FILTER);
      },
    },
    {
      id: 'emails',
      title: 'Email each owner from the team’s mailbox',
      steps: ['Add **Send an email from a shared mailbox (V2)**, from `gemba@contoso.com`, to **OwnerEmail**.', 'Put **Title** in the subject, and the due date in the body, written like `10 Dec 2026`.'],
      hints: ['Pick OwnerEmail from Get items, and the loop is added for you.', 'For the date, use fx: formatDateTime( ), with DueDate inserted inside the brackets, then the format in quotes.'],
      success: 'Each owner gets one email about their own finding.',
      check: ({ s }) => {
        const f = draftFlow(s, PROJECT);
        if (isFail(f)) return f;
        const r = checkEach(s, f, critical, SHARED);
        if (!r.pass) return r;
        return tryNow(s, f).mails.some((m) => m.body.includes('10 Dec 2026')) ? ok : fail('Write the due date in the body like 10 Dec 2026: formatDateTime with the format dd MMM yyyy.');
      },
    },
    {
      id: 'count',
      title: 'Tell the channel how many',
      steps: ['Below the loop, add **Post message in a chat or channel** to **Gemba Walk**, **Gemba findings**.', 'Say how many critical findings are overdue. Work the number out, don’t type it.'],
      hints: ['In fx, use length( ) with value from Get items inside the brackets.', 'A variable that goes up by 1 in the loop works too.'],
      success: 'One message a day, with a number people can act on.',
      check: ({ s }) => {
        const f = draftFlow(s, PROJECT);
        if (isFail(f)) return f;
        const r = tryNow(s, f);
        if (r.run.status === 'Failed') return whyFailed(r.run);
        if (!r.posts.length) return fail('Add Post message in a chat or channel, from Microsoft Teams.');
        if (r.posts.length > 1) return fail(`${r.posts.length} messages were posted. Move the Teams post below the loop, so it’s sent once.`);
        if (r.posts[0].channel !== 'Gemba findings') return fail('Post in the team Gemba Walk, channel Gemba findings.');
        const n = allFindings().filter(critical).length;
        if (!new RegExp(`\\b${n}\\b`).test(r.posts[0].text)) return fail(`The message should say how many there are: ${n} today. Use length() on value from Get items.`);
        // With one finding fewer, the number has to follow.
        const less = { ...s.world, lists: s.world.lists.map((l) => (l.name !== 'GembaFindings' ? l : { ...l, items: allFindings().filter((i) => i.ID !== 121) })) };
        return new RegExp(`\\b${n - 1}\\b`).test(tryNow(s, f, less).posts[0]?.text ?? '') ? ok : fail('The number is typed in, so it will be wrong tomorrow. Work it out with length() on value from Get items.');
      },
    },
    {
      id: 'protect',
      title: 'Add Try and Catch',
      steps: ['Move the steps under the trigger into a **Scope** named `Try`, in the same order.', 'Add a **Scope** named `Catch` below it that runs only after Try has failed or timed out.', 'In Catch, email `gemba@contoso.com`.'],
      hints: ['… › Cut action, then + › Paste inside the scope. Start with Get items.', 'Run after is in the Settings of the Catch card.'],
      success: 'If it breaks at 7:00, you know at 7:01.',
      check: ({ s }) => {
        const f = draftFlow(s, PROJECT);
        if (isFail(f)) return f;
        return all(
          () => checkTryCatch(s, f),
          () => checkEach(s, f, critical, SHARED),
          () => (tryNow(s, f).posts.length === 1 ? ok : fail('The Teams message should still be sent once, inside Try, below the loop.')),
        );
      },
    },
    {
      id: 'tidy',
      title: 'Name it, explain it, share it',
      steps: ['Rename every card that still has its default name, and save.', 'On the flow’s page, write a **Description** and add the group **Digital Team** as an owner.'],
      hints: ['Default names are ones like Get items and Apply to each.', 'Description: purpose, owner, when it runs, the list it uses.'],
      success: 'It isn’t your flow any more: it’s the team’s.',
      check: ({ s }) => {
        const f = draftFlow(s, PROJECT);
        if (isFail(f)) return f;
        if (!f.def.steps.length) return fail('Build the flow first, then tidy it up.');
        return all(
          () => checkNames(f.def),
          () => (f.description.trim().length >= 30 ? ok : fail('Write a description on the flow’s page: purpose, owner, when it runs and the list it uses.')),
          () => (f.owners.includes(GROUP) ? ok : fail('Add the group Digital Team as an owner, on the flow’s page.')),
          () => {
            const x = savedFlow(s, PROJECT);
            return isFail(x) ? x : ok;
          },
        );
      },
    },
    {
      id: 'test',
      title: 'Test the finished flow',
      steps: ['Save, then **Test** › **Manually**.', 'Open the cards in the run. Then look at the three emails in **Outlook** and the message in **Teams**.'],
      hints: ['If a card is red, its message says why.', 'Changed something after testing? Test again: only the saved version counts.'],
      success: 'Planned, built, protected, shared and proved. That’s a flow you can rely on.',
      check: ({ s }) => {
        const x = savedFlow(s, PROJECT);
        if (isFail(x)) return x;
        const r = all(
          () => checkDaily(x.f),
          () => checkEach(s, x.f, critical, SHARED),
        );
        if (!r.pass) return r;
        return ranWell(x.f) ? ok : fail('Now test it: Test › Manually. A scheduled flow runs at once when you test it.');
      },
    },
    {
      id: 'ready',
      title: 'Last check: ready to run',
      steps: ['Answer the three questions.'],
      hints: ['The checklist in the notes covers all three.'],
      success: 'Write it down, filter early, alert the owners, and never depend on one person. Well done!',
      quiz: READY,
      check: ({ answers }) => quizCheck('ready', READY, answers),
    },
  ],
  build: () => build(),
};

export default flow7;
