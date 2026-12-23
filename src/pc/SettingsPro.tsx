/** The Settings pages Computer Skills Intermediate adds or extends. */
import { useState } from 'react';
import type React from 'react';
import type { Api } from './ctx';
import { inOneDrive, type PcState, type Pro } from './model';
import { setPro } from './ProDesk';

export const PRO_TITLE: Record<string, string> = {
  'system/notifications': 'System › Notifications',
  'system/focus': 'System › Focus',
  'system/storage': 'System › Storage',
  'system/storage/cleanup': 'System › Storage › Cleanup recommendations',
  'system/storage/sense': 'System › Storage › Storage Sense',
  'system/multitasking': 'System › Multitasking',
  'system/power': 'System › Power & battery',
  apps: 'Apps',
  'apps/installed': 'Apps › Installed apps',
  'apps/startup': 'Apps › Startup',
  accounts: 'Accounts',
  'accounts/signin': 'Accounts › Sign-in options',
};

const PAGES = new Set([...Object.keys(PRO_TITLE), 'system', 'accessibility', 'bluetooth/printers', 'privacy/security', 'update']);
export const isProPage = (p: string) => PAGES.has(p) || p.startsWith('apps/app/');
export const proTitle = (p: string) => (p.startsWith('apps/app/') ? `Apps › Installed apps › ${p.slice(9)}` : PRO_TITLE[p]);

/** The page a search in Settings opens. */
export function proHit(v: string): string | null {
  const hits: [RegExp, string][] = [
    [/storage|disk|clean|temporary/, 'system/storage'],
    [/focus/, 'system/focus'],
    [/notif|disturb/, 'system/notifications'],
    [/snap|multitask|shake/, 'system/multitasking'],
    [/timeout|power|battery|sleep/, 'system/power'],
    [/startup/, 'apps/startup'],
    [/repair|reset|install|apps/, 'apps/installed'],
    [/sign-?in|hello|finger|face|pin|dynamic/, 'accounts/signin'],
    [/caption|magnif|text size|accessib/, 'accessibility'],
    [/active hours/, 'update'],
  ];
  return hits.find(([re]) => re.test(v))?.[1] ?? null;
}

const DISK = 237;
/** Free space in GB: temporary files and files kept on this PC use some. */
export function freeGb(pc: PcState): number {
  const local = Object.entries(pc.fs).reduce((n, [p, e]) => n + (e.kind === 'file' && !(inOneDrive(p) && e.cloud === 'online') && !p.startsWith('USB') ? (e.size ?? 0) : 0), 0);
  return Math.round((26 - (pc.pro?.temp ?? 0) / 1024 - local / 1024 / 1024) * 10) / 10;
}

export const NOTIF_APPS = ['Outlook', 'Microsoft Teams', 'Weather', 'Microsoft Store'];
export const INSTALLED = ['Excel', 'Microsoft Edge', 'Microsoft Teams', 'Outlook', 'Photos', 'Word'];
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

