/** A chart floating over the sheet, drawn as SVG from a range of cells. */
import { useState } from 'react';
import type React from 'react';
import { key } from '../engine/addr';
import { cellText } from '../engine/format';
import type { SheetCalc } from '../engine/formula';
import type { ChartDef, Sheet } from '../engine/types';

const COLORS = ['#1f7a4c', '#e08a1e', '#3d6fb6', '#a23b72', '#6b8e23', '#7f7f7f'];

export interface ChartData {
  cats: string[];
  series: { name: string; vals: number[] }[];
}

/** First column = categories, first row = series names (when it holds text). */
export function chartData(s: Sheet, calc: SheetCalc, c: ChartDef): ChartData {
  const g = c.range;
  const head = g.r2 > g.r1 && [...Array(g.c2 - g.c1 + 1)].every((_, j) => {
    const v = calc.value(g.r1, g.c1 + j);
    return v === null || typeof v === 'string';
  });
  const r0 = head ? g.r1 + 1 : g.r1;
  const catCol = g.c2 > g.c1 && [...Array(g.r2 - r0 + 1)].some((_, i) => typeof calc.value(r0 + i, g.c1) === 'string');
  const c0 = catCol ? g.c1 + 1 : g.c1;
  const cats: string[] = [];
  const rows: number[] = [];
  for (let r = r0; r <= g.r2; r++) {
    if (s.hiddenRows?.[r]) continue;
    rows.push(r);
    cats.push(catCol ? cellText(calc.value(r, g.c1), s.cells[key(r, g.c1)]) : String(cats.length + 1));
  }
  const series: ChartData['series'] = [];
  for (let col = c0; col <= g.c2; col++) {
    const name = head ? String(calc.value(g.r1, col) ?? `Series${series.length + 1}`) : `Series${series.length + 1}`;
    series.push({ name, vals: rows.map((r) => { const v = calc.value(r, col); return typeof v === 'number' ? v : 0; }) });
  }
  return { cats, series };
}

function niceMax(m: number): { max: number; step: number } {
  if (m <= 0) return { max: 1, step: 0.25 };
  const raw = m / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw)!;
  return { max: Math.ceil(m / step) * step, step };
}

const short = (n: number) => (Math.abs(n) >= 1000 ? n.toLocaleString('en-US', { maximumFractionDigits: 0 }) : String(+n.toFixed(2)));

