import { describe, expect, it } from 'vitest';
import { makePptCtx, type PptEvent, type ShowAction } from '../ppt/ctx';
import { cloneSlide, distributeObjs, newId, objText, slideTitle, tp, updSlide, type Deck, type Obj, type Slide } from '../ppt/model';
import {
  addSection,
  BRAND,
  chartFromRows,
  fillChart,
  fontsUsed,
  insertLayout,
  intoMaster,
  layoutUsed,
  librarySlides,
  mergeShapes,
  moveSection,
  outOfMaster,
  phSlot,
  removeSection,
  renameSection,
  replaceFont,
  resetSlide,
  reuse,
  secRows,
  settleSections,
  summaryZoom,
  zoomSlides,
} from '../ppt/plus';
import { insertChart, newVideo, paintAnim, plusRun, SETUP, withMaster, type PptApi } from '../ppt/plusRun';
import { PPTI } from '.';
import { ACTION, at, CARDS, objSays, PCT_LINES } from './piData';
import { HOW, KPI, outputSlide } from './pi2';
import { BACKUP, BREAK, STEPS3 } from './pi3';
import type { PptModule } from './types';

const mod = (id: string) => PPTI.find((m) => m.id === id)!;
const pct = { w: (8 / 33.867) * 100, h: (5 / 19.05) * 100 };

