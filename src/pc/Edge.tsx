/**
 * Microsoft Edge: tabs, back / forward / refresh, the address bar (web address or search),
 * favourites and the favourites bar, history, downloads, PDFs, printing and Save as PDF,
 * InPrivate windows, clearing browsing data, cookie banners, zoom and Find on page.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { Api } from './ctx';
import { baseName, fmtSize, NOW, uniqueName, DOCS, type EdgeTab, type Win, BAD_CHARS } from './model';
import { hostOf, looksLikeUrl, normalizeUrl, NEWTAB, pageFor, searchUrl, INTRANET, OFFICE, WEATHER, type Block, type DownloadSpec, type Page } from './sites';

type Flyout = null | 'favs' | 'history' | 'downloads' | 'more';
type Dialog = null | { k: 'fav'; name: string; bar: boolean } | { k: 'print'; printer: string } | { k: 'save'; name: string; folder: string } | { k: 'clear'; range: string; kinds: string[] };

const PRINTERS = ['Floor 2 printer', 'Save as PDF'];
const CLEAR_KINDS: [string, string][] = [
  ['history', 'Browsing history'],
  ['downloads', 'Download history'],
  ['cookies', 'Cookies and other site data'],
  ['cache', 'Cached images and files'],
];

const filePath = (url: string) => decodeURIComponent(url.replace(/^file:\/\/\//, ''));
export const fileUrl = (path: string) => `file:///${encodeURIComponent(path).replace(/%2F/g, '/')}`;

export default function Edge({ win, api }: { win: Win; api: Api }) {
  const { pc } = api;
  const ed = win.edge ?? { tabs: [{ url: NEWTAB, back: [], fwd: [] }], tab: 0 };
  const priv = !!ed.private;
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
  const host = isFile ? '' : hostOf(tab.url);

  useEffect(() => {
    if (!editing) setAddr(tab.url === NEWTAB ? '' : tab.url);
    setSigninDone(false);
    setSigninTyped('');
  }, [tab.url, tabIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const setEd = (fn: (e: NonNullable<Win['edge']>) => NonNullable<Win['edge']>) =>
    api.set((p) => ({ ...p, wins: p.wins.map((w) => (w.id === win.id ? { ...w, edge: fn(w.edge ?? ed) } : w)) }));
  const setTab = (fn: (t: EdgeTab) => EdgeTab) => setEd((e) => ({ ...e, tabs: e.tabs.map((t, i) => (i === tabIdx ? fn(t) : t)) }));

  function nav(url: string, how: 'link' | 'address' | 'search' = 'link') {
    const title = pageFor(url).title;
    setTab((t) => ({ url, back: [...t.back, t.url], fwd: [], zoom: t.zoom }));
    if (!priv) api.set((p) => ({ ...p, edge: { ...p.edge, history: [{ url, title }, ...p.edge.history].slice(0, 60) } }));
    api.cmd('visit', `${priv ? 'private:' : ''}${url}`);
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
    api.set((p) => ({ ...p, edge: { ...p.edge, closed: [t, ...p.edge.closed].slice(0, 10) } }));
    api.cmd('closeTab', t.url);
    if (ed.tabs.length === 1) return api.close(win.id);
    setEd((e) => ({ ...e, tabs: e.tabs.filter((_, j) => j !== i), tab: Math.max(0, e.tab > i || e.tab === e.tabs.length - 1 ? e.tab - 1 : e.tab) }));
  }
  function reopen() {
    const t = pc.edge.closed[0];
    if (!t) return api.say('There’s no closed tab to reopen.');
    api.set((p) => ({ ...p, edge: { ...p.edge, closed: p.edge.closed.slice(1) } }));
    setEd((e) => ({ ...e, tabs: [...e.tabs, t], tab: e.tabs.length }));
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

  const favHere = pc.edge.favs.find((f) => f.url === tab.url);
  function addFav() {
    if (tab.url === NEWTAB) return;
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

  /* ---------------------------------------------------------------- keys */

  const keyRef = useRef<(c: string) => boolean>(() => false);
  keyRef.current = (c: string) => {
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
  const blocks = page.blocks;
  const fileEntry = isFile ? pc.fs[filePath(tab.url)] : undefined;

  function renderBlock(b: Block, i: number): React.ReactNode {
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
                    if (l.download) download(l.download);
                    else if (l.url) nav(l.url);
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
                nav(b.url);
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

  const shownUrl = tab.url === NEWTAB ? '' : tab.url;
  const secure = tab.url.startsWith('https://');

  return (
    <div className={`eg ${priv ? 'eg-private' : ''}`} onClick={() => setFly(null)}>
      <div className="eg-tabs" role="tablist">
        {priv && <span className="eg-privtag">InPrivate</span>}
        {ed.tabs.map((t, i) => (
          <div
            key={i}
            className={`eg-tab ${i === tabIdx ? 'on' : ''}`}
            role="tab"
            aria-selected={i === tabIdx}
            onClick={() => setEd((e) => ({ ...e, tab: i }))}
            onContextMenu={(e) =>
              api.menu(e, [
                { label: 'New tab to the right', onClick: () => newTab() },
                { label: 'Reload', onClick: () => refresh() },
                { label: 'Duplicate tab', onClick: () => newTab(t.url) },
                { sep: true, label: '' },
                { label: 'Close tab', onClick: () => closeTab(i) },
                { label: 'Reopen closed tab', onClick: reopen, disabled: !pc.edge.closed.length },
              ])
            }
          >
            <span className="eg-tabtitle">{pageFor(t.url).title}</span>
            <button type="button" aria-label="Close tab" title="Close tab (Ctrl + W)" onClick={(e) => (e.stopPropagation(), closeTab(i))}>
              ×
            </button>
          </div>
        ))}
        <button type="button" className="eg-newtab-btn" aria-label="New tab" title="New tab (Ctrl + T)" onClick={() => newTab()}>
          +
        </button>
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
          {pc.edge.favs.filter((f) => f.bar).length ? (
            pc.edge.favs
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
      <div className="eg-page" style={{ fontSize: `${(z / 100) * 14}px` }}>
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
            </div>
            {fileEntry ? (
              <div className="eg-pdfpage">
                <h2>{baseName(filePath(tab.url)).replace(/\.pdf$/i, '')}</h2>
                <p>{hl(fileEntry.body ?? 'This is a PDF document.')}</p>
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
          <div className={`eg-site ${host.includes('bing.com') ? 'eg-serp' : ''}`}>{blocks.map(renderBlock)}</div>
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

      {fly && (
        <div className={`eg-fly eg-fly-${fly}`} onClick={(e) => e.stopPropagation()}>
          {fly === 'favs' && (
            <>
              <h3>Favourites</h3>
              <button type="button" className="eg-flylink" onClick={toggleBar}>
                {pc.edge.favBar ? 'Hide' : 'Show'} favourites bar (Ctrl + Shift + B)
              </button>
              {pc.edge.favs.length ? (
                pc.edge.favs.map((f) => (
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
              {pc.edge.history.length ? (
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
