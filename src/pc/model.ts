/**
 * The practice Windows 11 computer: the session (lock screen, desktop), windows, a small file
 * system (OneDrive, Desktop, Downloads, a USB drive, the Recycle Bin), Edge, Settings, Teams and
 * the clipboard. Everything a task's check needs is in PcState, so it survives a page refresh.
 */

export type AppKey = 'explorer' | 'edge' | 'settings' | 'teams' | 'notepad' | 'word' | 'excel' | 'powerpoint' | 'outlook' | 'photos' | 'calculator' | 'snip';

export const APP_INFO: Record<AppKey, { name: string; color: string; glyph: string; search: string[] }> = {
  explorer: { name: 'File Explorer', color: '#e8b33c', glyph: '📁', search: ['file explorer', 'explorer', 'files', 'folder'] },
  edge: { name: 'Microsoft Edge', color: '#0f7bd8', glyph: 'e', search: ['edge', 'microsoft edge', 'browser', 'internet'] },
  settings: { name: 'Settings', color: '#5c5c5c', glyph: '⚙', search: ['settings', 'control', 'display', 'sound', 'wifi', 'wi-fi', 'bluetooth', 'printer', 'update'] },
  teams: { name: 'Microsoft Teams', color: '#5059c9', glyph: 'T', search: ['teams', 'microsoft teams', 'chat'] },
  notepad: { name: 'Notepad', color: '#2b7cd3', glyph: '✎', search: ['notepad', 'text'] },
  word: { name: 'Word', color: '#185abd', glyph: 'W', search: ['word', 'microsoft word', 'document'] },
  excel: { name: 'Excel', color: '#107c41', glyph: 'X', search: ['excel', 'microsoft excel', 'spreadsheet'] },
  powerpoint: { name: 'PowerPoint', color: '#c43e1c', glyph: 'P', search: ['powerpoint', 'microsoft powerpoint', 'slides'] },
  outlook: { name: 'Outlook', color: '#0f6cbd', glyph: 'O', search: ['outlook', 'email', 'mail'] },
  photos: { name: 'Photos', color: '#0b7a75', glyph: '🖼', search: ['photos', 'pictures', 'images'] },
  calculator: { name: 'Calculator', color: '#3a3a3a', glyph: '=', search: ['calculator', 'calc'] },
  snip: { name: 'Snipping Tool', color: '#c239b3', glyph: '✂', search: ['snipping tool', 'snip', 'screenshot'] },
};

/** All apps, in Start's All list order. */
export const ALL_APPS: AppKey[] = ['calculator', 'edge', 'excel', 'explorer', 'notepad', 'outlook', 'photos', 'powerpoint', 'settings', 'snip', 'teams', 'word'];

/* ---------------------------------------------------------------- files */

/** OneDrive status of a file or folder: online only (cloud), on this PC (outline tick), always kept (solid tick). */
export type Cloud = 'online' | 'local' | 'always';

export interface Entry {
  kind: 'folder' | 'file';
  /** ISO date, used for Date modified */
  modified: string;
  /** Size in KB (files) */
  size?: number;
  cloud?: Cloud;
  /** What's in a .zip: relative path → entry */
  zip?: Record<string, Entry>;
  /** Text shown when the file is opened */
  body?: string;
  /** A file that can't be opened (to practise reporting an error) */
  broken?: boolean;
}

/** Paths use / and start at a root: Desktop, Downloads, OneDrive, Pictures, USB Drive (E:). */
export type Fs = Record<string, Entry>;

export interface Deleted {
  path: string;
  /** The entry and everything inside it, by path relative to `path` ('' is the item itself) */
  items: Record<string, Entry>;
  at: string;
}

export const USB = 'USB Drive (E:)';
export const DOCS = 'OneDrive/Documents';

export const baseName = (p: string) => p.slice(p.lastIndexOf('/') + 1);
export const parentOf = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '');
export const extOf = (name: string) => {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i).toLowerCase() : '';
};
export const stem = (name: string) => {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(0, i) : name;
};
export const driveOf = (p: string) => (p.startsWith(USB) ? 'usb' : 'c');
export const inOneDrive = (p: string) => p === 'OneDrive' || p.startsWith('OneDrive/');

/** The direct children of a folder, by full path. */
export function childrenOf(fs: Fs, folder: string): string[] {
  const pre = folder + '/';
  return Object.keys(fs).filter((p) => p.startsWith(pre) && !p.slice(pre.length).includes('/'));
}

/** A path and everything inside it. */
export function subtree(fs: Fs, path: string): string[] {
  const pre = path + '/';
  return Object.keys(fs).filter((p) => p === path || p.startsWith(pre));
}

