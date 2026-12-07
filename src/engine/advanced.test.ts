import { describe, expect, it } from 'vitest';
import { place, sheetFrom } from '../course/types';
import { dateSerial } from './format';
import { SheetCalc, normalizeFormula, shiftFormula } from './formula';
import { isError, type Sheet, type Workbook } from './types';

/** The 8-row output sample from the Advanced deck (A1:D9). */
const OUT: (string | number)[][] = [
  ['Date', 'Line', 'Shift', 'Qty'],
  ['02-Nov', 'L01', 'A', 640],
  ['02-Nov', 'L01', 'B', 610],
  ['02-Nov', 'L02', 'A', 520],
  ['02-Nov', 'L02', 'B', 470],
  ['03-Nov', 'L01', 'A', 655],
  ['03-Nov', 'L01', 'B', 600],
  ['03-Nov', 'L02', 'A', 540],
  ['03-Nov', 'L02', 'B', 505],
];

function calcOf(cells: Record<string, string | number>, opts: Partial<Sheet> = {}, wb?: Partial<Workbook>) {
  const s = place(sheetFrom('S', OUT, opts), cells);
  const book: Workbook = { sheets: [s], active: 0, ...wb };
  return { calc: new SheetCalc(s, book), v: (a: string) => new SheetCalc(s, book).evalFormula(a) };
}

const val = (c: SheetCalc, a: string) => {
  const m = /^([A-Z]+)(\d+)$/.exec(a)!;
  const col = m[1].split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
  return c.value(Number(m[2]) - 1, col);
};

describe('lookups', () => {
  it('XLOOKUP with several criteria, last match and two-way', () => {
    const { calc } = calcOf({
      F1: '=XLOOKUP(1,(B2:B9="L02")*(C2:C9="B"),D2:D9)',
      F2: '=XLOOKUP("L01",B2:B9,D2:D9,,0,-1)',
      F3: '=XLOOKUP("L09",B2:B9,D2:D9,"Not found")',
    });
    expect(val(calc, 'F1')).toBe(470);
    expect(val(calc, 'F2')).toBe(600);
    expect(val(calc, 'F3')).toBe('Not found');
  });

  it('INDEX and MATCH, and the two-way XLOOKUP', () => {
    const s = sheetFrom('M', [
      ['Line', 'Jan', 'Feb', 'Mar'],
      ['L01', 24800, 23900, 25600],
      ['L02', 21300, 22100, 20900],
      ['L03', 26100, 25400, 27000],
    ]);
    const c = new SheetCalc(s);
    expect(c.evalFormula('INDEX(B2:D4, MATCH("L03",A2:A4,0), MATCH("Feb",B1:D1,0))')).toBe(25400);
    expect(c.evalFormula('MATCH("Feb",B1:D1,0)')).toBe(2);
    expect(c.evalFormula('INDEX(B2:D4,3,2)')).toBe(25400);
    expect(c.evalFormula('XLOOKUP("L03",A2:A4,XLOOKUP("Feb",B1:D1,B2:D4))')).toBe(25400);
  });
});

describe('dynamic arrays', () => {
  it('spill FILTER and SORT into the cells around them', () => {
    const { calc } = calcOf({ F1: '=SORT(FILTER(A2:D9,B2:B9="L02"),4,-1)' });
    expect(val(calc, 'F1')).toBe('03-Nov');
    expect(val(calc, 'I1')).toBe(540);
    expect(val(calc, 'I4')).toBe(470);
    expect(val(calc, 'H4')).toBe('B');
    expect(val(calc, 'F5')).toBe(null);
    expect(calc.spillAt(2, 7)).toEqual({ r: 0, c: 5, rows: 4, cols: 4 });
  });

  it('shows #SPILL! when something is in the way', () => {
    const { calc } = calcOf({ F1: '=UNIQUE(B2:B9)', F2: 'x' });
    const v = val(calc, 'F1');
    expect(isError(v) && v.error).toBe('#SPILL!');
  });

  it('builds a self-updating summary with F2# and SUMIFS', () => {
    const { calc } = calcOf({ F2: '=SORT(UNIQUE(B2:B9))', G2: '=SUMIFS(D2:D9,B2:B9,F2#)', H1: '=COUNTA(F2#)' });
    expect([val(calc, 'F2'), val(calc, 'F3')]).toEqual(['L01', 'L02']);
    expect([val(calc, 'G2'), val(calc, 'G3')]).toEqual([2505, 2035]);
    expect(val(calc, 'H1')).toBe(2);
  });

  it('SORTBY, SEQUENCE, TRANSPOSE and FILTER with nothing found', () => {
    const { calc, v } = calcOf({ F1: '=SEQUENCE(3,1,10,5)' });
    expect([val(calc, 'F1'), val(calc, 'F2'), val(calc, 'F3')]).toEqual([10, 15, 20]);
    expect(v('INDEX(SORTBY(B2:B9,D2:D9,-1),1)')).toBe('L01');
    const e = v('FILTER(A2:A9,B2:B9="L09")');
    expect(isError(e) && e.error).toBe('#CALC!');
    expect(v('FILTER(A2:A9,B2:B9="L09","None")')).toBe('None');
  });

  it('a later formula can read spilled cells', () => {
    const { calc } = calcOf({ F1: '=G3*2', G1: '=SEQUENCE(4)' });
    expect(val(calc, 'F1')).toBe(6);
  });
});

