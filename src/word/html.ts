/**
 * Document model ⇄ HTML for the editable page. Styles map to tags (Title h1, Heading 1 h2,
 * Heading 2 h3, Normal p) so the browser's own editing commands keep working on them.
 */
import { PICTURES, tidyRuns, type Align, type Block, type BreakBlock, type CellData, type FieldKind, type Para, type Run, type Style, type TableBlock, type TocBlock } from './model';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const TAG: Record<Style, string> = { Normal: 'p', Title: 'h1', 'Heading 1': 'h2', 'Heading 2': 'h3' };
const STYLE_OF: Record<string, Style> = { P: 'Normal', DIV: 'Normal', H1: 'Title', H2: 'Heading 1', H3: 'Heading 2', H4: 'Heading 2', H5: 'Heading 2', H6: 'Heading 2', BLOCKQUOTE: 'Normal', PRE: 'Normal' };
/** Size each style already has; a run only keeps a size that differs. */
const STYLE_SIZE: Record<Style, number> = { Normal: 11, Title: 26, 'Heading 1': 16, 'Heading 2': 13 };

/* ------------------------------------------------------------------ to HTML */

/** A desktop-app field. Its result, or its code in Alt + F9 view, is drawn by the editor from the data attributes. */
const fieldHtml = (r: Run) =>
  `<span class="fld f-${r.field}" contenteditable="false" data-field="${r.field}" data-arg="${esc(r.arg ?? '')}" data-val="${esc(r.t)}"${r.b ? ' data-b="1"' : ''}>${esc(r.t) || '&#8203;'}</span>`;

export function runsHtml(runs: Run[], fields?: { page: number | string; pages: number }): string {
  return runs
    .map((r) => {
      if (r.field && r.field !== 'page' && r.field !== 'pages') return fieldHtml(r);
      if (r.field) return `<span class="fld" contenteditable="false" data-field="${r.field}">${fields ? (r.field === 'page' ? fields.page : fields.pages) : '#'}</span>`;
      let h = esc(r.t).replace(/\n/g, '<br>');
      if (r.u) h = `<u>${h}</u>`;
      if (r.i) h = `<i>${h}</i>`;
      if (r.b) h = `<b>${h}</b>`;
      const css = [r.color && `color:${r.color}`, r.hl && `background-color:${r.hl}`, r.font && `font-family:${esc(r.font)}`, r.size && `font-size:${r.size}pt`].filter(Boolean).join(';');
      if (css) h = `<span style="${css}">${h}</span>`;
      if (r.del) h = `<del data-a="${esc(r.del)}">${h}</del>`;
      if (r.ins) h = `<ins data-a="${esc(r.ins)}">${h}</ins>`;
      if (r.cm) h = `<mark class="cm" data-cm="${esc(r.cm)}">${h}</mark>`;
      return h;
    })
    .join('');
}

function paraCss(b: { align?: Align; after?: number; line?: number; indent?: number }): string {
  const css = [
    b.align && b.align !== 'left' && `text-align:${b.align}`,
    b.after !== undefined && `margin-bottom:${b.after}pt`,
    b.line && `line-height:${b.line}`,
    b.indent && `margin-left:${(b.indent * 1.27).toFixed(2)}cm`,
  ].filter(Boolean);
  return css.length ? ` style="${css.join(';')}"` : '';
}

const inner = (runs: Run[]) => {
  const h = runsHtml(runs);
  // An empty paragraph (or one ending in a line break) needs a <br> to show its last line.
  return !h || /<br>$/.test(h) ? `${h}<br>` : h;
};

