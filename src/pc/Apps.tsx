/**
 * The smaller apps of the practice computer: Settings, Teams, and simple windows for files
 * opened in Word, Excel, PowerPoint, Photos and Notepad (with a broken file to report), plus
 * Outlook, Calculator and the Snipping Tool.
 */
import { useEffect, useRef, useState } from 'react';
import type { Api } from './ctx';
import { APP_INFO, baseName, NOW, type ChatMsg, type PcState, type Win } from './model';
import { setPro } from './ProDesk';
import SettingsPro, { isProPage, proHit, proTitle } from './SettingsPro';

/* ---------------------------------------------------------------- Settings */

const NAV: [string, string, string][] = [
  ['system', 'System', '🖥'],
  ['bluetooth', 'Bluetooth & devices', '᛫'],
  ['network', 'Network & internet', '📶'],
  ['personal', 'Personalisation', '🎨'],
  ['accessibility', 'Accessibility', '♿'],
  ['privacy', 'Privacy & security', '🛡'],
  ['update', 'Windows Update', '⟳'],
];

/** Settings on a Computer Skills Intermediate computer also has Apps and Accounts. */
const PRO_NAV: typeof NAV = [...NAV.slice(0, 4), ['apps', 'Apps', '▦'], ['accounts', 'Accounts', '👤'], ...NAV.slice(4)];

const PAGE_TITLE: Record<string, string> = {
  system: 'System',
  'system/display': 'System › Display',
  'system/sound': 'System › Sound',
  bluetooth: 'Bluetooth & devices',
  'bluetooth/printers': 'Bluetooth & devices › Printers & scanners',
  network: 'Network & internet',
  personal: 'Personalisation',
  accessibility: 'Accessibility',
  privacy: 'Privacy & security',
  'privacy/security': 'Privacy & security › Windows Security',
  update: 'Windows Update',
};

export const pageTitle = (p: string) => PAGE_TITLE[p] ?? proTitle(p) ?? 'Settings';

