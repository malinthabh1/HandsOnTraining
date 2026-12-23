/** The practice documents of the intermediate Word course: a monthly production report, a letter and a form. */
import type { WordCtx } from '../word/ctx';
import { buildToc, li, newDoc, paras, sections, textOf, type Block, type CellData, type Para, type TableBlock, type WordDoc } from '../word/model';
import { captions, staleFields } from '../word/plus';
import type { CheckResult } from './types';
import { B, CHANGEOVER, DOWNTIME, FIGURES, H1, H2, HIGHLIGHTS, outputTable, PLAN, SIGNOFF, SUMMARY, T } from './wordData';

export const REPORT = 'Monthly Production Report – November 2026';
export const no = (msg: string): CheckResult => ({ pass: false, msg });
export const yes: CheckResult = { pass: true };

export const did = (ctx: WordCtx, name: string, test: (d: string) => boolean = () => true) => ctx.log.some((e) => e.type === 'cmd' && e.name === name && test(e.detail ?? ''));

export const NOTES = ['Note: output counts finished pieces that passed final inspection.', 'Note: downtime under 10 minutes is not recorded.', 'Note: December targets are set on the first working day.'];

const cell = (t: string, right = false): CellData => ({ runs: t ? [{ t }] : [], ...(right ? { align: 'right' as const } : {}) });

/** Daily output: ten columns, so it needs a landscape page. */
export function wideTable(): TableBlock {
  const days = ['2 Nov', '3 Nov', '4 Nov', '5 Nov', '6 Nov', '9 Nov', '10 Nov', '11 Nov', '12 Nov'];
  return {
    k: 'table',
    header: true,
    banded: true,
    tstyle: 'grid',
    rows: [
      ['Line', ...days].map((d, i) => cell(d, i > 0)),
      ...FIGURES.map(([l], r) => [cell(l), ...days.map((_, i) => cell(String(520 + ((r * 37 + i * 23) % 90)), true))]),
    ],
  };
}

export const headTable = (): TableBlock => ({
  k: 'table',
  header: true,
  banded: false,
  tstyle: 'grid',
  rows: [['Department', 'People'], ['Cutting', '42'], ['Sewing', '215'], ['Finishing', '58']].map((r) => r.map((t, i) => cell(t, i > 0))),
});

export const DAILY = 'Daily output';
export const REF_TEXT = 'The day-by-day figures are in [table].';

/** The report body, from Summary on. */
export function reportBody(o: { notes?: boolean; tables?: boolean } = {}): Block[] {
  return [
    H1('Summary'),
    B(SUMMARY),
    ...(o.notes ? [B(NOTES[0])] : []),
    ...(o.tables ? [B('People at work in each department at the end of the month:'), headTable() as Block] : []),
    H1('Highlights'),
    ...HIGHLIGHTS.map((h) => li(h)),
    H1('Output by line'),
    B('Output against target for each line.'),
    outputTable(),
    ...(o.tables ? [B(REF_TEXT)] : []),
    H1('Issues and actions'),
    H2('Downtime'),
    B(DOWNTIME),
    ...(o.notes ? [B(NOTES[1])] : []),
    H2('Changeovers'),
    B(CHANGEOVER),
    ...(o.tables ? [H1(DAILY), B('Pieces per line for the first nine working days.'), wideTable() as Block] : []),
    H1('Plan for December'),
    ...PLAN.map((x) => li(x, 'number')),
    ...(o.notes ? [B(NOTES[2])] : []),
    H1('Sign-off'),
    B(SIGNOFF),
  ];
}

export const cover = (): Block[] => [T(REPORT), B('Production Planning'), B('Prepared for the monthly management meeting.')];

export const desk = (name: string, blocks: Block[], extra: Partial<WordDoc> = {}): WordDoc => newDoc(blocks, { name, desktop: true, cloud: true, autosave: true, kind: 'docx', ...extra });

export const withToc = (doc: WordDoc): WordDoc => ({ ...doc, blocks: doc.blocks.map((b) => (b.k === 'toc' && !b.of ? { ...b, entries: buildToc(doc) } : b)) });

/** Index of a heading by its text. */
export const headAt = (doc: WordDoc, text: string) => doc.blocks.findIndex((b) => b.k === 'p' && b.style.startsWith('Heading') && textOf(b.runs).trim() === text);

export const secOf = (doc: WordDoc, i: number) => sections(doc).findIndex((s) => i >= s.from && i <= s.to);

/** The first table after a heading. */
export function tableAfter(doc: WordDoc, head: string): { t: TableBlock; i: number } | null {
  const at = headAt(doc, head);
  if (at < 0) return null;
  const i = doc.blocks.findIndex((b, k) => k > at && b.k === 'table');
  return i < 0 ? null : { t: doc.blocks[i] as TableBlock, i };
}

/** The caption directly above or below a block. */
export const captionOf = (doc: WordDoc, i: number, label: string) => captions(doc).find((c) => c.label === label && Math.abs(c.index - i) === 1);

export const checkFresh = (doc: WordDoc): CheckResult => (staleFields(doc).length ? no('Some fields are out of date. Press Ctrl + A, then F9 (or References › Update All Fields).') : yes);

export const paraWith = (doc: WordDoc, s: string): Para | undefined => paras(doc).find((p) => textOf(p.runs).includes(s));
