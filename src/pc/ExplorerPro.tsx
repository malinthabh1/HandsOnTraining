/**
 * File Explorer features for Computer Skills Intermediate: the Preview and Details panes, Group by,
 * renaming many files at once, Copy as path, OneDrive version history and Manage access.
 */
import type { Api } from './ctx';
import { baseName, extOf, fmtDate, fmtSize, folderLabel, inOneDrive, NOW, parentOf, stem, typeName, type Entry, type Fs, type PcState } from './model';
import { period } from './search';

/** A file's full Windows path, in quotes, as Copy as path gives it. */
export const winPath = (p: string) => `"${p.startsWith('USB') ? 'E:' : 'C:\\Users\\sam.silva'}\\${(p.startsWith('USB') ? p.slice(p.indexOf('/') + 1) : p.replace(/^OneDrive/, 'OneDrive - Factory')).replace(/\//g, '\\')}"`;

/** Rename several files to one name with (1), (2), (3)… in the order shown, as Windows does. */
export function bulkRename(fs: Fs, paths: string[], base: string): { fs: Fs; to: string[] } {
  const rest: Fs = { ...fs };
  for (const p of paths) delete rest[p];
  const to: string[] = [];
  let n = 1;
  for (const p of paths) {
    const at = () => `${parentOf(p)}/${base} (${n})${extOf(p)}`;
    while (rest[at()]) n++;
    rest[at()] = fs[p];
    to.push(at());
    n++;
  }
  return { fs: rest, to };
}

export function groupOf(by: 'type' | 'modified', name: string, e: Entry): string {
  if (by === 'type') return typeName(name, e);
  const d = new Date(e.modified);
  for (const [k, l] of [
    ['today', 'Today'],
    ['yesterday', 'Yesterday'],
    ['this week', 'Earlier this week'],
    ['last week', 'Last week'],
    ['last month', 'Last month'],
  ]) {
    const r = period(k)!;
    if (d >= r[0] && d < r[1]) return l;
  }
  return 'A long time ago';
}
const DATE_ORDER = ['Today', 'Yesterday', 'Earlier this week', 'Last week', 'Last month', 'A long time ago'];
export const groupSort = (a: string, b: string) => (DATE_ORDER.includes(a) && DATE_ORDER.includes(b) ? DATE_ORDER.indexOf(a) - DATE_ORDER.indexOf(b) : a.localeCompare(b));

const cloudText = { online: 'Available when online', local: 'Available on this device', always: 'Always available on this device' };

export function SidePane({ kind, path, e, count }: { kind: 'preview' | 'details'; path?: string; e?: Entry; count: number }) {
  if (!path || !e) return <aside className="ex-side">{count > 1 ? <p>{count} items selected</p> : <p className="pc-small">Select a file to {kind === 'preview' ? 'preview' : 'see its details'}.</p>}</aside>;
  const x = extOf(path);
  if (kind === 'preview')
    return (
      <aside className="ex-side" aria-label="Preview pane">
        {x === '.jpg' || x === '.png' ? (
          <div className="ex-pic" aria-label={`Picture: ${baseName(path)}`}>
            🖼
          </div>
        ) : e.body && x !== '.exe' ? (
          <div className="ex-paper">
            <b>{stem(baseName(path))}</b>
            {e.body.split('\n').map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        ) : (
          <p className="pc-small">No preview available.</p>
        )}
      </aside>
    );
  return (
    <aside className="ex-side" aria-label="Details pane">
      <b>{baseName(path)}</b>
      <dl>
        <dt>Type</dt>
        <dd>{typeName(path, e)}</dd>
        {e.kind === 'file' && (
          <>
            <dt>Size</dt>
            <dd>{fmtSize(e.size)}</dd>
          </>
        )}
        <dt>Date modified</dt>
        <dd>{fmtDate(e.modified, true)}</dd>
        <dt>Location</dt>
        <dd>{folderLabel(parentOf(path))}</dd>
        {inOneDrive(path) && e.cloud && (
          <>
            <dt>Availability</dt>
            <dd>{cloudText[e.cloud]}</dd>
          </>
        )}
        {inOneDrive(path) && (
          <>
            <dt>Shared with</dt>
            <dd>{e.access?.length ? e.access.map((a) => a.who).join(', ') : 'Only you'}</dd>
          </>
        )}
      </dl>
    </aside>
  );
}

export type ProDialog = { k: 'versions' | 'access'; path: string };

export function ProDialogs({ dlg, api, onClose }: { dlg: ProDialog; api: Api; onClose: () => void }) {
  const e = api.pc.fs[dlg.path];
  if (!e) return null;
  const put = (patch: Partial<Entry>) => api.set((p: PcState) => ({ ...p, fs: { ...p.fs, [dlg.path]: { ...p.fs[dlg.path], ...patch } } }), true);
  const name = baseName(dlg.path);
  return (
    <div className="pc-dlg-back" onClick={onClose}>
      <div className="pc-dlg" role="dialog" aria-modal aria-label={dlg.k === 'versions' ? 'Version history' : 'Manage access'} onClick={(ev) => ev.stopPropagation()}>
        {dlg.k === 'versions' ? (
          <>
            <h3>Version history: {name}</h3>
            <div className="ex-ver cur">
              <b>{fmtDate(e.modified, true)}</b> · Current version
              <p>{e.body ?? 'No text to show.'}</p>
            </div>
            {(e.versions ?? []).map((v, i) => (
              <div key={v.at} className="ex-ver">
                <b>{fmtDate(v.at, true)}</b> · {v.by}
                <p>{v.body}</p>
                <button
                  type="button"
                  onClick={() => {
                    // Restoring keeps the current copy as a version too.
                    put({ body: v.body, modified: NOW, versions: [{ at: e.modified, by: 'Before restoring', body: e.body ?? '' }, ...(e.versions ?? []).filter((_, j) => j !== i)] });
                    api.cmd('versionRestore', `${name}|${v.at}`);
                  }}
                >
                  Restore
                </button>
              </div>
            ))}
            {!e.versions?.length && <p className="pc-small">This file has no earlier versions yet.</p>}
          </>
        ) : (
          <>
            <h3>Manage access: {name}</h3>
            <div className="ex-acc">
              <span>
                <b>Sam Silva</b> · Owner
              </span>
            </div>
            {(e.access ?? []).map((a) => (
              <div key={a.who} className="ex-acc">
                <span>
                  <b>{a.who}</b> · Can {a.can}
                  {a.outside && <em> · Outside your organisation</em>}
                </span>
                <button type="button" aria-label={`Remove ${a.who}`} onClick={() => (put({ access: (e.access ?? []).filter((x) => x.who !== a.who) }), api.cmd('accessRemove', a.who))}>
                  Remove
                </button>
              </div>
            ))}
            {!e.access?.length && <p className="pc-small">Nobody else has access.</p>}
          </>
        )}
        <div className="pc-dlg-btns">
          <button type="button" className="primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
