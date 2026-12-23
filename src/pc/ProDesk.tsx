/**
 * Desktop features for Computer Skills Intermediate: Snap layouts and Snap Assist, virtual
 * desktops in Task view, clipboard history with pins, the Run box, Project (Windows + P), live
 * captions, Magnifier and voice typing.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { Shot } from './Apps';
import type { Api, MenuItem } from './ctx';
import { APP_INFO, baseName, onDesk, winTitle, zoneRect, type AppKey, type Clip, type PcState, type Pro, type Win, type Zone } from './model';

export const LAYOUTS: Zone[][] = [
  ['left', 'right'],
  ['left', 'tr', 'br'],
  ['tl', 'tr', 'bl', 'br'],
];
export const ZONE_NAME: Record<Zone, string> = { left: 'left half', right: 'right half', tl: 'top left', tr: 'top right', bl: 'bottom left', br: 'bottom right' };

export const setPro = (api: Pick<Api, 'set'>, patch: Partial<Pro> | ((p: Pro) => Partial<Pro>)) =>
  api.set((p) => (p.pro ? { ...p, pro: { ...p.pro, ...(typeof patch === 'function' ? patch(p.pro) : patch) } } : p));

const appIcon = (a: AppKey, size = 36) => (
  <span className="pc-appicon" style={{ background: APP_INFO[a].color, width: size, height: size, fontSize: size * 0.55 }} aria-hidden>
    {APP_INFO[a].glyph}
  </span>
);

/** The little pictures of layouts: click a zone, or drop a window on one. */
export function SnapLayouts({ onPick }: { onPick: (zones: Zone[], z: Zone) => void }) {
  return (
    <>
      {LAYOUTS.map((zones) => (
        <div key={zones.length} className={`sl sl-${zones.length}`} role="group" aria-label={`Layout with ${zones.length} zones`}>
          {zones.map((z) => (
            <button key={z} type="button" className={`sl-${z}`} data-zone={z} data-layout={zones.length} aria-label={`${zones.length} zones: ${ZONE_NAME[z]}`} title={ZONE_NAME[z]} onClick={() => onPick(zones, z)} />
          ))}
        </div>
      ))}
    </>
  );
}

/** Snap Assist: the open windows, offered in the next empty zone. */
export function SnapAssist({ pc, zone, used, onPick, onClose }: { pc: PcState; zone: Zone; used: number[]; onPick: (id: number) => void; onClose: () => void }) {
  const r = zoneRect(zone);
  const list = pc.wins.filter((w) => onDesk(pc, w) && !used.includes(w.id));
  return (
    <div className="pc-assist" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} role="dialog" aria-label={`Snap Assist: choose a window for the ${ZONE_NAME[zone]}`} onClick={onClose}>
      {list.map((w) => (
        <button key={w.id} type="button" onClick={(e) => (e.stopPropagation(), onPick(w.id))}>
          {appIcon(w.app, 30)}
          <span>{winTitle(w)}</span>
        </button>
      ))}
    </div>
  );
}

/** Close a virtual desktop: its windows move to the one before it (or after, for the first). */
export function closeDesk(p: PcState, i: number): PcState {
  const pro = p.pro;
  if (!pro || pro.desks.length < 2) return p;
  const to = Math.max(0, i - 1);
  const shift = (d: number) => (d === i ? to : d > i ? d - 1 : d);
  return { ...p, desktops: pro.desks.length - 1, wins: p.wins.map((w) => ({ ...w, desk: shift(w.desk ?? 0) })), pro: { ...pro, desks: pro.desks.filter((_, j) => j !== i), desk: shift(pro.desk) } };
}

export function newDesk(p: PcState): PcState {
  const pro = p.pro;
  if (!pro) return p;
  let n = pro.desks.length + 1;
  while (pro.desks.includes(`Desktop ${n}`)) n++;
  return { ...p, desktops: pro.desks.length + 1, pro: { ...pro, desks: [...pro.desks, `Desktop ${n}`], desk: pro.desks.length } };
}

