/** Draws the desktop-app objects: charts, video, Zoom tiles, merged shapes, the camera and empty placeholders. */
import { useEffect, useState } from 'react';
import { CameraRegular, DataBarVerticalRegular, ImageRegular, TableRegular } from '@fluentui/react-icons';
import { objText, slideTitle, STOCK, type Deck, type Obj, type Slide } from './model';
import { decor, pointFill, sheetOf, shapePath, zoomSlides } from './plus';
import SlideView, { objClass, objStyle, ObjBody, shapeBack } from './SlideView';

/** The logo the course puts on the master, and the poster of the stock video. */
export function MergeView({ o }: { o: Obj }) {
  const m = o.merge!;
  const fill = o.fill ?? 'var(--pp-accent)';
  const paths = m.parts.map(shapePath);
  const id = `mg${o.id}`;
  let body: React.ReactNode;
  if (m.op === 'union') body = paths.map((d, i) => <path key={i} d={d} fill={fill} />);
  else if (m.op === 'combine') body = <path d={paths.join('')} fillRule="evenodd" fill={fill} />;
  else if (m.op === 'intersect')
    body = (
      <>
        <defs>
          {paths.slice(1).map((d, i) => (
            <clipPath key={i} id={`${id}${i}`}>
              <path d={d} />
            </clipPath>
          ))}
        </defs>
        {paths.slice(1).reduce<React.ReactNode>((n, _, i) => <g clipPath={`url(#${id}${i})`}>{n}</g>, <path d={paths[0]} fill={fill} />)}
      </>
    );
  else
    body = (
      <>
        <defs>
          <mask id={id}>
            <path d={paths[0]} fill="#fff" />
            {paths.slice(1).map((d, i) => (
              <path key={i} d={d} fill="#000" />
            ))}
          </mask>
        </defs>
        <rect x="-5" y="-5" width="110" height="110" fill={fill} mask={`url(#${id})`} />
      </>
    );
  return (
    <svg className="pq-merge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {body}
    </svg>
  );
}

const fmt = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 });

