import { describe, expect, it } from 'vitest';
import { makeWordCtx, type WordEvent } from '../word/ctx';
import {
  buildToc,
  headings,
  moveSection,
  pageLayout,
  paras,
  replaceAll,
  revisions,
  settleRevisions,
  spellingIssues,
  textOf,
  type Block,
  type Para,
  type Run,
  type WordDoc,
} from '../word/model';
import { WORD } from '.';
import type { WordModule } from './types';
import { FIGURES, H1S, H2S, outputTable, TABLE_HEAD, TITLE } from './wordData';

const mod = (id: string) => WORD.find((m) => m.id === id)!;

/** A learner working on a document, model-level. */
class Doc {
  doc: WordDoc;
  log: WordEvent[] = [];
  answers: Record<string, number> = {};
  constructor(public m: WordModule) {
    this.doc = m.build();
  }
  cmd(name: string, detail?: string) {
    this.log.push({ type: 'cmd', name, detail });
  }
  check(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    return t.check(makeWordCtx(this.doc, this.log, this.answers));
  }
  answerAll(id: string) {
    const t = this.m.tasks.find((x) => x.id === id)!;
    t.quiz!.forEach((q, i) => (this.answers[`${id}:${i}`] = q.answer));
  }
  /** Change every paragraph matching a test. */
  paras(test: (p: Para) => boolean, fn: (p: Para) => Para) {
    this.doc = { ...this.doc, blocks: this.doc.blocks.map((b) => (b.k === 'p' && test(b) ? fn(b) : b)) };
  }
  text(starts: string) {
    return (p: Para) => textOf(p.runs).trim().startsWith(starts);
  }
  replace(what: string, withText: string, wholeWord = true) {
    this.doc = replaceAll(this.doc, what, withText, { wholeWord }).doc;
  }
  fixSpelling() {
    for (const s of spellingIssues(this.doc)) this.doc = replaceAll(this.doc, s.word, s.fix, { matchCase: true, wholeWord: true }).doc;
  }
  styles() {
    this.paras(this.text('Line Output Report'), (p) => ({ ...p, style: 'Title', runs: [{ t: textOf(p.runs) }] }));
    for (const h of H1S) this.paras((p) => textOf(p.runs).trim() === h, (p) => ({ ...p, style: 'Heading 1', runs: [{ t: h }] }));
    for (const h of H2S) this.paras((p) => textOf(p.runs).trim() === h, (p) => ({ ...p, style: 'Heading 2', runs: [{ t: h }] }));
  }
  spacing() {
    this.doc = { ...this.doc, blocks: this.doc.blocks.filter((b) => !(b.k === 'p' && !b.list && !textOf(b.runs).trim())) };
    this.paras((p) => p.style === 'Normal' && !p.list, (p) => ({ ...p, after: 6 }));
  }
  insertAfter(test: (b: Block) => boolean, ...add: Block[]) {
    const i = this.doc.blocks.findIndex(test);
    this.doc = { ...this.doc, blocks: [...this.doc.blocks.slice(0, i + 1), ...add, ...this.doc.blocks.slice(i + 1)] };
  }
}

describe('Word course', () => {
  it('has six modules in order, all available', () => {
    expect(WORD.map((m) => m.num)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const m of WORD) expect(m.available).toBe(true);
  });

  it('no task is already done in a fresh document', () => {
    for (const m of WORD) {
      const ctx = makeWordCtx(m.build(), [], {});
      expect(
        m.tasks.filter((t) => t.check(ctx).pass).map((t) => t.id),
        m.id,
      ).toEqual([]);
    }
  });

  it('every failing check says what to do', () => {
    for (const m of WORD) {
      const ctx = makeWordCtx(m.build(), [], {});
      for (const t of m.tasks) expect(t.check(ctx).msg, `${m.id}.${t.id}`).toBeTruthy();
    }
  });
});

