/**
 * The Gemba Walk SharePoint site: the GembaFindings list (newest items first), + Add column,
 * column settings (rename, required, delete) and list permissions.
 */
import { useMemo, useState } from 'react';
import { AddRegular, ArrowLeftRegular, ChevronDownRegular, DeleteRegular, SettingsRegular, ShieldPersonRegular } from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { cellText, listItems, SITE } from './gemba';
import { ADD_TYPES, COL_TYPE_NAMES, internalName, isIdent, showDate, type ColType, type ListCol, type PermLevel, type SpList } from './model';
import { DIRECTORY } from './PaDialogs';

interface Props {
  list: SpList;
  onList: (l: SpList, undoable: boolean) => void;
  cmd: (name: string, detail?: string) => void;
  say: (msg: string) => void;
  onBack: () => void;
}

const SHOW = 60;

export default function PaSharePoint({ list, onList, cmd, say, onBack }: Props) {
  const items = useMemo(() => listItems(list), [list]);
  const shown = items.slice(-SHOW).reverse();
  const [colMenu, setColMenu] = useState<string | null>(null);
  const [adding, setAdding] = useState<ColType | 'menu' | null>(null);
  const [editing, setEditing] = useState<ListCol | null>(null);
  const [perms, setPerms] = useState(false);

  const addCol = (type: ColType, display: string, required: boolean, choices: string[]) => {
    const name = internalName(display);
    if (!display.trim()) return say('Enter a name for the column.');
    if (list.cols.some((c) => c.name.toLowerCase() === name.toLowerCase() || c.display.toLowerCase() === display.trim().toLowerCase())) return say(`There’s already a column named ${display.trim()}.`);
    const col: ListCol = { name, display: display.trim(), type, required: required || undefined, fresh: true, ...(type === 'choice' ? { choices } : {}) };
    onList({ ...list, cols: [...list.cols, col] }, true);
    cmd('addColumn', `${name}:${type}`);
    setAdding(null);
    if (name !== display.trim()) say(`${display.trim()} was created. Its internal name is ${name}: SharePoint keeps the space as _x0020_, and that name never changes.`);
  };
  const deleteCol = (c: ListCol) => {
    onList({ ...list, cols: list.cols.filter((x) => x.name !== c.name) }, true);
    cmd('deleteColumn', c.name);
    setEditing(null);
  };

  return (
    <div className="pa-sp">
      <header className="pa-sp-top">
        <button type="button" className="pa-sp-back" onClick={onBack}>
          <ArrowLeftRegular /> Back to Power Apps Studio
        </button>
        <span className="pa-sp-site">
          <b>{SITE}</b> · SharePoint
        </span>
        <span className="bi-top-gap" />
        <button type="button" className="pa-sp-cmd" onClick={() => (setPerms(true), cmd('listPerms'))}>
          <SettingsRegular /> Settings › List permissions
        </button>
      </header>
      <div className="pa-sp-bar">
        <h2>{list.name}</h2>
        <div className="pa-menu-wrap">
          <button type="button" className="pa-sp-cmd" onClick={() => setAdding(adding === 'menu' ? null : 'menu')} aria-haspopup="menu" aria-expanded={adding === 'menu'}>
            <AddRegular /> Add column
          </button>
          {adding === 'menu' && (
            <ul className="pa-menu" role="menu">
              {ADD_TYPES.map((t) => (
                <li key={t}>
                  <button type="button" role="menuitem" onClick={() => setAdding(t)}>
                    {COL_TYPE_NAMES[t]}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className="bi-muted">
          {items.length.toLocaleString('en-US')} items · showing the newest {Math.min(SHOW, items.length)}
        </span>
      </div>
      <div className="pa-sp-grid">
        <table className="pa-table">
          <thead>
            <tr>
              <th>ID</th>
              {list.cols.map((c) => (
                <th key={c.name}>
                  <div className="pa-menu-wrap">
                    <button type="button" className="pa-colhead" onClick={() => setColMenu(colMenu === c.name ? null : c.name)} aria-haspopup="menu" title={`${c.display} (${COL_TYPE_NAMES[c.type]})`}>
                      {c.display}
                      {c.required && <b className="pa-req"> *</b>} <ChevronDownRegular />
                    </button>
                    {colMenu === c.name && (
                      <ul className="pa-menu" role="menu">
                        <li className="pa-menu-note">{COL_TYPE_NAMES[c.type]}</li>
                        <li>
                          <button type="button" role="menuitem" onClick={() => (setEditing(c), setColMenu(null))}>
                            Column settings › Edit
                          </button>
                        </li>
                      </ul>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((it) => (
              <tr key={String(it.ID)}>
                <td className="pa-num">{String(it.ID)}</td>
                {list.cols.map((c) => (
                  <td key={c.name} className={c.type === 'number' ? 'pa-num' : ''}>
                    {c.type === 'date' && typeof it[c.name] === 'number' ? showDate(it[c.name] as number) : cellText(c, it[c.name])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {adding && adding !== 'menu' && <AddColumn type={adding} onAdd={addCol} onClose={() => setAdding(null)} />}
      {editing && (
        <EditColumn
          col={editing}
          onSave={(display, required) => {
            onList({ ...list, cols: list.cols.map((c) => (c.name === editing.name ? { ...c, display, required: required || undefined } : c)) }, true);
            cmd('editColumn', `${editing.name}:${display}`);
            setEditing(null);
          }}
          onDelete={() => (editing.name === 'Title' ? say('Title is the list’s built-in column, so it can’t be deleted. You can rename it.') : deleteCol(editing))}
          onClose={() => setEditing(null)}
        />
      )}
      {perms && (
        <PermsDialog
          list={list}
          onChange={(p, what) => (onList({ ...list, perms: p }, true), cmd('perms', what))}
          onClose={() => setPerms(false)}
        />
      )}
    </div>
  );
}

function AddColumn({ type, onAdd, onClose }: { type: ColType; onAdd: (t: ColType, name: string, required: boolean, choices: string[]) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [required, setRequired] = useState(false);
  const [choices, setChoices] = useState('Open\nIn progress\nClosed');
  return (
    <Modal title={`Create a column: ${COL_TYPE_NAMES[type]}`} okLabel="Save" onClose={onClose} onSubmit={() => onAdd(type, name, required, choices.split('\n').map((s) => s.trim()).filter(Boolean))}>
      <label className="bi-field">
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Name" />
      </label>
      {name.trim() && !isIdent(name.trim()) && <p className="pa-warn-line">The internal name will be {internalName(name)}. Power Apps formulas use the internal name, and it never changes, so leave out spaces and symbols.</p>}
      {type === 'choice' && (
        <label className="bi-field">
          Choices (one per line)
          <textarea rows={4} value={choices} onChange={(e) => setChoices(e.target.value)} aria-label="Choices" />
        </label>
      )}
      <label className="pa-pick">
        <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} /> Require that this column contains information
      </label>
    </Modal>
  );
}

function EditColumn({ col, onSave, onDelete, onClose }: { col: ListCol; onSave: (display: string, required: boolean) => void; onDelete: () => void; onClose: () => void }) {
  const [display, setDisplay] = useState(col.display);
  const [required, setRequired] = useState(!!col.required);
  return (
    <Modal
      title="Edit column"
      okLabel="Save"
      onClose={onClose}
      onSubmit={() => display.trim() && onSave(display.trim(), required)}
      footer={
        <button type="button" className="ghost pa-danger" onClick={onDelete}>
          <DeleteRegular /> Delete
        </button>
      }
    >
      <label className="bi-field">
        Name
        <input value={display} onChange={(e) => setDisplay(e.target.value)} aria-label="Name" />
      </label>
      <p className="bi-muted">
        Type: {COL_TYPE_NAMES[col.type]} · Internal name: <code>{col.name}</code> (renaming changes only the display name)
      </p>
      <label className="pa-pick">
        <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} /> Require that this column contains information
      </label>
    </Modal>
  );
}

const LEVELS: PermLevel[] = ['Read', 'Edit', 'Full control'];

function PermsDialog({ list, onChange, onClose }: { list: SpList; onChange: (p: SpList['perms'], what: string) => void; onClose: () => void }) {
  const [who, setWho] = useState('');
  const [level, setLevel] = useState<PermLevel>('Edit');
  const known = DIRECTORY.find((d) => d.who.toLowerCase() === who.trim().toLowerCase());
  const grant = () => {
    if (!known) return;
    onChange([...list.perms.filter((p) => p.who !== known.who), { who: known.who, level }], `${known.who}:${level}`);
    setWho('');
  };
  return (
    <Modal title={`Permissions: ${list.name}`} onClose={onClose} noCancel wide>
      <table className="pa-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Permission level</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {list.perms.map((p) => (
            <tr key={p.who}>
              <td>
                <ShieldPersonRegular /> {p.who}
              </td>
              <td>
                <select value={p.level} aria-label={`Permission level for ${p.who}`} onChange={(e) => onChange(list.perms.map((x) => (x.who === p.who ? { ...x, level: e.target.value as PermLevel } : x)), `${p.who}:${e.target.value}`)}>
                  {LEVELS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </td>
              <td>
                {!p.who.startsWith('Gemba Walk Owners') && (
                  <button type="button" className="linkish danger" onClick={() => onChange(list.perms.filter((x) => x.who !== p.who), `${p.who}:none`)}>
                    Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h4 className="pa-h4">Grant permissions</h4>
      <div className="pa-grant">
        <input list="pa-dir" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Enter a name or group" placeholder="Enter a name or group" />
        <datalist id="pa-dir">
          {DIRECTORY.map((d) => (
            <option key={d.who} value={d.who} />
          ))}
        </datalist>
        <select value={level} onChange={(e) => setLevel(e.target.value as PermLevel)} aria-label="Permission level">
          {LEVELS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <button type="button" className="btn primary" disabled={!known} onClick={grant}>
          Share
        </button>
      </div>
      <p className="bi-muted">People who use the app need Edit on the list to add and change findings. Read lets them see it only.</p>
    </Modal>
  );
}
