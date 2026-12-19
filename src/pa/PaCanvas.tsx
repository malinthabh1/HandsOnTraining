/**
 * Draws one screen of the app: every control, with its formulas evaluated. The same view is the
 * Studio canvas (select, move, resize; Alt + click to use a control) and the running app in Preview.
 */
import { useRef } from 'react';
import type React from 'react';
import {
  AddRegular,
  ArrowLeftRegular,
  ArrowSortRegular,
  CalendarLtrRegular,
  CheckmarkRegular,
  ChevronDownRegular,
  ChevronLeftRegular,
  ChevronRightRegular,
  DeleteRegular,
  DismissRegular,
  EditRegular,
  FilterRegular,
  HomeRegular,
  InfoRegular,
  PersonRegular,
  SaveRegular,
  SearchRegular,
  WarningRegular,
} from '@fluentui/react-icons';
import { blank, colorOf, toBool, isDate, isEnum, isTab, toText, toNum, fmtDate, type Fx, type FxRec, type FxVal } from './fx';
import { screenSize, THEMES, type Ctrl, type PaApp, type Screen } from './model';

export type CanvasSel = string | null;

export const ICON_EL: Record<string, React.ReactNode> = {
  Add: <AddRegular />,
  ChevronRight: <ChevronRightRegular />,
  ChevronLeft: <ChevronLeftRegular />,
  ArrowLeft: <ArrowLeftRegular />,
  Cancel: <DismissRegular />,
  Check: <CheckmarkRegular />,
  Edit: <EditRegular />,
  Trash: <DeleteRegular />,
  Search: <SearchRegular />,
  Save: <SaveRegular />,
  Information: <InfoRegular />,
  Filter: <FilterRegular />,
  Sort: <ArrowSortRegular />,
  Home: <HomeRegular />,
  Person: <PersonRegular />,
  Warning: <WarningRegular />,
};

interface Props {
  app: PaApp;
  fx: Fx;
  screen: Screen;
  play: boolean;
  scale: number;
  sel?: CanvasSel;
  /** Controls with formula errors: a red mark in Studio */
  errors?: Set<string>;
  onSelect?: (name: string | null) => void;
  onMove?: (name: string, patch: Partial<Pick<Ctrl, 'x' | 'y' | 'w' | 'h'>>, done: boolean) => void;
  /** Use a control: run its OnSelect (gallery: pick the row first) */
  onAct?: (c: Ctrl, row: FxRec | null, gallery: Ctrl | null) => void;
  onInput?: (name: string, v: FxVal, c: Ctrl) => void;
  onDismissNotice?: () => void;
}

/** Evaluate without letting an error stop the drawing. */
function safe(fx: Fx, c: string, prop: string, row?: FxRec | null): FxVal {
  try {
    return fx.prop(c, prop, row);
  } catch {
    return null;
  }
}
const textOf = (v: FxVal) => {
  try {
    return toText(v);
  } catch {
    return '';
  }
};
const numOf = (v: FxVal, d: number) => {
  try {
    return blank(v) ? d : toNum(v);
  } catch {
    return d;
  }
};
const visible = (fx: Fx, c: Ctrl, row?: FxRec | null) => {
  if (!c.props.Visible?.trim()) return true;
  try {
    return toBool(safe(fx, c.name, 'Visible', row));
  } catch {
    return true;
  }
};
const disabled = (fx: Fx, c: Ctrl, row?: FxRec | null) => {
  const v = safe(fx, c.name, 'DisplayMode', row);
  return isEnum(v, 'DisplayMode') && v.v !== 'Edit';
};
const weight = (v: FxVal) => (isEnum(v, 'FontWeight') ? ({ Normal: 400, Semibold: 600, Bold: 700 } as Record<string, number>)[v.v] : 400);

