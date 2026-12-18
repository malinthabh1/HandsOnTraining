/**
 * Report visuals: what each one shows (its numbers under the page's filters, slicers and
 * cross-filtering) and how it draws: cards, bar, column and line charts, donut, table, slicer
 * and text box.
 */
import { colIx, evalScalar, findMeasure, findTable, valueFilter, vkey, visibleRows, type Filt, type Model } from './dax';
import { fmtNum, showVal, THEME_COLORS, type FieldRef, type NumFormat, type Page, type Theme, type Val, type Visual } from './model';

const lc = (s: string) => s.toLowerCase();

export const fieldLabel = (f: FieldRef) => (f.kind === 'measure' ? f.name : `${f.name}`);

/** A value field's caption: the measure's name, or "Sum of Pieces" for a column. */
export const valLabel = (m: Model, f: FieldRef) => {
  if (f.kind === 'measure') return f.name;
  const t = findTable(m, f.table);
  const c = t ? t.cols[colIx(t, f.name)] : undefined;
  return c && (c.type === 'whole' || c.type === 'decimal') ? `Sum of ${f.name}` : `Count of ${f.name}`;
};

/** The value of a value field under filters. */
export function fieldValue(m: Model, f: FieldRef, filters: Filt[]): { v: Val | boolean; error?: string } {
  try {
    if (f.kind === 'measure') {
      const ms = findMeasure(m, f.name);
      if (!ms) return { v: null, error: `Measure ${f.name} no longer exists.` };
      return { v: evalScalar(m, `[${ms.name}]`, filters) };
    }
    const t = findTable(m, f.table);
    const c = t ? t.cols[colIx(t, f.name)] : undefined;
    if (!t || !c) return { v: null, error: `Column ${f.table}[${f.name}] no longer exists.` };
    const ref = `'${t.name}'[${c.name}]`;
    return { v: evalScalar(m, c.type === 'whole' || c.type === 'decimal' ? `SUM(${ref})` : `COUNTA(${ref})`, filters) };
  } catch (e) {
    return { v: null, error: (e as Error).message };
  }
}

export const fieldFormat = (m: Model, f: FieldRef, colFormat: Record<string, NumFormat>): [NumFormat, number] => {
  if (f.kind === 'measure') {
    const ms = findMeasure(m, f.name);
    return ms ? [ms.format, ms.decimals] : ['auto', 0];
  }
  return [colFormat[`${f.table}[${f.name}]`] ?? 'auto', 0];
};

/** The values a category column takes under filters, in sort-by-column order. */
export function categories(m: Model, f: FieldRef, filters: Filt[], sortBy: Record<string, string>): Val[] {
  const t = findTable(m, f.table);
  if (!t) return [];
  const c = colIx(t, f.name);
  if (c < 0) return [];
  const rows = visibleRows(m, filters, t.name);
  const by = Object.entries(sortBy).find(([k]) => lc(k) === lc(`${t.name}[${t.cols[c].name}]`))?.[1];
  const sc = by ? colIx(t, by) : -1;
  const seen = new Map<string, [Val, Val]>();
  for (const i of rows) {
    const v = t.rows[i][c];
    if (!seen.has(vkey(v))) seen.set(vkey(v), [v, sc >= 0 ? t.rows[i][sc] : v]);
  }
  return [...seen.values()]
    .sort((a, b) => {
      const x = a[1];
      const y = b[1];
      if (x === null) return 1;
      if (y === null) return -1;
      return typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true });
    })
    .map((x) => x[0]);
}

export const catText = (m: Model, f: FieldRef, v: Val) => {
  const t = findTable(m, f.table);
  const type = t ? t.cols[colIx(t, f.name)]?.type : 'text';
  return v === null ? '(Blank)' : showVal(v, type ?? 'text');
};

