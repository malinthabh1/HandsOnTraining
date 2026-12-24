import { describe, expect, it } from 'vitest';
import { APPS, CATEGORIES, COURSE, COURSES } from '../course';
import { makeCtx, type CheckResult } from '../course/types';
import { makeWordCtx } from '../word/ctx';
import { makePptCtx } from '../ppt/ctx';
import { makePbiCtx } from '../pbi/ctx';
import { makePaCtx } from '../pa/ctx';
import { makeFlowCtx } from '../flow/ctx';
import { makePcCtx } from '../pc/ctx';
import { COURSE_SI, localize, msgIn } from './course';
import { translateMsg } from './lang';
import { MSG_SI } from './msg-si';
import { UI_SI } from './ui-si';

/** Code spans and keys must come through translation untouched: they are what learners type and press. */
const tokens = (s: string) => [...(s.match(/`[^`]*`|\[\[[^\]]*\]\]/g) ?? [])].sort();
const placeholders = (s: string) => [...(s.match(/\{\w+\}/g) ?? [])].sort();

describe('Sinhala course content', () => {
  for (const mod of COURSE) {
    describe(mod.id, () => {
      const si = COURSE_SI[mod.id];
      const loc = localize(mod, 'si');

      it('has a title, tagline and every lesson section', () => {
        expect(si?.title).toBeTruthy();
        expect(si?.tagline).toBeTruthy();
        expect(si.learn?.length).toBe(mod.learn.length);
        mod.learn.forEach((s, i) => {
          const t = si.learn![i];
          expect(t.title, `learn ${i}`).toBeTruthy();
          expect(t.body?.length ?? 0, `learn ${i} body`).toBe(s.body?.length ?? 0);
          expect(t.keys?.length ?? 0, `learn ${i} keys`).toBe(s.keys?.length ?? 0);
          expect(!!t.tip, `learn ${i} tip`).toBe(!!s.tip);
          if (s.table) expect(t.table?.head?.length, `learn ${i} table head`).toBe(s.table.head.length);
        });
      });

      it('has every task, step, hint and quiz question', () => {
        for (const task of mod.tasks) {
          const t = si.tasks?.[task.id];
          expect(t, task.id).toBeTruthy();
          expect(t!.title, task.id).toBeTruthy();
          expect(t!.success, task.id).toBeTruthy();
          expect(t!.steps?.length, `${task.id} steps`).toBe(task.steps.length);
          expect(t!.hints?.length, `${task.id} hints`).toBe(task.hints.length);
          if (task.quiz) {
            expect(t!.quiz?.length).toBe(task.quiz.length);
            task.quiz.forEach((q, i) => expect(t!.quiz![i].options?.length, `${task.id} q${i}`).toBe(q.options.length));
          }
        }
      });

      it('keeps formulas, cell text and keys exactly as in English', () => {
        const pairs: [string, string, string][] = [];
        mod.learn.forEach((s, i) => {
          const t = loc.learn[i];
          s.body?.forEach((b, j) => pairs.push([`learn ${i} body ${j}`, b, t.body![j]]));
          if (s.tip) pairs.push([`learn ${i} tip`, s.tip, t.tip!]);
        });
        mod.tasks.forEach((task, k) => {
          const t = loc.tasks[k];
          task.steps.forEach((x, j) => pairs.push([`${task.id} step ${j}`, x, t.steps[j]]));
          task.hints.forEach((x, j) => pairs.push([`${task.id} hint ${j}`, x, t.hints[j]]));
          pairs.push([`${task.id} success`, task.success, t.success]);
          task.quiz?.forEach((q, i) => q.options.forEach((o, j) => pairs.push([`${task.id} q${i} option ${j}`, o, t.quiz![i].options[j]])));
        });
        for (const [where, en, s] of pairs) expect(tokens(s), where).toEqual(tokens(en));
      });

      it('translates the messages a learner sees on a fresh workbook', () => {
        const ctx = mod.app === 'pc' ? makePcCtx(mod.build(), [], {}) : mod.app === 'flow' ? makeFlowCtx(mod.build(), [], {}) : mod.app === 'pa' ? makePaCtx(mod.build(), [], {}) : mod.app === 'pbi' ? makePbiCtx(mod.build(), [], {}) : mod.app === 'ppt' ? makePptCtx(mod.build(), [], {}) : mod.app === 'word' ? makeWordCtx(mod.build(), [], {}) : makeCtx(mod.build(), [], {});
        for (const task of mod.tasks) {
          const msg = (task.check as (c: unknown) => CheckResult)(ctx).msg;
          if (msg) expect(msgIn('si', msg, mod.id), `${task.id}: ${msg}`).not.toBe(msg);
        }
      });

      it('keeps the same {placeholders} in every message template', () => {
        for (const [en, s] of Object.entries(si.msgs ?? {})) expect(placeholders(s), en).toEqual(placeholders(en));
      });
    });
  }
});

describe('message templates', () => {
  it('fill in the changing parts', () => {
    expect(msgIn('si', 'D5 is still empty.', 'm2')).toBe('D5 තවමත් හිස්ය.');
    expect(msgIn('si', 'Flash Fill filled 7 cells. Check them — it guesses from your examples.')).toContain('7');
    expect(msgIn('si', 'Answer question 2 first.')).toBe('මුලින්ම ප්‍රශ්නය 2 ට පිළිතුරු දෙන්න.');
  });

  it('translate a changing part that is itself a known sentence', () => {
    expect(msgIn('si', 'F3 is empty. Fill in the efficiency formula.', 'm7')).toBe('F3 හිස්ය. Efficiency formula එක පුරවන්න.');
    expect(msgIn('si', 'C4 should use the function in the step.', 'm4')).toBe('C4 හි පියවරේ ඇති function එක භාවිත කළ යුතුයි.');
  });

  it('prefer the most specific template', () => {
    expect(msgIn('si', 'A2 shows "x" but should be "y".', 'm2')).toBe('A2 හි "x" පෙන්වයි, නමුත් "y" විය යුතුයි.');
    expect(msgIn('si', 'A2 shows "x" but should be 00123.', 'm2')).toBe('A2 හි "x" පෙන්වයි, නමුත් 00123 විය යුතුයි.');
  });

  it('leave unknown English as it is, and English always untouched', () => {
    expect(translateMsg('Something new.', [MSG_SI])).toBe('Something new.');
    expect(msgIn('en', 'D5 is still empty.', 'm2')).toBe('D5 is still empty.');
  });

  it('keep placeholders in shared messages and screen text', () => {
    for (const [en, s] of Object.entries(MSG_SI)) expect(placeholders(s), en).toEqual(placeholders(en));
    for (const [en, s] of Object.entries(UI_SI)) expect(placeholders(s), en).toEqual(placeholders(en));
  });

  it('translate the categories in the top bar', () => {
    for (const c of CATEGORIES) for (const en of [c.title, c.blurb]) expect(UI_SI[en], en).toBeTruthy();
  });
});

describe('course categories', () => {
  it('hold every app once, at addresses no course or module uses', () => {
    expect(CATEGORIES.flatMap((c) => c.apps).sort()).toEqual(APPS.map((a) => a.id).sort());
    const taken = [...COURSES.map((c) => c.id), ...COURSE.map((m) => m.id)] as string[];
    for (const id of [...CATEGORIES.map((c) => c.id), 'progress']) expect(taken).not.toContain(id);
  });
});
