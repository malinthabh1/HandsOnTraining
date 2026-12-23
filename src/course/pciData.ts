/**
 * Computer Skills Intermediate practice data: the practice computer for each module, and the
 * checks the modules share.
 */
import { pressed, type PcEvent } from '../pc/ctx';
import { baseName, DOCS, emptyPro, extOf, NOW, onDesk, parentOf, type Clip, type Entry, type Fs, type Mail, type PcState, type Pro, type Win, type Zone } from '../pc/model';
import { searchHits } from '../pc/search';
import { FAKE_SIGNIN, TARGETS } from '../pc/sites';
import { basePc, fail, ok, ran } from './pcData';
import type { CheckResult } from './types';

const at = (mon: number, d: number, h = 10, y = 2026) => `${y}-${String(mon).padStart(2, '0')}-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:20:00`;
const file = (modified: string, size: number, extra: Partial<Entry> = {}): Entry => ({ kind: 'file', modified, size, ...extra });
const folder = (modified: string, extra: Partial<Entry> = {}): Entry => ({ kind: 'folder', modified, ...extra });
const C = { cloud: 'local' as const };

export const ARCHIVE = `${DOCS}/2024 archive`;
export const PLAN = `${DOCS}/December plan.xlsx`;
export const GEMBA = 'Pictures/Gemba walk';
export const OUTPUT_PDF = `${DOCS}/Reports/November line output.pdf`;
export const DOWNTIME = `${DOCS}/Downtime Log.xlsx`;
export const FAKE_PDF = 'Downloads/Delivery invoice.pdf.exe';
export const PARCEL = 'Downloads/Parcel label.pdf.exe';
export const INSTALLERS = ['Downloads/Old printer setup.exe', 'Downloads/Video player setup.exe'];
export const NOTES = `${DOCS}/Shift notes.txt`;
export const OUTSIDER = 'freelance.designer@mail.example';
export const FULL_PLAN = 'L01 1,220 a day. L02 1,150 a day. L03 1,040 a day. New guards on Line 2 by 4 December.';

/** The PDFs in Documents changed in November, wherever they are. */
export const NOV_PDFS = [OUTPUT_PDF, `${DOCS}/Reports/Quality audit.pdf`, `${DOCS}/Finance/Invoice 4402.pdf`, `${DOCS}/Safety walk.pdf`];

