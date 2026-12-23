/**
 * Helpers for the editable page: caret positions that survive a re-render, the blocks a
 * selection touches, inline formatting of a selection, tracked insertions and deletions, and
 * finding text. All of them work on the live DOM of the page.
 */
import { findRegex, MISSPELLINGS, type FindOpts } from './model';

export const BLOCKS = 'p,h1,h2,h3,h4,h5,h6,li,td';
const isBlock = (n: Node): n is HTMLElement => n instanceof HTMLElement && n.matches(BLOCKS) && !n.classList.contains('pic-p');

export function blockOf(n: Node | null, root: HTMLElement): HTMLElement | null {
  let cur: Node | null = n;
  while (cur && cur !== root) {
    if (isBlock(cur)) return cur;
    cur = cur.parentNode;
  }
  return null;
}

export const closestEl = (n: Node | null, sel: string, root?: HTMLElement): HTMLElement | null => {
  const el = n instanceof HTMLElement ? n : (n?.parentElement ?? null);
  const hit = el?.closest<HTMLElement>(sel) ?? null;
  return hit && (!root || root.contains(hit)) ? hit : null;
};

export function pageRange(root: HTMLElement): Range | null {
  const sel = window.getSelection();
  if (!sel?.rangeCount) return null;
  const r = sel.getRangeAt(0);
  return root.contains(r.commonAncestorContainer) ? r : null;
}

/* ------------------------------------------------------------ caret offsets */

const before = (node: Node, target: Range) => {
  const r = document.createRange();
  r.setStartBefore(node);
  return r.compareBoundaryPoints(Range.START_TO_START, target) < 0;
};

/** A position as a count of characters (plus one per block) from the top of the page. */
export function offsetOf(root: HTMLElement, node: Node, off: number): number {
  const target = document.createRange();
  target.setStart(node, off);
  let n = 0;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let cur = w.nextNode(); cur; cur = w.nextNode()) {
    if (cur.nodeType === Node.TEXT_NODE) {
      if (cur === node) return n + off;
      if (!before(cur, target)) break;
      n += (cur as Text).length;
    } else if (isBlock(cur)) {
      if (!before(cur, target)) break;
      n++;
    }
  }
  return n;
}

export function caretOffsets(root: HTMLElement): { start: number; end: number } | null {
  const r = pageRange(root);
  if (!r) return null;
  return { start: offsetOf(root, r.startContainer, r.startOffset), end: offsetOf(root, r.endContainer, r.endOffset) };
}

function pointAt(root: HTMLElement, k: number): [Node, number] {
  let n = 0;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let last: [Node, number] = [root, root.childNodes.length];
  for (let cur = w.nextNode(); cur; cur = w.nextNode()) {
    if (cur.nodeType === Node.TEXT_NODE) {
      const len = (cur as Text).length;
      if (k <= n + len && !(cur.parentElement?.isContentEditable === false)) return [cur, k - n];
      n += len;
      last = [cur, len];
    } else if (isBlock(cur)) {
      n++;
      if (k === n && !cur.textContent) return [cur, 0];
      last = [cur, 0];
    }
  }
  return last;
}

/** A range between two text offsets of the page (the reverse of caretOffsets). */
export function rangeAt(root: HTMLElement, start: number, end = start): Range | null {
  const r = document.createRange();
  try {
    r.setStart(...pointAt(root, start));
    r.setEnd(...pointAt(root, end));
    return r;
  } catch {
    return null;
  }
}

/** Offsets of a kept range, and the text before and after it. */
export function keptPlace(root: HTMLElement, r: Range) {
  const part = (a: Node, ao: number, b: Node, bo: number) => {
    const x = document.createRange();
    x.setStart(a, ao);
    x.setEnd(b, bo);
    return x.toString();
  };
  const end = root.childNodes.length;
  return {
    start: offsetOf(root, r.startContainer, r.startOffset),
    end: offsetOf(root, r.endContainer, r.endOffset),
    total: offsetOf(root, root, end),
    head: part(root, 0, r.startContainer, r.startOffset),
    tail: part(r.endContainer, r.endOffset, root, end),
  };
}

