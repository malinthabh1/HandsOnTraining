/**
 * Draws a slide: the theme background, the Designer band, and every object. The slide is laid out
 * at its real size in points (960 × 540 widescreen, 720 × 540 standard) and scaled to fit, so font
 * sizes are true points. The editor puts its own editable layer on top of the same layout.
 */
import type React from 'react';
import { baseSize, iconSrc, STOCK, themeOf, variantOf, type Deck, type Obj, type Slide } from './model';
import { MasterBack, MergeView, PlusBody } from './PlusBody';
import { EXIT, palette, STAY } from './plus';
import { hasBullet, parasHtml } from './text';

export const slideW = (d: Deck) => (d.size === '4:3' ? 720 : 960);
export const SLIDE_H = 540;
/** CSS pixels per point */
const PX = 96 / 72;

/** The CSS variables a theme gives a slide. */
export function themeVars(d0: Deck, slide?: Slide): React.CSSProperties {
  // A slide reused with its own formatting keeps its own theme.
  const d = slide?.look ? { ...d0, ...slide.look, colors: undefined, fonts: undefined } : d0;
  const mt = d.inMaster ? d.slides[0] : d.master?.[0];
  const run = slide?.look ? undefined : mt?.objs.find((o) => o.kind === 'title')?.paras?.[0]?.runs[0];
  const pal = d.desktop ? palette(d) : [];
  const t = themeOf(d);
  const v = variantOf(d);
  return {
    '--pp-bg': v.bg,
    '--pp-title': run?.color ?? v.title,
    ...(run?.size ? { '--pp-mt': `${run.size}pt` } : {}),
    ...Object.fromEntries(pal.slice(2).map((c, i) => [`--pp-accent${i + 2}`, c])),
    '--pp-text': v.text,
    '--pp-accent': v.accent,
    '--pp-band': v.band,
    '--pp-font': t.font,
    '--pp-head': t.head,
  } as React.CSSProperties;
}

/** Paragraphs of an object revealed so far in the show (undefined: all). */
export type Reveal = Record<string, number>;