/** A learner at the model level: the same functions the editor calls. */
class Learner {
  deck: Deck;
  log: PptEvent[] = [];
  answers: Record<string, number> = {};
  n = 0;
  cur = '';
  picked: string[] = [];
  master: Deck | null = null;
  constructor(public m: PptModule) {
    this.deck = m.build();
    this.cur = this.deck.slides[0].id;
  }
  cmd(name: string, detail?: string) {
    this.log.push({ type: 'cmd', name, detail });
  }
  show(...a: (ShowAction | [ShowAction, string])[]) {
    this.n++;
    for (const x of a) this.log.push({ type: 'show', action: typeof x === 'string' ? x : x[0], detail: typeof x === 'string' ? undefined : x[1], show: this.n });
  }
  check(id: string) {
    return this.m.tasks.find((x) => x.id === id)!.check(makePptCtx(this.deck, this.log, this.answers));
  }
  ok(id: string) {
    expect(this.check(id), `${this.m.id}.${id}`).toEqual({ pass: true });
  }
  no(id: string, msg: RegExp) {
    const r = this.check(id);
    expect(r.pass, `${this.m.id}.${id}`).toBe(false);
    expect(r.msg).toMatch(msg);
  }
  answerAll(id: string) {
    this.m.tasks.find((x) => x.id === id)!.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
  /** The api the editor gives plusRun. */
  api(): PptApi {
    return {
      deck: () => this.master ?? this.deck,
      commit: (d) => {
        if (this.master) {
          this.master = d;
          this.deck = outOfMaster(d, this.deck);
        } else this.deck = d;
      },
      cmd: (n, d) => this.cmd(n, d),
      say: () => undefined,
      slide: () => (this.master ?? this.deck).slides.find((s) => s.id === this.cur)!,
      sel: () => this.picked.flatMap((id) => (this.master ?? this.deck).slides.find((s) => s.id === this.cur)!.objs.find((o) => o.id === id) ?? []),
      select: (ids) => (this.picked = ids),
      go: (id) => (this.cur = id),
      open: () => undefined,
    };
  }
  run(name: string, arg?: string) {
    expect(plusRun(name, arg, this.api()), name).toBe(true);
  }
  on(title: string | RegExp, ...pick: (string | RegExp)[]) {
    const s = at(this.deck, title)!;
    this.cur = s.id;
    this.picked = pick.map((p) => (typeof p === 'string' ? s.objs.find((o) => o.kind === p)! : objSays(s, p)!).id);
    return s;
  }
  slide(title: string | RegExp, fn: (s: Slide) => Slide) {
    this.deck = updSlide(this.deck, at(this.deck, title)!.id, fn);
  }
  obj(title: string | RegExp, hit: (o: Obj) => boolean, fn: (o: Obj) => Obj) {
    this.slide(title, (s) => ({ ...s, objs: s.objs.map((o) => (hit(o) ? fn(o) : o)) }));
  }
  title(old: string | RegExp, text: string) {
    this.obj(old, (o) => o.kind === 'title', (o) => ({ ...o, paras: [tp(text)] }));
  }
  /* Slide Master view */
  enter() {
    this.deck = withMaster(this.deck);
    this.master = intoMaster(this.deck);
    this.cur = this.master.slides[0].id;
  }
  leave() {
    this.master = null;
  }
  layout(name: string, ...ph: string[]) {
    this.run('insertLayout');
    const a = this.api();
    a.commit(updSlide(a.deck(), this.cur, (s) => ({ ...s, layout: name })));
    for (const p of ph) this.run('ph', p);
  }
  logo(x = 88) {
    const a = this.api();
    a.commit(updSlide(a.deck(), a.deck().slides[0].id, (s) => ({ ...s, objs: [...s.objs, { id: newId(), kind: 'pic', pic: 'logo', x, y: 3, w: 9, h: 9 }] })));
  }
  brand() {
    this.enter();
    this.logo();
    const a = this.api();
    a.commit({ ...a.deck(), colors: { ...BRAND.colors }, fonts: { ...BRAND.fonts } });
    this.layout('KPI slide', 'text', 'text', 'text', 'text');
    this.layout('Chart with takeaway', 'chart', 'text');
  }
  chart() {
    const s = outputSlide(this.deck)!;
    const r = insertChart(this.deck, s.id, 'bar');
    this.deck = updSlide(r.deck, s.id, (x) => ({ ...x, objs: x.objs.filter((o) => o.kind !== 'text').map((o) => (o.chart ? { ...o, chart: chartFromRows(o.chart, PCT_LINES.map((l) => l.split('\t'))) } : o)) }));
    this.cur = s.id;
    this.picked = [r.id];
    return r.id;
  }
  focus(id: string) {
    const upd = (fn: (o: Obj) => Obj) => (this.deck = updSlide(this.deck, this.cur, (s) => ({ ...s, objs: s.objs.map((o) => (o.id === id ? fn(o) : o)) })));
    upd((o) => ({ ...o, chart: fillChart(o.chart!, '#BFBFBF') }));
    upd((o) => ({ ...o, chart: fillChart(o.chart!, '#ED7D31', '0,1') }));
    for (const k of ['labels', 'gridlines', 'legend', 'axis', 'title']) this.run('chartOpt', k);
  }
  cards() {
    this.on(KPI, /57,650/, /99\.4/, /6\.5/);
    this.run('objSize', `w|${pct.w}`);
    this.run('objSize', `h|${pct.h}`);
    const s = at(this.deck, KPI)!;
    const list = distributeObjs(s.objs.filter((o) => o.kind === 'shape').map((o) => ({ ...o, y: 30 })), 'h');
    this.slide(KPI, (x) => ({ ...x, objs: x.objs.map((o) => list.find((l) => l.id === o.id) ?? o) }));
  }
  morph() {
    const i = this.deck.slides.indexOf(at(this.deck, KPI)!);
    const c = cloneSlide(this.deck.slides[i]);
    c.transition = { effect: 'Morph', dur: 1 };
    c.objs = c.objs.map((o) => (o.kind === 'title' ? { ...o, paras: [tp('Downtime was the problem')] } : /6\.5/.test(objText(o)) ? { ...o, x: 30, y: 26, w: 60, h: 60 } : o));
    this.deck = settleSections({ ...this.deck, slides: [...this.deck.slides.slice(0, i + 1), c, ...this.deck.slides.slice(i + 1)] });
  }
  sections(...list: [string | RegExp, string][]) {
    for (const [t, n] of list) this.deck = addSection(this.deck, this.deck.slides.indexOf(at(this.deck, t)!), n).deck;
  }
  zoom() {
    const firsts = secRows(this.deck).map((r) => r.slides[0].id).slice(1);
    const r = summaryZoom(this.deck, firsts)!;
    this.deck = updSlide(r.deck, r.id, (s) => ({ ...s, objs: s.objs.map((o) => (o.kind === 'title' ? { ...o, paras: [tp('What do you want to see?')] } : o)) }));
  }
  custom() {
    this.deck = { ...this.deck, shows: [{ id: 'cs1', name: 'Management – 10 min', slides: [KPI, ACTION, 'Plan for December'].map((t) => at(this.deck, t)!.id) }] };
  }
  record(...idx: number[]) {
    this.deck = { ...this.deck, slides: this.deck.slides.map((s, i) => (idx.includes(i) ? { ...s, rec: { secs: 12, cam: true, at: 1 }, timing: 12 } : s)) };
    this.cmd('record', String(idx.length));
  }
}

describe('PowerPoint Intermediate course', () => {
  it('has six modules in order', () => {
    expect(PPTI.map((m) => [m.id, m.num, m.available])).toEqual([1, 2, 3, 4, 5, 6].map((n) => [`pi${n}`, n, true]));
  });
  it('starts with nothing done, and every check says what to do', () => {
    for (const m of PPTI)
      for (const t of m.tasks) {
        const r = t.check(makePptCtx(m.build(), [], {}));
        expect(r.pass, `${m.id}.${t.id}`).toBe(false);
        expect(r.msg, `${m.id}.${t.id}`).toBeTruthy();
      }
  });
});

describe('the desktop-app model', () => {
  it('slides follow a layout that changes, unless a box was moved by hand', () => {
    const d = withMaster(mod('pi1').build());
    const v = intoMaster(d);
    const next = { ...v, slides: v.slides.map((s) => (s.layout === 'Title and Content' ? { ...s, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, x: 20 } : o)) } : s)) };
    const out = outOfMaster(next, d);
    const x = (t: string) => at(out, t)!.objs.find((o) => o.kind === 'body')!.x;
    expect(x('Summary')).toBe(20);
    expect(x('Issues and actions')).toBe(14);
    expect(out.inMaster).toBeUndefined();
  });
  it('layouts and slides follow the master: places and text format', () => {
    const d = withMaster(mod('pi1').build());
    const v = intoMaster(d);
    const next = { ...v, slides: v.slides.map((s, i) => (i ? s : { ...s, objs: s.objs.map((o) => (o.kind === 'title' ? { ...o, y: 9, paras: [{ ...o.paras![0], runs: o.paras![0].runs.map((r) => ({ ...r, b: true })) }] } : o)) })) };
    const out = outOfMaster(next, d);
    const title = (s: Slide) => s.objs.find((o) => o.kind === 'title')!;
    expect(title(out.master!.find((s) => s.layout === 'Title and Content')!).y).toBe(9);
    expect(title(at(out, 'Summary')!).y).toBe(9);
    expect(title(at(out, 'Summary')!).paras![0].runs.every((r) => r.b)).toBe(true);
    // The Title Slide layout has its title somewhere else: only the format follows.
    expect(title(out.slides[0]).y).toBe(24);
    expect(title(out.slides[0]).paras![0].runs[0].b).toBe(true);
  });
  it('Replace Fonts changes a theme font too', () => {
    const d = { ...mod('pi1').build(), fonts: { ...BRAND.fonts } };
    expect(fontsUsed(replaceFont(d, 'Georgia', 'Calibri'))).not.toContain('Georgia');
  });
  it('keeps sections together when slides and sections move', () => {
    const d = mod('pi4').build();
    expect(secRows(d).map((r) => r.name)).toEqual(['Default Section', 'Results', 'Issues', 'Plan']);
    const issues = secRows(d)[2];
    const m = moveSection(d, issues.id, -1);
    expect(m.slides.map(slideTitle).slice(1, 3)).toEqual(['Issues and actions', KPI]);
    const r = removeSection(d, issues.id);
    expect(secRows(r).map((x) => x.slides.length)).toEqual([1, 3, 3]);
    expect(secRows(renameSection(d, issues.id, 'Problems'))[2].name).toBe('Problems');
  });
  it('Summary Zoom opens each section', () => {
    const d = mod('pi4').build();
    const r = summaryZoom(d, secRows(d).slice(1).map((x) => x.slides[0].id))!;
    const menu = r.deck.slides.find((s) => s.id === r.id)!;
    expect(r.deck.slides.indexOf(menu)).toBe(1);
    // The hidden backup slide is not part of the last tile.
    expect(menu.objs.filter((o) => o.zoom).map((o) => zoomSlides(r.deck, o.zoom!).length)).toEqual([2, 1, 2]);
  });
  it('Merge Shapes keeps the first shape', () => {
    const s = at(mod('pi2').build(), /frame/)!;
    const [a, b] = s.objs.filter((o) => o.kind === 'shape');
    expect(mergeShapes([a, b], 'subtract')![0].merge!.parts[0].shape).toBe('rect');
    expect(mergeShapes([b, a], 'subtract')![0].merge!.parts[0].shape).toBe('oval');
    expect(mergeShapes([a, b], 'fragment')).toHaveLength(3);
    expect(mergeShapes([a], 'union')).toBeNull();
  });
  it('a new layout and its placeholders have places of their own', () => {
    const v = intoMaster(withMaster(mod('pi1').build()));
    const r = insertLayout(v, 0);
    expect(r.deck.slides[1].layout).toBe('Custom Layout');
    expect(phSlot(r.deck.slides[1], 'text').x).toBe(6);
  });
});