/** The same place in a page that was drawn again, also when text was added or removed before it. */
export function placeAgain(root: HTMLElement, p: ReturnType<typeof keptPlace>): Range | null {
  const text = root.textContent ?? '';
  const shift = !text.startsWith(p.head) && text.endsWith(p.tail) ? offsetOf(root, root, root.childNodes.length) - p.total : 0;
  return rangeAt(root, p.start + shift, p.end + shift);
}

export function setCaret(root: HTMLElement, start: number, end = start) {
  const sel = window.getSelection();
  if (!sel) return;
  const r = document.createRange();
  const [a, ao] = pointAt(root, start);
  const [b, bo] = pointAt(root, end);
  try {
    r.setStart(a, ao);
    r.setEnd(b, bo);
    sel.removeAllRanges();
    sel.addRange(r);
  } catch {
    /* the page changed under us: leave the caret where it is */
  }
}

/* ------------------------------------------------------------------ blocks */

/** Text offset of a point inside a block. */
export function offsetInBlock(block: HTMLElement, node: Node, off: number): number {
  const r = document.createRange();
  r.setStart(block, 0);
  r.setEnd(node, off);
  return r.toString().length;
}

/** A drag from one cell to another selects the box of cells between them, as in Word, not the text in between. */
export function cellBox(root: HTMLElement, r: Range): HTMLTableCellElement[] | null {
  const cell = (n: Node) => (n instanceof Element ? n : n.parentElement)?.closest<HTMLTableCellElement>('td, th') ?? null;
  const a = cell(r.startContainer);
  const b = cell(r.endContainer);
  const table = a?.closest('table');
  if (!a || !b || a === b || !table || !root.contains(table) || b.closest('table') !== table) return null;
  const rowOf = (c: HTMLTableCellElement) => (c.parentElement as HTMLTableRowElement).rowIndex;
  const [c1, c2] = [a.cellIndex, b.cellIndex].sort((x, y) => x - y);
  return [...table.querySelectorAll<HTMLTableCellElement>('td, th')].filter((c) => rowOf(c) >= rowOf(a) && rowOf(c) <= rowOf(b) && c.cellIndex >= c1 && c.cellIndex <= c2);
}

/** Shade the box of selected cells instead of the browser's text selection (where the browser can). */
export function showCells(root: HTMLElement | null) {
  if (!root || !('highlights' in CSS) || typeof Highlight === 'undefined') return;
  const r = pageRange(root);
  const cells = r && !r.collapsed ? cellBox(root, r) : null;
  root.toggleAttribute('data-cells', !!cells);
  if (!cells) return void CSS.highlights.delete('wd-cells');
  CSS.highlights.set(
    'wd-cells',
    new Highlight(
      ...cells.map((c) => {
        const x = document.createRange();
        x.selectNodeContents(c);
        return x;
      }),
    ),
  );
}

/** The paragraphs, headings, list items and cells the selection touches. */
export function selectedBlocks(root: HTMLElement): HTMLElement[] {
  const r = pageRange(root);
  if (!r) return [];
  const first = blockOf(r.startContainer, root);
  if (r.collapsed) return first ? [first] : [];
  const cells = cellBox(root, r);
  if (cells) return cells;
  const out = [...root.querySelectorAll<HTMLElement>(BLOCKS)].filter((b) => isBlock(b) && r.intersectsNode(b));
  // A selection that ends at the very start of a block (triple-click does this) leaves that block out.
  return out.filter((b) => b === first || !b.contains(r.endContainer) || offsetInBlock(b, r.endContainer, r.endOffset) > 0 || b.contains(r.startContainer));
}

/** The direct block children of the page (paragraphs, headings, lists, tables, pictures…). */
export const topBlock = (n: Node | null, root: HTMLElement): HTMLElement | null => {
  let cur: Node | null = n;
  while (cur && cur.parentNode !== root) cur = cur.parentNode;
  return cur instanceof HTMLElement ? cur : null;
};

