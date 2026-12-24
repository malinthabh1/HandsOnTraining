/**
 * The Power Automate practice: cloud flows (a trigger and its steps), and the small world they
 * act on: SharePoint lists and a library, mailboxes, a Teams channel, approvals and a form.
 * Parameter values are text in which @{…} holds an expression, as in the real flow definition.
 */
export type TriggerType = 'spCreated' | 'spModified' | 'mail' | 'form' | 'recurrence' | 'manual' | 'papps';
export type ActionType =
  | 'sendMail'
  | 'sendShared'
  | 'teamsPost'
  | 'createItem'
  | 'updateItem'
  | 'getItems'
  | 'createFile'
  | 'approval'
  | 'formDetails'
  | 'respond'
  | 'condition'
  | 'foreach'
  | 'scope'
  | 'initVar'
  | 'setVar'
  | 'incVar'
  | 'appendVar'
  | 'compose'
  | 'sql'
  | 'http';
export type StepType = TriggerType | ActionType;

export type StepStatus = 'Succeeded' | 'Failed' | 'Skipped' | 'TimedOut' | 'Running';

/** One row of a condition. */
export interface CondRow {
  l: string;
  op: string;
  r: string;
}

export interface Step {
  id: string;
  type: StepType;
  name: string;
  p: Record<string, string>;
  note?: string;
  /** Condition */
  rows?: CondRow[];
  join?: 'and' | 'or';
  yes?: Step[];
  no?: Step[];
  /** Apply to each, Scope */
  steps?: Step[];
  /** Which results of the step before let this one run (Succeeded when left out) */
  runAfter?: StepStatus[];
  /** The account behind the step's connection */
  conn?: string;
  /** Settings › Trigger conditions */
  when?: string;
  /** Settings › Concurrency */
  parallel?: boolean;
}

export interface Def {
  trigger: Step | null;
  steps: Step[];
}

export interface StepRun {
  status: StepStatus;
  input?: unknown;
  output?: unknown;
  error?: { code: string; message: string };
  /** Apply to each: the steps' results in each round */
  rounds?: Record<string, StepRun>[];
  /** Condition */
  result?: boolean;
}

export interface Run {
  id: string;
  at: string;
  status: 'Succeeded' | 'Failed' | 'Running';
  secs: number;
  trig: Rec;
  def: Def;
  steps: Record<string, StepRun>;
  /** Finished steps while an approval is awaited, by their place in the run */
  memo?: Record<string, StepRun>;
}

export type Kind = 'Automated' | 'Instant' | 'Scheduled';

export interface Flow {
  id: string;
  name: string;
  kind: Kind;
  on: boolean;
  /** What's on the canvas */
  def: Def;
  /** What runs: the definition as last saved */
  saved: Def | null;
  description: string;
  owners: string[];
  runOnly: string[];
  runs: Run[];
  modified: string;
  solution?: string;
}

export type Val = unknown;
export type Rec = Record<string, unknown>;
export type Item = Record<string, string | number | null>;

export interface ListCol {
  name: string;
  type: 'text' | 'number' | 'date';
}
export interface SpList {
  name: string;
  cols: ListCol[];
  items: Item[];
}
export interface Mail {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  at: string;
  attachments?: string[];
}
export interface Post {
  id: string;
  team: string;
  channel: string;
  text: string;
  at: string;
  by: string;
}
export interface SpFile {
  /** Saved with no content in it */
  empty?: boolean;
  folder: string;
  name: string;
  at: string;
}
export interface Approval {
  id: string;
  flow: string;
  run: string;
  key: string;
  type: string;
  title: string;
  details: string;
  to: string[];
  at: string;
  responses: { who: string; response: 'Approve' | 'Reject'; comments: string }[];
  outcome?: string;
}
export interface FormResponse {
  id: number;
  values: Record<string, string>;
  by: string;
}

export interface World {
  now: string;
  lists: SpList[];
  mails: Mail[];
  posts: Post[];
  files: SpFile[];
  approvals: Approval[];
  responses: FormResponse[];
}

export interface PfState {
  flows: Flow[];
  world: World;
}

/* ------------------------------------------------------------------ the practice company */

