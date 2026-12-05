/**
 * Interface language: English or Sinhala, chosen by the learner and remembered in this browser.
 *
 * Text is written in English in the code. Sinhala comes from dictionaries keyed by the English
 * text, so anything not yet translated simply shows in English.
 */
import { useCallback, useSyncExternalStore } from 'react';
import { UI_SI } from './ui-si';

export type Lang = 'en' | 'si';

const KEY = 'epl:lang';
const subs = new Set<() => void>();

function initial(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'en' || v === 'si') return v;
  } catch {
    /* storage blocked: fall through */
  }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('si') ? 'si' : 'en';
}

let current: Lang = initial();
if (typeof document !== 'undefined') document.documentElement.lang = current;

export function getLang(): Lang {
  return current;
}

export function setLang(l: Lang) {
  if (l === current) return;
  current = l;
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* not saved, still switches for this visit */
  }
  document.documentElement.lang = l;
  subs.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getLang);
}

/** Fill {name} placeholders. */
export function fill(s: string, vars?: Record<string, string | number>) {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}

/** Screen text: t('Reset sheets'), t('{n} tasks', { n: 5 }). */
export function useT() {
  const lang = useLang();
  return useCallback((en: string, vars?: Record<string, string | number>) => fill(lang === 'si' ? (UI_SI[en] ?? en) : en, vars), [lang]);
}

/* ------------------------------------------------------------ messages with values in them */

type Compiled = { re: RegExp; si: string; weight: number };
const compiledCache = new WeakMap<Record<string, string>, Compiled[]>();

function compile(dict: Record<string, string>): Compiled[] {
  let c = compiledCache.get(dict);
  if (c) return c;
  c = Object.entries(dict)
    .filter(([en]) => /\{\d\}/.test(en))
    .map(([en, si]) => {
      const pattern = en
        .split(/(\{\d\})/)
        .map((part) => (/^\{\d\}$/.test(part) ? '(.+?)' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
        .join('');
      return { re: new RegExp(`^${pattern}$`, 's'), si, weight: en.replace(/\{\d\}/g, '').length };
    })
    // Most specific (most fixed text) first.
    .sort((a, b) => b.weight - a.weight);
  compiledCache.set(dict, c);
  return c;
}

/**
 * Translate a message built in English, such as "D5 is still empty.". Dictionaries map exact
 * sentences, or templates where {0}, {1}… stand for the changing parts ("{0} is still empty.").
 * Changing parts that are themselves known sentences are translated too.
 */
export function translateMsg(msg: string, dicts: Record<string, string>[]): string {
  for (const d of dicts) if (msg in d) return d[msg];
  for (const d of dicts)
    for (const { re, si } of compile(d)) {
      const m = re.exec(msg);
      if (m) return si.replace(/\{(\d)\}/g, (_, i) => translateMsg(m[Number(i) + 1], dicts));
    }
  // Several sentences joined: translate them one by one.
  const parts = msg.match(/[^.!?]+[.!?](\s+|$)/g);
  if (parts && parts.length > 1 && parts.join('') === msg) {
    const out = parts.map((p) => translateMsg(p.trim(), dicts));
    if (out.some((o, i) => o !== parts[i].trim())) return out.join(' ');
  }
  return msg;
}
