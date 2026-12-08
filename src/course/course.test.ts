import { describe, expect, it } from 'vitest';
import { parseAddr, parseRange } from '../engine/addr';
import { applyFilter, removeDuplicates, replaceAll, sortRange } from '../engine/data';
import { parseInput } from '../engine/format';
import { replaceSheet, withCells } from '../engine/sheet';
import type { Sheet, Workbook } from '../engine/types';
import type { GridEvent } from '../grid/events';
import { ADVANCED, BASICS } from '.';
import { makeCtx, type CourseModule } from './types';

const EXCEL: CourseModule[] = [...BASICS, ...ADVANCED];
const mod = (id: string) => EXCEL.find((m) => m.id === id)!;

/** Little helper that edits a workbook the way a learner would. */
class Book {
  wb: Workbook;
  log: GridEvent[] = [];
  answers: Record<string, number> = {};
  constructor(public m: CourseModule) {
    this.wb = m.build();
  }
  sh(name: string) {
    return this.wb.sheets.find((s) => s.name === name)!;
  }
  set(name: string, fn: (s: Sheet) => Sheet) {
    const i = this.wb.sheets.findIndex((s) => s.name === name);
    this.wb = replaceSheet(this.wb, i, fn(this.wb.sheets[i]));
  }
  type(name: string, cells: Record<string, string>) {
    this.set(name, (s) =>
      withCells(
        s,
        Object.entries(cells).map(([a, t]) => {
          const p = parseAddr(a)!;
          return [p.r, p.c, parseInput(t, s.cells[`${p.r},${p.c}`])];
        }),
      ),
    );
  }
  /** Same formula typed in each row (with {r} for the row number). */
  fill(name: string, col: string, from: number, to: number, f: string) {
    const cells: Record<string, string> = {};
    for (let r = from; r <= to; r++) cells[`${col}${r}`] = f.replace(/\{r\}/g, String(r));
    this.type(name, cells);
  }
  fmt(name: string, range: string, patch: object) {
    const g = parseRange(range)!;
    this.set(name, (s) => {
      const ch: [number, number, never][] = [];
      for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) ch.push([r, c, { ...(s.cells[`${r},${c}`] ?? {}), ...patch } as never]);
      return withCells(s, ch);
    });
  }
  cmd(sheet: string, name: string, detail?: string) {
    this.log.push({ type: 'cmd', sheet, name, detail });
  }
  edit(sheet: string, via: 'dedupe' | 'autofill') {
    this.log.push({ type: 'edit', sheet, via, range: { r1: 0, c1: 0, r2: 0, c2: 0 } });
  }
  check(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    return t.check(makeCtx(this.wb, this.log, this.answers));
  }
}

function nothingPassesAtStart(m: CourseModule) {
  const ctx = makeCtx(m.build(), [], {});
  return m.tasks.filter((t) => t.check(ctx).pass).map((t) => t.id);
}

