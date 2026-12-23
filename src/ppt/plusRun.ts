/** The desktop-app commands of the PowerPoint practice. Each works on the model. */
import { newId, objText, tp, updObj, updSlide, type Anim, type ChartData, type Deck, type Obj, type PhType, type ShowSetup, type Slide } from './model';
import { addSection, COLOR_SETS, cropRatio, defaultMaster, FONT_SETS, insertLayout, mergeShapes, moveAnim, moveSection, newChart, objName, phSlot, removeSection, type MergeOp } from './plus';

export interface PptApi {
  /** The deck on screen: in Slide Master view its slides are the master and layouts */
  deck: () => Deck;
  commit: (d: Deck, undoable?: boolean) => void;
  cmd: (name: string, detail?: string) => void;
  say: (m: string) => void;
  slide: () => Slide;
  /** Selected objects, in the order they were picked */
  sel: () => Obj[];
  select: (ids: string[]) => void;
  go: (slideId: string) => void;
  open: (name: string, arg?: string) => void;
}

export const SETUP: ShowSetup = { loop: false, kiosk: false, timings: true, presenter: true, monitor: 'Automatic' };

/** The formatting Ctrl + Shift + C picks up. */
export interface Look {
  fill?: string;
  run?: Partial<Obj['paras'] extends (infer P)[] | undefined ? (P extends { runs: (infer R)[] } ? R : never) : never>;
}
export const lookOf = (o: Obj): Look => {
  const { t: _t, ...run } = o.paras?.[0]?.runs[0] ?? { t: '' };
  return { fill: o.fill, run };
};
export const withLook = (o: Obj, l: Look): Obj => ({
  ...o,
  ...(o.kind === 'shape' || o.kind === 'icon' ? { fill: l.fill } : {}),
  ...(o.paras ? { paras: o.paras.map((p) => ({ ...p, runs: p.runs.map((r) => ({ t: r.t, ...l.run })) })) } : {}),
});

export const newVideo = (): Obj => ({ id: newId(), kind: 'video', x: 25, y: 26, w: 50, h: 50, alt: '', video: { src: 'sewing', len: 30, from: 0, to: 30, auto: false, fadeIn: 0, fadeOut: 0 } });

