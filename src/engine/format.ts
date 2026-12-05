import { generalText, looksNumeric, normalizeFormula, textToNumber } from './formula';
import { isError, type Cell, type NumFmt, type Value } from './types';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86400000;
const EPOCH = Date.UTC(1899, 11, 30);

/** Excel date serial (days since 30 Dec 1899) */
export const dateSerial = (y: number, m: number, d: number) =>
  Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAY_MS);

export function serialToDate(n: number): Date {
  return new Date(EPOCH + Math.floor(n) * DAY_MS);
}

function parseDate(t: string): number | null {
  let m = /^(\d{1,2})[-\s/]([A-Za-z]{3,9})(?:[-\s/](\d{2}|\d{4}))?$/.exec(t);
  if (m) {
    const mi = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
    if (mi < 0) return null;
    let y = m[3] ? parseInt(m[3], 10) : new Date().getFullYear();
    if (y < 100) y += 2000;
    const d = parseInt(m[1], 10);
    if (d < 1 || d > 31) return null;
    return dateSerial(y, mi + 1, d);
  }
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  if (m) return dateSerial(+m[1], +m[2], +m[3]);
  return null;
}

/**
 * Turn what the learner typed into a cell, following Excel's rules:
 * "=" starts a formula, numbers become numbers (so 00123 becomes 123) unless the
 * cell is formatted as Text, and a leading apostrophe forces text.
 */
export function parseInput(text: string, existing?: Cell): Cell | null {
  const fmt: NumFmt = existing?.fmt ?? 'general';
  const base: Cell = {};
  if (existing?.s) base.s = existing.s;
  if (existing?.fmt) base.fmt = existing.fmt;
  if (text === '') return existing?.s || existing?.fmt ? base : null;

  if (fmt === 'text') return { ...base, v: text };
  if (text.startsWith("'")) return { ...base, v: text.slice(1) };
  if (text.startsWith('=') && text.length > 1) return { ...base, f: normalizeFormula(text.slice(1)) };

  const t = text.trim();
  if (looksNumeric(t)) {
    const n = textToNumber(t)!;
    const out: Cell = { ...base, v: n };
    if (t.endsWith('%') && fmt === 'general') out.fmt = 'percent';
    else if (t.includes(',') && fmt === 'general') out.fmt = 'number';
    return out;
  }
  const up = t.toUpperCase();
  if (up === 'TRUE' || up === 'FALSE') return { ...base, v: up === 'TRUE' };
  const d = parseDate(t);
  if (d !== null) return { ...base, v: d, fmt: fmt === 'general' ? 'date' : fmt };
  return { ...base, v: text };
}

/** Default decimal places a format shows when the cell has none set. */
export const defaultDec = (fmt: NumFmt | undefined, v?: number): number => {
  if (fmt === 'currency') return 2;
  if (fmt === 'percent') return 1;
  if (fmt === 'number') return v !== undefined && !Number.isInteger(v) ? 2 : 0;
  if (v === undefined || Number.isInteger(v)) return 0;
  const s = generalText(v);
  const i = s.indexOf('.');
  return i < 0 ? 0 : Math.min(9, s.length - i - 1);
};

const fixed = (v: number, dec: number, group = true) =>
  v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: group });

export function formatValue(v: Value, fmt: NumFmt = 'general', dec?: number): string {
  if (v === null || v === undefined) return '';
  if (isError(v)) return v.error;
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'string') return v;
  switch (fmt) {
    case 'number':
      return fixed(v, dec ?? defaultDec('number', v));
    case 'currency':
      return `${v < 0 ? '-' : ''}$${fixed(Math.abs(v), dec ?? 2)}`;
    case 'percent':
      return `${fixed(v * 100, dec ?? 1, false)}%`;
    case 'date': {
      const d = serialToDate(v);
      return `${String(d.getUTCDate()).padStart(2, '0')}-${MONTH_NAMES[d.getUTCMonth()]}-${String(
        d.getUTCFullYear(),
      ).slice(2)}`;
    }
    default:
      return dec === undefined ? generalText(v) : fixed(v, dec, false);
  }
}

/** Display text of a cell, given its calculated value. */
export const cellText = (v: Value, cell: Cell | undefined) => formatValue(v, cell?.fmt, cell?.dec);

/** What the formula bar shows for a cell (the formula, not its result). */
export function rawText(cell: Cell | undefined): string {
  if (!cell) return '';
  if (cell.f !== undefined) return `=${cell.f}`;
  const v = cell.v;
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') {
    if (cell.fmt === 'date' || cell.fmt === 'percent') return formatValue(v, cell.fmt);
    return generalText(v);
  }
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return v;
}

/** A number stored as text — Excel flags these with a small green triangle. */
export const isTextNumber = (cell: Cell | undefined) =>
  !!cell && cell.f === undefined && typeof cell.v === 'string' && looksNumeric(cell.v);

export const fmtLabel: Record<NumFmt, string> = {
  general: 'General',
  number: 'Number',
  currency: 'Currency',
  percent: 'Percentage',
  date: 'Short Date',
  text: 'Text',
};
