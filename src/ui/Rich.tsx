import type React from 'react';

/** Renders **bold**, `code` and [[Ctrl + E]] key combos. */
export function Rich({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`(.+?)`|\[\[(.+?)\]\]|\*(.+?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={i++}>{m[1]}</strong>);
    else if (m[2]) out.push(<code key={i++}>{m[2]}</code>);
    else if (m[3]) out.push(<Keys key={i++} combo={m[3]} />);
    else if (m[4]) out.push(<em key={i++}>{m[4]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

const ARROW: Record<string, string> = { Up: '↑', Down: '↓', Left: '←', Right: '→' };

export function Keys({ combo }: { combo: string }) {
  const parts = combo.split(/\s*\+\s*/);
  return (
    <span className="keys">
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="plus">+</span>}
          <kbd>{ARROW[p] ?? p}</kbd>
        </span>
      ))}
    </span>
  );
}
