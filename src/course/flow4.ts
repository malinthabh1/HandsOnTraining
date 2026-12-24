import { AUDITS, build, checkDaily, checkEach, checkRows, draftFlow, fail, FINDINGS, isFail, isOverdue, ok, partsFlow, PARTS, ran, reminderFlow, savedFlow, stepsOf, tryEvent, whyFailed } from './flowData';
import { INCOMING, inputsOf } from '../flow/defs';
import { manualData, probe } from '../flow/run';
import type { PfState, Flow } from '../flow/model';
import type { Answer } from '../flow/run';
import { quizCheck, type FlowModule, type QuizQuestion } from './types';

export const PARTFLOW = 'Stores - Spare part approval';
export const REMIND = 'Gemba - Overdue reminder';
export const AUDITFLOW = '5S audit - Save to list';
export const ATTACH = 'Supplier - Save attachments';
export const ESCALATE = 'Gemba-Escalate';
const OVERDUE_EX = "Status eq 'Open' and DueDate lt '@{utcNow()}'";

const PATTERNS: QuizQuestion[] = [
  {
    q: 'Two managers must both agree. Which approval type?',
    options: ['Approve/Reject - First to respond', 'Approve/Reject - Everyone must approve', 'Two flows, one per manager'],
    answer: 1,
    why: 'With Everyone must approve, the outcome is Approve only when all have approved. One Reject ends it.',
  },
  {
    q: 'The Forms trigger gives you only a Response Id. How do you get the answers?',
    options: ['Add Get response details', 'Open the form and copy them', 'Add a second trigger'],
    answer: 0,
    why: 'Get response details takes the Response Id and fetches the answers as dynamic content.',
  },
  {
    q: 'A button in a Power App should send emails and update a list. Where does that work belong?',
    options: ['In the button’s formula', 'In a second app', 'In a flow the button calls'],
    answer: 2,
    why: 'Keep heavy work such as emails and approvals in the flow. The app calls it and shows the result.',
  },
];

const REQUEST = { ID: 9, Title: 'Test request', Part: 'TT-900', Qty: 3, RequesterEmail: 'dilini.fernando@contoso.com', Status: 'Requested' };
const tryPart = (s: PfState, f: Flow, a: Answer) => tryEvent(s, f, { type: 'item', list: PARTS, item: REQUEST, created: true }, a);
const statusAfter = (r: NonNullable<ReturnType<typeof tryPart>>) => r.world.lists.find((l) => l.name === PARTS)!.items.find((i) => i.ID === 9)?.Status;

