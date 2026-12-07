/** Conditional formatting: work out the look each rule gives each cell. */
import { cellsIn, key, rangeAddr } from './addr';
import { cellText } from './format';
import { shiftFormula, type SheetCalc } from './formula';
import type { CfRule, CfStyle, Sheet } from './types';

export interface CfLook {
  bg?: string;
  fc?: string;
  /** Data bar length, 0–1 */
  bar?: number;
}

export const CF_STYLES: Record<CfStyle, { label: string; bg: string; fc: string }> = {
  red: { label: 'Light Red Fill with Dark Red Text', bg: '#FFC7CE', fc: '#9C0006' },
  yellow: { label: 'Yellow Fill with Dark Yellow Text', bg: '#FFEB9C', fc: '#9C5700' },
  green: { label: 'Green Fill with Dark Green Text', bg: '#C6EFCE', fc: '#006100' },
};

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
function scale(t: number): string {
  // Red (low) → yellow → green (high), Excel's default 3-colour scale.
  const lo = [0xf8, 0x69, 0x6b];
  const mid = [0xff, 0xeb, 0x84];
  const hi = [0x63, 0xbe, 0x7b];
  const [a, b, u] = t < 0.5 ? [lo, mid, t * 2] : [mid, hi, (t - 0.5) * 2];
  return `rgb(${lerp(a[0], b[0], u)},${lerp(a[1], b[1], u)},${lerp(a[2], b[2], u)})`;
}

export function cfLooks(s: Sheet, calc: SheetCalc): Map<string, CfLook> {
  const out = new Map<string, CfLook>();
  const set = (k: string, look: CfLook) => out.set(k, { ...out.get(k), ...look });
  for (const rule of s.cf ?? []) {
    const pts = [...cellsIn(rule.range)];
    const vals = pts.map((p) => calc.value(p.r, p.c));
    const nums = vals.filter((v): v is number => typeof v === 'number');
    const st = CF_STYLES[rule.style ?? 'red'];
    const hl = { bg: st.bg, fc: st.fc };
    const v1 = typeof rule.v1 === 'number' ? rule.v1 : Number(rule.v1);
    const v2 = rule.v2 ?? NaN;
    let test: ((v: unknown, i: number) => boolean) | null = null;
    switch (rule.kind) {
      case 'gt':
        test = (v) => typeof v === 'number' && v > v1;
        break;
      case 'lt':
        test = (v) => typeof v === 'number' && v < v1;
        break;
      case 'between':
        test = (v) => typeof v === 'number' && v >= Math.min(v1, v2) && v <= Math.max(v1, v2);
        break;
      case 'eq':
        test = (v) => (typeof v === 'number' ? v === v1 : String(v ?? '').toLowerCase() === String(rule.v1 ?? '').toLowerCase());
        break;
      case 'text': {
        const needle = String(rule.v1 ?? '').toLowerCase();
        test = (_v, i) => needle !== '' && cellText(vals[i], s.cells[key(pts[i].r, pts[i].c)]).toLowerCase().includes(needle);
        break;
      }
      case 'dup': {
        const counts = new Map<string, number>();
        const texts = vals.map((v) => (v === null || v === '' ? '' : String(v).toLowerCase()));
        texts.forEach((t) => t && counts.set(t, (counts.get(t) ?? 0) + 1));
        test = (_v, i) => !!texts[i] && (counts.get(texts[i]) ?? 0) > 1;
        break;
      }
      case 'top':
      case 'bottom': {
        const n = Math.max(1, Math.round(v1 || 10));
        const sorted = [...nums].sort((a, b) => (rule.kind === 'top' ? b - a : a - b));
        const cut = sorted[Math.min(n, sorted.length) - 1];
        test = (v) => typeof v === 'number' && (rule.kind === 'top' ? v >= cut : v <= cut);
        break;
      }
      case 'aboveAvg': {
        const avg = nums.reduce((a, b) => a + b, 0) / (nums.length || 1);
        test = (v) => typeof v === 'number' && v > avg;
        break;
      }
      case 'dataBar': {
        const max = Math.max(0, ...nums);
        const min = Math.min(0, ...nums);
        pts.forEach((p, i) => {
          const v = vals[i];
          if (typeof v === 'number' && max > min) set(key(p.r, p.c), { bar: (v - min) / (max - min) });
        });
        break;
      }
      case 'formula': {
        // The rule is written for the top-left cell; each cell checks it with its references moved along.
        const f = rule.f ?? '';
        test = (_v, i) => {
          if (!f) return false;
          const p = pts[i];
          const v = calc.evalAt(shiftFormula(f, p.r - rule.range.r1, p.c - rule.range.c1), p.r, p.c);
          return v === true || (typeof v === 'number' && v !== 0);
        };
        break;
      }
      case 'colorScale': {
        const max = Math.max(...nums);
        const min = Math.min(...nums);
        pts.forEach((p, i) => {
          const v = vals[i];
          if (typeof v === 'number') set(key(p.r, p.c), { bg: scale(max > min ? (v - min) / (max - min) : 0.5) });
        });
        break;
      }
    }
    if (test) pts.forEach((p, i) => test!(vals[i], i) && set(key(p.r, p.c), hl));
  }
  return out;
}

export function describeRule(r: CfRule): string {
  const where = rangeAddr(r.range);
  const v = (x: unknown) => (typeof x === 'number' && Math.abs(x) < 1 && x !== 0 ? `${+(x * 100).toFixed(2)}%` : String(x));
  switch (r.kind) {
    case 'gt': return `Cell value > ${v(r.v1)} (${where})`;
    case 'lt': return `Cell value < ${v(r.v1)} (${where})`;
    case 'between': return `Cell value between ${v(r.v1)} and ${v(r.v2)} (${where})`;
    case 'eq': return `Cell value = ${v(r.v1)} (${where})`;
    case 'text': return `Text contains "${r.v1}" (${where})`;
    case 'dup': return `Duplicate values (${where})`;
    case 'top': return `Top ${r.v1} (${where})`;
    case 'bottom': return `Bottom ${r.v1} (${where})`;
    case 'aboveAvg': return `Above average (${where})`;
    case 'dataBar': return `Data bar (${where})`;
    case 'colorScale': return `Colour scale (${where})`;
    case 'formula': return `Formula: =${r.f ?? ''} (${where})`;
  }
}