describe('course modules', () => {
  it('no task is already done in a fresh workbook', () => {
    for (const m of EXCEL) expect(nothingPassesAtStart(m), m.id).toEqual([]);
  });

  it('module 3: formatting tasks pass when done', () => {
    const b = new Book(mod('m3'));
    const F = 'A Format';
    b.fmt(F, 'A4:A8', { fmt: 'date' });
    b.fmt(F, 'D4:E9', { fmt: 'number', dec: 0 });
    b.fmt(F, 'F4:F9', { fmt: 'percent', dec: 1 });
    b.fmt(F, 'A3:F3', { s: { bold: true, bg: '#D9D9D9' } });
    b.fmt(F, 'A9:F9', { s: { bold: true } });
    b.set(F, (s) => {
      const t = withCells(s, []);
      for (let c = 0; c < 6; c++) t.cells[`0,${c}`] = { ...(t.cells[`0,${c}`] ?? {}), s: { ...t.cells[`0,${c}`]?.s, align: 'centerAcross' } };
      return {
        ...t,
        cf: [
          { id: 'a', range: parseRange('F4:F8')!, kind: 'lt', v1: 0.95, style: 'red' },
          { id: 'b', range: parseRange('D4:D8')!, kind: 'dataBar' },
        ],
      };
    });
    for (const id of ['dates', 'comma', 'percent', 'headers', 'center-across', 'cf-below', 'databars']) expect(b.check(id), id).toEqual({ pass: true });

    const T = 'B Table';
    b.fmt(T, 'A1:D6', { s: undefined });
    b.set(T, (s) => ({ ...s, tables: [{ name: 'Table1', range: parseRange('A1:D6')!, totalRow: false, banded: true }] }));
    expect(b.check('table')).toEqual({ pass: true });
    b.type(T, { E1: 'Gap' });
    b.set(T, (s) => ({ ...s, tables: [{ ...s.tables![0], range: parseRange('A1:E6')! }] }));
    b.fill(T, 'E', 2, 6, '=[@Qty]-[@Target]');
    expect(b.check('table-grow')).toEqual({ pass: true });
    b.set(T, (s) => ({ ...s, tables: [{ ...s.tables![0], totalRow: true }] }));
    b.type(T, { A7: 'Total', B7: '=SUBTOTAL(109,[Qty])' });
    expect(b.check('total-row')).toEqual({ pass: true });
  });

  it('module 4: formula tasks pass when done', () => {
    const b = new Book(mod('m4'));
    b.type('A Functions', {
      E2: '=SUM(B2:B6)',
      E3: '=AVERAGE(B2:B6)',
      E4: '=MAX(B2:B6)',
      E5: '=MIN(B2:B6)',
      E6: '=COUNT(B2:B6)',
      E7: '=COUNTA(A2:A6)',
      E8: '=ROUND(B2/1200*100,1)',
    });
    expect(b.check('sum-avg')).toEqual({ pass: true });
    expect(b.check('count-round')).toEqual({ pass: true });

    b.fill('B References', 'C', 2, 6, '=B{r}/B7'.replace('B7', 'B8'));
    expect(b.check('absolute').pass).toBe(false);
    b.fill('B References', 'C', 2, 6, '=B{r}/$B$7');
    b.fmt('B References', 'C2:C6', { fmt: 'percent' });
    expect(b.check('absolute')).toEqual({ pass: true });

    b.fill('C IF', 'D', 2, 6, '=IF(B{r}>=C{r},"On target","Below")');
    expect(b.check('if')).toEqual({ pass: true });
    b.fill('C IF', 'F', 2, 6, '=IFS(E{r}>=1.05,"Excellent",E{r}>=1,"On target",TRUE,"Below")');
    expect(b.check('ifs')).toEqual({ pass: true });

    b.fill('D XLOOKUP', 'C', 2, 6, '=XLOOKUP(B{r},$F$2:$F$4,$G$2:$G$4,"Not found")');
    expect(b.check('xlookup')).toEqual({ pass: true });

    b.type('E SUMIFS', {
      G2: '=SUMIFS(C2:C7,B2:B7,"L01")',
      G3: '=COUNTIFS(C2:C7,">=1100")',
      G4: '=AVERAGEIFS(C2:C7,B2:B7,"L02")',
      G5: '=SUMIFS(C2:C7,B2:B7,"L02",A2:A7,">="&DATE(2026,11,3))',
    });
    expect(b.check('sumifs')).toEqual({ pass: true });

    b.fill('F Text & dates', 'B', 2, 6, '=PROPER(TRIM(A{r}))');
    expect(b.check('text')).toEqual({ pass: true });
    b.type('F Text & dates', { E5: '=TEXT(E3,"mmm-yyyy")', E6: '=E4-E3', E7: '=NETWORKDAYS.INTL(E3,E4,7)' });
    expect(b.check('dates')).toEqual({ pass: true });

    expect(b.check('errors').pass).toBe(false);
    b.type('G Errors', { B3: '980', D4: '=B4/C4', B8: '=SUM(B2:B6)', F2: 'L03' });
    expect(b.check('errors')).toEqual({ pass: true });
  });

  it('module 5: analysis tasks pass when done', () => {
    const b = new Book(mod('m5'));
    const C = 'A Clean';
    b.set(C, (s) => withCells(s, replaceAll(s, 'Line-', 'L', { matchCase: false, whole: false }).changes));
    b.cmd(C, 'replace');
    expect(b.check('replace')).toEqual({ pass: true });
    b.fill(C, 'E', 2, 17, '=UPPER(TRIM(C{r}))');
    const vals: Record<string, string> = {};
    const ctx = makeCtx(b.wb, []);
    for (let r = 2; r <= 17; r++) vals[`C${r}`] = String(ctx.sheet(C).value(`E${r}`));
    b.type(C, vals);
    b.set(C, (s) => withCells(s, Array.from({ length: 16 }, (_, i) => [i + 1, 4, null] as [number, number, null])));
    expect(b.check('styles')).toEqual({ pass: true });
    b.set(C, (s) => removeDuplicates(s, parseRange('A1:D17')!, [0, 1, 2, 3], true).sheet);
    b.edit(C, 'dedupe');
    expect(b.check('dups')).toEqual({ pass: true });
    b.type(C, { D5: '0', D9: '0' });
    b.cmd(C, 'gotoSpecial');
    expect(b.check('blanks')).toEqual({ pass: true });
    b.set(C, (s) => ({ ...s, validations: [{ range: parseRange('B2:B14')!, list: ['L01', 'L02', 'L03', 'L04', 'L05'] }] }));
    expect(b.check('validation')).toEqual({ pass: true });

    const A = 'B Analyze';
    b.set(A, (s) => sortRange(s, parseRange('A1:D16')!, [{ col: 1, desc: false }, { col: 0, desc: false }], true));
    b.cmd(A, 'sort');
    expect(b.check('sort')).toEqual({ pass: true });
    b.set(A, (s) => applyFilter({ ...s, filter: { range: parseRange('A1:D16')!, criteria: { 1: { values: ['L02'] } } } }));
    b.type(A, { G1: '=SUBTOTAL(109,D2:D16)' });
    expect(b.check('filter')).toEqual({ pass: true });
    b.set(A, (s) => applyFilter({ ...s, filter: { range: parseRange('A1:D16')!, criteria: { 3: { top: 3 } } } }));
    expect(b.check('top10')).toEqual({ pass: true });
    b.set(A, (s) => ({ ...s, frozenRows: 1 }));
    expect(b.check('freeze')).toEqual({ pass: true });
  });

  it('module 7: capstone formulas work inside the table', () => {
    const b = new Book(mod('m7'));
    b.set('Data', (s) => ({ ...s, tables: [{ name: 'Table1', range: parseRange('A1:H16')!, totalRow: false, banded: true }], frozenRows: 1 }));
    b.type('Data', { F1: 'Efficiency', G1: 'Status', H1: 'Buyer' });
    b.fill('Data', 'F', 2, 16, '=[@Qty]/[@Target]');
    b.fmt('Data', 'F2:F16', { fmt: 'percent', dec: 1 });
    b.fill('Data', 'G', 2, 16, '=IF([@Qty]>=[@Target],"On target","Below")');
    b.fill('Data', 'H', 2, 16, '=XLOOKUP([@Style],$K$2:$K$4,$L$2:$L$4,"Not found")');
    b.set('Data', (s) => ({ ...s, cf: [{ id: 'x', range: parseRange('F2:F16')!, kind: 'lt', v1: 0.95 }] }));
    for (const id of ['table', 'eff', 'cf', 'status-buyer']) expect(b.check(id), id).toEqual({ pass: true });
  });

  it('module 6: quiz and protection', () => {
    const b = new Book(mod('m6'));
    expect(b.check('habits').pass).toBe(false);
    for (let i = 0; i < 4; i++) b.answers[`habits:${i}`] = 1;
    expect(b.check('habits')).toEqual({ pass: true });
    b.fmt('B Template', 'B2:C6', { locked: false });
    b.set('B Template', (s) => ({ ...s, protected: true }));
    expect(b.check('protect')).toEqual({ pass: true });
  });
});