export function ObjBody({ o, slide, reveal, deck, playing }: { o: Obj; slide: Slide; reveal?: number; deck?: Deck; playing?: boolean }) {
  switch (o.kind) {
    case 'pic':
      return <img className={`pp-pic ${o.crop?.shape ? `cr-${o.crop.shape}` : ''} ${o.noBg ? 'nobg' : ''}`} src={o.noBg ? cutBack(STOCK[o.pic ?? '']?.src) : STOCK[o.pic ?? '']?.src} alt={o.decorative ? '' : (o.alt ?? '')} draggable={false} />;
    case 'chart':
    case 'video':
    case 'zoom':
    case 'cameo':
    case 'ph':
      return deck ? <PlusBody o={o} deck={deck} reveal={reveal} playing={playing} /> : null;
    case 'icon':
      return (
        <span
          className="pp-icon"
          role="img"
          aria-label={o.decorative ? undefined : o.alt}
          style={{ background: o.fill ?? '#000000', WebkitMaskImage: `url("${iconSrc(o.pic ?? '')}")`, maskImage: `url("${iconSrc(o.pic ?? '')}")` }}
        />
      );
    case 'table':
      return <TableView o={o} />;
    case 'smart':
      return <SmartView o={o} />;
    default: {
      // In the show, paragraphs not revealed yet keep their place but stay hidden; the newest fades in.
      const html =
        reveal === undefined
          ? parasHtml(o, slide.layout)
          : (o.paras ?? [])
              .map((p, i) => parasHtml({ ...o, paras: [p] }, slide.layout).replace('<p ', `<p class="${i >= reveal ? 'pp-off' : i === reveal - 1 ? 'pp-in' : ''}" `))
              .join('');
      return (
        <div
          className="pp-txt"
          data-kind={o.kind}
          style={{ fontSize: `${baseSize(o, 0, slide.layout)}pt` }}
          // Static text: the same HTML the editor writes, so both look the same.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
  }
}

/** Remove Background: the stock pictures all start with a plain backdrop. */
const cutBack = (src?: string) => src && src.replace(/%3Crect.*?%2F%3E/, '');

export const shapeBack = (o: Obj): React.CSSProperties | null => (o.kind === 'shape' ? { background: o.merge ? 'none' : (o.fill ?? 'var(--pp-accent)') } : null);

export function TableView({ o, cellProps }: { o: Obj; cellProps?: (r: number, c: number) => React.TdHTMLAttributes<HTMLTableCellElement> }) {
  const t = o.table!;
  return (
    <table className={`pp-table st-${t.style} ${t.header ? 'hdr' : ''} ${t.banded ? 'band' : ''}`}>
      <tbody>
        {t.rows.map((row, r) => (
          <tr key={r}>
            {row.map((c, ci) => (
              <td key={ci} style={c.align && c.align !== 'left' ? { textAlign: c.align } : undefined} {...cellProps?.(r, ci)}>
                {c.t}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function SmartView({ o }: { o: Obj }) {
  const s = o.smart!;
  const items = s.items.length ? s.items : ['[Text]'];
  if (s.layout === 'list')
    return (
      <div className="pp-smart list">
        {items.map((t, i) => (
          <div key={i} className="pp-sm-box">
            {t || '[Text]'}
          </div>
        ))}
      </div>
    );
  if (s.layout === 'cycle')
    return (
      <div className="pp-smart cycle">
        {items.map((t, i) => {
          const a = (i / items.length) * 2 * Math.PI - Math.PI / 2;
          return (
            <div key={i} className="pp-sm-box" style={{ left: `${50 + 34 * Math.cos(a)}%`, top: `${50 + 36 * Math.sin(a)}%` }}>
              {t || '[Text]'}
            </div>
          );
        })}
        <div className="pp-sm-ring" />
      </div>
    );
  return (
    <div className="pp-smart process">
      {items.map((t, i) => (
        <div key={i} className="pp-sm-step">
          {i > 0 && <span className="pp-sm-arrow" aria-hidden />}
          <div className="pp-sm-box">{t || '[Text]'}</div>
        </div>
      ))}
    </div>
  );
}

/** Theme decoration and the Designer band, behind the objects. */
export function SlideBack({ deck, slide }: { deck: Deck; slide: Slide }) {
  const t = themeOf(deck);
  return (
    <>
      {t.deco !== 'none' && <div className={`pp-deco ${t.deco} ${slide.layout === 'Title Slide' ? 'first' : ''}`} aria-hidden />}
      {slide.design && <div className={`pp-design ${slide.design}`} aria-hidden />}
      {deck.desktop && <MasterBack deck={deck} slide={slide} />}
    </>
  );
}

export const objStyle = (o: Obj): React.CSSProperties => ({ left: `${o.x}%`, top: `${o.y}%`, width: `${o.w}%`, height: `${o.h}%`, ...(o.rot ? { transform: `rotate(${o.rot}deg)` } : {}) });

export function objClass(o: Obj) {
  return `pp-obj k-${o.kind} ${o.kind === 'shape' ? (o.merge ? 'sh-merge' : `sh-${o.shape ?? 'rect'}`) : ''}${o.link ? ' linked' : ''}`;
}

/** A finished slide, scaled to `width` CSS pixels. */
export default function SlideView({
  deck,
  slide,
  width,
  reveal,
  className = '',
  children,
  playing,
  morph,
  onObj,
}: {
  deck: Deck;
  slide: Slide;
  width: number;
  reveal?: Reveal;
  className?: string;
  children?: React.ReactNode;
  /** In the show: videos play, empty placeholders disappear */
  playing?: boolean;
  /** Morph: where each object comes from (null: it fades in) */
  morph?: Map<string, Obj | null>;
  /** In the show: what a click on an object does, when it does something of its own */
  onObj?: (o: Obj) => ((e: React.MouseEvent) => void) | undefined;
}) {
  const w = slideW(deck);
  const k = width / (w * PX);
  return (
    <div className={`pp-slide ${className}`} style={{ width, height: SLIDE_H * PX * k }}>
      <div className="pp-base" data-design={slide.design} data-layout={slide.layout} style={{ ...themeVars(deck, slide), width: `${w}pt`, height: `${SLIDE_H}pt`, transform: `scale(${k})` }}>
        <SlideBack deck={deck} slide={slide} />
        {slide.objs.map((o) => {
          if (o.off) return null;
          const r = reveal && o.anim ? reveal[o.id] : undefined;
          const fx = o.anim?.effect;
          const hidden = r !== undefined && !o.anim!.byPara && !o.anim!.byCat && (EXIT.includes(fx!) ? r > 0 : !STAY.includes(fx!) && r === 0);
          const run = r !== undefined && r > 0 && STAY.includes(fx!);
          const from = morph?.get(o.id);
          const click = onObj?.(o);
          const time = o.anim?.dur || o.anim?.delay || fx === 'Appear' ? { animationDuration: `${fx === 'Appear' ? 0 : (o.anim?.dur ?? 0.5)}s`, animationDelay: `${o.anim?.delay ?? 0}s` } : null;
          return (
            <div
              key={o.id}
              className={`${objClass(o)} ${hidden ? 'pp-hide' : ''} ${reveal && o.anim && !STAY.includes(fx!) && !EXIT.includes(fx!) ? 'pp-anim' : ''} ${run ? `pq-fx-${fx!.toLowerCase()}` : ''} ${morph ? (from ? 'pq-morph' : 'pq-morph-in') : ''} ${click ? 'pq-click' : ''}`}
              data-fx={o.anim?.effect}
              onClick={click}
              style={{ ...objStyle(o), ...shapeBack(o), ...time, ...(from ? ({ '--fx': `${from.x}%`, '--fy': `${from.y}%`, '--fw': `${from.w}%`, '--fh': `${from.h}%`, '--fr': `${from.rot ?? 0}deg`, '--fc': from.fill ?? 'var(--pp-accent)', animationDuration: `${slide.transition?.dur ?? 1}s` } as React.CSSProperties) : null) }}
            >
              {o.merge && <MergeView o={o} />}
              <ObjBody o={o} slide={slide} deck={deck} playing={playing} reveal={reveal && (o.anim?.byPara || o.anim?.byCat) ? reveal[o.id] : undefined} />
            </div>
          );
        })}
        {children}
      </div>
    </div>
  );
}

export { hasBullet };
