/**
 * What a Power BI task's check sees: the .pbix, the commands the learner ran (views opened,
 * View as, publishing…), and quiz answers.
 */
import type { Pbix } from './model';

export type PbiEvent =
  /** A ribbon, pane, dialog or service command (see PbiEditor's cmd calls) */
  { type: 'cmd'; name: string; detail?: string };

export interface PbiCtx {
  pbix: Pbix;
  log: PbiEvent[];
  /** Quiz answers: key `${taskId}:${question index}` → option index */
  answers: Record<string, number>;
}

export const makePbiCtx = (pbix: Pbix, log: PbiEvent[], answers: Record<string, number> = {}): PbiCtx => ({ pbix, log, answers });

export const ranPbi = (log: PbiEvent[], name: string, test?: (detail: string) => boolean) => log.some((e) => e.name === name && (!test || test(e.detail ?? '')));
