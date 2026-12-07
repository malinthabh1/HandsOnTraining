/**
 * Practice data shared by the Advanced course: output of five lines for 1–12 November 2026.
 * The line totals match the training deck (L01 12,170 · L02 9,950 · L03 12,800 · L04 11,630 ·
 * L05 11,100, total 57,650 against a target of 58,000).
 */
import { dateSerial } from '../engine/format';
import { isError, type Rng, type Sheet, type TableDef, type Value } from '../engine/types';
import { hdr, sheetFrom, type CellSpec, type SheetView } from './types';

export interface LineInfo {
  line: string;
  style: string;
  total: number;
  target: number;
}

export const LINES: LineInfo[] = [
  { line: 'L01', style: 'ST-104', total: 12170, target: 12000 },
  { line: 'L02', style: 'ST-221', total: 9950, target: 11000 },
  { line: 'L03', style: 'ST-104', total: 12800, target: 12000 },
  { line: 'L04', style: 'ST-330', total: 11630, target: 12000 },
  { line: 'L05', style: 'ST-221', total: 11100, target: 11000 },
];

export const DAYS = 12;
export const GRAND_TOTAL = 57650;
export const GRAND_TARGET = 58000;

/** Ups and downs around the daily average; they add up to 0 so each line keeps its total. */
const WOBBLE = [30, -20, 10, -40, 25, -5, 15, -30, 20, -10, 35, -30];

/** Daily target: 1,000 a day, or 900 (950 every third day) on the two lines with a lighter style. */
const dailyTarget = (l: LineInfo, day: number) => (l.target === 12000 ? 1000 : day % 3 === 0 ? 950 : 900);

export interface OutRow {
  day: number;
  date: number;
  line: string;
  style: string;
  qty: number;
  target: number;
}

export const ROWS: OutRow[] = [];
for (let d = 1; d <= DAYS; d++)
  LINES.forEach((l, i) => {
    const base = Math.floor(l.total / DAYS);
    const extra = d <= l.total - base * DAYS ? 1 : 0;
    ROWS.push({ day: d, date: dateSerial(2026, 11, d), line: l.line, style: l.style, qty: base + extra + WOBBLE[(d - 1 + i * 3) % DAYS], target: dailyTarget(l, d) });
  });

/** Last row of the data on a sheet (1-based): header in row 1, 60 rows below it. */
export const LAST = ROWS.length + 1;
export const DATA_RANGE: Rng = { r1: 0, c1: 0, r2: ROWS.length, c2: 4 };

export const BUYERS: [string, string][] = [
  ['ST-104', 'Buyer A'],
  ['ST-221', 'Buyer B'],
  ['ST-330', 'Buyer C'],
];

/** Date, Line, Style, Qty, Target in A1:E61, with optional extra cells per row (from column F on). */
export function outputRows(extra: (r: number) => CellSpec[] = () => []): CellSpec[][] {
  return [
    [...['Date', 'Line', 'Style', 'Qty', 'Target'].map(hdr), ...extra(0)],
    ...ROWS.map((r, i) => [{ v: r.date, fmt: 'date' as const }, r.line, r.style, r.qty, r.target, ...extra(i + 1)] as CellSpec[]),
  ];
}

export const outputTable = (name: string): TableDef => ({ name, range: DATA_RANGE, totalRow: false, banded: true });

/** The Data sheet: the output with or without a table. */
export function dataSheet(opts: Partial<Sheet> = {}, extra?: (r: number) => CellSpec[]): Sheet {
  return sheetFrom('Data', outputRows(extra), { colW: { 0: 90 }, ...opts });
}

export const near = (got: Value, want: number, tol = 1e-6) => typeof got === 'number' && Math.abs(got - want) < tol;

/** First problem with a cell's value, or null when it matches. */
export function wrongValue(v: SheetView, a: string, want: string | number, tol = 1e-6): string | null {
  const got = v.value(a);
  if (got === null || got === '') return `${a} is still empty.`;
  if (isError(got)) return `${a} shows ${got.error}.`;
  const ok = typeof want === 'number' ? near(got, want, tol) : String(got).trim().toLowerCase() === want.toLowerCase();
  return ok ? null : `${a} shows “${v.text(a)}” but should be ${typeof want === 'number' ? want.toLocaleString('en-US', { maximumFractionDigits: 4 }) : `“${want}”`}.`;
}

/** The table that starts at A1 on a sheet, if any. */
export const tableAtA1 = (v: SheetView) => (v.raw.tables ?? []).find((t) => t.range.r1 === 0 && t.range.c1 === 0);