function proFs(): Fs {
  return {
    Desktop: folder(at(11, 1)),
    Downloads: folder(at(12, 1)),
    'Downloads/Invoice 4471.pdf': file(at(11, 18), 210, { body: 'Invoice 4471 from Lanka Threads. 40 cones of black thread. Total: Rs 18,400.' }),
    'Downloads/Invoice 4472.pdf': file(at(11, 25), 198, { body: 'Invoice 4472 from Needle House. 200 needles, size 90. Total: Rs 9,600.' }),
    'Downloads/Supplier price list.xlsx': file(at(11, 28), 180),
    [INSTALLERS[0]]: file(at(3, 4), 184320),
    [INSTALLERS[1]]: file(at(5, 12), 98304),
    'Downloads/desktop.ini': file(at(1, 5), 1, { hidden: true }),
    Pictures: folder(at(11, 26)),
    [GEMBA]: folder(at(11, 26)),
    ...Object.fromEntries(['0931', '0934', '0940', '0952', '1003'].map((t, i) => [`${GEMBA}/IMG_20261126_${t}.jpg`, file(at(11, 26, 9 + (i > 3 ? 1 : 0)), 2300 + i * 90)])),
    OneDrive: folder(at(11, 1), C),
    [DOCS]: folder(at(11, 30), C),
    [PLAN]: file(at(12, 1, 8), 42, {
      ...C,
      body: 'L01 1,220 a day.',
      versions: [
        { at: at(11, 30, 16), by: 'Sam Silva', body: FULL_PLAN },
        { at: at(11, 27, 11), by: 'Rania Fernando', body: 'First draft: L01 1,200 a day.' },
      ],
      access: [{ who: 'Rania Fernando', can: 'edit' }, { who: OUTSIDER, can: 'edit', outside: true }],
    }),
    [DOWNTIME]: file(at(11, 29), 21504, C),
    [NOTES]: file(at(11, 30, 18), 2, { ...C, body: 'Shift notes\nDeliver spare needles to:\n' }),
    [`${DOCS}/Safety walk.pdf`]: file(at(11, 12), 320, { ...C, body: 'Safety walk, 12 November: fire exits clear, two guards loose on Line 2.' }),
    [`${DOCS}/Downtime report.docx`]: file(at(11, 24), 60, { ...C, body: 'Line 2 lost 94 minutes to needle guard faults.' }),
    [`${DOCS}/Downtime report draft.docx`]: file(at(11, 20), 58, { ...C, body: 'Draft: numbers not checked.' }),
    [`${DOCS}/Reports`]: folder(at(11, 28), C),
    [OUTPUT_PDF]: file(at(11, 28), 410, { ...C, body: 'Line output, November 2026\nLine 1 reached 97% of its target.\nLine 2 reached 85% of its target.\nLine 3 reached 101% of its target.\nPrepared by the planning team.' }),
    [`${DOCS}/Reports/Quality audit.pdf`]: file(at(11, 20), 530, { ...C, body: 'Quality audit: 12 checks passed, 1 to follow up.' }),
    [`${DOCS}/Reports/October line output.pdf`]: file(at(10, 30), 405, { ...C, body: 'Line output, October 2026.' }),
    [`${DOCS}/Reports/November report draft.docx`]: file(at(11, 22), 51, C),
    [`${DOCS}/Reports/November report.docx`]: file(at(11, 27), 66, C),
    [`${DOCS}/Finance`]: folder(at(11, 5), C),
    [`${DOCS}/Finance/Invoice 4402.pdf`]: file(at(11, 5), 205, { ...C, body: 'Invoice 4402.' }),
    [`${DOCS}/Finance/Invoice 4388.pdf`]: file(at(10, 12), 201, { ...C, body: 'Invoice 4388.' }),
    [ARCHIVE]: folder(at(12, 20, 10, 2024), C),
    [`${ARCHIVE}/Training videos 2024.mp4`]: file(at(12, 20, 10, 2024), 4718592, C),
    [`${ARCHIVE}/Line photos 2024.zip`]: file(at(12, 18, 10, 2024), 1572864, { ...C, zip: { 'Line 1.jpg': file(at(12, 18, 10, 2024), 2100) } }),
    [`${ARCHIVE}/Output 2024.xlsx`]: file(at(12, 19, 10, 2024), 890, C),
  };
}

/** The program dressed up as an invoice, only in the module about files. */
export const fakeInvoice: Fs = { [FAKE_PDF]: file(at(11, 30), 940, { threat: 'Trojan:Win32/FakeInvoice' }) };

export const ADDRESS = 'Factory Stores, 14 Harbour Road, Colombo 15';
const CLIPS: Clip[] = [
  { kind: 'text', text: 'Line 3 output: 1,006 pieces' },
  { kind: 'text', text: ADDRESS },
  { kind: 'text', text: 'Thank you, I’ll look at it today.' },
  { kind: 'text', text: 'Job code FAC-LAP-0215' },
];

/** The Intermediate computer: more files, four things in clipboard history, and the extra features switched on. */
export function proPc(pro: Partial<Pro> = {}, extra: Partial<PcState> = {}): PcState {
  return { ...basePc(), fs: proFs(), recent: [OUTPUT_PDF, PLAN], quickAccess: ['Desktop', 'Downloads', DOCS, 'Pictures'], clipHistory: CLIPS, pro: { ...emptyPro(), mail: MAILS.filter((m) => !PHISH.includes(m.id)), ...pro }, ...extra };
}

