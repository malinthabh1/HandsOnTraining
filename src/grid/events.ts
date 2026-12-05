import type { Pt, Rng } from '../engine/types';

export type EditVia =
  | 'type'
  | 'ctrlEnter'
  | 'paste'
  | 'pasteValues'
  | 'autofill'
  | 'flashfill'
  | 'convert'
  | 'ignore'
  | 'clear'
  | 'format'
  | 'fillDown'
  | 'fillRight'
  | 'replace'
  | 'sort'
  | 'dedupe'
  | 'table'
  | 'undo';

/** Everything the learner does that a task might want to check. */
export type GridEvent =
  | { type: 'nav'; combo: string; sheet: string; to: Pt; sel: Rng }
  | { type: 'sheet'; sheet: string; via: 'key' | 'click' }
  | { type: 'namebox'; sheet: string; target: string }
  | { type: 'edit'; sheet: string; range: Rng; via: EditVia }
  /** A ribbon / dialog command such as sort, filter, preview, share, gotoSpecial */
  | { type: 'cmd'; sheet: string; name: string; detail?: string };
