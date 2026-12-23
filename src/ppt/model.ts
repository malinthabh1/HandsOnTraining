/**
 * The practice presentation: a small model of a PowerPoint file. Slides hold placeholders (title,
 * subtitle, body), loose text boxes, shapes, pictures, icons, tables and SmartArt, each placed in
 * percent of the slide, with speaker notes, a transition and animations. The editor draws it and
 * writes every change back here; the course checks only look at this model and the event log.
 */
import { MISSPELLINGS, runsOf, tidyRuns, type CommentData, type Run } from '../word/model';

export type { Run };

/** The built-in layouts, or the name of a layout made in the Slide Master. */
export type LayoutName = 'Title Slide' | 'Title and Content' | 'Section Header' | 'Two Content' | 'Comparison' | 'Title Only' | 'Blank' | (string & {});
export const LAYOUTS: LayoutName[] = ['Title Slide', 'Title and Content', 'Section Header', 'Two Content', 'Comparison', 'Title Only', 'Blank'];

export type TAlign = 'left' | 'center' | 'right';

export interface TPara {
  runs: Run[];
  /** Outline level: 0 is a top bullet, 1 is one Tab in */
  lvl: number;
  align?: TAlign;
  /** Bullet on or off; left out, body text has bullets and other text has none */
  bullet?: boolean;
}

export type ObjKind = 'title' | 'subtitle' | 'body' | 'text' | 'shape' | 'pic' | 'icon' | 'table' | 'smart' | DeskKind;
/** Desktop app only: an empty picture, chart or table placeholder, and the objects the intermediate course adds */
export type DeskKind = 'ph' | 'chart' | 'video' | 'zoom' | 'cameo';
/** What an inserted placeholder is for (Slide Master › Insert Placeholder) */
export type PhType = 'content' | 'text' | 'picture' | 'chart' | 'table';
export type ShapeKind = 'rect' | 'round' | 'oval' | 'arrow';

export interface Anim {
  effect: 'Appear' | 'Fade' | 'Fly In' | 'Zoom' | 'Pulse' | 'Fade Out' | 'Lines';
  /** Reveal a text object one paragraph at a time */
  byPara: boolean;
  start: 'click' | 'with' | 'after';
  /** Seconds the effect lasts, and waits before it starts */
  dur?: number;
  delay?: number;
  /** Plays when this object is clicked, instead of in the click order */
  trigger?: string;
  /** Place in the Animation Pane; left out, the order of the objects */
  seq?: number;
  /** A chart that builds up one category at a time */
  byCat?: boolean;
}

export interface ChartData {
  type: 'bar' | 'col' | 'line';
  cats: string[];
  series: { name: string; vals: number[]; fill?: string }[];
  /** Colours of single bars: "series,category" → colour */
  points?: Record<string, string>;
  title: boolean;
  labels: boolean;
  gridlines: boolean;
  axis: boolean;
  legend: boolean;
}

export interface VideoData {
  src: string;
  /** Seconds */
  len: number;
  from: number;
  to: number;
  auto: boolean;
  fadeIn: number;
  fadeOut: number;
  captions?: boolean;
}

/** Ctrl + K, action buttons and Zoom: where a click goes in the show. */
export interface ObjLink {
  k: 'slide' | 'url' | 'file' | 'next' | 'prev' | 'first' | 'show';
  /** Slide id, address, file name or custom show id */
  to?: string;
}

