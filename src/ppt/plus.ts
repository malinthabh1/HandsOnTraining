/**
 * What the PowerPoint desktop app adds, on the model: the Slide Master and its layouts, theme
 * colours and fonts, merged shapes, charts, sections, Zoom, custom shows and the final checks.
 * No DOM here: the editor, the show and the course tests all use these functions.
 */
import {
  bodies,
  cloneSlide,
  isPlaceholder,
  LAYOUTS,
  layoutSlots,
  makeSlide,
  newId,
  objText,
  slideTitle,
  slideTexts,
  themeOf,
  tp,
  variantOf,
  withLayout,
  type Anim,
  type ChartData,
  type Deck,
  type LayoutName,
  type MergePart,
  type Obj,
  type PhType,
  type ShapeKind,
  type Slide,
  type Slot,
} from './model';

/* ------------------------------------------------------------ Slide Master */

/** The layout name of the master sheet itself. */
export const MASTER = '#master';

const PROMPTS: Record<string, string> = { title: 'Click to edit Master title style', subtitle: 'Click to edit Master subtitle style', body: 'Click to edit Master text styles' };
export const PH_LABEL: Record<PhType, string> = { content: 'Content', text: 'Text', picture: 'Picture', chart: 'Chart', table: 'Table' };

/** A sheet: a layout drawn as a slide, with sample text in its placeholders. */
function sheet(layout: LayoutName, slots: Slot[]): Slide {
  return {
    id: newId('m'),
    layout,
    notes: '',
    objs: slots.map((s) => ({ id: newId(), ...s, ...(s.kind === 'ph' ? {} : { paras: [tp(PROMPTS[s.kind])] }) }) as Obj),
  };
}

export const defaultMaster = (extra: Slide[] = []): Slide[] => [
  sheet(MASTER, layoutSlots('Title and Content')),
  ...LAYOUTS.map((l) => sheet(l, layoutSlots(l))),
  ...extra,
];
export const layoutSheet = (name: string, slots: Slot[]) => sheet(name, slots);

const slot = (o: Obj): Slot => ({ kind: o.kind, x: o.x, y: o.y, w: o.w, h: o.h, ...(o.ph ? { ph: o.ph } : {}) });
export const sheetOf = (d: Deck, layout: LayoutName) => d.master?.find((s) => s.layout === layout);

/** The placeholders a layout puts on a slide in this deck. */
export function slotsOf(d: Deck, layout: LayoutName): Slot[] {
  const s = sheetOf(d, layout);
  return s ? s.objs.filter(isPlaceholder).map(slot) : layoutSlots(layout);
}
export const layoutNames = (d: Deck): LayoutName[] => (d.master ? d.master.slice(1).map((s) => s.layout) : LAYOUTS);
export const layoutUsed = (d: Deck, layout: LayoutName) => d.slides.some((s) => s.layout === layout);

/** Pictures, lines and boxes the master and the layout draw behind the slide. */
export function decor(d: Deck, s: Slide): Obj[] {
  if (!d.master) return [];
  const loose = (x?: Slide) => (x ? x.objs.filter((o) => !isPlaceholder(o)) : []);
  if (d.inMaster) return s.layout === MASTER ? [] : loose(d.slides[0]);
  return [...loose(d.master[0]), ...loose(sheetOf(d, s.layout))];
}

/** The deck as the editor sees it in Slide Master view: the sheets take the place of the slides. */
export const intoMaster = (d: Deck): Deck => ({ ...d, slides: d.master ?? defaultMaster(), inMaster: true });

const same = (a: Slot, b: Slot) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 0.05;

const FORMATS = ['b', 'i', 'u', 'color', 'font', 'size'] as const;

