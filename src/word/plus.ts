/**
 * The desktop-app features of the intermediate Word course, as functions on the document model:
 * styles and themes, sections, captions and other fields, tables that calculate, mail merge,
 * Compare, special Find and Replace, Inspect Document and content controls.
 */
import {
  buildToc,
  headings,
  paras,
  replaceAll,
  revisions,
  sections,
  textOf,
  tidyRuns,
  type Block,
  type CellData,
  type FieldKind,
  type Para,
  type Run,
  type SecProps,
  type StyleDef,
  type TableBlock,
  type TocBlock,
  type TocEntry,
  type WordDoc,
} from './model';
import { pageLabels, pageLayout } from './model';

/* ------------------------------------------------------------ styles, themes */

export interface Theme {
  name: string;
  h1: string;
  h2: string;
  accent: string;
  head: string;
  body: string;
}

export const THEMES: Theme[] = [
  { name: 'Office', h1: '#2f5496', h2: '#1f3763', accent: '#4472c4', head: 'Calibri Light', body: 'Calibri' },
  { name: 'Facet', h1: '#4a7c1f', h2: '#33561a', accent: '#6b9f2e', head: 'Trebuchet MS', body: 'Trebuchet MS' },
  { name: 'Slate', h1: '#37474f', h2: '#546e7a', accent: '#607d8b', head: 'Arial', body: 'Arial' },
  { name: 'Company', h1: '#0f766e', h2: '#c2570c', accent: '#0f766e', head: 'Segoe UI', body: 'Segoe UI' },
];
export const themeOf = (doc: WordDoc) => THEMES.find((t) => t.name === doc.theme) ?? THEMES[0];

/** What each built-in style starts as. */
export function builtIn(doc: WordDoc): Record<string, StyleDef> {
  const t = themeOf(doc);
  return {
    Normal: { font: t.body, size: 11, color: '#000000', next: 'Normal' },
    Title: { based: 'Normal', next: 'Normal', font: t.head, size: 26, after: 6 },
    'Heading 1': { based: 'Normal', next: 'Normal', font: t.head, size: 16, color: t.h1, before: 12, after: 3, keepNext: true },
    'Heading 2': { based: 'Normal', next: 'Normal', font: t.head, size: 13, color: t.h2, before: 6, after: 2, keepNext: true },
    Caption: { based: 'Normal', next: 'Normal', size: 9, i: true, color: t.h2, after: 10 },
  };
}

export const styleNames = (doc: WordDoc) => [...new Set([...Object.keys(builtIn(doc)), ...Object.keys(doc.styles ?? {})])];

/** A style's own settings (built-in ones with the document's changes on top). */
export const styleDef = (doc: WordDoc, name: string): StyleDef => ({ ...builtIn(doc)[name], ...doc.styles?.[name] });

/** A style with everything it inherits from the style it is based on. */
export function resolveStyle(doc: WordDoc, name: string, depth = 0): StyleDef {
  const own = styleDef(doc, name);
  if (!own.based || own.based === name || depth > 6) return own;
  const parent = resolveStyle(doc, own.based, depth + 1);
  const { keepNext: _k, next: _n, before: _b, after: _a, ...look } = parent;
  return { ...look, ...Object.fromEntries(Object.entries(own).filter(([, v]) => v !== undefined)) };
}

const SEL: Record<string, string> = { Normal: '.wd-page', Title: '.wd-page h1', 'Heading 1': '.wd-page h2', 'Heading 2': '.wd-page h3' };

