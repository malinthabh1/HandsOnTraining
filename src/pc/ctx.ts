/**
 * What a Computer Basics task's check sees: the practice computer, the keys and commands the
 * learner used, and quiz answers. Also the interface the desktop hands to each app.
 */
import type React from 'react';
import type { AppKey, PcState, Win } from './model';

export type PcEvent =
  /** A shortcut, with its keys in a fixed order: Win, Ctrl, Alt, Shift, then the key (Win+Shift+S, Ctrl+C) */
  | { type: 'key'; combo: string; virtual?: boolean }
  /** A command, click or dialog result */
  | { type: 'cmd'; name: string; detail?: string };

export interface PcCtx {
  pc: PcState;
  log: PcEvent[];
  answers: Record<string, number>;
}

export const makePcCtx = (pc: PcState, log: PcEvent[], answers: Record<string, number> = {}): PcCtx => ({ pc, log, answers });

export const ranPc = (log: PcEvent[], name: string, test?: (detail: string) => boolean) =>
  log.some((e) => e.type === 'cmd' && e.name === name && (!test || test(e.detail ?? '')));

export const pressed = (log: PcEvent[], ...combos: string[]) => log.some((e) => e.type === 'key' && combos.includes(e.combo));

export interface MenuItem {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  sep?: boolean;
  sub?: MenuItem[];
  checked?: boolean;
}

/** What the desktop gives each app window. */
export interface Api {
  pc: PcState;
  /** Change the computer. Undoable changes can be undone with Ctrl + Z. */
  set: (fn: (pc: PcState) => PcState, undoable?: boolean) => void;
  cmd: (name: string, detail?: string) => void;
  say: (text: string) => void;
  open: (app: AppKey, extra?: Partial<Win>) => void;
  openPath: (path: string) => void;
  openUrl: (url: string, newWindow?: boolean) => void;
  close: (id: number) => void;
  menu: (e: React.MouseEvent, items: MenuItem[]) => void;
  /** An app's shortcut handler for its window; return true when the keys were used */
  onKeys: (id: number, fn: ((combo: string) => boolean) | null) => void;
  undo: () => void;
  focus: (id: number) => void;
  /** Start a screenshot (Windows + Shift + S) */
  snip: () => void;
  /** Lock, sign out, restart or shut down */
  power: (how: 'lock' | 'signout' | 'restart' | 'shutdown' | 'sleep') => void;
}

/** Keys from a keyboard event, as a combo string. */
export function comboOf(e: { key: string; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }, latched: { win?: boolean; ctrl?: boolean; alt?: boolean; shift?: boolean } = {}): string | null {
  const k = keyName(e.key);
  if (!k) return null;
  const parts: string[] = [];
  if (latched.win) parts.push('Win');
  if (e.ctrlKey || latched.ctrl) parts.push('Ctrl');
  if (e.altKey || latched.alt) parts.push('Alt');
  if ((e.shiftKey && (k.length > 1 || parts.length > 0)) || latched.shift) parts.push('Shift');
  parts.push(k);
  return parts.join('+');
}

export function keyName(key: string): string | null {
  if (['Control', 'Shift', 'Alt', 'Meta', 'OS', 'CapsLock', 'AltGraph'].includes(key)) return null;
  const map: Record<string, string> = {
    Escape: 'Esc',
    ArrowLeft: 'Left',
    ArrowRight: 'Right',
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    PrintScreen: 'PrtScn',
    ' ': 'Space',
    '+': 'Plus',
    '=': 'Plus',
    '-': 'Minus',
    _: 'Minus',
  };
  if (map[key]) return map[key];
  if (key.length === 1) return key.toUpperCase();
  return key;
}

/** How a combo is written for people: Win+Shift+S → Windows + Shift + S */
export const showCombo = (c: string) => c.split('+').map((k) => (k === 'Win' ? 'Windows' : k === 'Plus' ? '+' : k)).join(' + ');
