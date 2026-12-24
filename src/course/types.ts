import { addr, parseAddr, rangeAddr, selRange } from '../engine/addr';
import { cellText } from '../engine/format';
import { SheetCalc } from '../engine/formula';
import { makeSheet, withCells } from '../engine/sheet';
import type { Cell, CellStyle, Rng, Sheet, Value, Workbook } from '../engine/types';
import type { GridEvent } from '../grid/events';
import type { WordCtx } from '../word/ctx';
import type { WordDoc } from '../word/model';
import type { PptCtx } from '../ppt/ctx';
import type { Deck } from '../ppt/model';
import type { PbiCtx } from '../pbi/ctx';
import type { Pbix } from '../pbi/model';
import type { PaCtx } from '../pa/ctx';
import type { PaApp } from '../pa/model';
import type { FlowCtx } from '../flow/ctx';
import type { PfState } from '../flow/model';
import type { PcCtx } from '../pc/ctx';
import type { PcState } from '../pc/model';

export interface CheckResult {
  pass: boolean;
  msg?: string;
}

export interface SheetView {
  cell(a: string): Cell | undefined;
  value(a: string): Value;
  text(a: string): string;
  sel: Rng;
  selAddr: string;
  active: string;
  /** The sheet itself, for checking tables, rules, charts, page setup… */
  raw: Sheet;
  /** Formula text of a cell without "=", upper-cased and without spaces ('' if none) */
  formula(a: string): string;
  /** The sheet's calculator (knows the workbook's names and other sheets). */
  calc: SheetCalc;
}

