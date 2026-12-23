/**
 * A report page: the visuals on a 1280 × 720 canvas. In Power BI Desktop they can be selected,
 * moved, resized and sorted; in the service (and always) slicers and cross-filtering work.
 */
import { useEffect, useRef, useState } from 'react';
import { MoreHorizontalRegular } from '@fluentui/react-icons';
import type { Filt, Model } from './dax';
import { VISUAL_NAMES, type FieldRef, type Pbix, type Page, type Val, type Visual } from './model';
import { pageFilters, valLabel, VisualBody } from './Visual';

export const PAGE_W = 1280;
export const PAGE_H = 720;

interface Props {
  m: Model;
  pbix: Pbix;
  page: Page;
  base: Filt[];
  editable: boolean;
  sel: string[];
  onSelect?: (id: string | null, add: boolean) => void;
  onVisual: (id: string, patch: Partial<Visual>, undoable: boolean) => void;
  onRemove?: (id: string) => void;
  onDropField?: (vid: string | null, f: FieldRef, x: number, y: number) => void;
  cmd: (name: string, detail?: string) => void;
}

export const defaultTitle = (m: Model, v: Visual) =>
  v.vals[0] && v.cat[0] ? `${valLabel(m, v.vals[0])} by ${v.cat[0].name}` : v.vals[0] ? valLabel(m, v.vals[0]) : v.cat[0]?.name ?? VISUAL_NAMES[v.type];

const hasTitle = (v: Visual) => v.titleOn && v.type !== 'card' && v.type !== 'text' && v.type !== 'slicer';