/** The document's styles as CSS for the page. */
export function styleCss(doc: WordDoc): string {
  if (!doc.desktop) return '';
  const t = themeOf(doc);
  const rule = (name: string) => {
    const s = resolveStyle(doc, name);
    const sel = SEL[name] ?? `.wd-page p[data-cs="${name.replace(/["\\]/g, '')}"]`;
    const css = [
      s.font && `font-family:"${s.font.replace(/["\\;{}]/g, '')}",Calibri,sans-serif`,
      s.size && `font-size:${s.size}pt`,
      s.color && `color:${s.color}`,
      name !== 'Normal' && `font-weight:${s.b ? 700 : 400}`,
      name !== 'Normal' && `font-style:${s.i ? 'italic' : 'normal'}`,
      s.before !== undefined && name !== 'Normal' && `margin-top:${s.before}pt`,
      s.after !== undefined && name !== 'Normal' && `margin-bottom:${s.after}pt`,
      s.indent && `padding-left:${(s.indent * 1.27).toFixed(2)}cm`,
    ].filter(Boolean);
    return `${sel}{${css.join(';')}}`;
  };
  return `${styleNames(doc).map(rule).join('\n')}\n.wd-page .toc-h{color:${t.h1}}.wd-page table.t-grid.hdr tr:first-child td{background:${t.h1}}`;
}

export const styleOfPara = (p: Para) => p.cs ?? p.style;

/* ---------------------------------------------------------------- sections */

const plainSec = (p: SecProps): SecProps => ({ ...p });

/** Change the settings of one section (0 is the first). */
export function setSection(doc: WordDoc, i: number, patch: Partial<SecProps>): WordDoc {
  const s = sections(doc)[i];
  if (!s) return doc;
  if (s.brk !== null) return { ...doc, blocks: doc.blocks.map((b, k) => (k === s.brk && b.k === 'pb' ? { ...b, sec: { ...plainSec(s.p), ...patch } } : b)) };
  const { landscape, header, footer, ...rest } = patch;
  return {
    ...doc,
    ...(landscape !== undefined ? { page: { ...doc.page, landscape } } : {}),
    ...(header ? { header } : {}),
    ...(footer ? { footer } : {}),
    ...(Object.keys(rest).length ? { sec: { ...doc.sec, ...rest } } : {}),
  };
}

export const sectionAt = (doc: WordDoc, block: number) => {
  const ss = sections(doc);
  const i = ss.findIndex((s) => block <= s.to);
  return i < 0 ? ss.length - 1 : i;
};

/** The section whose header and footer show in section i: linked sections use the previous one's. */
export function hfOwner(doc: WordDoc, i: number): number {
  const ss = sections(doc);
  let k = i;
  while (k > 0 && ss[k].p.link) k--;
  return k;
}

/** Insert a section or column break before block `at`. The new section after it starts out linked to the previous one. */
export function insertBreak(doc: WordDoc, at: number, sb: 'next' | 'cont' | 'col'): WordDoc {
  if (sb === 'col') return { ...doc, blocks: [...doc.blocks.slice(0, at), { k: 'pb', sb }, ...doc.blocks.slice(at)] };
  const i = sectionAt(doc, at);
  const s = sections(doc)[i];
  const next: WordDoc = { ...doc, blocks: [...doc.blocks.slice(0, at), { k: 'pb', sb, sec: plainSec(s.p) }, ...doc.blocks.slice(at)] };
  return setSection(next, i + 1, { link: true, start: undefined, first: false });
}

/* ------------------------------------------------------------------ fields */

export type CapLabel = 'Table' | 'Figure';

export interface Caption {
  id: string;
  label: CapLabel;
  n: number;
  text: string;
  index: number;
}

const splitArg = (r: Run) => (r.arg ?? '').split('|');

/** Every caption in document order, numbered as they should be now. */
export function captions(doc: WordDoc): Caption[] {
  const count: Record<string, number> = {};
  const out: Caption[] = [];
  doc.blocks.forEach((b, index) => {
    if (b.k !== 'p') return;
    const f = b.runs.find((r) => r.field === 'seq');
    if (!f) return;
    const [label, id] = splitArg(f);
    count[label] = (count[label] ?? 0) + 1;
    out.push({ id, label: label as CapLabel, n: count[label], text: textOf(b.runs).trim(), index });
  });
  return out;
}