const SPEAKERS = ['Speakers (Realtek Audio)', 'Headphones (USB Headset)'];
const MICS = ['Microphone Array (Realtek Audio)', 'Headset microphone (USB Headset)'];
const PRINTERS = ['Floor 2 printer', 'Microsoft Print to PDF'];

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`st-toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <span />
      <em>{on ? 'On' : 'Off'}</em>
    </button>
  );
}

export function SettingsApp({ win, api }: { win: Win; api: Api }) {
  const { pc } = api;
  const s = pc.settings;
  const page = win.settings?.page ?? 'system';
  const proPage = !!pc.pro && isProPage(page);
  const [q, setQ] = useState('');
  const go = (p: string) => {
    api.set((x) => ({ ...x, wins: x.wins.map((w) => (w.id === win.id ? { ...w, settings: { page: p } } : w)) }));
    api.cmd('settingsPage', p);
  };
  const put = <K extends keyof PcState['settings']>(k: K, v: PcState['settings'][K]) => {
    api.set((x) => ({ ...x, settings: { ...x.settings, [k]: v } }));
    api.cmd('setting', `${k}=${v}`);
  };
  const row = (label: string, note: string, ctl: React.ReactNode) => (
    <div className="st-row">
      <div>
        <div className="st-label">{label}</div>
        {note && <div className="st-note">{note}</div>}
      </div>
      <div>{ctl}</div>
    </div>
  );
  const link = (label: string, note: string, to: string) => (
    <button type="button" className="st-row st-link" onClick={() => go(to)}>
      <div>
        <div className="st-label">{label}</div>
        <div className="st-note">{note}</div>
      </div>
      <span aria-hidden>›</span>
    </button>
  );
  const search = (t: string) => {
    const v = t.toLowerCase();
    const more = pc.pro ? proHit(v) : null;
    if (more) return go(more);
    const hit = /display|scale|text size|brightness|night/.test(v)
      ? 'system/display'
      : /sound|volume|micro|speaker/.test(v)
        ? 'system/sound'
        : /print|scanner/.test(v)
          ? 'bluetooth/printers'
          : /bluetooth|mouse/.test(v)
            ? 'bluetooth'
            : /wi-?fi|network|airplane|internet/.test(v)
              ? 'network'
              : /update/.test(v)
                ? 'update'
                : /virus|security|antivirus|defender/.test(v)
                  ? 'privacy/security'
                  : null;
    if (hit) go(hit);
    else api.say(`No settings found for “${t}”.`);
  };

  return (
    <div className="st">
      <aside className="st-nav">
        <div className="st-user">
          <span className="pc-avatar">SS</span>
          <div>
            <b>Sam Silva</b>
            <div className="st-note">sam.silva@factory.example</div>
          </div>
        </div>
        <input
          className="st-search"
          placeholder="Find a setting"
          aria-label="Find a setting"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && q.trim()) search(q);
          }}
        />
        {(pc.pro ? PRO_NAV : NAV).map(([k, l, i]) => (
          <button key={k} type="button" className={page.split('/')[0] === k ? 'on' : ''} onClick={() => go(k)}>
            <span aria-hidden>{i}</span> {l}
          </button>
        ))}
      </aside>
      <main className="st-main">
        <h2>{pageTitle(page)}</h2>
        {proPage && <SettingsPro page={page} api={api} go={go} row={row} link={link} />}
        {page === 'system' && !proPage && (
          <>
            {link('Display', 'Monitors, brightness, night light, scale', 'system/display')}
            {link('Sound', 'Volume levels, output, input, sound devices', 'system/sound')}
            {row('Notifications', 'Alerts from apps and system', <span className="st-note">On</span>)}
            {row('Storage', 'Local Disk (C:) 142 GB free of 237 GB', <span />)}
            {row('About', 'Device name FAC-LAP-0215 · Windows 11 Pro', <span />)}
          </>
        )}
        {page === 'system/display' && (
          <>
            {row('Brightness', '', <input type="range" min={0} max={100} value={s.brightness} aria-label="Brightness" onChange={(e) => put('brightness', Number(e.target.value))} />)}
            {row('Night light', 'Use warmer colours to help you sleep', <Toggle on={s.nightLight} label="Night light" onChange={(v) => put('nightLight', v)} />)}
            {row(
              'Scale',
              'Change the size of text, apps and other items',
              <select value={s.scale} aria-label="Scale" onChange={(e) => put('scale', Number(e.target.value))}>
                {[100, 125, 150, 175].map((n) => (
                  <option key={n} value={n}>
                    {n}%{n === 100 ? ' (Recommended)' : ''}
                  </option>
                ))}
              </select>,
            )}
            {row('Multiple displays', 'Connect a second screen with HDMI, then choose Detect', <button type="button" onClick={() => (api.cmd('detectDisplay'), api.say('Didn’t detect another display.'))}>Detect</button>)}
          </>
        )}
        {page === 'system/sound' && (
          <>
            <h3>Output</h3>
            {row(
              'Choose where to play sound',
              '',
              <select value={s.speaker} aria-label="Output device" onChange={(e) => put('speaker', e.target.value)}>
                {SPEAKERS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>,
            )}
            {row('Volume', '', <input type="range" min={0} max={100} value={s.volume} aria-label="Volume" onChange={(e) => put('volume', Number(e.target.value))} />)}
            <h3>Input</h3>
            {row(
              'Choose a device for speaking or recording',
              'Teams calls use this microphone',
              <select value={s.mic} aria-label="Input device" onChange={(e) => put('mic', e.target.value)}>
                {MICS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>,
            )}
          </>
        )}
        {page === 'bluetooth' && (
          <>
            {row('Bluetooth', 'Discoverable as “FAC-LAP-0215”', <Toggle on={s.bluetooth} label="Bluetooth" onChange={(v) => put('bluetooth', v)} />)}
            {row('Mouse', 'USB receiver · Connected', <span />)}
            {link('Printers & scanners', 'Preferences, troubleshoot', 'bluetooth/printers')}
          </>
        )}
        {page === 'bluetooth/printers' && !proPage && (
          <>
            {PRINTERS.map((p) =>
              row(
                p,
                s.printer === p ? 'Default' : '',
                s.printer === p ? <span className="st-note">✓ Default</span> : <button type="button" onClick={() => put('printer', p)}>Set as default</button>,
              ),
            )}
          </>
        )}
        {page === 'network' && (
          <>
            {row('Wi-Fi', s.wifi && !s.airplane ? 'Connected, secured · Factory-Staff' : 'Not connected', <Toggle on={s.wifi} label="Wi-Fi" onChange={(v) => put('wifi', v)} />)}
            {row('Airplane mode', 'Stop all wireless communication', <Toggle on={s.airplane} label="Airplane mode" onChange={(v) => put('airplane', v)} />)}
            {row('Ethernet', 'Not connected (plug in a network cable)', <span />)}
          </>
        )}
        {page === 'personal' && <p className="st-note">Background, colours and themes may be set by IT on work computers.</p>}
        {page === 'accessibility' && !proPage && (
          <>
            {row('Text size', 'Make text bigger: System › Display › Scale', <button type="button" onClick={() => go('system/display')}>Open</button>)}
            {row('Magnifier', 'Windows + Plus zooms in', <span />)}
            {row('Narrator', 'Reads the screen aloud: Ctrl + Windows + Enter', <span />)}
          </>
        )}
        {page === 'privacy' && (
          <>
            {link('Windows Security', 'Antivirus, browser, firewall and network protection', 'privacy/security')}
            {row('Location', 'Managed by your organisation', <span />)}
          </>
        )}
        {page === 'privacy/security' && !proPage && (
          <>
            <div className={`st-status ${s.protection ? 'ok' : 'bad'}`}>{s.protection ? '✓ Your device is being protected.' : '✕ Real-time protection is off, leaving your device vulnerable.'}</div>
            {row('Real-time protection', 'Finds and stops malware from installing or running on your device', <Toggle on={s.protection} label="Real-time protection" onChange={(v) => put('protection', v)} />)}
            {row('Firewall & network protection', 'On', <span />)}
          </>
        )}
        {page === 'update' && !proPage &&
          (s.updates === 'pending' ? (
            <>
              <div className="st-status warn">⟳ Restart required</div>
              {row('2026-11 Cumulative Update for Windows 11', 'Security fixes. Your device will restart to finish installing.', <button type="button" className="primary" onClick={() => (api.cmd('updateRestart'), api.power('restart'))}>Restart now</button>)}
            </>
          ) : (
            <>
              <div className="st-status ok">✓ You’re up to date</div>
              {row('Last checked: today, 09:30', '', <button type="button" onClick={() => (api.cmd('checkUpdates'), api.say('You’re up to date.'))}>Check for updates</button>)}
            </>
          ))}
      </main>
    </div>
  );
}

/* ---------------------------------------------------------------- Teams */

export const CHATS: { id: string; name: string; note: string }[] = [
  { id: 'it', name: 'IT Help Desk', note: 'Message us with a screenshot' },
  { id: 'line', name: 'Line supervisors', note: 'Group chat · 8 people' },
  { id: 'rania', name: 'Rania Fernando', note: 'Production planner' },
];

/** A stranger's chat that pretends to be IT (Computer Skills Intermediate). */
const CALLER = { id: 'caller', name: 'IT Support (External)', note: 'helpdesk@micros0ft-support.com' };
const CALLER_SAYS: ChatMsg[] = [
  { from: 'IT Support (External)', text: 'Hello, this is IT Support. We found a problem with your account.', at: NOW },
  { from: 'IT Support (External)', text: 'Please send me the 6-digit code on your phone now, or your account will be locked.', at: NOW },
];

export function Teams({ win, api }: { win: Win; api: Api }) {
  const { pc } = api;
  const [chat, setChat] = useState('it');
  const [text, setText] = useState('');
  const [image, setImage] = useState<string[] | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caller = pc.pro?.caller;
  const chats = caller ? [CALLER, ...CHATS] : CHATS;
  const msgs: ChatMsg[] = [...(chat === CALLER.id ? CALLER_SAYS : []), ...(pc.teams.chats[chat] ?? [])];
  const blocked = chat === CALLER.id && caller === 'blocked';

  function send() {
    if (!text.trim() && !image) return;
    if (chat === CALLER.id) api.cmd('callerReply', text.trim());
    const mine: ChatMsg = { from: 'me', text: text.trim(), ...(image ? { image } : {}), at: NOW };
    const reply: ChatMsg | null = chat === 'it' ? { from: 'IT Help Desk', text: caller === 'blocked' && !image ? 'Thanks Sam. That wasn’t us: we never ask for codes. We’ll warn everyone.' : image ? 'Thanks Sam, the screenshot helps. Ticket 4821 is open and we’ll look at it shortly.' : 'Thanks Sam. Can you send a screenshot of what you see? Windows + Shift + S, then Ctrl + V here.', at: NOW } : null;
    api.set((p) => ({ ...p, teams: { chats: { ...p.teams.chats, [chat]: [...(p.teams.chats[chat] ?? []), mine, ...(reply ? [reply] : [])] } } }));
    api.cmd('teamsSend', `${chat}|${image ? 'image' : 'text'}|${text.trim()}`);
    setText('');
    setImage(null);
  }

  const keyRef = useRef<(c: string) => boolean>(() => false);
  keyRef.current = (c: string) => {
    if (c === 'Ctrl+V') {
      const clip = pc.clip;
      if (clip?.kind === 'image') {
        setImage(clip.shows);
        api.cmd('pasteImage', `teams:${chat}`);
      } else if (clip?.kind === 'text') setText((t) => t + clip.text);
      else if (clip?.kind === 'files') api.say('Practice: attach files with the paper clip in real Teams.');
      else api.say('The clipboard is empty. Take a screenshot first: Windows + Shift + S.');
      inputRef.current?.focus();
      return true;
    }
    return false;
  };
  useEffect(() => {
    api.onKeys(win.id, (c) => keyRef.current(c));
    return () => api.onKeys(win.id, null);
  }, [win.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = chats.find((c) => c.id === chat)?.name ?? '';
  return (
    <div className="tm">
      <aside className="tm-list">
        <h3>Chat</h3>
        {chats.map((c) => (
          <button key={c.id} type="button" className={chat === c.id ? 'on' : ''} onClick={() => (setChat(c.id), setImage(null))}>
            <span className="pc-avatar small">{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
            <span>
              <b>{c.name}</b>
              <em>{c.note}</em>
            </span>
          </button>
        ))}
      </aside>
      <section className="tm-chat">
        <header>
          {name}
          {chat === CALLER.id && !blocked && (
            <button type="button" className="tm-block" onClick={() => (setPro(api, { caller: 'blocked' }), api.cmd('callerBlock'))}>
              🚫 Block and report
            </button>
          )}
        </header>
        <div className="tm-msgs">
          {!msgs.length && <p className="tm-empty">No messages yet. Say hello, or paste a screenshot with Ctrl + V.</p>}
          {msgs.map((m, i) => (
            <div key={i} className={`tm-msg ${m.from === 'me' ? 'me' : ''}`}>
              {m.from !== 'me' && <b>{m.from}</b>}
              {m.image && <Shot shows={m.image} />}
              {m.text && <p>{m.text}</p>}
            </div>
          ))}
        </div>
        {blocked && <p className="tm-empty">You blocked and reported this person. They can’t contact you again.</p>}
        <div className="tm-compose" hidden={blocked}>
          {image && (
            <div className="tm-attach">
              <Shot shows={image} />
              <button type="button" aria-label="Remove picture" onClick={() => setImage(null)}>
                ×
              </button>
            </div>
          )}
          <textarea
            ref={inputRef}
            aria-label="Type a message"
            placeholder="Type a message"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button type="button" className="primary" aria-label="Send" onClick={send}>
            ➤
          </button>
        </div>
      </section>
    </div>
  );
}

/** A screenshot, drawn as a small picture of what it showed. */
export function Shot({ shows }: { shows: string[] }) {
  return (
    <div className="pc-shot" title={`Screenshot: ${shows.join(', ')}`}>
      <span className="pc-shot-label">🖼 Screenshot</span>
      {shows.slice(0, 3).map((s) => (
        <span key={s} className={`pc-shot-part ${s.startsWith('error') ? 'err' : ''}`}>
          {s.startsWith('error:') ? `⚠ Error: ${s.slice(6)}` : s}
        </span>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- files and small apps */

export function DocApp({ win, api }: { win: Win; api: Api }) {
  const { pc } = api;
  const e = win.file ? pc.fs[win.file] : undefined;
  const [stage, setStage] = useState<'ask' | 'fail' | null>(e?.broken ? 'ask' : null);
  const [note, setNote] = useState(e?.body ?? '');
  const name = win.file ? baseName(win.file) : '';
  const info = APP_INFO[win.app];

  if (win.file && !e)
    return (
      <div className="doc doc-missing">
        <p>We couldn’t find {name}. Was it moved, renamed or deleted?</p>
      </div>
    );
  return (
    <div className={`doc doc-${win.app}`}>
      <div className="doc-bar" style={{ background: info.color }}>
        {info.name} {name && `· ${name}`}
      </div>
      <div className="doc-body">
        {win.app === 'notepad' ? (
          <textarea aria-label="Text" value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Type here" />
        ) : win.app === 'photos' ? (
          <div className="doc-photo">
            <span aria-hidden>🖼</span>
            <p>{name || 'Photos'}</p>
          </div>
        ) : win.app === 'excel' ? (
          <table className="doc-grid">
            <tbody>
              {[
                ['Line', 'Target', 'Output', '%'],
                ['L01', '1200', '1164', '97%'],
                ['L02', '1200', '1018', '85%'],
                ['L03', '1000', '1006', '101%'],
              ].map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className={i === 0 ? 'h' : ''}>
                      {e?.broken ? '' : c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : win.app === 'outlook' ? (
          <div className="doc-mail">
            <div className="doc-mailrow unread">
              <b>Rania Fernando</b> December plan for Line 3 · 09:12
            </div>
            <div className="doc-mailrow">
              <b>IT Help Desk</b> Restart for updates this week · Yesterday
            </div>
            <div className="doc-mailrow">
              <b>HR</b> Training schedule · Mon
            </div>
          </div>
        ) : win.app === 'calculator' ? (
          <Calc />
        ) : win.app === 'snip' ? (
          <div className="doc-snip">
            <button type="button" className="primary" onClick={() => api.snip()}>
              ＋ New snip
            </button>
            <p>Or press Windows + Shift + S anywhere.</p>
          </div>
        ) : (
          <div className="doc-page">
            <h2>{name.replace(/\.[^.]+$/, '') || info.name}</h2>
            <p>{e?.body ?? 'Practice document.'}</p>
          </div>
        )}
      </div>
      {stage && (
        <div className="pc-dlg-back inwin">
          <div className="pc-dlg" role="alertdialog" aria-label={`${info.name} error`}>
            <h3>Microsoft {info.name}</h3>
            {stage === 'ask' ? (
              <>
                <p>We found a problem with some content in ‘{name}’. Do you want us to try to recover as much as we can?</p>
                <div className="pc-dlg-btns">
                  <button type="button" className="primary" onClick={() => (setStage('fail'), api.cmd('recover', name))}>
                    Yes
                  </button>
                  <button type="button" onClick={() => api.close(win.id)}>
                    No
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>
                  {info.name} cannot open the file ‘{name}’ because the file format or file extension is not valid. Verify that the file has not been corrupted.
                </p>
                <div className="pc-dlg-btns">
                  <button type="button" className="primary" onClick={() => api.close(win.id)}>
                    OK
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

/** Whether a window is showing an error message (for screenshots). */
export const showsError = (pc: PcState, w: Win) => !!(w.file && pc.fs[w.file]?.broken);

function Calc() {
  const [v, setV] = useState('0');
  const press = (k: string) => {
    if (k === 'C') return setV('0');
    if (k === '=') {
      try {
        if (!/^[\d+\-*/. ]+$/.test(v)) return setV('Error');
        // eslint-disable-next-line no-new-func
        setV(String(Function(`return (${v})`)()));
      } catch {
        setV('Error');
      }
      return;
    }
    setV((x) => (x === '0' || x === 'Error' ? k : x + k));
  };
  return (
    <div className="calc">
      <div className="calc-out" aria-live="polite">
        {v}
      </div>
      {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'].map((k) => (
        <button key={k} type="button" onClick={() => press(k)}>
          {k}
        </button>
      ))}
    </div>
  );
}
