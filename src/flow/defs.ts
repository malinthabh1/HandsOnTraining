/** What each trigger and action looks like: its connector, parameters and dynamic content; and the flow checker. */
import { calls, exprsIn, lint, litText, parse } from './expr';
import {
  allSteps,
  AUDITS,
  CHANNELS,
  flat,
  FORM,
  FORM_FIELDS,
  inside,
  keyOf,
  newId,
  parentsOf,
  SITE,
  stepsBefore,
  TEAM,
  ZONES,
  type ActionType,
  type Def,
  type Item,
  type Step,
  type StepType,
  type TriggerType,
  type World,
} from './model';

export type ParamKind = 'text' | 'long' | 'select' | 'number' | 'var' | 'days' | 'inputs';
export interface Param {
  k: string;
  label: string;
  kind: ParamKind;
  req?: boolean;
  opts?: string[];
  optLabel?: (v: string) => string;
  /** Under "Advanced parameters" */
  adv?: boolean;
  hint?: string;
}

export interface StepInfo {
  name: string;
  connector: string;
  color: string;
  premium?: boolean;
  note: string;
}

const SP = { connector: 'SharePoint', color: '#036c70' };
const OL = { connector: 'Office 365 Outlook', color: '#0f6cbd' };
const TM = { connector: 'Microsoft Teams', color: '#4f52b2' };
const FO = { connector: 'Microsoft Forms', color: '#0b7a6f' };
const PA = { connector: 'Power Apps', color: '#742774' };
const VAR = { connector: 'Variable', color: '#7a3fb0' };
const CTL = { connector: 'Control', color: '#484f58' };

export const INFO: Record<StepType, StepInfo> = {
  spCreated: { name: 'When an item is created', ...SP, note: 'Starts when a new row is added to a list' },
  spModified: { name: 'When an item is created or modified', ...SP, note: 'Starts when a row is added or changed' },
  mail: { name: 'When a new email arrives (V3)', ...OL, note: 'Starts on a new email: filter by sender, subject or attachments' },
  form: { name: 'When a new response is submitted', ...FO, note: 'Starts when someone submits the form' },
  recurrence: { name: 'Recurrence', connector: 'Schedule', color: '#1f6f54', note: 'Starts at set times' },
  manual: { name: 'Manually trigger a flow', connector: 'Flow button for mobile', color: '#0a5fd0', note: 'Starts on a button' },
  papps: { name: 'When Power Apps calls a flow (V2)', ...PA, note: 'Starts from a button in an app' },
  sendMail: { name: 'Send an email (V2)', ...OL, note: 'Sends from the connection’s own mailbox' },
  sendShared: { name: 'Send an email from a shared mailbox (V2)', ...OL, note: 'Sends from a team mailbox' },
  teamsPost: { name: 'Post message in a chat or channel', ...TM, note: 'Posts as the Flow bot or as you' },
  createItem: { name: 'Create item', ...SP, note: 'Adds a row to a list' },
  updateItem: { name: 'Update item', ...SP, note: 'Changes a row in a list' },
  getItems: { name: 'Get items', ...SP, note: 'Gets many rows, with a filter query' },
  createFile: { name: 'Create file', ...SP, note: 'Saves a file in a library' },
  approval: { name: 'Start and wait for an approval', connector: 'Approvals', color: '#8a3ffc', note: 'Asks, waits, then gives you the outcome' },
  formDetails: { name: 'Get response details', ...FO, note: 'Fetches the answers of one response' },
  respond: { name: 'Respond to a Power App or flow', ...PA, note: 'Sends a value back to the app' },
  condition: { name: 'Condition', ...CTL, note: 'Two paths: True and False' },
  foreach: { name: 'Apply to each', ...CTL, note: 'Repeats its steps for every item' },
  scope: { name: 'Scope', ...CTL, note: 'Groups steps together' },
  initVar: { name: 'Initialize variable', ...VAR, note: 'Creates a variable, at the top level only' },
  setVar: { name: 'Set variable', ...VAR, note: 'Replaces the value' },
  incVar: { name: 'Increment variable', ...VAR, note: 'Adds a number' },
  appendVar: { name: 'Append to string variable', ...VAR, note: 'Adds text at the end' },
  compose: { name: 'Compose', connector: 'Data Operation', color: '#7a3fb0', note: 'Holds one calculated value' },
  sql: { name: 'Get rows (V2)', connector: 'SQL Server', color: '#a4262c', premium: true, note: 'Gets rows from a SQL table' },
  http: { name: 'HTTP', connector: 'HTTP', color: '#5c6b2f', premium: true, note: 'Calls a web address' },
};