/* --------------------------------------------------------- inline formatting */

const idx = (n: Node) => Array.prototype.indexOf.call(n.parentNode!.childNodes, n) as number;

/** Split inline elements between (node, off) and the block, so the point falls between two children of the block. */
function splitAt(block: HTMLElement, node: Node, off: number): number {
  let n = node;
  let o = off;
  while (n !== block) {
    const parent = n.parentNode!;
    if (n.nodeType === Node.TEXT_NODE) {
      const t = n as Text;
      if (o > 0 && o < t.length) {
        t.splitText(o);
        o = idx(t) + 1;
      } else o = idx(t) + (o === 0 ? 0 : 1);
    } else {
      if (o > 0 && o < n.childNodes.length) {
        const clone = n.cloneNode(false);
        while (n.childNodes.length > o) clone.appendChild(n.childNodes[o]);
        parent.insertBefore(clone, n.nextSibling);
        o = idx(n) + 1;
      } else o = idx(n) + (o === 0 || !n.childNodes.length ? 0 : 1);
    }
    n = parent;
  }
  return o;
}

/** For each block the range touches, the children of the block that the range covers (after splitting). */
export function isolate(root: HTMLElement, r: Range): { block: HTMLElement; nodes: Node[] }[] {
  const blocks = selectedBlocks(root);
  const sNode = r.startContainer;
  const sOff = r.startOffset;
  const eNode = r.endContainer;
  const eOff = r.endOffset;
  return blocks.map((block) => {
    const hasEnd = block.contains(eNode);
    const hasStart = block.contains(sNode);
    let e = hasEnd ? splitAt(block, eNode, eOff) : block.childNodes.length;
    const count = block.childNodes.length;
    const s = hasStart ? splitAt(block, sNode, sOff) : 0;
    e += block.childNodes.length - count;
    const nodes = [...block.childNodes].slice(s, e).filter((n) => !(n instanceof HTMLElement && /^(UL|OL)$/.test(n.tagName)));
    return { block, nodes };
  });
}

const KEEP = /^(INS|DEL|MARK|BR|IMG)$/;

/** Take character formatting off nodes (keeping tracked changes, comments and fields). */
function strip(n: Node, props?: string[]) {
  if (!(n instanceof HTMLElement)) return;
  [...n.childNodes].forEach((c) => strip(c, props));
  if (n.classList.contains('fld')) return;
  if (props) {
    props.forEach((p) => n.style.removeProperty(p));
    if (props.includes('font-weight') && /^(B|STRONG)$/.test(n.tagName)) return unwrap(n);
    if (props.includes('font-style') && /^(I|EM)$/.test(n.tagName)) return unwrap(n);
    if (props.includes('color') && n.tagName === 'FONT') n.removeAttribute('color');
    if (props.includes('font-family') && n.tagName === 'FONT') n.removeAttribute('face');
    if ((n.tagName === 'SPAN' || n.tagName === 'FONT') && !n.getAttribute('style')?.trim() && !n.attributes.length) unwrap(n);
    else if (n.tagName === 'SPAN' && !n.style.length && n.attributes.length === 1 && n.hasAttribute('style')) unwrap(n);
    return;
  }
  if (KEEP.test(n.tagName)) {
    n.removeAttribute('style');
    return;
  }
  unwrap(n);
}

function unwrap(el: HTMLElement) {
  const p = el.parentNode;
  if (!p) return;
  while (el.firstChild) p.insertBefore(el.firstChild, el);
  p.removeChild(el);
}

/** Clear character formatting from the selection (Ctrl + Space). */
export function clearInline(root: HTMLElement): boolean {
  const r = pageRange(root);
  if (!r || r.collapsed) return false;
  const at = caretOffsets(root)!;
  const parts = isolate(root, r);
  parts.forEach(({ block, nodes }) => {
    nodes.forEach((n) => strip(n));
    block.normalize();
  });
  setCaret(root, at.start, at.end);
  return parts.length > 0;
}