export const MAILS: Mail[] = [
  { id: 'targets', from: 'Rania Fernando', addr: 'rania.fernando@factory.example', subject: 'December targets', at: '09:12', body: ['Hi Sam,', 'The December targets are on the intranet. Line 2 stays lower until the new guards are in.'], link: { text: 'December targets', url: TARGETS } },
  { id: 'qr', from: 'Account Security', addr: 'security@account-verify.co', subject: 'Action needed: re-verify your account today', at: '08:55', body: ['Your account will be closed in 24 hours.', 'Scan this code with your phone and sign in to keep your access.'], qr: true },
  { id: 'share', from: 'A. Perera via SharePoint', addr: 'noreply@sharepoint-files.example.co', subject: 'A document was shared with you: Salary review 2027', at: '08:41', body: ['A. Perera shared “Salary review 2027.xlsx” with you.', 'This link expires today.'], link: { text: 'Open document', url: FAKE_SIGNIN } },
  { id: 'it', from: 'IT Help Desk', addr: 'it.help@factory.example', subject: 'Restart for updates this week', at: 'Yesterday', body: ['Please restart your PC before Friday: Settings › Windows Update.', 'We’ll never ask for your password or a code.'] },
  { id: 'domain', from: 'Microsoft Support', addr: 'support@rnicrosoft.com', subject: 'Unusual sign-in to your account', at: 'Yesterday', body: ['We noticed a sign-in from a new place.', 'If this wasn’t you, sign in now to secure your account.'], link: { text: 'Review activity', url: FAKE_SIGNIN } },
];
export const PHISH = ['qr', 'share', 'domain'];

/* ---------------------------------------------------------------- shared checks */

const live = (pc: PcState) => pc.wins.filter((w) => w.state !== 'min');

/** Three windows arranged in the layout with one big zone and two small ones, or in quarters. */
export function threeSnapped(pc: PcState, apps?: Partial<Record<Zone, string>>): CheckResult {
  for (let d = 0; d < (pc.pro?.desks.length ?? 1); d++) {
    const on = live(pc).filter((w) => (w.desk ?? 0) === d && w.snap);
    const zones = new Set(on.map((w) => w.snap));
    if (zones.size < 3) continue;
    if (!apps || Object.entries(apps).every(([z, a]) => on.some((w) => w.snap === z && w.app === a))) return ok;
  }
  const n = new Set(live(pc).filter((w) => w.snap && onDesk(pc, w)).map((w) => w.snap)).size;
  if (n >= 3 && apps) return fail('Three windows are snapped, but not in the right places: Excel on the left half, Outlook top right, Teams bottom right.');
  if (n === 0) return fail('Click a window, press Windows + Z and pick a zone in the layout with three zones.');
  return fail('Some zones are still empty. Pick the layout with three zones, then choose a window for each empty zone in Snap Assist.');
}

/** A File Explorer window whose search, in Documents, finds exactly these files. */
export function searchFinds(pc: PcState, want: string[], what: 'pdf' | 'report'): CheckResult {
  const tries = pc.wins
    .filter((w): w is Win & { ex: NonNullable<Win['ex']> } => !!w.ex?.search.trim())
    .map((w) => {
      const path = w.ex.tabs[w.ex.tab].path;
      return { path, q: w.ex.search, hits: searchHits(pc.fs, path, w.ex.search, !!pc.pro?.hidden, pc.usb === 'in') };
    });
  if (tries.some((t) => t.hits.length === want.length && want.every((p) => t.hits.includes(p)))) return ok;
  const t = tries[0];
  if (what === 'pdf') {
    if (!t) return fail('Open Documents in File Explorer and type ext:.pdf datemodified:last month in the search box. Leave the results on screen.');
    if (t.path !== DOCS) return fail('Search from Documents: open it first, then type in the search box.');
    if (!/ext:\s*\.?pdf/i.test(t.q)) return fail('Add ext:.pdf to your search, so it finds only PDFs.');
    return fail('Add datemodified:last month to your search, so it finds only PDFs changed in November.');
  }
  if (!t) return fail('In Documents, type report NOT draft kind:document in the search box. Leave the results on screen.');
  if (t.path !== DOCS) return fail('Search from Documents: open it first, then type in the search box.');
  if (/\bNOT\s+draft|(^|\s)-draft/.test(t.q) && !/kind:\s*=?\s*doc/i.test(t.q)) return fail('Add kind:document to your search, so it finds only documents and not the Reports folder.');
  return fail('The search should find the report documents without the drafts: report NOT draft, with NOT in capitals.');
}

