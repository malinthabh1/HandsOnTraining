/** Runs flows: works out every step's inputs, acts on the practice world, and keeps the run history. */
import { evaluate, ExprError, fillIn, isEmpty, parse, toText, type Scope } from './expr';
import { EVERYONE, inputKeys, inputsOf, listOf, paramsOf } from './defs';
import {
  flat,
  FOLDERS,
  FORM_FIELDS,
  keyOf,
  ME,
  newId,
  OLD_ACCOUNT,
  plusMin,
  SHARED,
  type Approval,
  type CondRow,
  type Def,
  type Flow,
  type Item,
  type PfState,
  type Rec,
  type Run,
  type SpList,
  type Step,
  type StepRun,
  type StepStatus,
  type World,
} from './model';

class StepError extends Error {
  constructor(
    public code: string,
    msg: string,
  ) {
    super(msg);
  }
}
/** An approval that nobody has answered yet: the run stops here and carries on later. */
class Pause extends Error {}

/* ------------------------------------------------------------------ OData filters */

/** Status eq 'Open' and DueDate lt '2026-12-18' */
export function odata(list: SpList, src: string): (i: Item) => boolean {
  const toks = src.match(/'(?:[^']|'')*'|\(|\)|[^\s()']+/g) ?? [];
  let i = 0;
  const bad = (why: string): never => {
    throw new StepError('400 Bad Request', `The filter query is not valid. ${why}`);
  };
  const or = (): ((x: Item) => boolean) => {
    let l = and();
    while (toks[i]?.toLowerCase() === 'or') {
      i++;
      const [a, b] = [l, and()];
      l = (x) => a(x) || b(x);
    }
    return l;
  };
  const and = (): ((x: Item) => boolean) => {
    let l = one();
    while (toks[i]?.toLowerCase() === 'and') {
      i++;
      const [a, b] = [l, one()];
      l = (x) => a(x) && b(x);
    }
    return l;
  };
  const one = (): ((x: Item) => boolean) => {
    if (toks[i] === '(') {
      i++;
      const r = or();
      if (toks[i++] !== ')') bad('A bracket is not closed.');
      return r;
    }
    const col = toks[i++];
    const op = toks[i++];
    const raw = toks[i++];
    if (!col || !op || raw === undefined) return bad('It needs a column, an operator and a value.');
    const c = col === 'ID' ? { name: 'ID', type: 'number' as const } : list.cols.find((k) => k.name === col);
    if (!c) return bad(`Column '${col}' does not exist. It may have been deleted, or its internal name is different.`);
    if (!/^(eq|ne|gt|ge|lt|le)$/.test(op)) return bad(`'${op}' is not an operator. Use eq, ne, gt, ge, lt or le.`);
    const quoted = raw.startsWith("'");
    if (raw !== 'null' && c.type === 'number' && (quoted ? Number.isNaN(Number(raw.slice(1, -1))) : Number.isNaN(Number(raw)))) return bad(`${col} is a number column, so compare it with a number.`);
    if (raw !== 'null' && c.type !== 'number' && !quoted) return bad(`Text and date values go in single quotes: ${col} ${op} '${raw}'.`);
    const v = raw === 'null' ? null : quoted ? raw.slice(1, -1).replace(/''/g, "'") : raw;
    return (x) => {
      const cell = x[col] ?? null;
      if (v === null) return op === 'eq' ? cell === null : cell !== null;
      if (cell === null) return op === 'ne';
      let d: number;
      if (c.type === 'number') d = Number(cell) - Number(v);
      else if (c.type === 'date') {
        const [a, b] = [Date.parse(String(cell)), Date.parse(v)];
        if (Number.isNaN(b)) return bad(`'${v}' is not a date. Use the form yyyy-MM-dd.`);
        d = a - b;
      } else {
        const [a, b] = [String(cell).toLowerCase(), v.toLowerCase()];
        d = a < b ? -1 : a > b ? 1 : 0;
      }
      return op === 'eq' ? d === 0 : op === 'ne' ? d !== 0 : op === 'gt' ? d > 0 : op === 'ge' ? d >= 0 : op === 'lt' ? d < 0 : d <= 0;
    };
  };
  const f = or();
  if (i < toks.length) bad(`There's something extra near '${toks[i]}'. Join tests with and / or.`);
  return f;
}

/* ------------------------------------------------------------------ conditions */

