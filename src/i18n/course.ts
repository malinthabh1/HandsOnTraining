/**
 * Sinhala for the course content. Each module's English stays in src/course; the overlays in
 * ./si mirror it (lessons in order, tasks by id). Anything missing falls back to English.
 * Excel's, Word's and PowerPoint's own command and button names stay in English, as students will see them in the apps.
 */
import type { AnyModule, LearnSection, Task } from '../course/types';
import { translateMsg, type Lang } from './lang';
import { MSG_SI } from './msg-si';
import m1 from './si/m1';
import m2 from './si/m2';
import m3 from './si/m3';
import m4 from './si/m4';
import m5 from './si/m5';
import m6 from './si/m6';
import m7 from './si/m7';
import a1 from './si/a1';
import a2 from './si/a2';
import a3 from './si/a3';
import a4 from './si/a4';
import a5 from './si/a5';
import a6 from './si/a6';
import w1 from './si/w1';
import w2 from './si/w2';
import w3 from './si/w3';
import w4 from './si/w4';
import w5 from './si/w5';
import w6 from './si/w6';
import wi1 from './si/wi1';
import wi2 from './si/wi2';
import wi3 from './si/wi3';
import wi4 from './si/wi4';
import wi5 from './si/wi5';
import wi6 from './si/wi6';
import p1 from './si/p1';
import p2 from './si/p2';
import p3 from './si/p3';
import p4 from './si/p4';
import p5 from './si/p5';
import p6 from './si/p6';
import pi1 from './si/pi1';
import pi2 from './si/pi2';
import pi3 from './si/pi3';
import pi4 from './si/pi4';
import pi5 from './si/pi5';
import pi6 from './si/pi6';
import b1 from './si/b1';
import b2 from './si/b2';
import b3 from './si/b3';
import b4 from './si/b4';
import b5 from './si/b5';
import b6 from './si/b6';
import b7 from './si/b7';
import c1 from './si/c1';
import c2 from './si/c2';
import c3 from './si/c3';
import c4 from './si/c4';
import c5 from './si/c5';
import c6 from './si/c6';
import c7 from './si/c7';
import f1 from './si/f1';
import f2 from './si/f2';
import f3 from './si/f3';
import f4 from './si/f4';
import f5 from './si/f5';
import f6 from './si/f6';
import f7 from './si/f7';
import d1 from './si/d1';
import d2 from './si/d2';
import d3 from './si/d3';
import d4 from './si/d4';
import d5 from './si/d5';
import d6 from './si/d6';
import di1 from './si/di1';
import di2 from './si/di2';
import di3 from './si/di3';
import di4 from './si/di4';
import di5 from './si/di5';
import di6 from './si/di6';

export interface LearnSi {
  title?: string;
  body?: string[];
  /** Descriptions of the shortcuts, in order (the keys themselves stay as they are). */
  keys?: string[];
  table?: { head?: string[]; rows?: string[][] };
  tip?: string;
}

export interface TaskSi {
  title?: string;
  steps?: string[];
  hints?: string[];
  success?: string;
  quiz?: { q?: string; options?: string[]; why?: string }[];
}

export interface ModuleSi {
  title?: string;
  tagline?: string;
  learn?: LearnSi[];
  tasks?: Record<string, TaskSi>;
  /** Check messages of this module (exact sentences or {0} templates). */
  msgs?: Record<string, string>;
}

export const COURSE_SI: Record<string, ModuleSi> = { m1, m2, m3, m4, m5, m6, m7, a1, a2, a3, a4, a5, a6, w1, w2, w3, w4, w5, w6, wi1, wi2, wi3, wi4, wi5, wi6, p1, p2, p3, p4, p5, p6, pi1, pi2, pi3, pi4, pi5, pi6, b1, b2, b3, b4, b5, b6, b7, c1, c2, c3, c4, c5, c6, c7, f1, f2, f3, f4, f5, f6, f7, d1, d2, d3, d4, d5, d6, di1, di2, di3, di4, di5, di6 };

const each = <T>(en: T[], si: (T | undefined)[] | undefined): T[] => en.map((x, i) => si?.[i] ?? x);

function learnSection(en: LearnSection, si: LearnSi | undefined): LearnSection {
  if (!si) return en;
  return {
    title: si.title ?? en.title,
    body: en.body && each(en.body, si.body),
    keys: en.keys && en.keys.map(([k, d], i) => [k, si.keys?.[i] ?? d] as [string, string]),
    table: en.table && {
      head: each(en.table.head, si.table?.head),
      rows: en.table.rows.map((r, i) => each(r, si.table?.rows?.[i])),
    },
    tip: si.tip ?? en.tip,
  };
}

function task<C>(en: Task<C>, si: TaskSi | undefined): Task<C> {
  if (!si) return en;
  return {
    ...en,
    title: si.title ?? en.title,
    steps: each(en.steps, si.steps),
    hints: each(en.hints, si.hints),
    success: si.success ?? en.success,
    quiz: en.quiz?.map((q, i) => {
      const s = si.quiz?.[i];
      return s ? { ...q, q: s.q ?? q.q, options: each(q.options, s.options), why: s.why ?? q.why } : q;
    }),
  };
}

const cache = new Map<AnyModule, AnyModule>();

/** The module with its text in the given language (checks and practice file unchanged). */
export function localize<M extends AnyModule>(mod: M, lang: Lang): M {
  if (lang === 'en') return mod;
  const hit = cache.get(mod);
  if (hit) return hit as M;
  const si = COURSE_SI[mod.id];
  const out: M = !si
    ? mod
    : {
        ...mod,
        title: si.title ?? mod.title,
        tagline: si.tagline ?? mod.tagline,
        learn: mod.learn.map((s, i) => learnSection(s, si.learn?.[i])),
        tasks: (mod.tasks as Task<unknown>[]).map((t) => task(t, si.tasks?.[t.id])),
      };
  cache.set(mod, out);
  return out;
}

/** A check or grid message in the given language. */
export function msgIn(lang: Lang, msg: string, moduleId?: string): string {
  if (lang === 'en') return msg;
  const own = moduleId ? COURSE_SI[moduleId]?.msgs : undefined;
  return translateMsg(msg, own ? [own, MSG_SI] : [MSG_SI]);
}
