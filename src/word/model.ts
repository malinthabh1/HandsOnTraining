/**
 * The practice document: a small model of a Word file (paragraphs with styles, lists, tables,
 * pictures, page breaks, a contents block, header and footer, comments and tracked changes).
 * The editor shows it as HTML in a contentEditable page and reads the page back into this model;
 * the course checks only ever look at the model.
 */

export type Style = 'Normal' | 'Title' | 'Heading 1' | 'Heading 2';
export type Align = 'left' | 'center' | 'right' | 'justify';

export interface Run {
  t: string;
  b?: boolean;
  i?: boolean;
  u?: boolean;
  /** Font colour, #rrggbb */
  color?: string;
  /** Highlight colour, #rrggbb */
  hl?: string;
  font?: string;
  /** Font size in points */
  size?: number;
  /** Tracked insertion by this author */
  ins?: string;
  /** Tracked deletion by this author */
  del?: string;
  /** Comment id this text is anchored to */
  cm?: string;
  /** A page-number field (header and footer) */
  field?: 'page' | 'pages';
}

export interface Para {
  k: 'p';
  style: Style;
  runs: Run[];
  align?: Align;
  /** Space after, in points */
  after?: number;
  /** Line spacing (1, 1.15, 1.5, 2) */
  line?: number;
  /** Left indent, in steps of 1.27 cm */
  indent?: number;
  list?: { type: 'bullet' | 'number'; level: number };
}

export interface CellData {
  runs: Run[];
  align?: Align;
}

export interface TableBlock {
  k: 'table';
  rows: CellData[][];
  header: boolean;
  banded: boolean;
  tstyle: 'grid' | 'plain' | 'accent';
  repeat?: boolean;
}

export interface PicBlock {
  k: 'img';
  pic: string;
  alt: string;
  wrap: 'inline' | 'square' | 'topBottom';
  /** Width as % of the text column */
  w: number;
}

export interface TocEntry {
  text: string;
  level: 1 | 2;
  page: number;
}

export interface TocBlock {
  k: 'toc';
  entries: TocEntry[];
}

export interface BreakBlock {
  k: 'pb';
}

export type Block = Para | TableBlock | PicBlock | TocBlock | BreakBlock;

export interface CommentData {
  id: string;
  author: string;
  text: string;
  replies: { author: string; text: string }[];
  resolved: boolean;
}

export interface PageSetup {
  size: 'A4' | 'Letter';
  margins: 'normal' | 'narrow' | 'wide';
  landscape: boolean;
}

export interface WordDoc {
  name: string;
  /** True once the file is saved to OneDrive */
  cloud: boolean;
  autosave: boolean;
  blocks: Block[];
  header: Run[];
  footer: Run[];
  page: PageSetup;
  comments: CommentData[];
  track: boolean;
}

/* ------------------------------------------------------------------ building */

export const p = (text: string, style: Style = 'Normal', extra: Partial<Para> = {}): Para => ({ k: 'p', style, runs: runsOf(text), ...extra });

/** Text with **bold** parts. */
export function runsOf(text: string): Run[] {
  if (!text) return [];
  const out: Run[] = [];
  text.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
    if (!part) return;
    if (part.startsWith('**')) out.push({ t: part.slice(2, -2), b: true });
    else out.push({ t: part });
  });
  return out;
}

export const li = (text: string, type: 'bullet' | 'number' = 'bullet', level = 0): Para => ({ k: 'p', style: 'Normal', runs: runsOf(text), list: { type, level } });

export function newDoc(blocks: Block[], extra: Partial<WordDoc> = {}): WordDoc {
  return {
    name: 'Document1',
    cloud: false,
    autosave: false,
    blocks,
    header: [],
    footer: [],
    page: { size: 'A4', margins: 'normal', landscape: false },
    comments: [],
    track: false,
    ...extra,
  };
}

/* ------------------------------------------------------------------- reading */

const sameFmt = (a: Run, b: Run) =>
  a.b === b.b && a.i === b.i && a.u === b.u && a.color === b.color && a.hl === b.hl && a.font === b.font && a.size === b.size && a.ins === b.ins && a.del === b.del && a.cm === b.cm && !a.field && !b.field;

/** Join neighbouring runs that look the same and drop empty ones. */
export function tidyRuns(runs: Run[]): Run[] {
  const out: Run[] = [];
  for (const r of runs) {
    if (!r.t && !r.field) continue;
    const last = out[out.length - 1];
    if (last && sameFmt(last, r)) out[out.length - 1] = { ...last, t: last.t + r.t };
    else out.push(r);
  }
  return out;
}