/** Run a desktop-app command. Returns false when the name isn't one of them. */
export function plusRun(name: string, arg: string | undefined, api: PptApi): boolean {
  const d = api.deck();
  const s = api.slide();
  const sel = api.sel();
  const ids = sel.map((o) => o.id);
  const done = (next: Deck, detail = arg) => {
    api.commit(next);
    api.cmd(name, detail);
    return true;
  };
  const say = (m: string) => {
    api.say(m);
    return true;
  };
  const objs = (fn: (o: Obj) => Obj, detail = arg) => done(updSlide(d, s.id, (x) => ({ ...x, objs: x.objs.map((o) => (ids.includes(o.id) ? fn(o) : o)) })), detail);
  const slide = (fn: (x: Slide) => Slide, detail = arg) => done(updSlide(d, s.id, fn), detail);
  const add = (list: Obj[], detail = arg) => {
    done(updSlide(d, s.id, (x) => ({ ...x, objs: [...x.objs, ...list] })), detail);
    api.select(list.map((o) => o.id));
    return true;
  };
  const chart = sel.find((o) => o.chart);
  const video = sel.find((o) => o.video);
  const anim = sel.filter((o) => o.anim);

  switch (name) {
    case 'dlg': {
      const [n, ...a] = (arg ?? '').split('|');
      api.open(n, a.join('|') || undefined);
      return true;
    }
    /* Slide Master */
    case 'insertLayout': {
      const r = insertLayout(d, d.slides.indexOf(s));
      done(r.deck);
      api.go(r.id);
      return true;
    }
    case 'ph': {
      if (s === d.slides[0]) return say('Pick a layout below the master first: placeholders are added to layouts.');
      const p = phSlot(s, arg as PhType);
      return add([{ id: newId(), ...p, ...(p.kind === 'ph' ? {} : { paras: [tp('Click to edit Master text styles')] }) } as Obj]);
    }
    /* theme */
    case 'colorSet': {
      const c = COLOR_SETS.find((x) => x.name === arg);
      return c ? done({ ...d, colors: arg === 'Office' ? undefined : { ...c } }) : true;
    }
    case 'fontSet': {
      const f = FONT_SETS.find((x) => x.name === arg);
      return f ? done({ ...d, fonts: arg === 'Office' ? undefined : { ...f } }) : true;
    }
    /* shapes and pictures */
    case 'merge': {
      if (sel.length < 2) return say('Select two shapes first. The first one you click keeps its look.');
      const out = mergeShapes(sel, arg as MergeOp);
      if (!out) return say(sel.some((o) => o.kind !== 'shape' || o.merge) ? 'In this practice Merge Shapes works on basic shapes.' : 'The two shapes must overlap for this.');
      done(updSlide(d, s.id, (x) => ({ ...x, objs: [...x.objs.filter((o) => !ids.includes(o.id)), ...out] })));
      api.select(out.map((o) => o.id));
      return true;
    }
    case 'cropShape':
      return sel.some((o) => o.pic) ? objs((o) => ({ ...o, crop: { ...o.crop, shape: arg === 'none' ? undefined : (arg as 'oval') } })) : say('Select a picture first.');
    case 'cropRatio':
      return sel.some((o) => o.pic) ? objs((o) => cropRatio(d, o, arg!)) : say('Select a picture first.');
    case 'noBg':
      return sel.some((o) => o.pic) ? objs((o) => ({ ...o, noBg: !o.noBg })) : say('Select a picture first.');
    case 'guides': {
      const g = d.guides ?? { on: false, v: [50], h: [50] };
      return done({ ...d, guides: { ...g, on: !g.on } }, g.on ? 'off' : 'on');
    }
    case 'objSize': {
      const [k, v] = arg!.split('|');
      return objs((o) => ({ ...o, [k]: Number(v) }));
    }
    case 'rotate':
      return objs((o) => ({ ...o, rot: (((Number(arg) || 0) % 360) + 360) % 360 || undefined }));
    case 'cameo':
      if (s.objs.some((o) => o.kind === 'cameo')) return say('This slide already has a camera.');
      return add([{ id: newId(), kind: 'cameo', x: 76, y: 66, w: 16, h: 28.4, alt: '' }]);
    /* charts */
    case 'chartType':
      return chart ? objs((o) => (o.chart ? { ...o, chart: { ...o.chart, type: arg as ChartData['type'] } } : o)) : true;
    case 'chartOpt':
      return chart ? objs((o) => (o.chart ? { ...o, chart: { ...o.chart, [arg!]: !o.chart[arg as 'labels'] } } : o)) : true;
    /* video */
    case 'video':
      return add([newVideo()], 'stock');
    case 'vAuto':
      return video ? objs((o) => (o.video ? { ...o, video: { ...o.video, auto: arg === 'auto' } } : o)) : true;
    case 'vFadeIn':
    case 'vFadeOut':
      return video ? objs((o) => (o.video ? { ...o, video: { ...o.video, [name === 'vFadeIn' ? 'fadeIn' : 'fadeOut']: Math.max(0, Number(arg) || 0) } } : o)) : true;
    case 'vCaptions':
      return video ? objs((o) => (o.video ? { ...o, video: { ...o.video, captions: !o.video.captions } } : o)) : true;
    /* sections */
    case 'secAdd': {
      const r = addSection(d, d.slides.indexOf(s));
      done(r.deck);
      api.open('secName', r.id);
      return true;
    }
    case 'secRemove':
      return done(removeSection(d, arg!));
    case 'secUp':
      return done(moveSection(d, arg!, -1));
    case 'secDown':
      return done(moveSection(d, arg!, 1));
    case 'secClose':
      return done({ ...d, sections: d.sections?.map((x) => (x.id === arg ? { ...x, closed: !x.closed } : x)) });
    case 'secAll':
      return done({ ...d, sections: d.sections?.map((x) => ({ ...x, closed: arg === 'close' })) });
    /* links, zoom */
    case 'action': {
      const k = arg as 'next' | 'prev' | 'first';
      const label = { next: ['▶', 'Action Button: Go Forward'], prev: ['◀', 'Action Button: Go Back'], first: ['⌂', 'Action Button: Go Home'] }[k];
      return add([{ id: newId(), kind: 'shape', shape: 'round', x: 90, y: 88, w: 6, h: 8, paras: [tp(label[0])], name: label[1], link: { k } }]);
    }
    case 'zoomRet':
      return objs((o) => (o.zoom ? { ...o, zoom: { ...o.zoom, ret: !o.zoom.ret } } : o));
    /* movement */
    case 'morphOpt':
      return s.transition?.effect === 'Morph' ? slide((x) => ({ ...x, transition: { ...x.transition!, opt: arg as 'objects' } })) : say('Pick Morph first.');
    case 'animDur':
    case 'animDelay':
      return anim.length ? objs((o) => (o.anim ? { ...o, anim: { ...o.anim, [name === 'animDur' ? 'dur' : 'delay']: Math.max(0, Math.min(30, Number(arg) || 0)) } } : o)) : true;
    case 'trigger':
      if (!anim.length) return say('Give the object an animation first.');
      return objs((o) => (o.anim ? { ...o, anim: { ...o.anim, trigger: arg || undefined } } : o));
    case 'byCat':
      return objs((o) => (o.anim && o.chart ? { ...o, anim: { ...o.anim, byCat: arg === 'on' } } : o));
    case 'animUp':
      return slide((x) => moveAnim(x, arg!, -1));
    case 'animDown':
      return slide((x) => moveAnim(x, arg!, 1));
    case 'animGone':
      return done(updSlide(d, s.id, (x) => updObj(x, arg!, (o) => ({ ...o, anim: undefined }))));
    /* the show */
    case 'setup': {
      const x = { ...SETUP, ...d.setup };
      return done({ ...d, setup: { ...x, [arg!]: !x[arg as 'timings'] } }, `${arg}|${!x[arg as 'timings']}`);
    }
    case 'monitor':
      return done({ ...d, setup: { ...SETUP, ...d.setup, monitor: arg! } });
    case 'subLang':
      return done({ ...d, setup: { ...SETUP, ...d.setup, subtitles: arg || undefined } });
    case 'clearRec':
      if (arg === 'all' ? !d.slides.some((x) => x.rec) : !s.rec) return say(arg === 'all' ? 'No slide has a recording.' : 'This slide has no recording.');
      return done({ ...d, slides: d.slides.map((x) => (arg === 'all' || x.id === s.id ? { ...x, rec: undefined, timing: undefined } : x)) });
    case 'clearTimings':
      return done({ ...d, slides: d.slides.map((x) => ({ ...x, timing: undefined })) });
    /* file */
    case 'label':
      return done({ ...d, label: arg || undefined });
    case 'off':
      return done(updSlide(d, s.id, (x) => updObj(x, arg!, (o) => ({ ...o, off: !o.off || undefined }))));
    case 'offAll':
      return slide((x) => ({ ...x, objs: x.objs.map((o) => ({ ...o, off: arg === 'hide' || undefined })) }));
    default:
      return false;
  }
}

/** Animation Painter: the other object moves the same way. */
export const paintAnim = (a: Anim | undefined, o: Obj): Obj => ({ ...o, anim: a ? { ...a, byPara: a.byPara && !!o.paras, trigger: undefined, seq: undefined } : undefined });

/** A new chart, in the placeholder it was started from when there is one. */
export function insertChart(d: Deck, slideId: string, type: ChartData['type'], into?: string): { deck: Deck; id: string } {
  const id = into ?? newId();
  const chart = newChart(type);
  const deck = updSlide(d, slideId, (s) => (into ? updObj(s, into, (o) => ({ ...o, kind: 'chart', chart, alt: '' })) : { ...s, objs: [...s.objs, { id, kind: 'chart', x: 8, y: 24, w: 84, h: 68, chart, alt: '' }] }));
  return { deck, id };
}

export const withMaster = (d: Deck): Deck => (d.master ? d : { ...d, master: defaultMaster() });
export const label = (s: Slide, o: Obj) => `${objName(s, o)}${objText(o).trim() ? `: ${objText(o).trim().slice(0, 24)}` : ''}`;