describe('module 1', () => {
  it('builds the template and repairs the slides', () => {
    const l = new Learner(mod('pi1'));
    l.no('logo', /Slide Master/);
    l.enter();
    l.logo(40);
    l.no('logo', /corner/);
    l.master = { ...l.master!, slides: l.master!.slides.map((s, i) => (i ? s : { ...s, objs: s.objs.map((o) => (o.pic ? { ...o, x: 89 } : o)) })) };
    l.api().commit(l.master);
    l.ok('logo');
    l.api().commit({ ...l.master!, colors: { ...BRAND.colors } });
    l.ok('colors');
    l.api().commit({ ...l.master!, fonts: { ...BRAND.fonts } });
    l.ok('fonts');
    l.layout('KPI slide', 'text', 'text', 'text');
    l.no('kpi', /has 3/);
    l.run('ph', 'text');
    l.ok('kpi');
    l.layout('Chart with takeaway', 'chart');
    l.no('takeaway', /Text placeholder/);
    l.run('ph', 'text');
    l.ok('takeaway');
    expect(layoutUsed(l.deck, 'Comparison')).toBe(false);
    l.no('clean', /Comparison/);
    l.api().commit({ ...l.master!, slides: l.master!.slides.filter((s) => s.layout !== 'Comparison' && s.layout !== 'Two Content') });
    l.ok('clean');
    l.leave();
    const f = { date: true, num: true, notTitle: true };
    l.deck = { ...l.deck, footer: f, slides: l.deck.slides.map((s) => ({ ...s, footer: f })) };
    l.ok('footer');
    l.no('repair', /Comic Sans/);
    l.deck = replaceFont(l.deck, 'Comic Sans MS', 'Calibri');
    l.no('repair', /slide 4/);
    l.slide('Issues and actions', (s) => resetSlide(l.deck, s));
    l.ok('repair');
    l.deck = { ...l.deck, type: 'potx', name: 'Plant review template' };
    l.ok('potx');
    l.answerAll('quiz');
    l.ok('quiz');
  });
});