/** A bar, column or line chart. `shown` limits it to the first categories (animation by category). */
export function ChartView({ o, deck, shown, pt, onPick }: { o: Obj; deck: Deck; shown?: number; pt?: string | null; onPick?: (pt: string) => void }) {
  const c = o.chart!;
  const W = 640;
  const H = 360;
  const top = c.title ? 34 : 12;
  const bottom = c.legend ? 54 : 28;
  const left = c.type === 'bar' ? 74 : c.axis ? 46 : 14;
  const w = W - left - 40;
  const h = H - top - bottom;
  const max = Math.max(1, ...c.series.flatMap((s) => s.vals)) * 1.08;
  const step = 10 ** Math.floor(Math.log10(max)) / (max / 10 ** Math.floor(Math.log10(max)) < 3 ? 2 : 1);
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const n = c.cats.length || 1;
  const band = (c.type === 'bar' ? h : w) / n;
  const bw = (band * 0.68) / Math.max(1, c.series.length);
  // A bar chart starts at the bottom, as in PowerPoint.
  const row = (i: number) => (c.type === 'bar' ? n - 1 - i : i);
  const vis = (i: number) => shown === undefined || i < shown;
  const hit = (s: number, i: number) => (onPick ? { onPointerDown: (e: React.PointerEvent) => (e.stopPropagation(), onPick(`${s},${i}`)), style: { cursor: 'pointer' } } : {});
  return (
    <svg className="pq-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={o.alt || 'Chart'}>
      {c.title && (
        <text x={W / 2} y={22} textAnchor="middle" fontSize="17">
          {c.series.length === 1 ? c.series[0].name : 'Chart Title'}
        </text>
      )}
      {c.gridlines && ticks.map((v) => (c.type === 'bar' ? <line key={v} className="g" x1={left + (v / max) * w} x2={left + (v / max) * w} y1={top} y2={top + h} /> : <line key={v} className="g" x1={left} x2={left + w} y1={top + h - (v / max) * h} y2={top + h - (v / max) * h} />))}
      {c.axis && ticks.map((v) => (c.type === 'bar' ? <text key={v} x={left + (v / max) * w} y={top + h + 18} textAnchor="middle">{fmt(v)}</text> : <text key={v} x={left - 8} y={top + h - (v / max) * h + 4} textAnchor="end">{fmt(v)}</text>))}
      {c.cats.map((name, i) => (c.type === 'bar' ? <text key={i} x={left - 10} y={top + band * (row(i) + 0.5) + 5} textAnchor="end">{name}</text> : <text key={i} x={left + band * (i + 0.5)} y={top + h + (c.axis || c.type !== 'line' ? 18 : 18)} textAnchor="middle">{name}</text>))}
      {c.series.map((s, si) =>
        c.type === 'line' ? (
          <g key={si}>
            <polyline fill="none" strokeWidth="3" stroke={pointFill(deck, { ...c, points: {} }, si, 0)} points={s.vals.filter((_, i) => vis(i)).map((v, i) => `${left + band * (i + 0.5)},${top + h - (v / max) * h}`).join(' ')} />
            {s.vals.map((v, i) => vis(i) && (
              <g key={i}>
                <circle {...hit(si, i)} className={pt === `${si},${i}` ? 'pt' : ''} cx={left + band * (i + 0.5)} cy={top + h - (v / max) * h} r="6" fill={pointFill(deck, c, si, i)} />
                {c.labels && <text x={left + band * (i + 0.5)} y={top + h - (v / max) * h - 11} textAnchor="middle">{fmt(v)}</text>}
              </g>
            ))}
          </g>
        ) : (
          <g key={si}>
            {s.vals.map((v, i) => {
              if (!vis(i)) return null;
              const off = band * (row(i) + 0.16) + (c.type === 'bar' ? c.series.length - 1 - si : si) * bw;
              const len = (Math.max(0, v) / max) * (c.type === 'bar' ? w : h);
              const r = c.type === 'bar' ? { x: left, y: top + off, width: len, height: bw * 0.92 } : { x: left + off, y: top + h - len, width: bw * 0.92, height: len };
              return (
                <g key={i}>
                  <rect {...r} {...hit(si, i)} className={pt === 'all' || pt === `${si},${i}` ? 'pt' : ''} fill={pointFill(deck, c, si, i)}>
                    <title>{`${s.name}, ${c.cats[i]}: ${fmt(v)}`}</title>
                  </rect>
                  {c.labels && (c.type === 'bar' ? <text className="v" x={left + len + 6} y={top + off + bw / 2 + 5}>{fmt(v)}</text> : <text className="v" x={left + off + bw / 2} y={top + h - len - 6} textAnchor="middle">{fmt(v)}</text>)}
                </g>
              );
            })}
          </g>
        ),
      )}
      <line className="ax" x1={left} x2={c.type === 'bar' ? left : left + w} y1={c.type === 'bar' ? top : top + h} y2={top + h} />
      {c.legend && c.series.map((s, i) => (
        <g key={i} transform={`translate(${W / 2 - (c.series.length * 110) / 2 + i * 110} ${H - 16})`}>
          <rect width="11" height="11" y="-10" fill={pointFill(deck, { ...c, points: {} }, i, 0)} />
          <text x="17">{s.name}</text>
        </g>
      ))}
    </svg>
  );
}

/** A practice video: the picture moves a little while it plays, and the time runs. */
function VideoView({ o, playing }: { o: Obj; playing?: boolean }) {
  const v = o.video!;
  const len = Math.max(1, v.to - v.from);
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (playing && v.auto) setOn(true);
  }, [playing, v.auto]);
  useEffect(() => {
    if (!on) return;
    const i = setInterval(() => setT((x) => (x + 0.25 >= len ? (setOn(false), 0) : x + 0.25)), 250);
    return () => clearInterval(i);
  }, [on, len]);
  return (
    <div className={`pq-video ${on ? 'on' : ''}`} onClick={playing ? (e) => (e.stopPropagation(), setOn((x) => !x)) : undefined}>
      <img src={STOCK[v.src]?.src} alt={o.decorative ? '' : (o.alt ?? '')} draggable={false} />
      {!on && <span className="play" aria-hidden />}
      {v.captions && on && <em>Thread the needle, then lock the bar.</em>}
      <i aria-hidden>
        <b style={{ width: `${(t / len) * 100}%` }} />
      </i>
      <small>
        {fmt(t)} / {fmt(len)} s
      </small>
    </div>
  );
}

