/**
 * The Slide Show: full screen, one slide at a time, with transitions and click-by-click
 * animations, and the keys presenters use (arrows, a number then Enter, B and W, Esc).
 * Rehearse with Coach uses the same view with a coach card on top.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ShowAction } from './ctx';
import { paraText, type Deck, type Slide } from './model';
import { animOrder } from './plus';
import SlideView, { type Reveal } from './SlideView';

/** The clicks a slide's animations take: each click reveals one or more objects or paragraphs. */
export function buildSteps(s: Slide): { id: string; para?: number }[][] {
  const steps: { id: string; para?: number }[][] = [];
  for (const o of animOrder(s)) {
    // A triggered animation waits for a click on its trigger, outside the click order.
    if (!o.anim || o.anim.trigger) continue;
    const items = o.anim.byCat && o.chart ? o.chart.cats.map((_, i) => ({ id: o.id, para: i })) : o.anim.byPara && o.paras ? o.paras.flatMap((p, i) => (paraText(p).trim() ? [{ id: o.id, para: i }] : [])) : [{ id: o.id }];
    items.forEach((it, i) => {
      // With / After Previous join the click before (the first paragraph only: the rest each take a click).
      if (i === 0 && o.anim!.start !== 'click' && steps.length) steps[steps.length - 1].push(it);
      else steps.push([it]);
    });
  }
  return steps;
}

/** What is visible after `step` clicks on a slide. */
export function revealAt(s: Slide, step: number): Reveal {
  const r: Reveal = {};
  for (const o of s.objs) if (o.anim) r[o.id] = 0;
  buildSteps(s)
    .slice(0, step)
    .flat()
    .forEach((it) => {
      const o = s.objs.find((x) => x.id === it.id)!;
      r[it.id] = it.para === undefined ? (o.anim?.byPara ? (o.paras?.length ?? 1) : 1) : Math.max(r[it.id], it.para + 1);
    });
  return r;
}

const COACH_TIPS = ['Pace: good', 'Try not to read the slide word for word', 'Filler word: “um”', 'Pace: a little fast', 'Good: you looked at the audience'];

