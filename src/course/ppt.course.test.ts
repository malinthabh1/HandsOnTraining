import { describe, expect, it } from 'vitest';
import { makePptCtx, type PptEvent, type ShowAction } from '../ppt/ctx';
import {
  accessibilityIssues,
  alignObjs,
  bodies,
  distributeObjs,
  findSlide,
  makeSlide,
  moveSlide,
  newId,
  objText,
  replaceWord,
  slideTitle,
  slideWith,
  spellingIssues,
  tp,
  withLayout,
  type Deck,
  type Obj,
  type Slide,
} from '../ppt/model';
import { PPT } from '.';
import type { PptModule } from './types';
import { FIGURES, HIGHLIGHT_ICONS, outputTable, PLAN, SUMMARY_BULLETS, SUMMARY_NOTES, TABLE_HEAD } from './pptData';

const mod = (id: string) => PPT.find((m) => m.id === id)!;

/** A learner working on a deck, model-level. */
class Learner {
  deck: Deck;
  log: PptEvent[] = [];
  answers: Record<string, number> = {};
  private showNo = 0;
  constructor(public m: PptModule) {
    this.deck = m.build();
  }
  cmd(name: string, detail?: string) {
    this.log.push({ type: 'cmd', name, detail });
  }
  show(...actions: [ShowAction, string?][]) {
    const n = ++this.showNo;
    for (const [action, detail] of actions) this.log.push({ type: 'show', action, detail, show: n });
  }
  check(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    return t.check(makePptCtx(this.deck, this.log, this.answers));
  }
  answerAll(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    t.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
  slide(title: string, fn: (s: Slide) => Slide) {
    const s = slideWith(this.deck, title)!;
    this.deck = { ...this.deck, slides: this.deck.slides.map((x) => (x === s ? fn(x) : x)) };
  }
  /* ---- module 2 ---- */
  text() {
    this.deck = { ...this.deck, size: '16:9' };
    this.slide('Output by line', (s) => {
      const t = withLayout(s, 'Title Only');
      return { ...t, objs: t.objs.filter((o) => !(o.kind === 'text' && objText(o) === 'Output by line')).map((o) => (o.kind === 'title' ? { ...o, paras: [tp('Output by line')] } : o)) };
    });
    this.slide('Summary', (s) => ({ ...s, notes: SUMMARY_NOTES, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, paras: SUMMARY_BULLETS.map((b) => tp(b)) } : o)) }));
    this.slide('Issues and actions', (s) => ({ ...s, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, paras: o.paras!.map((p) => (/^Action/.test(p.runs[0].t) ? { ...p, lvl: 1 } : p)) } : o)) }));
    this.slide('Highlights', (s) => ({ ...s, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, paras: o.paras!.map((p) => ({ ...p, runs: [{ t: p.runs.map((r) => r.t).join('') }] })) } : o)) }));
    for (const s of spellingIssues(this.deck)) this.deck = replaceWord(this.deck, s.word, s.fix);
    const i = this.deck.slides.findIndex((s) => slideTitle(s) === 'Issues and actions');
    const p = this.deck.slides.findIndex((s) => slideTitle(s) === 'Plan for December');
    if (i > p) this.deck = moveSlide(this.deck, i, p);
    this.deck = { ...this.deck, slides: [...this.deck.slides, makeSlide('Title Only', { title: [tp('Questions?')] })] };
  }
  /* ---- module 3 ---- */
  visuals() {
    this.deck = { ...this.deck, theme: 'ion', variant: 1 };
    this.cmd('variant', '1');
    this.deck.slides[0] = { ...this.deck.slides[0], design: 'band' };
    this.slide('Output by line', (s) => ({ ...s, objs: [...s.objs.filter((o) => o.kind !== 'text'), outputTable()] }));
    this.cmd('tableStyle', 'medium');
    this.slide('Highlights', (s) => ({
      ...s,
      objs: [...s.objs, ...HIGHLIGHT_ICONS.map((ic, i) => ({ id: newId(), kind: 'icon' as const, pic: ic, x: 6, y: 25 + i * 13, w: 6, h: 10, fill: '#ff8800', alt: ic }))],
    }));
    this.deck = { ...this.deck, slides: this.deck.slides.map((s) => ({ ...s, objs: s.objs.map((o) => (o.kind === 'pic' ? { ...o, alt: 'A sewing line' } : o)) })) };
    this.slide('Plan for December', (s) => ({ ...s, objs: [...s.objs.filter((o) => o.kind !== 'body'), { id: newId(), kind: 'smart', x: 6, y: 30, w: 88, h: 40, smart: { layout: 'process', items: PLAN } }] }));
  }
}