interface Props {
  page: string;
  api: Api;
  go: (p: string) => void;
  row: (label: string, note: string, ctl: React.ReactNode) => React.ReactNode;
  link: (label: string, note: string, to: string) => React.ReactNode;
}

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`st-toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <span />
      <em>{on ? 'On' : 'Off'}</em>
    </button>
  );
}

export default function SettingsPro({ page, api, go, row, link }: Props) {
  const { pc } = api;
  const pro = pc.pro!;
  const put = (patch: Partial<Pro>, what: string) => {
    setPro(api, patch);
    api.cmd('setting', what);
  };
  const [mins, setMins] = useState(30);
  const [tick, setTick] = useState(false);
  const [finger, setFinger] = useState<null | number>(null);
  const [adding, setAdding] = useState(false);
  const [when, setWhen] = useState('12:30');
  const free = freeGb(pc);
  const pct = Math.round((free / DISK) * 100);

  switch (page) {
    case 'system':
      return (
        <>
          {link('Display', 'Monitors, brightness, night light, scale', 'system/display')}
          {link('Sound', 'Volume levels, output, input, sound devices', 'system/sound')}
          {link('Notifications', 'Alerts from apps and system, do not disturb', 'system/notifications')}
          {link('Focus', 'Reduce distractions', 'system/focus')}
          {link('Power & battery', 'Screen timeout, battery usage', 'system/power')}
          {link('Storage', `Local Disk (C:) ${free} GB free of ${DISK} GB`, 'system/storage')}
          {link('Multitasking', 'Snap windows, desktops, title bar window shake', 'system/multitasking')}
          {row('About', 'Device name FAC-LAP-0215 · Windows 11 Pro', <span />)}
        </>
      );
    case 'system/notifications':
      return (
        <>
          {row('Do not disturb', 'Notifications go straight to the notification centre', <Toggle on={pro.dnd} label="Do not disturb" onChange={(v) => put({ dnd: v }, `dnd=${v}`)} />)}
          <h3>Turn on do not disturb automatically</h3>
          {row('During these times', '12:00 to 13:00, every day', <Toggle on={pro.dndHours} label="During these times" onChange={(v) => put({ dndHours: v }, `dndHours=${v}`)} />)}
          {row('When duplicating your display', 'So pop-ups stay hidden when you present', <span className="st-note">On</span>)}
          <h3>Notifications from apps and other senders</h3>
          {NOTIF_APPS.map((a) => {
            const on = !pro.notifOff.includes(a);
            return <div key={a}>{row(a, on ? 'Banners, Sounds' : 'Off', <Toggle on={on} label={a} onChange={(v) => put({ notifOff: v ? pro.notifOff.filter((x) => x !== a) : [...pro.notifOff, a] }, `notif:${a}=${v}`)} />)}</div>;
          })}
        </>
      );
    case 'system/focus':
      return pro.focus ? (
        <>
          <div className="st-status ok">⏱ Focusing: {pro.focus} minutes left</div>
          <p className="st-note">Do not disturb is on, and apps on the taskbar don’t flash.</p>
          <button type="button" onClick={() => put({ focus: null, dnd: false }, 'focus=stop')}>
            Stop focus session
          </button>
        </>
      ) : (
        <>
          {row(
            'Session duration',
            'Minutes',
            <span className="st-spin">
              <button type="button" aria-label="Decrease focus time" onClick={() => setMins((m) => Math.max(5, m - 5))}>
                −
              </button>
              <b>{mins}</b>
              <button type="button" aria-label="Increase focus time" onClick={() => setMins((m) => Math.min(240, m + 5))}>
                +
              </button>
            </span>,
          )}
          {row('Turn on do not disturb', '', <span className="st-note">✓</span>)}
          <button type="button" className="primary" onClick={() => put({ focus: mins, dnd: true }, `focus=${mins}`)}>
            ▶ Start focus session
          </button>
        </>
      );
    case 'system/power':
      return (
        <>
          {row(
            'Turn my screen off after',
            'The PC then asks for your PIN, face or fingerprint',
            <select value={pro.screenOff} aria-label="Turn my screen off after" onChange={(e) => put({ screenOff: Number(e.target.value) }, `screenOff=${e.target.value}`)}>
              {[1, 3, 5, 10, 15, 30, 60, 0].map((m) => (
                <option key={m} value={m}>
                  {m ? `${m} minute${m > 1 ? 's' : ''}` : 'Never'}
                </option>
              ))}
            </select>,
          )}
        </>
      );
    case 'system/storage':
      return (
        <>
          <p>
            <b>Windows (C:) - {DISK} GB</b>
          </p>
          <div className={`st-disk ${pct < 10 ? 'low' : ''}`} role="img" aria-label={`${pct}% free`}>
            <span style={{ width: `${100 - pct}%` }} />
          </div>
          <p className="st-note">
            {Math.round((DISK - free) * 10) / 10} GB used · {free} GB free ({pct}%)
          </p>
          {row('Installed apps', '96.4 GB', <span />)}
          {row('Documents and OneDrive', '58.2 GB', <span />)}
          {row('Temporary files', `${(pro.temp / 1024).toFixed(1)} GB`, <span />)}
          <h3>Storage management</h3>
          <div className="st-row">
            <button type="button" className="st-link st-grow" onClick={() => go('system/storage/sense')}>
              <div className="st-label">Storage Sense ›</div>
              <div className="st-note">Automatically free up space, delete temporary files</div>
            </button>
            <Toggle on={pro.sense} label="Storage Sense" onChange={(v) => put({ sense: v }, `sense=${v}`)} />
          </div>
          {link('Cleanup recommendations', pro.temp ? `Over ${(pro.temp / 1024).toFixed(0)} GB of cleanup recommendations available` : 'No recommendations right now', 'system/storage/cleanup')}
        </>
      );
    case 'system/storage/sense':
      return (
        <>
          {row('Automatic User content cleanup', 'Runs when space is low, and once a month', <Toggle on={pro.sense} label="Automatic User content cleanup" onChange={(v) => put({ sense: v }, `sense=${v}`)} />)}
          {row('Delete files in my recycle bin if they have been there for over', '30 days', <span />)}
          {row('Delete files in my Downloads folder', 'Never', <span />)}
        </>
      );
    case 'system/storage/cleanup':
      return pro.temp ? (
        <>
          <h3>Temporary files</h3>
          <label className="st-check">
            <input type="checkbox" checked={tick} onChange={(e) => setTick(e.target.checked)} /> Temporary files · {(pro.temp / 1024).toFixed(1)} GB
          </label>
          <p className="st-note">Apps and Windows make these files as they work. They’re safe to remove.</p>
          <button type="button" className="primary" disabled={!tick} onClick={() => (put({ temp: 0 }, 'cleanup'), api.say('Cleaned up 6.3 GB of temporary files.'))}>
            Clean up {tick ? `${(pro.temp / 1024).toFixed(1)} GB` : ''}
          </button>
          <h3>Large or unused files</h3>
          <p className="st-note">None on this drive’s system folders. Check Downloads in File Explorer: sort by size.</p>
        </>
      ) : (
        <div className="st-status ok">✓ No recommendations right now</div>
      );
    case 'system/multitasking':
      return (
        <>
          {row('Snap windows', 'Snap Assist suggests what to put next to a snapped window', <span className="st-note">On</span>)}
          {row('Title bar window shake', 'Shake a window’s title bar to minimise all the others', <Toggle on={pro.shake} label="Title bar window shake" onChange={(v) => put({ shake: v }, `shake=${v}`)} />)}
          {row('Desktops', 'On the taskbar, show windows from: Only the desktop I’m using', <span />)}
        </>
      );
    case 'apps':
      return (
        <>
          {link('Installed apps', 'Uninstall and manage apps on your PC', 'apps/installed')}
          {link('Startup', 'Apps that start automatically when you sign in', 'apps/startup')}
        </>
      );
    case 'apps/installed':
      return (
        <>
          {INSTALLED.map((a) => (
            <div key={a}>
              {row(
                a,
                'Microsoft Corporation',
                <button type="button" aria-label={`More options for ${a}`} onClick={(e) => api.menu(e, [{ label: 'Advanced options', onClick: () => go(`apps/app/${a}`) }, { label: 'Uninstall', onClick: () => api.say('Practice: ask IT before you remove a work app.') }])}>
                  ⋯
                </button>,
              )}
            </div>
          ))}
        </>
      );
    case 'apps/startup':
      return (
        <>
          <p className="st-note">Apps can start when you sign in. Turning off ones you don’t need makes signing in faster.</p>
          {Object.entries(pro.startup).map(([a, on]) => (
            <div key={a}>{row(a, '', <Toggle on={on} label={a} onChange={(v) => put({ startup: { ...pro.startup, [a]: v } }, `startup:${a}=${v}`)} />)}</div>
          ))}
        </>
      );
    case 'accounts':
      return (
        <>
          {link('Sign-in options', 'Windows Hello, dynamic lock', 'accounts/signin')}
          {row('Your info', 'sam.silva@factory.example · Work account', <span />)}
        </>
      );
    case 'accounts/signin':
      return (
        <>
          <h3>Ways to sign in</h3>
          {row('Facial recognition (Windows Hello)', 'This laptop’s camera doesn’t support it', <span />)}
          {row(
            'Fingerprint recognition (Windows Hello)',
            pro.hello ? 'You’re all set up' : finger === null ? 'Sign in with your fingerprint scanner' : `Touch the sensor again and again until it’s done (${finger} of 3)`,
            pro.hello ? (
              <button type="button" onClick={() => (put({ hello: false }, 'hello=remove'), setFinger(null))}>
                Remove
              </button>
            ) : finger === null ? (
              <button type="button" onClick={() => setFinger(0)}>
                Set up
              </button>
            ) : (
              <button
                type="button"
                className="primary"
                onClick={() => {
                  if (finger >= 2) {
                    put({ hello: true }, 'hello=finger');
                    setFinger(null);
                  } else setFinger(finger + 1);
                }}
              >
                ☝ Touch the sensor
              </button>
            ),
          )}
          {row('PIN (Windows Hello)', 'You’re all set up. The PIN works only on this device.', <span className="st-note">✓</span>)}
          <h3>Additional settings</h3>
          {row('Dynamic lock', 'Allow Windows to automatically lock your device when you’re away. Paired phone: Sam’s phone', <Toggle on={pro.dynamicLock} label="Dynamic lock" onChange={(v) => put({ dynamicLock: v }, `dynamicLock=${v}`)} />)}
          {link('Screen timeout', `The screen turns off after ${pro.screenOff ? `${pro.screenOff} minutes` : 'never'}`, 'system/power')}
        </>
      );
    case 'accessibility':
      return (
        <>
          {row(
            'Text size',
            'Makes only the text bigger. Scale (System › Display) makes everything bigger.',
            <select value={pro.textSize} aria-label="Text size" onChange={(e) => put({ textSize: Number(e.target.value) }, `textSize=${e.target.value}`)}>
              {[100, 110, 120, 130, 150].map((n) => (
                <option key={n} value={n}>
                  {n}%
                </option>
              ))}
            </select>,
          )}
          {row('Magnifier', 'Windows + Plus zooms in, Windows + Esc closes it', <Toggle on={pro.zoom > 100} label="Magnifier" onChange={(v) => (put({ zoom: v ? 200 : 100 }, `magnifier=${v}`), api.cmd('magnifier', v ? '200' : '100'))} />)}
          {row('Live captions', 'Windows + Ctrl + L', <Toggle on={pro.captions} label="Live captions" onChange={(v) => (put({ captions: v }, `captions=${v}`), api.cmd('captions', v ? 'on' : 'off'))} />)}
          {row('Speech', 'Voice typing: Windows + H', <span />)}
        </>
      );
    case 'bluetooth/printers':
      return (
        <>
          {row(
            'Add a printer or scanner',
            adding ? 'Searching… found: Floor 2 printer' : '',
            adding && !pro.printers.includes('Floor 2 printer') ? (
              <button type="button" className="primary" onClick={() => (put({ printers: ['Floor 2 printer', ...pro.printers] }, 'printerAdd'), api.set((p) => ({ ...p, settings: { ...p.settings, printer: 'Floor 2 printer' } })), setAdding(false))}>
                Add device
              </button>
            ) : (
              <button type="button" onClick={() => (pro.printers.includes('Floor 2 printer') ? api.say('No new printers found.') : setAdding(true))}>
                Add
              </button>
            ),
          )}
          {pro.printers.map((p) => (
            <div key={p}>
              {row(
                p,
                pc.settings.printer === p ? 'Default' : '',
                p === 'Floor 2 printer' ? (
                  <button type="button" aria-label={`Remove ${p}`} onClick={() => put({ printers: pro.printers.filter((x) => x !== p) }, 'printerRemove')}>
                    Remove
                  </button>
                ) : (
                  <span />
                ),
              )}
            </div>
          ))}
        </>
      );
    case 'privacy/security':
      return (
        <>
          <p className="st-note">Windows Security is your home to view and manage the security and health of your device.</p>
          <button type="button" className="primary" onClick={() => api.open('security')}>
            Open Windows Security
          </button>
        </>
      );
    case 'update':
      return (
        <>
          {pc.settings.updates === 'pending' ? (
            <>
              <div className="st-status warn">⟳ Restart required</div>
              {row(
                '2026-11 Cumulative Update for Windows 11',
                pro.restartAt ? `Restart scheduled for today at ${pro.restartAt}` : 'Security fixes. Your device will restart to finish installing.',
                <button type="button" className="primary" onClick={() => (api.cmd('updateRestart'), api.power('restart'))}>
                  Restart now
                </button>,
              )}
              {row(
                'Schedule the restart',
                'Pick a time today that suits you',
                <span className="st-spin">
                  <select value={when} aria-label="Restart time" onChange={(e) => setWhen(e.target.value)}>
                    {['12:30', '13:00', '17:30', '18:30'].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => put({ restartAt: when }, `restartAt=${when}`)}>
                    Schedule
                  </button>
                </span>,
              )}
            </>
          ) : (
            <>
              <div className="st-status ok">✓ You’re up to date</div>
              {row('Last checked: today, 09:30', '', <button type="button" onClick={() => (api.cmd('checkUpdates'), api.say('You’re up to date.'))}>Check for updates</button>)}
            </>
          )}
          <h3>Advanced options</h3>
          {row(
            'Active hours',
            pro.activeHours ? `Your device won’t restart between ${hh(pro.activeHours[0])} and ${hh(pro.activeHours[1])}` : 'Automatically, based on activity',
            pro.activeHours ? (
              <span className="st-spin">
                {[0, 1].map((i) => (
                  <select
                    key={i}
                    value={pro.activeHours![i]}
                    aria-label={i ? 'End time' : 'Start time'}
                    onChange={(e) => {
                      const h: [number, number] = [...pro.activeHours!];
                      h[i] = Number(e.target.value);
                      put({ activeHours: h }, `activeHours=${h.join('-')}`);
                    }}
                  >
                    {HOURS.map((x) => (
                      <option key={x} value={x}>
                        {hh(x)}
                      </option>
                    ))}
                  </select>
                ))}
              </span>
            ) : (
              <button type="button" onClick={() => put({ activeHours: [9, 17] }, 'activeHours=9-17')}>
                Set manually
              </button>
            ),
          )}
        </>
      );
  }
  if (page.startsWith('apps/app/')) {
    const a = page.slice(9);
    return (
      <>
        {row('Repair', 'If this app isn’t working right, we can try to repair it. The app’s data won’t be affected.', pro.repaired.includes(a) ? <span className="st-note">✓ Repaired</span> : <button type="button" onClick={() => put({ repaired: [...pro.repaired, a] }, `repair:${a}`)}>Repair</button>)}
        {row('Reset', 'If this app still isn’t working right, reset it. The app’s data will be deleted.', <button type="button" onClick={() => (api.cmd('resetApp', a), api.say('Practice: Reset deletes the app’s data. Try Repair first.'))}>Reset</button>)}
      </>
    );
  }
  return null;
}