export default function SlideShow({
  deck,
  start,
  coach,
  onAction,
  onEnd,
}: {
  deck: Deck;
  start: number;
  coach: boolean;
  onAction: (a: ShowAction, detail?: string) => void;
  onEnd: (info: { visited: number; secs: number }) => void;
}) {
  const [idx, setIdx] = useState(start);
  const [step, setStep] = useState(0);
  const [blank, setBlank] = useState<null | 'black' | 'white'>(null);
  const [typed, setTyped] = useState('');
  const [ended, setEnded] = useState(false);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const visited = useRef(new Set<number>([start]));
  const t0 = useRef(Date.now());
  const done = useRef(false);
  const st = useRef({ idx, step, ended, typed, blank });
  st.current = { idx, step, ended, typed, blank };

  const slides = deck.slides;
  const slide = slides[idx];
  const W = deck.size === '4:3' ? 720 : 960;

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    onEnd({ visited: visited.current.size, secs: Math.round((Date.now() - t0.current) / 1000) });
  }, [onEnd]);

  const go = (i: number, s: number) => {
    setIdx(i);
    setStep(s);
    visited.current.add(i);
  };
  const nextVisible = (from: number, dir: 1 | -1) => {
    for (let i = from + dir; i >= 0 && i < slides.length; i += dir) if (!slides[i].hidden) return i;
    return -1;
  };

  const next = () => {
    const { idx: i, step: s, ended: e } = st.current;
    if (e) return finish();
    if (s < buildSteps(slides[i]).length) return setStep(s + 1);
    const n = nextVisible(i, 1);
    if (n < 0) setEnded(true);
    else go(n, 0);
  };
  const prev = () => {
    const { idx: i, step: s, ended: e } = st.current;
    if (e) return setEnded(false);
    if (s > 0) return setStep(s - 1);
    const p = nextVisible(i, -1);
    if (p >= 0) go(p, buildSteps(slides[p]).length);
  };

  const act = (a: ShowAction, detail?: string) => {
    if (!coach) onAction(a, detail);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      const { typed: ty, blank: b } = st.current;
      let handled = true;
      if (/^[0-9]$/.test(k)) setTyped(ty + k);
      else if (k === 'Enter' && ty) {
        const n = Number(ty);
        setTyped('');
        if (n >= 1 && n <= slides.length) {
          setEnded(false);
          go(n - 1, 0);
          act('jump', String(n));
        }
      } else if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'n', 'N', 'Enter'].includes(k)) {
        if (b) setBlank(null);
        else {
          act('next');
          next();
        }
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace', 'p', 'P'].includes(k)) {
        if (b) setBlank(null);
        else {
          act('prev');
          prev();
        }
      } else if (k === 'b' || k === 'B' || k === '.') {
        setBlank(b === 'black' ? null : 'black');
        act('black', b === 'black' ? 'off' : 'on');
      } else if (k === 'w' || k === 'W' || k === ',') {
        setBlank(b === 'white' ? null : 'white');
        act('white', b === 'white' ? 'off' : 'on');
      } else if (k === 'Escape' || k === '-') {
        act('end');
        finish();
      } else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (!/^[0-9]$/.test(k) && k !== 'Enter' && handled) setTyped('');
    };
    window.addEventListener('keydown', onKey, true);
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    // Leaving full screen (Esc in some browsers never reaches the page) ends the show.
    const onFs = () => {
      if (!document.fullscreenElement && !done.current) {
        act('end');
        finish();
      }
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const k = Math.min(size.w / (W * (96 / 72)), size.h / (540 * (96 / 72)));
  const width = W * (96 / 72) * k;
  const tr = slide?.transition;
  const [tip, setTip] = useState(0);
  useEffect(() => {
    if (!coach) return;
    const t = setInterval(() => setTip((x) => (x + 1) % COACH_TIPS.length), 4000);
    return () => clearInterval(t);
  }, [coach]);

  return (
    <div
      className={`pp-show ${blank ? `blank-${blank}` : ''}`}
      role="dialog"
      aria-label={coach ? 'Rehearse with Coach' : 'Slide Show'}
      onClick={() => {
        if (st.current.blank) return setBlank(null);
        act('next');
        next();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        act('prev');
        prev();
      }}
    >
      {ended ? (
        <div className="pp-show-end">End of slide show, click to exit.</div>
      ) : (
        slide && (
          <div key={idx} className={`pp-show-slide tr-${(tr?.effect ?? 'None').toLowerCase()}`} style={{ animationDuration: `${tr?.dur ?? 1}s` }}>
            <SlideView deck={deck} slide={slide} width={width} reveal={revealAt(slide, step)} />
          </div>
        )
      )}
      {blank && <div className={`pp-show-blank ${blank}`} aria-label={`${blank === 'black' ? 'Black' : 'White'} screen. Press ${blank === 'black' ? 'B' : 'W'} to come back.`} />}
      {typed && <div className="pp-show-typed">Go to slide {typed}</div>}
      <div className="pp-show-bar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          aria-label="Previous"
          onClick={() => {
            act('prev');
            prev();
          }}
        >
          ‹
        </button>
        <span>
          Slide {idx + 1} of {slides.length}
        </span>
        <button
          type="button"
          aria-label="Next"
          onClick={() => {
            act('next');
            next();
          }}
        >
          ›
        </button>
        <button
          type="button"
          onClick={() => {
            act('end');
            finish();
          }}
        >
          End Show
        </button>
      </div>
      {coach && (
        <div className="pp-coach" onClick={(e) => e.stopPropagation()} aria-live="polite">
          <b>Speaker Coach</b>
          <span>{COACH_TIPS[tip]}</span>
          <small>
            Practice: nothing is recorded. Slides rehearsed: {visited.current.size}. Press Esc for the report.
          </small>
        </div>
      )}
    </div>
  );
}
