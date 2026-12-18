/**
 * The Power Query Editor: queries on the left, the data preview in the middle, Query Settings
 * and Applied Steps on the right. Every change adds a step; Close & Apply loads the result.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowSyncRegular,
  CheckmarkRegular,
  DeleteRegular,
  DismissRegular,
  FilterRegular,
  TableArrowUpRegular,
  TableDeleteColumnRegular,
  TableSimpleRegular,
  ArrowRotateClockwiseRegular,
} from '@fluentui/react-icons';
import { Btn, Col, Group, MenuBtn, keepFocus } from '../grid/Ribbon';
import { newId, runSteps, showVal, stepName, TYPE_ICON, TYPE_NAMES, type DType, type Pbix, type Query, type Step, type Val } from './model';

interface Props {
  pbix: Pbix;
  commit: (p: Pbix) => void;
  cmd: (name: string, detail?: string) => void;
  say: (msg: string) => void;
  onApply: () => void;
  onClose: () => void;
}

const TYPES: DType[] = ['text', 'whole', 'decimal', 'date', 'any'];
const TABS = ['File', 'Home', 'Transform', 'Add Column', 'View'] as const;
const vk = (v: Val | undefined) => (v === null || v === undefined || v === '' ? '\u0000' : String(v));

export default function PbiQuery({ pbix, commit, cmd, say, onApply, onClose }: Props) {
  const [qid, setQid] = useState(pbix.queries[0]?.id ?? '');
  const q = pbix.queries.find((x) => x.id === qid) ?? pbix.queries[0];
  const [sel, setSel] = useState<string[]>([]);
  /** The step being previewed: -1 Source, else index; null = the last step */
  const [at, setAt] = useState<number | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Home');
  const [menu, setMenu] = useState<{ k: 'filter' | 'type'; col: string; x: number; y: number } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [stepEdit, setStepEdit] = useState<string | null>(null);
  const [qname, setQname] = useState(q?.name ?? '');
  useEffect(() => setQname(q?.name ?? ''), [q?.id, q?.name]);

  const shown = at === null ? q.steps : q.steps.slice(0, at + 1);
  const data = useMemo(() => runSteps(q.source, shown), [q.source, shown]);

  const setQuery = (fn: (q: Query) => Query) => commit({ ...pbix, queries: pbix.queries.map((x) => (x.id === q.id ? fn(x) : x)) });
  const addStep = (s: Step, what: string) => {
    // A step added while an earlier one is selected goes after it, as in Power Query.
    const i = at === null ? q.steps.length : at + 1;
    setQuery((x) => ({ ...x, steps: [...x.steps.slice(0, i), s, ...x.steps.slice(i)] }));
    setAt(at === null ? null : i);
    cmd('pqStep', `${q.name}|${what}`);
  };

  const needCols = (n = 1) => {
    if (sel.length >= n) return true;
    say('Select a column first: click its header. Ctrl + click selects more.');
    return false;
  };

  const run = (name: string, arg?: string) => {
    switch (name) {
      case 'promote':
        return addStep({ id: newId('s'), k: 'promote' }, 'promote');
      case 'remove':
        if (!needCols()) return;
        addStep({ id: newId('s'), k: 'remove', cols: sel }, `remove:${sel.join(',')}`);
        return setSel([]);
      case 'removeOther':
        if (!needCols()) return;
        return addStep({ id: newId('s'), k: 'remove', cols: data.cols.map((c) => c.name).filter((c) => !sel.includes(c)) }, `keep:${sel.join(',')}`);
      case 'blank':
        return addStep({ id: newId('s'), k: 'blank' }, 'blank');
      case 'type':
        if (!needCols()) return;
        return addStep({ id: newId('s'), k: 'type', cols: sel.map((c) => [c, arg as DType]) }, `type:${sel.join(',')}=${arg}`);
      case 'unpivot':
        if (!needCols()) return;
        return addStep({ id: newId('s'), k: 'unpivot', keep: data.cols.map((c) => c.name).filter((c) => !sel.includes(c)) }, 'unpivot');
      case 'unpivotOther':
        if (!needCols()) return;
        return addStep({ id: newId('s'), k: 'unpivot', keep: sel }, 'unpivotOther');
      case 'rename':
        if (!needCols()) return;
        return setRenaming(sel[0]);
      case 'later':
        return say(arg ?? '');
    }
  };

  const later = (what: string) => run('later', `${what} is here in Power BI. This practice doesn’t need it.`);

  const filterCol = (col: string, exclude: Val[]) => {
    if (!exclude.length) return;
    addStep({ id: newId('s'), k: 'filter', col, exclude }, `filter:${col}`);
  };

  const ci = (n: string) => data.cols.findIndex((c) => c.name === n);
  const headClick = (e: React.MouseEvent, n: string) => {
    if (e.ctrlKey || e.metaKey) setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));
    else if (e.shiftKey && sel.length) {
      const a = ci(sel[sel.length - 1]);
      const b = ci(n);
      setSel(data.cols.slice(Math.min(a, b), Math.max(a, b) + 1).map((c) => c.name));
    } else setSel([n]);
  };

  const stepsAll = [{ id: 'src', name: 'Source' }, ...(q.from.includes('›') || q.from.includes('xlsx') ? [{ id: 'nav', name: 'Navigation' }] : []), ...q.steps.map((s) => ({ id: s.id, name: stepName(s) }))];
  const fixed = stepsAll.length - q.steps.length;
  const curIx = at === null ? stepsAll.length - 1 : at + fixed;

  const body = (() => {
    switch (tab) {
      case 'Home':
        return (
          <>
            <Group name="Close">
              <Btn big showLabel label="Close & Apply" icon={<CheckmarkRegular />} tip={'Close & Apply\nLoad the cleaned data into the model and go back to the report.'} onClick={onApply} />
            </Group>
            <Group name="Query">
              <Btn big showLabel label="Refresh Preview" icon={<ArrowSyncRegular />} tip="Refresh Preview" onClick={() => say('The preview is up to date.')} />
            </Group>
            <Group name="Manage Columns">
              <MenuBtn
                big
                icon={<TableDeleteColumnRegular />}
                label="Remove Columns"
                tip={'Remove Columns\nRemove the selected columns. Keep only what the report needs.'}
                items={[
                  { label: 'Remove Columns', onClick: () => run('remove') },
                  { label: 'Remove Other Columns', onClick: () => run('removeOther') },
                ]}
              />
            </Group>
            <Group name="Reduce Rows">
              <MenuBtn
                big
                icon={<FilterRegular />}
                label="Remove Rows"
                tip={'Remove Rows\nRemove blank rows, top rows and more.'}
                items={[
                  { label: 'Remove Blank Rows', onClick: () => run('blank') },
                  { label: 'Remove Top Rows', onClick: () => later('Remove Top Rows') },
                  { label: 'Remove Duplicates', onClick: () => later('Remove Duplicates') },
                ]}
              />
            </Group>
            <Group name="Transform">
              <Col>
                <MenuBtn icon={<span className="bi-ty">123</span>} label="Data Type" tip={'Data Type\nSet the type of the selected columns.'} items={TYPES.map((t) => ({ label: TYPE_NAMES[t], onClick: () => run('type', t) }))} />
                <Btn showLabel label="Use First Row as Headers" icon={<TableArrowUpRegular />} tip={'Use First Row as Headers\nWhen the headers came in as the first row of data.'} onClick={() => run('promote')} />
              </Col>
            </Group>
            <Group name="Combine">
              <Col>
                <Btn showLabel label="Merge Queries" icon={<TableSimpleRegular />} tip={'Merge Queries\nAdd columns from another query by matching a key, like XLOOKUP.'} onClick={() => later('Merge Queries')} />
                <Btn showLabel label="Append Queries" icon={<TableSimpleRegular />} tip={'Append Queries\nStack queries with the same columns.'} onClick={() => later('Append Queries')} />
              </Col>
            </Group>
          </>
        );
      case 'Transform':
        return (
          <>
            <Group name="Table">
              <Btn big showLabel label="Use First Row as Headers" icon={<TableArrowUpRegular />} tip="Use First Row as Headers" onClick={() => run('promote')} />
            </Group>
            <Group name="Any Column">
              <Col>
                <MenuBtn icon={<span className="bi-ty">123</span>} label="Data Type" tip="Data Type" items={TYPES.map((t) => ({ label: TYPE_NAMES[t], onClick: () => run('type', t) }))} />
                <Btn showLabel label="Rename" icon={<ArrowRotateClockwiseRegular />} tip={'Rename\nRename the selected column (or double-click its header).'} onClick={() => run('rename')} />
              </Col>
              <MenuBtn
                big
                icon={<TableSimpleRegular />}
                label="Unpivot Columns"
                tip={'Unpivot Columns\nTurn columns into rows: one Attribute and one Value column.'}
                items={[
                  { label: 'Unpivot Columns', onClick: () => run('unpivot') },
                  { label: 'Unpivot Other Columns', onClick: () => run('unpivotOther') },
                ]}
              />
            </Group>
          </>
        );
      case 'Add Column':
        return (
          <Group name="General">
            <Btn big showLabel label="Column From Examples" icon={<TableSimpleRegular />} tip="Column From Examples" onClick={() => later('Column From Examples')} />
            <Btn big showLabel label="Custom Column" icon={<TableSimpleRegular />} tip="Custom Column" onClick={() => later('Custom Column')} />
          </Group>
        );
      default:
        return (
          <Group name="Layout">
            <Btn big showLabel label="Query Settings" icon={<TableSimpleRegular />} tip="Query Settings" on onClick={() => say('Query Settings is on the right.')} />
          </Group>
        );
    }
  })();

  const distinct = (col: string) => {
    const i = ci(col);
    return [...new Map(data.rows.map((r) => [vk(r[i]), r[i]])).values()].slice(0, 200);
  };

  return (
    <div className="bi-pq" role="dialog" aria-label="Power Query Editor">
      <div className="ribbon wd-ribbon bi-ribbon" role="toolbar" aria-label="Power Query ribbon">
        <div className="rb-top wd-top">
          <b className="bi-pq-title">Untitled - Power Query Editor</b>
          <button type="button" className="rb-btn small" title="Close" aria-label="Close Power Query Editor" onMouseDown={keepFocus} onClick={onClose}>
            <DismissRegular />
          </button>
        </div>
        <div className="rb-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`rb-tab ${t === 'File' ? 'file' : ''} ${tab === t && t !== 'File' ? 'on' : ''}`}
              onMouseDown={keepFocus}
              onClick={() => (t === 'File' ? onApply() : setTab(t))}
              title={t === 'File' ? 'File › Close & Apply' : t}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="rb-body">{body}</div>
      </div>
      <div className="bi-pq-main">
        <aside className="bi-pq-queries" aria-label="Queries">
          <h3>Queries [{pbix.queries.length}]</h3>
          {pbix.queries.map((x) => (
            <button
              type="button"
              key={x.id}
              className={`bi-pq-q ${x.id === q.id ? 'on' : ''} ${x.load ? '' : 'noload'}`}
              onClick={() => {
                setQid(x.id);
                setSel([]);
                setAt(null);
              }}
              title={x.load ? x.from : `${x.from}\nEnable load is off: this query isn't loaded into the model.`}
            >
              <TableSimpleRegular /> {x.name}
            </button>
          ))}
          <label className="bi-pq-load">
            <input
              type="checkbox"
              checked={q.load}
              onChange={() => {
                setQuery((x) => ({ ...x, load: !x.load }));
                cmd('enableLoad', `${q.name}|${!q.load}`);
              }}
            />{' '}
            Enable load
          </label>
        </aside>
        <section className="bi-pq-grid" aria-label="Data preview">
          <div className="bi-fx">
            <span>fx</span>
            <code>{curIx < fixed ? `= ${stepsAll[curIx].name === 'Source' ? `Excel.Workbook(…"${q.from.split(' ')[0]}")` : 'Source{[Item="Sheet1"]}[Data]'}` : `= Table.${({ promote: 'PromoteHeaders', remove: 'RemoveColumns', type: 'TransformColumnTypes', filter: 'SelectRows', blank: 'SelectRows', unpivot: 'UnpivotOtherColumns', rename: 'RenameColumns' } as const)[q.steps[curIx - fixed].k]}(…)`}</code>
          </div>
          {data.error ? (
            <div className="bi-pq-error">
              <b>Expression.Error:</b> {data.error}
              <p>Delete or fix the step in Applied Steps.</p>
            </div>
          ) : (
            <div className="bi-pq-scroll">
              <table className="bi-grid">
                <thead>
                  <tr>
                    <th className="rn" />
                    {data.cols.map((c) => (
                      <th key={c.name} className={sel.includes(c.name) ? 'sel' : ''} onClick={(e) => headClick(e, c.name)} onDoubleClick={() => setRenaming(c.name)}>
                        <button
                          type="button"
                          className="bi-ty"
                          title={`Data type: ${TYPE_NAMES[c.type]}. Click to change.`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSel([c.name]);
                            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            setMenu({ k: 'type', col: c.name, x: r.left, y: r.bottom });
                          }}
                        >
                          {TYPE_ICON[c.type]}
                        </button>
                        {renaming === c.name ? (
                          <input
                            autoFocus
                            defaultValue={c.name}
                            aria-label="Column name"
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') setRenaming(null);
                              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                            }}
                            onBlur={(e) => {
                              const to = e.target.value.trim();
                              setRenaming(null);
                              if (to && to !== c.name) {
                                if (data.cols.some((x) => x.name === to)) return say(`A column named ${to} already exists.`);
                                addStep({ id: newId('s'), k: 'rename', pairs: [[c.name, to]] }, `rename:${c.name}=${to}`);
                                setSel([to]);
                              }
                            }}
                          />
                        ) : (
                          <span className="bi-colname">{c.name}</span>
                        )}
                        <button
                          type="button"
                          className="bi-fa"
                          aria-label={`Filter ${c.name}`}
                          title="Filter and sort"
                          onClick={(e) => {
                            e.stopPropagation();
                            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            setMenu({ k: 'filter', col: c.name, x: r.left - 160, y: r.bottom });
                          }}
                        >
                          ▾
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.slice(0, 200).map((r, i) => (
                    <tr key={i}>
                      <td className="rn">{i + 1}</td>
                      {r.map((v, j) => (
                        <td key={j} className={`${v === null ? 'null' : ''} ${v === undefined ? 'err' : ''} ${typeof v === 'number' && data.cols[j].type !== 'date' ? 'num' : ''} ${sel.includes(data.cols[j].name) ? 'sel' : ''}`}>
                          {showVal(v, data.cols[j].type)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="bi-pq-status">
            {data.cols.length} COLUMNS, {data.rows.length} ROWS {data.rows.length > 200 && '· showing the first 200'}
          </div>
        </section>
        <aside className="bi-pq-settings" aria-label="Query Settings">
          <h3>Query Settings</h3>
          <h4>PROPERTIES</h4>
          <label className="bi-field">
            Name
            <input
              value={qname}
              onChange={(e) => setQname(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              onBlur={() => {
                const n = qname.trim();
                if (!n || n === q.name) return setQname(q.name);
                if (pbix.queries.some((x) => x !== q && x.name.toLowerCase() === n.toLowerCase())) {
                  say(`A query named ${n} already exists.`);
                  return setQname(q.name);
                }
                setQuery((x) => ({ ...x, name: n }));
                cmd('renameQuery', `${q.name}|${n}`);
              }}
            />
          </label>
          <h4>APPLIED STEPS</h4>
          <ol className="bi-steps">
            {stepsAll.map((s, i) => {
              const step = i >= fixed ? q.steps[i - fixed] : null;
              return (
                <li key={s.id} className={i === curIx ? 'on' : ''}>
                  <button type="button" onClick={() => setAt(i >= stepsAll.length - 1 ? null : i - fixed)} onDoubleClick={() => step && setStepEdit(step.id)} title={step ? 'Double-click to rename the step' : s.name}>
                    {stepEdit === step?.id ? (
                      <input
                        autoFocus
                        defaultValue={s.name}
                        aria-label="Step name"
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                        onBlur={(e) => {
                          const n = e.target.value.trim();
                          setStepEdit(null);
                          if (n && n !== s.name) {
                            setQuery((x) => ({ ...x, steps: x.steps.map((y) => (y.id === step!.id ? { ...y, name: n } : y)) }));
                            cmd('renameStep', n);
                          }
                        }}
                      />
                    ) : (
                      s.name
                    )}
                  </button>
                  {step && (
                    <button
                      type="button"
                      className="bi-x"
                      aria-label={`Delete step ${s.name}`}
                      title="Delete step"
                      onClick={() => {
                        setQuery((x) => ({ ...x, steps: x.steps.filter((y) => y.id !== step.id) }));
                        setAt(null);
                        cmd('deleteStep', s.name);
                      }}
                    >
                      <DeleteRegular />
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
      {menu && (
        <PQMenu
          menu={menu}
          values={menu.k === 'filter' ? distinct(menu.col) : []}
          type={data.cols[ci(menu.col)]?.type ?? 'any'}
          close={() => setMenu(null)}
          onType={(t) => {
            addStep({ id: newId('s'), k: 'type', cols: [[menu.col, t]] }, `type:${menu.col}=${t}`);
            setMenu(null);
          }}
          onFilter={(ex) => {
            filterCol(menu.col, ex);
            setMenu(null);
          }}
        />
      )}
    </div>
  );
}

function PQMenu({ menu, values, type, close, onType, onFilter }: { menu: { k: 'filter' | 'type'; col: string; x: number; y: number }; values: (Val | undefined)[]; type: DType; close: () => void; onType: (t: DType) => void; onFilter: (exclude: Val[]) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [off, setOff] = useState<Set<string>>(new Set());
  useEffect(() => {
    const h = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    setTimeout(() => document.addEventListener('pointerdown', h), 0);
    document.addEventListener('keydown', k);
    return () => {
      document.removeEventListener('pointerdown', h);
      document.removeEventListener('keydown', k);
    };
  }, [close]);
  const style = { left: Math.max(8, menu.x), top: menu.y };
  if (menu.k === 'type')
    return (
      <div className="bi-pop" ref={ref} style={style} role="menu">
        {TYPES.map((t) => (
          <button key={t} type="button" role="menuitemradio" aria-checked={type === t} onClick={() => onType(t)}>
            <span className="bi-ty">{TYPE_ICON[t]}</span> {TYPE_NAMES[t]}
          </button>
        ))}
      </div>
    );
  const label = (v: Val | undefined) => (v === null || v === undefined || v === '' ? '(null)' : showVal(v, type));
  const allOn = off.size === 0;
  return (
    <div className="bi-pop bi-filter" ref={ref} style={style} role="dialog" aria-label={`Filter ${menu.col}`}>
      <div className="bi-filter-list">
        <label>
          <input type="checkbox" checked={allOn} onChange={() => setOff(allOn ? new Set(values.map(vk)) : new Set())} /> (Select All)
        </label>
        {values.map((v) => (
          <label key={vk(v)}>
            <input
              type="checkbox"
              checked={!off.has(vk(v))}
              onChange={() =>
                setOff((s) => {
                  const n = new Set(s);
                  if (n.has(vk(v))) n.delete(vk(v));
                  else n.add(vk(v));
                  return n;
                })
              }
            />{' '}
            {label(v)}
          </label>
        ))}
      </div>
      <div className="bi-filter-btns">
        <button type="button" className="primary" onClick={() => onFilter(values.filter((v) => off.has(vk(v))).map((v) => (v === undefined || v === '' ? null : v)) as Val[])}>
          OK
        </button>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </div>
  );
}
