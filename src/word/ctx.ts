/**
 * What a Word task's check sees: the document model, the commands the learner ran and quiz answers.
 */
import { paras, textOf, type Para, type Run, type WordDoc } from './model';

/** People the practice @mentions and shares with (no real addresses). */
export const PEOPLE = ['Kasun Perera', 'Rania Haddad', 'Nimal Silva', 'Ayesha Fernando', 'Partner'];

export type SelectKind = 'word' | 'line' | 'sentence' | 'paragraph' | 'all';

export type WordEvent =
  /** A ribbon, dialog or pane command (see WordEditor's run/log calls) */
  | { type: 'cmd'; name: string; detail?: string }
  /** A navigation key such as Ctrl+End */
  | { type: 'key'; combo: string }
  /** A selection made with the mouse or keyboard */
  | { type: 'select'; kind: SelectKind };

export interface WordCtx {
  doc: WordDoc;
  log: WordEvent[];
  /** Quiz answers: key `${taskId}:${question index}` → option index */
  answers: Record<string, number>;
}

export const makeWordCtx = (doc: WordDoc, log: WordEvent[], answers: Record<string, number> = {}): WordCtx => ({ doc, log, answers });

/** Commands of one name the learner ran. */
export const wcmds = (log: WordEvent[], name: string) => log.filter((e): e is Extract<WordEvent, { type: 'cmd' }> => e.type === 'cmd' && e.name === name);

export const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

/** The first paragraph whose text contains (or matches) this. */
export function findPara(doc: WordDoc, what: string | RegExp): Para | undefined {
  return paras(doc).find((p) => (typeof what === 'string' ? norm(textOf(p.runs)).includes(what) : what.test(textOf(p.runs))));
}

export const blockIndex = (doc: WordDoc, p: Para | undefined) => (p ? doc.blocks.indexOf(p) : -1);

/** True when every character of `what` inside the paragraph is formatted as `test` says. */
export function formatted(runs: Run[], what: string, test: (r: Run) => boolean): boolean {
  const live = runs.filter((r) => !r.del);
  const text = live.map((r) => r.t).join('');
  const at = text.indexOf(what);
  if (at < 0) return false;
  let pos = 0;
  for (const r of live) {
    const s = pos;
    pos += r.t.length;
    if (pos <= at || s >= at + what.length) continue;
    if (!test(r)) return false;
  }
  return true;
}
