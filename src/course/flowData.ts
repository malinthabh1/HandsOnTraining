/**
 * Power Automate Basics practice data: the plant's lists, the flows each module starts with, and
 * the checks the modules share. Checks try the learner's flow on test data (./../flow/run.ts), so
 * any flow that behaves right passes, however it was built.
 */
import { check as lintFlow, INFO, makeStep } from '../flow/defs';
import { ranFlow, type FlowEvent } from '../flow/ctx';
import { AUDITS, FINDINGS, flat, FORM, mailOf, ME, newId, OLD_ACCOUNT, PARTS, PEOPLE, SHARED, SITE, TEAM, TZ, type Def, type Flow, type Item, type Kind, type PfState, type Rec, type Run, type SpList, type Step, type StepType, type World } from '../flow/model';
import { failedStep, probe, start, triggerData, type Answer, type Event } from '../flow/run';
import type { CheckResult } from './types';

export { AUDITS, FINDINGS, PARTS, SHARED, TZ };

export const fail = (msg: string): CheckResult => ({ pass: false, msg });
export const ok: CheckResult = { pass: true };
export const all = (...checks: (() => CheckResult)[]): CheckResult => {
  for (const c of checks) {
    const r = c();
    if (!r.pass) return r;
  }
  return ok;
};
export const ran = (log: FlowEvent[], name: string, test?: (d: string) => boolean) => ranFlow(log, name, test);

/* ------------------------------------------------------------------ the plant's data */

const AREAS = ['Cutting', 'Sewing', 'Finishing', 'Washing', 'Packing', 'Stores'];
const TITLES = ['Oil spill near machine', 'Fire extinguisher overdue', 'Unlabelled chemical bottle', 'Scissors not tethered', 'Waste bin overflowing', 'First aid box incomplete', 'Emergency light not working', 'Cartons stacked too high', 'Wet floor without sign', 'Missing eye guard', 'Damaged pallet in aisle', 'Exposed socket'];
const day = (n: number) => new Date(Date.UTC(2026, 0, 5 + n)).toISOString().slice(0, 10);

/** The newest findings. Four are open and past their due date on 18 December. */
const LATEST: [string, string, number, string, string | null, string | null, string][] = [
  ['Blocked fire exit', 'Sewing', 5, '2026-12-03', 'Kasun Perera', '2026-12-10', 'Open'],
  ['Loose cable at L02', 'Sewing', 4, '2026-12-05', 'Nimali Silva', '2026-12-12', 'Open'],
  ['Trolleys in walkway', 'Cutting', 3, '2026-12-08', 'Ruwan Jayasinghe', '2026-12-15', 'Open'],
  ['Needle box left open', 'Sewing', 2, '2026-12-09', 'Kasun Perera', '2026-12-16', 'Closed'],
  ['Chemical without label', 'Washing', 4, '2026-12-12', 'Chamari Wijesinghe', '2026-12-19', 'Open'],
  ['Fire extinguisher blocked', 'Stores', 5, '2026-12-14', 'Tharindu Bandara', '2026-12-17', 'Open'],
  ['Missing 5S label', 'Finishing', 2, '2026-12-15', 'Dilini Fernando', '2026-12-22', 'Open'],
  ['Cartons blocking the panel', 'Packing', 3, '2026-12-16', 'Nimali Silva', '2026-12-24', 'In progress'],
  ['Broken needle guard', 'Sewing', 4, '2026-12-17', null, '2026-12-21', 'Open'],
  ['Poor lighting at table 4', 'Cutting', 2, '2026-12-17', 'Ruwan Jayasinghe', null, 'Open'],
];
/** Older findings, all closed: more than Get items returns on its own (100). */
const OLD = 120;

function findings(): SpList {
  const items: Item[] = [];
  for (let i = 0; i < OLD; i++)
    items.push({ ID: i + 1, Title: TITLES[(i * 5) % TITLES.length], Area: AREAS[(i * 7) % 6], Severity: 1 + ((i * 3) % 5), AuditDate: day(i * 2), OwnerEmail: mailOf(PEOPLE[(i * 5) % 6]), DueDate: day(i * 2 + 7), Status: 'Closed' });
  LATEST.forEach(([Title, Area, Severity, AuditDate, who, DueDate, Status], i) => items.push({ ID: OLD + i + 1, Title, Area, Severity, AuditDate, OwnerEmail: who && mailOf(who), DueDate, Status }));
  return {
    name: FINDINGS,
    cols: [
      { name: 'Title', type: 'text' },
      { name: 'Area', type: 'text' },
      { name: 'Severity', type: 'number' },
      { name: 'AuditDate', type: 'date' },
      { name: 'OwnerEmail', type: 'text' },
      { name: 'DueDate', type: 'date' },
      { name: 'Status', type: 'text' },
    ],
    items,
  };
}

