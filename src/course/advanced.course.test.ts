import { describe, expect, it } from 'vitest';
import { parseAddr, parseRange } from '../engine/addr';
import { refreshPivot } from '../engine/data';
import { parseInput } from '../engine/format';
import { runScript } from '../engine/scripts';
import { makeSheet, replaceSheet, withCells } from '../engine/sheet';
import type { CfRule, ChartDef, PivotDef, PivotValue, Sheet, Workbook } from '../engine/types';
import type { GridEvent } from '../grid/events';
import { ADVANCED } from '.';
import { DATA_RANGE, ROWS } from './advData';
import { makeCtx, type CourseModule } from './types';

const mod = (id: string) => ADVANCED.find((m) => m.id === id)!;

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
          this.log.push({ type: 'edit', sheet: name, via: 'type', range: { r1: p.r, c1: p.c, r2: p.r, c2: p.c } });
          return [p.r, p.c, parseInput(t, s.cells[`${p.r},${p.c}`])];
        }),
      ),
    );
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
  pivot(name: string, def: Partial<PivotDef> & { values: PivotValue[] }) {
    const p: PivotDef = { id: name, source: { sheet: 'Data', range: DATA_RANGE }, at: { r: 2, c: 0 }, rows: [], cols: [], ...def };
    const host = refreshPivot({ ...makeSheet(name), pivots: [p] }, this.sh('Data'), p);
    this.wb = { ...this.wb, sheets: [...this.wb.sheets, host] };
  }
  check(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    return t.check(makeCtx(this.wb, this.log, this.answers));
  }
  quiz(id: string) {
    this.m.tasks.find((x) => x.id === id)!.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
}

const rule = (range: string, f: string): CfRule => ({ id: 'r', range: parseRange(range)!, kind: 'formula', f, style: 'red' } as CfRule);
const chart = (range: string, title: string, lineSeries: number[]): ChartDef => ({
  id: 'c',
  kind: 'column',
  range: parseRange(range)!,
  title,
  x: 0,
  y: 0,
  w: 400,
  h: 240,
  dataLabels: false,
  legend: true,
  lineSeries,
});

