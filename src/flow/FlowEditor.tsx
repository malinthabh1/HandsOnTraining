/**
 * A practice Power Automate: the portal (Home, Create, My flows, Approvals, Solutions), a flow's
 * page with its run history, the designer, and beside it the apps that start flows and receive
 * their results. Runs are worked out in ./run.ts; data and checks live in src/course/flowData.ts.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { createPortal } from 'react-dom';
import {
  AddCircleRegular,
  AppsRegular,
  ArrowLeftRegular,
  ArrowRedoRegular,
  ArrowUndoRegular,
  BeakerRegular,
  BoxMultipleRegular,
  CheckmarkCircleRegular,
  ClockRegular,
  DeleteRegular,
  DesktopRegular,
  DocumentRegular,
  EditRegular,
  FlashRegular,
  FlowRegular,
  FormRegular,
  HomeRegular,
  MailRegular,
  PeopleTeamRegular,
  PlayRegular,
  SaveRegular,
  StethoscopeRegular,
} from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';
import { APP_FLOW, Approvals, Forms, GembaApp, Outlook, SharePoint, Teams } from './Apps';
import { check, INFO, inputsOf, makeStep, summary, usesConn, WEEKDAYS, typedIn } from './defs';
import type { FlowEvent } from './ctx';
import Designer, { PaneHead, StepIcon, type PaneView } from './Designer';
import { allSteps, ENVIRONMENT, GROUPS, localTime, ME, newId, PEOPLE, SOLUTION, type Def, type Flow, type Kind, type PfState, type Rec, type Run, type Step, type StepType } from './model';
import { answer, failedStep, fire, manualData, start, type Event } from './run';
import './flow.css';

interface Props {
  state: PfState;
  onChange: (s: PfState, undoable: boolean) => void;
  onEvent: (e: FlowEvent) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  ribbonHost: HTMLElement | null;
  title: string;
}

type App = 'flow' | 'sp' | 'outlook' | 'teams' | 'forms' | 'gemba';
type Page = { k: 'home' } | { k: 'create' } | { k: 'flows' } | { k: 'approvals' } | { k: 'solutions' } | { k: 'details'; id: string } | { k: 'edit'; id: string } | { k: 'run'; id: string; run: string };
type Dialog = null | { k: 'new'; kind: Kind } | { k: 'run'; id: string; test: boolean } | { k: 'owner'; id: string } | { k: 'runonly'; id: string } | { k: 'delete'; id: string } | { k: 'solution' };

const APPS: [App, string, React.ReactNode][] = [
  ['flow', 'Power Automate', <FlowRegular key="f" />],
  ['sp', 'SharePoint', <DocumentRegular key="s" />],
  ['outlook', 'Outlook', <MailRegular key="o" />],
  ['teams', 'Teams', <PeopleTeamRegular key="t" />],
  ['forms', 'Forms', <FormRegular key="r" />],
  ['gemba', 'Gemba app', <AppsRegular key="g" />],
];
const same = (a: Def | null, b: Def | null) => a === b || JSON.stringify(a) === JSON.stringify(b);

export default function FlowEditor({ state, onChange, onEvent, onUndo, onRedo, canUndo, canRedo, ribbonHost, title }: Props) {
  const lang = useLang();
  const sRef = useRef(state);
  sRef.current = state;
  const [app, setApp] = useState<App>('flow');
  const [page, setPage] = useState<Page>({ k: 'flows' });
  const [pane, setPane] = useState<PaneView>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [toast, setToast] = useState<{ msg: string; go?: () => void; goLabel?: string; bad?: boolean } | null>(null);
  const [clip, setClip] = useState<Step | null>(null);
  /** The flow whose test is waiting for its trigger */
  const [waiting, setWaiting] = useState<string | null>(null);
  const [appResult, setAppResult] = useState<string | null>(null);
  const toastT = useRef<number | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const lastEdit = useRef({ at: 0, where: '' });

  const cmd = (name: string, detail?: string) => onEvent({ type: 'cmd', name, detail });
  const say = (msg: string, extra: { go?: () => void; goLabel?: string; bad?: boolean } = {}) => {
    setToast({ msg, ...extra });
    window.clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToast(null), extra.go ? 12000 : 7000);
  };
  const put = (s: PfState, undoable = false) => {
    sRef.current = s;
    onChange(s, undoable);
  };
  const flowOf = (id: string) => sRef.current.flows.find((f) => f.id === id);
  const edit = (id: string, f: (x: Flow) => Flow, undoable = true) => put({ ...sRef.current, flows: sRef.current.flows.map((x) => (x.id === id ? f(x) : x)) }, undoable);

  const flow = 'id' in page ? state.flows.find((f) => f.id === page.id) : undefined;
  const run = page.k === 'run' ? flow?.runs.find((r) => r.id === page.run) : undefined;
  const issues = useMemo(() => (flow && page.k === 'edit' ? check(flow.def, state.world) : []), [flow, page.k, state.world]);
  const dirty = !!flow && !same(flow.def, flow.saved);

  // A reset or an undo can take away what's open.
  useEffect(() => {
    if ('id' in page && !flow) {
      setPage({ k: 'flows' });
      setPane(null);
    } else if (page.k === 'run' && !run) setPage({ k: 'details', id: page.id });
  }, [page, flow, run]);

  const go = (p: Page) => {
    setApp('flow');
    setPage(p);
    setPane(null);
    setToast(null);
  };
  const openRun = (id: string, r: Run) => {
    go({ k: 'run', id, run: r.id });
    const bad = failedStep(r);
    if (bad) setPane({ k: 'step', id: bad.step.id });
    cmd('openRun', `${flowOf(id)?.name}|${r.status}`);
  };

  /* ---------------------------------------------------------------- running */

  const tell = (ran: { flow: string; run: Run }[]) => {
    if (!ran.length) return say(waiting ? 'No flow ran. Check that the flow is on, saved, and that its trigger fits what you did.' : 'Done. No flow was waiting for this.');
    const hit = ran.find((r) => r.flow === waiting) ?? ran[0];
    if (hit.flow === waiting) setWaiting(null);
    const n = flowOf(hit.flow)?.name ?? '';
    say(hit.run.status === 'Failed' ? `The flow ${n} ran and failed.` : hit.run.status === 'Running' ? `The flow ${n} is running, and waiting for an approval.` : `The flow ${n} ran and succeeded.`, {
      go: () => openRun(hit.flow, flowOf(hit.flow)?.runs.find((r) => r.id === hit.run.id) ?? hit.run),
      goLabel: 'See the run',
      bad: hit.run.status === 'Failed',
    });
  };
  const happen = (ev: Event, s: PfState = sRef.current) => {
    const r = fire(s, ev);
    put(r.state);
    tell(r.ran);
    return r.ran;
  };
  const runNow = (id: string, trig: Rec, how: string) => {
    const f = flowOf(id);
    if (!f?.saved) return say('Save the flow first.');
    if (!f.on) return say('This flow is turned off. Turn it on first.');
    const r = start(sRef.current, id, trig);
    put(r.state);
    if (r.run) {
      cmd('ran', `${f.name}|${how}|${r.run.status}`);
      openRun(id, r.run);
      say(r.run.status === 'Failed' ? 'The run failed. The card marked red shows why.' : r.run.status === 'Running' ? 'The flow is waiting for an approval. Answer it in Teams or on the Approvals page.' : 'Your flow ran successfully.', { bad: r.run.status === 'Failed' });
    }
  };
  /** Run, or Test › Manually. */
  const runManually = (f: Flow, test: boolean) => {
    const t = f.saved?.trigger;
    if (!t) return say('Save the flow first.');
    if (!f.on) return say('This flow is turned off. Turn it on first.');
    if (t.type === 'recurrence') return runNow(f.id, { body: {} }, 'manual');
    if (t.type === 'manual' || t.type === 'papps') return inputsOf(t).length ? setDialog({ k: 'run', id: f.id, test }) : runNow(f.id, manualData(t, []), 'manual');
    setWaiting(f.id);
    cmd('waiting', f.name);
  };
  const onAnswer = (id: string, who: string, response: 'Approve' | 'Reject', comments: string) => {
    const r = answer(sRef.current, id, who, { response, comments });
    put(r.state);
    cmd('answer', `${response}|${comments}`);
    const f = r.run && r.state.flows.find((x) => x.runs.some((y) => y.id === r.run!.id));
    if (f && r.run) say(r.run.status === 'Failed' ? `The flow ${f.name} ran and failed.` : `The flow ${f.name} carried on and finished.`, { go: () => openRun(f.id, flowOf(f.id)!.runs.find((x) => x.id === r.run!.id)!), goLabel: 'See the run', bad: r.run.status === 'Failed' });
    else say('Answer saved. The flow still waits for the other approvers.');
  };

  const save = () => {
    if (page.k !== 'edit') return;
    // A name still being typed is taken first.
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.matches('.fl-flowname, .fl-name')) at.blur();
    const cur = flowOf(page.id);
    if (!cur) return;
    const found = check(cur.def, sRef.current.world);
    if (found.length) {
      setPane({ k: 'checker' });
      return say('The flow wasn’t saved: fix the errors in the flow checker first.', { bad: true });
    }
    edit(cur.id, (f) => ({ ...f, saved: f.def, modified: sRef.current.world.now }), false);
    cmd('save', cur.name);
    say('Your flow is ready to go. We recommend you test it.');
  };

  const onKey = (e: React.KeyboardEvent) => {
    const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable=true]');
    const k = e.key.toLowerCase();
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && k === 'z') {
      e.preventDefault();
      if (canUndo) onUndo();
    } else if ((e.ctrlKey || e.metaKey) && k === 'y') {
      e.preventDefault();
      if (canRedo) onRedo();
    } else if (k === 'delete' && page.k === 'edit' && pane?.k === 'step' && flow) {
      const s = allSteps(flow.def).find((x) => x.id === pane.id);
      if (s && s !== flow.def.trigger) say('To delete this card, use … › Delete in its pane.');
    }
  };
  // Ctrl + S saves the flow from anywhere in the practice, fields included, never the web page.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's' || !(t === document.body || root.current?.contains(t) || t.closest?.('.fl-top'))) return;
      if (document.querySelector('.dlg-overlay')) return;
      e.preventDefault();
      e.stopPropagation();
      saveRef.current();
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, []);
  const saveRef = useRef(save);
  saveRef.current = save;

  /* ---------------------------------------------------------------- the bars */

  const NAV: [Page['k'], string, React.ReactNode][] = [
    ['home', 'Home', <HomeRegular key="h" />],
    ['create', 'Create', <AddCircleRegular key="c" />],
    ['flows', 'My flows', <FlowRegular key="f" />],
    ['approvals', 'Approvals', <CheckmarkCircleRegular key="a" />],
    ['solutions', 'Solutions', <BoxMultipleRegular key="s" />],
  ];
  const pending = state.world.approvals.filter((a) => !a.outcome).length;

  const bar = (
    <div className="fl-top" onKeyDown={onKey} aria-label={title}>
      <div className="fl-apps" role="tablist" aria-label="Apps">
        {APPS.map(([k, l, icon]) => (
          <button key={k} type="button" role="tab" aria-selected={app === k} onClick={() => (setApp(k), setToast(null), cmd('app', k))}>
            {icon} {l}
            {k === 'teams' && pending > 0 && <span className="fl-badge">{pending}</span>}
          </button>
        ))}
        <span className="fl-env">
          Environment: <b>{ENVIRONMENT}</b>
        </span>
      </div>
      {app === 'flow' && page.k === 'edit' && flow && (
        <div className="fl-cmd">
          <button type="button" className="fl-cbtn" title="Back to the flow’s page" aria-label="Back" onClick={() => go({ k: 'details', id: flow.id })}>
            <ArrowLeftRegular />
          </button>
          <FlowName flow={flow} onName={(n) => (edit(flow.id, (f) => ({ ...f, name: n })), cmd('renameFlow', n))} />
          {dirty && <span className="fl-dirty">Not saved</span>}
          <span className="fl-gap" />
          <button type="button" className="fl-cbtn" title="Undo (Ctrl + Z)" aria-label="Undo" disabled={!canUndo} onClick={onUndo}>
            <ArrowUndoRegular />
          </button>
          <button type="button" className="fl-cbtn" title="Redo (Ctrl + Y)" aria-label="Redo" disabled={!canRedo} onClick={onRedo}>
            <ArrowRedoRegular />
          </button>
          <button type="button" className="fl-cbtn" onClick={() => (setPane({ k: 'checker' }), cmd('checker'))}>
            <StethoscopeRegular /> Flow checker
            <span className="fl-badge" hidden={!issues.length}>
              {issues.length}
            </span>
          </button>
          <button type="button" className="fl-cbtn" title="Save (Ctrl + S)" onClick={save}>
            <SaveRegular /> Save
          </button>
          <button type="button" className="fl-cbtn" disabled={dirty || !flow.saved} title={dirty ? 'Save the flow first' : 'Test the flow'} onClick={() => setPane({ k: 'test' })}>
            <BeakerRegular /> Test
          </button>
        </div>
      )}
      {app === 'flow' && page.k === 'run' && flow && run && (
        <div className="fl-cmd">
          <button type="button" className="fl-cbtn" title="Back to the flow’s page" aria-label="Back" onClick={() => go({ k: 'details', id: flow.id })}>
            <ArrowLeftRegular />
          </button>
          <b className="fl-title">{flow.name}</b>
          <span className={`fl-pill r-${run.status}`}>{run.status}</span>
          <span className="fl-muted">
            {localTime(run.at)} · {run.secs} s
          </span>
          <span className="fl-gap" />
          <button type="button" className="fl-cbtn" onClick={() => go({ k: 'edit', id: flow.id })}>
            <EditRegular /> Edit
          </button>
        </div>
      )}
    </div>
  );

  /* ---------------------------------------------------------------- pages */

  const [auto, setAuto] = useState(false);
  const testPane = flow && (
    <>
      <PaneHead title="Test flow" onClose={() => setPane(null)} />
      <div className="fl-pane-body">
        <label className="fl-tick">
          <input type="radio" name="fl-test" checked={!auto} onChange={() => setAuto(false)} /> <b>Manually</b>
        </label>
        <p className="fl-muted">{flow.def.trigger && ['manual', 'papps', 'recurrence'].includes(flow.def.trigger.type) ? 'Runs the flow now.' : 'Waits for you to perform the trigger: add the item, receive the email or submit the form.'}</p>
        <label className="fl-tick">
          <input type="radio" name="fl-test" checked={auto} disabled={!flow.runs.length} onChange={() => setAuto(true)} /> <b>Automatically</b>
        </label>
        <p className="fl-muted">{flow.runs.length ? 'With the trigger data of the most recent run:' : 'Needs a recent run, and there isn’t one yet.'}</p>
        {flow.runs[0] && (
          <p className="fl-muted">
            {localTime(flow.runs[0].at)}: {flow.runs[0].status}
          </p>
        )}
        <button
          type="button"
          className="fl-primary"
          onClick={() => {
            cmd('test', auto ? 'auto' : 'manual');
            if (auto && flow.runs[0]) runNow(flow.id, flow.runs[0].trig, 'auto');
            else runManually(flow, true);
            setAuto(false);
          }}
        >
          Test
        </button>
      </div>
    </>
  );

  const newFlow = (kind: Kind, name: string, trigger: Step) => {
    const id = newId('f');
    const f: Flow = { id, name, kind, on: true, def: { trigger, steps: [] }, saved: null, description: '', owners: [ME.name], runOnly: [], runs: [], modified: state.world.now };
    put({ ...sRef.current, flows: [f, ...sRef.current.flows] }, true);
    cmd('create', `${kind}|${name}`);
    setDialog(null);
    go({ k: 'edit', id });
    setPane({ k: 'step', id: trigger.id });
  };

  const kindIcon = (k: Kind) => (k === 'Automated' ? <FlashRegular /> : k === 'Instant' ? <PlayRegular /> : <ClockRegular />);

  const body = () => {
    switch (page.k) {
      case 'home':
        return (
          <div className="fl-page">
            <h2>Welcome, {ME.name.split(' ')[0]}</h2>
            <p>Build a flow under Create, or open one you have under My flows. The other tabs at the top are the apps your flows work with.</p>
            <div className="fl-cards">
              <button type="button" onClick={() => go({ k: 'create' })}>
                <AddCircleRegular />
                <b>Create</b>
                <span>Start a new flow</span>
              </button>
              <button type="button" onClick={() => go({ k: 'flows' })}>
                <FlowRegular />
                <b>My flows</b>
                <span>{state.flows.length} flows</span>
              </button>
            </div>
          </div>
        );
      case 'create':
        return (
          <div className="fl-page">
            <h2>Create your flow</h2>
            <h3>Start from blank</h3>
            <div className="fl-cards">
              {(
                [
                  ['Automated', 'Automated cloud flow', 'Triggered by an event'],
                  ['Instant', 'Instant cloud flow', 'Triggered by a button'],
                  ['Scheduled', 'Scheduled cloud flow', 'Runs at set times'],
                ] as [Kind, string, string][]
              ).map(([k, l, n]) => (
                <button key={k} type="button" onClick={() => setDialog({ k: 'new', kind: k })}>
                  {kindIcon(k)}
                  <b>{l}</b>
                  <span>{n}</span>
                </button>
              ))}
              <button type="button" onClick={() => say('Desktop flows automate a Windows PC. They’re a separate topic, not part of this practice.')}>
                <DesktopRegular />
                <b>Desktop flow</b>
                <span>Automates your PC</span>
              </button>
            </div>
          </div>
        );
      case 'approvals':
        return (
          <div className="fl-page">
            <h2>Approvals</h2>
            <Approvals list={state.world.approvals} onAnswer={onAnswer} />
          </div>
        );
      case 'solutions': {
        const inIt = state.flows.filter((f) => f.solution);
        return (
          <div className="fl-page">
            <h2>Solutions › {SOLUTION}</h2>
            <p className="fl-muted">A solution packages flows with their connections, so they can be moved and backed up together.</p>
            <button type="button" className="fl-primary" onClick={() => setDialog({ k: 'solution' })}>
              Add existing cloud flow
            </button>
            {inIt.map((f) => (
              <p key={f.id} className="fl-row">
                <FlowRegular /> {f.name}
              </p>
            ))}
            {!inIt.length && <p className="fl-muted">Nothing in this solution yet.</p>}
          </div>
        );
      }
      case 'flows':
        return (
          <div className="fl-page">
            <div className="fl-bar">
              <h2>My flows</h2>
              <button type="button" className="fl-primary" onClick={() => go({ k: 'create' })}>
                <AddCircleRegular /> New flow
              </button>
            </div>
            {!state.flows.length && <p className="fl-muted">You have no flows yet. Start one with New flow.</p>}
            {state.flows.length > 0 && (
              <div className="fl-table-wrap">
                <table className="fl-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Last run</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {state.flows.map((f) => (
                      <tr key={f.id}>
                        <td>
                          <button type="button" className="linkish" onClick={() => (go({ k: 'details', id: f.id }), cmd('details', f.name))}>
                            {f.name}
                          </button>
                        </td>
                        <td>{f.kind}</td>
                        <td>{!f.saved ? 'Never saved' : f.on ? 'On' : 'Off'}</td>
                        <td>{f.runs[0] ? <span className={`fl-pill r-${f.runs[0].status}`}>{f.runs[0].status}</span> : 'None'}</td>
                        <td>
                          <button type="button" className="fl-ghost" aria-label={`Edit ${f.name}`} onClick={() => (go({ k: 'edit', id: f.id }), cmd('edit', f.name))}>
                            <EditRegular /> Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      case 'details':
        return flow ? details(flow) : null;
      case 'edit':
        return flow ? (
          <>
            {waiting === flow.id && waitBar(flow)}
            <Designer
              key={flow.id}
              def={flow.def}
              world={state.world}
              issues={issues}
              pane={pane}
              setPane={setPane}
              onDef={(d) => {
                // Typing makes one undo step per pause, not one per letter.
                const now = Date.now();
                const where = typedIn(flow.def, d);
                edit(flow.id, (f) => ({ ...f, def: d }), !where || where !== lastEdit.current.where || now - lastEdit.current.at > 1200);
                lastEdit.current = { at: now, where };
              }}
              cmd={cmd}
              say={say}
              clip={clip}
              setClip={setClip}
              testPane={testPane}
            />
          </>
        ) : null;
      case 'run':
        return flow && run ? (
          <Designer key={run.id + run.status} def={run.def} world={state.world} issues={[]} run={run} pane={pane} setPane={setPane} onDef={() => undefined} cmd={cmd} say={say} clip={null} setClip={() => undefined} />
        ) : null;
    }
  };

  const waitBar = (f: Flow) => {
    const t = f.saved?.trigger?.type;
    const to: App = t === 'mail' ? 'outlook' : t === 'form' ? 'forms' : 'sp';
    return (
      <div className="fl-wait" role="status">
        <span>
          <b>Waiting for the trigger.</b> {t === 'mail' ? 'Receive an email in Outlook.' : t === 'form' ? 'Submit the form in Forms.' : `Add ${t === 'spModified' ? 'or change ' : ''}an item in ${f.saved?.trigger?.p.list}, in SharePoint.`}
        </span>
        <button type="button" className="fl-primary" onClick={() => setApp(to)}>
          Open {APPS.find((a) => a[0] === to)![1]}
        </button>
        <button type="button" className="linkish" onClick={() => setWaiting(null)}>
          Stop waiting
        </button>
      </div>
    );
  };

  const details = (f: Flow) => {
    const conns = [...new Set(allSteps(f.saved ?? f.def).filter((s) => usesConn(s.type)).map((s) => `${INFO[s.type].connector}: ${s.conn ?? ME.email}`))];
    return (
      <div className="fl-page">
        <div className="fl-bar">
          <button type="button" className="fl-cbtn" title="Back to My flows" aria-label="Back" onClick={() => go({ k: 'flows' })}>
            <ArrowLeftRegular />
          </button>
          <button type="button" className="fl-ghost" onClick={() => (go({ k: 'edit', id: f.id }), cmd('edit', f.name))}>
            <EditRegular /> Edit
          </button>
          <button type="button" className="fl-ghost" onClick={() => runManually(f, false)}>
            <PlayRegular /> Run
          </button>
          <button
            type="button"
            className="fl-ghost"
            disabled={!f.saved}
            onClick={() => {
              edit(f.id, (x) => ({ ...x, on: !x.on }), false);
              cmd(f.on ? 'turnOff' : 'turnOn', f.name);
            }}
          >
            {f.on ? 'Turn off' : 'Turn on'}
          </button>
          <button type="button" className="fl-ghost" onClick={() => setDialog({ k: 'delete', id: f.id })}>
            <DeleteRegular /> Delete
          </button>
        </div>
        {waiting === f.id && waitBar(f)}
        <div className="fl-det">
          <section>
            <h3>Details</h3>
            <div className="fl-field">
              <span className="fl-label">Flow</span>
              <FlowName flow={f} onName={(n) => (edit(f.id, (x) => ({ ...x, name: n })), cmd('renameFlow', n))} />
            </div>
            <label className="fl-field">
              <span className="fl-label">Description</span>
              <Desc key={f.id} value={f.description} onSave={(d) => (edit(f.id, (x) => ({ ...x, description: d })), cmd('describe'))} />
            </label>
            <p className="fl-muted">
              {f.kind} · {!f.saved ? 'Never saved' : f.on ? 'On' : 'Off'} · {f.def.trigger ? `${INFO[f.def.trigger.type].name}${summary(f.def.trigger) ? `, ${summary(f.def.trigger)}` : ''}` : 'No trigger'}
            </p>
          </section>
          <section>
            <h3>Owners</h3>
            {f.owners.map((o) => (
              <p key={o} className="fl-row">
                {o}
                {f.owners.length > 1 && o !== ME.name && (
                  <button type="button" className="linkish" onClick={() => edit(f.id, (x) => ({ ...x, owners: x.owners.filter((y) => y !== o) }))}>
                    Remove
                  </button>
                )}
              </p>
            ))}
            <button type="button" className="linkish" onClick={() => setDialog({ k: 'owner', id: f.id })}>
              Add an owner
            </button>
            {f.kind === 'Instant' && (
              <>
                <h3>Run only users</h3>
                {f.runOnly.map((o) => (
                  <p key={o} className="fl-row">
                    {o}
                    <button type="button" className="linkish" onClick={() => edit(f.id, (x) => ({ ...x, runOnly: x.runOnly.filter((y) => y !== o) }))}>
                      Remove
                    </button>
                  </p>
                ))}
                {!f.runOnly.length && <p className="fl-muted">Nobody yet.</p>}
                <button type="button" className="linkish" onClick={() => setDialog({ k: 'runonly', id: f.id })}>
                  Add run only users
                </button>
              </>
            )}
            <h3>Connections</h3>
            {conns.map((c) => (
              <p key={c} className="fl-row">
                {c}
              </p>
            ))}
            {!conns.length && <p className="fl-muted">None yet.</p>}
          </section>
        </div>
        <h3>28-day run history</h3>
        {f.runs.length ? (
          <table className="fl-table runs">
            <thead>
              <tr>
                <th>Start</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {f.runs.map((r) => (
                <tr key={r.id} onClick={() => openRun(f.id, r)}>
                  <td>
                    <button type="button" className="linkish" aria-label={`Open the run of ${localTime(r.at)}, ${r.status}`}>
                      {localTime(r.at)}
                    </button>
                  </td>
                  <td>{r.secs} s</td>
                  <td>
                    <span className={`fl-pill r-${r.status}`}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="fl-muted">This flow hasn’t run yet.</p>
        )}
      </div>
    );
  };

  /* ---------------------------------------------------------------- the whole */

  const escalate = (id: number) => {
    const f = sRef.current.flows.find((x) => x.name === APP_FLOW && x.saved?.trigger?.type === 'papps');
    cmd('escalate', String(id));
    if (!f?.saved) return setAppResult(`Error: '${APP_FLOW}' isn't recognised. Build and save the flow first.`);
    if (!f.on) return setAppResult(`Error: the flow is turned off.`);
    const first = inputsOf(f.saved.trigger)[0];
    if (!first) return setAppResult(`Error: '${APP_FLOW}'.Run takes 0 values, and the app sends 1. Add the FindingID input to the trigger.`);
    const r = start(sRef.current, f.id, manualData(f.saved.trigger, [String(id)]));
    put(r.state);
    const reply = r.run && f.saved ? allSteps(f.saved).filter((s) => s.type === 'respond').map((s) => r.run!.steps[s.id]).find((x) => x?.status === 'Succeeded') : undefined;
    const out = (reply?.output as { body?: Rec } | undefined)?.body?.result;
    setAppResult(r.run?.status === 'Failed' ? 'Error: the flow failed.' : typeof out === 'string' || typeof out === 'number' ? String(out) : 'The flow ran, but sent no Result back.');
    tell(r.run ? [{ flow: f.id, run: r.run }] : []);
  };

  const dlg = (() => {
    if (!dialog) return null;
    const close = () => setDialog(null);
    if (dialog.k === 'new') return <NewFlow kind={dialog.kind} onClose={close} onCreate={(n, t) => newFlow(dialog.kind, n, t)} />;
    if (dialog.k === 'run') {
      const f = flowOf(dialog.id)!;
      return <RunDialog flow={f} onClose={close} onRun={(v) => (setDialog(null), runNow(f.id, manualData(f.saved!.trigger, v), 'manual'))} />;
    }
    if (dialog.k === 'owner' || dialog.k === 'runonly') {
      const f = flowOf(dialog.id)!;
      const isO = dialog.k === 'owner';
      return (
        <PickWho
          title={isO ? 'Add an owner' : 'Add run only users'}
          note={isO ? 'Owners can edit the flow, see its runs and add other owners. A group is better than one person.' : 'They can run the flow with its button, but not open or change it.'}
          taken={isO ? f.owners : f.runOnly}
          onClose={close}
          onPick={(w) => {
            edit(f.id, (x) => (isO ? { ...x, owners: [...x.owners, w] } : { ...x, runOnly: [...x.runOnly, w] }));
            cmd(isO ? 'addOwner' : 'addRunOnly', w);
            setDialog(null);
          }}
        />
      );
    }
    if (dialog.k === 'solution') {
      const free = state.flows.filter((f) => !f.solution && f.saved);
      return (
        <Modal title="Add existing cloud flow" noCancel okLabel="Close" onClose={close} onSubmit={close}>
          {free.map((f) => (
            <p key={f.id} className="fl-row">
              {f.name}
              <button type="button" className="fl-ghost" onClick={() => (edit(f.id, (x) => ({ ...x, solution: SOLUTION })), cmd('addToSolution', f.name), setDialog(null))}>
                Add
              </button>
            </p>
          ))}
          {!free.length && <p>Every saved flow is already in the solution.</p>}
        </Modal>
      );
    }
    const f = flowOf(dialog.id)!;
    return (
      <Modal
        title="Delete flow"
        okLabel="Delete"
        onClose={close}
        onSubmit={() => {
          setDialog(null);
          go({ k: 'flows' });
          put({ ...sRef.current, flows: sRef.current.flows.filter((x) => x.id !== f.id) }, true);
        }}
      >
        <p>Delete {f.name}, with its run history?</p>
      </Modal>
    );
  })();

  const failed = (r: Run) => failedStep(r);
  const banner = page.k === 'run' && run && app === 'flow' ? failed(run) : null;

  return (
    <>
      {ribbonHost ? createPortal(bar, ribbonHost) : null}
      <div className="flo" ref={root} tabIndex={-1} onKeyDown={onKey}>
        {ribbonHost ? null : bar}
        {app === 'flow' ? (
          <div className="fl-main">
            {page.k !== 'edit' && page.k !== 'run' && (
              <nav className="fl-side fl-nav" aria-label="Power Automate">
                {NAV.map(([k, l, icon]) => (
                  <button key={k} type="button" className={page.k === k || (k === 'flows' && page.k === 'details') ? 'on' : ''} onClick={() => (go({ k } as Page), cmd('nav', k))}>
                    {icon} {l}
                    {k === 'approvals' && pending > 0 && <span className="fl-badge">{pending}</span>}
                  </button>
                ))}
              </nav>
            )}
            <div className="fl-content">
              {banner && (
                <div className="fl-failbar" role="alert">
                  <b>{banner.step.name}</b> failed: {banner.result.error?.code}
                </div>
              )}
              {body()}
            </div>
          </div>
        ) : app === 'sp' ? (
          <SharePoint
            world={state.world}
            onSave={(list, item, created) => {
              const s = sRef.current;
              cmd('item', `${list}|${created ? 'new' : 'edit'}`);
              happen({ type: 'item', list, item, created }, { ...s, world: { ...s.world, lists: s.world.lists.map((l) => (l.name !== list ? l : { ...l, items: created ? [...l.items, item] : l.items.map((i) => (i.ID === item.ID ? item : i)) })) } });
            }}
          />
        ) : app === 'outlook' ? (
          <Outlook
            world={state.world}
            onReceive={(m) => {
              const s = sRef.current;
              cmd('receive', m.from);
              happen({ type: 'mail', ...m }, { ...s, world: { ...s.world, mails: [...s.world.mails, { id: newId('m'), from: m.from, to: ME.email, subject: m.subject, body: m.body, at: s.world.now, attachments: m.attachments }] } });
            }}
          />
        ) : app === 'teams' ? (
          <Teams world={state.world} onAnswer={onAnswer} />
        ) : app === 'forms' ? (
          <Forms
            world={state.world}
            onSubmit={(values) => {
              const s = sRef.current;
              const id = s.world.responses.length + 1;
              cmd('formSubmit');
              happen({ type: 'form', id }, { ...s, world: { ...s.world, responses: [...s.world.responses, { id, values, by: ME.email }] } });
            }}
          />
        ) : (
          <GembaApp world={state.world} ready={state.flows.some((f) => f.name === APP_FLOW && f.saved?.trigger?.type === 'papps')} result={appResult} onEscalate={escalate} />
        )}
        {toast && (
          <div className={`fl-toast ${toast.bad ? 'bad' : ''}`} role="status">
            <span>{msgIn(lang, toast.msg)}</span>
            {toast.go && (
              <button type="button" className="linkish" onClick={toast.go}>
                {toast.goLabel}
              </button>
            )}
            <button type="button" className="fl-x" aria-label="Close this message" onClick={() => setToast(null)}>
              ×
            </button>
          </div>
        )}
        {dlg}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ small parts */

function Desc({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(value);
  return <textarea rows={3} value={v} placeholder="Purpose, owner, trigger and data" onKeyDown={(e) => e.stopPropagation()} onChange={(e) => setV(e.target.value)} onBlur={() => v !== value && onSave(v)} />;
}

function FlowName({ flow, onName }: { flow: Flow; onName: (n: string) => void }) {
  const [v, setV] = useState<string | null>(null);
  return (
    <input
      className="fl-flowname"
      type="text"
      aria-label="Flow name"
      title="Click to rename the flow"
      value={v ?? flow.name}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => {
        const n = v?.trim();
        setV(null);
        if (n && n !== flow.name) onName(n);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') setV(null);
        if (!e.ctrlKey) e.stopPropagation();
      }}
    />
  );
}

const STARTERS: Record<Kind, StepType[]> = { Automated: ['spCreated', 'spModified', 'mail', 'form'], Instant: ['manual', 'papps'], Scheduled: ['recurrence'] };

function NewFlow({ kind, onClose, onCreate }: { kind: Kind; onClose: () => void; onCreate: (name: string, t: Step) => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<StepType | null>(kind === 'Scheduled' ? 'recurrence' : null);
  const [n, setN] = useState('1');
  const [freq, setFreq] = useState('Day');
  const [days, setDays] = useState<string[]>([]);
  const [err, setErr] = useState(false);
  const list = STARTERS[kind];
  return (
    <Modal
      title={`Build ${kind === 'Scheduled' ? 'a scheduled' : `an ${kind.toLowerCase()}`} cloud flow`}
      okLabel="Create"
      wide
      onClose={onClose}
      onSubmit={() => {
        if (!type) return setErr(true);
        onCreate(name.trim() || 'Untitled', makeStep(type, INFO[type].name, type === 'recurrence' ? { interval: n || '1', freq, ...(freq === 'Week' && days.length && { days: days.join(',') }) } : {}));
      }}
    >
      <label className="dlg-row">
        <span>Flow name</span>
        <input type="text" value={name} placeholder="Area – what it does" onChange={(e) => setName(e.target.value)} />
      </label>
      {kind === 'Scheduled' ? (
        <>
          <div className="dlg-row">
            <span>Repeat every</span>
            <input type="number" min={1} aria-label="Repeat every" value={n} onChange={(e) => setN(e.target.value)} />
            <select aria-label="Unit" value={freq} onChange={(e) => setFreq(e.target.value)}>
              {['Minute', 'Hour', 'Day', 'Week', 'Month'].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
          {freq === 'Week' && (
            <div className="fl-days">
              {WEEKDAYS.map((d) => (
                <label key={d}>
                  <input type="checkbox" checked={days.includes(d)} onChange={(e) => setDays(WEEKDAYS.filter((x) => (x === d ? e.target.checked : days.includes(x))))} /> {d}
                </label>
              ))}
            </div>
          )}
          <p className="fl-muted">Set the time zone and the hour in the Recurrence card, after you create the flow.</p>
        </>
      ) : (
        <fieldset className="fl-starters">
          <legend>Choose how to trigger this flow</legend>
          {list.map((t) => (
            <label key={t} className={type === t ? 'on' : ''}>
              <input type="radio" name="fl-trigger" checked={type === t} onChange={() => setType(t)} />
              <StepIcon type={t} />
              <span>
                <b>{INFO[t].name}</b>
                <small>{INFO[t].connector}</small>
              </span>
            </label>
          ))}
          {err && !type && <p className="fl-err">Choose a trigger.</p>}
        </fieldset>
      )}
    </Modal>
  );
}

function RunDialog({ flow, onClose, onRun }: { flow: Flow; onClose: () => void; onRun: (v: string[]) => void }) {
  const list = inputsOf(flow.saved?.trigger ?? null);
  const [v, setV] = useState<string[]>(list.map((i) => (i.type === 'Number' ? '129' : '')));
  return (
    <Modal title={`Run flow: ${flow.name}`} okLabel="Run flow" onClose={onClose} onSubmit={() => onRun(v)}>
      {list.map((i, n) => (
        <label key={n} className="dlg-row">
          <span>{i.name}</span>
          <input type={i.type === 'Number' ? 'number' : 'text'} value={v[n]} onChange={(e) => setV(v.map((x, k) => (k === n ? e.target.value : x)))} />
        </label>
      ))}
    </Modal>
  );
}

function PickWho({ title, note, taken, onClose, onPick }: { title: string; note: string; taken: string[]; onClose: () => void; onPick: (w: string) => void }) {
  const free = [...GROUPS, ...PEOPLE].filter((p) => !taken.includes(p));
  const [who, setWho] = useState('');
  return (
    <Modal title={title} okLabel="Add" onClose={onClose} onSubmit={() => who && onPick(who)}>
      <p>{note}</p>
      <label className="dlg-row">
        <span>Person or group</span>
        <select value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="">Choose…</option>
          <optgroup label="Groups">
            {free.filter((f) => GROUPS.includes(f)).map((f) => (
              <option key={f}>{f}</option>
            ))}
          </optgroup>
          <optgroup label="People">
            {free.filter((f) => !GROUPS.includes(f)).map((f) => (
              <option key={f}>{f}</option>
            ))}
          </optgroup>
        </select>
      </label>
    </Modal>
  );
}
