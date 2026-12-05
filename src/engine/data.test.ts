import { describe, expect, it } from 'vitest';
import { cfLooks } from './cf';
import { applyFilter, computePivot, goToSpecial, readSource, removeDuplicates, replaceAll, sortRange } from './data';
import { dateSerial, formatValue } from './format';
import { SheetCalc, textFormat } from './formula';
import { makeSheet, withCells } from './sheet';
import type { Cell, Sheet } from './types';

function grid(rows: (string | number | null)[][]): Sheet {
  const ch: [number, number, Cell][] = [];
  rows.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v === null) return;
      ch.push([r, c, typeof v === 'string' && v.startsWith('=') ? { f: v.slice(1) } : { v }]);
    }),
  );
  return withCells(makeSheet('S'), ch);
}

const prod = grid([
  ['Line', 'Style', 'Qty', 'Target'],
  ['L01', 'ST-101', 1250, 1200],
  ['L02', 'ST-102', 980, 1100],
  ['L01', 'ST-103', 1310, 1200],
  ['L03', 'ST-101', 1320, 1300],
  ['L02', 'ST-101', 980, 1100],
]);

describe('new functions', () => {
  const calc = new SheetCalc(prod);
  it('SUMIFS / COUNTIFS / AVERAGEIFS with operators and wildcards', () => {
    expect(calc.evalFormula('SUMIFS(C2:C6,A2:A6,"L01")')).toBe(2560);
    expect(calc.evalFormula('COUNTIFS(A2:A6,"L02",C2:C6,">=1000")')).toBe(0);
    expect(calc.evalFormula('COUNTIFS(C2:C6,">=1000")')).toBe(3);
    expect(calc.evalFormula('AVERAGEIFS(C2:C6,A2:A6,"L02")')).toBe(980);
    expect(calc.evalFormula('SUMIF(B2:B6,"ST-10?",C2:C6)')).toBe(5840);
    expect(calc.evalFormula('COUNTIF(B2:B6,"*101")')).toBe(3);
    expect(calc.evalFormula('SUMIF(C2:C6,">1000")')).toBe(3880);
  });
  it('XLOOKUP with if_not_found, VLOOKUP exact', () => {
    expect(calc.evalFormula('XLOOKUP("ST-103",B2:B6,C2:C6)')).toBe(1310);
    expect(calc.evalFormula('XLOOKUP("ST-999",B2:B6,C2:C6,"Not found")')).toBe('Not found');
    expect(calc.evalFormula('XLOOKUP("ST-999",B2:B6,C2:C6)')).toEqual({ error: '#N/A' });
    expect(calc.evalFormula('VLOOKUP("L03",A2:D6,4,FALSE)')).toBe(1300);
  });
  it('IF family', () => {
    expect(calc.evalFormula('IF(C2>=D2,"On target","Below")')).toBe('On target');
    expect(calc.evalFormula('IFS(C3>=D3,"On target",TRUE,"Below")')).toBe('Below');
    expect(calc.evalFormula('IFERROR(1/0,"-")')).toBe('-');
  });
  it('dates, TEXT and NETWORKDAYS.INTL', () => {
    expect(calc.evalFormula('DATE(2026,11,2)')).toBe(dateSerial(2026, 11, 2));
    expect(calc.evalFormula('MONTH(DATE(2026,11,2))')).toBe(11);
    expect(calc.evalFormula('TEXT(DATE(2026,11,2),"mmm-yyyy")')).toBe('Nov-2026');
    expect(calc.evalFormula('TEXT(0.891,"0.0%")')).toBe('89.1%');
    expect(calc.evalFormula('TEXT(1250,"#,##0")')).toBe('1,250');
    // November 2026 with a Friday–Saturday weekend
    expect(calc.evalFormula('NETWORKDAYS.INTL(DATE(2026,11,1),DATE(2026,11,30),7)')).toBe(22);
    expect(calc.evalFormula('NETWORKDAYS(DATE(2026,11,1),DATE(2026,11,30))')).toBe(21);
    expect(textFormat(46328, 'dd-mmm-yy')).toBe(formatValue(46328, 'date'));
  });
  it('SUBTOTAL skips rows hidden by a filter', () => {
    const s = applyFilter({ ...prod, filter: { range: { r1: 0, c1: 0, r2: 5, c2: 3 }, criteria: { 0: { values: ['L02'] } } } });
    expect(new SheetCalc(s).evalFormula('SUBTOTAL(109,C2:C6)')).toBe(1960);
    expect(new SheetCalc(s).evalFormula('SUM(C2:C6)')).toBe(5840);
  });
});