function test(row: CondRow, s: Scope): boolean {
  let l = fillIn(row.l, s);
  let r = fillIn(row.r, s);
  const numish = (v: unknown) => typeof v === 'number' || (typeof v === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(v));
  if ((typeof l === 'number' || typeof r === 'number') && numish(l) && numish(r)) [l, r] = [Number(l), Number(r)];
  if (typeof l === 'boolean' && typeof r === 'string') r = /^true$/i.test(r) ? true : /^false$/i.test(r) ? false : r;
  if (l === null || l === undefined) l = '';
  if (r === null || r === undefined) r = '';
  switch (row.op) {
    case 'is equal to':
      return l === r;
    case 'is not equal to':
      return l !== r;
    case 'contains':
      return Array.isArray(l) ? l.includes(r) : toText(l).includes(toText(r));
    case 'does not contain':
      return !(Array.isArray(l) ? l.includes(r) : toText(l).includes(toText(r)));
    case 'starts with':
      return toText(l).startsWith(toText(r));
  }
  if (typeof l !== typeof r) throw new StepError('BadRequest', `The execution of template action failed: the condition compares values of different types ('${typeof l === 'number' ? 'Integer' : 'String'}' and '${typeof r === 'number' ? 'Integer' : 'String'}').`);
  const [a, b] = [l as number, r as number];
  return row.op === 'is greater than' ? a > b : row.op === 'is greater than or equal to' ? a >= b : row.op === 'is less than' ? a < b : a <= b;
}

/* ------------------------------------------------------------------ one run */

export interface Answer {
  response: 'Approve' | 'Reject';
  comments?: string;
}

const linkOf = (list: string, id: unknown) => `https://contoso.sharepoint.com/sites/GembaWalk/Lists/${list}/DispForm.aspx?ID=${id}`;
const withLink = (list: string, i: Item): Rec => ({ ...i, '{Link}': linkOf(list, i.ID) });

class Exec {
  steps: Record<string, StepRun> = {};
  outs = new Map<string, unknown>();
  vars = new Map<string, { type: string; v: unknown }>();
  loops: { key: string; item: unknown }[] = [];
  count = 0;
  constructor(
    public w: World,
    public flow: { id: string; name: string },
    public def: Def,
    public trig: Rec,
    public runId: string,
    public memo: Record<string, StepRun>,
    /** Answers every approval at once, for trying a flow without people */
    public auto?: Answer,
  ) {}

  scope: Scope = (() => {
    const self = this; // eslint-disable-line @typescript-eslint/no-this-alias
    return {
      get now() {
        return self.w.now;
      },
      get trigger() {
        return self.trig;
      },
      outputs: (n) => {
        const k = n.toLowerCase();
        if (!self.outs.has(k)) throw new ExprError(`The action '${n}' has no outputs: it hasn't run, or its name is different.`);
        return self.outs.get(k);
      },
      item: (n) => {
        const l = n === undefined ? self.loops[self.loops.length - 1] : self.loops.find((x) => x.key.toLowerCase() === n.toLowerCase());
        if (!l) throw new ExprError(n ? `The step isn't inside the loop '${n}'.` : 'item() only works inside a loop.');
        return l.item;
      },
      variable: (n) => {
        const v = self.vars.get(n);
        if (!v) throw new ExprError(`The variable '${n}' must be initialized before it can be used.`);
        return v.v;
      },
      get flowName() {
        return self.flow.name;
      },
      get runId() {
        return self.runId;
      },
    } satisfies Scope;
  })();

  val(s: Step, k: string) {
    return fillIn(s.p[k] ?? '', this.scope);
  }
  txt(s: Step, k: string) {
    return toText(this.val(s, k));
  }

  /** The steps in order. Gives the result that counts for the whole: that of the last step that ran. */
  runList(list: Step[], path: string): StepStatus {
    let prev: StepStatus = 'Succeeded';
    let last: StepStatus = 'Succeeded';
    list.forEach((s, i) => {
      if (i > 0 && !(s.runAfter ?? ['Succeeded']).includes(prev)) {
        this.skip(s, prev);
        prev = 'Skipped';
        return;
      }
      prev = this.runStep(s, `${path}/${s.id}`);
      last = prev;
    });
    return last;
  }