export function ChartSvg({ c, data }: { c: ChartDef; data: ChartData }) {
  const W = c.w;
  const H = c.h;
  const titleH = c.title ? 34 : 10;
  const legendH = c.legend ? 24 : 0;
  const { cats, series } = data;
  if (!series.length || !cats.length) {
    return (
      <svg width={W} height={H} role="img" aria-label="Empty chart">
        <text x={W / 2} y={H / 2} textAnchor="middle" fill="#888" fontSize={13}>
          Select data with headers, then insert the chart.
        </text>
      </svg>
    );
  }
  const title = c.title ? (
    <text x={W / 2} y={24} textAnchor="middle" fontSize={15} fontWeight={600} fill="#333">
      {c.title}
    </text>
  ) : null;
  const legend = c.legend ? (
    <g transform={`translate(0 ${H - 18})`}>
      {(c.kind === 'pie' ? cats : series.map((s) => s.name)).map((n, i, arr) => {
        const x = W / 2 - (arr.length * 90) / 2 + i * 90;
        return (
          <g key={n + i} transform={`translate(${x} 0)`}>
            <rect width={10} height={10} y={-9} fill={COLORS[i % COLORS.length]} />
            <text x={14} fontSize={11} fill="#444">
              {n.length > 11 ? n.slice(0, 10) + '…' : n}
            </text>
          </g>
        );
      })}
    </g>
  ) : null;

  if (c.kind === 'pie') {
    const vals = series[0].vals.map((v) => Math.max(0, v));
    const total = vals.reduce((a, b) => a + b, 0) || 1;
    const cx = W / 2;
    const cy = titleH + (H - titleH - legendH) / 2;
    const rad = Math.max(10, Math.min(W, H - titleH - legendH) / 2 - 12);
    let a0 = -Math.PI / 2;
    return (
      <svg width={W} height={H} role="img" aria-label={c.title || 'Pie chart'}>
        {title}
        {vals.map((v, i) => {
          const a1 = a0 + (v / total) * Math.PI * 2;
          const large = a1 - a0 > Math.PI ? 1 : 0;
          const p = `M${cx},${cy} L${cx + rad * Math.cos(a0)},${cy + rad * Math.sin(a0)} A${rad},${rad} 0 ${large} 1 ${cx + rad * Math.cos(a1)},${cy + rad * Math.sin(a1)} Z`;
          const mid = (a0 + a1) / 2;
          a0 = a1;
          return (
            <g key={i}>
              <path d={p} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth={1.5} />
              {c.dataLabels && (
                <text x={cx + rad * 0.65 * Math.cos(mid)} y={cy + rad * 0.65 * Math.sin(mid) + 4} textAnchor="middle" fontSize={11} fill="#fff" fontWeight={600}>
                  {`${Math.round((v / total) * 100)}%`}
                </text>
              )}
            </g>
          );
        })}
        {legend}
      </svg>
    );
  }

  const horiz = c.kind === 'bar';
  const L = horiz ? 64 : 52;
  const R = 14;
  const T = titleH + 6;
  const B = legendH + (horiz ? 24 : 30);
  const pw = W - L - R;
  const ph = H - T - B;
  const maxV = Math.max(0, ...series.flatMap((s) => s.vals));
  const { max, step } = niceMax(maxV);
  const ticks: number[] = [];
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(t);
  const n = cats.length;
  const band = (horiz ? ph : pw) / n;
  const groupW = band * 0.7;
  // Combo chart: some series are drawn as lines over the columns.
  const asLine = new Set(horiz ? [] : (c.lineSeries ?? []).filter((i) => i < series.length));
  const barIdx = series.map((_, i) => i).filter((i) => !asLine.has(i));
  const barW = groupW / Math.max(1, barIdx.length);
  const scale = (v: number) => (v / max) * (horiz ? pw : ph);

  return (
    <svg width={W} height={H} role="img" aria-label={c.title || `${c.kind} chart`}>
      {title}
      <g transform={`translate(${L} ${T})`}>
        {ticks.map((t) =>
          horiz ? (
            <g key={t}>
              <line x1={scale(t)} x2={scale(t)} y1={0} y2={ph} stroke="#e4e4e4" />
              <text x={scale(t)} y={ph + 14} textAnchor="middle" fontSize={10} fill="#666">
                {short(t)}
              </text>
            </g>
          ) : (
            <g key={t}>
              <line x1={0} x2={pw} y1={ph - scale(t)} y2={ph - scale(t)} stroke="#e4e4e4" />
              <text x={-6} y={ph - scale(t) + 3} textAnchor="end" fontSize={10} fill="#666">
                {short(t)}
              </text>
            </g>
          ),
        )}
        {cats.map((cat, i) => (
          <text
            key={cat + i}
            x={horiz ? -6 : band * i + band / 2}
            y={horiz ? band * i + band / 2 + 4 : ph + 16}
            textAnchor={horiz ? 'end' : 'middle'}
            fontSize={11}
            fill="#444"
          >
            {cat.length > 10 ? cat.slice(0, 9) + '…' : cat}
          </text>
        ))}
        {c.kind === 'line'
          ? series.map((s, si) => {
              const pts = s.vals.map((v, i) => [band * i + band / 2, ph - scale(v)] as const);
              return (
                <g key={s.name + si}>
                  <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={COLORS[si % COLORS.length]} strokeWidth={2.5} />
                  {pts.map(([x, y], i) => (
                    <g key={i}>
                      <circle cx={x} cy={y} r={3.5} fill={COLORS[si % COLORS.length]} />
                      {c.dataLabels && (
                        <text x={x} y={y - 8} textAnchor="middle" fontSize={10} fill="#333">
                          {short(s.vals[i])}
                        </text>
                      )}
                    </g>
                  ))}
                </g>
              );
            })
          : series.map((s, si) =>
              asLine.has(si) ? null : s.vals.map((v, i) => {
                const off = band * i + (band - groupW) / 2 + barW * barIdx.indexOf(si);
                const len = scale(Math.max(0, v));
                return horiz ? (
                  <g key={`${si}-${i}`}>
                    <rect x={0} y={off} width={len} height={barW - 2} fill={COLORS[si % COLORS.length]} />
                    {c.dataLabels && (
                      <text x={len + 4} y={off + barW / 2 + 3} fontSize={10} fill="#333">
                        {short(v)}
                      </text>
                    )}
                  </g>
                ) : (
                  <g key={`${si}-${i}`}>
                    <rect x={off} y={ph - len} width={barW - 2} height={len} fill={COLORS[si % COLORS.length]} />
                    {c.dataLabels && (
                      <text x={off + barW / 2 - 1} y={ph - len - 4} textAnchor="middle" fontSize={10} fill="#333">
                        {short(v)}
                      </text>
                    )}
                  </g>
                );
              }),
            )}
        {c.kind !== 'line' &&
          [...asLine].map((si) => {
            const s = series[si];
            const pts = s.vals.map((v, i) => [band * i + band / 2, ph - scale(v)] as const);
            return (
              <g key={`ln-${si}`}>
                <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={COLORS[si % COLORS.length]} strokeWidth={2.5} />
                {pts.map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r={3.5} fill={COLORS[si % COLORS.length]} />
                    {c.dataLabels && (
                      <text x={x} y={y - 8} textAnchor="middle" fontSize={10} fill="#333">
                        {short(s.vals[i])}
                      </text>
                    )}
                  </g>
                ))}
              </g>
            );
          })}
        <line x1={0} x2={horiz ? 0 : pw} y1={horiz ? 0 : ph} y2={ph} stroke="#999" />
      </g>
      {legend}
    </svg>
  );
}

