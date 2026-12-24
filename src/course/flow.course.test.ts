import { describe, expect, it } from 'vitest';
import { makeFlowCtx, type FlowEvent } from '../flow/ctx';
import { check as lintFlow, copyStep, dynamicFor, freeName, INCOMING, INFO, makeStep, renameStep, tokenLabel, typedIn } from '../flow/defs';
import { evaluate, fillIn, formatDate, lint, parse, type Scope } from '../flow/expr';
import { AUDITS, FINDINGS, flat, FORM, GROUP, mapLists, PARTS, SHARED, SITE, SOLUTION, TEAM, TZ, type Def, type Flow, type Item, type Kind, type PfState, type Step, type StepType } from '../flow/model';
import { answer, failedStep, fire, manualData, odata, probe, start, type Event } from '../flow/run';
import { FLOW } from '.';
import { byName, itemTrig, T, TEST_ITEM } from './flowData';
import { NOTIFY } from './flow1';
import { ALERT, COUNT } from './flow2';
import { OPEN } from './flow3';
import { ATTACH, AUDITFLOW, ESCALATE, PARTFLOW, REMIND } from './flow4';
import { STOCK } from './flow5';
import { CALL, CLOSED, OLDNAME, REMINDER } from './flow6';
import { PROJECT } from './flow7';
import type { FlowModule } from './types';

const mod = (id: string) => FLOW.find((m) => m.id === id)!;
const LIST = (list: string) => ({ site: SITE, list });
const POST = { as: 'Flow bot', in: 'Channel', team: TEAM, channel: 'Gemba findings' };
const val = (get: string) => `@{outputs('${get}')?['body/value']}`;
const it_ = (loop: string, f: string) => `@{items('${loop}')?['${f}']}`;

