import { describe, expect, it } from 'vitest';
import { makeWordCtx, type WordEvent } from '../word/ctx';
import { blocksHtml } from '../word/html';
import { headings, moveSection, p, paras, replaceAll, sections, settleRevisions, textOf, type Block, type Run, type TableBlock, type WordDoc } from '../word/model';
import { captionPara, captions, cellText, compareParas, controls, ctlArg, ifArg, insertBreak, LIST, mergedLetters, mergeValue, removeComments, renumber, replaceSmart, sectionAt, setSection, sortTable, staleFields, textToTable, updateFields } from '../word/plus';
import { matchStyle, saveStyle } from '../word/plusRun';
import { WORDI } from '.';
import type { WordModule } from './types';
import { DAILY, headAt, NOTES, tableAfter } from './wiData';

const mod = (id: string) => WORDI.find((m) => m.id === id)!;

/** A learner working through a module, model-level, with the same functions the editor calls. */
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
    return this.m.tasks.find((x) => x.id === id)!.check(makeWordCtx(this.doc, this.log, this.answers));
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
  blocks(fn: (b: Block, i: number) => Block) {
    this.doc = { ...this.doc, blocks: this.doc.blocks.map(fn) };
  }
  brk(head: string) {
    this.doc = insertBreak(this.doc, headAt(this.doc, head), 'next');
  }
  sec(head: string | number, patch: Parameters<typeof setSection>[2]) {
    this.doc = setSection(this.doc, typeof head === 'number' ? head : sectionAt(this.doc, headAt(this.doc, head)), patch);
  }
  caption(head: string, id: string, text: string) {
    const t = tableAfter(this.doc, head)!;
    this.doc = renumber({ ...this.doc, blocks: [...this.doc.blocks.slice(0, t.i), captionPara('Table', id, text), ...this.doc.blocks.slice(t.i)] });
  }
  /** Put a field in place of some text. */
  field(mark: string, r: Run) {
    this.blocks((b) => {
      if (b.k !== 'p' || !textOf(b.runs).includes(mark)) return b;
      return {
        ...b,
        runs: b.runs.flatMap((x) => {
          const i = x.t.indexOf(mark);
          return i < 0 ? [x] : [{ ...x, t: x.t.slice(0, i) }, r, { ...x, t: x.t.slice(i + mark.length) }].filter((y) => y.t || y.field);
        }),
      };
    });
  }
  /** Add a field at the end of the line that starts with this. */
  append(start: string, r: Run) {
    this.blocks((b) => (b.k === 'p' && textOf(b.runs).startsWith(start) ? { ...b, runs: [...b.runs, r] } : b));
  }
}