/** A placeholder takes over what changed in the one it follows: its place, and the look of its text. */
function follow(o: Obj, from: Obj, to: Obj): Obj {
  // One that someone moved by hand stays where it is, until Reset.
  const at = same(from, o) ? { ...o, x: to.x, y: to.y, w: to.w, h: to.h } : o;
  const a = from.paras?.[0];
  const b = to.paras?.[0];
  if (!at.paras || !a || !b) return at;
  const ra = a.runs[0] ?? { t: '' };
  const rb = b.runs[0] ?? { t: '' };
  const keys = FORMATS.filter((k) => (ra[k] || undefined) !== (rb[k] || undefined));
  if (!keys.length && a.align === b.align) return at;
  return {
    ...at,
    paras: at.paras.map((p) => ({
      ...p,
      ...(a.align !== b.align && p.align === a.align ? { align: b.align } : {}),
      // Text with a format of its own keeps it.
      runs: p.runs.map((r) => ({ ...r, ...Object.fromEntries(keys.filter((k) => (r[k] || undefined) === (ra[k] || undefined)).map((k) => [k, rb[k]])) })),
    })),
  };
}

/** Layouts follow the master (the first sheet) the way slides follow their layout. */
function followMaster(next: Slide[], was?: Slide[]): Slide[] {
  const a = was?.[0];
  const b = next[0];
  if (!a || !b || a === b || a.id !== b.id) return next;
  return next.map((s, i) => {
    if (!i) return s;
    const taken = new Set<string>();
    return {
      ...s,
      objs: s.objs.map((o) => {
        const from = isPlaceholder(o) && o.kind !== 'ph' && !o.ph ? a.objs.find((p) => p.kind === o.kind && !taken.has(p.id)) : undefined;
        const to = from && b.objs.find((p) => p.id === from.id);
        if (!from || !to || from === to) return o;
        taken.add(from.id);
        return follow(o, from, to);
      }),
    };
  });
}

/** Back to the real deck: slides follow the layouts that changed. */
export function outOfMaster(v: Deck, real: Deck): Deck {
  const next = followMaster(v.slides, real.master);
  // Header & Footer › Apply to All in master view reaches the slides too.
  const slides = real.slides.map((s0) => {
    const s = v.footer !== real.footer ? { ...s0, footer: v.footer } : s0;
    const was = real.master?.find((x) => x.layout === s.layout);
    const now = was && next.find((x) => x.id === was.id);
    if (!was || !now || was === now) return s;
    const taken = new Set<string>();
    const objs = s.objs.map((o) => {
      if (!isPlaceholder(o) && !o.ph) return o;
      const from = was.objs.find((p) => isPlaceholder(p) && !taken.has(p.id) && (o.ph && !isPlaceholder(p) ? false : o.ph ? p.ph === o.ph : p.kind === o.kind));
      if (!from) return o;
      taken.add(from.id);
      const to = now.objs.find((p) => p.id === from.id);
      return to && to !== from ? follow(o, from, to) : o;
    });
    return { ...s, layout: now.layout, objs };
  });
  const { inMaster: _m, ...rest } = v;
  return { ...rest, slides, master: next };
}

/** Slide Master › Insert Layout: a new layout with a title. */
export function insertLayout(v: Deck, at: number): { deck: Deck; id: string } {
  let n = 1;
  let name = 'Custom Layout';
  while (v.slides.some((s) => s.layout === name)) name = `${n++}_Custom Layout`;
  const s = sheet(name, layoutSlots('Title Only'));
  const i = Math.max(1, at + 1);
  return { deck: { ...v, slides: [...v.slides.slice(0, i), s, ...v.slides.slice(i)] }, id: s.id };
}

/** Where the next inserted placeholder goes: rows of four small ones, or a big one under the title. */
export function phSlot(s: Slide, ph: PhType): Slot {
  const kind = ph === 'content' || ph === 'text' ? 'body' : 'ph';
  const taken = s.objs.filter((o) => o.kind !== 'title');
  const spots =
    ph === 'text'
      ? [26, 58].flatMap((y) => [0, 1, 2, 3].map((i) => ({ x: 6 + i * 22.4, y, w: 20.8, h: 28 })))
      : [[6, 60], [34, 60], [51, 43], [6, 43]].map(([x, w]) => ({ x, y: 24, w, h: 60 }));
  const free = spots.find((p) => !taken.some((o) => p.x < o.x + o.w && o.x < p.x + p.w && p.y < o.y + o.h && o.y < p.y + p.h));
  return { kind, ph, ...(free ?? { ...spots[0], x: spots[0].x + 3, y: spots[0].y + 4 }) };
}

