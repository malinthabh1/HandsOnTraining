/** Dialogs and panes of the desktop-app features (intermediate Word course). */
import { useState } from 'react';
import { DismissRegular } from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { Msg } from '../i18n/Msg';
import { runsHtml } from './html';
import { textOf, type Block, type Macro, type Para, type Run, type StyleDef, type TableBlock, type WordDoc } from './model';
import { sections } from './model';
import {
  above,
  captionPara,
  captions,
  compareParas,
  controls,
  ctlArg,
  fieldCode,
  fmtDate,
  ifArg,
  inspect,
  LIST,
  LIST_COLS,
  LIST_NAME,
  mergedLetters,
  mergeCode,
  mergeRows,
  placeholder,
  removeComments,
  renumber,
  replaceSmart,
  setSection,
  sectionAt,
  styleDef,
  resolveStyle,
  styleNames,
  type CapLabel,
  type Control,
  type IfRule,
  type SmartOpts,
} from './plus';
import { refTargets, saveStyle, type PlusApi } from './plusRun';
import { settleRevisions } from './model';

const COLORS: [string, string][] = [
  ['#0f766e', 'Teal'],
  ['#2f5496', 'Blue'],
  ['#1f3763', 'Dark blue'],
  ['#c2570c', 'Orange'],
  ['#4a7c1f', 'Green'],
  ['#595959', 'Grey'],
  ['#000000', 'Black'],
];
const FONTS = ['Calibri', 'Calibri Light', 'Arial', 'Segoe UI', 'Cambria', 'Georgia', 'Trebuchet MS'];

