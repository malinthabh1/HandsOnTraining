/**
 * A practice Power Apps Studio: command bar, formula bar, tree view / insert / data / variables
 * panes, the canvas, the properties pane, App checker, Preview, and the Gemba Walk SharePoint
 * site. The Power Fx engine is ./fx.ts; data and checks live in src/course/paData.ts.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { createPortal } from 'react-dom';
import {
  AddRegular,
  AppsListRegular,
  ArrowRedoRegular,
  ArrowUndoRegular,
  ChevronDownRegular,
  ChevronRightRegular,
  ColorRegular,
  DatabaseRegular,
  DeleteRegular,
  DismissRegular,
  DocumentRegular,
  MathFormulaRegular,
  MoreHorizontalRegular,
  PeopleRegular,
  PlayRegular,
  SaveRegular,
  SettingsRegular,
  StethoscopeRegular,
  TextboxRegular,
  ArrowUploadRegular,
  BracesVariableRegular,
  WarningRegular,
  ErrorCircleRegular,
  AccessibilityRegular,
  ArrowSyncRegular,
} from '@fluentui/react-icons';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';
import { keepFocus } from '../grid/Ribbon';
import type { PaEvent } from './ctx';
import { CTRL_PROPS, appIssues, typeError, checkFormula, definedNames, Fx, isBehaviourProp, isDate, isEnum, isRec, isTab, newRuntime, toText, fmtDate, type FxRec, type FxVal, type Runtime } from './fx';
import { makeCards, mapTemplate, newCtrl, PROP_ORDER } from './controls';
import { LIST } from './gemba';
import { allCtrls, CTRL_NAMES, findCtrl, isIdent, latest, newId, screenSize, THEMES, usedNames, type Ctrl, type CtrlType, type PaApp, type Screen, type SourceKind } from './model';
import { renameEverywhere } from './rename';
import PaCanvas, { ICON_EL } from './PaCanvas';
import { AddDataDialog, PublishDialog, SaveDialog, SettingsDialog, ShareDialog, TeamsDialog, VersionsDialog } from './PaDialogs';
import PaSharePoint from './PaSharePoint';
import '../word/word.css';
import './pa.css';

interface Props {
  app: PaApp;
  onChange: (a: PaApp, undoable: boolean) => void;
  onEvent: (e: PaEvent) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  ribbonHost: HTMLElement | null;
  title: string;
}

type Pane = 'tree' | 'insert' | 'data' | 'vars';
type Dialog = null | 'addData' | 'save' | 'saveAs' | 'publish' | 'share' | 'teams' | 'settings' | 'versions';
/** What's selected: the app, a screen, or a control (by name) */
type Sel = { k: 'app' } | { k: 'screen'; name: string } | { k: 'ctrl'; name: string };

const INSERT: { type: CtrlType; note: string }[] = [
  { type: 'label', note: 'Show text' },
  { type: 'button', note: 'Do something when tapped' },
  { type: 'textInput', note: 'Type text in' },
  { type: 'dropdown', note: 'Pick one from a list' },
  { type: 'datePicker', note: 'Pick a date' },
  { type: 'gallery', note: 'Show a list of items' },
  { type: 'form', note: 'View, edit and add one item' },
  { type: 'icon', note: 'A small tappable picture' },
  { type: 'rect', note: 'A shape, for colour and layout' },
];
/** Controls that can go in a gallery's template */
const IN_TEMPLATE: CtrlType[] = ['label', 'button', 'icon', 'rect'];
const ICON_PICKS = ['Add', 'ArrowLeft', 'ChevronRight', 'Cancel', 'Check', 'Edit', 'Trash', 'Information', 'Search', 'Save', 'Filter', 'Sort'];

