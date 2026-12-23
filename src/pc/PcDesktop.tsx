/**
 * A practice Windows 11 computer: the lock screen and PIN, the desktop and its icons, the taskbar,
 * Start and search, windows (move, resize, minimise, maximise, Snap), Alt + Tab, Task view, Quick
 * Settings, notifications, the Snipping Tool, clipboard history and the power menu. Apps live in
 * Explorer.tsx, Edge.tsx and Apps.tsx.
 *
 * Browsers can't catch Windows-key shortcuts (and on a real PC Windows + L would lock it), so an
 * on-screen keyboard with sticky Windows, Ctrl, Alt and Shift keys sends them instead. Real keys
 * work too wherever the browser lets them through (Ctrl + C, F2, Delete…).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type React from 'react';
import { createPortal } from 'react-dom';
import { msgIn } from '../i18n/course';
import { useLang, useT } from '../i18n/lang';
import { comboOf, type Api, type MenuItem, type PcEvent } from './ctx';
import {
  APP_INFO,
  addClip,
  appsOf,
  DESK_H,
  DESK_W,
  FILE_TYPES,
  PIN,
  TASKBAR_H,
  baseName,
  extOf,
  folderLabel,
  inOneDrive,
  moveTree,
  newWin,
  NOW,
  onDesk,
  parentOf,
  removeTree,
  subtree,
  topWin,
  uniqueName,
  winTitle,
  zoneRect,
  type AppKey,
  type Clip,
  type Entry,
  type PcState,
  type Win,
  type Zone,
} from './model';
import Explorer, { iconFor } from './Explorer';
import Edge, { fileUrl } from './Edge';
import { DocApp, pageTitle, SettingsApp, Shot, showsError, Teams } from './Apps';
import { MailApp, SecurityApp, TaskManager } from './ProApps';
import { Captions, ClipFlyPro, closeDesk, LAYOUTS, MagnifierBar, newDesk, ProjectPanel, RUN, RunBox, SnapAssist, SnapLayouts, TaskViewPro, VoiceBar } from './ProDesk';
import { sum } from './search';
import { NEWTAB, pageFor } from './sites';
import './pc.css';
import './pro.css';

interface Props {
  pc: PcState;
  onChange: (pc: PcState, undoable: boolean) => void;
  onEvent: (e: PcEvent) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  ribbonHost: HTMLElement | null;
  title: string;
}

type Latch = { win: boolean; ctrl: boolean; alt: boolean; shift: boolean };
const NO_LATCH: Latch = { win: false, ctrl: false, alt: false, shift: false };

type Drag =
  | { k: 'move'; id: number; dx: number; dy: number; moved: boolean }
  | { k: 'resize'; id: number; edge: 'r' | 'b' | 'rb'; x0: number; y0: number; w0: number; h0: number };

const SETTING_HITS: { label: string; words: string[]; page: string }[] = [
  { label: 'Display settings', words: ['display', 'screen', 'scale', 'text size', 'brightness', 'night light'], page: 'system/display' },
  { label: 'Sound settings', words: ['sound', 'volume', 'microphone', 'speaker', 'audio'], page: 'system/sound' },
  { label: 'Bluetooth & devices', words: ['bluetooth', 'mouse', 'devices'], page: 'bluetooth' },
  { label: 'Printers & scanners', words: ['printer', 'printers', 'scanner'], page: 'bluetooth/printers' },
  { label: 'Wi-Fi settings', words: ['wifi', 'wi-fi', 'network', 'internet', 'airplane'], page: 'network' },
  { label: 'Check for updates', words: ['update', 'windows update', 'updates'], page: 'update' },
  { label: 'Windows Security', words: ['security', 'virus', 'antivirus', 'defender'], page: 'privacy/security' },
];

/** More settings Windows Search finds on a Computer Skills Intermediate computer. */
const PRO_HITS: typeof SETTING_HITS = [
  { label: 'Storage settings', words: ['storage', 'disk', 'cleanup', 'temporary files'], page: 'system/storage' },
  { label: 'Focus settings', words: ['focus'], page: 'system/focus' },
  { label: 'Notifications & actions', words: ['notifications', 'do not disturb'], page: 'system/notifications' },
  { label: 'Multitasking settings', words: ['multitasking', 'snap', 'shake'], page: 'system/multitasking' },
  { label: 'Installed apps', words: ['installed apps', 'uninstall', 'repair'], page: 'apps/installed' },
  { label: 'Startup apps', words: ['startup'], page: 'apps/startup' },
  { label: 'Sign-in options', words: ['sign-in', 'signin', 'fingerprint', 'hello', 'pin', 'dynamic lock'], page: 'accounts/signin' },
  { label: 'Text size', words: ['text size', 'accessibility', 'magnifier', 'captions'], page: 'accessibility' },
];

const EMOJI = ['😀', '👍', '🙏', '✅', '❌', '⚠️', '📌', '📎', '🎉', '☕', '❤️', '😂'];