describe('Advanced course', () => {
  it('a1: foundations tasks pass when done', () => {
    const b = new Book(mod('a1'));
    expect(b.check('tbl').pass).toBe(false);
    b.set('Data', (s) => ({ ...s, tables: s.tables!.map((t) => ({ ...t, name: 'tblOutput', totalRow: true, range: { ...t.range, r2: t.range.r2 + 1 } })) }));
    expect(b.check('tbl')).toEqual({ pass: true });
    b.wb = { ...b.wb, names: { TargetEff: 'Data!$K$2', Minutes: 'Data!$K$3', Operators: 'Data!$K$4' } };
    expect(b.check('names')).toEqual({ pass: true });
    b.type('Data', { K6: '=Operators*Minutes', K7: '=SUM(tblOutput[Qty])' });
    expect(b.check('use-names')).toEqual({ pass: true });

    b.type('Lists', { G2: '=FILTER(tblLineStyles[Style],tblLineStyles[Line]=E2)' });
    expect(b.check('filter-styles')).toEqual({ pass: true });
    b.set('Lists', (s) => ({ ...s, validations: [...(s.validations ?? []), { range: parseRange('F2')!, list: [], source: '$G$2#' }] }));
    b.type('Lists', { E2: 'L03', F2: 'ST-330' });
    expect(b.check('dependent').pass).toBe(false);
    b.cmd('Lists', 'pick', 'F2:ST-330');
    expect(b.check('dependent')).toEqual({ pass: true });
    expect(b.check('filter-styles')).toEqual({ pass: true });
    b.quiz('hygiene');
    expect(b.check('hygiene')).toEqual({ pass: true });
  });

  it('a2: formula tasks pass when done', () => {
    const b = new Book(mod('a2'));
    const F = 'Formulas';
    b.type(F, {
      G2: '=XLOOKUP(1,(B2:B9="L02")*(C2:C9="B"),D2:D9)',
      G3: '=XLOOKUP("L01",B2:B9,D2:D9,,0,-1)',
      G12: '=INDEX(B13:D15,MATCH("L03",A13:A15,0),MATCH("Feb",B12:D12,0))',
      I2: '=SORT(FILTER(A2:D9,B2:B9="L02"),4,-1)',
      N2: '=SORT(UNIQUE(B2:B9))',
      O2: '=SUMIFS(D2:D9,B2:B9,N2#)',
      G18: '=SUMPRODUCT(B19:B20,C19:C20)/(Operators*Minutes)',
      G19: '=LET(earned,SUMPRODUCT(B19:B20,C19:C20),available,Operators*Minutes,earned/available)',
      G23: '=TEXTAFTER(G22,"|",-1)',
      G24: '=TEXTJOIN(", ",TRUE,UNIQUE(B2:B9))',
      G25: '=WORKDAY.INTL(DATE(2026,11,2),10,7)',
    });
    b.fmt(F, 'G18:G19', { fmt: 'percent' });
    b.fmt(F, 'G25', { fmt: 'date' });
    for (const id of ['xlookup', 'index-match', 'spill', 'summary', 'sumproduct-let', 'text-dates']) expect(b.check(id), id).toEqual({ pass: true });
  });

  it('a3: PivotTable tasks pass when done', () => {
    const b = new Book(mod('a3'));
    b.pivot('Sheet2', { rows: ['Line'], values: [{ field: 'Qty', agg: 'sum' }] });
    expect(b.check('pivot')).toEqual({ pass: true });
    expect(b.check('show-as').pass).toBe(false);
    b.wb = { ...b.wb, sheets: b.wb.sheets.filter((s) => s.name !== 'Sheet2') };
    b.pivot('Sheet2', {
      rows: ['Line'],
      values: [
        { field: 'Qty', agg: 'sum' },
        { field: 'Qty', agg: 'sum', showAs: 'pctTotal' },
        { field: 'Qty', agg: 'sum', showAs: 'rank' },
      ],
      slicer: { field: 'Line', value: 'L02', x: 0, y: 0 },
    });
    expect(b.check('show-as')).toEqual({ pass: true });
    expect(b.check('slicer')).toEqual({ pass: true });
    b.wb = { ...b.wb, sheets: b.wb.sheets.map((s) => (s.name === 'Sheet2' ? { ...s, pivots: s.pivots!.map((p) => ({ ...p, slicer: undefined })) } : s)) };
    b.set('Sheet2', (s) => refreshPivot(s, b.sh('Data'), s.pivots![0]));
    b.type('Sheet2', { H3: '=GETPIVOTDATA("Sum of Qty",$A$3,"Line","L03")' });
    expect(b.check('getpivotdata')).toEqual({ pass: true });
    b.pivot('Sheet3', { rows: ['Date'], values: [{ field: 'Qty', agg: 'sum' }], group: { field: 'Date', by: 'week' } });
    expect(b.check('group-week')).toEqual({ pass: true });
  });

  it('a4: dashboard tasks pass when done', () => {
    const b = new Book(mod('a4'));
    const D = 'Dashboard';
    const cells: Record<string, string> = {};
    for (let r = 8; r <= 12; r++) {
      cells[`B${r}`] = `=SUMIFS(tblOutput[Qty],tblOutput[Line],A${r})`;
      cells[`D${r}`] = `=B${r}/C${r}`;
      cells[`E${r}`] = `=IF(D${r}>=1,"On target","Below")`;
    }
    b.type(D, cells);
    expect(b.check('calc')).toEqual({ pass: true });
    b.type(D, { A4: '=SUM(B8:B12)', B4: '=A4/SUM(C8:C12)', C4: '=COUNTIF(E8:E12,"On target")', D4: '=XLOOKUP(MIN(D8:D12),D8:D12,A8:A12)' });
    b.fmt(D, 'B4', { fmt: 'percent' });
    expect(b.check('kpis')).toEqual({ pass: true });
    b.set(D, (s) => ({ ...s, charts: [chart('A7:C12', 'L02 is the only line below target', [])] }));
    expect(b.check('combo').pass).toBe(false);
    b.set(D, (s) => ({ ...s, charts: [chart('A7:C12', 'L02 is the only line below target', [1])] }));
    expect(b.check('combo')).toEqual({ pass: true });
    b.set(D, (s) => ({ ...s, cf: [rule('A8:E12', 'D8<0.95')] }));
    expect(b.check('cf-rule').pass).toBe(false);
    b.set(D, (s) => ({ ...s, cf: [rule('A8:E12', '$D8<0.95')] }));
    expect(b.check('cf-rule')).toEqual({ pass: true });
    b.type(D, { A17: '=FILTER(tblOutput,tblOutput[Line]=B15)' });
    expect(b.check('detail')).toEqual({ pass: true });
    b.set(D, (s) => ({ ...s, noGrid: true }));
    expect(b.check('gridlines')).toEqual({ pass: true });
  });

  it('a5: automation tasks pass when done', () => {
    const b = new Book(mod('a5'));
    const R = 'Report';
    const def = {
      name: 'Script 1',
      steps: [
        { kind: 'sort' as const, sheet: R, range: parseRange('C5')!, col: 2, desc: true, header: true },
        { kind: 'value' as const, sheet: R, r: 0, c: 1, text: '=TODAY()' },
      ],
    };
    b.wb = runScript({ ...b.wb, scripts: [def] }, def);
    b.cmd(R, 'scriptSaved', '["sort","value"]');
    expect(b.check('record')).toEqual({ pass: true });
    expect(b.check('run').pass).toBe(false);
    b.type(R, { C9: '5000' });
    expect(b.check('run').pass).toBe(false);
    b.wb = runScript(b.wb, def);
    b.cmd(R, 'runScript', '{}');
    expect(b.check('run')).toEqual({ pass: true });
    expect(b.sh(R).cells['4,2'].v).toBe(5000);

    b.fmt('Inputs', 'B2:B4', { locked: false });
    b.set('Inputs', (s) => ({ ...s, protected: true }));
    expect(b.check('protect')).toEqual({ pass: true });
    b.type('Read Me', { B2: 'Daily report', B3: 'Planning', B4: '12 Nov', B5: 'tblOutput' });
    expect(b.check('readme')).toEqual({ pass: true });
  });

  it('a6: the final project passes when done', () => {
    const b = new Book(mod('a6'));
    b.set('Data', (s) => ({ ...s, tables: [{ name: 'tblOutput', range: DATA_RANGE, totalRow: false, banded: true }] }));
    b.wb = { ...b.wb, names: { TargetEff: 'Data!$I$2' } };
    expect(b.check('setup')).toEqual({ pass: true });
    b.set('Data', (s) => ({ ...s, tables: [{ name: 'tblOutput', range: { ...DATA_RANGE, c2: 5 }, totalRow: false, banded: true }] }));
    const f: Record<string, string> = { F1: 'Buyer' };
    for (let r = 2; r <= ROWS.length + 1; r++) f[`F${r}`] = '=XLOOKUP([@Style],tblStyles[Style],tblStyles[Buyer],"Not found")';
    b.type('Data', f);
    expect(b.check('buyer')).toEqual({ pass: true });
    const D = 'Dashboard';
    b.type(D, {
      A4: '=SORT(UNIQUE(tblOutput[Line]))',
      B4: '=SUMIFS(tblOutput[Qty],tblOutput[Line],A4#)',
      C4: '=SUMIFS(tblOutput[Target],tblOutput[Line],A4#)',
      D4: '=LET(qty,B4#,target,C4#,IF(target=0,0,qty/target))',
      F4: '=SUM(B4#)',
    });
    b.fmt(D, 'D4:D8', { fmt: 'percent' });
    expect(b.check('summary')).toEqual({ pass: true });
    b.set(D, (s) => ({ ...s, charts: [chart('A3:C8', 'L02 is below target', [1])], cf: [rule('A4:D8', '$D4<TargetEff')] }));
    expect(b.check('kpi-chart')).toEqual({ pass: true });
    expect(b.check('cf')).toEqual({ pass: true });
    b.pivot('Sheet2', { rows: ['Line'], values: [{ field: 'Qty', agg: 'sum', showAs: 'pctTotal' }], slicer: { field: 'Line', value: 'L01', x: 0, y: 0 } });
    expect(b.check('pivot')).toEqual({ pass: true });
    b.wb = { ...b.wb, scripts: [{ name: 'Script 1', steps: [{ kind: 'value', sheet: D, r: 0, c: 7, text: '=TODAY()' }] }] };
    expect(b.check('script').pass).toBe(false);
    b.cmd(D, 'runScript', '{}');
    expect(b.check('script')).toEqual({ pass: true });
  });
});