/** Reset: placeholders go back to where the layout has them. */
export const resetSlide = (d: Deck, s: Slide): Slide => ({ ...withLayout(s, s.layout, slotsOf(d, s.layout)), design: undefined });
export const isReset = (d: Deck, s: Slide) => {
  const slots = slotsOf(d, s.layout);
  const taken = new Set<Slot>();
  return s.objs
    .filter((o) => isPlaceholder(o) || o.ph)
    .every((o) => {
      const m = slots.find((x) => !taken.has(x) && (x.ph && x.kind === 'ph' ? x.ph === o.ph : x.kind === o.kind));
      if (!m) return !objText(o).trim() && !o.ph;
      taken.add(m);
      return same(m, slot(o));
    });
};

/* ----------------------------------------------------- theme colours and fonts */

export const COLOR_SETS: { name: string; title: string; accents: string[] }[] = [
  { name: 'Office', title: '#0E2841', accents: ['#156082', '#E97132', '#196B24', '#0F9ED5', '#A02B93', '#4EA72E'] },
  { name: 'Blue Warm', title: '#242852', accents: ['#4A66AC', '#629DD1', '#297FD5', '#7F8FA9', '#5AA2AE', '#9D90A0'] },
  { name: 'Orange Red', title: '#505046', accents: ['#E84C22', '#FFBD47', '#B64926', '#FF8427', '#CC9900', '#B22600'] },
];
export const FONT_SETS: { name: string; head: string; body: string }[] = [
  { name: 'Office', head: 'Aptos Display', body: 'Aptos' },
  { name: 'Georgia – Calibri', head: 'Georgia', body: 'Calibri' },
  { name: 'Century Gothic', head: 'Century Gothic', body: 'Century Gothic' },
];
/** The colours a palette offers: dark text, then the six accents. */
export const palette = (d: Deck): string[] =>
  d.colors ? [d.colors.title, ...d.colors.accents] : [variantOf(d).title, variantOf(d).accent, ...COLOR_SETS[0].accents.slice(1)];

/** The company template the course uses (Browse for Themes, and decks from module 2 on). */
export const BRAND = {
  colors: { name: 'Plant', title: '#1F3864', accents: ['#1F4E79', '#ED7D31', '#7F7F7F', '#2E75B6', '#548235', '#BF9000'] },
  fonts: { name: 'Plant', head: 'Georgia', body: 'Calibri' },
};

const runsOf = (d: Deck) => d.slides.flatMap((s) => s.objs.flatMap((o) => (o.paras ?? []).flatMap((p) => p.runs)));
const first = (f: string) => f.split(',')[0].trim();
/** Fonts in the deck, for Replace Fonts: the theme's two, then the strays. */
export function fontsUsed(d: Deck): string[] {
  const t = themeOf(d);
  return [...new Set([first(t.head), first(t.font), ...runsOf(d).flatMap((r) => (r.font ? [r.font] : []))])];
}
export const strayFonts = (d: Deck) => {
  const t = themeOf(d);
  return fontsUsed(d).filter((f) => f !== first(t.head) && f !== first(t.font));
};
export function replaceFont(d: Deck, from: string, to: string): Deck {
  // Replacing a theme font changes the theme, so text that follows it changes too.
  const t = themeOf(d);
  const [head, body] = [first(t.head), first(t.font)];
  const fonts = from === head || from === body ? { name: 'Custom', head: from === head ? to : head, body: from === body ? to : body } : d.fonts;
  const plain = to === (fonts ? first(fonts.body) : body);
  return {
    ...d,
    ...(fonts ? { fonts } : {}),
    slides: d.slides.map((s) => ({
      ...s,
      objs: s.objs.map((o) =>
        o.paras?.some((p) => p.runs.some((r) => r.font === from))
          ? {
              ...o,
              paras: o.paras.map((p) => ({
                ...p,
                runs: p.runs.map((r) => {
                  if (r.font !== from) return r;
                  const { font: _f, ...rest } = r;
                  return plain ? rest : { ...rest, font: to };
                }),
              })),
            }
          : o,
      ),
    })),
  };
}

/* ------------------------------------------------------------- objects */

