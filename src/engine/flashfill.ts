/**
 * Flash Fill (Ctrl + E): learn a text transformation from typed examples.
 *
 * The source text is split into words. Each word of an example result is explained
 * as "word i of the source" (counted from the start or the end), optionally
 * re-cased (UPPER, lower, Proper) or cut to its first letters, and separators are
 * kept as literal text. The first explanation that fits every example is applied
 * to the remaining rows.
 */

type Case = 'same' | 'proper' | 'upper' | 'lower';
type Part =
  | { kind: 'lit'; text: string }
  | { kind: 'word'; from: 'start' | 'end'; i: number; cs: Case; prefix: number };

interface Seg {
  text: string;
  isWord: boolean;
}

const words = (s: string) => s.match(/[\p{L}\p{N}]+/gu) ?? [];

function segments(s: string): Seg[] {
  const out: Seg[] = [];
  const re = /([\p{L}\p{N}]+)|([^\p{L}\p{N}]+)/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push({ text: m[0], isWord: !!m[1] });
  return out;
}

const proper = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

function recase(w: string, cs: Case): string {
  switch (cs) {
    case 'upper': return w.toUpperCase();
    case 'lower': return w.toLowerCase();
    case 'proper': return proper(w);
    default: return w;
  }
}

/** Every way the output word could have come from the source words, most natural first. */
function candidates(target: string, src: string[]): Part[] {
  const out: Part[] = [];
  const cases: Case[] = ['same', 'proper', 'upper', 'lower'];
  for (const prefix of [0, ...Array.from({ length: target.length }, (_, i) => i + 1)]) {
    for (const cs of cases) {
      src.forEach((w, i) => {
        const piece = prefix ? w.slice(0, prefix) : w;
        if (prefix && prefix >= w.length) return;
        if (recase(piece, cs) === target) {
          out.push({ kind: 'word', from: 'start', i, cs, prefix });
          out.push({ kind: 'word', from: 'end', i: src.length - 1 - i, cs, prefix });
        }
      });
    }
  }
  out.push({ kind: 'lit', text: target });
  return out;
}

const samePart = (a: Part, b: Part) => JSON.stringify(a) === JSON.stringify(b);

function apply(part: Part, src: string[]): string | null {
  if (part.kind === 'lit') return part.text;
  const idx = part.from === 'start' ? part.i : src.length - 1 - part.i;
  const w = src[idx];
  if (w === undefined) return null;
  return recase(part.prefix ? w.slice(0, part.prefix) : w, part.cs);
}

export interface FlashFillResult {
  ok: boolean;
  values: (string | null)[];
}

/**
 * sources[i] is the text the row is built from; examples[i] is what the learner typed
 * (null where Flash Fill should fill in).
 */
export function flashFill(sources: string[], examples: (string | null)[]): FlashFillResult {
  const exRows = examples
    .map((e, i) => ({ e, i }))
    .filter((x): x is { e: string; i: number } => x.e !== null && x.e !== '');
  const fail = { ok: false, values: examples };
  if (!exRows.length) return fail;

  const shapes = exRows.map(({ e }) => segments(e));
  const n = shapes[0].length;
  if (!shapes.every((s) => s.length === n)) return fail;

  const program: Part[] = [];
  for (let k = 0; k < n; k++) {
    const segs = shapes.map((s) => s[k]);
    if (!segs[0].isWord) {
      if (!segs.every((s) => !s.isWord && s.text === segs[0].text)) return fail;
      program.push({ kind: 'lit', text: segs[0].text });
      continue;
    }
    if (!segs.every((s) => s.isWord)) return fail;
    let common = candidates(segs[0].text, words(sources[exRows[0].i]));
    for (let x = 1; x < exRows.length; x++) {
      const more = candidates(segs[x].text, words(sources[exRows[x].i]));
      common = common.filter((c) => more.some((m) => samePart(c, m)));
    }
    // Prefer taking text from the source over typing a constant.
    const pick = common.find((c) => c.kind === 'word') ?? common[0];
    if (!pick) return fail;
    program.push(pick);
  }
  if (program.every((p) => p.kind === 'lit')) return fail;

  const values = examples.map((e, i) => {
    if (e !== null && e !== '') return e;
    const src = words(sources[i] ?? '');
    if (!src.length) return null;
    const parts = program.map((p) => apply(p, src));
    return parts.some((p) => p === null) ? null : parts.join('');
  });
  return { ok: true, values };
}