function world(): World {
  return {
    // Friday 18 December 2026, 07:30 in Sri Lanka
    now: '2026-12-18T02:00:00Z',
    lists: [
      findings(),
      {
        name: PARTS,
        cols: [
          { name: 'Title', type: 'text' },
          { name: 'Part', type: 'text' },
          { name: 'Qty', type: 'number' },
          { name: 'RequesterEmail', type: 'text' },
          { name: 'Status', type: 'text' },
        ],
        items: [
          { ID: 1, Title: 'Bobbin cases for L01', Part: 'BC-118', Qty: 6, RequesterEmail: 'ruwan.jayasinghe@contoso.com', Status: 'Approved' },
          { ID: 2, Title: 'Belt for the steam press', Part: 'SP-030', Qty: 1, RequesterEmail: 'dilini.fernando@contoso.com', Status: 'Approved' },
        ],
      },
      {
        name: AUDITS,
        cols: [
          { name: 'Title', type: 'text' },
          { name: 'Area', type: 'text' },
          { name: 'Score', type: 'number' },
          { name: 'Comments', type: 'text' },
        ],
        items: [{ ID: 1, Title: 'Cutting audit', Area: 'Cutting', Score: 74, Comments: 'Shadow board incomplete' }],
      },
    ],
    mails: [],
    posts: [],
    files: [],
    approvals: [],
    responses: [],
  };
}

const START_LISTS = world().lists;

/* ------------------------------------------------------------------ building flows */

export const T = (col: string) => `@{triggerOutputs()?['body/${col}']}`;
export const step = (type: StepType, name: string, p: Record<string, string> = {}, extra: Partial<Step> = {}) => makeStep(type, name, p, extra);
const SP = (list: string) => ({ site: SITE, list });

export function flow(name: string, kind: Kind, trigger: Step, steps: Step[], extra: Partial<Flow> = {}): Flow {
  const def: Def = { trigger, steps };
  return { id: newId('f'), name, kind, on: true, def, saved: def, description: '', owners: [ME.name], runOnly: [], runs: [], modified: '2026-12-01T03:00:00Z', ...extra };
}
export const build = (...flows: Flow[]): PfState => ({ flows, world: world() });

/** Give a flow its history: real runs of it, at earlier times (oldest first). */
export function withRuns(s: PfState, name: string, past: { at: string; trig: Rec }[]): PfState {
  const f = s.flows.find((x) => x.name === name)!;
  const runs: Run[] = [];
  for (const p of past) {
    const r = start({ flows: [{ ...f, runs: [] }], world: { ...s.world, now: p.at } }, f.id, p.trig).run;
    if (r) runs.unshift(r);
  }
  return { ...s, flows: s.flows.map((x) => (x === f ? { ...f, runs } : x)) };
}
export const itemTrig = (s: PfState, list: string, id: number): Rec => {
  const item = s.world.lists.find((l) => l.name === list)!.items.find((i) => i.ID === id)!;
  return triggerData(makeStep('spModified', '', { list }), { type: 'item', list, item, created: true }, s.world.now)!;
};

export const DUE = "formatDateTime(triggerOutputs()?['body/DueDate'], 'dd MMM yyyy')";
export const alertFlow = (name: string, due: string) =>
  flow(name, 'Automated', step('spCreated', INFO.spCreated.name, SP(FINDINGS)), [
    step('sendMail', 'Email the owner', { to: T('OwnerEmail'), subject: `New finding: ${T('Title')}`, body: `Area: ${T('Area')}\nSeverity: ${T('Severity')}\nDue: @{${due}}` }),
  ]);
const daily = (p: Record<string, string> = {}) => step('recurrence', 'Recurrence', { interval: '1', freq: 'Day', ...p });
export const AT7 = { tz: TZ, hours: '7', mins: '0' };
export const OVERDUE = "Status eq 'Open' and DueDate lt '@{utcNow()}'";