describe('model', () => {
  it('replaces whole words only when asked', () => {
    const d = mod('w2').build();
    const loose = replaceAll(d, 'Line 1', 'L01', {});
    expect(loose.count).toBe(4);
    const whole = replaceAll(d, 'Line 1', 'L01', { wholeWord: true });
    expect(whole.count).toBe(3);
    const text = paras(whole.doc).map((p) => textOf(p.runs)).join('\n');
    expect(text).toContain('Line 10');
    expect(text).not.toContain('L010');
  });

  it('replaces one match by number', () => {
    const d = mod('w2').build();
    const r = replaceAll(d, 'Line 1', 'L01', { wholeWord: true }, 1);
    expect(r.count).toBe(1);
    expect(replaceAll(r.doc, 'Line 1', 'x', { wholeWord: true }).count).toBe(2);
  });

  it('tracks a replacement when Track Changes is on', () => {
    const d = { ...mod('w5').build(), track: true };
    const r = replaceAll(d, '57,560', '57,650', {});
    const s = paras(r.doc).find((p) => textOf(p.runs).startsWith('Output for the month'))!;
    expect(textOf(s.runs)).toContain('57,650');
    expect(s.runs.some((x) => x.del === 'You' && x.t === '57,560')).toBe(true);
    expect(s.runs.some((x) => x.ins === 'You' && x.t === '57,650')).toBe(true);
  });

  it('accepts and rejects by author', () => {
    const d = mod('w5').build();
    expect(revisions(d).length).toBe(3);
    const acc = settleRevisions(d, true, 'Kasun Perera');
    expect(revisions(acc)).toEqual([]);
    const txt = paras(acc).map((p) => textOf(p.runs)).join(' ');
    expect(txt).toContain('took much longer');
    expect(txt).toContain('Reviewed by Factory Manager');
    const rej = settleRevisions(d, false);
    expect(paras(rej).map((p) => textOf(p.runs)).join(' ')).toContain('Reviewed by the Factory Manager');
  });

  it('moves a whole section', () => {
    const d = mod('w4').build();
    const hs = headings(d.blocks);
    const out = hs.find((h) => h.text === 'Output by line')!;
    const hi = hs.find((h) => h.text === 'Highlights')!;
    const moved = moveSection(d, out.index, hi.index);
    const names = headings(moved.blocks).map((h) => h.text);
    expect(names.indexOf('Output by line')).toBeLessThan(names.indexOf('Highlights'));
    expect(moved.blocks.length).toBe(d.blocks.length);
    // The section's text moved with it.
    const at = moved.blocks.findIndex((b) => b.k === 'p' && textOf(b.runs) === 'Output by line');
    expect(textOf((moved.blocks[at + 1] as Para).runs)).toMatch(/^Output against target/);
  });

  it('builds contents with page numbers after a page break', () => {
    const d = mod('w5').build();
    const toc = buildToc(d);
    expect(toc.map((e) => e.text)).toEqual(['Summary', 'Highlights', 'Output by line', 'Issues and actions', 'Downtime', 'Changeovers', 'Plan for December', 'Sign-off']);
    expect(toc[0].page).toBe(2);
    expect(pageLayout(d).pages).toBeGreaterThanOrEqual(2);
  });
});

describe('module w1', () => {
  it('passes when the learner does each task', () => {
    const b = new Doc(mod('w1'));
    b.doc = { ...b.doc, cloud: true, autosave: true, name: 'Document1' };
    expect(b.check('save').pass).toBe(false);
    b.doc = { ...b.doc, name: 'Line Output Report – Nov 2026' };
    expect(b.check('save').pass).toBe(true);
    b.cmd('search', 'Word Count');
    expect(b.check('search').pass).toBe(true);
    b.log.push({ type: 'key', combo: 'Ctrl+Home' }, { type: 'key', combo: 'Ctrl+End' });
    expect(b.check('jump').pass).toBe(false);
    b.log.push({ type: 'key', combo: 'Ctrl+Home' });
    expect(b.check('jump').pass).toBe(true);
    for (const kind of ['word', 'line', 'sentence'] as const) b.log.push({ type: 'select', kind });
    expect(b.check('select').msg).toContain('triple-click');
    b.log.push({ type: 'select', kind: 'paragraph' });
    expect(b.check('select').pass).toBe(true);
    b.answerAll('quiz');
    expect(b.check('quiz').pass).toBe(true);
  });
});

