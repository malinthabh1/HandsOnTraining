import { describe, expect, it } from 'vitest';
import { clearModules, mergeProgress, restoreModules, type Progress } from './progress';

const base = (): Progress => ({
  app: 'excel-practice-lab',
  version: 1,
  learner: 'Kasun',
  last: 'd2',
  updatedAt: '2026-12-01T00:00:00.000Z',
  tasks: {
    'd1.signin': { done: true, hints: 0, checks: 1 },
    'd2.search': { done: false, hints: 2, checks: 3 },
    'm1.select': { done: true, hints: 1, checks: 1 },
    'm10.x': { done: true, hints: 0, checks: 0 },
  },
});

describe('resetting progress', () => {
  it('clears only the chosen modules', () => {
    const p = clearModules(base(), ['d1', 'd2', 'm1']);
    expect(Object.keys(p.tasks)).toEqual(['m10.x']); // m1 does not take m10 with it
    expect(p.last).toBeUndefined(); // the module to resume was reset
    expect(p.learner).toBe('Kasun');
  });

  it('keeps the module to resume when it was not reset', () => {
    expect(clearModules(base(), ['m1']).last).toBe('d2');
  });

  it('clears everything, keeping the name', () => {
    const p = clearModules(base(), null);
    expect(p.tasks).toEqual({});
    expect(p.last).toBeUndefined();
    expect(p.learner).toBe('Kasun');
  });

  it('undo puts the cleared ticks back and keeps new ones', () => {
    const before = base();
    let p = clearModules(before, ['d1']);
    p = mergeProgress(p, { ...p, tasks: { 'd2.tabs': { done: true, hints: 0, checks: 1 } } });
    const back = restoreModules(p, { ids: ['d1'], progress: before, files: [] });
    expect(back.tasks['d1.signin'].done).toBe(true);
    expect(back.tasks['d2.tabs'].done).toBe(true);
    expect(back.tasks['m1.select'].done).toBe(true);
  });
});