export function TaskViewPro({ pc, api, onClose }: { pc: PcState; api: Api; onClose: () => void }) {
  const pro = pc.pro!;
  const [ren, setRen] = useState<null | { i: number; text: string }>(null);
  const go = (i: number) => {
    setPro(api, { desk: i });
    api.cmd('desk', String(i));
  };
  const commit = () => {
    if (!ren) return;
    const name = ren.text.trim();
    if (name) {
      setPro(api, (p) => ({ desks: p.desks.map((d, j) => (j === ren.i ? name : d)) }));
      api.cmd('renameDesk', name);
    }
    setRen(null);
  };
  const wins = pc.wins.filter((w) => onDesk(pc, w));
  const close = (i: number) => {
    api.set((p) => closeDesk(p, i));
    api.cmd('closeDesk', pro.desks[i]);
  };
  const move = (w: Win, i: number) => {
    api.set((p) => ({ ...p, wins: p.wins.map((x) => (x.id === w.id ? { ...x, desk: i, snap: null } : x)) }));
    api.cmd('moveToDesk', `${w.app}|${i}`);
  };
  return (
    <div className="pc-taskview pro" onClick={onClose}>
      <div className="pc-tv-wins">
        {wins.length ? (
          wins.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={(e) => (e.stopPropagation(), api.focus(w.id), onClose(), api.cmd('switch', `taskview|${w.app}`))}
              onContextMenu={(e) => api.menu(e, pro.desks.map((d, i): MenuItem => ({ label: `Move to ${d}`, disabled: i === pro.desk, onClick: () => move(w, i) })))}
            >
              {appIcon(w.app, 40)}
              <span>{winTitle(w)}</span>
            </button>
          ))
        ) : (
          <p>No open windows on this desktop</p>
        )}
      </div>
      <div className="pc-tv-desks" onClick={(e) => e.stopPropagation()}>
        {pro.desks.map((d, i) => (
          <div key={i} className={`tv-desk ${i === pro.desk ? 'on' : ''}`}>
            {ren?.i === i ? (
              <input
                autoFocus
                aria-label="Desktop name"
                value={ren.text}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setRen({ i, text: e.target.value })}
                onBlur={commit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commit();
                  if (e.key === 'Escape') setRen(null);
                  e.stopPropagation();
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => go(i)}
                onDoubleClick={() => setRen({ i, text: d })}
                onContextMenu={(e) =>
                  api.menu(e, [
                    { label: 'Rename', onClick: () => setRen({ i, text: d }) },
                    { label: 'Close', disabled: pro.desks.length < 2, onClick: () => close(i) },
                  ])
                }
              >
                {d}
              </button>
            )}
            {pro.desks.length > 1 && (
              <button type="button" className="tv-x" aria-label={`Close ${d}`} onClick={() => close(i)}>
                ×
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => (api.set(newDesk), api.cmd('newDesktop'))}>
          ＋ New desktop
        </button>
      </div>
    </div>
  );
}

const clipText = (c: Clip) => (c.kind === 'image' ? <Shot shows={c.shows} /> : c.kind === 'text' ? c.text : `${c.op === 'cut' ? 'Cut' : 'Copied'}: ${c.paths.map(baseName).join(', ')}`);

export function ClipFlyPro({ pc, api, onPaste }: { pc: PcState; api: Api; onPaste: (c: Clip, plain: boolean) => void }) {
  const patch = (fn: (h: Clip[]) => Clip[]) => api.set((p) => ({ ...p, clipHistory: fn(p.clipHistory) }));
  return (
    <div className="pc-clipfly pro" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.preventDefault()} role="dialog" aria-label="Clipboard history">
      <div className="pc-start-h">
        <b>Clipboard</b>
        <button type="button" onClick={() => (patch((h) => h.filter((c) => c.pinned)), api.cmd('clipClear'))}>
          Clear all
        </button>
      </div>
      {pc.clipHistory.length ? (
        pc.clipHistory.map((c, i) => (
          <div key={i} className={`cf-item ${c.pinned ? 'pinned' : ''}`}>
            <button type="button" className="cf-main" title="Paste" onClick={() => onPaste(c, false)}>
              {clipText(c)}
            </button>
            <div className="cf-tools">
              <button
                type="button"
                aria-pressed={!!c.pinned}
                aria-label={c.pinned ? 'Unpin' : 'Pin'}
                title={c.pinned ? 'Unpin' : 'Pin'}
                onClick={() => (patch((h) => h.map((x, j) => (j === i ? { ...x, pinned: !x.pinned } : x))), api.cmd(c.pinned ? 'clipUnpin' : 'clipPin', c.kind === 'text' ? c.text : c.kind))}
              >
                📌
              </button>
              {c.kind === 'text' && (
                <button type="button" aria-label="Paste as plain text" title="Paste as plain text" onClick={() => onPaste(c, true)}>
                  A
                </button>
              )}
              <button type="button" aria-label="Delete" title="Delete" onClick={() => patch((h) => h.filter((_, j) => j !== i))}>
                ×
              </button>
            </div>
          </div>
        ))
      ) : (
        <p className="pc-small">You can paste multiple items from your clipboard history. Copy something to get started.</p>
      )}
    </div>
  );
}