/** The slide a Zoom tile shows, small. */
function ZoomView({ o, deck }: { o: Obj; deck: Deck }) {
  const s = zoomSlides(deck, o.zoom!)[0];
  const sec = o.zoom!.k === 'section' ? deck.sections?.find((x) => x.id === o.zoom!.to)?.name : undefined;
  if (!s) return <div className="pq-zoom bad">This Zoom’s slides are gone</div>;
  return (
    <div className="pq-zoom" role="img" aria-label={`Zoom to ${sec ?? (slideTitle(s) || 'slide')}`}>
      <SlideThumb deck={deck} slide={s} />
      {sec && <span>{sec}</span>}
    </div>
  );
}
/** A slide that fills its box, whatever size that is (tiles inside tiles are left out). */
function SlideThumb({ deck, slide }: { deck: Deck; slide: Slide }) {
  const [w, setW] = useState(0);
  return (
    <div className="pq-fill" ref={(el) => { if (el && el.offsetWidth && Math.abs(el.offsetWidth - w) > 1) setW(el.offsetWidth); }}>
      {w > 0 && <SlideView deck={deck} slide={{ ...slide, objs: slide.objs.filter((x) => x.kind !== 'zoom') }} width={w} />}
    </div>
  );
}

const PH_ICON = { picture: ImageRegular, chart: DataBarVerticalRegular, table: TableRegular } as const;

export function PlusBody({ o, deck, reveal, playing, pt, onPick }: { o: Obj; deck: Deck; reveal?: number; playing?: boolean; pt?: string | null; onPick?: (pt: string) => void }) {
  switch (o.kind) {
    case 'chart':
      return <ChartView o={o} deck={deck} shown={reveal} pt={pt} onPick={onPick} />;
    case 'video':
      return <VideoView o={o} playing={playing} />;
    case 'zoom':
      return <ZoomView o={o} deck={deck} />;
    case 'cameo':
      return (
        <div className="pq-cameo" role="img" aria-label="Your live camera">
          <CameraRegular aria-hidden />
          <span>You, live</span>
        </div>
      );
    case 'ph': {
      if (playing !== undefined) return null;
      const I = PH_ICON[(o.ph as 'picture') ?? 'picture'] ?? ImageRegular;
      return (
        <div className="pq-ph">
          <I aria-hidden />
          <span>{`${o.ph === 'picture' ? 'Picture' : o.ph === 'chart' ? 'Chart' : 'Table'}`}</span>
        </div>
      );
    }
    default:
      return null;
  }
}

/** Logos, lines and footers from the master and the layout. Nobody can move them on a slide. */
export function MasterBack({ deck, slide }: { deck: Deck; slide: Slide }) {
  const f = slide.footer;
  const first = slide.layout === 'Title Slide' && f?.notTitle;
  const n = deck.slides.findIndex((s) => s.id === slide.id) + 1;
  return (
    <>
      {decor(deck, slide).map((o) => (
        <div key={`d${o.id}`} className={objClass(o)} style={{ ...objStyle(o), ...shapeBack(o) }}>
          <ObjBody o={o} slide={sheetOf(deck, slide.layout) ?? slide} deck={deck} />
        </div>
      ))}
      {f && !first && !deck.inMaster && (
        <div className="pq-foot">
          <span>{f.date ? '30 November 2026' : ''}</span>
          <span>{f.text}</span>
          <span>{f.num && n > 0 ? n : ''}</span>
        </div>
      )}
    </>
  );
}

export const plain = (o: Obj) => objText(o).trim();