const nowText = () => {
  const d = new Date();
  return `${fmtDate(Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1899, 11, 30)) / 86400000), 'd mmm yyyy')}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** A value as the formula bar previews it. */
function preview(v: FxVal): string {
  if (v === null || v === undefined) return '(blank)';
  if (isTab(v)) return `Table: ${v.rows.length.toLocaleString('en-US')} record${v.rows.length === 1 ? '' : 's'}`;
  if (isRec(v)) {
    const f = Object.entries(v.f).filter(([k]) => k !== 'ID');
    return `Record { ${f
      .slice(0, 3)
      .map(([k, x]) => `${k}: ${preview(x)}`)
      .join(', ')}${f.length > 3 ? ', …' : ''} }`;
  }
  if (isEnum(v)) return `${v.e}.${v.v}`;
  if (typeof v === 'object' && v.k === 'color') return v.c;
  if (typeof v === 'object' && v.k === 'ref') return v.name;
  if (typeof v === 'string') return `"${v.length > 80 ? `${v.slice(0, 80)}…` : v}"`;
  if (isDate(v)) return fmtDate(v.n, 'd mmm yyyy');
  try {
    return toText(v);
  } catch {
    return '';
  }
}

export default function PaEditor({ app, onChange, onEvent, onUndo, onRedo, canUndo, canRedo, ribbonHost, title }: Props) {
  const lang = useLang();
  const aRef = useRef(app);
  aRef.current = app;
  const [mode, setMode] = useState<'studio' | 'sharepoint'>(() => (app.data.length === 0 && app.list.cols.some((c) => c.type === 'person') ? 'sharepoint' : 'studio'));
  const [pane, setPane] = useState<Pane>('tree');
  const [right, setRight] = useState<'props' | 'checker'>('props');
  const [propTab, setPropTab] = useState<'props' | 'adv'>('props');
  const [screenName, setScreenName] = useState(app.screens[0]?.name ?? '');
  const screen = app.screens.find((s) => s.name === screenName) ?? app.screens[0];
  const [sel, setSel] = useState<Sel>({ k: 'screen', name: screen?.name ?? '' });
  const [prop, setProp] = useState<string>('Fill');
  const [draft, setDraft] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [playing, setPlaying] = useState<Runtime | null>(null);
  const [, setTick] = useState(0);
  const rerender = () => setTick((t) => t + 1);
  const toastT = useRef<number | undefined>(undefined);
  const rt = useRef<Runtime>(newRuntime(app));
  const canvasBox = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 600, h: 600 });

  const cmd = (name: string, detail?: string) => onEvent({ type: 'cmd', name, detail });
  const say = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToast(null), 7000);
  };
  /** An edit to the app: undoable, and the app has unsaved changes. */
  const commit = (a: PaApp, undoable = true) => onChange({ ...a, unsaved: true }, undoable);

  // The Studio runs the app as you build it: OnStart once, then every formula live.
  const fx = useMemo(() => {
    const f = new Fx(app, rt.current);
    try {
      f.start();
    } catch {
      /* an error in OnStart shows in App checker */
    }
    return f;
  }, [app]); // eslint-disable-line react-hooks/exhaustive-deps
  const issues = useMemo(() => appIssues(app), [app]);
  const errorCtrls = useMemo(() => new Set(issues.filter((i) => i.kind === 'error').map((i) => i.owner)), [issues]);

  useEffect(() => {
    if (!app.screens.some((s) => s.name === screenName)) setScreenName(app.screens[0]?.name ?? '');
  }, [app.screens, screenName]);
  useEffect(() => {
    const el = canvasBox.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  /* ---------------------------------------------------------------- selection */

  const selCtrl = sel.k === 'ctrl' ? findCtrl(app, sel.name) : undefined;
  const selCard = sel.k === 'ctrl' && !selCtrl ? allCtrls(app).find((x) => x.ctrl.cards?.some((k) => k.input === sel.name)) : undefined;
  const props: string[] = sel.k === 'app' ? PROP_ORDER.app : sel.k === 'screen' ? PROP_ORDER.screen : selCtrl ? PROP_ORDER[selCtrl.ctrl.type] : [];
  const curProp = props.includes(prop) ? prop : props[0];
  const formula = (() => {
    if (!curProp) return '';
    if (sel.k === 'app') return curProp === 'OnStart' ? app.onStart : app.formulas;
    if (sel.k === 'screen') return app.screens.find((s) => s.name === sel.name)?.props[curProp] ?? '';
    return selCtrl?.ctrl.props[curProp] ?? '';
  })();
  const selName = sel.k === 'app' ? 'App' : sel.name;

  const select = (s: Sel, p?: string) => {
    setSel(s);
    setDraft(null);
    setMenu(null);
    if (s.k === 'screen') setScreenName(s.name);
    if (s.k === 'ctrl') {
      const x = findCtrl(aRef.current, s.name);
      if (x) {
        setScreenName(x.screen.name);
        setRight('props');
      }
      cmd('select', s.name);
      if (p) setProp(p);
      else if (x) setProp(PROP_ORDER[x.ctrl.type][0]);
    } else setProp(p ?? (s.k === 'app' ? 'OnStart' : 'Fill'));
  };

  /** Change one control anywhere in the app (gallery templates included). */
  const editCtrl = (name: string, f: (c: Ctrl) => Ctrl, undoable = true) => {
    const a = aRef.current;
    const fix = (c: Ctrl): Ctrl => (c.name === name ? f(c) : c.children ? { ...c, children: c.children.map(fix) } : c);
    commit({ ...a, screens: a.screens.map((s) => ({ ...s, ctrls: s.ctrls.map(fix) })) }, undoable);
  };

  const setFormula = (owner: Sel, p: string, src: string) => {
    const a = aRef.current;
    if (owner.k === 'app') commit(p === 'OnStart' ? { ...a, onStart: src } : { ...a, formulas: src });
    else if (owner.k === 'screen') commit({ ...a, screens: a.screens.map((s) => (s.name === owner.name ? { ...s, props: { ...s.props, [p]: src } } : s)) });
    else {
      editCtrl(owner.name, (c) => {
        let next = { ...c, props: { ...c.props, [p]: src } };
        // Picking a data source fills an empty gallery template, as Power Apps does.
        if (c.type === 'gallery' && p === 'Items' && src.trim() === LIST && c.children) next = { ...next, children: mapTemplate(c.children, fx.knownCols()) };
        return next;
      });
      if (owner.k === 'ctrl' && p === 'Items' && src.trim() === LIST) rt.current.gal = {};
    }
    cmd('formula', `${owner.k === 'app' ? 'App' : owner.name}.${p}=${src}`);
  };

  const commitDraft = () => {
    if (draft === null || !curProp) return;
    if (draft !== formula) setFormula(sel, curProp, draft);
    setDraft(null);
  };

  /* ---------------------------------------------------------------- formula bar */

  const where = { owner: selName, prop: curProp ?? '', inGallery: (selCtrl?.parent?.name ?? null) as string | null, inForm: selCtrl?.ctrl.type === 'form' };
  const shownSrc = draft ?? formula;
  const fError = curProp && shownSrc.trim() ? checkFormula(app, shownSrc, where) : null;
  let fValue = '';
  let fWarn: string | null = null;
  let fType = false;
  if (curProp && !fError && shownSrc.trim() && !isBehaviourProp(curProp) && draft === null && sel.k === 'ctrl' && selCtrl) {
    try {
      const row = selCtrl.parent ? fx.selected(selCtrl.parent) : null;
      const v = fx.prop(selCtrl.ctrl.name, curProp, row);
      fValue = preview(v);
      fWarn = typeError(curProp, v) ?? fx.warns.get(`${selCtrl.ctrl.name}.${curProp}`)?.[0]?.msg ?? null;
      if (typeError(curProp, v)) fType = true;
    } catch (e) {
      fValue = '';
      fWarn = e instanceof Error ? e.message : null;
    }
  }

  const formulaBar = (
    <div className="pa-fxbar">
      <select className="pa-prop" aria-label="Property" value={curProp ?? ''} onChange={(e) => (commitDraft(), setProp(e.target.value))} disabled={!props.length}>
        {props.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
      <span className="pa-fx" aria-hidden>
        <i>fx</i>
      </span>
      <textarea
        className={`pa-formula ${fError ? 'bad' : ''}`}
        aria-label={`Formula for ${selName}.${curProp ?? ''}`}
        spellCheck={false}
        rows={Math.min(5, Math.max(1, shownSrc.split('\n').length))}
        value={shownSrc}
        disabled={!curProp}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            commitDraft();
          }
          if (e.key === 'Escape') setDraft(null);
        }}
      />
      {(fError || fWarn || fValue) && (
        <div className={`pa-fxmsg ${fError || fType ? 'err' : fWarn ? 'warn' : ''}`} role={fError || fType ? 'alert' : 'status'}>
          {fError ? (
            <>
              <ErrorCircleRegular /> {msgIn(lang, fError)}
            </>
          ) : fWarn ? (
            <>
              {fType ? <ErrorCircleRegular /> : <WarningRegular />} {msgIn(lang, fWarn)}
            </>
          ) : (
            <span className="pa-fxval">
              {selName}.{curProp} = <b>{fValue}</b>
            </span>
          )}
        </div>
      )}
    </div>
  );

  /* ---------------------------------------------------------------- actions */

  const insert = (type: CtrlType) => {
    const a = aRef.current;
    if (!screen) return;
    setPane((p) => (p === 'insert' ? 'tree' : p));
    const galleryHost = selCtrl ? (selCtrl.ctrl.type === 'gallery' ? selCtrl.ctrl : selCtrl.parent) : null;
    const size = screenSize(a);
    if (galleryHost && IN_TEMPLATE.includes(type)) {
      const c = newCtrl(a, type, 0, 0);
      const tpl = Number(galleryHost.props.TemplateSize) || 160;
      const placed = type === 'rect' ? { ...c, x: 0, y: 0, w: 10, h: tpl - 4 } : { ...c, x: 24, y: 24, w: Math.min(c.w, galleryHost.w - 48) };
      editCtrl(galleryHost.name, (g) => ({ ...g, children: [...(g.children ?? []), placed] }));
      cmd('insert', `${type}:${galleryHost.name}`);
      select({ k: 'ctrl', name: c.name }, PROP_ORDER[type][0]);
      return;
    }
    const n = screen.ctrls.length;
    const c = newCtrl(a, type, 0, 0);
    const placed = { ...c, x: Math.max(0, Math.round((size.w - c.w) / 2 / 4) * 4), y: Math.min(size.h - c.h, 120 + (n % 8) * 40) };
    commit({ ...a, screens: a.screens.map((s) => (s.name === screen.name ? { ...s, ctrls: [...s.ctrls, placed] } : s)) });
    cmd('insert', type);
    select({ k: 'ctrl', name: c.name }, PROP_ORDER[type][0]);
  };

  const newScreen = () => {
    const a = aRef.current;
    const names = usedNames(a);
    let i = 1;
    while (names.has(`Screen${i}`)) i++;
    const s: Screen = { id: newId('s'), name: `Screen${i}`, props: { Fill: '', OnVisible: '' }, ctrls: [] };
    commit({ ...a, screens: [...a.screens, s] });
    cmd('newScreen', s.name);
    select({ k: 'screen', name: s.name });
  };

  const remove = (name: string) => {
    const a = aRef.current;
    if (a.screens.some((s) => s.name === name)) {
      if (a.screens.length === 1) return say('An app needs at least one screen.');
      commit({ ...a, screens: a.screens.filter((s) => s.name !== name) });
      cmd('delete', name);
      return select({ k: 'screen', name: a.screens.find((s) => s.name !== name)!.name });
    }
    const x = findCtrl(a, name);
    if (!x) return;
    const drop = (list: Ctrl[]): Ctrl[] => list.filter((c) => c.name !== name).map((c) => (c.children ? { ...c, children: drop(c.children) } : c));
    commit({ ...a, screens: a.screens.map((s) => ({ ...s, ctrls: drop(s.ctrls) })) });
    cmd('delete', name);
    select(x.parent ? { k: 'ctrl', name: x.parent.name } : { k: 'screen', name: x.screen.name });
  };

  const rename = (from: string, to: string) => {
    setRenaming(null);
    to = to.trim();
    if (!to || to === from) return;
    const a = aRef.current;
    if (!isIdent(to)) return say(`${to} isn’t a valid name. Use letters, numbers and _, with no spaces, starting with a letter.`);
    const taken = new Set([...usedNames(a), ...a.data.map((d) => d.name), ...definedNames(a)]);
    if ([...taken].some((n) => n.toLowerCase() === to.toLowerCase() && n.toLowerCase() !== from.toLowerCase())) return say(`The name ${to} is already used. Pick another name.`);
    commit(renameEverywhere(a, from, to));
    cmd('rename', `${from}>${to}`);
    if (screenName === from) setScreenName(to);
    setSel((s) => (s.k !== 'app' && s.name === from ? { ...s, name: to } : s));
  };

  const move = (name: string, patch: Partial<Pick<Ctrl, 'x' | 'y' | 'w' | 'h'>>, done: boolean) => {
    if (done) return cmd('move', name);
    editCtrl(name, (c) => ({ ...c, ...patch }), !moving.current);
    moving.current = true;
  };
  const moving = useRef(false);
  useEffect(() => {
    const up = () => (moving.current = false);
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  }, []);

  /** Use a control (Alt + click in Studio, or a tap in Preview): run its OnSelect. */
  const act = (f: Fx, runtime: Runtime, c: Ctrl, row: FxRec | null, gallery: Ctrl | null, inPreview: boolean) => {
    const before = runtime.screen;
    try {
      if (gallery && row) {
        const rows = f.items(gallery);
        runtime.gal[gallery.name] = f.rowKey(row, rows.indexOf(row));
      }
      // A control in a gallery row with no OnSelect of its own passes the tap to the gallery.
      const target = c.props.OnSelect?.trim() ? c : (gallery ?? c);
      const src = target.props.OnSelect;
      if (src?.trim()) {
        const x = findCtrl(f.app, target.name);
        f.run(src, { screen: x?.screen.name ?? runtime.screen, row: row ?? null, self: target.name, parent: gallery && target !== gallery ? gallery.name : null });
      }
    } catch (e) {
      say(e instanceof Error ? e.message : String(e));
    }
    if (f.app.list !== aRef.current.list) onChange({ ...aRef.current, list: f.app.list }, false);
    if (runtime.screen !== before) {
      if (inPreview) cmd('previewNav', runtime.screen);
      else setScreenName(runtime.screen);
    }
    if (inPreview) cmd('tap', c.name);
    rerender();
  };

  const onInput = (runtime: Runtime, name: string, v: FxVal) => {
    runtime.inputs[name] = v;
    rerender();
  };

  // Notifications go away after a few seconds, as in Power Apps.
  const noticeMsg = (playing ?? rt.current).notice?.msg;
  useEffect(() => {
    if (!noticeMsg) return;
    const t = window.setTimeout(() => {
      if (playing) playing.notice = null;
      rt.current.notice = null;
      rerender();
    }, 5000);
    return () => window.clearTimeout(t);
  }, [noticeMsg, playing]);

  const startPreview = () => {
    commitDraft();
    const r = newRuntime(aRef.current);
    r.screen = screen?.name ?? r.screen;
    setPlaying(r);
    cmd('preview', r.screen);
  };
  const stopPreview = () => {
    if (playing) cmd('previewExit', playing.screen);
    setPlaying(null);
  };

  const save = (name?: string) => {
    const a = aRef.current;
    const n = latest(a) + 1;
    onChange({ ...a, name: name ?? a.name, versions: [...a.versions, { n, when: nowText() }], unsaved: false }, false);
    cmd('save', name ?? a.name);
    setDialog(null);
    say(`Saved as version ${n}. Only you and co-owners see it until you publish.`);
  };
  const run = (name: string) => {
    commitDraft();
    setMenu(null);
    const a = aRef.current;
    switch (name) {
      case 'save':
        return a.versions.length ? save() : setDialog('save');
      case 'publish':
        if (!a.versions.length) return say('Save the app first, then publish it.');
        if (a.unsaved) return say('You have changes that aren’t saved. Save first (Ctrl + S), then publish.');
        return setDialog('publish');
      case 'teams':
        if (a.live === null) return say('Publish the app first: only a published app can go in Teams.');
        return setDialog('teams');
      case 'share':
        if (!a.versions.length) return say('Save the app first, then share it.');
        return setDialog('share');
      case 'checker':
        setRight((r) => (r === 'checker' ? 'props' : 'checker'));
        return cmd('checker');
      case 'sharepoint':
        cmd('sharepoint');
        return setMode('sharepoint');
    }
  };

  const addData = (kind: SourceKind, name: string) => {
    const a = aRef.current;
    setDialog(null);
    if (a.data.some((d) => d.name === name)) return say(`${name} is already in the app. To pick up new columns, use Refresh in the Data pane.`);
    commit({ ...a, data: [...a.data, { name, kind, cols: kind === 'sharepoint' ? a.list.cols.map((c) => c.name) : undefined }] });
    cmd('addData', name);
    setPane('data');
  };
  const refresh = (name: string) => {
    const a = aRef.current;
    commit({ ...a, data: a.data.map((d) => (d.name === name && d.kind === 'sharepoint' ? { ...d, cols: a.list.cols.map((c) => c.name) } : d)) });
    cmd('refresh', name);
    say(`${name} refreshed: the app now knows the list’s current columns.`);
    setMenu(null);
  };

  const onKey = (e: React.KeyboardEvent | KeyboardEvent) => {
    const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable=true]');
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 's') return (e.preventDefault(), run('save'));
    if (playing) {
      if (e.key === 'Escape') return (e.preventDefault(), stopPreview());
      return;
    }
    if (e.key === 'F5') return (e.preventDefault(), startPreview());
    if (typing || mode !== 'studio') return;
    if (mod && e.key.toLowerCase() === 'z') return (e.preventDefault(), onUndo());
    if (mod && e.key.toLowerCase() === 'y') return (e.preventDefault(), onRedo());
    if (e.key === 'Delete' && sel.k === 'ctrl' && selCtrl) return (e.preventDefault(), remove(sel.name));
    if (e.key === 'Escape') setMenu(null);
  };

  // Shortcuts also work when focus is on the page itself (after a click on the canvas or a pane).
  const keyRef = useRef(onKey);
  keyRef.current = onKey;
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (rootRef.current?.contains(t)) return;
      if (t && t !== document.body && t.closest('input, textarea, select, button, a, [contenteditable=true], .dlg-overlay')) return;
      keyRef.current(e);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  /* ---------------------------------------------------------------- command bar */

  const nIssues = issues.length;
  const bar = (
    <div className="ribbon pa-cmdbar" role="toolbar" aria-label="Command bar">
      <div className="pa-cmd-top">
        <span className="pa-brand">
          <AppsListRegular /> Power Apps
        </span>
        <span className="pa-title" title={title}>
          <b>{app.name}</b>
          <span>{app.unsaved ? ' • Unsaved changes' : app.versions.length ? ` • Saved (version ${latest(app)})` : ' • Not saved'}</span>
          {app.live !== null && <span className="pa-live-tag">Live: version {app.live}</span>}
        </span>
        <span className="bi-top-gap" />
        <button type="button" className="pa-cbtn" onMouseDown={keepFocus} onClick={() => run('sharepoint')} title="Open the Gemba Walk SharePoint site">
          SharePoint ↗
        </button>
      </div>
      {mode === 'studio' ? (
        <div className="pa-cmd-row">
          <button type="button" className="pa-cbtn" title="Undo (Ctrl + Z)" aria-label="Undo" disabled={!canUndo} onMouseDown={keepFocus} onClick={onUndo}>
            <ArrowUndoRegular />
          </button>
          <button type="button" className="pa-cbtn" title="Redo (Ctrl + Y)" aria-label="Redo" disabled={!canRedo} onMouseDown={keepFocus} onClick={onRedo}>
            <ArrowRedoRegular />
          </button>
          <span className="pa-sep" />
          <MenuButton id="insert" icon={<AddRegular />} label="Insert" menu={menu} setMenu={setMenu}>
            {INSERT.map((i) => (
              <button key={i.type} type="button" role="menuitem" onClick={() => insert(i.type)}>
                <b>{CTRL_NAMES[i.type]}</b>
                <small>{i.note}</small>
              </button>
            ))}
          </MenuButton>
          <button type="button" className="pa-cbtn" onMouseDown={keepFocus} onClick={() => setDialog('addData')}>
            <DatabaseRegular /> Add data
          </button>
          <MenuButton id="screen" icon={<DocumentRegular />} label="New screen" menu={menu} setMenu={setMenu}>
            <button type="button" role="menuitem" onClick={newScreen}>
              <b>Blank</b>
              <small>An empty screen</small>
            </button>
          </MenuButton>
          <MenuButton id="theme" icon={<ColorRegular />} label="Theme" menu={menu} setMenu={setMenu}>
            {Object.entries(THEMES).map(([n, t]) => (
              <button key={n} type="button" role="menuitemradio" aria-checked={app.theme === n} onClick={() => (commit({ ...aRef.current, theme: n }), cmd('theme', n), setMenu(null))}>
                <span className="pa-swatch" style={{ background: t.primary }} />
                <b>{n}</b>
              </button>
            ))}
          </MenuButton>
          <button type="button" className="pa-cbtn" onMouseDown={keepFocus} onClick={() => (setDialog('settings'), cmd('settings'))}>
            <SettingsRegular /> Settings
          </button>
          <span className="bi-top-gap" />
          <button type="button" className={`pa-cbtn ${right === 'checker' ? 'on' : ''}`} onMouseDown={keepFocus} onClick={() => run('checker')} title="App checker" aria-label={`App checker${nIssues ? `: ${nIssues} issues` : ''}`}>
            <StethoscopeRegular />
            {nIssues > 0 && <span className={`pa-badge ${errorCtrls.size ? 'err' : ''}`}>{nIssues}</span>}
          </button>
          <button type="button" className="pa-cbtn" onMouseDown={keepFocus} onClick={startPreview} title="Preview the app (F5)" aria-label="Preview">
            <PlayRegular />
          </button>
          <MenuButton id="save" icon={<SaveRegular />} label="Save" menu={menu} setMenu={setMenu}>
            <button type="button" role="menuitem" onClick={() => run('save')}>
              <b>Save</b>
              <small>Ctrl + S</small>
            </button>
            <button type="button" role="menuitem" onClick={() => (setDialog('saveAs'), setMenu(null))}>
              <b>Save as</b>
            </button>
            <button type="button" role="menuitem" onClick={() => (setDialog('versions'), cmd('versions'), setMenu(null))}>
              <b>See all versions</b>
            </button>
          </MenuButton>
          <MenuButton id="publish" icon={<ArrowUploadRegular />} label="Publish" menu={menu} setMenu={setMenu}>
            <button type="button" role="menuitem" onClick={() => run('publish')}>
              <b>Publish</b>
              <small>Make the saved version live</small>
            </button>
            <button type="button" role="menuitem" onClick={() => run('teams')}>
              <b>Add to Teams</b>
            </button>
          </MenuButton>
          <button type="button" className="pa-cbtn primary" onMouseDown={keepFocus} onClick={() => run('share')}>
            <PeopleRegular /> Share
          </button>
        </div>
      ) : (
        <div className="pa-cmd-row">
          <span className="bi-muted">SharePoint: the {LIST} list on the Gemba Walk site.</span>
        </div>
      )}
    </div>
  );

  /* ---------------------------------------------------------------- panes */

  const treeItem = (name: string, label: React.ReactNode, s: Sel, depth: number, opts: { kids?: React.ReactNode; canDelete?: boolean; canRename?: boolean } = {}) => {
    const on = s.k === 'app' ? sel.k === 'app' : sel.k === s.k && sel.name === s.name;
    const hasKids = !!opts.kids;
    const isOpen = open[name] ?? (s.k === 'screen' ? name === screen?.name : false);
    return (
      <li key={name}>
        <div className={`pa-tree-row ${on ? 'on' : ''}`} style={{ paddingLeft: 6 + depth * 14 }}>
          {hasKids ? (
            <button type="button" className="pa-twisty" aria-label={isOpen ? `Collapse ${name}` : `Expand ${name}`} onClick={() => setOpen((o) => ({ ...o, [name]: !isOpen }))}>
              {isOpen ? <ChevronDownRegular /> : <ChevronRightRegular />}
            </button>
          ) : (
            <span className="pa-twisty" />
          )}
          {renaming === name ? (
            <input
              className="pa-rename"
              autoFocus
              defaultValue={name}
              aria-label={`New name for ${name}`}
              onBlur={(e) => rename(name, e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') rename(name, (e.target as HTMLInputElement).value);
                if (e.key === 'Escape') setRenaming(null);
              }}
            />
          ) : (
            <button type="button" className="pa-tree-name" onClick={() => select(s)} onDoubleClick={() => opts.canRename !== false && s.k !== 'app' && setRenaming(name)} title={opts.canRename !== false && s.k !== 'app' ? 'Double-click to rename' : undefined}>
              {label}
            </button>
          )}
          {s.k !== 'app' && opts.canRename !== false && (
            <div className="pa-menu-wrap">
              <button type="button" className="pa-more" aria-label={`More options for ${name}`} onClick={() => setMenu(menu === `t:${name}` ? null : `t:${name}`)}>
                <MoreHorizontalRegular />
              </button>
              {menu === `t:${name}` && (
                <ul className="pa-menu right" role="menu">
                  <li>
                    <button type="button" role="menuitem" onClick={() => (setRenaming(name), setMenu(null))}>
                      Rename
                    </button>
                  </li>
                  {s.k === 'screen' && (
                    <li>
                      <button type="button" role="menuitem" onClick={() => moveScreen(name, -1)}>
                        Move up
                      </button>
                    </li>
                  )}
                  {s.k === 'screen' && (
                    <li>
                      <button type="button" role="menuitem" onClick={() => moveScreen(name, 1)}>
                        Move down
                      </button>
                    </li>
                  )}
                  {opts.canDelete !== false && (
                    <li>
                      <button type="button" role="menuitem" onClick={() => (setMenu(null), remove(name))}>
                        Delete
                      </button>
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>
        {hasKids && isOpen && <ul>{opts.kids}</ul>}
      </li>
    );
  };
  const moveScreen = (name: string, d: number) => {
    setMenu(null);
    const a = aRef.current;
    const i = a.screens.findIndex((s) => s.name === name);
    const j = i + d;
    if (i < 0 || j < 0 || j >= a.screens.length) return;
    const screens = a.screens.slice();
    [screens[i], screens[j]] = [screens[j], screens[i]];
    commit({ ...a, screens });
    cmd('moveScreen', `${name}:${j}`);
  };
  const ctrlIcon = (t: CtrlType) => (t === 'icon' ? ICON_EL.Add : t === 'gallery' ? <AppsListRegular /> : t === 'form' ? <DocumentRegular /> : <TextboxRegular />);
  const ctrlTree = (c: Ctrl, depth: number): React.ReactNode =>
    treeItem(
      c.name,
      <>
        {ctrlIcon(c.type)} {c.name}
        {errorCtrls.has(c.name) && <ErrorCircleRegular className="pa-tree-err" />}
      </>,
      { k: 'ctrl', name: c.name },
      depth,
      {
        kids:
          c.children?.length || c.cards?.length
            ? [
                ...(c.children ?? []).map((k) => ctrlTree(k, depth + 1)),
                ...(c.cards ?? []).map((k) =>
                  treeItem(
                    k.input,
                    <>
                      <TextboxRegular /> {k.input} <small className="bi-muted">({k.card})</small>
                    </>,
                    { k: 'ctrl', name: k.input },
                    depth + 1,
                    { canDelete: false },
                  ),
                ),
              ]
            : undefined,
      },
    );

  const treePane = (
    <div className="pa-pane-body">
      <div className="pa-pane-head">
        <h3>Tree view</h3>
        <button type="button" className="pa-cbtn" onClick={newScreen} title="New screen">
          <AddRegular /> New screen
        </button>
      </div>
      <ul className="pa-tree">
        {treeItem('App', <>App</>, { k: 'app' }, 0)}
        {app.screens.map((s) =>
          treeItem(
            s.name,
            <>
              <DocumentRegular /> {s.name}
            </>,
            { k: 'screen', name: s.name },
            0,
            { kids: s.ctrls.length ? s.ctrls.slice().reverse().map((c) => ctrlTree(c, 1)) : undefined },
          ),
        )}
      </ul>
    </div>
  );

  const insertPane = (
    <div className="pa-pane-body">
      <div className="pa-pane-head">
        <h3>Insert</h3>
      </div>
      <p className="bi-muted small">{selCtrl && (selCtrl.ctrl.type === 'gallery' || selCtrl.parent) ? `Labels, buttons, icons and rectangles go into ${selCtrl.parent?.name ?? selCtrl.ctrl.name}’s template.` : `Controls go on ${screen?.name}.`}</p>
      <ul className="pa-insert">
        {INSERT.map((i) => (
          <li key={i.type}>
            <button type="button" onClick={() => insert(i.type)}>
              {ctrlIcon(i.type)}
              <span>
                <b>{CTRL_NAMES[i.type]}</b>
                <small>{i.note}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  const dataPane = (
    <div className="pa-pane-body">
      <div className="pa-pane-head">
        <h3>Data</h3>
        <button type="button" className="pa-cbtn" onClick={() => setDialog('addData')}>
          <AddRegular /> Add data
        </button>
      </div>
      {app.data.length === 0 && <p className="bi-muted">No data yet. Add data to connect the app to a SharePoint list or another source.</p>}
      <ul className="pa-tree">
        {app.data.map((d) => {
          const cols = d.kind === 'sharepoint' ? app.list.cols.filter((c) => !d.cols || d.cols.includes(c.name)) : [];
          const isOpen = open[`d:${d.name}`];
          return (
            <li key={d.name}>
              <div className="pa-tree-row">
                {cols.length ? (
                  <button type="button" className="pa-twisty" aria-label={isOpen ? `Collapse ${d.name}` : `Expand ${d.name}`} onClick={() => setOpen((o) => ({ ...o, [`d:${d.name}`]: !isOpen }))}>
                    {isOpen ? <ChevronDownRegular /> : <ChevronRightRegular />}
                  </button>
                ) : (
                  <span className="pa-twisty" />
                )}
                <span className="pa-tree-name">
                  <DatabaseRegular /> {d.name}
                  {(d.kind === 'sql' || d.kind === 'dataverse') && <em className="pa-premium">Premium</em>}
                </span>
                <div className="pa-menu-wrap">
                  <button type="button" className="pa-more" aria-label={`More options for ${d.name}`} onClick={() => setMenu(menu === `d:${d.name}` ? null : `d:${d.name}`)}>
                    <MoreHorizontalRegular />
                  </button>
                  {menu === `d:${d.name}` && (
                    <ul className="pa-menu right" role="menu">
                      {d.kind === 'sharepoint' && (
                        <li>
                          <button type="button" role="menuitem" onClick={() => refresh(d.name)}>
                            <ArrowSyncRegular /> Refresh
                          </button>
                        </li>
                      )}
                      <li>
                        <button type="button" role="menuitem" onClick={() => (setMenu(null), commit({ ...aRef.current, data: aRef.current.data.filter((x) => x.name !== d.name) }), cmd('removeData', d.name))}>
                          <DeleteRegular /> Remove
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              </div>
              {isOpen && (
                <ul className="pa-cols">
                  {cols.map((c) => (
                    <li key={c.name}>
                      {c.name} <small className="bi-muted">{c.type}</small>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {app.data.some((d) => d.kind === 'sharepoint' && d.cols && app.list.cols.some((c) => !d.cols!.includes(c.name))) && (
        <p className="pa-warn-line">
          <WarningRegular /> The list has columns the app doesn’t know yet. Refresh {LIST} (… › Refresh).
        </p>
      )}
    </div>
  );

  const r0 = rt.current;
  const varsPane = (
    <div className="pa-pane-body">
      <div className="pa-pane-head">
        <h3>Variables</h3>
      </div>
      <h4 className="pa-h4">Global variables</h4>
      {Object.keys(r0.vars).length ? (
        Object.entries(r0.vars).map(([k, v]) => (
          <div key={k} className="pa-var">
            <b>{k}</b> <span>{preview(v)}</span>
          </div>
        ))
      ) : (
        <p className="bi-muted small">None yet. Set(varName, value) makes one.</p>
      )}
      <h4 className="pa-h4">Context variables</h4>
      {Object.entries(r0.locals).flatMap(([s, vs]) =>
        Object.entries(vs).map(([k, v]) => (
          <div key={`${s}.${k}`} className="pa-var">
            <b>{k}</b> <small className="bi-muted">{s}</small> <span>{preview(v)}</span>
          </div>
        )),
      )}
      {!Object.values(r0.locals).some((v) => Object.keys(v).length) && <p className="bi-muted small">None yet. UpdateContext({'{'} locName: value {'}'}) makes one for a screen.</p>}
      <h4 className="pa-h4">Collections</h4>
      {Object.keys(r0.cols).length ? (
        Object.entries(r0.cols).map(([k, v]) => (
          <div key={k} className="pa-var">
            <b>{k}</b> <span>{v.length.toLocaleString('en-US')} records</span>
          </div>
        ))
      ) : (
        <p className="bi-muted small">None yet. ClearCollect(colName, …) makes one.</p>
      )}
      {app.formulas.trim() && (
        <>
          <h4 className="pa-h4">Named formulas</h4>
          {app.formulas
            .split(';')
            .map((p) => p.split('=')[0].trim())
            .filter(Boolean)
            .map((n) => (
              <div key={n} className="pa-var">
                <b>{n}</b>
              </div>
            ))}
        </>
      )}
      <p className="bi-muted small">Values are from running the app in Studio (Alt + click a control to use it).</p>
    </div>
  );

  /* ---------------------------------------------------------------- properties */

  const advanced = (owner: Sel, list: string[], values: Record<string, string>) => (
    <div className="pa-adv">
      {list.map((p) => (
        <label key={p} className="bi-field">
          <span>
            {p}
            {isBehaviourProp(p) && <small className="bi-muted"> (behaviour)</small>}
          </span>
          <input
            key={`${selName}.${p}.${values[p] ?? ''}`}
            defaultValue={values[p] ?? ''}
            spellCheck={false}
            aria-label={`${p} formula`}
            onFocus={() => setProp(p)}
            onBlur={(e) => e.target.value !== (values[p] ?? '') && setFormula(owner, p, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
          />
        </label>
      ))}
    </div>
  );

  const pickSource = (c: Ctrl, src: string) => {
    if (c.type === 'gallery') {
      setFormula({ k: 'ctrl', name: c.name }, 'Items', src);
    } else if (c.type === 'form') {
      const a = aRef.current;
      editCtrl(c.name, (f) => ({ ...f, props: { ...f.props, DataSource: src }, cards: src && !(f.cards ?? []).length ? makeCards(a, fx.knownCols()) : f.cards }));
      cmd('formula', `${c.name}.DataSource=${src}`);
    }
  };

  const fieldsEditor = (c: Ctrl) => {
    const cols = fx.knownCols();
    const missing = cols.filter((k) => !(c.cards ?? []).some((x) => x.field === k.name));
    return (
      <div className="pa-fields">
        <h4 className="pa-h4">Fields</h4>
        {!c.props.DataSource?.trim() && <p className="bi-muted small">Pick a data source first.</p>}
        {(c.cards ?? []).map((k) => (
          <div key={k.card} className="pa-field-row">
            <span>{cols.find((x) => x.name === k.field)?.display ?? k.field}</span>
            <button
              type="button"
              className="pa-more"
              aria-label={`Remove field ${k.field}`}
              onClick={() => (editCtrl(c.name, (f) => ({ ...f, cards: (f.cards ?? []).filter((x) => x.card !== k.card) })), cmd('removeField', `${c.name}:${k.field}`))}
            >
              <DismissRegular />
            </button>
          </div>
        ))}
        {c.props.DataSource?.trim() && missing.length > 0 && (
          <div className="pa-menu-wrap">
            <button type="button" className="pa-cbtn" onClick={() => setMenu(menu === 'fields' ? null : 'fields')}>
              <AddRegular /> Add field
            </button>
            {menu === 'fields' && (
              <ul className="pa-menu" role="menu">
                {missing.map((k) => (
                  <li key={k.name}>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenu(null);
                        editCtrl(c.name, (f) => ({ ...f, cards: [...(f.cards ?? []), ...makeCards(aRef.current, [k])] }));
                        cmd('addField', `${c.name}:${k.name}`);
                      }}
                    >
                      {k.display}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  };

  const num = (label: string, v: number, set: (n: number) => void) => (
    <label className="pa-num-field">
      {label}
      <input
        key={`${selName}.${label}.${v}`}
        defaultValue={v}
        inputMode="numeric"
        aria-label={label}
        onBlur={(e) => {
          const n = Math.round(Number(e.target.value));
          if (Number.isFinite(n) && n !== v) set(n);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        }}
      />
    </label>
  );

  const propsPane = (() => {
    if (sel.k === 'app')
      return (
        <>
          <h3 className="pa-props-title">App</h3>
          {advanced({ k: 'app' }, PROP_ORDER.app, { OnStart: app.onStart, Formulas: app.formulas })}
          <p className="bi-muted small">OnStart runs when the app opens. Keep it light: every second here is a second people wait.</p>
        </>
      );
    if (sel.k === 'screen') {
      const s = app.screens.find((x) => x.name === sel.name);
      if (!s) return null;
      return (
        <>
          <h3 className="pa-props-title">
            {s.name} <small>Screen</small>
          </h3>
          {advanced({ k: 'screen', name: s.name }, PROP_ORDER.screen, s.props)}
        </>
      );
    }
    if (selCard) {
      const k = selCard.ctrl.cards!.find((x) => x.input === sel.name)!;
      return (
        <>
          <h3 className="pa-props-title">
            {k.input} <small>Card value · {selCard.ctrl.name}</small>
          </h3>
          <p className="bi-muted small">
            The input for the {k.field} field. In formulas, {k.input}.Value is what the user typed. Double-click it in the tree view to rename it.
          </p>
        </>
      );
    }
    if (!selCtrl) return <p className="bi-muted pad">Select a control to see its properties.</p>;
    const c = selCtrl.ctrl;
    const allProps = [...new Set([...PROP_ORDER[c.type], ...(CTRL_PROPS[c.type] ?? []).filter((p) => p in c.props)])];
    return (
      <>
        <h3 className="pa-props-title">
          {c.name} <small>{CTRL_NAMES[c.type]}</small>
        </h3>
        <div className="pa-tabs" role="tablist">
          {(['props', 'adv'] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={propTab === t} className={propTab === t ? 'on' : ''} onClick={() => setPropTab(t)}>
              {t === 'props' ? 'Properties' : 'Advanced'}
            </button>
          ))}
        </div>
        {propTab === 'adv' ? (
          advanced({ k: 'ctrl', name: c.name }, allProps, c.props)
        ) : (
          <div className="pa-props">
            {(c.type === 'gallery' || c.type === 'form') && (
              <label className="bi-field">
                Data source
                <select
                  value={(c.type === 'gallery' ? c.props.Items : c.props.DataSource)?.trim() === LIST ? LIST : (c.type === 'gallery' ? c.props.Items : c.props.DataSource)?.trim() ? '(formula)' : ''}
                  onChange={(e) => e.target.value !== '(formula)' && pickSource(c, e.target.value)}
                  aria-label="Data source"
                >
                  <option value="">None</option>
                  {app.data
                    .filter((d) => d.kind === 'sharepoint')
                    .map((d) => (
                      <option key={d.name}>{d.name}</option>
                    ))}
                  {(c.type === 'gallery' ? c.props.Items : c.props.DataSource)?.trim() && (c.type === 'gallery' ? c.props.Items : c.props.DataSource)?.trim() !== LIST && <option value="(formula)">(formula)</option>}
                </select>
              </label>
            )}
            {c.type === 'form' && fieldsEditor(c)}
            {c.type === 'icon' && (
              <label className="bi-field">
                Icon
                <select
                  value={/^Icon\.(\w+)$/.exec(c.props.Icon ?? '')?.[1] ?? ''}
                  onChange={(e) => setFormula({ k: 'ctrl', name: c.name }, 'Icon', `Icon.${e.target.value}`)}
                  aria-label="Icon"
                >
                  {ICON_PICKS.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </select>
              </label>
            )}
            {(c.type === 'label' || c.type === 'button') && (
              <label className="bi-field">
                Text
                <input
                  key={`${c.name}.Text.${c.props.Text}`}
                  defaultValue={/^"([^"]*)"$/.test(c.props.Text ?? '') ? c.props.Text.slice(1, -1) : ''}
                  placeholder={/^"([^"]*)"$/.test(c.props.Text ?? '') ? '' : 'A formula: edit it in the formula bar'}
                  disabled={!/^"([^"]*)"$/.test(c.props.Text ?? '') && !!c.props.Text?.trim()}
                  aria-label="Text"
                  onBlur={(e) => {
                    const v = `"${e.target.value.replace(/"/g, '""')}"`;
                    if (v !== c.props.Text) setFormula({ k: 'ctrl', name: c.name }, 'Text', v);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  }}
                />
              </label>
            )}
            <div className="pa-xywh">
              {num('X', c.x, (n) => editCtrl(c.name, (k) => ({ ...k, x: n })))}
              {num('Y', c.y, (n) => editCtrl(c.name, (k) => ({ ...k, y: n })))}
              {num('Width', c.w, (n) => editCtrl(c.name, (k) => ({ ...k, w: Math.max(4, n) })))}
              {num('Height', c.h, (n) => editCtrl(c.name, (k) => ({ ...k, h: Math.max(2, n) })))}
            </div>
            <p className="bi-muted small">Use the formula bar for any property, or the Advanced tab to see them all.</p>
          </div>
        )}
      </>
    );
  })();

  const checkerPane = (
    <>
      <div className="pa-pane-head">
        <h3>App checker</h3>
        <button type="button" className="pa-more" aria-label="Close App checker" onClick={() => setRight('props')}>
          <DismissRegular />
        </button>
      </div>
      {issues.length === 0 && <p className="bi-muted pad">No issues found. Nice work.</p>}
      {(
        [
          ['error', 'Formulas', <ErrorCircleRegular key="e" />],
          ['warning', 'Performance', <WarningRegular key="w" />],
          ['accessibility', 'Accessibility', <AccessibilityRegular key="a" />],
        ] as const
      ).map(([kind, label, icon]) => {
        const list = issues.filter((i) => i.kind === kind);
        if (!list.length) return null;
        return (
          <section key={kind} className={`pa-issues ${kind}`}>
            <h4 className="pa-h4">
              {icon} {label} ({list.length})
            </h4>
            {list.map((i, n) => (
              <button
                key={n}
                type="button"
                className="pa-issue"
                onClick={() => {
                  if (i.owner === 'App') select({ k: 'app' }, i.prop);
                  else if (app.screens.some((s) => s.name === i.owner)) select({ k: 'screen', name: i.owner }, i.prop);
                  else select({ k: 'ctrl', name: i.owner }, i.prop);
                  setRight('checker');
                }}
              >
                <b>
                  {i.owner}.{i.prop}
                </b>
                <span>{msgIn(lang, i.msg)}</span>
              </button>
            ))}
          </section>
        );
      })}
    </>
  );

  /* ---------------------------------------------------------------- canvas */

  const size = screenSize(app);
  const scale = Math.max(0.2, Math.min(1, (box.h - 36) / size.h, (box.w - 24) / size.w));
  const canvas = screen && (
    <div className="pa-canvas" ref={canvasBox} onClick={() => select({ k: 'screen', name: screen.name })}>
      <div className="pa-device" style={{ width: size.w * scale, height: size.h * scale }}>
        <PaCanvas
          app={app}
          fx={fx}
          screen={screen}
          play={false}
          scale={scale}
          sel={sel.k === 'ctrl' ? sel.name : null}
          errors={errorCtrls}
          onSelect={(n) => (n ? select({ k: 'ctrl', name: n }) : select({ k: 'screen', name: screen.name }))}
          onMove={move}
          onAct={(c, row, g) => act(fx, rt.current, c, row, g, false)}
          onInput={(n, v) => onInput(rt.current, n, v)}
          onDismissNotice={() => ((rt.current.notice = null), rerender())}
        />
      </div>
      <div className="pa-canvas-foot">
        {screen.name} · {Math.round(scale * 100)}% · Alt + click to use a control
      </div>
    </div>
  );

  const previewFx = useMemo(() => {
    if (!playing) return null;
    const f = new Fx(app, playing);
    try {
      f.start();
    } catch (e) {
      say(e instanceof Error ? e.message : String(e));
    }
    return f;
  }, [app, playing]); // eslint-disable-line react-hooks/exhaustive-deps
  const pScreen = playing && (app.screens.find((s) => s.name === playing.screen) ?? app.screens[0]);
  const pScale = Math.min(1, (window.innerHeight - 90) / size.h, (window.innerWidth - 80) / size.w);
  const previewUi = playing && previewFx && pScreen && (
    <div className="pa-preview" role="dialog" aria-label="Preview">
      <button type="button" className="pa-preview-x" aria-label="Close preview (Esc)" title="Close preview (Esc)" onClick={stopPreview}>
        <DismissRegular />
      </button>
      <div className="pa-device play" style={{ width: size.w * pScale, height: size.h * pScale }}>
        <PaCanvas
          app={app}
          fx={previewFx}
          screen={pScreen}
          play
          scale={pScale}
          onAct={(c, row, g) => act(previewFx, playing, c, row, g, true)}
          onInput={(n, v) => onInput(playing, n, v)}
          onDismissNotice={() => ((playing.notice = null), rerender())}
        />
      </div>
    </div>
  );

  /* ---------------------------------------------------------------- dialogs */

  const dialogs = (
    <>
      {dialog === 'addData' && <AddDataDialog app={app} onAdd={addData} onClose={() => setDialog(null)} />}
      {(dialog === 'save' || dialog === 'saveAs') && <SaveDialog app={app} title={dialog === 'saveAs' ? 'Save as' : 'Save'} onSave={(n) => save(n)} onClose={() => setDialog(null)} />}
      {dialog === 'publish' && (
        <PublishDialog
          app={app}
          onClose={() => setDialog(null)}
          onPublish={() => {
            onChange({ ...aRef.current, live: latest(aRef.current) }, false);
            cmd('publish', String(latest(aRef.current)));
            setDialog(null);
            say(`Version ${latest(aRef.current)} is live. Everyone the app is shared with gets it next time they open it.`);
          }}
        />
      )}
      {dialog === 'versions' && (
        <VersionsDialog
          app={app}
          onClose={() => setDialog(null)}
          onPublish={(n) => {
            onChange({ ...aRef.current, live: n }, false);
            cmd('publish', String(n));
            say(`Version ${n} is live.`);
          }}
        />
      )}
      {dialog === 'share' && (
        <ShareDialog
          app={app}
          onClose={() => setDialog(null)}
          onRemove={(who) => {
            onChange({ ...aRef.current, shares: aRef.current.shares.filter((s) => s.who !== who) }, false);
            cmd('unshare', who);
          }}
          onShare={(list, invite) => {
            const a = aRef.current;
            onChange({ ...a, shares: [...a.shares.filter((s) => !list.some((x) => x.who === s.who)), ...list], invited: a.invited || invite }, false);
            cmd('share', list.map((s) => `${s.who}:${s.role}`).join(','));
            setDialog(null);
            const who = list.map((s) => s.who).join(', ');
            say(invite ? `Shared with ${who}. They’ll get an email with a link.` : `Shared with ${who}.`);
          }}
        />
      )}
      {dialog === 'teams' && (
        <TeamsDialog
          onClose={() => setDialog(null)}
          onAdd={(where) => {
            onChange({ ...aRef.current, teams: where }, false);
            cmd('teams', where);
            setDialog(null);
            say(`Added to Teams: ${where}.`);
          }}
        />
      )}
      {dialog === 'settings' && (
        <SettingsDialog
          app={app}
          onClose={() => setDialog(null)}
          onSave={(p) => {
            commit({ ...aRef.current, ...p });
            cmd('settingsSave', `${p.name}|${p.rowLimit}`);
            setDialog(null);
          }}
        />
      )}
    </>
  );

  const PANES: [Pane, React.ReactNode, string][] = [
    ['tree', <AppsListRegular key="t" />, 'Tree view'],
    ['insert', <AddRegular key="i" />, 'Insert'],
    ['data', <DatabaseRegular key="d" />, 'Data'],
    ['vars', <BracesVariableRegular key="v" />, 'Variables'],
  ];

  const ui = (
    <div className="wd pa" ref={rootRef} onKeyDown={onKey} tabIndex={-1}>
      {ribbonHost ? null : bar}
      {mode === 'sharepoint' ? (
        <PaSharePoint
          list={app.list}
          onList={(l, u) => onChange({ ...aRef.current, list: l }, u)}
          cmd={cmd}
          say={say}
          onBack={() => (setMode('studio'), cmd('studio'))}
        />
      ) : (
        <>
          {formulaBar}
          <div className="wd-main pa-main">
            <nav className="pa-rail" aria-label="Authoring panes">
              {PANES.map(([p, icon, label]) => (
                <button key={p} type="button" className={pane === p ? 'on' : ''} aria-pressed={pane === p} title={label} aria-label={label} onClick={() => (setPane(p), cmd('pane', p))}>
                  {icon}
                </button>
              ))}
              <button type="button" title="Formulas: select App in the tree view" aria-label="App formulas" onClick={() => (setPane('tree'), select({ k: 'app' }))}>
                <MathFormulaRegular />
              </button>
            </nav>
            <aside className="pa-left" aria-label={PANES.find((p) => p[0] === pane)?.[2]}>
              {pane === 'tree' ? treePane : pane === 'insert' ? insertPane : pane === 'data' ? dataPane : varsPane}
            </aside>
            {canvas}
            <aside className="pa-right" aria-label={right === 'checker' ? 'App checker' : 'Properties'}>
              {right === 'checker' ? checkerPane : propsPane}
            </aside>
          </div>
        </>
      )}
      {toast && (
        <div className="pa-toast" role="status">
          {msgIn(lang, toast)}
        </div>
      )}
      {previewUi}
      {dialogs}
    </div>
  );

  return (
    <>
      {ribbonHost ? createPortal(bar, ribbonHost) : null}
      {ui}
    </>
  );
}

function MenuButton({ id, icon, label, menu, setMenu, children }: { id: string; icon: React.ReactNode; label: string; menu: string | null; setMenu: (m: string | null) => void; children: React.ReactNode }) {
  const isOpen = menu === id;
  return (
    <div className="pa-menu-wrap">
      <button type="button" className={`pa-cbtn ${isOpen ? 'on' : ''}`} aria-haspopup="menu" aria-expanded={isOpen} onMouseDown={keepFocus} onClick={() => setMenu(isOpen ? null : id)}>
        {icon} {label} <ChevronDownRegular className="pa-caret" />
      </button>
      {isOpen && (
        <div className="pa-menu big" role="menu">
          {children}
        </div>
      )}
    </div>
  );
}
