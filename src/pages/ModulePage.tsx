import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { loadFlowEditor, loadGrid, loadPaEditor, loadPbiEditor, loadPcEditor, loadPptEditor, loadWordEditor } from '../chunks';
import { appOf, COURSES, courseOf, nextModule, numLabel } from '../course';
import { makeCtx, type AnyModule, type Task } from '../course/types';
import type { Workbook } from '../engine/types';
import type { GridEvent } from '../grid/events';
import { paneKeys } from './paneKeys';
import { localize, msgIn } from '../i18n/course';
import LangSwitch from '../i18n/LangSwitch';
import { useLang, useT } from '../i18n/lang';
import { clearWorkbook, loadLog, loadWorkbook, saveLog, saveWorkbook, taskKey, type Progress, type Resets, type TaskProgress } from '../progress';
import ResetNote from '../ui/ResetNote';
import { Keys, Rich } from '../ui/Rich';
import { makeWordCtx, type WordEvent } from '../word/ctx';
import type { WordDoc } from '../word/model';
import { makePptCtx, type PptEvent } from '../ppt/ctx';
import type { Deck } from '../ppt/model';
import { makePbiCtx, type PbiEvent } from '../pbi/ctx';
import type { Pbix } from '../pbi/model';
import { makePaCtx, type PaEvent } from '../pa/ctx';
import type { PaApp } from '../pa/model';
import { makeFlowCtx, type FlowEvent } from '../flow/ctx';
import type { PfState } from '../flow/model';
import { makePcCtx, type PcEvent } from '../pc/ctx';
import type { PcState } from '../pc/model';

const Grid = lazy(loadGrid);
const WordEditor = lazy(loadWordEditor);
const PptEditor = lazy(loadPptEditor);
const PbiEditor = lazy(loadPbiEditor);
const PaEditor = lazy(loadPaEditor);
const FlowEditor = lazy(loadFlowEditor);
const PcDesktop = lazy(loadPcEditor);

interface Props {
  mod: AnyModule;
  progress: Progress;
  update: (k: string, fn: (t: TaskProgress) => TaskProgress) => void;
  resets: Resets;
}

interface Feedback {
  id: string;
  pass: boolean;
  msg?: string;
}

const MAX_UNDO = 100;
const MAX_LOG = 400;

/** The practice file of a module: a workbook (Excel), a document (Word), a presentation (PowerPoint), a report (Power BI), an app (Power Apps) or flows (Power Automate). */
type Data = Workbook | WordDoc | Deck | Pbix | PaApp | PfState | PcState;
type AnyEvent = GridEvent | WordEvent | PptEvent | PbiEvent | PaEvent | FlowEvent | PcEvent;

