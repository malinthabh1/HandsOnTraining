/**
 * A practice Power BI Desktop: ribbon, the four views (Report, Table, Model, DAX query), the
 * Filters / Visualizations / Data panes, the formula bar for measures, columns and tables, the
 * Power Query Editor and a small Power BI service. Data and checks live in src/course/pbiData.ts.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { createPortal } from 'react-dom';
import {
  AddRegular,
  ArrowRedoRegular,
  ArrowSortRegular,
  ArrowSyncRegular,
  ArrowUndoRegular,
  ArrowUploadRegular,
  CalculatorRegular,
  CalendarLtrRegular,
  CheckmarkRegular,
  ChevronDownRegular,
  ChevronRightRegular,
  CodeRegular,
  DatabaseRegular,
  DataBarVerticalRegular,
  DeleteRegular,
  DismissRegular,
  DocumentTableRegular,
  EyeRegular,
  FilterRegular,
  MathFormulaRegular,
  MoreHorizontalRegular,
  OrganizationRegular,
  QuestionCircleRegular,
  SaveRegular,
  ShieldPersonRegular,
  TableAddRegular,
  TableEditRegular,
  TableRegular,
  TextboxRegular,
} from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';
import { Btn, Col, Group, MenuBtn, keepFocus } from '../grid/Ribbon';
import { buildModel, colIx, evalTable, findTable, measureValue, roleFilters, splitDef, vkey, type TableVal } from './dax';
import type { PbiEvent } from './ctx';
import {
  allApplied,
  fieldKey,
  newId,
  sameField,
  showVal,
  THEME_COLORS,
  THEMES,
  TYPE_NAMES,
  VISUAL_NAMES,
  type FieldRef,
  type Measure,
  type NumFormat,
  type Page,
  type Pbix,
  type Rel,
  type Visual,
  type VisualType,
} from './model';
import { cardinality, PublishDialog, PublishedDialog, RelDialog, RolesDialog, SaveDialog, ViewAsDialog } from './PbiDialogs';
import PbiQuery from './PbiQuery';
import ReportCanvas, { PAGE_H, PAGE_W } from './PbiReport';
import PbiService from './PbiService';
import { valLabel } from './Visual';
import '../word/word.css';
import './pbi.css';

interface Props {
  pbix: Pbix;
  onChange: (p: Pbix, undoable: boolean) => void;
  onEvent: (e: PbiEvent) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  ribbonHost: HTMLElement | null;
  title: string;
}

type View = 'Report' | 'Table' | 'Model' | 'DAX query';
type DataSel = { k: 'table'; table: string } | { k: 'col'; table: string; col: string } | { k: 'measure'; id: string } | null;
type Fx = { kind: 'measure' | 'column' | 'table'; table?: string; id?: string; text: string; error?: string } | null;
type Dialog = null | 'save' | 'publish' | { k: 'published'; ws: string } | { k: 'rel'; id: string } | 'roles' | 'viewAs' | 'markDate';

const TABS = ['File', 'Home', 'Insert', 'Modeling', 'View', 'Help'] as const;
const lc = (s: string) => s.toLowerCase();
const FORMATS: [NumFormat, string][] = [
  ['auto', 'General'],
  ['whole', 'Whole number'],
  ['decimal', 'Decimal number'],
  ['percent', 'Percentage'],
];
const GALLERY: VisualType[] = ['card', 'bar', 'column', 'line', 'donut', 'table', 'slicer', 'text'];

/** Small pictures of the visual types, for the Visualizations pane. */
function VIcon({ t }: { t: VisualType }) {
  const s = { width: 22, height: 22, viewBox: '0 0 22 22', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 } as const;
  switch (t) {
    case 'card':
      return (
        <svg {...s}>
          <rect x="2" y="5" width="18" height="12" rx="1.5" />
          <path d="M6 10h6M6 13h4" />
        </svg>
      );
    case 'bar':
      return (
        <svg {...s}>
          <path d="M3 3v16M3 6h12M3 11h16M3 16h8" />
        </svg>
      );
    case 'column':
      return (
        <svg {...s}>
          <path d="M3 19h16M6 19V9M11 19V4M16 19v-7" />
        </svg>
      );
    case 'line':
      return (
        <svg {...s}>
          <path d="M3 19h16M3 15l5-5 4 3 7-8" />
        </svg>
      );
    case 'donut':
      return (
        <svg {...s}>
          <circle cx="11" cy="11" r="7.5" />
          <circle cx="11" cy="11" r="3.5" />
          <path d="M11 3.5V7.5M18.5 11h-4" />
        </svg>
      );
    case 'table':
      return (
        <svg {...s}>
          <rect x="3" y="4" width="16" height="14" />
          <path d="M3 9h16M3 13.5h16M9 4v14" />
        </svg>
      );
    case 'slicer':
      return (
        <svg {...s}>
          <path d="M3 5h16l-6 7v5l-4 2v-7z" />
        </svg>
      );
    default:
      return (
        <svg {...s}>
          <path d="M5 5h12M11 5v13" />
        </svg>
      );
  }
}

/** Where each visual type's fields go, as the Build pane names them. */
function wells(t: VisualType): { key: 'cat' | 'vals' | 'tips'; label: string; one?: boolean }[] {
  switch (t) {
    case 'card':
      return [{ key: 'vals', label: 'Fields', one: true }];
    case 'bar':
      return [
        { key: 'cat', label: 'Y-axis', one: true },
        { key: 'vals', label: 'X-axis' },
        { key: 'tips', label: 'Tooltips' },
      ];
    case 'column':
    case 'line':
      return [
        { key: 'cat', label: 'X-axis', one: true },
        { key: 'vals', label: 'Y-axis' },
        { key: 'tips', label: 'Tooltips' },
      ];
    case 'donut':
      return [
        { key: 'cat', label: 'Legend', one: true },
        { key: 'vals', label: 'Values', one: true },
      ];
    case 'table':
      return [
        { key: 'cat', label: 'Columns (group by)', one: true },
        { key: 'vals', label: 'Columns (values)' },
      ];
    case 'slicer':
      return [{ key: 'cat', label: 'Field', one: true }];
    default:
      return [];
  }
}

/** Model view: where each table's card sits. */
const SPOTS: Record<string, [number, number]> = { output: [380, 170], line: [40, 30], style: [40, 330], date: [720, 30], downtime: [720, 330] };
const CARD_W = 210;