  skip(s: Step, prev?: StepStatus) {
    for (const x of flat([s])) this.outs.set(keyOf(x.name).toLowerCase(), null);
    for (const x of flat([s])) this.steps[x.id] = { status: 'Skipped', ...(x === s && prev && { error: { code: 'ActionSkipped', message: `The step before it ${prev === 'Failed' ? 'failed' : prev === 'Skipped' ? 'was skipped' : 'succeeded'}, and this one isn't set to run after that.` } }) };
  }

  runStep(s: Step, at: string): StepStatus {
    this.count++;
    const kept = this.memo[at];
    let r: StepRun;
    if (kept && !['condition', 'foreach', 'scope'].includes(s.type)) {
      r = kept;
      this.replay(s, kept);
    } else {
      this.steps[s.id] = { status: 'Running' };
      try {
        r = this.act(s, at);
      } catch (e) {
        if (e instanceof Pause) throw e;
        if (e instanceof StepError) r = { status: 'Failed', input: this.inputs(s), error: { code: e.code, message: e.message } };
        else if (e instanceof ExprError) r = { status: 'Failed', error: { code: 'InvalidTemplate', message: `Unable to process template language expressions in action '${keyOf(s.name)}' inputs: '${e.message}'` } };
        else throw e;
      }
      if (!s.yes && !s.steps) this.memo[at] = r;
    }
    this.steps[s.id] = r;
    if (r.output !== undefined) this.outs.set(keyOf(s.name).toLowerCase(), r.output);
    return r.status;
  }

  /** On carrying on after an approval, variables take the values they had. */
  replay(s: Step, r: StepRun) {
    if (r.status !== 'Succeeded') return;
    if (['initVar', 'setVar', 'incVar', 'appendVar'].includes(s.type)) {
      const o = (r.output as Rec).body as { name: string; type: string; value: unknown };
      this.vars.set(o.name, { type: o.type, v: o.value });
    }
  }

  /** What went in, as the run's card shows it. */
  inputs(s: Step): Rec {
    const out: Rec = {};
    for (const p of paramsOf(s, this.w)) {
      if (s.p[p.k] === undefined || s.p[p.k] === '') continue;
      try {
        out[p.label] = this.val(s, p.k);
      } catch {
        out[p.label] = s.p[p.k];
      }
    }
    return out;
  }

  list(s: Step): SpList {
    const l = listOf(this.w, s.p.list);
    if (!l) throw new StepError('404 Not Found', `List '${s.p.list}' was not found on the site. Check the site and the list name.`);
    return l;
  }

  access(s: Step) {
    if (s.conn === OLD_ACCOUNT)
      throw new StepError('403 Forbidden', `Access denied. The connection's account, ${OLD_ACCOUNT}, does not have permission to do this. Check the connection, or ask for access.`);
  }

  cells(s: Step, l: SpList): Item {
    const out: Item = {};
    for (const c of l.cols) {
      const src = s.p[`col:${c.name}`];
      if (src === undefined || src === '') continue;
      const v = this.val(s, `col:${c.name}`);
      if (isEmpty(v)) out[c.name] = null;
      else if (c.type === 'number') {
        if (Number.isNaN(Number(v))) throw new StepError('400 Bad Request', `The value '${toText(v)}' can't go in ${c.name}: it's a number column.`);
        out[c.name] = Number(v);
      } else if (c.type === 'date') {
        const t = toText(v);
        if (!/^\d{4}-\d\d-\d\d/.test(t) || Number.isNaN(Date.parse(t))) throw new StepError('400 Bad Request', `The value '${t}' can't go in ${c.name}: use a date in the form yyyy-MM-dd.`);
        out[c.name] = t.slice(0, 10);
      } else out[c.name] = toText(v);
    }
    return out;
  }

  setList(name: string, f: (l: SpList) => SpList) {
    this.w = { ...this.w, lists: this.w.lists.map((l) => (l.name === name ? f(l) : l)) };
  }

  setVarTo(s: Step, name: string, type: string, v: unknown): StepRun {
    this.vars.set(name, { type, v });
    return { status: 'Succeeded', input: this.inputs(s), output: { body: { name, type, value: v } } };
  }