const KIND: Record<string, string> = { title: 'Title', subtitle: 'Subtitle', body: 'Content Placeholder', text: 'TextBox', shape: 'Shape', pic: 'Picture', icon: 'Graphic', table: 'Table', smart: 'Diagram', ph: 'Placeholder', chart: 'Chart', video: 'Video', zoom: 'Zoom', cameo: 'Camera' };
const SHAPE: Record<ShapeKind, string> = { rect: 'Rectangle', round: 'Rectangle: Rounded Corners', oval: 'Oval', arrow: 'Arrow: Right' };
/** What the Selection Pane calls an object. */
export function objName(s: Slide, o: Obj): string {
  if (o.name) return o.name;
  const base = o.merge ? 'Freeform: Shape' : o.kind === 'shape' ? SHAPE[o.shape ?? 'rect'] : KIND[o.kind];
  return `${base} ${o.num ?? s.objs.indexOf(o) + 1}`;
}

/** Default names stay with their objects when others are added, deleted or reordered. */
export function keepNames(prev: Deck, next: Deck): Deck {
  if (!next.desktop || prev.slides === next.slides) return next;
  const old = new Map(prev.slides.map((s) => [s.id, s]));
  return {
    ...next,
    slides: next.slides.map((s) => {
      const was = old.get(s.id);
      if (!was || was === s || was.objs === s.objs) return s;
      if (was.objs.length === s.objs.length && was.objs.every((o, i) => o.id === s.objs[i].id)) return s;
      const num = new Map(was.objs.map((o, i) => [o.id, o.num ?? i + 1]));
      let top = Math.max(0, ...num.values());
      return { ...s, objs: s.objs.map((o) => ({ ...o, num: num.get(o.id) ?? ++top })) };
    }),
  };
}

/** The slide is 33.87 cm wide (25.4 cm in 4:3) and 19.05 cm high. */
export const slideCm = (d: Deck) => ({ w: d.size === '4:3' ? 25.4 : 33.867, h: 19.05 });

export type MergeOp = 'union' | 'combine' | 'fragment' | 'intersect' | 'subtract';

/** Merge Shapes. The first shape picked keeps its look; with Subtract it is the one that stays. */
export function mergeShapes(objs: Obj[], op: MergeOp): Obj[] | null {
  if (objs.length < 2 || objs.some((o) => o.kind !== 'shape' || o.merge)) return null;
  const [a] = objs;
  const box = (os: Obj[]) => {
    const x = Math.min(...os.map((o) => o.x));
    const y = Math.min(...os.map((o) => o.y));
    return { x, y, w: Math.max(...os.map((o) => o.x + o.w)) - x, h: Math.max(...os.map((o) => o.y + o.h)) - y };
  };
  const over = {
    x: Math.max(...objs.map((o) => o.x)),
    y: Math.max(...objs.map((o) => o.y)),
    w: Math.min(...objs.map((o) => o.x + o.w)) - Math.max(...objs.map((o) => o.x)),
    h: Math.min(...objs.map((o) => o.y + o.h)) - Math.max(...objs.map((o) => o.y)),
  };
  const make = (k: 'union' | 'combine' | 'intersect' | 'subtract', os: Obj[], b: { x: number; y: number; w: number; h: number }): Obj => ({
    id: newId(),
    kind: 'shape',
    ...b,
    ...(a.fill ? { fill: a.fill } : {}),
    ...(a.name ? { name: a.name } : {}),
    paras: op === 'fragment' ? [] : (a.paras ?? []),
    merge: { op: k, parts: os.map((o): MergePart => ({ shape: o.shape ?? 'rect', x: ((o.x - b.x) / b.w) * 100, y: ((o.y - b.y) / b.h) * 100, w: (o.w / b.w) * 100, h: (o.h / b.h) * 100 })) },
  });
  if ((op === 'intersect' || op === 'fragment') && (over.w <= 0 || over.h <= 0)) return null;
  if (op === 'fragment') {
    if (objs.length > 2) return null;
    return [make('subtract', objs, box([objs[0]])), make('subtract', [objs[1], objs[0]], box([objs[1]])), make('intersect', objs, over)];
  }
  if (op === 'intersect') return [make(op, objs, over)];
  return [make(op, objs, op === 'subtract' ? box([a]) : box(objs))];
}

