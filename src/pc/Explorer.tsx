/**
 * File Explorer: tabs, back / forward / up, the address bar, search (with ext:.pdf), the command
 * bar (New, cut, copy, paste, rename, delete, Sort, View), the navigation pane, the file list
 * with details, right-click menus, drag and drop, zip files, the USB drive, OneDrive status and
 * the Recycle Bin.
 */
import { Fragment, useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { Api, MenuItem } from './ctx';
import { bulkRename, groupOf, groupSort, ProDialogs, SidePane, winPath, type ProDialog } from './ExplorerPro';
import { setPro } from './ProDesk';
import { searchHits } from './search';
import {
  BAD_CHARS,
  DOCS,
  USB,
  addClip,
  baseName,
  childrenOf,
  copyTree,
  driveOf,
  extOf,
  fmtDate,
  fmtSize,
  folderLabel,
  inOneDrive,
  moveTree,
  NOW,
  parentOf,
  removeTree,
  stem,
  subtree,
  typeName,
  uniqueName,
  type Entry,
  type ExTab,
  type PcState,
  type Win,
} from './model';

interface Item {
  path: string;
  name: string;
  e: Entry;
  /** Recycle Bin: index into pc.recycle */
  bin?: number;
  /** Inside a zip: read-only */
  inZip?: boolean;
}

const NAV: { path: string; label: string; icon: string }[] = [
  { path: '', label: 'Home', icon: '🏠' },
  { path: 'OneDrive', label: 'OneDrive', icon: '☁' },
  { path: 'Desktop', label: 'Desktop', icon: '🖥' },
  { path: 'Downloads', label: 'Downloads', icon: '⬇' },
  { path: DOCS, label: 'Documents', icon: '📄' },
  { path: 'Pictures', label: 'Pictures', icon: '🖼' },
  { path: '#pc', label: 'This PC', icon: '💻' },
];

/** Archives open read-only, like folders. */
const ARCHIVE = ['.zip', '.7z', '.tar'];
const IN_ZIP = /\.(zip|7z|tar)\//;

export function iconFor(name: string, e: Entry): string {
  if (e.kind === 'folder') return '📁';
  const x = extOf(name);
  return x === '.pdf' ? '📕' : x === '.docx' ? '📘' : x === '.xlsx' || x === '.csv' ? '📗' : x === '.pptx' ? '📙' : ARCHIVE.includes(x) ? '🗜' : x === '.mp4' ? '🎞' : x === '.jpg' || x === '.png' ? '🖼' : x === '.exe' ? '⚙' : '📄';
}

function CloudIcon({ c }: { c?: Entry['cloud'] }) {
  if (!c) return null;
  const t = c === 'online' ? 'Available when online' : c === 'local' ? 'Available on this device' : 'Always available on this device';
  return (
    <span className={`ex-cloud ex-cloud-${c}`} title={t} aria-label={t}>
      {c === 'online' ? '☁' : '✓'}
    </span>
  );
}

export const shownName = (name: string, e: Entry, ext: boolean) => (ext || e.kind === 'folder' ? name : stem(name));

export function crumbs(path: string): { label: string; path: string }[] {
  if (path === '' || path.startsWith('#')) return [{ label: folderLabel(path), path }];
  const parts = path.split('/');
  const out: { label: string; path: string }[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts.slice(0, i + 1).join('/');
    if (p === 'OneDrive' && parts[1] === 'Documents') {
      out.push({ label: 'OneDrive', path: 'OneDrive' });
      continue;
    }
    out.push({ label: folderLabel(p) === 'OneDrive - Personal' ? 'OneDrive' : baseName(p), path: p });
  }
  return out;
}

/** Whether a search text matches a file: part of its name, or ext:.pdf */
export function matches(name: string, q: string): boolean {
  const t = q.trim().toLowerCase();
  if (!t) return true;
  const m = /^ext:\s*\.?(\w+)$/.exec(t);
  if (m) return extOf(name) === `.${m[1]}`;
  return name.toLowerCase().includes(t);
}

export default function Explorer({ win, api }: { win: Win; api: Api }) {
  const { pc } = api;
  const ex = win.ex ?? { tabs: [{ path: '', back: [], fwd: [] }], tab: 0, sel: [], search: '' };
  const tab = ex.tabs[Math.min(ex.tab, ex.tabs.length - 1)];
  const path = tab.path;
  const [renaming, setRenaming] = useState<{ path: string; text: string } | null>(null);
  const [drop, setDrop] = useState<null | 'new' | 'sort' | 'view'>(null);
  const [dialog, setDialog] = useState<null | { k: 'extract'; zip: string; dest: string } | { k: 'ext'; path: string; to: string } | { k: 'perm'; paths: string[] } | { k: 'empty' }>(null);
  const [dragging, setDragging] = useState<string[] | null>(null);
  const anchor = useRef<string | null>(null);

  const usbIn = pc.usb === 'in';
  const pro = pc.pro;
  const [proDlg, setProDlg] = useState<ProDialog | null>(null);
  const isZip = ARCHIVE.includes(extOf(path)) && !!pc.fs[path]?.zip;
  const special = path === '' || path.startsWith('#') || isZip;
  const { sort, desc, view, ext } = pc.exView;

  const setEx = (fn: (x: NonNullable<Win['ex']>) => NonNullable<Win['ex']>) =>
    api.set((p) => ({ ...p, wins: p.wins.map((w) => (w.id === win.id ? { ...w, ex: fn(w.ex ?? ex) } : w)) }));

  // Leave a folder that no longer exists (deleted, moved, an ejected drive).
  useEffect(() => {
    if (path === '' || path.startsWith('#')) return;
    if (!pc.fs[path] || (driveOf(path) === 'usb' && !usbIn)) go(path.startsWith(USB) ? '#pc' : '', false);
  }, [path, pc.fs, usbIn]); // eslint-disable-line react-hooks/exhaustive-deps

  function go(to: string, record = true) {
    setEx((x) => ({
      ...x,
      sel: [],
      search: '',
      tabs: x.tabs.map((t, i): ExTab => (i === x.tab ? { path: to, back: record ? [...t.back, t.path] : t.back, fwd: record ? [] : t.fwd } : t)),
    }));
    setRenaming(null);
    api.cmd('folder', to);
  }
  const back = () => {
    if (!tab.back.length) return;
    const to = tab.back[tab.back.length - 1];
    setEx((x) => ({ ...x, sel: [], search: '', tabs: x.tabs.map((t, i) => (i === x.tab ? { path: to, back: t.back.slice(0, -1), fwd: [t.path, ...t.fwd] } : t)) }));
    api.cmd('folder', to);
  };
  const fwd = () => {
    if (!tab.fwd.length) return;
    const to = tab.fwd[0];
    setEx((x) => ({ ...x, sel: [], search: '', tabs: x.tabs.map((t, i) => (i === x.tab ? { path: to, back: [...t.back, t.path], fwd: t.fwd.slice(1) } : t)) }));
    api.cmd('folder', to);
  };
  const up = () => {
    if (path === '' || path.startsWith('#')) return;
    const p = path === DOCS ? 'OneDrive' : parentOf(path);
    go(p === '' ? (path.startsWith(USB) ? '#pc' : '') : p);
  };
  const newTab = () => {
    setEx((x) => ({ ...x, tabs: [...x.tabs, { path: '', back: [], fwd: [] }], tab: x.tabs.length, sel: [], search: '' }));
    api.cmd('exTab', 'new');
  };
  const closeTab = (i: number) => {
    if (ex.tabs.length === 1) return api.close(win.id);
    setEx((x) => ({ ...x, tabs: x.tabs.filter((_, j) => j !== i), tab: Math.max(0, Math.min(x.tab > i ? x.tab - 1 : x.tab, x.tabs.length - 2)), sel: [] }));
  };

  /* ---------------------------------------------------------------- items */

  function items(): Item[] {
    const fs = pc.fs;
    const visible = (p: string) => driveOf(p) !== 'usb' || usbIn;
    if (pro && ex.search.trim() && path !== '#recycle') return searchHits(fs, path, ex.search, pro.hidden, usbIn).map((p) => ({ path: p, name: baseName(p), e: fs[p] }));
    if (ex.search.trim() && !path.startsWith('#')) {
      const pre = path === '' ? '' : path + '/';
      return Object.keys(fs)
        .filter((p) => (pre ? p.startsWith(pre) : true) && visible(p) && matches(baseName(p), ex.search))
        .map((p) => ({ path: p, name: baseName(p), e: fs[p] }));
    }
    if (path === '') {
      const pins = pc.quickAccess.filter((p) => fs[p]).map((p) => ({ path: p, name: folderLabel(p), e: fs[p] }));
      const rec = pc.recent.filter((p) => fs[p] && visible(p)).map((p) => ({ path: p, name: baseName(p), e: fs[p] }));
      return [...pins, ...rec];
    }
    if (path === '#pc') {
      const list: Item[] = ['Desktop', DOCS, 'Downloads', 'Pictures'].filter((p) => fs[p]).map((p) => ({ path: p, name: folderLabel(p), e: fs[p] }));
      if (usbIn && fs[USB]) list.push({ path: USB, name: USB, e: fs[USB] });
      return list;
    }
    if (path === '#recycle') return pc.recycle.map((d, i) => ({ path: d.path, name: baseName(d.path), e: d.items[''], bin: i }));
    if (isZip) return Object.entries(fs[path].zip ?? {}).map(([n, e]) => ({ path: `${path}/${n}`, name: n, e, inZip: true }));
    return childrenOf(fs, path).filter((p) => !fs[p].hidden || pro?.hidden).map((p) => ({ path: p, name: baseName(p), e: fs[p] }));
  }

  const groupBy = pro && path !== '' && !path.startsWith('#') ? pro.groupBy : null;
  const sorted = (() => {
    const list = items();
    if (path === '' && !ex.search) return list;
    const k = (i: Item) => (sort === 'modified' ? i.e.modified : sort === 'type' ? typeName(i.name, i.e) : sort === 'size' ? String(i.e.size ?? 0).padStart(10, '0') : i.name.toLowerCase());
    list.sort((a, b) => {
      if (a.e.kind !== b.e.kind && sort !== 'modified') return a.e.kind === 'folder' ? -1 : 1;
      const r = k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : 0;
      return desc ? -r : r;
    });
    if (groupBy) list.sort((a, b) => groupSort(groupOf(groupBy, a.name, a.e), groupOf(groupBy, b.name, b.e)));
    return list;
  })();

  const sel = ex.sel.filter((p) => sorted.some((i) => i.path === p));
  const selItems = sorted.filter((i) => sel.includes(i.path));
  const setSel = (s: string[]) => setEx((x) => ({ ...x, sel: s }));

  function click(e: React.MouseEvent, it: Item) {
    if (e.ctrlKey) {
      setSel(sel.includes(it.path) ? sel.filter((p) => p !== it.path) : [...sel, it.path]);
      anchor.current = it.path;
      api.cmd('select', `ctrl:${it.name}`);
    } else if (e.shiftKey && anchor.current) {
      const a = sorted.findIndex((i) => i.path === anchor.current);
      const b = sorted.findIndex((i) => i.path === it.path);
      setSel(sorted.slice(Math.min(a, b), Math.max(a, b) + 1).map((i) => i.path));
      api.cmd('select', `shift:${it.name}`);
    } else {
      setSel([it.path]);
      anchor.current = it.path;
    }
  }

  function open(it: Item) {
    if (it.bin !== undefined) return;
    if (it.e.kind === 'folder' && !it.inZip) return go(it.path);
    if (it.inZip) return api.say('Files in a zip are read-only. Extract them first: right-click the zip › Extract All.');
    if (ARCHIVE.includes(extOf(it.path))) return go(it.path);
    api.openPath(it.path);
  }

  /* ---------------------------------------------------------------- commands */

  const canWrite = !special && pc.fs[path]?.kind === 'folder';

  function newFolder() {
    if (!canWrite) return api.say('You can’t make a folder here. Open a folder first, such as Documents.');
    const name = uniqueName(pc.fs, path, 'New folder');
    const p = `${path}/${name}`;
    api.set((s) => ({ ...s, fs: { ...s.fs, [p]: { kind: 'folder', modified: NOW, ...(inOneDrive(p) ? { cloud: 'local' as const } : {}) } } }), true);
    setSel([p]);
    setRenaming({ path: p, text: name });
    api.cmd('newFolder', p);
  }

  function startRename(p?: string) {
    const t = p ?? sel[0];
    const it = sorted.find((i) => i.path === t);
    if (!t || !it || it.inZip || it.bin !== undefined || special) return;
    setRenaming({ path: t, text: shownName(it.name, it.e, ext) });
  }

  function commitRename(force = false) {
    if (!renaming) return;
    const { path: from, text } = renaming;
    const e = pc.fs[from];
    if (!e) return setRenaming(null);
    const old = baseName(from);
    let name = text.trim();
    if (pro && sel.length > 1 && sel.includes(from)) {
      setRenaming(null);
      // With extensions shown, only the part before the extension counts, and it can't be empty.
      const base = (ext ? (/^\.\w+$/.test(name) ? '' : stem(name)) : name).trim();
      if (!base || name === shownName(old, e, ext)) return;
      if (BAD_CHARS.test(base)) return api.say('A file name can’t contain any of these characters: \\ / : * ? " < > |');
      const list = sorted.map((i) => i.path).filter((p) => sel.includes(p));
      const r = bulkRename(pc.fs, list, base);
      api.set((s) => ({ ...s, fs: r.fs }), true);
      setSel(r.to);
      return api.cmd('bulkRename', `${list.length}|${base}`);
    }
    if (!name || name === shownName(old, e, ext)) return setRenaming(null);
    if (BAD_CHARS.test(name)) return api.say('A file name can’t contain any of these characters: \\ / : * ? " < > |');
    if (e.kind === 'file' && !ext) name += extOf(old);
    if (e.kind === 'file' && ext && !force && extOf(old) !== extOf(name)) return setDialog({ k: 'ext', path: from, to: name });
    const to = `${parentOf(from)}/${name}`;
    if (to.toLowerCase() !== from.toLowerCase() && Object.keys(pc.fs).some((p) => p.toLowerCase() === to.toLowerCase()))
      return api.say(`There is already a file with the same name in this location: ${name}`);
    api.set((s) => ({ ...s, fs: moveTree(s.fs, from, to), recent: s.recent.map((r) => (r === from ? to : r)), quickAccess: s.quickAccess.map((r) => (r === from ? to : r)) }), true);
    setSel([to]);
    setRenaming(null);
    api.cmd('rename', `${old}→${name}`);
  }

  function del(paths = sel) {
    const list = paths.filter((p) => pc.fs[p] && !IN_ZIP.test(p));
    if (!list.length) return;
    if (list.some((p) => driveOf(p) === 'usb')) return setDialog({ k: 'perm', paths: list });
    api.set(
      (s) => {
        let fs = s.fs;
        const bin = [...s.recycle];
        for (const p of list) {
          const items: Record<string, Entry> = {};
          for (const q of subtree(fs, p)) items[q.slice(p.length)] = fs[q];
          bin.push({ path: p, items, at: NOW });
          fs = removeTree(fs, p);
        }
        return { ...s, fs, recycle: bin };
      },
      true,
    );
    setSel([]);
    api.cmd('delete', list.map(baseName).join('|'));
  }

  function permDelete(paths: string[]) {
    api.set((s) => ({ ...s, fs: paths.reduce((fs, p) => removeTree(fs, p), s.fs) }), true);
    api.cmd('permDelete', paths.map(baseName).join('|'));
    setDialog(null);
  }

  function copy(op: 'copy' | 'cut', paths = sel) {
    const list = paths.filter((p) => pc.fs[p] || IN_ZIP.test(p));
    if (!list.length) return;
    api.set((s) => ({ ...s, clip: { kind: 'files', op, paths: list }, clipHistory: addClip(s.clipHistory, { kind: 'files', op, paths: list }) }));
    api.cmd(op, list.map(baseName).join('|'));
  }

  function paste(into = path) {
    const clip = pc.clip;
    if (clip?.kind !== 'files') return api.say('There’s nothing to paste. Copy (Ctrl + C) or cut (Ctrl + X) a file first.');
    if (into === '' || into.startsWith('#') || ARCHIVE.includes(extOf(into))) return api.say('Open a folder to paste into, such as Documents.');
    transfer(clip.paths, into, clip.op === 'cut' ? 'move' : 'copy', 'paste');
    if (clip.op === 'cut') api.set((s) => ({ ...s, clip: null }));
  }

  function transfer(paths: string[], into: string, how: 'move' | 'copy', via: string) {
    const done: string[] = [];
    api.set((s) => {
      let fs = s.fs;
      for (const p of paths) {
        if (into === p || into.startsWith(p + '/')) continue;
        if (IN_ZIP.test(p)) {
          const zip = p.slice(0, p.search(IN_ZIP) + IN_ZIP.exec(p)![0].length - 1);
          const n = p.slice(zip.length + 1);
          const e = fs[zip]?.zip?.[n];
          if (!e) continue;
          const name = uniqueName(fs, into, n);
          fs = { ...fs, [`${into}/${name}`]: { ...e, ...(inOneDrive(into) ? { cloud: 'local' as const } : {}) } };
          done.push(`${into}/${name}`);
          continue;
        }
        if (!fs[p]) continue;
        if (how === 'move' && parentOf(p) === into) continue;
        const name = uniqueName(fs, into, baseName(p), how === 'copy' && parentOf(p) === into ? 'copy' : 'number');
        const to = `${into}/${name}`;
        fs = how === 'move' ? moveTree(fs, p, to) : copyTree(fs, p, to);
        done.push(to);
      }
      return { ...s, fs, recent: how === 'move' ? s.recent.map((r) => (paths.includes(r) ? `${into}/${baseName(r)}` : r)) : s.recent };
    }, true);
    api.cmd(via, `${how}:${paths.map(baseName).join('|')}→${into}`);
    if (into === path) setSel(done);
  }

  function copyPath(paths = sel) {
    if (!paths.length) return;
    const clip = { kind: 'text' as const, text: paths.map(winPath).join('\n') };
    api.set((s) => ({ ...s, clip, clipHistory: addClip(s.clipHistory, clip) }));
    api.cmd('copyPath', paths.join('|'));
  }
  const setPane = (k: 'preview' | 'details') => {
    if (!pro) return;
    api.cmd('pane', pro.pane === k ? 'off' : k);
    setPro(api, { pane: pro.pane === k ? null : k });
    setDrop(null);
  };

  function compress(paths = sel, type = 'zip') {
    const list = paths.filter((p) => pc.fs[p]);
    if (!list.length || special) return;
    const zip: Record<string, Entry> = {};
    for (const p of list)
      for (const q of subtree(pc.fs, p)) {
        const e = pc.fs[q];
        if (e.kind === 'file') zip[q.slice(parentOf(p).length + 1)] = e;
      }
    const name = uniqueName(pc.fs, path, `${stem(baseName(list[0]))}.${type}`);
    const size = Math.round(Object.values(zip).reduce((n, e) => n + (e.size ?? 0), 0) * 0.6);
    api.set((s) => ({ ...s, fs: { ...s.fs, [`${path}/${name}`]: { kind: 'file', modified: NOW, size, zip, ...(inOneDrive(path) ? { cloud: 'local' as const } : {}) } } }), true);
    setSel([`${path}/${name}`]);
    setRenaming({ path: `${path}/${name}`, text: shownName(name, { kind: 'file', modified: NOW }, ext) });
    api.cmd('zip', `${list.map(baseName).join('|')}→${name}`);
  }

  function extract(zipPath: string, dest: string) {
    const z = pc.fs[zipPath]?.zip;
    if (!z) return;
    let d = dest.trim().replace(/\\/g, '/').replace(/\/+$/, '');
    if (!d) return;
    if (pc.fs[d] && pc.fs[d].kind === 'file') d = `${parentOf(d)}/${uniqueName(pc.fs, parentOf(d), baseName(d))}`;
    api.set((s) => {
      const fs = { ...s.fs };
      const od = inOneDrive(d) ? { cloud: 'local' as const } : {};
      if (!fs[d]) fs[d] = { kind: 'folder', modified: NOW, ...od };
      for (const [n, e] of Object.entries(z)) {
        const parts = n.split('/');
        for (let i = 1; i < parts.length; i++) {
          const f = `${d}/${parts.slice(0, i).join('/')}`;
          if (!fs[f]) fs[f] = { kind: 'folder', modified: NOW, ...od };
        }
        fs[`${d}/${n}`] = { ...e, ...od };
      }
      return { ...s, fs };
    }, true);
    setDialog(null);
    api.cmd('extract', `${baseName(zipPath)}→${d}`);
    go(d);
  }

  function restore(idx: number[]) {
    api.set((s) => {
      let fs = s.fs;
      const names: string[] = [];
      for (const i of idx) {
        const d = s.recycle[i];
        if (!d) continue;
        const folder = parentOf(d.path);
        const name = uniqueName(fs, folder, baseName(d.path));
        const to = `${folder}/${name}`;
        fs = { ...fs };
        if (folder && !fs[folder]) fs[folder] = { kind: 'folder', modified: NOW };
        for (const [rel, e] of Object.entries(d.items)) fs[to + rel] = e;
        names.push(name);
      }
      return { ...s, fs, recycle: s.recycle.filter((_, i) => !idx.includes(i)) };
    }, true);
    api.cmd('restore', idx.map((i) => baseName(pc.recycle[i]?.path ?? '')).join('|'));
    setSel([]);
  }

  function setCloud(paths: string[], c: Entry['cloud']) {
    api.set((s) => {
      const fs = { ...s.fs };
      for (const p of paths) for (const q of subtree(fs, p)) if (inOneDrive(q)) fs[q] = { ...fs[q], cloud: c };
      return { ...s, fs };
    });
    api.cmd('cloud', `${c}:${paths.map(baseName).join('|')}`);
  }

  function eject() {
    api.set((s) => ({ ...s, usb: 'ejected' }));
    api.cmd('eject', USB);
    api.say('Safe to remove hardware: USB Drive (E:) can now be safely removed from the computer.');
  }

  function pin(p: string, on: boolean) {
    api.set((s) => ({ ...s, quickAccess: on ? [...s.quickAccess.filter((q) => q !== p), p] : s.quickAccess.filter((q) => q !== p) }));
    api.cmd(on ? 'pin' : 'unpin', p);
  }

  const setView = (v: Partial<PcState['exView']>, name: string) => {
    api.set((s) => ({ ...s, exView: { ...s.exView, ...v } }));
    api.cmd(name, JSON.stringify(v));
    setDrop(null);
  };

  /* ---------------------------------------------------------------- keys */

  const keyRef = useRef<(c: string) => boolean>(() => false);
  keyRef.current = (c: string) => {
    if (renaming) return false;
    switch (c) {
      case 'Alt+P':
      case 'Alt+Shift+P':
        if (!pro) return false;
        setPane(c === 'Alt+P' ? 'preview' : 'details');
        return true;
      case 'Ctrl+Shift+C':
        if (!pro) return false;
        copyPath();
        return true;
      case 'Ctrl+Shift+N':
        newFolder();
        return true;
      case 'F2':
        startRename();
        return true;
      case 'Delete':
        if (path === '#recycle') return true;
        del();
        return true;
      case 'Shift+Delete':
        if (sel.length) setDialog({ k: 'perm', paths: sel });
        return true;
      case 'Ctrl+C':
        copy('copy');
        return true;
      case 'Ctrl+X':
        copy('cut');
        return true;
      case 'Ctrl+V':
        paste();
        return true;
      case 'Ctrl+A':
        setSel(sorted.map((i) => i.path));
        api.cmd('selectAll', String(sorted.length));
        return true;
      case 'Ctrl+Z':
        api.undo();
        api.cmd('undo');
        return true;
      case 'Enter':
        if (selItems[0]) open(selItems[0]);
        return true;
      case 'Alt+Left':
      case 'Backspace':
        back();
        return true;
      case 'Alt+Right':
        fwd();
        return true;
      case 'Alt+Up':
        up();
        return true;
      case 'Ctrl+T':
        newTab();
        return true;
      case 'Ctrl+W':
        closeTab(ex.tab);
        return true;
      case 'F5':
        return true;
    }
    return false;
  };
  useEffect(() => {
    api.onKeys(win.id, (c) => keyRef.current(c));
    return () => api.onKeys(win.id, null);
  }, [win.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------------------- menus */

  function itemMenu(e: React.MouseEvent, it: Item) {
    e.preventDefault();
    e.stopPropagation();
    const list = sel.includes(it.path) ? sel : [it.path];
    if (!sel.includes(it.path)) setSel([it.path]);
    if (it.bin !== undefined) {
      const idx = sorted.filter((i) => list.includes(i.path) && i.bin !== undefined).map((i) => i.bin!);
      return api.menu(e, [{ label: 'Restore', onClick: () => restore(idx) }, { label: 'Delete', onClick: () => setDialog({ k: 'empty' }) }]);
    }
    if (it.inZip) return api.menu(e, [{ label: 'Copy', onClick: () => copy('copy', list) }]);
    const isZipFile = ARCHIVE.includes(extOf(it.path));
    const m: MenuItem[] = [{ label: 'Open', onClick: () => open(it) }];
    if (isZipFile) m.push({ label: 'Extract All…', onClick: () => setDialog({ k: 'extract', zip: it.path, dest: `${parentOf(it.path)}/${stem(baseName(it.path))}` }) });
    if (it.path === USB) m.push({ sep: true, label: '' }, { label: 'Eject', onClick: eject });
    m.push({ sep: true, label: '' }, { label: 'Cut', onClick: () => copy('cut', list) }, { label: 'Copy', onClick: () => copy('copy', list) });
    if (pro) m.push({ label: 'Copy as path', onClick: () => copyPath(list) });
    if (it.e.kind === 'folder' && !special) m.push({ label: 'Paste', onClick: () => paste(it.path), disabled: pc.clip?.kind !== 'files' });
    if (!special || path === '#pc' || path === '') {
      if (!special) m.push({ label: 'Rename', onClick: () => startRename(it.path) }, { label: 'Delete', onClick: () => del(list) });
      if (!special && !isZipFile)
        m.push(
          pro
            ? { label: 'Compress to', sub: [{ label: 'ZIP file', onClick: () => compress(list) }, { label: '7z File', onClick: () => compress(list, '7z') }, { label: 'TAR File', onClick: () => compress(list, 'tar') }] }
            : { label: 'Compress to ZIP file', onClick: () => compress(list) },
        );
    }
    if (it.e.kind === 'folder') m.push({ sep: true, label: '' }, pc.quickAccess.includes(it.path) ? { label: 'Unpin from Quick access', onClick: () => pin(it.path, false) } : { label: 'Pin to Quick access', onClick: () => pin(it.path, true) });
    if (inOneDrive(it.path)) m.push({ sep: true, label: '' }, { label: 'Always keep on this device', checked: it.e.cloud === 'always', onClick: () => setCloud(list, it.e.cloud === 'always' ? 'local' : 'always') }, { label: 'Free up space', onClick: () => setCloud(list, 'online') });
    if (pro && inOneDrive(it.path) && it.e.kind === 'file' && list.length === 1) m.push({ label: 'Version history', onClick: () => setProDlg({ k: 'versions', path: it.path }) }, { label: 'Manage access', onClick: () => setProDlg({ k: 'access', path: it.path }) });
    if (pro && list.length === 1) m.push({ sep: true, label: '' }, { label: 'Scan with Microsoft Defender', onClick: () => api.open('security', { settings: { page: `virus|${it.path}` } }) });
    api.menu(e, m);
  }

  function bgMenu(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest('.ex-row')) return;
    e.preventDefault();
    const m: MenuItem[] = [
      { label: 'View', sub: [{ label: 'Details', checked: view === 'details', onClick: () => setView({ view: 'details' }, 'view') }, { label: 'Large icons', checked: view === 'icons', onClick: () => setView({ view: 'icons' }, 'view') }] },
      { label: 'Sort by', sub: (['name', 'modified', 'type', 'size'] as const).map((k) => ({ label: SORT_LABEL[k], checked: sort === k, onClick: () => setView({ sort: k }, 'sort') })) },
    ];
    if (canWrite) m.push({ sep: true, label: '' }, { label: 'Paste', disabled: pc.clip?.kind !== 'files', onClick: () => paste() }, { label: 'New', sub: [{ label: 'Folder', onClick: newFolder }] });
    if (path === '#recycle') m.push({ label: 'Empty Recycle Bin', onClick: () => setDialog({ k: 'empty' }) });
    api.menu(e, m);
  }

  function navMenu(e: React.MouseEvent, p: string) {
    e.preventDefault();
    if (p === USB) return api.menu(e, [{ label: 'Open', onClick: () => go(USB) }, { label: 'Eject', onClick: eject }]);
    if (p === '#recycle') return api.menu(e, [{ label: 'Open', onClick: () => go(p) }, { label: 'Empty Recycle Bin', onClick: () => setDialog({ k: 'empty' }) }]);
    if (!pc.fs[p]) return;
    api.menu(e, [
      { label: 'Open', onClick: () => go(p) },
      { label: 'Paste', disabled: pc.clip?.kind !== 'files', onClick: () => paste(p) },
      pc.quickAccess.includes(p) ? { label: 'Unpin from Quick access', onClick: () => pin(p, false) } : { label: 'Pin to Quick access', onClick: () => pin(p, true) },
      ...(inOneDrive(p) ? [{ label: 'Always keep on this device', onClick: () => setCloud([p], 'always') }, { label: 'Free up space', onClick: () => setCloud([p], 'online') }] : []),
    ]);
  }

  /* ---------------------------------------------------------------- drag and drop */

  const dragStart = (e: React.DragEvent, it: Item) => {
    if (it.bin !== undefined || special && path !== '' && !isZip) return e.preventDefault();
    const list = sel.includes(it.path) ? sel : [it.path];
    if (!sel.includes(it.path)) setSel(list);
    setDragging(list);
    e.dataTransfer.setData('text/x-pc-files', JSON.stringify(list));
    e.dataTransfer.effectAllowed = 'copyMove';
  };
  const dropOn = (e: React.DragEvent, into: string) => {
    e.preventDefault();
    e.stopPropagation();
    let list: string[] = dragging ?? [];
    try {
      const d = e.dataTransfer.getData('text/x-pc-files');
      if (d) list = JSON.parse(d);
    } catch {
      /* keep */
    }
    setDragging(null);
    if (!list.length || !pc.fs[into] || pc.fs[into].kind !== 'folder') return;
    const zipped = list.some((p) => IN_ZIP.test(p));
    const sameDrive = list.every((p) => driveOf(p) === driveOf(into));
    transfer(list, into, zipped || !sameDrive ? 'copy' : 'move', 'drop');
  };
  const dragOver = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes('text/x-pc-files')) e.preventDefault();
  };

  /* ---------------------------------------------------------------- view */

  const toolBtn = (label: string, icon: string, onClick: () => void, disabled = false) => (
    <button type="button" className="ex-tool" title={label} aria-label={label} disabled={disabled} onClick={onClick}>
      {icon}
    </button>
  );
  const status = `${sorted.length} item${sorted.length === 1 ? '' : 's'}${sel.length ? `  |  ${sel.length} item${sel.length === 1 ? '' : 's'} selected` : ''}`;
  const binView = path === '#recycle';

  const nameCell = (it: Item) =>
    renaming?.path === it.path ? (
      <input
        className="ex-rename"
        autoFocus
        aria-label="New name"
        value={renaming.text}
        onFocus={(e) => {
          const v = e.currentTarget.value;
          const i = it.e.kind === 'file' && ext ? v.lastIndexOf('.') : -1;
          e.currentTarget.setSelectionRange(0, i > 0 ? i : v.length);
        }}
        onChange={(e) => setRenaming({ path: it.path, text: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commitRename();
          if (e.key === 'Escape') setRenaming(null);
          e.stopPropagation();
        }}
        onBlur={() => commitRename()}
        onClick={(e) => e.stopPropagation()}
      />
    ) : (
      <span className="ex-name">{shownName(it.name, it.e, ext || binView)}</span>
    );

  return (
    <div className="ex" onClick={() => setDrop(null)}>
      <div className="ex-tabs" role="tablist">
        {ex.tabs.map((t, i) => (
          <div key={i} className={`ex-tab ${i === ex.tab ? 'on' : ''}`} role="tab" aria-selected={i === ex.tab} onClick={() => setEx((x) => ({ ...x, tab: i, sel: [], search: '' }))}>
            <span>{folderLabel(t.path)}</span>
            <button type="button" aria-label="Close tab" onClick={(e) => (e.stopPropagation(), closeTab(i))}>
              ×
            </button>
          </div>
        ))}
        <button type="button" className="ex-newtab" aria-label="New tab" title="New tab (Ctrl + T)" onClick={newTab}>
          +
        </button>
      </div>
      <div className="ex-nav">
        {toolBtn('Back (Alt + Left)', '←', back, !tab.back.length)}
        {toolBtn('Forward', '→', fwd, !tab.fwd.length)}
        {toolBtn('Up', '↑', up, path === '' || path.startsWith('#'))}
        <div className="ex-address" aria-label="Address bar">
          {crumbs(path).map((c, i) => (
            <span key={c.path + i}>
              {i > 0 && <span className="ex-sep">›</span>}
              <button type="button" onClick={() => go(c.path)}>
                {c.label}
              </button>
            </span>
          ))}
        </div>
        <input className="ex-search" placeholder={`Search ${folderLabel(path)}`} aria-label="Search" value={ex.search} onChange={(e) => setEx((x) => ({ ...x, search: e.target.value, sel: [] }))} onBlur={() => ex.search && api.cmd('search', ex.search)} onKeyDown={(e) => pro && e.key === 'Enter' && ex.search && api.cmd('search', ex.search)} />
      </div>
      <div className="ex-cmd" role="toolbar" aria-label="Command bar">
        <div className="ex-dd">
          <button type="button" className="ex-new" disabled={!canWrite} onClick={(e) => (e.stopPropagation(), setDrop(drop === 'new' ? null : 'new'))}>
            ＋ New ▾
          </button>
          {drop === 'new' && (
            <div className="ex-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => (setDrop(null), newFolder())}>
                📁 Folder <kbd>Ctrl+Shift+N</kbd>
              </button>
            </div>
          )}
        </div>
        <span className="ex-div" />
        {toolBtn('Cut (Ctrl + X)', '✂', () => copy('cut'), !sel.length || special)}
        {toolBtn('Copy (Ctrl + C)', '⧉', () => copy('copy'), !sel.length || (special && !isZip))}
        {toolBtn('Paste (Ctrl + V)', '📋', () => paste(), pc.clip?.kind !== 'files' || !canWrite)}
        {toolBtn('Rename (F2)', '✎', () => startRename(), (pro ? !sel.length : sel.length !== 1) || special)}
        {toolBtn('Delete', '🗑', () => del(), !sel.length || special)}
        <span className="ex-div" />
        <div className="ex-dd">
          <button type="button" onClick={(e) => (e.stopPropagation(), setDrop(drop === 'sort' ? null : 'sort'))}>
            ⇅ Sort ▾
          </button>
          {drop === 'sort' && (
            <div className="ex-menu" role="menu">
              {(['name', 'modified', 'type', 'size'] as const).map((k) => (
                <button key={k} type="button" role="menuitemradio" aria-checked={sort === k} onClick={() => setView({ sort: k }, 'sort')}>
                  {sort === k ? '● ' : ''}
                  {SORT_LABEL[k]}
                </button>
              ))}
              <hr />
              <button type="button" role="menuitemradio" aria-checked={!desc} onClick={() => setView({ desc: false }, 'sortDir')}>
                {!desc ? '● ' : ''}Ascending
              </button>
              <button type="button" role="menuitemradio" aria-checked={desc} onClick={() => setView({ desc: true }, 'sortDir')}>
                {desc ? '● ' : ''}Descending
              </button>
              {pro && (
                <>
                  <hr />
                  <div className="ex-menu-h">Group by</div>
                  {(
                    [
                      [null, '(None)'],
                      ['type', 'Type'],
                      ['modified', 'Date modified'],
                    ] as const
                  ).map(([k, l]) => (
                    <button key={l} type="button" role="menuitemradio" aria-label={`Group by ${l}`} aria-checked={pro.groupBy === k} onClick={() => (setPro(api, { groupBy: k }), api.cmd('groupBy', k ?? 'none'), setDrop(null))}>
                      {pro.groupBy === k ? '● ' : ''}
                      {l}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
        <div className="ex-dd">
          <button type="button" onClick={(e) => (e.stopPropagation(), setDrop(drop === 'view' ? null : 'view'))}>
            ☰ View ▾
          </button>
          {drop === 'view' && (
            <div className="ex-menu" role="menu">
              <button type="button" role="menuitemradio" aria-checked={view === 'icons'} onClick={() => setView({ view: 'icons' }, 'view')}>
                {view === 'icons' ? '● ' : ''}Large icons
              </button>
              <button type="button" role="menuitemradio" aria-checked={view === 'details'} onClick={() => setView({ view: 'details' }, 'view')}>
                {view === 'details' ? '● ' : ''}Details
              </button>
              {pro && (
                <>
                  <hr />
                  <button type="button" role="menuitemcheckbox" aria-checked={pro.pane === 'details'} onClick={() => setPane('details')}>
                    {pro.pane === 'details' ? '✓ ' : ''}Details pane <kbd>Alt+Shift+P</kbd>
                  </button>
                  <button type="button" role="menuitemcheckbox" aria-checked={pro.pane === 'preview'} onClick={() => setPane('preview')}>
                    {pro.pane === 'preview' ? '✓ ' : ''}Preview pane <kbd>Alt+P</kbd>
                  </button>
                </>
              )}
              <hr />
              <div className="ex-menu-h">Show</div>
              <button type="button" role="menuitemcheckbox" aria-checked={ext} onClick={() => setView({ ext: !ext }, 'showExt')}>
                {ext ? '✓ ' : ''}File name extensions
              </button>
              {pro && (
                <button type="button" role="menuitemcheckbox" aria-checked={pro.hidden} onClick={() => (setPro(api, { hidden: !pro.hidden }), api.cmd('hiddenItems', pro.hidden ? 'off' : 'on'), setDrop(null))}>
                  {pro.hidden ? '✓ ' : ''}Hidden items
                </button>
              )}
            </div>
          )}
        </div>
        {binView && (
          <>
            <span className="ex-div" />
            <button type="button" disabled={!sel.length} onClick={() => restore(selItems.map((i) => i.bin!))}>
              ↶ Restore the selected items
            </button>
            <button type="button" disabled={!pc.recycle.length} onClick={() => setDialog({ k: 'empty' })}>
              Empty Recycle Bin
            </button>
          </>
        )}
        {isZip && (
          <>
            <span className="ex-div" />
            <button type="button" onClick={() => setDialog({ k: 'extract', zip: path, dest: `${parentOf(path)}/${stem(baseName(path))}` })}>
              Extract all
            </button>
          </>
        )}
      </div>
      <div className="ex-body">
        <nav className="ex-pane" aria-label="Navigation pane">
          {NAV.map((n) => (
            <button
              key={n.path}
              type="button"
              className={path === n.path ? 'on' : ''}
              onClick={() => go(n.path)}
              onContextMenu={(e) => navMenu(e, n.path)}
              onDragOver={dragOver}
              onDrop={(e) => dropOn(e, n.path)}
            >
              <span aria-hidden>{n.icon}</span> {n.label}
            </button>
          ))}
          {pc.quickAccess
            .filter((p) => !NAV.some((n) => n.path === p) && pc.fs[p])
            .map((p) => (
              <button key={p} type="button" className={`ex-pin ${path === p ? 'on' : ''}`} onClick={() => go(p)} onContextMenu={(e) => navMenu(e, p)} onDragOver={dragOver} onDrop={(e) => dropOn(e, p)}>
                <span aria-hidden>📌</span> {folderLabel(p)}
              </button>
            ))}
          {usbIn && pc.fs[USB] && (
            <button type="button" className={path.startsWith(USB) ? 'on' : ''} onClick={() => go(USB)} onContextMenu={(e) => navMenu(e, USB)} onDragOver={dragOver} onDrop={(e) => dropOn(e, USB)}>
              <span aria-hidden>💾</span> {USB}
            </button>
          )}
          <button type="button" className={binView ? 'on' : ''} onClick={() => go('#recycle')} onContextMenu={(e) => navMenu(e, '#recycle')}>
            <span aria-hidden>🗑</span> Recycle Bin
          </button>
        </nav>
        <div className="ex-list-wrap" onContextMenu={bgMenu} onClick={(e) => !(e.target as HTMLElement).closest('.ex-row') && setSel([])} onDragOver={(e) => canWrite && dragOver(e)} onDrop={(e) => canWrite && dropOn(e, path)}>
          {isZip && <div className="ex-banner">This is a compressed (zipped) folder. Files inside open read-only: use Extract all to work on them.</div>}
          {path === '' && !ex.search && <div className="ex-group">Quick access and recent files</div>}
          {view === 'details' || binView || path === '' ? (
            <table className="ex-table">
              <thead>
                <tr>
                  <th onClick={() => setView({ sort: 'name', desc: sort === 'name' ? !desc : false }, 'sort')}>Name{sort === 'name' ? (desc ? ' ▾' : ' ▴') : ''}</th>
                  {binView ? <th>Original location</th> : <th onClick={() => setView({ sort: 'modified', desc: sort === 'modified' ? !desc : true }, 'sort')}>Date modified{sort === 'modified' ? (desc ? ' ▾' : ' ▴') : ''}</th>}
                  <th onClick={() => setView({ sort: 'type', desc: false }, 'sort')}>Type</th>
                  <th onClick={() => setView({ sort: 'size', desc: sort === 'size' ? !desc : true }, 'sort')}>Size</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((it, i) => (
                  <Fragment key={it.path + (it.bin ?? '')}>
                  {groupBy && (i === 0 || groupOf(groupBy, it.name, it.e) !== groupOf(groupBy, sorted[i - 1].name, sorted[i - 1].e)) && (
                    <tr className="ex-grouprow">
                      <td colSpan={4}>⌄ {groupOf(groupBy, it.name, it.e)}</td>
                    </tr>
                  )}
                  <tr
                    className={`ex-row ${sel.includes(it.path) ? 'sel' : ''} ${pc.clip?.kind === 'files' && pc.clip.op === 'cut' && pc.clip.paths.includes(it.path) ? 'cut' : ''}`}
                    aria-selected={sel.includes(it.path)}
                    draggable={!renaming}
                    onDragStart={(e) => dragStart(e, it)}
                    onDragOver={(e) => it.e.kind === 'folder' && !it.inZip && dragOver(e)}
                    onDrop={(e) => it.e.kind === 'folder' && !it.inZip && dropOn(e, it.path)}
                    onClick={(e) => click(e, it)}
                    onDoubleClick={() => open(it)}
                    onContextMenu={(e) => itemMenu(e, it)}
                  >
                    <td>
                      <span className="ex-ico" aria-hidden>
                        {iconFor(it.name, it.e)}
                      </span>
                      {nameCell(it)}
                      <CloudIcon c={inOneDrive(it.path) ? it.e.cloud : undefined} />
                      {ex.search && <span className="ex-where">{folderLabel(parentOf(it.path))}</span>}
                    </td>
                    <td>{binView ? folderLabel(parentOf(it.path)) : fmtDate(it.e.modified, true)}</td>
                    <td>{typeName(it.name, it.e)}</td>
                    <td>{it.e.kind === 'file' ? fmtSize(it.e.size) : ''}</td>
                  </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="ex-icons">
              {sorted.map((it) => (
                <div
                  key={it.path}
                  className={`ex-row ex-icon ${sel.includes(it.path) ? 'sel' : ''}`}
                  aria-selected={sel.includes(it.path)}
                  draggable={!renaming}
                  onDragStart={(e) => dragStart(e, it)}
                  onDragOver={(e) => it.e.kind === 'folder' && dragOver(e)}
                  onDrop={(e) => it.e.kind === 'folder' && dropOn(e, it.path)}
                  onClick={(e) => click(e, it)}
                  onDoubleClick={() => open(it)}
                  onContextMenu={(e) => itemMenu(e, it)}
                >
                  <span className="ex-big" aria-hidden>
                    {iconFor(it.name, it.e)}
                  </span>
                  {nameCell(it)}
                </div>
              ))}
            </div>
          )}
          {!sorted.length && <p className="ex-empty">{ex.search ? 'No items match your search.' : binView ? 'The Recycle Bin is empty.' : 'This folder is empty.'}</p>}
        </div>
        {pro?.pane && <SidePane kind={pro.pane} path={selItems.length === 1 ? selItems[0].path : undefined} e={selItems.length === 1 ? selItems[0].e : undefined} count={selItems.length} />}
      </div>
      <div className="ex-status">{status}</div>

      {proDlg && <ProDialogs dlg={proDlg} api={api} onClose={() => setProDlg(null)} />}
      {dialog && (
        <div className="pc-dlg-back" onClick={() => setDialog(null)}>
          <div className="pc-dlg" role="dialog" aria-modal onClick={(e) => e.stopPropagation()}>
            {dialog.k === 'extract' && (
              <>
                <h3>Extract Compressed (Zipped) Folders</h3>
                <label>
                  Files will be extracted to this folder:
                  <input autoFocus value={dialog.dest} onChange={(e) => setDialog({ ...dialog, dest: e.target.value })} onKeyDown={(e) => (e.key === 'Enter' && extract(dialog.zip, dialog.dest), e.stopPropagation())} />
                </label>
                <p className="pc-dlg-note">Show extracted files when complete ✓</p>
                <div className="pc-dlg-btns">
                  <button type="button" className="primary" onClick={() => extract(dialog.zip, dialog.dest)}>
                    Extract
                  </button>
                  <button type="button" onClick={() => setDialog(null)}>
                    Cancel
                  </button>
                </div>
              </>
            )}
            {dialog.k === 'ext' && (
              <>
                <h3>Rename</h3>
                <p>If you change a file name extension, the file might become unusable. Are you sure you want to change it?</p>
                <div className="pc-dlg-btns">
                  <button
                    type="button"
                    onClick={() => {
                      setDialog(null);
                      setRenaming({ path: dialog.path, text: dialog.to });
                      setTimeout(() => commitRenameTo(dialog.path, dialog.to), 0);
                    }}
                  >
                    Yes
                  </button>
                  <button type="button" className="primary" autoFocus onClick={() => (setDialog(null), setRenaming(null), api.cmd('extKept'))}>
                    No
                  </button>
                </div>
              </>
            )}
            {dialog.k === 'perm' && (
              <>
                <h3>Delete {dialog.paths.length > 1 ? 'Multiple Items' : 'File'}</h3>
                <p>Are you sure you want to permanently delete {dialog.paths.length > 1 ? `these ${dialog.paths.length} items` : `“${baseName(dialog.paths[0])}”`}? Files on a USB drive don’t go to the Recycle Bin.</p>
                <div className="pc-dlg-btns">
                  <button type="button" onClick={() => permDelete(dialog.paths)}>
                    Yes
                  </button>
                  <button type="button" className="primary" autoFocus onClick={() => setDialog(null)}>
                    No
                  </button>
                </div>
              </>
            )}
            {dialog.k === 'empty' && (
              <>
                <h3>Delete Multiple Items</h3>
                <p>Are you sure you want to permanently delete these {pc.recycle.length} items? You can’t get them back.</p>
                <div className="pc-dlg-btns">
                  <button
                    type="button"
                    onClick={() => {
                      api.set((s) => ({ ...s, recycle: [] }), true);
                      api.cmd('emptyBin', String(pc.recycle.length));
                      setDialog(null);
                    }}
                  >
                    Yes
                  </button>
                  <button type="button" className="primary" autoFocus onClick={() => setDialog(null)}>
                    No
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );

  function commitRenameTo(from: string, name: string) {
    const to = `${parentOf(from)}/${name}`;
    api.set((s) => ({ ...s, fs: moveTree(s.fs, from, to) }), true);
    setSel([to]);
    setRenaming(null);
    api.cmd('rename', `${baseName(from)}→${name}`);
  }
}

const SORT_LABEL = { name: 'Name', modified: 'Date modified', type: 'Type', size: 'Size' } as const;
