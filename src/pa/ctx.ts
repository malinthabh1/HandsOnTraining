/**
 * What a Power Apps task's check sees: the app (with its SharePoint list), the commands the
 * learner ran (preview, select, save, publish…), and quiz answers.
 */
import type { PaApp } from './model';

export type PaEvent =
  /** A command, click or dialog result (see PaEditor's cmd calls) */
  { type: 'cmd'; name: string; detail?: string };

export interface PaCtx {
  app: PaApp;
  log: PaEvent[];
  /** Quiz answers: key `${taskId}:${question index}` → option index */
  answers: Record<string, number>;
}

export const makePaCtx = (app: PaApp, log: PaEvent[], answers: Record<string, number> = {}): PaCtx => ({ app, log, answers });

export const ranPa = (log: PaEvent[], name: string, test?: (detail: string) => boolean) => log.some((e) => e.name === name && (!test || test(e.detail ?? '')));