describe('Word Intermediate course', () => {
  it('has six modules in order', () => {
    expect(WORDI.map((m) => [m.id, m.num, m.available])).toEqual([1, 2, 3, 4, 5, 6].map((n) => [`wi${n}`, n, true]));
  });

  it('starts with nothing done, and every check says what to do', () => {
    for (const m of WORDI)
      for (const t of m.tasks) {
        const r = t.check(makeWordCtx(m.build(), [], {}));
        expect(r.pass, `${m.id}.${t.id}`).toBe(false);
        expect(r.msg, `${m.id}.${t.id}`).toBeTruthy();
      }
  });

  it('every practice document can be drawn', () => {
    for (const m of WORDI) expect(blocksHtml(m.build().blocks).length, m.id).toBeGreaterThan(200);
  });

  it('wi1: styles and templates', () => {
    const d = new Doc(mod('wi1'));
    d.doc = saveStyle(d.doc, 'Heading 1', { size: 18, b: true, keepNext: true });
    d.ok('modify');
    const at = headAt(d.doc, 'Downtime');
    d.blocks((b, i) => (i === at && b.k === 'p' ? { ...b, runs: b.runs.map((r) => ({ ...r, i: true, color: '#ed7d31' })) } : b));
    d.doc = matchStyle(d.doc, at, 'Heading 2')!;
    d.cmd('styleMatch', 'Heading 2');
    d.ok('match');
    d.doc = saveStyle(d.doc, 'Note', { based: 'Normal', next: 'Normal', i: true, color: '#595959' });
    d.ok('note');
    d.blocks((b) => (b.k === 'p' && NOTES.includes(textOf(b.runs)) ? { ...b, cs: 'Note' } : b));
    d.no('apply', /F4/);
    d.cmd('repeat', 'style');
    d.ok('apply');
    d.doc = { ...d.doc, numbered: true };
    d.no('number', /Move/);
    d.doc = moveSection(d.doc, headAt(d.doc, 'Issues and actions'), headAt(d.doc, 'Output by line'));
    d.ok('number');
    d.doc = { ...d.doc, theme: 'Company', kind: 'dotx', name: 'Monthly report template' };
    d.ok('theme');
    d.ok('template');
    d.answerAll('quiz');
    d.ok('quiz');
  });

  const longDoc = (d: Doc) => {
    d.brk(DAILY);
    d.brk('Plan for December');
    d.sec(DAILY, { landscape: true });
    d.brk('Summary');
    d.sec(0, { fmt: 'i' });
    d.sec('Summary', { fmt: '1', start: 1 });
    d.sec(0, { first: true });
  };

  it('wi2: long documents', () => {
    const d = new Doc(mod('wi2'));
    longDoc(d);
    d.ok('sections');
    d.ok('numbers');
    expect(sections(d.doc)).toHaveLength(4);
    d.sec('Summary', { link: false, header: [{ t: '', field: 'styleref' }] });
    d.ok('headers');
    d.caption('Output by line', 'a', 'Output by line');
    d.caption(DAILY, 'b', 'Daily output');
    d.ok('captions');
    d.field('[table]', { t: 'Table 2', field: 'ref', arg: 'a|label' });
    d.no('xref', /another table/);
    d.blocks((b) => (b.k === 'p' ? { ...b, runs: b.runs.map((r) => (r.field === 'ref' ? { ...r, arg: 'b|label' } : r)) } : b));
    d.ok('xref');
    d.caption('Summary', 'c', 'People by department');
    d.no('update', /out of date/);
    d.doc = updateFields(d.doc);
    d.ok('update');
    expect(paras(d.doc).some((x) => textOf(x.runs) === 'The day-by-day figures are in Table 3.')).toBe(true);
    const at = d.doc.blocks.findIndex((b) => b.k === 'toc');
    d.doc = { ...d.doc, blocks: [...d.doc.blocks.slice(0, at + 1), { k: 'toc', of: 'Table', entries: [] }, ...d.doc.blocks.slice(at + 1)] };
    d.doc = updateFields(d.doc);
    d.ok('lists');
    d.field('feeder motor', { t: 'feeder motor' });
    d.append('Line 2 lost 6.5 hours', { t: '1', field: 'fn', arg: 'The motor that moves fabric.' });
    d.ok('footnote');
    d.answerAll('quiz');
    d.ok('quiz');
    for (const id of ['sections', 'numbers', 'headers', 'captions', 'xref', 'update', 'lists']) d.ok(id);
  });

  it('wi3: tables, graphics and fields', () => {
    const d = new Doc(mod('wi3'));
    const from = d.doc.blocks.findIndex((b) => b.k === 'p' && textOf(b.runs).startsWith('Reason\t'));
    d.doc = textToTable(d.doc, from, from + 5);
    d.ok('convert');
    const table = (fn: (t: TableBlock) => TableBlock, head: string) => {
      const { i } = tableAfter(d.doc, head)!;
      d.blocks((b, k) => (k === i ? fn(b as TableBlock) : b));
    };
    table((t) => sortTable(t, 1, true), 'Reasons for lost time');
    expect(cellText(tableAfter(d.doc, 'Reasons for lost time')!.t, 1, 0)).toBe('Machine downtime');
    d.no('sort', /Total/);
    table((t) => ({ ...t, rows: [...t.rows, [{ runs: [{ t: 'Total' }] }, { runs: [{ t: '0', field: 'formula', arg: '=SUM(ABOVE)' }] }, { runs: [] }]] }), 'Reasons for lost time');
    d.doc = updateFields(d.doc);
    d.ok('sort');
    table((t) => ({ ...t, repeat: true, noBreak: true, fit: true }), 'Stops in November');
    d.ok('long');
    d.blocks((b) => (b.k === 'img' ? { ...b, wrap: 'topBottom', pos: 'center', lock: true } : b));
    d.ok('picture');
    d.doc = { ...d.doc, footer: [{ t: '', field: 'filename' }, { t: ' ' }, { t: '', field: 'date' }] };
    d.cmd('codes', 'on');
    d.ok('fields');
    const sign = paras(d.doc).find((x) => textOf(x.runs).startsWith('Prepared by'))!;
    d.doc = { ...d.doc, parts: [{ name: 'signoff', blocks: [sign] }] };
    const e = headAt(d.doc, 'Second approval') + 1;
    d.blocks((b, i) => (i === e ? sign : b));
    d.ok('parts');
    d.append('Area:', { t: '', field: 'cc', arg: ctlArg({ type: 'list', title: 'Area', items: ['Cutting', 'Sewing', 'Finishing'] }) });
    d.append('Date:', { t: '', field: 'cc', arg: ctlArg({ type: 'date', title: 'Date' }) });
    d.append('Finding:', { t: '', field: 'cc', arg: ctlArg({ type: 'text', title: 'Finding' }) });
    d.append('Closed:', { t: '☐', field: 'cc', arg: ctlArg({ type: 'check', title: '' }) });
    expect(controls(d.doc)).toHaveLength(4);
    d.ok('form');
    d.doc = { ...d.doc, protect: 'forms' };
    d.no('protect', /area/);
    d.blocks((b) => (b.k === 'p' ? { ...b, runs: b.runs.map((r) => (r.field === 'cc' && r.t !== '☐' ? { ...r, t: r.arg!.includes('list') ? 'Sewing' : '3 Dec 2026' } : r)) } : b));
    d.ok('protect');
    d.ok('form');
  });

  it('wi4: mail merge', () => {
    const d = new Doc(mod('wi4'));
    d.doc = { ...d.doc, merge: { kind: 'letters', source: 'Line supervisors.xlsx', skip: [] } };
    d.ok('connect');
    d.doc = { ...d.doc, merge: { ...d.doc.merge!, skip: [4] } };
    d.ok('recipients');
    const f = (arg: string): Run => ({ t: '', field: 'merge', arg });
    d.field('[name]', f('FirstName'));
    d.field('[line]', f('Line'));
    d.field('[output]', f('Output'));
    d.field('[target]', f('Target'));
    d.field('[date]', f('ReviewDate'));
    d.ok('fields');
    d.no('switches', /12,170/);
    d.blocks((b) => (b.k === 'p' ? { ...b, runs: b.runs.map((r) => (r.arg === 'Output' || r.arg === 'Target' ? { ...r, arg: `${r.arg} \\# "#,##0"` } : r.arg === 'ReviewDate' ? { ...r, arg: 'ReviewDate \\@ "d MMMM yyyy"' } : r)) } : b));
    d.ok('switches');
    d.field('[result]', { t: '', field: 'if', arg: ifArg({ f: 'Output', op: '>', g: 'Target', a: 'Well done, target met.', b: 'Let us review the plan together.' }) });
    d.no('rule', /exactly/);
    d.blocks((b) => (b.k === 'p' ? { ...b, runs: b.runs.map((r) => (r.field === 'if' ? { ...r, arg: r.arg!.replace('">"', '">="') } : r)) } : b));
    d.ok('rule');
    ['Kasun', 'Rania', 'Nimal'].forEach((n) => d.cmd('preview', n));
    d.ok('preview');
    const letters = mergedLetters(d.doc);
    expect(letters).toHaveLength(4);
    expect(letters[1].paras.join('\n')).toContain('Output was 9,950 pieces against a target of 11,000.\nLet us review the plan together.\nWe will review the December plan with you on 1 December 2026.');
    d.cmd('finishMerge', '4');
    d.ok('finish');
    d.answerAll('quiz');
    d.ok('quiz');
    expect(mergeValue(LIST[0], 'Output')).toBe('12170');
  });

  it('wi5: review, protect and automate', () => {
    const d = new Doc(mod('wi5'));
    d.cmd('markupBy', 'Rania Haddad');
    d.doc = settleRevisions(d.doc, true, 'Rania Haddad');
    d.no('reviewer', /Kasun/);
    d.doc = settleRevisions(d.doc, false, 'Kasun Perera');
    d.ok('reviewer');
    const [a, b] = d.doc.others!;
    const diff = compareParas(a.paras, b.paras, 'x').flat();
    expect(diff.filter((r) => r.del).map((r) => r.t.trim())).toEqual(['30']);
    expect(diff.filter((r) => r.ins).map((r) => r.t.trim())).toEqual(['45', 'Tell planning when the line is running.']);
    d.cmd('compare', `${a.name}|${b.name}`);
    d.answerAll('compare');
    d.ok('compare');
    d.doc = replaceSmart(d.doc, '^p^p', '^p', {}).doc;
    d.doc = replaceSmart(d.doc, '  ', ' ', {}).doc;
    d.ok('spaces');
    d.doc = replaceSmart(d.doc, '([0-9]{1,2})/([0-9]{1,2})/([0-9]{4})', '\\2/\\1/\\3', { wild: true }).doc;
    d.ok('dates');
    d.doc = replaceSmart(d.doc, '', '', { hl: true, noHl: true }).doc;
    d.ok('highlight');
    d.doc = { ...d.doc, macros: [{ name: 'CleanLayout', key: 'Alt+1', steps: [{ name: 'selectAll' }, { name: 'after', arg: '6' }] }] };
    d.cmd('macroRun', 'CleanLayout');
    d.no('macro', /docm/);
    d.doc = { ...d.doc, kind: 'docm' };
    d.ok('macro');
    d.cmd('inspect');
    d.doc = { ...removeComments(d.doc), props: {} };
    d.ok('inspect');
    d.doc = { ...d.doc, protect: 'comments' };
    d.cmd('pdfBookmarks', 'all');
    d.ok('finish');
    for (const t of d.m.tasks) d.ok(t.id);
  });

  it('wi6: the final project', () => {
    const d = new Doc(mod('wi6'));
    d.doc = saveStyle(d.doc, 'Remark', { based: 'Normal', i: true });
    d.blocks((b) => (b.k === 'p' && NOTES.includes(textOf(b.runs)) ? { ...b, cs: 'Remark' } : b));
    d.doc = { ...d.doc, numbered: true, theme: 'Company' };
    d.doc = { ...d.doc, footer: [{ t: '', field: 'filename' }, { t: ' ' }, { t: '', field: 'date' }, { t: ' Page ' }, { t: '', field: 'page' }] };
    longDoc(d);
    const i = tableAfter(d.doc, DAILY)!.i;
    d.blocks((b, k) => (k === i ? { ...(b as TableBlock), repeat: true } : b));
    d.caption('Summary', 'a', 'People');
    d.caption('Output by line', 'b', 'Output');
    d.caption(DAILY, 'c', 'Daily output');
    d.field('[table]', { t: 'Table 3', field: 'ref', arg: 'c|label' });
    const at = d.doc.blocks.findIndex((b) => b.k === 'toc');
    d.doc = updateFields({ ...d.doc, blocks: [...d.doc.blocks.slice(0, at + 1), { k: 'toc', of: 'Table', entries: [] }, ...d.doc.blocks.slice(at + 1)] });
    d.append('Name:', { t: '', field: 'cc', arg: ctlArg({ type: 'text', title: '' }) });
    d.append('Date:', { t: '', field: 'cc', arg: ctlArg({ type: 'date', title: '' }) });
    d.append('Approved:', { t: '☐', field: 'cc', arg: ctlArg({ type: 'check', title: '' }) });
    d.cmd('compare', d.doc.others!.map((o) => o.name).join('|'));
    d.answerAll('compare');
    d.doc = { ...removeComments(d.doc), props: {}, label: 'Internal' };
    d.cmd('pdfBookmarks', 'all');
    for (const t of d.m.tasks) d.ok(t.id);
  });
});

