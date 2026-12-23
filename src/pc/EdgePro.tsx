/** Edge tab tools for Computer Skills Intermediate: tab groups, Search tabs and split screen. */
import { useState } from 'react';
import { pageFor } from './sites';
import type { EdgeTab } from './model';

export const GROUP_COLORS = ['#0f7bd8', '#107c10', '#c239b3', '#ca5010', '#6b69d6'];

/** Pinned tabs first, and the tabs of a group next to each other. Keeps the active tab active. */
export function arrange(tabs: EdgeTab[], active: number): { tabs: EdgeTab[]; tab: number } {
  const cur = tabs[active];
  const rest = tabs.filter((t) => !t.pinned);
  const out = tabs.filter((t) => t.pinned);
  const seen = new Set<number>();
  for (const t of rest) {
    if (!t.group) out.push(t);
    else if (!seen.has(t.group)) {
      seen.add(t.group);
      out.push(...rest.filter((x) => x.group === t.group));
    }
  }
  return { tabs: out, tab: Math.max(0, out.indexOf(cur)) };
}

export function TabSearch({ tabs, closed, onPick, onReopen, onClose }: { tabs: EdgeTab[]; closed: EdgeTab[]; onPick: (i: number) => void; onReopen: (t: EdgeTab) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const hit = (t: EdgeTab) => `${pageFor(t.url).title} ${t.url}`.toLowerCase().includes(q.trim().toLowerCase());
  const open = tabs.map((t, i) => ({ t, i })).filter((x) => hit(x.t));
  const gone = closed.filter(hit);
  return (
    <>
      <input
        autoFocus
        className="eg-tabq"
        aria-label="Search tabs"
        placeholder="Search tabs"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            if (open[0]) onPick(open[0].i);
            else if (gone[0]) onReopen(gone[0]);
          }
          if (e.key === 'Escape') onClose();
        }}
      />
      <h3>Open tabs</h3>
      {open.map(({ t, i }) => (
        <button key={i} type="button" className="eg-flyitem" onClick={() => onPick(i)}>
          {pageFor(t.url).title}
        </button>
      ))}
      {!open.length && <p className="eg-small">No open tab matches.</p>}
      <h3>Recently closed</h3>
      {gone.map((t, i) => (
        <button key={i} type="button" className="eg-flyitem" onClick={() => onReopen(t)}>
          {pageFor(t.url).title}
        </button>
      ))}
      {!gone.length && <p className="eg-small">Nothing here.</p>}
    </>
  );
}

export function SplitPicker({ tabs, onPick }: { tabs: EdgeTab[]; onPick: (url: string) => void }) {
  return (
    <div className="eg-page eg-split" role="dialog" aria-label="Choose a tab for the other side">
      <div className="eg-site">
        <h2>Choose a tab for this side</h2>
        {tabs.map((t, i) => (
          <button key={i} type="button" className="eg-flyitem" onClick={() => onPick(t.url)}>
            {pageFor(t.url).title}
          </button>
        ))}
        {!tabs.length && <p>Open another tab first (Ctrl + T).</p>}
      </div>
    </div>
  );
}