/** A name not yet used in the folder: "New folder (2)", "Machine manual (1).pdf". */
export function uniqueName(fs: Fs, folder: string, name: string, style: 'copy' | 'number' = 'number'): string {
  if (!fs[`${folder}/${name}`]) return name;
  const s = stem(name);
  const e = name.slice(s.length);
  for (let i = style === 'copy' ? 2 : 1; ; i++) {
    const n = style === 'copy' ? `${s} - Copy${i > 2 ? ` (${i - 1})` : ''}${e}` : `${s} (${i})${e}`;
    if (!fs[`${folder}/${n}`]) return n;
  }
}

/** Windows doesn't allow these in file names. */
export const BAD_CHARS = /[\\/:*?"<>|]/;

export function typeName(p: string, e: Entry): string {
  if (e.kind === 'folder') return 'File folder';
  return FILE_TYPES[extOf(p)]?.type ?? `${extOf(p).slice(1).toUpperCase() || 'Unknown'} file`;
}

export const FILE_TYPES: Record<string, { type: string; app: AppKey | 'zip' | 'pdf' | 'exe' }> = {
  '.docx': { type: 'Microsoft Word Document', app: 'word' },
  '.xlsx': { type: 'Microsoft Excel Worksheet', app: 'excel' },
  '.csv': { type: 'Microsoft Excel Comma Separated Values File', app: 'excel' },
  '.pptx': { type: 'Microsoft PowerPoint Presentation', app: 'powerpoint' },
  '.pdf': { type: 'Microsoft Edge PDF Document', app: 'pdf' },
  '.jpg': { type: 'JPG File', app: 'photos' },
  '.png': { type: 'PNG File', app: 'photos' },
  '.zip': { type: 'Compressed (zipped) Folder', app: 'zip' },
  '.txt': { type: 'Text Document', app: 'notepad' },
  '.exe': { type: 'Application', app: 'exe' },
};

export function fmtSize(kb?: number): string {
  if (kb === undefined) return '';
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(kb))} KB`;
}

/** 01/12/2026 09:41 style, as Windows shows it in Sri Lanka and the UK. */
export function fmtDate(iso: string, time = false): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  const s = `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
  return time ? `${s} ${p(d.getHours())}:${p(d.getMinutes())}` : s;
}

/** The time on the practice computer: the course is set on 1 December 2026. */
export const NOW = '2026-12-01T09:41:00';

/** Move or rename a path and everything inside it. */
export function moveTree(fs: Fs, from: string, to: string): Fs {
  const out: Fs = {};
  for (const [p, e] of Object.entries(fs)) {
    if (p === from || p.startsWith(from + '/')) out[to + p.slice(from.length)] = cloudFor(to + p.slice(from.length), e);
    else out[p] = e;
  }
  return out;
}

/** Copy a path and everything inside it. */
export function copyTree(fs: Fs, from: string, to: string): Fs {
  const out: Fs = { ...fs };
  for (const p of subtree(fs, from)) out[to + p.slice(from.length)] = cloudFor(to + p.slice(from.length), { ...fs[p], modified: fs[p].modified });
  return out;
}

/** Files that arrive in OneDrive are kept on this PC; elsewhere there's no cloud status. */
function cloudFor(p: string, e: Entry): Entry {
  if (inOneDrive(p)) return { ...e, cloud: e.cloud ?? 'local' };
  if (e.cloud) {
    const { cloud: _c, ...rest } = e;
    return rest;
  }
  return e;
}

export function removeTree(fs: Fs, path: string): Fs {
  const out: Fs = {};
  for (const [p, e] of Object.entries(fs)) if (!(p === path || p.startsWith(path + '/'))) out[p] = e;
  return out;
}

/* ---------------------------------------------------------------- windows */

export type WinState = 'normal' | 'max' | 'min';

export interface ExTab {
  path: string;
  back: string[];
  fwd: string[];
}

export interface EdgeTab {
  url: string;
  back: string[];
  fwd: string[];
  zoom?: number;
  /** A search typed in Ctrl + F */
  find?: string;
}

export interface Win {
  id: number;
  app: AppKey;
  state: WinState;
  snap: null | 'left' | 'right';
  /** Position in desktop pixels (the desktop is DESK_W × DESK_H) */
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  /** State before maximise or snap, to restore */
  prev?: { x: number; y: number; w: number; h: number };
  /** Was maximised when minimised */
  wasMax?: boolean;
  ex?: { tabs: ExTab[]; tab: number; sel: string[]; search: string };
  edge?: { tabs: EdgeTab[]; tab: number; private?: boolean };
  /** A file opened in Word, Excel, Photos, Notepad… */
  file?: string;
  settings?: { page: string };
}

export const DESK_W = 1280;
export const DESK_H = 720;
export const TASKBAR_H = 48;

/* ---------------------------------------------------------------- the rest */

export type Clip = { kind: 'files'; op: 'copy' | 'cut'; paths: string[] } | { kind: 'image'; shows: string[]; at: string } | { kind: 'text'; text: string };

export interface Download {
  id: number;
  name: string;
  /** Where it was saved (a path in the file system) */
  path: string;
  size: number;
  from: string;
  /** Edge's warning for unknown programs */
  blocked?: boolean;
}