  act(s: Step, at: string): StepRun {
    const done = (output: unknown): StepRun => ({ status: 'Succeeded', input: this.inputs(s), output });
    switch (s.type) {
      case 'sendMail':
      case 'sendShared': {
        const [to, subject, body] = [this.txt(s, 'to').trim(), this.txt(s, 'subject'), this.txt(s, 'body')];
        let from = s.conn && s.conn !== OLD_ACCOUNT ? s.conn : ME.email;
        this.access(s);
        if (s.type === 'sendShared') {
          from = this.txt(s, 'mailbox').trim().toLowerCase();
          if (from !== SHARED) throw new StepError('404 Not Found', `The shared mailbox '${from}' was not found. The team's mailbox is ${SHARED}.`);
        }
        if (!to) throw new StepError('400 Bad Request', "The 'To' field is empty: the email has nobody to go to.");
        const wrong = to.split(';').map((x) => x.trim()).filter(Boolean).find((x) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x));
        if (wrong) throw new StepError('400 Bad Request', `'${wrong}' is not a valid email address.`);
        this.w = { ...this.w, mails: [...this.w.mails, { id: newId('m'), from, to, subject, body, at: this.w.now }] };
        return done({ statusCode: 200 });
      }
      case 'teamsPost':
        this.access(s);
        this.w = { ...this.w, posts: [...this.w.posts, { id: newId('t'), team: s.p.team, channel: s.p.channel, text: this.txt(s, 'message'), at: this.w.now, by: s.p.as === 'User' ? ME.name : 'Workflows' }] };
        return done({ statusCode: 200 });
      case 'createItem': {
        const l = this.list(s);
        const cells = this.cells(s, l);
        this.access(s);
        const item: Item = { ID: Math.max(0, ...l.items.map((i) => Number(i.ID))) + 1 };
        for (const c of l.cols) item[c.name] = cells[c.name] ?? null;
        this.setList(l.name, (x) => ({ ...x, items: [...x.items, item] }));
        return done({ statusCode: 201, body: withLink(l.name, item) });
      }
      case 'updateItem': {
        const l = this.list(s);
        const id = this.val(s, 'id');
        const cells = this.cells(s, l);
        this.access(s);
        const old = l.items.find((i) => String(i.ID) === String(id));
        if (!old) throw new StepError('404 Not Found', `Item not found: there's no item with the ID '${toText(id)}' in ${l.name}.`);
        const item = { ...old, ...cells };
        this.setList(l.name, (x) => ({ ...x, items: x.items.map((i) => (i === old ? item : i)) }));
        return done({ statusCode: 200, body: withLink(l.name, item) });
      }
      case 'getItems': {
        const l = this.list(s);
        const filter = this.txt(s, 'filter').trim();
        const order = this.txt(s, 'order').trim();
        const top = Number(this.txt(s, 'top')) || 100;
        this.access(s);
        let rows = filter ? l.items.filter(odata(l, filter)) : l.items;
        if (order) {
          const [col, dir] = order.split(/\s+/);
          if (col !== 'ID' && !l.cols.some((c) => c.name === col)) throw new StepError('400 Bad Request', `Column '${col}' does not exist.`);
          const sign = dir?.toLowerCase() === 'desc' ? -1 : 1;
          rows = [...rows].sort((a, b) => sign * ((a[col] ?? '') < (b[col] ?? '') ? -1 : (a[col] ?? '') > (b[col] ?? '') ? 1 : 0));
        }
        return done({ statusCode: 200, body: { value: rows.slice(0, top).map((i) => withLink(l.name, i)) } });
      }
      case 'createFile': {
        const folder = this.txt(s, 'folder').trim().replace(/^\/+|\/+$/g, '').replace(/^(Shared )?Documents\//i, '');
        const name = this.txt(s, 'name').trim();
        const content = this.val(s, 'content');
        this.access(s);
        const hit = FOLDERS.find((f) => f.toLowerCase() === folder.toLowerCase());
        if (!hit) throw new StepError('404 Not Found', `The folder '/${folder}' was not found in the library. Check the path.`);
        if (!name) throw new StepError('400 Bad Request', 'The file name is empty.');
        this.w = { ...this.w, files: [...this.w.files.filter((f) => !(f.folder === hit && f.name === name)), { folder: hit, name, at: this.w.now, ...(isEmpty(content) && { empty: true }) }] };
        return done({ statusCode: 200, body: { Name: name, Path: `/${hit}/${name}` } });
      }
      case 'formDetails': {
        const id = this.txt(s, 'rid');
        this.access(s);
        const r = this.w.responses.find((x) => String(x.id) === id);
        if (!r) throw new StepError('404 Not Found', `There's no response with the ID '${id}'. Use Response Id from the trigger.`);
        return done({ statusCode: 200, body: { ...Object.fromEntries(FORM_FIELDS.map((f) => [f, r.values[f] || null])), responder: r.by, submitDate: this.w.now } });
      }
      case 'approval': {
        const to = this.txt(s, 'to').split(';').map((x) => x.trim()).filter(Boolean);
        const [title, details, type] = [this.txt(s, 'title'), this.txt(s, 'details'), s.p.type];
        const wrong = to.find((x) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x));
        if (!to.length || wrong !== undefined) throw new StepError('400 Bad Request', `Assigned to needs a valid email address${wrong ? `: '${wrong}' isn't one` : ''}.`);
        let ap = this.w.approvals.find((a) => a.run === this.runId && a.key === at);
        if (!ap) {
          ap = { id: newId('a'), flow: this.flow.name, run: this.runId, key: at, type, title, details, to, at: this.w.now, responses: [] };
          if (this.auto) ap = { ...ap, responses: to.slice(0, type === EVERYONE ? undefined : 1).map((who) => ({ who, response: this.auto!.response, comments: this.auto!.comments ?? '' })), outcome: this.auto.response };
          this.w = { ...this.w, approvals: [...this.w.approvals, ap] };
        }
        if (!ap.outcome) throw new Pause();
        return done({
          statusCode: 200,
          body: {
            outcome: ap.outcome,
            responseSummary: ap.responses.map((r) => `Approver: ${r.who}\nResponse: ${r.response}\nComments: ${r.comments}`).join('\n\n'),
            responses: ap.responses.map((r) => ({ responder: { displayName: r.who, email: r.who }, approverResponse: r.response, comments: r.comments })),
          },
        });
      }
      case 'respond':
        return done({ statusCode: 200, body: { [s.p.oname.toLowerCase()]: this.val(s, 'oval') } });
      case 'compose':
        return done(this.val(s, 'inputs'));
      case 'initVar': {
        const type = s.p.vtype;
        const raw = this.val(s, 'value');
        let v: unknown = raw;
        if (type === 'Integer') {
          if (isEmpty(raw)) v = 0;
          else if (Number.isNaN(Number(raw))) throw new StepError('BadRequest', `The variable '${s.p.name}' is an Integer, so it can't start as '${toText(raw)}'.`);
          else v = Number(raw);
        } else if (type === 'Boolean') v = /^true$/i.test(toText(raw));
        else v = toText(raw);
        return this.setVarTo(s, s.p.name, type, v);
      }
      case 'setVar':
      case 'appendVar':
      case 'incVar': {
        const cur = this.vars.get(s.p.name);
        if (!cur) throw new StepError('BadRequest', `The variable '${s.p.name}' must be initialized before it can be used.`);
        if (s.type === 'incVar') {
          const by = Number(this.val(s, 'by'));
          if (cur.type !== 'Integer' || Number.isNaN(by)) throw new StepError('BadRequest', `Increment variable needs an Integer variable and a number. '${s.p.name}' is of type '${cur.type}'.`);
          return this.setVarTo(s, s.p.name, cur.type, Number(cur.v) + by);
        }
        const v = this.val(s, 'value');
        if (s.type === 'appendVar') {
          if (cur.type !== 'String') throw new StepError('BadRequest', `Append to string variable needs a String variable. '${s.p.name}' is of type '${cur.type}'.`);
          return this.setVarTo(s, s.p.name, cur.type, `${cur.v}${toText(v)}`);
        }
        if (cur.type === 'Integer' && Number.isNaN(Number(v))) throw new StepError('BadRequest', `The variable '${s.p.name}' is an Integer, so it can't be '${toText(v)}'.`);
        return this.setVarTo(s, s.p.name, cur.type, cur.type === 'Integer' ? Number(v) : toText(v));
      }
      case 'condition': {
        const rows = (s.rows ?? []).map((r) => test(r, this.scope));
        const result = s.join === 'or' ? rows.some(Boolean) : rows.every(Boolean);
        this.steps[s.id] = { status: 'Running', result };
        (result ? s.no! : s.yes!).forEach((x) => this.skip(x));
        const status = this.runList(result ? s.yes! : s.no!, `${at}:${result ? 'y' : 'n'}`);
        return { status, result, input: { 'Expression result': result }, ...(status === 'Failed' && { error: INNER }) };
      }
      case 'scope': {
        const status = this.runList(s.steps!, at);
        return { status, ...(status === 'Failed' && { error: INNER }) };
      }
      case 'foreach': {
        const items = this.val(s, 'from');
        if (!Array.isArray(items))
          throw new StepError('InvalidTemplate', `The execution of template action '${keyOf(s.name)}' failed: the result of the evaluation of 'foreach' expression is of type '${isEmpty(items) ? 'Null' : typeof items === 'string' ? 'String' : 'Object'}'. The result must be a valid array.`);
        const outer = this.steps;
        const rounds: Record<string, StepRun>[] = [];
        let status: StepStatus = 'Succeeded';
        for (let i = 0; i < items.length; i++) {
          this.steps = {};
          rounds.push(this.steps);
          this.loops.push({ key: keyOf(s.name), item: items[i] });
          try {
            if (this.runList(s.steps!, `${at}#${i}`) === 'Failed') status = 'Failed';
          } catch (e) {
            outer[s.id] = { status: 'Running', rounds };
            this.steps = outer;
            this.loops.pop();
            throw e;
          }
          this.loops.pop();
        }
        this.steps = outer;
        return { status, rounds, input: { [`${items.length} item${items.length === 1 ? '' : 's'}`]: '' }, ...(status === 'Failed' && { error: INNER }) };
      }
      case 'sql':
      case 'http':
        throw new StepError('403 Forbidden', 'This is a premium connector: it needs a Power Automate Premium licence, which this practice account doesn’t have.');
      default:
        return done({});
    }
  }
}
const INNER = { code: 'ActionFailed', message: 'An action failed. No dependent actions succeeded.' };

