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
  /** A field: page numbers, or one of the desktop app's fields (its last result is in t) */
  field?: FieldKind;
  /** What the field needs: a caption's id, a merge field's code, a control's properties… (see plus.ts) */
  arg?: string;
}

export type FieldKind = 'page' | 'pages' | 'seq' | 'ref' | 'fn' | 'date' | 'filename' | 'styleref' | 'formula' | 'merge' | 'if' | 'cc';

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
  /** A style beyond the built-in four: Caption, or one the learner made */
  cs?: string;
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
  /** Rows may not break across pages */
  noBreak?: boolean;
  /** AutoFit to Window */
  fit?: boolean;
}

export interface PicBlock {
  k: 'img';
  pic: string;
  alt: string;
  wrap: 'inline' | 'square' | 'topBottom';
  /** Width as % of the text column */
  w: number;
  /** Position on the page (floating pictures) */
  pos?: 'left' | 'center' | 'right';
  /** Lock anchor */
  lock?: boolean;
}

export interface TocEntry {
  text: string;
  level: 1 | 2;
  page: number;
  /** Heading number, when headings are numbered */
  num?: string;
  /** Page number as printed, when a section restarts or uses i, ii, iii */
  label?: string;
}

export interface TocBlock {
  k: 'toc';
  entries: TocEntry[];
  /** A list of captions instead of headings */
  of?: 'Table' | 'Figure';
  /** Heading levels shown (2 if not set) */
  levels?: 1 | 2;
}

/** What belongs to one section of the document. */
export interface SecProps {
  landscape?: boolean;
  /** Different First Page */
  first?: boolean;
  /** Header and footer linked to the previous section */
  link?: boolean;
  /** Page number format */
  fmt?: '1' | 'i';
  /** Page numbering starts at (continues from the previous section if not set) */
  start?: number;
  header: Run[];
  footer: Run[];
}