export default function ReportCanvas({ m, pbix, page, base, editable, sel, onSelect, onVisual, onRemove, onDropField, cmd }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.6);
  const [cross, setCross] = useState<{ vid: string; value: Val } | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const drag = useRef<{ id: string; mode: 'move' | 'size'; x: number; y: number; v: Visual; moved: boolean } | null>(null);

  useEffect(() => setCross(null), [page.id]);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(Math.max(0.15, Math.min((el.clientWidth - 24) / PAGE_W, (el.clientHeight - 24) / PAGE_H))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const down = (e: React.PointerEvent, v: Visual, mode: 'move' | 'size') => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (!editable) return;
    onSelect?.(v.id, e.ctrlKey || e.shiftKey);
    drag.current = { id: v.id, mode, x: e.clientX, y: e.clientY, v, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x) / k;
    const dy = (e.clientY - d.y) / k;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
    const snap = (n: number) => Math.round(n / 8) * 8;
    const patch =
      d.mode === 'move'
        ? { x: Math.max(0, Math.min(PAGE_W - d.v.w, snap(d.v.x + dx))), y: Math.max(0, Math.min(PAGE_H - d.v.h, snap(d.v.y + dy))) }
        : { w: Math.max(120, Math.min(PAGE_W - d.v.x, snap(d.v.w + dx))), h: Math.max(60, Math.min(PAGE_H - d.v.y, snap(d.v.h + dy))) };
    onVisual(d.id, patch, !d.moved);
    d.moved = true;
  };
  const up = () => {
    if (drag.current?.moved) cmd(drag.current.mode === 'move' ? 'moveVisual' : 'resizeVisual');
    drag.current = null;
  };

  const drop = (e: React.DragEvent, vid: string | null) => {
    const raw = e.dataTransfer.getData('application/x-bi-field');
    if (!raw || !onDropField) return;
    e.preventDefault();
    e.stopPropagation();
    const r = (e.currentTarget as HTMLElement).closest('.bi-page')!.getBoundingClientRect();
    onDropField(vid, JSON.parse(raw), (e.clientX - r.left) / k, (e.clientY - r.top) / k);
  };

  return (
    <div className="bi-canvas" ref={wrap} onPointerDown={() => editable && onSelect?.(null, false)}>
      <div
        className="bi-page"
        style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${k})` }}
        onDragOver={(e) => onDropField && e.dataTransfer.types.includes('application/x-bi-field') && e.preventDefault()}
        onDrop={(e) => drop(e, null)}
        onClick={() => setCross(null)}
      >
        {page.visuals.map((v) => {
          const filters = pageFilters(page, v, base, cross);
          const isSel = sel.includes(v.id);
          return (
            <div
              key={v.id}
              className={`bi-visual t-${v.type} ${isSel ? 'sel' : ''}`}
              style={{ left: v.x, top: v.y, width: v.w, height: v.h }}
              onPointerDown={(e) => down(e, v, 'move')}
              onPointerMove={move}
              onPointerUp={up}
              onDragOver={(e) => onDropField && e.dataTransfer.types.includes('application/x-bi-field') && e.preventDefault()}
              onDrop={(e) => drop(e, v.id)}
              aria-label={`${VISUAL_NAMES[v.type]}${v.vals[0] || v.cat[0] ? `: ${defaultTitle(m, v)}` : ''}`}
              role="group"
            >
              {hasTitle(v) && <div className="bi-v-title">{v.title || defaultTitle(m, v)}</div>}
              <div className="bi-v-body">
                <VisualBody
                  m={m}
                  v={v}
                  filters={filters}
                  sortBy={pbix.sortBy}
                  colFormat={pbix.colFormat}
                  theme={pbix.theme}
                  selected={cross?.vid === v.id ? cross.value : undefined}
                  onPick={(value) => {
                    const same = cross?.vid === v.id && cross.value === value;
                    setCross(same ? null : { vid: v.id, value });
                    cmd('crossFilter', same ? '' : String(value));
                  }}
                  onSlicer={(picked) => {
                    onVisual(v.id, { picked }, false);
                    cmd('slicer', picked.join(','));
                  }}
                />
              </div>
              {(v.type !== 'text' || editable) && (
                <div className="bi-v-head" onPointerDown={(e) => e.stopPropagation()}>
                  <button type="button" aria-label="More options" title="More options" onClick={() => setMenu(menu === v.id ? null : v.id)}>
                    <MoreHorizontalRegular />
                  </button>
                </div>
              )}
              {menu === v.id && (
                <div className="bi-pop bi-vmenu" role="menu" onPointerDown={(e) => e.stopPropagation()}>
                  {(v.type === 'bar' || v.type === 'column' || v.type === 'line' || v.type === 'table' || v.type === 'donut') && v.cat[0] && (
                    <>
                      <div className="bi-pop-h">Sort axis</div>
                      {v.vals[0] && (
                        <button type="button" role="menuitemradio" aria-checked={v.sort?.by === 'val'} onClick={() => (onVisual(v.id, { sort: { by: 'val', desc: v.sort?.desc ?? true } }, true), cmd('sort', `${v.id}|val`), setMenu(null))}>
                          {v.sort?.by === 'val' ? '✓ ' : ''}
                          {valLabel(m, v.vals[0])}
                        </button>
                      )}
                      <button type="button" role="menuitemradio" aria-checked={v.sort?.by !== 'val'} onClick={() => (onVisual(v.id, { sort: { by: 'cat', desc: v.sort?.desc ?? false } }, true), cmd('sort', `${v.id}|cat`), setMenu(null))}>
                        {v.sort?.by !== 'val' ? '✓ ' : ''}
                        {v.cat[0].name}
                      </button>
                      <hr />
                      <button type="button" role="menuitemradio" aria-checked={!!v.sort?.desc} onClick={() => (onVisual(v.id, { sort: { by: v.sort?.by ?? 'cat', desc: true } }, true), cmd('sort', `${v.id}|desc`), setMenu(null))}>
                        {v.sort?.desc ? '✓ ' : ''}Sort descending
                      </button>
                      <button type="button" role="menuitemradio" aria-checked={!v.sort?.desc} onClick={() => (onVisual(v.id, { sort: { by: v.sort?.by ?? 'cat', desc: false } }, true), cmd('sort', `${v.id}|asc`), setMenu(null))}>
                        {!v.sort?.desc ? '✓ ' : ''}Sort ascending
                      </button>
                      <hr />
                    </>
                  )}
                  <button type="button" onClick={() => (cmd('export', 'data'), setMenu(null))}>
                    Export data
                  </button>
                  {editable && onRemove && (
                    <button type="button" onClick={() => (onRemove(v.id), setMenu(null))}>
                      Remove
                    </button>
                  )}
                </div>
              )}
              {editable && isSel && <span className="bi-size" onPointerDown={(e) => down(e, v, 'size')} onPointerMove={move} onPointerUp={up} aria-hidden />}
            </div>
          );
        })}
        {!page.visuals.length && editable && <div className="bi-page-empty">Build visuals with your data: pick a visual in Visualizations, then tick fields in the Data pane, or drag fields onto the canvas.</div>}
      </div>
    </div>
  );
}
