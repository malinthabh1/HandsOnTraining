/** The flow designer: the canvas of cards, the configuration pane, the flow checker and a run's results. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import {
  AddRegular,
  AppsRegular,
  ArrowRepeatAllRegular,
  BoxRegular,
  BranchRegular,
  BracesVariableRegular,
  CheckmarkCircleFilled,
  CheckmarkCircleRegular,
  ClipboardPasteRegular,
  ClockRegular,
  CodeRegular,
  DatabaseRegular,
  DismissCircleFilled,
  DismissRegular,
  DocumentRegular,
  FormRegular,
  GlobeRegular,
  MailRegular,
  MoreHorizontalRegular,
  NoteRegular,
  PeopleTeamRegular,
  PhoneRegular,
  SubtractCircleRegular,
  ZoomInRegular,
  ZoomOutRegular,
} from '@fluentui/react-icons';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';
import { ACTIONS, copyStep, dynamicFor, freeName, INFO, inputsOf, isTrigger, makeStep, nested, OPS, paramsOf, renameStep, summary, tokenLabel, TRIGGERS, usesConn, WEEKDAYS, type Dyn, type Input, type Issue, type Param } from './defs';
import { allSteps, flat, keyOf, mapLists, ME, OLD_ACCOUNT, parentsOf, type Def, type Run, type Side, type Step, type StepRun, type StepStatus, type StepType, type World } from './model';
import TokenField, { type Picked } from './TokenField';

export function StepIcon({ type }: { type: StepType }) {
  const i = INFO[type];
  const c = i.connector;
  return (
    <span className="fl-ico" style={{ background: i.color }} aria-hidden>
      {type === 'foreach' ? (
        <ArrowRepeatAllRegular />
      ) : type === 'scope' ? (
        <BoxRegular />
      ) : type === 'condition' ? (
        <BranchRegular />
      ) : c === 'SharePoint' ? (
        <DocumentRegular />
      ) : c === 'Office 365 Outlook' ? (
        <MailRegular />
      ) : c === 'Microsoft Teams' ? (
        <PeopleTeamRegular />
      ) : c === 'Microsoft Forms' ? (
        <FormRegular />
      ) : c === 'Schedule' ? (
        <ClockRegular />
      ) : c === 'Approvals' ? (
        <CheckmarkCircleRegular />
      ) : c === 'Power Apps' ? (
        <AppsRegular />
      ) : c === 'Flow button for mobile' ? (
        <PhoneRegular />
      ) : c === 'SQL Server' ? (
        <DatabaseRegular />
      ) : c === 'HTTP' ? (
        <GlobeRegular />
      ) : c === 'Data Operation' ? (
        <CodeRegular />
      ) : (
        <BracesVariableRegular />
      )}
    </span>
  );
}

/** Where a new step goes: a list of steps, and the place in it. */
interface Spot {
  owner: string | null;
  side: Side;
  at: number;
}
export type PaneView = { k: 'step'; id: string } | { k: 'add'; spot: Spot } | { k: 'trigger' } | { k: 'checker' } | { k: 'test' } | null;

const insertAt = (def: Def, spot: Spot, step: Step): Def => ({
  ...def,
  steps: mapLists(def.steps, (l, o, side) => ((o?.id ?? null) === spot.owner && side === spot.side ? [...l.slice(0, spot.at), step, ...l.slice(spot.at)] : l)),
});
const without = (def: Def, id: string): Def => ({ trigger: def.trigger?.id === id ? null : def.trigger, steps: mapLists(def.steps, (l) => l.filter((s) => s.id !== id)) });
const change = (def: Def, id: string, f: (s: Step) => Step): Def =>
  def.trigger?.id === id ? { ...def, trigger: f(def.trigger) } : { ...def, steps: mapLists(def.steps, (l) => (l.some((s) => s.id === id) ? l.map((s) => (s.id === id ? f(s) : s)) : l)) };

const ST: Record<StepStatus, React.ReactNode> = {
  Succeeded: <CheckmarkCircleFilled className="ok" />,
  Failed: <DismissCircleFilled className="bad" />,
  Skipped: <SubtractCircleRegular className="skip" />,
  TimedOut: <DismissCircleFilled className="bad" />,
  Running: <ClockRegular className="wait" />,
};