describe('module w2', () => {
  it('passes when the learner does each task', () => {
    const b = new Doc(mod('w2'));
    // Join the split summary and remove the double spaces.
    const split = b.doc.blocks.filter((x): x is Para => x.k === 'p' && !!x.runs[0]?.hl);
    expect(split.length).toBe(3);
    const joined: Para = { k: 'p', style: 'Normal', runs: [{ t: 'Output for the month was 57,650 pieces, slightly below the target of 58,000. Three lines met or beat their target.' }] };
    b.doc = { ...b.doc, blocks: b.doc.blocks.flatMap((x) => (x === split[0] ? [joined] : split.includes(x as Para) ? [] : [x])) };
    expect(b.check('join').msg).toContain('Show/Hide');
    b.cmd('marks', 'on');
    expect(b.check('join').pass).toBe(true);

    // Page break instead of empty paragraphs.
    const blanks = (x: Block) => x.k === 'p' && !x.list && !textOf(x.runs).trim();
    expect(b.check('break').pass).toBe(false);
    const ai = b.doc.blocks.findIndex((x) => x.k === 'p' && textOf(x.runs).startsWith('Appendix'));
    b.doc = { ...b.doc, blocks: [...b.doc.blocks.slice(0, ai).filter((x) => !blanks(x)), { k: 'pb' }, ...b.doc.blocks.slice(ai)] };
    expect(b.check('break').pass).toBe(true);

    // Clear the pasted note.
    b.paras(b.text('Note from Kasun'), (p) => ({ ...p, runs: [{ t: textOf(p.runs) }] }));
    expect(b.check('clear').pass).toBe(true);

    // Replace without whole words breaks Line 10; with whole words it passes.
    const before = b.doc;
    b.replace('Line 1', 'L01', false);
    expect(b.check('replace').msg).toContain('L010');
    b.doc = before;
    b.replace('Line 1', 'L01');
    expect(b.check('replace').pass).toBe(true);

    expect(b.check('spell').pass).toBe(false);
    b.fixSpelling();
    expect(b.check('spell').pass).toBe(true);

    b.answerAll('listen');
    expect(b.check('listen').pass).toBe(false);
    b.cmd('readAloud');
    expect(b.check('listen').pass).toBe(true);
  });
});

describe('module w3', () => {
  it('passes when the learner does each task', () => {
    const b = new Doc(mod('w3'));
    b.styles();
    expect(b.check('styles').pass).toBe(true);

    const hi = headings(b.doc.blocks).find((h) => h.text === 'Highlights')!;
    const out = headings(b.doc.blocks).find((h) => h.text === 'Output by line')!;
    expect(b.check('move').pass).toBe(false);
    b.doc = moveSection(b.doc, hi.index, out.index);
    expect(b.check('move').pass).toBe(true);

    expect(b.check('spacing').pass).toBe(false);
    b.spacing();
    expect(b.check('spacing').pass).toBe(true);

    b.paras((p) => /^(Line 3 beat|L01 and Line 5|No safety|Line 10,)/.test(textOf(p.runs)), (p) => ({ ...p, list: { type: 'bullet', level: 0 } }));
    expect(b.check('lists').msg).toContain('numbered');
    b.paras((p) => /^(Run the changeover|Copy the L01|Review the Line 2)/.test(textOf(p.runs)), (p) => ({ ...p, list: { type: 'number', level: 0 } }));
    expect(b.check('lists').pass).toBe(true);

    b.paras(b.text('Output for the month'), (p) => {
      const t = textOf(p.runs);
      const runs: Run[] = [];
      let rest = t;
      for (const f of ['57,650', '58,000', '6.5 hours']) {
        const i = rest.indexOf(f);
        runs.push({ t: rest.slice(0, i) }, { t: f, b: true });
        rest = rest.slice(i + f.length);
      }
      runs.push({ t: rest });
      return { ...p, runs };
    });
    expect(b.check('bold').pass).toBe(true);
    b.answerAll('quiz');
    expect(b.check('quiz').pass).toBe(true);
  });
});