export interface MergePart {
  shape: ShapeKind;
  /** In % of the merged shape */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TCell {
  t: string;
  align?: TAlign;
}

export interface TableData {
  rows: TCell[][];
  style: 'medium' | 'light' | 'dark' | 'plain';
  header: boolean;
  banded: boolean;
}

export interface SmartData {
  layout: 'process' | 'cycle' | 'list';
  items: string[];
}

export interface Obj {
  id: string;
  kind: ObjKind;
  /** Position and size in % of the slide */
  x: number;
  y: number;
  w: number;
  h: number;
  paras?: TPara[];
  shape?: ShapeKind;
  /** Shape fill, or the colour of an icon */
  fill?: string;
  /** Picture or icon id */
  pic?: string;
  alt?: string;
  decorative?: boolean;
  table?: TableData;
  smart?: SmartData;
  anim?: Anim;
  /** Objects grouped with Ctrl + G share a group id */
  group?: string;
  /* ---- desktop app (the intermediate course) ---- */
  /** Number in its default name (“Title 3”), kept when the order changes */
  num?: number;
  /** Name in the Selection Pane */
  name?: string;
  /** Hidden with the eye in the Selection Pane */
  off?: boolean;
  /** Degrees */
  rot?: number;
  ph?: PhType;
  /** The object this one was copied from: Morph pairs them */
  mid?: string;
  chart?: ChartData;
  video?: VideoData;
  merge?: { op: 'union' | 'combine' | 'intersect' | 'subtract'; parts: MergePart[] };
  crop?: { shape?: ShapeKind; ratio?: string };
  noBg?: boolean;
  link?: ObjLink;
  zoom?: { k: 'section' | 'slide'; to: string; ret: boolean };
}

export interface Transition {
  effect: 'None' | 'Fade' | 'Push' | 'Wipe' | 'Morph';
  /** Seconds */
  dur: number;
  /** Morph › Effect Options */
  opt?: 'objects' | 'words' | 'chars';
}

export interface Footer {
  date?: boolean;
  num?: boolean;
  text?: string;
  /** Don't show on title slide */
  notTitle?: boolean;
}

export interface Slide {
  id: string;
  layout: LayoutName;
  objs: Obj[];
  notes: string;
  hidden?: boolean;
  transition?: Transition;
  /** A Designer suggestion picked for this slide */
  design?: string;
  /** The section the slide is in */
  sec?: string;
  footer?: Footer;
  /** Seconds before the show moves on by itself (Rehearse Timings) */
  timing?: number;
  rec?: { secs: number; cam: boolean; at: number };
  /** Reused with its own look kept */
  look?: { theme: string; variant: number };
}

export interface PComment extends CommentData {
  /** The slide the comment is on */
  slide: string;
}

export interface Deck {
  name: string;
  /** True once the file is saved to OneDrive */
  cloud: boolean;
  autosave: boolean;
  size: '16:9' | '4:3';
  theme: string;
  variant: number;
  slides: Slide[];
  comments: PComment[];
  /* ---- desktop app (the intermediate course) ---- */
  desktop?: boolean;
  /** The Slide Master first, then its layouts. A sheet is a slide whose placeholders are the layout. */
  master?: Slide[];
  /** Set on the copy of the deck the editor works on in Slide Master view */
  inMaster?: boolean;
  colors?: { name: string; title: string; accents: string[] };
  fonts?: { name: string; head: string; body: string };
  footer?: Footer;
  sections?: { id: string; name: string; closed?: boolean }[];
  guides?: { on: boolean; v: number[]; h: number[] };
  shows?: { id: string; name: string; slides: string[] }[];
  setup?: ShowSetup;
  compress?: string;
  label?: string;
  props?: { author: string; company: string };
  type?: 'pptx' | 'potx';
}

export interface ShowSetup {
  loop: boolean;
  kiosk: boolean;
  timings: boolean;
  presenter: boolean;
  monitor: string;
  subtitles?: string;
}

/* ------------------------------------------------------------------ themes */

export interface Variant {
  bg: string;
  title: string;
  text: string;
  accent: string;
  /** A band or panel colour some themes draw */
  band: string;
}

export interface Theme {
  id: string;
  name: string;
  font: string;
  head: string;
  /** How the theme decorates the slide */
  deco: 'none' | 'bar' | 'side' | 'corner';
  variants: Variant[];
}

export const THEMES: Theme[] = [
  {
    id: 'office',
    name: 'Office Theme',
    font: 'Aptos, Calibri, sans-serif',
    head: 'Aptos Display, Aptos, Calibri, sans-serif',
    deco: 'none',
    variants: [
      { bg: '#ffffff', title: '#1f1f1f', text: '#262626', accent: '#156082', band: '#e8eef3' },
      { bg: '#f3f2f1', title: '#1f1f1f', text: '#262626', accent: '#e97132', band: '#e4e1dd' },
      { bg: '#1f2a36', title: '#ffffff', text: '#e8ecf0', accent: '#4fa3d1', band: '#2c3b4c' },
      { bg: '#ffffff', title: '#0f4761', text: '#262626', accent: '#196b24', band: '#e7f0e8' },
    ],
  },
  {
    id: 'facet',
    name: 'Facet',
    font: 'Trebuchet MS, Segoe UI, sans-serif',
    head: 'Trebuchet MS, Segoe UI, sans-serif',
    deco: 'side',
    variants: [
      { bg: '#ffffff', title: '#2c6e49', text: '#2b2b2b', accent: '#4c956c', band: '#2c6e49' },
      { bg: '#ffffff', title: '#1d4e89', text: '#2b2b2b', accent: '#00b2ca', band: '#1d4e89' },
      { bg: '#ffffff', title: '#7b2d26', text: '#2b2b2b', accent: '#d1495b', band: '#7b2d26' },
      { bg: '#ffffff', title: '#5a3e8c', text: '#2b2b2b', accent: '#8e6cc2', band: '#5a3e8c' },
    ],
  },
  {
    id: 'ion',
    name: 'Ion',
    font: 'Century Gothic, Segoe UI, sans-serif',
    head: 'Century Gothic, Segoe UI, sans-serif',
    deco: 'bar',
    variants: [
      { bg: '#0f5257', title: '#ffffff', text: '#e6f2f2', accent: '#f6ae2d', band: '#0b3d40' },
      { bg: '#1b2845', title: '#ffffff', text: '#e8ecf5', accent: '#65afff', band: '#121b30' },
      { bg: '#3d1f47', title: '#ffffff', text: '#f1e8f4', accent: '#f28f3b', band: '#2a1531' },
      { bg: '#24382f', title: '#ffffff', text: '#e9f1ec', accent: '#a3d977', band: '#192820' },
    ],
  },
  {
    id: 'retrospect',
    name: 'Retrospect',
    font: 'Calibri, Segoe UI, sans-serif',
    head: 'Calibri Light, Calibri, Segoe UI, sans-serif',
    deco: 'corner',
    variants: [
      { bg: '#fbfaf7', title: '#3b3b3b', text: '#3b3b3b', accent: '#e07a1f', band: '#e07a1f' },
      { bg: '#fbfaf7', title: '#3b3b3b', text: '#3b3b3b', accent: '#2a7ab0', band: '#2a7ab0' },
      { bg: '#fbfaf7', title: '#3b3b3b', text: '#3b3b3b', accent: '#7a9e3a', band: '#7a9e3a' },
      { bg: '#fbfaf7', title: '#3b3b3b', text: '#3b3b3b', accent: '#b5446e', band: '#b5446e' },
    ],
  },
];

export const themeOf = (d: Deck): Theme => {
  const t = THEMES.find((x) => x.id === d.theme) ?? THEMES[0];
  return d.fonts ? { ...t, font: d.fonts.body, head: d.fonts.head } : t;
};
export const variantOf = (d: Deck): Variant => {
  const t = themeOf(d);
  const v = t.variants[d.variant] ?? t.variants[0];
  return d.colors ? { ...v, title: d.colors.title, accent: d.colors.accents[0], band: d.colors.title } : v;
};

/* -------------------------------------------------------------- building */

let seq = 0;
export const newId = (p = 'o') => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

/** One paragraph of plain text. */
export const tp = (text: string, lvl = 0, align?: TAlign): TPara => ({ runs: runsOf(text), lvl, ...(align ? { align } : {}) });
export const paraText = (p: TPara) => p.runs.map((r) => r.t).join('');
export const objText = (o: Obj) => (o.paras ?? []).map(paraText).join('\n');
export const isPlaceholder = (o: Obj) => o.kind === 'title' || o.kind === 'subtitle' || o.kind === 'body' || o.kind === 'ph';
export const isTextual = (o: Obj) => isPlaceholder(o) || o.kind === 'text' || o.kind === 'shape';

/** Font size in points a paragraph shows at, before any size of its own. */
export function baseSize(o: Obj, lvl: number, layout?: LayoutName): number {
  if (o.kind === 'title') return layout === 'Title Slide' ? 48 : layout === 'Section Header' ? 40 : 34;
  if (o.kind === 'subtitle') return 22;
  if (o.kind === 'body') return [26, 22, 20, 18][Math.min(lvl, 3)];
  if (o.kind === 'shape') return 18;
  return 18;
}

export type Slot = Pick<Obj, 'kind' | 'x' | 'y' | 'w' | 'h' | 'ph'>;

/** The placeholders a layout puts on a slide. */
export function layoutSlots(layout: LayoutName): Slot[] {
  const title: Slot = { kind: 'title', x: 6, y: 5, w: 88, h: 16 };
  switch (layout) {
    case 'Title Slide':
      return [
        { kind: 'title', x: 10, y: 24, w: 80, h: 26 },
        { kind: 'subtitle', x: 15, y: 54, w: 70, h: 14 },
      ];
    case 'Title and Content':
      return [title, { kind: 'body', x: 6, y: 24, w: 88, h: 68 }];
    case 'Section Header':
      return [
        { kind: 'title', x: 8, y: 36, w: 84, h: 20 },
        { kind: 'subtitle', x: 8, y: 58, w: 84, h: 12 },
      ];
    case 'Two Content':
      return [title, { kind: 'body', x: 6, y: 24, w: 43, h: 68 }, { kind: 'body', x: 51, y: 24, w: 43, h: 68 }];
    case 'Comparison':
      return [title, { kind: 'subtitle', x: 6, y: 23, w: 43, h: 9 }, { kind: 'body', x: 6, y: 33, w: 43, h: 59 }, { kind: 'subtitle', x: 51, y: 23, w: 43, h: 9 }, { kind: 'body', x: 51, y: 33, w: 43, h: 59 }];
    case 'Title Only':
      return [title];
    default:
      return [];
  }
}

export function makeSlide(layout: LayoutName, fill: Partial<Record<'title' | 'subtitle' | 'body', TPara[]>> = {}, extra: Partial<Slide> = {}, slots: Slot[] = layoutSlots(layout)): Slide {
  const used: Record<string, number> = {};
  const objs = slots.map((s) => {
    const n = (used[s.kind] = (used[s.kind] ?? 0) + 1);
    const paras = n === 1 ? fill[s.kind as 'title'] : undefined;
    return { id: newId(), ...s, ...(s.kind === 'ph' ? {} : { paras: paras ?? [] }) } as Obj;
  });
  return { id: newId('s'), layout, objs, notes: '', ...extra };
}

/** Move a slide to another layout: placeholders keep their text in order, loose objects stay put. */
export function withLayout(slide: Slide, layout: LayoutName, slots: Slot[] = layoutSlots(layout)): Slide {
  // A picture, chart or table dropped into a placeholder still belongs to it.
  const placed0 = (o: Obj) => isPlaceholder(o) || !!o.ph;
  const loose = slide.objs.filter((o) => !placed0(o));
  const old = slide.objs.filter(placed0);
  const taken = new Set<Obj>();
  const fresh = new Set<Obj>();
  const placed = slots.map((s) => {
    const prev = old.find((o) => !taken.has(o) && (s.kind === 'ph' ? o.ph === s.ph : o.kind === s.kind));
    if (prev) {
      taken.add(prev);
      return { ...prev, x: s.x, y: s.y, w: s.w, h: s.h };
    }
    const o = { id: newId(), ...s, ...(s.kind === 'ph' ? {} : { paras: [] }) } as Obj;
    fresh.add(o);
    return o;
  });
  // Placeholders with text the new layout has no room for stay on the slide, like PowerPoint.
  const orphans = old.filter((o) => !taken.has(o) && (objText(o).trim() || !isPlaceholder(o)));
  // New empty placeholders go on top, so a click on "Click to add title" reaches them.
  const kept = placed.filter((o) => !fresh.has(o));
  return { ...slide, layout, objs: [...kept, ...orphans, ...loose, ...placed.filter((o) => fresh.has(o))] };
}

export function newDeck(slides: Slide[], extra: Partial<Deck> = {}): Deck {
  return { name: 'Presentation1', cloud: false, autosave: false, size: '16:9', theme: 'office', variant: 0, slides, comments: [], ...extra };
}

/* ---------------------------------------------------------------- reading */

export const titleObj = (s: Slide) => s.objs.find((o) => o.kind === 'title');
export const slideTitle = (s: Slide) => (titleObj(s) ? objText(titleObj(s)!).replace(/\s+/g, ' ').trim() : '');
export const bodies = (s: Slide) => s.objs.filter((o) => o.kind === 'body');
export const findSlide = (d: Deck, title: string | RegExp) =>
  d.slides.find((s) => (typeof title === 'string' ? slideTitle(s).toLowerCase() === title.toLowerCase() : title.test(slideTitle(s))));
/** A slide found by its title, or by text anywhere on it when the title is missing. */
export const slideWith = (d: Deck, text: string) =>
  findSlide(d, text) ?? d.slides.find((s) => s.objs.some((o) => objText(o).replace(/\s+/g, ' ').trim().toLowerCase() === text.toLowerCase()));
export const slideIndex = (d: Deck, s: Slide | undefined) => (s ? d.slides.indexOf(s) : -1);

/** All the words a reader sees on the slides (not the notes). */
export function slideTexts(s: Slide): string[] {
  return s.objs.flatMap((o) => [
    ...(o.paras ?? []).map(paraText),
    ...(o.table ? o.table.rows.flatMap((r) => r.map((c) => c.t)) : []),
    ...(o.smart ? o.smart.items : []),
  ]);
}

export const wordsIn = (s: string) => s.split(/\s+/).filter(Boolean).length;

/* ------------------------------------------------------------------ editing */

export const updSlide = (d: Deck, id: string, fn: (s: Slide) => Slide): Deck => ({ ...d, slides: d.slides.map((s) => (s.id === id ? fn(s) : s)) });

export const updObj = (s: Slide, id: string, fn: (o: Obj) => Obj): Slide => ({ ...s, objs: s.objs.map((o) => (o.id === id ? fn(o) : o)) });

export function moveSlide(d: Deck, from: number, to: number): Deck {
  const slides = [...d.slides];
  const [s] = slides.splice(from, 1);
  slides.splice(Math.max(0, Math.min(slides.length, to)), 0, s);
  return { ...d, slides };
}

export function cloneSlide(s: Slide): Slide {
  return { ...s, id: newId('s'), objs: s.objs.map((o) => ({ ...o, id: newId(), mid: o.mid ?? o.id })) };
}

/** Line the objects up (Arrange > Align): to each other when there are several, to the slide when there is one. */
export function alignObjs(objs: Obj[], how: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'): Obj[] {
  const one = objs.length === 1;
  const minX = one ? 0 : Math.min(...objs.map((o) => o.x));
  const maxX = one ? 100 : Math.max(...objs.map((o) => o.x + o.w));
  const minY = one ? 0 : Math.min(...objs.map((o) => o.y));
  const maxY = one ? 100 : Math.max(...objs.map((o) => o.y + o.h));
  return objs.map((o) => {
    switch (how) {
      case 'left':
        return { ...o, x: minX };
      case 'right':
        return { ...o, x: maxX - o.w };
      case 'center':
        return { ...o, x: (minX + maxX) / 2 - o.w / 2 };
      case 'top':
        return { ...o, y: minY };
      case 'bottom':
        return { ...o, y: maxY - o.h };
      case 'middle':
        return { ...o, y: (minY + maxY) / 2 - o.h / 2 };
    }
  });
}

/** Equal gaps between three or more objects (Distribute Horizontally / Vertically). */
export function distributeObjs(objs: Obj[], axis: 'h' | 'v'): Obj[] {
  if (objs.length < 3) return objs;
  const pos = axis === 'h' ? 'x' : 'y';
  const size = axis === 'h' ? 'w' : 'h';
  const sorted = [...objs].sort((a, b) => a[pos] - b[pos]);
  const start = sorted[0][pos];
  const end = sorted[sorted.length - 1][pos] + sorted[sorted.length - 1][size];
  const gap = (end - start - sorted.reduce((s, o) => s + o[size], 0)) / (sorted.length - 1);
  let at = start;
  const placed = new Map<string, number>();
  for (const o of sorted) {
    placed.set(o.id, at);
    at += o[size] + gap;
  }
  return objs.map((o) => ({ ...o, [pos]: placed.get(o.id)! }));
}

/* ------------------------------------------------------------- proofing */

/** Misspellings the practice decks contain (shared with the Word course). */
export const PPT_MISSPELLINGS: Record<string, string> = MISSPELLINGS;

export function spellingIssues(d: Deck): { word: string; fix: string }[] {
  const out: { word: string; fix: string }[] = [];
  for (const s of d.slides)
    for (const t of slideTexts(s))
      for (const m of t.matchAll(/[\p{L}]+/gu)) {
        const fix = PPT_MISSPELLINGS[m[0].toLowerCase()];
        if (fix) out.push({ word: m[0], fix: m[0][0] === m[0][0].toUpperCase() ? fix[0].toUpperCase() + fix.slice(1) : fix });
      }
  return out;
}

const wholeWord = (word: string) => new RegExp(`(?<![\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'gu');

/** Replace a whole word everywhere on the slides (spelling fixes). */
export function replaceWord(d: Deck, word: string, fix: string): Deck {
  const re = wholeWord(word);
  const runs = (rs: Run[]) => tidyRuns(rs.map((r) => ({ ...r, t: r.t.replace(re, fix) })));
  return {
    ...d,
    slides: d.slides.map((s) => ({
      ...s,
      objs: s.objs.map((o) => ({
        ...o,
        ...(o.paras ? { paras: o.paras.map((p) => ({ ...p, runs: runs(p.runs) })) } : {}),
        ...(o.table ? { table: { ...o.table, rows: o.table.rows.map((r) => r.map((c) => ({ ...c, t: c.t.replace(re, fix) }))) } } : {}),
        ...(o.smart ? { smart: { ...o.smart, items: o.smart.items.map((t) => t.replace(re, fix)) } } : {}),
      })),
    })),
  };
}

/** What Check Accessibility reports: errors first, then warnings. */
export function accessibilityIssues(d: Deck): { kind: 'error' | 'warning'; text: string; slide: number; obj?: string }[] {
  const out: { kind: 'error' | 'warning'; text: string; slide: number; obj?: string }[] = [];
  const seen = new Map<string, number>();
  d.slides.forEach((s, i) => {
    const title = slideTitle(s);
    if (!title) out.push({ kind: 'error', text: `Missing slide title: Slide ${i + 1}`, slide: i });
    else {
      const key = title.toLowerCase();
      if (seen.has(key)) out.push({ kind: 'warning', text: `Duplicate slide title: Slide ${i + 1} (“${title}”)`, slide: i });
      else seen.set(key, i);
    }
    s.objs.forEach((o) => {
      if ((o.kind === 'pic' || o.kind === 'icon') && !o.decorative && !o.alt?.trim())
        out.push({ kind: 'error', text: `Missing alternative text: ${o.kind === 'icon' ? 'Graphic' : 'Picture'} on Slide ${i + 1}`, slide: i, obj: o.id });
      if ((o.kind === 'chart' || o.kind === 'video') && !o.decorative && !o.alt?.trim())
        out.push({ kind: 'error', text: `Missing alternative text: ${o.kind === 'chart' ? 'Chart' : 'Video'} on Slide ${i + 1}`, slide: i, obj: o.id });
      if (o.kind === 'smart' && !o.alt?.trim() && !o.decorative) {
        /* SmartArt text is read out, so it needs no alt text. */
      }
    });
  });
  const v = variantOf(d);
  if (contrast(v.text, v.bg) < 4.5) out.push({ kind: 'warning', text: 'Hard-to-read text contrast: the theme colours', slide: 0 });
  return out;
}

function lum(hex: string): number {
  const c = hex.replace('#', '');
  const ch = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/* ---------------------------------------------------------------- pictures */

const svg = (vb: string, body: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`)}`;

/** Icons are drawn as a mask, so Graphics Fill can recolour them. */
export const ICONS: Record<string, { label: string; path: string }> = {
  target: { label: 'Target', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z' },
  trophy: { label: 'Trophy', path: 'M6 2h12v3h3v3a5 5 0 0 1-4.6 5A6 6 0 0 1 13 15.9V19h4v3H7v-3h4v-3.1A6 6 0 0 1 7.6 13 5 5 0 0 1 3 8V5h3V2zm-1 5v1a3 3 0 0 0 1.6 2.6A9 9 0 0 1 6 7H5zm14 0h-1c0 1.3-.2 2.5-.6 3.6A3 3 0 0 0 19 8V7z' },
  clock: { label: 'Clock', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-1 3v6l5 3 1-1.6-4-2.4V7h-2z' },
  gear: {
    label: 'Gear',
    path: 'M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5A3.5 3.5 0 1 1 13 8.5a3.5 3.5 0 0 1 0 7z',
  },
  chart: { label: 'Bar chart', path: 'M3 20h18v2H3v-2zm2-9h3v8H5v-8zm5-6h3v14h-3V5zm5 4h3v10h-3V9z' },
  people: { label: 'People', path: 'M8 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm8 0a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM1 20c0-3.3 3.1-6 7-6s7 2.7 7 6v1H1v-1zm15-6c3.4 0 7 1.7 7 5v2h-6v-1c0-2.4-1-4.5-2.7-5.8.6-.1 1.1-.2 1.7-.2z' },
  warning: { label: 'Warning', path: 'M12 2 1 21h22L12 2zm1 15h-2v-2h2v2zm0-4h-2V9h2v4z' },
  check: { label: 'Check mark', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.5 14.5-4.2-4.2 1.4-1.4 2.8 2.8 6-6 1.4 1.4-7.4 7.4z' },
};

export const iconSrc = (id: string) => svg('0 0 24 24', `<path d="${ICONS[id]?.path ?? ''}"/>`);

export const STOCK: Record<string, { label: string; src: string }> = {
  /** Offered in the desktop app only, for the Slide Master */
  logo: {
    label: 'Company logo',
    src: svg('0 0 160 90', '<rect width="160" height="90" rx="10" fill="#1F4E79"/><circle cx="42" cy="45" r="22" fill="#ED7D31"/><path d="M42 27v36M24 45h36" stroke="#fff" stroke-width="5"/><text x="74" y="54" font-family="Arial" font-weight="700" font-size="22" fill="#fff">PLANT</text>'),
  },
  factory: {
    label: 'Factory floor',
    src: svg(
      '0 0 320 180',
      '<rect width="320" height="180" fill="#dfe9f3"/><rect x="20" y="70" width="280" height="90" fill="#7a8ca3"/><path d="M20 70 L80 40 L80 70 L140 40 L140 70 L200 40 L200 70Z" fill="#5c6f86"/><rect x="230" y="20" width="22" height="50" fill="#5c6f86"/><g fill="#f4d35e"><rect x="40" y="95" width="30" height="20"/><rect x="90" y="95" width="30" height="20"/><rect x="140" y="95" width="30" height="20"/><rect x="190" y="95" width="30" height="20"/><rect x="240" y="95" width="30" height="20"/></g>',
    ),
  },
  sewing: {
    label: 'Sewing line',
    src: svg(
      '0 0 320 180',
      '<rect width="320" height="180" fill="#f2ece4"/><rect x="0" y="120" width="320" height="60" fill="#c9b79c"/><g fill="#3f5e78"><rect x="30" y="80" width="70" height="40" rx="6"/><rect x="125" y="80" width="70" height="40" rx="6"/><rect x="220" y="80" width="70" height="40" rx="6"/></g><g fill="#e94f37"><circle cx="65" cy="62" r="14"/><circle cx="160" cy="62" r="14"/><circle cx="255" cy="62" r="14"/></g>',
    ),
  },
  team: {
    label: 'Team meeting',
    src: svg(
      '0 0 320 180',
      '<rect width="320" height="180" fill="#f3ece1"/><rect x="60" y="110" width="200" height="16" rx="4" fill="#8d6e4c"/><g fill="#2f5d8a"><circle cx="100" cy="70" r="18"/><circle cx="160" cy="62" r="18"/><circle cx="220" cy="70" r="18"/></g><g fill="#2f5d8a"><rect x="82" y="88" width="36" height="24" rx="10"/><rect x="142" y="80" width="36" height="32" rx="10"/><rect x="202" y="88" width="36" height="24" rx="10"/></g>',
    ),
  },
  chart: {
    label: 'Output chart',
    src: svg(
      '0 0 320 180',
      '<rect width="320" height="180" fill="#ffffff"/><line x1="30" y1="160" x2="300" y2="160" stroke="#888"/><g fill="#1e7145"><rect x="50" y="52" width="34" height="108"/><rect x="100" y="72" width="34" height="88" fill="#c0504d"/><rect x="150" y="46" width="34" height="114"/><rect x="200" y="58" width="34" height="102"/><rect x="250" y="60" width="34" height="100"/></g>',
    ),
  },
};

/* ------------------------------------------------------------------ helpers */

/** Paragraph text without the extra spaces people leave. */
export const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Turn tab-separated lines (copied from Excel or a text box) into table rows. */
export function rowsFromTsv(text: string): string[][] {
  return text
    .replace(/\r/g, '')
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => l.split('\t').map((c) => c.trim()));
}

export const isNumberLike = (s: string) => /^[-+]?[\d,.]+%?$/.test(s.trim());

/* ---------------------------------------------------------------- Designer */

export const DESIGNS: { id: string; label: string }[] = [
  { id: 'band', label: 'Colour band' },
  { id: 'split', label: 'Picture panel' },
  { id: 'frame', label: 'Full picture' },
];

/** A Designer idea for a title slide: the placeholders and picture move, the text stays. */
export function applyDesign(s: Slide, id: string): Slide {
  const pos: Record<string, Partial<Record<ObjKind, Pick<Obj, 'x' | 'y' | 'w' | 'h'>>>> = {
    band: { title: { x: 8, y: 22, w: 84, h: 26 }, subtitle: { x: 8, y: 52, w: 84, h: 12 }, pic: { x: 40, y: 70, w: 20, h: 24 } },
    split: { title: { x: 5, y: 26, w: 42, h: 30 }, subtitle: { x: 5, y: 58, w: 42, h: 14 }, pic: { x: 52, y: 8, w: 44, h: 84 } },
    frame: { title: { x: 8, y: 56, w: 84, h: 22 }, subtitle: { x: 8, y: 78, w: 84, h: 10 }, pic: { x: 0, y: 0, w: 100, h: 100 } },
  };
  const p = pos[id] ?? {};
  const objs = s.objs.map((o) => (p[o.kind] ? { ...o, ...p[o.kind] } : o));
  // The picture sits behind the text in the full-picture design.
  if (id === 'frame') objs.sort((a, b) => (a.kind === 'pic' ? -1 : b.kind === 'pic' ? 1 : 0));
  return { ...s, objs, design: id };
}