function listHtml(items: Para[], i: number, level: number): { html: string; next: number } {
  const type = items[i].list!.type;
  let html = type === 'number' ? '<ol>' : '<ul>';
  while (i < items.length && items[i].list!.level >= level) {
    const it = items[i];
    if (it.list!.level > level) {
      // A deeper item without a parent at this level: open a list inside an empty item.
      const sub = listHtml(items, i, level + 1);
      html += `<li>${sub.html}</li>`;
      i = sub.next;
      continue;
    }
    if (it.list!.type !== type) break;
    let li = `<li${paraCss(it)}>${inner(it.runs)}`;
    i++;
    if (i < items.length && items[i].list!.level > level) {
      const sub = listHtml(items, i, level + 1);
      li += sub.html;
      i = sub.next;
    }
    html += `${li}</li>`;
  }
  return { html: html + (type === 'number' ? '</ol>' : '</ul>'), next: i };
}

function tableHtml(t: TableBlock): string {
  const cls = ['wt', `t-${t.tstyle}`, t.header ? 'hdr' : '', t.banded ? 'band' : ''].filter(Boolean).join(' ');
  const rows = t.rows.map((r) => `<tr>${r.map((c) => `<td${c.align && c.align !== 'left' ? ` style="text-align:${c.align}"` : ''}>${inner(c.runs)}</td>`).join('')}</tr>`).join('');
  return `<table class="${cls}"${t.repeat ? ' data-repeat="1"' : ''}${t.noBreak ? ' data-nobreak="1"' : ''}${t.fit ? ' data-fit="1"' : ''}><tbody>${rows}</tbody></table>`;
}

export function tocHtml(t: TocBlock): string {
  const body = t.entries.length
    ? t.entries.map((e) => `<div class="toc-e l${e.level}">${e.num ? `<span class="toc-n">${e.num}</span>` : ''}<span class="toc-t">${esc(e.text)}</span><span class="toc-dots"></span><span class="toc-p">${e.label ?? e.page}</span></div>`).join('')
    : t.of
      ? `<div class="toc-empty">No captions found. Add captions with References &gt; Insert Caption, then update the table.</div>`
      : '<div class="toc-empty">No headings found. Apply Heading 1 or Heading 2 styles, then update the table.</div>';
  return `<div class="toc" contenteditable="false" data-toc="${esc(JSON.stringify(t.entries))}"${t.of ? ` data-of="${t.of}"` : ''}${t.levels ? ` data-levels="${t.levels}"` : ''}><div class="toc-h"><span>${t.of ? `List of ${t.of.toLowerCase()}s` : 'Contents'}</span><button type="button" class="toc-upd" tabindex="-1">Update Table</button></div>${body}</div>`;
}

const BREAK_LABEL = { next: 'Section Break (Next Page)', cont: 'Section Break (Continuous)', col: 'Column Break' };
export const breakHtml = (b: BreakBlock) =>
  b.sb ? `<hr class="pb sb" contenteditable="false" data-sb="${b.sb}" data-l="${BREAK_LABEL[b.sb]}"${b.sec ? ` data-sec="${esc(JSON.stringify(b.sec))}"` : ''}>` : '<hr class="pb" contenteditable="false">';

export function blocksHtml(blocks: Block[]): string {
  let html = '';
  for (let i = 0; i < blocks.length; ) {
    const b = blocks[i];
    if (b.k === 'p' && b.list) {
      const items: Para[] = [];
      while (i < blocks.length && blocks[i].k === 'p' && (blocks[i] as Para).list) items.push(blocks[i++] as Para);
      let j = 0;
      while (j < items.length) {
        const r = listHtml(items, j, 0);
        html += r.html;
        j = r.next === j ? j + 1 : r.next;
      }
      continue;
    }
    if (b.k === 'p') html += `<${TAG[b.style]}${b.cs ? ` data-cs="${esc(b.cs)}"` : ''}${paraCss(b)}>${inner(b.runs)}</${TAG[b.style]}>`;
    else if (b.k === 'pb') html += breakHtml(b);
    else if (b.k === 'table') html += tableHtml(b);
    else if (b.k === 'img') {
      const pic = PICTURES[b.pic];
      html += `<p class="pic-p wrap-${b.wrap}${b.pos ? ` pos-${b.pos}` : ''}" contenteditable="false"><img src="${pic?.src ?? ''}" data-pic="${esc(b.pic)}" data-wrap="${b.wrap}" data-w="${b.w}"${b.pos ? ` data-pos="${b.pos}"` : ''}${b.lock ? ' data-lock="1"' : ''} alt="${esc(b.alt)}" style="width:${b.w}%" draggable="false"></p>`;
    } else if (b.k === 'toc') html += tocHtml(b);
    i++;
  }
  // Always leave a paragraph at the end so there is somewhere to type after a table or picture.
  const last = blocks[blocks.length - 1];
  if (!last || last.k !== 'p' || last.list) html += '<p><br></p>';
  return html;
}