export const captionPara = (label: CapLabel, id: string, text: string, n = 0): Para => ({
  k: 'p',
  style: 'Normal',
  cs: 'Caption',
  runs: [{ t: `${label} ` }, { t: String(n || 1), field: 'seq', arg: `${label}|${id}` }, ...(text ? [{ t: `${/^[\s–:-]/.test(text) ? '' : ' – '}${text}` }] : [])],
});

const mapRuns = (doc: WordDoc, fn: (runs: Run[], b: Block, at?: { r: number; c: number }) => Run[]): Block[] =>
  doc.blocks.map((b) =>
    b.k === 'p' ? { ...b, runs: fn(b.runs, b) } : b.k === 'table' ? { ...b, rows: b.rows.map((row, r) => row.map((c, ci) => ({ ...c, runs: fn(c.runs, b, { r, c: ci }) }))) } : b,
  );

/** Every run of the body, with fields. */
export const allRuns = (doc: WordDoc): Run[] => {
  const out: Run[] = [];
  mapRuns(doc, (rs) => (out.push(...rs), rs));
  return out;
};
export const fieldsOf = (doc: WordDoc, kind: FieldKind) => allRuns(doc).filter((r) => r.field === kind);

const num = (t: string): number | null => {
  const s = t.replace(/[,\s]/g, '');
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
};
const comma = (n: number) => n.toLocaleString('en-US');