/** The daily reminder: get the findings, and email each owner. */
export function reminderFlow(name: string, filter: string, rec: Record<string, string>, names: [string, string, string], due = "formatDateTime(items('LOOP')?['DueDate'], 'dd MMM yyyy')") {
  const [get, loop, mail] = names;
  const L = loop.replace(/ /g, '_');
  return flow(name, 'Scheduled', daily(rec), [
    step('getItems', get, { ...SP(FINDINGS), ...(filter && { filter }) }),
    step('foreach', loop, { from: `@{outputs('${get.replace(/ /g, '_')}')?['body/value']}` }, {
      steps: [step('sendMail', mail, { to: `@{items('${L}')?['OwnerEmail']}`, subject: `Overdue: @{items('${L}')?['Title']}`, body: `This finding is open and past its due date: @{${due.replace('LOOP', L)}}` })],
    }),
  ]);
}
export const attachFlow = (name: string, folder: string) =>
  flow(name, 'Automated', step('mail', INFO.mail.name, { from: 'accounts@lankathreads.example', has: 'Yes', include: 'Yes' }), [
    step('foreach', 'For each attachment', { from: "@{triggerOutputs()?['body/attachments']}" }, {
      steps: [step('createFile', 'Save the attachment', { site: SITE, folder, name: "@{items('For_each_attachment')?['name']}", content: "@{items('For_each_attachment')?['contentBytes']}" })],
    }),
  ]);
export const auditFlow = (name: string, on: boolean) =>
  flow(
    name,
    'Automated',
    step('form', INFO.form.name, { form: FORM }),
    [
      step('formDetails', 'Get the answers', { form: FORM, rid: "@{triggerOutputs()?['body/resourceData/responseId']}" }),
      step('createItem', 'Add the audit to the list', { ...SP(AUDITS), 'col:Title': "@{outputs('Get_the_answers')?['body/Area']} audit", 'col:Area': "@{outputs('Get_the_answers')?['body/Area']}", 'col:Score': "@{outputs('Get_the_answers')?['body/Score']}", 'col:Comments': "@{outputs('Get_the_answers')?['body/Comments']}" }),
    ],
    { on },
  );
export const stockFlow = (name: string) =>
  flow(name, 'Scheduled', step('recurrence', 'Recurrence', { interval: '1', freq: 'Week', days: 'Friday', ...AT7 }), [
    step('sendMail', 'Email the stores team', { to: 'stores@contoso.com', subject: 'Weekly stock count is due', body: 'Please finish the count by noon.' }, { conn: OLD_ACCOUNT }),
  ]);
export const callFlow = (name: string) =>
  flow(name, 'Instant', step('manual', INFO.manual.name, { inputs: JSON.stringify([{ name: 'Where', type: 'Text' }]) }), [
    step('teamsPost', 'Tell the channel', { as: 'Flow bot', in: 'Channel', team: TEAM, channel: 'Gemba findings', message: "Safety help needed at @{triggerBody()?['text']}, asked by @{triggerOutputs()?['headers/x-ms-user-name']}" }),
  ]);
export const closedFlow = (name: string) =>
  flow(name, 'Automated', step('spModified', INFO.spModified.name, SP(FINDINGS)), [
    step('teamsPost', 'Thank the team', { as: 'Flow bot', in: 'Channel', team: TEAM, channel: 'General', message: `Closed: ${T('Title')} in ${T('Area')}. Thank you!` }),
  ]);
export const partsFlow = (name: string) => flow(name, 'Automated', step('spCreated', INFO.spCreated.name, SP(PARTS)), [], { saved: null });
export const openFlow = (name: string) => flow(name, 'Scheduled', daily(AT7), [step('getItems', 'Get items', SP(FINDINGS))]);

/* ------------------------------------------------------------------ finding and trying the learner's flow */

const norm = (s: string) => s.toLowerCase().replace(/[–—‑]/g, '-').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').trim();
/** The flow with this name; a long dash or a short one is fine. */
export const byName = (s: PfState, name: string) => s.flows.find((f) => norm(f.name) === norm(name));

/** The named flow, saved with what's on the canvas, or what's missing. */
export function savedFlow(s: PfState, name: string): { f: Flow; def: Def } | CheckResult {
  const f = byName(s, name);
  if (!f) return fail(`There's no flow named ${name}. Create it, or rename yours.`);
  if (JSON.stringify(f.def) !== JSON.stringify(f.saved)) return fail(lintFlow(f.def, s.world).length ? 'The flow has errors, so it can’t be saved yet. Open Flow checker to see them.' : 'Save the flow: Ctrl + S, or Save at the top.');
  return { f, def: f.def };
}
export const isFail = (x: object): x is CheckResult => 'pass' in x;