/** The filters a visual is drawn under: View as, slicers and other visuals' selections. */
export function pageFilters(page: Page, self: Visual | null, base: Filt[], cross: { vid: string; value: Val } | null): Filt[] {
  const out = [...base];
  for (const v of page.visuals) {
    if (v === self || !v.cat[0]) continue;
    if (v.type === 'slicer' && v.picked?.length) out.push(valueFilter(v.cat[0].table, v.cat[0].name, v.picked.map((p) => (p === '(Blank)' ? null : isNaN(Number(p)) ? p : Number(p)))));
  }
  if (cross && cross.vid !== self?.id) {
    const src = page.visuals.find((v) => v.id === cross.vid);
    if (src?.cat[0]) out.push(valueFilter(src.cat[0].table, src.cat[0].name, [cross.value]));
  }
  return out;
}

export interface Series {
  cats: Val[];
  /** [category][value field] */
  vals: (Val | boolean)[][];
  error?: string;
}

export function series(m: Model, v: Visual, filters: Filt[], sortBy: Record<string, string>): Series {
  const cat = v.cat[0];
  if (!cat || !v.vals.length) return { cats: [], vals: [] };
  let cats = categories(m, cat, filters, sortBy);
  let error: string | undefined;
  let vals = cats.map((c) =>
    v.vals.map((f) => {
      const r = fieldValue(m, f, [...filters, valueFilter(cat.table, cat.name, [c])]);
      if (r.error) error = r.error;
      return r.v;
    }),
  );
  // Power BI leaves out categories where every value is blank.
  const keep = vals.map((r) => r.some((x) => x !== null && x !== ''));
  cats = cats.filter((_, i) => keep[i]);
  vals = vals.filter((_, i) => keep[i]);
  if (v.sort?.by === 'val') {
    const ix = cats.map((_, i) => i).sort((a, b) => Number(vals[a][0] ?? 0) - Number(vals[b][0] ?? 0));
    if (v.sort.desc) ix.reverse();
    cats = ix.map((i) => cats[i]);
    vals = ix.map((i) => vals[i]);
  } else if (v.sort?.desc) {
    cats.reverse();
    vals.reverse();
  }
  return { cats, vals, error };
}

/* ------------------------------------------------------------------ drawing */

interface DrawProps {
  m: Model;
  v: Visual;
  filters: Filt[];
  sortBy: Record<string, string>;
  colFormat: Record<string, NumFormat>;
  theme: Theme;
  selected: Val | undefined;
  onPick?: (value: Val) => void;
  onSlicer?: (picked: string[]) => void;
}

const empty = (what: string) => <div className="bi-v-empty">{what}</div>;