/** Give the selection one CSS property (font size, font, colour, highlight). */
export function applyInline(root: HTMLElement, css: Record<string, string | null>): boolean {
  const r = pageRange(root);
  if (!r || r.collapsed) return false;
  const at = caretOffsets(root)!;
  const props = Object.keys(css);
  isolate(root, r).forEach(({ block, nodes }) => {
    if (!nodes.length) return;
    nodes.forEach((n) => strip(n, props));
    // strip() may have unwrapped some of the nodes: take the run between the first and last again.
    const set = Object.entries(css).filter(([, v]) => v);
    if (set.length) {
      const span = document.createElement('span');
      set.forEach(([k, v]) => span.style.setProperty(k, v!));
      const live = nodes.filter((n) => n.parentNode === block);
      const first = live[0] ?? null;
      if (first) block.insertBefore(span, first);
      // Everything from the old first node up to the old last node moves into the span.
      const lastLive = live[live.length - 1];
      let cur = span.nextSibling;
      while (cur) {
        const next: ChildNode | null = cur.nextSibling;
        span.appendChild(cur);
        if (cur === lastLive) break;
        cur = next;
      }
    }
    block.normalize();
  });
  setCaret(root, at.start, at.end);
  return true;
}

/** Change the case of the selected text: lower → UPPER → Capitalize Each Word → lower (Shift + F3). */
export function changeCase(root: HTMLElement, mode?: 'upper' | 'lower' | 'title' | 'sentence'): boolean {
  const r = pageRange(root);
  if (!r || r.collapsed) return false;
  const at = caretOffsets(root)!;
  const text = r.toString();
  const m =
    mode ??
    (text === text.toLowerCase() ? 'upper' : text === text.toUpperCase() ? 'title' : 'lower');
  const nodes: [Text, number, number][] = [];
  const w = document.createTreeWalker(r.commonAncestorContainer.nodeType === Node.TEXT_NODE ? r.commonAncestorContainer.parentNode! : r.commonAncestorContainer, NodeFilter.SHOW_TEXT);
  for (let cur = w.nextNode() as Text | null; cur; cur = w.nextNode() as Text | null) {
    if (!r.intersectsNode(cur)) continue;
    const s = cur === r.startContainer ? r.startOffset : 0;
    const e = cur === r.endContainer ? r.endOffset : cur.length;
    if (e > s) nodes.push([cur, s, e]);
  }
  let prev = ' ';
  for (const [t, s, e] of nodes) {
    const part = t.data.slice(s, e);
    let out = '';
    for (const ch of part) {
      if (m === 'upper') out += ch.toUpperCase();
      else if (m === 'lower') out += ch.toLowerCase();
      else if (m === 'title') out += /[\s(“"'-]/.test(prev) ? ch.toUpperCase() : ch.toLowerCase();
      else out += /[.!?]\s*$/.test(prev) || prev === ' ' ? ch.toUpperCase() : ch.toLowerCase();
      prev = ch;
    }
    t.data = t.data.slice(0, s) + out + t.data.slice(e);
  }
  setCaret(root, at.start, at.end);
  return true;
}

/** Copy the look of the text at the caret, for Format Painter. */
export function lookAt(root: HTMLElement): Record<string, string | null> {
  const r = pageRange(root);
  const el = r ? closestEl(r.startContainer, '*', root) : null;
  if (!el) return {};
  const cs = getComputedStyle(el);
  const tags = (sel: string) => !!el.closest(sel);
  return {
    'font-weight': Number(cs.fontWeight) >= 600 || tags('b,strong') ? 'bold' : null,
    'font-style': cs.fontStyle === 'italic' ? 'italic' : null,
    'text-decoration': tags('u') ? 'underline' : null,
    color: el.closest<HTMLElement>('[style*="color"]:not([style*="background"])')?.style.color || null,
    'background-color': el.closest<HTMLElement>('[style*="background"]')?.style.backgroundColor || null,
    'font-family': el.closest<HTMLElement>('[style*="font-family"]')?.style.fontFamily || null,
    'font-size': el.closest<HTMLElement>('[style*="font-size"]')?.style.fontSize || null,
  };
}

/** Put a copied look on the selection: clear what is there, then wrap. */
export function paintLook(root: HTMLElement, look: Record<string, string | null>): boolean {
  if (!clearInline(root)) return false;
  return applyInline(root, look);
}

/* ------------------------------------------------------------ track changes */

const mineIns = (n: Node | null, root: HTMLElement) => {
  const el = closestEl(n, 'ins', root);
  return el && (el.dataset.a ?? 'You') === 'You' ? el : null;
};

/** Mark the range as deleted: text becomes <del>, except your own tracked insertions, which really go. Returns characters really removed. */
export function markDeleted(root: HTMLElement, r: Range): number {
  let removed = 0;
  const mark = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!(n as Text).length) return;
      if (mineIns(n, root)) {
        removed += (n as Text).length;
        n.parentNode!.removeChild(n);
        return;
      }
      if (closestEl(n, 'del', root)) return;
      const d = document.createElement('del');
      d.dataset.a = 'You';
      n.parentNode!.insertBefore(d, n);
      d.appendChild(n);
      return;
    }
    if (!(n instanceof HTMLElement) || n.tagName === 'DEL' || n.tagName === 'BR' || n.classList.contains('fld')) return;
    if (n.tagName === 'INS' && (n.dataset.a ?? 'You') === 'You') {
      removed += (n.textContent ?? '').length;
      n.remove();
      return;
    }
    [...n.childNodes].forEach(mark);
  };
  isolate(root, r).forEach(({ block, nodes }) => {
    nodes.forEach(mark);
    block.querySelectorAll('ins:empty').forEach((e) => e.remove());
  });
  return removed;
}

