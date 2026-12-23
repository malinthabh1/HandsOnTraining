/**
 * Excel's dialog boxes, cut down to the options the course uses. Each one is a plain
 * form: it collects choices and hands them back to the grid, which does the work.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { CF_STYLES } from '../engine/cf';
import { defaultDec, fmtLabel, formatValue, parseInput } from '../engine/format';
import type { CfKind, CfStyle, NumFmt } from '../engine/types';
import type { SpecialKind } from '../engine/data';
import { Msg } from '../i18n/Msg';

export type DialogState =
  | { kind: 'alert'; title: string; text: string }
  | { kind: 'cf'; rule: CfKind }
  | { kind: 'table'; range: string }
  | { kind: 'sort' }
  | { kind: 'find'; tab: 'find' | 'replace' }
  | { kind: 'goto' }
  | { kind: 'gotoSpecial' }
  | { kind: 'dups' }
  | { kind: 'validation' }
  | { kind: 'formatCells'; tab: 'number' | 'alignment' | 'protection' }
  | { kind: 'pivot'; range: string }
  | { kind: 'printTitles' }
  | { kind: 'protect' }
  | { kind: 'share' }
  | { kind: 'top10'; col: number }
  | { kind: 'preview' }
  | { kind: 'pasteSpecial' }
  | { kind: 'slicer' }
  | { kind: 'names' }
  | { kind: 'createNames' }
  | { kind: 'cfFormula' }
  | { kind: 'script'; name: string };

/* ------------------------------------------------------------------ modal */

