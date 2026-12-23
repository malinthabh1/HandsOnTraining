/**
 * Microsoft Edge: tabs, back / forward / refresh, the address bar (web address or search),
 * favourites and the favourites bar, history, downloads, PDFs, printing and Save as PDF,
 * InPrivate windows, clearing browsing data, cookie banners, zoom and Find on page.
 */
import { Fragment, useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { Api } from './ctx';
import { addClip, baseName, fmtSize, NOW, uniqueName, DOCS, type EdgeTab, type PdfMark, type Win, BAD_CHARS } from './model';
import { arrange, GROUP_COLORS, SplitPicker, TabSearch } from './EdgePro';
import { Qr } from './ProApps';
import { fileUrl, hostOf, looksLikeUrl, normalizeUrl, NEWTAB, pageFor, searchUrl, INTRANET, OFFICE, WEATHER, type Block, type DownloadSpec, type Page } from './sites';

type Flyout = null | 'favs' | 'history' | 'downloads' | 'more' | 'profile' | 'tabs' | 'capture' | 'qr';
type Dialog = null | { k: 'fav'; name: string; bar: boolean } | { k: 'print'; printer: string } | { k: 'save'; name: string; folder: string } | { k: 'clear'; range: string; kinds: string[] };

const PRINTERS = ['Floor 2 printer', 'Save as PDF'];
const CLEAR_KINDS: [string, string][] = [
  ['history', 'Browsing history'],
  ['downloads', 'Download history'],
  ['cookies', 'Cookies and other site data'],
  ['cache', 'Cached images and files'],
];

const filePath = (url: string) => decodeURIComponent(url.replace(/^file:\/\/\//, ''));
export { fileUrl };

export default function Edge({ win, api }: { win: Win; api: Api }) {
  const { pc } = api;
  const ed = win.edge ?? { tabs: [{ url: NEWTAB, back: [], fwd: [] }], tab: 0 };
  const pro = pc.pro;
  const personal = !!ed.personal;
  const priv = !!ed.private;
  /** Browsing that isn't kept in the work profile's history */
  const apart = priv || personal;
  const tabIdx = Math.min(ed.tab, ed.tabs.length - 1);
  const tab = ed.tabs[tabIdx];
  const page: Page = pageFor(tab.url);
  const [addr, setAddr] = useState(tab.url === NEWTAB ? '' : tab.url);
  const [editing, setEditing] = useState(false);
  const [fly, setFly] = useState<Flyout>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [findOpen, setFindOpen] = useState(false);
  const [signinTyped, setSigninTyped] = useState('');
  const [signinDone, setSigninDone] = useState(false);
  const addrRef = useRef<HTMLInputElement>(null);
  const isFile = tab.url.startsWith('file://');
  const [groupEdit, setGroupEdit] = useState<number | null>(null);
  const [splitPick, setSplitPick] = useState(false);
  const [reader, setReader] = useState(false);
  const [aloud, setAloud] = useState<number | null>(null);
  const [pen, setPen] = useState<null | 'hl' | 'note'>(null);
  const [noteAt, setNoteAt] = useState<null | { line: number; text: string }>(null);
  const host = isFile ? '' : hostOf(tab.url);

  useEffect(() => {
    if (!editing) setAddr(tab.url === NEWTAB ? '' : tab.url);
    setSigninDone(false);
    setSigninTyped('');
    setReader(false);
    setAloud(null);
    setPen(null);
    setNoteAt(null);
    setSplitPick(false);
  }, [tab.url, tabIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const setEd = (fn: (e: NonNullable<Win['edge']>) => NonNullable<Win['edge']>) =>
    api.set((p) => ({ ...p, wins: p.wins.map((w) => (w.id === win.id ? { ...w, edge: fn(w.edge ?? ed) } : w)) }));
  const setTab = (fn: (t: EdgeTab) => EdgeTab) => setEd((e) => ({ ...e, tabs: e.tabs.map((t, i) => (i === tabIdx ? fn(t) : t)) }));

  function nav(url: string, how: 'link' | 'address' | 'search' = 'link') {
    const title = pageFor(url).title;
    setTab((t) => ({ ...t, url, back: [...t.back, t.url], fwd: [], translated: undefined, marks: undefined }));
    if (!apart) api.set((p) => ({ ...p, edge: { ...p.edge, history: [{ url, title }, ...p.edge.history].slice(0, 60) } }));
    api.cmd('visit', `${priv ? 'private:' : personal ? 'personal:' : ''}${url}`);
    if (how !== 'link') api.cmd(how, url);
    setEditing(false);
    setFly(null);
  }
  const back = () => {
    if (!tab.back.length) return;
    setTab((t) => ({ ...t, url: t.back[t.back.length - 1], back: t.back.slice(0, -1), fwd: [t.url, ...t.fwd] }));
    api.cmd('back');
  };
  const fwd = () => {
    if (!tab.fwd.length) return;
    setTab((t) => ({ ...t, url: t.fwd[0], back: [...t.back, t.url], fwd: t.fwd.slice(1) }));
  };
  const refresh = (hard = false) => {
    api.cmd('refresh', hard ? 'hard' : '');
    api.say(hard ? 'Reloaded, ignoring the cache.' : 'Reloaded.');
  };

  function go(text: string) {
    const t = text.trim();
    if (!t) return;
    if (looksLikeUrl(t)) nav(normalizeUrl(t), 'address');
    else nav(searchUrl(t), 'search');
  }

  function newTab(url = NEWTAB) {
    setEd((e) => ({ ...e, tabs: [...e.tabs, { url, back: [], fwd: [] }], tab: e.tabs.length }));
    api.cmd('newTab');
    setEditing(url === NEWTAB);
    setTimeout(() => addrRef.current?.focus(), 30);
  }
  function closeTab(i: number) {
    const t = ed.tabs[i];
    if (!personal) api.set((p) => ({ ...p, edge: { ...p.edge, closed: [t, ...p.edge.closed].slice(0, 10) } }));
    api.cmd('closeTab', t.url);
    if (ed.tabs.length === 1) return api.close(win.id);
    setEd((e) => ({ ...e, tabs: e.tabs.filter((_, j) => j !== i), tab: Math.max(0, e.tab > i || e.tab === e.tabs.length - 1 ? e.tab - 1 : e.tab) }));
  }
  function duplicate(i: number) {
    setEd((e) => ({ ...e, tabs: [...e.tabs.slice(0, i + 1), { ...e.tabs[i], pinned: undefined }, ...e.tabs.slice(i + 1)], tab: i + 1 }));
    setEd((e) => ({ ...e, ...arrange(e.tabs, e.tab) }));
    api.cmd('newTab');
  }
  function reopen() {
    const t = pc.edge.closed[0];
    if (!t) return api.say('There’s no closed tab to reopen.');
    api.set((p) => ({ ...p, edge: { ...p.edge, closed: p.edge.closed.slice(1) } }));
    // Back into its group, if it had one.
    setEd((e) => ({ ...e, ...arrange([...e.tabs, t], e.tabs.length) }));
    api.cmd('reopenTab', t.url);
  }

  function download(d: DownloadSpec) {
    const name = uniqueName(pc.fs, 'Downloads', d.name);
    const path = `Downloads/${name}`;
    api.set((p) => ({
      ...p,
      fs: { ...p.fs, [path]: { kind: 'file', modified: NOW, size: d.size, ...(d.body ? { body: d.body } : {}) } },
      edge: { ...p.edge, downloads: [{ id: Date.now(), name, path, size: d.size, from: tab.url, ...(d.risky ? { blocked: true } : {}) }, ...p.edge.downloads] },
    }));
    api.cmd('download', `${name}|${host}`);
    setFly('downloads');
  }

  /** The personal profile has its own (empty) favourites. */
  const favs = personal ? [] : pc.edge.favs;
  const favHere = favs.find((f) => f.url === tab.url);
  function addFav() {
    if (tab.url === NEWTAB) return;
    if (personal) return api.say('Favourites you add here stay in your personal profile.');
    if (!favHere) api.set((p) => ({ ...p, edge: { ...p.edge, favs: [...p.edge.favs, { url: tab.url, title: page.title, bar: true }] } }));
    setDialog({ k: 'fav', name: favHere?.title ?? page.title, bar: favHere?.bar ?? true });
    api.cmd('favourite', tab.url);
  }
  const toggleBar = () => {
    api.set((p) => ({ ...p, edge: { ...p.edge, favBar: !p.edge.favBar } }));
    api.cmd('favBar', pc.edge.favBar ? 'off' : 'on');
  };
  const zoom = (z: number | null) => {
    const v = z === null ? 100 : Math.max(25, Math.min(300, z));
    setTab((t) => ({ ...t, zoom: v }));
    api.cmd('zoom', String(v));
  };
  const z = tab.zoom ?? 100;

  function printSave() {
    if (dialog?.k !== 'save') return;
    const n = dialog.name.trim();
    if (!n || BAD_CHARS.test(n)) return api.say('Type a file name without \\ / : * ? " < > |');
    const name = uniqueName(pc.fs, dialog.folder, n.toLowerCase().endsWith('.pdf') ? n : `${n}.pdf`);
    const path = `${dialog.folder}/${name}`;
    const body = page.blocks.map((b) => ('text' in b ? b.text : '')).filter(Boolean).join('\n');
    api.set((p) => ({ ...p, fs: { ...p.fs, [path]: { kind: 'file', modified: NOW, size: 120, body, ...(path.startsWith('OneDrive/') ? { cloud: 'local' as const } : {}) } } }));
    api.cmd('savePdf', `${path}|${tab.url}`);
    api.say(`Saved ${name}.`);
    setDialog(null);
  }

  function clearData(kinds: string[], range: string) {
    api.set((p) => ({
      ...p,
      edge: {
        ...p.edge,
        history: kinds.includes('history') ? [] : p.edge.history,
        downloads: kinds.includes('downloads') ? [] : p.edge.downloads,
        cookies: kinds.includes('cookies') ? {} : p.edge.cookies,
        cleared: [...new Set([...p.edge.cleared, ...kinds])],
      },
    }));
    api.cmd('clearData', `${range}|${kinds.join(',')}`);
    setDialog(null);
    api.say('Browsing data cleared.');
  }

  /* ---------------------------------------------------------------- Computer Skills Intermediate */

  const pdf = isFile ? pc.fs[filePath(tab.url)] : undefined;
  const marks: PdfMark[] = tab.marks ?? pdf?.marks ?? [];
  const markLine = (line: number, m: Partial<PdfMark>) => {
    const was = marks.find((x) => x.line === line);
    setTab((t) => ({ ...t, marks: [...marks.filter((x) => x.line !== line), { ...was, line, ...m }].filter((x) => x.hl || x.note) }));
  };
  function savePdf() {
    if (!pdf || !tab.marks) return;
    const p0 = filePath(tab.url);
    api.set((p) => ({ ...p, fs: { ...p.fs, [p0]: { ...p.fs[p0], marks: tab.marks, modified: NOW } } }));
    setTab((t) => ({ ...t, marks: undefined }));
    api.cmd('pdfSave', p0);
    api.say(`Saved ${baseName(p0)}.`);
  }
  function toggleReader() {
    if (isFile || tab.url === NEWTAB || !page.blocks.length) return api.say('Immersive Reader isn’t available for this page. Try it on an article.');
    if (!reader) api.cmd('reader', tab.url);
    setReader(!reader);
  }
  function readAloud() {
    if (aloud === null) api.cmd('readAloud', tab.url);
    setAloud(aloud === null ? 0 : null);
  }
  const spoken = isFile ? (pdf?.body ?? '').split('\n').length : page.blocks.length;
  useEffect(() => {
    if (aloud === null) return;
    const id = setTimeout(() => setAloud(aloud + 1 < spoken ? aloud + 1 : null), 1800);
    return () => clearTimeout(id);
  }, [aloud, spoken]);
  function regroup(fn: (t: EdgeTab, i: number) => EdgeTab, groups = ed.groups) {
    setEd((e) => ({ ...e, ...arrange(e.tabs.map(fn), e.tab), groups }));
  }
  function addGroup(i: number) {
    const id = Math.max(0, ...(ed.groups ?? []).map((g) => g.id)) + 1;
    regroup((t, j) => (j === i ? { ...t, group: id, pinned: undefined } : t), [...(ed.groups ?? []), { id, name: '', color: GROUP_COLORS[(id - 1) % GROUP_COLORS.length] }]);
    setGroupEdit(id);
    api.cmd('tabGroup', 'new');
  }
  const patchGroup = (id: number, g: object) => setEd((e) => ({ ...e, groups: e.groups?.map((x) => (x.id === id ? { ...x, ...g } : x)) }));
  function pinTab(i: number) {
    api.cmd(ed.tabs[i].pinned ? 'unpinTab' : 'pinTab', ed.tabs[i].url);
    regroup((t, j) => (j === i ? { ...t, pinned: !t.pinned || undefined, group: undefined } : t));
  }
  function openProfile(p: boolean) {
    setFly(null);
    if (p === personal) return;
    api.cmd('profile', p ? 'personal' : 'work');
    const other = pc.wins.find((w) => w.app === 'edge' && !w.edge?.private && !!w.edge?.personal === p);
    if (other) api.focus(other.id);
    else api.open('edge', { edge: { tabs: [{ url: NEWTAB, back: [], fwd: [] }], tab: 0, ...(p ? { personal: true } : {}) } });
  }
  function capture(full: boolean) {
    setFly(null);
    api.cmd('webCapture', `${full ? 'full' : 'area'}|${tab.url}`);
    if (!full) return api.snip();
    const clip = { kind: 'image' as const, shows: [`Edge full page: ${page.title}`], at: NOW };
    api.set((p) => ({ ...p, clip, clipHistory: addClip(p.clipHistory, clip) }));
    api.say('The full page is on the clipboard as a picture. Paste it with Ctrl + V.');
  }
  function proKey(c: string): boolean {
    switch (c) {
      case 'Ctrl+S':
        if (isFile) savePdf();
        return true;
      case 'F9':
        toggleReader();
        return true;
      case 'Ctrl+Shift+U':
        readAloud();
        return true;
      case 'Ctrl+Shift+S':
        setFly('capture');
        return true;
      case 'Ctrl+Shift+A':
        setFly('tabs');
        return true;
    }
    return false;
  }

  /* ---------------------------------------------------------------- keys */

  const keyRef = useRef<(c: string) => boolean>(() => false);
  keyRef.current = (c: string) => {
    if (pro && proKey(c)) return true;
    switch (c) {
      case 'Ctrl+T':
        newTab();
        return true;
      case 'Ctrl+W':
        closeTab(tabIdx);
        return true;
      case 'Ctrl+Shift+T':
        reopen();
        return true;
      case 'Ctrl+Tab':
        setEd((e) => ({ ...e, tab: (e.tab + 1) % e.tabs.length }));
        return true;
      case 'Ctrl+D':
        addFav();
        return true;
      case 'Ctrl+Shift+B':
        toggleBar();
        return true;
      case 'Ctrl+Shift+O':
        setFly('favs');
        api.cmd('favourites');
        return true;
      case 'Ctrl+H':
        setFly('history');
        api.cmd('history');
        return true;
      case 'Ctrl+J':
        setFly('downloads');
        api.cmd('downloads');
        return true;
      case 'Ctrl+L':
      case 'Alt+D':
        setEditing(true);
        setTimeout(() => (addrRef.current?.focus(), addrRef.current?.select()), 10);
        api.cmd('addressFocus');
        return true;
      case 'Alt+Left':
        back();
        return true;
      case 'Alt+Right':
        fwd();
        return true;
      case 'F5':
      case 'Ctrl+R':
        refresh();
        return true;
      case 'Ctrl+F5':
      case 'Ctrl+Shift+R':
        refresh(true);
        return true;
      case 'Ctrl+F':
        setFindOpen(true);
        api.cmd('find');
        return true;
      case 'Ctrl+P':
        setDialog({ k: 'print', printer: pc.settings.printer });
        api.cmd('printDialog');
        return true;
      case 'Ctrl+Shift+N':
        api.open('edge', { edge: { tabs: [{ url: NEWTAB, back: [], fwd: [] }], tab: 0, private: true } });
        api.cmd('inprivate');
        return true;
      case 'Ctrl+Shift+Delete':
        setDialog({ k: 'clear', range: 'Last hour', kinds: ['history', 'cookies', 'cache'] });
        api.cmd('clearDialog');
        return true;
      case 'Ctrl+Plus':
      case 'Ctrl+Shift+Plus':
        zoom(z + 10);
        return true;
      case 'Ctrl+Minus':
        zoom(z - 10);
        return true;
      case 'Ctrl+0':
        zoom(null);
        return true;
      case 'Esc':
        setFly(null);
        setFindOpen(false);
        return true;
    }
    return false;
  };
  useEffect(() => {
    api.onKeys(win.id, (c) => keyRef.current(c));
    return () => api.onKeys(win.id, null);
  }, [win.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------------------------------------------- page */

  const cookieChoice = pc.edge.cookies[host];
  const blocks = tab.translated && page.english ? page.english : page.blocks;
  const fileEntry = isFile ? pc.fs[filePath(tab.url)] : undefined;

  function renderBlock(b: Block, i: number, go: (url: string) => void = nav): React.ReactNode {
    switch (b.t) {
      case 'h1':
        return <h1 key={i}>{b.text}</h1>;
      case 'h2':
        return <h2 key={i}>{b.text}</h2>;
      case 'p':
        return <p key={i}>{hl(b.text)}</p>;
      case 'note':
        return (
          <p key={i} className="eg-note">
            {b.text}
          </p>
        );
      case 'links':
        return (
          <ul key={i} className="eg-links">
            {b.items.map((l) => (
              <li key={l.text}>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (l.download) {
                      // The click would close the downloads list again.
                      e.stopPropagation();
                      download(l.download);
                    } else if (l.url) go(l.url);
                  }}
                >
                  {l.download ? '⬇ ' : ''}
                  {l.text}
                </a>
                {l.note && <span className="eg-small"> {l.note}</span>}
              </li>
            ))}
          </ul>
        );
      case 'result':
        return (
          <div key={i} className={`eg-result ${b.ad ? 'ad' : ''}`}>
            <div className="eg-display">
              {b.ad && <span className="eg-ad">Ad</span>}
              {b.display}
            </div>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                api.cmd('result', `${b.ad ? 'ad' : 'organic'}|${b.url}`);
                go(b.url);
              }}
            >
              {b.title}
            </a>
            <p>{b.text}</p>
          </div>
        );
      case 'tiles':
        return (
          <div key={i} className="eg-tiles">
            {b.items.map((t) => (
              <button key={t.text} type="button" style={{ background: t.color }} onClick={() => api.say(`Practice: ${t.text} would open here. Use the apps on the taskbar instead.`)}>
                {t.text}
              </button>
            ))}
          </div>
        );
      case 'newtab':
        return (
          <div key={i} className="eg-newtab">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const q = (new FormData(e.currentTarget).get('q') as string) ?? '';
                go(q);
              }}
            >
              <input name="q" placeholder="Search the web" aria-label="Search the web" onKeyDown={(e) => e.stopPropagation()} />
            </form>
            <div className="eg-quick">
              {[
                ['Factory intranet', INTRANET],
                ['Microsoft 365', OFFICE],
                ['Weather', WEATHER],
              ].map(([t, u]) => (
                <button key={u} type="button" onClick={() => nav(u)}>
                  <span aria-hidden>{t[0]}</span>
                  {t}
                </button>
              ))}
            </div>
          </div>
        );
      case 'weather':
        return (
          <div key={i} className="eg-weather">
            <h1>Colombo</h1>
            <div className="eg-temp">31°</div>
            <p>Showers this afternoon · Humidity 78% · Wind 14 km/h</p>
          </div>
        );
      case 'signin':
        return (
          <div key={i} className="eg-signin">
            <div className="eg-mslogo" aria-hidden>
              <i style={{ background: '#f25022' }} />
              <i style={{ background: '#7fba00' }} />
              <i style={{ background: '#00a4ef' }} />
              <i style={{ background: '#ffb900' }} />
            </div>
            <h2>Sign in</h2>
            {signinDone ? (
              <p>{b.fake ? 'Account verified! Your password has been updated.' : 'Practice page: nothing is sent.'}</p>
            ) : (
              <>
                <input placeholder="Email, phone or Skype" aria-label="Email" value={signinTyped} onChange={(e) => setSigninTyped(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    setSigninDone(true);
                    api.cmd(b.fake ? 'fakeSignin' : 'signin', host);
                  }}
                >
                  Next
                </button>
              </>
            )}
            <p className="eg-small">Practice page. Never type real passwords here.</p>
          </div>
        );
      case 'install':
        return (
          <div key={i} className="eg-install">
            ⚠ To view this manual you must install ManualDownloader. Your download will start automatically.
          </div>
        );
      case 'pdf':
        return null;
    }
  }

  const findTextRef = useRef('');
  const [findText, setFindText] = useState('');
  findTextRef.current = findText;
  function hl(text: string): React.ReactNode {
    const f = findText.trim();
    if (!findOpen || !f) return text;
    const parts = text.split(new RegExp(`(${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i'));
    return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
  }
  const findCount = (() => {
    const f = findText.trim().toLowerCase();
    if (!f) return 0;
    const all = blocks.map((b) => (b.t === 'result' ? `${b.title} ${b.text}` : 'text' in b ? b.text : 'items' in b ? b.items.map((x) => x.text).join(' ') : '')).join(' ').toLowerCase();
    return all.split(f).length - 1;
  })();

  const vertical = () => {
    setEd((e) => ({ ...e, vertical: !e.vertical }));
    api.cmd('verticalTabs', ed.vertical ? 'off' : 'on');
  };
  const tabMenu = (i: number, t: EdgeTab) => [
    { label: 'New tab to the right', onClick: () => newTab() },
    { label: 'Reload', onClick: () => refresh() },
    { label: 'Duplicate tab', onClick: () => (pro ? duplicate(i) : newTab(t.url)) },
    ...(pro
      ? [
          { label: t.pinned ? 'Unpin tab' : 'Pin tab', onClick: () => pinTab(i) },
          { label: 'Add tab to new group', onClick: () => addGroup(i) },
          ...(ed.groups ?? []).filter((g) => g.id !== t.group && ed.tabs.some((x) => x.group === g.id)).map((g) => ({ label: `Add tab to group: ${g.name || 'Unnamed'}`, onClick: () => (regroup((x, j) => (j === i ? { ...x, group: g.id, pinned: undefined } : x)), api.cmd('tabGroup', g.name)) })),
          ...(t.group ? [{ label: 'Remove from group', onClick: () => regroup((x, j) => (j === i ? { ...x, group: undefined } : x)) }] : []),
          { label: ed.vertical ? 'Turn off vertical tabs' : 'Turn on vertical tabs', onClick: vertical },
        ]
      : []),
    { sep: true, label: '' },
    { label: 'Close tab', onClick: () => closeTab(i) },
    { label: 'Reopen closed tab', onClick: reopen, disabled: !pc.edge.closed.length },
  ];
  /** One tab, with the name of its group before the first tab in it. */
  const tabEl = (t: EdgeTab, i: number) => {
    const g = t.group ? ed.groups?.find((x) => x.id === t.group) : undefined;
    const first = g && ed.tabs[i - 1]?.group !== t.group;
    const title = `${pageFor(t.url).title}${t.split ? ` | ${pageFor(t.split).title}` : ''}`;
    return (
      <Fragment key={i}>
        {first &&
          (groupEdit === g.id ? (
            <span className="eg-gedit" onClick={(e) => e.stopPropagation()}>
              <input
                autoFocus
                aria-label="Group name"
                placeholder="Name this group"
                value={g.name}
                onChange={(e) => patchGroup(g.id, { name: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') setGroupEdit(null);
                  e.stopPropagation();
                }}
                onBlur={(e) => !e.currentTarget.parentElement?.contains(e.relatedTarget as Node) && setGroupEdit(null)}
              />
              {GROUP_COLORS.map((c) => (
                <button key={c} type="button" className={g.color === c ? 'on' : ''} style={{ background: c }} aria-label={`Colour ${GROUP_COLORS.indexOf(c) + 1}`} onClick={() => patchGroup(g.id, { color: c })} />
              ))}
            </span>
          ) : (
            <button type="button" className="eg-group" style={{ background: g.color }} title="Click to collapse or expand, right-click to rename" onClick={() => patchGroup(g.id, { closed: !g.closed })} onContextMenu={(e) => api.menu(e, [{ label: 'Rename or recolour group', onClick: () => setGroupEdit(g.id) }, { label: 'Ungroup', onClick: () => regroup((x) => (x.group === g.id ? { ...x, group: undefined } : x)) }])}>
              {g.name || 'Unnamed group'}
            </button>
          ))}
        {!(g?.closed && i !== tabIdx) && (
          <div
            className={`eg-tab ${i === tabIdx ? 'on' : ''} ${t.pinned ? 'pin' : ''}`}
            style={g ? { boxShadow: `inset 0 -2px ${g.color}` } : undefined}
            role="tab"
            title={pro ? title : undefined}
            aria-selected={i === tabIdx}
            onClick={() => setEd((e) => ({ ...e, tab: i }))}
            onContextMenu={(e) => api.menu(e, tabMenu(i, t))}
          >
            <span className="eg-tabtitle">
              {t.pinned ? '📌 ' : ''}
              {title}
            </span>
            {!t.pinned && (
              <button type="button" aria-label="Close tab" title="Close tab (Ctrl + W)" onClick={(e) => (e.stopPropagation(), closeTab(i))}>
                ×
              </button>
            )}
          </div>
        )}
      </Fragment>
    );
  };

  const shownUrl = tab.url === NEWTAB ? '' : tab.url;
  const secure = tab.url.startsWith('https://');

  return (
    <div className={`eg ${priv ? 'eg-private' : ''}`} onClick={() => setFly(null)}>
      <div className="eg-tabs" role={pro && ed.vertical ? undefined : 'tablist'}>
        {priv && <span className="eg-privtag">InPrivate</span>}
        {pro && !priv && (
          <button type="button" className={`eg-prof ${personal ? 'me' : ''}`} aria-label={`Profile: ${personal ? 'Personal' : 'Work'}`} onClick={(e) => (e.stopPropagation(), setFly(fly === 'profile' ? null : 'profile'))}>
            {personal ? '🙂 Personal' : 'SS Work'}
          </button>
        )}
        {pro && (
          <button type="button" className="eg-tabact" aria-label="Tab actions menu" title="Tab actions" onClick={(e) => api.menu(e, [{ label: ed.vertical ? 'Turn off vertical tabs' : 'Turn on vertical tabs', onClick: vertical }, { label: 'Search tabs', onClick: () => setFly('tabs') }])}>
            ▾
          </button>
        )}
        {!(pro && ed.vertical) && ed.tabs.map(tabEl)}
        {(!pro || !ed.vertical) && (
          <button type="button" className="eg-newtab-btn" aria-label="New tab" title="New tab (Ctrl + T)" onClick={() => newTab()}>
            +
          </button>
        )}
        {pro && ed.vertical && <span className="eg-vtitle">{pageFor(tab.url).title}</span>}
      </div>
      <div className="eg-bar">
        <button type="button" aria-label="Back" title="Back (Alt + Left)" disabled={!tab.back.length} onClick={back}>
          ←
        </button>
        <button type="button" aria-label="Forward" disabled={!tab.fwd.length} onClick={fwd}>
          →
        </button>
        <button type="button" aria-label="Refresh" title="Refresh (F5)" onClick={() => refresh()}>
          ⟳
        </button>
        <div className={`eg-addr ${page.missing ? 'bad' : ''}`}>
          <span className="eg-lock" title={secure ? 'Connection is secure (encrypted). It doesn’t prove the site is who it says.' : isFile ? 'A file on this computer' : ''} aria-hidden>
            {secure ? '🔒' : isFile ? '📄' : 'ⓘ'}
          </span>
          <input
            ref={addrRef}
            aria-label="Address bar"
            placeholder="Search or enter web address"
            value={editing ? addr : shownUrl}
            onFocus={(e) => {
              setEditing(true);
              setAddr(shownUrl);
              e.currentTarget.select();
            }}
            onBlur={() => setEditing(false)}
            onChange={(e) => setAddr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                go(addr);
                e.currentTarget.blur();
              }
              if (e.key === 'Escape') e.currentTarget.blur();
            }}
          />
        </div>
        <button type="button" aria-label={favHere ? 'Edit favourite' : 'Add this page to favourites'} title="Add this page to favourites (Ctrl + D)" className={favHere ? 'on' : ''} onClick={(e) => (e.stopPropagation(), addFav())}>
          {favHere ? '★' : '☆'}
        </button>
        {pro && (
          <>
            {!isFile && tab.url !== NEWTAB && (
              <button type="button" aria-label="Immersive Reader" title="Enter Immersive Reader (F9)" className={reader ? 'on' : ''} onClick={toggleReader}>
                📖
              </button>
            )}
            {page.lang && (
              <button type="button" aria-label="Translate" title="Show translate options" onClick={() => (setTab((t) => ({ ...t, translated: !t.translated })), !tab.translated && api.cmd('translate', tab.url))}>
                文A
              </button>
            )}
            <button type="button" aria-label="Split screen" title="Split screen" className={tab.split || splitPick ? 'on' : ''} onClick={() => (tab.split ? (setTab((t) => ({ ...t, split: undefined })), api.cmd('split', 'off')) : setSplitPick(!splitPick))}>
              ◫
            </button>
          </>
        )}
        <button type="button" aria-label="Favourites" title="Favourites (Ctrl + Shift + O)" onClick={(e) => (e.stopPropagation(), setFly(fly === 'favs' ? null : 'favs'))}>
          ⭐
        </button>
        <button type="button" aria-label="Downloads" title="Downloads (Ctrl + J)" className={pc.edge.downloads.length ? 'dl' : ''} onClick={(e) => (e.stopPropagation(), setFly(fly === 'downloads' ? null : 'downloads'))}>
          ↓
        </button>
        <button type="button" aria-label="Settings and more" title="Settings and more" onClick={(e) => (e.stopPropagation(), setFly(fly === 'more' ? null : 'more'))}>
          ⋯
        </button>
      </div>
      {pc.edge.favBar && (
        <div className="eg-favbar" aria-label="Favourites bar">
          {favs.filter((f) => f.bar).length ? (
            favs
              .filter((f) => f.bar)
              .map((f) => (
                <button key={f.url} type="button" onClick={() => nav(f.url)}>
                  {f.title}
                </button>
              ))
          ) : (
            <span className="eg-small">For quick access, place your favourites here on the favourites bar.</span>
          )}
        </div>
      )}
      {findOpen && (
        <div className="eg-find">
          <input autoFocus aria-label="Find on page" placeholder="Find on page" value={findText} onChange={(e) => setFindText(e.target.value)} onKeyDown={(e) => (e.key === 'Escape' && setFindOpen(false), e.stopPropagation())} onBlur={() => findText && api.cmd('findText', findText)} />
          <span>{findText ? `${findCount ? 1 : 0}/${findCount}` : ''}</span>
          <button type="button" aria-label="Close find" onClick={() => setFindOpen(false)}>
            ×
          </button>
        </div>
      )}
      <div className={pro ? 'eg-mid' : 'eg-mid0'}>
      {pro && ed.vertical && (
        <div className="eg-vtabs" role="tablist" aria-label="Vertical tabs">
          {ed.tabs.map(tabEl)}
          <button type="button" className="eg-newtab-btn" aria-label="New tab" onClick={() => newTab()}>
            + New tab
          </button>
        </div>
      )}
      <div
        className={`eg-page ${reader ? 'reader' : ''}`}
        style={{ fontSize: `${((z / 100) * 14 * (reader ? 1.35 : 1)).toFixed(1)}px` }}
        onContextMenu={(e) =>
          pro &&
          api.menu(e, [
            { label: 'Back', disabled: !tab.back.length, onClick: back },
            { label: 'Refresh', onClick: () => refresh() },
            { sep: true, label: '' },
            { label: 'Read aloud', onClick: readAloud },
            { label: 'Web capture', onClick: () => setFly('capture') },
            { label: 'Create QR code for this page', disabled: isFile || tab.url === NEWTAB, onClick: () => (setFly('qr'), api.cmd('qr', tab.url)) },
          ])
        }
      >
        {page.lang && pro && (
          <div className="eg-trans" role="status">
            {tab.translated ? `Translated from ${page.lang} to English` : `This page is in ${page.lang}.`}
            <button type="button" onClick={() => (setTab((t) => ({ ...t, translated: !t.translated })), !tab.translated && api.cmd('translate', tab.url))}>
              {tab.translated ? 'Show original' : 'Translate to English'}
            </button>
          </div>
        )}
        {(reader || (aloud !== null && !isFile)) && (
          <div className="eg-readbar" role="toolbar" aria-label="Reading tools">
            <button type="button" onClick={readAloud}>
              {aloud === null ? '🔊 Read aloud' : '⏸ Stop reading'}
            </button>
            {reader && (
              <button type="button" onClick={toggleReader}>
                Exit Immersive Reader
              </button>
            )}
          </div>
        )}
        {isFile ? (
          <div className="eg-pdf">
            <div className="eg-pdfbar">
              <span>{baseName(filePath(tab.url))}</span>
              <button type="button" onClick={() => zoom(z - 10)} aria-label="Zoom out">
                −
              </button>
              <span>{z}%</span>
              <button type="button" onClick={() => zoom(z + 10)} aria-label="Zoom in">
                +
              </button>
              <button type="button" onClick={() => (setDialog({ k: 'print', printer: pc.settings.printer }), api.cmd('printDialog'))}>
                🖨 Print
              </button>
              {pro && fileEntry && (
                <>
                  <button type="button" aria-pressed={pen === 'hl'} className={pen === 'hl' ? 'on' : ''} onClick={() => setPen(pen === 'hl' ? null : 'hl')}>
                    🖍 Highlight
                  </button>
                  <button type="button" aria-pressed={pen === 'note'} className={pen === 'note' ? 'on' : ''} onClick={() => setPen(pen === 'note' ? null : 'note')}>
                    💬 Add comment
                  </button>
                  <button type="button" onClick={readAloud}>
                    {aloud === null ? '🔊 Read aloud' : '⏸ Stop reading'}
                  </button>
                  <button type="button" disabled={!tab.marks} title="Save (Ctrl + S)" onClick={savePdf}>
                    💾 Save
                  </button>
                  <span className="eg-small">{tab.marks ? 'Not saved' : pen ? 'Now click a line of text' : ''}</span>
                </>
              )}
            </div>
            {fileEntry ? (
              <div className="eg-pdfpage">
                <h2>{baseName(filePath(tab.url)).replace(/\.pdf$/i, '')}</h2>
                {pro ? (
                  (fileEntry.body ?? 'This is a PDF document.').split('\n').map((l, i) => {
                    const m = marks.find((x) => x.line === i);
                    return (
                      <div key={i} className="eg-line">
                        <p
                          className={`${m?.hl ? 'hl' : ''} ${aloud === i ? 'said' : ''} ${pen ? 'pen' : ''}`}
                          onClick={() => {
                            if (pen === 'hl') markLine(i, { hl: !m?.hl });
                            if (pen === 'note') setNoteAt({ line: i, text: m?.note ?? '' });
                          }}
                        >
                          {hl(l)}
                        </p>
                        {noteAt?.line === i ? (
                          <span className="eg-cmt">
                            <input autoFocus aria-label="Comment" placeholder="Type a comment" value={noteAt.text} onChange={(e) => setNoteAt({ line: i, text: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && (markLine(i, { note: noteAt.text.trim() || undefined }), setNoteAt(null), setPen(null))} />
                            <button type="button" aria-label="Save comment" onClick={() => (markLine(i, { note: noteAt.text.trim() || undefined }), setNoteAt(null), setPen(null))}>
                              ✓
                            </button>
                          </span>
                        ) : (
                          m?.note && <span className="eg-cmt">💬 {m.note}</span>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p>{hl(fileEntry.body ?? 'This is a PDF document.')}</p>
                )}
              </div>
            ) : (
              <p className="eg-missing">This file can’t be found. It may have been moved or deleted.</p>
            )}
          </div>
        ) : page.missing ? (
          <div className="eg-missing">
            <h2>Hmm… can’t reach this page</h2>
            <p>Check that the web address {host} is spelt correctly. In the practice web, try a search instead.</p>
          </div>
        ) : (
          <div className={`eg-site ${host.includes('bing.com') ? 'eg-serp' : ''}`}>
            {page.clutter && !reader && <div className="eg-clutter">{page.clutter[0]}</div>}
            {blocks.map((b, i) => (aloud === null ? renderBlock(b, i) : <div key={i} className={aloud === i ? 'said' : undefined}>{renderBlock(b, i)}</div>))}
            {page.clutter && !reader && page.clutter.slice(1).map((c) => <div key={c} className="eg-clutter">{c}</div>)}
          </div>
        )}
        {page.cookies && !cookieChoice && (
          <div className="eg-cookies" role="dialog" aria-label="Cookies">
            <p>We use cookies to run this site and, with your permission, to show ads and measure visits.</p>
            <button type="button" onClick={() => (api.set((p) => ({ ...p, edge: { ...p.edge, cookies: { ...p.edge.cookies, [host]: 'all' } } })), api.cmd('cookies', `all|${host}`))}>
              Accept all
            </button>
            <button type="button" onClick={() => (api.set((p) => ({ ...p, edge: { ...p.edge, cookies: { ...p.edge.cookies, [host]: 'necessary' } } })), api.cmd('cookies', `necessary|${host}`))}>
              Necessary only
            </button>
          </div>
        )}
        {page.scam && (
          <div className="eg-scam" role="alertdialog" aria-label="Security warning">
            <h1>⚠ WINDOWS SECURITY ALERT</h1>
            <p>Your PC is infected with 5 viruses! Your files and passwords are at risk.</p>
            <p className="eg-big">Call Microsoft Support now: +94 11 000 0000</p>
            <p>Do not close this window or restart your computer.</p>
            <button type="button" onClick={() => (api.cmd('scamClick'), api.say('Nothing happened… Scam pages want you to click or call. Close the tab instead.'))}>
              Scan now
            </button>
            <button type="button" onClick={() => (api.cmd('scamClick'), api.say('A real warning never asks you to call a number. Close the tab.'))}>
              Call support
            </button>
          </div>
        )}
      </div>

      {pro && splitPick && !tab.split && (
        <SplitPicker
          tabs={ed.tabs.filter((_, i) => i !== tabIdx)}
          onPick={(url) => {
            setTab((t) => ({ ...t, split: url }));
            setSplitPick(false);
            api.cmd('split', url);
          }}
        />
      )}
      {pro && tab.split && (
        <div className="eg-page eg-split" aria-label={`Split screen: ${pageFor(tab.split).title}`}>
          <div className="eg-splitbar">
            <span>{pageFor(tab.split).title}</span>
            <button type="button" aria-label="Close split screen" onClick={() => (setTab((t) => ({ ...t, split: undefined })), api.cmd('split', 'off'))}>
              ×
            </button>
          </div>
          <div className="eg-site">
            {tab.split.startsWith('file://') ? <p>{pc.fs[filePath(tab.split)]?.body ?? 'This is a PDF document.'}</p> : pageFor(tab.split).blocks.map((b, i) => renderBlock(b, i, (url) => setTab((t) => ({ ...t, split: url }))))}
          </div>
        </div>
      )}
      </div>

      {fly && (
        <div className={`eg-fly eg-fly-${fly}`} onClick={(e) => e.stopPropagation()}>
          {fly === 'profile' && (
            <>
              <h3>Profiles</h3>
              <button type="button" className="eg-flyitem" onClick={() => openProfile(false)}>
                {personal ? '' : '✓ '}Work · sam.silva@factory.example
              </button>
              <button type="button" className="eg-flyitem" onClick={() => openProfile(true)}>
                {personal ? '✓ ' : ''}Personal
              </button>
              <p className="eg-small">Each profile has its own favourites, passwords and history.</p>
            </>
          )}
          {fly === 'tabs' && (
            <TabSearch
              tabs={ed.tabs}
              closed={pc.edge.closed}
              onPick={(i) => (setEd((e) => ({ ...e, tab: i })), api.cmd('tabSearch', ed.tabs[i].url), setFly(null))}
              onReopen={(t) => {
                api.set((p) => ({ ...p, edge: { ...p.edge, closed: p.edge.closed.filter((x) => x !== t) } }));
                setEd((e) => ({ ...e, tabs: [...e.tabs, { ...t, group: undefined }], tab: e.tabs.length }));
                api.cmd('tabSearch', t.url);
                setFly(null);
              }}
              onClose={() => setFly(null)}
            />
          )}
          {fly === 'capture' && (
            <div className="eg-cap">
              <button type="button" onClick={() => capture(false)}>
                ▭ Capture area
              </button>
              <button type="button" onClick={() => capture(true)}>
                ⇕ Capture full page
              </button>
            </div>
          )}
          {fly === 'qr' && (
            <div className="eg-qr">
              <h3>Scan the QR code</h3>
              <Qr seed={tab.url} size={150} />
              <p className="eg-small">{tab.url}</p>
            </div>
          )}
          {fly === 'favs' && (
            <>
              <h3>Favourites</h3>
              <button type="button" className="eg-flylink" onClick={toggleBar}>
                {pc.edge.favBar ? 'Hide' : 'Show'} favourites bar (Ctrl + Shift + B)
              </button>
              {favs.length ? (
                favs.map((f) => (
                  <button key={f.url} type="button" className="eg-flyitem" onClick={() => nav(f.url)}>
                    ☆ {f.title}
                  </button>
                ))
              ) : (
                <p className="eg-small">No favourites yet. Press Ctrl + D to save a page.</p>
              )}
            </>
          )}
          {fly === 'history' && (
            <>
              <h3>History</h3>
              {!personal && pc.edge.history.length ? (
                pc.edge.history.slice(0, 15).map((h, i) => (
                  <button key={i} type="button" className="eg-flyitem" onClick={() => nav(h.url)}>
                    {h.title}
                    <span className="eg-small"> {hostOf(h.url)}</span>
                  </button>
                ))
              ) : (
                <p className="eg-small">Your browsing history is empty.</p>
              )}
            </>
          )}
          {fly === 'downloads' && (
            <>
              <h3>Downloads</h3>
              {pc.edge.downloads.length ? (
                pc.edge.downloads.slice(0, 8).map((d) => {
                  const exists = !!pc.fs[d.path];
                  return (
                    <div key={d.id} className="eg-dl">
                      <div className="eg-dlname">{d.name}</div>
                      {d.blocked ? (
                        <>
                          <div className="eg-warn">{d.name} isn’t commonly downloaded. Make sure you trust it before you open it.</div>
                          <button
                            type="button"
                            onClick={() => {
                              api.set((p) => {
                                const fs = { ...p.fs };
                                delete fs[d.path];
                                return { ...p, fs, edge: { ...p.edge, downloads: p.edge.downloads.filter((x) => x.id !== d.id) } };
                              });
                              api.cmd('deleteRisky', d.name);
                            }}
                          >
                            Delete
                          </button>
                          <button type="button" onClick={() => (api.set((p) => ({ ...p, edge: { ...p.edge, downloads: p.edge.downloads.map((x) => (x.id === d.id ? { ...x, blocked: false } : x)) } })), api.cmd('keepRisky', d.name))}>
                            Keep
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="eg-small">{exists ? `${fmtSize(d.size)} · Done` : 'Moved or deleted'}</div>
                          {exists && (
                            <>
                              <button type="button" className="eg-flylink" onClick={() => (api.openPath(d.path), api.cmd('openDownload', d.name), setFly(null))}>
                                Open file
                              </button>
                              <button
                                type="button"
                                className="eg-flylink"
                                title="Show in folder"
                                onClick={() => {
                                  api.open('explorer', { ex: { tabs: [{ path: 'Downloads', back: [], fwd: [] }], tab: 0, sel: [d.path], search: '' } });
                                  api.cmd('showInFolder', d.name);
                                  setFly(null);
                                }}
                              >
                                📁 Show in folder
                              </button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="eg-small">No downloads yet.</p>
              )}
            </>
          )}
          {fly === 'more' && (
            <div className="eg-more" role="menu">
              {(
                [
                  ['New tab', 'Ctrl+T', () => newTab()],
                  ['New window', 'Ctrl+N', () => (api.open('edge'), api.cmd('newWindow'))],
                  ['New InPrivate window', 'Ctrl+Shift+N', () => keyRef.current('Ctrl+Shift+N')],
                  ['Zoom in', 'Ctrl++', () => zoom(z + 10)],
                  ['Zoom out', 'Ctrl+-', () => zoom(z - 10)],
                  ['Favourites', 'Ctrl+Shift+O', () => setFly('favs')],
                  ['History', 'Ctrl+H', () => setFly('history')],
                  ['Downloads', 'Ctrl+J', () => setFly('downloads')],
                  ['Print', 'Ctrl+P', () => keyRef.current('Ctrl+P')],
                  ['Find on page', 'Ctrl+F', () => keyRef.current('Ctrl+F')],
                  ...(pro
                    ? ([
                        ['Web capture', 'Ctrl+Shift+S', () => setFly('capture')],
                        ['Read aloud', 'Ctrl+Shift+U', readAloud],
                      ] as [string, string, () => void][])
                    : []),
                  ['Clear browsing data', 'Ctrl+Shift+Delete', () => keyRef.current('Ctrl+Shift+Delete')],
                ] as [string, string, () => void][]
              ).map(([l, k, f]) => (
                <button key={l} type="button" role="menuitem" onClick={() => (setFly(null), f())}>
                  <span>{l}</span>
                  <kbd>{k}</kbd>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {dialog && (
        <div className="pc-dlg-back" onClick={() => setDialog(null)}>
          <div className="pc-dlg" role="dialog" aria-modal onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            {dialog.k === 'fav' && (
              <>
                <h3>Favourite added</h3>
                <label>
                  Name
                  <input value={dialog.name} onChange={(e) => setDialog({ ...dialog, name: e.target.value })} />
                </label>
                <label>
                  Folder
                  <select value={dialog.bar ? 'bar' : 'other'} onChange={(e) => setDialog({ ...dialog, bar: e.target.value === 'bar' })}>
                    <option value="bar">Favourites bar</option>
                    <option value="other">Other favourites</option>
                  </select>
                </label>
                <div className="pc-dlg-btns">
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      api.set((p) => ({ ...p, edge: { ...p.edge, favs: p.edge.favs.map((f) => (f.url === tab.url ? { ...f, title: dialog.name || f.title, bar: dialog.bar } : f)) } }));
                      setDialog(null);
                    }}
                  >
                    Done
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      api.set((p) => ({ ...p, edge: { ...p.edge, favs: p.edge.favs.filter((f) => f.url !== tab.url) } }));
                      api.cmd('unfavourite', tab.url);
                      setDialog(null);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </>
            )}
            {dialog.k === 'print' && (
              <>
                <h3>Print</h3>
                <label>
                  Printer
                  <select value={dialog.printer} onChange={(e) => setDialog({ ...dialog, printer: e.target.value })}>
                    {PRINTERS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Pages
                  <select defaultValue="All">
                    <option>All</option>
                  </select>
                </label>
                <div className="pc-dlg-btns">
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      if (dialog.printer === 'Save as PDF') {
                        const title = (isFile ? baseName(filePath(tab.url)).replace(/\.pdf$/i, '') : page.title).replace(/[\\/:*?"<>|]/g, '-');
                        setDialog({ k: 'save', name: title, folder: DOCS });
                      } else {
                        api.cmd('print', dialog.printer);
                        api.say(`Sent to ${dialog.printer}.`);
                        setDialog(null);
                      }
                    }}
                  >
                    {dialog.printer === 'Save as PDF' ? 'Save' : 'Print'}
                  </button>
                  <button type="button" onClick={() => setDialog(null)}>
                    Cancel
                  </button>
                </div>
              </>
            )}
            {dialog.k === 'save' && (
              <>
                <h3>Save As</h3>
                <label>
                  Save in
                  <select value={dialog.folder} onChange={(e) => setDialog({ ...dialog, folder: e.target.value })}>
                    <option value={DOCS}>Documents (OneDrive)</option>
                    <option value="Downloads">Downloads</option>
                    <option value="Desktop">Desktop</option>
                    {pc.fs['OneDrive/Documents/Training'] && <option value="OneDrive/Documents/Training">Documents › Training</option>}
                  </select>
                </label>
                <label>
                  File name
                  <input autoFocus value={dialog.name} onChange={(e) => setDialog({ ...dialog, name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && printSave()} />
                </label>
                <p className="pc-dlg-note">Save as type: PDF</p>
                <div className="pc-dlg-btns">
                  <button type="button" className="primary" onClick={printSave}>
                    Save
                  </button>
                  <button type="button" onClick={() => setDialog(null)}>
                    Cancel
                  </button>
                </div>
              </>
            )}
            {dialog.k === 'clear' && (
              <>
                <h3>Clear browsing data</h3>
                <label>
                  Time range
                  <select value={dialog.range} onChange={(e) => setDialog({ ...dialog, range: e.target.value })}>
                    {['Last hour', 'Last 24 hours', 'Last 7 days', 'All time'].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
                {CLEAR_KINDS.map(([k, l]) => (
                  <label key={k} className="pc-check">
                    <input type="checkbox" checked={dialog.kinds.includes(k)} onChange={(e) => setDialog({ ...dialog, kinds: e.target.checked ? [...dialog.kinds, k] : dialog.kinds.filter((x) => x !== k) })} />
                    {l}
                  </label>
                ))}
                <div className="pc-dlg-btns">
                  <button type="button" className="primary" disabled={!dialog.kinds.length} onClick={() => clearData(dialog.kinds, dialog.range)}>
                    Clear now
                  </button>
                  <button type="button" onClick={() => setDialog(null)}>
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