/** The result of =SUM(ABOVE) (or AVERAGE) in a cell: the numbers directly above it. */
export function above(t: TableBlock, r: number, c: number, fn = 'SUM'): string {
  const vals: number[] = [];
  for (let i = r - 1; i >= 0; i--) {
    const v = num(textOf(t.rows[i][c]?.runs ?? []));
    if (v === null) break;
    vals.push(v);
  }
  const sum = vals.reduce((a, b) => a + b, 0);
  return comma(fn === 'AVERAGE' ? (vals.length ? Math.round((sum / vals.length) * 100) / 100 : 0) : sum);
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function fmtDate(d: Date, f = 'd MMMM yyyy'): string {
  return f.replace(/yyyy|MMMM|MMM|MM|M|dd|d/g, (k) =>
    k === 'yyyy' ? String(d.getFullYear()) : k === 'MMMM' ? MONTHS[d.getMonth()] : k === 'MMM' ? MONTHS[d.getMonth()].slice(0, 3) : k === 'MM' ? String(d.getMonth() + 1).padStart(2, '0') : k === 'M' ? String(d.getMonth() + 1) : k === 'dd' ? String(d.getDate()).padStart(2, '0') : String(d.getDate()),
  );
}

const refText = (caps: Caption[], arg: string, old: string, labels: string[]): string => {
  const [id, show] = arg.split('|');
  const c = caps.find((x) => x.id === id);
  if (!c) return id ? 'Error! Reference source not found.' : old;
  return show === 'page' ? (labels[c.index] ?? '1') : show === 'full' ? c.text : `${c.label} ${c.n}`;
};

/** The entries a contents list or list of tables would have now. */
export function tocEntries(doc: WordDoc, t: TocBlock): TocEntry[] {
  if (!t.of) return buildToc(doc).filter((e) => e.level <= (t.levels ?? 2));
  const { pageOf } = pageLayout(doc);
  const labels = pageLabels(doc);
  return captions(doc)
    .filter((c) => c.label === t.of)
    .map((c) => ({ text: c.text, level: 1, page: pageOf[c.index], label: labels[c.index] }));
}

/** Renumber the captions (Word does this whenever one is inserted). */
export function renumber(doc: WordDoc): WordDoc {
  const caps = captions(doc);
  return { ...doc, blocks: mapRuns(doc, (rs) => rs.map((r) => (r.field === 'seq' ? { ...r, t: String(caps.find((c) => c.id === splitArg(r)[1])?.n ?? r.t) } : r))) };
}

/** Bring every field up to date, as Ctrl + A then F9 does. */
export function updateFields(doc: WordDoc, now = new Date()): WordDoc {
  let d = renumber(doc);
  const caps = captions(d);
  const labels = pageLabels(d);
  d = {
    ...d,
    blocks: mapRuns(d, (rs, b, at) =>
      rs.map((r) => {
        if (r.field === 'ref') return { ...r, t: refText(caps, r.arg ?? '', r.t, labels) };
        if (r.field === 'formula' && b.k === 'table' && at) return { ...r, t: above(b, at.r, at.c, /AVERAGE/i.test(r.arg ?? '') ? 'AVERAGE' : 'SUM') };
        return hfField(d, r, now);
      }),
    ),
  };
  return { ...d, blocks: d.blocks.map((b) => (b.k === 'toc' ? { ...b, entries: tocEntries(d, b) } : b)) };
}

export const fileName = (doc: WordDoc) => `${doc.name}.${doc.kind ?? 'docx'}`;

/** Date, file name and StyleRef fields, wherever they are. */
export function hfField(doc: WordDoc, r: Run, now = new Date(), section = 0): Run {
  if (r.field === 'date') return { ...r, t: fmtDate(now, r.arg || 'd MMMM yyyy') };
  if (r.field === 'filename') return { ...r, t: fileName(doc) };
  if (r.field === 'styleref') {
    const s = sections(doc)[section];
    const h = headings(doc.blocks).find((x) => x.level === 1 && x.index >= (s?.from ?? 0));
    return { ...r, t: h?.text ?? '' };
  }
  return r;
}

/** Field code as Alt + F9 shows it. */
export function fieldCode(r: Pick<Run, 'field' | 'arg'>): string {
  const a = (r.arg ?? '').split('|');
  switch (r.field) {
    case 'seq':
      return `SEQ ${a[0]} \\* ARABIC`;
    case 'ref':
      return a[1] === 'page' ? `PAGEREF ${a[0]} \\h` : `REF ${a[0]} \\h`;
    case 'date':
      return `DATE \\@ "${r.arg || 'd MMMM yyyy'}"`;
    case 'filename':
      return 'FILENAME';
    case 'styleref':
      return 'STYLEREF "Heading 1"';
    case 'formula':
      return r.arg || '=SUM(ABOVE)';
    case 'merge':
      return `MERGEFIELD ${r.arg}`;
    case 'if':
      return `IF ${ifParts(r.arg ?? '').show}`;
    case 'page':
      return 'PAGE';
    case 'pages':
      return 'NUMPAGES';
    default:
      return (r.field ?? '').toUpperCase();
  }
}

/* -------------------------------------------------------------- mail merge */

export const LIST_NAME = 'Line supervisors.xlsx';
export const LIST_COLS = ['FirstName', 'Email', 'Line', 'Output', 'Target', 'ReviewDate', 'Status'] as const;
export type MergeRow = Record<(typeof LIST_COLS)[number], string>;
const row = (...v: string[]) => Object.fromEntries(LIST_COLS.map((c, i) => [c, v[i]])) as MergeRow;
/** The practice Excel list. Numbers and dates arrive raw, as they do in Word. */
export const LIST: MergeRow[] = [
  row('Kasun', 'kasun@company.example', 'L01', '12170', '12000', '12/1/2026', 'Active'),
  row('Rania', 'rania@company.example', 'L02', '9950', '11000', '12/1/2026', 'Active'),
  row('Nimal', 'nimal@company.example', 'L03', '12800', '12000', '12/2/2026', 'Active'),
  row('Ayesha', 'ayesha@company.example', 'L04', '11630', '12000', '12/2/2026', 'Active'),
  row('Dinesh', 'dinesh@company.example', 'L05', '11100', '11000', '12/3/2026', 'On leave'),
];

export const mergeRows = (doc: WordDoc) => (doc.merge?.source ? LIST.filter((_, i) => !doc.merge!.skip.includes(i)) : []);

/** Split a merge code: name, number switch, date switch. */
export function mergeCode(arg: string): { name: string; num?: string; date?: string } {
  const name = /^\s*(\w+)/.exec(arg)?.[1] ?? '';
  return { name, num: /\\#\s*["“”]([^"“”]*)["“”]/.exec(arg)?.[1] ?? /\\#\s*([^\s"“”\\]+)/.exec(arg)?.[1], date: /\\@\s*["“”]([^"“”]*)["“”]/.exec(arg)?.[1] };
}

export function mergeValue(r: MergeRow, arg: string): string {
  const c = mergeCode(arg);
  const v = r[c.name as keyof MergeRow] ?? '';
  if (c.num && num(v) !== null) {
    const dec = /\.(0+)/.exec(c.num)?.[1].length ?? 0;
    return Number(v).toLocaleString('en-US', { useGrouping: c.num.includes(','), minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  if (c.date) {
    const m = /^(\d+)\/(\d+)\/(\d+)$/.exec(v);
    if (m) return fmtDate(new Date(+m[3], +m[1] - 1, +m[2]), c.date);
  }
  return v;
}

/** An If…Then…Else rule: field, operator, value or field, text if true, text if false. */
export interface IfRule {
  f: string;
  op: '>=' | '>' | '<' | '<=' | '=' | '<>';
  g: string;
  a: string;
  b: string;
}
export const ifArg = (r: IfRule) => JSON.stringify(r);
export function ifParts(arg: string): { rule: IfRule | null; show: string } {
  try {
    const r = JSON.parse(arg) as IfRule;
    const g = (LIST_COLS as readonly string[]).includes(r.g) ? `{ MERGEFIELD ${r.g} }` : `"${r.g}"`;
    return { rule: r, show: `{ MERGEFIELD ${r.f} } ${r.op} ${g} "${r.a}" "${r.b}"` };
  } catch {
    return { rule: null, show: arg };
  }
}
export function ifValue(r: MergeRow, arg: string): string {
  const { rule } = ifParts(arg);
  if (!rule) return '';
  const l = r[rule.f as keyof MergeRow] ?? '';
  const g = r[rule.g as keyof MergeRow] ?? rule.g;
  const a = num(l);
  const b = num(g);
  const c = a !== null && b !== null ? a - b : l.localeCompare(g);
  const ok = { '>=': c >= 0, '>': c > 0, '<': c < 0, '<=': c <= 0, '=': c === 0, '<>': c !== 0 }[rule.op];
  return ok ? rule.a : rule.b;
}

const fieldValue = (r: Run, m: MergeRow): string => (r.field === 'merge' ? mergeValue(m, r.arg ?? '') : r.field === 'if' ? ifValue(m, r.arg ?? '') : r.t);

/** The merged letters: one text per recipient. */
export const mergedLetters = (doc: WordDoc): { to: MergeRow; paras: string[] }[] =>
  mergeRows(doc).map((m) => ({ to: m, paras: paras(doc).map((p) => p.runs.filter((r) => !r.del).map((r) => fieldValue(r, m)).join('')) }));

/* ----------------------------------------------------------------- tables */

/** Turn tab-separated paragraphs from..to into a table with a header row. */
export function textToTable(doc: WordDoc, from: number, to: number): WordDoc {
  const ps = doc.blocks.slice(from, to + 1).filter((b): b is Para => b.k === 'p' && !!textOf(b.runs).trim());
  if (!ps.length) return doc;
  const rows = ps.map((p) => textOf(p.runs).split('\t').map((t): CellData => ({ runs: t.trim() ? [{ t: t.trim() }] : [] })));
  const w = Math.max(...rows.map((r) => r.length));
  const t: TableBlock = { k: 'table', header: true, banded: false, tstyle: 'grid', rows: rows.map((r) => [...r, ...Array.from({ length: w - r.length }, () => ({ runs: [] }))]) };
  return { ...doc, blocks: [...doc.blocks.slice(0, from), t, ...doc.blocks.slice(to + 1)] };
}

const isTotal = (r: CellData[]) => /^total/i.test(textOf(r[0]?.runs ?? []).trim());

/** Sort a table by a column, leaving the header row and a Total row in place. */
export function sortTable(t: TableBlock, col: number, desc: boolean, header = true): TableBlock {
  const head = header ? t.rows.slice(0, 1) : [];
  const rest = t.rows.slice(head.length);
  const tail = rest.length && isTotal(rest[rest.length - 1]) ? [rest.pop()!] : [];
  const key = (r: CellData[]) => textOf(r[col]?.runs ?? []).trim();
  const sorted = [...rest].sort((a, b) => {
    const x = key(a);
    const y = key(b);
    const nx = num(x.replace('%', ''));
    const ny = num(y.replace('%', ''));
    const c = nx !== null && ny !== null ? nx - ny : x.localeCompare(y);
    return desc ? -c : c;
  });
  return { ...t, rows: [...head, ...sorted, ...tail] };
}

export const cellText = (t: TableBlock, r: number, c: number) => textOf(t.rows[r]?.[c]?.runs ?? []).trim();

/* ------------------------------------------------------- special find/replace */

export interface SmartOpts {
  matchCase?: boolean;
  wholeWord?: boolean;
  wild?: boolean;
  /** Find: Format > Highlight */
  hl?: boolean;
  /** Replace: Not Highlight */
  noHl?: boolean;
}

/** Codes this practice understands in Find what. */
const code = (s: string) => s.replace(/\^l/gi, '\n').replace(/\^t/gi, '\t').replace(/\^s/gi, ' ');

/** Replace All with special characters, wildcards and formatting. Returns an error text when it can't. */
export function replaceSmart(doc: WordDoc, what: string, withText: string, o: SmartOpts): { doc: WordDoc; count: number; error?: string } {
  if (!what && o.hl) {
    let count = 0;
    const blocks = mapRuns(doc, (rs) => {
      const out = rs.map((r) => {
        if (!r.hl) return r;
        count++;
        return o.noHl ? { ...r, hl: undefined } : r;
      });
      return tidyRuns(out.map((r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined)) as unknown as Run));
    });
    return { doc: o.noHl && count ? { ...doc, blocks } : doc, count: o.noHl ? count : 0, ...(o.noHl ? {} : { error: 'Set the Replace with box to Not Highlight (Format > Highlight twice), or nothing changes.' }) };
  }
  if (/\^p/i.test(what)) {
    if (o.wild) return { doc, count: 0, error: '^p doesn’t work in Find what when Use wildcards is ticked. Untick it.' };
    if (!/^(\^p){2,}$/i.test(what) || !/^\^p$/i.test(withText)) return { doc, count: 0, error: 'This practice supports ^p^p → ^p for paragraph marks. Try that pair.' };
    // Runs of paragraph marks: every empty paragraph goes. (Word needs Replace All again for three or more in a row.)
    const blocks = doc.blocks.filter((b) => !(b.k === 'p' && !b.list && !b.runs.some((r) => r.field || r.t.trim())));
    return { doc: { ...doc, blocks }, count: doc.blocks.length - blocks.length };
  }
  if (/\^p/i.test(withText)) {
    if (!/^\^l$/i.test(what)) return { doc, count: 0, error: 'This practice supports ^l → ^p for line breaks. Try that pair.' };
    let count = 0;
    const blocks = doc.blocks.flatMap((b): Block[] => {
      if (b.k !== 'p' || !b.runs.some((r) => r.t.includes('\n'))) return [b];
      const lines: Run[][] = [[]];
      b.runs.forEach((r) =>
        r.t.split('\n').forEach((t, i) => {
          if (i) {
            lines.push([]);
            count++;
          }
          if (t || r.field) lines[lines.length - 1].push({ ...r, t });
        }),
      );
      return lines.map((runs) => ({ ...b, runs }));
    });
    return { doc: { ...doc, blocks }, count };
  }
  return replaceAll(doc, code(what), code(withText), { matchCase: o.matchCase, wholeWord: o.wholeWord && !o.wild, wild: o.wild });
}

/* ------------------------------------------------------------------ compare */

const words = (s: string) => s.match(/\s+|[^\s]+/g) ?? [];

function lcs<T>(a: T[], b: T[], eq: (x: T, y: T) => boolean): [number, number][] {
  const m = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = eq(a[i], b[j]) ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
  const out: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (eq(a[i], b[j])) out.push([i++, j++]);
    else if (m[i + 1][j] >= m[i][j + 1]) i++;
    else j++;
  }
  return out;
}

/** One paragraph's text against another's, as runs with tracked insertions and deletions. */
export function diffText(a: string, b: string, author: string): Run[] {
  const x = words(a);
  const y = words(b);
  const out: Run[] = [];
  let i = 0;
  let j = 0;
  for (const [p, q] of [...lcs(x, y, (s, t) => s === t), [x.length, y.length] as [number, number]]) {
    if (p > i) out.push({ t: x.slice(i, p).join(''), del: author });
    if (q > j) out.push({ t: y.slice(j, q).join(''), ins: author });
    if (p < x.length) out.push({ t: x[p] });
    i = p + 1;
    j = q + 1;
  }
  return tidyRuns(out);
}

/** Review > Compare: the original with every difference in the revised copy marked. */
export function compareParas(original: string[], revised: string[], author: string): Run[][] {
  const out: Run[][] = [];
  let i = 0;
  let j = 0;
  for (const [p, q] of [...lcs(original, revised, (s, t) => s === t), [original.length, revised.length] as [number, number]]) {
    const a = original.slice(i, p);
    const b = revised.slice(j, q);
    for (let k = 0; k < Math.max(a.length, b.length); k++) out.push(diffText(a[k] ?? '', b[k] ?? '', author));
    if (p < original.length) out.push([{ t: original[p] }]);
    i = p + 1;
    j = q + 1;
  }
  return out;
}

/* ----------------------------------------------------------- inspect, finish */

export interface Inspection {
  comments: number;
  revisions: number;
  props: boolean;
}
export const inspect = (doc: WordDoc): Inspection => ({ comments: doc.comments.length, revisions: revisions(doc).length, props: !!(doc.props?.author || doc.props?.company) });

export const removeComments = (doc: WordDoc): WordDoc => ({
  ...doc,
  comments: [],
  blocks: mapRuns(doc, (rs) => tidyRuns(rs.map(({ cm: _c, ...r }) => r))),
});

/* --------------------------------------------------------- content controls */

export interface Control {
  type: 'text' | 'date' | 'list' | 'check';
  title: string;
  items?: string[];
  fmt?: string;
  ph?: string;
}
export const ctlArg = (c: Control) => JSON.stringify(c);
export function ctlOf(r: Pick<Run, 'arg'>): Control {
  try {
    return JSON.parse(r.arg ?? '') as Control;
  } catch {
    return { type: 'text', title: '' };
  }
}
export const controls = (doc: WordDoc) => fieldsOf(doc, 'cc').map((r) => ({ ...ctlOf(r), value: r.t }));
export const placeholder = (c: Control) => c.ph || { text: 'Click to enter text.', date: 'Click to enter a date.', list: 'Choose an item.', check: '☐' }[c.type];

/** Contents, lists and cross-references that no longer match the document. */
export function staleFields(doc: WordDoc): string[] {
  const fresh = updateFields(doc);
  const out: string[] = [];
  const a = allRuns(doc);
  const b = allRuns(fresh);
  a.forEach((r, i) => r.field && ['seq', 'ref', 'formula'].includes(r.field) && r.t !== b[i]?.t && out.push(r.t));
  const text = (e: TocEntry[]) => e.map((x) => `${x.num ?? ''} ${x.text} ${x.label ?? x.page}`).join('|');
  doc.blocks.forEach((x, i) => {
    const y = fresh.blocks[i];
    if (x.k === 'toc' && y.k === 'toc' && text(x.entries) !== text(y.entries)) out.push(x.of ? `List of ${x.of.toLowerCase()}s` : 'Contents');
  });
  return out;
}
