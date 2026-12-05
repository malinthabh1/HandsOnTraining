/** The PivotTable Fields pane: tick fields or drag them between Filters, Columns, Rows and Values. */
import { useState } from 'react';
import { AGG_LABEL, valueLabel } from '../engine/data';
import type { Agg, PivotDef } from '../engine/types';

type Area = 'filter' | 'cols' | 'rows' | 'values';

const AREA_NAME: Record<Area, string> = { filter: 'Filters', cols: 'Columns', rows: 'Rows', values: 'Values' };

export default function PivotPane({
  def,
  fields,
  numeric,
  filterItems,
  onChange,
  onClose,
}: {
  def: PivotDef;
  fields: string[];
  numeric: boolean[];
  filterItems: string[];
  onChange: (d: PivotDef) => void;
  onClose: () => void;
}) {
  const [dragging, setDragging] = useState<{ field: string; from: Area | null } | null>(null);
  const [over, setOver] = useState<Area | null>(null);

  const isNum = (f: string) => numeric[fields.indexOf(f)];
  const used = (f: string) => def.rows.includes(f) || def.cols.includes(f) || def.values.some((v) => v.field === f) || def.filter?.field === f;

  function remove(d: PivotDef, field: string, from: Area | null): PivotDef {
    if (from === 'rows') return { ...d, rows: d.rows.filter((x) => x !== field) };
    if (from === 'cols') return { ...d, cols: d.cols.filter((x) => x !== field) };
    if (from === 'values') return { ...d, values: d.values.filter((x) => x.field !== field) };
    if (from === 'filter') return { ...d, filter: undefined };
    return d;
  }

  function add(d: PivotDef, field: string, to: Area): PivotDef {
    // A field lives in one of Rows / Columns / Filters at a time (Values can repeat it).
    if (to !== 'values') {
      d = { ...d, rows: d.rows.filter((x) => x !== field), cols: d.cols.filter((x) => x !== field) };
      if (d.filter?.field === field) d = { ...d, filter: undefined };
    }
    if (to === 'rows') return { ...d, rows: [...d.rows, field] };
    if (to === 'cols') return { ...d, cols: [field] };
    if (to === 'filter') return { ...d, filter: { field, value: null } };
    if (d.values.some((v) => v.field === field)) return d;
    return { ...d, values: [...d.values, { field, agg: isNum(field) ? 'sum' : 'count' }] };
  }

  function toggle(field: string, on: boolean) {
    if (!on) {
      let d = def;
      (['rows', 'cols', 'values', 'filter'] as Area[]).forEach((a) => (d = remove(d, field, a)));
      onChange(d);
    } else onChange(add(def, field, isNum(field) ? 'values' : 'rows'));
  }

  function drop(to: Area | null) {
    if (!dragging) return;
    let d = remove(def, dragging.field, dragging.from);
    if (to) d = add(d, dragging.field, to);
    onChange(d);
    setDragging(null);
    setOver(null);
  }

  const chips = (a: Area) => {
    if (a === 'rows') return def.rows;
    if (a === 'cols') return def.cols;
    if (a === 'filter') return def.filter ? [def.filter.field] : [];
    return def.values.map((v) => v.field);
  };

  return (
    <aside className="pivot-pane" aria-label="PivotTable Fields" onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <div className="pp-head">
        <strong>PivotTable Fields</strong>
        <button type="button" className="dlg-x" aria-label="Close field list" onClick={onClose}>
          ×
        </button>
      </div>
      <div className="pp-sub">Choose fields to add to report:</div>
      <div className="pp-fields">
        {fields.map((f) => (
          <label
            key={f}
            className="pp-field"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', f);
              setDragging({ field: f, from: null });
            }}
            onDragEnd={() => setDragging(null)}
          >
            <input type="checkbox" checked={used(f)} onChange={(e) => toggle(f, e.target.checked)} /> {f}
          </label>
        ))}
      </div>
      <div className="pp-sub">Drag fields between areas below:</div>
      <div className="pp-areas">
        {(['filter', 'cols', 'rows', 'values'] as Area[]).map((a) => (
          <div
            key={a}
            className={`pp-area ${over === a ? 'over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(a);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              drop(a);
            }}
          >
            <div className="pp-area-name">{AREA_NAME[a]}</div>
            {chips(a).map((f) => {
              const v = a === 'values' ? def.values.find((x) => x.field === f)! : null;
              return (
                <div
                  key={f}
                  className="pp-chip"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', f);
                    setDragging({ field: f, from: a });
                  }}
                  onDragEnd={(e) => {
                    // Dropped outside the areas: remove the field, as Excel does.
                    if (e.dataTransfer.dropEffect === 'none') drop(null);
                    setDragging(null);
                  }}
                >
                  {v ? (
                    <select
                      aria-label={`Summarize ${f} by`}
                      title="Value Field Settings: how to summarize"
                      value={v.agg}
                      onChange={(e) =>
                        onChange({ ...def, values: def.values.map((x) => (x.field === f ? { ...x, agg: e.target.value as Agg } : x)) })
                      }
                    >
                      {(Object.keys(AGG_LABEL) as Agg[]).map((g) => (
                        <option key={g} value={g}>
                          {valueLabel({ field: f, agg: g })}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span>{f}</span>
                  )}
                  <span className="pp-move">
                    {(['filter', 'cols', 'rows', 'values'] as Area[])
                      .filter((x) => x !== a)
                      .map((x) => (
                        <button
                          key={x}
                          type="button"
                          title={`Move to ${AREA_NAME[x]}`}
                          aria-label={`Move ${f} to ${AREA_NAME[x]}`}
                          onClick={() => onChange(add(remove(def, f, a), f, x))}
                        >
                          {AREA_NAME[x][0]}
                        </button>
                      ))}
                    <button type="button" title="Remove field" aria-label={`Remove ${f}`} onClick={() => onChange(remove(def, f, a))}>
                      ×
                    </button>
                  </span>
                </div>
              );
            })}
            {a === 'filter' && def.filter && (
              <select
                className="pp-filter"
                aria-label={`Filter ${def.filter.field}`}
                value={def.filter.value ?? ''}
                onChange={(e) => onChange({ ...def, filter: { field: def.filter!.field, value: e.target.value || null } })}
              >
                <option value="">(All)</option>
                {filterItems.map((it) => (
                  <option key={it} value={it}>
                    {it}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
      <p className="pp-tip">Tip: tick a text field to add it to Rows, a number field to add it to Values.</p>
    </aside>
  );
}
