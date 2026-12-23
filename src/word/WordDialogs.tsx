/** Dialogs of the Word practice: Replace, Word Count, Print / PDF, Share, Alt Text, pictures, Save As. */
import { useState } from 'react';
import { Modal } from '../grid/Dialogs';
import { Msg } from '../i18n/Msg';
import { PICTURES } from './model';

export function ReplaceDialog({
  onClose,
  onFindNext,
  onReplace,
  onReplaceAll,
}: {
  onClose: () => void;
  onFindNext: (what: string, mc: boolean, ww: boolean) => string | null;
  onReplace: (what: string, withText: string, mc: boolean, ww: boolean) => string | null;
  onReplaceAll: (what: string, withText: string, mc: boolean, ww: boolean) => string;
}) {
  const [what, setWhat] = useState('');
  const [withText, setWith] = useState('');
  const [mc, setMc] = useState(false);
  const [ww, setWw] = useState(false);
  const [more, setMore] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="wd-float-dlg" role="dialog" aria-label="Find and Replace" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="dlg-title">
        <span>Find and Replace</span>
        <button type="button" className="dlg-x" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      <div className="dlg-body">
        <div className="dlg-grid">
          <label htmlFor="wr-what">Find what:</label>
          <input id="wr-what" autoFocus value={what} onChange={(e) => setWhat(e.target.value)} />
          <label htmlFor="wr-with">Replace with:</label>
          <input id="wr-with" value={withText} onChange={(e) => setWith(e.target.value)} />
        </div>
        <button type="button" className="linkish" onClick={() => setMore((m) => !m)} aria-expanded={more}>
          {more ? '<< Less' : 'More >>'}
        </button>
        {more && (
          <div className="wd-opts">
            <label>
              <input type="checkbox" checked={mc} onChange={(e) => setMc(e.target.checked)} /> Match case
            </label>
            <label>
              <input type="checkbox" checked={ww} onChange={(e) => setWw(e.target.checked)} /> Find whole words only
            </label>
          </div>
        )}
        {note && <p className="dlg-note"><Msg t={note} /></p>}
      </div>
      <div className="dlg-foot">
        <button type="button" className="ghost" onClick={() => setNote(onReplace(what, withText, mc, ww))}>
          Replace
        </button>
        <button type="button" className="btn" onClick={() => setNote(onReplaceAll(what, withText, mc, ww))}>
          Replace All
        </button>
        <button type="button" className="ghost" onClick={() => setNote(onFindNext(what, mc, ww))}>
          Find Next
        </button>
        <button type="button" className="ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

export function WordCountDialog({ stats, onClose }: { stats: [string, number][]; onClose: () => void }) {
  return (
    <Modal title="Word Count" onClose={onClose} onSubmit={onClose} noCancel okLabel="Close">
      <table className="wd-stats">
        <tbody>
          {stats.map(([k, v]) => (
            <tr key={k}>
              <th>{k}</th>
              <td>{v.toLocaleString('en-US')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}

export function PrintDialog({
  mode,
  pages,
  size,
  landscape,
  onClose,
  onDone,
  options,
}: {
  mode: 'print' | 'pdf';
  /** Desktop app: the PDF's Options (bookmarks from headings) */
  options?: boolean;
  pages: number;
  size: string;
  landscape: boolean;
  onClose: () => void;
  onDone: (range: string, printer: string, copies: number, bookmarks: boolean) => void;
}) {
  const [printer, setPrinter] = useState(mode === 'pdf' ? 'Microsoft Print to PDF' : 'Office printer (Floor 2)');
  const [which, setWhich] = useState<'all' | 'custom'>('all');
  const [range, setRange] = useState('');
  const [copies, setCopies] = useState('1');
  const [note, setNote] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [marks, setMarks] = useState(false);
  const valid = (s: string) => {
    const parts = s.split(',').map((x) => x.trim()).filter(Boolean);
    return parts.length > 0 && parts.every((p) => /^(\d+)(\s*-\s*(\d+))?$/.test(p) && p.split('-').every((n) => Number(n) >= 1 && Number(n) <= pages));
  };
  return (
    <Modal
      title={mode === 'pdf' ? (options ? 'Publish as PDF or XPS' : 'Download as PDF') : 'Print'}
      wide
      onClose={onClose}
      okLabel={mode === 'pdf' ? (options ? 'Publish' : 'Download') : 'Print'}
      onSubmit={() => {
        if (which === 'custom' && !valid(range)) return setNote(`Type pages like 1-3 or 2 (this document has ${pages} page${pages === 1 ? '' : 's'}).`);
        const r = which === 'all' ? 'all' : range.replace(/\s+/g, '');
        onDone(r, printer, Number(copies) || 1, marks);
        setNote(null);
        setDone(
          printer.includes('PDF')
            ? `Practice only: no file was made. In Word you'd get a PDF of ${r === 'all' ? 'every page' : `pages ${r}`}. Check it before sending.`
            : `Practice only: nothing was printed. In Word, ${r === 'all' ? 'every page' : `pages ${r}`} would print on ${printer}.`,
        );
      }}
    >
      <p className="dlg-note practice">Practice dialog: nothing is printed or downloaded.</p>
      <div className="wd-print">
        <div className="dlg-grid">
          <label htmlFor="wp-printer">Printer:</label>
          <select id="wp-printer" value={printer} onChange={(e) => setPrinter(e.target.value)}>
            <option>Microsoft Print to PDF</option>
            <option>Office printer (Floor 2)</option>
          </select>
          <span>Pages:</span>
          <div className="wd-pages">
            <label>
              <input type="radio" name="wp-which" checked={which === 'all'} onChange={() => setWhich('all')} /> All ({pages})
            </label>
            <label>
              <input type="radio" name="wp-which" checked={which === 'custom'} onChange={() => setWhich('custom')} /> Pages:
            </label>
            <input aria-label="Pages to print" placeholder="e.g. 2-3" value={range} onFocus={() => setWhich('custom')} onChange={(e) => setRange(e.target.value)} style={{ width: 90 }} />
          </div>
          <label htmlFor="wp-copies">Copies:</label>
          <input id="wp-copies" type="number" min={1} value={copies} onChange={(e) => setCopies(e.target.value)} style={{ width: 70 }} />
          <span>Paper:</span>
          <span>
            {size}, {landscape ? 'Landscape' : 'Portrait'} <small>(from Layout)</small>
          </span>
          {options && mode === 'pdf' && (
            <>
              <span>Options:</span>
              <label className="wx-check">
                <input type="checkbox" checked={marks} onChange={(e) => setMarks(e.target.checked)} /> Create bookmarks using: Headings
              </label>
            </>
          )}
        </div>
        <div className="wd-preview" aria-hidden>
          {Array.from({ length: Math.min(pages, 4) }, (_, i) => (
            <div key={i} className={`wd-prev-page ${landscape ? 'land' : ''}`}>
              <i />
              <i />
              <i />
              <span>{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
      {done && <p className="dlg-note pass"><Msg t={done} /></p>}
    </Modal>
  );
}

export function WShareDialog({ name, onClose, onShare, app = 'Word' }: { name: string; onClose: () => void; onShare: (to: string, perm: 'view' | 'edit', how: 'people' | 'link') => void; app?: string }) {
  const [to, setTo] = useState('');
  const [perm, setPerm] = useState<'view' | 'edit'>('edit');
  const [done, setDone] = useState<string | null>(null);
  return (
    <Modal
      title={`Share "${name}"`}
      onClose={onClose}
      okLabel="Send"
      onSubmit={() => {
        if (!to.trim()) return setDone('Type a name first, like "Partner".');
        onShare(to.trim(), perm, 'people');
        setDone(`Practice only: nothing was sent. In ${app}, ${to.trim()} would get a link they ${perm === 'view' ? 'can view but not change' : 'can edit'}.`);
      }}
      footer={
        <button
          type="button"
          className="ghost"
          onClick={() => {
            onShare('link', perm, 'link');
            setDone(`Practice only: no link was made. In ${app}, Copy link gives a ${perm === 'view' ? 'view-only' : 'can-edit'} link.`);
          }}
        >
          Copy link
        </button>
      }
    >
      <p className="dlg-note practice">Practice dialog. Nothing leaves this browser, so don't type a real email address — a name like "Partner" is fine.</p>
      <div className="dlg-grid">
        <label htmlFor="ws-to">Specific people:</label>
        <input id="ws-to" value={to} placeholder="Add a name" onChange={(e) => setTo(e.target.value)} />
        <label htmlFor="ws-perm">Permission:</label>
        <select id="ws-perm" value={perm} onChange={(e) => setPerm(e.target.value as 'view' | 'edit')}>
          <option value="edit">Can edit</option>
          <option value="view">Can view</option>
        </select>
      </div>
      {done && <p className="dlg-note pass"><Msg t={done} /></p>}
    </Modal>
  );
}

export function AltTextDialog({ initial, onClose, onSave }: { initial: string; onClose: () => void; onSave: (alt: string) => void }) {
  const [alt, setAlt] = useState(initial);
  return (
    <Modal
      title="Alt Text"
      onClose={onClose}
      okLabel="Save"
      onSubmit={() => {
        onSave(alt.trim());
        onClose();
      }}
    >
      <p className="dlg-text">How would you describe this picture to someone who can't see it? One or two sentences.</p>
      <textarea className="wd-alt" aria-label="Alt text" rows={3} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="e.g. Bar chart of output by line for November" autoFocus />
    </Modal>
  );
}

export function PicturesDialog({ kind, onClose, onInsert }: { kind: 'stock' | 'icon'; onClose: () => void; onInsert: (id: string) => void }) {
  const items = Object.entries(PICTURES).filter(([, p]) => p.kind === kind);
  const [pick, setPick] = useState(items[0]?.[0] ?? '');
  return (
    <Modal
      title={kind === 'stock' ? 'Stock Images' : 'Icons'}
      wide
      onClose={onClose}
      okLabel="Insert"
      onSubmit={() => {
        if (!pick) return;
        onInsert(pick);
        onClose();
      }}
    >
      <div className="wd-pics" role="listbox" aria-label={kind === 'stock' ? 'Stock images' : 'Icons'}>
        {items.map(([id, p]) => (
          <button key={id} type="button" role="option" aria-selected={pick === id} className={pick === id ? 'on' : ''} onClick={() => setPick(id)} onDoubleClick={() => (onInsert(id), onClose())}>
            <img src={p.src} alt="" />
            <span>{p.label}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

export function SaveAsDialog({ name, cloud, onClose, onSave, ext = '.docx', example = 'Line Output Report – Nov 2026', types, type }: { name: string; cloud: boolean; onClose: () => void; onSave: (name: string, where: 'onedrive' | 'device', type?: string) => void; ext?: string; example?: string; types?: [string, string][]; type?: string }) {
  const [kind, setKind] = useState(type ?? types?.[0][0]);
  const [n, setN] = useState(name);
  const [where, setWhere] = useState<'onedrive' | 'device'>(cloud ? 'onedrive' : 'onedrive');
  const [note, setNote] = useState<string | null>(null);
  return (
    <Modal
      title="Save As"
      onClose={onClose}
      okLabel="Save"
      onSubmit={() => {
        const v = n.trim().replace(/\.(docx|dotx|docm|pptx|potx)$/i, '');
        if (!v) return setNote('Give the file a name.');
        if (/[\\/:*?"<>|]/.test(v)) return setNote('File names can’t contain \\ / : * ? " < > |');
        onSave(v, where, kind);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="sa-name">File name:</label>
        <div className="wd-ext">
          <input id="sa-name" value={n} onChange={(e) => setN(e.target.value)} />
          <span>{kind ? `.${kind}` : ext}</span>
        </div>
        {types && (
          <>
            <label htmlFor="sa-type">Save as type:</label>
            <select id="sa-type" value={kind} onChange={(e) => setKind(e.target.value)}>
              {types.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </>
        )}
        <span>Save to:</span>
        <div className="wd-where">
          <label>
            <input type="radio" name="sa-where" checked={where === 'onedrive'} onChange={() => setWhere('onedrive')} /> OneDrive – Personal <small>(AutoSave on, version history)</small>
          </label>
          <label>
            <input type="radio" name="sa-where" checked={where === 'device'} onChange={() => setWhere('device')} /> This PC <small>(no AutoSave)</small>
          </label>
        </div>
      </div>
      <p className="dlg-note practice">Practice: the file stays in this browser. A good name says what and when — e.g. “{example}”.</p>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

export function RenameDialog({ name, onClose, onSave }: { name: string; onClose: () => void; onSave: (name: string) => void }) {
  const [n, setN] = useState(name);
  return (
    <Modal
      title="Rename File"
      onClose={onClose}
      okLabel="Rename"
      onSubmit={() => {
        const v = n.trim().replace(/\.(docx|pptx)$/i, '');
        if (!v) return;
        onSave(v);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="rn-name">File name:</label>
        <input id="rn-name" value={n} onChange={(e) => setN(e.target.value)} />
      </div>
    </Modal>
  );
}

export function VersionsDialog({ cloud, onClose }: { cloud: boolean; onClose: () => void }) {
  return (
    <Modal title="Version History" onClose={onClose} onSubmit={onClose} noCancel okLabel="Close">
      {cloud ? (
        <ul className="wd-versions">
          <li>
            <b>Today</b> – current version <small>(You)</small>
          </li>
          <li>
            Today, 09:12 <small>(You)</small> <span>Open version · Restore</span>
          </li>
          <li>
            Yesterday, 16:40 <small>(Rania Haddad)</small> <span>Open version · Restore</span>
          </li>
        </ul>
      ) : (
        <p className="dlg-text">Version history is kept for files saved to OneDrive or SharePoint. Save this file to OneDrive first (File &gt; Save As).</p>
      )}
    </Modal>
  );
}

export type BackstagePage = 'home' | 'saveas' | 'rename' | 'export' | 'print' | 'share' | 'info';

/** File: the backstage view. */
export function Backstage({ name, cloud, desktop, onClose, run }: { name: string; cloud: boolean; desktop?: boolean; onClose: () => void; run: (cmd: string, arg?: string) => void }) {
  const item = (label: string, cmd: string, arg?: string, sub?: string) => (
    <button
      type="button"
      className="wd-bs-item"
      onClick={() => {
        onClose();
        run(cmd, arg);
      }}
    >
      <b>{label}</b>
      {sub && <span>{sub}</span>}
    </button>
  );
  return (
    <div className="wd-backstage" role="dialog" aria-label="File" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <nav className="wd-bs-nav">
        <button type="button" className="wd-bs-back" onClick={onClose} autoFocus>
          ← Back
        </button>
        <span>File</span>
      </nav>
      <div className="wd-bs-main">
        <h2>{name}</h2>
        <p className="wd-bs-loc">{cloud ? 'Saved to OneDrive – Personal · AutoSave on' : 'Saved in this browser only (not in OneDrive) · AutoSave off'}</p>
        <div className="wd-bs-grid">
          {item('New', 'later', 'New document|Word (File > New > Blank document)', 'Blank document or a template')}
          {item('Save As', 'saveAs', undefined, 'Save a copy to OneDrive or this PC')}
          {item('Rename', 'rename', undefined, 'Change the file name')}
          {desktop ? item('Export', 'pdf', undefined, 'Create PDF/XPS Document') : item('Download as PDF', 'pdf', undefined, 'Export a read-only copy')}
          {item('Print', 'print', undefined, 'Ctrl + P')}
          {item('Share', 'share', undefined, 'Specific people, Can edit or Can view')}
          {item('Version History', 'versions', undefined, 'View or restore earlier versions')}
          {!desktop && item('Open in Desktop App', 'later', 'Open in Desktop App|Word for the web', 'Same file, same place')}
        </div>
        {desktop && (
          <>
            <h3>Info</h3>
            <div className="wd-bs-grid">
              {item('Inspect Document', 'inspectDoc', undefined, 'Find comments, tracked changes and personal information')}
              {item('Encrypt with Password', 'dlg', 'encrypt', 'Nobody opens it without the password')}
              {item('Restrict Editing', 'pane', 'protect', 'Allow only comments, tracked changes or forms')}
              {item('Mark as Final', 'final', undefined, 'Discourages editing; not real protection')}
              {item('Sensitivity: Internal', 'label', 'Internal', 'Label the file for people in the company')}
              {item('Sensitivity: Confidential', 'label', 'Confidential', 'Label the file for a few people only')}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