/** Text as it reads with every tracked change accepted. */
export const textOf = (runs: Run[]) => runs.filter((r) => !r.del).map((r) => r.t).join('');
/** Text as it was before any tracked change. */
export const originalTextOf = (runs: Run[]) => runs.filter((r) => !r.ins).map((r) => r.t).join('');

export const paras = (doc: WordDoc) => doc.blocks.filter((b): b is Para => b.k === 'p');

export const isHeading = (b: Block): b is Para => b.k === 'p' && (b.style === 'Heading 1' || b.style === 'Heading 2');

/** Headings as the Navigation pane and the contents page list them. */
export function headings(blocks: Block[]): { text: string; level: 1 | 2; index: number }[] {
  const out: { text: string; level: 1 | 2; index: number }[] = [];
  blocks.forEach((b, index) => {
    if (isHeading(b)) {
      const text = textOf(b.runs).trim();
      if (text) out.push({ text, level: b.style === 'Heading 1' ? 1 : 2, index });
    }
  });
  return out;
}

/** Every piece of text in the body: paragraphs, then table cells, with where it is. */
export function allText(doc: WordDoc, accepted = true): string {
  const t = accepted ? textOf : originalTextOf;
  return doc.blocks
    .map((b) => (b.k === 'p' ? t(b.runs) : b.k === 'table' ? b.rows.map((r) => r.map((c) => t(c.runs)).join('\t')).join('\n') : ''))
    .join('\n');
}

