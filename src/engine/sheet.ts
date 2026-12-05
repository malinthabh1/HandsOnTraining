import { key } from './addr';
import type { Cell, Pt, Rng, Sheet, Workbook } from './types';

export const DEFAULT_COL_W = 84;
export const ROW_H = 24;

export const colW = (s: Sheet, c: number) => s.colW?.[c] ?? DEFAULT_COL_W;

export const hasContent = (cell: Cell | undefined) =>
  !!cell && (cell.f !== undefined || (cell.v !== undefined && cell.v !== null && cell.v !== ''));

export const filled = (s: Sheet, r: number, c: number) => hasContent(s.cells[key(r, c)]);

/** Excel's Ctrl + Arrow: jump to the edge of the current block of data, or to the next block. */
export function ctrlJump(s: Sheet, from: Pt, dr: number, dc: number): Pt {
  const inb = (r: number, c: number) => r >= 0 && c >= 0 && r < s.rows && c < s.cols;
  let r = from.r + dr;
  let c = from.c + dc;
  if (!inb(r, c)) return from;
  if (filled(s, from.r, from.c) && filled(s, r, c)) {
    while (inb(r + dr, c + dc) && filled(s, r + dr, c + dc)) {
      r += dr;
      c += dc;
    }
    return { r, c };
  }
  while (!filled(s, r, c)) {
    if (!inb(r + dr, c + dc)) return { r, c };
    r += dr;
    c += dc;
  }
  return { r, c };
}

export function usedRange(s: Sheet): Rng {
  let r2 = 0;
  let c2 = 0;
  for (const [k, cell] of Object.entries(s.cells)) {
    if (!hasContent(cell)) continue;
    const [r, c] = k.split(',').map(Number);
    r2 = Math.max(r2, r);
    c2 = Math.max(c2, c);
  }
  return { r1: 0, c1: 0, r2, c2 };
}

/** The block of data around a cell (what Ctrl + A or Flash Fill treat as "the table"). */
export function currentRegion(s: Sheet, p: Pt): Rng {
  let g: Rng = { r1: p.r, c1: p.c, r2: p.r, c2: p.c };
  for (let changed = true; changed; ) {
    changed = false;
    const grow = (test: () => boolean, apply: () => void) => {
      if (test()) {
        apply();
        changed = true;
      }
    };
    const rowHas = (r: number) => {
      if (r < 0 || r >= s.rows) return false;
      for (let c = Math.max(0, g.c1 - 1); c <= Math.min(s.cols - 1, g.c2 + 1); c++) if (filled(s, r, c)) return true;
      return false;
    };
    const colHas = (c: number) => {
      if (c < 0 || c >= s.cols) return false;
      for (let r = Math.max(0, g.r1 - 1); r <= Math.min(s.rows - 1, g.r2 + 1); r++) if (filled(s, r, c)) return true;
      return false;
    };
    grow(() => rowHas(g.r1 - 1), () => (g = { ...g, r1: g.r1 - 1 }));
    grow(() => rowHas(g.r2 + 1), () => (g = { ...g, r2: g.r2 + 1 }));
    grow(() => colHas(g.c1 - 1), () => (g = { ...g, c1: g.c1 - 1 }));
    grow(() => colHas(g.c2 + 1), () => (g = { ...g, c2: g.c2 + 1 }));
  }
  return g;
}

/** Returns a copy of the sheet with the given cells replaced (null clears a cell). */
export function withCells(s: Sheet, changes: [number, number, Cell | null][]): Sheet {
  const cells = { ...s.cells };
  for (const [r, c, cell] of changes) {
    const k = key(r, c);
    if (cell === null) delete cells[k];
    else cells[k] = cell;
  }
  return { ...s, cells };
}

export function replaceSheet(wb: Workbook, idx: number, sheet: Sheet): Workbook {
  const sheets = wb.sheets.slice();
  sheets[idx] = sheet;
  return { ...wb, sheets };
}

export function makeSheet(name: string, opts: Partial<Sheet> = {}): Sheet {
  return {
    name,
    rows: 100,
    cols: 26,
    cells: {},
    sel: { active: { r: 0, c: 0 }, focus: { r: 0, c: 0 } },
    ...opts,
  };
}