/** Type text as a tracked insertion at the caret (replacing a selection as a tracked deletion). */
export function insertTracked(root: HTMLElement, text: string) {
  let r = pageRange(root);
  if (!r) return;
  let at = caretOffsets(root)!;
  if (!r.collapsed) {
    const removed = markDeleted(root, r);
    at = { start: at.end - removed, end: at.end - removed };
    setCaret(root, at.start);
    r = pageRange(root)!;
  }
  // Never type inside a deletion: step out of it.
  const d = closestEl(r.startContainer, 'del', root);
  if (d) {
    const atStart = offsetInBlock(d, r.startContainer, r.startOffset) === 0;
    r.setStartBefore(d);
    if (!atStart) r.setStartAfter(d);
    r.collapse(true);
  }
  const node = document.createTextNode(text);
  if (mineIns(r.startContainer, root)) r.insertNode(node);
  else {
    const ins = document.createElement('ins');
    ins.dataset.a = 'You';
    ins.appendChild(node);
    r.insertNode(ins);
  }
  const sel = window.getSelection()!;
  const nr = document.createRange();
  nr.setStart(node, node.length);
  nr.collapse(true);
  sel.removeAllRanges();
  sel.addRange(nr);
}

/** Accept or reject one tracked change element. */
export function settleEl(el: HTMLElement, accept: boolean) {
  const keep = (el.tagName === 'INS') === accept;
  if (keep) unwrap(el);
  else el.remove();
}

/* -------------------------------------------------------------- comments */

/** Wrap the selected text in a comment anchor. */
export function anchorComment(root: HTMLElement, id: string): boolean {
  const r = pageRange(root);
  if (!r || r.collapsed) return false;
  const at = caretOffsets(root)!;
  isolate(root, r).forEach(({ block, nodes }) => {
    if (!nodes.length) return;
    const m = document.createElement('mark');
    m.className = 'cm';
    m.dataset.cm = id;
    block.insertBefore(m, nodes[0]);
    nodes.forEach((n) => m.appendChild(n));
  });
  setCaret(root, at.start, at.end);
  return true;
}