/** The outline of a basic shape in a 100 × 100 box. */
export function shapePath(p: MergePart): string {
  const { x, y, w, h } = p;
  const X = (v: number) => (x + (v / 100) * w).toFixed(2);
  const Y = (v: number) => (y + (v / 100) * h).toFixed(2);
  if (p.shape === 'oval') return `M${X(0)} ${Y(50)}A${(w / 2).toFixed(2)} ${(h / 2).toFixed(2)} 0 1 1 ${X(100)} ${Y(50)}A${(w / 2).toFixed(2)} ${(h / 2).toFixed(2)} 0 1 1 ${X(0)} ${Y(50)}Z`;
  if (p.shape === 'arrow') return `M${X(0)} ${Y(28)}L${X(64)} ${Y(28)}L${X(64)} ${Y(0)}L${X(100)} ${Y(50)}L${X(64)} ${Y(100)}L${X(64)} ${Y(72)}L${X(0)} ${Y(72)}Z`;
  if (p.shape === 'round') {
    const r = Math.min(w, h) * 0.14;
    const a = `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1`;
    return `M${x + r} ${y}L${x + w - r} ${y}${a} ${x + w} ${y + r}L${x + w} ${y + h - r}${a} ${x + w - r} ${y + h}L${x + r} ${y + h}${a} ${x} ${y + h - r}L${x} ${y + r}${a} ${x + r} ${y}Z`;
  }
  return `M${X(0)} ${Y(0)}L${X(100)} ${Y(0)}L${X(100)} ${Y(100)}L${X(0)} ${Y(100)}Z`;
}

/** Crop › Aspect Ratio: the picture keeps its width and centre. */
export function cropRatio(d: Deck, o: Obj, ratio: string): Obj {
  const [a, b] = ratio.split(':').map(Number);
  const cm = slideCm(d);
  const h = ((((o.w / 100) * cm.w * b) / a) / cm.h) * 100;
  return { ...o, y: o.y + (o.h - h) / 2, h, crop: { ...o.crop, ratio } };
}

/* --------------------------------------------------------------- charts */

export const newChart = (type: ChartData['type']): ChartData => ({
  type,
  cats: ['Category 1', 'Category 2', 'Category 3', 'Category 4'],
  series: [
    { name: 'Series 1', vals: [4.3, 2.5, 3.5, 4.5] },
    { name: 'Series 2', vals: [2.4, 4.4, 1.8, 2.8] },
    { name: 'Series 3', vals: [2, 2, 3, 5] },
  ],
  title: true,
  labels: false,
  gridlines: true,
  axis: true,
  legend: true,
});

/** Read a data sheet (names in the first column and row) into the chart. */
export function chartFromRows(c: ChartData, rows: string[][]): ChartData {
  const used = rows.filter((r) => r.some((x) => x.trim()));
  const cols = Math.max(0, ...used.map((r) => r.reduce((m, x, i) => (x.trim() ? i : m), 0)));
  const num = (s: string) => Number((s ?? '').replace(/[,%\s]/g, '')) || 0;
  return {
    ...c,
    cats: used.slice(1).map((r) => r[0]?.trim() ?? ''),
    series: Array.from({ length: cols }, (_, i) => ({
      ...(c.series[i]?.fill ? { fill: c.series[i].fill } : {}),
      name: used[0]?.[i + 1]?.trim() || `Series ${i + 1}`,
      vals: used.slice(1).map((r) => num(r[i + 1])),
    })),
  };
}
export const chartRows = (c: ChartData): string[][] => [['', ...c.series.map((s) => s.name)], ...c.cats.map((n, i) => [n, ...c.series.map((s) => String(s.vals[i] ?? ''))])];
export const pointFill = (d: Deck, c: ChartData, s: number, i: number) => c.points?.[`${s},${i}`] ?? c.series[s].fill ?? palette(d)[1 + (s % 6)];

/** Colour a whole series, or one bar when `pt` says which. */
export function fillChart(c: ChartData, fill: string | undefined, pt?: string): ChartData {
  if (pt) {
    const points = { ...c.points };
    if (fill) points[pt] = fill;
    else delete points[pt];
    return { ...c, points };
  }
  return { ...c, points: {}, series: c.series.map((s) => (fill ? { ...s, fill } : { name: s.name, vals: s.vals })) };
}

