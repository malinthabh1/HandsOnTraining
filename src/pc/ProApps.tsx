/**
 * Apps for Computer Skills Intermediate: Task Manager (Processes, Startup apps), Windows Security
 * and Outlook with messages to sort into real ones and phishing.
 */
import { useEffect, useState } from 'react';
import type React from 'react';
import type { Api } from './ctx';
import { APP_INFO, baseName, folderLabel, parentOf, removeTree, stem, type AppKey, type PcState } from './model';
import { setPro } from './ProDesk';

/* ---------------------------------------------------------------- Task Manager */

export interface Proc {
  id: string;
  name: string;
  app?: AppKey;
  cpu: number;
  mem: number;
  /** Part of Windows: don't end it */
  system?: boolean;
  frozen?: boolean;
}

const LOAD: Partial<Record<AppKey, [number, number]>> = { edge: [6, 1450], teams: [4, 820], outlook: [1, 410], word: [1, 260], excel: [1, 240], explorer: [1, 120], settings: [0, 90] };

/** What's running: the open apps, and some of Windows itself. */
export function procsOf(pc: PcState): Proc[] {
  const out: Proc[] = [];
  const seen = new Set<string>();
  for (const w of pc.wins) {
    if (w.app === 'taskmgr') continue;
    const file = w.file ? ` – ${stem(baseName(w.file))}` : '';
    const id = w.app + file;
    if (seen.has(id)) continue;
    seen.add(id);
    const [cpu, mem] = w.frozen ? [38, 640] : (LOAD[w.app] ?? [0, 60]);
    out.push({ id, app: w.app, name: `${APP_INFO[w.app].name}${w.app === 'edge' ? ' (24)' : ''}${file}`, cpu, mem, frozen: w.frozen });
  }
  out.push(
    { id: '#av', name: 'Antimalware Service Executable', cpu: 2, mem: 190, system: true },
    { id: '#dwm', name: 'Desktop Window Manager', cpu: 1, mem: 95, system: true },
    { id: '#sys', name: 'System', cpu: 0, mem: 20, system: true },
  );
  return out;
}

const IMPACT: Record<string, string> = { 'Microsoft Teams': 'High', OneDrive: 'Medium', 'Windows Security notification icon': 'Low', 'Music Player': 'High', 'Game Launcher': 'High' };

