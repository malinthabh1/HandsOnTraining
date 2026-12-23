/** The practice decks of the intermediate PowerPoint course: the monthly review as a company template, an interactive show and a shared file. */
import { pcmds, ranCmd, shows, type PptCtx } from '../ppt/ctx';
import { clean, makeSlide, newDeck, newId, objText, paraText, slideTitle, tp, type Deck, type Obj, type ShapeKind, type Slide } from '../ppt/model';
import { addSection, BRAND, defaultMaster, layoutSheet, newChart, strayFonts } from '../ppt/plus';
import type { CheckResult } from './types';
import { FILE_NAME, outputTable } from './pptData';

export const no = (msg: string): CheckResult => ({ pass: false, msg });
export const yes: CheckResult = { pass: true };
export const did = (ctx: PptCtx, name: string, test?: (d: string) => boolean) => ranCmd(ctx.log, name, test);
export { pcmds, shows };

/** % of target by line. */
export const PCT: [string, number][] = [
  ['L01', 101.4],
  ['L02', 90.5],
  ['L03', 106.7],
  ['L04', 96.9],
  ['L05', 100.9],
];
export const PCT_LINES = ['Line\t% of target', ...PCT.map(([l, v]) => `${l}\t${v}`)];
export const ACTION = 'L02 missed target by 9.5%';
export const CARDS: [string, string][] = [
  ['57,650', 'pieces made'],
  ['99.4%', 'of target'],
  ['6.5 h', 'lost on L02'],
];

export const only = (title: string, extra: Partial<Slide> = {}) => makeSlide('Title Only', { title: [tp(title)] }, extra);
export const bullets = (title: string, items: string[], extra: Partial<Slide> = {}) => makeSlide('Title and Content', { title: [tp(title)], body: items.map((t) => tp(t)) }, extra);
export const shape = (kind: ShapeKind, x: number, y: number, w: number, h: number, lines: string[] = [], extra: Partial<Obj> = {}): Obj => ({ id: newId(), kind: 'shape', shape: kind, x, y, w, h, paras: lines.map((t, i) => ({ runs: [{ t, ...(i === 0 && lines.length > 1 ? { size: 30, b: true } : {}) }], lvl: 0 })), ...extra });
export const textBox = (x: number, y: number, w: number, h: number, lines: string[], extra: Partial<Obj> = {}): Obj => ({ id: newId(), kind: 'text', x, y, w, h, paras: lines.map((t) => tp(t)), ...extra });
export const pic = (id: string, x: number, y: number, w: number, h: number, alt = ''): Obj => ({ id: newId(), kind: 'pic', pic: id, x, y, w, h, alt });

/** The finished chart: grey bars, one accent, labels, no gridlines. */
export const pctChart = (alt = ''): Obj => ({
  id: newId(),
  kind: 'chart',
  x: 8,
  y: 24,
  w: 84,
  h: 66,
  alt,
  chart: { ...newChart('bar'), cats: PCT.map((p) => p[0]), series: [{ name: '% of target', vals: PCT.map((p) => p[1]), fill: '#BFBFBF' }], points: { '0,1': '#ED7D31' }, title: false, labels: true, gridlines: false, axis: false, legend: false },
});

/** A deck in the desktop app; `brand` puts it on the company template. */
export function desk(slides: Slide[], extra: Partial<Deck> = {}, brand = true): Deck {
  const d = newDeck(slides, { desktop: true, name: FILE_NAME, cloud: true, autosave: true, ...extra });
  if (!brand) return d;
  const master = defaultMaster([
    layoutSheet('KPI slide', [{ kind: 'title', x: 6, y: 5, w: 78, h: 16 }, ...[0, 1, 2, 3].map((i) => ({ kind: 'body' as const, ph: 'text' as const, x: 6 + i * 22.4, y: 26, w: 20.8, h: 28 }))]),
    layoutSheet('Chart with takeaway', [{ kind: 'title', x: 6, y: 5, w: 78, h: 16 }, { kind: 'ph', ph: 'chart', x: 6, y: 24, w: 60, h: 60 }, { kind: 'body', ph: 'text', x: 70, y: 26, w: 24, h: 50 }]),
  ]);
  master[0].objs.push(pic('logo', 88, 3.5, 8, 8, 'Company logo'));
  const footer = { num: true, text: 'Production Planning', notTitle: true };
  return { ...d, master, colors: { ...BRAND.colors }, fonts: { ...BRAND.fonts }, footer, slides: slides.map((s) => ({ ...s, footer })) };
}
/** Start named sections at the slides with these titles. */
export const withSections = (d: Deck, secs: [string, string][]) => secs.reduce((x, [title, name]) => addSection(x, x.slides.findIndex((s) => slideTitle(s) === title), name).deck, d);

/* ---------------------------------------------------------------- reading */