function execute(w: World, flow: Flow, def: Def, trig: Rec, old: Run | null, auto?: Answer): { run: Run; world: World } {
  const id = old?.id ?? newId('r');
  const memo = { ...(old?.memo ?? {}) };
  const x = new Exec(w, flow, def, trig, id, memo, auto);
  let status: Run['status'];
  try {
    status = x.runList(def.steps, '') === 'Failed' ? 'Failed' : 'Succeeded';
  } catch (e) {
    if (!(e instanceof Pause)) throw e;
    status = 'Running';
  }
  if (def.trigger) x.steps[def.trigger.id] = { status: 'Succeeded', output: trig };
  return { run: { id, at: old?.at ?? w.now, status, secs: 1 + Math.round(x.count * 0.6), trig, def, steps: x.steps, ...(status === 'Running' && { memo }) }, world: x.w };
}

/** Try a flow without changing anything: what would it send, post and save? */
export function probe(s: PfState, flow: Flow, trig: Rec, opts: { def?: Def; auto?: Answer; world?: World } = {}) {
  const w = opts.world ?? s.world;
  const { run, world } = execute({ ...w, mails: [], posts: [], files: [], approvals: [] }, flow, opts.def ?? flow.saved ?? flow.def, trig, null, opts.auto ?? { response: 'Approve', comments: 'OK' });
  return { run, world, mails: world.mails, posts: world.posts, files: world.files, approvals: world.approvals };
}