describe('module 2', () => {
  it('makes the chart, the cards and the graphics', () => {
    const l = new Learner(mod('pi2'));
    const id = l.chart();
    l.ok('chart');
    l.title('Output by line', ACTION);
    l.ok('title');
    l.ok('chart');
    l.no('focus', /grey/);
    l.focus(id);
    l.ok('focus');
    l.no('align', /8 cm wide/);
    l.cards();
    l.no('align', /Alt \+ F9/);
    l.run('guides');
    l.ok('align');
    ['!!KPI_Output', '!!KPI_Target', '!!KPI_Downtime'].forEach((name, i) => l.obj(KPI, (o) => objText(o).startsWith(CARDS[i][0]), (o) => ({ ...o, name })));
    l.ok('names');
    const s = at(l.deck, /frame/)!;
    l.cur = s.id;
    l.picked = s.objs.filter((o) => o.kind === 'shape').map((o) => o.id);
    l.run('merge', 'subtract');
    l.ok('merge');
    const f = at(l.deck, /team behind/)!;
    l.cur = f.id;
    l.picked = f.objs.filter((o) => o.pic).map((o) => o.id);
    l.run('cropRatio', '1:1');
    l.no('pictures', /Compress/);
    l.deck = { ...l.deck, compress: 'Web' };
    l.ok('pictures');
    l.on(HOW);
    l.run('video');
    l.no('video', /30 seconds/);
    l.obj(HOW, (o) => !!o.video, (o) => ({ ...o, video: { ...o.video!, to: 10 } }));
    l.run('vAuto', 'auto');
    l.run('vCaptions');
    l.ok('video');
    l.answerAll('quiz');
    l.ok('quiz');
    expect(newVideo().video!.len).toBe(30);
  });
});