/** Grey enough to be background: no strong colour of its own. */
export function isGrey(hex?: string): boolean {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return Math.max(...v) - Math.min(...v) <= 12 && Math.max(...v) > 60;
}

/* ------------------------------------------------------------- sections */

export interface SecRow {
  id: string;
  name: string;
  closed: boolean;
  slides: Slide[];
}
/** The sections in slide order. Slides without one come first, as PowerPoint's Default Section. */
export function secRows(d: Deck): SecRow[] {
  if (!d.sections?.length) return [];
  const rows = d.sections.map((s) => ({ id: s.id, name: s.name, closed: !!s.closed, slides: d.slides.filter((x) => x.sec === s.id) }));
  const loose = d.slides.filter((x) => !d.sections!.some((s) => s.id === x.sec));
  return loose.length ? [{ id: '', name: 'Default Section', closed: false, slides: loose }, ...rows] : rows;
}

/** Add Section before slide i: it takes the slides up to the next section. */
export function addSection(d: Deck, i: number, name = 'Untitled Section'): { deck: Deck; id: string } {
  const id = newId('sec');
  const cur = d.slides[i]?.sec;
  let secs = [...(d.sections ?? [])];
  let slides = d.slides;
  if (!secs.length && i > 0) {
    const def = { id: newId('sec'), name: 'Default Section' };
    secs = [def];
    slides = slides.map((s, j) => (j < i ? { ...s, sec: def.id } : s));
  }
  const at = cur ? secs.findIndex((s) => s.id === cur) + 1 : secs.length;
  secs.splice(at, 0, { id, name });
  let end = i;
  while (end < slides.length && slides[end].sec === cur) end++;
  slides = slides.map((s, j) => (j >= i && j < end ? { ...s, sec: id } : s));
  return { deck: { ...d, sections: secs.filter((s) => slides.some((x) => x.sec === s.id)), slides }, id };
}
export const renameSection = (d: Deck, id: string, name: string): Deck => ({ ...d, sections: d.sections?.map((s) => (s.id === id ? { ...s, name } : s)) });
export function removeSection(d: Deck, id: string): Deck {
  const secs = d.sections ?? [];
  const i = secs.findIndex((s) => s.id === id);
  // Its slides join the section above (or below, for the first one).
  const to = (secs[i - 1] ?? secs[i + 1])?.id;
  return { ...d, sections: secs.filter((s) => s.id !== id), slides: d.slides.map((s) => (s.sec === id ? { ...s, sec: to } : s)) };
}
export function moveSection(d: Deck, id: string, dir: 1 | -1): Deck {
  const secs = [...(d.sections ?? [])];
  const i = secs.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= secs.length) return d;
  [secs[i], secs[j]] = [secs[j], secs[i]];
  const next = { ...d, sections: secs };
  return { ...next, slides: secRows(next).flatMap((r) => r.slides) };
}
/** After slides moved or were added: a slide belongs to the section it now sits in. */
export function settleSections(d: Deck): Deck {
  if (!d.sections?.length) return d;
  const slides = d.slides.map((s) => s);
  const order = (id?: string) => d.sections!.findIndex((s) => s.id === id);
  for (let i = 0; i < slides.length; i++) {
    const prev = slides[i - 1]?.sec;
    const next = slides.slice(i + 1).find((s) => s.sec !== slides[i].sec)?.sec;
    const me = slides[i].sec;
    const bad = order(me) < 0 || (i > 0 && order(me) < order(prev)) || (next !== undefined && order(me) > order(next) && slides[i + 1]?.sec !== me);
    if (bad) slides[i] = { ...slides[i], sec: prev ?? next };
  }
  return { ...d, slides, sections: d.sections.filter((s) => slides.some((x) => x.sec === s.id)) };
}

/* ----------------------------------------------------- Zoom, links and shows */

const zoomTiles = (n: number) => {
  const cols = n <= 4 ? Math.min(n, 2) : 3;
  const rows = Math.ceil(n / cols);
  const w = Math.min(36, 84 / cols - 3);
  const h = Math.min(w, 66 / rows - 4);
  const left = (100 - cols * w - (cols - 1) * 4) / 2;
  return (i: number) => ({ x: left + (i % cols) * (w + 4), y: 24 + Math.floor(i / cols) * (h + 5), w: h, h, fix: w - h });
};

