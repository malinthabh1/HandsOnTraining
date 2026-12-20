/**
 * Computer Basics practice data: the practice computer at the start of each module, and the
 * checks the modules share.
 */
import { ranPc, type PcEvent } from '../pc/ctx';
import { DOCS, emptyPc, newWin, NOW, USB, type Entry, type Fs, type PcState, type Win } from '../pc/model';
import { FAKE_SIGNIN, INTRANET, PHOTOS, SCAM } from '../pc/sites';
import type { CheckResult } from './types';

export const fail = (msg: string): CheckResult => ({ pass: false, msg });
export const ok: CheckResult = { pass: true };
export const ran = (log: PcEvent[], name: string, test?: (d: string) => boolean) => ranPc(log, name, test);

/** Where an event is in the log (-1 if not there). */
export const at = (log: PcEvent[], name: string, test?: (d: string) => boolean, from = 0) =>
  log.findIndex((e, i) => i >= from && e.type === 'cmd' && e.name === name && (!test || test(e.detail ?? '')));

/* ---------------------------------------------------------------- files */

const day = (d: number, h = 10) => `2026-11-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:15:00`;
const file = (modified: string, size: number, extra: Partial<Entry> = {}): Entry => ({ kind: 'file', modified, size, ...extra });
const folder = (modified: string, extra: Partial<Entry> = {}): Entry => ({ kind: 'folder', modified, ...extra });

export const REPORTS = 'Desktop/Reports';
export const NOV = 'November output.docx';
export const BROKEN = 'Downtime report.xlsx';
export const DOC1 = `${DOCS}/Doc1.docx`;
export const CHECKLIST = 'Line 3 checklist.docx';
export const DRAFT = `${DOCS}/Old draft.docx`;
export const FINANCE = `${DOCS}/Finance`;
export const INVOICES = ['Invoice 4471.pdf', 'Invoice 4472.pdf'];
export const LOG = `${DOCS}/Downtime log.xlsx`;
export const TRAINING = `${DOCS}/Training`;
export const USB_FILE = 'Line 4 plan.pptx';
export const ZIP = `Downloads/${PHOTOS.name}`;

function baseFs(): Fs {
  return {
    Desktop: folder(day(1)),
    [REPORTS]: folder(day(3)),
    [`${REPORTS}/October output.docx`]: file(day(2), 48, { body: 'October output by line.' }),
    [`Desktop/${NOV}`]: file(day(30, 16), 52, { body: 'November output by line: L01 97%, L02 85%, L03 101%.' }),
    [`Desktop/${BROKEN}`]: file(day(30, 17), 96, { broken: true }),
    'Desktop/Shift handover.txt': file(day(30, 18), 2, { body: 'Line 2 needle guard is loose. Maintenance told.' }),
    Downloads: folder(day(1)),
    [`Downloads/${INVOICES[0]}`]: file(day(18), 210),
    [`Downloads/${INVOICES[1]}`]: file(day(25), 198),
    'Downloads/Leave form.docx': file(day(9), 36),
    'Downloads/Supplier price list.xlsx': file(day(28), 180),
    [ZIP]: file(day(29), PHOTOS.size, {
      zip: {
        'Cutting table.jpg': file(day(20), 2400),
        'Line 3 setup.jpg': file(day(20), 2600),
        'Needle change.jpg': file(day(20), 2100),
      },
    }),
    OneDrive: folder(day(1), { cloud: 'local' }),
    [DOCS]: folder(day(1), { cloud: 'local' }),
    [DOC1]: file(day(27), 24, { cloud: 'local', body: 'Line 3 start-of-shift checklist: oil, needle, thread tension, guards.' }),
    [DRAFT]: file(day(4), 30, { cloud: 'local', body: 'An old draft.' }),
    [LOG]: file(day(29), 140, { cloud: 'online' }),
    [`${DOCS}/2026-11 Line Output Report.docx`]: file(day(30), 64, { cloud: 'local' }),
    [FINANCE]: folder(day(5), { cloud: 'local' }),
    [`${FINANCE}/Invoice 4402.pdf`]: file(day(5), 205, { cloud: 'online' }),
    'OneDrive/Pictures': folder(day(1), { cloud: 'online' }),
    Pictures: folder(day(1)),
    'Pictures/Team photo.jpg': file(day(12), 3100),
    [USB]: folder(day(1)),
    [`${USB}/${USB_FILE}`]: file(day(26), 1800),
    [`${USB}/Holiday photos`]: folder(day(14)),
  };
}

export function basePc(extra: Partial<PcState> = {}): PcState {
  return { ...emptyPc(), fs: baseFs(), recent: [`${DOCS}/2026-11 Line Output Report.docx`, `Desktop/${NOV}`], ...extra };
}

export const edgeWin = (tabs: string[], active = 0): Partial<Win> => ({ edge: { tabs: tabs.map((url) => ({ url, back: [], fwd: [] })), tab: active } });

/** Module 5 opens with Edge showing a fake sign-in page and a scam pop-up, an MFA prompt, and two security jobs to do. */
export function safetyPc(): PcState {
  const p = basePc({ mfa: { state: 'waiting', reported: false }, settings: { ...emptyPc().settings, updates: 'pending', protection: false } });
  return newWin(p, 'edge', { ...edgeWin([INTRANET, FAKE_SIGNIN, SCAM], 2), state: 'max', prev: { x: 120, y: 40, w: 860, h: 540 } });
}

/* ---------------------------------------------------------------- shared checks */

/** Signed in, locked, and signed in again. */
export function lockedAndBack(log: PcEvent[], pc: PcState): CheckResult {
  const first = at(log, 'signin');
  if (first < 0) return fail('Sign in first: click the lock screen and type the PIN.');
  const lock = at(log, 'power', (d) => d === 'lock', first);
  if (lock < 0) return fail('Now lock the computer: on the on-screen keyboard click ⊞, then L.');
  if (at(log, 'signin', undefined, lock) < 0 || pc.session !== 'desktop') return fail('Locked. Now sign in again with your PIN.');
  return ok;
}

/** Edge on one half of the screen and File Explorer on the other. */
export function snapped(pc: PcState): CheckResult {
  const e = pc.wins.find((w) => w.app === 'edge' && w.snap && w.state !== 'min');
  const x = pc.wins.find((w) => w.app === 'explorer' && w.snap && w.state !== 'min');
  if (!e) return fail('Snap Microsoft Edge to one half of the screen: hover over its maximise button and pick a half.');
  if (!x) return fail('Now snap File Explorer to the other half.');
  if (e.snap === x.snap) return fail('Edge and File Explorer are on the same half. Put one on the left and one on the right.');
  return ok;
}

/** A folder made in Documents. */
export const hasTraining = (pc: PcState): CheckResult =>
  pc.fs[TRAINING]?.kind === 'folder' ? ok : pc.fs[`${DOCS}/New folder`] ? fail('Rename “New folder” to Training: select it and press F2.') : fail('Make a folder called Training in Documents: open Documents, then press Ctrl + Shift + N.');

/** A screenshot pasted into a Teams chat. */
export const sentShot = (pc: PcState, chat?: string, test: (shows: string[]) => boolean = () => true) =>
  Object.entries(pc.teams.chats).some(([id, msgs]) => (!chat || id === chat) && msgs.some((m) => m.from === 'me' && m.image && test(m.image)));

export { DOCS, NOW, USB, INTRANET, FAKE_SIGNIN, SCAM };