describe('module 3', () => {
  it('Morph, animation, Zoom and links', () => {
    const l = new Learner(mod('pi3'));
    l.sections([KPI, 'Results'], ['Issues and actions', 'Issues'], ['Plan for December', 'Plan']);
    l.ok('sections');
    l.morph();
    l.ok('morph');
    l.ok('sections');
    l.no('match', /small rectangle/);
    l.obj('Issues and actions', (o) => o.kind === 'shape', (o) => ({ ...o, name: '!!Downtime' }));
    l.obj(BREAK, (o) => o.kind === 'shape', (o) => ({ ...o, name: '!!downtime' }));
    l.slide(BREAK, (s) => ({ ...s, transition: { effect: 'Morph', dur: 1 } }));
    l.ok('match');
    const a = { effect: 'Fade' as const, byPara: false, start: 'click' as const };
    l.obj(STEPS3, (o) => /^1/.test(objText(o)), (o) => ({ ...o, anim: a }));
    l.obj(STEPS3, (o) => /^[23]/.test(objText(o)), (o) => paintAnim(a, o));
    l.cmd('animPainter');
    l.no('pane', /After Previous/);
    l.on(STEPS3, /^2/, /^3/);
    l.obj(STEPS3, (o) => /^[23]/.test(objText(o)), (o) => ({ ...o, anim: { ...o.anim!, start: 'after' } }));
    l.run('animDelay', '0.5');
    l.ok('pane');
    const ask = l.on(/lost the most/, /^L02/);
    l.obj(/lost the most/, (o) => /^L02/.test(objText(o)), (o) => ({ ...o, anim: { effect: 'Appear', byPara: false, start: 'click' } }));
    l.no('trigger', /Show answer/);
    l.run('trigger', objSays(ask, /show answer/i)!.id);
    l.ok('trigger');
    l.obj(ACTION, (o) => !!o.chart, (o) => ({ ...o, anim: a }));
    l.on(ACTION, 'chart');
    l.run('byCat', 'on');
    l.ok('chartanim');
    l.zoom();
    l.ok('zoom');
    l.no('link', /Hide the backup/);
    l.slide(BACKUP, (s) => ({ ...s, hidden: true }));
    l.obj(ACTION, (o) => /stops by day/.test(objText(o)), (o) => ({ ...o, link: { k: 'slide', to: at(l.deck, BACKUP)!.id } }));
    l.on(BACKUP);
    l.run('action', 'first');
    l.ok('link');
    l.show(['start', 'beginning'], 'next', ['zoom', 'section'], 'next', 'return');
    l.no('run', /second tile/);
    l.show(['start', 'beginning'], ['zoom', 'section'], 'return', ['zoom', 'section'], 'end');
    l.ok('run');
    l.answerAll('quiz');
    l.ok('quiz');
  });
});

describe('module 4', () => {
  it('presents, records and exports', () => {
    const l = new Learner(mod('pi4'));
    l.run('monitor', 'Monitor 2 (Projector)');
    l.no('setup', /language/);
    l.run('subLang', 'Sinhala');
    l.ok('setup');
    expect(SETUP.presenter).toBe(true);
    l.show(['start', 'beginning'], 'presenter', 'all', ['jump', '3'], 'pen', 'erase', 'black', 'black');
    l.no('practise', /Esc/);
    l.show(['start', 'beginning'], 'presenter', 'all', ['jump', '3'], 'pen', 'erase', 'black', 'end');
    l.ok('practise');
    l.custom();
    l.no('custom', /run it/);
    l.show(['start', 'custom:Management – 10 min'], 'next', 'end');
    l.ok('custom');
    l.no('kiosk', /Slide 1 has no timing/);
    l.deck = { ...l.deck, slides: l.deck.slides.map((s) => (s.hidden ? s : { ...s, timing: 3 })), setup: { ...l.deck.setup!, kiosk: true, loop: true } };
    l.ok('kiosk');
    l.record(0, 1);
    l.no('record', /clear/);
    l.cur = l.deck.slides[1].id;
    l.run('clearRec', 'slide');
    l.no('record', /empty/);
    l.record(0, 1);
    l.ok('record');
    l.cur = l.deck.slides[0].id;
    l.run('cameo');
    l.ok('cameo');
    l.obj(/Line Performance/, (o) => o.kind === 'cameo', (o) => ({ ...o, x: 40, y: 28 }));
    l.no('cameo', /covers text/);
    l.cmd('video-export', '1080p|no');
    l.no('export', /Recorded Timings/);
    l.cmd('video-export', '1080p|yes');
    l.cmd('handouts', 'Notes next to slides');
    l.ok('export');
    l.answerAll('quiz');
    l.ok('quiz');
  });
});

