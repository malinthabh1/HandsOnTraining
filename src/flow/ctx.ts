/** What a Power Automate task's check sees: the flows and their world, what the learner did, and quiz answers. */
import type { PfState } from './model';

export type FlowEvent =
  /** A command, click or dialog result (see FlowEditor's cmd calls) */
  { type: 'cmd'; name: string; detail?: string };

export interface FlowCtx {
  s: PfState;
  log: FlowEvent[];
  /** Quiz answers: key `${taskId}:${question index}` → option index */
  answers: Record<string, number>;
}

export const makeFlowCtx = (s: PfState, log: FlowEvent[], answers: Record<string, number> = {}): FlowCtx => ({ s, log, answers });
export const ranFlow = (log: FlowEvent[], name: string, test?: (detail: string) => boolean) => log.some((e) => e.name === name && (!test || test(e.detail ?? '')));