/* ------------------------------------------------------------------- find */

export interface TextBlock {
  block: HTMLElement;
  text: string;
  map: { node: Text; start: number }[];
}

/** The text of every block (without deleted text), with where each piece lives. */
export function textIndex(root: HTMLElement): TextBlock[] {
  const out: TextBlock[] = [];
  root.querySelectorAll<HTMLElement>(BLOCKS).forEach((block) => {
    if (!isBlock(block)) return;
    let text = '';
    const map: TextBlock['map'] = [];
    const w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    for (let cur = w.nextNode() as Text | null; cur; cur = w.nextNode() as Text | null) {
      if (blockOf(cur, root) !== block || closestEl(cur, 'del', block)) continue;
      map.push({ node: cur, start: text.length });
      text += cur.data.replace(/ /g, ' ');
    }
    out.push({ block, text, map });
  });
  return out;
}

export function rangeIn(tb: TextBlock, start: number, end: number): Range {
  const r = document.createRange();
  const at = (k: number, isEnd: boolean): [Node, number] => {
    for (let i = 0; i < tb.map.length; i++) {
      const m = tb.map[i];
      const len = m.node.length;
      if (k < m.start + len || (k === m.start + len && (isEnd || i === tb.map.length - 1))) return [m.node, k - m.start];
    }
    return [tb.block, tb.block.childNodes.length];
  };
  const [a, ao] = at(start, false);
  const [b, bo] = at(end, true);
  r.setStart(a, ao);
  r.setEnd(b, bo);
  return r;
}

export interface Match {
  tb: TextBlock;
  start: number;
  end: number;
}

export function findAll(root: HTMLElement, what: string, o: FindOpts): Match[] {
  if (!what) return [];
  const re = findRegex(what, o);
  return textIndex(root).flatMap((tb) => [...tb.text.matchAll(re)].map((m) => ({ tb, start: m.index!, end: m.index! + m[0].length })));
}

