/**
 * A small Power BI service (app.powerbi.com): the workspace the report was published to, the
 * report itself, the semantic model's refresh settings, workspace access, apps, sharing and the
 * Publish to web warning. Practice only: nothing leaves the browser.
 */
import { useState } from 'react';
import {
  AppsRegular,
  ArrowLeftRegular,
  DataBarVerticalRegular,
  DatabaseRegular,
  HomeRegular,
  MoreHorizontalRegular,
  PeopleRegular,
  ShareRegular,
} from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import type { Model } from './dax';
import { WORKSPACES, type Pbix } from './model';
import { AccessDialog } from './PbiDialogs';
import ReportCanvas from './PbiReport';

interface Props {
  pbix: Pbix;
  m: Model;
  commit: (p: Pbix) => void;
  cmd: (name: string, detail?: string) => void;
  say: (msg: string) => void;
  onClose: () => void;
}

type Screen = 'home' | 'ws' | 'report' | 'settings';
const TIMES = ['05:00', '06:00', '07:00', '10:00', '12:00', '14:00', '16:00', '18:00', '22:00'];
const GROUPS = ['Line supervisors', 'Production managers', 'Planning team'];

export default function PbiService({ pbix, m, commit, cmd, say, onClose }: Props) {
  const ws = pbix.service.workspace;
  const [screen, setScreen] = useState<Screen>(ws ? 'ws' : 'home');
  const [open, setOpen] = useState<string | null>(null);
  const [dlg, setDlg] = useState<null | 'access' | 'app' | 'share' | 'web' | 'creds' | 'export'>(null);
  const [page, setPage] = useState(pbix.pages[0]?.id);
  const svc = pbix.service;
  const setSvc = (patch: Partial<Pbix['service']>) => commit({ ...pbix, service: { ...svc, ...patch } });
  const [r, setR] = useState(svc.refresh);

  const menu = (id: string, items: [string, () => void][]) => (
    <div className="bi-svc-more">
      <button type="button" aria-label="More options" onClick={() => setOpen(open === id ? null : id)}>
        <MoreHorizontalRegular />
      </button>
      {open === id && (
        <div className="bi-pop" role="menu">
          {items.map(([label, fn]) => (
            <button
              type="button"
              role="menuitem"
              key={label}
              onClick={() => {
                setOpen(null);
                fn();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const pg = pbix.pages.find((p) => p.id === page) ?? pbix.pages[0];
  const now = 'Today, 09:12';

  return (
    <div className="bi-svc" role="dialog" aria-label="Power BI service">
      <header className="bi-svc-top">
        <button type="button" className="bi-svc-back" onClick={onClose} title="Back to Power BI Desktop">
          <ArrowLeftRegular /> Power BI Desktop
        </button>
        <b>Power BI</b>
        <span className="bi-svc-crumb">
          {ws ?? 'Home'}
          {screen === 'report' && ` › ${pbix.name}`}
          {screen === 'settings' && ` › Settings for ${pbix.name}`}
        </span>
        <span className="bi-svc-url">app.powerbi.com</span>
      </header>
      <div className="bi-svc-main">
        <nav className="bi-svc-nav" aria-label="Navigation">
          <button type="button" className={screen === 'home' ? 'on' : ''} onClick={() => setScreen('home')}>
            <HomeRegular /> Home
          </button>
          <div className="bi-svc-nav-h">Workspaces</div>
          {WORKSPACES.map((w) => (
            <button key={w} type="button" className={w === ws && screen !== 'home' ? 'on' : ''} onClick={() => (w === ws ? setScreen('ws') : say(w === 'My workspace' ? 'My workspace is empty: the report was published elsewhere.' : `${w}: nothing of yours here.`))}>
              <PeopleRegular /> {w}
            </button>
          ))}
        </nav>
        <main className="bi-svc-body">
          {screen === 'home' && (
            <div className="bi-svc-home">
              <h2>Welcome to Power BI</h2>
              {ws ? (
                <p>
                  Your report is in{' '}
                  <button type="button" className="linkish" onClick={() => setScreen('ws')}>
                    {ws}
                  </button>
                  .
                </p>
              ) : (
                <p>Nothing published yet. In Power BI Desktop: Home › Publish.</p>
              )}
            </div>
          )}
          {screen === 'ws' && ws && (
            <div className="bi-svc-ws">
              <div className="bi-svc-ws-head">
                <h2>{ws}</h2>
                <div className="bi-svc-actions">
                  {ws !== 'My workspace' && (
                    <button type="button" onClick={() => setDlg('access')}>
                      <PeopleRegular /> Manage access
                    </button>
                  )}
                  {ws !== 'My workspace' && (
                    <button type="button" className="primary" onClick={() => setDlg('app')}>
                      <AppsRegular /> {svc.app ? 'Update app' : 'Create app'}
                    </button>
                  )}
                </div>
              </div>
              <table className="bi-svc-list">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Refreshed</th>
                    <th>Next refresh</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <button type="button" className="linkish" onClick={() => (setScreen('report'), cmd('svcOpen', 'report'))}>
                        <DataBarVerticalRegular /> {pbix.name}
                      </button>
                      {menu('rep', [
                        ['Open', () => (setScreen('report'), cmd('svcOpen', 'report'))],
                        ['Share', () => setDlg('share')],
                      ])}
                    </td>
                    <td>Report</td>
                    <td>{now}</td>
                    <td>—</td>
                  </tr>
                  <tr>
                    <td>
                      <span className="bi-svc-item">
                        <DatabaseRegular /> {pbix.name}
                      </span>
                      {menu('sm', [
                        ['Refresh now', () => (svc.refresh.signedIn ? (say('Refresh started. It runs in the background.'), cmd('refreshNow')) : say('The refresh failed: the data source credentials are missing. Open Settings › Data source credentials.'))],
                        ['Settings', () => (setScreen('settings'), cmd('svcOpen', 'settings'))],
                      ])}
                    </td>
                    <td>Semantic model</td>
                    <td>{now}</td>
                    <td>{svc.refresh.on && svc.refresh.times.length ? `Daily, ${svc.refresh.times.join(', ')}` : 'N/A'}</td>
                  </tr>
                </tbody>
              </table>
              {svc.app && (
                <p className="bi-svc-note">
                  <AppsRegular /> App published for {svc.app.audience}.
                </p>
              )}
            </div>
          )}
          {screen === 'report' && ws && (
            <div className="bi-svc-report">
              <div className="bi-svc-bar">
                {menu('file', [
                  ['Download this file', () => say('Practice: nothing was downloaded.')],
                  ['Export › PDF', () => (cmd('export', 'pdf'), say('Practice: nothing was downloaded. In Power BI the PDF has one page per report page.'))],
                  ['Export › PowerPoint', () => (cmd('export', 'pptx'), say('Practice: nothing was downloaded.'))],
                  ['Embed report › Publish to web (public)', () => setDlg('web')],
                ])}
                <span className="bi-svc-file">File</span>
                <button type="button" onClick={() => setDlg('share')}>
                  <ShareRegular /> Share
                </button>
                <button type="button" onClick={() => (cmd('subscribe'), say('Subscribed: you’ll get a picture of this page by email every morning (practice).'))}>
                  Subscribe to report
                </button>
                <label className="bi-svc-label">
                  Sensitivity{' '}
                  <select
                    value={svc.label ?? ''}
                    onChange={(e) => {
                      setSvc({ label: e.target.value || null });
                      cmd('label', e.target.value);
                    }}
                  >
                    <option value="">None</option>
                    <option>Public</option>
                    <option>General</option>
                    <option>Confidential</option>
                    <option>Highly Confidential</option>
                  </select>
                </label>
              </div>
              <div className="bi-svc-pages">
                <nav aria-label="Pages">
                  {pbix.pages.map((p) => (
                    <button key={p.id} type="button" className={p.id === pg?.id ? 'on' : ''} onClick={() => setPage(p.id)}>
                      {p.name}
                    </button>
                  ))}
                </nav>
                {pg && <ReportCanvas m={m} pbix={pbix} page={pg} base={[]} editable={false} sel={[]} onVisual={(id, patch) => commit({ ...pbix, pages: pbix.pages.map((p) => (p.id === pg.id ? { ...p, visuals: p.visuals.map((v) => (v.id === id ? { ...v, ...patch } : v)) } : p)) })} cmd={cmd} />}
              </div>
            </div>
          )}
          {screen === 'settings' && ws && (
            <div className="bi-svc-settings">
              <h2>Settings for {pbix.name}</h2>
              <section>
                <h3>Gateway and cloud connections</h3>
                <p>No gateway needed: the data comes from SharePoint Online. Files on a local server or a network drive would need an on-premises data gateway, set up by IT.</p>
              </section>
              <section>
                <h3>Data source credentials</h3>
                <p>
                  SharePoint Online{' '}
                  {svc.refresh.signedIn ? (
                    <b className="ok">✓ Signed in</b>
                  ) : (
                    <>
                      <span className="warn">⚠ Credentials are needed</span>{' '}
                      <button type="button" className="linkish" onClick={() => setDlg('creds')}>
                        Edit credentials
                      </button>
                    </>
                  )}
                </p>
              </section>
              <section>
                <h3>Refresh</h3>
                <label className="bi-switch">
                  <input type="checkbox" checked={r.on} onChange={(e) => setR({ ...r, on: e.target.checked })} /> Keep your data up to date (scheduled refresh)
                </label>
                {r.on && (
                  <div className="bi-refresh">
                    <p>Refresh frequency: Daily · Time zone: (UTC+05:30) Sri Jayawardenepura</p>
                    {r.times.map((t, i) => (
                      <div key={i} className="bi-time">
                        <select aria-label={`Refresh time ${i + 1}`} value={t} onChange={(e) => setR({ ...r, times: r.times.map((x, j) => (j === i ? e.target.value : x)) })}>
                          {TIMES.map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                        <button type="button" className="linkish" onClick={() => setR({ ...r, times: r.times.filter((_, j) => j !== i) })}>
                          Remove
                        </button>
                      </div>
                    ))}
                    <button type="button" className="linkish" disabled={r.times.length >= 8} onClick={() => setR({ ...r, times: [...r.times, TIMES.find((x) => !r.times.includes(x)) ?? '06:00'] })}>
                      Add another time
                    </button>
                    <small> (Pro: up to 8 a day)</small>
                    <label className="bi-block">
                      <input type="checkbox" checked={r.notify} onChange={(e) => setR({ ...r, notify: e.target.checked })} /> Send refresh failure notifications to the semantic model owner
                    </label>
                  </div>
                )}
                <div className="bi-svc-actions">
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      setSvc({ refresh: { ...r, signedIn: svc.refresh.signedIn } });
                      cmd('refreshSettings', `${r.on}|${r.times.join(',')}|${r.notify}`);
                      say('Settings applied.');
                    }}
                  >
                    Apply
                  </button>
                  <button type="button" onClick={() => setR(svc.refresh)}>
                    Discard
                  </button>
                </div>
              </section>
              {svc.web && (
                <section>
                  <h3>Manage embed codes</h3>
                  <p className="warn">
                    ⚠ Publish to web is on: anyone with the link can see this report.{' '}
                    <button type="button" className="linkish danger" onClick={() => (setSvc({ web: false }), cmd('deleteEmbed'))}>
                      Delete embed code
                    </button>
                  </p>
                </section>
              )}
              <section>
                <h3>Row-level security</h3>
                <p>
                  {pbix.roles.length
                    ? `Roles from Desktop: ${pbix.roles.map((x) => x.name).join(', ')}. Add people to each role in the semantic model’s Security page. Workspace Admins and Members see everything: give viewers the Viewer role or app access.`
                    : 'No roles. Create them in Desktop with Modeling › Manage roles.'}
                </p>
              </section>
            </div>
          )}
        </main>
      </div>
      {dlg === 'access' && <AccessDialog pbix={pbix} onClose={() => setDlg(null)} onSave={(access) => (setSvc({ access }), cmd('access', access.map((a) => `${a.who}:${a.role}`).join(',')))} />}
      {dlg === 'app' && <AppDialog name={pbix.name} current={svc.app?.audience ?? null} onClose={() => setDlg(null)} onPublish={(audience) => (setSvc({ app: { audience } }), cmd('app', audience), say('App published. People in the audience find it under Apps.'))} />}
      {dlg === 'share' && <ShareReport onClose={() => setDlg(null)} onShare={(to) => (setSvc({ shares: [...svc.shares, to] }), cmd('shareReport', to), say(`Shared with ${to} (practice: nothing was sent).`))} />}
      {dlg === 'web' && (
        <Modal title="Embed in a public website" okLabel="Create embed code" onClose={() => setDlg(null)} onSubmit={() => (setSvc({ web: true }), cmd('publishToWeb'), setDlg(null), say('Your report is now public on the internet. Anyone with the link can see it.'))}>
          <p className="warn">
            <b>⚠ Anyone on the internet will be able to see this report and its data.</b> There is no sign-in and no security. Don’t use Publish to web for company data.
          </p>
          <p>To share inside the company, use an app, Share or a Teams tab instead.</p>
        </Modal>
      )}
      {dlg === 'creds' && (
        <Modal title={`Configure ${pbix.name}`} okLabel="Sign in" onClose={() => setDlg(null)} onSubmit={() => (setSvc({ refresh: { ...svc.refresh, signedIn: true } }), setR({ ...r, signedIn: true }), cmd('credentials'), setDlg(null))}>
          <div className="dlg-grid">
            <span>Data source</span>
            <b>SharePoint Online</b>
            <span>Authentication method</span>
            <b>OAuth2</b>
            <span>Privacy level</span>
            <b>Organizational</b>
          </div>
          <p className="dlg-note practice">Practice: no password needed. In Power BI you’d sign in with your work account.</p>
        </Modal>
      )}
    </div>
  );
}

function AppDialog({ name, current, onPublish, onClose }: { name: string; current: string | null; onPublish: (a: string) => void; onClose: () => void }) {
  const [aud, setAud] = useState(current ?? '');
  return (
    <Modal title={current ? 'Update app' : 'Create app'} okLabel={current ? 'Update app' : 'Publish app'} onClose={onClose} onSubmit={() => aud && (onPublish(aud), onClose())}>
      <div className="dlg-grid">
        <span>App name</span>
        <b>{name}</b>
        <label htmlFor="bi-aud">Audience</label>
        <select id="bi-aud" value={aud} onChange={(e) => setAud(e.target.value)}>
          <option value="">Choose who can see it…</option>
          {GROUPS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <p className="dlg-note">An app gives viewers one tidy place with a navigation menu. When you update the app, everyone gets the change at once.</p>
    </Modal>
  );
}

function ShareReport({ onShare, onClose }: { onShare: (to: string) => void; onClose: () => void }) {
  const [to, setTo] = useState('');
  return (
    <Modal title="Send link" okLabel="Send" onClose={onClose} onSubmit={() => to.trim() && (onShare(to.trim()), onClose())}>
      <label className="bi-field">
        Enter a name, group or email
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Kasun Perera" />
      </label>
      <p className="dlg-note">Good for a few colleagues. For many viewers, publish an app.</p>
    </Modal>
  );
}

