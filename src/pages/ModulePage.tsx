import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { courseOf, nextModule, numLabel } from '../course';
import { makeCtx, type CourseModule, type Task } from '../course/types';
import type { Workbook } from '../engine/types';
import Grid from '../grid/Grid';
import type { GridEvent } from '../grid/events';
import { localize, msgIn } from '../i18n/course';
import LangSwitch from '../i18n/LangSwitch';
import { useLang, useT } from '../i18n/lang';
import { clearWorkbook, loadWorkbook, saveWorkbook, taskKey, type Progress, type TaskProgress } from '../progress';
import { Keys, Rich } from '../ui/Rich';

interface Props {
  mod: CourseModule;
  progress: Progress;
  update: (k: string, fn: (t: TaskProgress) => TaskProgress) => void;
}

interface Feedback {
  id: string;
  pass: boolean;
  msg?: string;
}

const MAX_UNDO = 100;
const MAX_LOG = 400;

export default function ModulePage({ mod: modEn, progress, update }: Props) {
  const lang = useLang();
  const t = useT();
  const tr = t;
  const mod = localize(modEn, lang);
  const [wb, setWb] = useState<Workbook>(() => loadWorkbook(mod.id, mod.version) ?? mod.build());
  const wbRef = useRef(wb);
  wbRef.current = wb;
  const undoStack = useRef<Workbook[]>([]);
  const redoStack = useRef<Workbook[]>([]);
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const [log, setLog] = useState<GridEvent[]>([]);
  const isDone = (t: Task) => !!progress.tasks[taskKey(mod.id, t.id)]?.done;
  const [taskId, setTaskId] = useState(() => (mod.tasks.find((t) => !isDone(t)) ?? mod.tasks[0]).id);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hintsShown, setHintsShown] = useState<Record<string, number>>({});
  const [learnOpen, setLearnOpen] = useState(true);
  const [ribbonHost, setRibbonHost] = useState<HTMLDivElement | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const task = mod.tasks.find((t) => t.id === taskId)!;
  const doneCount = mod.tasks.filter(isDone).length;
  const allDone = doneCount === mod.tasks.length;
  const nextEn = nextModule(mod);
  const next = nextEn && localize(nextEn, lang);

  // Save the practice workbook so a refresh doesn't lose work.
  useEffect(() => {
    const t = setTimeout(() => saveWorkbook(mod.id, mod.version, wb), 300);
    return () => clearTimeout(t);
  }, [wb, mod.id, mod.version]);

  // Live checking: tasks tick themselves off as soon as they're right.
  useEffect(() => {
    const ctx = makeCtx(wb, log, answers);
    for (const t of mod.tasks) {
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

  function onChange(nextWb: Workbook, undoable: boolean) {
    if (undoable) {
      undoStack.current.push(wbRef.current);
      if (undoStack.current.length > MAX_UNDO) undoStack.current.shift();
      redoStack.current = [];
    }
    wbRef.current = nextWb;
    setWb(nextWb);
  }

  function onEvent(e: GridEvent) {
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

  function pickTask(t: Task) {
    setTaskId(t.id);
    setFeedback(null);
    const idx = wbRef.current.sheets.findIndex((s) => s.name === t.sheet);
    if (idx >= 0 && idx !== wbRef.current.active) onChange({ ...wbRef.current, active: idx }, false);
    // Hand the keyboard back to the grid so shortcuts work straight away.
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.kb-sink')?.focus({ preventScroll: true }));
  }

  const nextOpen = (after: Task) => {
    const i = mod.tasks.indexOf(after);
    return [...mod.tasks.slice(i + 1), ...mod.tasks.slice(0, i)].find((t) => !isDone(t));
  };

  function check() {
    const r = task.check(makeCtx(wb, log, answers));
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
    if (!confirm(t('Reset the practice sheets for this module? Your ticked tasks stay ticked.'))) return;
    clearWorkbook(mod.id, mod.version);
    const fresh = mod.build();
    undoStack.current = [];
    redoStack.current = [];
    setLog([]);
    setFeedback(null);
    wbRef.current = fresh;
    setWb(fresh);
  }

  const sheetOf = useMemo(() => new Set(wb.sheets.map((s) => s.name)), [wb.sheets]);

  return (
    <div className="mod">
      <header className="topbar">
        <a className="back" href={`#/${courseOf(mod)}`}>
          {t('← All modules')}
        </a>
        <div className="mod-title">
          <span className="mod-num">{t(numLabel(mod), { n: mod.num })}</span> {mod.title}
        </div>
        <div className="pill" aria-label={t('{done} of {total} tasks done', { done: doneCount, total: mod.tasks.length })}>
          <span className="pill-bar" style={{ width: `${(doneCount / mod.tasks.length) * 100}%` }} />
          <span className="pill-text">
            {t('{done}/{total} tasks', { done: doneCount, total: mod.tasks.length })}
          </span>
        </div>
        <LangSwitch />
        <button className="ghost" onClick={reset}>
          {t('Reset sheets')}
        </button>
      </header>

      <div className="ribbon-host" ref={setRibbonHost} />

      <div className="small-screen-note">{t('Practice works best on a computer with a keyboard and mouse.')}</div>

      <div className={`mod-body ${learnOpen ? '' : 'learn-closed'}`}>
        <aside className="learn" aria-label={t('Learn')}>
          <button className="learn-toggle" onClick={() => setLearnOpen((o) => !o)} aria-expanded={learnOpen}>
            {learnOpen ? t('‹ Hide notes') : <span aria-label={t('Show notes')}>›</span>}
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

        <main className="practice">
          <Grid
            wb={wb}
            onChange={onChange}
            onEvent={onEvent}
            onUndo={undo}
            onRedo={redo}
            canUndo={undoStack.current.length > 0}
            canRedo={redoStack.current.length > 0}
            ribbonHost={ribbonHost}
            title={t(mod.course === 'advanced' ? 'Advanced {n} practice – {sheet}' : 'Module {n} practice – {sheet}', { n: mod.num, sheet: wb.sheets[wb.active]?.name ?? '' })}
          />
        </main>

        <aside className="tasks" aria-label={t('Practice tasks')}>
          <h2>{t('Practice tasks')}</h2>
          <p className="tasks-sub">{t('About {n} minutes. Pick a task to open its sheet.', { n: mod.minutes })}</p>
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
            {mod.tasks.map((t, i) => {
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
                      {sheetOf.has(t.sheet) && <div className="task-sheet">{tr('Sheet: {name}', { name: t.sheet })}</div>}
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
        </aside>
      </div>
    </div>
  );
}