export function VisualBody({ m, v, filters, sortBy, colFormat, theme, selected, onPick, onSlicer }: DrawProps) {
  const colors = THEME_COLORS[theme];
  const fmt = (f: FieldRef, x: Val | boolean) => {
    const [nf, dp] = fieldFormat(m, f, colFormat);
    return fmtNum(x as Val, nf, dp);
  };
  switch (v.type) {
    case 'text':
      return <div className="bi-v-text">{v.text || 'Type a title'}</div>;
    case 'card': {
      const f = v.vals[0];
      if (!f) return empty('Add a field to Fields');
      const r = fieldValue(m, f, filters);
      return (
        <div className="bi-card">
          <b style={{ color: '#252423' }}>{r.error ? '⚠' : fmt(f, r.v)}</b>
          <span>{valLabel(m, f)}</span>
          {r.error && <small className="bi-err">{r.error}</small>}
        </div>
      );
    }
    case 'slicer': {
      const f = v.cat[0];
      if (!f) return empty('Add a field to Field');
      const cats = categories(m, f, filters.filter((x) => !(lc(x.table) === lc(f.table) && x.col && lc(x.col) === lc(f.name))), sortBy);
      const picked = v.picked ?? [];
      const text = cats.map((c) => catText(m, f, c));
      return (
        <div className="bi-slicer">
          <div className="bi-slicer-h">{f.name}</div>
          {text.map((t) => (
            <label key={t}>
              <input
                type="checkbox"
                checked={picked.includes(t)}
                onChange={() => onSlicer?.(picked.includes(t) ? picked.filter((x) => x !== t) : [...picked, t])}
                onPointerDown={(e) => e.stopPropagation()}
              />
              {t}
            </label>
          ))}
          {picked.length > 0 && (
            <button type="button" className="bi-clear" onPointerDown={(e) => e.stopPropagation()} onClick={() => onSlicer?.([])}>
              Clear selections
            </button>
          )}
        </div>
      );
    }
    case 'table': {
      if (!v.cat.length && !v.vals.length) return empty('Add data fields to Columns');
      const cat = v.cat[0];
      const s = cat ? series(m, { ...v, vals: v.vals.length ? v.vals : [] }, filters, sortBy) : null;
      const cats = cat ? (v.vals.length ? s!.cats : categories(m, cat, filters, sortBy)) : [];
      return (
        <div className="bi-table-wrap">
          <table className="bi-table">
            <thead>
              <tr>
                {cat && <th>{cat.name}</th>}
                {v.vals.map((f) => (
                  <th key={f.name} className="num">
                    {valLabel(m, f)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cats.map((c, i) => (
                <tr key={vkey(c)}>
                  <td>{catText(m, cat!, c)}</td>
                  {v.vals.map((f, j) => (
                    <td key={f.name} className="num">
                      {fmt(f, s!.vals[i][j])}
                    </td>
                  ))}
                </tr>
              ))}
              {v.vals.length > 0 && (
                <tr className="bi-total">
                  {cat && <td>Total</td>}
                  {v.vals.map((f) => (
                    <td key={f.name} className="num">
                      {fmt(f, fieldValue(m, f, filters).v)}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      );
    }
    default:
      return <Chart m={m} v={v} filters={filters} sortBy={sortBy} colors={colors} fmt={fmt} selected={selected} onPick={onPick} />;
  }
}

function Chart({
  m,
  v,
  filters,
  sortBy,
  colors,
  fmt,
  selected,
  onPick,
}: {
  m: Model;
  v: Visual;
  filters: Filt[];
  sortBy: Record<string, string>;
  colors: string[];
  fmt: (f: FieldRef, x: Val | boolean) => string;
  selected: Val | undefined;
  onPick?: (value: Val) => void;
}) {
  const cat = v.cat[0];
  const f = v.vals[0];
  if (!cat || !f) return empty(v.type === 'bar' ? 'Add data to the Y-axis and X-axis' : v.type === 'donut' ? 'Add data to Legend and Values' : 'Add data to the X-axis and Y-axis');
  const s = series(m, v, filters, sortBy);
  if (s.error) return <div className="bi-v-empty bi-err">⚠ {s.error}</div>;
  if (!s.cats.length) return empty('No data for the current filters');
  const nums = s.vals.map((r) => (typeof r[0] === 'number' ? r[0] : 0));
  const max = Math.max(...nums, 0) || 1;
  const min = Math.min(...nums, 0);
  const label = (c: Val) => catText(m, cat, c);
  const dim = (c: Val) => selected !== undefined && vkey(selected) !== vkey(c);
  const W = 400;
  const H = 220;
  const pick = (c: Val) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onPick?.(c);
  };
  if (v.type === 'bar') {
    const rowH = Math.min(36, (H - 10) / s.cats.length);
    const lw = 56;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="bi-chart" role="img" aria-label={`${valLabel(m, f)} by ${cat.name}`}>
        {s.cats.map((c, i) => {
          const w = Math.max(0, ((nums[i] - 0) / max) * (W - lw - 70));
          const y = 4 + i * rowH;
          return (
            <g key={vkey(c)} onClick={pick(c)} className="bi-mark" opacity={dim(c) ? 0.35 : 1}>
              <title>{`${label(c)}: ${fmt(f, s.vals[i][0])}`}</title>
              <text x={lw - 6} y={y + rowH / 2 + 4} textAnchor="end" className="bi-axis">
                {label(c)}
              </text>
              <rect x={lw} y={y + rowH * 0.15} width={w} height={rowH * 0.7} fill={colors[0]} />
              {v.labels && (
                <text x={lw + w + 4} y={y + rowH / 2 + 4} className="bi-lbl">
                  {fmt(f, s.vals[i][0])}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }
  if (v.type === 'column' || v.type === 'line') {
    const top = 14;
    const base = H - 26;
    const lo = Math.min(min, v.type === 'line' ? Math.min(...nums) * 0.9 : 0);
    const span = max - lo || 1;
    const cw = (W - 50) / s.cats.length;
    const y = (n: number) => base - ((n - lo) / span) * (base - top);
    const pts = nums.map((n, i) => [44 + cw * i + cw / 2, y(n)]);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="bi-chart" role="img" aria-label={`${valLabel(m, f)} by ${cat.name}`}>
        <line x1={40} x2={W - 4} y1={base} y2={base} stroke="#c8c6c4" />
        <text x={36} y={top + 4} textAnchor="end" className="bi-axis">
          {fmt(f, max)}
        </text>
        <text x={36} y={base} textAnchor="end" className="bi-axis">
          {fmt(f, lo)}
        </text>
        {v.type === 'line' && <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={colors[0]} strokeWidth={2.5} />}
        {s.cats.map((c, i) => (
          <g key={vkey(c)} onClick={pick(c)} className="bi-mark" opacity={dim(c) ? 0.35 : 1}>
            <title>{`${label(c)}: ${fmt(f, s.vals[i][0])}`}</title>
            {v.type === 'column' ? (
              <rect x={44 + cw * i + cw * 0.15} y={y(nums[i])} width={cw * 0.7} height={Math.max(0, base - y(nums[i]))} fill={colors[0]} />
            ) : (
              <circle cx={pts[i][0]} cy={pts[i][1]} r={4} fill={colors[0]} />
            )}
            {v.labels && (
              <text x={pts[i][0]} y={pts[i][1] - 7} textAnchor="middle" className="bi-lbl">
                {fmt(f, s.vals[i][0])}
              </text>
            )}
            <text x={pts[i][0]} y={base + 15} textAnchor="middle" className="bi-axis">
              {label(c)}
            </text>
          </g>
        ))}
      </svg>
    );
  }
  // Donut
  const total = nums.reduce((a, b) => a + Math.max(0, b), 0) || 1;
  let a0 = -Math.PI / 2;
  const cx = 110;
  const cy = H / 2;
  const R = 90;
  const r = 52;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bi-chart" role="img" aria-label={`${valLabel(m, f)} by ${cat.name}`}>
      {s.cats.map((c, i) => {
        const a1 = a0 + (Math.max(0, nums[i]) / total) * Math.PI * 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const p = (ang: number, rad: number) => `${cx + rad * Math.cos(ang)},${cy + rad * Math.sin(ang)}`;
        const d = `M${p(a0, R)} A${R},${R} 0 ${large} 1 ${p(a1, R)} L${p(a1, r)} A${r},${r} 0 ${large} 0 ${p(a0, r)} Z`;
        a0 = a1;
        return (
          <g key={vkey(c)} onClick={pick(c)} className="bi-mark" opacity={dim(c) ? 0.35 : 1}>
            <title>{`${label(c)}: ${fmt(f, s.vals[i][0])}`}</title>
            <path d={d} fill={colors[i % colors.length]} />
            <rect x={230} y={20 + i * 22} width={12} height={12} fill={colors[i % colors.length]} />
            <text x={248} y={31 + i * 22} className="bi-axis">
              {label(c)}
              {v.labels ? `  ${fmt(f, s.vals[i][0])}` : ''}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

