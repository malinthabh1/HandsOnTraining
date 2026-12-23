/** Dialogs and panes of the desktop-app features (intermediate PowerPoint course). */
import { useEffect, useState } from 'react';
import { ArrowDownRegular, ArrowUpRegular, DismissRegular, EyeOffRegular, EyeRegular } from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { Msg } from '../i18n/Msg';
import { objText, rowsFromTsv, slideTitle, updObj, updSlide, type ChartData, type Deck, type Footer, type Obj, type ObjLink, type ShowSetup, type Slide } from './model';
import { animOrder, BRAND, chartFromRows, chartRows, COLOR_SETS, fileSize, fontsUsed, inspectDeck, LIBRARY, librarySlides, linkLabel, objName, palette, renameSection, replaceFont, reuse, secRows, slideCm, summaryZoom, zoomObjs } from './plus';
import { insertChart, SETUP, type PptApi } from './plusRun';
import SlideView from './SlideView';

const FONTS = ['Aptos', 'Aptos Display', 'Calibri', 'Arial', 'Century Gothic', 'Segoe UI', 'Trebuchet MS', 'Georgia', 'Times New Roman'];
const HEX = /^#?[0-9a-f]{6}$/i;
const titleOf = (d: Deck, s: Slide) => `${d.slides.indexOf(s) + 1}. ${slideTitle(s) || 'Slide without a title'}`;

export interface PlusProps {
  name: string;
  arg?: string;
  api: PptApi;
  onClose: () => void;
}