export const TRIGGERS: TriggerType[] = ['spCreated', 'spModified', 'mail', 'form', 'recurrence', 'manual', 'papps'];
export const ACTIONS: ActionType[] = ['sendMail', 'sendShared', 'teamsPost', 'createItem', 'updateItem', 'getItems', 'createFile', 'approval', 'formDetails', 'condition', 'foreach', 'scope', 'initVar', 'setVar', 'incVar', 'appendVar', 'compose', 'respond', 'sql', 'http'];
export const isTrigger = (t: StepType): t is TriggerType => (TRIGGERS as StepType[]).includes(t);

/** Steps that use a connection (an account); the built-in ones don't. */
export const usesConn = (t: StepType) => !['recurrence', 'manual', 'papps', 'respond', 'condition', 'foreach', 'scope', 'initVar', 'setVar', 'incVar', 'appendVar', 'compose', 'http'].includes(t);

const APPROVAL_TYPES = ['Approve/Reject - First to respond', 'Approve/Reject - Everyone must approve'];
export const EVERYONE = APPROVAL_TYPES[1];
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const listOf = (w: World, name: string | undefined) => w.lists.find((l) => l.name === name);

/** The parameters of a step, some of which depend on what's picked (a list's columns). */
export function paramsOf(s: Step, w: World): Param[] {
  const site: Param = { k: 'site', label: 'Site Address', kind: 'select', req: true, opts: [SITE] };
  const list: Param = { k: 'list', label: 'List Name', kind: 'select', req: true, opts: w.lists.map((l) => l.name) };
  const cols = (): Param[] =>
    (listOf(w, s.p.list)?.cols ?? []).map((c) => ({ k: `col:${c.name}`, label: c.name, kind: 'text', req: c.name === 'Title' && s.type === 'createItem', hint: c.type === 'number' ? 'A number' : c.type === 'date' ? 'A date' : undefined }));
  switch (s.type) {
    case 'spCreated':
    case 'spModified':
      return [site, list];
    case 'mail':
      return [
        { k: 'folder', label: 'Folder', kind: 'select', opts: ['Inbox'] },
        { k: 'from', label: 'From', kind: 'text', adv: true, hint: 'Only emails from this address' },
        { k: 'subject', label: 'Subject Filter', kind: 'text', adv: true, hint: 'Only subjects with these words' },
        { k: 'has', label: 'Only with Attachments', kind: 'select', opts: ['No', 'Yes'], adv: true },
        { k: 'include', label: 'Include Attachments', kind: 'select', opts: ['No', 'Yes'], adv: true },
      ];
    case 'form':
      return [{ k: 'form', label: 'Form Id', kind: 'select', req: true, opts: [FORM] }];
    case 'recurrence':
      return [
        { k: 'interval', label: 'Interval', kind: 'number', req: true },
        { k: 'freq', label: 'Frequency', kind: 'select', req: true, opts: ['Month', 'Week', 'Day', 'Hour', 'Minute'] },
        { k: 'tz', label: 'Time Zone', kind: 'select', opts: Object.keys(ZONES), optLabel: (z) => ZONES[z]?.label ?? z },
        ...(s.p.freq === 'Week' ? [{ k: 'days', label: 'On These Days', kind: 'days' } as Param] : []),
        ...(s.p.freq === 'Week' || s.p.freq === 'Day'
          ? [{ k: 'hours', label: 'At These Hours', kind: 'text', hint: '0 to 23, for example 7' } as Param, { k: 'mins', label: 'At These Minutes', kind: 'text', hint: '0 to 59, for example 0' } as Param]
          : []),
      ];
    case 'manual':
    case 'papps':
      return [{ k: 'inputs', label: 'Inputs', kind: 'inputs' }];
    case 'sendMail':
    case 'sendShared':
      return [
        ...(s.type === 'sendShared' ? [{ k: 'mailbox', label: 'Original Mailbox Address', kind: 'text', req: true, hint: 'The shared mailbox to send from' } as Param] : []),
        { k: 'to', label: 'To', kind: 'text', req: true },
        { k: 'subject', label: 'Subject', kind: 'text', req: true },
        { k: 'body', label: 'Body', kind: 'long', req: true },
        { k: 'cc', label: 'CC', kind: 'text', adv: true },
        { k: 'importance', label: 'Importance', kind: 'select', opts: ['Low', 'Normal', 'High'], adv: true },
      ];
    case 'teamsPost':
      return [
        { k: 'as', label: 'Post As', kind: 'select', req: true, opts: ['Flow bot', 'User'] },
        { k: 'in', label: 'Post In', kind: 'select', req: true, opts: ['Channel'] },
        { k: 'team', label: 'Team', kind: 'select', req: true, opts: [TEAM] },
        { k: 'channel', label: 'Channel', kind: 'select', req: true, opts: CHANNELS },
        { k: 'message', label: 'Message', kind: 'long', req: true },
      ];
    case 'createItem':
      return [site, list, ...cols()];
    case 'updateItem':
      return [site, list, { k: 'id', label: 'Id', kind: 'text', req: true }, ...cols()];
    case 'getItems':
      return [
        site,
        list,
        { k: 'filter', label: 'Filter Query', kind: 'text', adv: true, hint: 'An OData filter, for example Status eq \'Open\'' },
        { k: 'order', label: 'Order By', kind: 'text', adv: true, hint: 'For example DueDate asc' },
        { k: 'top', label: 'Top Count', kind: 'number', adv: true, hint: '100 if left blank' },
      ];
    case 'createFile':
      return [
        site,
        { k: 'folder', label: 'Folder Path', kind: 'text', req: true, hint: 'For example /Photos' },
        { k: 'name', label: 'File Name', kind: 'text', req: true },
        { k: 'content', label: 'File Content', kind: 'text', req: true },
      ];
    case 'approval':
      return [
        { k: 'type', label: 'Approval type', kind: 'select', req: true, opts: APPROVAL_TYPES },
        { k: 'title', label: 'Title', kind: 'text', req: true },
        { k: 'to', label: 'Assigned to', kind: 'text', req: true, hint: 'Email addresses, separated by ;' },
        { k: 'details', label: 'Details', kind: 'long' },
      ];
    case 'formDetails':
      return [
        { k: 'form', label: 'Form Id', kind: 'select', req: true, opts: [FORM] },
        { k: 'rid', label: 'Response Id', kind: 'text', req: true },
      ];
    case 'respond':
      return [
        { k: 'oname', label: 'Output name', kind: 'text', req: true, hint: 'For example Result' },
        { k: 'oval', label: 'Value', kind: 'text', req: true },
      ];
    case 'foreach':
      return [{ k: 'from', label: 'Select an output from previous steps', kind: 'text', req: true, hint: 'A list, such as value from Get items' }];
    case 'initVar':
      return [
        { k: 'name', label: 'Name', kind: 'text', req: true },
        { k: 'vtype', label: 'Type', kind: 'select', req: true, opts: ['String', 'Integer', 'Boolean'] },
        { k: 'value', label: 'Value', kind: 'text' },
      ];
    case 'setVar':
    case 'appendVar':
      return [
        { k: 'name', label: 'Name', kind: 'var', req: true },
        { k: 'value', label: 'Value', kind: 'long', req: true },
      ];
    case 'incVar':
      return [
        { k: 'name', label: 'Name', kind: 'var', req: true },
        { k: 'by', label: 'Value', kind: 'text', req: true },
      ];
    case 'compose':
      return [{ k: 'inputs', label: 'Inputs', kind: 'long', req: true }];
    case 'sql':
      return [
        { k: 'server', label: 'Server name', kind: 'text', req: true },
        { k: 'table', label: 'Table name', kind: 'text', req: true },
      ];
    case 'http':
      return [
        { k: 'uri', label: 'URI', kind: 'text', req: true },
        { k: 'method', label: 'Method', kind: 'select', req: true, opts: ['GET', 'POST'] },
      ];
    default:
      return [];
  }
}