const flow4: FlowModule = {
  id: 'f4',
  num: 4,
  app: 'flow',
  course: 'flow',
  title: 'Common patterns',
  tagline: 'Approvals, reminders, Forms, attachments and flows from Power Apps',
  minutes: 45,
  available: true,
  version: 1,
  learn: [
    {
      title: 'Approvals',
      body: [
        '**Start and wait for an approval** sends a request and pauses the flow until someone answers.',
        '**First to respond**: one answer decides. **Everyone must approve**: all must agree.',
        'Then add a **Condition**: **Outcome** is equal to `Approve`. The approver’s note is in **Response summary** and in the comments.',
        'Approvers answer from email, the Approvals app in Teams or their phone.',
      ],
      tip: 'The Outcome is the word Approve, not Approved. A condition that checks the wrong word is always false.',
    },
    {
      title: 'Scheduled reminders',
      body: ['Three steps: **Recurrence**, **Get items** with a filter, and an email in **Apply to each**.', 'The filter is an OData query: `Status eq \'Open\' and DueDate lt \'@{utcNow()}\'`.'],
      table: {
        head: ['Operator', 'Means'],
        rows: [
          ['eq, ne', 'equals, not equal'],
          ['gt, ge', 'greater than, greater than or equal to'],
          ['lt, le', 'less than, less than or equal to'],
          ['and, or', 'both, either'],
        ],
      },
      tip: 'Use the column’s internal name, with no spaces. Text and dates go in single quotes; numbers don’t.',
    },
    {
      title: 'Forms to a list',
      body: ['**When a new response is submitted** gives only a Response Id.', '**Get response details**, with the same form and that Response Id, fetches the answers.', '**Create item** puts each answer in its column.'],
    },
    {
      title: 'Email attachments to SharePoint',
      body: [
        'In **When a new email arrives (V3)**, show the advanced parameters. Set **From** to the supplier, and **Only with Attachments** and **Include Attachments** to **Yes**.',
        '**Create file** with **Attachments Name** and **Attachments Content**. The loop is added for you.',
      ],
      tip: 'Without Include Attachments, the files arrive empty.',
    },
    {
      title: 'Flows from Power Apps',
      body: [
        'Start with **When Power Apps calls a flow (V2)** and add an input, such as the finding’s ID as a Number.',
        'End with **Respond to a Power App or flow** to send a result back.',
        'In the app, add the flow from the Power Automate pane, then call it: `\'Gemba-Escalate\'.Run(galFindings.Selected.ID)`.',
      ],
      tip: 'In the app, output names are in small letters: Result becomes `varResult.result`.',
    },
  ],
  tasks: [
    {
      id: 'approval',
      title: 'Ask for approval',
      steps: ['Edit **Stores - Spare part approval**. It starts on a new item in **SparePartRequests**.', 'Add **Start and wait for an approval**, type **Approve/Reject - First to respond**.', 'Put the **Title** token in the approval’s **Title**, and assign it to `kasun.perera@contoso.com`.'],
      hints: ['Search for approval in Add an action.', 'Details is a good place for Part and Qty, so the approver can decide without opening the list.'],
      success: 'The flow will stop here and wait for Kasun, for up to 30 days.',
      check: ({ s }) => {
        const f = draftFlow(s, PARTFLOW);
        if (isFail(f)) return f;
        const a = stepsOf(f.def, 'approval')[0];
        if (!a) return fail('Add Start and wait for an approval under the trigger.');
        if (!a.p.type) return fail('Choose the approval type: Approve/Reject - First to respond.');
        const r = tryPart(s, f, { response: 'Approve' });
        if (!r) return fail('The trigger should be When an item is created, on SparePartRequests.');
        const x = r.approvals[0];
        if (!x) return whyFailed(r.run);
        if (!x.title.includes('Test request')) return fail('Insert the Title token in the approval’s Title, so the approver sees what it’s about.');
        return x.to.some((t) => t.toLowerCase() === 'kasun.perera@contoso.com') ? ok : fail('Assign the approval to kasun.perera@contoso.com.');
      },
    },
    {
      id: 'outcome',
      title: 'Act on the outcome',
      steps: [
        'Below the approval, add a **Condition**: **Outcome**, **is equal to**, `Approve`.',
        'On the **True** side, add **Update item** for **SparePartRequests**: **Id** is the trigger’s **ID**, **Status** is `Approved`.',
        'On the **False** side, do the same with **Status** `Rejected`. Then add **Send an email (V2)** to **RequesterEmail**, with **Response summary** in the body. Save.',
      ],
      hints: ['Copy the first Update item (… › Copy action), then click + on the False side and paste it.', 'Response summary, from the approval, holds the approver’s comments.'],
      success: 'Approved requests move on by themselves. Rejected ones come back with the reason.',
      check: ({ s }) => {
        const f = draftFlow(s, PARTFLOW);
        if (isFail(f)) return f;
        const yes = tryPart(s, f, { response: 'Approve', comments: 'Fine' });
        const no = tryPart(s, f, { response: 'Reject', comments: 'We have two in stock' });
        if (!yes || !no) return fail('The trigger should be When an item is created, on SparePartRequests.');
        if (yes.run.status === 'Failed') return whyFailed(yes.run);
        if (no.run.status === 'Failed') return whyFailed(no.run);
        if (statusAfter(yes) !== 'Approved') return fail(`When Kasun approves, the item’s Status should become Approved. It’s ‘${statusAfter(yes) ?? ''}’ now. Check the condition and Update item on the True side.`);
        if (statusAfter(no) !== 'Rejected') return fail(`When Kasun rejects, the item’s Status should become Rejected. It’s ‘${statusAfter(no) ?? ''}’ now. Check Update item on the False side.`);
        const m = no.mails.find((x) => x.to.toLowerCase() === REQUEST.RequesterEmail);
        if (!m) return fail('When it’s rejected, email the requester: use the RequesterEmail token in To.');
        if (!`${m.subject} ${m.body}`.includes('We have two in stock')) return fail('Tell the requester why: insert Response summary, from the approval, in the email’s body.');
        const x = savedFlow(s, PARTFLOW);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'answer',
      title: 'Try the approval',
      steps: ['In the **SharePoint** tab, add a new item to **SparePartRequests**.', 'Open the **Teams** tab, then **Approvals**. Add a comment and click **Reject**.', 'Look at the item’s **Status** in SharePoint, and the email in Outlook.'],
      hints: ['Choose SparePartRequests on the left in SharePoint first.', 'In this practice, you answer as Kasun. In real life, they’d get a notification.'],
      success: 'The run waited at the approval, then carried on with the answer.',
      check: ({ s }) => {
        const f = draftFlow(s, PARTFLOW);
        if (isFail(f)) return f;
        const mine = s.world.approvals.filter((a) => f.runs.some((r) => r.id === a.run));
        if (!mine.length) return fail('Add a new item to SparePartRequests in the SharePoint tab. The flow must be saved first.');
        const no = mine.filter((a) => a.outcome === 'Reject');
        if (!no.length) return fail(mine.some((a) => !a.outcome) ? 'An approval is waiting. Answer it in the Teams tab, under Approvals.' : 'You approved that one. Add another request and reject it, with a comment, to see the other path.');
        if (!no.some((a) => a.responses.some((r) => r.comments.trim()))) return fail('Reject one with a comment, so the requester learns why.');
        return no.some((a) => f.runs.find((r) => r.id === a.run)?.status === 'Succeeded') ? ok : fail('The run after the answer failed. Open it from the flow’s page to see why.');
      },
    },
    {
      id: 'reminder',
      title: 'Remind the owners of overdue findings',
      steps: [
        'Edit **Gemba - Overdue reminder**. It emails the owner of every item it gets, which is far too many.',
        'In **Recurrence**, set the time zone to **(UTC+05:30) Sri Jayawardenepura** and the hour to `7`.',
        'In **Get items**, set **Filter Query** to `Status eq \'Open\' and DueDate lt \'@{utcNow()}\'`. Save.',
      ],
      hints: ['You can type the filter exactly as it’s written, with @{utcNow()} and all. It turns into a token.', 'lt means less than: the due date is before now.'],
      success: 'Four owners get a reminder, and nobody else.',
      check: ({ s }) => {
        const f = draftFlow(s, REMIND);
        if (isFail(f)) return f;
        for (const r of [checkDaily(f), checkRows(s, f, isOverdue, OVERDUE_EX), checkEach(s, f, isOverdue)]) if (!r.pass) return r;
        const x = savedFlow(s, REMIND);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'forms',
      title: 'Save form answers to a list',
      steps: [
        'Create an **Automated cloud flow** named `5S audit - Save to list`, with the trigger **When a new response is submitted**, for the form **5S audit**.',
        'Add **Get response details**: the same form, and **Response Id** from the trigger.',
        'Add **Create item** in **Audits5S**. Put **Area** in Title and in Area, **Score** in Score, and **Comments** in Comments. Save.',
      ],
      hints: ['The answers only appear as dynamic content after Get response details.', 'Pick the list first. Its columns appear below.'],
      success: 'Submit the form in the Forms tab to see it: the answers land in the list with no retyping.',
      check: ({ s }) => {
        const f = draftFlow(s, AUDITFLOW);
        if (isFail(f)) return f;
        if (f.def.trigger?.type !== 'form') return fail('This flow should start with When a new response is submitted.');
        if (!f.def.trigger.p.form) return fail('In the trigger, choose the form 5S audit.');
        if (!stepsOf(f.def, 'formDetails').length) return fail('Add Get response details: the trigger alone gives only an ID.');
        if (!stepsOf(f.def, 'createItem').length) return fail('Add Create item, for the list Audits5S.');
        const w = { ...s.world, responses: [...s.world.responses, { id: 77, by: 'nimali.silva@contoso.com', values: { Area: 'Washing', Score: '63', Comments: 'Hoses on the floor' } }] };
        const r = probe(s, f, { body: { resourceData: { responseId: 77 } } }, { def: f.def, world: w });
        if (r.run.status === 'Failed') return whyFailed(r.run);
        const l = r.world.lists.find((x) => x.name === AUDITS)!.items;
        const n = l.length > s.world.lists.find((x) => x.name === AUDITS)!.items.length ? l[l.length - 1] : null;
        if (!n) return fail('Create item should add the audit to the list Audits5S.');
        for (const [c, v] of [['Area', 'Washing'], ['Score', 63], ['Comments', 'Hoses on the floor']] as const) if (n[c] !== v) return fail(`The column ${c} doesn’t get the form’s ${c}. Insert it from Get response details.`);
        if (!n.Title) return fail('Give Title a value too, such as the Area answer.');
        const x = savedFlow(s, AUDITFLOW);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'attachments',
      title: 'Save supplier attachments',
      steps: [
        'Create an **Automated cloud flow** named `Supplier - Save attachments`, with the trigger **When a new email arrives (V3)**.',
        'Under its advanced parameters, set **From** to `accounts@lankathreads.example`, and **Only with Attachments** and **Include Attachments** to **Yes**.',
        'Add **Create file**: site **Gemba Walk**, folder `/Supplier docs`, **Attachments Name** and **Attachments Content**. Save.',
      ],
      hints: ['Create file moves into an Apply to each when you pick Attachments Name.', 'Test it in the Outlook tab: receive the supplier’s email, then look in SharePoint › Documents.'],
      success: 'Every invoice files itself, and other people’s leaflets don’t.',
      check: ({ s }) => {
        const f = draftFlow(s, ATTACH);
        if (isFail(f)) return f;
        if (f.def.trigger?.type !== 'mail') return fail('This flow should start with When a new email arrives (V3).');
        const [invoice, plain, leaflet] = INCOMING.map((m) => tryEvent(s, f, { type: 'mail', ...m }));
        if (!invoice) return fail('The supplier’s invoice email doesn’t start this flow. Check From: accounts@lankathreads.example.');
        if (leaflet) return fail('Any sender’s email starts this flow. Set From to accounts@lankathreads.example.');
        if (plain) return fail('Emails without a file start the flow too. Set Only with Attachments to Yes.');
        if (invoice.run.status === 'Failed') return whyFailed(invoice.run);
        const files = invoice.files.filter((x) => x.folder === 'Supplier docs');
        if (!files.length) return fail('Add Create file, with the folder /Supplier docs.');
        if (files.length < 2) return fail('The email has two attachments, and only one file was saved. Use Attachments Name for the file name.');
        if (files.some((x) => x.empty)) return fail('The files are saved empty. Set Include Attachments to Yes in the trigger, and use Attachments Content.');
        const x = savedFlow(s, ATTACH);
        return isFail(x) ? x : ok;
      },
    },
    {
      id: 'escalate',
      title: 'Call a flow from Power Apps',
      steps: [
        'Create an **Instant cloud flow** named `Gemba-Escalate`, with the trigger **When Power Apps calls a flow (V2)**. Add a **Number** input named `FindingID`.',
        'Add **Update item** for **GembaFindings**: **Id** is **FindingID**, **Status** is `Escalated`.',
        'Add **Respond to a Power App or flow**: output name `Result`, value `Escalated`. Save.',
        'Open the **Gemba app** tab, pick a finding, and tap **Escalate**.',
      ],
      hints: ['The name must match exactly: the app’s formula calls Gemba-Escalate.', 'FindingID appears in dynamic content under the trigger.'],
      success: 'One tap in the app, and the flow does the work and reports back.',
      check: ({ s, log }) => {
        const f = draftFlow(s, ESCALATE);
        if (isFail(f)) return f;
        if (f.def.trigger?.type !== 'papps') return fail('This flow should start with When Power Apps calls a flow (V2).');
        if (inputsOf(f.def.trigger)[0]?.type !== 'Number') return fail('In the trigger, add a Number input named FindingID.');
        const r = probe(s, f, manualData(f.def.trigger, ['123']), { def: f.def });
        if (r.run.status === 'Failed') return whyFailed(r.run);
        const items = r.world.lists.find((l) => l.name === FINDINGS)!.items;
        if (items.find((i) => i.ID === 123)?.Status !== 'Escalated') return fail('The flow should set the finding’s Status to Escalated. In Update item, use FindingID for Id.');
        const reply = stepsOf(f.def, 'respond')[0];
        if (!reply) return fail('End with Respond to a Power App or flow.');
        if (reply.p.oname?.trim().toLowerCase() !== 'result') return fail('Name the output Result: the app reads varResult.result.');
        const x = savedFlow(s, ESCALATE);
        if (isFail(x)) return x;
        return ran(log, 'escalate') && x.f.runs.some((y) => y.status === 'Succeeded') ? ok : fail('Now open the Gemba app tab, pick a finding, and tap Escalate.');
      },
    },
    {
      id: 'patterns',
      title: 'Quick check: patterns',
      steps: ['Answer the three questions.'],
      hints: ['Every answer is in the notes for this module.'],
      success: 'Five patterns cover most of what a plant needs. Start from the nearest one.',
      quiz: PATTERNS,
      check: ({ answers }) => quizCheck('patterns', PATTERNS, answers),
    },
  ],
  build: () => build(partsFlow(PARTFLOW), reminderFlow(REMIND, '', {}, ['Get items', 'Apply to each', 'Email the owner'])),
};

export default flow4;