describe('the practice deck', () => {
  it('starts rough: 4:3, a Blank Output slide, a long Summary and three misspellings', () => {
    const d = mod('p2').build();
    expect(d.size).toBe('4:3');
    expect(slideWith(d, 'Output by line')!.layout).toBe('Blank');
    expect(spellingIssues(d).map((s) => s.fix)).toEqual(['target', 'achieved', 'breakdown']);
    const titles = d.slides.map(slideTitle);
    expect(titles.indexOf('Plan for December')).toBeLessThan(titles.indexOf('Issues and actions'));
    expect(accessibilityIssues(d).some((i) => i.text.startsWith('Missing slide title'))).toBe(true);
  });

  it('gives each module a deck its first task does not already pass', () => {
    for (const m of PPT) {
      const first = m.tasks.find((t) => !t.quiz)!;
      expect(first.check(makePptCtx(m.build(), [], {})).pass, `${m.id}.${first.id}`).toBe(false);
    }
  });

  it('module 5 starts with exactly the accessibility errors it teaches', () => {
    const errs = accessibilityIssues(mod('p5').build()).filter((i) => i.kind === 'error');
    expect(errs.map((e) => e.text.split(':')[0]).sort()).toEqual(['Missing alternative text', 'Missing slide title']);
  });
});

describe('model operations', () => {
  it('keeps placeholder text when the layout changes', () => {
    const s = makeSlide('Title and Content', { title: [tp('Hello')], body: [tp('One'), tp('Two')] });
    const t = withLayout(s, 'Title Only');
    expect(slideTitle(t)).toBe('Hello');
    // The body has nowhere to go but keeps its text on the slide.
    expect(bodies(t).map(objText)).toEqual(['One\nTwo']);
    expect(withLayout(t, 'Two Content').objs.filter((o) => o.kind === 'body')).toHaveLength(2);
  });

  it('aligns and distributes', () => {
    const o = (x: number, y: number): Obj => ({ id: newId(), kind: 'shape', x, y, w: 10, h: 10 });
    const a = alignObjs([o(5, 0), o(20, 30), o(12, 60)], 'left');
    expect(a.map((x) => x.x)).toEqual([5, 5, 5]);
    const d = distributeObjs([o(0, 0), o(70, 0), o(10, 0)], 'h');
    expect(d.map((x) => Math.round(x.x))).toEqual([0, 70, 35]);
  });

  it('table check wants the figures', () => {
    const t = outputTable();
    expect(t.table!.rows[0].map((c) => c.t)).toEqual(TABLE_HEAD);
    expect(t.table!.rows.length).toBe(FIGURES.length + 1);
  });
});

describe('module 1', () => {
  it('passes save, views, show, notes and quiz', () => {
    const l = new Learner(mod('p1'));
    expect(l.check('save').pass).toBe(false);
    l.deck = { ...l.deck, name: 'Line Performance – Nov 2026', cloud: true, autosave: true };
    expect(l.check('save').pass).toBe(true);
    l.cmd('view', 'sorter');
    expect(l.check('views').msg).toMatch(/Reading View/);
    l.cmd('view', 'reading');
    l.cmd('view', 'normal');
    expect(l.check('views').pass).toBe(true);
    l.show(['start', 'beginning'], ['next']);
    expect(l.check('show').pass).toBe(false);
    l.show(['start', 'beginning'], ['end']);
    expect(l.check('show').pass).toBe(true);
    l.answerAll('notes');
    expect(l.check('notes').pass).toBe(false);
    l.cmd('notes', 'on');
    expect(l.check('notes').pass).toBe(true);
    l.answerAll('quiz');
    expect(l.check('quiz').pass).toBe(true);
  });
});

describe('module 2', () => {
  it('fails each task on the rough deck and passes once the text is fixed', () => {
    const l = new Learner(mod('p2'));
    for (const t of l.m.tasks) expect(l.check(t.id).pass, t.id).toBe(false);
    l.text();
    for (const t of l.m.tasks) expect(l.check(t.id), t.id).toEqual({ pass: true });
  });

  it('wants the hand-made title gone and short bullets', () => {
    const l = new Learner(mod('p2'));
    l.slide('Output by line', (s) => withLayout(s, 'Title Only'));
    expect(l.check('layout').msg).toMatch(/Type Output by line/);
    l.slide('Summary', (s) => ({ ...s, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, paras: [tp('a'), tp('b'), tp('one two three four five six seven eight nine ten')] } : o)) }));
    expect(l.check('summary').msg).toMatch(/Shorten/);
  });
});

describe('module 3', () => {
  it('passes every task once the visuals are in', () => {
    const l = new Learner(mod('p3'));
    for (const t of l.m.tasks) expect(l.check(t.id).pass, t.id).toBe(false);
    l.visuals();
    for (const t of l.m.tasks) expect(l.check(t.id), t.id).toEqual({ pass: true });
  });

  it('asks for right-aligned numbers and aligned icons', () => {
    const l = new Learner(mod('p3'));
    l.visuals();
    l.slide('Output by line', (s) => ({ ...s, objs: s.objs.map((o) => (o.table ? { ...o, table: { ...o.table, rows: o.table.rows.map((r) => r.map((c) => ({ t: c.t }))) } } : o)) }));
    expect(l.check('tstyle').msg).toMatch(/Right-align/);
    l.slide('Highlights', (s) => ({ ...s, objs: s.objs.map((o, i) => (o.kind === 'icon' ? { ...o, x: 4 + i } : o)) }));
    expect(l.check('icons').msg).toMatch(/Line the icons up/);
  });
});