export function selectRange(r: Range) {
  const sel = window.getSelection();
  if (!sel) return;
  sel.removeAllRanges();
  sel.addRange(r);
  const el = r.startContainer instanceof HTMLElement ? r.startContainer : r.startContainer.parentElement;
  el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

/** Misspelled words in the page, for the red squiggles. */
export function spellRanges(root: HTMLElement, ignored: Set<string>): { range: Range; word: string }[] {
  return textIndex(root).flatMap((tb) =>
    [...tb.text.matchAll(/[\p{L}]+/gu)]
      .filter((m) => MISSPELLINGS[m[0].toLowerCase()] && !ignored.has(m[0].toLowerCase()))
      .map((m) => ({ range: rangeIn(tb, m.index!, m.index! + m[0].length), word: m[0] })),
  );
}

/* --------------------------------------------------------------- highlights */

interface HighlightRegistry {
  set(name: string, h: unknown): void;
  delete(name: string): void;
}
const registry = (): HighlightRegistry | null => (globalThis.CSS && 'highlights' in CSS ? (CSS as unknown as { highlights: HighlightRegistry }).highlights : null);
const HighlightCtor = (): (new (...r: Range[]) => unknown) | null => ((globalThis as Record<string, unknown>).Highlight as never) ?? null;

/** Paint ranges with a named ::highlight() style (find results, spelling, spaces). */
export function paint(name: string, ranges: Range[]) {
  const reg = registry();
  const H = HighlightCtor();
  if (!reg || !H) return;
  if (!ranges.length) reg.delete(name);
  else reg.set(name, new H(...ranges));
}

/** Every space in the page, so ¶ mode can show them. */
export function spaceRanges(root: HTMLElement): Range[] {
  return textIndex(root).flatMap((tb) => [...tb.text.matchAll(/ +/g)].map((m) => rangeIn(tb, m.index!, m.index! + m[0].length)));
}

/* ---------------------------------------------------------- mouse selection */

export function caretFromPoint(x: number, y: number): { node: Node; offset: number } | null {
  const d = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  if (d.caretPositionFromPoint) {
    const p = d.caretPositionFromPoint(x, y);
    return p ? { node: p.offsetNode, offset: p.offset } : null;
  }
  const r = d.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}

/** Select the sentence at a point (Ctrl + click). */
export function selectSentenceAt(root: HTMLElement, x: number, y: number): boolean {
  const p = caretFromPoint(x, y);
  if (!p) return false;
  const block = blockOf(p.node, root);
  if (!block) return false;
  const tb = textIndex(root).find((t) => t.block === block);
  if (!tb) return false;
  const off = offsetInBlock(block, p.node, p.offset);
  for (const m of tb.text.matchAll(/[^.!?]+(?:[.!?]+|$)\s*/g)) {
    const s = m.index!;
    const e = s + m[0].length;
    if (off >= s && off <= e) {
      const sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(rangeIn(tb, s, e));
      return true;
    }
  }
  return false;
}

/** Select the line at a height (a click in the left margin). */
export function selectLineAt(root: HTMLElement, y: number): boolean {
  const box = root.getBoundingClientRect();
  const cs = getComputedStyle(root);
  const zoom = Number((root.closest('.wd-sheet') as HTMLElement | null)?.style.zoom || 1) || 1;
  const left = box.left + (parseFloat(cs.paddingLeft) + 2) * zoom;
  const p = caretFromPoint(left, y);
  if (!p || !root.contains(p.node)) return false;
  const sel = window.getSelection() as Selection & { modify?: (a: string, d: string, g: string) => void };
  const r = document.createRange();
  r.setStart(p.node, p.offset);
  r.collapse(true);
  sel.removeAllRanges();
  sel.addRange(r);
  if (!sel.modify) return true;
  sel.modify('move', 'backward', 'lineboundary');
  sel.modify('extend', 'forward', 'lineboundary');
  return true;
}

/* -------------------------------------------------------------------- lists */

/** Take a list item out of its list as a paragraph, splitting the list around it. */
export function unlistItem(li: HTMLElement): HTMLElement {
  const list = li.parentElement!;
  const p = document.createElement('p');
  p.innerHTML = li.innerHTML || '<br>';
  p.querySelectorAll(':scope > ul, :scope > ol').forEach((x) => x.remove());
  const rest = document.createElement(list.tagName);
  while (li.nextSibling) rest.appendChild(li.nextSibling);
  list.after(p);
  if (rest.childNodes.length) p.after(rest);
  li.remove();
  if (!list.children.length) list.remove();
  return p;
}

/** Join lists of the same kind that sit next to each other. */
function mergeLists(root: HTMLElement) {
  for (const el of [...root.children]) {
    const prev = el.previousElementSibling;
    if (prev && /^(UL|OL)$/.test(el.tagName) && prev.tagName === el.tagName) {
      while (el.firstChild) prev.appendChild(el.firstChild);
      el.remove();
    }
  }
}

/**
 * Bullets or numbering for the given blocks, like Word's buttons: if every block is already in
 * that kind of list it is turned off, otherwise each block becomes an item of that kind of list.
 * Headings turned into list items become plain text items.
 */
export function toggleList(root: HTMLElement, blocks: HTMLElement[], tag: 'UL' | 'OL', forceOff = false) {
  const bs = blocks.filter((b) => (b.tagName === 'LI' && b.parentElement?.parentElement === root) || (/^(P|H1|H2|H3)$/.test(b.tagName) && b.parentElement === root && !b.classList.contains('pic-p')));
  if (!bs.length) return;
  const off = forceOff || bs.every((b) => b.tagName === 'LI' && b.parentElement!.tagName === tag);
  for (const b of bs) {
    const p = b.tagName === 'LI' ? unlistItem(b) : b;
    if (off) continue;
    const list = document.createElement(tag);
    const li = document.createElement('li');
    li.innerHTML = p.innerHTML || '<br>';
    list.appendChild(li);
    p.replaceWith(list);
  }
  mergeLists(root);
}
