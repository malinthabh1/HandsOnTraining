/**
 * What a PowerPoint task's check sees: the presentation, the commands the learner ran, what
 * they did in the slide show, and quiz answers.
 */
import type { Deck } from './model';

export type ShowAction =
  | 'start'
  | 'next'
  | 'prev'
  | 'jump'
  | 'black'
  | 'white'
  | 'end'
  /* Desktop app: Presenter View and interactive shows */
  | 'presenter'
  | 'swap'
  | 'all'
  | 'pen'
  | 'laser'
  | 'erase'
  | 'magnify'
  | 'subtitles'
  | 'trigger'
  | 'zoom'
  | 'return'
  | 'link'
  /** The last slide was shown, and the show came to its end (detail: how many slides were seen) */
  | 'finished';

export type PptEvent =
  /** A ribbon, dialog or pane command (see PptEditor's cmd calls) */
  | { type: 'cmd'; name: string; detail?: string }
  /** A key pressed while editing, such as Ctrl+M */
  | { type: 'key'; combo: string }
  /** Something done in the slide show. `show` counts the shows, so one run can be checked on its own. */
  | { type: 'show'; action: ShowAction; detail?: string; show: number };

export interface PptCtx {
  deck: Deck;
  log: PptEvent[];
  /** Quiz answers: key `${taskId}:${question index}` → option index */
  answers: Record<string, number>;
}

export const makePptCtx = (deck: Deck, log: PptEvent[], answers: Record<string, number> = {}): PptCtx => ({ deck, log, answers });

/** Commands of one name the learner ran. */
export const pcmds = (log: PptEvent[], name: string) => log.filter((e): e is Extract<PptEvent, { type: 'cmd' }> => e.type === 'cmd' && e.name === name);

export const ranCmd = (log: PptEvent[], name: string, test?: (detail: string) => boolean) => pcmds(log, name).some((e) => !test || test(e.detail ?? ''));

/** The slide-show runs in the log, each as its list of actions. */
export function shows(log: PptEvent[]): Extract<PptEvent, { type: 'show' }>[][] {
  const by = new Map<number, Extract<PptEvent, { type: 'show' }>[]>();
  for (const e of log) if (e.type === 'show') by.set(e.show, [...(by.get(e.show) ?? []), e]);
  return [...by.values()];
}