export default function PcDesktop({ pc, onChange, onEvent, onUndo, ribbonHost, title }: Props) {
  const lang = useLang();
  const t = useT();
  const pcRef = useRef(pc);
  pcRef.current = pc;
  const set = useCallback(
    (fn: (p: PcState) => PcState, undoable = false) => {
      const next = fn(pcRef.current);
      pcRef.current = next;
      onChange(next, undoable);
    },
    [onChange],
  );
  const cmd = useCallback((name: string, detail?: string) => onEvent({ type: 'cmd', name, ...(detail !== undefined ? { detail } : {}) }), [onEvent]);

  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const say = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  const [start, setStart] = useState(false);
  const [startAll, setStartAll] = useState(false);
  const [query, setQuery] = useState('');
  const [quick, setQuick] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuItem[] } | null>(null);
  const [subOpen, setSubOpen] = useState<number | null>(null);
  const [altTab, setAltTab] = useState<{ order: number[]; idx: number } | null>(null);
  const [taskView, setTaskView] = useState(false);
  const [snip, setSnip] = useState<null | { mode: 'rect' | 'window' | 'full'; a?: { x: number; y: number }; b?: { x: number; y: number } }>(null);
  const [snapFly, setSnapFly] = useState<number | null>(null);
  const [snapHint, setSnapHint] = useState<null | 'left' | 'right'>(null);
  /** Computer Skills Intermediate: Snap Assist, the layouts at the top while dragging, and small panels */
  const [assist, setAssist] = useState<null | { zones: Zone[]; used: number[] }>(null);
  const [topBar, setTopBar] = useState(false);
  const [pop, setPop] = useState<null | 'run' | 'project' | 'voice'>(null);
  const [groupTip, setGroupTip] = useState<AppKey | null>(null);
  const [mag, setMag] = useState({ x: 0, y: 0 });
  const [latch, setLatch] = useState<Latch>(NO_LATCH);
  const [kbd, setKbd] = useState(true);
  const [clipFly, setClipFly] = useState(false);
  const [emoji, setEmoji] = useState(false);
  const [smart, setSmart] = useState<null | { path: string; more: boolean }>(null);
  const [restarting, setRestarting] = useState(false);
  const [pinText, setPinText] = useState('');
  const [pinErr, setPinErr] = useState(false);
  const [hidden, setHidden] = useState<number[] | null>(null);
  const [deskSel, setDeskSel] = useState<string | null>(null);
  const [deskRename, setDeskRename] = useState<{ path: string; text: string } | null>(null);
  const [userMenu, setUserMenu] = useState<null | 'user' | 'power'>(null);

  const keyHandlers = useRef(new Map<number, (c: string) => boolean>());
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [scale, setScale] = useState(0.7);
  const drag = useRef<Drag | null>(null);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      setScale(Math.max(0.15, Math.min(1.2, (r.width - 8) / DESK_W, (r.height - 8) / DESK_H)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [kbd]);

  useEffect(() => {
    if (start) setAssist(null);
  }, [start]);

  const closeMenus = () => {
    setStart(false);
    setStartAll(false);
    setQuick(false);
    setNotifOpen(false);
    setMenu(null);
    setClipFly(false);
    setEmoji(false);
    setUserMenu(null);
    setSnapFly(null);
    setPop(null);
    setAssist(null);
    setGroupTip(null);
  };

  /* ---------------------------------------------------------------- windows */

  const focus = useCallback(
    (id: number) => {
      set((p) => {
        const w = p.wins.find((x) => x.id === id);
        if (!w) return p;
        if (w.z === p.zTop && w.state !== 'min' && onDesk(p, w)) return p;
        return { ...p, ...(p.pro && !onDesk(p, w) ? { pro: { ...p.pro, desk: w.desk ?? 0 } } : {}), zTop: p.zTop + 1, wins: p.wins.map((x) => (x.id === id ? { ...x, z: p.zTop + 1, state: x.state === 'min' ? (x.wasMax ? 'max' : 'normal') : x.state } : x)) };
      });
    },
    [set],
  );

  function minimise(id: number) {
    set((p) => ({ ...p, wins: p.wins.map((w) => (w.id === id ? { ...w, state: 'min' as const, wasMax: w.state === 'max' } : w)) }));
    cmd('minimise', appOf(id));
  }
  function toggleMax(id: number) {
    const w = pcRef.current.wins.find((x) => x.id === id);
    if (!w) return;
    if (w.state === 'max' || w.snap) {
      set((p) => ({ ...p, wins: p.wins.map((x) => (x.id === id ? { ...x, state: 'normal', snap: null, ...(x.prev ?? {}) } : x)) }));
      cmd('restore', w.app);
    } else {
      set((p) => ({ ...p, zTop: p.zTop + 1, wins: p.wins.map((x) => (x.id === id ? { ...x, state: 'max', snap: null, prev: { x: x.x, y: x.y, w: x.w, h: x.h }, z: p.zTop + 1 } : x)) }));
      cmd('maximise', w.app);
    }
  }
  function snapTo(id: number, side: Zone, via: string, zones?: Zone[]) {
    const w = pcRef.current.wins.find((x) => x.id === id);
    if (!w) return;
    set((p) => ({
      ...p,
      zTop: p.zTop + 1,
      wins: p.wins.map((x) => (x.id === id ? { ...x, state: 'normal', snap: side, prev: x.snap || x.state === 'max' ? x.prev : { x: x.x, y: x.y, w: x.w, h: x.h }, z: p.zTop + 1 } : x)),
    }));
    cmd('snap', `${side}|${w.app}|${via}`);
    setSnapFly(null);
    if (pcRef.current.pro) afterSnap(id, side, via, zones);
  }
  /** Remember the windows arranged together, and offer the others for the empty zones. */
  function afterSnap(id: number, side: Zone, via: string, zones?: Zone[]) {
    const byZone = new Map<Zone, Win>();
    for (const x of pcRef.current.wins) if (x.snap && x.state !== 'min' && onDesk(pcRef.current, x) && x.z > (byZone.get(x.snap)?.z ?? 0)) byZone.set(x.snap, x);
    const group = [...byZone.values()].map((x) => x.id);
    if (group.length > 1) set((p) => ({ ...p, pro: { ...p.pro!, group } }));
    let next: null | { zones: Zone[]; used: number[] } = null;
    if (via === 'assist') next = assist ? { zones: assist.zones.slice(1), used: [...assist.used, id] } : null;
    else if (zones) next = { zones: zones.filter((z) => z !== side), used: [id] };
    else if (side === 'left' || side === 'right') {
      const other: Zone = side === 'left' ? 'right' : 'left';
      if (!byZone.has(other)) next = { zones: [other], used: [id] };
    }
    const free = pcRef.current.wins.some((x) => onDesk(pcRef.current, x) && !next?.used.includes(x.id));
    setAssist(next && next.zones.length && free ? next : null);
  }
  /** Bring back every window of the snap group. */
  function restoreGroup() {
    const ids = pcRef.current.pro?.group ?? [];
    set((p) => ({ ...p, zTop: p.zTop + ids.length, wins: p.wins.map((w) => (ids.includes(w.id) ? { ...w, state: 'normal', z: p.zTop + 1 + ids.indexOf(w.id) } : w)) }));
    cmd('snapGroup', String(ids.length));
    setGroupTip(null);
    setHidden(null);
  }
  const closeWin = useCallback(
    (id: number) => {
      const w = pcRef.current.wins.find((x) => x.id === id);
      if (w?.frozen) return say(`${APP_INFO[w.app].name} isn’t responding, so it can’t close itself. End it in Task Manager.`);
      set((p) => ({ ...p, wins: p.wins.filter((x) => x.id !== id) }));
      keyHandlers.current.delete(id);
      if (w) cmd('closeWindow', w.app);
    },
    [set, cmd, say],
  );
  const appOf = (id: number) => pcRef.current.wins.find((w) => w.id === id)?.app ?? '';

  const open = useCallback(
    (app: AppKey, extra: Partial<Win> = {}) => {
      closeMenus();
      const p0 = pcRef.current;
      const single = app === 'settings' || app === 'teams' || app === 'outlook' || app === 'calculator' || app === 'snip' || app === 'taskmgr' || app === 'security';
      const existing = single ? p0.wins.find((w) => w.app === app) : undefined;
      if (existing && !extra.file) {
        if (extra.settings) set((p) => ({ ...p, wins: p.wins.map((w) => (w.id === existing.id ? { ...w, settings: extra.settings } : w)) }));
        focus(existing.id);
        cmd('openApp', app);
        return;
      }
      const defaults: Partial<Win> =
        app === 'explorer'
          ? { ex: { tabs: [{ path: '', back: [], fwd: [] }], tab: 0, sel: [], search: '' } }
          : app === 'edge'
            ? { edge: { tabs: [{ url: NEWTAB, back: [], fwd: [] }], tab: 0 } }
            : app === 'settings'
              ? { settings: { page: 'system' } }
              : {};
      set((p) => newWin(p, app, { ...defaults, ...extra }));
      cmd('openApp', app);
    },
    [set, cmd, focus],
  );

  const openUrl = useCallback(
    (url: string, newWindow = false) => {
      const p0 = pcRef.current;
      const ew = newWindow ? undefined : p0.wins.filter((w) => w.app === 'edge' && !w.edge?.private && !w.edge?.personal && onDesk(p0, w)).sort((a, b) => b.z - a.z)[0];
      if (!ew) return open('edge', { edge: { tabs: [{ url, back: [], fwd: [] }], tab: 0 } });
      set((p) => ({
        ...p,
        zTop: p.zTop + 1,
        wins: p.wins.map((w) => (w.id === ew.id ? { ...w, state: w.state === 'min' ? 'normal' : w.state, z: p.zTop + 1, edge: { ...w.edge!, tabs: [...w.edge!.tabs, { url, back: [], fwd: [] }], tab: w.edge!.tabs.length } } : w)),
        edge: { ...p.edge, history: [{ url, title: pageFor(url).title }, ...p.edge.history].slice(0, 60) },
      }));
    },
    [open, set],
  );

  const openPath = useCallback(
    (path: string) => {
      const p0 = pcRef.current;
      const e = p0.fs[path];
      if (!e) return say(`Windows can’t find '${baseName(path)}'. It may have been moved or deleted.`);
      closeMenus();
      if (e.kind === 'folder') return open('explorer', { ex: { tabs: [{ path, back: [], fwd: [] }], tab: 0, sel: [], search: '' } });
      const kind = FILE_TYPES[extOf(path)]?.app;
      set((p) => ({ ...p, recent: [path, ...p.recent.filter((r) => r !== path)].slice(0, 12), ...(e.cloud === 'online' ? { fs: { ...p.fs, [path]: { ...e, cloud: 'local' as const } } } : {}) }));
      cmd('open', path);
      if (kind === 'pdf') return openUrl(fileUrl(path));
      if (kind === 'zip') return open('explorer', { ex: { tabs: [{ path, back: [], fwd: [] }], tab: 0, sel: [], search: '' } });
      if (kind === 'exe') return setSmart({ path, more: false });
      open(kind ? kind : 'notepad', { file: path });
    },
    [open, openUrl, set, cmd, say],
  );

  /* ---------------------------------------------------------------- power */

  const power = useCallback(
    (how: 'lock' | 'signout' | 'restart' | 'shutdown' | 'sleep') => {
      closeMenus();
      cmd('power', how);
      if (how === 'lock' || how === 'sleep') return set((p) => ({ ...p, session: 'lock' }));
      if (how === 'signout') return set((p) => ({ ...p, session: 'lock', wins: [] }));
      if (how === 'shutdown') return set((p) => ({ ...p, session: 'off', wins: [] }));
      setRestarting(true);
      set((p) => ({ ...p, wins: [] }));
      setTimeout(() => {
        setRestarting(false);
        // Clipboard history is cleared by a restart, except pinned items.
        set((p) => ({ ...p, session: 'lock', boots: p.boots + 1, settings: { ...p.settings, updates: 'done' }, ...(p.pro ? { clipHistory: p.clipHistory.filter((c) => c.pinned), pro: { ...p.pro, focus: null, zoom: 100, captions: false, restartAt: null } } : {}) }));
      }, 1400);
    },
    [set, cmd],
  );

  /* ---------------------------------------------------------------- screenshots */

  const describe = (w: Win): string[] => {
    const out = [winTitle(w)];
    if (w.app === 'edge') out[0] = `Edge: ${pageFor(w.edge?.tabs[w.edge.tab]?.url ?? NEWTAB).title}`;
    if (w.app === 'explorer') out[0] = `File Explorer: ${winTitle(w)}`;
    if (w.app === 'settings' && pcRef.current.pro) out[0] = `Settings: ${pageTitle(w.settings?.page ?? 'system')}`;
    if (showsError(pcRef.current, w)) out.unshift(`error:${baseName(w.file!)}`);
    return out;
  };
  const rectOf = (w: Win) =>
    w.state === 'max' ? { x: 0, y: 0, w: DESK_W, h: DESK_H - TASKBAR_H } : w.snap ? zoneRect(w.snap) : { x: w.x, y: w.y, w: w.w, h: w.h };

  function takeSnip(wins: Win[], mode: string) {
    const shows = wins.length ? [...new Set(wins.sort((a, b) => b.z - a.z).flatMap(describe))] : ['Desktop'];
    const clip: Clip = { kind: 'image', shows, at: NOW };
    set((p) => ({ ...p, clip, clipHistory: addClip(p.clipHistory, clip), notifs: [{ id: Date.now(), app: 'Snipping Tool', text: 'Snip copied to clipboard', at: NOW }, ...p.notifs].slice(0, 20) }));
    cmd('snip', `${mode}|${shows.join(' / ')}`);
    say('Snip copied to clipboard. Paste it with Ctrl + V.');
    setSnip(null);
  }
  const startSnip = useCallback(() => {
    closeMenus();
    setSnip({ mode: 'rect' });
    cmd('snipStart');
  }, [cmd]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------------------- keys */

  const visibleWins = () => pcRef.current.wins.filter((w) => w.state !== 'min' && onDesk(pcRef.current, w)).sort((a, b) => b.z - a.z);

  function commitAltTab(a = altTab) {
    if (!a) return;
    const id = a.order[a.idx];
    if (id !== undefined) {
      focus(id);
      cmd('switch', `alttab|${appOf(id)}`);
    }
    setAltTab(null);
  }

  const handle = (combo: string, virtual: boolean): boolean => {
    const p = pcRef.current;
    const loggable = /Win|Ctrl|Alt/.test(combo) || /^(F\d+|Delete|PrtScn|Esc|Tab|Enter|Backspace)$/.test(combo) || combo.startsWith('Shift+');
    if (loggable) onEvent({ type: 'key', combo, ...(virtual ? { virtual: true } : {}) });
    if (restarting) return true;
    if (p.session === 'off') return true;
    if (p.session === 'lock') {
      set((s) => ({ ...s, session: 'pin' }));
      return true;
    }
    if (p.session === 'pin') return false;

    if (altTab) {
      if (combo === 'Alt+Tab' || combo === 'Tab') {
        setAltTab({ ...altTab, idx: (altTab.idx + 1) % altTab.order.length });
        return true;
      }
      if (combo === 'Alt+Shift+Tab') {
        setAltTab({ ...altTab, idx: (altTab.idx - 1 + altTab.order.length) % altTab.order.length });
        return true;
      }
      if (combo === 'Enter' || combo === 'Alt+Enter') {
        commitAltTab();
        return true;
      }
      if (combo === 'Esc' || combo === 'Alt+Esc') {
        setAltTab(null);
        return true;
      }
    }

    if (p.pro && proKey(combo, p)) return true;

    switch (combo) {
      case 'Win':
        setStart((s) => !s);
        setQuick(false);
        setNotifOpen(false);
        setQuery('');
        return true;
      case 'Win+L':
        power('lock');
        return true;
      case 'Win+D': {
        // Only this desktop's windows count: with one open, the key hides again.
        const open = p.wins.filter((w) => w.state !== 'min' && onDesk(p, w)).map((w) => w.id);
        const back = p.wins.filter((w) => hidden?.includes(w.id) && onDesk(p, w)).map((w) => w.id);
        const show = !open.length && back.length > 0;
        if (show) {
          const ids = back;
          set((s) => ({ ...s, wins: s.wins.map((w) => (ids.includes(w.id) ? { ...w, state: w.wasMax ? 'max' : 'normal' } : w)) }));
          setHidden(null);
        } else {
          const ids = open;
          set((s) => ({ ...s, wins: s.wins.map((w) => (ids.includes(w.id) ? { ...w, state: 'min' as const, wasMax: w.state === 'max' } : w)) }));
          setHidden(ids);
        }
        cmd('showDesktop', show ? 'back' : 'show');
        return true;
      }
      case 'Win+M':
        set((s) => ({ ...s, wins: s.wins.map((w) => (onDesk(s, w) ? { ...w, state: 'min' } : w)) }));
        return true;
      case 'Win+E':
        open('explorer');
        return true;
      case 'Win+I':
        open('settings');
        return true;
      case 'Win+A':
        closeMenus();
        setQuick((q) => !q);
        cmd('quickSettings');
        return true;
      case 'Win+N':
        closeMenus();
        setNotifOpen((n) => !n);
        cmd('notifications');
        return true;
      case 'Win+S':
        closeMenus();
        setStart(true);
        setTimeout(() => searchRef.current?.focus(), 20);
        return true;
      case 'Win+Tab':
        closeMenus();
        setTaskView((t) => !t);
        cmd('taskView');
        return true;
      case 'Win+V':
        closeMenus();
        setClipFly((c) => !c);
        cmd('clipboardHistory');
        return true;
      case 'Win+.':
        setEmoji((e) => !e);
        return true;
      case 'Win+Shift+S':
      case 'PrtScn':
        startSnip();
        return true;
      case 'Win+Left':
      case 'Win+Right': {
        const t = topWin(p);
        if (t) snapTo(t.id, combo === 'Win+Left' ? 'left' : 'right', 'keys');
        return true;
      }
      case 'Win+Up': {
        const t = topWin(p);
        if (t && t.state !== 'max') toggleMax(t.id);
        return true;
      }
      case 'Win+Down': {
        const t = topWin(p);
        if (t) {
          if (t.state === 'max' || t.snap) toggleMax(t.id);
          else minimise(t.id);
        }
        return true;
      }
      case 'Alt+Tab':
      case 'Alt+Shift+Tab': {
        const order = visibleWins()
          .concat(p.wins.filter((w) => w.state === 'min' && onDesk(p, w)))
          .map((w) => w.id);
        if (order.length < 2) {
          say('Open two or more windows to switch between them.');
          return true;
        }
        closeMenus();
        setAltTab({ order, idx: 1 });
        if (virtual) setLatch({ ...NO_LATCH, alt: true });
        return true;
      }
      case 'Alt+F4': {
        const t = topWin(p);
        if (t) closeWin(t.id);
        return true;
      }
      case 'Esc':
        if (snip) {
          setSnip(null);
          return true;
        }
        if (start || quick || notifOpen || menu || taskView || clipFly || emoji) {
          closeMenus();
          setTaskView(false);
          return true;
        }
    }
    if (start && combo.length === 1) {
      setQuery((q) => q + combo.toLowerCase());
      setTimeout(() => searchRef.current?.focus(), 0);
      return true;
    }
    const t = topWin(p);
    if (t) {
      const h = keyHandlers.current.get(t.id);
      if (h && h(combo)) return true;
    }
    if (!t && deskSel) {
      if (combo === 'Delete') return deskDelete(deskSel), true;
      if (combo === 'F2') return startDeskRename(deskSel), true;
      if (combo === 'Enter') return deskOpen(deskSel), true;
    }
    return false;
  };
  /** Shortcuts only the Computer Skills Intermediate computer has. */
  function proKey(combo: string, p: PcState): boolean {
    const pro = p.pro!;
    const patch = (x: Partial<typeof pro>) => set((s) => ({ ...s, pro: { ...s.pro!, ...x } }));
    const t = topWin(p);
    const num = /^Win\+([1-9])$/.exec(combo);
    if (num) {
      const a = p.taskbar[Number(num[1]) - 1];
      if (a) {
        cmd('winNumber', a);
        taskClick(a);
      }
      return true;
    }
    switch (combo) {
      case 'Win+X':
        closeMenus();
        setMenu({ x: 420, y: DESK_H - TASKBAR_H - 260, items: winX() });
        setSubOpen(null);
        return true;
      case 'Win+R':
        closeMenus();
        setPop('run');
        return true;
      case 'Win+P':
        closeMenus();
        setPop('project');
        return true;
      case 'Win+H':
        closeMenus();
        setPop('voice');
        return true;
      case 'Win+Z':
        closeMenus();
        if (t) setSnapFly(t.id);
        else say('Open a window first, then press Windows + Z.');
        return true;
      case 'Ctrl+Shift+Esc':
        open('taskmgr');
        return true;
      case 'Win+Ctrl+D':
        closeMenus();
        setTaskView(false);
        set(newDesk);
        cmd('newDesktop', 'keys');
        return true;
      case 'Win+Ctrl+Left':
      case 'Win+Ctrl+Right': {
        const to = Math.max(0, Math.min(pro.desks.length - 1, pro.desk + (combo === 'Win+Ctrl+Left' ? -1 : 1)));
        closeMenus();
        patch({ desk: to });
        cmd('desk', String(to));
        return true;
      }
      case 'Win+Ctrl+F4':
        if (pro.desks.length < 2) return true;
        cmd('closeDesk', pro.desks[pro.desk]);
        set((s) => closeDesk(s, s.pro!.desk));
        return true;
      case 'Win+Ctrl+L':
        cmd('captions', pro.captions ? 'off' : 'on');
        patch({ captions: !pro.captions });
        return true;
      case 'Win+Plus':
        magnify(pro.zoom + 50);
        return true;
      case 'Win+Minus':
        magnify(pro.zoom - 50);
        return true;
      case 'Win+Esc':
        magnify(100);
        return true;
      case 'Win+Shift+Left':
      case 'Win+Shift+Right':
        say('This practice computer has one screen. With two, the window would move to the other one.');
        return true;
      case 'Win+Up':
      case 'Win+Down': {
        // From a half, up and down move to a quarter; from a quarter, back to the half.
        if (!t?.snap || t.state === 'max') return false;
        const up = combo === 'Win+Up';
        const to: Partial<Record<Zone, Zone>> = up ? { left: 'tl', right: 'tr', bl: 'left', br: 'right' } : { left: 'bl', right: 'br', tl: 'left', tr: 'right' };
        const z = to[t.snap];
        if (!z) return false;
        snapTo(t.id, z, 'keys');
        return true;
      }
      case 'Esc':
        if (assist || pop || snapFly !== null) {
          closeMenus();
          return true;
        }
    }
    return false;
  }
  function magnify(z: number) {
    const v = Math.max(100, Math.min(300, z));
    set((s) => ({ ...s, pro: { ...s.pro!, zoom: v } }));
    cmd('magnifier', String(v));
  }
  const winX = (): MenuItem[] => [
    { label: 'Installed apps', onClick: () => open('settings', { settings: { page: 'apps/installed' } }) },
    { label: 'Task Manager', onClick: () => open('taskmgr') },
    { label: 'Settings', onClick: () => open('settings') },
    { label: 'File Explorer', onClick: () => open('explorer') },
    { label: 'Search', onClick: () => handle('Win+S', false) },
    { label: 'Run', onClick: () => setPop('run') },
    { sep: true, label: '' },
    { label: 'Desktop', onClick: () => handle('Win+D', false) },
  ];
  function run(text: string) {
    const v = text.trim().toLowerCase().replace(/\.exe$/, '');
    if (!v) return;
    const to = RUN[v];
    if (!to && !/^https?:|\.[a-z]{2,}$/.test(v)) return say(`Windows cannot find '${text.trim()}'. Make sure you typed the name correctly, and then try again.`);
    cmd('run', v);
    setPop(null);
    if (!to) openUrl(/^https?:/.test(v) ? v : `https://${v}`);
    else if (to.startsWith('set:')) open('settings', { settings: { page: to.slice(4) } });
    else if (to.startsWith('path:')) openPath(to.slice(5));
    else open(to as AppKey);
  }
  /** Paste an item of clipboard history where the cursor is. */
  function pasteClip(c: Clip, plain: boolean) {
    set((p) => ({ ...p, clip: c }));
    setClipFly(false);
    if (c.kind !== 'text') {
      cmd('clipPick', c.kind);
      const w = topWin(pcRef.current);
      if (w) keyHandlers.current.get(w.id)?.('Ctrl+V');
      return;
    }
    const el = document.activeElement as HTMLElement | null;
    if (!el?.closest('.pcx input, .pcx textarea')) return say('Click where the text should go first, then press Windows + V and pick an item.');
    document.execCommand('insertText', false, c.text);
    cmd('clipPaste', `${plain ? 'plain' : 'normal'}|${topWin(pcRef.current)?.app ?? ''}|${c.text}`);
  }
  const handleRef = useRef(handle);
  handleRef.current = handle;

  function onKeyDown(e: React.KeyboardEvent) {
    const p = pcRef.current;
    if (p.session === 'pin') return;
    const tgt = e.target as HTMLElement;
    const inInput = !!tgt.closest('input, textarea, select, [contenteditable=true]');
    const l = latch;
    const combo = comboOf(e, l);
    if (!combo) return;
    const mod = /(^|\+)(Win|Ctrl|Alt)\+/.test(combo + '+') && combo !== 'Win' ? /Win|Ctrl|Alt/.test(combo) : combo === 'Win';
    const special = /^(F\d+|PrtScn)$/.test(combo);
    if (inInput && !mod && !special && !l.shift) {
      if (combo === 'Esc' && (start || quick || menu)) closeMenus();
      return;
    }
    if (inInput && ['Ctrl+C', 'Ctrl+X', 'Ctrl+A', 'Ctrl+Z', 'Ctrl+Y', 'Ctrl+Left', 'Ctrl+Right', 'Ctrl+Backspace'].includes(combo) && !Object.values(l).some(Boolean)) return;
    if (handleRef.current(combo, false)) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (Object.values(l).some(Boolean) && !(altTab && l.alt)) setLatch(NO_LATCH);
  }

  // Shortcuts also work when focus is on the page itself (after a click outside an input).
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (rootRef.current?.contains(t)) return;
      if (t && t !== document.body) return;
      if (pcRef.current.session === 'pin') return;
      const combo = comboOf(e, latchRef.current);
      if (combo && handleRef.current(combo, false)) e.preventDefault();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const latchRef = useRef(latch);
  latchRef.current = latch;

  /** A key on the on-screen keyboard. */
  function vkey(k: string) {
    if (k === 'Win' || k === 'Ctrl' || k === 'Alt' || k === 'Shift') {
      const key = k.toLowerCase() as keyof Latch;
      if (k === 'Alt' && altTab && latch.alt) {
        setLatch(NO_LATCH);
        commitAltTab();
        return;
      }
      if (k === 'Win' && latch.win && !latch.ctrl && !latch.alt && !latch.shift) {
        setLatch(NO_LATCH);
        handle('Win', true);
        return;
      }
      setLatch((l) => ({ ...l, [key]: !l[key] }));
      return;
    }
    const any = latch.win || latch.ctrl || latch.alt;
    const active = document.activeElement as HTMLElement | null;
    const inInput = !!active?.closest('.pcx input, .pcx textarea');
    if (!any && inInput && !/^(F\d+|PrtScn)$/.test(k)) {
      // Type into the focused box, as a real keyboard would.
      const ch = k === 'Space' ? ' ' : k.length === 1 ? (latch.shift ? k : k.toLowerCase()) : null;
      if (ch) document.execCommand('insertText', false, ch);
      else if (k === 'Backspace') document.execCommand('delete');
      else active!.dispatchEvent(new KeyboardEvent('keydown', { key: k === 'Esc' ? 'Escape' : k === 'Left' ? 'ArrowLeft' : k === 'Right' ? 'ArrowRight' : k === 'Up' ? 'ArrowUp' : k === 'Down' ? 'ArrowDown' : k, bubbles: true, shiftKey: latch.shift }));
      if (latch.shift) setLatch(NO_LATCH);
      return;
    }
    const parts = [latch.win && 'Win', latch.ctrl && 'Ctrl', latch.alt && 'Alt', latch.shift && 'Shift', k].filter(Boolean) as string[];
    const combo = parts.join('+');
    if (pcRef.current.session === 'pin') {
      if (/^\d$/.test(k)) setPinText((t) => (t + k).slice(0, 8));
      if (k === 'Backspace') setPinText((t) => t.slice(0, -1));
      if (k === 'Enter') tryPin();
      return;
    }
    handle(combo, true);
    if (!(altTab && latch.alt) && !(combo === 'Alt+Tab' || combo === 'Alt+Shift+Tab')) setLatch(NO_LATCH);
  }

  function tryPin(v = pinText) {
    if (v === PIN) {
      set((p) => ({ ...p, session: 'desktop' }));
      cmd('signin');
      setPinText('');
      setPinErr(false);
    } else {
      setPinErr(true);
      setPinText('');
      cmd('wrongPin');
    }
  }

  /* ---------------------------------------------------------------- desktop icons */

  const deskItems = (): { path: string; name: string; e?: Entry }[] => [
    { path: '#recycle', name: 'Recycle Bin' },
    ...Object.keys(pc.fs)
      .filter((p) => p.startsWith('Desktop/') && !p.slice(8).includes('/'))
      .sort()
      .map((p) => ({ path: p, name: baseName(p), e: pc.fs[p] })),
  ];
  function deskOpen(p: string) {
    if (p === '#recycle') return open('explorer', { ex: { tabs: [{ path: '#recycle', back: [], fwd: [] }], tab: 0, sel: [], search: '' } });
    openPath(p);
  }
  function deskDelete(p: string) {
    if (p === '#recycle' || !pcRef.current.fs[p]) return;
    set((s) => {
      const items: Record<string, Entry> = {};
      for (const q of subtree(s.fs, p)) items[q.slice(p.length)] = s.fs[q];
      return { ...s, fs: removeTree(s.fs, p), recycle: [...s.recycle, { path: p, items, at: NOW }] };
    }, true);
    cmd('delete', baseName(p));
    setDeskSel(null);
  }
  function startDeskRename(p: string) {
    if (p === '#recycle') return;
    const e = pcRef.current.fs[p];
    if (!e) return;
    setDeskRename({ path: p, text: pcRef.current.exView.ext || e.kind === 'folder' ? baseName(p) : baseName(p).replace(/\.[^.]+$/, '') });
  }
  function commitDeskRename() {
    if (!deskRename) return;
    const { path, text } = deskRename;
    const e = pcRef.current.fs[path];
    setDeskRename(null);
    if (!e || !text.trim() || /[\\/:*?"<>|]/.test(text)) return;
    const name = e.kind === 'file' && !pcRef.current.exView.ext ? text.trim() + extOf(path) : text.trim();
    if (name === baseName(path)) return;
    const to = `Desktop/${uniqueName(pcRef.current.fs, 'Desktop', name)}`;
    set((s) => ({ ...s, fs: moveTree(s.fs, path, to) }), true);
    cmd('rename', `${baseName(path)}→${baseName(to)}`);
  }
  function deskDrop(e: React.DragEvent, into: string) {
    e.preventDefault();
    e.stopPropagation();
    let list: string[] = [];
    try {
      list = JSON.parse(e.dataTransfer.getData('text/x-pc-files') || '[]');
    } catch {
      list = [];
    }
    list = list.filter((p) => pcRef.current.fs[p] && p !== into);
    if (!list.length) return;
    if (into === '#recycle') {
      list.forEach(deskDelete);
      cmd('drop', `recycle:${list.map(baseName).join('|')}`);
      return;
    }
    const usb = (p: string) => p.startsWith('USB');
    set((s) => {
      let fs = s.fs;
      for (const p of list) {
        if (parentOf(p) === into || into.startsWith(p + '/')) continue;
        const to = `${into}/${uniqueName(fs, into, baseName(p))}`;
        if (usb(p) !== usb(into)) {
          const add: Record<string, Entry> = {};
          for (const q of subtree(fs, p)) add[to + q.slice(p.length)] = fs[q];
          fs = { ...fs, ...add };
        } else fs = moveTree(fs, p, to);
      }
      return { ...s, fs };
    }, true);
    cmd('drop', `move:${list.map(baseName).join('|')}→${into}`);
  }

  /* ---------------------------------------------------------------- pointer: move, resize, snip */

  const toDesk = (e: { clientX: number; clientY: number }) => {
    const r = deskRef.current!.getBoundingClientRect();
    const k = scale * ((pcRef.current.pro?.zoom ?? 100) / 100);
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };
  useEffect(() => {
    const mv = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || !deskRef.current) return;
      const pt = toDesk(e);
      if (d.k === 'move') {
        const w = pcRef.current.wins.find((x) => x.id === d.id);
        if (!w) return;
        if (!d.moved && (w.state === 'max' || w.snap)) {
          const pw = w.prev?.w ?? 760;
          d.dx = pw / 2;
          set((p) => ({ ...p, wins: p.wins.map((x) => (x.id === d.id ? { ...x, state: 'normal', snap: null, ...(x.prev ?? {}), x: pt.x - pw / 2, y: Math.max(0, pt.y - 12) } : x)) }));
        }
        d.moved = true;
        const nx = Math.round(pt.x - d.dx);
        const ny = Math.round(Math.max(0, Math.min(DESK_H - TASKBAR_H - 30, pt.y - d.dy)));
        set((p) => ({ ...p, wins: p.wins.map((x) => (x.id === d.id ? { ...x, x: nx, y: ny } : x)) }));
        setSnapHint(pt.x < 6 ? 'left' : pt.x > DESK_W - 6 ? 'right' : null);
        if (pcRef.current.pro) setTopBar((b) => (b ? pt.y < 130 : pt.y < 12));
      } else {
        const nw = d.edge.includes('r') ? Math.max(320, d.w0 + pt.x - d.x0) : d.w0;
        const nh = d.edge.includes('b') ? Math.max(220, d.h0 + pt.y - d.y0) : d.h0;
        set((p) => ({ ...p, wins: p.wins.map((x) => (x.id === d.id ? { ...x, w: Math.round(nw), h: Math.round(nh) } : x)) }));
      }
    };
    const up = (e: PointerEvent) => {
      const d = drag.current;
      drag.current = null;
      if (!d) return;
      if (d.k === 'move' && d.moved) {
        const pt = deskRef.current ? toDesk(e) : { x: 100, y: 100 };
        const drop = topBar ? document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-zone]') : null;
        setTopBar(false);
        if (drop) snapTo(d.id, drop.dataset.zone as Zone, 'top', LAYOUTS.find((l) => l.length === Number(drop.dataset.layout)));
        else if (topBar && pt.y < 6) toggleMax(d.id);
        else if (pt.x < 6 || pt.x > DESK_W - 6) snapTo(d.id, pt.x < 6 ? 'left' : 'right', 'drag');
        else cmd('moveWindow', appOf(d.id));
      }
      if (d.k === 'resize') cmd('resizeWindow', appOf(d.id));
      setSnapHint(null);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
    };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------------------- api */

  const api: Api = {
    pc,
    set,
    cmd,
    say,
    open,
    openPath,
    openUrl,
    close: closeWin,
    menu: (e, items) => {
      e.preventDefault();
      e.stopPropagation();
      const pt = toDesk(e);
      setSubOpen(null);
      setMenu({ x: Math.min(pt.x, DESK_W - 230), y: Math.min(pt.y, DESK_H - 40 - items.length * 30), items });
    },
    onKeys: (id, fn) => {
      if (fn) keyHandlers.current.set(id, fn);
      else keyHandlers.current.delete(id);
    },
    undo: onUndo,
    focus,
    snip: startSnip,
    power,
  };

  /* ---------------------------------------------------------------- start search */

  const q = query.trim().toLowerCase();
  const pro = pc.pro;
  const calc = pro ? sum(q) : null;
  // On the Intermediate computer a setting's name finds the setting itself, not the Settings app.
  const appHits = q ? appsOf(pc).filter((a) => (!pro || a !== 'settings' || 'settings'.startsWith(q)) && APP_INFO[a].search.some((s) => s.startsWith(q) || s.split(' ').some((w) => w.startsWith(q)))) : [];
  const fileHits = q.length > 1 ? Object.keys(pc.fs).filter((p) => pc.fs[p].kind === 'file' && baseName(p).toLowerCase().includes(q) && (!p.startsWith('USB') || pc.usb === 'in')).slice(0, 5) : [];
  const settingHits = q.length > 1 ? (pro ? [...SETTING_HITS, ...PRO_HITS] : SETTING_HITS).filter((s) => s.words.some((w) => w.startsWith(q) || q.startsWith(w))) : [];
  const best: null | { k: 'app'; a: AppKey } | { k: 'file'; p: string } | { k: 'set'; page: string; label: string } = appHits[0] ? { k: 'app', a: appHits[0] } : settingHits[0] ? { k: 'set', page: settingHits[0].page, label: settingHits[0].label } : fileHits[0] ? { k: 'file', p: fileHits[0] } : null;
  function openBest(b = best) {
    if (!b) return;
    cmd('searchOpen', `${q}|${b.k === 'app' ? b.a : b.k === 'file' ? b.p : b.page}`);
    if (b.k === 'app') open(b.a);
    else if (b.k === 'file') openPath(b.p);
    else open('settings', { settings: { page: b.page } });
    setQuery('');
  }

  const pinMenu = (e: React.MouseEvent, a: AppKey) =>
    api.menu(e, [
      { label: 'Open', onClick: () => open(a) },
      pc.taskbar.includes(a) ? { label: 'Unpin from taskbar', onClick: () => (set((p) => ({ ...p, taskbar: p.taskbar.filter((x) => x !== a) })), cmd('unpinTaskbar', a)) } : { label: 'Pin to taskbar', onClick: () => (set((p) => ({ ...p, taskbar: [...p.taskbar, a] })), cmd('pinTaskbar', a)) },
      pc.startPins.includes(a) ? { label: 'Unpin from Start', onClick: () => (set((p) => ({ ...p, startPins: p.startPins.filter((x) => x !== a) })), cmd('unpinStart', a)) } : { label: 'Pin to Start', onClick: () => (set((p) => ({ ...p, startPins: [...p.startPins, a] })), cmd('pinStart', a)) },
    ]);

  const fileMenu = (e: React.MouseEvent, p: string) =>
    api.menu(e, [
      { label: 'Open', onClick: () => openPath(p) },
      { label: 'Open file location', onClick: () => (cmd('fileLocation', p), open('explorer', { ex: { tabs: [{ path: parentOf(p), back: [], fwd: [] }], tab: 0, sel: [p], search: '' } })) },
    ]);

  /* ---------------------------------------------------------------- render pieces */

  const s = pc.settings;
  const offline = !s.wifi || s.airplane;

  const appIcon = (a: AppKey, size = 22) => (
    <span className="pc-appicon" style={{ background: APP_INFO[a].color, width: size, height: size, fontSize: size * 0.55 }} aria-hidden>
      {APP_INFO[a].glyph}
    </span>
  );

  const taskApps = [...pc.taskbar, ...pc.wins.filter((w) => onDesk(pc, w)).map((w) => w.app).filter((a, i, arr) => !pc.taskbar.includes(a) && arr.indexOf(a) === i)];
  const top = topWin(pc);

  function taskClick(a: AppKey) {
    closeMenus();
    const ws = pcRef.current.wins.filter((w) => w.app === a && onDesk(pcRef.current, w)).sort((x, y) => y.z - x.z);
    if (!ws.length) return open(a);
    const w = ws[0];
    if (top?.id === w.id && w.state !== 'min') minimise(w.id);
    else {
      focus(w.id);
      cmd('taskbarRestore', a);
    }
  }

  const frame = (w: Win) => {
    const r = rectOf(w);
    const isTop = top?.id === w.id;
    const body =
      w.app === 'explorer' ? <Explorer win={w} api={api} /> : w.app === 'edge' ? <Edge win={w} api={api} /> : w.app === 'settings' ? <SettingsApp win={w} api={api} /> : w.app === 'teams' ? <Teams win={w} api={api} /> : w.app === 'taskmgr' ? <TaskManager api={api} /> : w.app === 'security' ? <SecurityApp api={api} /> : w.app === 'outlook' && pro ? <MailApp api={api} /> : <DocApp win={w} api={api} />;
    return (
      <div
        key={w.id}
        className={`pc-win ${isTop ? 'top' : ''} ${w.state === 'max' ? 'max' : ''} ${w.snap ? 'snapped' : ''} pc-win-${w.app}`}
        style={{ left: r.x, top: r.y, width: r.w, height: r.h, zIndex: w.z, display: w.state === 'min' || !onDesk(pc, w) ? 'none' : undefined }}
        onPointerDownCapture={() => !isTop && focus(w.id)}
        role="dialog"
        aria-label={winTitle(w)}
      >
        <div
          className="pc-title"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            const pt = toDesk(e);
            drag.current = { k: 'move', id: w.id, dx: pt.x - r.x, dy: pt.y - r.y, moved: false };
          }}
          onDoubleClick={(e) => !(e.target as HTMLElement).closest('button') && toggleMax(w.id)}
        >
          {appIcon(w.app, 16)}
          <span className="pc-title-text">{winTitle(w)}</span>
          <div className="pc-title-btns">
            <button type="button" aria-label="Minimise" title="Minimise" onClick={() => minimise(w.id)}>
              –
            </button>
            <div className="pc-maxwrap" onMouseEnter={() => setSnapFly(w.id)} onMouseLeave={() => setSnapFly((f) => (f === w.id ? null : f))}>
              <button type="button" aria-label={w.state === 'max' || w.snap ? 'Restore down' : 'Maximise'} title={w.state === 'max' || w.snap ? 'Restore down' : 'Maximise'} onClick={() => toggleMax(w.id)}>
                {w.state === 'max' || w.snap ? '❐' : '☐'}
              </button>
              {snapFly === w.id && pro && (
                <div className="pc-snapfly pro" aria-label="Snap layouts">
                  <SnapLayouts onPick={(zones, z) => snapTo(w.id, z, 'layout', zones)} />
                </div>
              )}
              {snapFly === w.id && !pro && (
                <div className="pc-snapfly" aria-label="Snap layouts">
                  <button type="button" aria-label="Snap to the left half" onClick={() => snapTo(w.id, 'left', 'layout')}>
                    <i className="l" />
                    <i />
                  </button>
                  <button type="button" aria-label="Snap to the right half" onClick={() => snapTo(w.id, 'right', 'layout')}>
                    <i />
                    <i className="l" />
                  </button>
                </div>
              )}
            </div>
            <button type="button" className="pc-close" aria-label="Close" title="Close" onClick={() => closeWin(w.id)}>
              ×
            </button>
          </div>
        </div>
        <div className={`pc-winbody ${w.frozen ? 'frozen' : ''}`}>{body}</div>
        {w.state === 'normal' && !w.snap && (
          <>
            <div className="pc-rs r" onPointerDown={(e) => (e.stopPropagation(), (drag.current = { k: 'resize', id: w.id, edge: 'r', ...start0(e, w) }))} />
            <div className="pc-rs b" onPointerDown={(e) => (e.stopPropagation(), (drag.current = { k: 'resize', id: w.id, edge: 'b', ...start0(e, w) }))} />
            <div className="pc-rs rb" onPointerDown={(e) => (e.stopPropagation(), (drag.current = { k: 'resize', id: w.id, edge: 'rb', ...start0(e, w) }))} />
          </>
        )}
      </div>
    );
  };
  const start0 = (e: React.PointerEvent, w: Win) => {
    const pt = toDesk(e);
    return { x0: pt.x, y0: pt.y, w0: w.w, h0: w.h };
  };

  const clock = (
    <>
      <span>09:41</span>
      <span>01/12/2026</span>
    </>
  );

  const lockScreen = (
    <div
      className="pc-lock"
      onClick={() => pc.session === 'lock' && set((p) => ({ ...p, session: 'pin' }))}
      role="button"
      tabIndex={0}
      aria-label={pc.session === 'lock' ? 'Lock screen: click or press a key to sign in' : 'Sign in'}
    >
      {pc.session === 'lock' ? (
        <div className="pc-lock-time">
          <div className="t">09:41</div>
          <div className="d">Tuesday, 1 December</div>
          <p className="pc-lock-hint">Click, or press any key, to sign in</p>
        </div>
      ) : (
        <div className="pc-pin" onClick={(e) => e.stopPropagation()}>
          <span className="pc-avatar big">SS</span>
          <h2>Sam Silva</h2>
          <input
            autoFocus
            type="password"
            inputMode="numeric"
            aria-label="PIN"
            placeholder="PIN"
            value={pinText}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, 8);
              setPinText(v);
              setPinErr(false);
              if (v.length === PIN.length && v === PIN) tryPin(v);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') tryPin();
              if (e.key === 'Escape') set((p) => ({ ...p, session: 'lock' }));
            }}
          />
          {pinErr && <p className="pc-pin-err">That PIN is incorrect. Try again.</p>}
          <p className="pc-pin-hint">Practice PIN: 1234</p>
          <button type="button" className="linkish" onClick={() => say('Ask IT to reset your PIN. Never share it with anyone.')}>
            I forgot my PIN
          </button>
        </div>
      )}
    </div>
  );

  const mfaCard = pc.mfa && pc.session === 'desktop' && (pc.mfa.state === 'waiting' || (pc.mfa.state === 'denied' && !pc.mfa.reported)) && (
    <div className="pc-phone" role="dialog" aria-label="Authenticator on your phone">
      <div className="pc-phone-top">📱 Your phone · Authenticator</div>
      {pc.mfa.state === 'waiting' ? (
        <>
          <b>Are you trying to sign in?</b>
          {!!pro?.mfaLeft && <p className="pc-phone-small">{pro.mfaLeft} more request{pro.mfaLeft > 1 ? 's' : ''} waiting</p>}
          <p>sam.silva@factory.example</p>
          <p className="pc-phone-small">Location: Lagos, Nigeria · just now</p>
          <div className="pc-phone-btns">
            <button type="button" onClick={() => (set((p) => (p.pro?.mfaLeft ? { ...p, pro: { ...p.pro, mfaLeft: p.pro.mfaLeft - 1 } } : { ...p, mfa: { state: 'denied', reported: false } })), cmd('mfa', 'deny'))}>
              No, it’s not me
            </button>
            <button type="button" className="primary" onClick={() => (set((p) => ({ ...p, mfa: { state: 'approved', reported: false } })), cmd('mfa', 'approve'), pro && say('You let someone in Lagos sign in to your account.'))}>
              Yes
            </button>
          </div>
        </>
      ) : (
        <>
          <b>Sign-in denied.</b>
          <p>Someone may know your password. Report it so IT can check your account.</p>
          <div className="pc-phone-btns">
            <button type="button" className="primary" onClick={() => (set((p) => ({ ...p, mfa: { state: 'denied', reported: true } })), cmd('mfa', 'report'), say('Reported. IT will reset your password and check your account.'))}>
              Report
            </button>
          </div>
        </>
      )}
    </div>
  );

  const desk = (
    <div className={`pc-desk ${s.nightLight ? 'night' : ''}`} ref={deskRef} style={{ width: DESK_W, height: DESK_H, transform: pro && pro.zoom > 100 ? `translate(${-(pro.zoom / 100 - 1) * mag.x}px, ${-(pro.zoom / 100 - 1) * mag.y}px) scale(${scale * (pro.zoom / 100)})` : `scale(${scale})`, filter: `brightness(${0.55 + s.brightness / 220})` }} onContextMenu={(e) => e.preventDefault()}>
      {pc.session === 'off' ? (
        <div className="pc-off">
          <p>The computer is off.</p>
          <button type="button" className="pc-powerbtn" aria-label="Press the power button" onClick={() => (set((p) => ({ ...p, session: 'lock', boots: p.boots + 1 })), cmd('powerOn'))}>
            ⏻
          </button>
          <p className="pc-off-hint">Press the power button once. Don’t hold it down.</p>
        </div>
      ) : restarting ? (
        <div className="pc-off">
          <div className="pc-spinner" aria-hidden />
          <p>Restarting</p>
        </div>
      ) : pc.session !== 'desktop' ? (
        lockScreen
      ) : (
        <>
          <div
            className="pc-wall"
            onClick={() => (closeMenus(), setDeskSel(null), setTaskView(false))}
            onDragOver={(e) => e.dataTransfer.types.includes('text/x-pc-files') && e.preventDefault()}
            onDrop={(e) => deskDrop(e, 'Desktop')}
            onContextMenu={(e) =>
              api.menu(e, [
                { label: 'View', sub: [{ label: 'Large icons' }, { label: 'Medium icons', checked: true }] },
                { label: 'Sort by', sub: [{ label: 'Name', checked: true }, { label: 'Date modified' }] },
                { label: 'Refresh', onClick: () => cmd('refreshDesktop') },
                { sep: true, label: '' },
                {
                  label: 'New',
                  sub: [
                    {
                      label: 'Folder',
                      onClick: () => {
                        const n = uniqueName(pcRef.current.fs, 'Desktop', 'New folder');
                        set((p) => ({ ...p, fs: { ...p.fs, [`Desktop/${n}`]: { kind: 'folder', modified: NOW } } }), true);
                        cmd('newFolder', `Desktop/${n}`);
                        setDeskRename({ path: `Desktop/${n}`, text: n });
                      },
                    },
                  ],
                },
                { sep: true, label: '' },
                { label: 'Display settings', onClick: () => open('settings', { settings: { page: 'system/display' } }) },
                { label: 'Personalise', onClick: () => open('settings', { settings: { page: 'personal' } }) },
              ])
            }
          >
            <div className="pc-icons">
              {deskItems().map((it) => (
                <div
                  key={it.path}
                  className={`pc-dicon ${deskSel === it.path ? 'sel' : ''}`}
                  draggable={it.path !== '#recycle' && !deskRename}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/x-pc-files', JSON.stringify([it.path]));
                    setDeskSel(it.path);
                  }}
                  onDragOver={(e) => (it.path === '#recycle' || it.e?.kind === 'folder') && e.dataTransfer.types.includes('text/x-pc-files') && e.preventDefault()}
                  onDrop={(e) => (it.path === '#recycle' || it.e?.kind === 'folder') && deskDrop(e, it.path)}
                  onClick={(e) => (e.stopPropagation(), closeMenus(), setDeskSel(it.path), cmd('deskSelect', it.name))}
                  onDoubleClick={() => (deskOpen(it.path), cmd('deskOpen', it.name))}
                  onContextMenu={(e) => {
                    setDeskSel(it.path);
                    api.menu(
                      e,
                      it.path === '#recycle'
                        ? [
                            { label: 'Open', onClick: () => deskOpen(it.path) },
                            { label: 'Empty Recycle Bin', disabled: !pc.recycle.length, onClick: () => (set((p) => ({ ...p, recycle: [] }), true), cmd('emptyBin', String(pc.recycle.length))) },
                          ]
                        : [
                            { label: 'Open', onClick: () => deskOpen(it.path) },
                            { sep: true, label: '' },
                            { label: 'Cut', onClick: () => (set((p) => ({ ...p, clip: { kind: 'files', op: 'cut', paths: [it.path] } })), cmd('cut', it.name)) },
                            { label: 'Copy', onClick: () => (set((p) => ({ ...p, clip: { kind: 'files', op: 'copy', paths: [it.path] } })), cmd('copy', it.name)) },
                            { label: 'Rename', onClick: () => startDeskRename(it.path) },
                            { label: 'Delete', onClick: () => deskDelete(it.path) },
                          ],
                    );
                    cmd('rightClick', it.name);
                  }}
                >
                  <span className="pc-dicon-img" aria-hidden>
                    {it.path === '#recycle' ? (pc.recycle.length ? '🗑' : '🗑') : iconFor(it.name, it.e!)}
                  </span>
                  {deskRename?.path === it.path ? (
                    <input
                      autoFocus
                      aria-label="New name"
                      value={deskRename.text}
                      onChange={(e) => setDeskRename({ path: it.path, text: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitDeskRename();
                        if (e.key === 'Escape') setDeskRename(null);
                        e.stopPropagation();
                      }}
                      onBlur={commitDeskRename}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="pc-dicon-name">{it.e && it.e.kind === 'file' && !pc.exView.ext ? it.name.replace(/\.[^.]+$/, '') : it.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
          {topBar && (
            <div className="pc-snapfly pro top" aria-label="Snap layouts">
              <SnapLayouts onPick={() => undefined} />
            </div>
          )}
          {assist && assist.used.every((id) => pc.wins.some((w) => w.id === id && w.snap && w.state !== 'min')) && <SnapAssist pc={pc} zone={assist.zones[0]} used={assist.used} onPick={(id) => snapTo(id, assist.zones[0], 'assist')} onClose={() => setAssist(null)} />}
          {snapHint && <div className={`pc-snaphint ${snapHint}`} />}
          {pc.wins.map(frame)}

          {/* taskbar */}
          <div className="pc-taskbar" onContextMenu={(e) => e.preventDefault()}>
            <div className="pc-tb-mid">
              <button type="button" className={`pc-tb-btn pc-start-btn ${start ? 'on' : ''}`} aria-label="Start" title="Start" onClick={(e) => (e.stopPropagation(), setQuick(false), setNotifOpen(false), setStart(!start), setQuery(''), cmd('start'))} onContextMenu={(e) => pro && api.menu(e, winX())}>
                <span className="pc-winlogo" aria-hidden>
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              </button>
              <button
                type="button"
                className="pc-tb-search"
                aria-label="Search"
                onClick={(e) => {
                  e.stopPropagation();
                  closeMenus();
                  setStart(true);
                  setTimeout(() => searchRef.current?.focus(), 20);
                }}
              >
                🔍 Search
              </button>
              <button type="button" className="pc-tb-btn" aria-label="Task view" title="Task view (Windows + Tab)" onClick={() => (closeMenus(), setTaskView(!taskView), cmd('taskView'))}>
                ⧉
              </button>
              {taskApps.map((a) => {
                const ws = pc.wins.filter((w) => w.app === a && onDesk(pc, w));
                const inGroup = !!pro && ws.some((w) => pro.group.includes(w.id)) && pro.group.filter((id) => pc.wins.some((w) => w.id === id && onDesk(pc, w))).length > 1;
                const active = ws.some((w) => w.id === top?.id);
                const btn = (
                  <button
                    key={a}
                    type="button"
                    className={`pc-tb-btn ${ws.length ? 'running' : ''} ${active ? 'active' : ''}`}
                    aria-label={APP_INFO[a].name}
                    title={APP_INFO[a].name}
                    onClick={() => taskClick(a)}
                    onContextMenu={(e) =>
                      api.menu(e, [
                        { label: APP_INFO[a].name, onClick: () => open(a) },
                        pc.taskbar.includes(a) ? { label: 'Unpin from taskbar', onClick: () => (set((p) => ({ ...p, taskbar: p.taskbar.filter((x) => x !== a) })), cmd('unpinTaskbar', a)) } : { label: 'Pin to taskbar', onClick: () => (set((p) => ({ ...p, taskbar: [...p.taskbar, a] })), cmd('pinTaskbar', a)) },
                        ...(ws.length ? [{ label: ws.length > 1 ? 'Close all windows' : 'Close window', onClick: () => ws.forEach((w) => closeWin(w.id)) }] : []),
                      ])
                    }
                  >
                    {appIcon(a)}
                  </button>
                );
                if (!inGroup) return btn;
                return (
                  <div key={a} className="tb-wrap" onMouseEnter={() => setGroupTip(a)} onMouseLeave={() => setGroupTip(null)} onFocus={() => setGroupTip(a)}>
                    {btn}
                    {groupTip === a && (
                      <div className="tb-group">
                        <button type="button" onClick={restoreGroup}>
                          <b>Group</b>
                          <span>{pro!.group.map((id) => pc.wins.find((w) => w.id === id)).filter((w): w is Win => !!w).map((w) => APP_INFO[w.app].name.replace('Microsoft ', '')).join(', ')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="pc-tb-right">
              {pc.usb === 'in' && (
                <button type="button" className="pc-tb-small" title="Safely Remove Hardware and Eject Media" aria-label="Safely remove hardware" onClick={(e) => api.menu(e, [{ label: `Eject ${'USB Drive (E:)'}`, onClick: () => (set((p) => ({ ...p, usb: 'ejected' })), cmd('eject', 'tray'), say('Safe to remove hardware: USB Drive (E:) can now be safely removed from the computer.')) }])}>
                  ⏏
                </button>
              )}
              <button type="button" className={`pc-tb-tray ${quick ? 'on' : ''}`} aria-label="Quick Settings: network, volume, battery" title="Quick Settings (Windows + A)" onClick={(e) => (e.stopPropagation(), setStart(false), setNotifOpen(false), setQuick(!quick), cmd('quickSettings'))}>
                <span>{offline ? '✈' : '📶'}</span>
                <span>{s.volume === 0 ? '🔇' : '🔊'}</span>
                <span>🔋</span>
              </button>
              <button type="button" className="pc-tb-clock" aria-label="Notifications and calendar" title="Notifications (Windows + N)" onClick={(e) => (e.stopPropagation(), setStart(false), setQuick(false), setNotifOpen(!notifOpen), cmd('notifications'))}>
                {clock}
                {pro && (pro.dnd || pro.focus) && <span className="tb-dnd" title="Do not disturb is on">🔕</span>}
                {pc.notifs.length > 0 && <em className="pc-badge">{pc.notifs.length}</em>}
              </button>
              <button type="button" className="pc-tb-showdesk" aria-label="Show desktop" title="Show desktop" onClick={() => handle('Win+D', false)} />
            </div>
          </div>

          {start && (
            <div className="pc-start" onClick={(e) => e.stopPropagation()}>
              <input
                ref={searchRef}
                className="pc-start-search"
                placeholder="Search for apps, settings and documents"
                aria-label="Search for apps, settings and documents"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  const r = pro ? sum(e.target.value) : null;
                  if (r !== null) cmd('searchCalc', String(r));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && calc === null) openBest();
                  if (e.key === 'Escape') closeMenus();
                }}
              />
              {q ? (
                <div className="pc-results">
                  {calc !== null ? (
                    <div className="pc-best pc-calc">
                      <div className="pc-small">Calculator</div>
                      <p>{query} =</p>
                      <b>{calc.toLocaleString('en-GB')}</b>
                    </div>
                  ) : best ? (
                    <>
                      <div className="pc-best">
                        <div className="pc-small">Best match</div>
                        <button type="button" onClick={() => openBest()} onContextMenu={(e) => (best.k === 'app' ? pinMenu(e, best.a) : best.k === 'file' && pro ? fileMenu(e, best.p) : undefined)}>
                          {best.k === 'app' ? appIcon(best.a, 32) : best.k === 'file' ? <span className="pc-big">{iconFor(baseName(best.p), pc.fs[best.p])}</span> : <span className="pc-big">⚙</span>}
                          <span>
                            <b>{best.k === 'app' ? APP_INFO[best.a].name : best.k === 'file' ? baseName(best.p) : best.label}</b>
                            <em>{best.k === 'app' ? 'App' : best.k === 'file' ? folderLabel(parentOf(best.p)) : 'System settings'}</em>
                          </span>
                        </button>
                      </div>
                      {[...appHits.slice(1).map((a) => ({ k: 'app' as const, a })), ...settingHits.slice(best.k === 'set' ? 1 : 0).map((x) => ({ k: 'set' as const, page: x.page, label: x.label })), ...fileHits.filter((p) => best.k !== 'file' || p !== best.p).map((p) => ({ k: 'file' as const, p }))].slice(0, 6).map((r, i) => (
                        <button key={i} type="button" className="pc-result" onClick={() => openBest(r)} onContextMenu={(e) => (r.k === 'app' ? pinMenu(e, r.a) : r.k === 'file' && pro ? fileMenu(e, r.p) : undefined)}>
                          {r.k === 'app' ? APP_INFO[r.a].name : r.k === 'file' ? baseName(r.p) : r.label}
                        </button>
                      ))}
                    </>
                  ) : (
                    <p className="pc-small">No results for “{query}”.</p>
                  )}
                </div>
              ) : startAll ? (
                <div className="pc-all">
                  <div className="pc-start-h">
                    <b>All</b>
                    <button type="button" onClick={() => setStartAll(false)}>
                      ‹ Back
                    </button>
                  </div>
                  {appsOf(pc).map((a) => (
                    <button key={a} type="button" className="pc-allrow" onClick={() => open(a)} onContextMenu={(e) => pinMenu(e, a)}>
                      {appIcon(a)} {APP_INFO[a].name}
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <div className="pc-start-h">
                    <b>Pinned</b>
                    <button type="button" onClick={() => (setStartAll(true), cmd('allApps'))}>
                      All ›
                    </button>
                  </div>
                  <div className="pc-pins">
                    {pc.startPins.map((a) => (
                      <button key={a} type="button" onClick={() => open(a)} onContextMenu={(e) => pinMenu(e, a)}>
                        {appIcon(a, 32)}
                        <span>{APP_INFO[a].name.replace('Microsoft ', '')}</span>
                      </button>
                    ))}
                  </div>
                  <div className="pc-start-h">
                    <b>Recommended</b>
                  </div>
                  <div className="pc-recs">
                    {pc.recent.slice(0, 4).map((p) => (
                      <button key={p} type="button" onClick={() => openPath(p)}>
                        <span aria-hidden>{pc.fs[p] ? iconFor(baseName(p), pc.fs[p]) : '📄'}</span> {baseName(p)}
                      </button>
                    ))}
                    {!pc.recent.length && <p className="pc-small">Files you open appear here.</p>}
                  </div>
                </>
              )}
              <div className="pc-start-foot">
                <div className="pc-userwrap">
                  <button type="button" className="pc-user" onClick={() => setUserMenu(userMenu === 'user' ? null : 'user')}>
                    <span className="pc-avatar small">SS</span> Sam Silva
                  </button>
                  {userMenu === 'user' && (
                    <div className="pc-pmenu" role="menu">
                      <button type="button" role="menuitem" onClick={() => power('lock')}>
                        🔒 Lock
                      </button>
                      <button type="button" role="menuitem" onClick={() => power('signout')}>
                        ↩ Sign out
                      </button>
                    </div>
                  )}
                </div>
                <div className="pc-userwrap">
                  <button type="button" className="pc-power" aria-label="Power" title="Power" onClick={() => setUserMenu(userMenu === 'power' ? null : 'power')}>
                    ⏻
                  </button>
                  {userMenu === 'power' && (
                    <div className="pc-pmenu right" role="menu">
                      <button type="button" role="menuitem" onClick={() => power('sleep')}>
                        ☾ Sleep
                      </button>
                      <button type="button" role="menuitem" onClick={() => power('shutdown')}>
                        ⏻ Shut down
                      </button>
                      <button type="button" role="menuitem" onClick={() => power('restart')}>
                        ⟳ Restart
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {quick && (
            <div className="pc-quick" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Quick Settings">
              <div className="pc-qtiles">
                {(
                  [
                    ['wifi', 'Wi-Fi', s.wifi, s.wifi ? 'Factory-Staff' : 'Off'],
                    ['bluetooth', 'Bluetooth', s.bluetooth, s.bluetooth ? 'On' : 'Off'],
                    ['airplane', 'Airplane mode', s.airplane, ''],
                    ['batterySaver', 'Battery saver', s.batterySaver, ''],
                    ['nightLight', 'Night light', s.nightLight, ''],
                  ] as [keyof PcState['settings'], string, boolean, string][]
                ).map(([k, l, on, note]) => (
                  <button key={k} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => (set((p) => ({ ...p, settings: { ...p.settings, [k]: !on } })), cmd('quick', `${k}=${!on}`))}>
                    <b>{l}</b>
                    {note && <em>{note}</em>}
                  </button>
                ))}
                <button type="button" onClick={() => open('settings', { settings: { page: 'accessibility' } })}>
                  <b>Accessibility</b>
                </button>
              </div>
              <label className="pc-qslider">
                ☀
                <input type="range" min={0} max={100} value={s.brightness} aria-label="Brightness" onChange={(e) => set((p) => ({ ...p, settings: { ...p.settings, brightness: Number(e.target.value) } }))} onPointerUp={() => cmd('quick', `brightness=${pcRef.current.settings.brightness}`)} />
              </label>
              <label className="pc-qslider">
                🔊
                <input type="range" min={0} max={100} value={s.volume} aria-label="Volume" onChange={(e) => set((p) => ({ ...p, settings: { ...p.settings, volume: Number(e.target.value) } }))} onPointerUp={() => cmd('quick', `volume=${pcRef.current.settings.volume}`)} />
                <span>{s.volume}</span>
              </label>
              <div className="pc-qfoot">
                <span>🔋 82%</span>
                <button type="button" aria-label="All settings" title="All settings" onClick={() => open('settings')}>
                  ⚙
                </button>
              </div>
            </div>
          )}

          {notifOpen && (
            <div className="pc-notifs" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Notifications">
              {pro && (
                <label className="pc-dndrow">
                  <input type="checkbox" checked={pro.dnd} onChange={(e) => (set((p) => ({ ...p, pro: { ...p.pro!, dnd: e.target.checked } })), cmd('dnd', e.target.checked ? 'on' : 'off'))} />
                  Do not disturb
                </label>
              )}
              <div className="pc-start-h">
                <b>Notifications</b>
                <button type="button" onClick={() => set((p) => ({ ...p, notifs: [] }))}>
                  Clear all
                </button>
              </div>
              {pc.notifs.length ? (
                pc.notifs.map((n) => (
                  <div key={n.id} className="pc-notif">
                    <em>{n.app}</em>
                    <p>{n.text}</p>
                  </div>
                ))
              ) : (
                <p className="pc-small">No new notifications</p>
              )}
              <div className="pc-cal">Tuesday, 1 December</div>
            </div>
          )}

          {clipFly && pro && <ClipFlyPro pc={pc} api={api} onPaste={pasteClip} />}
          {pop === 'run' && <RunBox onRun={run} onClose={() => setPop(null)} />}
          {pop === 'project' && pro && (
            <ProjectPanel
              pro={pro}
              onPick={(k) => {
                // Duplicating the screen turns on Do not disturb, so pop-ups stay hidden.
                set((p) => ({ ...p, pro: { ...p.pro!, project: k, dnd: k === 'duplicate' ? true : p.pro!.project === 'duplicate' ? false : p.pro!.dnd } }));
                cmd('project', k);
                setPop(null);
                if (k === 'duplicate') say('The second screen now shows the same as this one. Do not disturb turned on, so pop-ups stay hidden.');
                if (k === 'extend') say('The desktop now continues on the second screen.');
              }}
            />
          )}
          {pop === 'voice' && (
            <VoiceBar
              onClose={() => setPop(null)}
              onType={() => {
                const el = document.activeElement as HTMLElement | null;
                if (!el?.closest('.pcx input, .pcx textarea')) return say('Click in a text box first, then press Windows + H.');
                document.execCommand('insertText', false, 'Line 3 is running again. ');
                cmd('voice');
              }}
            />
          )}
          {pro?.captions && <Captions onClose={() => (set((p) => ({ ...p, pro: { ...p.pro!, captions: false } })), cmd('captions', 'off'))} />}
          {pro && pro.zoom > 100 && <MagnifierBar zoom={pro.zoom} onZoom={magnify} />}

          {clipFly && !pro && (
            <div className="pc-clipfly" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Clipboard history">
              <b>Clipboard history</b>
              {pc.clipHistory.length ? (
                pc.clipHistory.slice(0, 5).map((c, i) => (
                  <button key={i} type="button" onClick={() => (set((p) => ({ ...p, clip: c })), cmd('clipPick', String(i)), setClipFly(false))}>
                    {c.kind === 'image' ? <Shot shows={c.shows} /> : c.kind === 'text' ? c.text : `${c.op === 'cut' ? 'Cut' : 'Copied'}: ${c.paths.map(baseName).join(', ')}`}
                  </button>
                ))
              ) : (
                <p className="pc-small">You can paste multiple items from your clipboard history. Copy something to get started.</p>
              )}
            </div>
          )}

          {emoji && (
            <div className="pc-emoji" onMouseDown={(e) => e.preventDefault()} role="dialog" aria-label="Emoji">
              {EMOJI.map((x) => (
                <button key={x} type="button" onClick={() => (document.execCommand('insertText', false, x), cmd('emoji', x))}>
                  {x}
                </button>
              ))}
            </div>
          )}

          {menu && (
            <div className="pc-menu-back" onClick={() => setMenu(null)} onContextMenu={(e) => (e.preventDefault(), setMenu(null))}>
              <div className="pc-menu" style={{ left: menu.x, top: menu.y }} role="menu" onClick={(e) => e.stopPropagation()}>
                {menu.items.map((m, i) =>
                  m.sep ? (
                    <hr key={i} />
                  ) : (
                    <div key={i} className="pc-menu-item" onMouseEnter={() => setSubOpen(m.sub ? i : null)}>
                      <button
                        type="button"
                        role="menuitem"
                        disabled={m.disabled}
                        onClick={() => {
                          if (m.sub) return setSubOpen(i);
                          setMenu(null);
                          m.onClick?.();
                        }}
                      >
                        <span className="pc-mcheck">{m.checked ? '✓' : ''}</span>
                        {m.label}
                        {m.sub && <span className="pc-sub-arrow">›</span>}
                      </button>
                      {m.sub && subOpen === i && (
                        <div className="pc-menu pc-submenu" role="menu">
                          {m.sub.map((sm, j) => (
                            <button
                              key={j}
                              type="button"
                              role="menuitem"
                              disabled={sm.disabled}
                              onClick={() => {
                                setMenu(null);
                                sm.onClick?.();
                              }}
                            >
                              <span className="pc-mcheck">{sm.checked ? '✓' : ''}</span>
                              {sm.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>
          )}

          {altTab && (
            <div className="pc-alttab" role="listbox" aria-label="Switch windows">
              {altTab.order.map((id, i) => {
                const w = pc.wins.find((x) => x.id === id);
                if (!w) return null;
                return (
                  <button key={id} type="button" role="option" aria-selected={i === altTab.idx} className={i === altTab.idx ? 'on' : ''} onClick={() => commitAltTab({ ...altTab, idx: i })}>
                    {appIcon(w.app, 36)}
                    <span>{winTitle(w)}</span>
                  </button>
                );
              })}
              <p>Keep holding Alt and press Tab to move. Let go of Alt to switch.</p>
            </div>
          )}

          {taskView && pro && <TaskViewPro pc={pc} api={api} onClose={() => setTaskView(false)} />}
          {taskView && !pro && (
            <div className="pc-taskview" onClick={() => setTaskView(false)}>
              <div className="pc-tv-wins">
                {pc.wins.length ? (
                  pc.wins.map((w) => (
                    <button key={w.id} type="button" onClick={(e) => (e.stopPropagation(), focus(w.id), setTaskView(false), cmd('switch', `taskview|${w.app}`))}>
                      {appIcon(w.app, 40)}
                      <span>{winTitle(w)}</span>
                    </button>
                  ))
                ) : (
                  <p>No open windows</p>
                )}
              </div>
              <div className="pc-tv-desks">
                {Array.from({ length: pc.desktops }, (_, i) => (
                  <span key={i}>Desktop {i + 1}</span>
                ))}
                <button type="button" onClick={(e) => (e.stopPropagation(), set((p) => ({ ...p, desktops: p.desktops + 1 })), cmd('newDesktop'))}>
                  ＋ New desktop
                </button>
              </div>
            </div>
          )}

          {mfaCard}

          {smart && (
            <div className="pc-dlg-back">
              <div className="pc-dlg pc-smart" role="alertdialog" aria-label="Windows protected your PC">
                <h3>Windows protected your PC</h3>
                <p>Microsoft Defender SmartScreen prevented an unrecognised app from starting. Running this app might put your PC at risk.</p>
                {smart.more && <p className="pc-small">App: {baseName(smart.path)} · Publisher: Unknown publisher</p>}
                <div className="pc-dlg-btns">
                  {!smart.more ? (
                    <button type="button" className="linkish" onClick={() => setSmart({ ...smart, more: true })}>
                      More info
                    </button>
                  ) : (
                    <button type="button" onClick={() => (cmd('runExe', baseName(smart.path)), setSmart(null), say('Practice: nothing was installed. On a work PC, never run unknown programs: ask IT.'))}>
                      Run anyway
                    </button>
                  )}
                  <button type="button" className="primary" onClick={() => (cmd('dontRun', baseName(smart.path)), setSmart(null))}>
                    Don’t run
                  </button>
                </div>
              </div>
            </div>
          )}

          {snip && (
            <div
              className={`pc-snip mode-${snip.mode}`}
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('.pc-snipbar')) return;
                if (snip.mode === 'rect') setSnip({ ...snip, a: toDesk(e), b: toDesk(e) });
              }}
              onPointerMove={(e) => snip.a && setSnip({ ...snip, b: toDesk(e) })}
              onPointerUp={(e) => {
                if ((e.target as HTMLElement).closest('.pc-snipbar')) return;
                if (snip.mode === 'rect' && snip.a) {
                  const b = toDesk(e);
                  const r = { x: Math.min(snip.a.x, b.x), y: Math.min(snip.a.y, b.y), w: Math.abs(b.x - snip.a.x), h: Math.abs(b.y - snip.a.y) };
                  if (r.w < 8 || r.h < 8) return setSnip({ mode: 'rect' });
                  const hit = pc.wins.filter((w) => {
                    if (w.state === 'min' || !onDesk(pc, w)) return false;
                    const o = rectOf(w);
                    return o.x < r.x + r.w && o.x + o.w > r.x && o.y < r.y + r.h && o.y + o.h > r.y;
                  });
                  takeSnip(hit, 'rect');
                } else if (snip.mode === 'window') {
                  const pt = toDesk(e);
                  const hit = visibleWins().find((w) => {
                    const o = rectOf(w);
                    return pt.x >= o.x && pt.x <= o.x + o.w && pt.y >= o.y && pt.y <= o.y + o.h;
                  });
                  takeSnip(hit ? [hit] : [], 'window');
                }
              }}
            >
              <div className="pc-snipbar" role="toolbar" aria-label="Snipping Tool">
                {(
                  [
                    ['rect', '▭ Rectangle'],
                    ['window', '▢ Window'],
                    ['full', '⛶ Full screen'],
                  ] as const
                ).map(([m, l]) => (
                  <button key={m} type="button" className={snip.mode === m ? 'on' : ''} onClick={() => (m === 'full' ? takeSnip(visibleWins(), 'full') : setSnip({ mode: m }))}>
                    {l}
                  </button>
                ))}
                <button type="button" aria-label="Close" onClick={() => setSnip(null)}>
                  ×
                </button>
              </div>
              <p className="pc-snip-hint">{snip.mode === 'rect' ? 'Drag to select the part of the screen you want.' : 'Click the window you want.'}</p>
              {snip.a && snip.b && <div className="pc-snip-rect" style={{ left: Math.min(snip.a.x, snip.b.x), top: Math.min(snip.a.y, snip.b.y), width: Math.abs(snip.b.x - snip.a.x), height: Math.abs(snip.b.y - snip.a.y) }} />}
            </div>
          )}

          <div className="pc-toasts" aria-live="polite">
            {toasts.map((t) => (
              <div key={t.id} className="pc-toast">
                {msgIn(lang, t.text)}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  const keyBtn = (k: string, label = k, cls = '') => {
    const on = (k === 'Win' && latch.win) || (k === 'Ctrl' && latch.ctrl) || (k === 'Alt' && latch.alt) || (k === 'Shift' && latch.shift);
    return (
      <button key={k + label} type="button" className={`vk ${cls} ${on ? 'on' : ''}`} aria-pressed={['Win', 'Ctrl', 'Alt', 'Shift'].includes(k) ? on : undefined} aria-label={k === 'Win' ? 'Windows key' : label} onMouseDown={(e) => e.preventDefault()} onClick={() => vkey(k)}>
        {label}
      </button>
    );
  };
  const latched = (['win', 'ctrl', 'alt', 'shift'] as const).filter((k) => latch[k]).map((k) => (k === 'win' ? 'Windows' : k[0].toUpperCase() + k.slice(1)));
  const keyboard = (
    <div className="pc-kbd" aria-label="On-screen keyboard">
      <div className="pc-kbd-note">
        {latched.length
          ? t('Holding {keys}: now press the next key.', { keys: latched.join(' + ') })
          : t('Use these keys for shortcuts the browser can’t catch, such as Windows + L: click ⊞, then L. Don’t use the real Windows key: it acts on your real computer.')}
      </div>
      <div className="vk-row">
        {keyBtn('Esc')}
        {keyBtn('F2')}
        {pc.pro && keyBtn('F4')}
        {keyBtn('F5')}
        {pc.pro && keyBtn('F9')}
        {['1', '2', '3', '4', '0'].map((k) => keyBtn(k))}
        {keyBtn('Minus', '−')}
        {keyBtn('Plus', '+')}
        {keyBtn('PrtScn', 'PrtScn')}
        {keyBtn('Delete', 'Delete', 'wide')}
        {keyBtn('Backspace', '⌫ Backspace', 'wide')}
      </div>
      <div className="vk-row">
        {keyBtn('Tab', 'Tab', 'wide')}
        {'QWERTYUIOP'.split('').map((k) => keyBtn(k))}
      </div>
      <div className="vk-row">
        {'ASDFGHJKL'.split('').map((k) => keyBtn(k))}
        {keyBtn('Enter', 'Enter ↵', 'wide')}
      </div>
      <div className="vk-row">
        {keyBtn('Shift', '⇧ Shift', 'wide mod')}
        {'ZXCVBNM'.split('').map((k) => keyBtn(k))}
        {keyBtn('.', '.')}
        {keyBtn('Up', '↑')}
      </div>
      <div className="vk-row">
        {keyBtn('Ctrl', 'Ctrl', 'wide mod')}
        {keyBtn('Win', '⊞', 'mod')}
        {keyBtn('Alt', 'Alt', 'wide mod')}
        {keyBtn('Space', 'Space', 'space')}
        {keyBtn('Left', '←')}
        {keyBtn('Down', '↓')}
        {keyBtn('Right', '→')}
      </div>
    </div>
  );

  const bar = (
    <div className="pc-cmdbar">
      <span className="pc-cmd-title">{title}</span>
      <button type="button" className={kbd ? 'on' : ''} aria-pressed={kbd} onClick={() => setKbd(!kbd)}>
        {t('⌨ On-screen keyboard')}
      </button>
    </div>
  );

  return (
    <>
      {ribbonHost ? createPortal(bar, ribbonHost) : null}
      <div className="pcx" ref={rootRef} tabIndex={-1} onKeyDown={onKeyDown}>
        {ribbonHost ? null : bar}
        <div className="pc-stage" ref={boxRef}>
          <div
            className="pc-frame"
            style={{ width: DESK_W * scale, height: DESK_H * scale }}
            onPointerMove={(e) => {
              // Magnifier follows the mouse.
              if (!pc.pro || pc.pro.zoom <= 100) return;
              const r = e.currentTarget.getBoundingClientRect();
              setMag({ x: e.clientX - r.left, y: e.clientY - r.top });
            }}
          >
            {desk}
          </div>
        </div>
        {kbd && keyboard}
      </div>
    </>
  );
}

export { inOneDrive };
