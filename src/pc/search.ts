/**
 * File Explorer's search filters (Computer Skills Intermediate): ext:, kind:, size:, datemodified:,
 * "exact phrase", NOT and OR, combined in one search. Also the sums Windows Search answers.
 */
import { baseName, driveOf, extOf, NOW, type Entry, type Fs } from './model';

type Test = (name: string, e: Entry) => boolean;

const KINDS: Record<string, string[]> = {
  picture: ['.jpg', '.png'],
  document: ['.docx', '.pdf', '.txt', '.xlsx', '.pptx', '.csv'],
  video: ['.mp4'],
  program: ['.exe'],
};
const UNIT: Record<string, number> = { kb: 1, mb: 1024, gb: 1024 * 1024 };

/** From (inclusive) and to (exclusive) for a period such as "last month", on the practice computer's date. */
export function period(p: string): [Date, Date] | null {
  const n = new Date(NOW);
  const d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  const add = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  // Weeks start on Monday, as they do in Sri Lanka and the UK.
  const week = add(d0, -((d0.getDay() + 6) % 7));
  const month = (k: number) => new Date(n.getFullYear(), n.getMonth() + k, 1);
  const year = (k: number) => new Date(n.getFullYear() + k, 0, 1);
  switch (p.toLowerCase()) {
    case 'today':
      return [d0, add(d0, 1)];
    case 'yesterday':
      return [add(d0, -1), d0];
    case 'this week':
      return [week, add(week, 7)];
    case 'last week':
      return [add(week, -7), week];
    case 'this month':
      return [month(0), month(1)];
    case 'last month':
      return [month(-1), month(0)];
    case 'this year':
      return [year(0), year(1)];
    case 'last year':
      return [year(-1), year(0)];
  }
  return null;
}

const TOKEN = /(?:(?:datemodified|modified|date):\s*(today|yesterday|(?:this|last) (?:week|month|year)))|(?:ext:\s*\.?(\w+))|(?:kind:\s*=?\s*(\w+))|(?:size:\s*([<>]?=?)\s*([\d.]+)\s*(kb|mb|gb))|"([^"]*)"?|(\S+)/gi;

/** Turn what's typed in the search box into a test. OR separates alternatives; everything else must match. */
export function parseSearch(q: string): Test {
  const groups: Test[][] = [[]];
  let not = false;
  for (const m of q.matchAll(TOKEN)) {
    const [, date, ext, kind, op, num, unit, phrase, word] = m;
    let t: Test | null = null;
    if (date) {
      const r = period(date)!;
      t = (_n, e) => {
        const d = new Date(e.modified);
        return d >= r[0] && d < r[1];
      };
    } else if (ext) t = (n) => extOf(n) === `.${ext.toLowerCase()}`;
    else if (kind) {
      const k = kind.toLowerCase().replace(/s$/, '');
      t = (n, e) => (k === 'folder' ? e.kind === 'folder' : e.kind === 'file' && !!KINDS[k]?.includes(extOf(n)));
    } else if (num) {
      const kb = Number(num) * UNIT[unit.toLowerCase()];
      t = (_n, e) => {
        if (e.kind !== 'file') return false;
        const s = e.size ?? 0;
        return op.startsWith('>') ? (op.length > 1 ? s >= kb : s > kb) : op.startsWith('<') ? (op.length > 1 ? s <= kb : s < kb) : Math.round(s / 1024) === Math.round(kb / 1024);
      };
    } else if (phrase !== undefined) {
      if (!phrase.trim()) continue;
      t = (n) => n.toLowerCase().includes(phrase.toLowerCase());
    } else if (word) {
      if (word === 'OR') {
        groups.push([]);
        continue;
      }
      if (word === 'AND') continue;
      if (word === 'NOT') {
        not = true;
        continue;
      }
      const w = word.replace(/^-(?=\w)/, '').toLowerCase();
      if (w.length < word.length) not = true;
      if (/[*?]/.test(w)) {
        const re = new RegExp(`^${w.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
        t = (n) => re.test(n.toLowerCase());
      } else t = (n) => n.toLowerCase().includes(w);
    }
    if (!t) continue;
    const test = t;
    groups[groups.length - 1].push(not ? (n, e) => !test(n, e) : test);
    not = false;
  }
  const live = groups.filter((g) => g.length);
  return (n, e) => !live.length || live.some((g) => g.every((t) => t(n, e)));
}

/** What a search in a folder finds, in every folder inside it. */
export function searchHits(fs: Fs, folder: string, q: string, hidden = false, usb = false): string[] {
  const pre = folder && folder !== '#pc' ? folder + '/' : '';
  const test = parseSearch(q);
  return Object.keys(fs).filter((p) => p.startsWith(pre) && p.includes('/') && (usb || driveOf(p) !== 'usb') && (hidden || !fs[p].hidden) && test(baseName(p), fs[p]));
}

/** A sum typed into Windows Search: 23*12 → 276. Null when it isn't a sum. */
export function sum(text: string): number | null {
  const s = text.replace(/\s|,/g, '').replace(/[×x]/gi, '*').replace(/÷/g, '/').replace(/^=|=$/g, '');
  if (!/^[\d.+\-*/()%]+$/.test(s) || !/\d[+\-*/%]/.test(s) || !/[\d)%]$/.test(s)) return null;
  let i = 0;
  const factor = (): number => {
    if (s[i] === '-') return i++, -factor();
    let v: number;
    if (s[i] === '(') {
      i++;
      v = expr();
      if (s[i++] !== ')') return NaN;
    } else {
      const m = /^\d*\.?\d+/.exec(s.slice(i));
      if (!m) return NaN;
      i += m[0].length;
      v = Number(m[0]);
    }
    while (s[i] === '%') i++, (v /= 100);
    return v;
  };
  const term = (): number => {
    let v = factor();
    while (s[i] === '*' || s[i] === '/') v = s[i++] === '*' ? v * factor() : v / factor();
    return v;
  };
  const expr = (): number => {
    let v = term();
    while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + term() : v - term();
    return v;
  };
  const v = expr();
  return i === s.length && Number.isFinite(v) ? Math.round(v * 1e6) / 1e6 : null;
}