function Head({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="wd-pane-head">
      <h3>{title}</h3>
      <button type="button" className="wd-pane-x" aria-label={`Close ${title}`} onClick={onClose}>
        <DismissRegular />
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- theme */

function ColorsDialog({ api, onClose }: PlusProps) {
  const d = api.deck();
  const pal = palette(d);
  const [c, setC] = useState<string[]>(pal.map((x) => x.toUpperCase()));
  const [name, setName] = useState('Custom 1');
  const [note, setNote] = useState<string | null>(null);
  const labels = ['Text/Background - Dark 2', ...Array.from({ length: 6 }, (_, i) => `Accent ${i + 1}`)];
  return (
    <Modal
      title="Create New Theme Colors"
      okLabel="Save"
      onClose={onClose}
      onSubmit={() => {
        const bad = c.findIndex((x) => !HEX.test(x.trim()));
        if (bad >= 0) return setNote(`${labels[bad]} needs a colour code like #1F4E79.`);
        if (!name.trim()) return setNote('Give the colours a name.');
        const v = c.map((x) => `#${x.trim().replace('#', '').toUpperCase()}`);
        api.commit({ ...api.deck(), colors: { name: name.trim(), title: v[0], accents: v.slice(1) } });
        api.cmd('colors', name.trim());
        onClose();
      }}
    >
      <div className="pq-colors">
        {labels.map((l, i) => (
          <label key={l}>
            <span>{l}</span>
            <input type="color" aria-label={`${l}: pick`} value={HEX.test(c[i]) ? `#${c[i].replace('#', '')}`.toLowerCase() : '#000000'} onChange={(e) => setC(c.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)))} />
            <input type="text" aria-label={l} value={c[i]} spellCheck={false} onChange={(e) => setC(c.map((x, j) => (j === i ? e.target.value : x)))} />
          </label>
        ))}
      </div>
      <div className="dlg-grid">
        <label htmlFor="pq-cn">Name:</label>
        <input id="pq-cn" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

function FontsDialog({ api, onClose }: PlusProps) {
  const f = api.deck().fonts;
  const [head, setHead] = useState(f?.head ?? 'Aptos Display');
  const [body, setBody] = useState(f?.body ?? 'Aptos');
  const [name, setName] = useState('Custom 1');
  const pick = (id: string, label: string, v: string, set: (x: string) => void) => (
    <>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={v} onChange={(e) => set(e.target.value)}>
        {FONTS.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </>
  );
  return (
    <Modal
      title="Create New Theme Fonts"
      okLabel="Save"
      onClose={onClose}
      onSubmit={() => {
        api.commit({ ...api.deck(), fonts: { name: name.trim() || 'Custom 1', head, body } });
        api.cmd('fonts', `${head}|${body}`);
        onClose();
      }}
    >
      <div className="dlg-grid">
        {pick('pq-fh', 'Heading font:', head, setHead)}
        {pick('pq-fb', 'Body font:', body, setBody)}
        <label htmlFor="pq-fn">Name:</label>
        <input id="pq-fn" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="wx-sample">
        <b style={{ fontFamily: head, fontSize: 20 }}>Heading</b>
        <br />
        <span style={{ fontFamily: body }}>Body text body text body text.</span>
      </div>
    </Modal>
  );
}

function BrowseDialog({ api, onClose }: PlusProps) {
  return (
    <Modal
      title="Choose Theme or Themed Document"
      okLabel="Apply"
      onClose={onClose}
      onSubmit={() => {
        api.commit({ ...api.deck(), theme: 'office', variant: 0, colors: { ...BRAND.colors }, fonts: { ...BRAND.fonts } });
        api.cmd('browseTheme', 'Plant Template.potx');
        onClose();
      }}
    >
      <p className="dlg-text">Production › Templates</p>
      <div className="wx-list">
        <button type="button" className="on">
          Plant Template.potx
        </button>
      </div>
    </Modal>
  );
}

function ReplaceFonts({ api, onClose }: PlusProps) {
  const fonts = fontsUsed(api.deck());
  const [from, setFrom] = useState(fonts[0]);
  const [to, setTo] = useState('Calibri');
  const [note, setNote] = useState<string | null>(null);
  return (
    <Modal
      title="Replace Font"
      okLabel="Replace"
      onClose={onClose}
      onSubmit={() => {
        const next = replaceFont(api.deck(), from, to);
        api.commit(next);
        api.cmd('replaceFont', `${from}>${to}`);
        setNote(`${from} is now ${to} on every slide.`);
        const left = fontsUsed(next);
        if (!left.includes(from)) setFrom(left[0]);
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="pq-rf">Replace:</label>
        <select id="pq-rf" value={from} onChange={(e) => setFrom(e.target.value)}>
          {fontsUsed(api.deck()).map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <label htmlFor="pq-rt">With:</label>
        <select id="pq-rt" value={to} onChange={(e) => setTo(e.target.value)}>
          {FONTS.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </div>
      {note && <p className="dlg-note pass"><Msg t={note} /></p>}
    </Modal>
  );
}

function FooterDialog({ api, onClose }: PlusProps) {
  const d = api.deck();
  const [f, setF] = useState<Footer>(api.slide().footer ?? d.footer ?? {});
  const [foot, setFoot] = useState(!!f.text);
  const val = (): Footer => ({ ...f, text: foot ? f.text?.trim() : undefined });
  const tick = (k: 'date' | 'num' | 'notTitle', label: string) => (
    <label className="wx-check">
      <input type="checkbox" checked={!!f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} /> {label}
    </label>
  );
  const all = () => {
    const v = val();
    const deck = api.deck();
    api.commit(deck.inMaster ? { ...deck, footer: v } : { ...deck, footer: v, slides: deck.slides.map((s) => ({ ...s, footer: v })) });
    api.cmd('footer', 'all');
    onClose();
  };
  return (
    <Modal
      title="Header and Footer"
      okLabel="Apply to All"
      onClose={onClose}
      onSubmit={all}
      footer={
        <button
          type="button"
          onClick={() => {
            api.commit(updSlide(api.deck(), api.slide().id, (s) => ({ ...s, footer: val() })));
            api.cmd('footer', 'one');
            onClose();
          }}
        >
          Apply
        </button>
      }
    >
      <div className="wx-one">
        {tick('date', 'Date and time')}
        {tick('num', 'Slide number')}
        <label className="wx-check">
          <input type="checkbox" checked={foot} onChange={(e) => setFoot(e.target.checked)} /> Footer
        </label>
        <input aria-label="Footer text" value={f.text ?? ''} disabled={!foot} onChange={(e) => setF({ ...f, text: e.target.value })} />
        {tick('notTitle', 'Don’t show on title slide')}
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- names */

function NameDialog({ title, value, onSave, onClose }: { title: string; value: string; onSave: (v: string) => string | void; onClose: () => void }) {
  const [n, setN] = useState(value);
  const [note, setNote] = useState<string | null>(null);
  return (
    <Modal
      title={title}
      okLabel="Rename"
      onClose={onClose}
      onSubmit={() => {
        if (!n.trim()) return setNote('Type a name.');
        const bad = onSave(n.trim());
        if (bad) return setNote(bad);
        onClose();
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="pq-nm">Name:</label>
        <input id="pq-nm" value={n} onChange={(e) => setN(e.target.value)} />
      </div>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

/* --------------------------------------------------------------- charts */

const TYPES: [ChartData['type'], string][] = [
  ['col', 'Clustered Column'],
  ['bar', 'Clustered Bar'],
  ['line', 'Line with Markers'],
];

function ChartDialog({ api, arg, onClose }: PlusProps) {
  const [t, setT] = useState<ChartData['type']>('col');
  return (
    <Modal
      title="Insert Chart"
      onClose={onClose}
      onSubmit={() => {
        const r = insertChart(api.deck(), api.slide().id, t, arg);
        api.commit(r.deck);
        api.cmd('chart', t);
        api.select([r.id]);
        onClose();
        api.open('chartData', r.id);
      }}
    >
      <div className="wx-list" role="listbox" aria-label="Chart types">
        {TYPES.map(([k, l]) => (
          <button key={k} type="button" role="option" aria-selected={t === k} className={t === k ? 'on' : ''} onClick={() => setT(k)}>
            {l}
          </button>
        ))}
      </div>
    </Modal>
  );
}

/** Chart in Microsoft PowerPoint: the little data sheet behind a chart. */
function DataDialog({ api, arg, onClose }: PlusProps) {
  const o = api.slide().objs.find((x) => x.id === arg);
  const [rows, setRows] = useState<string[][]>(() => {
    const r = o?.chart ? chartRows(o.chart) : [['']];
    return Array.from({ length: Math.max(8, r.length + 1) }, (_, i) => Array.from({ length: Math.max(4, r[0].length) }, (_, j) => r[i]?.[j] ?? ''));
  });
  if (!o?.chart) return null;
  // As in PowerPoint, what you typed stays however you close the sheet.
  const keep = () => {
    api.commit(updSlide(api.deck(), api.slide().id, (s) => updObj(s, o.id, (x) => ({ ...x, chart: chartFromRows(x.chart!, rows) }))));
    api.cmd('chartData');
    onClose();
  };
  const put = (r: number, c: number, text: string) => {
    const vals = /[\t\n]/.test(text.trim()) ? rowsFromTsv(text) : [[text]];
    setRows((old) => {
      const out = old.map((x) => [...x]);
      vals.forEach((v, i) => {
        while (out.length <= r + i) out.push(out[0].map(() => ''));
        v.forEach((x, j) => c + j < out[0].length && (out[r + i][c + j] = x));
      });
      return out;
    });
  };
  return (
    <Modal
      title="Chart in Microsoft PowerPoint"
      okLabel="Close"
      noCancel
      wide
      onClose={keep}
      onSubmit={keep}
    >
      <p className="dlg-text">Names go in column A, figures in column B. Clear the sheet, then click A1 and press Ctrl + V to paste copied rows.</p>
      <table className="pq-sheet">
        <thead>
          <tr>
            <th />
            {rows[0].map((_, c) => (
              <th key={c}>{String.fromCharCode(65 + c)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th>{i + 1}</th>
              {r.map((v, c) => (
                <td key={c}>
                  <input
                    aria-label={`${String.fromCharCode(65 + c)}${i + 1}`}
                    value={v}
                    onChange={(e) => put(i, c, e.target.value)}
                    onPaste={(e) => {
                      const t = e.clipboardData.getData('text/plain');
                      if (!/[\t\n]/.test(t.trim())) return;
                      e.preventDefault();
                      put(i, c, t);
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                      e.preventDefault();
                      const tr = e.currentTarget.closest('tr')!;
                      const to = (e.key === 'ArrowUp' ? tr.previousElementSibling : tr.nextElementSibling) as HTMLElement | null;
                      to?.querySelectorAll('input')[c]?.focus();
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="wx-mini" onClick={() => setRows(rows.map((r) => r.map(() => '')))}>
        Clear the sheet
      </button>
    </Modal>
  );
}

/* ----------------------------------------------------------- links and Zoom */

function LinkDialog({ api, onClose }: PlusProps) {
  const d = api.deck();
  const o = api.sel()[0];
  const one = o && o.paras && o.paras.length === 1 && o.kind === 'text';
  const [k, setK] = useState<'slide' | 'url' | 'file'>(o?.link?.k === 'url' || o?.link?.k === 'file' ? o.link.k : 'slide');
  const [to, setTo] = useState(o?.link?.to ?? '');
  const [text, setText] = useState(o ? objText(o) : '');
  const [note, setNote] = useState<string | null>(null);
  if (!o)
    return (
      <Modal title="Insert Hyperlink" noCancel onClose={onClose} onSubmit={onClose}>
        <p className="dlg-text">Select a text box, shape or picture first, then press Ctrl + K.</p>
      </Modal>
    );
  const save = (link?: ObjLink) => {
    api.commit(
      updSlide(api.deck(), api.slide().id, (s) =>
        updObj(s, o.id, (x) => ({ ...x, link, ...(one && text.trim() && text !== objText(x) ? { paras: [{ ...x.paras![0], runs: [{ ...x.paras![0].runs[0], t: text.trim() }] }] } : {}) })),
      ),
    );
    api.cmd('link', link ? link.k : 'remove');
    onClose();
  };
  return (
    <Modal
      title={o.link ? 'Edit Hyperlink' : 'Insert Hyperlink'}
      wide
      onClose={onClose}
      onSubmit={() => {
        if (!to.trim()) return setNote(k === 'slide' ? 'Choose a slide.' : k === 'file' ? 'Choose a file.' : 'Type an address.');
        save({ k, to: to.trim() });
      }}
      footer={
        o.link && (
          <button type="button" onClick={() => save(undefined)}>
            Remove Link
          </button>
        )
      }
    >
      {one && (
        <div className="dlg-grid">
          <label htmlFor="pq-lt">Text to display:</label>
          <input id="pq-lt" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
      )}
      <div className="pq-link">
        <div className="wx-list" role="tablist" aria-label="Link to">
          {(
            [
              ['url', 'Existing File or Web Page'],
              ['file', 'Shared files'],
              ['slide', 'Place in This Document'],
            ] as const
          ).map(([v, l]) => (
            <button key={v} type="button" role="tab" aria-selected={k === v} className={k === v ? 'on' : ''} onClick={() => (setK(v), setTo(''))}>
              {l}
            </button>
          ))}
        </div>
        {k === 'url' ? (
          <div>
            <label htmlFor="pq-lu">Address:</label>
            <input id="pq-lu" value={to} placeholder="https://" onChange={(e) => setTo(e.target.value)} />
          </div>
        ) : (
          <div className="wx-list" role="listbox" aria-label={k === 'slide' ? 'Select a place in this document' : 'Files'}>
            {(k === 'slide' ? d.slides.map((s) => [s.id, titleOf(d, s) + (s.hidden ? ' (hidden)' : '')]) : ['Line output Nov 2026.xlsx', 'Downtime Log.xlsx'].map((x) => [x, x])).map(([v, l]) => (
              <button key={v} type="button" role="option" aria-selected={to === v} className={to === v ? 'on' : ''} onClick={() => setTo(v)}>
                {l}
              </button>
            ))}
          </div>
        )}
      </div>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

function ZoomDialog({ api, arg, onClose }: PlusProps) {
  const d = api.deck();
  const kind = arg as 'summary' | 'section' | 'slide';
  const rows = secRows(d).filter((r) => r.id && r.slides.length);
  // Like PowerPoint, Summary Zoom starts with the first slide of each section ticked.
  const [on, setOn] = useState<string[]>(kind === 'summary' ? rows.map((r) => r.slides[0].id) : []);
  const [note, setNote] = useState<string | null>(null);
  const items = kind === 'section' ? rows.map((r) => ({ id: r.id, s: r.slides[0], label: r.name })) : d.slides.map((s) => ({ id: s.id, s, label: titleOf(d, s) }));
  return (
    <Modal
      title={kind === 'summary' ? 'Insert Summary Zoom' : kind === 'section' ? 'Insert Section Zoom' : 'Insert Slide Zoom'}
      okLabel="Insert"
      wide
      onClose={onClose}
      onSubmit={() => {
        if (kind === 'summary') {
          const r = summaryZoom(api.deck(), on);
          if (!r) return setNote('Tick at least two slides: each one starts a section.');
          api.commit(r.deck);
          api.cmd('zoom', 'summary');
          api.go(r.id);
        } else {
          if (!on.length) return setNote('Tick at least one.');
          const objs = zoomObjs(kind, on);
          api.commit(updSlide(api.deck(), api.slide().id, (s) => ({ ...s, objs: [...s.objs, ...objs] })));
          api.cmd('zoom', kind);
          api.select(objs.map((o) => o.id));
        }
        onClose();
      }}
    >
      {items.length === 0 && <p className="dlg-text">Add sections first: right-click a slide in the list on the left › Add Section.</p>}
      <div className="pq-pick">
        {items.map((it) => (
          <label key={it.id} className={on.includes(it.id) ? 'on' : ''}>
            <SlideView deck={d} slide={it.s} width={150} />
            <span>
              <input type="checkbox" checked={on.includes(it.id)} onChange={(e) => setOn(e.target.checked ? [...on, it.id] : on.filter((x) => x !== it.id))} /> {it.label}
            </span>
          </label>
        ))}
      </div>
      {note && <p className="dlg-note warn"><Msg t={note} /></p>}
    </Modal>
  );
}

/* --------------------------------------------------------------- the show */

function ShowsDialog({ api, onClose, onShow }: PlusProps & { onShow: (id: string) => void }) {
  const [, again] = useState(0);
  const d = api.deck();
  const shows = d.shows ?? [];
  const [pick, setPick] = useState(shows[0]?.id);
  const [edit, setEdit] = useState<null | { id?: string; name: string; slides: string[]; left: string[]; right: number }>(null);
  const [note, setNote] = useState<string | null>(null);
  if (edit) {
    const move = (dir: 1 | -1) => {
      const l = [...edit.slides];
      const j = edit.right + dir;
      if (j < 0 || j >= l.length) return;
      [l[edit.right], l[j]] = [l[j], l[edit.right]];
      setEdit({ ...edit, slides: l, right: j });
    };
    return (
      <Modal
        title="Define Custom Show"
        wide
        onClose={() => setEdit(null)}
        onSubmit={() => {
          if (!edit.name.trim()) return setNote('Name the show.');
          if (!edit.slides.length) return setNote('Tick slides on the left, then click Add.');
          const s = { id: edit.id ?? `cs${Date.now().toString(36)}`, name: edit.name.trim(), slides: edit.slides };
          const deck = api.deck();
          api.commit({ ...deck, shows: edit.id ? deck.shows!.map((x) => (x.id === s.id ? s : x)) : [...(deck.shows ?? []), s] });
          api.cmd('customShow', s.name);
          setPick(s.id);
          setNote(null);
          setEdit(null);
        }}
      >
        <div className="dlg-grid">
          <label htmlFor="pq-sn">Slide show name:</label>
          <input id="pq-sn" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
        </div>
        <div className="pq-two">
          <div>
            <b>Slides in presentation:</b>
            <div className="wx-list">
              {d.slides.map((s) => (
                <label key={s.id} className="wx-check">
                  <input type="checkbox" checked={edit.left.includes(s.id)} onChange={(e) => setEdit({ ...edit, left: e.target.checked ? [...edit.left, s.id] : edit.left.filter((x) => x !== s.id) })} />
                  {titleOf(d, s)}
                </label>
              ))}
            </div>
          </div>
          <button type="button" className="btn" disabled={!edit.left.length} onClick={() => setEdit({ ...edit, slides: [...edit.slides, ...d.slides.filter((s) => edit.left.includes(s.id)).map((s) => s.id)], left: [] })}>
            Add »
          </button>
          <div>
            <b>Slides in custom show:</b>
            <div className="wx-list" role="listbox" aria-label="Slides in custom show">
              {edit.slides.map((id, i) => {
                const s = d.slides.find((x) => x.id === id);
                return (
                  <button key={i} type="button" role="option" aria-selected={edit.right === i} className={edit.right === i ? 'on' : ''} onClick={() => setEdit({ ...edit, right: i })}>
                    {i + 1}. {s ? slideTitle(s) : '?'}
                  </button>
                );
              })}
            </div>
            <div className="wx-row">
              <button type="button" className="wx-mini" onClick={() => move(-1)}>
                Up
              </button>
              <button type="button" className="wx-mini" onClick={() => move(1)}>
                Down
              </button>
              <button type="button" className="wx-mini" onClick={() => setEdit({ ...edit, slides: edit.slides.filter((_, i) => i !== edit.right), right: 0 })}>
                Remove
              </button>
            </div>
          </div>
        </div>
        {note && <p className="dlg-note warn"><Msg t={note} /></p>}
      </Modal>
    );
  }
  const cur = shows.find((s) => s.id === pick);
  return (
    <Modal title="Custom Shows" noCancel okLabel="Close" onClose={onClose} onSubmit={onClose}>
      <div className="wx-list" role="listbox" aria-label="Custom shows">
        {!shows.length && <p>No custom shows yet. Click New.</p>}
        {shows.map((s) => (
          <button key={s.id} type="button" role="option" aria-selected={pick === s.id} className={pick === s.id ? 'on' : ''} onClick={() => setPick(s.id)}>
            {s.name} ({s.slides.length})
          </button>
        ))}
      </div>
      <div className="wx-row pq-gap">
        <button type="button" className="btn" onClick={() => setEdit({ name: `Custom Show ${shows.length + 1}`, slides: [], left: [], right: 0 })}>
          New…
        </button>
        <button type="button" className="btn" disabled={!cur} onClick={() => cur && setEdit({ id: cur.id, name: cur.name, slides: cur.slides, left: [], right: 0 })}>
          Edit…
        </button>
        <button
          type="button"
          className="btn"
          disabled={!cur}
          onClick={() => {
            api.commit({ ...api.deck(), shows: shows.filter((s) => s.id !== pick) });
            again((x) => x + 1);
          }}
        >
          Remove
        </button>
        <button type="button" className="btn primary" disabled={!cur} onClick={() => cur && (onClose(), onShow(cur.id))}>
          Show
        </button>
      </div>
    </Modal>
  );
}

function SetupDialog({ api, onClose }: PlusProps) {
  const [s, setS] = useState<ShowSetup>({ ...SETUP, ...api.deck().setup });
  const radio = (kiosk: boolean, label: string) => (
    <label className="wx-check">
      <input type="radio" name="pq-type" checked={s.kiosk === kiosk} onChange={() => setS({ ...s, kiosk, loop: kiosk || s.loop })} /> {label}
    </label>
  );
  return (
    <Modal
      title="Set Up Show"
      onClose={onClose}
      onSubmit={() => {
        api.commit({ ...api.deck(), setup: s });
        api.cmd('setupShow', `${s.kiosk ? 'kiosk' : 'speaker'}|${s.loop ? 'loop' : ''}|${s.timings ? 'timings' : 'manual'}`);
        onClose();
      }}
    >
      <div className="pq-two pq-setup">
        <fieldset>
          <legend>Show type</legend>
          {radio(false, 'Presented by a speaker (full screen)')}
          {radio(true, 'Browsed at a kiosk (full screen)')}
        </fieldset>
        <fieldset>
          <legend>Show options</legend>
          <label className="wx-check">
            <input type="checkbox" checked={s.loop} disabled={s.kiosk} onChange={(e) => setS({ ...s, loop: e.target.checked })} /> Loop continuously until ‘Esc’
          </label>
        </fieldset>
        <fieldset>
          <legend>Advance slides</legend>
          <label className="wx-check">
            <input type="radio" name="pq-adv" checked={!s.timings} onChange={() => setS({ ...s, timings: false })} /> Manually
          </label>
          <label className="wx-check">
            <input type="radio" name="pq-adv" checked={s.timings} onChange={() => setS({ ...s, timings: true })} /> Using timings, if present
          </label>
        </fieldset>
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- export */

function VideoDialog({ api, onClose }: PlusProps) {
  const d = api.deck();
  const has = d.slides.some((s) => s.timing || s.rec);
  const [q, setQ] = useState('4K');
  const [t, setT] = useState('no');
  const [done, setDone] = useState(false);
  return (
    <Modal
      title="Create a Video"
      okLabel={done ? 'Close' : 'Create Video'}
      onClose={onClose}
      onSubmit={() => {
        if (done) return onClose();
        api.cmd('video-export', `${q}|${t}`);
        setDone(true);
      }}
    >
      <div className="dlg-grid">
        <label htmlFor="pq-vq">Quality:</label>
        <select id="pq-vq" value={q} onChange={(e) => (setQ(e.target.value), setDone(false))}>
          <option value="4K">Ultra HD (4K), largest file size</option>
          <option value="1080p">Full HD (1080p), large file size</option>
          <option value="720p">HD (720p), medium file size</option>
          <option value="480p">Standard (480p), smallest file size</option>
        </select>
        <label htmlFor="pq-vt">Timings and narrations:</label>
        <select id="pq-vt" value={t} onChange={(e) => (setT(e.target.value), setDone(false))}>
          <option value="no">Don’t Use Recorded Timings and Narrations</option>
          <option value="yes" disabled={!has}>
            Use Recorded Timings and Narrations
          </option>
        </select>
      </div>
      {!has && <p className="dlg-note"><Msg t="Nothing is recorded yet, so every slide would show for 5 seconds." /></p>}
      {done && <p className="dlg-note pass"><Msg t="Practice only: no file was made. PowerPoint saves an MP4 and shows its progress in the status bar." /></p>}
    </Modal>
  );
}

function HandoutsDialog({ api, onClose }: PlusProps) {
  const [v, setV] = useState('Notes next to slides');
  const [done, setDone] = useState(false);
  return (
    <Modal title="Send to Microsoft Word" okLabel={done ? 'Close' : 'OK'} onClose={onClose} onSubmit={() => (done ? onClose() : (api.cmd('handouts', v), setDone(true)))}>
      <div className="wx-one">
        {['Notes next to slides', 'Blank lines next to slides', 'Notes below slides', 'Blank lines below slides', 'Outline only'].map((x) => (
          <label key={x} className="wx-check">
            <input type="radio" name="pq-ho" checked={v === x} onChange={() => (setV(x), setDone(false))} /> {x}
          </label>
        ))}
      </div>
      {done && <p className="dlg-note pass"><Msg t="Practice only: PowerPoint opens Word with the slides and notes in a table." /></p>}
    </Modal>
  );
}

function CompressDialog({ api, onClose }: PlusProps) {
  const d = api.deck();
  const [r, setR] = useState(d.compress ?? 'HD');
  // Ticked at first when a picture is selected, as in PowerPoint
  const [all, setAll] = useState(!api.sel().some((o) => o.pic));
  return (
    <Modal
      title="Compress Pictures"
      onClose={onClose}
      onSubmit={() => {
        const deck = api.deck();
        if (all) api.commit({ ...deck, compress: r });
        api.cmd('compress', `${r}|${all ? 'all' : 'one'}`);
        api.say(all ? `The file is now about ${fileSize({ ...deck, compress: r })} MB (it was ${fileSize(deck)} MB).` : 'Only the selected picture was compressed.');
        onClose();
      }}
    >
      <label className="wx-check">
        <input type="checkbox" checked={!all} onChange={(e) => setAll(!e.target.checked)} /> Apply only to this picture
      </label>
      <label className="wx-check">
        <input type="checkbox" defaultChecked /> Delete cropped areas of pictures
      </label>
      <p className="dlg-text">Resolution:</p>
      <div className="wx-one">
        {(
          [
            ['HD', 'HD (330 ppi): good quality for HD displays'],
            ['Print', 'Print (220 ppi)'],
            ['Web', 'Web (150 ppi): good for web pages and projectors'],
            ['E-mail', 'E-mail (96 ppi): minimise size for sharing'],
          ] as const
        ).map(([k, l]) => (
          <label key={k} className="wx-check">
            <input type="radio" name="pq-res" checked={r === k} onChange={() => setR(k)} /> {l}
          </label>
        ))}
      </div>
      <p className="dlg-note">Now about {fileSize(d)} MB.</p>
    </Modal>
  );
}

function TrimDialog({ api, onClose }: PlusProps) {
  const o = api.sel().find((x) => x.video);
  const [a, setA] = useState(o?.video?.from ?? 0);
  const [b, setB] = useState(o?.video?.to ?? 0);
  if (!o?.video) return null;
  const len = o.video.len;
  return (
    <Modal
      title="Trim Video"
      onClose={onClose}
      onSubmit={() => {
        if (b - a < 1) return;
        api.commit(updSlide(api.deck(), api.slide().id, (s) => updObj(s, o.id, (x) => ({ ...x, video: { ...x.video!, from: a, to: b } }))));
        api.cmd('vTrim', `${a}-${b}`);
        onClose();
      }}
    >
      <p className="dlg-text">
        Duration: {b - a} of {len} seconds
      </p>
      <div className="dlg-grid">
        <label htmlFor="pq-ta">Start Time (seconds):</label>
        <input id="pq-ta" type="number" min={0} max={len - 1} value={a} onChange={(e) => setA(Math.max(0, Math.min(len - 1, Number(e.target.value))))} />
        <label htmlFor="pq-tb">End Time (seconds):</label>
        <input id="pq-tb" type="number" min={1} max={len} value={b} onChange={(e) => setB(Math.max(1, Math.min(len, Number(e.target.value))))} />
      </div>
    </Modal>
  );
}

function InspectDialog({ api, onClose }: PlusProps) {
  const [ran, setRan] = useState(false);
  const [, again] = useState(0);
  const i = inspectDeck(api.deck());
  const line = (label: string, n: number | boolean, what: string, fix: (d: Deck) => Deck) => (
    <li className={n ? 'bad' : 'ok'}>
      <span>
        <b>
          {n ? '!' : '✓'} {label}
        </b>
        <small>{n ? (typeof n === 'number' ? `${n} found` : 'Found') : 'None found'}</small>
      </span>
      {!!n && (
        <button type="button" className="ghost" onClick={() => (api.commit(fix(api.deck())), api.cmd('inspectRemove', what), again((x) => x + 1))}>
          Remove All
        </button>
      )}
    </li>
  );
  if (!ran)
    return (
      <Modal title="Document Inspector" okLabel="Inspect" onClose={onClose} onSubmit={() => (api.cmd('inspect'), setRan(true))}>
        <p className="dlg-text">Checks for comments, document properties and personal information, invisible objects and presentation notes. Inspect a copy: what you remove can be hard to get back.</p>
      </Modal>
    );
  return (
    <Modal title="Document Inspector" noCancel okLabel="Close" onClose={onClose} onSubmit={onClose}>
      <ul className="wx-inspect">
        {line('Comments', i.comments, 'comments', (d) => ({ ...d, comments: [] }))}
        {line('Document Properties and Personal Information', i.props, 'props', (d) => ({ ...d, props: undefined }))}
        {line('Invisible On-Slide Content', i.off, 'off', (d) => ({ ...d, slides: d.slides.map((s) => ({ ...s, objs: s.objs.filter((o) => !o.off) })) }))}
        {line('Presentation Notes', i.notes, 'notes', (d) => ({ ...d, slides: d.slides.map((s) => ({ ...s, notes: '' })) }))}
      </ul>
      <p className="dlg-note"><Msg t="Keep the notes if you still have to present. Remove them when the file goes outside the company." /></p>
    </Modal>
  );
}

function TimingsDialog({ api, arg, onClose }: PlusProps) {
  const t = JSON.parse(arg ?? '{}') as Record<string, number>;
  const total = Object.values(t).reduce((a, b) => a + b, 0);
  return (
    <Modal
      title="Microsoft PowerPoint"
      okLabel="Yes"
      cancelLabel="No"
      onClose={onClose}
      onSubmit={() => {
        api.commit({ ...api.deck(), slides: api.deck().slides.map((s) => (t[s.id] ? { ...s, timing: t[s.id] } : s)) });
        api.cmd('timings', String(Object.keys(t).length));
        onClose();
      }}
    >
      <p className="dlg-text">
        The total time for your slide show was {Math.floor(total / 60)}:{String(total % 60).padStart(2, '0')}. Do you want to save the new slide timings?
      </p>
    </Modal>
  );
}

export function PlusDialog(p: PlusProps & { onShow: (id: string) => void }) {
  const { name, arg, api, onClose } = p;
  switch (name) {
    case 'colors':
      return <ColorsDialog {...p} />;
    case 'fonts':
      return <FontsDialog {...p} />;
    case 'browse':
      return <BrowseDialog {...p} />;
    case 'replaceFonts':
      return <ReplaceFonts {...p} />;
    case 'footer':
      return <FooterDialog {...p} />;
    case 'layoutName': {
      const s = api.slide();
      return (
        <NameDialog
          title="Rename Layout"
          value={s.layout}
          onClose={onClose}
          onSave={(v) => {
            if (api.deck().slides.some((x) => x.id !== s.id && x.layout.toLowerCase() === v.toLowerCase())) return 'Another layout already has that name.';
            api.commit(updSlide(api.deck(), s.id, (x) => ({ ...x, layout: v })));
            api.cmd('renameLayout', v);
          }}
        />
      );
    }
    case 'secName': {
      const s = api.deck().sections?.find((x) => x.id === arg);
      return <NameDialog title="Rename Section" value={s?.name ?? ''} onClose={onClose} onSave={(v) => (api.commit(renameSection(api.deck(), arg!, v)), api.cmd('renameSection', v))} />;
    }
    case 'chart':
      return <ChartDialog {...p} />;
    case 'chartData':
      return <DataDialog key={arg} {...p} />;
    case 'link':
      return <LinkDialog {...p} />;
    case 'zoom':
      return <ZoomDialog {...p} />;
    case 'shows':
      return <ShowsDialog {...p} />;
    case 'setup':
      return <SetupDialog {...p} />;
    case 'video':
      return <VideoDialog {...p} />;
    case 'handouts':
      return <HandoutsDialog {...p} />;
    case 'compress':
      return <CompressDialog {...p} />;
    case 'trim':
      return <TrimDialog {...p} />;
    case 'inspect':
      return <InspectDialog {...p} />;
    case 'timings':
      return <TimingsDialog {...p} />;
    default:
      return null;
  }
}

/* ----------------------------------------------------------------- panes */

function SelectionPane({ api, onClose, run }: { api: PptApi; onClose: () => void; run: (n: string, a?: string) => void }) {
  const s = api.slide();
  const sel = api.sel().map((o) => o.id);
  const [edit, setEdit] = useState<string | null>(null);
  // The top of the list is the front of the slide.
  return (
    <aside className="wd-pane" aria-label="Selection">
      <Head title="Selection" onClose={onClose} />
      <div className="wx-row">
        <button type="button" className="wx-mini" onClick={() => run('offAll', 'show')}>
          Show All
        </button>
        <button type="button" className="wx-mini" onClick={() => run('offAll', 'hide')}>
          Hide All
        </button>
        <button type="button" className="wx-mini" aria-label="Bring Forward" onClick={() => run('order', 'forward')}>
          <ArrowUpRegular />
        </button>
        <button type="button" className="wx-mini" aria-label="Send Backward" onClick={() => run('order', 'backward')}>
          <ArrowDownRegular />
        </button>
      </div>
      <p className="wd-pane-note">Double-click a name to rename it.</p>
      <ul className="wx-styles">
        {[...s.objs].reverse().map((o) => (
          <li key={o.id} className={sel.includes(o.id) ? 'on' : ''}>
            {edit === o.id ? (
              <input
                autoFocus
                aria-label="Object name"
                defaultValue={objName(s, o)}
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') e.currentTarget.blur();
                  if (e.key === 'Escape') setEdit(null);
                }}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  setEdit(null);
                  if (!v || v === objName(s, o)) return;
                  api.commit(updSlide(api.deck(), s.id, (x) => updObj(x, o.id, (y) => ({ ...y, name: v }))));
                  api.cmd('nameObj', v);
                }}
              />
            ) : (
              <button type="button" className="wx-style" onClick={() => api.select([o.id])} onDoubleClick={() => setEdit(o.id)} onKeyDown={(e) => e.key === 'F2' && setEdit(o.id)}>
                {objName(s, o)}
              </button>
            )}
            <button type="button" className="wx-mini" aria-label={o.off ? `Show ${objName(s, o)}` : `Hide ${objName(s, o)}`} onClick={() => run('off', o.id)}>
              {o.off ? <EyeOffRegular /> : <EyeRegular />}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Format pane › Size & Properties, in centimetres. */
function FormatPane({ api, onClose, run }: { api: PptApi; onClose: () => void; run: (n: string, a?: string) => void }) {
  const cm = slideCm(api.deck());
  const sel = api.sel();
  const o = sel[0];
  const field = (label: string, k: 'w' | 'h' | 'x' | 'y') => {
    const unit = (k === 'w' || k === 'x' ? cm.w : cm.h) / 100;
    const same = sel.every((x) => Math.abs(x[k] - o[k]) < 0.02);
    return <CmField key={`${k}${sel.map((x) => x.id).join()}${o[k].toFixed(3)}${same}`} label={label} value={same ? Math.round(o[k] * unit * 100) / 100 : ''} onSet={(v) => run('objSize', `${k}|${v / unit}`)} />;
  };
  return (
    <aside className="wd-pane" aria-label="Format Shape">
      <Head title="Format Shape" onClose={onClose} />
      {!o ? (
        <p className="wd-pane-note">Select one or more objects.</p>
      ) : (
        <>
          <b>Size</b>
          <div className="dlg-grid pq-cm">
            {field('Height', 'h')}
            {field('Width', 'w')}
            <CmField key={`r${o.id}${o.rot}`} label="Rotation" unit="°" value={o.rot ?? 0} onSet={(v) => run('rotate', String(v))} />
          </div>
          <b>Position</b>
          <div className="dlg-grid pq-cm">
            {field('Horizontal position', 'x')}
            {field('Vertical position', 'y')}
          </div>
          <p className="wd-pane-note">Press Enter after each number. With several objects selected, all of them change.</p>
        </>
      )}
    </aside>
  );
}
function CmField({ label, value, unit = 'cm', onSet }: { label: string; value: number | ''; unit?: string; onSet: (v: number) => void }) {
  const [v, setV] = useState(String(value));
  const go = () => {
    const n = parseFloat(v.replace(',', '.'));
    if (Number.isFinite(n) && n !== value) onSet(n);
  };
  return (
    <>
      <label>{label}</label>
      <span>
        <input aria-label={label} value={v} onChange={(e) => setV(e.target.value)} onBlur={go} onKeyDown={(e) => e.key === 'Enter' && go()} /> {unit}
      </span>
    </>
  );
}

const START = { click: 'On Click', with: 'With Previous', after: 'After Previous' };
function AnimPane({ api, onClose, run }: { api: PptApi; onClose: () => void; run: (n: string, a?: string) => void }) {
  const s = api.slide();
  const sel = api.sel().map((o) => o.id);
  const list = animOrder(s);
  let n = 0;
  const row = (o: Obj) => {
    const a = o.anim!;
    if (a.start === 'click' && !a.trigger) n++;
    return (
      <li key={o.id} className={sel.includes(o.id) ? 'on' : ''}>
        <button type="button" className="wx-style" onClick={() => api.select([o.id])}>
          <b>{a.trigger ? '⚡' : a.start === 'click' ? n : a.start === 'with' ? '▸' : '◔'}</b> {objName(s, o)}
          <small className="wx-fmt">
            {a.effect} · {START[a.start]} · {a.effect === 'Appear' ? 0 : (a.dur ?? 0.5)} s{a.delay ? ` · Delay ${a.delay} s` : ''}
          </small>
        </button>
        <button type="button" className="wx-mini" aria-label="Move Earlier" onClick={() => run('animUp', o.id)}>
          <ArrowUpRegular />
        </button>
        <button type="button" className="wx-mini" aria-label="Move Later" onClick={() => run('animDown', o.id)}>
          <ArrowDownRegular />
        </button>
        <button type="button" className="wx-mini" aria-label="Remove animation" onClick={() => run('animGone', o.id)}>
          <DismissRegular />
        </button>
      </li>
    );
  };
  const free = list.filter((o) => !o.anim!.trigger);
  const trig = list.filter((o) => o.anim!.trigger);
  return (
    <aside className="wd-pane" aria-label="Animation Pane">
      <Head title="Animation Pane" onClose={onClose} />
      {!list.length && <p className="wd-pane-note">No animations on this slide yet.</p>}
      <ul className="wx-styles">{free.map(row)}</ul>
      {trig.map((o) => {
        const t = s.objs.find((x) => x.id === o.anim!.trigger);
        return (
          <div key={o.id}>
            <p className="wd-pane-note">Trigger: {t ? objName(s, t) : 'missing object'}</p>
            <ul className="wx-styles">{row(o)}</ul>
          </div>
        );
      })}
    </aside>
  );
}

function ReusePane({ api, onClose }: { api: PptApi; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const [keep, setKeep] = useState(false);
  const [slides] = useState(librarySlides);
  return (
    <aside className="wd-pane" aria-label="Reuse Slides">
      <Head title="Reuse Slides" onClose={onClose} />
      {!open ? (
        <>
          <p className="wd-pane-note">Shared library › Quality</p>
          <div className="wx-list">
            <button type="button" onClick={() => setOpen(true)}>
              {LIBRARY}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="wd-pane-note">{LIBRARY}: click a slide to insert it after the current one.</p>
          <div className="pp-ideas">
            {slides.map((s) => (
              <button
                key={s.id}
                type="button"
                className="pp-idea"
                aria-label={`Insert slide: ${slideTitle(s)}`}
                onClick={() => {
                  const d = api.deck();
                  const r = reuse(d, s, d.slides.indexOf(api.slide()), keep);
                  api.commit(r.deck);
                  api.cmd('reuse', keep ? 'source' : 'destination');
                  api.go(r.id);
                }}
              >
                <SlideView deck={{ ...api.deck(), master: undefined }} slide={s} width={220} />
              </button>
            ))}
          </div>
          <label className="wx-check">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Keep source formatting
          </label>
        </>
      )}
    </aside>
  );
}

function ReadingPane({ api, onClose }: { api: PptApi; onClose: () => void }) {
  const s = api.slide();
  const sel = api.sel().map((o) => o.id);
  const move = (i: number, dir: 1 | -1) => {
    const j = i + dir;
    if (j < 0 || j >= s.objs.length) return;
    const objs = [...s.objs];
    [objs[i], objs[j]] = [objs[j], objs[i]];
    api.commit(updSlide(api.deck(), s.id, (x) => ({ ...x, objs })));
    api.cmd('reading', objName(s, s.objs[i]));
  };
  return (
    <aside className="wd-pane" aria-label="Reading Order">
      <Head title="Reading Order" onClose={onClose} />
      <p className="wd-pane-note">Screen readers read this slide from the top of the list to the bottom.</p>
      <ul className="wx-styles">
        {s.objs.map((o, i) => (
          <li key={o.id} className={sel.includes(o.id) ? 'on' : ''}>
            <button type="button" className="wx-style" onClick={() => api.select([o.id])}>
              <b>{i + 1}</b> {objName(s, o)}
              <small className="wx-fmt">{objText(o).slice(0, 34) || o.alt?.slice(0, 34) || ' '}</small>
            </button>
            <button type="button" className="wx-mini" aria-label="Move Up" onClick={() => move(i, -1)}>
              <ArrowUpRegular />
            </button>
            <button type="button" className="wx-mini" aria-label="Move Down" onClick={() => move(i, 1)}>
              <ArrowDownRegular />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export const PLUS_PANES = ['selection', 'format', 'anim', 'reuse', 'reading'];
export function PlusPane({ name, ...p }: { name: string; api: PptApi; onClose: () => void; run: (n: string, a?: string) => void }) {
  if (name === 'selection') return <SelectionPane {...p} />;
  if (name === 'format') return <FormatPane {...p} />;
  if (name === 'anim') return <AnimPane {...p} />;
  if (name === 'reuse') return <ReusePane {...p} />;
  if (name === 'reading') return <ReadingPane {...p} />;
  return null;
}

/* ------------------------------------------------------------- recording */

/** Record tab: slide by slide, with a red button, the notes and a camera switch. Nothing is really recorded. */
export function RecordView({ deck, start, onEnd }: { deck: Deck; start: number; onEnd: (recs: Record<string, { secs: number; cam: boolean }>) => void }) {
  const [i, setI] = useState(start);
  const [on, setOn] = useState(false);
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [secs, setSecs] = useState(0);
  const [recs, setRecs] = useState<Record<string, { secs: number; cam: boolean }>>({});
  const s = deck.slides[i];
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setSecs((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [on]);
  const keep = () => (on ? { ...recs, [s.id]: { secs: Math.max(1, secs), cam } } : recs);
  const go = (dir: 1 | -1) => {
    let j = i + dir;
    while (deck.slides[j]?.hidden) j += dir;
    if (!deck.slides[j]) return;
    setRecs(keep());
    setSecs(0);
    setI(j);
  };
  const stop = () => {
    setRecs(keep());
    setOn(false);
    setSecs(0);
  };
  const w = Math.min(window.innerWidth * 0.62, (window.innerHeight - 220) * 1.78);
  return (
    <div className="pq-pv pq-rec" role="dialog" aria-label="Record" onKeyDown={(e) => {
      e.stopPropagation();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Escape') onEnd(keep());
    }}>
      <div className="pq-pv-top">
        <button type="button" onClick={() => onEnd(keep())}>
          ← Edit
        </button>
        <span><Msg t="Practice: your microphone and camera are not used." /></span>
        <span>
          Recorded: {Object.keys(recs).length} {Object.keys(recs).length === 1 ? 'slide' : 'slides'}
        </span>
      </div>
      <div className="pq-pv-main">
        <div>
          <div className="pq-recbtns">
            <button type="button" className={`pq-red ${on ? 'on' : ''}`} autoFocus aria-label={on ? 'Stop recording' : 'Start recording'} onClick={() => (on ? stop() : setOn(true))}>
              {on ? '■' : '●'}
            </button>
            <b>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</b>
            <label className="wx-check">
              <input type="checkbox" checked={mic} onChange={(e) => setMic(e.target.checked)} /> Microphone
            </label>
            <label className="wx-check">
              <input type="checkbox" checked={cam} onChange={(e) => setCam(e.target.checked)} /> Camera
            </label>
          </div>
          <SlideView deck={deck} slide={s} width={w} />
          <div className="pq-nav">
            <button type="button" aria-label="Previous slide" onClick={() => go(-1)}>
              ‹
            </button>
            <span>
              Slide {i + 1} of {deck.slides.length}
              {recs[s.id] ? ' · recorded' : ''}
            </span>
            <button type="button" aria-label="Next slide" onClick={() => go(1)}>
              ›
            </button>
          </div>
        </div>
        <aside>
          <h4>Notes</h4>
          <p>{s.notes || 'No notes on this slide.'}</p>
        </aside>
      </div>
    </div>
  );
}

export { COLOR_SETS, linkLabel };