export interface CheckCtx {
  wb: Workbook;
  log: GridEvent[];
  activeSheet: string;
  sheet(name: string): SheetView;
  /** Quiz answers: key `${taskId}:${question index}` → option index */
  answers: Record<string, number>;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface Task<C = CheckCtx> {
  id: string;
  title: string;
  /** Sheet that opens when the learner picks this task (Excel modules) */
  sheet?: string;
  /** Rich text: **bold**, `A1`, [[Ctrl + Down]] for keys */
  steps: string[];
  hints: string[];
  success: string;
  /** Multiple-choice questions answered in the task panel */
  quiz?: QuizQuestion[];
  check(ctx: C): CheckResult;
}

export interface LearnSection {
  title: string;
  body?: string[];
  keys?: [string, string][];
  table?: { head: string[]; rows: string[][] };
  tip?: string;
}

interface ModuleBase<C> {
  id: string;
  num: number;
  title: string;
  tagline: string;
  minutes: number;
  available: boolean;
  /** Bump when the starting workbook or document changes, so saved copies of the old one are discarded. */
  version: number;
  /** Which course the module belongs to (Basics when left out). */
  course?: 'advanced' | 'word' | 'wordi' | 'ppt' | 'ppti' | 'pbi' | 'pa' | 'flow' | 'pc' | 'pci';
  learn: LearnSection[];
  tasks: Task<C>[];
}

/** An Excel module: practice in the spreadsheet grid. */
export interface CourseModule extends ModuleBase<CheckCtx> {
  app?: 'excel';
  build(): Workbook;
}

/** A Word module: practice in the document editor. */
export interface WordModule extends ModuleBase<WordCtx> {
  app: 'word';
  course: 'word' | 'wordi';
  build(): WordDoc;
}

/** A PowerPoint module: practice in the slide editor. */
export interface PptModule extends ModuleBase<PptCtx> {
  app: 'ppt';
  course: 'ppt' | 'ppti';
  build(): Deck;
}

/** A Power BI module: practice in Power BI Desktop and the service. */
export interface PbiModule extends ModuleBase<PbiCtx> {
  app: 'pbi';
  course: 'pbi';
  build(): Pbix;
}

/** A Power Apps module: practice in Power Apps Studio and SharePoint. */
export interface PaModule extends ModuleBase<PaCtx> {
  app: 'pa';
  course: 'pa';
  build(): PaApp;
}

/** A Power Automate module: practice in the flow designer and the apps around it. */
export interface FlowModule extends ModuleBase<FlowCtx> {
  app: 'flow';
  course: 'flow';
  build(): PfState;
}

/** A Computer Skills module: practice on a Windows 11 computer. */
export interface PcModule extends ModuleBase<PcCtx> {
  app: 'pc';
  course: 'pc' | 'pci';
  build(): PcState;
}

export type AnyModule = CourseModule | WordModule | PptModule | PbiModule | PaModule | FlowModule | PcModule;

/* ---------------------------------------------------------------- helpers */

export function makeCtx(wb: Workbook, log: GridEvent[], answers: Record<string, number> = {}): CheckCtx {
  const views = new Map<string, SheetView>();
  return {
    wb,
    log,
    answers,
    activeSheet: wb.sheets[wb.active].name,
    sheet(name) {
      let v = views.get(name);
      if (v) return v;
      const s = wb.sheets.find((x) => x.name === name)!;
      const calc = new SheetCalc(s, wb);
      const at = (a: string) => parseAddr(a)!;
      v = {
        cell: (a) => {
          const p = at(a);
          return s.cells[`${p.r},${p.c}`];
        },
        value: (a) => {
          const p = at(a);
          return calc.value(p.r, p.c);
        },
        text: (a) => {
          const p = at(a);
          return cellText(calc.value(p.r, p.c), s.cells[`${p.r},${p.c}`]);
        },
        formula: (a) => {
          const p = at(a);
          const f = s.cells[`${p.r},${p.c}`]?.f;
          return f === undefined ? '' : f.replace(/\s+/g, '').toUpperCase();
        },
        raw: s,
        calc,
        sel: selRange(s.sel),
        selAddr: rangeAddr(selRange(s.sel)),
        active: addr(s.sel.active.r, s.sel.active.c),
      };
      views.set(name, v);
      return v;
    },
  };
}

export type CellSpec = string | number | boolean | null | Cell;

const toCell = (x: CellSpec): Cell | null => {
  if (x === null || x === '') return null;
  if (typeof x === 'object') return x;
  if (typeof x === 'string' && x.startsWith('=')) return { f: x.slice(1) };
  return { v: x };
};

export const hdr = (v: string): Cell => ({ v, s: { bold: true, fill: 'header' } });
export const input = (v?: string | number): Cell => ({ ...(v === undefined ? {} : { v }), s: { fill: 'input' } });
export const styled = (v: CellSpec, s: CellStyle, extra: Partial<Cell> = {}): Cell => ({
  ...(toCell(v) ?? {}),
  s,
  ...extra,
});

/** Build a sheet from rows of values, starting at A1. */
export function sheetFrom(name: string, rows: CellSpec[][], opts: Partial<Sheet> = {}): Sheet {
  const changes: [number, number, Cell | null][] = [];
  rows.forEach((row, r) =>
    row.forEach((x, c) => {
      const cell = toCell(x);
      if (cell) changes.push([r, c, cell]);
    }),
  );
  return withCells(makeSheet(name, opts), changes);
}

/** Put extra cells on a sheet by address. */
export function place(s: Sheet, cells: Record<string, CellSpec>): Sheet {
  return withCells(
    s,
    Object.entries(cells).map(([a, x]) => {
      const p = parseAddr(a)!;
      return [p.r, p.c, toCell(x)];
    }),
  );
}

export const usedKeys = (log: GridEvent[], sheet: string, combos: string[]) =>
  log.some((e) => e.type === 'nav' && e.sheet === sheet && combos.includes(e.combo));

export const editedVia = (log: GridEvent[], sheet: string, via: string) =>
  log.some((e) => e.type === 'edit' && e.sheet === sheet && e.via === via);

/** Ribbon / dialog commands the learner ran on a sheet (see Grid's cmd events). */
export const cmds = (log: GridEvent[], sheet: string, name: string) =>
  log.filter((e): e is Extract<GridEvent, { type: 'cmd' }> => e.type === 'cmd' && e.sheet === sheet && e.name === name);

/** Pass when every quiz question of the task is answered correctly. */
export function quizCheck(taskId: string, quiz: QuizQuestion[], answers: Record<string, number>): CheckResult {
  const missing = quiz.findIndex((_, i) => answers[`${taskId}:${i}`] === undefined);
  if (missing >= 0) return { pass: false, msg: `Answer question ${missing + 1} first.` };
  const wrong = quiz.findIndex((q, i) => answers[`${taskId}:${i}`] !== q.answer);
  if (wrong >= 0) return { pass: false, msg: `Question ${wrong + 1} isn't right yet. Read the explanation and try again.` };
  return { pass: true };
}
