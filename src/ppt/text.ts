/**
 * Slide text as HTML and back: each paragraph is a <p data-lvl> in a contentEditable box, and the
 * runs inside use the Word course's run reader, so bold, colours, fonts and sizes work the same.
 */
import { runsFrom, runsHtml } from '../word/html';
import { tidyRuns } from '../word/model';
import { baseSize, type LayoutName, type Obj, type TAlign, type TPara } from './model';

/** Whether a paragraph shows a bullet. */
export const hasBullet = (o: Obj, p: TPara) => p.bullet ?? o.kind === 'body';

export function parasHtml(o: Obj, layout?: LayoutName): string {
  return (o.paras ?? [])
    .map((p) => {
      const css = [`font-size:${baseSize(o, p.lvl, layout)}pt`, p.align && `text-align:${p.align}`].filter(Boolean).join(';');
      const h = runsHtml(p.runs);
      const b = p.bullet === undefined ? '' : ` data-b="${p.bullet ? 1 : 0}"`;
      return `<p data-lvl="${p.lvl}"${b} style="${css}">${!h || /<br>$/.test(h) ? `${h}<br>` : h}</p>`;
    })
    .join('');
}

const alignOf = (el: HTMLElement): TAlign | undefined => {
  const a = el.style.textAlign;
  return a === 'center' || a === 'right' ? a : undefined;
};

/** Read a text box back into paragraphs. */
export function parasFrom(root: HTMLElement): TPara[] {
  const out: TPara[] = [];
  let loose: Node[] = [];
  const flush = () => {
    if (!loose.length) return;
    const wrap = document.createElement('p');
    loose.forEach((n) => wrap.appendChild(n.cloneNode(true)));
    out.push({ runs: runsFrom(wrap), lvl: 0 });
    loose = [];
  };
  root.childNodes.forEach((n) => {
    if (n instanceof HTMLElement && /^(P|DIV|H[1-6]|LI)$/.test(n.tagName)) {
      flush();
      // A run the same size as its paragraph has no size of its own (Format Painter copies the paragraph's).
      const base = parseFloat(n.style.fontSize);
      const runs = runsFrom(n).map((r) => (r.size !== undefined && Math.abs(r.size - base) < 0.3 ? { ...r, size: undefined } : r));
      const p: TPara = { runs: tidyRuns(runs.map((r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined)) as typeof r)), lvl: Math.max(0, Math.min(4, Number(n.dataset.lvl) || 0)) };
      const a = alignOf(n);
      if (a) p.align = a;
      if (n.dataset.b !== undefined) p.bullet = n.dataset.b === '1';
      out.push(p);
    } else if (n.nodeType === Node.TEXT_NODE ? (n.textContent ?? '') !== '' : n instanceof HTMLElement && n.tagName !== 'BR') loose.push(n);
  });
  flush();
  // Text the reader sees as one empty paragraph is no text at all (so the placeholder prompt shows).
  if (out.every((p) => !p.runs.some((r) => r.t.trim()))) return [];
  return out;
}

/** The paragraphs (<p>) the selection touches inside a text box. */
export function selectedParas(root: HTMLElement): HTMLElement[] {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return [];
  const r = sel.getRangeAt(0);
  if (!root.contains(r.commonAncestorContainer)) return [];
  const ps = [...root.querySelectorAll<HTMLElement>(':scope > p, :scope > div')];
  const hit = ps.filter((p) => r.intersectsNode(p));
  if (hit.length) return hit;
  return ps.length ? [ps[0]] : [];
}