export const ME = { name: 'Sam Silva', email: 'sam.silva@contoso.com' };
/** A leaver's account: its password was reset, and it has no access any more. */
export const OLD_ACCOUNT = 'old.account@contoso.com';
export const SITE = 'Gemba Walk';
export const FINDINGS = 'GembaFindings';
export const PARTS = 'SparePartRequests';
export const AUDITS = 'Audits5S';
export const TEAM = 'Gemba Walk';
export const CHANNELS = ['General', 'Gemba findings'];
export const FORM = '5S audit';
export const FORM_FIELDS = ['Area', 'Score', 'Comments'];
export const FOLDERS = ['Supplier docs', 'Photos'];
export const SHARED = 'gemba@contoso.com';
export const GROUP = 'Digital Team';
export const PEOPLE = ['Kasun Perera', 'Nimali Silva', 'Ruwan Jayasinghe', 'Dilini Fernando', 'Tharindu Bandara', 'Chamari Wijesinghe'];
export const GROUPS = [GROUP, 'Line supervisors'];
export const ENVIRONMENT = 'Contoso Operations';
export const SOLUTION = 'Gemba Walk automation';
export const TZ = 'Sri Lanka Standard Time';
export const ZONES: Record<string, { label: string; min: number }> = {
  UTC: { label: '(UTC) Coordinated Universal Time', min: 0 },
  'Jordan Standard Time': { label: '(UTC+03:00) Amman', min: 180 },
  'Sri Lanka Standard Time': { label: '(UTC+05:30) Sri Jayawardenepura', min: 330 },
  'India Standard Time': { label: '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi', min: 330 },
  'Bangladesh Standard Time': { label: '(UTC+06:00) Dhaka', min: 360 },
};
export const mailOf = (person: string) => `${person.toLowerCase().replace(/ /g, '.')}@contoso.com`;

let seq = 0;
export const newId = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

/** "Get items" → Get_items: how expressions refer to a step. */
export const keyOf = (name: string) => name.replace(/ /g, '_');

/** The lists of steps directly inside a step. */
export const inside = (s: Step): Step[][] => [s.yes, s.no, s.steps].filter((x): x is Step[] => !!x);

/** Every step in the list, those inside others included, in order. */
export const flat = (steps: Step[]): Step[] => steps.flatMap((s) => [s, ...inside(s).flatMap(flat)]);
export const allSteps = (d: Def): Step[] => [...(d.trigger ? [d.trigger] : []), ...flat(d.steps)];

/** Change every list of steps, from the inside out. */
export function mapLists(steps: Step[], f: (l: Step[], owner: Step | null, side: Side) => Step[], owner: Step | null = null, side: Side = 'top'): Step[] {
  const deep = steps.map((s) => ({
    ...s,
    ...(s.yes && { yes: mapLists(s.yes, f, s, 'yes') }),
    ...(s.no && { no: mapLists(s.no, f, s, 'no') }),
    ...(s.steps && { steps: mapLists(s.steps, f, s, 'steps') }),
  }));
  return f(deep, owner, side);
}
export type Side = 'top' | 'yes' | 'no' | 'steps';

/** The steps a step sits in, outermost first. */
export function parentsOf(steps: Step[], id: string, path: Step[] = []): Step[] | null {
  for (const s of steps) {
    if (s.id === id) return path;
    for (const l of inside(s)) {
      const r = parentsOf(l, id, [...path, s]);
      if (r) return r;
    }
  }
  return null;
}

/** The steps that have run before a place: earlier ones in its list, and before each step it sits in. */
export function stepsBefore(steps: Step[], id: string): Step[] {
  const walk = (list: Step[], acc: Step[]): Step[] | null => {
    const seen = [...acc];
    for (const s of list) {
      if (s.id === id) return seen;
      for (const l of inside(s)) {
        const r = walk(l, seen);
        if (r) return r;
      }
      seen.push(...flat([s]));
    }
    return null;
  };
  return walk(steps, []) ?? [];
}

const pad = (n: number) => String(n).padStart(2, '0');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "18 Dec, 07:30", in the plant's own time. */
export function localTime(iso: string) {
  const d = new Date(Date.parse(iso) + ZONES[TZ].min * 60000);
  return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}
/** "2026-12-10" → "10 Dec 2026" */
export const showDay = (s: unknown) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s ?? ''));
  return m ? `${Number(m[3])} ${MON[Number(m[2]) - 1]} ${m[1]}` : String(s ?? '');
};
export const plusMin = (iso: string, min: number) => new Date(Date.parse(iso) + min * 60000).toISOString().replace(/\.\d+Z$/, 'Z');