export const at = (d: Deck, title: string | RegExp) => d.slides.find((s) => (typeof title === 'string' ? clean(slideTitle(s)).toLowerCase() === title.toLowerCase() : title.test(slideTitle(s))));
export const sheets = (d: Deck) => (d.master ?? []).slice(1);
export const layoutLike = (d: Deck, re: RegExp) => sheets(d).find((s) => re.test(s.layout));
export const phs = (s: Slide, ph: string) => s.objs.filter((o) => o.ph === ph);
export const objSays = (s: Slide, re: RegExp) => s.objs.find((o) => re.test(clean((o.paras ?? []).map(paraText).join(' '))));
export const overlap = (a: Obj, b: Obj) => a.x < b.x + b.w - 0.3 && b.x < a.x + a.w - 0.3 && a.y < b.y + b.h - 0.3 && b.y < a.y + a.h - 0.3;
export { objText };
/** An object's text in one line. */
export const clean2 = (o: Obj) => clean((o.paras ?? []).map(paraText).join(' '));
export const slideNo = (s: Slide) => clean(slideTitle(s));

/* ----------------------------------------------------------------- checks */

export function checkLogo({ deck }: PptCtx): CheckResult {
  const m = deck.master?.[0];
  if (!m) return no('Open View › Slide Master first.');
  const o = m.objs.find((x) => x.kind === 'pic');
  if (!o) return no(sheets(deck).some((s) => s.objs.some((x) => x.kind === 'pic')) ? 'The logo is on a layout. Put it on the top slide, the master, so every layout gets it.' : 'Click the top slide in the list, then Insert › Pictures › Company logo.');
  if (o.w > 18) return no('Make the logo smaller: drag a corner until it is about a tenth of the slide.');
  const side = o.x + o.w <= 26 || o.x >= 74;
  const edge = o.y + o.h <= 24 || o.y >= 78;
  if (!side || !edge || o.x < -1 || o.x + o.w > 101 || o.y < -1 || o.y + o.h > 101) return no('Drag the logo into a corner of the master, away from the text.');
  return yes;
}

export function checkBrand({ deck }: PptCtx): CheckResult {
  const c = deck.colors;
  if (!c) return no('Open Colors › Customize Colors and set the accents.');
  if (c.accents[0]?.toUpperCase() !== '#1F4E79') return no('Accent 1 should be #1F4E79.');
  if (c.accents[1]?.toUpperCase() !== '#ED7D31') return no('Accent 2 should be #ED7D31.');
  return yes;
}

export function checkFonts({ deck }: PptCtx): CheckResult {
  const f = deck.fonts;
  if (!f) return no('Open Fonts › Customize Fonts and pick the two fonts.');
  if (f.head !== 'Georgia') return no('The heading font should be Georgia.');
  if (f.body !== 'Calibri') return no('The body font should be Calibri.');
  return yes;
}

export function checkKpi({ deck }: PptCtx): CheckResult {
  const s = layoutLike(deck, /kpi/i);
  if (!s) return no('Insert a layout and rename it KPI slide.');
  const p = phs(s, 'text');
  if (p.length < 4) return no(`The KPI layout needs four Text placeholders (it has ${p.length}).`);
  if (p.some((a, i) => p.some((b, j) => j > i && overlap(a, b)))) return no('Two placeholders overlap. Drag them apart.');
  return yes;
}

export function checkTakeaway({ deck }: PptCtx): CheckResult {
  const s = layoutLike(deck, /takeaway/i);
  if (!s) return no('Insert another layout and rename it Chart with takeaway.');
  if (!phs(s, 'chart').length) return no('Add a Chart placeholder to that layout.');
  if (!phs(s, 'text').length) return no('Add a Text placeholder beside the chart for the one-line message.');
  if (overlap(phs(s, 'chart')[0], phs(s, 'text')[0])) return no('The chart and the text overlap. Drag them apart.');
  return yes;
}

/** Everything in the brand fonts. */
export function checkStray({ deck }: PptCtx): CheckResult {
  const left = strayFonts(deck);
  return left.length ? no(`${left[0]} is still used in the deck. Home › Replace › Replace Fonts swaps it everywhere.`) : yes;
}

/** A bar or column chart with one figure for each line. */
export function lineChart(s: Slide | undefined): Obj | undefined {
  return s?.objs.find((o) => o.chart);
}
export function checkChartData(s: Slide | undefined): CheckResult {
  const o = lineChart(s);
  if (!o) return no('Insert a chart on the Output slide: Insert › Chart › Clustered Bar.');
  const c = o.chart!;
  if (c.type === 'line') return no('Lines are for trends over time. Use Clustered Bar or Column to compare the five lines.');
  if (c.series.length !== 1) return no('The chart needs one series. Clear the sheet before you paste the figures.');
  for (const [l, v] of PCT) {
    const i = c.cats.findIndex((x) => x.toUpperCase() === l);
    if (i < 0) return no(`${l} is missing from the chart. Open Chart Design › Edit Data.`);
    if (Math.abs(c.series[0].vals[i] - v) > 0.05) return no(`${l} should be ${v}. Open Chart Design › Edit Data.`);
  }
  if (c.cats.length !== 5) return no('The chart should have exactly five lines, L01 to L05.');
  return yes;
}
export { outputTable };

/** Pass when every check passes; the first failure's message otherwise. */
export const every = (...checks: (() => CheckResult)[]): CheckResult => {
  for (const c of checks) {
    const r = c();
    if (!r.pass) return r;
  }
  return yes;
};