/** Summary Zoom: a new slide with a tile for each picked first slide. Slides without sections get one each. */
export function summaryZoom(d: Deck, picks: string[]): { deck: Deck; id: string } | null {
  const idx = picks.map((p) => d.slides.findIndex((s) => s.id === p)).filter((i) => i >= 0).sort((a, b) => a - b);
  if (idx.length < 2) return null;
  let deck = d;
  const ids: string[] = [];
  for (const i of idx) {
    const s = deck.slides[i];
    const row = secRows(deck).find((r) => r.id && r.slides[0]?.id === s.id);
    if (row) ids.push(row.id);
    else {
      const r = addSection(deck, i, slideTitle(s) || `Section ${ids.length + 1}`);
      deck = r.deck;
      ids.push(r.id);
    }
  }
  const at = zoomTiles(ids.length);
  const s = makeSlide('Title Only', {}, {}, slotsOf(deck, 'Title Only'));
  s.objs = [
    ...ids.map((to, i): Obj => {
      const { fix: _f, ...b } = at(i);
      return { id: newId(), kind: 'zoom', ...b, zoom: { k: 'section', to, ret: true } };
    }),
    ...s.objs,
  ];
  // The menu goes in front of the first section it lists.
  const pos = idx[0];
  s.sec = pos > 0 ? deck.slides[pos - 1].sec : undefined;
  let slides = [...deck.slides.slice(0, pos), s, ...deck.slides.slice(pos)];
  let sections = deck.sections ?? [];
  if (!s.sec) {
    const sec = { id: newId('sec'), name: 'Summary Section' };
    sections = [sec, ...sections];
    slides = slides.map((x) => (x === s || !x.sec ? { ...x, sec: sec.id } : x));
  }
  return { deck: { ...deck, sections, slides }, id: s.id };
}

/** Section Zoom or Slide Zoom: tiles on the slide you're on. */
export function zoomObjs(k: 'section' | 'slide', targets: string[]): Obj[] {
  return targets.map((to, i) => ({ id: newId(), kind: 'zoom', x: 60 - i * 4, y: 60 - i * 4, w: 26, h: 26, zoom: { k, to, ret: k === 'section' } }));
}

/** The slides a zoom tile plays, and the one it shows. */
export function zoomSlides(d: Deck, z: NonNullable<Obj['zoom']>): Slide[] {
  return z.k === 'slide' ? d.slides.filter((s) => s.id === z.to) : (secRows(d).find((r) => r.id === z.to)?.slides ?? []).filter((s) => !s.hidden);
}

/** What a link is called in the dialogs. */
export function linkLabel(d: Deck, l: NonNullable<Obj['link']>): string {
  if (l.k === 'slide') {
    const i = d.slides.findIndex((s) => s.id === l.to);
    return i < 0 ? 'Missing slide' : `Slide ${i + 1}: ${slideTitle(d.slides[i]) || 'Untitled'}`;
  }
  if (l.k === 'show') return `Custom show: ${d.shows?.find((s) => s.id === l.to)?.name ?? '?'}`;
  return { next: 'Next Slide', prev: 'Previous Slide', first: 'First Slide', url: l.to ?? '', file: l.to ?? '' }[l.k];
}
export const brokenLinks = (d: Deck) => d.slides.flatMap((s) => s.objs.filter((o) => (o.link?.k === 'slide' && !d.slides.some((x) => x.id === o.link!.to)) || (o.zoom && !zoomSlides(d, o.zoom).length)));

/** Morph: the object on the slide before that turns into this one. */
export function morphFrom(prev: Slide, o: Obj, used: Set<string>): Obj | undefined {
  const free = prev.objs.filter((p) => !used.has(p.id) && !p.off);
  const bang = o.name?.startsWith('!!') ? free.find((p) => p.name?.toLowerCase() === o.name!.toLowerCase()) : undefined;
  const text = objText(o).trim();
  const hit =
    bang ??
    free.find((p) => p.kind === o.kind && (p.id === o.mid || p.mid === o.id || (!!o.mid && p.mid === o.mid))) ??
    free.find((p) => p.kind === o.kind && !p.name?.startsWith('!!') && (o.pic ? p.pic === o.pic : !!text && objText(p).trim() === text));
  if (hit) used.add(hit.id);
  return hit;
}