export function wordCount(doc: WordDoc): number {
  return allText(doc).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Rough page layout: lines per block, with page breaks starting a new page. */
export function pageLayout(doc: WordDoc): { pageOf: number[]; pages: number } {
  const wide = doc.page.landscape;
  const linesPerPage = (wide ? 30 : doc.page.size === 'A4' ? 46 : 43) + (doc.page.margins === 'narrow' ? 6 : doc.page.margins === 'wide' ? -4 : 0);
  const charsPerLine = (wide ? 135 : 92) + (doc.page.margins === 'narrow' ? 12 : doc.page.margins === 'wide' ? -14 : 0);
  let page = 1;
  let used = 0;
  const pageOf: number[] = [];
  for (const b of doc.blocks) {
    if (b.k === 'pb') {
      pageOf.push(page);
      page++;
      used = 0;
      continue;
    }
    let lines = 1;
    if (b.k === 'p') {
      const len = textOf(b.runs).length;
      lines = Math.max(1, Math.ceil(len / charsPerLine)) + (b.style === 'Title' ? 2 : b.style !== 'Normal' ? 1 : 0) + ((b.after ?? 0) >= 6 ? 0.4 : 0);
    } else if (b.k === 'table') lines = b.rows.length * 1.4 + 1;
    else if (b.k === 'img') lines = Math.round(b.w / 5) + 1;
    else if (b.k === 'toc') lines = b.entries.length + 2;
    if (used + lines > linesPerPage && used > 0) {
      page++;
      used = 0;
    }
    pageOf.push(page);
    used += lines;
  }
  return { pageOf, pages: page };
}

/** The contents entries as they would be built right now. */
export function buildToc(doc: WordDoc): TocEntry[] {
  const { pageOf } = pageLayout(doc);
  return headings(doc.blocks).map((h) => ({ text: h.text, level: h.level, page: pageOf[h.index] }));
}

/** Tracked changes still in the document. */
export function revisions(doc: WordDoc): { author: string; kind: 'ins' | 'del'; text: string }[] {
  const out: { author: string; kind: 'ins' | 'del'; text: string }[] = [];
  const scan = (runs: Run[]) => {
    for (const r of runs) {
      if (r.ins) out.push({ author: r.ins, kind: 'ins', text: r.t });
      if (r.del) out.push({ author: r.del, kind: 'del', text: r.t });
    }
  };
  for (const b of doc.blocks) {
    if (b.k === 'p') scan(b.runs);
    if (b.k === 'table') b.rows.forEach((r) => r.forEach((c) => scan(c.runs)));
  }
  return out;
}

/** Accept (keep insertions, drop deletions) or reject every tracked change, optionally by one author. */
export function settleRevisions(doc: WordDoc, accept: boolean, author?: string): WordDoc {
  const fix = (runs: Run[]) =>
    tidyRuns(
      runs.flatMap((r) => {
        const mine = (a?: string) => !!a && (!author || a === author);
        if (mine(r.ins)) return accept ? [{ ...r, ins: undefined }] : [];
        if (mine(r.del)) return accept ? [] : [{ ...r, del: undefined }];
        return [r];
      }),
    );
  return {
    ...doc,
    blocks: doc.blocks.map((b) => (b.k === 'p' ? { ...b, runs: fix(b.runs) } : b.k === 'table' ? { ...b, rows: b.rows.map((r) => r.map((c) => ({ ...c, runs: fix(c.runs) }))) } : b)),
  };
}

/* --------------------------------------------------------------- find/replace */

export interface FindOpts {
  matchCase?: boolean;
  wholeWord?: boolean;
}

export function findRegex(what: string, o: FindOpts): RegExp {
  const esc = what.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(o.wholeWord ? `(?<![\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])` : esc, `gu${o.matchCase ? '' : 'i'}`);
}

/** Replace inside runs, keeping the formatting of the first character of each match. */
function replaceInRuns(runs: Run[], re: RegExp, withText: string, track: boolean, pick: (i: number) => boolean = () => true): { runs: Run[]; n: number; seen: number } {
  // One entry per character; deleted text stays in place but takes no part in matching.
  const chars = runs.flatMap((r) => [...r.t].map((ch) => ({ ...r, t: ch })));
  const live = chars.map((c, i) => [c, i] as const).filter(([c]) => !c.del);
  const text = live.map(([c]) => c.t).join('');
  const all = [...text.matchAll(re)];
  const matches = all.filter((_, i) => pick(i));
  if (!matches.length) return { runs, n: 0, seen: all.length };
  const drop = new Set<number>();
  const insertAfter = new Map<number, Run[]>();
  const strike = new Set<number>();
  for (const m of matches) {
    const first = live[m.index!];
    const last = live[m.index! + m[0].length - 1];
    if (!first || !last) continue;
    for (let k = m.index!; k < m.index! + m[0].length; k++) {
      const [c, i] = live[k];
      if (track && !c.ins) strike.add(i);
      else drop.add(i);
    }
    const fmt = first[0];
    insertAfter.set(last[1], [...withText].map((ch) => ({ ...fmt, t: ch, del: undefined, ins: track ? 'You' : fmt.ins })));
  }
  const out: Run[] = [];
  chars.forEach((c, i) => {
    if (!drop.has(i)) out.push(strike.has(i) ? { ...c, del: 'You' } : c);
    const add = insertAfter.get(i);
    if (add) out.push(...add);
  });
  return { runs: tidyRuns(out), n: matches.length, seen: all.length };
}

/**
 * Replace every match, or only match number `only` (counted through the document in reading order,
 * paragraphs and table cells, as Find lists them).
 */
export function replaceAll(doc: WordDoc, what: string, withText: string, o: FindOpts, only?: number): { doc: WordDoc; count: number } {
  if (!what) return { doc, count: 0 };
  let count = 0;
  let seen = 0;
  const fix = (runs: Run[]) => {
    const base = seen;
    const r = replaceInRuns(runs, findRegex(what, o), withText, doc.track, (i) => only === undefined || base + i === only);
    seen += r.seen;
    count += r.n;
    return r.runs;
  };
  const blocks = doc.blocks.map((b): Block => (b.k === 'p' ? { ...b, runs: fix(b.runs) } : b.k === 'table' ? { ...b, rows: b.rows.map((r) => r.map((c) => ({ ...c, runs: fix(c.runs) }))) } : b));
  return { doc: count ? { ...doc, blocks } : doc, count };
}

/** Level of a heading for moving sections: Title 0, Heading 1 is 1, Heading 2 is 2, others none. */
const levelOf = (b: Block) => (b.k !== 'p' ? 9 : b.style === 'Title' ? 0 : b.style === 'Heading 1' ? 1 : b.style === 'Heading 2' ? 2 : 9);

/** Blocks of the section a heading starts: up to the next heading of the same or a higher level. */
export function sectionEnd(blocks: Block[], from: number): number {
  const lv = levelOf(blocks[from]);
  let i = from + 1;
  while (i < blocks.length && levelOf(blocks[i]) > lv) i++;
  return i;
}

/** Move a heading and its section so it starts at block `to` (as dragging in the Navigation pane does). */
export function moveSection(doc: WordDoc, from: number, to: number): WordDoc {
  const end = sectionEnd(doc.blocks, from);
  if (to >= from && to <= end) return doc;
  const sec = doc.blocks.slice(from, end);
  const rest = [...doc.blocks.slice(0, from), ...doc.blocks.slice(end)];
  const at = to > from ? to - sec.length : to;
  return { ...doc, blocks: [...rest.slice(0, at), ...sec, ...rest.slice(at)] };
}

export function countMatches(doc: WordDoc, what: string, o: FindOpts): number {
  if (!what) return 0;
  return [...allText(doc).matchAll(findRegex(what, o))].length;
}

/* ---------------------------------------------------------------- proofing */

/** Common misspellings the practice Editor knows, with the right word. */
export const MISSPELLINGS: Record<string, string> = {
  recieved: 'received',
  acheived: 'achieved',
  operaters: 'operators',
  downtme: 'downtime',
  shedule: 'schedule',
  efficency: 'efficiency',
  seperate: 'separate',
  occured: 'occurred',
  untill: 'until',
  machiene: 'machine',
  // The PowerPoint deck's mistakes
  tagret: 'target',
  breakdwon: 'breakdown',
  perfomance: 'performance',
};

export function spellingIssues(doc: WordDoc): { word: string; fix: string }[] {
  const out: { word: string; fix: string }[] = [];
  for (const m of allText(doc).matchAll(/[\p{L}]+/gu)) {
    const fix = MISSPELLINGS[m[0].toLowerCase()];
    if (fix) out.push({ word: m[0], fix: m[0][0] === m[0][0].toUpperCase() ? fix[0].toUpperCase() + fix.slice(1) : fix });
  }
  return out;
}

/** What Check Accessibility reports. */
export function accessibilityIssues(doc: WordDoc): string[] {
  const out: string[] = [];
  doc.blocks.forEach((b) => {
    if (b.k === 'img' && !b.alt.trim()) out.push('Missing alternative text: a picture has no alt text.');
    if (b.k === 'table' && !b.header) out.push('No header row: a table has no header row.');
    if (b.k === 'p' && b.style === 'Normal' && !b.list) {
      const text = textOf(b.runs).trim();
      if (text && text.length < 50 && b.runs.length && b.runs.every((r) => r.b || !r.t.trim()) && !/[.:]$/.test(text))
        out.push(`Use a heading style: “${text}” looks like a heading but is bold Normal text.`);
    }
  });
  if (!headings(doc.blocks).length) out.push('No headings: use Heading styles so readers can navigate.');
  return out;
}

/* ------------------------------------------------------------------ pictures */

const svg = (body: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">${body}</svg>`)}`;

export const PICTURES: Record<string, { label: string; src: string; kind: 'stock' | 'icon' }> = {
  factory: {
    label: 'Factory floor',
    kind: 'stock',
    src: svg(
      '<rect width="320" height="180" fill="#dfe9f3"/><rect x="20" y="70" width="280" height="90" fill="#7a8ca3"/><path d="M20 70 L80 40 L80 70 L140 40 L140 70 L200 40 L200 70Z" fill="#5c6f86"/><rect x="230" y="20" width="22" height="50" fill="#5c6f86"/><g fill="#f4d35e"><rect x="40" y="95" width="30" height="20"/><rect x="90" y="95" width="30" height="20"/><rect x="140" y="95" width="30" height="20"/><rect x="190" y="95" width="30" height="20"/><rect x="240" y="95" width="30" height="20"/></g>',
    ),
  },
  chart: {
    label: 'Output chart',
    kind: 'stock',
    src: svg(
      '<rect width="320" height="180" fill="#ffffff"/><line x1="30" y1="160" x2="300" y2="160" stroke="#888"/><g fill="#1e7145"><rect x="50" y="52" width="34" height="108"/><rect x="100" y="72" width="34" height="88" fill="#c0504d"/><rect x="150" y="46" width="34" height="114"/><rect x="200" y="58" width="34" height="102"/><rect x="250" y="60" width="34" height="100"/></g><polyline points="67,55 117,62 167,55 217,55 267,62" fill="none" stroke="#f39c12" stroke-width="4"/>',
    ),
  },
  team: {
    label: 'Team meeting',
    kind: 'stock',
    src: svg(
      '<rect width="320" height="180" fill="#f3ece1"/><rect x="60" y="110" width="200" height="16" rx="4" fill="#8d6e4c"/><g fill="#2f5d8a"><circle cx="100" cy="70" r="18"/><circle cx="160" cy="62" r="18"/><circle cx="220" cy="70" r="18"/></g><g fill="#2f5d8a"><rect x="82" y="88" width="36" height="24" rx="10"/><rect x="142" y="80" width="36" height="32" rx="10"/><rect x="202" y="88" width="36" height="24" rx="10"/></g>',
    ),
  },
  gear: {
    label: 'Icon: gear',
    kind: 'icon',
    src: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#1e7145" d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5A3.5 3.5 0 1 1 13 8.5a3.5 3.5 0 0 1 0 7z"/></svg>')}`,
  },
  warning: {
    label: 'Icon: warning',
    kind: 'icon',
    src: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#c0504d" d="M12 2 1 21h22L12 2zm1 15h-2v-2h2v2zm0-4h-2V9h2v4z"/></svg>')}`,
  },
};