/** A page break, or a section or column break. As in Word, a section break holds the settings of the section it ends. */
export interface BreakBlock {
  k: 'pb';
  sb?: 'next' | 'cont' | 'col';
  sec?: SecProps;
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

/** A style's settings; anything left out comes from the style it is based on. */
export interface StyleDef {
  based?: string;
  next?: string;
  font?: string;
  size?: number;
  color?: string;
  b?: boolean;
  i?: boolean;
  before?: number;
  after?: number;
  indent?: number;
  keepNext?: boolean;
}

export interface Macro {
  name: string;
  key: string;
  steps: { name: string; arg?: string }[];
}

export interface MergeState {
  kind?: 'letters' | 'email' | 'labels';
  /** The list has been connected */
  source?: string;
  /** Rows of the list left out in Edit Recipient List */
  skip: number[];
}

export interface WordDoc {
  /** The desktop app: more ribbon tabs and commands (intermediate course) */
  desktop?: boolean;
  /** File type: a document, a template or a macro-enabled document */
  kind?: 'docx' | 'dotx' | 'docm';
  /** Changed and new styles, by name */
  styles?: Record<string, StyleDef>;
  /** Headings numbered 1, 1.1 by a multilevel list */
  numbered?: boolean;
  theme?: string;
  /** Settings of the last section (its header, footer and orientation are the document's) */
  sec?: Omit<SecProps, 'header' | 'footer' | 'landscape'>;
  /** Quick Parts */
  parts?: { name: string; blocks: Block[] }[];
  merge?: MergeState;
  macros?: Macro[];
  /** Other files on this PC, for Review > Compare */
  others?: { name: string; paras: string[] }[];
  protect?: 'forms' | 'comments' | 'tracked' | 'readonly';
  encrypted?: boolean;
  label?: string;
  final?: boolean;
  /** File > Info > Properties */
  props?: { author?: string; company?: string };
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

/** Sections of the document, with the block range and settings of each. */
export function sections(doc: WordDoc): { from: number; to: number; brk: number | null; p: SecProps }[] {
  const out: { from: number; to: number; brk: number | null; p: SecProps }[] = [];
  let from = 0;
  doc.blocks.forEach((b, i) => {
    if (b.k !== 'pb' || !b.sb || b.sb === 'col') return;
    out.push({ from, to: i, brk: i, p: b.sec ?? { header: [], footer: [] } });
    from = i + 1;
  });
  out.push({ from, to: doc.blocks.length, brk: null, p: { ...doc.sec, landscape: doc.page.landscape, header: doc.header, footer: doc.footer } });
  return out;
}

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
  const secs = sections(doc);
  let si = 0;
  const linesOf = (wide?: boolean) => (wide ? 30 : doc.page.size === 'A4' ? 46 : 43) + (doc.page.margins === 'narrow' ? 6 : doc.page.margins === 'wide' ? -4 : 0);
  const charsOf = (wide?: boolean) => (wide ? 135 : 92) + (doc.page.margins === 'narrow' ? 12 : doc.page.margins === 'wide' ? -14 : 0);
  let linesPerPage = linesOf(secs[0].p.landscape);
  let charsPerLine = charsOf(secs[0].p.landscape);
  let page = 1;
  let used = 0;
  const pageOf: number[] = [];
  for (const b of doc.blocks) {
    if (b.k === 'pb') {
      pageOf.push(page);
      if (b.sb && b.sb !== 'col') {
        si++;
        linesPerPage = linesOf(secs[si].p.landscape);
        charsPerLine = charsOf(secs[si].p.landscape);
      }
      if (b.sb !== 'cont' && b.sb !== 'col') {
        page++;
        used = 0;
      }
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
  const nums = doc.numbered ? headingNumbers(doc) : null;
  const labels = sections(doc).length > 1 || doc.sec ? pageLabels(doc) : null;
  return headings(doc.blocks).map((h) => ({ text: h.text, level: h.level, page: pageOf[h.index], ...(nums ? { num: nums.get(h.index) } : {}), ...(labels ? { label: labels[h.index] } : {}) }));
}

/** 1, 1.1, 1.2, 2… by block index. */
export function headingNumbers(doc: WordDoc): Map<number, string> {
  const out = new Map<number, string>();
  let a = 0;
  let b = 0;
  for (const h of headings(doc.blocks)) {
    if (h.level === 1) {
      a++;
      b = 0;
      out.set(h.index, `${a}`);
    } else out.set(h.index, `${a}.${++b}`);
  }
  return out;
}

export const roman = (n: number): string => {
  const t: [number, string][] = [[50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
  let s = '';
  for (const [v, r] of t) while (n >= v) (s += r), (n -= v);
  return s;
};

/** The page number printed on each block's page: sections can restart and use i, ii, iii. */
export function pageLabels(doc: WordDoc): string[] {
  const { pageOf } = pageLayout(doc);
  const out: string[] = [];
  let shift = 0;
  for (const s of sections(doc)) {
    const first = pageOf[s.from] ?? pageOf[pageOf.length - 1] ?? 1;
    if (s.p.start !== undefined) shift = s.p.start - first;
    for (let i = s.from; i <= Math.min(s.to, doc.blocks.length - 1); i++) {
      const n = pageOf[i] + shift;
      out[i] = s.p.fmt === 'i' ? roman(Math.max(1, n)) : String(n);
    }
  }
  return out;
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
  /** Word's wildcards: [0-9]{1,2}, ( ), ?, *, < and > */
  wild?: boolean;
}

/** Word's wildcard pattern as a regular expression source. */
function wildSource(what: string): string {
  let out = '';
  for (let i = 0; i < what.length; i++) {
    const ch = what[i];
    if (ch === '[') {
      const end = what.indexOf(']', i + 1);
      if (end < 0) return '(?!)';
      out += `[${what.slice(i + 1, end).replace(/^!/, '^').replace(/\\/g, '\\\\')}]`;
      i = end;
    } else if (ch === '{') {
      const m = /^\{\d+(,\d*)?\}/.exec(what.slice(i));
      if (!m) return '(?!)';
      out += m[0];
      i += m[0].length - 1;
    } else if (ch === '?') out += '.';
    else if (ch === '*') out += '.*?';
    else if (ch === '@') out += '+';
    else if (ch === '<' || ch === '>') out += '\\b';
    else if (ch === '(' || ch === ')') out += ch;
    else out += ch.replace(/[.+^$|\]\\/}-]/g, '\\$&').replace('\\-', '-');
  }
  return out;
}

export function findRegex(what: string, o: FindOpts): RegExp {
  if (o.wild) {
    try {
      return new RegExp(wildSource(what), 'g');
    } catch {
      return /(?!)/g;
    }
  }
  const esc = what.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(o.wholeWord ? `(?<![\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])` : esc, `gu${o.matchCase ? '' : 'i'}`);
}

/** Replace inside runs, keeping the formatting of the first character of each match. */
function replaceInRuns(runs: Run[], re: RegExp, withText: string | ((m: RegExpMatchArray) => string), track: boolean, pick: (i: number) => boolean = () => true): { runs: Run[]; n: number; seen: number } {
  // One entry per character; deleted text stays in place but takes no part in matching.
  const chars = runs.flatMap((r) => (r.field ? [r] : [...r.t].map((ch) => ({ ...r, t: ch }))));
  const live = chars.map((c, i) => [c, i] as const).filter(([c]) => !c.del && !c.field);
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
    insertAfter.set(last[1], [...(typeof withText === 'string' ? withText : withText(m))].map((ch) => ({ ...fmt, t: ch, del: undefined, ins: track ? 'You' : fmt.ins })));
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
    const r = replaceInRuns(runs, findRegex(what, o), o.wild ? (m) => withText.replace(/\\(\d)/g, (_, n) => m[Number(n)] ?? '') : withText, doc.track, (i) => only === undefined || base + i === only);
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