export function TaskManager({ api }: { api: Api }) {
  const { pc } = api;
  const pro = pc.pro!;
  const [page, setPage] = useState<'proc' | 'startup'>('proc');
  const [sort, setSort] = useState<'name' | 'cpu' | 'mem'>('name');
  const [sel, setSel] = useState<string | null>(null);
  const [ssel, setSsel] = useState<string | null>(null);
  const list = procsOf(pc).sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort]));
  const cur = list.find((p) => p.id === sel);
  const tot = (k: 'cpu' | 'mem') => list.reduce((n, p) => n + p[k], 0);
  const end = () => {
    if (!cur) return;
    if (cur.system) return api.say('That’s part of Windows. Don’t end processes you don’t recognise: ask IT.');
    api.set((p) => ({ ...p, wins: p.wins.filter((w) => !(w.app === cur.app && (w.file ? `${w.app} – ${stem(baseName(w.file))}` : w.app) === cur.id)) }));
    api.cmd('endTask', cur.id);
    setSel(null);
  };
  const by = (k: 'name' | 'cpu' | 'mem') => {
    setSort(k);
    api.cmd('taskSort', k);
  };
  return (
    <div className="tk">
      <aside className="tk-nav">
        <button type="button" className={page === 'proc' ? 'on' : ''} onClick={() => setPage('proc')}>
          ▦ Processes
        </button>
        <button type="button" className={page === 'startup' ? 'on' : ''} onClick={() => (setPage('startup'), api.cmd('taskStartup'))}>
          ⏱ Startup apps
        </button>
      </aside>
      <main className="tk-main">
        <header>
          <h2>{page === 'proc' ? 'Processes' : 'Startup apps'}</h2>
          {page === 'proc' ? (
            <button type="button" disabled={!cur} onClick={end}>
              ⊘ End task
            </button>
          ) : (
            <button
              type="button"
              disabled={!ssel}
              onClick={() => {
                const on = !pro.startup[ssel!];
                setPro(api, (p) => ({ startup: { ...p.startup, [ssel!]: on } }));
                api.cmd('startup', `${ssel}=${on}`);
              }}
            >
              {ssel && !pro.startup[ssel] ? '✓ Enable' : '⊘ Disable'}
            </button>
          )}
        </header>
        {page === 'proc' ? (
          <table>
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => by('name')}>
                    Name{sort === 'name' ? ' ▴' : ''}
                  </button>
                </th>
                <th>Status</th>
                <th>
                  <button type="button" aria-label="Sort by CPU" onClick={() => by('cpu')}>
                    <b>{tot('cpu')}%</b> CPU{sort === 'cpu' ? ' ▾' : ''}
                  </button>
                </th>
                <th>
                  <button type="button" aria-label="Sort by Memory" onClick={() => by('mem')}>
                    <b>{Math.round((tot('mem') + 2600) / 82)}%</b> Memory{sort === 'mem' ? ' ▾' : ''}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className={sel === p.id ? 'sel' : ''} aria-selected={sel === p.id} onClick={() => setSel(p.id)} onContextMenu={(e) => (setSel(p.id), api.menu(e, [{ label: 'End task', onClick: () => (p.system ? api.say('That’s part of Windows. Don’t end processes you don’t recognise: ask IT.') : (api.set((x) => ({ ...x, wins: x.wins.filter((w) => !(w.app === p.app && (w.file ? `${w.app} – ${stem(baseName(w.file))}` : w.app) === p.id)) })), api.cmd('endTask', p.id))) }]))}>
                  <td>{p.name}</td>
                  <td>{p.frozen ? 'Not responding' : ''}</td>
                  <td className={p.cpu >= 20 ? 'hot' : p.cpu >= 4 ? 'warm' : ''}>{p.cpu}%</td>
                  <td className={p.mem >= 1000 ? 'hot' : p.mem >= 500 ? 'warm' : ''}>{p.mem.toLocaleString('en-GB')} MB</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Startup impact</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(pro.startup).map(([n, on]) => (
                <tr key={n} className={ssel === n ? 'sel' : ''} aria-selected={ssel === n} onClick={() => setSsel(n)}>
                  <td>{n}</td>
                  <td>{on ? 'Enabled' : 'Disabled'}</td>
                  <td>{on ? IMPACT[n] : 'None'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}

/* ---------------------------------------------------------------- Windows Security */

export function SecurityApp({ api }: { api: Api }) {
  const { pc } = api;
  const pro = pc.pro!;
  const win = pc.wins.find((w) => w.app === 'security');
  const at = win?.settings?.page ?? 'home';
  const [page, target] = at.split('|');
  const [scan, setScan] = useState<null | { what: string; done: boolean; found: string[] }>(null);
  const go = (p: string) => api.set((x) => ({ ...x, wins: x.wins.map((w) => (w.id === win?.id ? { ...w, settings: { page: p } } : w)) }));
  const start = (what: string) => {
    setScan({ what, done: false, found: [] });
    api.cmd('scan', what);
  };
  // A file sent here by "Scan with Microsoft Defender" is scanned straight away.
  useEffect(() => {
    if (page === 'virus' && target) start(target);
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!scan || scan.done) return;
    const id = setTimeout(() => {
      const all = Object.keys(pc.fs).filter((p) => pc.fs[p].threat);
      setScan({ ...scan, done: true, found: scan.what === 'quick' ? all : all.filter((p) => p === scan.what || p.startsWith(scan.what + '/')) });
    }, 1300);
    return () => clearTimeout(id);
  }, [scan]); // eslint-disable-line react-hooks/exhaustive-deps
  const remove = () => {
    if (!scan) return;
    const found = scan.found;
    api.set((p) => ({ ...p, fs: found.reduce((fs, f) => removeTree(fs, f), p.fs) }));
    api.cmd('threatRemoved', found.map(baseName).join('|'));
    setScan({ ...scan, found: [] });
    api.say('Threat removed. It’s in quarantine, where it can’t run.');
  };
  const toggle = (label: string, on: boolean, f: (v: boolean) => void) => (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`st-toggle ${on ? 'on' : ''}`} onClick={() => f(!on)}>
      <span />
      <em>{on ? 'On' : 'Off'}</em>
    </button>
  );
  const protect = (v: boolean) => (api.set((p) => ({ ...p, settings: { ...p.settings, protection: v } })), api.cmd('setting', `protection=${v}`));
  const tiles: [string, string, boolean, string][] = [
    ['virus', 'Virus & threat protection', pc.settings.protection, pc.settings.protection ? 'No action needed.' : 'Real-time protection is off.'],
    ['account', 'Account protection', true, 'No action needed.'],
    ['firewall', 'Firewall & network protection', pro.firewall, pro.firewall ? 'No action needed.' : 'Firewall is off.'],
    ['browser', 'App & browser control', pro.smartscreen, pro.smartscreen ? 'No action needed.' : 'SmartScreen is off.'],
    ['device', 'Device security', true, 'Device encryption is on.'],
  ];
  return (
    <div className="se">
      {page !== 'home' && (
        <button type="button" className="se-back" onClick={() => go('home')}>
          ← Security at a glance
        </button>
      )}
      {page === 'home' ? (
        <>
          <h2>Security at a glance</h2>
          <p>See what’s happening with the security and health of your device and take any actions needed.</p>
          <div className="se-tiles">
            {tiles.map(([k, l, good, note]) => (
              <button key={k} type="button" onClick={() => go(k)} className={good ? 'ok' : 'bad'}>
                <i aria-hidden>{good ? '✓' : '!'}</i>
                <b>{l}</b>
                <span>{note}</span>
              </button>
            ))}
          </div>
        </>
      ) : page === 'virus' ? (
        <>
          <h2>Virus & threat protection</h2>
          {scan && !scan.done ? (
            <div className="se-scan">
              <div className="pc-spinner" aria-hidden /> Scanning {scan.what === 'quick' ? 'this device' : baseName(scan.what)}…
            </div>
          ) : scan?.found.length ? (
            <div className="se-threat">
              <b>Threats found</b>
              {scan.found.map((f) => (
                <p key={f}>
                  {pc.fs[f]?.threat} · Severe
                  <br />
                  <span className="pc-small">
                    {folderLabel(parentOf(f))} › {baseName(f)}
                  </span>
                </p>
              ))}
              <button type="button" className="primary" onClick={remove}>
                Start actions
              </button>
            </div>
          ) : (
            <p>{scan ? 'No current threats. Last scan: just now.' : 'No current threats.'}</p>
          )}
          <button type="button" className="se-btn" disabled={!!scan && !scan.done} onClick={() => start('quick')}>
            Quick scan
          </button>
          <h3>Real-time protection</h3>
          {toggle('Real-time protection', pc.settings.protection, protect)}
        </>
      ) : page === 'firewall' ? (
        <>
          <h2>Firewall & network protection</h2>
          <p>Who and what can access your networks.</p>
          <h3>Microsoft Defender Firewall</h3>
          {toggle('Microsoft Defender Firewall', pro.firewall, (v) => (setPro(api, { firewall: v }), api.cmd('firewall', v ? 'on' : 'off')))}
        </>
      ) : page === 'browser' ? (
        <>
          <h2>App & browser control</h2>
          <p>App protection and online security.</p>
          <h3>SmartScreen for Microsoft Edge</h3>
          {toggle('SmartScreen for Microsoft Edge', pro.smartscreen, (v) => (setPro(api, { smartscreen: v }), api.cmd('smartscreen', v ? 'on' : 'off')))}
        </>
      ) : (
        <>
          <h2>{page === 'device' ? 'Device security' : 'Account protection'}</h2>
          <p>{page === 'device' ? 'Device encryption is on: if the laptop is lost, nobody can read its files.' : 'Your account is protected. Windows Hello is in Settings › Accounts › Sign-in options.'}</p>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Outlook */

/** A picture of a QR code (it doesn't scan). */
export function Qr({ seed, size = 110 }: { seed: string; size?: number }) {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 21;
  const cells: React.ReactNode[] = [];
  const eye = (x: number, y: number) => [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      h = (h * 1103515245 + 12345) >>> 0;
      if (!eye(x, y) && (h >> 16) & 1) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />);
    }
  const mark = (x: number, y: number) => (
    <g key={`e${x}${y}`}>
      <rect x={x} y={y} width={7} height={7} />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} role="img" aria-label="QR code" style={{ background: '#fff' }}>
      {cells}
      {mark(0, 0)}
      {mark(n - 7, 0)}
      {mark(0, n - 7)}
    </svg>
  );
}

export function MailApp({ api }: { api: Api }) {
  const { pc } = api;
  const mail = pc.pro!.mail;
  const list = mail.filter((m) => !m.state);
  const [id, setId] = useState<string | null>(null);
  const cur = list.find((m) => m.id === id);
  const put = (state: 'reported' | 'deleted') => {
    if (!cur) return;
    setPro(api, (p) => ({ mail: p.mail.map((m) => (m.id === cur.id ? { ...m, state } : m)) }));
    api.cmd(state === 'reported' ? 'mailReport' : 'mailDelete', cur.id);
    if (state === 'reported') api.say('Reported as phishing and moved out of your inbox.');
    setId(null);
  };
  return (
    <div className="ml">
      <div className="ml-bar">
        <button type="button" disabled={!cur} onClick={() => put('reported')}>
          🛡 Report phishing
        </button>
        <button type="button" disabled={!cur} onClick={() => put('deleted')}>
          🗑 Delete
        </button>
        {mail.some((m) => m.state) && (
          <button type="button" onClick={() => (setPro(api, (p) => ({ mail: p.mail.map((m) => ({ ...m, state: undefined })) })), api.cmd('mailRestore'))}>
            ↶ Move all back to Inbox
          </button>
        )}
      </div>
      <div className="ml-list">
        <h3>Inbox</h3>
        {list.map((m) => (
          <button key={m.id} type="button" className={id === m.id ? 'on' : ''} onClick={() => (setId(m.id), api.cmd('mailOpen', m.id))}>
            <b>{m.from}</b>
            <span>{m.subject}</span>
            <em>{m.at}</em>
          </button>
        ))}
        {!list.length && <p className="pc-small">Nothing in your inbox.</p>}
      </div>
      <article className="ml-read">
        {cur ? (
          <>
            <h2>{cur.subject}</h2>
            <p className="ml-from">
              <span className="pc-avatar small">{cur.from[0]}</span>
              <span>
                <b>{cur.from}</b> &lt;{cur.addr}&gt;
              </span>
            </p>
            {cur.body.map((b) => (
              <p key={b}>{b}</p>
            ))}
            {cur.qr && <Qr seed={cur.id} />}
            {cur.link && (
              <p>
                <button type="button" className="ml-link" title={cur.link.url} onClick={() => (api.cmd('mailLink', cur.id), api.openUrl(cur.link!.url))}>
                  {cur.link.text}
                </button>
                <span className="ml-url">Link goes to: {cur.link.url}</span>
              </p>
            )}
          </>
        ) : (
          <p className="pc-small">Select a message to read it.</p>
        )}
      </article>
    </div>
  );
}
