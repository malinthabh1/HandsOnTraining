/** Side panes of the Word practice: Navigation, Comments, Editor and Accessibility. */
import { useEffect, useRef, useState } from 'react';
import { DismissRegular, ReOrderDotsVerticalRegular } from '@fluentui/react-icons';
import { PEOPLE } from './ctx';
import type { CommentData } from './model';

function PaneHead({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="wd-pane-head">
      <h3>{title}</h3>
      <button type="button" className="wd-pane-x" aria-label={`Close ${title}`} onClick={onClose}>
        <DismissRegular />
      </button>
    </div>
  );
}

export function NavPane({
  heads,
  tab,
  setTab,
  query,
  setQuery,
  results,
  onPick,
  onMove,
  onResult,
  onClose,
  focusSearch,
}: {
  heads: { text: string; level: 1 | 2; index: number; num?: string }[];
  tab: 'headings' | 'results';
  setTab: (t: 'headings' | 'results') => void;
  query: string;
  setQuery: (q: string) => void;
  results: string[];
  onPick: (index: number) => void;
  onMove: (from: number, to: number) => void;
  onResult: (i: number) => void;
  onClose: () => void;
  focusSearch: number;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focusSearch) {
      inp.current?.focus();
      inp.current?.select();
    }
  }, [focusSearch]);
  return (
    <aside className="wd-pane wd-nav" aria-label="Navigation">
      <PaneHead title="Navigation" onClose={onClose} />
      <input
        ref={inp}
        className="wd-nav-q"
        placeholder="Search document"
        aria-label="Search document"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setTab('results');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results.length) onResult(0);
          if (e.key === 'Escape') onClose();
        }}
      />
      <div className="wd-nav-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'headings'} className={tab === 'headings' ? 'on' : ''} onClick={() => setTab('headings')}>
          Headings
        </button>
        <button type="button" role="tab" aria-selected={tab === 'results'} className={tab === 'results' ? 'on' : ''} onClick={() => setTab('results')}>
          Results
        </button>
      </div>
      {tab === 'headings' ? (
        heads.length ? (
          <ol className="wd-heads">
            {heads.map((h) => (
              <li
                key={h.index}
                className={`l${h.level} ${drag === h.index ? 'dragging' : ''} ${over === h.index && drag !== null && drag !== h.index ? 'over' : ''}`}
                draggable
                onDragStart={(e) => {
                  setDrag(h.index);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', h.text);
                }}
                onDragOver={(e) => {
                  if (drag === null) return;
                  e.preventDefault();
                  setOver(h.index);
                }}
                onDragLeave={() => setOver((o) => (o === h.index ? null : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  if (drag !== null && drag !== h.index) onMove(drag, h.index);
                  setDrag(null);
                  setOver(null);
                }}
                onDragEnd={() => {
                  setDrag(null);
                  setOver(null);
                }}
              >
                <button type="button" onClick={() => onPick(h.index)} title={`${h.text}\nClick to go there. Drag onto another heading to move this section above it.`}>
                  <ReOrderDotsVerticalRegular className="wd-grip" aria-hidden />
                  {h.num ? `${h.num} ` : ''}
                  {h.text}
                </button>
              </li>
            ))}
            <li
              className={`wd-heads-end ${over === -1 && drag !== null ? 'over' : ''}`}
              onDragOver={(e) => {
                if (drag === null) return;
                e.preventDefault();
                setOver(-1);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (drag !== null) onMove(drag, -1);
                setDrag(null);
                setOver(null);
              }}
            >
              Drop here to move to the end
            </li>
          </ol>
        ) : (
          <p className="wd-pane-note">This document has no headings. Apply Heading 1 or Heading 2 styles and they appear here.</p>
        )
      ) : (
        <div className="wd-results">
          {query ? <p className="wd-pane-note">{results.length ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'No results.'}</p> : <p className="wd-pane-note">Type in the box to find text.</p>}
          <ol>
            {results.map((r, i) => (
              <li key={i}>
                <button type="button" onClick={() => onResult(i)}>
                  {r}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </aside>
  );
}

function MentionInput({ value, onChange, onSubmit, placeholder, label, autoFocus }: { value: string; onChange: (v: string) => void; onSubmit: () => void; placeholder: string; label: string; autoFocus?: boolean }) {
  const at = /@([\p{L} ]{0,20})$/u.exec(value);
  const q = at?.[1].toLowerCase() ?? '';
  const sugg = at ? PEOPLE.filter((p) => p.toLowerCase().startsWith(q.trimStart()) || p.toLowerCase().includes(q.trim())).slice(0, 5) : [];
  const pick = (p: string) => onChange(value.slice(0, at!.index) + `@${p} `);
  return (
    <div className="wd-mention">
      <textarea
        rows={2}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onSubmit();
          }
          if ((e.key === 'Tab' || (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey)) && sugg.length) {
            e.preventDefault();
            pick(sugg[0]);
          }
        }}
      />
      {sugg.length > 0 && (
        <div className="wd-mention-list" role="listbox" aria-label="People">
          {sugg.map((p) => (
            <button key={p} type="button" role="option" aria-selected={false} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(p)}>
              <span className="wd-avatar">{p[0]}</span>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const fmtMention = (t: string) =>
  t.split(/(@(?:Kasun Perera|Rania Haddad|Nimal Silva|Ayesha Fernando|Partner|Kasun|Rania|Nimal|Ayesha))/).map((part, i) =>
    part.startsWith('@') ? (
      <span key={i} className="wd-at">
        {part}
      </span>
    ) : (
      part
    ),
  );

function CommentCard({
  c,
  active,
  onFocus,
  onPost,
  onReply,
  onResolve,
  onDelete,
}: {
  c: CommentData;
  active: boolean;
  onFocus: () => void;
  onPost: (text: string) => void;
  onReply: (text: string) => void;
  onResolve: (v: boolean) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState('');
  const isNew = !c.text;
  return (
    <div className={`wd-cmt ${active ? 'on' : ''} ${c.resolved ? 'resolved' : ''}`} data-cmt={c.id} onClick={onFocus}>
      <div className="wd-cmt-head">
        <span className="wd-avatar">{c.author[0]}</span>
        <b>{c.author}</b>
        {c.resolved && <span className="wd-cmt-tag">Resolved</span>}
      </div>
      {isNew ? (
        <>
          <MentionInput value={draft} onChange={setDraft} onSubmit={() => draft.trim() && onPost(draft.trim())} placeholder="Start a conversation. Type @ to mention someone." label="Comment" autoFocus />
          <div className="wd-cmt-btns">
            <button type="button" className="btn" disabled={!draft.trim()} onClick={() => onPost(draft.trim())}>
              Post
            </button>
            <button type="button" className="ghost" onClick={onDelete}>
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="wd-cmt-text">{fmtMention(c.text)}</p>
          {c.replies.map((r, i) => (
            <div key={i} className="wd-reply">
              <div className="wd-cmt-head">
                <span className="wd-avatar">{r.author[0]}</span>
                <b>{r.author}</b>
              </div>
              <p className="wd-cmt-text">{fmtMention(r.text)}</p>
            </div>
          ))}
          {active && !c.resolved && (
            <>
              <MentionInput value={reply} onChange={setReply} onSubmit={() => reply.trim() && (onReply(reply.trim()), setReply(''))} placeholder="Reply" label="Reply" />
              <div className="wd-cmt-btns">
                <button
                  type="button"
                  className="btn"
                  disabled={!reply.trim()}
                  onClick={() => {
                    onReply(reply.trim());
                    setReply('');
                  }}
                >
                  Reply
                </button>
              </div>
            </>
          )}
          <div className="wd-cmt-btns">
            <button type="button" className="ghost" onClick={() => onResolve(!c.resolved)}>
              {c.resolved ? 'Reopen' : 'Resolve thread'}
            </button>
            <button type="button" className="ghost" onClick={onDelete}>
              Delete thread
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function CommentsPane({
  comments,
  active,
  setActive,
  onPost,
  onReply,
  onResolve,
  onDelete,
  onClose,
}: {
  comments: CommentData[];
  active: string | null;
  setActive: (id: string) => void;
  onPost: (id: string, text: string) => void;
  onReply: (id: string, text: string) => void;
  onResolve: (id: string, v: boolean) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const [showResolved, setShowResolved] = useState(true);
  const list = comments.filter((c) => showResolved || !c.resolved || c.id === active);
  return (
    <aside className="wd-pane wd-comments" aria-label="Comments">
      <PaneHead title="Comments" onClose={onClose} />
      <label className="wd-pane-check">
        <input type="checkbox" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} /> Show resolved
      </label>
      {list.length === 0 && <p className="wd-pane-note">No comments yet. Select some text, then Review &gt; New Comment.</p>}
      {list.map((c) => (
        <CommentCard
          key={c.id}
          c={c}
          active={c.id === active}
          onFocus={() => setActive(c.id)}
          onPost={(t) => onPost(c.id, t)}
          onReply={(t) => onReply(c.id, t)}
          onResolve={(v) => onResolve(c.id, v)}
          onDelete={() => onDelete(c.id)}
        />
      ))}
    </aside>
  );
}

export function EditorPane({ issues, onFix, onIgnore, onClose, onGo }: { issues: { word: string; fix: string }[]; onFix: (word: string, fix: string) => void; onIgnore: (word: string) => void; onClose: () => void; onGo: (word: string) => void }) {
  return (
    <aside className="wd-pane wd-editor" aria-label="Editor">
      <PaneHead title="Editor" onClose={onClose} />
      <div className={`wd-score ${issues.length ? '' : 'ok'}`}>
        <b>{issues.length}</b> {issues.length === 1 ? 'suggestion' : 'suggestions'}
        <span>Corrections · Spelling</span>
      </div>
      {issues.length === 0 ? (
        <p className="wd-pane-note">No spelling mistakes found. Editor can't catch everything — Read Aloud helps too.</p>
      ) : (
        <ul className="wd-issues">
          {issues.map((it, i) => (
            <li key={`${it.word}${i}`}>
              <button type="button" className="wd-issue-word" onClick={() => onGo(it.word)} title="Show it in the document">
                <s>{it.word}</s>
              </button>
              <div className="wd-cmt-btns">
                <button type="button" className="btn" onClick={() => onFix(it.word, it.fix)}>
                  {it.fix}
                </button>
                <button type="button" className="ghost" onClick={() => onIgnore(it.word)}>
                  Ignore All
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export function AccessPane({ issues, onClose, onPick }: { issues: string[]; onClose: () => void; onPick: (issue: string) => void }) {
  return (
    <aside className="wd-pane wd-access" aria-label="Accessibility">
      <PaneHead title="Accessibility" onClose={onClose} />
      {issues.length === 0 ? (
        <div className="wd-score ok">
          <b>✓</b> No accessibility issues found. People with disabilities should not have difficulty reading this document.
        </div>
      ) : (
        <>
          <div className="wd-score">
            <b>{issues.length}</b> {issues.length === 1 ? 'issue' : 'issues'} to fix
          </div>
          <ul className="wd-issues">
            {issues.map((it, i) => {
              const [head, ...rest] = it.split(': ');
              return (
                <li key={i}>
                  <button type="button" className="wd-issue-word" onClick={() => onPick(it)}>
                    <b>{head}</b>
                    {rest.length > 0 && <span>{rest.join(': ')}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </aside>
  );
}