/** A learner in the designer, at the level of the flow model (what the editor's commands do). */
class Learner {
  s: PfState;
  log: FlowEvent[] = [];
  answers: Record<string, number> = {};
  constructor(public m: FlowModule) {
    this.s = m.build();
  }
  cmd(name: string, detail?: string) {
    this.log.push({ type: 'cmd', name, detail });
  }
  check(id: string) {
    return this.m.tasks.find((t) => t.id === id)!.check(makeFlowCtx(this.s, this.log, this.answers));
  }
  answerAll(id: string) {
    this.m.tasks.find((t) => t.id === id)!.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
  flow(name: string): Flow {
    const f = byName(this.s, name);
    if (!f) throw new Error(`no flow ${name}`);
    return f;
  }
  patch(name: string, f: (x: Flow) => Flow) {
    const id = this.flow(name).id;
    this.s = { ...this.s, flows: this.s.flows.map((x) => (x.id === id ? f(x) : x)) };
  }
  def(name: string, f: (d: Def) => Def) {
    this.patch(name, (x) => ({ ...x, def: f(x.def) }));
  }
  create(name: string, kind: Kind, trigger: StepType, p: Record<string, string> = {}) {
    const def: Def = { trigger: makeStep(trigger, INFO[trigger].name, p), steps: [] };
    this.s = { ...this.s, flows: [...this.s.flows, { id: `n${this.s.flows.length}`, name, kind, on: true, def, saved: null, description: '', owners: ['Sam Silva'], runOnly: [], runs: [], modified: '' }] };
  }
  trigger(name: string, p: Record<string, string>) {
    this.def(name, (d) => ({ ...d, trigger: { ...d.trigger!, p: { ...d.trigger!.p, ...p } } }));
  }
  /** Add a step at the end of the flow, or of a path of the step named `into`. */
  add(name: string, type: StepType, p: Record<string, string> = {}, extra: Partial<Step> = {}, into?: string, side: 'yes' | 'no' | 'steps' = 'steps') {
    this.def(name, (d) => {
      const s = makeStep(type, extra.name ?? freeName(d, INFO[type].name), p, extra);
      return into ? { ...d, steps: mapLists(d.steps, (l, owner, k) => (owner?.name === into && k === side ? [...l, s] : l)) } : { ...d, steps: [...d.steps, s] };
    });
  }
  set(name: string, step: string, p: Record<string, string>, extra: Partial<Step> = {}) {
    const fix = (s: Step): Step => (s.name === step ? { ...s, ...extra, p: { ...s.p, ...p } } : { ...s, ...(s.yes && { yes: s.yes.map(fix) }), ...(s.no && { no: s.no.map(fix) }), ...(s.steps && { steps: s.steps.map(fix) }) });
    this.def(name, (d) => ({ ...d, steps: d.steps.map(fix) }));
  }
  remove(name: string, step: string) {
    this.def(name, (d) => ({ ...d, steps: mapLists(d.steps, (l) => l.filter((s) => s.name !== step)) }));
  }
  rename(name: string, step: string, to: string) {
    this.def(name, (d) => renameStep(d, flat(d.steps).find((s) => s.name === step)!.id, to));
  }
  save(name: string) {
    expect(lintFlow(this.flow(name).def, this.s.world)).toEqual([]);
    this.patch(name, (f) => ({ ...f, saved: f.def }));
  }
  fire(ev: Event) {
    const r = fire(this.s, ev);
    this.s = r.state;
    return r.ran;
  }
  newItem(list: string, item: Item) {
    const l = this.s.world.lists.find((x) => x.name === list)!;
    const full: Item = { ...item, ID: l.items.length + 1 };
    this.s = { ...this.s, world: { ...this.s.world, lists: this.s.world.lists.map((x) => (x === l ? { ...l, items: [...l.items, full] } : x)) } };
    return this.fire({ type: 'item', list, item: full, created: true });
  }
  testNow(name: string) {
    const r = start(this.s, this.flow(name).id, { body: {} });
    this.s = r.state;
    return r.run!;
  }
  /** Everything into Try, then Catch with an alert. */
  tryCatch(name: string) {
    this.def(name, (d) => ({ ...d, steps: [makeStep('scope', 'Try', {}, { steps: d.steps }), makeStep('scope', 'Catch', {}, { runAfter: ['Failed', 'TimedOut'], steps: [makeStep('sendMail', 'Tell the team it failed', { to: SHARED, subject: 'Flow failed', body: 'Check the run.' })] })] }));
  }
}

const passes = (l: Learner, id: string) => {
  const r = l.check(id);
  expect(r.pass ? '' : `${l.m.id}.${id}: ${r.msg}`).toBe('');
};
const fails = (l: Learner, id: string, msg: RegExp) => {
  const r = l.check(id);
  expect(r.pass).toBe(false);
  expect(r.msg).toMatch(msg);
};

describe('Power Automate course', () => {
  it('has seven modules, none solved at the start', () => {
    expect(FLOW.map((m) => m.id)).toEqual(['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']);
    for (const m of FLOW) {
      const l = new Learner(m);
      for (const t of m.tasks) expect(`${m.id}.${t.id}: ${l.check(t.id).pass}`).toBe(`${m.id}.${t.id}: false`);
    }
  });
  it('starts every module with flows that have no errors, apart from the unfinished one', () => {
    for (const m of FLOW) {
      const s = m.build();
      for (const f of s.flows) if (f.name !== PARTFLOW) expect(`${f.name}: ${JSON.stringify(lintFlow(f.def, s.world))}`).toBe(`${f.name}: []`);
    }
  });

  it('module 1: read, run and change a flow', () => {
    const l = new Learner(mod('f1'));
    l.cmd('select', 'When an item is created');
    fails(l, 'open', /Send an email/);
    l.cmd('select', 'Send an email (V2)');
    passes(l, 'open');
    l.newItem(FINDINGS, { ...TEST_ITEM });
    l.cmd('openRun', `${NOTIFY}|Succeeded`);
    l.cmd('app', 'outlook');
    passes(l, 'run');
    l.set(NOTIFY, 'Send an email (V2)', { subject: `Gemba: New finding: ${T('Title')}` });
    fails(l, 'edit', /Save the flow/);
    l.save(NOTIFY);
    passes(l, 'edit');
    for (const q of ['read', 'types', 'licences', 'plan']) {
      l.answerAll(q);
      passes(l, q);
    }
  });

  it('module 2: build the alert and a schedule', () => {
    const l = new Learner(mod('f2'));
    l.create(ALERT, 'Automated', 'spCreated');
    passes(l, 'create');
    l.trigger(ALERT, LIST(FINDINGS));
    passes(l, 'trigger');
    l.add(ALERT, 'sendMail', { to: 'kasun.perera@contoso.com', subject: 'New finding:' });
    fails(l, 'email', /Title token/);
    l.set(ALERT, 'Send an email (V2)', { to: T('OwnerEmail'), subject: `New finding: ${T('Title')}` });
    passes(l, 'email');
    l.set(ALERT, 'Send an email (V2)', { body: `Area: ${T('Area')}\nDue: ${T('DueDate')}` });
    fails(l, 'body', /Severity/);
    l.set(ALERT, 'Send an email (V2)', { body: `Area: ${T('Area')}\nSeverity: ${T('Severity')}\nDue: ${T('DueDate')}` });
    passes(l, 'body');
    l.save(ALERT);
    fails(l, 'test', /hasn’t run/);
    l.newItem(FINDINGS, { ...TEST_ITEM });
    passes(l, 'test');
    l.add(ALERT, 'teamsPost', { ...POST, message: `New: ${T('Title')}` });
    l.save(ALERT);
    passes(l, 'teams');
    l.create(COUNT, 'Scheduled', 'recurrence', { interval: '1', freq: 'Week', days: 'Monday', hours: '7', mins: '0' });
    fails(l, 'schedule', /Time Zone/);
    l.trigger(COUNT, { tz: TZ });
    l.add(COUNT, 'sendMail', { to: 'stores@contoso.com', subject: 'Count', body: 'Please count.' });
    l.save(COUNT);
    passes(l, 'schedule');
    l.answerAll('pick');
    passes(l, 'pick');
  });

  it('module 3: conditions, expressions, loops and variables', () => {
    const l = new Learner(mod('f3'));
    l.add(ALERT, 'condition', {}, { rows: [{ l: T('Severity'), op: 'is greater than', r: '4' }] });
    fails(l, 'condition', /Severity 4 should count/);
    l.set(ALERT, 'Condition', {}, { rows: [{ l: T('Severity'), op: 'is greater than or equal to', r: '4' }] });
    passes(l, 'condition');
    l.add(ALERT, 'teamsPost', { ...POST, message: `URGENT: ${T('Title')}` }, {}, 'Condition', 'yes');
    l.save(ALERT);
    passes(l, 'urgent');
    l.set(ALERT, 'Email the owner', { body: "Due: @{formatDateTime(triggerOutputs()?['body/DueDate'], 'dd MMM yyyy')}" });
    l.save(ALERT);
    passes(l, 'dates');
    l.set(ALERT, 'Email the owner', { to: "@{coalesce(triggerOutputs()?['body/OwnerEmail'], 'gemba@contoso.com')}" });
    l.save(ALERT);
    passes(l, 'fallback');
    l.set(OPEN, 'Get items', { filter: "Status eq 'Open'" });
    passes(l, 'filter');
    l.def(OPEN, (d) => ({ ...d, steps: [makeStep('initVar', 'Initialize variable', { name: 'varLines', vtype: 'String' }), ...d.steps] }));
    l.add(OPEN, 'foreach', { from: val('Get_items') });
    l.add(OPEN, 'appendVar', { name: 'varLines', value: it_('Apply_to_each', 'Title') }, {}, 'Apply to each');
    fails(l, 'collect', /own line/);
    l.set(OPEN, 'Append to string variable', { value: `${it_('Apply_to_each', 'Title')}\n` });
    passes(l, 'collect');
    l.add(OPEN, 'sendMail', { to: SHARED, subject: 'Open findings', body: "@{variables('varLines')}" });
    l.save(OPEN);
    fails(l, 'summary', /test it/);
    expect(l.testNow(OPEN).status).toBe('Succeeded');
    passes(l, 'summary');
    l.answerAll('logic');
    passes(l, 'logic');
  });

  it('module 4: approvals, reminders, forms, attachments and the app', () => {
    const l = new Learner(mod('f4'));
    l.add(PARTFLOW, 'approval', { type: 'Approve/Reject - First to respond', title: `Part: ${T('Title')}`, to: 'kasun.perera@contoso.com' });
    passes(l, 'approval');
    const AP = "outputs('Start_and_wait_for_an_approval')?['body/";
    l.add(PARTFLOW, 'condition', {}, { rows: [{ l: `@{${AP}outcome']}`, op: 'is equal to', r: 'Approved' }] });
    l.add(PARTFLOW, 'updateItem', { ...LIST(PARTS), id: T('ID'), 'col:Status': 'Approved' }, {}, 'Condition', 'yes');
    l.add(PARTFLOW, 'updateItem', { ...LIST(PARTS), id: T('ID'), 'col:Status': 'Rejected' }, {}, 'Condition', 'no');
    l.add(PARTFLOW, 'sendMail', { to: T('RequesterEmail'), subject: 'Rejected', body: `@{${AP}responseSummary']}` }, {}, 'Condition', 'no');
    fails(l, 'outcome', /should become Approved/);
    l.set(PARTFLOW, 'Condition', {}, { rows: [{ l: `@{${AP}outcome']}`, op: 'is equal to', r: 'Approve' }] });
    l.save(PARTFLOW);
    passes(l, 'outcome');
    fails(l, 'answer', /Add a new item/);
    const [r] = l.newItem(PARTS, { Title: 'Needles', Part: 'N-1', Qty: 2, RequesterEmail: 'ruwan.jayasinghe@contoso.com', Status: 'Requested' });
    expect(r.run.status).toBe('Running');
    fails(l, 'answer', /waiting/);
    const ap = l.s.world.approvals[0];
    l.s = answer(l.s, ap.id, ap.to[0], { response: 'Reject', comments: 'Too many' }).state;
    passes(l, 'answer');
    expect(l.s.world.lists.find((x) => x.name === PARTS)!.items[2].Status).toBe('Rejected');
    expect(l.s.world.mails[0].body).toContain('Too many');

    fails(l, 'reminder', /Time Zone/);
    l.trigger(REMIND, { tz: TZ, hours: '7' });
    fails(l, 'reminder', /no Filter Query/);
    l.set(REMIND, 'Get items', { filter: "Status eq 'Open' and DueDate lt '@{utcNow()}'" });
    l.save(REMIND);
    passes(l, 'reminder');

    l.create(AUDITFLOW, 'Automated', 'form', { form: FORM });
    l.add(AUDITFLOW, 'formDetails', { form: FORM, rid: "@{triggerOutputs()?['body/resourceData/responseId']}" });
    const G = (f: string) => `@{outputs('Get_response_details')?['body/${f}']}`;
    l.add(AUDITFLOW, 'createItem', { ...LIST(AUDITS), 'col:Title': G('Area'), 'col:Area': G('Area'), 'col:Score': G('Score'), 'col:Comments': G('Comments') });
    l.save(AUDITFLOW);
    passes(l, 'forms');

    l.create(ATTACH, 'Automated', 'mail', { from: 'accounts@lankathreads.example', has: 'Yes', include: 'No' });
    l.add(ATTACH, 'foreach', { from: "@{triggerOutputs()?['body/attachments']}" });
    l.add(ATTACH, 'createFile', { site: SITE, folder: '/Supplier docs', name: it_('Apply_to_each', 'name'), content: it_('Apply_to_each', 'contentBytes') }, {}, 'Apply to each');
    fails(l, 'attachments', /saved empty/);
    l.trigger(ATTACH, { include: 'Yes' });
    l.save(ATTACH);
    passes(l, 'attachments');

    l.create(ESCALATE, 'Instant', 'papps', { inputs: JSON.stringify([{ name: 'FindingID', type: 'Number' }]) });
    l.add(ESCALATE, 'updateItem', { ...LIST(FINDINGS), id: "@{triggerBody()?['number']}", 'col:Status': 'Escalated' });
    l.add(ESCALATE, 'respond', { oname: 'Result', oval: 'Escalated' });
    l.save(ESCALATE);
    fails(l, 'escalate', /Gemba app/);
    const f = l.flow(ESCALATE);
    l.s = start(l.s, f.id, manualData(f.def.trigger, ['122'])).state;
    l.cmd('escalate');
    passes(l, 'escalate');
    l.answerAll('patterns');
    passes(l, 'patterns');
  });

  it('module 5: read, fix and protect', () => {
    const l = new Learner(mod('f5'));
    const last = l.flow(ALERT).runs[0];
    expect(l.flow(ALERT).runs.map((r) => r.status)).toEqual(['Failed', 'Succeeded', 'Succeeded']);
    expect(failedStep(last)!.result.error!.message).toMatch(/Null/);
    expect(failedStep(l.flow(ATTACH).runs[0])!.result.error!.code).toMatch(/404/);
    expect(failedStep(l.flow(STOCK).runs[0])!.result.error!.code).toMatch(/403/);
    expect(l.flow(REMIND).runs.every((r) => r.status === 'Succeeded')).toBe(true);
    l.answerAll('read');
    fails(l, 'read', /Open the failed run/);
    l.cmd('openRun', `${ALERT}|Failed`);
    passes(l, 'read');
    l.set(ALERT, 'Email the owner', { body: "@{if(empty(triggerOutputs()?['body/DueDate']), 'no date', formatDateTime(triggerOutputs()?['body/DueDate'], 'dd MMM yyyy'))}" });
    l.save(ALERT);
    fails(l, 'blank', /Automatically/);
    l.s = start(l.s, l.flow(ALERT).id, last.trig).state;
    passes(l, 'blank');
    fails(l, 'notfound', /Suplier docs/);
    l.set(ATTACH, 'Save the attachment', { folder: '/Supplier docs' });
    l.save(ATTACH);
    passes(l, 'notfound');
    fails(l, 'forbidden', /Access denied/);
    l.set(STOCK, 'Email the stores team', {}, { conn: undefined });
    l.save(STOCK);
    l.testNow(STOCK);
    passes(l, 'forbidden');
    fails(l, 'never', /turned off/);
    l.patch(AUDITFLOW, (f) => ({ ...f, on: true }));
    l.s = { ...l.s, world: { ...l.s.world, responses: [{ id: 1, by: 'x@contoso.com', values: { Area: 'Sewing', Score: '80', Comments: '' } }] } };
    l.fire({ type: 'form', id: 1 });
    passes(l, 'never');
    fails(l, 'trycatch', /named Try/);
    l.tryCatch(REMIND);
    l.save(REMIND);
    passes(l, 'trycatch');
    l.answerAll('errors');
    passes(l, 'errors');
  });

  it('module 6: names, owners and conditions', () => {
    const l = new Learner(mod('f6'));
    fails(l, 'names', /Rename the flow/);
    l.patch(OLDNAME, (f) => ({ ...f, name: REMINDER.replace('-', '–') }));
    l.rename(REMINDER, 'Get items', 'Get overdue open findings');
    l.rename(REMINDER, 'Apply to each', 'For each overdue finding');
    fails(l, 'names', /Send an email/);
    l.rename(REMINDER, 'Send an email (V2)', 'Email the owner');
    l.save(REMINDER);
    passes(l, 'names');
    l.set(REMINDER, 'Get overdue open findings', {}, { note: 'Internal column names' });
    l.save(REMINDER);
    l.patch(REMINDER, (f) => ({ ...f, description: 'Reminds owners of overdue findings every day at 7:00.' }));
    passes(l, 'explain');
    l.patch(REMINDER, (f) => ({ ...f, owners: [...f.owners, 'Kasun Perera'] }));
    fails(l, 'owners', /not single people/);
    l.patch(REMINDER, (f) => ({ ...f, owners: [...f.owners, GROUP] }));
    passes(l, 'owners');
    const old = flat(l.flow(REMINDER).def.steps).find((s) => s.type === 'sendMail')!;
    fails(l, 'mailbox', /team’s mailbox/);
    l.add(REMINDER, 'sendShared', { ...old.p, mailbox: SHARED }, { name: 'Email from the team' }, 'For each overdue finding');
    fails(l, 'mailbox', /more than once/);
    l.remove(REMINDER, 'Email the owner');
    l.save(REMINDER);
    passes(l, 'mailbox');
    l.patch(CALL, (f) => ({ ...f, runOnly: ['Line supervisors'] }));
    passes(l, 'runonly');
    const when = (w: string) => l.def(CLOSED, (d) => ({ ...d, trigger: { ...d.trigger!, when: w } }));
    when("@equals(triggerOutputs()?['body/Status'],'closed')");
    fails(l, 'when', /doesn’t run for a closed/);
    when("@equals(triggerOutputs()?['body/Status'],'Closed')");
    l.save(CLOSED);
    passes(l, 'when');
    expect(l.fire({ type: 'item', list: FINDINGS, item: { ...TEST_ITEM }, created: false })).toHaveLength(0);
    expect(l.fire({ type: 'item', list: FINDINGS, item: { ...TEST_ITEM, Status: 'Closed' }, created: false })).toHaveLength(1);
    l.patch(REMINDER, (f) => ({ ...f, solution: SOLUTION }));
    passes(l, 'solution');
    l.answerAll('rules');
    passes(l, 'rules');
  });

  it('module 7: the project from scratch', () => {
    const l = new Learner(mod('f7'));
    l.create(PROJECT, 'Scheduled', 'recurrence', { interval: '1', freq: 'Day', tz: TZ, hours: '7', mins: '0' });
    passes(l, 'schedule');
    l.add(PROJECT, 'getItems', { ...LIST(FINDINGS), filter: "Status eq 'Open' and DueDate lt '@{utcNow()}'" });
    fails(l, 'filter', /returns 4 findings, and it should return 3/);
    l.set(PROJECT, 'Get items', { filter: "Status eq 'Open' and Severity ge 4 and DueDate lt '@{utcNow()}'" });
    passes(l, 'filter');
    l.add(PROJECT, 'foreach', { from: val('Get_items') });
    l.add(PROJECT, 'sendShared', { mailbox: SHARED, to: it_('Apply_to_each', 'OwnerEmail'), subject: it_('Apply_to_each', 'Title'), body: `Due @{formatDateTime(items('Apply_to_each')?['DueDate'], 'dd MMM yyyy')}` }, {}, 'Apply to each');
    passes(l, 'emails');
    l.add(PROJECT, 'teamsPost', { ...POST, message: '3 critical findings are overdue' });
    fails(l, 'count', /typed in/);
    l.set(PROJECT, 'Post message in a chat or channel', { message: "@{length(outputs('Get_items')?['body/value'])} critical findings are overdue" });
    passes(l, 'count');
    l.tryCatch(PROJECT);
    passes(l, 'protect');
    fails(l, 'tidy', /Rename the card/);
    l.rename(PROJECT, 'Get items', 'Get critical findings');
    l.rename(PROJECT, 'Apply to each', 'For each finding');
    l.rename(PROJECT, 'Send an email from a shared mailbox (V2)', 'Email the owner');
    l.rename(PROJECT, 'Post message in a chat or channel', 'Post the count');
    l.save(PROJECT);
    l.patch(PROJECT, (f) => ({ ...f, description: 'Reminds owners of critical overdue findings daily.', owners: [...f.owners, GROUP] }));
    passes(l, 'tidy');
    fails(l, 'test', /Now test it/);
    expect(l.testNow(PROJECT).status).toBe('Succeeded');
    expect(l.s.world.mails).toHaveLength(3);
    passes(l, 'test');
    l.answerAll('ready');
    passes(l, 'ready');
  });
});

describe('Power Automate engine', () => {
  const scope: Scope = { now: '2026-03-04T21:30:00Z', trigger: { body: { Title: 'A', Severity: 4, Due: '2026-12-10', None: null } }, outputs: () => ({ body: { value: [1, 2, 3] } }), item: () => ({ Title: 'x' }), variable: () => 'v', flowName: 'F', runId: 'r1' };
  const ev = (x: string) => evaluate(parse(x), scope);

  it('works out expressions', () => {
    expect(ev("formatDateTime(triggerOutputs()?['body/Due'], 'dd MMM yyyy')")).toBe('10 Dec 2026');
    expect(ev("addDays(utcNow(), 7, 'yyyy-MM-dd')")).toBe('2026-03-11');
    expect(ev("if(greaterOrEquals(triggerOutputs()?['body/Severity'], 4), 'Urgent', 'Normal')")).toBe('Urgent');
    expect(ev("coalesce(triggerOutputs()?['body/None'], 'gemba@contoso.com')")).toBe('gemba@contoso.com');
    expect(ev("convertTimeZone(utcNow(), 'UTC', 'Sri Lanka Standard Time', 'yyyy-MM-dd HH:mm')")).toBe('2026-03-05 03:00');
    expect(ev("length(outputs('Get_items')?['body/value'])")).toBe(3);
    expect(ev("if(empty(triggerOutputs()?['body/None']), 'none', formatDateTime(triggerOutputs()?['body/None'], 'dd'))")).toBe('none');
    expect(() => ev("formatDateTime(triggerOutputs()?['body/None'], 'dd')")).toThrow(/Null/);
    expect(formatDate(Date.UTC(2026, 11, 5, 14, 7), 'dddd d MMMM, hh:mm tt')).toBe('Saturday 5 December, 02:07 PM');
  });
  it('keeps a lone value as it is and joins mixed text', () => {
    expect(fillIn("@{triggerOutputs()?['body/Severity']}", scope)).toBe(4);
    expect(fillIn("Sev @{triggerOutputs()?['body/Severity']}!", scope)).toBe('Sev 4!');
  });
  it('explains bad expressions', () => {
    expect(lint("formatDateTime(utcNow(), 'dd')")).toBeNull();
    for (const x of ['formatDateTime(utcNow()', 'nosuch(1)', "concat('a' 'b')", '']) expect(lint(x)).toBeTruthy();
  });
  it('filters lists the OData way', () => {
    const list = mod('f1').build().world.lists[0];
    const n = (f: string) => list.items.filter(odata(list, f)).length;
    expect(n("Status eq 'Open'")).toBe(8);
    expect(n("Status eq 'Open' and Severity ge 4 and DueDate lt '2026-12-18T02:00:00Z'")).toBe(3);
    expect(n("(Status eq 'Open' or Status eq 'In progress') and OwnerEmail ne null")).toBe(8);
    for (const f of ['Status = Open', "Stat eq 'Open'", 'Status eq Open', "Severity ge 'x'", "Status eq 'Open' DueDate"]) expect(() => n(f)).toThrow();
  });
  it('returns 100 rows unless told otherwise', () => {
    const l = new Learner(mod('f3'));
    const rows = () => Object.values(probe(l.s, l.flow(OPEN), { body: {} }, { def: l.flow(OPEN).def }).run.steps).map((r) => (r.output as { body?: { value?: unknown[] } })?.body?.value?.length).find(Boolean);
    expect(rows()).toBe(100);
    l.set(OPEN, 'Get items', { top: '500' });
    expect(rows()).toBe(130);
  });
  it('follows renames, and copies with free names', () => {
    const f = mod('f4').build().flows.find((x) => x.name === REMIND)!;
    const d = renameStep(renameStep(f.def, f.def.steps[0].id, 'Get overdue'), f.def.steps[1].id, 'Each one');
    expect(d.steps[1].p.from).toBe("@{outputs('Get_overdue')?['body/value']}");
    expect(d.steps[1].steps![0].p.to).toBe("@{items('Each_one')?['OwnerEmail']}");
    const c = copyStep(d.steps[1], d);
    expect(c.name).toBe('Each one 1');
    expect(c.steps![0].p.to).toBe("@{items('Each_one_1')?['OwnerEmail']}");
    expect(new Set([...flat([c]), ...flat(d.steps)].map((s) => s.id)).size).toBe(5);
  });
  it('offers only what ran before, and labels tokens', () => {
    const s = mod('f4').build();
    const d = s.flows.find((x) => x.name === REMIND)!.def;
    expect(dynamicFor(d, d.steps[0].id, s.world)).toHaveLength(0);
    expect(dynamicFor(d, d.steps[1].steps![0].id, s.world)[0].items.map((i) => i.label)).toContain('OwnerEmail');
    expect(tokenLabel("triggerOutputs()?['body/OwnerEmail']", d)).toBe('OwnerEmail');
  });
  it('waits for everyone, and stops at the first rejection', () => {
    const l = new Learner(mod('f4'));
    l.add(PARTFLOW, 'approval', { type: 'Approve/Reject - Everyone must approve', title: 'x', to: 'a@contoso.com;b@contoso.com' });
    l.save(PARTFLOW);
    const go = (first: 'Approve' | 'Reject') => {
      l.newItem(PARTS, { Title: 't', Part: 'p', Qty: 1, RequesterEmail: 'a@contoso.com', Status: 'Requested' });
      const ap = l.s.world.approvals[l.s.world.approvals.length - 1];
      l.s = answer(l.s, ap.id, 'a@contoso.com', { response: first }).state;
      return ap.id;
    };
    const out = (id: string) => l.s.world.approvals.find((a) => a.id === id)!.outcome;
    const id = go('Approve');
    expect(out(id)).toBeUndefined();
    l.s = answer(l.s, id, 'b@contoso.com', { response: 'Approve' }).state;
    expect(out(id)).toBe('Approve');
    expect(out(go('Reject'))).toBe('Reject');
  });
  it('only starts flows that are on, for the right email', () => {
    const l = new Learner(mod('f5'));
    l.set(ATTACH, 'Save the attachment', { folder: 'Supplier docs' });
    l.save(ATTACH);
    expect(INCOMING.map((m) => l.fire({ type: 'mail', ...m }).length)).toEqual([1, 0, 0]);
    expect(l.s.world.files).toHaveLength(2);
    l.patch(ATTACH, (f) => ({ ...f, on: false }));
    expect(l.fire({ type: 'mail', ...INCOMING[0] })).toHaveLength(0);
  });
  it('gives the same first run history each time', () => {
    const s = mod('f5').build();
    expect(byName(s, ALERT)!.runs[0].trig).toEqual(itemTrig(s, FINDINGS, 130));
  });
});

describe('undo steps', () => {
  it('groups typing in one field only', () => {
    const d = mod('f1').build().flows[0].def;
    const to = (p: Record<string, string>): Def => ({ ...d, steps: d.steps.map((s) => ({ ...s, p: { ...s.p, ...p } })) });
    expect(typedIn(d, to({ subject: `${d.steps[0].p.subject}!` }))).toMatch(/:subject$/);
    expect(typedIn(d, to({ subject: 'x' }))).toBe('');
    expect(typedIn(d, to({ subject: `${d.steps[0].p.subject}!`, to: '' }))).toBe('');
    expect(typedIn(d, { ...d, steps: [] })).toBe('');
  });
});
