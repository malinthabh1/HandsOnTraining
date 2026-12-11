/**
 * Progress lives in this browser (localStorage). There is no server: learners move
 * progress between devices, or hand it to a trainer, by exporting a small JSON file.
 */
import { useCallback, useEffect, useState } from 'react';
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

  /** Remember the module just opened. */
  const visit = useCallback((id: string) => setProgress((p) => (p.last === id ? p : { ...p, last: id })), []);

  return { progress, update, setLearner, replace, visit };
}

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
}
