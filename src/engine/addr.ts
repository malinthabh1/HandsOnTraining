import type { Pt, Rng, Selection } from './types';

export const key = (r: number, c: number) => `${r},${c}`;

export function colName(c: number): string {
  let s = '';
  let n = c + 1;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export function colIndex(letters: string): number {
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

export const addr = (r: number, c: number) => `${colName(c)}${r + 1}`;

export function parseAddr(a: string): Pt | null {
  const m = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(a.trim());
  if (!m) return null;
  const r = parseInt(m[2], 10) - 1;
  if (r < 0) return null;
  return { r, c: colIndex(m[1]) };
}

export function parseRange(a: string): Rng | null {
  const parts = a.trim().split(':');
  if (parts.length === 1) {
    const p = parseAddr(parts[0]);
    return p ? { r1: p.r, c1: p.c, r2: p.r, c2: p.c } : null;
  }
  if (parts.length !== 2) return null;
  const p1 = parseAddr(parts[0]);
  const p2 = parseAddr(parts[1]);
  if (!p1 || !p2) return null;
  return norm(p1, p2);
}

export function norm(a: Pt, b: Pt): Rng {
  return {
    r1: Math.min(a.r, b.r),
    c1: Math.min(a.c, b.c),
    r2: Math.max(a.r, b.r),
    c2: Math.max(a.c, b.c),
  };
}

export const selRange = (s: Selection) => norm(s.active, s.focus);

export function rangeAddr(g: Rng): string {
  const a = addr(g.r1, g.c1);
  return g.r1 === g.r2 && g.c1 === g.c2 ? a : `${a}:${addr(g.r2, g.c2)}`;
}

export const sameRange = (a: Rng, b: Rng) =>
  a.r1 === b.r1 && a.c1 === b.c1 && a.r2 === b.r2 && a.c2 === b.c2;

export function* cellsIn(g: Rng): Generator<Pt> {
  for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) yield { r, c };
}
