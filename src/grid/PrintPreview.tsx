/** Print Preview (Ctrl + P): splits the sheet into pages using the Page Layout settings. */
import { useState } from 'react';
import { colName, key } from '../engine/addr';
import { cellText } from '../engine/format';
import type { SheetCalc } from '../engine/formula';
import { ROW_H, colW, usedRange } from '../engine/sheet';
import type { Rng, Sheet } from '../engine/types';

// Printable area of an A4 page at 96 dpi, less normal margins.
const PAGE = { portrait: { w: 700, h: 980 }, landscape: { w: 1010, h: 670 } };

export interface Page {
  rows: number[];
  cols: number[];
}

export function paginate(s: Sheet): { pages: Page[]; scale: number; area: Rng } {
  const setup = s.page ?? {};
  const area = setup.area ?? usedRange(s);
  const size = setup.landscape ? PAGE.landscape : PAGE.portrait;
  const cols: number[] = [];
  for (let c = area.c1; c <= area.c2; c++) cols.push(c);
  const totalW = cols.reduce((a, c) => a + colW(s, c), 0);
  const scale = setup.fitWidth ? Math.min(1, size.w / totalW) : 1;
  // Column bands
  const bands: number[][] = [];
  let cur: number[] = [];
  let w = 0;
  for (const c of cols) {
    const cw = colW(s, c) * scale;
    if (cur.length && w + cw > size.w) {
      bands.push(cur);
      cur = [];
      w = 0;
    }
    cur.push(c);
    w += cw;
  }
  if (cur.length) bands.push(cur);
  // Row bands, repeating print titles on later pages
  const titles = Math.min(setup.titleRows ?? 0, area.r2 + 1);
  const perPage = Math.max(1, Math.floor(size.h / (ROW_H * scale)));
  const rowBands: number[][] = [];
  let r = area.r1;
  let first = true;
  while (r <= area.r2) {
    const band: number[] = [];
    if (!first && titles) for (let t = 0; t < titles; t++) band.push(t);
    while (band.length < perPage && r <= area.r2) {
      if (!s.hiddenRows?.[r]) band.push(r);
      r++;
    }
    rowBands.push(band);
    first = false;
  }
  const pages: Page[] = [];
  // Excel's default order: down, then over.
  for (const cb of bands) for (const rb of rowBands) pages.push({ rows: rb, cols: cb });
  return { pages, scale, area };
}

export default function PrintPreview({ sheet, calc, onClose, onSettings }: { sheet: Sheet; calc: SheetCalc; onClose: () => void; onSettings: () => void }) {
  const { pages, scale } = paginate(sheet);
  const [i, setI] = useState(0);
  const p = pages[Math.min(i, pages.length - 1)];
  const setup = sheet.page ?? {};
  const size = setup.landscape ? PAGE.landscape : PAGE.portrait;
  const view = 0.62;
  const titles = setup.titleRows ?? 0;
  return (
    <div className="dlg-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="preview"
        role="dialog"
        aria-label="Print Preview"
        tabIndex={-1}
        ref={(el) => el?.focus()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') onClose();
          if (e.key === 'PageDown' || e.key === 'ArrowRight') setI((x) => Math.min(pages.length - 1, x + 1));
          if (e.key === 'PageUp' || e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1));
        }}
      >
        <div className="pv-side">
          <h3>Print</h3>
          <dl>
            <dt>Orientation</dt>
            <dd>{setup.landscape ? 'Landscape' : 'Portrait'}</dd>
            <dt>Scaling</dt>
            <dd>{setup.fitWidth ? 'Fit All Columns on One Page' : 'No Scaling'}</dd>
            <dt>Rows to repeat</dt>
            <dd>{titles ? `$1:$${titles}` : 'None'}</dd>
            <dt>Pages</dt>
            <dd>{pages.length}</dd>
          </dl>
          <button type="button" className="ghost" onClick={onSettings}>
            Page Setup…
          </button>
          <p className="dlg-note">Change these on the Page Layout tab. Printing is switched off in this practice.</p>
          <button type="button" className="btn" onClick={onClose}>
            Close preview
          </button>
        </div>
        <div className="pv-main">
          <div className="pv-page" style={{ width: (size.w + 60) * view, height: (size.h + 60) * view }}>
            <div style={{ transform: `scale(${scale * view})`, transformOrigin: 'top left', position: 'absolute', left: 30 * view, top: 30 * view }}>
              <table className="pv-table">
                <tbody>
                  {p.rows.map((r, ri) => (
                    <tr key={`${r}-${ri}`} className={r < titles && ri < titles && i % Math.max(1, pages.length) !== 0 ? 'pv-repeat' : ''}>
                      {p.cols.map((c) => {
                        const cell = sheet.cells[key(r, c)];
                        const v = calc.value(r, c);
                        return (
                          <td
                            key={c}
                            style={{
                              width: colW(sheet, c),
                              minWidth: colW(sheet, c),
                              maxWidth: colW(sheet, c),
                              textAlign: typeof v === 'number' ? 'right' : 'left',
                              fontWeight: cell?.s?.bold ? 700 : undefined,
                              background: cell?.s?.bg ?? (cell?.s?.fill === 'header' ? '#dfece4' : undefined),
                            }}
                          >
                            {cellText(v, cell)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="pv-nav">
            <button type="button" className="ghost sm" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
              ‹
            </button>
            <span>
              Page {i + 1} of {pages.length} · columns {colName(p.cols[0])}–{colName(p.cols[p.cols.length - 1])}
            </span>
            <button type="button" className="ghost sm" onClick={() => setI(Math.min(pages.length - 1, i + 1))} disabled={i >= pages.length - 1}>
              ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