/* ------------------------------------------------------------ animations */

export const EXIT: Anim['effect'][] = ['Fade Out'];
export const STAY: Anim['effect'][] = ['Pulse', 'Lines'];
/** Animated objects in the order of the Animation Pane. */
export function animOrder(s: Slide): Obj[] {
  return s.objs.map((o, i) => ({ o, i })).filter((x) => x.o.anim && !x.o.off).sort((a, b) => (a.o.anim!.seq ?? a.i) - (b.o.anim!.seq ?? b.i)).map((x) => x.o);
}
/** Move an animation up or down in the pane. */
export function moveAnim(s: Slide, id: string, dir: 1 | -1): Slide {
  const list = animOrder(s).map((o) => o.id);
  const i = list.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return s;
  [list[i], list[j]] = [list[j], list[i]];
  return { ...s, objs: s.objs.map((o) => (o.anim ? { ...o, anim: { ...o.anim, seq: list.indexOf(o.id) } } : o)) };
}

/* ------------------------------------------------------------- final checks */

export const inspectDeck = (d: Deck) => ({
  comments: d.comments.length,
  notes: d.slides.filter((s) => s.notes.trim()).length,
  props: !!(d.props?.author || d.props?.company),
  off: d.slides.reduce((n, s) => n + s.objs.filter((o) => o.off).length, 0),
});

/** A made-up but steady file size in MB: pictures and video weigh the most until they are compressed. */
export function fileSize(d: Deck): number {
  const c = { undefined: 1, 'HD': 0.6, 'Print': 0.45, 'Web': 0.25, 'E-mail': 0.1 }[String(d.compress)] ?? 1;
  const all = [...d.slides, ...(d.master ?? [])].flatMap((s) => s.objs);
  const mb = 0.4 + all.filter((o) => o.kind === 'pic').length * 4.6 * c + all.reduce((n, o) => n + (o.video ? (o.video.to - o.video.from) * 0.8 : 0), 0);
  return Math.round(mb * 10) / 10;
}

/** Slides whose title another slide also has. */
export const repeatedTitles = (d: Deck) => {
  const n = new Map<string, number>();
  d.slides.forEach((s) => n.set(slideTitle(s).toLowerCase(), (n.get(slideTitle(s).toLowerCase()) ?? 0) + 1));
  return d.slides.filter((s) => slideTitle(s) && n.get(slideTitle(s).toLowerCase())! > 1);
};
export const deckText = (s: Slide) => slideTexts(s).join(' ');

/* ----------------------------------------------------------- Reuse Slides */

export const LIBRARY = 'Quality Review – Nov 2026.pptx';
/** The other deck in the shared library, in its own dark theme. */
export function librarySlides(): Slide[] {
  return [
    makeSlide('Title Slide', { title: [tp('Quality Review')], subtitle: [tp('November 2026 · Quality team')] }),
    makeSlide('Title and Content', { title: [tp('Defect rate fell to 1.8%')], body: [tp('Down from 2.3% in October'), tp('Broken stitch is still the top defect'), tp('L03 had no rejects for 12 days')] }),
    makeSlide('Title and Content', { title: [tp('Inspection plan for December')], body: [tp('Check needles at every shift change'), tp('Two extra checks on L02')] }),
  ].map((s) => ({ ...s, look: { theme: 'ion', variant: 1 } }));
}
/** Insert a slide from another deck: in this deck's look, unless its own formatting is kept. */
export function reuse(d: Deck, s: Slide, after: number, keep: boolean): { deck: Deck; id: string } {
  const c = cloneSlide(s);
  const layout = layoutNames(d).includes(c.layout) ? c.layout : 'Title and Content';
  const n: Slide = keep ? { ...c, sec: d.slides[after]?.sec } : { ...withLayout({ ...c, look: undefined }, layout, slotsOf(d, layout)), sec: d.slides[after]?.sec };
  return { deck: { ...d, slides: [...d.slides.slice(0, after + 1), n, ...d.slides.slice(after + 1)] }, id: n.id };
}

export const bodyText = (s: Slide) => bodies(s).map(objText).join('\n');