describe('number formats', () => {
  it('comma, currency, percent with decimals', () => {
    expect(formatValue(1250, 'number', 2)).toBe('1,250.00');
    expect(formatValue(1250, 'currency')).toBe('$1,250.00');
    expect(formatValue(0.891, 'percent', 0)).toBe('89%');
    expect(formatValue(0.891, 'percent', 1)).toBe('89.1%');
  });
});

describe('data tools', () => {
  it('sorts rows together, largest first, and moves formulas with their row', () => {
    const s = withCells(prod, [[1, 4, { f: 'C2-D2' }], [2, 4, { f: 'C3-D3' }], [3, 4, { f: 'C4-D4' }], [4, 4, { f: 'C5-D5' }], [5, 4, { f: 'C6-D6' }]]);
    const out = sortRange(s, { r1: 0, c1: 0, r2: 5, c2: 4 }, [{ col: 2, desc: true }], true);
    const calc = new SheetCalc(out);
    expect([1, 2, 3, 4, 5].map((r) => calc.value(r, 2))).toEqual([1320, 1310, 1250, 980, 980]);
    expect(calc.value(1, 0)).toBe('L03');
    expect(calc.value(1, 4)).toBe(20);
  });
  it('removes duplicate rows', () => {
    const s = withCells(prod, [[6, 0, { v: 'L01' }], [6, 1, { v: 'ST-101' }], [6, 2, { v: 1250 }], [6, 3, { v: 1200 }]]);
    const res = removeDuplicates(s, { r1: 0, c1: 0, r2: 6, c2: 3 }, [0, 1, 2, 3], true);
    expect(res.removed).toBe(1);
    expect(res.remain).toBe(5);
  });
  it('replaces text and finds blanks', () => {
    const s = grid([['Line-01'], [null], ['Line-02']]);
    const { count } = replaceAll(s, 'Line-', 'L', { matchCase: false, whole: false });
    expect(count).toBe(2);
    expect(goToSpecial(s, { r1: 0, c1: 0, r2: 2, c2: 0 }, 'blanks')).toEqual([{ r1: 1, c1: 0, r2: 1, c2: 0 }]);
  });
  it('builds a pivot of Qty by Line', () => {
    const src = readSource(prod, { r1: 0, c1: 0, r2: 5, c2: 3 });
    const { changes } = computePivot(src, { id: 'p', source: { sheet: 'S', range: { r1: 0, c1: 0, r2: 5, c2: 3 } }, at: { r: 2, c: 0 }, rows: ['Line'], cols: [], values: [{ field: 'Qty', agg: 'sum' }] });
    const at = (r: number, c: number) => changes.find((x) => x[0] === r && x[1] === c)?.[2]?.v;
    expect(at(2, 1)).toBe('Sum of Qty');
    expect(at(3, 0)).toBe('L01');
    expect(at(3, 1)).toBe(2560);
    expect(at(6, 0)).toBe('Grand Total');
    expect(at(6, 1)).toBe(5840);
  });
  it('conditional formatting highlights values under 95%', () => {
    const s = withCells(grid([[0.96], [0.891], [1.02]]), []);
    const looks = cfLooks({ ...s, cf: [{ id: '1', range: { r1: 0, c1: 0, r2: 2, c2: 0 }, kind: 'lt', v1: 0.95, style: 'red' }] }, new SheetCalc(s));
    expect(looks.has('1,0')).toBe(true);
    expect(looks.has('0,0')).toBe(false);
  });
});