/** Windows + R: an app, a folder or a web address. */
export function RunBox({ onRun, onClose }: { onRun: (text: string) => void; onClose: () => void }) {
  const [v, setV] = useState('');
  return (
    <div className="pc-run" role="dialog" aria-label="Run" onClick={(e) => e.stopPropagation()}>
      <b>Run</b>
      <p>Type the name of a program, folder, document or Internet resource, and Windows will open it for you.</p>
      <label>
        Open:
        <input
          autoFocus
          aria-label="Open"
          value={v}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onRun(v);
            if (e.key === 'Escape') onClose();
          }}
        />
      </label>
      <div className="pc-dlg-btns">
        <button type="button" className="primary" onClick={() => onRun(v)}>
          OK
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/** What Run understands on the practice computer. */
export const RUN: Record<string, AppKey | `set:${string}` | `path:${string}`> = {
  notepad: 'notepad',
  calc: 'calculator',
  explorer: 'explorer',
  msedge: 'edge',
  winword: 'word',
  excel: 'excel',
  powerpnt: 'powerpoint',
  outlook: 'outlook',
  taskmgr: 'taskmgr',
  'ms-settings:': 'settings',
  'ms-settings:storagesense': 'set:system/storage',
  'ms-settings:windowsupdate': 'set:update',
  downloads: 'path:Downloads',
  documents: 'path:OneDrive/Documents',
};

const PROJECT: [Pro['project'], string, string][] = [
  ['pc', 'PC screen only', '💻'],
  ['duplicate', 'Duplicate', '🖥'],
  ['extend', 'Extend', '⇥'],
  ['second', 'Second screen only', '📽'],
];

export function ProjectPanel({ pro, onPick }: { pro: Pro; onPick: (p: Pro['project']) => void }) {
  return (
    <div className="pc-project" role="dialog" aria-label="Project" onClick={(e) => e.stopPropagation()}>
      <b>Project</b>
      {PROJECT.map(([k, l, i]) => (
        <button key={k} type="button" className={pro.project === k ? 'on' : ''} aria-pressed={pro.project === k} onClick={() => onPick(k)}>
          <span aria-hidden>{i}</span> {l}
        </button>
      ))}
    </div>
  );
}

const CAPTIONS = ['Good morning, everyone. Let’s start with Line 3.', 'The new needle guards arrive on Thursday.', 'Please check the oil before the first shift.'];

export function Captions({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % CAPTIONS.length), 3500);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="pc-captions" role="region" aria-label="Live captions">
      <span>{CAPTIONS[i]}</span>
      <button type="button" aria-label="Close live captions" onClick={onClose}>
        ×
      </button>
    </div>
  );
}

export function MagnifierBar({ zoom, onZoom }: { zoom: number; onZoom: (z: number) => void }) {
  return (
    <div className="pc-magbar" role="toolbar" aria-label="Magnifier">
      <button type="button" aria-label="Zoom out" onClick={() => onZoom(Math.max(100, zoom - 50))}>
        −
      </button>
      <span>{zoom}%</span>
      <button type="button" aria-label="Zoom in" onClick={() => onZoom(Math.min(300, zoom + 50))}>
        +
      </button>
      <button type="button" aria-label="Close Magnifier" onClick={() => onZoom(100)}>
        ×
      </button>
    </div>
  );
}

/** Windows + H: the microphone types a practice sentence where the cursor is. */
export function VoiceBar({ onType, onClose }: { onType: () => void; onClose: () => void }) {
  const [on, setOn] = useState(false);
  const typeRef = useRef(onType);
  typeRef.current = onType;
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => (typeRef.current(), setOn(false)), 1200);
    return () => clearTimeout(id);
  }, [on]);
  return (
    <div className="pc-voice" role="dialog" aria-label="Voice typing" onMouseDown={(e: React.MouseEvent) => e.preventDefault()} onClick={(e) => e.stopPropagation()}>
      <button type="button" className={on ? 'on' : ''} aria-label={on ? 'Listening' : 'Start voice typing'} onClick={() => setOn(true)}>
        🎤
      </button>
      <span>{on ? 'Listening…' : 'Click the microphone, then speak'}</span>
      <button type="button" aria-label="Close" onClick={onClose}>
        ×
      </button>
    </div>
  );
}