export const REPORT_DOCS = [`${DOCS}/Downtime report.docx`, `${DOCS}/Reports/November report.docx`];

/** The Gemba photos renamed together to one name with (1), (2), (3)… */
export function photosRenamed(pc: PcState, name = 'Gemba photo'): CheckResult {
  const list = Object.keys(pc.fs).filter((p) => parentOf(p) === GEMBA && extOf(p) === '.jpg');
  const good = list.filter((p) => new RegExp(`^${name} \\(\\d+\\)\\.jpg$`, 'i').test(baseName(p)));
  if (!list.length) return fail('The photos aren’t in Pictures › Gemba walk any more. Undo with Ctrl + Z, or reset the practice.');
  if (!good.length) return fail('Open Pictures › Gemba walk, select all the photos (Ctrl + A), press F2, type Gemba photo and press Enter.');
  return good.length === list.length ? ok : fail('Some photos still have their old names. Select them all with Ctrl + A before you press F2.');
}

/** The old archive takes no space on this PC. */
export function archiveOnline(pc: PcState): CheckResult {
  const list = Object.keys(pc.fs).filter((p) => p.startsWith(ARCHIVE + '/') && pc.fs[p].kind === 'file');
  if (list.length < 3) return fail('Files are missing from 2024 archive. Free up space keeps them online: don’t delete them. Undo with Ctrl + Z.');
  return list.every((p) => pc.fs[p].cloud === 'online') ? ok : fail('In Documents, right-click the 2024 archive folder and choose Free up space.');
}

export const pinnedCount = (pc: PcState) => pc.clipHistory.filter((c) => c.pinned).length;

/** Edge windows of the work profile. */
export const edgeWins = (pc: PcState) => pc.wins.filter((w) => w.app === 'edge' && w.edge && !w.edge.private && !w.edge.personal);

export function hasTabGroup(pc: PcState): CheckResult {
  const all = edgeWins(pc).flatMap((w) => (w.edge!.groups ?? []).map((g) => ({ g, n: w.edge!.tabs.filter((t) => t.group === g.id).length })));
  if (!all.some((x) => x.n)) return fail('Right-click a tab in Edge and choose Add tab to new group.');
  if (!all.some((x) => x.n >= 2)) return fail('Put a second tab in the group: right-click it and choose Add tab to group.');
  if (!all.some((x) => x.n >= 2 && x.g.name.trim())) return fail('Name the group: right-click its label and choose Rename or recolour group.');
  return ok;
}

export const hasSplit = (pc: PcState): CheckResult =>
  edgeWins(pc).some((w) => w.edge!.tabs.some((t) => t.split && t.split !== t.url)) ? ok : fail('Click Split screen (◫) in Edge’s toolbar, then choose the tab for the other side.');

/** A screenshot was taken of a window with this in its title. */
export const shotOf = (pc: PcState, log: PcEvent[], what: string) => ran(log, 'snip', (d) => d.includes(what)) || pc.clipHistory.some((c) => c.kind === 'image' && c.shows.some((s) => s.includes(what)));

export { DOCS, NOW, pressed, fail, ok, ran, basePc };