/** With the flow as it is on the canvas, saved or not. */
export const draftFlow = (s: PfState, name: string): Flow | CheckResult => byName(s, name) ?? fail(`There's no flow named ${name}. Create it, or rename yours.`);

export const stepsOf = (d: Def, type: StepType) => flat(d.steps).filter((s) => s.type === type);

export const TEST_ITEM: Item = { ID: 131, Title: 'Test finding', Area: 'Packing', Severity: 5, AuditDate: '2026-12-01', OwnerEmail: 'kasun.perera@contoso.com', DueDate: '2026-12-05', Status: 'Open' };

export interface Tried {
  run: Run;
  world: World;
  mails: World['mails'];
  posts: World['posts'];
  files: World['files'];
  approvals: World['approvals'];
}

/** Try a flow with an event. Null when its trigger isn't waiting for that event. */
export function tryEvent(s: PfState, f: Flow, ev: Event, auto?: Answer): Tried | null {
  const w: World = ev.type === 'item' ? { ...s.world, lists: s.world.lists.map((l) => (l.name !== ev.list ? l : { ...l, items: [...l.items.filter((i) => i.ID !== ev.item.ID), ev.item] })) } : s.world;
  const trig = triggerData(f.def.trigger, ev, w.now);
  return trig && probe(s, f, trig, { def: f.def, world: w, auto });
}
export const tryItem = (s: PfState, f: Flow, change: Item = {}, list = FINDINGS, created = true) => tryEvent(s, f, { type: 'item', list, item: { ...TEST_ITEM, ...change }, created });
/** Run it now, on the lists as they were at the start: findings the learner added don't change what's right. */
export const tryNow = (s: PfState, f: Flow, w?: World) => probe(s, f, { body: {} }, { def: f.def, world: w ?? { ...s.world, lists: START_LISTS } });

/** Why a trial failed, in words. */
export function whyFailed(r: Run): CheckResult {
  const x = failedStep(r);
  return fail(`When this flow was tried, ‘${x?.step.name ?? ''}’ failed: ${x?.result.error?.message ?? ''}`);
}

/** The flow as it is now has run successfully. */
export function ranWell(f: Flow, test?: (r: Run) => boolean): boolean {
  const cur = JSON.stringify(f.saved);
  return f.runs.some((r) => r.status === 'Succeeded' && JSON.stringify(r.def) === cur && (!test || test(r)));
}

/* ------------------------------------------------------------------ checks more than one module uses */

export const isOverdue = (i: Item) => i.Status === 'Open' && !!i.DueDate && String(i.DueDate) <= '2026-12-18';
export const allFindings = () => START_LISTS.find((l) => l.name === FINDINGS)!.items;

/** Get items returns exactly these rows. */
export function checkRows(s: PfState, f: Flow, want: (i: Item) => boolean, example: string): CheckResult {
  const get = stepsOf(f.def, 'getItems')[0];
  if (!get) return fail('Add Get items, from SharePoint, and pick the GembaFindings list.');
  if (get.p.list !== FINDINGS) return fail('In Get items, pick the site Gemba Walk and the list GembaFindings.');
  if (!get.p.filter?.trim()) return fail(`Get items has no Filter Query. Show its advanced parameters and use: ${example}`);
  const r = tryNow(s, f);
  const res = r.run.steps[get.id] ?? Object.values(r.run.steps).flatMap((x) => x.rounds ?? []).map((x) => x[get.id])[0];
  if (res?.status !== 'Succeeded') return fail(`Get items failed: ${res?.error?.message ?? ''}`);
  const got = ((res.output as { body: { value: Item[] } }).body.value ?? []).map((i) => i.ID).sort();
  const need = allFindings().filter(want).map((i) => i.ID).sort();
  if (JSON.stringify(got) !== JSON.stringify(need)) return fail(`The filter returns ${got.length} findings, and it should return ${need.length}. Use: ${example}`);
  return ok;
}

