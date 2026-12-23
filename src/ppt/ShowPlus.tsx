/**
 * The desktop app's Slide Show: Presenter View with notes, timer and tools, custom shows, Zoom
 * tiles, links, triggers and Morph, kiosk and loop, and Rehearse Timings.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClosedCaptionRegular, DismissRegular, EraserRegular, GridRegular, InkingToolRegular, PlayRegular, SlideHideRegular, ArrowSwapRegular, ZoomInRegular, FlashlightRegular } from '@fluentui/react-icons';
import type { ShowAction } from './ctx';
import { slideTitle, type Deck, type Obj, type Slide } from './model';
import { morphFrom, zoomSlides } from './plus';
import { buildSteps, revealAt } from './SlideShow';
import SlideView, { slideW } from './SlideView';

export interface ShowOpts {
  /** Index of the first slide in the deck */
  start: number;
  presenter?: boolean;
  /** Custom show id */
  custom?: string;
  rehearse?: boolean;
}
type Pt = [number, number];
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function ShowPlus({ deck, opts, onAction, onEnd }: { deck: Deck; opts: ShowOpts; onAction: (a: ShowAction, detail?: string) => void; onEnd: (info: { timings: Record<string, number>; secs: number }) => void }) {
  const custom = deck.shows?.find((s) => s.id === opts.custom);
  const order = useMemo(() => (custom ? custom.slides.flatMap((id) => deck.slides.find((s) => s.id === id) ?? []) : deck.slides), [custom, deck.slides]);
  const setup = deck.setup;
  const kiosk = !!setup?.kiosk && !opts.rehearse;
  const [presenter, setPresenter] = useState(!!opts.presenter);
  const [cur, setCur] = useState<Slide>(() => order[custom ? 0 : opts.start] ?? order[0]);
  const [step, setStep] = useState(0);
  const [trig, setTrig] = useState<string[]>([]);
  const [stack, setStack] = useState<{ back: Slide; ids: string[] }[]>([]);
  const [blank, setBlank] = useState<null | 'black' | 'white'>(null);
  const [typed, setTyped] = useState('');
  const [grid, setGrid] = useState(false);
  const [tool, setTool] = useState<null | 'pen' | 'laser'>(null);
  const [ink, setInk] = useState<Record<string, Pt[][]>>({});
  const [dot, setDot] = useState<Pt | null>(null);
  const [mag, setMag] = useState<Pt | null>(null);
  const [aim, setAim] = useState(false);
  const [subs, setSubs] = useState(!!setup?.subtitles);
  const [ended, setEnded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [secs, setSecs] = useState(0);
  const [slideAt, setSlideAt] = useState(0);
  const [big, setBig] = useState(16);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const from = useRef<Slide | null>(null);
  const seen = useRef(new Set([cur?.id]));
  const timings = useRef<Record<string, number>>({});
  const done = useRef(false);
  const drawing = useRef(false);
  const st = useRef({ cur, step, stack, blank, typed, grid, tool, mag, aim, ended, secs, slideAt });
  st.current = { cur, step, stack, blank, typed, grid, tool, mag, aim, ended, secs, slideAt };

  const note = () => {
    const { cur: c, secs: s, slideAt: a } = st.current;
    if (opts.rehearse) timings.current[c.id] = Math.max(1, (timings.current[c.id] ?? 0) + s - a);
  };
  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    if (!st.current.ended) note();
    onAction('end');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    onEnd({ timings: timings.current, secs: st.current.secs });
  }, [onEnd]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (s: Slide, at = 0) => {
    note();
    from.current = st.current.cur;
    seen.current.add(s.id);
    setCur(s);
    setStep(at);
    setTrig([]);
    setMag(null);
    setSlideAt(st.current.secs);
  };
  const at = (s: Slide) => order.findIndex((x) => x.id === s.id);
  const visible = (i: number, dir: 1 | -1) => {
    for (let j = i + dir; j >= 0 && j < order.length; j += dir) if (!order[j].hidden || custom) return order[j];
    return undefined;
  };
  const next = () => {
    const { cur: c, step: s, stack: z, ended: e } = st.current;
    if (e) return finish();
    if (s < buildSteps(c).length) return setStep(s + 1);
    const top = z[z.length - 1];
    if (top && top.ids[top.ids.length - 1] === c.id) {
      // The end of a zoomed section: back to the menu.
      setStack(z.slice(0, -1));
      onAction('return');
      return go(top.back, buildSteps(top.back).length);
    }
    const n = visible(at(c), 1);
    if (n) return go(n);
    if (!st.current.ended) onAction('finished', String(seen.current.size));
    if ((setup?.loop || kiosk) && !opts.rehearse) {
      const f = visible(-1, 1);
      if (f) return go(f);
    }
    note();
    setSlideAt(st.current.secs);
    setEnded(true);
  };
  const prev = () => {
    const { cur: c, step: s, ended: e } = st.current;
    if (e) return setEnded(false);
    if (s > 0) return setStep(s - 1);
    const p = visible(at(c), -1);
    if (p) go(p, buildSteps(p).length);
  };
  const jump = (s: Slide | undefined, how: 'jump' | 'link') => {
    if (!s) return;
    setEnded(false);
    onAction(how, String(deck.slides.findIndex((x) => x.id === s.id) + 1));
    go(s);
  };

  // Clicks on objects that do something: a trigger, a link or a Zoom tile.
  const onObj = (o: Obj) => {
    const waits = cur.objs.filter((x) => x.anim?.trigger === o.id && !trig.includes(x.id));
    if (!waits.length && !o.link && !o.zoom) return undefined;
    return (e: React.MouseEvent) => {
      if (tool || aim) return;
      e.stopPropagation();
      if (waits.length) {
        setTrig((t) => [...t, ...waits.map((x) => x.id)]);
        return onAction('trigger', waits.map((x) => x.id).join(','));
      }
      if (o.zoom) {
        const list = zoomSlides(deck, o.zoom);
        if (!list.length) return setToast('This Zoom’s slides are gone.');
        if (o.zoom.ret) setStack((z) => [...z, { back: cur, ids: list.map((s) => s.id) }]);
        onAction('zoom', o.zoom.k);
        return go(list[0]);
      }
      const l = o.link!;
      if (l.k === 'next') return next();
      if (l.k === 'prev') return prev();
      if (l.k === 'first') return jump(visible(-1, 1), 'link');
      if (l.k === 'slide') return jump(deck.slides.find((s) => s.id === l.to), 'link');
      onAction('link', l.k);
      setToast(l.k === 'show' ? 'In PowerPoint, the custom show starts here.' : `Practice only: this would open ${l.to}.`);
    };
  };

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  // Rehearsed timings move the slides on by themselves.
  useEffect(() => {
    if (opts.rehearse || ended || !setup?.timings || !cur?.timing) return;
    const n = buildSteps(cur).length;
    const t = setInterval(() => next(), (cur.timing * 1000) / (n + 1));
    return () => clearInterval(t);
  }, [cur, ended, step]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const s = st.current;
      let handled = true;
      if (e.key === 'Escape') {
        if (s.grid) setGrid(false);
        else if (s.tool || s.aim) (setTool(null), setAim(false));
        else if (s.mag) setMag(null);
        else finish();
      } else if (kiosk) handled = !['F5', 'F11', 'F12'].includes(e.key);
      else if (mod && k === 'p') pick('pen');
      else if (mod && k === 'l') pick('laser');
      else if (mod && k === 'a') setTool(null);
      else if (k === 'g' || k === '-') all();
      else if (mod) handled = false;
      else if (/^[0-9]$/.test(k)) setTyped(s.typed + k);
      else if (k === 'enter' && s.typed) {
        jump(deck.slides[Number(s.typed) - 1], 'jump');
        setTyped('');
      } else if (['arrowright', 'arrowdown', 'pagedown', ' ', 'n', 'enter'].includes(k)) fwd();
      else if (['arrowleft', 'arrowup', 'pageup', 'backspace', 'p'].includes(k)) (setBlank(null), onAction('prev'), prev());
      else if (k === 'b' || k === '.') dark('black');
      else if (k === 'w' || k === ',') dark('white');
      else if (k === 'e') erase();
      else if (k === 'j') captions();
      else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
        if (!/^[0-9]$/.test(k)) setTyped('');
      }
    };
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    const onFs = () => !document.fullscreenElement && !presenter && finish();
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const fwd = () => {
    if (st.current.blank) return setBlank(null);
    if (st.current.grid) return setGrid(false);
    onAction('next');
    next();
  };
  const dark = (c: 'black' | 'white') => {
    onAction(c, st.current.blank === c ? 'off' : 'on');
    setBlank(st.current.blank === c ? null : c);
  };
  const pick = (t: 'pen' | 'laser') => {
    setAim(false);
    setTool((x) => (x === t ? null : t));
    onAction(t);
  };
  const erase = () => {
    setInk((x) => ({ ...x, [st.current.cur.id]: [] }));
    onAction('erase');
  };
  const all = () => {
    setGrid((g) => !g);
    if (!st.current.grid) onAction('all');
  };
  const captions = () => {
    setSubs((x) => !x);
    onAction('subtitles');
  };

  const ratio = slideW(deck) / 540;
  const width = presenter ? Math.max(260, Math.min(size.w * 0.6 - 40, (size.h - 210) * ratio)) : Math.min(size.w, size.h * ratio);
  const reveal = useMemo(() => {
    const r = revealAt(cur, step);
    for (const o of cur.objs) if (trig.includes(o.id)) r[o.id] = o.paras && o.anim?.byPara ? o.paras.length : (o.chart?.cats.length ?? 1);
    return r;
  }, [cur, step, trig]);
  const morph = useMemo(() => {
    if (cur.transition?.effect !== 'Morph' || !from.current) return undefined;
    const used = new Set<string>();
    // Names that start with !! are matched before anything else.
    const objs = [...cur.objs].sort((a, b) => Number(!!b.name?.startsWith('!!')) - Number(!!a.name?.startsWith('!!')));
    return new Map(objs.map((o) => [o.id, morphFrom(from.current!, o, used) ?? null]));
  }, [cur]);

  const pos = (e: React.PointerEvent): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };
  const strokes = ink[cur.id] ?? [];
  const tr = cur.transition?.effect ?? 'None';
  const stage = (
    <div
      className={`pq-stage ${tool ? `t-${tool}` : ''} ${aim ? 't-aim' : ''}`}
      style={{ width, height: width / ratio }}
      onClick={(e) => {
        e.stopPropagation();
        if (tool) return;
        if (aim || mag) {
          if (aim) {
            const r = e.currentTarget.getBoundingClientRect();
            setMag([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
            onAction('magnify');
          } else setMag(null);
          return setAim(false);
        }
        if (!kiosk) fwd();
      }}
      onPointerDown={(e) => {
        if (tool !== 'pen') return;
        drawing.current = true;
        const p = pos(e);
        setInk((x) => ({ ...x, [cur.id]: [...(x[cur.id] ?? []), [p]] }));
      }}
      onPointerMove={(e) => {
        if (tool === 'laser') setDot(pos(e));
        if (tool !== 'pen' || !drawing.current) return;
        const p = pos(e);
        setInk((x) => {
          const l = x[cur.id] ?? [];
          return { ...x, [cur.id]: [...l.slice(0, -1), [...(l[l.length - 1] ?? []), p]] };
        });
      }}
      onPointerUp={() => (drawing.current = false)}
      onPointerLeave={() => (setDot(null), (drawing.current = false))}
    >
      {ended ? (
        <div className="pp-show-end">End of slide show, click to exit.</div>
      ) : (
        <div className="pq-mag" style={mag ? { transform: 'scale(2.2)', transformOrigin: `${mag[0]}% ${mag[1]}%` } : undefined}>
          <div key={cur.id} className={`pp-show-slide ${tr === 'Morph' ? '' : `tr-${tr.toLowerCase()}`}`} style={{ animationDuration: `${cur.transition?.dur ?? 1}s` }}>
            <SlideView deck={deck} slide={cur} width={width} reveal={reveal} playing morph={morph} onObj={onObj} />
          </div>
          <svg className="pq-ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {strokes.map((l, i) => (
              <polyline key={i} points={l.map((p) => p.join(',')).join(' ')} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </div>
      )}
      {tool === 'laser' && dot && <span className="pq-laser" style={{ left: `${dot[0]}%`, top: `${dot[1]}%` }} />}
      {blank && <div className={`pp-show-blank ${blank}`} aria-label={`${blank === 'black' ? 'Black' : 'White'} screen`} />}
      {subs && !blank && !ended && <div className="pq-subs">{setup?.subtitles && setup.subtitles !== 'English' ? `(${setup.subtitles}) ` : ''}{(cur.notes || slideTitle(cur)).split(/(?<=[.!?])\s/)[0] || '…'}</div>}
    </div>
  );

  const after = visible(at(cur), 1);
  const Tool = ({ on, label, icon, run }: { on?: boolean; label: string; icon: React.ReactNode; run: () => void }) => (
    <button type="button" className={on ? 'on' : ''} title={label} aria-label={label} aria-pressed={on} onClick={(e) => (e.stopPropagation(), run())}>
      {icon}
    </button>
  );
  const tools = (
    <div className="pq-tools" onClick={(e) => e.stopPropagation()}>
      <Tool on={tool === 'pen'} label="Pen (Ctrl + P)" icon={<InkingToolRegular />} run={() => pick('pen')} />
      <Tool on={tool === 'laser'} label="Laser pointer (Ctrl + L)" icon={<FlashlightRegular />} run={() => pick('laser')} />
      <Tool label="Erase all ink on the slide (E)" icon={<EraserRegular />} run={erase} />
      <Tool on={grid} label="See all slides (G)" icon={<GridRegular />} run={all} />
      <Tool on={aim || !!mag} label="Zoom into the slide" icon={<ZoomInRegular />} run={() => (mag ? setMag(null) : (setTool(null), setAim((x) => !x)))} />
      <Tool on={!!blank} label="Black or unblack slide show (B)" icon={<SlideHideRegular />} run={() => dark('black')} />
      <Tool on={subs} label="Toggle subtitles (J)" icon={<ClosedCaptionRegular />} run={captions} />
    </div>
  );
  const nav = (
    <div className="pq-nav" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-label="Previous" onClick={() => (onAction('prev'), prev())}>
        ‹
      </button>
      <span>
        Slide {deck.slides.findIndex((s) => s.id === cur.id) + 1} of {deck.slides.length}
        {custom && ` · ${custom.name}`}
      </span>
      <button type="button" aria-label="Next" onClick={fwd}>
        ›
      </button>
    </div>
  );
  const sheet = grid && (
    <div className="pq-grid" role="dialog" aria-label="See all slides" onClick={(e) => e.stopPropagation()}>
      {deck.slides.map((s, i) => (
        <button key={s.id} type="button" className={s.id === cur.id ? 'on' : ''} aria-label={`Slide ${i + 1}: ${slideTitle(s)}${s.hidden ? ', hidden' : ''}`} onClick={() => (setGrid(false), jump(s, 'jump'))}>
          <SlideView deck={deck} slide={s} width={200} />
          <span>
            {i + 1}
            {s.hidden ? ' (hidden)' : ''}
          </span>
        </button>
      ))}
    </div>
  );

  if (presenter)
    return (
      <div className="pq-pv" role="dialog" aria-label="Presenter View">
        <div className="pq-pv-top">
          <button type="button" title="Swap Presenter View and Slide Show" onClick={() => (onAction('swap'), setPresenter(false))}>
            <ArrowSwapRegular /> Swap displays
          </button>
          <span>The audience sees only the slide.</span>
          <button type="button" onClick={finish}>
            <DismissRegular /> End Slide Show
          </button>
        </div>
        <div className="pq-pv-main">
          <div>
            <div className="pq-clock">
              <b>{mmss(secs)}</b>
              <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            {stage}
            {tools}
            {nav}
          </div>
          <aside>
            <h4>Next slide</h4>
            {after ? <SlideView deck={deck} slide={after} width={Math.max(160, Math.min(360, size.w * 0.3))} /> : <p className="pq-last">End of slide show</p>}
            <h4>
              Notes
              <span>
                <button type="button" aria-label="Make the text smaller" onClick={() => setBig((b) => Math.max(12, b - 2))}>
                  A−
                </button>
                <button type="button" aria-label="Make the text larger" onClick={() => setBig((b) => Math.min(32, b + 2))}>
                  A+
                </button>
              </span>
            </h4>
            <p style={{ fontSize: big }}>{cur.notes || 'No notes on this slide.'}</p>
          </aside>
        </div>
        {sheet}
        {toast && <div className="pp-show-typed">{toast}</div>}
        {typed && <div className="pp-show-typed">Go to slide {typed}</div>}
      </div>
    );
  return (
    <div className="pp-show" role="dialog" aria-label="Slide Show" onClick={() => !kiosk && fwd()} onContextMenu={(e) => e.preventDefault()}>
      {stage}
      {typed && <div className="pp-show-typed">Go to slide {typed}</div>}
      {toast && <div className="pp-show-typed">{toast}</div>}
      {kiosk && <div className="pq-kiosk">Kiosk mode: clicks don’t move the slides. Press Esc to end.</div>}
      {opts.rehearse && (
        <div className="pq-rehearse" onClick={(e) => e.stopPropagation()}>
          <span>Recording</span>
          <button type="button" aria-label="Next slide" onClick={fwd}>
            <PlayRegular />
          </button>
          <b>{mmss(Math.max(0, secs - slideAt))}</b>
          <small>{mmss(secs)}</small>
        </div>
      )}
      {!kiosk && (
        <div className="pp-show-bar pq-bar" onClick={(e) => e.stopPropagation()}>
          {nav}
          {tools}
          <button type="button" onClick={() => (setPresenter(true), onAction('presenter'))}>
            Show Presenter View
          </button>
          <button type="button" onClick={finish}>
            End Show
          </button>
        </div>
      )}
      {sheet}
    </div>
  );
}