/* ------------------------------------------------------------------ what starts a flow */

export type Event =
  | { type: 'item'; list: string; item: Item; created: boolean }
  | { type: 'mail'; from: string; subject: string; body: string; attachments: string[] }
  | { type: 'form'; id: number };

/** The trigger's outputs for an event, or null when this trigger isn't waiting for it. */
export function triggerData(t: Step | null, ev: Event, now: string): Rec | null {
  if (!t) return null;
  if (ev.type === 'item') {
    if ((t.type !== 'spCreated' || !ev.created) && t.type !== 'spModified') return null;
    return t.p.list === ev.list ? { body: withLink(ev.list, ev.item) } : null;
  }
  if (ev.type === 'form') return t.type === 'form' && t.p.form ? { body: { resourceData: { responseId: ev.id } } } : null;
  if (t.type !== 'mail') return null;
  const has = (hay: string, filter: string | undefined) => !filter?.trim() || filter.split(';').some((f) => f.trim() && hay.toLowerCase().includes(f.trim().toLowerCase()));
  if (!has(ev.from, t.p.from) || !has(ev.subject, t.p.subject)) return null;
  if (t.p.has === 'Yes' && !ev.attachments.length) return null;
  return {
    body: {
      from: ev.from,
      subject: ev.subject,
      body: ev.body,
      receivedDateTime: now,
      hasAttachments: ev.attachments.length > 0,
      attachments: ev.attachments.map((name) => ({ name, contentType: 'application/pdf', contentBytes: t.p.include === 'Yes' ? 'JVBERi0xLjcK…' : null })),
    },
  };
}