describe('desktop features', () => {
  it('captions renumber, and references follow after an update', () => {
    const doc: WordDoc = { ...mod('wi1').build(), blocks: [captionPara('Table', 'x', 'One'), { ...p(''), runs: [{ t: 'See ' }, { t: 'Table 1', field: 'ref', arg: 'x|label' }] }] };
    const next = renumber({ ...doc, blocks: [captionPara('Table', 'y', 'New'), ...doc.blocks] });
    expect(captions(next).map((c) => c.n)).toEqual([1, 2]);
    expect(staleFields(next)).toEqual(['Table 1']);
    expect(staleFields(updateFields(next))).toEqual([]);
  });

  it('a new section starts linked to the one before and keeps its layout', () => {
    const base = mod('wi2').build();
    const doc = insertBreak(base, headAt(base, 'Highlights'), 'next');
    expect(sections(doc)[1].p.link).toBe(true);
    expect(headings(doc.blocks).length).toBe(headings(base.blocks).length);
  });

  it('wildcards swap month and day, and plain replace skips fields', () => {
    const doc: WordDoc = { ...mod('wi1').build(), blocks: [{ ...p(''), runs: [{ t: '1/2/2026 ' }, { t: '1/2/2026', field: 'date' }] }] };
    const r = replaceAll(doc, '([0-9]{1,2})/([0-9]{1,2})/([0-9]{4})', '\\2/\\1/\\3', { wild: true });
    expect(r.count).toBe(1);
    expect(textOf(paras(r.doc)[0].runs)).toBe('2/1/2026 1/2/2026');
  });
});
