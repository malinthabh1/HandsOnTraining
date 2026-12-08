/**
 * The practice document of the Word course: one realistic monthly line output report, given to
 * each module at the stage that module works on, plus the checks the modules share.
 */
import { findPara, formatted, norm, wcmds, type WordCtx } from '../word/ctx';
import { buildToc, headings, li, p, paras, textOf, type Block, type Para, type Run, type TableBlock, type WordDoc } from '../word/model';
import type { CheckResult } from './types';

export const TITLE = 'Line Output Report – November 2026';

/** Line, output, target, % of target */
export const FIGURES: [string, string, string, string][] = [
  ['L01', '12,170', '12,000', '101.4%'],
  ['L02', '9,950', '11,000', '90.5%'],
  ['L03', '12,800', '12,000', '106.7%'],
  ['L04', '11,630', '12,000', '96.9%'],
  ['L05', '11,100', '11,000', '100.9%'],
];
export const TABLE_HEAD = ['Line', 'Output', 'Target', '% of target'];

export const H1S = ['Summary', 'Highlights', 'Output by line', 'Issues and actions', 'Plan for December', 'Sign-off'];
export const H2S = ['Downtime', 'Changeovers'];

export const SUMMARY = 'Output for the month was 57,650 pieces, slightly below the target of 58,000. Three lines met or beat their target. Line 2 lost 6.5 hours to machine downtime, and a slow style changeover on Line 4 cost most of a shift.';
export const HIGHLIGHTS = [
  'Line 3 beat its target by 6.7% (12,800 pieces).',
  'Line 1 and Line 5 met their targets.',
  'No safety incidents were reported this month.',
  'Line 10, the new sample line, ran its first trial order.',
];
export const OUTPUT_INTRO = 'Output against target for each line. Line 1 was steady all month.';
export const FIG_LINES = FIGURES.map(([l, o, t, pc]) => `${l}: ${o} pieces against a target of ${t} (${pc})`);
export const DOWNTIME = 'Line 2 lost 6.5 hours to machine downtime on 4 November when a feeder motor failed. Maintenance received a new motor the same day and has added it to the weekly check.';
export const CHANGEOVER = 'The style changeover on Line 4 took longer than planned because two operators were on leave. Action: the IE team will trial a changeover checklist.';
export const PLAN = ['Run the changeover checklist on Line 4.', 'Copy the Line 1 changeover method to Line 4.', 'Review the Line 2 target and the leave schedule with planning.'];
export const SIGNOFF = 'Prepared by Production Planning. Reviewed by the Factory Manager.';

export const T = (s: string) => p(s, 'Title');
export const H1 = (s: string) => p(s, 'Heading 1');
export const H2 = (s: string) => p(s, 'Heading 2');
/** Body text with 6 pt after, the habit the course teaches. */
export const B = (s: string, after = 6) => p(s, 'Normal', { after });

export function outputTable(): TableBlock {
  const cell = (t: string, right = false) => ({ runs: [{ t }], ...(right ? { align: 'right' as const } : {}) });
  return {
    k: 'table',
    header: true,
    banded: true,
    tstyle: 'grid',
    rows: [TABLE_HEAD.map((h, i) => cell(h, i > 0)), ...FIGURES.map((r) => r.map((v, i) => cell(v, i > 0)))],
  };
}

/** The finished report body (from Summary on), as modules 4 and 5 start from it. */
export function finishedBody(opts: { summary?: string; table?: boolean; figures?: boolean } = {}): Block[] {
  return [
    H1('Summary'),
    B(opts.summary ?? SUMMARY),
    H1('Highlights'),
    ...HIGHLIGHTS.map((h) => li(h)),
    H1('Output by line'),
    B(OUTPUT_INTRO.replace('Line 1', 'L01')),
    ...(opts.figures ? FIG_LINES.map((f) => B(f, 0)) : []),
    ...(opts.table ? [outputTable() as Block] : []),
    H1('Issues and actions'),
    H2('Downtime'),
    B(DOWNTIME),
    H2('Changeovers'),
    B(CHANGEOVER),
    H1('Plan for December'),
    ...PLAN.map((x) => li(x.replace('Line 1', 'L01'), 'number')),
    H1('Sign-off'),
    B(SIGNOFF),
  ];
}

/* ------------------------------------------------------------------ checks */

