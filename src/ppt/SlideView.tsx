/**
 * Draws a slide: the theme background, the Designer band, and every object. The slide is laid out
 * at its real size in points (960 × 540 widescreen, 720 × 540 standard) and scaled to fit, so font
 * sizes are true points. The editor puts its own editable layer on top of the same layout.
 */
import type React from 'react';
import { baseSize, iconSrc, STOCK, themeOf, variantOf, type Deck, type Obj, type Slide } from './model';
import { hasBullet, parasHtml } from './text';

export const slideW = (d: Deck) => (d.size === '4:3' ? 720 : 960);
export const SLIDE_H = 540;
/** CSS pixels per point */
const PX = 96 / 72;

/** The CSS variables a theme gives a slide. */
export function themeVars(d: Deck): React.CSSProperties {
  const t = themeOf(d);
  const v = variantOf(d);
  return {
    '--pp-bg': v.bg,
    '--pp-title': v.title,
    '--pp-text': v.text,
    '--pp-accent': v.accent,
    '--pp-band': v.band,
    '--pp-font': t.font,
    '--pp-head': t.head,
  } as React.CSSProperties;
}

/** Paragraphs of an object revealed so far in the show (undefined: all). */
export type Reveal = Record<string, number>;

export function ObjBody({ o, slide, reveal }: { o: Obj; slide: Slide; reveal?: number }) {
  switch (o.kind) {
    case 'pic':
      return <img className="pp-pic" src={STOCK[o.pic ?? '']?.src} alt={o.decorative ? '' : (o.alt ?? '')} draggable={false} />;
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
    </>
  );
}

export const objStyle = (o: Obj): React.CSSProperties => ({ left: `${o.x}%`, top: `${o.y}%`, width: `${o.w}%`, height: `${o.h}%` });

export function objClass(o: Obj) {
  return `pp-obj k-${o.kind} ${o.kind === 'shape' ? `sh-${o.shape ?? 'rect'}` : ''}`;
}

/** A finished slide, scaled to `width` CSS pixels. */
export default function SlideView({
  deck,
  slide,
  width,
  reveal,
  className = '',
  children,
}: {
  deck: Deck;
  slide: Slide;
  width: number;
  reveal?: Reveal;
  className?: string;
  children?: React.ReactNode;
}) {
  const w = slideW(deck);
  const k = width / (w * PX);
  return (
    <div className={`pp-slide ${className}`} style={{ width, height: SLIDE_H * PX * k }}>
      <div className="pp-base" data-design={slide.design} data-layout={slide.layout} style={{ ...themeVars(deck), width: `${w}pt`, height: `${SLIDE_H}pt`, transform: `scale(${k})` }}>
        <SlideBack deck={deck} slide={slide} />
        {slide.objs.map((o) => {
          const hidden = reveal && o.anim && !o.anim.byPara && reveal[o.id] === 0;
          return (
            <div
              key={o.id}
              className={`${objClass(o)} ${hidden ? 'pp-hide' : ''} ${reveal && o.anim ? 'pp-anim' : ''}`}
              data-fx={o.anim?.effect}
              style={{ ...objStyle(o), ...(o.kind === 'shape' ? { background: o.fill ?? 'var(--pp-accent)' } : null) }}
            >
              <ObjBody o={o} slide={slide} reveal={reveal && o.anim?.byPara ? reveal[o.id] : undefined} />
            </div>
          );
        })}
        {children}
      </div>
    </div>
  );
}

export { hasBullet };