describe('module w4', () => {
  it('passes when the learner does each task', () => {
    const b = new Doc(mod('w4'));
    const t = outputTable();
    b.insertAfter((x) => x.k === 'p' && textOf(x.runs).startsWith('L05:'), { ...t, rows: t.rows.map((r) => r.map((c) => ({ ...c, align: undefined }))) });
    expect(b.check('table').msg).toContain('Right-align');
    b.doc = { ...b.doc, blocks: b.doc.blocks.map((x) => (x.k === 'table' ? t : x)) };
    expect(b.check('table').pass).toBe(true);
    expect(t.rows[0].map((c) => textOf(c.runs))).toEqual(TABLE_HEAD);
    expect(t.rows.length).toBe(FIGURES.length + 1);

    b.insertAfter((x) => x.k === 'table', { k: 'img', pic: 'chart', alt: '', wrap: 'square', w: 50 });
    expect(b.check('picture').msg).toContain('In Line');
    b.doc = { ...b.doc, blocks: b.doc.blocks.map((x) => (x.k === 'img' ? { ...x, wrap: 'inline', alt: 'Bar chart of output by line' } : x)) };
    expect(b.check('picture').pass).toBe(true);

    b.doc = { ...b.doc, page: { size: 'A4', margins: 'normal', landscape: false } };
    expect(b.check('page').pass).toBe(true);

    b.doc = { ...b.doc, header: [{ t: 'Line Output Report – Nov 2026' }], footer: [{ t: 'Page ' }, { t: '', field: 'page' }, { t: ' of ' }, { t: '', field: 'pages' }] };
    expect(b.check('hf').pass).toBe(true);

    b.insertAfter((x) => x.k === 'p' && textOf(x.runs).startsWith('Prepared'), { k: 'toc', entries: [] });
    b.doc = { ...b.doc, blocks: b.doc.blocks.map((x) => (x.k === 'toc' ? { k: 'toc', entries: buildToc(b.doc) } : x)) };
    expect(b.check('toc').msg).toContain('rename');
    b.paras((p) => textOf(p.runs) === 'Sign-off', (p) => ({ ...p, runs: [{ t: 'Approval' }] }));
    expect(b.check('toc').msg).toContain('Update Table');
    b.doc = { ...b.doc, blocks: b.doc.blocks.map((x) => (x.k === 'toc' ? { k: 'toc', entries: buildToc(b.doc) } : x)) };
    expect(b.check('toc').msg).toContain('Update Table');
    b.cmd('tocUpdate');
    expect(b.check('toc').pass).toBe(true);
    b.answerAll('quiz');
    expect(b.check('quiz').pass).toBe(true);
  });
});