/* ---------------------------------------------------------------- from HTML */

const hex2 = (n: number) => n.toString(16).padStart(2, '0');
export function normColor(c: string): string | undefined {
  const s = c.trim().toLowerCase();
  if (!s || s === 'inherit' || s === 'initial' || s === 'transparent' || s === 'currentcolor') return undefined;
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(s);
  if (m) return m[4] !== undefined && Number(m[4]) === 0 ? undefined : `#${hex2(+m[1])}${hex2(+m[2])}${hex2(+m[3])}`;
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  if (/^#[0-9a-f]{3}$/.test(s)) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  const named: Record<string, string> = { black: '#000000', red: '#ff0000', yellow: '#ffff00', blue: '#0000ff', green: '#008000', white: '#ffffff' };
  return named[s];
}

/** Font size from CSS (pt, px or the keywords the browser's fontSize command writes). */
function cssSize(v: string): number | undefined {
  const s = v.trim();
  if (!s) return undefined;
  const m = /^([\d.]+)(pt|px)$/.exec(s);
  if (m) return Math.round((m[2] === 'px' ? Number(m[1]) * 0.75 : Number(m[1])) * 2) / 2;
  const kw: Record<string, number> = { 'x-small': 7.5, small: 10, medium: 12, large: 13.5, 'x-large': 18, 'xx-large': 24, 'xxx-large': 36 };
  return kw[s];
}

const fontName = (f: string) => f.split(',')[0].trim().replace(/^["']|["']$/g, '');

type Fmt = Omit<Run, 't'>;

function fmtFrom(el: HTMLElement, f: Fmt, style: Style): Fmt {
  const out = { ...f };
  const tag = el.tagName;
  if (tag === 'B' || tag === 'STRONG') out.b = true;
  if (tag === 'I' || tag === 'EM') out.i = true;
  if (tag === 'U') out.u = true;
  if (tag === 'INS') out.ins = el.dataset.a || 'You';
  if (tag === 'DEL' || tag === 'S' || tag === 'STRIKE') {
    if (tag === 'DEL') out.del = el.dataset.a || 'You';
  }
  if (tag === 'MARK' && el.dataset.cm) out.cm = el.dataset.cm;
  if (tag === 'FONT') {
    const c = el.getAttribute('color');
    if (c) out.color = normColor(c);
    const face = el.getAttribute('face');
    if (face) out.font = fontName(face);
  }
  const st = el.style;
  if (st) {
    const w = st.fontWeight;
    if (w === 'bold' || Number(w) >= 600) out.b = true;
    else if (w === 'normal' || (w && Number(w) < 600)) out.b = undefined;
    if (st.fontStyle === 'italic') out.i = true;
    else if (st.fontStyle === 'normal') out.i = undefined;
    const deco = st.textDecorationLine || st.textDecoration;
    if (deco?.includes('underline')) out.u = true;
    if (st.color) {
      const c = normColor(st.color);
      out.color = c === '#000000' ? undefined : c;
    }
    if (st.backgroundColor) out.hl = normColor(st.backgroundColor);
    if (st.fontFamily) {
      const n = fontName(st.fontFamily);
      out.font = /^calibri/i.test(n) || /^(inherit|initial)$/i.test(n) ? undefined : n;
    }
    if (st.fontSize) {
      const sz = cssSize(st.fontSize);
      out.size = sz === STYLE_SIZE[style] ? undefined : sz;
    }
  }
  return out;
}

const clean = (f: Fmt): Fmt => Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined && v !== false)) as Fmt;

/** Inline content of an element as runs. Nested lists are left out (the list reader handles them). */
export function runsFrom(el: Node, style: Style = 'Normal'): Run[] {
  const out: Run[] = [];
  const walk = (n: Node, f: Fmt) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const t = (n.textContent ?? '').replace(/ /g, ' ').replace(/​/g, '').replace(/\n/g, ' ');
      if (t) out.push({ t, ...clean(f) });
      return;
    }
    if (!(n instanceof HTMLElement)) return;
    const tag = n.tagName;
    if (tag === 'BR') {
      out.push({ t: '\n', ...clean(f) });
      return;
    }
    if (tag === 'UL' || tag === 'OL' || tag === 'TABLE' || tag === 'IMG' || tag === 'HR' || tag === 'STYLE' || tag === 'SCRIPT') return;
    if (n.classList.contains('fld')) {
      const kind = n.dataset.field as FieldKind;
      if (kind !== 'page' && kind !== 'pages') {
        out.push({ t: n.dataset.val ?? '', field: kind, ...(n.dataset.arg ? { arg: n.dataset.arg } : {}), ...(n.dataset.b || f.b ? { b: true } : {}) });
        return;
      }
      const field = kind;
      out.push({ t: '', field });
      return;
    }
    const nf = fmtFrom(n, f, style);
    n.childNodes.forEach((c) => walk(c, nf));
    // Block elements inside a block (the browser sometimes nests them) end a line.
    if (/^(P|DIV|H[1-6]|LI)$/.test(tag) && n !== el && n.nextSibling) out.push({ t: '\n', ...clean(f) });
  };
  el.childNodes.forEach((c) => walk(c, {}));
  // The browser keeps a <br> at the end of a block so its last line shows: that one isn't a line break.
  const last = out[out.length - 1];
  if (last && last.t === '\n') out.pop();
  return tidyRuns(out);
}