export default function ModulePage({ mod: modEn, progress, update, resets }: Props) {
  const lang = useLang();
  const t = useT();
  const tr = t;
  const mod = localize(modEn, lang);
  const isWord = mod.app === 'word';
  const isPpt = mod.app === 'ppt';
  const isPbi = mod.app === 'pbi';
  const isPa = mod.app === 'pa';
  const isFlow = mod.app === 'flow';
  const isPc = mod.app === 'pc';
  /** Word and PowerPoint practise in one file, with no sheets to pick. */
  const isDoc = isWord || isPpt || isPbi || isPa || isFlow || isPc;
  const [wb, setWb] = useState<Data>(() => loadWorkbook<Data>(mod.id, mod.version) ?? mod.build());
  const wbRef = useRef(wb);
  wbRef.current = wb;
  const undoStack = useRef<Data[]>([]);
  const redoStack = useRef<Data[]>([]);
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const [log, setLog] = useState<AnyEvent[]>(() => loadLog<AnyEvent>(mod.id, mod.version));
  const tasks = mod.tasks as Task<unknown>[];
  const ctxOf = (d: Data, l: AnyEvent[], a: Record<string, number>): unknown =>
    isPc ? makePcCtx(d as PcState, l as PcEvent[], a) : isFlow ? makeFlowCtx(d as PfState, l as FlowEvent[], a) : isPa ? makePaCtx(d as PaApp, l as PaEvent[], a) : isPbi ? makePbiCtx(d as Pbix, l as PbiEvent[], a) : isPpt ? makePptCtx(d as Deck, l as PptEvent[], a) : isWord ? makeWordCtx(d as WordDoc, l as WordEvent[], a) : makeCtx(d as Workbook, l as GridEvent[], a);
  const isDone = (t: Task<unknown>) => !!progress.tasks[taskKey(mod.id, t.id)]?.done;
  const [taskId, setTaskId] = useState(() => (tasks.find((t) => !isDone(t)) ?? tasks[0]).id);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hintsShown, setHintsShown] = useState<Record<string, number>>({});
  // On a narrower screen the notes would cover or squeeze the practice, so they start closed.
  const [learnOpen, setLearnOpen] = useState(() => window.innerWidth <= 820 || window.innerWidth > (isPc || isPbi || isPa || isFlow ? 1500 : 1100));
  const [ribbonHost, setRibbonHost] = useState<HTMLDivElement | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const task = tasks.find((t) => t.id === taskId)!;
  const doneCount = tasks.filter(isDone).length;
  const allDone = doneCount === tasks.length;
  const nextEn = nextModule(mod);
  const next = nextEn && localize(nextEn, lang);

  /** The save that is still waiting for its timer. */
  const pending = useRef<(() => void) | null>(null);

  // Save the practice workbook so a refresh doesn't lose work.
  useEffect(() => {
    const save = () => {
      saveWorkbook(mod.id, mod.version, wb);
      saveLog(mod.id, mod.version, log);
      pending.current = null;
    };
    pending.current = save;
    const t = setTimeout(save, 300);
    return () => clearTimeout(t);
  }, [wb, log, mod.id, mod.version]);

  // Leaving the module or closing the tab saves the last edit straight away.
  useEffect(() => {
    const flush = () => pending.current?.();
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => paneKeys(e, isPc || isPa || isFlow);
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [isPc, isPa, isFlow]);

  // Live checking: tasks tick themselves off as soon as they're right.
  useEffect(() => {
    const ctx = ctxOf(wb, log, answers);
    for (const t of tasks) {
      const k = taskKey(mod.id, t.id);
      if (progress.tasks[k]?.done) continue;
      let ok = false;
      try {
        ok = t.check(ctx).pass;
      } catch {
        ok = false;
      }
      if (ok) {
        update(k, (p) => ({ ...p, done: true, doneAt: new Date().toISOString() }));
        if (t.id === taskId) setFeedback({ id: t.id, pass: true });
      }
    }
  }, [wb, log, answers]); // eslint-disable-line react-hooks/exhaustive-deps

  function onChange(nextWb: Data, undoable: boolean) {
    if (undoable) {
      undoStack.current.push(wbRef.current);
      if (undoStack.current.length > MAX_UNDO) undoStack.current.shift();
      redoStack.current = [];
    }
    wbRef.current = nextWb;
    setWb(nextWb);
  }

  function onEvent(e: AnyEvent) {
    setLog((l) => (l.length >= MAX_LOG ? [...l.slice(-MAX_LOG / 2), e] : [...l, e]));
  }

  function undo() {
    const prev = undoStack.current.pop();
    if (!prev) return;
    redoStack.current.push(wbRef.current);
    wbRef.current = prev;
    setWb(prev);
    rerender();
  }

  function redo() {
    const nxt = redoStack.current.pop();
    if (!nxt) return;
    undoStack.current.push(wbRef.current);
    wbRef.current = nxt;
    setWb(nxt);
    rerender();
  }

  function pickTask(t: Task<unknown>) {
    setTaskId(t.id);
    setFeedback(null);
    if (isDoc) return;
    const cur = wbRef.current as Workbook;
    const idx = cur.sheets.findIndex((s) => s.name === t.sheet);
    if (idx >= 0 && idx !== cur.active) onChange({ ...cur, active: idx }, false);
    // Hand the keyboard back to the grid so shortcuts work straight away.
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.kb-sink')?.focus({ preventScroll: true }));
  }

  const nextOpen = (after: Task<unknown>) => {
    const i = tasks.indexOf(after);
    return [...tasks.slice(i + 1), ...tasks.slice(0, i)].find((t) => !isDone(t));
  };

  function check() {
    const r = task.check(ctxOf(wb, log, answers));
    update(taskKey(mod.id, task.id), (p) => ({
      ...p,
      checks: p.checks + 1,
      done: p.done || r.pass,
      doneAt: p.doneAt ?? (r.pass ? new Date().toISOString() : undefined),
    }));
    setFeedback({ id: task.id, ...r });
  }

  function hint() {
    const shown = hintsShown[task.id] ?? 0;
    if (shown >= task.hints.length) return;
    setHintsShown({ ...hintsShown, [task.id]: shown + 1 });
    update(taskKey(mod.id, task.id), (p) => ({ ...p, hints: p.hints + 1 }));
  }

  function reset() {
    if (!confirm(t(isPc ? 'Reset the practice computer for this module? Your ticked tasks stay ticked.' : isFlow ? 'Reset the practice flows for this module? Your ticked tasks stay ticked.' : isPa ? 'Reset the practice app for this module? Your ticked tasks stay ticked.' : isPbi ? 'Reset the practice report for this module? Your ticked tasks stay ticked.' : isPpt ? 'Reset the practice presentation for this module? Your ticked tasks stay ticked.' : isWord ? 'Reset the practice document for this module? Your ticked tasks stay ticked.' : 'Reset the practice sheets for this module? Your ticked tasks stay ticked.'))) return;
    clearWorkbook(mod.id, mod.version);
    const fresh = mod.build();
    undoStack.current = [];
    redoStack.current = [];
    setLog([]);
    setFeedback(null);
    wbRef.current = fresh;
    setWb(fresh);
  }

  /** Ticks or hint counts to clear in this module. */
  const hasProgress = tasks.some((t) => progress.tasks[taskKey(mod.id, t.id)]);

  function resetProgress() {
    if (!confirm(t('Reset your progress in this module? Its ticked tasks and hint counts are cleared, and the practice starts again from the beginning.'))) return;
    pending.current = null;
    resets.reset([mod.id]);
  }

  const sheets = isDoc ? null : (wb as Workbook).sheets;
  const sheetOf = useMemo(() => new Set((sheets ?? []).map((s) => s.name)), [sheets]);

  return (
    <div className={`mod theme-${appOf(mod)}`}>
      <header className="topbar">
        <a className="back" href={`#/${courseOf(mod)}`}>
          {t('← {course}', { course: t(COURSES.find((c) => c.id === courseOf(mod))?.title ?? '') })}
        </a>
        <div className="mod-title">
          <span className="mod-num">{t(numLabel(mod), { n: mod.num })}</span> {mod.title}
        </div>
        <div className="pill" aria-label={t('{done} of {total} tasks done', { done: doneCount, total: tasks.length })}>
          <span className="pill-bar" style={{ width: `${(doneCount / tasks.length) * 100}%` }} />
          <span className="pill-text">
            {t('{done}/{total} tasks', { done: doneCount, total: tasks.length })}
          </span>
        </div>
        <LangSwitch />
        <button className="ghost" onClick={reset}>
          {t(isPc ? 'Reset computer' : isFlow ? 'Reset flows' : isPa ? 'Reset app' : isPbi ? 'Reset report' : isPpt ? 'Reset presentation' : isWord ? 'Reset document' : 'Reset sheets')}
        </button>
      </header>

      <div className="ribbon-host" ref={setRibbonHost} />

      <div className="small-screen-note">{t('Practice works best on a computer with a keyboard and mouse.')}</div>

      <div className={`mod-body ${learnOpen ? '' : 'learn-closed'}`}>
        <aside className="learn" aria-label={t('Learn')}>
          <button className="learn-toggle" onClick={() => setLearnOpen((o) => !o)} aria-expanded={learnOpen}>
            {learnOpen ? t('‹ Hide notes') : t('Show notes')}
          </button>
          {learnOpen && (
            <div className="learn-scroll">
              <h2>{t('Learn')}</h2>
              {mod.learn.map((s, si) => (
                <section key={si} className="learn-sec">
                  <h3>{s.title}</h3>
                  {s.body?.map((p, i) => (
                    <p key={i}>
                      <Rich text={p} />
                    </p>
                  ))}
                  {s.table && (
                    <table className="learn-table">
                      <thead>
                        <tr>
                          {s.table.head.map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.table.rows.map((r, i) => (
                          <tr key={i}>
                            {r.map((c, j) => (
                              <td key={j}>{c}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  {s.keys && (
                    <dl className="shortcuts">
                      {s.keys.map(([k, d]) => (
                        <div key={k}>
                          <dt>
                            {k.split(/\s{2}or\s{2}|\s\/\s(?=[A-Z])/).map((part, i) => (
                              <span key={i}>
                                {i > 0 && <span className="or"> / </span>}
                                <Keys combo={part} />
                              </span>
                            ))}
                          </dt>
                          <dd>{d}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {s.tip && (
                    <p className="tip">
                      <Rich text={s.tip} />
                    </p>
                  )}
                </section>
              ))}
            </div>
          )}
        </aside>

        <main className={`practice ${isDoc ? 'practice-word' : ''}`}>
          <Suspense fallback={<div className="page-loading" role="status">{t('Loading the practice…')}</div>}>
          {isPc ? (
            <PcDesktop
              pc={wb as PcState}
              onChange={onChange}
              onEvent={onEvent}
              onUndo={undo}
              onRedo={redo}
              canUndo={undoStack.current.length > 0}
              canRedo={redoStack.current.length > 0}
              ribbonHost={ribbonHost}
              title={t(`${numLabel(mod)} practice`, { n: mod.num })}
            />
          ) : isFlow ? (
            <FlowEditor
              state={wb as PfState}
              onChange={onChange}
              onEvent={onEvent}
              onUndo={undo}
              onRedo={redo}
              canUndo={undoStack.current.length > 0}
              canRedo={redoStack.current.length > 0}
              ribbonHost={ribbonHost}
              title={t('Power Automate {n} practice', { n: mod.num })}
            />
          ) : isPa ? (
            <PaEditor
              app={wb as PaApp}
              onChange={onChange}
              onEvent={onEvent}
              onUndo={undo}
              onRedo={redo}
              canUndo={undoStack.current.length > 0}
              canRedo={redoStack.current.length > 0}
              ribbonHost={ribbonHost}
              title={t('Power Apps {n} practice', { n: mod.num })}
            />
          ) : isPbi ? (
            <PbiEditor
              pbix={wb as Pbix}
              onChange={onChange}
              onEvent={onEvent}
              onUndo={undo}
              onRedo={redo}
              canUndo={undoStack.current.length > 0}
              canRedo={redoStack.current.length > 0}
              ribbonHost={ribbonHost}
              title={t('Power BI {n} practice', { n: mod.num })}
            />
          ) : isPpt ? (
            <PptEditor
              deck={wb as Deck}
              onChange={onChange}
              onEvent={onEvent}
              onUndo={undo}
              onRedo={redo}
              canUndo={undoStack.current.length > 0}
              canRedo={redoStack.current.length > 0}
              ribbonHost={ribbonHost}
              title={t(`${numLabel(mod)} practice`, { n: mod.num })}
            />
          ) : isWord ? (
            <WordEditor
              doc={wb as WordDoc}
              onChange={onChange}
              onEvent={onEvent}
              onUndo={undo}
              onRedo={redo}
              canUndo={undoStack.current.length > 0}
              canRedo={redoStack.current.length > 0}
              ribbonHost={ribbonHost}
              title={t(`${numLabel(mod)} practice`, { n: mod.num })}
            />
          ) : (
            <Grid
              wb={wb as Workbook}
              onChange={onChange}
              onEvent={onEvent}
              onUndo={undo}
              onRedo={redo}
              canUndo={undoStack.current.length > 0}
              canRedo={redoStack.current.length > 0}
              ribbonHost={ribbonHost}
              title={t(mod.course === 'advanced' ? 'Advanced {n} practice – {sheet}' : 'Module {n} practice – {sheet}', { n: mod.num, sheet: (wb as Workbook).sheets[(wb as Workbook).active]?.name ?? '' })}
            />
          )}
          </Suspense>
        </main>

        <aside className="tasks" aria-label={t('Practice tasks')}>
          <h2>{t('Practice tasks')}</h2>
          <p className="sr-only">{t('Press F6 to move between the practice, the tasks and the page header.')}</p>
          <p className="tasks-sub">{t(isDoc ? 'About {n} minutes. Tasks tick themselves off as you work.' : 'About {n} minutes. Pick a task to open its sheet.', { n: mod.minutes })}</p>
          <ResetNote resets={resets} text="Your progress in this module was reset." />
          {allDone && (
            <div className="complete">
              <strong>{t('Module complete!')}</strong>
              <span>{t('Every task checked off.')}</span>
              {next?.available ? (
                <a className="btn" href={`#/${next.id}`}>
                  {t('Next: {title} →', { title: next.title })}
                </a>
              ) : (
                <a className="btn" href={`#/${courseOf(mod)}`}>
                  {t('Back to modules')}
                </a>
              )}
            </div>
          )}
          <ol className="task-list">
            {tasks.map((t, i) => {
              const done = isDone(t);
              const open = t.id === taskId;
              const shown = hintsShown[t.id] ?? 0;
              const fb = feedback?.id === t.id ? feedback : null;
              return (
                <li key={t.id} className={`task ${done ? 'done' : ''} ${open ? 'open' : ''}`}>
                  <button className="task-head" onClick={() => pickTask(t)} aria-expanded={open}>
                    <span className="tick" aria-hidden>
                      {done ? '✓' : i + 1}
                    </span>
                    <span className="task-title">{t.title}</span>
                    {done && <span className="sr-only">{tr('(done)')}</span>}
                  </button>
                  {open && (
                    <div className="task-body">
                      {t.sheet && sheetOf.has(t.sheet) && <div className="task-sheet">{tr('Sheet: {name}', { name: t.sheet })}</div>}
                      <ol className="steps">
                        {t.steps.map((s, j) => (
                          <li key={j}>
                            <Rich text={s} />
                          </li>
                        ))}
                      </ol>
                      {t.quiz && (
                        <div className="quiz">
                          {t.quiz.map((q, qi) => {
                            const k = `${t.id}:${qi}`;
                            const picked = answers[k];
                            return (
                              <fieldset key={qi} className="quiz-q">
                                <legend>
                                  {qi + 1}. <Rich text={q.q} />
                                </legend>
                                {q.options.map((o, oi) => (
                                  <label
                                    key={oi}
                                    className={`quiz-opt ${picked === oi ? (oi === q.answer ? 'right' : 'wrong') : ''}`}
                                  >
                                    <input
                                      type="radio"
                                      name={k}
                                      checked={picked === oi}
                                      onChange={() => setAnswers((a) => ({ ...a, [k]: oi }))}
                                    />{' '}
                                    <Rich text={o} />
                                  </label>
                                ))}
                                {picked !== undefined && (
                                  <p className={`quiz-why ${picked === q.answer ? 'right' : 'wrong'}`}>
                                    {picked === q.answer ? tr('Correct. ') : tr('Not quite. ')}
                                    <Rich text={q.why} />
                                  </p>
                                )}
                              </fieldset>
                            );
                          })}
                        </div>
                      )}
                      {shown > 0 && (
                        <ul className="hints">
                          {t.hints.slice(0, shown).map((h, j) => (
                            <li key={j}>
                              <Rich text={h} />
                            </li>
                          ))}
                        </ul>
                      )}
                      {fb && (
                        <div className={`feedback ${fb.pass ? 'pass' : 'fail'}`} role="status">
                          {fb.pass ? (
                            <>
                              <strong>{tr('Nice work.')}</strong> <Rich text={t.success} />
                              {nextOpen(t) && (
                                <button className="next-task" onClick={() => pickTask(nextOpen(t)!)}>
                                  {tr('Next task: {title} →', { title: nextOpen(t)!.title })}
                                </button>
                              )}
                            </>
                          ) : (
                            msgIn(lang, fb.msg ?? '', mod.id)
                          )}
                        </div>
                      )}
                      {!fb && done && (
                        <div className="feedback pass">
                          <strong>{tr('Done.')}</strong> <Rich text={t.success} />
                        </div>
                      )}
                      <div className="task-actions">
                        <button className="btn" onClick={check}>
                          {tr('Check')}
                        </button>
                        <button className="ghost" onClick={hint} disabled={shown >= t.hints.length}>
                          {shown >= t.hints.length ? tr('No more hints') : tr('Hint ({n}/{total})', { n: shown + 1, total: t.hints.length })}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="reset-foot">
            <button type="button" className="ghost sm danger" onClick={resetProgress} disabled={!hasProgress}>
              {t('Reset progress in this module')}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