const fail = (msg: string): CheckResult => ({ pass: false, msg });
export const ok: CheckResult = { pass: true };

export const paraText = (b: Para) => norm(textOf(b.runs));

/** Title, Heading 1 and Heading 2 on the right paragraphs. */
export function checkStyles(doc: WordDoc): CheckResult {
  const t = findPara(doc, /^\s*Line Output Report/);
  if (!t) return fail('The report title is missing. Undo or reset the document.');
  if (t.style !== 'Title') return fail('Apply the Title style to the report title (first line).');
  for (const h of H1S) {
    const b = paras(doc).find((x) => paraText(x) === h || paraText(x).startsWith(`${h} `));
    if (!b) return fail(`Can't find the “${h}” heading. Keep its text as it is.`);
    if (b.style !== 'Heading 1') return fail(`“${h}” should be Heading 1.`);
  }
  for (const h of H2S) {
    const b = paras(doc).find((x) => paraText(x) === h);
    if (!b) return fail(`Can't find the “${h}” heading. Keep its text as it is.`);
    if (b.style !== 'Heading 2') return fail(`“${h}” should be Heading 2: it is a sub-section of Issues and actions.`);
  }
  return ok;
}

/** No empty paragraphs, and body paragraphs have 6 pt after. */
export function checkSpacing(doc: WordDoc): CheckResult {
  const ps = paras(doc);
  for (let i = 0; i < doc.blocks.length; i++) {
    const b = doc.blocks[i];
    if (b.k !== 'p' || b.list || textOf(b.runs).trim()) continue;
    const prev = [...doc.blocks.slice(0, i)].reverse().find((x): x is Para => x.k === 'p' && !!textOf(x.runs).trim());
    return fail(prev ? `There is still an empty paragraph after “${short(paraText(prev))}”. Delete it: spacing comes from Space After.` : 'There is still an empty paragraph at the top. Delete it.');
  }
  const body = ps.filter((b) => b.style === 'Normal' && !b.list && textOf(b.runs).trim());
  const bad = body.find((b) => (b.after ?? 0) !== 6);
  if (bad) return fail(`“${short(paraText(bad))}” needs 6 pt space after. Select the body text, then Layout › Spacing After: 6 pt.`);
  return ok;
}

export const short = (s: string) => (s.length > 40 ? `${s.slice(0, 38).trimEnd()}…` : s);

/** The paragraphs whose text starts as given are list items of this type. */
export function checkList(doc: WordDoc, items: string[], type: 'bullet' | 'number'): CheckResult {
  for (const it of items) {
    const b = paras(doc).find((x) => paraText(x).startsWith(it.slice(0, 14)));
    if (!b) return fail(`Can't find “${short(it)}”. Undo if you deleted it.`);
    if (b.list?.type !== type) return fail(`“${short(it)}” should be in a ${type === 'bullet' ? 'bulleted' : 'numbered'} list.`);
  }
  return ok;
}

/** The headings of the doc as text. */
export const headTexts = (doc: WordDoc) => headings(doc.blocks).map((h) => h.text);

/** The Output by line table: four columns, header row, the five lines, numbers right-aligned. */
export function checkTable(doc: WordDoc, strict = true): CheckResult {
  const at = doc.blocks.findIndex((b) => b.k === 'p' && b.style === 'Heading 1' && paraText(b) === 'Output by line');
  if (at < 0) return fail('Keep the “Output by line” heading: the table goes under it.');
  let end = at + 1;
  while (end < doc.blocks.length && !(doc.blocks[end].k === 'p' && (doc.blocks[end] as Para).style === 'Heading 1')) end++;
  const t = doc.blocks.slice(at + 1, end).find((b): b is TableBlock => b.k === 'table');
  if (!t) return fail('Insert a table under “Output by line” (Insert › Table, 4 columns × 6 rows).');
  const cols = t.rows[0]?.length ?? 0;
  if (cols !== 4) return fail(`The table should have 4 columns (it has ${cols}).`);
  const rows = t.rows.filter((r) => r.some((c) => textOf(c.runs).trim()));
  if (rows.length < 6) return fail(`Type the header row and the five lines: the table has ${rows.length} filled row${rows.length === 1 ? '' : 's'} so far.`);
  const cellT = (r: number, c: number) => norm(textOf(rows[r][c].runs)).toLowerCase();
  const head = TABLE_HEAD.findIndex((h, i) => cellT(0, i) !== h.toLowerCase());
  if (head >= 0) return fail(`The first row should be the headings: Line, Output, Target, % of target (check “${TABLE_HEAD[head]}”).`);
  for (let r = 0; r < FIGURES.length; r++) {
    for (let c = 0; c < 4; c++) {
      if (!rows[r + 1]) return fail(`Row ${r + 2} is missing.`);
      const want = FIGURES[r][c].toLowerCase();
      if (cellT(r + 1, c) !== want) return fail(`Row ${r + 2}, column ${c + 1} should be ${FIGURES[r][c]} (it shows “${cellT(r + 1, c) || 'nothing'}”).`);
    }
  }
  if (!t.header) return fail('Tick Header Row in Table Design.');
  if (strict) {
    const left = rows.slice(1).some((r) => r.slice(1).some((c) => c.align !== 'right'));
    if (left) return fail('Right-align the numbers (Output, Target and % columns) so the digits line up.');
  }
  return ok;
}