const START: Partial<Record<StepType, Record<string, string>>> = {
  mail: { folder: 'Inbox', has: 'No', include: 'No' },
  recurrence: { interval: '1', freq: 'Day' },
  incVar: { by: '1' },
  sendMail: { importance: 'Normal' },
  sendShared: { importance: 'Normal' },
};

export function makeStep(type: StepType, name: string, p: Record<string, string> = {}, extra: Partial<Step> = {}): Step {
  return {
    id: newId('s'),
    type,
    name,
    p: { ...START[type], ...p },
    ...(type === 'condition' && { rows: [{ l: '', op: 'is equal to', r: '' }], join: 'and' as const, yes: [], no: [] }),
    ...((type === 'foreach' || type === 'scope') && { steps: [] }),
    ...extra,
  };
}

/** A new step's name: the action's, with a number if it's taken. */
export function freeName(def: Def, base: string) {
  const used = new Set(allSteps(def).map((s) => s.name.toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  let i = 1;
  while (used.has(`${base} ${i}`.toLowerCase())) i++;
  return `${base} ${i}`;
}

export const OPS = ['is equal to', 'is not equal to', 'is greater than', 'is greater than or equal to', 'is less than', 'is less than or equal to', 'contains', 'does not contain', 'starts with'];

/** The emails a learner can receive in the Outlook tab. */
export interface Incoming {
  label: string;
  from: string;
  subject: string;
  body: string;
  attachments: string[];
}
export const INCOMING: Incoming[] = [
  { label: 'Supplier: invoice with 2 attachments', from: 'accounts@lankathreads.example', subject: 'Invoice LT-2291', body: 'Please find our invoice and packing list attached.', attachments: ['Invoice LT-2291.pdf', 'Packing list LT-2291.pdf'] },
  { label: 'Supplier: a message with no attachment', from: 'accounts@lankathreads.example', subject: 'Office closed on Friday', body: 'Our office is closed this Friday.', attachments: [] },
  { label: 'Someone else: a leaflet attached', from: 'offers@printdeals.example', subject: 'Big savings on toner', body: 'See our leaflet.', attachments: ['Leaflet.pdf'] },
];

/* ------------------------------------------------------------------ trigger inputs */

export interface Input {
  name: string;
  type: 'Text' | 'Number';
}
export const inputsOf = (s: Step | null): Input[] => {
  try {
    return s?.p.inputs ? (JSON.parse(s.p.inputs) as Input[]) : [];
  } catch {
    return [];
  }
};
/** text, text_1, number…: how an input is called inside the flow. */
export const inputKeys = (list: Input[]) => {
  const n: Record<string, number> = {};
  return list.map((i) => {
    const b = i.type === 'Number' ? 'number' : 'text';
    const c = n[b] ?? 0;
    n[b] = c + 1;
    return c ? `${b}_${c}` : b;
  });
};

/* ------------------------------------------------------------------ dynamic content */

export interface Dyn {
  label: string;
  /** The expression; for a field of a list, how to reach it from one item */
  x: string;
  /** The list this field belongs to: using it needs an Apply to each */
  each?: string;
  /** What kind of value: lists only go in Apply to each */
  list?: boolean;
}
export interface DynGroup {
  step: Step;
  items: Dyn[];
}

const q = (s: string) => s.replace(/'/g, "''");

/** What a step gives to later ones. */
export function outputsOf(s: Step, w: World): Dyn[] {
  const T = 'triggerOutputs()';
  const O = `outputs('${q(keyOf(s.name))}')`;
  const cols = (base: string): Dyn[] => [{ name: 'ID' }, ...(listOf(w, s.p.list)?.cols ?? [])].map((c) => ({ label: c.name, x: `${base}?['body/${c.name}']` }));
  switch (s.type) {
    case 'spCreated':
    case 'spModified':
      return s.p.list ? [...cols(T), { label: 'Link to item', x: `${T}?['body/{Link}']` }] : [];
    case 'mail':
      return [
        { label: 'From', x: `${T}?['body/from']` },
        { label: 'Subject', x: `${T}?['body/subject']` },
        { label: 'Body', x: `${T}?['body/body']` },
        { label: 'Received Time', x: `${T}?['body/receivedDateTime']` },
        { label: 'Attachments', x: `${T}?['body/attachments']`, list: true },
        { label: 'Attachments Name', x: `?['name']`, each: `${T}?['body/attachments']` },
        { label: 'Attachments Content', x: `?['contentBytes']`, each: `${T}?['body/attachments']` },
      ];
    case 'form':
      return [{ label: 'Response Id', x: `${T}?['body/resourceData/responseId']` }];
    case 'manual': {
      const keys = inputKeys(inputsOf(s));
      return [...inputsOf(s).map((i, n) => ({ label: i.name, x: `triggerBody()?['${keys[n]}']` })), { label: 'User name', x: `${T}?['headers/x-ms-user-name']` }, { label: 'User email', x: `${T}?['headers/x-ms-user-email']` }];
    }
    case 'papps': {
      const keys = inputKeys(inputsOf(s));
      return inputsOf(s).map((i, n) => ({ label: i.name, x: `triggerBody()?['${keys[n]}']` }));
    }
    case 'formDetails':
      return [...FORM_FIELDS.map((f) => ({ label: f, x: `${O}?['body/${f}']` })), { label: 'Responders’ Email', x: `${O}?['body/responder']` }, { label: 'Submission time', x: `${O}?['body/submitDate']` }];
    case 'createItem':
    case 'updateItem':
      return s.p.list ? [...cols(O), { label: 'Link to item', x: `${O}?['body/{Link}']` }] : [];
    case 'getItems':
      return s.p.list
        ? [
            { label: 'value', x: `${O}?['body/value']`, list: true },
            ...[{ name: 'ID' }, ...(listOf(w, s.p.list)?.cols ?? []), { name: '{Link}' }].map((c) => ({ label: c.name === '{Link}' ? 'Link to item' : c.name, x: `?['${c.name}']`, each: `${O}?['body/value']` })),
          ]
        : [];
    case 'createFile':
      return [
        { label: 'Name', x: `${O}?['body/Name']` },
        { label: 'Path', x: `${O}?['body/Path']` },
      ];
    case 'approval':
      return [
        { label: 'Outcome', x: `${O}?['body/outcome']` },
        { label: 'Response summary', x: `${O}?['body/responseSummary']` },
        { label: 'Responses', x: `${O}?['body/responses']`, list: true },
        { label: 'Responses Comments', x: `?['comments']`, each: `${O}?['body/responses']` },
        { label: 'Responses Approver name', x: `?['responder/displayName']`, each: `${O}?['body/responses']` },
      ];
    case 'compose':
      return [{ label: 'Outputs', x: O }];
    default:
      return [];
  }
}

/** Everything a step can use, nearest step first. */
export function dynamicFor(def: Def, id: string, w: World): DynGroup[] {
  const before = stepsBefore(def.steps, id);
  const vars = before.filter((s) => s.type === 'initVar' && s.p.name);
  const groups: DynGroup[] = [...before].reverse().map((step) => ({ step, items: outputsOf(step, w) }));
  if (def.trigger && def.trigger.id !== id) groups.push({ step: def.trigger, items: outputsOf(def.trigger, w) });
  const out = groups.filter((g) => g.items.length);
  if (vars.length) out.unshift({ step: { ...vars[0], name: 'Variables' }, items: vars.map((v) => ({ label: v.p.name, x: `variables('${q(v.p.name)}')` })) });
  return out;
}

/** The words a token shows on the card. */
export function tokenLabel(x: string, def: Def | null): string {
  const input = /^triggerBody\(\)\?\['((?:text|number)(?:_\d+)?)'\]$/.exec(x);
  if (input && def?.trigger) {
    const list = inputsOf(def.trigger);
    const i = inputKeys(list).indexOf(input[1]);
    if (i >= 0) return list[i].name;
  }
  const m = /^(?:triggerOutputs\(\)|triggerBody\(\)|outputs\('[^']+'\)|body\('[^']+'\)|items\('[^']+'\)|item\(\))\??\['([^']+)'\]$/.exec(x);
  if (m) {
    const last = m[1].split('/').pop()!;
    const NICE: Record<string, string> = { '{Link}': 'Link to item', outcome: 'Outcome', responseSummary: 'Response summary', comments: 'Comments', displayName: 'Approver name', responseId: 'Response Id', attachments: 'Attachments', name: 'Attachments Name', contentBytes: 'Attachments Content', from: 'From', subject: 'Subject', body: 'Body', receivedDateTime: 'Received Time', responder: 'Responders’ Email', submitDate: 'Submission time', 'x-ms-user-name': 'User name', 'x-ms-user-email': 'User email' };
    return NICE[last] ?? last;
  }
  if (/^outputs\('[^']+'\)$/.test(x)) return 'Outputs';
  const v = /^variables\('([^']+)'\)$/.exec(x);
  if (v) return v[1];
  const f = /^(\w+)\(/.exec(x);
  return f ? `${f[1]}(…)` : x;
}

/* ------------------------------------------------------------------ editing */

/** Rename a step, and every expression that refers to it. */
export function renameStep(def: Def, id: string, name: string): Def {
  const old = allSteps(def).find((s) => s.id === id);
  if (!old) return def;
  const a = `'${q(keyOf(old.name))}'`;
  const b = `'${q(keyOf(name))}'`;
  const swap = (t: string) => (a === b ? t : t.replace(/@\{[^]*?\}/g, (m) => m.replace(/\b(outputs|body|items)\((\s*'(?:[^']|'')*'\s*)\)/g, (c, f: string, k: string) => (k.trim() === a ? `${f}(${b})` : c))));
  const fix = (s: Step): Step => ({
    ...s,
    name: s.id === id ? name : s.name,
    p: Object.fromEntries(Object.entries(s.p).map(([k, v]) => [k, swap(v)])),
    ...(s.rows && { rows: s.rows.map((r) => ({ ...r, l: swap(r.l), r: swap(r.r) })) }),
    ...(s.yes && { yes: s.yes.map(fix) }),
    ...(s.no && { no: s.no.map(fix) }),
    ...(s.steps && { steps: s.steps.map(fix) }),
  });
  return { trigger: def.trigger && fix(def.trigger), steps: def.steps.map(fix) };
}

/** The one field that changed between two versions of a flow, for undo; '' for any bigger change, or when a token came or went. */
export function typedIn(a: Def, b: Def): string {
  const [x, y] = [allSteps(a), allSteps(b)];
  if (x.length !== y.length || x.some((s, i) => s.id !== y[i].id)) return '';
  const tokens = (t = '') => exprsIn(t).join('|');
  const fields = (s: Step): Record<string, string | undefined> => ({ ...s.p, note: s.note, when: s.when, ...Object.fromEntries((s.rows ?? []).flatMap((r, n) => [[`l${n}`, r.l], [`r${n}`, r.r]])) });
  const where: string[] = [];
  x.forEach((s, i) => {
    const [f, g] = [fields(s), fields(y[i])];
    for (const k of new Set([...Object.keys(f), ...Object.keys(g)])) if (f[k] !== g[k]) where.push(tokens(f[k]) === tokens(g[k]) ? `${s.id}:${k}` : '');
  });
  return where.length === 1 ? where[0] : '';
}

/** Every text of a step that can hold expressions, with where it is. */
export function textsOf(s: Step): string[] {
  return [...Object.entries(s.p).filter(([k]) => k !== 'inputs' || s.type === 'compose').map(([, v]) => v), ...(s.rows ?? []).flatMap((r) => [r.l, r.r])];
}

/* ------------------------------------------------------------------ flow checker */

export interface Issue {
  id: string;
  step: string;
  msg: string;
}

export function check(def: Def, w: World): Issue[] {
  const out: Issue[] = [];
  const add = (s: Step, msg: string) => out.push({ id: s.id, step: s.name, msg });
  if (!def.trigger) out.push({ id: '', step: 'Flow', msg: 'Add a trigger: every flow starts with one.' });
  if (def.trigger && !def.steps.length) out.push({ id: '', step: 'Flow', msg: 'Add at least one action.' });
  for (const s of allSteps(def)) {
    for (const p of paramsOf(s, w)) if (p.req && !(s.p[p.k] ?? '').trim()) add(s, `‘${p.label}’ is required.`);
    if (s.type === 'condition') s.rows?.forEach((r) => !r.l.trim() && add(s, 'Choose a value to check on the left of the condition.'));
    if (s.type === 'initVar' && !def.steps.includes(s)) add(s, 'Initialize variable only works at the top level: move it out of the condition, loop or scope.');
    const before = stepsBefore(def.steps, s.id);
    const loops = parentsOf(def.steps, s.id)?.filter((x) => x.type === 'foreach') ?? [];
    const known = new Set(before.map((x) => keyOf(x.name).toLowerCase()));
    if (['setVar', 'incVar', 'appendVar'].includes(s.type) && s.p.name && !before.some((x) => x.type === 'initVar' && x.p.name === s.p.name)) add(s, `The variable ${s.p.name} isn't initialized before this step.`);
    for (const t of textsOf(s)) {
      if (/@\{[^}]*$/.test(t)) add(s, 'An expression that starts with @{ has no closing }.');
      for (const x of exprsIn(t)) {
        const bad = lint(x);
        if (bad) {
          add(s, bad);
          continue;
        }
        for (const c of calls(parse(x))) {
          const n = litText(c.args[0]);
          if ((c.name === 'outputs' || c.name === 'body') && n !== undefined && !known.has(n.toLowerCase())) add(s, `This step uses ‘${n.replace(/_/g, ' ')}’, which doesn't run before it.`);
          if (c.name === 'variables' && n !== undefined && !before.some((b) => b.type === 'initVar' && b.p.name === n)) add(s, `The variable ${n} isn't initialized before this step.`);
          if (c.name === 'items' && n !== undefined && !loops.some((l) => keyOf(l.name).toLowerCase() === n.toLowerCase())) add(s, `This step uses an item of ‘${n.replace(/_/g, ' ')}’, but it isn't inside that loop.`);
        }
      }
    }
  }
  return out;
}

/** A plain copy of a step with new ids, and names not used yet. */
export function copyStep(s: Step, def: Def): Step {
  const names: Def = { trigger: def.trigger, steps: [...def.steps] };
  let out = s;
  const all = flat([s]);
  let tmp: Def = { trigger: null, steps: [s] };
  for (const x of all) {
    const n = freeName(names, x.name);
    tmp = renameStep(tmp, x.id, n);
    names.steps.push({ ...x, name: n, yes: undefined, no: undefined, steps: undefined });
  }
  out = tmp.steps[0];
  const ids = (x: Step): Step => ({ ...x, id: newId('s'), ...(x.yes && { yes: x.yes.map(ids) }), ...(x.no && { no: x.no.map(ids) }), ...(x.steps && { steps: x.steps.map(ids) }) });
  return ids(out);
}

export const summary = (s: Step): string => {
  switch (s.type) {
    case 'spCreated':
    case 'spModified':
    case 'createItem':
    case 'updateItem':
      return s.p.list ?? '';
    case 'getItems':
      return s.p.list ? `${s.p.list}${s.p.filter ? ' · filtered' : ''}` : '';
    case 'recurrence': {
      const n = Number(s.p.interval) || 1;
      const at = s.p.hours ? ` at ${s.p.hours.split(',').map((h) => `${h.trim().padStart(2, '0')}:${(s.p.mins || '0').split(',')[0].trim().padStart(2, '0')}`).join(', ')}` : '';
      return `Every ${n === 1 ? '' : `${n} `}${(s.p.freq ?? '').toLowerCase()}${n === 1 ? '' : 's'}${s.p.freq === 'Week' && s.p.days ? ` on ${s.p.days.replace(/,/g, ', ')}` : ''}${at}`;
    }
    case 'teamsPost':
      return s.p.channel ? `${s.p.team} › ${s.p.channel}` : '';
    case 'form':
    case 'formDetails':
      return s.p.form ?? '';
    case 'initVar':
    case 'setVar':
    case 'incVar':
    case 'appendVar':
      return s.p.name ?? '';
    case 'createFile':
      return s.p.folder ?? '';
    default:
      return '';
  }
};

export const nested = (s: Step) => inside(s).length > 0;
export { AUDITS };
export type { Item };
