import { alertFlow, allFindings, build, checkRows, draftFlow, fail, isFail, ok, openFlow, ranWell, savedFlow, SHARED, stepsOf, tryItem, tryNow, whyFailed } from './flowData';
import type { Item } from '../flow/model';
import { quizCheck, type FlowModule, type QuizQuestion } from './types';
import { ALERT } from './flow2';

export const OPEN = 'Gemba - Daily open findings';
const isOpen = (i: Item) => i.Status === 'Open';

const LOGIC: QuizQuestion[] = [
  {
    q: 'You want to see what an expression gives. What’s the quickest way?',
    options: ['Send yourself an email each time', 'Put it in a Compose, run the flow, and read its output', 'Ask the owner of the list'],
    answer: 1,
    why: 'Compose holds one calculated value, and the run shows it. Delete it when you’re done.',
  },
  {
    q: 'It’s 03:00 on 5 March in Sri Lanka. Which date does `utcNow()` give?',
    options: ['4 March', '5 March', '6 March'],
    answer: 0,
    why: 'utcNow() is UTC, five and a half hours behind Sri Lanka: 21:30 on 4 March. Use convertTimeZone for local times.',
  },
  {
    q: 'Get items has no filter, and the list has 5,000 items. What does the loop get?',
    options: ['All 5,000', 'The newest 100', 'The first 100'],
    answer: 2,
    why: 'Get items returns 100 rows unless you raise Top Count. Filter there, so you get the rows you need.',
  },
];