interface Props {
  def: Def;
  world: World;
  issues: Issue[];
  /** A finished run to look at, instead of editing */
  run?: Run;
  pane: PaneView;
  setPane: (p: PaneView) => void;
  onDef: (d: Def) => void;
  cmd: (name: string, detail?: string) => void;
  say: (m: string) => void;
  clip: Step | null;
  setClip: (s: Step) => void;
  /** The Test pane, drawn by the page around this */
  testPane?: React.ReactNode;
}

export default function Designer({ def, world, issues, run, pane, setPane, onDef, cmd, say, clip, setClip, testPane }: Props) {
  const lang = useLang();
  const [plus, setPlus] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rounds, setRounds] = useState<Record<string, number>>({});
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const drag = useRef<string | null>(null);
  const selId = pane?.k === 'step' ? pane.id : null;
  const bad = useMemo(() => new Set(issues.map((i) => i.id)), [issues]);

  /** A step's result; inside a loop, in the round being looked at. */
  const resultOf = (id: string): StepRun | undefined => {
    if (!run) return undefined;
    let at: Record<string, StepRun> = run.steps;
    for (const p of parentsOf(def.steps, id) ?? []) if (p.type === 'foreach') at = at[p.id]?.rounds?.[rounds[p.id] ?? 0] ?? {};
    return at[id];
  };

  const select = (s: Step) => {
    setPlus(null);
    setPane({ k: 'step', id: s.id });
    cmd(run ? 'runSelect' : 'select', s.name);
  };
  const add = (type: StepType) => {
    if (pane?.k === 'trigger') {
      const s = makeStep(type, freeName(def, INFO[type].name));
      onDef({ ...def, trigger: s });
      return setPane({ k: 'step', id: s.id });
    }
    if (pane?.k !== 'add') return;
    if (type === 'initVar' && pane.spot.owner) return say('Initialize variable only works at the top level of a flow. Add it above the condition or loop.');
    const s = makeStep(type, freeName(def, INFO[type].name), {}, usesConn(type) ? { conn: ME.email } : {});
    onDef(insertAt(def, pane.spot, s));
    cmd('add', type);
    setPane({ k: 'step', id: s.id });
  };
  const paste = (spot: Spot) => {
    if (!clip) return;
    const s = copyStep(clip, def);
    onDef(insertAt(def, spot, s));
    setPlus(null);
    setPane({ k: 'step', id: s.id });
  };
  /** Move a card to another place (drag and drop, or Cut and Paste). */
  const move = (id: string, spot: Spot) => {
    const s = flat(def.steps).find((x) => x.id === id);
    if (!s || (spot.owner && flat([s]).some((x) => x.id === spot.owner))) return;
    if (s.type === 'initVar' && spot.owner) return say('Initialize variable only works at the top level of a flow. Add it above the condition or loop.');
    let at = spot.at;
    let from = -1;
    mapLists(def.steps, (l, o, side) => {
      if ((o?.id ?? null) === spot.owner && side === spot.side) {
        const i = l.findIndex((x) => x.id === id);
        from = i;
        if (i >= 0 && i < at) at--;
      }
      return l;
    });
    if (from === at) return;
    onDef(insertAt(without(def, id), { ...spot, at }, s));
    cmd('move', s.name);
  };

  // A card that's just been added or opened from the flow checker can be off screen.
  useEffect(() => {
    if (selId) document.querySelector('.fl-card.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selId]);

  /* ---------------------------------------------------------------- canvas */

  const plusAt = (spot: Spot, after: string) => {
    const key = `${spot.owner ?? ''}:${spot.side}:${spot.at}`;
    if (run) return <div className="fl-line" />;
    const active = pane?.k === 'add' && `${pane.spot.owner ?? ''}:${pane.spot.side}:${pane.spot.at}` === key;
    return (
      <div
        className="fl-plus-wrap"
        onDragEnter={(e) => drag.current && e.preventDefault()}
        onDragOver={(e) => drag.current && (e.preventDefault(), e.currentTarget.classList.add('over'))}
        onDragLeave={(e) => e.currentTarget.classList.remove('over')}
        onDrop={(e) => {
          e.preventDefault();
          e.currentTarget.classList.remove('over');
          if (drag.current) move(drag.current, spot);
          drag.current = null;
        }}
      >
        <button
          type="button"
          className={`fl-plus ${active ? 'on' : ''}`}
          title="Insert a new step"
          aria-label={`Insert a new step ${spot.owner && !spot.at ? 'at the start of' : 'after'} ${after}`}
          onClick={() => {
            if (clip) return setPlus(plus === key ? null : key);
            setPane({ k: 'add', spot });
          }}
        >
          <AddRegular />
        </button>
        {plus === key && (
          <div className="fl-menu" role="menu">
            <button type="button" role="menuitem" onClick={() => (setPlus(null), setPane({ k: 'add', spot }))}>
              <AddRegular /> Add an action
            </button>
            <button type="button" role="menuitem" onClick={() => paste(spot)}>
              <ClipboardPasteRegular /> Paste ‘{clip?.name}’
            </button>
          </div>
        )}
      </div>
    );
  };

  const card = (s: Step, dragOk: boolean) => {
    const r = resultOf(s.id);
    const sub = summary(s);
    return (
      <button
        type="button"
        className={`fl-card ${selId === s.id ? 'on' : ''} ${bad.has(s.id) && !run ? 'err' : ''} ${r ? `r-${r.status}` : ''}`}
        style={{ borderLeftColor: INFO[s.type].color }}
        draggable={dragOk && !run}
        onDragStart={() => (drag.current = s.id)}
        onDragEnd={() => (drag.current = null)}
        onClick={() => select(s)}
        aria-pressed={selId === s.id}
        title={s.note}
      >
        <StepIcon type={s.type} />
        <span className="fl-card-txt">
          <b>{s.name}</b>
          {sub && <small>{sub}</small>}
          {!run && bad.has(s.id) && <em>Invalid parameters</em>}
        </span>
        {s.note && <NoteRegular className="fl-noted" aria-label={`Note: ${s.note}`} />}
        {(s.runAfter ?? ['Succeeded']).join() !== 'Succeeded' && <span className="fl-after" title={`Runs after: ${(s.runAfter ?? []).join(', ')}`}>!</span>}
        {r && (
          <span className="fl-st" title={r.status}>
            {ST[r.status]}
            <span className="fl-sr">{r.status}</span>
          </span>
        )}
      </button>
    );
  };

  const column = (list: Step[], owner: string | null, side: Side, firstAfter: string) => (
    <div className="fl-col">
      {plusAt({ owner, side, at: 0 }, firstAfter)}
      {list.map((s, i) => (
        <div key={s.id} className="fl-col">
          {step(s)}
          {(i < list.length - 1 || !run) && plusAt({ owner, side, at: i + 1 }, s.name)}
        </div>
      ))}
    </div>
  );

  const step = (s: Step): React.ReactNode => {
    if (!nested(s)) return card(s, true);
    const r = resultOf(s.id);
    const shut = closed[s.id];
    const toggle = (
      <button type="button" className="fl-fold" aria-expanded={!shut} aria-label={`${shut ? 'Expand' : 'Collapse'} ${s.name}`} onClick={() => setClosed({ ...closed, [s.id]: !shut })}>
        {shut ? '▸' : '▾'}
      </button>
    );
    if (s.type === 'condition')
      return (
        <div className="fl-group">
          <div className="fl-group-head">
            {card(s, true)}
            {toggle}
          </div>
          {!shut && (
            <div className="fl-branches">
              {(['yes', 'no'] as const).map((k) => (
                <div key={k} className={`fl-branch ${k} ${r?.result === undefined ? '' : r.result === (k === 'yes') ? 'took' : 'not'}`}>
                  <h5>{k === 'yes' ? 'True' : 'False'}</h5>
                  {column(s[k]!, s.id, k, `${s.name}, ${k === 'yes' ? 'True' : 'False'}`)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    const n = r?.rounds?.length ?? 0;
    const cur = rounds[s.id] ?? 0;
    return (
      <div className="fl-group box" style={{ borderColor: INFO[s.type].color }}>
        <div className="fl-group-head">
          {card(s, true)}
          {toggle}
        </div>
        {run && s.type === 'foreach' && n > 0 && (
          <div className="fl-rounds">
            <button type="button" aria-label="Previous item" disabled={cur === 0} onClick={() => setRounds({ ...rounds, [s.id]: cur - 1 })}>
              ‹
            </button>
            {cur + 1} of {n}
            <button type="button" aria-label="Next item" disabled={cur >= n - 1} onClick={() => setRounds({ ...rounds, [s.id]: cur + 1 })}>
              ›
            </button>
          </div>
        )}
        {run && s.type === 'foreach' && n === 0 && r && <p className="fl-muted">No items, so nothing ran.</p>}
        {!shut && column(s.steps!, s.id, 'steps', s.name)}
      </div>
    );
  };

  /* ---------------------------------------------------------------- the pane on the left */

  const cur = selId ? allSteps(def).find((s) => s.id === selId) : undefined;
  let left: React.ReactNode = null;
  if (pane?.k === 'add' || pane?.k === 'trigger') left = <AddPane trigger={pane.k === 'trigger'} onPick={add} onClose={() => setPane(null)} />;
  else if (pane?.k === 'test' && !run) left = testPane;
  else if (pane?.k === 'checker' && !run)
    left = (
      <>
        <PaneHead title="Flow checker" onClose={() => setPane(null)} />
        {issues.length ? (
          <ul className="fl-issues">
            {issues.map((i, n) => (
              <li key={n}>
                <button type="button" onClick={() => i.id && setPane({ k: 'step', id: i.id })}>
                  <DismissCircleFilled className="bad" />
                  <span>
                    <b>{i.step}</b> {msgIn(lang, i.msg)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="fl-clean">
            <CheckmarkCircleFilled className="ok" /> No errors found. Save the flow, then test it.
          </p>
        )}
      </>
    );
  else if (cur && run) left = <ResultPane key={cur.id} step={cur} result={resultOf(cur.id)} onClose={() => setPane(null)} />;
  else if (cur)
    left = (
      <StepPane
        key={cur.id}
        step={cur}
        def={def}
        world={world}
        issues={issues.filter((i) => i.id === cur.id)}
        onChange={(f) => onDef(change(def, cur.id, f))}
        onDef={onDef}
        onClose={() => setPane(null)}
        say={say}
        cmd={cmd}
        onCopy={(cut) => {
          setClip(cur);
          cmd(cut ? 'cut' : 'copy', cur.name);
          if (cut) {
            onDef(without(def, cur.id));
            setPane(null);
          }
          say(cut ? 'Cut. Click a + on the canvas, then Paste.' : 'Copied. Click a + on the canvas, then Paste.');
        }}
        onDelete={() => {
          onDef(without(def, cur.id));
          setPane(null);
          cmd('delete', cur.name);
        }}
      />
    );

  return (
    <div className="fl-des">
      {left && (
        <aside className="fl-pane" aria-label="Configuration pane">
          {left}
        </aside>
      )}
      <div className="fl-canvas" onClick={(e) => e.target === e.currentTarget && (setPlus(null), setPane(null))}>
        <div className="fl-flow" style={{ zoom }}>
          {def.trigger ? (
            card(def.trigger, false)
          ) : (
            <button type="button" className="fl-card fl-empty" onClick={() => setPane({ k: 'trigger' })}>
              <AddRegular /> Add a trigger
            </button>
          )}
          {column(def.steps, null, 'top', def.trigger?.name ?? 'the trigger')}
        </div>
        <div className="fl-zoom">
          <button type="button" title="Zoom out" aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom(Math.round((zoom - 0.1) * 10) / 10)}>
            <ZoomOutRegular />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button type="button" title="Zoom in" aria-label="Zoom in" disabled={zoom >= 1.3} onClick={() => setZoom(Math.round((zoom + 0.1) * 10) / 10)}>
            <ZoomInRegular />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ panes */

export function PaneHead({ title, icon, onClose, children }: { title: React.ReactNode; icon?: React.ReactNode; onClose: () => void; children?: React.ReactNode }) {
  return (
    <header className="fl-pane-head">
      {icon}
      <h4>{title}</h4>
      {children}
      <button type="button" className="fl-x" title="Close" aria-label="Close the pane" onClick={onClose}>
        <DismissRegular />
      </button>
    </header>
  );
}

function AddPane({ trigger, onPick, onClose }: { trigger: boolean; onPick: (t: StepType) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const list = (trigger ? (TRIGGERS as StepType[]) : (ACTIONS as StepType[])).filter((t) => `${INFO[t].name} ${INFO[t].connector}`.toLowerCase().includes(q.trim().toLowerCase()));
  const groups = [...new Set(list.map((t) => INFO[t].connector))];
  return (
    <>
      <PaneHead title={trigger ? 'Add a trigger' : 'Add an action'} onClose={onClose} />
      <input className="fl-search" type="text" autoFocus placeholder={trigger ? 'Search for a trigger or connector' : 'Search for an action or connector'} aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="fl-actions">
        {groups.map((g) => (
          <section key={g}>
            <h5>
              {g} {INFO[list.find((t) => INFO[t].connector === g)!].premium && <span className="fl-prem">Premium</span>}
            </h5>
            {list
              .filter((t) => INFO[t].connector === g)
              .map((t) => (
                <button key={t} type="button" onClick={() => onPick(t)}>
                  <StepIcon type={t} />
                  <span>
                    <b>{INFO[t].name}</b>
                    <small>{INFO[t].note}</small>
                  </span>
                </button>
              ))}
          </section>
        ))}
        {!list.length && <p className="fl-muted">Nothing found. Try another word, such as email, item or variable.</p>}
      </div>
    </>
  );
}

function ResultPane({ step, result, onClose }: { step: Step; result?: StepRun; onClose: () => void }) {
  const show = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v, null, 2));
  const out = result?.output as { body?: unknown } | undefined;
  return (
    <>
      <PaneHead title={step.name} icon={<StepIcon type={step.type} />} onClose={onClose} />
      <div className="fl-pane-body">
        <p className={`fl-res r-${result?.status ?? 'Skipped'}`}>
          {ST[result?.status ?? 'Skipped']} {result?.status === 'Running' ? 'Running: waiting' : (result?.status ?? 'Skipped')}
        </p>
        {result?.error && (
          <div className="fl-error" role="alert">
            <b>{result.error.code}</b>
            <p>{result.error.message}</p>
          </div>
        )}
        {result?.input !== undefined && (
          <>
            <h5>Inputs</h5>
            {Object.entries(result.input as object).map(([k, v]) => (
              <div key={k} className="fl-io">
                <span>{k}</span>
                <pre>{show(v)}</pre>
              </div>
            ))}
          </>
        )}
        {result?.output !== undefined && (
          <>
            <h5>Outputs</h5>
            <pre className="fl-json">{show(out && typeof out === 'object' && 'body' in out ? out.body : out)}</pre>
          </>
        )}
      </div>
    </>
  );
}

interface StepPaneProps {
  step: Step;
  def: Def;
  world: World;
  issues: Issue[];
  onChange: (f: (s: Step) => Step) => void;
  onDef: (d: Def) => void;
  onClose: () => void;
  onCopy: (cut: boolean) => void;
  onDelete: () => void;
  say: (m: string) => void;
  cmd: (name: string, detail?: string) => void;
}

function StepPane({ step: s, def, world, issues, onChange, onDef, onClose, onCopy, onDelete, say, cmd }: StepPaneProps) {
  const lang = useLang();
  const [tab, setTab] = useState<'params' | 'settings' | 'code' | 'about'>('params');
  const [menu, setMenu] = useState(false);
  const [noting, setNoting] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const params = paramsOf(s, world);
  const [adv, setAdv] = useState(false);
  const groups = useMemo(() => dynamicFor(def, s.id, world), [def, s.id, world]);
  const trig = isTrigger(s.type);
  const usedVars = allSteps(def).filter((x) => x.type === 'initVar' && x.p.name).map((x) => x.p.name);

  /** A field of a list item needs a loop: the one the step is in, or a new Apply to each around it. */
  const resolve = (d: Dyn): Picked => {
    if (!d.each) return { x: d.x };
    const loop = (parentsOf(def.steps, s.id) ?? []).filter((p) => p.type === 'foreach').find((p) => p.p.from === `@{${d.each}}`);
    return loop ? { x: `items('${keyOf(loop.name).replace(/'/g, "''")}')${d.x}` } : { x: `items('${keyOf(freeName(def, INFO.foreach.name))}')${d.x}`, wrap: d.each };
  };
  const apply = (f: (s: Step) => Step, wrap?: string) => {
    if (!wrap) return onChange(f);
    const loop = makeStep('foreach', freeName(def, INFO.foreach.name), { from: `@{${wrap}}` });
    onDef({ ...def, steps: mapLists(def.steps, (l) => l.map((x) => (x.id === s.id ? { ...loop, steps: [f(x)] } : x))) });
    say('That field comes from a list, so Power Automate put the step in an Apply to each.');
  };
  const setP = (k: string, v: string, wrap?: string) =>
    apply((x) => {
      const p = { ...x.p, [k]: v };
      // Another list has other columns.
      if (k === 'list' && v !== x.p.list) for (const c of Object.keys(p)) if (c.startsWith('col:')) delete p[c];
      return { ...x, p };
    }, wrap);

  const field = (label: string, value: string, set: (v: string, wrap?: string) => void, long = false, hint?: string) => (
    <TokenField label={label} value={value} long={long} groups={s.type === 'foreach' ? groups.map((g) => ({ ...g, items: g.items.filter((d) => d.list) })).filter((g) => g.items.length) : groups} labelOf={(x) => tokenLabel(x, def)} resolve={resolve} onChange={set} placeholder={hint} />
  );

  const control = (p: Param) => {
    const v = s.p[p.k] ?? '';
    if (p.kind === 'inputs') return <InputsEditor value={inputsOf(s)} onChange={(l) => setP('inputs', JSON.stringify(l))} />;
    if (p.kind === 'days') {
      const on = v.split(',').filter(Boolean);
      return (
        <div className="fl-days">
          {WEEKDAYS.map((d) => (
            <label key={d}>
              <input type="checkbox" checked={on.includes(d)} onChange={(e) => setP(p.k, WEEKDAYS.filter((x) => (x === d ? e.target.checked : on.includes(x))).join(','))} /> {d}
            </label>
          ))}
        </div>
      );
    }
    if (p.kind === 'select' || p.kind === 'var') {
      const opts = p.kind === 'var' ? [...new Set(usedVars)] : (p.opts ?? []);
      return (
        <select aria-label={p.label} value={v} onChange={(e) => setP(p.k, e.target.value)}>
          <option value="">{p.kind === 'var' && !opts.length ? 'Initialize a variable first' : 'Select…'}</option>
          {v && !opts.includes(v) && <option value={v}>{v}</option>}
          {opts.map((o) => (
            <option key={o} value={o}>
              {p.optLabel ? p.optLabel(o) : o}
            </option>
          ))}
        </select>
      );
    }
    if (trig || p.kind === 'number' || (s.type === 'initVar' && p.k === 'name'))
      return <input type="text" aria-label={p.label} value={v} placeholder={p.hint} spellCheck={false} onKeyDown={(e) => e.stopPropagation()} onChange={(e) => setP(p.k, e.target.value)} />;
    return field(p.label, v, (x, w) => setP(p.k, x, w), p.kind === 'long', p.hint);
  };
  const row = (p: Param) => (
    <div key={p.k} className="fl-field">
      <span className="fl-label">
        {p.label}
        {p.req && <i aria-hidden> *</i>}
      </span>
      {control(p)}
      {issues.some((i) => i.msg.startsWith(`‘${p.label}’`)) && <span className="fl-err">{msgIn(lang, `‘${p.label}’ is required.`)}</span>}
    </div>
  );
  const advP = params.filter((p) => p.adv);
  const advShown = advP.filter((p) => adv || !['', 'No', 'Normal'].includes(s.p[p.k] ?? ''));

  const commitName = () => {
    if (name === null) return;
    const n = name.trim().replace(/\s+/g, ' ');
    setName(null);
    if (!n || n === s.name) return;
    if (allSteps(def).some((x) => x.id !== s.id && x.name.toLowerCase() === n.toLowerCase())) return say('Another card already has this name. Each step needs its own.');
    onDef(renameStep(def, s.id, n));
    cmd('renameStep', n);
  };

  const others = issues.filter((i) => !/^‘.*’ is required\.$/.test(i.msg));
  const first = def.steps[0]?.id === s.id || (parentsOf(def.steps, s.id) ?? []).some((p) => [p.yes, p.no, p.steps].some((l) => l?.[0]?.id === s.id));
  const after = s.runAfter ?? ['Succeeded'];

  return (
    <>
      <header className="fl-pane-head">
        <StepIcon type={s.type} />
        <input
          className="fl-name"
          type="text"
          aria-label="Card name"
          title="Click to rename this card"
          value={name ?? s.name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') setName(null);
          }}
        />
        <div className="fl-menu-wrap">
          <button type="button" className="fl-x" title="More commands" aria-label="More commands" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <MoreHorizontalRegular />
          </button>
          {menu && (
            <div className="fl-menu right" role="menu" onClick={() => setMenu(false)}>
              <button type="button" role="menuitem" onClick={() => setNoting(true)}>
                {s.note ? 'Edit note' : 'Add a note'}
              </button>
              {!trig && (
                <>
                  <button type="button" role="menuitem" onClick={() => onCopy(false)}>
                    Copy action
                  </button>
                  <button type="button" role="menuitem" onClick={() => onCopy(true)}>
                    Cut action
                  </button>
                </>
              )}
              <button type="button" role="menuitem" onClick={onDelete}>
                Delete
              </button>
            </div>
          )}
        </div>
        <button type="button" className="fl-x" title="Close" aria-label="Close the pane" onClick={onClose}>
          <DismissRegular />
        </button>
      </header>
      {(noting || s.note !== undefined) && (
        <textarea
          className="fl-note"
          rows={2}
          autoFocus={noting}
          aria-label="Note"
          placeholder="What should the next person know about this step?"
          value={s.note ?? ''}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) => onChange((x) => ({ ...x, note: e.target.value || undefined }))}
        />
      )}
      <div className="fl-tabs" role="tablist">
        {(
          [
            ['params', 'Parameters'],
            ['settings', 'Settings'],
            ['code', 'Code view'],
            ['about', 'About'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="fl-pane-body">
        {tab === 'params' && (
          <>
            {others.map((i, n) => (
              <p key={n} className="fl-err">
                {msgIn(lang, i.msg)}
              </p>
            ))}
            {s.type === 'condition' && <CondEditor step={s} onChange={onChange} field={field} apply={apply} />}
            {s.type === 'scope' && <p className="fl-muted">A Scope has no parameters. Put the steps that belong together inside it: drag cards in, or use Cut and Paste.</p>}
            {params.filter((p) => !p.adv).map(row)}
            {advP.length > 0 && (
              <div className="fl-adv">
                <div className="fl-adv-head">
                  <span>Advanced parameters</span>
                  <button type="button" className="linkish" aria-expanded={adv} onClick={() => setAdv(!adv)}>
                    {adv ? 'Show less' : `Show all (${advP.length})`}
                  </button>
                </div>
                {advShown.map(row)}
              </div>
            )}
            {usesConn(s.type) && (
              <div className="fl-conn">
                <span>
                  Connected to <b>{s.conn ?? ME.email}</b>
                </span>
                <select aria-label="Change connection" value={s.conn ?? ME.email} onChange={(e) => (onChange((x) => ({ ...x, conn: e.target.value })), cmd('connection', e.target.value))}>
                  <option value={ME.email}>{ME.email} (you)</option>
                  <option value={OLD_ACCOUNT}>{OLD_ACCOUNT}</option>
                </select>
              </div>
            )}
          </>
        )}
        {tab === 'settings' && (
          <>
            {trig ? (
              <div className="fl-field">
                <span className="fl-label">Trigger conditions</span>
                <p className="fl-muted">The flow only runs when this expression is true. It starts with @.</p>
                <textarea rows={3} aria-label="Trigger condition" spellCheck={false} placeholder="@equals(triggerOutputs()?['body/Status'],'Closed')" value={s.when ?? ''} onKeyDown={(e) => e.stopPropagation()} onChange={(e) => onChange((x) => ({ ...x, when: e.target.value || undefined }))} />
              </div>
            ) : first ? (
              <p className="fl-muted">Run after: this is the first step here, so it always runs.</p>
            ) : (
              <fieldset className="fl-field">
                <legend className="fl-label">Run after</legend>
                <p className="fl-muted">Run this step when the step before it:</p>
                {(
                  [
                    ['Succeeded', 'Is successful'],
                    ['TimedOut', 'Has timed out'],
                    ['Skipped', 'Is skipped'],
                    ['Failed', 'Has failed'],
                  ] as [StepStatus, string][]
                ).map(([k, l]) => (
                  <label key={k} className="fl-tick">
                    <input
                      type="checkbox"
                      checked={after.includes(k)}
                      onChange={(e) => {
                        const next = e.target.checked ? [...after, k] : after.filter((a) => a !== k);
                        if (!next.length) return say('Keep at least one box ticked. Tick the new one first, then clear the other.');
                        onChange((x) => ({ ...x, runAfter: next }));
                      }}
                    />{' '}
                    {l}
                  </label>
                ))}
              </fieldset>
            )}
            {s.type === 'foreach' && (
              <div className="fl-field">
                <span className="fl-label">Concurrency control</span>
                <label className="fl-tick">
                  <input type="checkbox" checked={!!s.parallel} onChange={(e) => onChange((x) => ({ ...x, parallel: e.target.checked || undefined }))} /> Run items at the same time (20 at once)
                </label>
                <p className="fl-muted">Faster, but the order isn’t fixed. Leave it off when the loop changes a variable.</p>
              </div>
            )}
          </>
        )}
        {tab === 'code' && (
          <pre className="fl-json">
            {JSON.stringify(
              { [keyOf(s.name)]: { type: s.type, ...(s.rows ? { expression: { [s.join ?? 'and']: s.rows } } : { inputs: s.p }), ...(!trig && { runAfter: first ? {} : { 'step before': after } }), ...(s.when && { conditions: [{ expression: s.when }] }) } },
              null,
              2,
            )}
          </pre>
        )}
        {tab === 'about' && (
          <dl className="fl-about">
            <dt>Operation</dt>
            <dd>{INFO[s.type].name}</dd>
            <dt>Connector</dt>
            <dd>
              {INFO[s.type].connector} ({INFO[s.type].premium ? 'Premium' : 'Standard'})
            </dd>
            <dt>What it does</dt>
            <dd>{INFO[s.type].note}</dd>
          </dl>
        )}
      </div>
    </>
  );
}

function CondEditor({ step, onChange, field, apply }: { step: Step; onChange: StepPaneProps['onChange']; field: (l: string, v: string, set: (v: string, wrap?: string) => void) => React.ReactNode; apply: (f: (s: Step) => Step, wrap?: string) => void }) {
  const rows = step.rows ?? [];
  const setRow = (i: number, k: 'l' | 'op' | 'r', v: string, wrap?: string) => apply((s) => ({ ...s, rows: (s.rows ?? []).map((r, n) => (n === i ? { ...r, [k]: v } : r)) }), wrap);
  return (
    <div className="fl-cond">
      <label className="fl-field">
        <span className="fl-label">All of these, or any of them?</span>
        <select aria-label="And or Or" value={step.join ?? 'and'} onChange={(e) => onChange((s) => ({ ...s, join: e.target.value as 'and' | 'or' }))}>
          <option value="and">AND</option>
          <option value="or">OR</option>
        </select>
      </label>
      {rows.map((r, i) => (
        <div key={i} className="fl-cond-row">
          {field(`Row ${i + 1}: value to check`, r.l, (v, w) => setRow(i, 'l', v, w))}
          <select aria-label={`Row ${i + 1}: operator`} value={r.op} onChange={(e) => setRow(i, 'op', e.target.value)}>
            {OPS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          {field(`Row ${i + 1}: value to compare with`, r.r, (v, w) => setRow(i, 'r', v, w))}
          {rows.length > 1 && (
            <button type="button" className="linkish" onClick={() => onChange((s) => ({ ...s, rows: s.rows!.filter((_, n) => n !== i) }))}>
              Delete row
            </button>
          )}
        </div>
      ))}
      <button type="button" className="fl-ghost" onClick={() => onChange((s) => ({ ...s, rows: [...s.rows!, { l: '', op: OPS[0], r: '' }] }))}>
        <AddRegular /> New item
      </button>
    </div>
  );
}

function InputsEditor({ value, onChange }: { value: Input[]; onChange: (l: Input[]) => void }) {
  return (
    <div className="fl-inputs">
      {value.map((i, n) => (
        <div key={n}>
          <span className={`fl-type ${i.type}`}>{i.type === 'Number' ? '123' : 'Aa'}</span>
          <input type="text" aria-label={`Name of input ${n + 1} (${i.type})`} value={i.name} spellCheck={false} onKeyDown={(e) => e.stopPropagation()} onChange={(e) => onChange(value.map((x, k) => (k === n ? { ...x, name: e.target.value } : x)))} />
          <button type="button" className="linkish" aria-label={`Delete input ${i.name}`} onClick={() => onChange(value.filter((_, k) => k !== n))}>
            Delete
          </button>
        </div>
      ))}
      <span className="fl-muted">Add an input:</span>
      <button type="button" className="fl-ghost" onClick={() => onChange([...value, { name: 'Input', type: 'Text' }])}>
        Text
      </button>
      <button type="button" className="fl-ghost" onClick={() => onChange([...value, { name: 'Number', type: 'Number' }])}>
        Number
      </button>
    </div>
  );
}