export interface ChatMsg {
  from: 'me' | string;
  text: string;
  /** What a pasted screenshot showed */
  image?: string[];
  at: string;
}

export interface PcState {
  /** off: powered off; lock: lock screen; pin: PIN entry; desktop: signed in */
  session: 'off' | 'lock' | 'pin' | 'desktop';
  /** How the last sign-out happened, for the lock screen and checks */
  boots: number;
  wins: Win[];
  nextId: number;
  zTop: number;
  taskbar: AppKey[];
  startPins: AppKey[];
  fs: Fs;
  recycle: Deleted[];
  /** Files opened recently (Home in File Explorer) */
  recent: string[];
  quickAccess: string[];
  exView: { sort: 'name' | 'modified' | 'type' | 'size'; desc: boolean; view: 'details' | 'icons'; ext: boolean };
  usb: 'none' | 'in' | 'ejected';
  clip: Clip | null;
  clipHistory: Clip[];
  edge: {
    favs: { url: string; title: string; bar: boolean }[];
    favBar: boolean;
    history: { url: string; title: string }[];
    downloads: Download[];
    closed: EdgeTab[];
    cleared: string[];
    cookies: Record<string, 'necessary' | 'all'>;
  };
  settings: {
    wifi: boolean;
    bluetooth: boolean;
    airplane: boolean;
    batterySaver: boolean;
    nightLight: boolean;
    volume: number;
    brightness: number;
    scale: number;
    mic: string;
    speaker: string;
    printer: string;
    updates: 'pending' | 'done';
    protection: boolean;
  };
  teams: { chats: Record<string, ChatMsg[]> };
  /** An unexpected sign-in approval request on the phone */
  mfa: null | { state: 'waiting' | 'approved' | 'denied'; reported: boolean };
  notifs: { id: number; text: string; app: string; at: string }[];
  /** Virtual desktops made in Task view */
  desktops: number;
}

export const PIN = '1234';

export function emptyPc(): PcState {
  return {
    session: 'desktop',
    boots: 0,
    wins: [],
    nextId: 1,
    zTop: 1,
    taskbar: ['explorer', 'edge', 'outlook', 'teams'],
    startPins: ['edge', 'word', 'excel', 'powerpoint', 'outlook', 'teams', 'explorer', 'settings', 'notepad', 'calculator', 'photos', 'snip'],
    fs: {},
    recycle: [],
    recent: [],
    quickAccess: ['Desktop', 'Downloads', DOCS, 'Pictures'],
    exView: { sort: 'name', desc: false, view: 'details', ext: false },
    usb: 'none',
    clip: null,
    clipHistory: [],
    edge: { favs: [], favBar: false, history: [], downloads: [], closed: [], cleared: [], cookies: {} },
    settings: {
      wifi: true,
      bluetooth: true,
      airplane: false,
      batterySaver: false,
      nightLight: false,
      volume: 60,
      brightness: 80,
      scale: 100,
      mic: 'Microphone Array (Realtek Audio)',
      speaker: 'Speakers (Realtek Audio)',
      printer: 'Floor 2 printer',
      updates: 'done',
      protection: true,
    },
    teams: { chats: {} },
    mfa: null,
    notifs: [],
    desktops: 1,
  };
}

/** Where a new window of an app opens, cascading a little. */
export function newWin(pc: PcState, app: AppKey, extra: Partial<Win> = {}): PcState {
  const n = pc.wins.filter((w) => w.state !== 'min').length;
  const big = app === 'explorer' || app === 'edge' || app === 'teams' || app === 'settings';
  const w = big ? 860 : 640;
  const h = big ? 540 : 440;
  const win: Win = {
    id: pc.nextId,
    app,
    state: 'normal',
    snap: null,
    x: 120 + (n % 5) * 36,
    y: 40 + (n % 5) * 30,
    w,
    h,
    z: pc.zTop + 1,
    ...extra,
  };
  return { ...pc, wins: [...pc.wins, win], nextId: pc.nextId + 1, zTop: pc.zTop + 1 };
}

export const topWin = (pc: PcState): Win | undefined =>
  pc.wins.filter((w) => w.state !== 'min').reduce<Win | undefined>((a, w) => (!a || w.z > a.z ? w : a), undefined);

export const winTitle = (w: Win): string => {
  if (w.app === 'explorer') {
    const t = w.ex?.tabs[w.ex.tab];
    return t ? folderLabel(t.path) : 'File Explorer';
  }
  if (w.file) return `${baseName(w.file)} - ${APP_INFO[w.app].name}`;
  return APP_INFO[w.app].name;
};

/** What the navigation pane and the title bar call a folder. */
export function folderLabel(p: string): string {
  if (p === '') return 'Home';
  if (p === '#recycle') return 'Recycle Bin';
  if (p === '#pc') return 'This PC';
  if (p === DOCS) return 'Documents';
  if (p === 'OneDrive') return 'OneDrive';
  return baseName(p);
}