const alignOf = (el: HTMLElement): Align | undefined => {
  const a = el.style.textAlign;
  return a === 'center' || a === 'right' || a === 'justify' ? a : a === 'start' || a === 'end' ? (a === 'end' ? 'right' : undefined) : undefined;
};

function paraFrom(el: HTMLElement, style: Style, list?: Para['list']): Para {
  const p: Para = { k: 'p', style, runs: runsFrom(el, style) };
  const align = alignOf(el);
  if (align) p.align = align;
  const mb = el.style.marginBottom;
  if (mb) {
    const v = cssSize(mb);
    if (v !== undefined) p.after = v;
  }
  const lh = Number(el.style.lineHeight);
  if (lh) p.line = lh;
  const ml = el.style.marginLeft;
  if (ml && !list) {
    const cm = /^([\d.]+)cm$/.exec(ml);
    const px = /^([\d.]+)px$/.exec(ml);
    const steps = cm ? Number(cm[1]) / 1.27 : px ? Number(px[1]) / 48 : 0;
    if (steps >= 0.5) p.indent = Math.round(steps);
  }
  if (list) p.list = list;
  if (el.dataset.cs) p.cs = el.dataset.cs;
  return p;
}

function listFrom(el: HTMLElement, level: number, out: Block[]) {
  const type = el.tagName === 'OL' ? 'number' : 'bullet';
  el.childNodes.forEach((n) => {
    if (!(n instanceof HTMLElement)) return;
    if (n.tagName === 'LI') {
      const runs = runsFrom(n);
      const hasSub = [...n.children].some((c) => c.tagName === 'UL' || c.tagName === 'OL');
      if (runs.length || !hasSub) out.push({ ...paraFrom(n, 'Normal', { type, level }), runs });
      n.childNodes.forEach((c) => {
        if (c instanceof HTMLElement && (c.tagName === 'UL' || c.tagName === 'OL')) listFrom(c, level + 1, out);
      });
    } else if (n.tagName === 'UL' || n.tagName === 'OL') listFrom(n, level + 1, out);
  });
}