function StyleDialog({ doc, name, onSave, onClose }: { doc: WordDoc; name?: string; onSave: (name: string, d: StyleDef, isNew: boolean) => void; onClose: () => void }) {
  const [n, setN] = useState(name ?? 'Style1');
  const [d, setD] = useState<StyleDef>(name ? styleDef(doc, name) : { based: 'Normal', next: 'Normal' });
  const [note, setNote] = useState<string | null>(null);
  const eff = { ...resolveStyle(doc, d.based && d.based !== n ? d.based : 'Normal'), ...Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined)) } as StyleDef;
  const set = (p: Partial<StyleDef>) => setD((x) => ({ ...x, ...p }));
  const color = eff.color ?? '#000000';
  return (
    <Modal
      title={name ? 'Modify Style' : 'Create New Style from Formatting'}
      onClose={onClose}
      onSubmit={() => {
        const v = n.trim();
        if (!v) return setNote('Give the style a name.');
        if (!name && styleNames(doc).some((s) => s.toLowerCase() === v.toLowerCase())) return setNote(`There is already a style called ${v}.`);
        onSave(v, d, !name);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="ms-name">Name:</label>
        <input id="ms-name" value={n} disabled={!!name} onChange={(e) => setN(e.target.value)} />
        <label htmlFor="ms-based">Style based on:</label>
        <select id="ms-based" value={d.based ?? '(no style)'} disabled={name === 'Normal'} onChange={(e) => set({ based: e.target.value })}>
          {name === 'Normal' && <option>(no style)</option>}
          {styleNames(doc).filter((s) => s !== name).map((s) => <option key={s}>{s}</option>)}
        </select>
        <label htmlFor="ms-next">Style for following paragraph:</label>
        <select id="ms-next" value={d.next ?? 'Normal'} onChange={(e) => set({ next: e.target.value })}>
          {[...new Set([...styleNames(doc), n])].map((s) => <option key={s}>{s}</option>)}
        </select>
        <label htmlFor="ms-font">Font:</label>
        <div className="wx-row">
          <select id="ms-font" value={eff.font} onChange={(e) => set({ font: e.target.value })}>
            {[...new Set([eff.font ?? 'Calibri', ...FONTS])].map((f) => <option key={f}>{f}</option>)}
          </select>
          <select aria-label="Size" value={String(eff.size ?? 11)} onChange={(e) => set({ size: Number(e.target.value) })}>
            {[...new Set([eff.size ?? 11, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 26, 28])].sort((a, b) => a - b).map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" className={`wx-tog ${eff.b ? 'on' : ''}`} aria-label="Bold" aria-pressed={!!eff.b} onClick={() => set({ b: !eff.b })}><b>B</b></button>
          <button type="button" className={`wx-tog ${eff.i ? 'on' : ''}`} aria-label="Italic" aria-pressed={!!eff.i} onClick={() => set({ i: !eff.i })}><i>I</i></button>
        </div>
        <label htmlFor="ms-color">Colour:</label>
        <select id="ms-color" value={color} onChange={(e) => set({ color: e.target.value })}>
          {!COLORS.some(([c]) => c === color) && <option value={color}>{color}</option>}
          {COLORS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
        </select>
        <label htmlFor="ms-after">Space after:</label>
        <select id="ms-after" value={String(d.after ?? 0)} onChange={(e) => set({ after: Number(e.target.value) })}>
          {[...new Set([d.after ?? 0, 0, 2, 3, 6, 10, 12])].sort((a, b) => a - b).map((s) => <option key={s} value={String(s)}>{s} pt</option>)}
        </select>
        <span>Paragraph:</span>
        <label className="wx-check"><input type="checkbox" checked={!!d.keepNext} onChange={(e) => set({ keepNext: e.target.checked })} /> Keep with next</label>
      </div>
      <div className="wx-sample" style={{ fontFamily: eff.font, fontSize: `${Math.min(eff.size ?? 11, 22)}pt`, color, fontWeight: eff.b ? 700 : 400, fontStyle: eff.i ? 'italic' : 'normal' }}>Sample text in this style</div>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

function CaptionDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const doc = api.doc();
  const at = api.range();
  const near = [doc.blocks[at.from], doc.blocks[at.from - 1], doc.blocks[at.from + 1]];
  const [label, setLabel] = useState<CapLabel>(near[0]?.k === 'img' || (near[0]?.k !== 'table' && near.some((b) => b?.k === 'img')) ? 'Figure' : 'Table');
  const [pos, setPos] = useState<'above' | 'below'>(near[0]?.k === 'img' ? 'below' : 'above');
  const [text, setText] = useState('');
  const n = captions(doc).filter((c) => c.label === label && c.index < at.from).length + 1;
  return (
    <Modal
      title="Caption"
      onClose={onClose}
      onSubmit={() => {
        const d = api.doc();
        const id = `cap${Date.now().toString(36)}`;
        const i = pos === 'above' ? at.from : at.to + 1;
        api.commit(renumber({ ...d, blocks: [...d.blocks.slice(0, i), captionPara(label, id, text.trim()), ...d.blocks.slice(i)] }));
        api.cmd('caption', `${label}|${text.trim()}`);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="cp-text">Caption:</label>
        <div className="wx-row"><b className="wx-cap">{label} {n} –</b><input id="cp-text" value={text} placeholder="Output by line" onChange={(e) => setText(e.target.value)} /></div>
        <label htmlFor="cp-label">Label:</label>
        <select id="cp-label" value={label} onChange={(e) => setLabel(e.target.value as CapLabel)}><option>Table</option><option>Figure</option></select>
        <label htmlFor="cp-pos">Position:</label>
        <select id="cp-pos" value={pos} onChange={(e) => setPos(e.target.value as 'above')}><option value="above">Above selected item</option><option value="below">Below selected item</option></select>
      </div>
      <p className="dlg-note">The number is a field: Word counts the captions for you.</p>
    </Modal>
  );
}

function XrefDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const [label, setLabel] = useState<CapLabel>('Table');
  const list = refTargets(api.doc(), label);
  const [pick, setPick] = useState(0);
  const [show, setShow] = useState('label');
  return (
    <Modal
      title="Cross-reference"
      okLabel="Insert"
      onClose={onClose}
      onSubmit={() => {
        const c = list[pick];
        if (!c) return;
        const t = show === 'full' ? c.text : show === 'page' ? '1' : `${c.label} ${c.n}`;
        api.insertRun({ t, field: 'ref', arg: `${c.id}|${show}` });
        api.cmd('xref', `${label}|${show}`);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="xr-type">Reference type:</label>
        <select id="xr-type" value={label} onChange={(e) => (setLabel(e.target.value as CapLabel), setPick(0))}><option>Table</option><option>Figure</option></select>
        <label htmlFor="xr-show">Insert reference to:</label>
        <select id="xr-show" value={show} onChange={(e) => setShow(e.target.value)}>
          <option value="full">Entire caption</option>
          <option value="label">Only label and number</option>
          <option value="page">Page number</option>
        </select>
      </div>
      <p className="dlg-text">For which caption:</p>
      <div className="wx-list" role="listbox" aria-label="For which caption">
        {list.length ? list.map((c, i) => <button key={c.id} type="button" role="option" aria-selected={i === pick} className={i === pick ? 'on' : ''} onClick={() => setPick(i)}>{c.text}</button>) : <p>No {label.toLowerCase()} captions yet. Add them with References &gt; Insert Caption.</p>}
      </div>
    </Modal>
  );
}

function PageFormatDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const doc = api.doc();
  const si = sectionAt(doc, api.range().from);
  const p = sections(doc)[si].p;
  const [fmt, setFmt] = useState(p.fmt ?? '1');
  const [cont, setCont] = useState(p.start === undefined);
  const [start, setStart] = useState(String(p.start ?? 1));
  return (
    <Modal
      title={`Page Number Format – Section ${si + 1}`}
      onClose={onClose}
      onSubmit={() => {
        const n = Math.max(1, Math.round(Number(start)) || 1);
        api.commit(setSection(api.doc(), si, { fmt, start: cont ? undefined : n }));
        api.cmd('pageFmt', `${si + 1}|${fmt}|${cont ? 'continue' : n}`);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="pf-fmt">Number format:</label>
        <select id="pf-fmt" value={fmt} onChange={(e) => setFmt(e.target.value as '1')}><option value="1">1, 2, 3, …</option><option value="i">i, ii, iii, …</option></select>
        <span>Page numbering:</span>
        <div className="wd-where">
          <label><input type="radio" name="pf-c" checked={cont} onChange={() => setCont(true)} /> Continue from previous section</label>
          <label><input type="radio" name="pf-c" checked={!cont} onChange={() => setCont(false)} /> Start at: <input type="number" min={1} aria-label="Start at" value={start} style={{ width: 60 }} onFocus={() => setCont(false)} onChange={(e) => setStart(e.target.value)} /></label>
        </div>
      </div>
    </Modal>
  );
}

function OneText({ title, label, initial = '', hint, okLabel, area, onSave, onClose }: { title: string; label: string; initial?: string; hint?: string; okLabel?: string; area?: boolean; onSave: (v: string) => string | void; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const [note, setNote] = useState<string | null>(null);
  return (
    <Modal
      title={title}
      okLabel={okLabel}
      onClose={onClose}
      onSubmit={() => {
        const e = onSave(v.trim());
        if (e) return setNote(e);
        onClose();
      }}
    >
      <label className="wx-one"><span>{label}</span>{area ? <textarea rows={3} value={v} onChange={(e) => setV(e.target.value)} /> : <input value={v} onChange={(e) => setV(e.target.value)} />}</label>
      {hint && <p className="dlg-note">{hint}</p>}
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

function SortDialog({ t, run, onClose }: { t: TableBlock; run: (n: string, a?: string) => void; onClose: () => void }) {
  const [col, setCol] = useState('0');
  const [dir, setDir] = useState('asc');
  const [head, setHead] = useState(true);
  return (
    <Modal title="Sort" onClose={onClose} onSubmit={() => (run('sort', `${col}|${dir}|${head ? 1 : 0}`), onClose())}>
      <div className="dlg-grid">
        <label htmlFor="so-col">Sort by:</label>
        <select id="so-col" value={col} onChange={(e) => setCol(e.target.value)}>{t.rows[0].map((c, i) => <option key={i} value={i}>{(head && textOf(c.runs)) || `Column ${i + 1}`}</option>)}</select>
        <label htmlFor="so-dir">Order:</label>
        <select id="so-dir" value={dir} onChange={(e) => setDir(e.target.value)}><option value="asc">Ascending</option><option value="desc">Descending</option></select>
        <span>My list has:</span>
        <label className="wx-check"><input type="checkbox" checked={head} onChange={(e) => setHead(e.target.checked)} /> Header row</label>
      </div>
    </Modal>
  );
}

function RecipientsDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const [skip, setSkip] = useState(api.doc().merge?.skip ?? []);
  return (
    <Modal
      title="Mail Merge Recipients"
      wide
      onClose={onClose}
      onSubmit={() => {
        const d = api.doc();
        api.commit({ ...d, merge: { ...d.merge!, skip: [...skip].sort() } });
        api.cmd('recipients', LIST.filter((_, i) => !skip.includes(i)).map((r) => r.FirstName).join(','));
        onClose();
      }}
    >
      <p className="dlg-text">Untick the people who should not get a letter.</p>
      <div className="wx-scroll">
        <table className="wx-table">
          <thead><tr><th aria-label="Include" />{LIST_COLS.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{LIST.map((r, i) => <tr key={i}><td><input type="checkbox" aria-label={`Include ${r.FirstName}`} checked={!skip.includes(i)} onChange={() => setSkip((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))} /></td>{LIST_COLS.map((c) => <td key={c}>{r[c]}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </Modal>
  );
}

function RuleDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const [r, setR] = useState<IfRule>({ f: 'FirstName', op: '=', g: '', a: '', b: '' });
  const [note, setNote] = useState<string | null>(null);
  const set = (p: Partial<IfRule>) => setR((x) => ({ ...x, ...p }));
  return (
    <Modal
      title="Insert Word Field: IF"
      wide
      onClose={onClose}
      onSubmit={() => {
        if (!r.g.trim() || !r.a.trim() || !r.b.trim()) return setNote('Fill in Compare to and both texts.');
        api.insertRun({ t: '', field: 'if', arg: ifArg({ ...r, g: r.g.trim() }) });
        api.cmd('mergeRule', `${r.f}${r.op}${r.g}`);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="if-f">Field name:</label>
        <select id="if-f" value={r.f} onChange={(e) => set({ f: e.target.value })}>{LIST_COLS.map((c) => <option key={c}>{c}</option>)}</select>
        <label htmlFor="if-op">Comparison:</label>
        <select id="if-op" value={r.op} onChange={(e) => set({ op: e.target.value as '=' })}>
          {[['=', 'Equal to'], ['<>', 'Not equal to'], ['<', 'Less than'], ['>', 'Greater than'], ['<=', 'Less than or equal'], ['>=', 'Greater than or equal']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <label htmlFor="if-g">Compare to:</label>
        <input id="if-g" list="if-cols" value={r.g} placeholder="A value, or a field such as Target" onChange={(e) => set({ g: e.target.value })} />
        <datalist id="if-cols">{LIST_COLS.map((c) => <option key={c} value={c} />)}</datalist>
        <label htmlFor="if-a">Insert this text:</label>
        <input id="if-a" value={r.a} onChange={(e) => set({ a: e.target.value })} />
        <label htmlFor="if-b">Otherwise insert this text:</label>
        <input id="if-b" value={r.b} onChange={(e) => set({ b: e.target.value })} />
      </div>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

function MergedDialog({ doc, onClose }: { doc: WordDoc; onClose: () => void }) {
  const ls = mergedLetters(doc);
  const [i, setI] = useState(0);
  return (
    <Modal title={`Letters1 – ${ls.length} letters`} wide noCancel okLabel="Close" onClose={onClose} onSubmit={onClose}>
      <p className="dlg-note practice">The merged document: one letter per person, ready to check. Nothing is printed or sent.</p>
      <div className="wx-row"><button type="button" className="ghost" disabled={!i} onClick={() => setI(i - 1)}>◀ Previous</button><b>{ls[i]?.to.FirstName} ({i + 1} of {ls.length})</b><button type="button" className="ghost" disabled={i >= ls.length - 1} onClick={() => setI(i + 1)}>Next ▶</button></div>
      <div className="wx-paper">{ls[i]?.paras.map((p, k) => <p key={k}>{p || ' '}</p>)}</div>
    </Modal>
  );
}

function CompareDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const files = api.doc().others ?? [];
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [out, setOut] = useState<Run[][] | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const sel = (id: string, v: string, set: (s: string) => void) => (
    <select id={id} value={v} onChange={(e) => set(e.target.value)}><option value="">Choose a document…</option>{files.map((f) => <option key={f.name}>{f.name}</option>)}</select>
  );
  if (out)
    return (
      <Modal title="Compared Document" wide noCancel okLabel="Close" onClose={onClose} onSubmit={onClose}>
        <p className="dlg-note">Every difference is marked as a tracked change: additions underlined, deletions crossed out. The two originals are untouched.</p>
        <div className="wx-paper wd-page wx-compare">{out.map((r, i) => <p key={i} dangerouslySetInnerHTML={{ __html: runsHtml(r) || '&nbsp;' }} />)}</div>
      </Modal>
    );
  return (
    <Modal
      title="Compare Documents"
      onClose={onClose}
      onSubmit={() => {
        const x = files.find((f) => f.name === a);
        const y = files.find((f) => f.name === b);
        if (!x || !y || x === y) return setNote('Choose two different documents.');
        setOut(compareParas(x.paras, y.paras, 'Kasun Perera'));
        api.cmd('compare', `${a}|${b}`);
      }}
    >
      <div className="dlg-grid"><label htmlFor="cm-a">Original document:</label>{sel('cm-a', a, setA)}<label htmlFor="cm-b">Revised document:</label>{sel('cm-b', b, setB)}</div>
      {!files.length && <p className="dlg-note">There are no other documents in this practice.</p>}
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

function InspectDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const [, again] = useState(0);
  const i = inspect(api.doc());
  const line = (label: string, n: number | boolean, clean: string, fix: () => WordDoc, what: string) => (
    <li className={n ? 'bad' : 'ok'}>
      <span><b>{n ? '!' : '✓'} {label}</b><small>{n ? (typeof n === 'number' ? `${n} found` : 'Found') : clean}</small></span>
      {!!n && <button type="button" className="ghost" onClick={() => (api.commit(fix()), api.cmd('inspectRemove', what), again((x) => x + 1))}>Remove All</button>}
    </li>
  );
  return (
    <Modal title="Document Inspector" noCancel okLabel="Close" onClose={onClose} onSubmit={onClose}>
      <ul className="wx-inspect">
        {line('Comments', i.comments, 'None found', () => removeComments(api.doc()), 'comments')}
        {line('Tracked changes', i.revisions, 'None found', () => ({ ...settleRevisions(api.doc(), true), track: false }), 'revisions')}
        {line('Document properties and personal information', i.props, 'None found', () => ({ ...api.doc(), props: {} }), 'props')}
      </ul>
      <p className="dlg-note">Remove All accepts every tracked change. Inspect a copy, not your only version.</p>
    </Modal>
  );
}

const MODES: [NonNullable<WordDoc['protect']>, string][] = [
  ['tracked', 'Tracked changes'],
  ['comments', 'Comments'],
  ['forms', 'Filling in forms'],
  ['readonly', 'No changes (Read only)'],
];

export function ProtectPane({ doc, api, run, onClose }: { doc: WordDoc; api: PlusApi; run: (n: string, a?: string) => void; onClose: () => void }) {
  const [on, setOn] = useState(true);
  const [mode, setMode] = useState<string>('readonly');
  return (
    <aside className="wd-pane" aria-label="Restrict Editing">
      <div className="wd-pane-head"><h3>Restrict Editing</h3><button type="button" className="wd-pane-x" aria-label="Close Restrict Editing" onClick={onClose}><DismissRegular /></button></div>
      {doc.protect ? (
        <div className="wx-protect">
          <p><b>This document is protected.</b></p>
          <p>People can only use: {MODES.find(([m]) => m === doc.protect)?.[1]}.</p>
          <button type="button" className="btn" onClick={() => run('stopProtect')}>Stop Protection</button>
        </div>
      ) : (
        <div className="wx-protect">
          <b>2. Editing restrictions</b>
          <label><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> Allow only this type of editing in the document:</label>
          <select aria-label="Type of editing" value={mode} disabled={!on} onChange={(e) => setMode(e.target.value)}>{MODES.map(([m, l]) => <option key={m} value={m}>{l}</option>)}</select>
          <b>3. Start enforcement</b>
          <button
            type="button"
            className="btn"
            disabled={!on}
            onClick={() => {
              const d = api.doc();
              if (mode === 'forms' && !controls(d).length) return api.say('Add at least one content control first (Developer tab).');
              api.commit({ ...d, protect: mode as 'forms', ...(mode === 'tracked' ? { track: true } : {}) });
              api.cmd('protect', mode);
            }}
          >
            Yes, Start Enforcing Protection
          </button>
          <p className="wd-pane-note">Word can ask for a password here. This practice leaves it out.</p>
        </div>
      )}
    </aside>
  );
}

export function StylesPane({ doc, current, run, onClose }: { doc: WordDoc; current: string; run: (n: string, a?: string) => void; onClose: () => void }) {
  return (
    <aside className="wd-pane" aria-label="Styles">
      <div className="wd-pane-head"><h3>Styles</h3><button type="button" className="wd-pane-x" aria-label="Close Styles" onClick={onClose}><DismissRegular /></button></div>
      <ul className="wx-styles">
        {styleNames(doc).map((s) => {
          const e = resolveStyle(doc, s);
          return (
            <li key={s} className={current === s ? 'on' : ''}>
              <button type="button" className="wx-style" onMouseDown={(ev) => ev.preventDefault()} onClick={() => run('style', s)} style={{ color: e.color, fontFamily: e.font, fontWeight: e.b ? 700 : 400, fontStyle: e.i ? 'italic' : 'normal' }}>{s}</button>
              <button type="button" className="wx-mini" title={`Update ${s} to Match Selection`} onMouseDown={(ev) => ev.preventDefault()} onClick={() => run('styleMatch', s)}>Match</button>
              <button type="button" className="wx-mini" title={`Modify ${s}`} onMouseDown={(ev) => ev.preventDefault()} onClick={() => run('dlg', `style|${s}`)}>Modify…</button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="ghost wx-new" onMouseDown={(ev) => ev.preventDefault()} onClick={() => run('dlg', 'newStyle')}>New Style</button>
    </aside>
  );
}

function ControlProps({ api, idx, onClose }: { api: PlusApi; idx: number; onClose: () => void }) {
  const c0 = controls(api.doc())[idx];
  const [c, setC] = useState<Control>(() => (c0 ? { type: c0.type, title: c0.title, items: c0.items, fmt: c0.fmt, ph: c0.ph } : { type: 'text', title: '' }));
  const [items, setItems] = useState((c0?.items ?? []).join('\n'));
  return (
    <Modal
      title="Content Control Properties"
      onClose={onClose}
      onSubmit={() => {
        const next = { ...c, title: c.title.trim(), ...(c.type === 'list' ? { items: items.split(/[\n,]/).map((x) => x.trim()).filter(Boolean) } : {}) };
        api.commit(patchControl(api.doc(), idx, (r) => ({ ...r, arg: ctlArg(next) })));
        api.cmd('ccProps', `${next.type}|${next.title}`);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="cc-t">Title:</label><input id="cc-t" value={c.title} onChange={(e) => setC({ ...c, title: e.target.value })} />
        {c.type !== 'check' && <><label htmlFor="cc-ph">Instruction text:</label><input id="cc-ph" value={c.ph ?? ''} placeholder={placeholder({ ...c, ph: '' })} onChange={(e) => setC({ ...c, ph: e.target.value })} /></>}
        {c.type === 'list' && <><label htmlFor="cc-i">Drop-down list items (one per line):</label><textarea id="cc-i" rows={5} value={items} onChange={(e) => setItems(e.target.value)} /></>}
        {c.type === 'date' && <><label htmlFor="cc-f">Display the date like this:</label><select id="cc-f" value={c.fmt} onChange={(e) => setC({ ...c, fmt: e.target.value })}><option>d MMM yyyy</option><option>d MMMM yyyy</option><option>dd/MM/yyyy</option></select></>}
      </div>
    </Modal>
  );
}

/** Change the content control with this number, counted through the document. */
export function patchControl(doc: WordDoc, idx: number, fn: (r: Run) => Run): WordDoc {
  let n = -1;
  const fix = (rs: Run[]) => rs.map((r) => (r.field === 'cc' && ++n === idx ? fn(r) : r));
  return { ...doc, blocks: doc.blocks.map((b): Block => (b.k === 'p' ? { ...b, runs: fix(b.runs) } : b.k === 'table' ? { ...b, rows: b.rows.map((r) => r.map((c) => ({ ...c, runs: fix(c.runs) }))) } : b)) };
}

function ControlFill({ api, idx, onClose }: { api: PlusApi; idx: number; onClose: () => void }) {
  const c = controls(api.doc())[idx];
  const [v, setV] = useState(c?.type === 'date' ? '' : (c?.value ?? ''));
  if (!c) return null;
  return (
    <Modal
      title={c.title || 'Fill in'}
      onClose={onClose}
      onSubmit={() => {
        let t = v.trim();
        if (c.type === 'date' && /^\d{4}-\d\d-\d\d$/.test(t)) {
          const [y, m, d] = t.split('-').map(Number);
          t = fmtDate(new Date(y, m - 1, d), c.fmt);
        }
        api.commit(patchControl(api.doc(), idx, (r) => ({ ...r, t })));
        api.cmd('ccFill', `${c.type}|${c.title}`);
        onClose();
      }}
    >
      <label className="wx-one">
        <span>{placeholder(c)}</span>
        {c.type === 'list' ? <select value={v} onChange={(e) => setV(e.target.value)}><option value="">Choose an item.</option>{c.items?.map((x) => <option key={x}>{x}</option>)}</select> : <input type={c.type === 'date' ? 'date' : 'text'} value={v} onChange={(e) => setV(e.target.value)} />}
      </label>
      {c.type === 'list' && !c.items?.length && <p className="dlg-note warn">This list has no items yet. Developer &gt; Properties adds them.</p>}
    </Modal>
  );
}

/** The desktop Find and Replace: special characters, wildcards and highlighting. */
export function SmartReplace({ api, onClose, onStep, onFindNext }: { api: PlusApi; onClose: () => void; onStep: (arg: string) => void; onFindNext: (what: string, o: SmartOpts) => string | null }) {
  const [what, setWhat] = useState('');
  const [withText, setWith] = useState('');
  const [o, setO] = useState<SmartOpts>({});
  const [more, setMore] = useState(false);
  const [field, setField] = useState<'what' | 'with'>('what');
  const [note, setNote] = useState<string | null>(null);
  const add = (s: string) => (field === 'what' ? setWhat((x) => x + s) : setWith((x) => x + s));
  const chk = (k: keyof SmartOpts, label: string) => <label><input type="checkbox" checked={!!o[k]} onChange={(e) => setO({ ...o, [k]: e.target.checked })} /> {label}</label>;
  return (
    <div className="wd-float-dlg" role="dialog" aria-label="Find and Replace" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="dlg-title"><span>Find and Replace</span><button type="button" className="dlg-x" aria-label="Close" onClick={onClose}>×</button></div>
      <div className="dlg-body">
        <div className="dlg-grid">
          <label htmlFor="wr-what">Find what:</label>
          <div><input id="wr-what" autoFocus value={what} onFocus={() => setField('what')} onChange={(e) => setWhat(e.target.value)} />{o.hl && <small className="wx-fmt">Format: Highlight</small>}</div>
          <label htmlFor="wr-with">Replace with:</label>
          <div><input id="wr-with" value={withText} onFocus={() => setField('with')} onChange={(e) => setWith(e.target.value)} />{o.noHl && <small className="wx-fmt">Format: Not Highlight</small>}</div>
        </div>
        <button type="button" className="linkish" onClick={() => setMore((m) => !m)} aria-expanded={more}>{more ? '<< Less' : 'More >>'}</button>
        {more && (
          <div className="wd-opts">
            {chk('matchCase', 'Match case')}
            {chk('wholeWord', 'Find whole words only')}
            {chk('wild', 'Use wildcards')}
            <div className="wx-row">
              <select aria-label="Special" value="" onChange={(e) => add(e.target.value)}><option value="">Special ▾</option><option value="^p">Paragraph Mark (^p)</option><option value="^l">Manual Line Break (^l)</option><option value="^t">Tab Character (^t)</option></select>
              <button type="button" className="ghost" title="Applies to the box you clicked last" onClick={() => setO(field === 'what' ? { ...o, hl: true } : { ...o, noHl: true })}>Format › {field === 'what' ? 'Highlight' : 'Not Highlight'}</button>
              <button type="button" className="ghost" disabled={!o.hl && !o.noHl} onClick={() => setO({ ...o, hl: false, noHl: false })}>No Formatting</button>
            </div>
          </div>
        )}
        {note && <p className="dlg-note"><Msg t={note} /></p>}
      </div>
      <div className="dlg-foot">
        <button
          type="button"
          className="btn"
          onClick={() => {
            const r = replaceSmart(api.doc(), what, withText, o);
            if (r.error) return setNote(r.error);
            if (!r.count) return setNote('Word couldn’t find anything to replace.');
            const arg = JSON.stringify({ what, with: withText, ...o, ww: o.wholeWord, mc: o.matchCase });
            api.commit(r.doc);
            api.cmd('replaceAll', arg);
            onStep(arg);
            setNote(`All done. We made ${r.count} replacement${r.count === 1 ? '' : 's'}.`);
          }}
        >
          Replace All
        </button>
        <button type="button" className="ghost" onClick={() => setNote(/\^/.test(what) ? 'Find Next in this practice works with plain text and wildcards.' : onFindNext(what, o))}>Find Next</button>
        <button type="button" className="ghost" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

const vba = (m: Macro): string => {
  const line = (s: Macro['steps'][number]) => {
    if (s.name === 'replaceAll') {
      const o = JSON.parse(s.arg ?? '{}') as { what: string; with: string };
      return `  With ActiveDocument.Content.Find\n    .Text = "${o.what}": .Replacement.Text = "${o.with}"\n    .Execute Replace:=wdReplaceAll\n  End With`;
    }
    const known: Record<string, string> = { selectAll: 'Selection.WholeStory', after: `Selection.ParagraphFormat.SpaceAfter = ${s.arg}`, line: `Selection.ParagraphFormat.LineSpacing = LinesToPoints(${s.arg})`, font: `Selection.Font.Name = "${s.arg}"`, size: `Selection.Font.Size = ${s.arg}`, style: `Selection.Style = ActiveDocument.Styles("${s.arg}")`, bold: 'Selection.Font.Bold = wdToggle', updateFields: 'Selection.Fields.Update' };
    return `  ${known[s.name] ?? `' ${s.name}${s.arg ? ` ${s.arg}` : ''}`}`;
  };
  return `Sub ${m.name}()\n${m.steps.map(line).join('\n')}\nEnd Sub`;
};

function MacrosDialog({ api, onRun, onClose }: { api: PlusApi; onRun: (m: Macro) => void; onClose: () => void }) {
  const ms = api.doc().macros ?? [];
  const [i, setI] = useState(0);
  const m = ms[i];
  return (
    <Modal title="Macros" wide okLabel="Run" noCancel={!ms.length} onClose={onClose} onSubmit={() => (onClose(), m && onRun(m))}>
      {ms.length ? (
        <>
          <div className="wx-list" role="listbox" aria-label="Macros">{ms.map((x, k) => <button key={x.name} type="button" role="option" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x.name}{x.key && ` (${x.key})`}</button>)}</div>
          <pre className="wx-code">{vba(m)}</pre>
        </>
      ) : <p className="dlg-text">No macros yet. View &gt; Macros &gt; Record Macro makes one.</p>}
    </Modal>
  );
}

function RecordDialog({ api, onStart, onClose }: { api: PlusApi; onStart: (name: string, key: string) => void; onClose: () => void }) {
  const [n, setN] = useState('Macro1');
  const [key, setKey] = useState('');
  const [note, setNote] = useState<string | null>(null);
  return (
    <Modal
      title="Record Macro"
      onClose={onClose}
      onSubmit={() => {
        const v = n.trim();
        if (!/^[A-Za-z]\w*$/.test(v)) return setNote('A macro name starts with a letter and has no spaces, e.g. CleanPastedText.');
        if (api.doc().macros?.some((m) => m.name === v)) return setNote(`There is already a macro called ${v}.`);
        onStart(v, key);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="rm-n">Macro name:</label><input id="rm-n" value={n} onChange={(e) => setN(e.target.value)} />
        <label htmlFor="rm-k">Assign macro to keyboard:</label>
        <select id="rm-k" value={key} onChange={(e) => setKey(e.target.value)}><option value="">(none)</option><option>Alt+1</option><option>Alt+2</option><option>Alt+3</option></select>
        <label htmlFor="rm-s">Store macro in:</label><select id="rm-s"><option>{`${api.doc().name} (document)`}</option></select>
      </div>
      <p className="dlg-note">Everything you do until Stop Recording becomes a step. Use the keyboard to select text.</p>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

function TocDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const [levels, setLevels] = useState<1 | 2>(2);
  return (
    <Modal title="Custom Table of Contents" onClose={onClose} onSubmit={() => (api.open('__toc', String(levels)), onClose())}>
      <div className="dlg-grid"><label htmlFor="tc-l">Show levels:</label><select id="tc-l" value={levels} onChange={(e) => setLevels(Number(e.target.value) as 1)}><option value={1}>1</option><option value={2}>2</option></select></div>
      <p className="dlg-note">Level 1 shows Heading 1 only. Level 2 adds Heading 2.</p>
    </Modal>
  );
}

function EncryptDialog({ api, onClose }: { api: PlusApi; onClose: () => void }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [note, setNote] = useState<string | null>(null);
  return (
    <Modal
      title="Encrypt Document"
      onClose={onClose}
      onSubmit={() => {
        if (a.length < 4) return setNote('Type a made-up practice password of at least 4 characters.');
        if (a !== b) return setNote('The two passwords are not the same.');
        api.commit({ ...api.doc(), encrypted: true });
        api.cmd('encrypt');
        onClose();
      }}
    >
      <p className="dlg-note practice">Practice: make up a password. Don’t use a real one. It isn’t kept anywhere.</p>
      <div className="dlg-grid"><label htmlFor="en-a">Password:</label><input id="en-a" type="password" autoComplete="off" value={a} onChange={(e) => setA(e.target.value)} /><label htmlFor="en-b">Reenter password:</label><input id="en-b" type="password" autoComplete="off" value={b} onChange={(e) => setB(e.target.value)} /></div>
      <p className="dlg-note">Caution: if you lose the password, it cannot be recovered.</p>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

export interface PlusDialogProps {
  name: string;
  arg?: string;
  api: PlusApi;
  run: (n: string, a?: string) => void;
  onRecord: (name: string, key: string) => void;
  onMacro: (m: Macro) => void;
  /** Change the field the learner right-clicked */
  onField: (arg: string) => void;
  onClose: () => void;
}

export function PlusDialog({ name, arg, api, run, onRecord, onMacro, onField, onClose }: PlusDialogProps) {
  const doc = api.doc();
  switch (name) {
    case 'style':
    case 'newStyle':
      return (
        <StyleDialog
          doc={doc}
          name={name === 'style' ? arg : undefined}
          onClose={onClose}
          onSave={(n, d, isNew) => {
            api.commit(saveStyle(api.doc(), n, d));
            api.cmd(isNew ? 'styleNew' : 'styleModify', n);
            api.say(isNew ? `Style ${n} created. Click it in the gallery to use it.` : `Every ${n} paragraph now has the new look.`);
          }}
        />
      );
    case 'caption':
      return <CaptionDialog api={api} onClose={onClose} />;
    case 'xref':
      return <XrefDialog api={api} onClose={onClose} />;
    case 'pageFmt':
      return <PageFormatDialog api={api} onClose={onClose} />;
    case 'toc':
      return <TocDialog api={api} onClose={onClose} />;
    case 'footnote':
      return (
        <OneText
          title="Footnote"
          label="Footnote text:"
          area
          okLabel="Insert"
          hint="In Word the cursor jumps to the bottom of the page and you type there."
          onClose={onClose}
          onSave={(v) => {
            if (!v) return 'Type the footnote text.';
            api.insertRun({ t: '', field: 'fn', arg: v });
            api.cmd('footnote', v);
          }}
        />
      );
    case 'sort': {
      const t = doc.blocks[api.range().from];
      return t?.k === 'table' ? <SortDialog t={t} run={run} onClose={onClose} /> : <Hint text="Click in the table you want to sort first." onClose={onClose} />;
    }
    case 'formula': {
      const t = doc.blocks[api.range().from];
      if (t?.k !== 'table') return <Hint text="Click in the empty cell for the total first." onClose={onClose} />;
      return (
        <OneText
          title="Formula"
          label="Formula:"
          initial="=SUM(ABOVE)"
          hint="Update it with F9 after the numbers change."
          onClose={onClose}
          onSave={(v) => {
            const m = /^=\s*(SUM|AVERAGE)\s*\(\s*ABOVE\s*\)$/i.exec(v);
            if (!m) return 'This practice supports =SUM(ABOVE) and =AVERAGE(ABOVE).';
            const [r, c] = (arg ?? '0,0').split(',').map(Number);
            api.insertRun({ t: above(t, r, c, m[1].toUpperCase()), field: 'formula', arg: `=${m[1].toUpperCase()}(ABOVE)` });
            api.cmd('formula', v);
          }}
        />
      );
    }
    case 'quickPart':
      return (
        <OneText
          title="Create New Building Block"
          label="Name:"
          okLabel="OK"
          hint="It is saved in the Quick Parts gallery. Type the name and press F3 to insert it."
          onClose={onClose}
          onSave={(v) => {
            if (!v) return 'Give it a short name.';
            const { from, to } = api.range();
            const blocks = structuredClone(api.doc().blocks.slice(from, to + 1));
            const d = api.doc();
            api.commit({ ...d, parts: [...(d.parts ?? []).filter((p) => p.name !== v), { name: v, blocks }] });
            api.cmd('qpSave', v);
          }}
        />
      );
    case 'recipients':
      return doc.merge?.source ? <RecipientsDialog api={api} onClose={onClose} /> : <Hint text="Connect the list first: Select Recipients > Use an Existing List." onClose={onClose} />;
    case 'source':
      return (
        <Modal title="Select Data Source" okLabel="Open" onClose={onClose} onSubmit={() => (run('mergeSource'), onClose())}>
          <div className="wx-list" role="listbox" aria-label="Files"><button type="button" role="option" aria-selected className="on">▦ {LIST_NAME} — table Supervisors (5 rows)</button></div>
          <p className="dlg-note">A good list has one row per person, clear column names and no blank rows. Keep it closed in Excel while you merge.</p>
        </Modal>
      );
    case 'rule':
      return doc.merge?.source ? <RuleDialog api={api} onClose={onClose} /> : <Hint text="Connect the list first: Select Recipients > Use an Existing List." onClose={onClose} />;
    case 'merged': {
      const has = doc.blocks.some((b) => b.k === 'p' && (b as Para).runs.some((r) => r.field === 'merge'));
      return !mergeRows(doc).length ? <Hint text="Connect the list first: Select Recipients > Use an Existing List." onClose={onClose} /> : !has ? <Hint text="Insert at least one merge field first, or every letter is the same." onClose={onClose} /> : <MergedDialog doc={doc} onClose={onClose} />;
    }
    case 'editField': {
      const f = JSON.parse(arg ?? '{}') as Pick<Run, 'field' | 'arg'>;
      if (f.field !== 'merge' && f.field !== 'date') return <Hint text={`{ ${fieldCode(f)} }`} title="Field code" onClose={onClose} />;
      return (
        <OneText
          title="Edit Field"
          label="Field code:"
          initial={fieldCode(f)}
          hint={'Switches: \\# "#,##0" for numbers, \\@ "d MMMM yyyy" for dates.'}
          onClose={onClose}
          onSave={(v) => {
            const s = v.replace(/^\{\s*|\s*\}$/g, '').replace(/[“”]/g, '"');
            if (f.field === 'date') {
              const m = /^DATE\s+\\@\s*"([^"]+)"$/i.exec(s);
              if (!m) return 'Write it like DATE \\@ "d MMMM yyyy".';
              return onField(m[1]);
            }
            const m = /^MERGEFIELD\s+(.+)$/i.exec(s);
            if (!m || !(LIST_COLS as readonly string[]).includes(mergeCode(m[1]).name)) return 'Write it like MERGEFIELD Output \\# "#,##0".';
            if (/\\[#@]/.test(m[1]) && !mergeCode(m[1]).num && !mergeCode(m[1]).date) return 'Put the format in quotation marks, e.g. \\# "#,##0".';
            onField(m[1].trim());
          }}
        />
      );
    }
    case 'compare':
      return <CompareDialog api={api} onClose={onClose} />;
    case 'inspect':
      return <InspectDialog api={api} onClose={onClose} />;
    case 'encrypt':
      return <EncryptDialog api={api} onClose={onClose} />;
    case 'ccProps':
      return controls(doc)[Number(arg)] ? <ControlProps api={api} idx={Number(arg)} onClose={onClose} /> : <Hint text="Click a content control first." onClose={onClose} />;
    case 'ccFill':
      return <ControlFill api={api} idx={Number(arg)} onClose={onClose} />;
    case 'record':
      return <RecordDialog api={api} onStart={onRecord} onClose={onClose} />;
    case 'macros':
      return <MacrosDialog api={api} onRun={onMacro} onClose={onClose} />;
    default:
      return null;
  }
}

const Hint = ({ text, title = 'Word', onClose }: { text: string; title?: string; onClose: () => void }) => (
  <Modal title={title} noCancel onClose={onClose} onSubmit={onClose}><p className="dlg-text">{text}</p></Modal>
);