const flow3: FlowModule = {
  id: 'f3',
  num: 3,
  app: 'flow',
  course: 'flow',
  title: 'Logic',
  tagline: 'Conditions, loops, variables and expressions',
  minutes: 35,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Conditions: if this, then that',
      body: [
        'Add **Condition** (under Control). It has a value, an operator and a value to compare: **Severity**, is greater than or equal to, `4`.',
        'Steps on the **True** side run when it holds. Steps on the **False** side run when it doesn’t. Steps below the condition run either way.',
        'Add rows with **AND** or **OR** to check more than one thing.',
      ],
      tip: 'To treat several values of one field differently, such as each Area, use a Switch instead of conditions inside conditions.',
    },
    {
      title: 'Apply to each: repeat for every item',
      body: [
        '**Get items** returns a list. **Apply to each** repeats its steps once for every item in it.',
        'Pick a field of Get items, such as Title, and Power Automate adds the loop for you.',
        'Filter in Get items, so the loop only sees what it needs. It returns **100 rows** unless you raise Top Count.',
      ],
      tip: 'Twenty reminders to one person get ignored. Often one summary email is better than one email per item.',
    },
    {
      title: 'Variables and Compose',
      table: {
        head: ['Action', 'Does', 'Example'],
        rows: [
          ['Initialize variable', 'Creates it, at the top level only', 'varCount, Integer, 0'],
          ['Increment variable', 'Adds a number', '+1 for each overdue finding'],
          ['Append to string variable', 'Adds text at the end', 'One line per finding'],
          ['Set variable', 'Replaces the value', 'varStatus = Escalated'],
          ['Compose', 'Holds one calculated value', 'A formatted date'],
        ],
      },
      tip: 'Compose is the quickest way to check a value: run the flow and read its output.',
    },
    {
      title: 'Expressions',
      body: [
        'Expressions are small formulas, like Excel’s. Click in a field, then **fx**.',
        '`formatDateTime(triggerOutputs()?[\'body/DueDate\'], \'dd MMM yyyy\')` gives 10 Dec 2026.',
        '`addDays(utcNow(), 7, \'yyyy-MM-dd\')` gives the date a week from now.',
        '`if(greaterOrEquals(triggerOutputs()?[\'body/Severity\'], 4), \'Urgent\', \'Normal\')` chooses a word.',
        '`coalesce(triggerOutputs()?[\'body/OwnerEmail\'], \'gemba@contoso.com\')` uses the first value that isn’t empty.',
      ],
      tip: '`utcNow()` is UTC, five and a half hours behind Sri Lanka. For local time: `convertTimeZone(utcNow(), \'UTC\', \'Sri Lanka Standard Time\', \'HH:mm\')`.',
    },
  ],
  tasks: [
    {
      id: 'condition',
      title: 'Check the severity',
      steps: ['Open **Gemba - New finding alert** with **Edit**.', 'Under **Email the owner**, add a **Condition**.', 'Set it to **Severity**, **is greater than or equal to**, `4`.'],
      hints: ['Search for condition in Add an action. It’s under Control.', 'Insert Severity as a token in the first box, and type 4 in the last one.'],
      success: 'Two paths. Both are empty so far, so nothing changes yet.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        const c = stepsOf(f.def, 'condition')[0];
        if (!c) return fail('Add a Condition under Email the owner.');
        if (!c.rows?.[0]?.l) return fail('In the condition, insert the Severity token in the first box.');
        const at = (Severity: number) => tryItem(s, f, { Severity })?.run.steps[c.id]?.result;
        if (at(4) === true && at(5) === true && at(3) === false) return ok;
        if (at(5) === true && at(4) === false) return fail('Severity 4 should count too. Use is greater than or equal to.');
        return fail('The condition should be true for severity 4 and 5, and false for 1 to 3: Severity, is greater than or equal to, 4.');
      },
    },
    {
      id: 'urgent',
      title: 'Post urgent findings in Teams',
      steps: ['On the **True** side, add **Post message in a chat or channel**: Flow bot, Channel, **Gemba Walk**, **Gemba findings**.', 'Start the message with `URGENT: ` and insert the **Title** token.', 'Leave the **False** side empty. The email above still goes to every owner. Save.'],
      hints: ['Click the + inside the box marked True.', 'Dragged a card to the wrong side? Drag it to another +.'],
      success: 'The channel only hears about what’s urgent, so people keep reading it.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        const [hi, lo] = [tryItem(s, f, { Severity: 5 }), tryItem(s, f, { Severity: 2 })];
        if (!hi || !lo) return fail('The trigger should still be When an item is created, on GembaFindings.');
        if (hi.run.status === 'Failed') return whyFailed(hi.run);
        const p = hi.posts[0];
        if (!p) return fail('A finding with severity 5 isn’t posted in Teams yet. Add the post on the True side.');
        if (lo.posts.length) return fail('A finding with severity 2 is posted in Teams too. The post belongs on the True side only.');
        if (p.channel !== 'Gemba findings') return fail('Post in the team Gemba Walk, channel Gemba findings.');
        if (!/^urgent/i.test(p.text) || !p.text.includes('Test finding')) return fail('Start the Teams message with URGENT: and add the Title token.');
        if (hi.mails.length !== 1 || lo.mails.length !== 1) return fail('Every finding should send its owner one email, urgent or not. Keep Email the owner above the condition.');
        const x = savedFlow(s, ALERT);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'dates',
      title: 'Make the date readable',
      steps: ['In **Email the owner**, the **Body** shows the due date as 2026-12-05.', 'Delete the **DueDate** token. In its place, click **fx** and add `formatDateTime(triggerOutputs()?[\'body/DueDate\'], \'dd MMM yyyy\')`.', 'Save.'],
      hints: ['In the expression box, open Dynamic content to insert DueDate inside the brackets instead of typing it.', 'Capital MMM is the month. Small mm means minutes.'],
      success: 'Owners now read 05 Dec 2026. The purple token is an expression; click it to change it.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        const r = tryItem(s, f);
        if (!r) return fail('The trigger should still be When an item is created, on GembaFindings.');
        if (r.run.status === 'Failed') return whyFailed(r.run);
        const b = r.mails[0]?.body ?? '';
        if (/2026-12-05/.test(b)) return fail('The body still shows 2026-12-05. Delete the DueDate token and add the expression in its place.');
        if (!b.includes('05 Dec 2026')) return fail('The body should show 05 Dec 2026 for that date. Use the format dd MMM yyyy.');
        const x = savedFlow(s, ALERT);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'fallback',
      title: 'Handle a missing owner',
      steps: ['Some findings have no owner, and then the email fails.', 'In **Email the owner**, replace what’s in **To** with the expression `coalesce(triggerOutputs()?[\'body/OwnerEmail\'], \'gemba@contoso.com\')`.', 'Save.'],
      hints: ['Click the OwnerEmail token to edit it as an expression, or delete it and use fx.', 'coalesce gives the first value that isn’t empty.'],
      success: 'No owner? The team’s mailbox gets it, and nothing is lost.',
      check: ({ s }) => {
        const f = draftFlow(s, ALERT);
        if (isFail(f)) return f;
        const [own, none] = [tryItem(s, f), tryItem(s, f, { OwnerEmail: null })];
        if (!own || !none) return fail('The trigger should still be When an item is created, on GembaFindings.');
        if (own.run.status === 'Failed') return whyFailed(own.run);
        if (own.mails[0]?.to !== 'kasun.perera@contoso.com') return fail('A finding with an owner should still go to OwnerEmail.');
        if (none.mails[0]?.to !== SHARED) return fail('For a finding with no owner, the email should go to gemba@contoso.com. Use coalesce in To.');
        const x = savedFlow(s, ALERT);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'filter',
      title: 'Filter in Get items',
      steps: ['Open **Gemba - Daily open findings**. It gets items every day at 7:00, but with no filter.', 'In **Get items**, show the advanced parameters and set **Filter Query** to `Status eq \'Open\'`.'],
      hints: ['Click Show all under Advanced parameters.', 'eq means equals. Text goes in straight single quotes.'],
      success: 'Eight open findings instead of the first 100 old ones. Filtering here beats a condition inside the loop.',
      check: ({ s }) => {
        const f = draftFlow(s, OPEN);
        return isFail(f) ? f : checkRows(s, f, isOpen, "Status eq 'Open'");
      },
    },
    {
      id: 'collect',
      title: 'Collect one line per finding',
      steps: [
        'Above **Get items**, add **Initialize variable**: name `varLines`, type **String**, no value.',
        'Below **Get items**, add **Append to string variable**. Choose **varLines**, and in **Value** insert **Title** from Get items, then press [[Enter]] for a new line.',
      ],
      hints: ['Use the + between Recurrence and Get items for the first one.', 'When you pick Title, the step moves into an Apply to each by itself. That’s right.'],
      success: 'The loop runs once per finding, and each round adds a line.',
      check: ({ s }) => {
        const f = draftFlow(s, OPEN);
        if (isFail(f)) return f;
        const v = stepsOf(f.def, 'initVar').find((x) => x.p.vtype === 'String');
        if (!v) return fail('Add Initialize variable above Get items: varLines, of type String.');
        const a = stepsOf(f.def, 'appendVar')[0];
        if (!a) return fail('Below Get items, add Append to string variable.');
        const loop = stepsOf(f.def, 'foreach').find((l) => l.steps!.some((x) => x.id === a.id));
        if (!loop) return fail('In Append to string variable, insert Title from Get items. Power Automate then adds the loop.');
        const r = tryNow(s, f);
        if (r.run.status === 'Failed') return whyFailed(r.run);
        const rounds = r.run.steps[loop.id]?.rounds ?? [];
        const out = rounds[rounds.length - 1]?.[a.id]?.output as { body: { value: string } } | undefined;
        const text = out?.body.value ?? '';
        const open = allFindings().filter(isOpen);
        if (!open.every((i) => text.includes(String(i.Title)))) return fail('After the loop, the variable should hold the title of every open finding. Check the filter and the Title token.');
        return text.split(/\n/).filter((x) => x.trim()).length >= open.length ? ok : fail('Put each finding on its own line: press Enter after the Title token.');
      },
    },
    {
      id: 'summary',
      title: 'Send one summary email',
      steps: ['Below the **Apply to each** box, not inside it, add **Send an email (V2)** to `gemba@contoso.com`.', 'Give it a subject, and insert the **varLines** variable in the body.', 'Save, then **Test** › **Manually**.'],
      hints: ['Use the very last + on the canvas.', 'Variables are at the top of the dynamic content list.'],
      success: 'One email with eight lines, not eight emails.',
      check: ({ s }) => {
        const f = draftFlow(s, OPEN);
        if (isFail(f)) return f;
        const r = tryNow(s, f);
        if (r.run.status === 'Failed') return whyFailed(r.run);
        if (!r.mails.length) return fail('Add Send an email (V2) below the loop.');
        if (r.mails.length > 1) return fail(`${r.mails.length} emails went out. Move the email below the loop, so it’s sent once.`);
        if (r.mails[0].to.trim().toLowerCase() !== SHARED) return fail('Send the summary to gemba@contoso.com.');
        if (!allFindings().filter(isOpen).every((i) => r.mails[0].body.includes(String(i.Title)))) return fail('Insert the varLines variable in the body, so every open finding is listed.');
        const x = savedFlow(s, OPEN);
        if (isFail(x)) return x;
        return ranWell(x.f) ? ok : fail('Now test it: Test › Manually. A scheduled flow runs at once when you test it.');
      },
    },
    {
      id: 'logic',
      title: 'Quick check: logic',
      steps: ['Answer the three questions.'],
      hints: ['Read the notes on expressions again for the second one.'],
      success: 'Filter early, loop only where needed, and check values with Compose.',
      quiz: LOGIC,
      check: ({ answers }) => quizCheck('logic', LOGIC, answers),
    },
  ],
  build: () => build(alertFlow(ALERT, "triggerOutputs()?['body/DueDate']"), openFlow(OPEN)),
};

export default flow3;