/** The chart object: click to select, drag to move, drag the corner to resize, double-click the title to rename. */
export function ChartBox({
  c,
  data,
  selected,
  onSelect,
  onChange,
}: {
  c: ChartDef;
  data: ChartData;
  selected: boolean;
  onSelect: () => void;
  onChange: (next: ChartDef) => void;
}) {
  const [editTitle, setEditTitle] = useState<string | null>(null);
  const drag = (e: React.MouseEvent, mode: 'move' | 'size') => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const start = { ...c };
    let last = start;
    const move = (ev: MouseEvent) => {
      const dx = ev.clientX - x0;
      const dy = ev.clientY - y0;
      last =
        mode === 'move'
          ? { ...start, x: Math.max(0, start.x + dx), y: Math.max(0, start.y + dy) }
          : { ...start, w: Math.max(220, start.w + dx), h: Math.max(160, start.h + dy) };
      onChange(last);
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };
  return (
    <div
      className={`chart-box ${selected ? 'on' : ''}`}
      style={{ left: c.x, top: c.y, width: c.w, height: c.h }}
      onMouseDown={(e) => drag(e, 'move')}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditTitle(c.title);
      }}
      title="Chart: drag to move, double-click to edit the title"
    >
      <ChartSvg c={c} data={data} />
      {editTitle !== null && (
        <input
          className="chart-title-edit"
          aria-label="Chart title"
          autoFocus
          value={editTitle}
          onMouseDown={(e) => e.stopPropagation()}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') {
              onChange({ ...c, title: editTitle });
              setEditTitle(null);
            } else if (e.key === 'Escape') setEditTitle(null);
          }}
          onBlur={() => {
            onChange({ ...c, title: editTitle });
            setEditTitle(null);
          }}
        />
      )}
      {selected && <div className="chart-size" onMouseDown={(e) => drag(e, 'size')} />}
    </div>
  );
}
