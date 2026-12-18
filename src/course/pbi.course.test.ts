import { describe, expect, it } from 'vitest';
import { makePbiCtx, type PbiEvent } from '../pbi/ctx';
import { buildModel, evalScalar, findTable, roleFilters, valueFilter } from '../pbi/dax';
import { newId, runSteps, type Pbix, type Step, type Visual } from '../pbi/model';
import { PBI } from '.';
import type { PbiModule } from './types';
import { DATE_DAX, DOWN_STEPS, MEASURES, MONTH_NO_DAX, OUTPUT, OUTPUT_STEPS, Q_DOWN, Q_OUTPUT, TOTAL_OUTPUT, finishedPage, mField, cField, buildPbix } from './pbiData';
import { PLANT } from './pbi6';
import { cardinality } from '../pbi/PbiDialogs';

const mod = (id: string) => PBI.find((m) => m.id === id)!;

/** A learner working in Power BI, model-level. */
class Learner {
  p: Pbix;
  log: PbiEvent[] = [];
  answers: Record<string, number> = {};
  constructor(public m: PbiModule) {
    this.p = m.build();
  }
  cmd(name: string, detail?: string) {
    this.log.push({ type: 'cmd', name, detail });
  }
  check(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    return t.check(makePbiCtx(this.p, this.log, this.answers));
  }
  answerAll(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    t.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
  steps(qid: string, steps: Step[]) {
    this.p = { ...this.p, queries: this.p.queries.map((q) => (q.id === qid ? { ...q, steps: [...q.steps, ...steps] } : q)) };
  }
  rename(qid: string, name: string) {
    this.p = { ...this.p, queries: this.p.queries.map((q) => (q.id === qid ? { ...q, name } : q)) };
  }
  apply() {
    this.p = { ...this.p, queries: this.p.queries.map((q) => ({ ...q, applied: q.steps })) };
  }
  clean() {
    this.steps(Q_OUTPUT, OUTPUT_STEPS());
    this.rename(Q_OUTPUT, 'Output');
    this.steps(Q_DOWN, DOWN_STEPS());
    this.apply();
  }
  rel(one: [string, string], many: [string, string]) {
    this.p = { ...this.p, rels: [...this.p.rels, { id: newId('r'), one: { table: one[0], col: one[1] }, many: { table: many[0], col: many[1] }, cross: 'single', active: true }] };
  }
  model() {
    this.p = { ...this.p, rels: this.p.rels.map((r) => ({ ...r, cross: 'single' })) };
    this.rel(['Line', 'LineID'], ['Output', 'LineID']);
    this.rel(['Style', 'StyleID'], ['Output', 'StyleID']);
    this.p = { ...this.p, calcTables: [{ id: 't1', name: 'Date', expr: DATE_DAX }], dateTable: { table: 'Date', col: 'Date' } };
    this.rel(['Date', 'Date'], ['Output', 'Date']);
    this.p = { ...this.p, calcCols: [{ id: 'c1', table: 'Date', name: 'Month No', expr: MONTH_NO_DAX }], sortBy: { 'Date[Month]': 'Month No' } };
  }
  measure(name: string, expr: string, format: 'auto' | 'whole' | 'decimal' | 'percent' = 'auto', decimals = 0) {
    this.p = { ...this.p, measures: [...this.p.measures.filter((x) => x.name !== name), { id: newId('m'), table: 'Output', name, expr, format, decimals }] };
  }
  measures() {
    for (const [n, e, f, d] of MEASURES) this.measure(n, e, f, d);
  }
  visual(v: Partial<Visual> & { type: Visual['type'] }) {
    const full: Visual = { id: newId('v'), x: 0, y: 0, w: 200, h: 100, cat: [], vals: [], tips: [], titleOn: true, labels: false, ...v };
    this.p = { ...this.p, pages: this.p.pages.map((pg, i) => (i === 0 ? { ...pg, visuals: [...pg.visuals, full] } : pg)) };
    return full;
  }
  patch(id: string, patch: Partial<Visual>) {
    this.p = { ...this.p, pages: this.p.pages.map((pg) => ({ ...pg, visuals: pg.visuals.map((v) => (v.id === id ? { ...v, ...patch } : v)) })) };
  }
  svc(patch: Partial<Pbix['service']>) {
    this.p = { ...this.p, service: { ...this.p.service, ...patch } };
  }
  publish() {
    this.p = { ...this.p, saved: 'cloud' };
    this.svc({ workspace: 'Production Reports', access: [{ who: 'Line supervisors', role: 'Member' }] });
  }
  share() {
    this.svc({ refresh: { on: true, times: ['06:00', '14:00'], notify: true, signedIn: true }, app: { audience: 'Line supervisors' } });
  }
}

describe('Power BI course', () => {
  it('has seven modules, b1 to b7, with unique task ids', () => {
    expect(PBI.map((m) => m.id)).toEqual(['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7']);
    for (const m of PBI) expect(new Set(m.tasks.map((t) => t.id)).size).toBe(m.tasks.length);
  });

  it('starts every module with no task done, and with a model that loads', () => {
    for (const m of PBI) {
      const l = new Learner(m);
      expect(buildModel(l.p).errors).toEqual([]);
      for (const t of m.tasks) expect(l.check(t.id).pass, `${m.id}:${t.id}`).toBe(false);
    }
  });

  it('builds the numbers the deck shows', () => {
    const p = buildPbix('report');
    const m = buildModel(p);
    const v = (e: string, f = [] as ReturnType<typeof valueFilter>[]) => evalScalar(m, e, f);
    expect(v('[Total Output]')).toBe(TOTAL_OUTPUT);
    expect(Math.round(Number(v('[% of Target]')) * 1000) / 10).toBe(99.4);
    expect(Math.round(Number(v('[Efficiency]')) * 1000) / 10).toBe(77.9);
    expect(v('[Downtime h]')).toBe(6.5);
    const share = (line: string) => Math.round(Number(v('DIVIDE([Total Output], CALCULATE([Total Output], ALL(Line)))', [valueFilter('Line', 'Line', [line])])) * 1000) / 10;
    expect(['L01', 'L02', 'L03', 'L04', 'L05'].map(share)).toEqual([21.1, 17.3, 22.2, 20.2, 19.3]);
    expect(OUTPUT.length).toBe(100);
  });

  it('module 1: views, a page, licences and saving', () => {
    const l = new Learner(mod('b1'));
    l.cmd('view', 'Table');
    expect(l.check('views').msg).toMatch(/Model view/);
    l.cmd('view', 'Model');
    l.cmd('view', 'Report');
    expect(l.check('views').pass).toBe(true);
    l.answerAll('table');
    expect(l.check('table').pass).toBe(true);
    l.p = { ...l.p, pages: [...l.p.pages, { id: 'x', name: 'Page 2', visuals: [] }] };
    expect(l.check('page').msg).toMatch(/By line/);
    l.p = { ...l.p, pages: [l.p.pages[0], { id: 'x', name: 'By line', visuals: [] }] };
    expect(l.check('page').pass).toBe(true);
    l.answerAll('licences');
    l.answerAll('plan');
    expect(l.check('licences').pass && l.check('plan').pass).toBe(true);
    l.p = { ...l.p, saved: 'cloud' };
    expect(l.check('save').pass).toBe(true);
  });

  it('module 2: Power Query, step by step', () => {
    const l = new Learner(mod('b2'));
    expect(buildModel(l.p).tables).toEqual([]);
    l.cmd('pq');
    expect(l.check('open').pass).toBe(true);
    l.steps(Q_OUTPUT, [{ id: 'a', k: 'promote' }]);
    expect(l.check('headers').pass).toBe(true);
    l.rename(Q_OUTPUT, 'Output');
    expect(l.check('name').pass).toBe(true);
    l.steps(Q_OUTPUT, [{ id: 'b', k: 'remove', cols: ['Shift'] }]);
    expect(l.check('remove').msg).toMatch(/Remarks/);
    l.steps(Q_OUTPUT, [{ id: 'c', k: 'remove', cols: ['Remarks'] }]);
    expect(l.check('remove').pass).toBe(true);
    // Setting types before filtering turns the Total row into an error.
    l.steps(Q_OUTPUT, [{ id: 'd0', k: 'type', cols: [['LineID', 'whole']] }]);
    expect(l.check('types').pass).toBe(false);
    l.p = { ...l.p, queries: l.p.queries.map((q) => (q.id === Q_OUTPUT ? { ...q, steps: q.steps.filter((s) => s.id !== 'd0') } : q)) };
    l.steps(Q_OUTPUT, [{ id: 'd', k: 'filter', col: 'LineID', exclude: ['Total'] }]);
    expect(l.check('filter').msg).toMatch(/blank/);
    l.steps(Q_OUTPUT, [{ id: 'e', k: 'blank' }]);
    expect(l.check('filter').pass).toBe(true);
    l.steps(Q_OUTPUT, [{ id: 'f', k: 'type', cols: [['Date', 'date'], ['LineID', 'whole'], ['StyleID', 'whole'], ['Pieces', 'whole'], ['Target', 'whole'], ['Available min', 'whole']] }]);
    expect(l.check('types').pass).toBe(true);
    // Unpivot Other Columns, then two renames as double-clicking does.
    l.steps(Q_DOWN, [{ id: 'g', k: 'unpivot', keep: ['Line'] }]);
    expect(l.check('unpivot').msg).toMatch(/Week/);
    l.steps(Q_DOWN, [
      { id: 'h', k: 'rename', pairs: [['Attribute', 'Week']] },
      { id: 'i', k: 'rename', pairs: [['Value', 'Hours']] },
    ]);
    expect(l.check('unpivot').msg).toMatch(/Decimal/);
    l.steps(Q_DOWN, [{ id: 'j', k: 'type', cols: [['Hours', 'decimal']] }]);
    expect(l.check('unpivot').pass).toBe(true);
    expect(l.check('apply').msg).toMatch(/Close & Apply/);
    l.apply();
    expect(l.check('apply').pass).toBe(true);
    const m = buildModel(l.p);
    expect(m.tables.map((t) => `${t.name}:${t.rows.length}`).sort()).toEqual(['Downtime:20', 'Line:5', 'Output:100', 'Style:4']);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
  });

  it('module 3: relationships, the date table and month order', () => {
    const l = new Learner(mod('b3'));
    l.cmd('view', 'Model');
    expect(l.check('model').pass).toBe(true);
    // The wrong way round is caught.
    l.rel(['Output', 'LineID'], ['Line', 'LineID']);
    expect(l.check('line').msg).toMatch(/wrong way/);
    l.p = { ...l.p, rels: l.p.rels.slice(0, -1) };
    l.rel(['Line', 'LineID'], ['Output', 'LineID']);
    expect(l.check('line').pass).toBe(true);
    l.rel(['Style', 'StyleID'], ['Output', 'StyleID']);
    expect(l.check('style').pass).toBe(true);
    expect(l.check('single').msg).toMatch(/Single/);
    l.p = { ...l.p, rels: l.p.rels.map((r) => ({ ...r, cross: 'single' })) };
    expect(l.check('single').pass).toBe(true);
    l.p = { ...l.p, calcTables: [{ id: 't', name: 'Date', expr: 'CALENDAR(DATE(2026,1,1), DATE(2026,12,31))' }] };
    expect(l.check('date').msg).toMatch(/Month and Week/);
    l.p = { ...l.p, calcTables: [{ id: 't', name: 'Date', expr: DATE_DAX }] };
    expect(l.check('date').pass).toBe(true);
    expect(l.check('mark').pass).toBe(false);
    l.p = { ...l.p, dateTable: { table: 'Date', col: 'Date' } };
    expect(l.check('mark').pass).toBe(true);
    l.rel(['Date', 'Date'], ['Output', 'Date']);
    expect(l.check('reldate').pass).toBe(true);
    l.p = { ...l.p, calcCols: [{ id: 'c', table: 'Date', name: 'Month No', expr: MONTH_NO_DAX }] };
    expect(l.check('sort').msg).toMatch(/Sort by column/);
    l.p = { ...l.p, sortBy: { 'Date[Month]': 'Month No' } };
    expect(l.check('sort').pass).toBe(true);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
    // A slicer on Line now filters Output.
    expect(evalScalar(buildModel(l.p), 'SUM(Output[Pieces])', [valueFilter('Line', 'Line', ['L02'])])).toBe(9950);
  });

  it('module 4: measures, CALCULATE and TOTALYTD', () => {
    const l = new Learner(mod('b4'));
    l.p = { ...l.p, calcCols: [...l.p.calcCols, { id: 'cc', table: 'Output', name: 'Total Output', expr: 'SUM(Output[Pieces])' }] };
    expect(l.check('total').msg).toMatch(/calculated column/);
    l.p = { ...l.p, calcCols: l.p.calcCols.filter((c) => c.id !== 'cc') };
    l.measure('Total Output', 'SUM(Output[Pieces])');
    l.measure('Total Target', 'SUM(Output[Target])');
    expect(l.check('total').pass).toBe(true);
    l.measure('% of Target', '[Total Output] / [Total Target]', 'percent', 1);
    expect(l.check('pct').msg).toMatch(/DIVIDE/);
    l.measure('% of Target', 'DIVIDE([Total Output], [Total Target])');
    expect(l.check('pct').msg).toMatch(/percentage/);
    l.measure('% of Target', 'DIVIDE([Total Output], [Total Target])', 'percent', 1);
    expect(l.check('pct').pass).toBe(true);
    l.measure('Earned Minutes', 'SUMX(Output, Output[Pieces] * RELATED(Style[SAM]))');
    expect(l.check('earned').pass).toBe(true);
    l.measure('Efficiency', 'DIVIDE([Earned Minutes], SUM(Output[Available min]))', 'percent', 1);
    expect(l.check('eff').pass).toBe(true);
    l.measure('% of Plant Output', 'DIVIDE([Total Output], CALCULATE([Total Output], ALL(Output)))', 'percent', 1);
    expect(l.check('share').msg).toMatch(/ALL\b|L02/);
    l.measure('% of Plant Output', 'DIVIDE([Total Output], CALCULATE([Total Output], ALL(Line)))', 'percent', 1);
    expect(l.check('share').pass).toBe(true);
    l.measure('Output YTD', "TOTALYTD([Total Output], 'Date'[Date])");
    expect(l.check('ytd').pass).toBe(true);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
  });

  it('module 5: cards, a sorted bar chart, a line chart, a slicer and a theme', () => {
    const l = new Learner(mod('b5'));
    for (const n of ['Total Output', '% of Target', 'Efficiency']) l.visual({ type: 'card', vals: [mField(n)] });
    expect(l.check('cards').msg).toMatch(/Downtime h/);
    l.visual({ type: 'card', vals: [mField('Downtime h')] });
    expect(l.check('cards').pass).toBe(true);
    const b = l.visual({ type: 'bar', cat: [cField('Line', 'Line')] });
    expect(l.check('bar').msg).toMatch(/Total Output/);
    l.patch(b.id, { vals: [mField('Total Output')] });
    expect(l.check('bar').pass).toBe(true);
    l.patch(b.id, { sort: { by: 'val', desc: true } });
    expect(l.check('sort').pass).toBe(true);
    l.patch(b.id, { title: 'Output by line', labels: true });
    expect(l.check('format').pass).toBe(true);
    l.visual({ type: 'line', cat: [cField('Date', 'Week')], vals: [mField('Efficiency')] });
    expect(l.check('line').pass).toBe(true);
    l.visual({ type: 'slicer', cat: [cField('Line', 'Line')] });
    expect(l.check('slicer').msg).toMatch(/slicer/);
    l.cmd('slicer', 'L02');
    l.cmd('crossFilter', 'L03');
    expect(l.check('slicer').pass).toBe(true);
    l.p = { ...l.p, theme: 'Frontier' };
    expect(l.check('theme').pass).toBe(true);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
  });

  it('module 6: publish, access, refresh, RLS and the app', () => {
    const l = new Learner(mod('b6'));
    expect(l.check('publish').msg).toMatch(/Publish/);
    l.p = { ...l.p, saved: 'cloud' };
    expect(l.check('save').pass).toBe(true);
    l.svc({ workspace: 'My workspace' });
    expect(l.check('publish').msg).toMatch(/team workspace/);
    l.publish();
    expect(l.check('publish').pass).toBe(true);
    l.cmd('svcOpen', 'report');
    expect(l.check('check').pass).toBe(true);
    expect(l.check('access').msg).toMatch(/Viewer/);
    l.svc({ access: [{ who: 'Line supervisors', role: 'Viewer' }] });
    expect(l.check('access').pass).toBe(true);
    l.svc({ refresh: { on: true, times: ['06:00'], notify: true, signedIn: false } });
    expect(l.check('refresh').msg).toMatch(/credentials/);
    l.svc({ refresh: { on: true, times: ['06:00', '14:00'], notify: true, signedIn: true } });
    expect(l.check('refresh').pass).toBe(true);
    l.p = { ...l.p, roles: [{ id: 'r', name: PLANT, filters: [{ table: 'Line', expr: '[Plant] = "Al Hassan"' }] }] };
    expect(l.check('rls').msg).toMatch(/L01/);
    l.p = { ...l.p, roles: [{ id: 'r', name: PLANT, filters: [{ table: 'Line', expr: `[Plant] = "${PLANT}"` }] }] };
    expect(l.check('rls').msg).toMatch(/View as/);
    l.cmd('viewAs', PLANT);
    expect(l.check('rls').pass).toBe(true);
    const m = buildModel(l.p);
    expect(evalScalar(m, '[Total Output]', roleFilters(m, l.p.roles[0].filters))).toBe(12170 + 9950 + 12800);
    l.svc({ app: { audience: 'Line supervisors' }, web: true });
    expect(l.check('app').msg).toMatch(/Publish to web/);
    l.svc({ web: false });
    expect(l.check('app').pass).toBe(true);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
  });

  it('module 7: the whole checklist from the raw export', () => {
    const l = new Learner(mod('b7'));
    l.answerAll('plan');
    expect(l.check('plan').pass).toBe(true);
    l.clean();
    expect(l.check('clean').pass).toBe(true);
    l.model();
    expect(l.check('model').pass).toBe(true);
    l.measures();
    expect(l.check('measures').pass).toBe(true);
    const page = finishedPage();
    l.p = { ...l.p, pages: [page] };
    expect(l.check('page').pass).toBe(true);
    l.publish();
    l.share();
    expect(l.check('share').pass).toBe(true);
    expect(findTable(buildModel(l.p), 'Date')).toBeTruthy();
  });

  it('the cleaned Output query keeps every data row', () => {
    const q = buildPbix('clean').queries.find((x) => x.id === Q_OUTPUT)!;
    const r = runSteps(q.source, q.steps);
    expect(r.rows.length).toBe(OUTPUT.length);
    expect(r.rows.reduce((a, x) => a + Number(x[3]), 0)).toBe(TOTAL_OUTPUT);
  });
});

describe('relationship cardinality', () => {
  it('names the unique side as the one side', () => {
    const m = buildModel(buildPbix('clean'));
    const line = { table: 'Line', col: 'LineID' };
    const out = { table: 'Output', col: 'LineID' };
    expect(cardinality(m, line, out)).toBe('One to many (1:*)');
    expect(cardinality(m, out, line)).toBe('Many to one (*:1)');
  });
});