describe('module 4', () => {
  it('passes transitions, animation, notes, coach and the show', () => {
    const l = new Learner(mod('p4'));
    l.deck = { ...l.deck, slides: l.deck.slides.map((s, i) => ({ ...s, transition: { effect: i ? 'Push' : 'Fade', dur: 1 } })) };
    expect(l.check('transition').msg).toMatch(/Apply To All/);
    l.deck = { ...l.deck, slides: l.deck.slides.map((s) => ({ ...s, transition: { effect: 'Push', dur: 1 } })) };
    expect(l.check('transition').pass).toBe(true);
    l.slide('Highlights', (s) => ({ ...s, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, anim: { effect: 'Fade', byPara: false, start: 'click' } } : o)) }));
    expect(l.check('anim').msg).toMatch(/By Paragraph/);
    l.slide('Highlights', (s) => ({ ...s, objs: s.objs.map((o) => (o.anim ? { ...o, anim: { ...o.anim, byPara: true } } : o)) }));
    expect(l.check('anim').pass).toBe(true);
    expect(l.check('notes').pass).toBe(false);
    l.slide('Summary', (s) => ({ ...s, notes: SUMMARY_NOTES }));
    expect(l.check('notes').pass).toBe(true);
    l.cmd('coach', '2');
    expect(l.check('coach').pass).toBe(false);
    l.cmd('coach', '4');
    expect(l.check('coach').pass).toBe(true);
    // A first show that was cut short must not block a later, complete one.
    l.show(['start', 'beginning'], ['next'], ['end']);
    expect(l.check('present').msg).toMatch(/Go back one step/);
    l.show(['start', 'beginning'], ['next'], ['prev'], ['jump', '5'], ['black']);
    expect(l.check('present').msg).toMatch(/Esc/);
    l.show(['start', 'beginning'], ['next'], ['prev'], ['jump', '5'], ['black'], ['end']);
    expect(l.check('present').pass).toBe(true);
  });
});

describe('module 5', () => {
  it('passes comment, reply, accessibility, share, PDF and handouts', () => {
    const l = new Learner(mod('p5'));
    const issues = findSlide(l.deck, 'Issues and actions')!;
    l.deck = { ...l.deck, comments: [...l.deck.comments, { id: 'x', author: 'You', text: 'Can you confirm?', replies: [], resolved: false, slide: issues.id }] };
    expect(l.check('comment').msg).toMatch(/Mention/);
    l.deck = { ...l.deck, comments: l.deck.comments.map((c) => (c.id === 'x' ? { ...c, text: '@Kasun Perera can you confirm the 6.5 hours?' } : c)) };
    expect(l.check('comment').pass).toBe(true);
    l.deck = { ...l.deck, comments: l.deck.comments.map((c) => (c.author === 'Partner' ? { ...c, replies: [{ author: 'You', text: 'Done' }] } : c)) };
    expect(l.check('reply').msg).toMatch(/resolve/);
    l.deck = { ...l.deck, comments: l.deck.comments.map((c) => (c.author === 'Partner' ? { ...c, resolved: true } : c)) };
    expect(l.check('reply').pass).toBe(true);
    expect(l.check('access').pass).toBe(false);
    const last = l.deck.slides.length - 1;
    l.deck = {
      ...l.deck,
      slides: l.deck.slides.map((s, i) =>
        i === last ? makeSlide('Title Only', { title: [tp('Questions?')] }) : { ...s, objs: s.objs.map((o) => (o.kind === 'icon' && !o.alt ? { ...o, decorative: true } : o)) },
      ),
    };
    expect(l.check('access')).toEqual({ pass: true });
    l.cmd('share', 'Partner|edit|people');
    expect(l.check('share').pass).toBe(false);
    l.cmd('share', 'Partner|view|people');
    expect(l.check('share').pass).toBe(true);
    l.cmd('pdf');
    expect(l.check('pdf').pass).toBe(true);
    l.cmd('print', 'handouts|2|Office printer');
    expect(l.check('handouts').pass).toBe(false);
    l.cmd('print', 'handouts|3|Office printer');
    expect(l.check('handouts').pass).toBe(true);
  });
});

describe('module 6', () => {
  it('passes the final project end to end', () => {
    const l = new Learner(mod('p6'));
    for (const t of l.m.tasks) expect(l.check(t.id).pass, t.id).toBe(false);
    l.text();
    l.visuals();
    l.deck = { ...l.deck, slides: l.deck.slides.map((s) => ({ ...s, transition: { effect: 'Fade', dur: 1 } })) };
    l.slide('Highlights', (s) => ({ ...s, objs: s.objs.map((o) => (o.kind === 'body' ? { ...o, anim: { effect: 'Fade', byPara: true, start: 'click' } } : o)) }));
    l.cmd('coach', '3');
    l.show(['start', 'beginning'], ['next'], ['end']);
    expect(l.check('final').msg).toMatch(/comments/);
    l.deck = { ...l.deck, comments: [] };
    l.cmd('share', 'link|view|link');
    l.cmd('pdf');
    for (const t of l.m.tasks) expect(l.check(t.id), t.id).toEqual({ pass: true });
  });
});