function tableFrom(el: HTMLTableElement): TableBlock {
  const rows: CellData[][] = [...el.rows].map((tr) =>
    [...tr.cells].map((td) => {
      const c: CellData = { runs: runsFrom(td) };
      const a = alignOf(td) ?? [...td.children].map((x) => alignOf(x as HTMLElement)).find(Boolean);
      if (a) c.align = a;
      return c;
    }),
  );
  const cls = el.classList;
  const tstyle = cls.contains('t-plain') ? 'plain' : cls.contains('t-accent') ? 'accent' : 'grid';
  return { k: 'table', rows, header: cls.contains('hdr'), banded: cls.contains('band'), tstyle, ...(el.dataset.repeat ? { repeat: true } : {}), ...(el.dataset.nobreak ? { noBreak: true } : {}), ...(el.dataset.fit ? { fit: true } : {}) };
}

/** Read the editable page back into blocks. */
export function blocksFrom(root: HTMLElement): Block[] {
  const out: Block[] = [];
  root.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const t = (n.textContent ?? '').replace(/ /g, ' ');
      if (t.trim()) out.push({ k: 'p', style: 'Normal', runs: [{ t }] });
      return;
    }
    if (!(n instanceof HTMLElement)) return;
    const tag = n.tagName;
    if (tag === 'HR') {
      const sb = n.dataset.sb as BreakBlock['sb'];
      let sec: BreakBlock['sec'];
      try {
        sec = n.dataset.sec ? JSON.parse(n.dataset.sec) : undefined;
      } catch {
        sec = undefined;
      }
      return void out.push({ k: 'pb', ...(sb ? { sb } : {}), ...(sec ? { sec } : {}) });
    }
    if (tag === 'UL' || tag === 'OL') return listFrom(n, 0, out);
    if (tag === 'TABLE') return void out.push(tableFrom(n as HTMLTableElement));
    if (n.classList.contains('toc')) {
      let entries = [];
      try {
        entries = JSON.parse(n.dataset.toc ?? '[]');
      } catch {
        entries = [];
      }
      return void out.push({ k: 'toc', entries, ...(n.dataset.of ? { of: n.dataset.of as 'Table' } : {}), ...(n.dataset.levels ? { levels: Number(n.dataset.levels) as 1 } : {}) });
    }
    const img = n.tagName === 'IMG' ? (n as HTMLImageElement) : n.querySelector('img');
    if (img && (n.classList.contains('pic-p') || n.tagName === 'IMG' || !(n.textContent ?? '').trim())) {
      const wrap = img.dataset.wrap === 'square' || img.dataset.wrap === 'topBottom' ? img.dataset.wrap : 'inline';
      return void out.push({ k: 'img', pic: img.dataset.pic ?? 'factory', alt: img.getAttribute('alt') ?? '', wrap, w: Number(img.dataset.w) || 50, ...(img.dataset.pos ? { pos: img.dataset.pos as 'left' } : {}), ...(img.dataset.lock ? { lock: true } : {}) });
    }
    if (tag === 'BR') return;
    const style = STYLE_OF[tag] ?? 'Normal';
    // A div wrapping several blocks (pasted content): read its children as blocks.
    if (tag === 'DIV' && [...n.children].some((c) => /^(P|DIV|H[1-6]|UL|OL|TABLE)$/.test(c.tagName))) {
      out.push(...blocksFrom(n));
      return;
    }
    out.push(paraFrom(n, style));
  });
  // The trailing empty paragraph the page always keeps is not part of the document.
  const last = out[out.length - 1];
  if (last && last.k === 'p' && !last.runs.length && !last.list && last.style === 'Normal' && out.length > 1) {
    const prev = out[out.length - 2];
    if (prev.k !== 'p' || prev.list) out.pop();
  }
  return out;
}