describe('LET, LAMBDA, SUMPRODUCT and SWITCH', () => {
  it('LET names parts of a formula', () => {
    const { v } = calcOf({});
    expect(v('LET(qty,SUMIFS(D2:D9,B2:B9,"L02"),target,2000,IF(target=0,0,qty/target))')).toBeCloseTo(2035 / 2000);
  });

  it('defined names for inputs, and a LAMBDA called by name', () => {
    const { v } = calcOf({ K2: 18, K3: 480 }, {}, { names: { Operators: 'S!$K$2', Minutes: 'S!$K$3', EFF: 'LAMBDA(qty, target, IF(target=0, 0, qty/target))' } });
    expect(v('Operators*Minutes')).toBe(8640);
    expect(v('EFF(470,500)')).toBeCloseTo(0.94);
    expect(v('EFF(470,0)')).toBe(0);
  });

  it('SUMPRODUCT works out efficiency and counts with conditions', () => {
    const { v } = calcOf({});
    expect(v('SUMPRODUCT((B2:B9="L01")*(D2:D9>600))')).toBe(3);
    const s = sheetFrom('E', [
      ['Style', 'Qty', 'SMV'],
      ['ST-104', 320, 12.5],
      ['ST-221', 150, 18.2],
    ]);
    expect(new SheetCalc(s).evalFormula('SUMPRODUCT(B2:B3,C2:C3)/(18*480)')).toBeCloseTo(6730 / 8640);
  });

  it('SWITCH with a default', () => {
    const { v } = calcOf({});
    expect(v('SWITCH("B","A","Morning","B","Evening","Unknown")')).toBe('Evening');
    expect(v('SWITCH("C","A","Morning","B","Evening","Unknown")')).toBe('Unknown');
  });
});

describe('text and dates', () => {
  it('TEXTSPLIT, TEXTAFTER, TEXTBEFORE and TEXTJOIN', () => {
    const { calc, v } = calcOf({ F1: '=TEXTSPLIT("L01|ST-104|BLK","|")' });
    expect([val(calc, 'F1'), val(calc, 'G1'), val(calc, 'H1')]).toEqual(['L01', 'ST-104', 'BLK']);
    expect(v('TEXTAFTER("L01|ST-104|BLK","|",-1)')).toBe('BLK');
    expect(v('TEXTBEFORE("L01|ST-104|BLK","|")')).toBe('L01');
    expect(v('TEXTJOIN(", ",TRUE,UNIQUE(B2:B9))')).toBe('L01, L02');
  });

  it('EOMONTH, EDATE and WORKDAY.INTL with a Friday–Saturday weekend', () => {
    const { v } = calcOf({});
    expect(v('EOMONTH(DATE(2026,11,2),0)')).toBe(dateSerial(2026, 11, 30));
    expect(v('EDATE(DATE(2026,11,2),3)')).toBe(dateSerial(2027, 2, 2));
    expect(v('WORKDAY.INTL(DATE(2026,11,2),10,7)')).toBe(dateSerial(2026, 11, 16));
  });

  it('IFNA only catches #N/A', () => {
    const { v } = calcOf({});
    expect(v('IFNA(XLOOKUP("L09",B2:B9,D2:D9),"Not found")')).toBe('Not found');
    const e = v('IFNA(1/0,"x")');
    expect(isError(e) && e.error).toBe('#DIV/0!');
  });
});

describe('workbook references', () => {
  it('reads other sheets and tables on other sheets', () => {
    const data = sheetFrom('Data', OUT, { tables: [{ name: 'tblOutput', range: { r1: 0, c1: 0, r2: 8, c2: 3 }, totalRow: false, banded: true }] });
    const dash = sheetFrom('Dash', [['=SUM(tblOutput[Qty])', "=Data!D2+'Data'!D3", '=ROWS(tblOutput)']]);
    const wb: Workbook = { sheets: [data, dash], active: 1 };
    const c = new SheetCalc(dash, wb);
    expect(c.value(0, 0)).toBe(4540);
    expect(c.value(0, 1)).toBe(1250);
    expect(c.value(0, 2)).toBe(8);
  });

  it('keeps sheet names and # when formulas are copied', () => {
    expect(shiftFormula("Data!A1+'My data'!B2+G2#", 1, 1)).toBe("Data!B2+'My data'!C3+H3#");
    expect(normalizeFormula('xlookup(1,a1:a2,b1:b2,,0,-1)')).toBe('XLOOKUP(1,A1:A2,B1:B2,,0,-1)');
  });
});

describe('GETPIVOTDATA', () => {
  it('reads a value from a PivotTable by its labels', () => {
    const s = sheetFrom('P', [
      [],
      [],
      ['Row Labels', 'Sum of Qty'],
      ['L01', 12170],
      ['L03', 12800],
      ['Grand Total', 24970],
    ]);
    const p = { ...s, pivots: [{ id: 'p', source: { sheet: 'Data', range: { r1: 0, c1: 0, r2: 1, c2: 1 } }, at: { r: 2, c: 0 }, rows: ['Line'], cols: [], values: [{ field: 'Qty', agg: 'sum' as const }], out: { r1: 2, c1: 0, r2: 5, c2: 1 } }] };
    const c = new SheetCalc(p);
    expect(c.evalFormula('GETPIVOTDATA("Sum of Qty",$A$3,"Line","L03")')).toBe(12800);
    expect(c.evalFormula('GETPIVOTDATA("Sum of Qty",$A$3)')).toBe(24970);
  });
});
