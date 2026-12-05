import { shiftFormula } from './formula';
import type { Cell } from './types';

const LISTS = [
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
];

function findList(s: string): { list: string[]; idx: number } | null {
  const low = s.trim().toLowerCase();
  for (const list of LISTS) {
    const idx = list.findIndex((x) => x.toLowerCase() === low);
    if (idx >= 0) return { list, idx };
  }
  return null;
}

function matchCase(template: string, word: string): string {
  if (template === template.toUpperCase() && template !== template.toLowerCase()) return word.toUpperCase();
  if (template === template.toLowerCase()) return word.toLowerCase();
  return word;
}

const clean = (x: number) => parseFloat(x.toPrecision(12));
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Value generator for position p (0 = first source cell), or null when the pattern is just copied. */
function series(src: Cell[]): ((p: number) => number | string) | null {
  const k = src.length;
  if (src.some((c) => c.f !== undefined || c.v === undefined || c.v === null)) return null;
  const vals = src.map((c) => c.v!);

  if (vals.every((v) => typeof v === 'number')) {
    const ns = vals as number[];
    if (k === 1) {
      // A single date steps by one day; a single number is copied (Excel's default).
      return src[0].fmt === 'date' ? (p) => ns[0] + p : null;
    }
    const step = ns[1] - ns[0];
    const arithmetic = ns.every((v, i) => i === 0 || Math.abs(v - ns[i - 1] - step) < 1e-9);
    if (arithmetic) return (p) => clean(ns[0] + step * p);
    const mx = (k - 1) / 2;
    const my = ns.reduce((s, v) => s + v, 0) / k;
    let num = 0;
    let den = 0;
    ns.forEach((v, i) => {
      num += (i - mx) * (v - my);
      den += (i - mx) ** 2;
    });
    const b = num / den;
    return (p) => clean(my + b * (p - mx));
  }

  if (vals.every((v) => typeof v === 'string')) {
    const strs = vals as string[];
    const hits = strs.map(findList);
    if (hits.every((h) => h && h.list === hits[0]!.list)) {
      const list = hits[0]!.list;
      const step = k === 1 ? 1 : hits[1]!.idx - hits[0]!.idx;
      const ok = hits.every((h, i) => i === 0 || mod(h!.idx - hits[i - 1]!.idx - step, list.length) === 0);
      if (!ok) return null;
      return (p) => matchCase(strs[0], list[mod(hits[0]!.idx + step * p, list.length)]);
    }
    const parts = strs.map((s) => /^(.*?)(\d+)$/.exec(s));
    if (parts.every((m) => m && m[1] === parts[0]![1])) {
      const prefix = parts[0]![1];
      const nums = parts.map((m) => parseInt(m![2], 10));
      const width = parts[0]![2].startsWith('0') ? parts[0]![2].length : 0;
      const step = k === 1 ? 1 : nums[1] - nums[0];
      if (!nums.every((v, i) => i === 0 || v - nums[i - 1] === step)) return null;
      return (p) => {
        const n = Math.abs(nums[0] + step * p);
        return prefix + String(n).padStart(width, '0');
      };
    }
  }
  return null;
}

/**
 * Continue a pattern the way the fill handle does.
 * `src` is ordered so that the last item sits next to the area being filled;
 * (dr, dc) is one step in the fill direction. Returns the n new cells, nearest first.
 */
export function autoFill(src: (Cell | undefined)[], n: number, dr: number, dc: number): (Cell | null)[] {
  const k = src.length;
  const cells = src.map((c) => c ?? {});
  const gen = series(cells);
  const out: (Cell | null)[] = [];
  for (let i = 0; i < n; i++) {
    const p = k + i;
    const j = p % k;
    const pattern = cells[j];
    const next: Cell = {};
    if (pattern.s) next.s = pattern.s;
    if (pattern.fmt) next.fmt = pattern.fmt;
    if (gen) next.v = gen(p);
    else if (pattern.f !== undefined) next.f = shiftFormula(pattern.f, (p - j) * dr, (p - j) * dc);
    else if (pattern.v !== undefined && pattern.v !== null) next.v = pattern.v;
    out.push(Object.keys(next).length ? next : null);
  }
  return out;
}

/** Ctrl + D / Ctrl + R: copy one cell to a cell (dr, dc) away, shifting relative references. */
export function copyCell(cell: Cell | undefined, dr: number, dc: number): Cell | null {
  if (!cell) return null;
  const next: Cell = { ...cell };
  delete next.ign;
  if (cell.f !== undefined) next.f = shiftFormula(cell.f, dr, dc);
  return next;
}
