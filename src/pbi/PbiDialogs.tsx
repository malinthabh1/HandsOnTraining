/** Power BI Desktop dialogs: Save as, Publish, Edit relationship, Manage roles and View as. */
import { useState } from 'react';
import { Modal } from '../grid/Dialogs';
import { checkExpr, colIx, findTable, vkey, type Model } from './dax';
import { newId, WORKSPACES, type Cross, type Pbix, type Rel, type Role } from './model';

export function SaveDialog({ name, onClose, onSave }: { name: string; onClose: () => void; onSave: (name: string, where: 'cloud' | 'local') => void }) {
  const [n, setN] = useState(name);
  const [where, setWhere] = useState<'sp' | 'od' | 'pc'>('sp');
  const [note, setNote] = useState<string | null>(null);
  return (
    <Modal
      title="Save As"
      okLabel="Save"
      onClose={onClose}
      onSubmit={() => {
        const v = n.trim().replace(/\.pbix$/i, '');
        if (!v) return setNote('Give the file a name.');
        if (/[\\/:*?"<>|]/.test(v)) return setNote('File names can’t contain \\ / : * ? " < > |');
        onSave(v, where === 'pc' ? 'local' : 'cloud');
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="bi-sa">File name:</label>
        <div className="wd-ext">
          <input id="bi-sa" value={n} onChange={(e) => setN(e.target.value)} />
          <span>.pbix</span>
        </div>
        <span>Save to:</span>
        <div className="wd-where">
          <label>
            <input type="radio" name="bi-where" checked={where === 'sp'} onChange={() => setWhere('sp')} /> SharePoint – Production team site <small>(the team can find it; refresh works)</small>
          </label>
          <label>
            <input type="radio" name="bi-where" checked={where === 'od'} onChange={() => setWhere('od')} /> OneDrive – Personal
          </label>
          <label>
            <input type="radio" name="bi-where" checked={where === 'pc'} onChange={() => setWhere('pc')} /> This PC <small>(only on your laptop)</small>
          </label>
        </div>
      </div>
      <p className="dlg-note practice">Practice: the file stays in this browser.</p>
      {note && <p className="dlg-note warn">{note}</p>}
    </Modal>
  );
}

export function PublishDialog({ onClose, onPublish }: { onClose: () => void; onPublish: (ws: string) => void }) {
  const [ws, setWs] = useState<string | null>(null);
  return (
    <Modal
      title="Publish to Power BI"
      okLabel="Select"
      onClose={onClose}
      onSubmit={() => {
        if (!ws) return;
        onPublish(ws);
        onClose();
      }}
    >
      <p>Select a destination</p>
      <div className="bi-ws-list" role="radiogroup" aria-label="Workspaces">
        {WORKSPACES.map((w) => (
          <label key={w} className={ws === w ? 'on' : ''}>
            <input type="radio" name="bi-ws" checked={ws === w} onChange={() => setWs(w)} /> {w}
            {w === 'My workspace' && <small> · only you</small>}
          </label>
        ))}
      </div>
      <p className="dlg-note practice">Practice: nothing leaves this browser.</p>
    </Modal>
  );
}

export function PublishedDialog({ name, ws, onOpen, onClose }: { name: string; ws: string; onOpen: () => void; onClose: () => void }) {
  return (
    <Modal title="Publishing to Power BI" onClose={onClose} noCancel okLabel="Got it" onSubmit={onClose}>
      <p>
        <b>✓ Success!</b>
      </p>
      <p>
        <button type="button" className="linkish" onClick={onOpen}>
          Open ‘{name}.pbix’ in Power BI
        </button>{' '}
        ({ws})
      </p>
    </Modal>
  );
}

/** Cardinality from the first column's table to the second's, as Power BI words it. */
export function cardinality(m: Model, first: { table: string; col: string }, second: { table: string; col: string }): string {
  const uniq = (t: string, c: string) => {
    const tb = findTable(m, t);
    if (!tb) return false;
    const i = colIx(tb, c);
    const ks = tb.rows.map((r) => vkey(r[i]));
    return new Set(ks).size === ks.length;
  };
  const a = uniq(first.table, first.col);
  const b = uniq(second.table, second.col);
  return a && b ? 'One to one (1:1)' : a ? 'One to many (1:*)' : b ? 'Many to one (*:1)' : 'Many to many (*:*)';
}

export function RelDialog({ m, rel, onSave, onDelete, onClose }: { m: Model; rel: Rel; onSave: (r: Rel) => void; onDelete: () => void; onClose: () => void }) {
  const [cross, setCross] = useState<Cross>(rel.cross);
  const [active, setActive] = useState(rel.active);
  const sample = (t: string) => findTable(m, t)?.rows.slice(0, 3) ?? [];
  const head = (t: string) => findTable(m, t)?.cols ?? [];
  const Box = ({ t, c }: { t: string; c: string }) => (
    <div className="bi-rel-box">
      <b>{t}</b>
      <table className="bi-grid small">
        <thead>
          <tr>
            {head(t).map((x) => (
              <th key={x.name} className={x.name === c ? 'sel' : ''}>
                {x.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sample(t).map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j} className={head(t)[j]?.name === c ? 'sel' : ''}>
                  {v === null ? '' : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <Modal
      title="Edit relationship"
      wide
      onClose={onClose}
      onSubmit={() => {
        onSave({ ...rel, cross, active });
        onClose();
      }}
      footer={
        <button type="button" className="danger" onClick={() => (onDelete(), onClose())}>
          Delete
        </button>
      }
    >
      <Box t={rel.many.table} c={rel.many.col} />
      <Box t={rel.one.table} c={rel.one.col} />
      <div className="dlg-grid">
        <span>Cardinality</span>
        <b>{cardinality(m, rel.many, rel.one)}</b>
        <label htmlFor="bi-cross">Cross-filter direction</label>
        <select id="bi-cross" value={cross} onChange={(e) => setCross(e.target.value as Cross)}>
          <option value="single">Single</option>
          <option value="both">Both</option>
        </select>
        <span />
        <label>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Make this relationship active
        </label>
      </div>
      <p className="dlg-note">Single: filters flow from {rel.one.table} to {rel.many.table}. Use Both only when you need it.</p>
    </Modal>
  );
}

export function RolesDialog({ m, roles, onSave, onClose }: { m: Model; roles: Role[]; onSave: (r: Role[]) => void; onClose: () => void }) {
  const [list, setList] = useState<Role[]>(roles.length ? roles : []);
  const [cur, setCur] = useState<string | null>(roles[0]?.id ?? null);
  const [err, setErr] = useState<string | null>(null);
  const role = list.find((r) => r.id === cur);
  const set = (patch: Partial<Role>) => setList((l) => l.map((r) => (r.id === cur ? { ...r, ...patch } : r)));
  const tables = m.tables.map((t) => t.name);
  return (
    <Modal
      title="Manage security roles"
      wide
      okLabel="Save"
      onClose={onClose}
      onSubmit={() => {
        for (const r of list) {
          if (!r.name.trim()) return setErr('Every role needs a name.');
          for (const f of r.filters) {
            const e = f.expr.trim() && checkExpr(m, f.expr, 'column', f.table);
            if (e) return setErr(`${r.name} › ${f.table}: ${e}`);
          }
        }
        onSave(list.map((r) => ({ ...r, filters: r.filters.filter((f) => f.expr.trim()) })));
        onClose();
      }}
    >
      <div className="bi-roles">
        <div className="bi-roles-list">
          <b>Roles</b>
          {list.map((r) => (
            <button key={r.id} type="button" className={r.id === cur ? 'on' : ''} onClick={() => setCur(r.id)}>
              {r.name || '(no name)'}
            </button>
          ))}
          <button
            type="button"
            className="bi-new"
            onClick={() => {
              const r: Role = { id: newId('role'), name: `Role ${list.length + 1}`, filters: [{ table: tables.find((t) => t === 'Line') ?? tables[0], expr: '' }] };
              setList((l) => [...l, r]);
              setCur(r.id);
            }}
          >
            + New
          </button>
        </div>
        {role ? (
          <div className="bi-roles-edit">
            <label className="bi-field">
              Role name
              <input value={role.name} onChange={(e) => set({ name: e.target.value })} />
            </label>
            {role.filters.map((f, i) => (
              <div key={i} className="bi-role-f">
                <label className="bi-field">
                  Table
                  <select value={f.table} onChange={(e) => set({ filters: role.filters.map((x, j) => (j === i ? { ...x, table: e.target.value } : x)) })}>
                    {tables.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="bi-field">
                  Filter data (DAX)
                  <textarea rows={3} spellCheck={false} value={f.expr} placeholder={'[Plant] = "Dulayl"'} onChange={(e) => set({ filters: role.filters.map((x, j) => (j === i ? { ...x, expr: e.target.value } : x)) })} />
                </label>
              </div>
            ))}
            <button type="button" className="linkish" onClick={() => set({ filters: [...role.filters, { table: tables[0], expr: '' }] })}>
              + Add a filter on another table
            </button>
            <button type="button" className="linkish danger" onClick={() => (setList((l) => l.filter((r) => r.id !== cur)), setCur(null))}>
              Delete role
            </button>
          </div>
        ) : (
          <p className="bi-roles-edit">Click + New to create a role.</p>
        )}
      </div>
      <p className="dlg-note">A role shows its members only the rows its filter keeps. Filters on a dimension (Line) flow to the fact table (Output).</p>
      {err && <p className="dlg-note warn">{err}</p>}
    </Modal>
  );
}

export function ViewAsDialog({ roles, current, onOk, onClose }: { roles: Role[]; current: string | null; onOk: (role: string | null) => void; onClose: () => void }) {
  const [pick, setPick] = useState<string | null>(current);
  return (
    <Modal
      title="View as roles"
      onClose={onClose}
      onSubmit={() => {
        onOk(pick);
        onClose();
      }}
    >
      {!roles.length && <p>There are no roles yet. Create one with Modeling › Manage roles.</p>}
      <label>
        <input type="radio" name="bi-va" checked={pick === null} onChange={() => setPick(null)} /> None (see everything)
      </label>
      {roles.map((r) => (
        <label key={r.id} className="bi-block">
          <input type="radio" name="bi-va" checked={pick === r.name} onChange={() => setPick(r.name)} /> {r.name}
        </label>
      ))}
    </Modal>
  );
}

/** The service's Manage access pane. */
export function AccessDialog({ pbix, onSave, onClose }: { pbix: Pbix; onSave: (a: Pbix['service']['access']) => void; onClose: () => void }) {
  const [list, setList] = useState(pbix.service.access);
  const [who, setWho] = useState('');
  const [role, setRole] = useState<Pbix['service']['access'][number]['role']>('Viewer');
  const ROLES = ['Admin', 'Member', 'Contributor', 'Viewer'] as const;
  return (
    <Modal title={`Manage access: ${pbix.service.workspace}`} wide okLabel="Done" onClose={onClose} onSubmit={() => (onSave(list), onClose())}>
      <table className="bi-access">
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>You</td>
            <td>Admin</td>
            <td />
          </tr>
          {list.map((a, i) => (
            <tr key={a.who}>
              <td>{a.who}</td>
              <td>
                <select aria-label={`Role for ${a.who}`} value={a.role} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? { ...x, role: e.target.value as typeof a.role } : x)))}>
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </td>
              <td>
                <button type="button" className="linkish" onClick={() => setList((l) => l.filter((_, j) => j !== i))}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="bi-add-people">
        <select aria-label="Person or group" value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="">Add people or groups…</option>
          {['Line supervisors', 'Production managers', 'Kasun Perera', 'Rania Haddad', 'Planning team']
            .filter((p) => !list.some((a) => a.who === p))
            .map((p) => (
              <option key={p}>{p}</option>
            ))}
        </select>
        <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button type="button" disabled={!who} onClick={() => (setList((l) => [...l, { who, role }]), setWho(''))}>
          Add
        </button>
      </div>
      <p className="dlg-note">Viewer: view and interact only. Contributor: publish and edit. Member: also share. Admin: everything, including access.</p>
    </Modal>
  );
}