export default function PbiEditor({ pbix, onChange, onEvent, onUndo, onRedo, canUndo, canRedo, ribbonHost, title }: Props) {
  const m = useMemo(() => buildModel(pbix), [pbix]);
  const lang = useLang();
  const pRef = useRef(pbix);
  pRef.current = pbix;
  const [view, setView] = useState<View>('Report');
  const [mode, setMode] = useState<'desktop' | 'pq' | 'service'>('desktop');
  const [tab, setTab] = useState<string>('Home');
  const [pageId, setPageId] = useState(pbix.pages[0]?.id ?? '');
  const page = pbix.pages.find((p) => p.id === pageId) ?? pbix.pages[0];
  const [sel, setSel] = useState<string[]>([]);
  const [dsel, setDsel] = useState<DataSel>(null);
  const [fx, setFx] = useState<Fx>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [viewAs, setViewAs] = useState<string | null>(null);
  const [vizTab, setVizTab] = useState<'build' | 'format'>('build');
  const [open, setOpen] = useState<Record<string, boolean>>({ Output: true });
  const [fieldMenu, setFieldMenu] = useState<string | null>(null);
  const [fileMenu, setFileMenu] = useState(false);
  const [tableView, setTableView] = useState<string | null>(null);
  const [relSel, setRelSel] = useState<string | null>(null);
  const [renamingPage, setRenamingPage] = useState<string | null>(null);
  const [daxQ, setDaxQ] = useState('EVALUATE\n  SUMMARIZECOLUMNS(\n    Line[Line],\n    "Output", SUM(Output[Pieces])\n  )');
  const [daxRes, setDaxRes] = useState<TableVal | string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const toastT = useRef<number | undefined>(undefined);

  const cmd = (name: string, detail?: string) => onEvent({ type: 'cmd', name, detail });
  const say = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToast(null), 6000);
  };
  const commit = (p: Pbix, undoable = true) => onChange(p, undoable);
  const later = (f: string) => say(`${f} is here in Power BI Desktop. This practice doesn’t need it.`);

  useEffect(() => {
    if (!pbix.pages.some((p) => p.id === pageId)) setPageId(pbix.pages[0]?.id ?? '');
  }, [pbix.pages, pageId]);

  const measureById = (id: string) => pbix.measures.find((x) => x.id === id);
  const selMeasure = dsel?.k === 'measure' ? measureById(dsel.id) : undefined;
  const selVisuals = page ? page.visuals.filter((v) => sel.includes(v.id)) : [];
  const oneVis = selVisuals.length === 1 ? selVisuals[0] : null;
  const role = pbix.roles.find((r) => r.name === viewAs);
  const base = useMemo(() => {
    try {
      return role ? roleFilters(m, role.filters) : [];
    } catch {
      return [];
    }
  }, [m, role]);

  /* -------------------------------------------------------------- pages */

  const setPage = (fn: (p: Page) => Page, undoable = true) => commit({ ...pRef.current, pages: pRef.current.pages.map((p) => (p.id === page.id ? fn(p) : p)) }, undoable);
  const setVisual = (id: string, patch: Partial<Visual>, undoable = true) => setPage((p) => ({ ...p, visuals: p.visuals.map((v) => (v.id === id ? { ...v, ...patch } : v)) }), undoable);
  const removeVisuals = (ids: string[]) => {
    setPage((p) => ({ ...p, visuals: p.visuals.filter((v) => !ids.includes(v.id)) }));
    setSel([]);
    cmd('removeVisual', String(ids.length));
  };

  const freeSpot = (w: number, h: number): [number, number] => {
    for (let y = 16; y + h <= PAGE_H; y += 40)
      for (let x = 16; x + w <= PAGE_W; x += 40) if (!page.visuals.some((v) => x < v.x + v.w && x + w > v.x && y < v.y + v.h && y + h > v.y)) return [x, y];
    return [40, 40];
  };
  const SIZES: Record<VisualType, [number, number]> = { card: [220, 110], slicer: [240, 200], text: [600, 56], bar: [480, 300], column: [480, 300], line: [480, 300], donut: [400, 280], table: [480, 300] };

  const addVisual = (type: VisualType, patch: Partial<Visual> = {}, at?: [number, number]) => {
    const [w, h] = SIZES[type];
    const [x, y] = at ? [Math.min(PAGE_W - w, Math.max(0, at[0] - w / 2)), Math.min(PAGE_H - h, Math.max(0, at[1] - 20))] : freeSpot(w, h);
    const v: Visual = { id: newId('v'), type, x, y, w, h, cat: [], vals: [], tips: [], titleOn: true, labels: false, ...(type === 'text' ? { text: 'Type a title' } : {}), ...patch };
    setPage((p) => ({ ...p, visuals: [...p.visuals, v] }));
    setSel([v.id]);
    cmd('addVisual', type);
    return v;
  };

  const numeric = (f: FieldRef) => {
    if (f.kind === 'measure') return true;
    // Keys and calendar columns (Week, Month No…) are things to group by, not to add up.
    if (/id$/i.test(f.name) || (pbix.dateTable && lc(pbix.dateTable.table) === lc(f.table))) return false;
    const t = findTable(m, f.table);
    const c = t?.cols[colIx(t, f.name)];
    return c?.type === 'whole' || c?.type === 'decimal';
  };

  /** Put a field into a visual where Power BI would. */
  const placeField = (v: Visual, f: FieldRef): Partial<Visual> | string => {
    const isNum = numeric(f);
    switch (v.type) {
      case 'text':
        return 'Text boxes don’t take fields. Pick another visual.';
      case 'card':
        return { vals: [f] };
      case 'slicer':
        if (f.kind === 'measure') return 'A slicer filters by a column, such as Line[Line], not a measure.';
        return { cat: [f], picked: [] };
      default:
        if (isNum) return v.vals.some((x) => sameField(x, f)) ? {} : { vals: v.type === 'donut' ? [f] : [...v.vals, f] };
        return { cat: [f], picked: undefined };
    }
  };

  const tickField = (f: FieldRef, on: boolean) => {
    if (view !== 'Report') return;
    if (!on) {
      if (!oneVis) return;
      setVisual(oneVis.id, { cat: oneVis.cat.filter((x) => !sameField(x, f)), vals: oneVis.vals.filter((x) => !sameField(x, f)), tips: oneVis.tips.filter((x) => !sameField(x, f)) });
      return cmd('removeField', fieldKey(f));
    }
    if (!oneVis) {
      const t: VisualType = numeric(f) ? 'column' : 'table';
      addVisual(t, t === 'column' ? { vals: [f] } : { cat: [f] });
      return cmd('addField', `${t}|${fieldKey(f)}`);
    }
    const r = placeField(oneVis, f);
    if (typeof r === 'string') return say(r);
    setVisual(oneVis.id, r);
    cmd('addField', `${oneVis.type}|${fieldKey(f)}`);
  };

  const dropField = (vid: string | null, f: FieldRef, x: number, y: number) => {
    const v = vid ? page.visuals.find((z) => z.id === vid) : null;
    if (!v) {
      const t: VisualType = numeric(f) ? 'column' : 'table';
      addVisual(t, t === 'column' ? { vals: [f] } : { cat: [f] }, [x, y]);
      return cmd('addField', `${t}|${fieldKey(f)}`);
    }
    setSel([v.id]);
    const r = placeField(v, f);
    if (typeof r === 'string') return say(r);
    setVisual(v.id, r);
    cmd('addField', `${v.type}|${fieldKey(f)}`);
  };

  const dropWell = (v: Visual, key: 'cat' | 'vals' | 'tips', f: FieldRef, one?: boolean) => {
    if (key === 'cat' && f.kind === 'measure') return say(`${f.name} is a measure. Put it in ${wells(v.type).find((w) => w.key === 'vals')?.label ?? 'Values'}.`);
    const cur = v[key].filter((x) => !sameField(x, f));
    setVisual(v.id, { [key]: one ? [f] : [...cur, f], ...(key === 'cat' ? { picked: v.type === 'slicer' ? [] : undefined } : {}) });
    cmd('addField', `${v.type}|${fieldKey(f)}|${key}`);
  };

  /* ---------------------------------------------------------- definitions */

  const startFx = (kind: 'measure' | 'column' | 'table') => {
    if (!allApplied(pbix) && kind !== 'table' && !m.tables.length) return say('Load the data first: Home › Transform data, then Close & Apply.');
    const table = dsel && dsel.k !== 'measure' ? dsel.table : selMeasure?.table ?? (findTable(m, 'Output') ? 'Output' : m.tables[0]?.name);
    if (kind === 'column' && (!dsel || dsel.k === 'measure')) return say('Select the table for the new column in the Data pane first, then New column.');
    setFx({ kind, table, text: kind === 'measure' ? 'Measure = ' : kind === 'column' ? 'Column = ' : 'Table = ' });
    cmd(kind === 'measure' ? 'newMeasureStart' : kind === 'column' ? 'newColumnStart' : 'newTableStart');
  };

  const editFx = (ms: Measure) => setFx({ kind: 'measure', table: ms.table, id: ms.id, text: `${ms.name} = ${ms.expr}` });

  const renameRefs = (p: Pbix, from: string, to: string): Pbix => {
    if (lc(from) === lc(to)) return p;
    const fix = (fs: FieldRef[]) => fs.map((f) => (f.kind === 'measure' && lc(f.name) === lc(from) ? { ...f, name: to } : f));
    return { ...p, pages: p.pages.map((pg) => ({ ...pg, visuals: pg.visuals.map((v) => ({ ...v, cat: fix(v.cat), vals: fix(v.vals), tips: fix(v.tips) })) })) };
  };

  const commitFx = () => {
    if (!fx) return;
    const d = splitDef(fx.text);
    if (!d) return setFx({ ...fx, error: 'Type a name, an equals sign and a formula, for example: Total Output = SUM(Output[Pieces])' });
    const p0 = pRef.current;
    if (fx.kind === 'measure') {
      const clash = p0.measures.find((x) => lc(x.name) === lc(d.name) && x.id !== fx.id);
      if (clash) return setFx({ ...fx, error: `The name '${d.name}' is already used by another measure.` });
      const tb = findTable(m, fx.table ?? '');
      if (tb && colIx(tb, d.name) >= 0) return setFx({ ...fx, error: `The name '${d.name}' is already used by a column in ${tb.name}.` });
      const old = fx.id ? measureById(fx.id) : undefined;
      const ms: Measure = old ? { ...old, name: d.name, expr: d.expr } : { id: newId('m'), table: fx.table ?? 'Output', name: d.name, expr: d.expr, format: 'auto', decimals: 2 };
      let next: Pbix = { ...p0, measures: old ? p0.measures.map((x) => (x.id === old.id ? ms : x)) : [...p0.measures, ms] };
      const err = measureValue(buildModel(next), ms.name).error;
      if (err) return setFx({ ...fx, error: err });
      if (old) next = renameRefs(next, old.name, ms.name);
      commit(next);
      setDsel({ k: 'measure', id: ms.id });
      setFx(null);
      cmd(old ? 'editMeasure' : 'newMeasure', `${ms.name}|${ms.expr}`);
      if (!old) setTab('Measure tools');
      return;
    }
    if (fx.kind === 'column') {
      const tb = findTable(m, fx.table!);
      if (!tb) return setFx({ ...fx, error: 'Select a table first.' });
      if (colIx(tb, d.name) >= 0) return setFx({ ...fx, error: `The column '${d.name}' already exists in ${tb.name}.` });
      const next: Pbix = { ...p0, calcCols: [...p0.calcCols, { id: newId('c'), table: tb.name, name: d.name, expr: d.expr }] };
      const e = buildModel(next).errors.find((x) => x.startsWith(`${tb.name}[${d.name}]`));
      if (e) return setFx({ ...fx, error: e.replace(/^[^:]*: /, '') });
      commit(next);
      setDsel({ k: 'col', table: tb.name, col: d.name });
      setFx(null);
      cmd('newColumn', `${tb.name}|${d.name}|${d.expr}`);
      return;
    }
    if (findTable(m, d.name)) return setFx({ ...fx, error: `A table named '${d.name}' already exists.` });
    const next: Pbix = { ...p0, calcTables: [...p0.calcTables, { id: newId('t'), name: d.name, expr: d.expr }] };
    const e = buildModel(next).errors.find((x) => x.startsWith(`${d.name}:`));
    if (e) return setFx({ ...fx, error: e.replace(/^[^:]*: /, '') });
    commit(next);
    setDsel({ k: 'table', table: d.name });
    setOpen((o) => ({ ...o, [d.name]: true }));
    setFx(null);
    cmd('newTable', `${d.name}|${d.expr}`);
  };

  const setMeasure = (patch: Partial<Measure>, what: string) => {
    if (!selMeasure) return;
    commit({ ...pbix, measures: pbix.measures.map((x) => (x.id === selMeasure.id ? { ...x, ...patch } : x)) });
    cmd('measureFormat', `${selMeasure.name}|${what}`);
  };

  const deleteField = (k: DataSel) => {
    if (!k) return;
    if (k.k === 'measure') {
      const ms = measureById(k.id);
      if (!ms) return;
      const strip = (fs: FieldRef[]) => fs.filter((f) => !(f.kind === 'measure' && lc(f.name) === lc(ms.name)));
      commit({ ...pbix, measures: pbix.measures.filter((x) => x.id !== k.id), pages: pbix.pages.map((pg) => ({ ...pg, visuals: pg.visuals.map((v) => ({ ...v, cat: strip(v.cat), vals: strip(v.vals), tips: strip(v.tips) })) })) });
      cmd('deleteMeasure', ms.name);
    } else if (k.k === 'col') {
      const cc = pbix.calcCols.find((x) => lc(x.table) === lc(k.table) && lc(x.name) === lc(k.col));
      if (!cc) return say('Columns from Power Query are removed in Power Query: Home › Transform data.');
      commit({ ...pbix, calcCols: pbix.calcCols.filter((x) => x !== cc) });
      cmd('deleteColumn', `${k.table}|${k.col}`);
    } else {
      const ct = pbix.calcTables.find((x) => lc(x.name) === lc(k.table));
      if (!ct) return say('Tables from Power Query are removed in Power Query: Home › Transform data.');
      commit({
        ...pbix,
        calcTables: pbix.calcTables.filter((x) => x !== ct),
        calcCols: pbix.calcCols.filter((x) => lc(x.table) !== lc(ct.name)),
        rels: pbix.rels.filter((r) => lc(r.one.table) !== lc(ct.name) && lc(r.many.table) !== lc(ct.name)),
        dateTable: pbix.dateTable && lc(pbix.dateTable.table) === lc(ct.name) ? null : pbix.dateTable,
      });
      cmd('deleteTable', ct.name);
    }
    setDsel(null);
  };

  /* ------------------------------------------------------------- model view */

  const relate = (a: { table: string; col: string }, b: { table: string; col: string }) => {
    if (lc(a.table) === lc(b.table)) return say('Drag the key onto a column in another table.');
    const ta = findTable(m, a.table)!;
    const tb = findTable(m, b.table)!;
    const ca = ta.cols[colIx(ta, a.col)];
    const cb = tb.cols[colIx(tb, b.col)];
    if (ca.type !== cb.type) return say(`${a.table}[${a.col}] is ${TYPE_NAMES[ca.type]} and ${b.table}[${b.col}] is ${TYPE_NAMES[cb.type]}: a relationship needs the same data type on both sides. Fix the type in Power Query.`);
    if (pbix.rels.some((r) => (lc(r.one.table) === lc(a.table) && lc(r.many.table) === lc(b.table)) || (lc(r.one.table) === lc(b.table) && lc(r.many.table) === lc(a.table))))
      return say(`${a.table} and ${b.table} are already related. Double-click the line to edit it.`);
    const card = cardinality(m, a, b);
    if (card.startsWith('Many to many')) return say(`Neither ${a.table}[${a.col}] nor ${b.table}[${b.col}] has unique values, so this would be many-to-many. Relate a key with one row per value, like Line[LineID].`);
    const [one, many] = card.startsWith('Many to one') ? [b, a] : [a, b];
    const r: Rel = { id: newId('r'), one, many, cross: 'single', active: true };
    commit({ ...pbix, rels: [...pbix.rels, r] });
    setRelSel(r.id);
    cmd('relate', `${one.table}[${one.col}]>${many.table}[${many.col}]`);
  };

  const markDate = (col: string) => {
    const t = dsel && dsel.k !== 'measure' ? findTable(m, dsel.table) : null;
    if (!t) return;
    const ci = colIx(t, col);
    const vals = t.rows.map((r) => r[ci]);
    if (t.cols[ci].type !== 'date' || vals.some((v) => typeof v !== 'number')) return say(`${col} isn’t a Date column with no blanks.`);
    const sorted = [...(vals as number[])].sort((a, b) => a - b);
    if (new Set(sorted).size !== sorted.length) return say(`${col} has duplicate dates. A date table needs one row per day.`);
    if (sorted.some((v, i) => i && v - sorted[i - 1] !== 1)) return say(`${col} has gaps. A date table needs every day, with no gaps.`);
    commit({ ...pbix, dateTable: { table: t.name, col: t.cols[ci].name } });
    cmd('markDate', `${t.name}|${t.cols[ci].name}`);
    say(`${t.name} is marked as a date table. Validated successfully.`);
  };

  /* -------------------------------------------------------------- keyboard */

  const onKey = (e: React.KeyboardEvent) => {
    const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable=true]');
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 's') {
      e.preventDefault();
      return run('save');
    }
    if (typing || mode !== 'desktop') return;
    if (mod && e.key.toLowerCase() === 'z') return (e.preventDefault(), onUndo());
    if (mod && e.key.toLowerCase() === 'y') return (e.preventDefault(), onRedo());
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (view === 'Report' && sel.length) return (e.preventDefault(), removeVisuals(sel));
      if (view === 'Model' && relSel) {
        e.preventDefault();
        commit({ ...pbix, rels: pbix.rels.filter((r) => r.id !== relSel) });
        cmd('deleteRel');
        return setRelSel(null);
      }
    }
    if (e.key === 'Escape') setSel([]);
  };

  /* ---------------------------------------------------------------- ribbon */

  const run = (name: string, arg?: string) => {
    setFileMenu(false);
    switch (name) {
      case 'save':
        if (pbix.saved === 'none') return setDialog('save');
        cmd('save');
        return say(pbix.saved === 'cloud' ? 'Saved to SharePoint.' : 'Saved on this PC. Save it to SharePoint (File › Save as) so the team and the refresh can reach it.');
      case 'saveAs':
        return setDialog('save');
      case 'transform':
        setMode('pq');
        return cmd('pq');
      case 'refresh':
        cmd('refresh');
        return say(allApplied(pbix) ? 'Refreshed: the data is up to date.' : 'There are changes in Power Query that haven’t been applied: Transform data › Close & Apply.');
      case 'publish':
        if (pbix.saved === 'none') return (say('Save the file first: you need to save your changes before you publish.'), setDialog('save'));
        if (!allApplied(pbix)) return say('Apply the pending Power Query changes first: Transform data › Close & Apply.');
        return setDialog('publish');
      case 'service':
        setMode('service');
        return cmd('svcOpen', 'home');
      case 'view':
        setView(arg as View);
        setSel([]);
        setFx(null);
        return cmd('view', arg);
      case 'newPage': {
        const n = pbix.pages.length + 1;
        let name = `Page ${n}`;
        for (let i = n; pbix.pages.some((p) => p.name === name); i++) name = `Page ${i + 1}`;
        const pg: Page = { id: newId('pg'), name, visuals: [] };
        commit({ ...pbix, pages: [...pbix.pages, pg] });
        setPageId(pg.id);
        setView('Report');
        return cmd('addPage', name);
      }
      case 'visual':
        if (view !== 'Report') setView('Report');
        if (oneVis && arg !== 'text') {
          const t = arg as VisualType;
          setVisual(oneVis.id, t === 'card' ? { type: t, vals: oneVis.vals.slice(0, 1) } : t === 'slicer' ? { type: t, picked: [] } : { type: t });
          return cmd('changeVisual', t);
        }
        return void addVisual(arg as VisualType);
      case 'theme':
        commit({ ...pbix, theme: arg as Pbix['theme'] });
        return cmd('theme', arg);
      case 'measure':
        return startFx('measure');
      case 'column':
        return startFx('column');
      case 'table':
        return startFx('table');
      case 'roles':
        if (!m.tables.length) return say('Load the data first.');
        return setDialog('roles');
      case 'viewAs':
        return setDialog('viewAs');
      case 'markDate':
        if (!dsel || dsel.k === 'measure') return say('Select the table in the Data pane first, then Mark as date table.');
        return setDialog('markDate');
      case 'sortBy': {
        if (dsel?.k !== 'col') return;
        const key = `${dsel.table}[${dsel.col}]`;
        const t = findTable(m, dsel.table)!;
        if (arg && lc(arg) !== lc(dsel.col)) {
          const a = colIx(t, dsel.col);
          const b = colIx(t, arg);
          const map = new Map<string, string>();
          for (const r of t.rows) {
            const k = vkey(r[a]);
            const v = vkey(r[b]);
            if (map.has(k) && map.get(k) !== v)
              return say(`We can’t sort the ‘${dsel.col}’ column by ‘${arg}’: there can’t be more than one value in ‘${arg}’ for the same value in ‘${dsel.col}’. Pick a column with one value per ${dsel.col}, or create one.`);
            map.set(k, v);
          }
        }
        const sortBy = { ...pbix.sortBy };
        if (!arg || lc(arg) === lc(dsel.col)) delete sortBy[key];
        else sortBy[key] = arg;
        commit({ ...pbix, sortBy });
        return cmd('sortBy', `${key}|${arg ?? ''}`);
      }
      case 'colFormat':
        if (dsel?.k !== 'col') return;
        commit({ ...pbix, colFormat: { ...pbix.colFormat, [`${dsel.table}[${dsel.col}]`]: arg as NumFormat } });
        return cmd('colFormat', `${dsel.table}[${dsel.col}]|${arg}`);
      case 'manageRels':
        setView('Model');
        return cmd('view', 'Model');
      case 'later':
        return later(arg ?? '');
    }
  };

  const ctxTabs: string[] = [];
  if (dsel?.k === 'table' && view !== 'Report') ctxTabs.push('Table tools');
  if (dsel?.k === 'col') ctxTabs.push('Column tools');
  if (dsel?.k === 'measure' && selMeasure) ctxTabs.push('Measure tools');
  const shown = TABS.includes(tab as (typeof TABS)[number]) || ctxTabs.includes(tab) ? tab : 'Home';
  const B = (label: string, icon: React.ReactNode, tip: string, name: string, arg?: string, on?: boolean, disabled?: boolean) => (
    <Btn big showLabel label={label} icon={icon} tip={tip} on={on} disabled={disabled} onClick={() => run(name, arg)} />
  );
  const S = (label: string, icon: React.ReactNode, tip: string, name: string, arg?: string) => <Btn showLabel label={label} icon={icon} tip={tip} onClick={() => run(name, arg)} />;
  const L = (label: string, icon: React.ReactNode) => <Btn big showLabel label={label} icon={icon} tip={label} onClick={() => later(label)} />;
  const visualMenu = <MenuBtn big icon={<DataBarVerticalRegular />} label="New visual" tip={'New visual\nAdd a visual to the page.'} items={GALLERY.map((t) => ({ label: VISUAL_NAMES[t], onClick: () => run('visual', t) }))} />;
  const calcGroup = (
    <Group name="Calculations">
      {B('New measure', <CalculatorRegular />, 'New measure\nA calculation that responds to filters: totals, ratios, %.', 'measure')}
      <Col>
        {S('New column', <TableEditRegular />, 'New column\nA calculated column, worked out row by row.', 'column')}
        {S('New table', <TableAddRegular />, 'New table\nA table made with a DAX formula, such as a date table.', 'table')}
      </Col>
    </Group>
  );

  let body: React.ReactNode = null;
  const selTable = dsel && dsel.k !== 'measure' ? findTable(m, dsel.table) : null;
  switch (shown) {
    case 'Home':
      body = (
        <>
          <Group name="Data">
            <MenuBtn
              big
              icon={<DatabaseRegular />}
              label="Get data"
              tip={'Get data\nConnect to Excel, SharePoint, SQL Server, CSV and hundreds more.'}
              items={['Excel workbook', 'SharePoint folder', 'SharePoint Online list', 'SQL Server', 'Text/CSV', 'More…'].map((s) => ({ label: s, onClick: () => say(`In this practice the data is already connected. In Power BI, ${s} asks for the file, site or server, then opens the Navigator so you pick the tables.`) }))}
            />
            {B('Transform data', <TableEditRegular />, 'Transform data\nOpen the Power Query Editor to clean the data.', 'transform')}
            {B('Refresh', <ArrowSyncRegular />, 'Refresh\nGet the latest data from the sources.', 'refresh')}
          </Group>
          <Group name="Insert">
            {visualMenu}
            {B('Text box', <TextboxRegular />, 'Text box', 'visual', 'text')}
          </Group>
          {calcGroup}
          <Group name="Sensitivity">{L('Sensitivity', <ShieldPersonRegular />)}</Group>
          <Group name="Share">{B('Publish', <ArrowUploadRegular />, 'Publish\nSend the report and its semantic model to a workspace in the Power BI service.', 'publish')}</Group>
        </>
      );
      break;
    case 'Insert':
      body = (
        <>
          <Group name="Pages">{B('New page', <AddRegular />, 'New page', 'newPage')}</Group>
          <Group name="Visuals">{visualMenu}</Group>
          <Group name="Elements">
            {B('Text box', <TextboxRegular />, 'Text box', 'visual', 'text')}
            {L('Buttons', <AddRegular />)}
            {L('Shapes', <AddRegular />)}
            {L('Image', <AddRegular />)}
          </Group>
        </>
      );
      break;
    case 'Modeling':
      body = (
        <>
          <Group name="Relationships">{B('Manage relationships', <OrganizationRegular />, 'Manage relationships\nSee and edit relationships in Model view.', 'manageRels')}</Group>
          {calcGroup}
          <Group name="Security">
            {B('Manage roles', <ShieldPersonRegular />, 'Manage roles\nRow-level security: a role shows its members only some rows.', 'roles')}
            {B('View as', <EyeRegular />, 'View as\nSee the report as a member of a role would.', 'viewAs', undefined, !!viewAs)}
          </Group>
        </>
      );
      break;
    case 'View':
      body = (
        <>
          <Group name="Themes">
            <div className="bi-themes" role="listbox" aria-label="Themes">
              {THEMES.map((t) => (
                <button key={t} type="button" role="option" aria-selected={pbix.theme === t} className={pbix.theme === t ? 'on' : ''} title={t} onMouseDown={keepFocus} onClick={() => run('theme', t)}>
                  <span>
                    {THEME_COLORS[t].slice(0, 4).map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                  {t}
                </button>
              ))}
            </div>
          </Group>
          <Group name="Show panes">
            {B('Filters', <FilterRegular />, 'Filters pane', 'later', 'Filters', filtersOpen)}
            {L('Sync slicers', <ArrowSyncRegular />)}
            {L('Bookmarks', <SaveRegular />)}
          </Group>
        </>
      );
      if (shown === 'View') body = <>{body}</>;
      break;
    case 'Help':
      body = <Group name="Help">{L('Guided Learning', <QuestionCircleRegular />)}</Group>;
      break;
    case 'Table tools':
      body = selTable && (
        <>
          <Group name="Structure">
            <label className="bi-rb-field">
              Name <input value={selTable.name} readOnly aria-label="Table name" />
            </label>
          </Group>
          <Group name="Calendars">{B('Mark as date table', <CalendarLtrRegular />, 'Mark as date table\nTell Power BI this is the date table, so time intelligence works.', 'markDate', undefined, !!pbix.dateTable && lc(pbix.dateTable.table) === lc(selTable.name))}</Group>
          <Group name="Relationships">{B('Manage relationships', <OrganizationRegular />, 'Manage relationships', 'manageRels')}</Group>
          {calcGroup}
        </>
      );
      break;
    case 'Column tools':
      if (dsel?.k === 'col' && selTable) {
        const c = selTable.cols[colIx(selTable, dsel.col)];
        const key = `${selTable.name}[${dsel.col}]`;
        body = c && (
          <>
            <Group name="Structure">
              <Col>
                <label className="bi-rb-field">
                  Name <input value={c.name} readOnly aria-label="Column name" />
                </label>
                <label className="bi-rb-field">
                  Data type <input value={TYPE_NAMES[c.type]} readOnly aria-label="Data type" />
                </label>
              </Col>
            </Group>
            <Group name="Formatting">
              <label className="bi-rb-field">
                Format
                <select aria-label="Format" value={pbix.colFormat[key] ?? 'auto'} onChange={(e) => run('colFormat', e.target.value)}>
                  {FORMATS.map(([f, n]) => (
                    <option key={f} value={f}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </Group>
            <Group name="Sort">
              <MenuBtn
                big
                icon={<ArrowSortRegular />}
                label="Sort by column"
                tip={'Sort by column\nShow this column in the order of another, e.g. Month by Month No.'}
                items={selTable.cols.map((x) => ({ label: `${Object.entries(pbix.sortBy).find(([k]) => lc(k) === lc(key))?.[1] === x.name || (!pbix.sortBy[key] && x.name === c.name) ? '✓ ' : ''}${x.name}`, onClick: () => run('sortBy', x.name) }))}
              />
            </Group>
            <Group name="Properties">{L('Summarization', <MathFormulaRegular />)}</Group>
            {calcGroup}
          </>
        );
      }
      break;
    case 'Measure tools':
      body = selMeasure && (
        <>
          <Group name="Structure">
            <Col>
              <label className="bi-rb-field">
                Name <input key={selMeasure.id + selMeasure.name} defaultValue={selMeasure.name} aria-label="Measure name" onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} onBlur={(e) => {
                  const n = e.target.value.trim();
                  if (!n || n === selMeasure.name) return;
                  if (pbix.measures.some((x) => x !== selMeasure && lc(x.name) === lc(n))) return say(`The name '${n}' is already used.`);
                  commit(renameRefs({ ...pbix, measures: pbix.measures.map((x) => (x.id === selMeasure.id ? { ...x, name: n } : x)) }, selMeasure.name, n));
                  cmd('renameMeasure', `${selMeasure.name}|${n}`);
                }} />
              </label>
              <label className="bi-rb-field">
                Home table
                <select aria-label="Home table" value={selMeasure.table} onChange={(e) => setMeasure({ table: e.target.value }, `home:${e.target.value}`)}>
                  {m.tables.map((t) => (
                    <option key={t.name}>{t.name}</option>
                  ))}
                </select>
              </label>
            </Col>
          </Group>
          <Group name="Formatting">
            <Col>
              <label className="bi-rb-field">
                Format
                <select aria-label="Format" value={selMeasure.format} onChange={(e) => setMeasure({ format: e.target.value as NumFormat }, e.target.value)}>
                  {FORMATS.map(([f, n]) => (
                    <option key={f} value={f}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <label className="bi-rb-field">
                Decimal places
                <input type="number" min={0} max={6} aria-label="Decimal places" value={selMeasure.decimals} onChange={(e) => setMeasure({ decimals: Math.max(0, Math.min(6, Number(e.target.value) || 0)) }, `dp:${e.target.value}`)} />
              </label>
            </Col>
          </Group>
          {calcGroup}
        </>
      );
      break;
  }

  const ribbon = (
    <div className="ribbon wd-ribbon bi-ribbon" role="toolbar" aria-label="Ribbon">
      <div className="rb-top wd-top">
        <div className="rb-qat" aria-label="Quick Access Toolbar">
          <button type="button" className="rb-btn small" title="Save (Ctrl + S)" aria-label="Save" onMouseDown={keepFocus} onClick={() => run('save')}>
            <SaveRegular />
          </button>
          <button type="button" className="rb-btn small" title="Undo (Ctrl + Z)" aria-label="Undo" disabled={!canUndo} onMouseDown={keepFocus} onClick={onUndo}>
            <ArrowUndoRegular />
          </button>
          <button type="button" className="rb-btn small" title="Redo (Ctrl + Y)" aria-label="Redo" disabled={!canRedo} onMouseDown={keepFocus} onClick={onRedo}>
            <ArrowRedoRegular />
          </button>
        </div>
        <span className="rb-title wd-title" title={title}>
          <b>{pbix.name}</b>
          <span>{pbix.saved === 'cloud' ? ' • Saved to SharePoint' : pbix.saved === 'local' ? ' • Saved to this PC' : ' • Not saved'}</span>
        </span>
        <span className="bi-top-gap" />
        {pbix.service.workspace && (
          <button type="button" className="rb-btn small wd-cmt-btn" onMouseDown={keepFocus} onClick={() => run('service')} title="Open the Power BI service">
            Power BI service ↗
          </button>
        )}
      </div>
      <div className="rb-tabs" role="tablist">
        {[...TABS, ...ctxTabs].map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={shown === t && t !== 'File'}
            className={`rb-tab ${t === 'File' ? 'file' : ''} ${ctxTabs.includes(t) ? 'ctx' : ''} ${shown === t && t !== 'File' ? 'on' : ''}`}
            onMouseDown={keepFocus}
            onClick={() => (t === 'File' ? setFileMenu((o) => !o) : setTab(t))}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="rb-body">{body}</div>
      {fileMenu && (
        <div className="bi-pop bi-filemenu" role="menu">
          <button type="button" role="menuitem" onClick={() => run('save')}>
            Save <small>Ctrl + S</small>
          </button>
          <button type="button" role="menuitem" onClick={() => run('saveAs')}>
            Save as
          </button>
          <button type="button" role="menuitem" onClick={() => run('publish')}>
            Publish › Publish to Power BI
          </button>
          <button type="button" role="menuitem" onClick={() => (setFileMenu(false), later('Options and settings'))}>
            Options and settings
          </button>
          <button type="button" role="menuitem" onClick={() => setFileMenu(false)}>
            Close menu
          </button>
        </div>
      )}
    </div>
  );

  /* ------------------------------------------------------------- data pane */

  const tables = [...m.tables].sort((a, b) => a.name.localeCompare(b.name));
  const inVisual = (f: FieldRef) => !!oneVis && [...oneVis.cat, ...oneVis.vals, ...oneVis.tips].some((x) => sameField(x, f));
  const dragField = (f: FieldRef) => (e: React.DragEvent) => {
    e.dataTransfer.setData('application/x-bi-field', JSON.stringify(f));
    e.dataTransfer.effectAllowed = 'copy';
  };
  const fieldRow = (f: FieldRef, label: string, icon: React.ReactNode, selected: boolean, onSel: () => void, del?: DataSel) => {
    const key = fieldKey(f) + f.kind;
    return (
      <li key={key} className={`bi-field-row ${selected ? 'on' : ''}`} draggable={view === 'Report'} onDragStart={dragField(f)}>
        {view === 'Report' && <input type="checkbox" aria-label={`Add ${label} to the visual`} checked={inVisual(f)} onChange={(e) => tickField(f, e.target.checked)} />}
        <button type="button" className="bi-fname" onClick={onSel} title={label}>
          {icon} {label}
        </button>
        <button type="button" className="bi-fmore" aria-label={`More options for ${label}`} onClick={() => setFieldMenu(fieldMenu === key ? null : key)}>
          <MoreHorizontalRegular />
        </button>
        {fieldMenu === key && (
          <div className="bi-pop" role="menu" onMouseLeave={() => setFieldMenu(null)}>
            <button type="button" role="menuitem" onClick={() => (setFieldMenu(null), setDsel(del ?? { k: 'table', table: f.table }), startFx('measure'))}>
              New measure
            </button>
            {f.kind === 'measure' && (
              <button type="button" role="menuitem" onClick={() => (setFieldMenu(null), editFx(measureById(f.name)!))}>
                Edit formula
              </button>
            )}
            {del && (
              <button type="button" role="menuitem" onClick={() => (setFieldMenu(null), deleteField(del))}>
                Delete from model
              </button>
            )}
          </div>
        )}
      </li>
    );
  };

  const dataPane = (
    <aside className="bi-data" aria-label="Data">
      <h3>Data</h3>
      {!tables.length && <p className="bi-muted">No data loaded yet. Home › Transform data, clean it, then Close & Apply.</p>}
      <ul className="bi-tables">
        {tables.map((t) => {
          const isOpen = open[t.name] ?? false;
          const tMeasures = pbix.measures.filter((x) => lc(x.table) === lc(t.name)).sort((a, b) => a.name.localeCompare(b.name));
          const isDate = pbix.dateTable && lc(pbix.dateTable.table) === lc(t.name);
          return (
            <li key={t.name}>
              <div className={`bi-table-row ${dsel?.k === 'table' && dsel.table === t.name ? 'on' : ''}`}>
                <button type="button" className="bi-tw" aria-expanded={isOpen} aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${t.name}`} onClick={() => setOpen((o) => ({ ...o, [t.name]: !isOpen }))}>
                  {isOpen ? <ChevronDownRegular /> : <ChevronRightRegular />}
                </button>
                <button
                  type="button"
                  className="bi-fname"
                  onClick={() => {
                    setDsel({ k: 'table', table: t.name });
                    setTableView(t.name);
                    if (view !== 'Report') setTab('Table tools');
                  }}
                >
                  {isDate ? <CalendarLtrRegular /> : <TableRegular />} {t.name}
                </button>
              </div>
              {isOpen && (
                <ul className="bi-fields">
                  {tMeasures.map((ms) =>
                    fieldRow({ table: t.name, name: ms.name, kind: 'measure' }, ms.name, <CalculatorRegular className="bi-calc" />, dsel?.k === 'measure' && dsel.id === ms.id, () => {
                      setDsel({ k: 'measure', id: ms.id });
                      editFx(ms);
                      setTab('Measure tools');
                    }, { k: 'measure', id: ms.id }),
                  )}
                  {t.cols.map((c) => {
                    const calc = pbix.calcCols.some((x) => lc(x.table) === lc(t.name) && lc(x.name) === lc(c.name));
                    const num = c.type === 'whole' || c.type === 'decimal';
                    return fieldRow(
                      { table: t.name, name: c.name, kind: 'col' },
                      c.name,
                      <span className="bi-ficon">{calc ? 'fx' : num ? 'Σ' : c.type === 'date' ? '📅' : ''}</span>,
                      dsel?.k === 'col' && dsel.table === t.name && dsel.col === c.name,
                      () => {
                        setDsel({ k: 'col', table: t.name, col: c.name });
                        setTab('Column tools');
                        setFx(null);
                      },
                      calc ? { k: 'col', table: t.name, col: c.name } : undefined,
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {tables.some((t) => pbix.calcTables.some((x) => x.name === t.name)) && (
        <p className="bi-muted small">
          Delete a calculated table:{' '}
          {pbix.calcTables.map((ct) => (
            <button key={ct.id} type="button" className="linkish" onClick={() => deleteField({ k: 'table', table: ct.name })}>
              {ct.name}
            </button>
          ))}
        </p>
      )}
    </aside>
  );

  /* ---------------------------------------------------- visualizations pane */

  const vizPane = (
    <aside className="bi-viz" aria-label="Visualizations">
      <h3>Visualizations</h3>
      <div className="bi-gallery" role="group" aria-label="Visual types">
        {GALLERY.map((t) => (
          <button key={t} type="button" className={oneVis?.type === t ? 'on' : ''} title={VISUAL_NAMES[t]} aria-label={VISUAL_NAMES[t]} onClick={() => run('visual', t)}>
            <VIcon t={t} />
          </button>
        ))}
      </div>
      {oneVis ? (
        <>
          <div className="bi-viz-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={vizTab === 'build'} className={vizTab === 'build' ? 'on' : ''} onClick={() => setVizTab('build')}>
              Build visual
            </button>
            <button type="button" role="tab" aria-selected={vizTab === 'format'} className={vizTab === 'format' ? 'on' : ''} onClick={() => setVizTab('format')}>
              Format visual
            </button>
          </div>
          {vizTab === 'build' ? (
            <div className="bi-wells">
              {wells(oneVis.type).map((w) => (
                <div
                  key={w.key + w.label}
                  className="bi-well"
                  onDragOver={(e) => e.dataTransfer.types.includes('application/x-bi-field') && e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const raw = e.dataTransfer.getData('application/x-bi-field');
                    if (raw) dropWell(oneVis, w.key, JSON.parse(raw), w.one);
                  }}
                >
                  <b>{w.label}</b>
                  {oneVis[w.key].length ? (
                    oneVis[w.key].map((f) => (
                      <span key={fieldKey(f) + f.kind} className="bi-chip" draggable onDragStart={dragField(f)}>
                        {w.key === 'cat' ? f.name : valLabel(m, f)}
                        <button type="button" aria-label={`Remove ${f.name}`} onClick={() => (setVisual(oneVis.id, { [w.key]: oneVis[w.key].filter((x) => !sameField(x, f)) }), cmd('removeField', fieldKey(f)))}>
                          <DismissRegular />
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="bi-drop">Add data fields here</span>
                  )}
                </div>
              ))}
              {oneVis.type === 'text' && <p className="bi-muted">Type the text on the Format visual tab.</p>}
            </div>
          ) : (
            <div className="bi-format">
              {oneVis.type === 'text' ? (
                <label className="bi-field">
                  Text
                  <input value={oneVis.text ?? ''} onChange={(e) => setVisual(oneVis.id, { text: e.target.value }, false)} onBlur={() => cmd('textBox', oneVis.text)} />
                </label>
              ) : (
                <>
                  {oneVis.type !== 'card' && oneVis.type !== 'slicer' && (
                    <>
                      <label className="bi-switch">
                        <input type="checkbox" checked={oneVis.titleOn} onChange={(e) => (setVisual(oneVis.id, { titleOn: e.target.checked }), cmd('format', `title:${e.target.checked}`))} /> Title
                      </label>
                      <label className="bi-field">
                        Title text
                        <input value={oneVis.title ?? ''} placeholder="(automatic)" onChange={(e) => setVisual(oneVis.id, { title: e.target.value }, false)} onBlur={(e) => cmd('format', `titleText:${e.target.value}`)} />
                      </label>
                    </>
                  )}
                  {(oneVis.type === 'bar' || oneVis.type === 'column' || oneVis.type === 'line' || oneVis.type === 'donut') && (
                    <label className="bi-switch">
                      <input type="checkbox" checked={oneVis.labels} onChange={(e) => (setVisual(oneVis.id, { labels: e.target.checked }), cmd('format', `labels:${e.target.checked}`))} /> Data labels
                    </label>
                  )}
                  {(oneVis.type === 'card' || oneVis.type === 'slicer') && <p className="bi-muted">Cards and slicers show their field name. Rename the measure to change it.</p>}
                </>
              )}
            </div>
          )}
        </>
      ) : (
        <p className="bi-muted">Select a visual to see its fields, or pick a visual type to add one.</p>
      )}
    </aside>
  );

  const filterPane = filtersOpen && (
    <aside className="bi-filters" aria-label="Filters">
      <h3>Filters</h3>
      <p className="bi-muted">Filters on this page: the slicers, and any bar you click. Use slicers so viewers can see and change them.</p>
      {page?.visuals
        .filter((v) => v.type === 'slicer' && v.cat[0])
        .map((v) => (
          <div key={v.id} className="bi-well">
            <b>{v.cat[0].name}</b> {v.picked?.length ? `is ${v.picked.join(', ')}` : 'is (All)'}
          </div>
        ))}
    </aside>
  );

  /* ---------------------------------------------------------------- views */

  const formulaBar = fx && (
    <div className="bi-fxbar">
      <button type="button" aria-label="Cancel" title="Cancel (Esc)" onClick={() => setFx(null)}>
        <DismissRegular />
      </button>
      <button type="button" aria-label="Commit" title="Commit (Enter)" onClick={commitFx}>
        <CheckmarkRegular />
      </button>
      <textarea
        autoFocus
        aria-label={`Formula for the new ${fx.kind}`}
        spellCheck={false}
        value={fx.text}
        rows={Math.min(6, fx.text.split('\n').length)}
        onChange={(e) => setFx({ ...fx, text: e.target.value, error: undefined })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            commitFx();
          }
          if (e.key === 'Escape') setFx(null);
        }}
      />
      <span className="bi-fxwhere">{fx.kind === 'measure' ? `Measure · home table ${fx.table}` : fx.kind === 'column' ? `Column in ${fx.table}` : 'Table'}</span>
      {fx.error && (
        <div className="bi-fxerr" role="alert">
          {fx.error}
        </div>
      )}
    </div>
  );

  const banner = !allApplied(pbix) && (
    <div className="bi-banner" role="status">
      There are pending changes in your queries that haven’t been applied.{' '}
      <button type="button" onClick={() => applyAll()}>
        Apply changes
      </button>
    </div>
  );

  function applyAll() {
    const p0 = pRef.current;
    const next = { ...p0, queries: p0.queries.map((q) => ({ ...q, applied: q.steps })) };
    const mv = buildModel(next);
    commit(next);
    cmd('closeApply', mv.tables.map((t) => `${t.name}:${t.rows.length}`).join(','));
    setMode('desktop');
    if (mv.errors.length) say(`Load finished with errors: ${mv.errors[0]}`);
    setOpen((o) => ({ ...o, ...Object.fromEntries(mv.tables.map((t) => [t.name, o[t.name] ?? t.name === 'Output'])) }));
  }

  const tv = tableView ? findTable(m, tableView) : (findTable(m, 'Output') ?? m.tables[0]);
  const tableGrid = (
    <div className="bi-tableview">
      {tv ? (
        <>
          <div className="bi-pq-scroll">
            <table className="bi-grid">
              <thead>
                <tr>
                  {tv.cols.map((c) => (
                    <th key={c.name} className={dsel?.k === 'col' && dsel.table === tv.name && dsel.col === c.name ? 'sel' : ''} onClick={() => (setDsel({ k: 'col', table: tv.name, col: c.name }), setTab('Column tools'))}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tv.rows.slice(0, 400).map((r, i) => (
                  <tr key={i}>
                    {r.map((v, j) => (
                      <td key={j} className={typeof v === 'number' && tv.cols[j].type !== 'date' ? 'num' : ''}>
                        {v === null ? '' : showVal(v, tv.cols[j].type)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bi-pq-status">
            Table: {tv.name} ({tv.rows.length} rows){tv.rows.length > 400 && ' · showing the first 400'}
          </div>
        </>
      ) : (
        <p className="bi-muted pad">No tables yet.</p>
      )}
    </div>
  );

  const modelView = (() => {
    const pos = new Map<string, [number, number]>();
    let extra = 0;
    for (const t of m.tables) pos.set(t.name, SPOTS[lc(t.name)] ?? [380 + (extra % 2) * 340, 470 + Math.floor(extra++ / 2) * 200]);
    const rowY = (t: string, c: string) => {
      const tb = findTable(m, t)!;
      return pos.get(tb.name)![1] + 34 + colIx(tb, c) * 22 + 11;
    };
    const lines = pbix.rels
      .filter((r) => pos.has(findTable(m, r.one.table)?.name ?? '') && pos.has(findTable(m, r.many.table)?.name ?? ''))
      .map((r) => {
        const a = pos.get(findTable(m, r.one.table)!.name)!;
        const b = pos.get(findTable(m, r.many.table)!.name)!;
        const ax = a[0] < b[0] ? a[0] + CARD_W : a[0];
        const bx = a[0] < b[0] ? b[0] : b[0] + CARD_W;
        const same = a[0] === b[0];
        return { r, x1: same ? a[0] + CARD_W : ax, y1: rowY(r.one.table, r.one.col), x2: same ? b[0] + CARD_W : bx, y2: rowY(r.many.table, r.many.col), same };
      });
    return (
      <div className="bi-model" onClick={() => setRelSel(null)}>
        <svg className="bi-model-lines" width={1100} height={720} aria-hidden>
          {lines.map(({ r, x1, y1, x2, y2, same }) => {
            const mx = (x1 + x2) / 2;
            const d = same ? `M${x1},${y1} C${x1 + 60},${y1} ${x2 + 60},${y2} ${x2},${y2}` : `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
            const on = relSel === r.id;
            return (
              <g key={r.id} className={`bi-rel ${on ? 'on' : ''} ${r.active ? '' : 'inactive'}`}>
                <path d={d} className="bi-rel-hit" onClick={(e) => (e.stopPropagation(), setRelSel(r.id))} onDoubleClick={() => setDialog({ k: 'rel', id: r.id })} />
                <path d={d} className="bi-rel-line" />
                <text x={x1 + (x2 > x1 || same ? 8 : -14)} y={y1 - 4}>
                  1
                </text>
                <text x={x2 + (x2 > x1 && !same ? -14 : 8)} y={y2 - 4}>
                  *
                </text>
                <text x={same ? x1 + 50 : mx - 6} y={(y1 + y2) / 2 + 4} className="bi-rel-dir">
                  {r.cross === 'both' ? '⇄' : x2 > x1 || same ? '→' : '←'}
                </text>
              </g>
            );
          })}
        </svg>
        {m.tables.map((t) => {
          const [x, y] = pos.get(t.name)!;
          return (
            <div key={t.name} className={`bi-mcard ${dsel?.k === 'table' && dsel.table === t.name ? 'on' : ''}`} style={{ left: x, top: y, width: CARD_W }} onClick={(e) => (e.stopPropagation(), setDsel({ k: 'table', table: t.name }), setTab('Table tools'))}>
              <div className="bi-mcard-h">
                {pbix.dateTable && lc(pbix.dateTable.table) === lc(t.name) ? <CalendarLtrRegular /> : <TableRegular />} {t.name}
              </div>
              {t.cols.map((c) => (
                <div
                  key={c.name}
                  className="bi-mcol"
                  draggable
                  title={`${c.name} (${TYPE_NAMES[c.type]}). Drag onto the matching column in another table to relate them.`}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-bi-col', JSON.stringify({ table: t.name, col: c.name }));
                    e.dataTransfer.effectAllowed = 'link';
                  }}
                  onDragOver={(e) => e.dataTransfer.types.includes('application/x-bi-col') && e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const raw = e.dataTransfer.getData('application/x-bi-col');
                    if (raw) relate(JSON.parse(raw), { table: t.name, col: c.name });
                  }}
                >
                  <span className="bi-ficon">{c.type === 'whole' || c.type === 'decimal' ? 'Σ' : c.type === 'date' ? '📅' : ''}</span>
                  {c.name}
                </div>
              ))}
              {pbix.measures
                .filter((x) => lc(x.table) === lc(t.name))
                .map((x) => (
                  <div key={x.id} className="bi-mcol meas">
                    <CalculatorRegular className="bi-calc" /> {x.name}
                  </div>
                ))}
            </div>
          );
        })}
        {!m.tables.length && <p className="bi-muted pad">No tables yet. Load the data with Transform data › Close & Apply.</p>}
        {m.tables.length > 0 && <p className="bi-model-hint">Drag a key column onto the matching column in another table. Double-click a line to edit it; Delete removes the selected one.</p>}
      </div>
    );
  })();

  const daxView = (
    <div className="bi-daxq">
      <textarea aria-label="DAX query" spellCheck={false} value={daxQ} onChange={(e) => setDaxQ(e.target.value)} rows={8} />
      <div>
        <button
          type="button"
          className="primary"
          onClick={() => {
            const q = daxQ.trim().replace(/^EVALUATE\s+/i, '');
            if (q === daxQ.trim()) return setDaxRes('A DAX query starts with EVALUATE, then a table expression.');
            try {
              setDaxRes(evalTable(m, q));
              cmd('daxQuery', q);
            } catch (e) {
              setDaxRes((e as Error).message);
            }
          }}
        >
          ▶ Run
        </button>
      </div>
      {typeof daxRes === 'string' ? (
        <p className="bi-err pad">{daxRes}</p>
      ) : (
        daxRes && (
          <div className="bi-pq-scroll">
            <table className="bi-grid">
              <thead>
                <tr>
                  {daxRes.cols.map((c) => (
                    <th key={c.name}>{c.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {daxRes.rows.slice(0, 200).map((r, i) => (
                  <tr key={i}>
                    {r.map((v, j) => (
                      <td key={j} className={typeof v === 'number' ? 'num' : ''}>
                        {v === null ? '' : showVal(v, daxRes.cols[j].type)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );

  const pagesBar = (
    <div className="bi-pages" role="tablist" aria-label="Pages">
      {pbix.pages.map((p) => (
        <div key={p.id} className={`bi-pagetab ${p.id === page?.id ? 'on' : ''}`}>
          {renamingPage === p.id ? (
            <input
              autoFocus
              aria-label="Page name"
              defaultValue={p.name}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                if (e.key === 'Escape') setRenamingPage(null);
              }}
              onBlur={(e) => {
                const n = e.target.value.trim();
                setRenamingPage(null);
                if (!n || n === p.name) return;
                if (pbix.pages.some((x) => x !== p && lc(x.name) === lc(n))) return say(`There’s already a page named ${n}.`);
                commit({ ...pbix, pages: pbix.pages.map((x) => (x.id === p.id ? { ...x, name: n } : x)) });
                cmd('renamePage', `${p.name}|${n}`);
              }}
            />
          ) : (
            <button type="button" role="tab" aria-selected={p.id === page?.id} onClick={() => (setPageId(p.id), setSel([]))} onDoubleClick={() => setRenamingPage(p.id)} title="Double-click to rename">
              {p.name}
            </button>
          )}
          {pbix.pages.length > 1 && p.id === page?.id && (
            <button
              type="button"
              className="bi-x"
              aria-label={`Delete page ${p.name}`}
              title="Delete page"
              onClick={() => {
                if (p.visuals.length && !confirm(`Delete the page ${p.name} and its ${p.visuals.length} visuals?`)) return;
                commit({ ...pbix, pages: pbix.pages.filter((x) => x.id !== p.id) });
                cmd('deletePage', p.name);
              }}
            >
              <DeleteRegular />
            </button>
          )}
        </div>
      ))}
      <button type="button" className="bi-addpage" aria-label="New page" title="New page" onClick={() => run('newPage')}>
        <AddRegular />
      </button>
    </div>
  );

  const VIEWS: [View, React.ReactNode][] = [
    ['Report', <DataBarVerticalRegular key="r" />],
    ['Table', <DocumentTableRegular key="t" />],
    ['Model', <OrganizationRegular key="m" />],
    ['DAX query', <CodeRegular key="d" />],
  ];

  const markDlg = dialog === 'markDate' && selTable && (
    <MarkDateDialog
      cols={selTable.cols.filter((c) => c.type === 'date').map((c) => c.name)}
      table={selTable.name}
      onClose={() => setDialog(null)}
      onOk={(c) => {
        setDialog(null);
        markDate(c);
      }}
    />
  );

  const relDlg =
    dialog && typeof dialog === 'object' && dialog.k === 'rel'
      ? (() => {
          const r = pbix.rels.find((x) => x.id === dialog.id);
          return r ? (
            <RelDialog
              m={m}
              rel={r}
              onClose={() => setDialog(null)}
              onSave={(nr) => {
                commit({ ...pbix, rels: pbix.rels.map((x) => (x.id === nr.id ? nr : x)) });
                cmd('editRel', `${nr.one.table}>${nr.many.table}|${nr.cross}|${nr.active}`);
              }}
              onDelete={() => {
                commit({ ...pbix, rels: pbix.rels.filter((x) => x.id !== r.id) });
                cmd('deleteRel');
              }}
            />
          ) : null;
        })()
      : null;

  const ui = (
    <div className="wd bi" onKeyDown={onKey} tabIndex={-1}>
      {ribbonHost ? null : ribbon}
      <div className="wd-main bi-main">
        <nav className="bi-rail" aria-label="Views">
          {VIEWS.map(([v, icon]) => (
            <button key={v} type="button" className={view === v ? 'on' : ''} aria-pressed={view === v} title={`${v} view`} aria-label={`${v} view`} onClick={() => run('view', v)}>
              {icon}
            </button>
          ))}
        </nav>
        <div className="bi-center">
          {banner}
          {viewAs && (
            <div className="bi-banner viewas" role="status">
              Now viewing report as: <b>{viewAs}</b>{' '}
              <button type="button" onClick={() => (setViewAs(null), cmd('viewAs', ''))}>
                Stop viewing
              </button>
            </div>
          )}
          {formulaBar}
          {view === 'Report' && page && (
            <>
              <ReportCanvas
                m={m}
                pbix={pbix}
                page={page}
                base={base}
                editable
                sel={sel}
                onSelect={(id, add) => {
                  setVizTab((t) => t);
                  if (!id) return setSel([]);
                  setSel((s) => (add ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : [id]));
                }}
                onVisual={setVisual}
                onRemove={(id) => removeVisuals([id])}
                onDropField={dropField}
                cmd={cmd}
              />
              {pagesBar}
            </>
          )}
          {view === 'Table' && tableGrid}
          {view === 'Model' && modelView}
          {view === 'DAX query' && daxView}
          <div className="bi-status">
            {view === 'Report' ? `Page ${pbix.pages.indexOf(page) + 1} of ${pbix.pages.length}` : view === 'Table' && tv ? `Table: ${tv.name} (${tv.rows.length} rows)` : view}
            {toast && (
              <span className="bi-toast" role="status">
                {msgIn(lang, toast)}
              </span>
            )}
          </div>
        </div>
        {view === 'Report' && (
          <>
            <button type="button" className={`bi-filters-tab ${filtersOpen ? 'on' : ''}`} onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
              <FilterRegular /> Filters
            </button>
            {filterPane}
            {vizPane}
          </>
        )}
        {dataPane}
      </div>
      {mode === 'pq' && (
        <PbiQuery
          pbix={pbix}
          commit={(p) => commit(p)}
          cmd={cmd}
          say={say}
          onApply={applyAll}
          onClose={() => {
            setMode('desktop');
            cmd('pqClose');
          }}
        />
      )}
      {mode === 'service' && <PbiService pbix={pbix} m={m} commit={(p) => commit(p)} cmd={cmd} say={say} onClose={() => setMode('desktop')} />}
      {mode !== 'desktop' && toast && (
        <div className="bi-toast floating" role="status">
          {msgIn(lang, toast)}
        </div>
      )}
      {dialog === 'save' && (
        <SaveDialog
          name={pbix.name}
          onClose={() => setDialog(null)}
          onSave={(name, where) => {
            commit({ ...pbix, name, saved: where });
            cmd('saveAs', `${name}|${where}`);
            say(where === 'cloud' ? `Saved to SharePoint as ${name}.pbix.` : `Saved on this PC as ${name}.pbix.`);
          }}
        />
      )}
      {dialog === 'publish' && (
        <PublishDialog
          onClose={() => setDialog(null)}
          onPublish={(ws) => {
            const svc = pbix.service;
            commit({ ...pbix, service: { ...svc, workspace: ws, access: ws === svc.workspace ? svc.access : ws === 'My workspace' ? [] : [{ who: 'Line supervisors', role: 'Member' }, { who: 'Kasun Perera', role: 'Contributor' }] } });
            cmd('publish', ws);
            setTimeout(() => setDialog({ k: 'published', ws }), 0);
          }}
        />
      )}
      {dialog && typeof dialog === 'object' && dialog.k === 'published' && <PublishedDialog name={pbix.name} ws={dialog.ws} onClose={() => setDialog(null)} onOpen={() => (setDialog(null), run('service'))} />}
      {relDlg}
      {markDlg}
      {dialog === 'roles' && <RolesDialog m={m} roles={pbix.roles} onClose={() => setDialog(null)} onSave={(roles) => (commit({ ...pbix, roles }), cmd('roles', roles.map((r) => `${r.name}:${r.filters.map((f) => `${f.table}|${f.expr}`).join(';')}`).join(',')))} />}
      {dialog === 'viewAs' && <ViewAsDialog roles={pbix.roles} current={viewAs} onClose={() => setDialog(null)} onOk={(r) => (setViewAs(r), cmd('viewAs', r ?? ''))} />}
    </div>
  );

  return (
    <>
      {ribbonHost && mode === 'desktop' ? <RibbonPortal host={ribbonHost}>{ribbon}</RibbonPortal> : null}
      {ui}
    </>
  );
}

function MarkDateDialog({ table, cols, onOk, onClose }: { table: string; cols: string[]; onOk: (c: string) => void; onClose: () => void }) {
  const [c, setC] = useState(cols[0] ?? '');
  return (
    <Modal title="Mark as date table" okLabel="Save" onClose={onClose} onSubmit={() => c && onOk(c)}>
      {cols.length ? (
        <>
          <p>Select a column of unique dates, with no blanks and no gaps, to use as the date column for {table}.</p>
          <label className="bi-field">
            Date column
            <select value={c} onChange={(e) => setC(e.target.value)}>
              {cols.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <p>{table} has no Date column. A date table needs one.</p>
      )}
    </Modal>
  );
}

function RibbonPortal({ host, children }: { host: HTMLElement; children: React.ReactNode }) {
  return createPortal(children, host);
}
