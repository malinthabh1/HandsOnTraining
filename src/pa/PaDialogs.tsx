/** Power Apps Studio's dialogs: Add data, Save, Publish, Share, Add to Teams, Settings, Versions. */
import { useState } from 'react';
import { DatabaseRegular, PeopleRegular, PersonRegular, WarningRegular } from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { LIST, OWNERS, SITE } from './gemba';
import { latest, PREMIUM, type PaApp, type Share, type ShareRole, type SourceKind } from './model';

/* ------------------------------------------------------------------ Add data */

const CONNECTORS: { kind: SourceKind; name: string; source: string; note: string }[] = [
  { kind: 'sharepoint', name: 'SharePoint', source: LIST, note: 'Lists and libraries on a SharePoint site' },
  { kind: 'users', name: 'Office 365 Users', source: 'Office365Users', note: 'People’s names, photos and managers' },
  { kind: 'outlook', name: 'Office 365 Outlook', source: 'Office365Outlook', note: 'Send email from the app' },
  { kind: 'sql', name: 'SQL Server', source: 'SQL_Findings', note: 'Tables in a SQL database' },
  { kind: 'dataverse', name: 'Microsoft Dataverse', source: 'Findings', note: 'Tables in Dataverse' },
];

export function AddDataDialog({ app, onAdd, onClose }: { app: PaApp; onAdd: (kind: SourceKind, name: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [step, setStep] = useState<'pick' | 'site' | 'list' | 'premium'>('pick');
  const [pick, setPick] = useState<(typeof CONNECTORS)[number] | null>(null);
  const [ticked, setTicked] = useState(true);
  const shown = CONNECTORS.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase()));
  const has = (n: string) => app.data.some((d) => d.name === n);
  const choose = (c: (typeof CONNECTORS)[number]) => {
    setPick(c);
    if (c.kind === 'sharepoint') return setStep('site');
    if (PREMIUM.includes(c.kind)) return setStep('premium');
    onAdd(c.kind, c.source);
  };
  if (step === 'site')
    return (
      <Modal title="Connect to a SharePoint site" onClose={onClose} onSubmit={() => setStep('list')} okLabel="Next">
        <p>Recent sites</p>
        <label className="pa-pick">
          <input type="radio" checked readOnly /> {SITE} <small>https://contoso.sharepoint.com/sites/GembaWalk</small>
        </label>
        <p className="bi-muted">Or enter a site URL. In this practice, the Gemba Walk site is the one you need.</p>
      </Modal>
    );
  if (step === 'list')
    return (
      <Modal title={`Choose a list: ${SITE}`} onClose={onClose} okLabel="Connect" onSubmit={() => (ticked ? onAdd('sharepoint', LIST) : onClose())}>
        <label className="pa-pick">
          <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} /> {LIST}
        </label>
        <label className="pa-pick muted">
          <input type="checkbox" disabled /> Documents <small>(library)</small>
        </label>
        <label className="pa-pick muted">
          <input type="checkbox" disabled /> Site Pages <small>(library)</small>
        </label>
      </Modal>
    );
  if (step === 'premium' && pick)
    return (
      <Modal title={`${pick.name} is a premium connector`} onClose={onClose} okLabel="Add it anyway" onSubmit={() => onAdd(pick.kind, pick.source)}>
        <p className="pa-warn-line">
          <WarningRegular /> Adding one premium connector makes the whole app premium. Then everyone who uses it, not just you, needs a Power Apps Premium licence.
        </p>
        <p className="bi-muted">SharePoint, Office 365 Users and Outlook are standard connectors, included in Microsoft 365.</p>
      </Modal>
    );
  return (
    <Modal title="Add data" onClose={onClose} wide>
      <input className="pa-search" placeholder="Search connectors" aria-label="Search connectors" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="pa-connectors">
        {shown.map((c) => (
          <button key={c.kind} type="button" className="pa-connector" onClick={() => choose(c)} disabled={c.kind !== 'sharepoint' && has(c.source)}>
            <DatabaseRegular />
            <span>
              <b>{c.name}</b>
              {PREMIUM.includes(c.kind) && <em className="pa-premium">Premium</em>}
              <small>{c.note}</small>
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ Save */

export function SaveDialog({ app, onSave, onClose, title = 'Save' }: { app: PaApp; onSave: (name: string) => void; onClose: () => void; title?: string }) {
  const [name, setName] = useState(app.name);
  return (
    <Modal title={title} okLabel="Save" onClose={onClose} onSubmit={() => name.trim() && onSave(name.trim())}>
      <label className="bi-field">
        App name
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label="App name" />
      </label>
      <p className="bi-muted">The app is saved to the environment as a new version. Only you (and co-owners) see saved changes until you publish.</p>
    </Modal>
  );
}

/* ------------------------------------------------------------------ Publish */

export function PublishDialog({ app, onPublish, onClose }: { app: PaApp; onPublish: () => void; onClose: () => void }) {
  return (
    <Modal title="Publish" okLabel="Publish this version" onClose={onClose} onSubmit={onPublish}>
      <p>
        Version {latest(app)} of <b>{app.name}</b> will go live for everyone the app is shared with.
      </p>
      <p className="bi-muted">{app.live ? `Version ${app.live} is live now.` : 'No version is live yet.'} People get the new version the next time they open the app.</p>
    </Modal>
  );
}

export function VersionsDialog({ app, onPublish, onClose }: { app: PaApp; onPublish: (n: number) => void; onClose: () => void }) {
  return (
    <Modal title={`Versions: ${app.name}`} onClose={onClose} noCancel wide>
      {app.versions.length ? (
        <table className="pa-table">
          <thead>
            <tr>
              <th>Version</th>
              <th>Saved</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {app.versions
              .slice()
              .reverse()
              .map((v) => (
                <tr key={v.n}>
                  <td>{v.n}</td>
                  <td>{v.when}</td>
                  <td>{app.live === v.n ? <b className="pa-live">Live</b> : ''}</td>
                  <td>
                    {app.live !== v.n && (
                      <button type="button" className="linkish" onClick={() => onPublish(v.n)}>
                        Publish this version
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      ) : (
        <p>The app hasn’t been saved yet.</p>
      )}
      <p className="bi-muted">Publishing an older version is how you roll back if a new version has a problem.</p>
    </Modal>
  );
}

/* ------------------------------------------------------------------ Share */

export const DIRECTORY: { who: string; group?: boolean; note: string }[] = [
  { who: 'Line supervisors', group: true, note: 'Security group · 24 members' },
  { who: 'Gemba Walk Members', group: true, note: 'Microsoft 365 group' },
  ...OWNERS.map((o) => ({ who: o, note: `${o.split(' ')[0].toLowerCase()}@contoso.com` })),
];

export function ShareDialog({ app, onShare, onRemove, onClose }: { app: PaApp; onShare: (s: Share[], invite: boolean) => void; onRemove: (who: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState<Share[]>([]);
  const [invite, setInvite] = useState(true);
  const matches = q.trim() ? DIRECTORY.filter((d) => d.who.toLowerCase().includes(q.trim().toLowerCase()) && !adding.some((a) => a.who === d.who)) : [];
  const setRole = (who: string, role: ShareRole) => setAdding((l) => l.map((a) => (a.who === who ? { ...a, role } : a)));
  return (
    <Modal title={`Share ${app.name}`} okLabel="Share" wide onClose={onClose} onSubmit={() => (adding.length ? onShare(adding, invite) : onClose())}>
      <label className="bi-field">
        Enter a name, email address or group
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Enter a name, email address or group" placeholder="Everyone in a group is easiest to keep up to date" />
      </label>
      {matches.length > 0 && (
        <ul className="pa-people">
          {matches.map((d) => (
            <li key={d.who}>
              <button type="button" onClick={() => (setAdding((l) => [...l, { who: d.who, role: 'User' }]), setQ(''))}>
                {d.group ? <PeopleRegular /> : <PersonRegular />} <b>{d.who}</b> <small>{d.note}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding.map((a) => (
        <div key={a.who} className="pa-share-row">
          <span>{a.who}</span>
          <label>
            <input type="checkbox" checked={a.role === 'Co-owner'} onChange={(e) => setRole(a.who, e.target.checked ? 'Co-owner' : 'User')} /> Co-owner
          </label>
          <button type="button" className="linkish danger" onClick={() => setAdding((l) => l.filter((x) => x.who !== a.who))}>
            Remove
          </button>
        </div>
      ))}
      <label className="pa-pick">
        <input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} /> Send an email invitation to new users
      </label>
      {app.data.some((d) => d.kind === 'sharepoint') && (
        <p className="pa-warn-line">
          <WarningRegular /> Data permissions: this app uses the {LIST} list. Sharing the app doesn’t share the list. Give the same people access to it in SharePoint.
        </p>
      )}
      {app.shares.length > 0 && (
        <>
          <h4 className="pa-h4">Shared with</h4>
          {app.shares.map((s) => (
            <div key={s.who} className="pa-share-row">
              <span>{s.who}</span>
              <span className="bi-muted">{s.role}</span>
              <button type="button" className="linkish danger" onClick={() => onRemove(s.who)}>
                Stop sharing
              </button>
            </div>
          ))}
        </>
      )}
    </Modal>
  );
}

/* ------------------------------------------------------------------ Teams */

export const CHANNELS = ['Production › Gemba walks', 'Production › General', 'Quality › General'];

export function TeamsDialog({ onAdd, onClose }: { onAdd: (where: string) => void; onClose: () => void }) {
  const [where, setWhere] = useState(CHANNELS[0]);
  return (
    <Modal title="Add to Teams" okLabel="Add" onClose={onClose} onSubmit={() => onAdd(where)}>
      <p>Add the app as a tab in a channel, so the team finds it where they already work.</p>
      {CHANNELS.map((c) => (
        <label key={c} className="pa-pick">
          <input type="radio" name="pa-channel" checked={where === c} onChange={() => setWhere(c)} /> {c}
        </label>
      ))}
    </Modal>
  );
}

/* ------------------------------------------------------------------ Settings */

export function SettingsDialog({ app, onSave, onClose }: { app: PaApp; onSave: (p: Pick<PaApp, 'name' | 'description' | 'rowLimit'>) => void; onClose: () => void }) {
  const [name, setName] = useState(app.name);
  const [description, setDescription] = useState(app.description);
  const [limit, setLimit] = useState(String(app.rowLimit));
  const n = Number(limit);
  const bad = !Number.isInteger(n) || n < 1 || n > 2000;
  return (
    <Modal title="Settings" okLabel="Save" onClose={onClose} onSubmit={() => !bad && name.trim() && onSave({ name: name.trim(), description: description.trim(), rowLimit: n })}>
      <h4 className="pa-h4">General</h4>
      <label className="bi-field">
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Name" />
      </label>
      <label className="bi-field">
        Description
        <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} aria-label="Description" placeholder="What the app does, who owns it, which data it uses" />
      </label>
      <label className="bi-field">
        Data row limit (non-delegable queries)
        <input value={limit} onChange={(e) => setLimit(e.target.value)} aria-label="Data row limit" inputMode="numeric" />
      </label>
      {bad && <p className="bi-err">Enter a number from 1 to 2000.</p>}
      <p className="bi-muted">The default is 500 and the maximum is 2000. A higher limit only hides a delegation problem until the list grows: fix the formula instead.</p>
      <p className="bi-muted">Orientation: {app.layout === 'phone' ? 'Phone (portrait)' : 'Tablet (landscape)'}</p>
    </Modal>
  );
}