describe('module 5', () => {
  it('finishes a shared deck', () => {
    const l = new Learner(mod('pi5'));
    l.deck = renameSection(l.deck, secRows(l.deck).find((r) => /untitled/i.test(r.name))!.id, 'Quality – Rania Haddad');
    l.ok('owner');
    const say = (text: string, resolved: boolean) => (l.deck = { ...l.deck, comments: l.deck.comments.map((c) => ({ ...c, resolved, replies: [{ author: 'You', text }] })) });
    say('Yes', true);
    l.no('comment', /@Kasun/);
    say('@Kasun Perera Yes, 6.5 hours is right.', true);
    l.ok('comment');
    const from = librarySlides()[1];
    const after = l.deck.slides.indexOf(at(l.deck, 'How quality looks')!);
    const bad = reuse(l.deck, from, after, true).deck;
    expect(mod('pi5').tasks.find((t) => t.id === 'reuse')!.check(makePptCtx(bad, [], {})).msg).toMatch(/old design/);
    l.deck = reuse(l.deck, from, after, false).deck;
    l.ok('reuse');
    l.no('reading', /title/);
    l.slide(STEPS3, (s) => ({ ...s, objs: [...s.objs].sort((a, b) => objText(a).charCodeAt(0) - objText(b).charCodeAt(0)).sort((a, b) => Number(b.kind === 'title') - Number(a.kind === 'title')) }));
    l.ok('reading');
    l.no('alt', /error/);
    l.obj(/team behind/, (o) => o.pic === 'team', (o) => ({ ...o, alt: 'Six people in the morning meeting' }));
    l.obj(/team behind/, (o) => o.pic === 'factory', (o) => ({ ...o, decorative: true }));
    l.no('alt', /own title/);
    l.title('What we do next', 'Actions for December');
    l.ok('alt');
    l.obj('How quality looks', (o) => !!o.link, (o) => ({ ...o, paras: [tp('November defect list (Excel)')] }));
    l.ok('link');
    l.no('polish', /Arial/);
    l.deck = replaceFont(l.deck, 'Arial', 'Calibri');
    l.slide('Issues and actions', (s) => resetSlide(l.deck, s));
    l.no('polish', /MB/);
    l.deck = { ...l.deck, compress: 'Web' };
    l.ok('polish');
    l.deck = { ...l.deck, comments: [], props: undefined, slides: l.deck.slides.map((s) => ({ ...s, objs: s.objs.filter((o) => !o.off) })) };
    l.no('inspect', /notes/);
    l.deck = { ...l.deck, slides: l.deck.slides.map((s) => ({ ...s, notes: '' })) };
    l.ok('inspect');
    l.run('label', 'Confidential');
    l.show(['start', 'beginning'], 'next', ['finished', '9'], 'end');
    l.ok('final');
    l.answerAll('quiz');
    l.ok('quiz');
  });
});

describe('module 6, the project', () => {
  it('does every part in order, and all parts stay done', () => {
    const l = new Learner(mod('pi6'));
    l.brand();
    l.no('template', /one more layout/);
    l.layout('Agenda', 'content');
    l.leave();
    l.ok('template');
    l.title('Output by line', ACTION);
    l.focus(l.chart());
    l.cards();
    l.ok('design');
    l.morph();
    l.sections([KPI, 'Results'], ['Issues and actions', 'Issues'], ['Plan for December', 'Plan']);
    l.zoom();
    l.ok('interactive');
    l.custom();
    l.show(['start', 'custom:Management – 10 min'], 'next', 'end');
    l.ok('show');
    l.on(KPI);
    l.cur = l.deck.slides[0].id;
    l.run('cameo');
    l.record(0, 1);
    l.cmd('video-export', '1080p|yes');
    l.ok('record');
    l.obj(ACTION, (o) => !!o.chart, (o) => ({ ...o, alt: 'L02 reached 90.5% of target' }));
    l.deck = replaceFont(l.deck, 'Comic Sans MS', 'Calibri');
    l.deck = { ...l.deck, slides: l.deck.slides.map((s) => resetSlide(l.deck, s)), comments: [], props: undefined };
    l.run('label', 'Internal');
    l.show(['start', 'beginning'], 'next', ['finished', '9'], 'end');
    l.ok('final');
    for (const t of mod('pi6').tasks) l.ok(t.id);
  });
});
