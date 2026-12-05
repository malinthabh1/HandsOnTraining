import { describe, expect, it } from 'vitest';
import { autoFill } from './autofill';
import { flashFill } from './flashfill';
import { formatValue, parseInput } from './format';
import { SheetCalc, formulaProblem, shiftFormula } from './formula';
import { ctrlJump, makeSheet, withCells } from './sheet';
import type { Cell } from './types';

const sheetWith = (cells: [number, number, Cell][]) => withCells(makeSheet('S'), cells);

describe('formulas', () => {
  it('SUM skips numbers stored as text in a range (deck slide 11)', () => {
    const s = sheetWith([
      [0, 0, { v: 1250 }],
      [1, 0, { v: 980 }],
      [2, 0, { v: '1310' }],
      [3, 0, { v: 1320 }],
      [4, 0, { v: '980' }],
      [5, 0, { f: 'SUM(A1:A5)' }],
    ]);
    expect(new SheetCalc(s).value(5, 0)).toBe(3550);
  });

  it('handles precedence, unary minus and text joins', () => {
    const calc = new SheetCalc(sheetWith([[0, 0, { v: 4 }]]));
    expect(calc.evalFormula('1+2*3')).toBe(7);
    expect(calc.evalFormula('-2^2')).toBe(4);
    expect(calc.evalFormula('A1*10%')).toBeCloseTo(0.4);
    expect(calc.evalFormula('"L"&A1')).toBe('L4');
    expect(calc.evalFormula('A1/0')).toEqual({ error: '#DIV/0!' });
    expect(calc.evalFormula('SUMM(A1)')).toEqual({ error: '#NAME?' });
    expect(calc.evalFormula('IF(A1>3,"High","Low")')).toBe('High');
    expect(calc.evalFormula('PROPER("PERERA kasun")')).toBe('Perera Kasun');
  });

  it('shifts relative references and keeps $ anchors', () => {
    expect(shiftFormula('B1*10', 1, 0)).toBe('B2*10');
    expect(shiftFormula('C2/$C$10+sum(A1:A3)', 2, 1)).toBe('D4/$C$10+SUM(B3:B5)');
    expect(shiftFormula('A1', -1, 0)).toBe('#REF!');
  });

  it('reports syntax problems', () => {
    expect(formulaProblem('SUM(A1')).not.toBeNull();
    expect(formulaProblem('SUM(A1:A3)')).toBeNull();
  });
});

describe('input', () => {
  it('drops leading zeros unless the cell is Text', () => {
    expect(parseInput('00123')).toEqual({ v: 123 });
    expect(parseInput('00123', { fmt: 'text' })).toEqual({ v: '00123', fmt: 'text' });
    expect(parseInput("'00123")).toEqual({ v: '00123' });
  });
  it('recognises dates and percentages', () => {
    const d = parseInput('02-Nov-2026')!;
    expect(d.fmt).toBe('date');
    expect(formatValue(d.v as number, 'date')).toBe('02-Nov-26');
    expect(parseInput('95%')).toEqual({ v: 0.95, fmt: 'percent' });
  });
});

describe('autofill', () => {
  it('continues days, months, steps and codes', () => {
    expect(autoFill([{ v: 'Mon' }], 3, 1, 0).map((c) => c?.v)).toEqual(['Tue', 'Wed', 'Thu']);
    expect(autoFill([{ v: 'Sat' }], 2, 1, 0).map((c) => c?.v)).toEqual(['Sun', 'Mon']);
    expect(autoFill([{ v: 'Jan' }], 2, 1, 0).map((c) => c?.v)).toEqual(['Feb', 'Mar']);
    expect(autoFill([{ v: 10 }, { v: 20 }], 3, 1, 0).map((c) => c?.v)).toEqual([30, 40, 50]);
    expect(autoFill([{ v: 7 }], 2, 1, 0).map((c) => c?.v)).toEqual([7, 7]);
    expect(autoFill([{ v: 'L01' }], 2, 1, 0).map((c) => c?.v)).toEqual(['L02', 'L03']);
  });
  it('copies formulas with shifted references', () => {
    expect(autoFill([{ f: 'B1*10' }], 3, 1, 0).map((c) => c?.f)).toEqual(['B2*10', 'B3*10', 'B4*10']);
  });
});

describe('flash fill', () => {
  it('reorders names from one example (deck slide 13)', () => {
    const src = ['PERERA, Kasun', 'HADDAD, Rania', 'SILVA, Nimal', 'KHALIL, Omar'];
    const r = flashFill(src, ['Kasun Perera', null, null, null]);
    expect(r.ok).toBe(true);
    expect(r.values).toEqual(['Kasun Perera', 'Rania Haddad', 'Nimal Silva', 'Omar Khalil']);
  });
  it('builds initials', () => {
    const r = flashFill(['Kasun Perera', 'Rania Haddad'], ['K. Perera', null]);
    expect(r.values[1]).toBe('R. Haddad');
  });
});

describe('ctrl + arrow', () => {
  const s = sheetWith([
    [0, 0, { v: 'a' }],
    [1, 0, { v: 'b' }],
    [2, 0, { v: 'c' }],
    [6, 0, { v: 'd' }],
  ]);
  it('jumps to the edge of the block, then to the next block, then to the sheet edge', () => {
    expect(ctrlJump(s, { r: 0, c: 0 }, 1, 0)).toEqual({ r: 2, c: 0 });
    expect(ctrlJump(s, { r: 2, c: 0 }, 1, 0)).toEqual({ r: 6, c: 0 });
    expect(ctrlJump(s, { r: 6, c: 0 }, 1, 0)).toEqual({ r: 99, c: 0 });
  });
});