/** Settings › Trigger conditions: does this event count? */
export function passes(t: Step, trig: Rec, w: World): boolean {
  const src = t.when?.trim();
  if (!src) return true;
  try {
    const x = new Exec(w, { id: '', name: '' }, { trigger: t, steps: [] }, trig, '', {});
    return evaluate(parse(src.replace(/^@/, '')), x.scope) === true;
  } catch {
    return false;
  }
}

const KEEP = 12;
const put = (s: PfState, flowId: string, run: Run, world: World): PfState => ({
  world,
  flows: s.flows.map((f) => (f.id !== flowId ? f : { ...f, runs: f.runs.some((r) => r.id === run.id) ? f.runs.map((r) => (r.id === run.id ? run : r)) : [run, ...f.runs].slice(0, KEEP) })),
});
const tick = (w: World): World => ({ ...w, now: plusMin(w.now, 1) });

/** Run a saved flow with this trigger data. */
export function start(s: PfState, flowId: string, trig: Rec): { state: PfState; run: Run | null } {
  const f = s.flows.find((x) => x.id === flowId);
  if (!f?.saved) return { state: s, run: null };
  const { run, world } = execute(tick(s.world), f, f.saved, trig, null);
  return { state: put(s, flowId, run, world), run };
}

/** Something happened: every flow that waits for it runs. Gives the flows that ran. */
export function fire(s: PfState, ev: Event): { state: PfState; ran: { flow: string; run: Run }[] } {
  const ran: { flow: string; run: Run }[] = [];
  let state = { ...s, world: tick(s.world) };
  for (const f of s.flows) {
    if (!f.on || !f.saved?.trigger) continue;
    const trig = triggerData(f.saved.trigger, ev, state.world.now);
    if (!trig || !passes(f.saved.trigger, trig, state.world)) continue;
    const r = start(state, f.id, trig);
    state = r.state;
    if (r.run) ran.push({ flow: f.id, run: r.run });
  }
  return { state, ran };
}

export const manualData = (t: Step | null, values: string[]): Rec => {
  const list = inputsOf(t);
  const keys = inputKeys(list);
  return {
    headers: { 'x-ms-user-name': ME.name, 'x-ms-user-email': ME.email },
    body: Object.fromEntries(list.map((i, n) => [keys[n], i.type === 'Number' ? (values[n]?.trim() ? Number(values[n]) : null) : (values[n] ?? '')])),
  };
};

/** Someone answers an approval; when that settles it, the waiting run carries on. */
export function answer(s: PfState, approvalId: string, who: string, a: Answer): { state: PfState; run: Run | null } {
  const ap = s.world.approvals.find((x) => x.id === approvalId);
  if (!ap || ap.outcome || ap.responses.some((r) => r.who === who)) return { state: s, run: null };
  const responses = [...ap.responses, { who, response: a.response, comments: a.comments ?? '' }];
  const outcome = ap.type !== EVERYONE || a.response === 'Reject' ? a.response : responses.length === ap.to.length ? 'Approve' : undefined;
  const next: Approval = { ...ap, responses, outcome };
  const world = tick({ ...s.world, approvals: s.world.approvals.map((x) => (x.id === ap.id ? next : x)) });
  const f = s.flows.find((x) => x.runs.some((r) => r.id === ap.run));
  const old = f?.runs.find((r) => r.id === ap.run);
  if (!outcome || !f || !old) return { state: { ...s, world }, run: null };
  const r = execute(world, f, old.def, old.trig, old);
  return { state: put(s, f.id, r.run, r.world), run: r.run };
}

/** The first step that failed in a run, deepest first (the card marked red with its own message). */
export function failedStep(run: Run): { step: Step; result: StepRun } | null {
  const look = (steps: Record<string, StepRun>): { step: Step; result: StepRun } | null => {
    for (const s of flat(run.def.steps)) {
      const r = steps[s.id];
      if (r?.status !== 'Failed') continue;
      for (const round of r.rounds ?? []) {
        const x = look(round);
        if (x) return x;
      }
      if (r.error && r.error !== INNER && r.error.code !== 'ActionFailed') return { step: s, result: r };
    }
    return null;
  };
  return look(run.steps);
}