/** Runs every day at 07:00 in the plant's time zone. */
export function checkDaily(f: Flow): CheckResult {
  const t = f.def.trigger;
  if (t?.type !== 'recurrence') return fail('This flow should start with Recurrence. Create it as a scheduled cloud flow.');
  if (t.p.freq !== 'Day' || Number(t.p.interval) !== 1) return fail('Set Recurrence to run every 1 Day.');
  if (t.p.tz !== TZ && t.p.tz !== 'India Standard Time') return fail('Set the Time Zone in Recurrence to (UTC+05:30) Sri Jayawardenepura. Without it, times are UTC.');
  if (t.p.hours?.trim() !== '7') return fail('In Recurrence, set At These Hours to 7.');
  if ((t.p.mins ?? '').trim() && Number(t.p.mins) !== 0) return fail('In Recurrence, set At These Minutes to 0.');
  return ok;
}

/** One email for each finding, to its owner. */
export function checkEach(s: PfState, f: Flow, want: (i: Item) => boolean, from?: string): CheckResult {
  const r = tryNow(s, f);
  if (r.run.status === 'Failed') return whyFailed(r.run);
  const need = allFindings().filter(want);
  if (!r.mails.length) return fail('No email was sent. Add an email action, and pick OwnerEmail from Get items for To.');
  for (const i of need) {
    const hit = r.mails.filter((m) => m.to.toLowerCase() === i.OwnerEmail && `${m.subject} ${m.body}`.includes(String(i.Title)));
    if (!hit.length) return fail(`${i.OwnerEmail} should get an email with the title ‘${i.Title}’. Use OwnerEmail for To and Title in the subject, both from Get items.`);
    if (hit.length > 1) return fail('Each owner gets the same email more than once. Keep one email action in the loop.');
  }
  if (r.mails.length > need.length) return fail(`${r.mails.length} emails went out for ${need.length} findings. Send one per finding.`);
  if (from && r.mails.some((m) => m.from !== from)) return fail(`Send it from the team’s mailbox: use Send an email from a shared mailbox (V2) with ${from}.`);
  return ok;
}

/** When the main work fails, someone hears about it; when it works, nobody is bothered. */
export function checkTryCatch(s: PfState, f: Flow): CheckResult {
  const scopes = f.def.steps.filter((x) => x.type === 'scope');
  if (!scopes.length) return fail('Add a Scope named Try and move Get items and the loop into it: … › Cut action, then + › Paste inside the scope.');
  const first = scopes[0];
  if (!flat(first.steps!).some((x) => x.type === 'getItems') || !flat(first.steps!).some((x) => x.type === 'foreach')) return fail('Move both Get items and the loop into the first scope: … › Cut action, then + › Paste inside the scope.');
  const second = scopes[1];
  if (!second) return fail('Add a second Scope, named Catch, below the first.');
  const after = second.runAfter ?? ['Succeeded'];
  if (!after.includes('Failed') || !after.includes('TimedOut')) return fail('Set the second scope to run after the first Has failed and Has timed out: select it, then Settings › Run after.');
  if (after.includes('Succeeded')) return fail('The second scope still runs when all is well. Clear Is successful in its Settings › Run after.');
  const good = tryNow(s, f);
  if (good.run.status === 'Failed') return whyFailed(good.run);
  const alerts = (r: Tried) => [...r.mails.filter((m) => m.to.toLowerCase().includes(SHARED)), ...r.posts];
  const bad = tryNow(s, f, { ...s.world, lists: [] });
  const inCatch = flat(second.steps!);
  if (!inCatch.length || !alerts(bad).length) return fail(`In the second scope, send an email to ${SHARED} saying the flow failed.`);
  if (inCatch.some((x) => good.run.steps[x.id]?.status === 'Succeeded')) return fail('The alert goes out even when the flow works. Keep it inside the second scope only.');
  const names = [first.name, second.name].map((n) => n.toLowerCase());
  if (names[0] !== 'try' || names[1] !== 'catch') return fail('Rename the scopes Try and Catch: click the name at the top of the pane.');
  return ok;
}

const DEFAULTS = new Set(Object.values(INFO).map((i) => i.name.toLowerCase()));
/** Cards whose names still say nothing: "Send an email (V2) 3". */
export const unnamed = (d: Def) => flat(d.steps).filter((s) => DEFAULTS.has(s.name.toLowerCase().replace(/ \d+$/, '')));
export function checkNames(d: Def): CheckResult {
  const bad = unnamed(d);
  return bad.length ? fail(`Rename the card ‘${bad[0].name}’ to say what it does here: click its name at the top of the pane.`) : ok;
}
