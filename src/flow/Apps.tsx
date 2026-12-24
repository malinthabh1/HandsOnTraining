/** The apps a flow works with: SharePoint, Outlook, Teams (with approvals), Forms and the Gemba app. */
import { useState } from 'react';
import { AddRegular, AttachRegular, DocumentRegular, FolderRegular, MailRegular, PeopleTeamRegular } from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { INCOMING, type Incoming } from './defs';
import { AUDITS, CHANNELS, FINDINGS, FOLDERS, FORM, localTime, ME, PARTS, showDay, SITE, TEAM, type Approval, type Item, type SpList, type World } from './model';

/* ------------------------------------------------------------------ SharePoint */

export function SharePoint({ world, onSave }: { world: World; onSave: (list: string, item: Item, created: boolean) => void }) {
  const [view, setView] = useState<string>(FINDINGS);
  const [edit, setEdit] = useState<Item | 'new' | null>(null);
  const [all, setAll] = useState(false);
  const list = world.lists.find((l) => l.name === view);
  const rows = list ? [...list.items].reverse() : [];
  const shown = all ? rows : rows.slice(0, 25);
  return (
    <div className="fl-app sp">
      <nav className="fl-side" aria-label={`${SITE} site`}>
        <b>{SITE}</b>
        {world.lists.map((l) => (
          <button key={l.name} type="button" className={view === l.name ? 'on' : ''} onClick={() => (setView(l.name), setAll(false))}>
            {l.name}
          </button>
        ))}
        <button type="button" className={view === 'Documents' ? 'on' : ''} onClick={() => setView('Documents')}>
          Documents
        </button>
      </nav>
      <div className="fl-app-main">
        {list ? (
          <>
            <div className="fl-bar">
              <button type="button" className="fl-primary" onClick={() => setEdit('new')}>
                <AddRegular /> New
              </button>
              <h3>{list.name}</h3>
              <span className="fl-muted">
                {list.items.length} items, newest first. Click one to edit it.
              </span>
            </div>
            <div className="fl-table-wrap">
              <table className="fl-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    {list.cols.map((c) => (
                      <th key={c.name}>{c.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((i) => (
                    <tr key={String(i.ID)} onClick={() => setEdit(i)}>
                      <td>
                        <button type="button" className="linkish" aria-label={`Edit item ${i.ID}`}>
                          {i.ID}
                        </button>
                      </td>
                      {list.cols.map((c) => (
                        <td key={c.name} className={c.type === 'date' ? 'nowrap' : undefined}>{c.type === 'date' ? showDay(i[c.name]) : (i[c.name] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {!list.items.length && <p className="fl-muted">This list is empty.</p>}
              {rows.length > shown.length && (
                <button type="button" className="linkish" onClick={() => setAll(true)}>
                  Show all {rows.length}
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="fl-bar">
              <h3>Documents</h3>
            </div>
            {FOLDERS.map((f) => {
              const files = world.files.filter((x) => x.folder === f);
              return (
                <section key={f} className="fl-folder">
                  <h4>
                    <FolderRegular /> {f} <small>{files.length}</small>
                  </h4>
                  {files.map((x) => (
                    <p key={x.name}>
                      <DocumentRegular /> {x.name} <small>{localTime(x.at)}</small> {x.empty && <span className="fl-err">0 KB: the file is empty</span>}
                    </p>
                  ))}
                </section>
              );
            })}
          </>
        )}
      </div>
      {edit && list && (
        <ItemForm
          list={list}
          item={edit === 'new' ? null : edit}
          onClose={() => setEdit(null)}
          onSave={(i) => {
            setEdit(null);
            onSave(list.name, i, edit === 'new');
          }}
        />
      )}
    </div>
  );
}

const CHOICES: Record<string, string[]> = {
  Area: ['Cutting', 'Sewing', 'Finishing', 'Washing', 'Packing', 'Stores'],
  Severity: ['1', '2', '3', '4', '5'],
  Status: ['Open', 'In progress', 'Escalated', 'Closed'],
};
const NEW: Record<string, Record<string, string>> = {
  [FINDINGS]: { Title: 'Wet floor by the boiler', Area: 'Washing', Severity: '4', AuditDate: '2026-12-18', OwnerEmail: 'nimali.silva@contoso.com', DueDate: '2026-12-21', Status: 'Open' },
  [PARTS]: { Title: 'Needle bar for L04', Part: 'NB-204', Qty: '2', RequesterEmail: 'kasun.perera@contoso.com', Status: 'Requested' },
  [AUDITS]: { Title: '', Area: '', Score: '', Comments: '' },
};

function ItemForm({ list, item, onClose, onSave }: { list: SpList; item: Item | null; onClose: () => void; onSave: (i: Item) => void }) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(list.cols.map((c) => [c.name, item ? String(item[c.name] ?? '') : (NEW[list.name]?.[c.name] ?? '')])));
  const [err, setErr] = useState(false);
  return (
    <Modal
      title={item ? `Edit item ${item.ID}` : `New item: ${list.name}`}
      okLabel="Save"
      onClose={onClose}
      onSubmit={() => {
        if (!v.Title.trim()) return setErr(true);
        const out: Item = { ID: item ? item.ID : Math.max(0, ...list.items.map((i) => Number(i.ID))) + 1 };
        for (const c of list.cols) out[c.name] = v[c.name].trim() === '' ? null : c.type === 'number' ? Number(v[c.name]) : v[c.name].trim();
        onSave(out);
      }}
    >
      {!item && <p className="fl-muted">An example is filled in. Change anything you like, or clear a field to leave it blank.</p>}
      {list.cols.map((c) => {
        const opts = CHOICES[c.name] && list.name === FINDINGS ? CHOICES[c.name] : null;
        return (
          <label key={c.name} className="dlg-row">
            <span>{c.name}</span>
            {opts ? (
              <select value={v[c.name]} onChange={(e) => setV({ ...v, [c.name]: e.target.value })}>
                <option value="">(blank)</option>
                {opts.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input type={c.type === 'number' ? 'number' : c.type === 'date' ? 'date' : 'text'} value={v[c.name]} onChange={(e) => setV({ ...v, [c.name]: e.target.value })} />
            )}
          </label>
        );
      })}
      {err && !v.Title.trim() && <p className="fl-err">Title is required.</p>}
    </Modal>
  );
}

/* ------------------------------------------------------------------ Outlook */

export function Outlook({ world, onReceive }: { world: World; onReceive: (m: Incoming) => void }) {
  const mails = [...world.mails].reverse();
  const [sel, setSel] = useState<string | null>(null);
  const cur = mails.find((m) => m.id === sel) ?? mails[0];
  return (
    <div className="fl-app outlook">
      <div className="fl-mails">
        <div className="fl-bar">
          <h3>
            <MailRegular /> Practice mail
          </h3>
        </div>
        <p className="fl-muted">Every email in this practice, whoever it’s for, newest first.</p>
        <label className="fl-recv">
          Receive a practice email:
          <select
            value=""
            onChange={(e) => {
              const m = INCOMING[Number(e.target.value)];
              if (m) onReceive(m);
            }}
          >
            <option value="">Choose…</option>
            {INCOMING.map((m, i) => (
              <option key={m.label} value={i}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        {mails.map((m) => (
          <button key={m.id} type="button" className={`fl-mail ${cur?.id === m.id ? 'on' : ''}`} onClick={() => setSel(m.id)}>
            <small>
              To {m.to} · {localTime(m.at)}
            </small>
            <b>{m.subject || '(no subject)'}</b>
          </button>
        ))}
        {!mails.length && <p className="fl-muted">No email yet. Emails your flows send appear here.</p>}
      </div>
      {cur && (
        <article className="fl-read">
          <h3>{cur.subject || '(no subject)'}</h3>
          <p className="fl-muted">
            From {cur.from}
            <br />
            To {cur.to}
            <br />
            {localTime(cur.at)}
          </p>
          <div className="fl-mailbody">{cur.body}</div>
          {cur.attachments?.map((a) => (
            <p key={a} className="fl-att">
              <AttachRegular /> {a}
            </p>
          ))}
        </article>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ approvals */

export function Approvals({ list, onAnswer }: { list: Approval[]; onAnswer: (id: string, who: string, response: 'Approve' | 'Reject', comments: string) => void }) {
  const [text, setText] = useState<Record<string, string>>({});
  if (!list.length) return <p className="fl-muted">No approvals yet. When a flow asks for one, it waits here for an answer.</p>;
  return (
    <div className="fl-approvals">
      {[...list].reverse().map((a) => (
        <section key={a.id} className={`fl-approval ${a.outcome ?? 'open'}`}>
          <h4>{a.title}</h4>
          <p className="fl-muted">
            {a.type} · from the flow {a.flow} · {localTime(a.at)}
          </p>
          {a.details && <div className="fl-mailbody">{a.details}</div>}
          {a.responses.map((r) => (
            <p key={r.who}>
              <b>{r.who}</b>: {r.response}
              {r.comments && <> · “{r.comments}”</>}
            </p>
          ))}
          {a.outcome ? (
            <p className={`fl-out ${a.outcome}`}>Outcome: {a.outcome}</p>
          ) : (
            a.to
              .filter((w) => !a.responses.some((r) => r.who === w))
              .map((who) => (
                <div key={who} className="fl-answer">
                  <span>
                    Answer as <b>{who}</b>
                  </span>
                  <input type="text" aria-label={`Comments from ${who}`} placeholder="Add a comment (optional)" value={text[a.id + who] ?? ''} onKeyDown={(e) => e.stopPropagation()} onChange={(e) => setText({ ...text, [a.id + who]: e.target.value })} />
                  <button type="button" className="fl-primary" onClick={() => onAnswer(a.id, who, 'Approve', text[a.id + who] ?? '')}>
                    Approve
                  </button>
                  <button type="button" className="fl-ghost" onClick={() => onAnswer(a.id, who, 'Reject', text[a.id + who] ?? '')}>
                    Reject
                  </button>
                </div>
              ))
          )}
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Teams */

export function Teams({ world, onAnswer }: { world: World; onAnswer: React.ComponentProps<typeof Approvals>['onAnswer'] }) {
  const waiting = world.approvals.filter((a) => !a.outcome).length;
  const [view, setView] = useState<string>(waiting ? 'Approvals' : CHANNELS[1]);
  const posts = world.posts.filter((p) => p.channel === view);
  return (
    <div className="fl-app teams">
      <nav className="fl-side" aria-label="Teams">
        <b>
          <PeopleTeamRegular /> {TEAM}
        </b>
        {CHANNELS.map((c) => (
          <button key={c} type="button" className={view === c ? 'on' : ''} onClick={() => setView(c)}>
            {c}
          </button>
        ))}
        <b>Apps</b>
        <button type="button" className={view === 'Approvals' ? 'on' : ''} onClick={() => setView('Approvals')}>
          Approvals {waiting > 0 && <span className="fl-badge">{waiting}</span>}
        </button>
      </nav>
      <div className="fl-app-main">
        <div className="fl-bar">
          <h3>{view}</h3>
        </div>
        {view === 'Approvals' ? (
          <Approvals list={world.approvals} onAnswer={onAnswer} />
        ) : (
          <>
            {posts.map((p) => (
              <section key={p.id} className="fl-post">
                <b>{p.by}</b> <small>{localTime(p.at)}</small>
                <div className="fl-mailbody">{p.text}</div>
              </section>
            ))}
            {!posts.length && <p className="fl-muted">No posts yet. Messages your flows post appear here.</p>}
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Forms */

export function Forms({ world, onSubmit }: { world: World; onSubmit: (v: Record<string, string>) => void }) {
  const START = { Area: 'Sewing', Score: '82', Comments: 'Tools back in place, floor marking worn' };
  const [v, setV] = useState<Record<string, string>>(START);
  const [sent, setSent] = useState(false);
  return (
    <div className="fl-app forms">
      <form
        className="fl-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(v);
          setSent(true);
        }}
      >
        <h3>{FORM}</h3>
        <p className="fl-muted">{world.responses.length} responses so far</p>
        {sent ? (
          <>
            <p>
              <b>Thanks! Your response was submitted.</b>
            </p>
            <button type="button" className="fl-ghost" onClick={() => setSent(false)}>
              Submit another response
            </button>
          </>
        ) : (
          <>
            <label>
              1. Area
              <select value={v.Area} onChange={(e) => setV({ ...v, Area: e.target.value })}>
                {CHOICES.Area.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <label>
              2. Score (0 to 100)
              <input type="number" min={0} max={100} required value={v.Score} onChange={(e) => setV({ ...v, Score: e.target.value })} />
            </label>
            <label>
              3. Comments
              <input type="text" value={v.Comments} onChange={(e) => setV({ ...v, Comments: e.target.value })} />
            </label>
            <button type="submit" className="fl-primary">
              Submit
            </button>
          </>
        )}
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ the Gemba app (Power Apps) */

export const APP_FLOW = 'Gemba-Escalate';

export function GembaApp({ world, ready, result, onEscalate }: { world: World; ready: boolean; result: string | null; onEscalate: (id: number) => void }) {
  const open = [...(world.lists.find((l) => l.name === FINDINGS)?.items ?? [])].reverse().filter((i) => i.Status !== 'Closed').slice(0, 6);
  const [sel, setSel] = useState<number>(Number(open[0]?.ID ?? 0));
  return (
    <div className="fl-app gemba">
      <div className="fl-phone">
        <header>Gemba findings</header>
        {open.map((i) => (
          <button key={String(i.ID)} type="button" className={sel === i.ID ? 'on' : ''} aria-pressed={sel === i.ID} onClick={() => setSel(Number(i.ID))}>
            <b>{i.Title}</b>
            <small>
              ID {i.ID} · {i.Area} · {i.Status}
            </small>
          </button>
        ))}
        <button type="button" className="fl-esc" onClick={() => onEscalate(sel)}>
          Escalate
        </button>
        {result !== null && (
          <p className="fl-notify" role="status">
            {result}
          </p>
        )}
      </div>
      <div className="fl-app-main">
        <h3>The Escalate button’s OnSelect</h3>
        <pre className="fl-json">{`Set(varResult,\n  '${APP_FLOW}'.Run(galFindings.Selected.ID));\nNotify(varResult.result)`}</pre>
        <p className={ready ? 'fl-muted' : 'fl-err'}>
          {ready ? `${APP_FLOW} is added in the app’s Power Automate pane.` : `The app can’t find a flow named ${APP_FLOW} yet. Build it with the trigger When Power Apps calls a flow (V2), save it, and it’s added here.`}
        </p>
        <p className="fl-muted">Signed in as {ME.name}</p>
      </div>
    </div>
  );
}
