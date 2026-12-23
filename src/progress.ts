/**
 * Progress lives in this browser (localStorage). There is no server: learners move
 * progress between devices, or hand it to a trainer, by exporting a small JSON file.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Workbook } from './engine/types';

export interface TaskProgress {
  done: boolean;
  doneAt?: string;
  hints: number;
  checks: number;
}

export interface Progress {
  app: 'excel-practice-lab';
  version: 1;
  learner: string;
  tasks: Record<string, TaskProgress>;
  /** The module opened most recently, for "Continue where you left off". */
  last?: string;
  updatedAt: string;
}

const KEY = 'epl:progress:v1';

const empty = (): Progress => ({
  app: 'excel-practice-lab',
  version: 1,
  learner: '',
  tasks: {},
  updatedAt: new Date().toISOString(),
});

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const p = JSON.parse(raw) as Progress;
    return p.app === 'excel-practice-lab' && p.version === 1 ? p : empty();
  } catch {
    return empty();
  }
}

export const taskKey = (moduleId: string, taskId: string) => `${moduleId}.${taskId}`;

/** What a reset cleared, kept so it can be undone. */
export interface ResetSnapshot {
  /** The modules reset, or null for all of them. */
  ids: string[] | null;
  progress: Progress;
  /** Saved practice files (localStorage key and value) that were removed. */
  files: [string, string][];
}

const inScope = (ids: string[] | null, moduleId: string) => !ids || ids.includes(moduleId);

/** Progress with the ticks and hint counts of some modules cleared (null: of every module). */
export function clearModules(p: Progress, ids: string[] | null): Progress {
  const tasks = ids ? Object.fromEntries(Object.entries(p.tasks).filter(([k]) => !inScope(ids, k.slice(0, k.indexOf('.'))))) : {};
  const last = p.last && inScope(ids, p.last) ? undefined : p.last;
  return { ...p, tasks, last, updatedAt: new Date().toISOString() };
}

/** Put back what a reset cleared. Ticks earned since the reset stay. */
export function restoreModules(cur: Progress, snap: ResetSnapshot): Progress {
  return { ...cur, tasks: { ...cur.tasks, ...snap.progress.tasks }, last: cur.last ?? snap.progress.last, updatedAt: new Date().toISOString() };
}

/** The saved practice files of some modules (null: of every module). */
function practiceFiles(ids: string[] | null): [string, string][] {
  const out: [string, string][] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith('epl:wb:')) continue;
      if (inScope(ids, k.split(':')[2])) out.push([k, localStorage.getItem(k) ?? '']);
    }
  } catch {
    /* storage blocked */
  }
  return out;
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      /* storage full or blocked: progress just won't persist */
    }
  }, [progress]);

  const update = useCallback((k: string, fn: (t: TaskProgress) => TaskProgress) => {
    setProgress((p) => {
      const cur = p.tasks[k] ?? { done: false, hints: 0, checks: 0 };
      return { ...p, tasks: { ...p.tasks, [k]: fn(cur) }, updatedAt: new Date().toISOString() };
    });
  }, []);

  const setLearner = useCallback(
    (learner: string) => setProgress((p) => ({ ...p, learner, updatedAt: new Date().toISOString() })),
    [],
  );

  const replace = useCallback((p: Progress) => setProgress(p), []);

  const cur = useRef(progress);
  cur.current = progress;
  /** The last reset, until it is undone or dismissed. */
  const [undoable, setUndoable] = useState<ResetSnapshot | null>(null);
  /** Bumped on every reset and undo, so an open module page reloads its practice file. */
  const [epoch, setEpoch] = useState(0);

  /** Clear ticks, hint counts and saved practice files: of the given modules, or of everything (null). */
  const reset = useCallback((ids: string[] | null) => {
    const files = practiceFiles(ids);
    try {
      for (const [k] of files) localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
    setUndoable({ ids, progress: cur.current, files });
    setProgress((p) => clearModules(p, ids));
    setEpoch((e) => e + 1);
  }, []);

  const undoReset = useCallback(() => {
    if (!undoable) return;
    try {
      for (const [k, v] of undoable.files) localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
    setProgress((p) => restoreModules(p, undoable));
    setUndoable(null);
    setEpoch((e) => e + 1);
  }, [undoable]);

  const dismissReset = useCallback(() => setUndoable(null), []);

  /** Remember the module just opened. */
  const visit = useCallback((id: string) => setProgress((p) => (p.last === id ? p : { ...p, last: id })), []);

  return { progress, update, setLearner, replace, visit, resets: { reset, undoReset, dismissReset, undoable, epoch } };
}

export type Resets = ReturnType<typeof useProgress>['resets'];

export function exportProgress(p: Progress) {
  const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const who = p.learner.trim().replace(/[^\w-]+/g, '-') || 'learner';
  a.href = url;
  a.download = `knowvia-progress-${who}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Merge an imported file into current progress: a task done in either copy stays done. */
export function mergeProgress(cur: Progress, incoming: unknown): Progress {
  const p = incoming as Partial<Progress>;
  if (!p || p.app !== 'excel-practice-lab' || typeof p.tasks !== 'object')
    throw new Error('This file is not a Knowvia progress file.');
  const tasks = { ...cur.tasks };
  for (const [k, t] of Object.entries(p.tasks ?? {})) {
    const mine = tasks[k];
    tasks[k] = {
      done: !!(mine?.done || t.done),
      doneAt: mine?.doneAt ?? t.doneAt,
      hints: Math.max(mine?.hints ?? 0, t.hints ?? 0),
      checks: Math.max(mine?.checks ?? 0, t.checks ?? 0),
    };
  }
  return { ...cur, learner: cur.learner || p.learner || '', last: cur.last ?? p.last, tasks, updatedAt: new Date().toISOString() };
}

/* ------------------------------------------------ saved practice workbooks */

const wbKey = (id: string, version: number) => `epl:wb:${id}:v${version}`;

/** The saved practice workbook (Excel) or document (Word) of a module. */
/** What the learner did in the practice file: some checks look at the steps, not only the result. */
const logKey = (id: string, version: number) => `${wbKey(id, version)}:log`;

export function loadLog<T>(id: string, version: number): T[] {
  try {
    const l: unknown = JSON.parse(localStorage.getItem(logKey(id, version)) ?? '[]');
    return Array.isArray(l) ? (l as T[]) : [];
  } catch {
    return [];
  }
}

export function saveLog(id: string, version: number, log: unknown[]) {
  try {
    localStorage.setItem(logKey(id, version), JSON.stringify(log));
  } catch {
    /* ignore */
  }
}

export function loadWorkbook<T = Workbook>(id: string, version: number): T | null {
  try {
    const raw = localStorage.getItem(wbKey(id, version));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveWorkbook(id: string, version: number, wb: unknown) {
  try {
    localStorage.setItem(wbKey(id, version), JSON.stringify(wb));
  } catch {
    /* ignore */
  }
}

export function clearWorkbook(id: string, version: number) {
  localStorage.removeItem(wbKey(id, version));
  localStorage.removeItem(logKey(id, version));
}