export function Modal({
  title,
  onClose,
  onSubmit,
  children,
  okLabel = 'OK',
  wide,
  footer,
  noCancel,
  cancelLabel = 'Cancel',
}: {
  title: string;
  onClose: () => void;
  onSubmit?: () => void;
  children: React.ReactNode;
  okLabel?: string;
  wide?: boolean;
  footer?: React.ReactNode;
  /** A message box: OK only */
  noCancel?: boolean;
  cancelLabel?: string;
}) {
  const boxRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const el = boxRef.current?.querySelector<HTMLElement>('input:not([type=checkbox]):not([type=radio]), select, textarea, button.primary');
    el?.focus();
    if (el instanceof HTMLInputElement) el.select();
  }, []);
  return (
    <div className="dlg-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        ref={boxRef}
        className={`dlg ${wide ? 'wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
          }
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (onSubmit) onSubmit();
          else onClose();
        }}
      >
        <div className="dlg-title">
          <span>{title}</span>
          <button type="button" className="dlg-x" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="dlg-body">{children}</div>
        <div className="dlg-foot">
          {footer}
          {onSubmit && (
            <button type="submit" className="btn primary">
              {okLabel}
            </button>
          )}
          {!noCancel && (
            <button type="button" className="ghost" onClick={onClose}>
              {onSubmit ? cancelLabel : 'Close'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function Alert({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  return (
    <Modal title={title} onClose={onClose} onSubmit={onClose} noCancel>
      <p className="dlg-text">{text}</p>
    </Modal>
  );
}

/** Read a value typed into a dialog the way a cell would (95% → 0.95, 1,000 → 1000). */
export function readValue(t: string): number | string {
  const c = parseInput(t.trim());
  return typeof c?.v === 'number' ? c.v : t.trim();
}

/* ---------------------------------------------------- conditional format */

const CF_TITLE: Partial<Record<CfKind, string>> = {
  gt: 'Greater Than',
  lt: 'Less Than',
  between: 'Between',
  eq: 'Equal To',
  text: 'Text that Contains',
  dup: 'Duplicate Values',
  top: 'Top 10 Items',
  bottom: 'Bottom 10 Items',
  aboveAvg: 'Above Average',
};

export function CfDialog({
  rule,
  suggest,
  onClose,
  onApply,
}: {
  rule: CfKind;
  suggest: string;
  onClose: () => void;
  onApply: (v1: number | string | undefined, v2: number | undefined, style: CfStyle) => void;
}) {
  const [v1, setV1] = useState(rule === 'top' || rule === 'bottom' ? '10' : suggest);
  const [v2, setV2] = useState('');
  const [style, setStyle] = useState<CfStyle>('red');
  const prompt: Record<string, string> = {
    gt: 'Format cells that are GREATER THAN:',
    lt: 'Format cells that are LESS THAN:',
    between: 'Format cells that are BETWEEN:',
    eq: 'Format cells that are EQUAL TO:',
    text: 'Format cells that contain the text:',
    dup: 'Format cells that contain duplicate values.',
    top: 'Format cells that rank in the TOP:',
    bottom: 'Format cells that rank in the BOTTOM:',
    aboveAvg: 'Format cells that are ABOVE AVERAGE for the selected range.',
  };
  const needsValue = !['dup', 'aboveAvg'].includes(rule);
  return (
    <Modal
      title={CF_TITLE[rule] ?? 'Conditional Formatting'}
      onClose={onClose}
      onSubmit={() => {
        const a = needsValue ? (rule === 'text' ? v1 : readValue(v1)) : undefined;
        const b = rule === 'between' ? Number(readValue(v2)) : undefined;
        onApply(a, b, style);
      }}
    >
      <p className="dlg-text">{prompt[rule]}</p>
      <div className="dlg-row">
        {needsValue && <input aria-label="Value" value={v1} onChange={(e) => setV1(e.target.value)} />}
        {rule === 'between' && (
          <>
            <span>and</span>
            <input aria-label="Second value" value={v2} onChange={(e) => setV2(e.target.value)} />
          </>
        )}
        <span>with</span>
        <select aria-label="Format" value={style} onChange={(e) => setStyle(e.target.value as CfStyle)}>
          {(Object.keys(CF_STYLES) as CfStyle[]).map((k) => (
            <option key={k} value={k}>
              {CF_STYLES[k].label}
            </option>
          ))}
        </select>
      </div>
      {(rule === 'lt' || rule === 'gt' || rule === 'between') && (
        <p className="dlg-note">Tip: type a percentage like 95% — Excel stores it as 0.95.</p>
      )}
    </Modal>
  );
}

/* ---------------------------------------------------------- simple forms */

export function TableDialog({ range, onClose, onApply }: { range: string; onClose: () => void; onApply: (range: string, headers: boolean) => void }) {
  const [r, setR] = useState(range);
  const [h, setH] = useState(true);
  return (
    <Modal title="Create Table" onClose={onClose} onSubmit={() => onApply(r, h)}>
      <label className="dlg-label">Where is the data for your table?</label>
      <input aria-label="Table range" value={r} onChange={(e) => setR(e.target.value)} />
      <label className="dlg-check">
        <input type="checkbox" checked={h} onChange={(e) => setH(e.target.checked)} /> My table has headers
      </label>
    </Modal>
  );
}

export interface SortLevel {
  col: number;
  desc: boolean;
}

export function SortDialog({
  columns,
  initial,
  headers: h0,
  onClose,
  onApply,
}: {
  columns: { col: number; name: string; numeric: boolean }[];
  initial: number;
  headers: boolean;
  onClose: () => void;
  onApply: (levels: SortLevel[], headers: boolean) => void;
}) {
  const [levels, setLevels] = useState<SortLevel[]>([{ col: initial, desc: false }]);
  const [headers, setHeaders] = useState(h0);
  const numeric = (c: number) => columns.find((x) => x.col === c)?.numeric;
  const order = (l: SortLevel) =>
    numeric(l.col) ? (l.desc ? 'Largest to Smallest' : 'Smallest to Largest') : l.desc ? 'Z to A' : 'A to Z';
  const set = (i: number, p: Partial<SortLevel>) => setLevels(levels.map((l, j) => (j === i ? { ...l, ...p } : l)));
  return (
    <Modal title="Sort" wide onClose={onClose} onSubmit={() => onApply(levels, headers)}>
      <div className="dlg-row">
        <button type="button" className="ghost sm" onClick={() => setLevels([...levels, { col: columns[0].col, desc: false }])} disabled={levels.length >= 3}>
          + Add Level
        </button>
        <button type="button" className="ghost sm" onClick={() => setLevels(levels.slice(0, -1))} disabled={levels.length <= 1}>
          Delete Level
        </button>
        <label className="dlg-check push">
          <input type="checkbox" checked={headers} onChange={(e) => setHeaders(e.target.checked)} /> My data has headers
        </label>
      </div>
      <table className="dlg-table">
        <thead>
          <tr>
            <th />
            <th>Column</th>
            <th>Order</th>
          </tr>
        </thead>
        <tbody>
          {levels.map((l, i) => (
            <tr key={i}>
              <td>{i === 0 ? 'Sort by' : 'Then by'}</td>
              <td>
                <select aria-label={`Level ${i + 1} column`} value={l.col} onChange={(e) => set(i, { col: Number(e.target.value) })}>
                  {columns.map((c) => (
                    <option key={c.col} value={c.col}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <select aria-label={`Level ${i + 1} order`} value={l.desc ? 'd' : 'a'} onChange={(e) => set(i, { desc: e.target.value === 'd' })}>
                  <option value="a">{order({ ...l, desc: false })}</option>
                  <option value="d">{order({ ...l, desc: true })}</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}

export function FindDialog({
  tab: tab0,
  onClose,
  onFindAll,
  onReplaceAll,
}: {
  tab: 'find' | 'replace';
  onClose: () => void;
  onFindAll: (what: string, matchCase: boolean, whole: boolean) => { addr: string; text: string; go: () => void }[];
  onReplaceAll: (what: string, withText: string, matchCase: boolean, whole: boolean) => number;
}) {
  const [tab, setTab] = useState(tab0);
  const [what, setWhat] = useState('');
  const [withText, setWith] = useState('');
  const [mc, setMc] = useState(false);
  const [whole, setWhole] = useState(false);
  const [found, setFound] = useState<ReturnType<typeof onFindAll> | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [idx, setIdx] = useState(-1);
  const findAll = () => {
    const f = onFindAll(what, mc, whole);
    setFound(f);
    setNote(f.length ? `${f.length} cell(s) found` : "We couldn't find what you were looking for.");
    return f;
  };
  return (
    <Modal
      title="Find and Replace"
      wide
      onClose={onClose}
      footer={
        <>
          {tab === 'replace' && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                const n = onReplaceAll(what, withText, mc, whole);
                setFound(null);
                setNote(n ? `All done. We made ${n} replacement${n === 1 ? '' : 's'}.` : "We couldn't find anything to replace.");
              }}
            >
              Replace All
            </button>
          )}
          <button type="button" className="ghost" onClick={findAll}>
            Find All
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => {
              const f = found && found.length ? found : findAll();
              if (!f.length) return;
              const n = (idx + 1) % f.length;
              setIdx(n);
              f[n].go();
            }}
          >
            Find Next
          </button>
        </>
      }
    >
      <div className="dlg-tabs" role="tablist">
        {(['find', 'replace'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t === 'find' ? 'Find' : 'Replace'}
          </button>
        ))}
      </div>
      <div className="dlg-grid">
        <label htmlFor="fr-what">Find what:</label>
        <input id="fr-what" value={what} onChange={(e) => { setWhat(e.target.value); setFound(null); setIdx(-1); }} />
        {tab === 'replace' && (
          <>
            <label htmlFor="fr-with">Replace with:</label>
            <input id="fr-with" value={withText} onChange={(e) => setWith(e.target.value)} />
          </>
        )}
      </div>
      <label className="dlg-check">
        <input type="checkbox" checked={mc} onChange={(e) => setMc(e.target.checked)} /> Match case
      </label>
      <label className="dlg-check">
        <input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} /> Match entire cell contents
      </label>
      {note && <p className="dlg-note"><Msg t={note} /></p>}
      {found && found.length > 0 && (
        <ul className="dlg-list">
          {found.slice(0, 50).map((f, i) => (
            <li key={f.addr}>
              <button type="button" className={i === idx ? 'on' : ''} onClick={() => { setIdx(i); f.go(); }}>
                <b>{f.addr}</b> {f.text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function GoToDialog({ onClose, onGo, onSpecial }: { onClose: () => void; onGo: (ref: string) => boolean; onSpecial: () => void }) {
  const [ref, setRef] = useState('');
  const [bad, setBad] = useState(false);
  return (
    <Modal
      title="Go To"
      onClose={onClose}
      onSubmit={() => setBad(!onGo(ref))}
      footer={
        <button type="button" className="ghost" onClick={onSpecial}>
          Special…
        </button>
      }
    >
      <label className="dlg-label" htmlFor="goto-ref">
        Reference:
      </label>
      <input id="goto-ref" value={ref} placeholder="e.g. G1 or D2:E5" onChange={(e) => setRef(e.target.value)} />
      {bad && <p className="dlg-note warn">That isn't a cell or range on this sheet.</p>}
    </Modal>
  );
}

export function GoToSpecialDialog({ onClose, onApply }: { onClose: () => void; onApply: (k: SpecialKind) => void }) {
  const [k, setK] = useState<SpecialKind>('blanks');
  const opts: [SpecialKind, string][] = [
    ['blanks', 'Blanks'],
    ['constants', 'Constants'],
    ['formulas', 'Formulas'],
  ];
  return (
    <Modal title="Go To Special" onClose={onClose} onSubmit={() => onApply(k)}>
      <p className="dlg-text">Select</p>
      {opts.map(([v, l]) => (
        <label key={v} className="dlg-check">
          <input type="radio" name="gts" checked={k === v} onChange={() => setK(v)} /> {l}
        </label>
      ))}
      <p className="dlg-note">Searches the selected cells, or the whole used range if only one cell is selected.</p>
    </Modal>
  );
}

export function DupsDialog({
  columns,
  headers: h0,
  onClose,
  onApply,
}: {
  columns: { col: number; name: string }[];
  headers: boolean;
  onClose: () => void;
  onApply: (cols: number[], headers: boolean) => void;
}) {
  const [on, setOn] = useState(() => new Set(columns.map((c) => c.col)));
  const [headers, setHeaders] = useState(h0);
  return (
    <Modal title="Remove Duplicates" onClose={onClose} onSubmit={() => on.size && onApply([...on], headers)}>
      <p className="dlg-text">To delete duplicate values, select one or more columns that contain duplicates.</p>
      <div className="dlg-row">
        <button type="button" className="ghost sm" onClick={() => setOn(new Set(columns.map((c) => c.col)))}>
          Select All
        </button>
        <button type="button" className="ghost sm" onClick={() => setOn(new Set())}>
          Unselect All
        </button>
        <label className="dlg-check push">
          <input type="checkbox" checked={headers} onChange={(e) => setHeaders(e.target.checked)} /> My data has headers
        </label>
      </div>
      <div className="dlg-box">
        {columns.map((c) => (
          <label key={c.col} className="dlg-check">
            <input
              type="checkbox"
              checked={on.has(c.col)}
              onChange={(e) => {
                const n = new Set(on);
                if (e.target.checked) n.add(c.col);
                else n.delete(c.col);
                setOn(n);
              }}
            />{' '}
            {c.name}
          </label>
        ))}
      </div>
      <p className="dlg-note warn">This deletes rows for good. In real work, copy the sheet first.</p>
    </Modal>
  );
}

export function ValidationDialog({
  initial,
  onClose,
  onApply,
}: {
  initial: string;
  onClose: () => void;
  /** A typed list, or a formula source such as =$G$2# (returned without "=") */
  onApply: (list: string[] | null, source?: string) => void;
}) {
  const [allow, setAllow] = useState(initial ? 'list' : 'any');
  const [src, setSrc] = useState(initial);
  return (
    <Modal
      title="Data Validation"
      onClose={onClose}
      onSubmit={() => {
        if (allow === 'list' && src.trim().startsWith('=')) return onApply([], src.trim().slice(1));
        onApply(
          allow === 'list'
            ? src
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean)
            : null,
        );
      }}
      footer={
        <button type="button" className="ghost" onClick={() => onApply(null)}>
          Clear All
        </button>
      }
    >
      <div className="dlg-grid">
        <label htmlFor="dv-allow">Allow:</label>
        <select id="dv-allow" value={allow} onChange={(e) => setAllow(e.target.value)}>
          <option value="any">Any value</option>
          <option value="list">List</option>
        </select>
        {allow === 'list' && (
          <>
            <label htmlFor="dv-src">Source:</label>
            <input id="dv-src" value={src} placeholder="e.g. A,B" onChange={(e) => setSrc(e.target.value)} />
          </>
        )}
      </div>
      {allow === 'list' && (
        <p className="dlg-note">
          Separate the choices with commas, or point at cells with a formula such as <code>=$A$2:$A$6</code> or <code>=$G$2#</code> (a spilled list). The cell
          gets a drop-down arrow.
        </p>
      )}
    </Modal>
  );
}

export function FormatCellsDialog({
  tab: tab0,
  fmt: fmt0,
  dec: dec0,
  align: align0,
  locked: locked0,
  sample,
  onClose,
  onApply,
}: {
  tab: 'number' | 'alignment' | 'protection';
  fmt: NumFmt;
  dec?: number;
  align?: string;
  locked: boolean;
  sample: number | null;
  onClose: () => void;
  onApply: (p: { fmt: NumFmt; dec?: number; align?: string; locked: boolean }) => void;
}) {
  const [tab, setTab] = useState(tab0);
  const [fmt, setFmt] = useState(fmt0);
  const [dec, setDec] = useState(dec0 ?? (fmt0 === 'number' || fmt0 === 'currency' ? 2 : fmt0 === 'percent' ? 0 : 0));
  const [align, setAlign] = useState(align0 ?? '');
  const [locked, setLocked] = useState(locked0);
  const usesDec = fmt === 'number' || fmt === 'currency' || fmt === 'percent';
  const preview = sample === null ? '' : formatValue(sample, fmt, usesDec ? dec : undefined);
  return (
    <Modal
      title="Format Cells"
      wide
      onClose={onClose}
      onSubmit={() => onApply({ fmt, dec: usesDec ? dec : undefined, align: align || undefined, locked })}
    >
      <div className="dlg-tabs" role="tablist">
        {(['number', 'alignment', 'protection'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === 'number' && (
        <div className="dlg-split">
          <div>
            <div className="dlg-label">Category:</div>
            <select size={6} aria-label="Category" value={fmt} onChange={(e) => {
              const f = e.target.value as NumFmt;
              setFmt(f);
              setDec(f === 'percent' ? 0 : defaultDec(f) || 2);
            }}>
              {(Object.keys(fmtLabel) as NumFmt[]).map((f) => (
                <option key={f} value={f}>
                  {f === 'date' ? 'Date' : f === 'percent' ? 'Percentage' : fmtLabel[f]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="dlg-label">Sample</div>
            <div className="dlg-sample">{preview || ' '}</div>
            {usesDec && (
              <label className="dlg-row">
                Decimal places:
                <input type="number" min={0} max={6} value={dec} style={{ width: 60 }} onChange={(e) => setDec(Math.max(0, Math.min(6, Number(e.target.value) || 0)))} />
              </label>
            )}
            <p className="dlg-note">
              {fmt === 'date' && 'Dates are stored as numbers: 46328 is 2 November 2026.'}
              {fmt === 'text' && 'Text keeps what you type exactly, such as leading zeros in IDs.'}
              {fmt === 'general' && 'General shows the value as it is stored.'}
              {usesDec && 'Formatting changes the look only. Calculations still use the full value.'}
            </p>
          </div>
        </div>
      )}
      {tab === 'alignment' && (
        <div className="dlg-grid">
          <label htmlFor="fc-h">Horizontal:</label>
          <select id="fc-h" value={align} onChange={(e) => setAlign(e.target.value)}>
            <option value="">General</option>
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
            <option value="centerAcross">Center Across Selection</option>
          </select>
          <span />
          <p className="dlg-note">Center Across Selection looks like Merge &amp; Center but keeps every cell separate, so sorting and selecting still work.</p>
        </div>
      )}
      {tab === 'protection' && (
        <>
          <label className="dlg-check">
            <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} /> Locked
          </label>
          <p className="dlg-note">Locking cells has no effect until you protect the worksheet (Review › Protect Sheet). Untick Locked for cells people should still type in.</p>
        </>
      )}
    </Modal>
  );
}

export function PivotDialog({ range, onClose, onApply }: { range: string; onClose: () => void; onApply: (range: string, where: 'new' | 'existing', loc: string) => void }) {
  const [r, setR] = useState(range);
  const [where, setWhere] = useState<'new' | 'existing'>('new');
  const [loc, setLoc] = useState('');
  return (
    <Modal title="PivotTable from table or range" onClose={onClose} onSubmit={() => onApply(r, where, loc)}>
      <label className="dlg-label" htmlFor="pv-r">
        Table/Range:
      </label>
      <input id="pv-r" value={r} onChange={(e) => setR(e.target.value)} />
      <div className="dlg-label">Choose where you want the PivotTable to be placed</div>
      <label className="dlg-check">
        <input type="radio" name="pvw" checked={where === 'new'} onChange={() => setWhere('new')} /> New Worksheet
      </label>
      <label className="dlg-check">
        <input type="radio" name="pvw" checked={where === 'existing'} onChange={() => setWhere('existing')} /> Existing Worksheet
      </label>
      {where === 'existing' && <input aria-label="Location" placeholder="e.g. H3" value={loc} onChange={(e) => setLoc(e.target.value)} />}
    </Modal>
  );
}

export function PrintTitlesDialog({ initial, onClose, onApply }: { initial: number; onClose: () => void; onApply: (rows: number) => void }) {
  const [t, setT] = useState(initial ? `$1:$${initial}` : '');
  const [bad, setBad] = useState(false);
  return (
    <Modal
      title="Page Setup – Sheet"
      onClose={onClose}
      onSubmit={() => {
        if (!t.trim()) return onApply(0);
        const m = /^\$?(\d+):\$?(\d+)$/.exec(t.trim());
        if (!m || Number(m[1]) !== 1) return setBad(true);
        onApply(Number(m[2]));
      }}
    >
      <div className="dlg-label">Print titles</div>
      <div className="dlg-grid">
        <label htmlFor="pt-rows">Rows to repeat at top:</label>
        <input id="pt-rows" value={t} placeholder="$1:$1" onChange={(e) => setT(e.target.value)} />
      </div>
      <p className="dlg-note">{bad ? 'Type the rows from the top, like $1:$1 for the header row.' : 'Type $1:$1 to repeat the header row on every printed page.'}</p>
    </Modal>
  );
}

export function ProtectDialog({ onClose, onApply }: { onClose: () => void; onApply: () => void }) {
  return (
    <Modal title="Protect Sheet" onClose={onClose} onSubmit={onApply}>
      <label className="dlg-check">
        <input type="checkbox" checked readOnly /> Protect worksheet and contents of locked cells
      </label>
      <label className="dlg-label" htmlFor="pr-pw">
        Password to unprotect sheet (optional):
      </label>
      <input id="pr-pw" disabled placeholder="Not used in this practice" />
      <p className="dlg-note">Allow all users of this worksheet to: select locked cells, select unlocked cells.</p>
      <p className="dlg-note">Sheet protection prevents accidents. It isn't strong security — control access with sharing permissions.</p>
    </Modal>
  );
}

export function ShareDialog({ title, onClose, onShare }: { title: string; onClose: () => void; onShare: (to: string, perm: 'view' | 'edit', how: 'people' | 'link') => void }) {
  const [to, setTo] = useState('');
  const [perm, setPerm] = useState<'view' | 'edit'>('edit');
  const [done, setDone] = useState<string | null>(null);
  return (
    <Modal
      title={`Share "${title}"`}
      onClose={onClose}
      okLabel="Send"
      onSubmit={() => {
        if (!to.trim()) return setDone('Type a name first, like "Partner".');
        onShare(to.trim(), perm, 'people');
        setDone(`Practice only: nothing was sent. In Excel, ${to.trim()} would get a link they ${perm === 'view' ? 'can view but not change' : 'can edit'}.`);
      }}
      footer={
        <button
          type="button"
          className="ghost"
          onClick={() => {
            onShare('link', perm, 'link');
            setDone(`Practice only: no link was made. In Excel, Copy link gives a ${perm === 'view' ? 'view-only' : 'can-edit'} link.`);
          }}
        >
          Copy link
        </button>
      }
    >
      <p className="dlg-note practice">Practice dialog. Nothing leaves this browser, so don't type a real email address — a name like "Partner" is fine.</p>
      <div className="dlg-grid">
        <label htmlFor="sh-to">Specific people:</label>
        <input id="sh-to" value={to} placeholder="Add a name" onChange={(e) => setTo(e.target.value)} />
        <label htmlFor="sh-perm">Permission:</label>
        <select id="sh-perm" value={perm} onChange={(e) => setPerm(e.target.value as 'view' | 'edit')}>
          <option value="edit">Can edit</option>
          <option value="view">Can view</option>
        </select>
      </div>
      {done && <p className="dlg-note pass"><Msg t={done} /></p>}
    </Modal>
  );
}

export function Top10Dialog({ onClose, onApply }: { onClose: () => void; onApply: (n: number) => void }) {
  const [n, setN] = useState('10');
  return (
    <Modal title="Top 10 AutoFilter" onClose={onClose} onSubmit={() => onApply(Math.max(1, Number(n) || 10))}>
      <div className="dlg-row">
        Show <b>Top</b>
        <input type="number" min={1} value={n} style={{ width: 70 }} onChange={(e) => setN(e.target.value)} aria-label="How many" />
        Items
      </div>
    </Modal>
  );
}

export function PasteSpecialDialog({ onClose, onApply }: { onClose: () => void; onApply: (m: 'all' | 'values' | 'formulas' | 'formats') => void }) {
  const [m, setM] = useState<'all' | 'values' | 'formulas' | 'formats'>('values');
  const opts: [typeof m, string][] = [
    ['all', 'All'],
    ['formulas', 'Formulas'],
    ['values', 'Values'],
    ['formats', 'Formats'],
  ];
  return (
    <Modal title="Paste Special" onClose={onClose} onSubmit={() => onApply(m)}>
      <p className="dlg-text">Paste</p>
      {opts.map(([v, l]) => (
        <label key={v} className="dlg-check">
          <input type="radio" name="ps" checked={m === v} onChange={() => setM(v)} /> {l}
        </label>
      ))}
    </Modal>
  );
}

/* -------------------------------------------------------------- filter menu */

export function FilterMenu({
  x,
  y,
  name,
  values,
  selected,
  numeric,
  onSort,
  onApply,
  onClear,
  onTop10,
  onClose,
}: {
  x: number;
  y: number;
  name: string;
  values: string[];
  selected: string[] | null;
  numeric: boolean;
  onSort: (desc: boolean) => void;
  onApply: (values: string[] | null) => void;
  onClear: () => void;
  onTop10: () => void;
  onClose: () => void;
}) {
  const [on, setOn] = useState(() => new Set(selected ?? values));
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose();
    document.addEventListener('mousedown', down);
    return () => document.removeEventListener('mousedown', down);
  }, [onClose]);
  const shown = values.filter((v) => v.toLowerCase().includes(q.toLowerCase()));
  const all = shown.every((v) => on.has(v));
  return (
    <div
      ref={ref}
      className="filter-menu"
      style={{ left: x, top: y }}
      role="dialog"
      aria-label={`Filter ${name}`}
      onMouseDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') onClose();
      }}
    >
      <button type="button" onClick={() => onSort(false)}>
        {numeric ? 'Sort Smallest to Largest' : 'Sort A to Z'}
      </button>
      <button type="button" onClick={() => onSort(true)}>
        {numeric ? 'Sort Largest to Smallest' : 'Sort Z to A'}
      </button>
      <hr />
      <button type="button" disabled={!selected} onClick={onClear}>
        Clear Filter From "{name}"
      </button>
      {numeric && (
        <button type="button" onClick={onTop10}>
          Number Filters › Top 10…
        </button>
      )}
      <input className="fm-search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search values" />
      <div className="fm-list">
        <label>
          <input
            type="checkbox"
            checked={all}
            onChange={() => {
              const n = new Set(on);
              shown.forEach((v) => (all ? n.delete(v) : n.add(v)));
              setOn(n);
            }}
          />{' '}
          (Select All)
        </label>
        {shown.map((v) => (
          <label key={v}>
            <input
              type="checkbox"
              checked={on.has(v)}
              onChange={(e) => {
                const n = new Set(on);
                if (e.target.checked) n.add(v);
                else n.delete(v);
                setOn(n);
              }}
            />{' '}
            {v}
          </label>
        ))}
      </div>
      <div className="fm-foot">
        <button type="button" className="btn sm" disabled={on.size === 0} onClick={() => onApply(on.size === values.length ? null : values.filter((v) => on.has(v)))}>
          OK
        </button>
        <button type="button" className="ghost sm" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- defined names */

export function NameManagerDialog({
  names,
  suggestRef,
  onClose,
  onSave,
  onDelete,
}: {
  names: [string, string][];
  /** Refers to: the selection, e.g. Data!$K$2 */
  suggestRef: string;
  onClose: () => void;
  onSave: (name: string, refersTo: string, old?: string) => string | null;
  onDelete: (name: string) => void;
}) {
  const [edit, setEdit] = useState<{ name: string; ref: string; old?: string } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  if (edit)
    return (
      <Modal
        title={edit.old ? 'Edit Name' : 'New Name'}
        onClose={() => setEdit(null)}
        onSubmit={() => {
          const p = onSave(edit.name.trim(), edit.ref.trim().replace(/^=/, ''), edit.old);
          if (p) setProblem(p);
          else {
            setProblem(null);
            setEdit(null);
          }
        }}
      >
        <div className="dlg-grid">
          <label htmlFor="nm-name">Name:</label>
          <input id="nm-name" autoFocus value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
          <label htmlFor="nm-ref">Refers to:</label>
          <input id="nm-ref" className="mono" value={edit.ref} onChange={(e) => setEdit({ ...edit, ref: e.target.value })} />
        </div>
        {problem && <p className="dlg-warn">{problem}</p>}
        <p className="dlg-note">
          A cell such as <code>=Data!$K$2</code>, a constant such as <code>=480</code>, or your own function such as{' '}
          <code>=LAMBDA(qty, target, qty/target)</code>.
        </p>
      </Modal>
    );
  return (
    <Modal title="Name Manager" onClose={onClose} onSubmit={onClose} okLabel="Close" noCancel wide>
      <div className="nm-bar">
        <button type="button" className="btn sm" onClick={() => setEdit({ name: '', ref: `=${suggestRef}` })}>
          New…
        </button>
      </div>
      {names.length ? (
        <table className="nm-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Refers To</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {names.map(([n, ref]) => (
              <tr key={n}>
                <td>{n}</td>
                <td className="mono">={ref}</td>
                <td className="nm-acts">
                  <button type="button" className="ghost sm" onClick={() => setEdit({ name: n, ref: `=${ref}`, old: n })}>
                    Edit…
                  </button>
                  <button type="button" className="ghost sm" onClick={() => onDelete(n)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="dlg-text">No names yet. Select a cell, type a name in the Name Box (left of the formula bar) and press Enter, or click New….</p>
      )}
    </Modal>
  );
}

export function CreateNamesDialog({ onClose, onApply }: { onClose: () => void; onApply: (from: 'left' | 'top') => void }) {
  const [from, setFrom] = useState<'left' | 'top'>('left');
  return (
    <Modal title="Create Names from Selection" onClose={onClose} onSubmit={() => onApply(from)}>
      <p className="dlg-text">Create names from values in the:</p>
      <label className="dlg-check">
        <input type="radio" name="cn" checked={from === 'top'} onChange={() => setFrom('top')} /> Top row
      </label>
      <label className="dlg-check">
        <input type="radio" name="cn" checked={from === 'left'} onChange={() => setFrom('left')} /> Left column
      </label>
    </Modal>
  );
}

/* ------------------------------------------------- formula conditional rule */

export function CfFormulaDialog({ range, onClose, onApply }: { range: string; onClose: () => void; onApply: (f: string, style: CfStyle) => void }) {
  const [f, setF] = useState('=');
  const [style, setStyle] = useState<CfStyle>('red');
  return (
    <Modal title="New Formatting Rule" onClose={onClose} onSubmit={() => f.trim().length > 1 && onApply(f.trim().replace(/^=/, ''), style)}>
      <p className="dlg-text">
        <b>Use a formula to determine which cells to format</b> ({range})
      </p>
      <label className="dlg-text" htmlFor="cff">
        Format values where this formula is true:
      </label>
      <input id="cff" className="mono wide" autoFocus value={f} onChange={(e) => setF(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
      <div className="dlg-row">
        <span>Format:</span>
        <select aria-label="Format" value={style} onChange={(e) => setStyle(e.target.value as CfStyle)}>
          {(Object.keys(CF_STYLES) as CfStyle[]).map((k) => (
            <option key={k} value={k}>
              {CF_STYLES[k].label}
            </option>
          ))}
        </select>
      </div>
      <p className="dlg-note">
        Write it for the first row of the selection. A <code>$</code> before the column (e.g. <code>=$D5&lt;0.95</code>) makes every cell in a row look at the
        same column.
      </p>
    </Modal>
  );
}

/* ------------------------------------------------------------ Office Scripts */

export function ScriptDialog({ name, code, onClose, onRun, onDelete }: { name: string; code: string; onClose: () => void; onRun: () => void; onDelete: () => void }) {
  return (
    <Modal
      title={`Code Editor: ${name}`}
      onClose={onClose}
      onSubmit={onRun}
      okLabel="▶ Run"
      wide
      footer={
        <button type="button" className="ghost" onClick={onDelete}>
          Delete script
        </button>
      }
    >
      <pre className="script-code">{code}</pre>
      <p className="dlg-note">The recorder wrote this TypeScript for you. You don't need to write code, but you can read it: each line is one step you did.</p>
    </Modal>
  );
}