describe('module w5', () => {
  it('passes when the learner does each task', () => {
    const b = new Doc(mod('w5'));
    // A comment with an @mention on "6.5 hours" in Downtime.
    b.paras(b.text('Line 2 lost 6.5 hours'), (p) => {
      const t = p.runs[0].t;
      const i = t.indexOf('6.5 hours');
      return { ...p, runs: [{ t: t.slice(0, i) }, { t: '6.5 hours', cm: 'cX' }, { t: t.slice(i + 9) }, ...p.runs.slice(1)] };
    });
    b.doc = { ...b.doc, comments: [...b.doc.comments, { id: 'cX', author: 'You', text: 'can you confirm?', replies: [], resolved: false }] };
    expect(b.check('comment').msg).toContain('@');
    b.doc = { ...b.doc, comments: b.doc.comments.map((c) => (c.id === 'cX' ? { ...c, text: '@Kasun Perera can you confirm?' } : c)) };
    expect(b.check('comment').pass).toBe(true);

    b.doc = { ...b.doc, comments: b.doc.comments.map((c) => (c.id === 'c1' ? { ...c, replies: [{ author: 'You', text: 'Added.' }] } : c)) };
    expect(b.check('reply').msg).toContain('resolve');
    b.doc = { ...b.doc, comments: b.doc.comments.map((c) => (c.id === 'c1' ? { ...c, resolved: true } : c)) };
    expect(b.check('reply').pass).toBe(true);

    // Untracked fix doesn't count; tracked one does.
    const before = b.doc;
    b.replace('57,560', '57,650', false);
    expect(b.check('track').msg).toContain('tracked');
    b.doc = { ...before, track: true };
    b.replace('57,560', '57,650', false);
    expect(b.check('track').pass).toBe(true);

    expect(b.check('kasun').pass).toBe(false);
    b.doc = settleRevisions(b.doc, true, 'Kasun Perera');
    expect(b.check('kasun').pass).toBe(true);
    expect(revisions(b.doc).filter((r) => r.author === 'You').length).toBe(2);

    b.cmd('share', 'edit|people|Partner');
    expect(b.check('share').msg).toContain('Can view');
    b.cmd('share', 'view|people|Partner');
    expect(b.check('share').pass).toBe(true);

    b.cmd('accessibility');
    expect(b.check('access').pass).toBe(false);
    b.doc = { ...b.doc, blocks: b.doc.blocks.map((x) => (x.k === 'img' ? { ...x, alt: 'Output chart by line' } : x.k === 'table' ? { ...x, header: true } : x)) };
    expect(b.check('access').pass).toBe(true);

    const pages = pageLayout(b.doc).pages;
    b.cmd('pdf', 'all');
    expect(b.check('pdf').pass).toBe(false);
    b.cmd('pdf', pages > 2 ? `2-${pages}` : '2');
    expect(b.check('pdf').pass).toBe(true);
  });
});

describe('module w6', () => {
  it('passes when the learner does each task', () => {
    const b = new Doc(mod('w6'));
    b.styles();
    b.spacing();
    expect(b.check('styles').pass).toBe(true);

    b.fixSpelling();
    b.replace('Line 1', 'L01');
    expect(b.check('clean').pass).toBe(true);

    b.insertAfter((x) => x.k === 'p' && textOf(x.runs).startsWith('L05:'), outputTable(), { k: 'img', pic: 'gear', alt: 'Gear icon for the plan', wrap: 'inline', w: 12 });
    b.paras((p) => /^(Line 3 beat|L01 and Line 5|No safety|Line 10,)/.test(textOf(p.runs)), (p) => ({ ...p, list: { type: 'bullet', level: 0 } }));
    b.paras((p) => /^(Run the changeover|Copy the L01|Review the Line 2)/.test(textOf(p.runs)), (p) => ({ ...p, list: { type: 'number', level: 0 } }));
    expect(b.check('visuals').pass).toBe(true);

    b.doc = {
      ...b.doc,
      page: { size: 'A4', margins: 'normal', landscape: false },
      header: [{ t: TITLE }],
      footer: [{ t: 'Page ' }, { t: '', field: 'page' }, { t: ' of ' }, { t: '', field: 'pages' }],
    };
    b.insertAfter((x) => x.k === 'p' && textOf(x.runs).startsWith('Prepared'), { k: 'toc', entries: [] });
    b.doc = { ...b.doc, blocks: b.doc.blocks.map((x) => (x.k === 'toc' ? { k: 'toc', entries: buildToc(b.doc) } : x)) };
    expect(b.check('layout').pass).toBe(true);

    b.doc = { ...b.doc, comments: [{ id: 'c9', author: 'You', text: '@Rania please check', replies: [], resolved: false }] };
    b.cmd('track', 'on');
    b.doc = { ...b.doc, track: true };
    b.replace('Factory Manager', 'factory manager', false);
    expect(b.check('review').pass).toBe(false);
    b.cmd('accept', 'allStop');
    b.doc = { ...settleRevisions(b.doc, true), track: false };
    expect(b.check('review').pass).toBe(true);

    b.cmd('accessibility');
    expect(b.check('final').msg).toContain('PDF');
    b.cmd('pdf', 'all');
    expect(b.check('final').pass).toBe(true);
  });
});