export default function PaCanvas({ app, fx, screen, play, scale, sel, errors, onSelect, onMove, onAct, onInput, onDismissNotice }: Props) {
  const size = screenSize(app);
  const theme = THEMES[app.theme] ?? THEMES.Steel;
  const drag = useRef<{ name: string; kind: 'move' | 'size'; sx: number; sy: number; c: Ctrl; moved: boolean } | null>(null);

  const startDrag = (e: React.PointerEvent, c: Ctrl, kind: 'move' | 'size') => {
    if (play || e.button !== 0 || e.altKey) return;
    e.stopPropagation();
    onSelect?.(c.name);
    drag.current = { name: c.name, kind, sx: e.clientX, sy: e.clientY, c, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const moveDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = Math.round((e.clientX - d.sx) / scale / 4) * 4;
    const dy = Math.round((e.clientY - d.sy) / scale / 4) * 4;
    if (!d.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    d.moved = true;
    if (d.kind === 'move') onMove?.(d.name, { x: Math.max(-d.c.w + 20, Math.min(size.w - 20, d.c.x + dx)), y: Math.max(0, Math.min(size.h - 20, d.c.y + dy)) }, false);
    else onMove?.(d.name, { w: Math.max(16, d.c.w + dx), h: Math.max(2, d.c.h + dy) }, false);
  };
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) onMove?.(d.name, {}, true);
  };

  let screenFill = '#ffffff';
  try {
    screenFill = colorOf(fx.screenProp(screen, 'Fill')) ?? '#ffffff';
  } catch {
    /* keep white */
  }

  const click = (e: React.MouseEvent, c: Ctrl, row: FxRec | null, gallery: Ctrl | null) => {
    e.stopPropagation();
    if (play || e.altKey) {
      if (disabled(fx, c, row)) return;
      onAct?.(c, row, gallery);
    }
  };

  const box = (c: Ctrl, inner: React.ReactNode, row: FxRec | null, gallery: Ctrl | null, extra?: React.CSSProperties) => {
    const isSel = !play && sel === c.name && (!gallery || row === null || row === firstRow(gallery));
    return (
      <div
        key={c.id + (row ? `-${row.id ?? ''}` : '')}
        className={`pa-ctrl pa-${c.type} ${isSel ? 'sel' : ''} ${errors?.has(c.name) && !play ? 'err' : ''}`}
        style={{ left: c.x, top: c.y, width: c.w, height: c.h, ...extra }}
        data-name={c.name}
        onPointerDown={(e) => {
          if (gallery && row && row !== firstRow(gallery) && !play) return;
          startDrag(e, c, 'move');
        }}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onClick={(e) => {
          if (!play && !e.altKey && gallery && row && row !== firstRow(gallery)) {
            e.stopPropagation();
            return onSelect?.(gallery.name);
          }
          click(e, c, row, gallery);
        }}
      >
        {inner}
        {isSel && <span className="pa-handle" onPointerDown={(e) => startDrag(e, c, 'size')} onPointerMove={moveDrag} onPointerUp={endDrag} />}
        {errors?.has(c.name) && !play && (
          <span className="pa-err-mark" title="This control has a formula error. Open App checker to see it.">
            ✕
          </span>
        )}
      </div>
    );
  };

  const firstRows = new Map<string, FxRec | null>();
  const firstRow = (g: Ctrl) => firstRows.get(g.name) ?? null;

  const render = (c: Ctrl, row: FxRec | null, gallery: Ctrl | null): React.ReactNode => {
    if (!visible(fx, c, row) && (play || !(sel === c.name))) return null;
    const color = colorOf(safe(fx, c.name, 'Color', row));
    const bg = colorOf(safe(fx, c.name, 'Fill', row));
    switch (c.type) {
      case 'label': {
        const size = numOf(safe(fx, c.name, 'Size', row), 21);
        return box(c, <span>{textOf(safe(fx, c.name, 'Text', row))}</span>, row, gallery, { color: color ?? '#242424', background: bg ?? 'transparent', fontSize: size * 1.3, fontWeight: weight(safe(fx, c.name, 'FontWeight', row)) });
      }
      case 'button': {
        const off = disabled(fx, c, row);
        return box(c, <span>{textOf(safe(fx, c.name, 'Text', row))}</span>, row, gallery, { background: off ? '#e0e0e0' : (bg ?? theme.primary), color: off ? '#a0a0a0' : (color ?? '#ffffff') });
      }
      case 'icon': {
        const ic = safe(fx, c.name, 'Icon', row);
        const name = isEnum(ic, 'Icon') ? ic.v : 'Add';
        const label = textOf(safe(fx, c.name, 'AccessibleLabel', row));
        return box(
          c,
          <span className="pa-icon" role={play ? 'button' : undefined} aria-label={label || undefined}>
            {ICON_EL[name] ?? ICON_EL.Add}
          </span>,
          row,
          gallery,
          { color: color ?? theme.primary },
        );
      }
      case 'rect':
        return box(c, null, row, gallery, { background: bg ?? theme.primary });
      case 'textInput': {
        const v = textOf(safe(fx, c.name, 'Value', row));
        const ph = textOf(safe(fx, c.name, 'Placeholder', row));
        return box(
          c,
          <input
            className="pa-input"
            value={v}
            placeholder={ph}
            readOnly={!play}
            tabIndex={play ? 0 : -1}
            aria-label={c.name}
            disabled={play && disabled(fx, c, row)}
            onChange={(e) => onInput?.(c.name, e.target.value, c)}
          />,
          row,
          gallery,
        );
      }
      case 'dropdown': {
        const items = safe(fx, c.name, 'Items', row);
        const opts = isTab(items) ? items.rows.map((r) => textOf(r.f.Value ?? Object.values(r.f)[0] ?? null)) : [];
        const cur = textOf(safe(fx, c.name, 'SelectedText', row));
        return box(
          c,
          play ? (
            <select className="pa-input" value={cur} aria-label={c.name} onChange={(e) => onInput?.(c.name, e.target.value, c)}>
              {opts.map((o, i) => (
                <option key={i}>{o}</option>
              ))}
            </select>
          ) : (
            <span className="pa-input pa-fake">
              {cur}
              <ChevronDownRegular />
            </span>
          ),
          row,
          gallery,
        );
      }
      case 'datePicker': {
        const v = safe(fx, c.name, 'SelectedDate', row);
        const n = isDate(v) ? v.n : null;
        return box(c, dateBox(n, play, (d) => onInput?.(c.name, d === null ? null : { k: 'date', n: d }, c), c.name), row, gallery);
      }
      case 'gallery':
        return renderGallery(c);
      case 'form':
        return renderForm(c);
    }
  };

  const renderGallery = (g: Ctrl) => {
    let rows: FxRec[] = [];
    let err = false;
    try {
      rows = fx.items(g);
    } catch {
      err = true;
    }
    const tpl = numOf(safe(fx, g.name, 'TemplateSize'), 160);
    firstRows.set(g.name, rows[0] ?? null);
    const shown = rows.slice(0, play ? 200 : Math.ceil(g.h / tpl) + 1);
    let picked: FxRec | null = null;
    try {
      picked = fx.selected(g);
    } catch {
      picked = null;
    }
    const empty = !g.props.Items?.trim();
    const bg = colorOf(safe(fx, g.name, 'Fill'));
    return box(
      g,
      <div className="pa-gal-rows" style={{ overflowY: play ? 'auto' : 'hidden', background: bg ?? 'transparent' }} onPointerDown={(e) => play && e.stopPropagation()}>
        {empty || err || !rows.length ? (
          <div className="pa-placeholder">{empty ? 'This gallery has no data yet. Set its Items property, or pick a data source in the properties pane.' : err ? 'The Items formula has an error.' : 'No items to show.'}</div>
        ) : (
          shown.map((r, i) => (
            <div
              key={r.id ?? i}
              className={`pa-gal-row ${i === 0 && !play ? 'tpl' : ''} ${play && picked === r ? 'picked' : ''}`}
              style={{ height: tpl }}
              onClick={(e) => {
                e.stopPropagation();
                if (play || e.altKey) onAct?.(g, r, g);
                else onSelect?.(g.name);
              }}
            >
              {(g.children ?? []).map((k) => render(k, r, g))}
            </div>
          ))
        )}
      </div>,
      null,
      null,
    );
  };

  const renderForm = (f: Ctrl) => {
    const mode = (() => {
      try {
        return fx.formMode(f);
      } catch {
        return 'edit';
      }
    })();
    const noData = !f.props.DataSource?.trim();
    let errMsg = fx.rt.formErr[f.name] ?? null;
    let item: FxRec | null = null;
    try {
      item = fx.formItem(f);
    } catch {
      errMsg = errMsg ?? null;
    }
    return box(
      f,
      <div className="pa-form" onPointerDown={(e) => play && e.stopPropagation()}>
        {noData ? (
          <div className="pa-placeholder">This form isn’t connected to any data yet. Set its DataSource, or pick one in the properties pane.</div>
        ) : !(f.cards ?? []).length ? (
          <div className="pa-placeholder">This form has no fields. Properties pane › Edit fields.</div>
        ) : !item && mode !== 'new' ? (
          <div className="pa-placeholder">No item to display. Set the form’s Item, such as galFindings.Selected.</div>
        ) : (
          (f.cards ?? []).map((k) => {
            const col = fx.cardInfo(k.input)?.col;
            const v = (() => {
              try {
                return fx.cardValue(k.input);
              } catch {
                return null;
              }
            })();
            const label = col?.display ?? k.field;
            const req = col?.required && mode !== 'view';
            return (
              <div key={k.card} className={`pa-card ${!play && sel === k.input ? 'sel' : ''}`}>
                <div className="pa-card-label">
                  {label}
                  {req && <b className="pa-req"> *</b>}
                </div>
                {mode === 'view' ? (
                  <div className="pa-card-view">{col?.type === 'date' && isDate(v) ? fmtDate(v.n, 'd mmm yyyy') : textOf(v)}</div>
                ) : col?.type === 'date' ? (
                  dateBox(isDate(v) ? v.n : null, play, (d) => onInput?.(k.input, d === null ? null : { k: 'date', n: d }, f), k.input)
                ) : (
                  <input
                    className="pa-input"
                    value={textOf(v)}
                    readOnly={!play}
                    tabIndex={play ? 0 : -1}
                    aria-label={label}
                    inputMode={col?.type === 'number' ? 'decimal' : undefined}
                    onChange={(e) => onInput?.(k.input, e.target.value, f)}
                  />
                )}
                {!col && <div className="pa-card-err">This field isn’t in the data source any more.</div>}
              </div>
            );
          })
        )}
        {errMsg && <div className="pa-form-err">{errMsg}</div>}
      </div>,
      null,
      null,
    );
  };

  const notice = fx.rt.notice;
  return (
    <div
      className={`pa-screen ${play ? 'play' : 'edit'}`}
      style={{ width: size.w, height: size.h, transform: `scale(${scale})`, background: screenFill, ['--pa-primary' as string]: theme.primary }}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onClick={() => !play && onSelect?.(null)}
    >
      {screen.ctrls.map((c) => render(c, null, null))}
      {notice && (
        <div className={`pa-notice ${notice.type.toLowerCase()}`} role="status">
          <span>{notice.msg}</span>
          <button type="button" aria-label="Dismiss" onClick={(e) => (e.stopPropagation(), onDismissNotice?.())}>
            <DismissRegular />
          </button>
        </div>
      )}
    </div>
  );
}

/** A date box: text in Studio, a native date input when the app runs. */
function dateBox(n: number | null, play: boolean, set: (n: number | null) => void, label: string) {
  const iso = n === null ? '' : (() => {
    const d = new Date(Date.UTC(1899, 11, 30) + n * 86400000);
    return d.toISOString().slice(0, 10);
  })();
  if (!play)
    return (
      <span className="pa-input pa-fake">
        {n === null ? '' : fmtDate(n, 'd mmm yyyy')}
        <CalendarLtrRegular />
      </span>
    );
  return (
    <input
      className="pa-input"
      type="date"
      aria-label={label}
      value={iso}
      onChange={(e) => {
        const v = e.target.value;
        if (!v) return set(null);
        const [y, m, d] = v.split('-').map(Number);
        set(Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000));
      }}
    />
  );
}