/** A picture in line with text, with alt text. */
export function checkPicture(doc: WordDoc): CheckResult {
  const imgs = doc.blocks.filter((b) => b.k === 'img');
  if (!imgs.length) return fail('Insert a picture or an icon (Insert › Pictures › Stock Images, or Insert › Icons).');
  const good = imgs.find((b) => b.k === 'img' && b.wrap === 'inline' && b.alt.trim().length >= 8);
  if (good) return ok;
  const pic = imgs[0] as Extract<Block, { k: 'img' }>;
  if (pic.wrap !== 'inline') return fail('Set the picture to In Line with Text (Layout Options or Picture Format › Wrap Text).');
  return fail('Add alt text that describes the picture: right-click it, or Picture Format › Alt Text (at least a few words).');
}

export function checkHeaderFooter(doc: WordDoc, title = true): CheckResult {
  const h = norm(doc.header.map((r) => r.t).join(''));
  if (!h) return fail('Add a header: Insert › Header, or double-click the top margin, and type the report title.');
  if (title && !/line output report/i.test(h)) return fail('The header should show the report title: Line Output Report – Nov 2026.');
  const f = doc.footer;
  const hasPage = f.some((r) => r.field === 'page');
  const hasPages = f.some((r) => r.field === 'pages');
  if (!hasPage || !hasPages) return fail('Add Page X of Y to the footer: Insert › Page Number › Page X of Y.');
  return ok;
}

/** A contents block near the top whose entries match the headings now. */
export function checkToc(doc: WordDoc): CheckResult {
  const at = doc.blocks.findIndex((b) => b.k === 'toc');
  if (at < 0) return fail('Insert a table of contents under the title: References › Table of Contents.');
  const firstH1 = doc.blocks.findIndex((b) => b.k === 'p' && b.style === 'Heading 1');
  if (firstH1 >= 0 && at > firstH1) return fail('Put the table of contents near the top, before the first heading (under the title).');
  const toc = doc.blocks[at] as Extract<Block, { k: 'toc' }>;
  const want = buildToc(doc).map((e) => e.text);
  const have = toc.entries.map((e) => e.text);
  if (want.join('|') !== have.join('|')) return fail('The contents don’t match the headings any more. Click References › Update Table.');
  return ok;
}

/** Everything in the doc as runs, so a check can look for formatting of a phrase. */
export function phraseIs(doc: WordDoc, phrase: string, test: (r: Run) => boolean): boolean {
  const b = paras(doc).find((x) => textOf(x.runs).includes(phrase));
  return !!b && formatted(b.runs, phrase, test);
}

/** Pages covered by a print range such as "2-4" or "2,3". */
export function pagesOf(range: string, total: number): Set<number> {
  if (range === 'all') return new Set(Array.from({ length: total }, (_, i) => i + 1));
  const out = new Set<number>();
  range.split(',').forEach((part) => {
    const [a, b] = part.split('-').map(Number);
    for (let i = a; i <= (b || a); i++) out.add(i);
  });
  return out;
}

export const ran = (ctx: WordCtx, name: string, detail?: (d: string) => boolean) => wcmds(ctx.log, name).some((e) => !detail || detail(e.detail ?? ''));
