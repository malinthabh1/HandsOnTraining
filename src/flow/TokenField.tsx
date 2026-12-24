/**
 * A parameter field that mixes typed text with tokens (dynamic content and expressions).
 * Its value is plain text with @{…} for each token; the lightning and fx buttons, or typing /,
 * open the picker under the field.
 */
import { useEffect, useRef, useState } from 'react';
import { FlashRegular, MathFormulaRegular } from '@fluentui/react-icons';
import { msgIn } from '../i18n/course';
import { useLang } from '../i18n/lang';
import type { Dyn, DynGroup } from './defs';
import { lint, split } from './expr';

const ZW = '\u200b';

/** Something picked from the list: the expression to insert, and the list to loop over if it needs one. */
export interface Picked {
  x: string;
  wrap?: string;
}

interface Props {
  value: string;
  label: string;
  long?: boolean;
  groups: DynGroup[];
  labelOf: (x: string) => string;
  resolve: (d: Dyn) => Picked;
  onChange: (v: string, wrap?: string) => void;
  placeholder?: string;
}

const FUNCS: [string, string][] = [
  ['formatDateTime(', "a date as text: formatDateTime(date, 'dd MMM yyyy')"],
  ['utcNow()', 'the time now, in UTC'],
  ['addDays(', 'a date some days later: addDays(utcNow(), 7)'],
  ['convertTimeZone(', "convertTimeZone(utcNow(), 'UTC', 'Sri Lanka Standard Time')"],
  ['concat(', "joins text: concat('Finding: ', …)"],
  ['if(', "if(test, 'yes value', 'no value')"],
  ['empty(', 'true when a value is blank'],
  ['greaterOrEquals(', 'greaterOrEquals(number, 4)'],
  ['equals(', "equals(value, 'Closed')"],
  ['coalesce(', "the first value that isn't blank"],
  ['length(', 'how many items or characters'],
];

function read(el: Node): string {
  let out = '';
  el.childNodes.forEach((n) => {
    if (n.nodeType === 3) out += (n.textContent ?? '').replace(/\u200b/g, '').replace(/\u00a0/g, ' ');
    else if (n instanceof HTMLElement) {
      if (n.dataset.x !== undefined) out += `@{${n.dataset.x}}`;
      else if (n.tagName === 'BR') out += '\n';
      else out += (out && !out.endsWith('\n') ? '\n' : '') + read(n);
    }
  });
  return out;
}

/** Closes the picker that's open, in whichever field it is. */
let openPicker: (() => void) | null = null;

export default function TokenField({ value, label, long, groups, labelOf, resolve, onChange, placeholder }: Props) {
  const lang = useLang();
  const el = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const [open, setOpen] = useState<null | 'dyn' | 'fx'>(null);
  const [q, setQ] = useState('');
  const [src, setSrc] = useState('');
  const [editing, setEditing] = useState<HTMLElement | null>(null);
  const srcRef = useRef<HTMLTextAreaElement>(null);

  const chip = (x: string) => {
    const c = document.createElement('span');
    c.className = `fl-token ${/^(triggerOutputs|triggerBody|outputs|items|variables|body)\(/.test(x) ? '' : 'fl-fx'}`;
    c.contentEditable = 'false';
    c.dataset.x = x;
    c.title = x;
    c.textContent = labelOf(x);
    return c;
  };
  const draw = (v: string) => {
    const e = el.current!;
    e.textContent = '';
    for (const p of split(v)) {
      if ('x' in p) e.append(chip(p.x), ZW);
      else e.append(p.text);
    }
    if (v.endsWith('\n')) e.append(document.createElement('br'));
    range.current = null;
  };
  const text = () => {
    const t = read(el.current!);
    return t.endsWith('\n') ? t.slice(0, -1) : t;
  };

  // A change from outside (undo, a renamed step) redraws; the learner's own typing doesn't.
  const labels = split(value).map((p) => ('x' in p ? labelOf(p.x) : '')).join('|');
  useEffect(() => {
    const e = el.current!;
    const shown = [...e.querySelectorAll<HTMLElement>('[data-x]')].map((c) => c.textContent).join('|');
    if (text() !== value || (document.activeElement !== e && shown !== labels.split('|').filter(Boolean).join('|'))) draw(value);
  }, [value, labels]); // eslint-disable-line react-hooks/exhaustive-deps

  const keepRange = () => {
    const s = window.getSelection();
    if (s?.rangeCount && el.current?.contains(s.getRangeAt(0).startContainer)) range.current = s.getRangeAt(0).cloneRange();
  };

  const insert = ({ x, wrap }: Picked) => {
    const e = el.current!;
    const c = chip(x);
    if (editing && e.contains(editing)) editing.replaceWith(c);
    else {
      let r = range.current;
      if (!r || !e.contains(r.startContainer)) {
        r = document.createRange();
        r.selectNodeContents(e);
        r.collapse(false);
      }
      r.deleteContents();
      const z = document.createTextNode(ZW);
      r.insertNode(z);
      r.insertNode(c);
    }
    const after = document.createRange();
    after.setStartAfter(c.nextSibling ?? c);
    after.collapse(true);
    e.focus();
    const s = window.getSelection();
    s?.removeAllRanges();
    s?.addRange(after);
    range.current = after;
    setEditing(null);
    setSrc('');
    setOpen(null);
    onChange(text(), wrap);
  };

  const show = (what: 'dyn' | 'fx') => {
    keepRange();
    setEditing(null);
    if (what === 'fx') setSrc('');
    setQ('');
    setOpen((o) => (o === what ? null : what));
  };

  /** Close the picker and carry on typing where the caret was. */
  const shut = () => {
    setOpen(null);
    setEditing(null);
    el.current!.focus();
    if (!range.current) return;
    const s = window.getSelection();
    s?.removeAllRanges();
    s?.addRange(range.current);
  };

  useEffect(() => {
    if (!open) return;
    // One picker at a time.
    const close = () => {
      setOpen(null);
      setEditing(null);
    };
    openPicker?.();
    openPicker = close;
    if (open === 'fx') srcRef.current?.focus();
    else box.current?.querySelector<HTMLInputElement>('.fl-search')?.focus();
    box.current?.querySelector('.fl-pick')?.scrollIntoView({ block: 'nearest' });
    return () => {
      if (openPicker === close) openPicker = null;
    };
  }, [open]);

  const bad = src.trim() ? lint(src.trim().replace(/^@\{?|\}$/g, (m) => (m === '}' && !src.trim().startsWith('@{') ? m : ''))) : null;
  const clean = src.trim().startsWith('@{') ? src.trim().slice(2, -1) : src.trim();
  const typeIn = (t: string) => {
    const a = srcRef.current;
    if (!a) return;
    const [i, j] = [a.selectionStart, a.selectionEnd];
    setSrc(src.slice(0, i) + t + src.slice(j));
    requestAnimationFrame(() => {
      a.focus();
      a.setSelectionRange(i + t.length, i + t.length);
    });
  };
  const hits = groups
    .map((g) => ({ ...g, items: g.items.filter((d) => d.label.toLowerCase().includes(q.trim().toLowerCase())) }))
    .filter((g) => g.items.length);

  const list = (onPick: (d: Dyn) => void) => (
    <>
      <input className="fl-search" type="text" placeholder="Search" aria-label="Search dynamic content" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), q.trim() && hits.length && onPick(hits[0].items[0]))} />
      <div className="fl-dyn">
        {hits.map((g) => (
          <div key={g.step.id + g.step.name}>
            <h5>{g.step.name}</h5>
            {g.items.map((d) => (
              <button key={d.label} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(d)}>
                <FlashRegular /> {d.label}
                {d.list && <small>list</small>}
              </button>
            ))}
          </div>
        ))}
        {!hits.length && <p className="fl-muted">Nothing to pick. Choose the list in the trigger or earlier steps first.</p>}
      </div>
    </>
  );

  return (
    <div className="fl-tf" ref={box}>
      <div className="fl-tf-row">
        <div
          ref={el}
          className={`fl-input ${long ? 'long' : ''}`}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline={!!long}
          aria-label={label}
          data-ph={placeholder ?? ''}
          data-empty={value === '' || undefined}
          spellCheck={false}
          onInput={() => {
            keepRange();
            onChange(text());
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') {
              e.preventDefault();
              if (long) document.execCommand('insertLineBreak');
            } else if (e.key === '/' && !e.ctrlKey && /(^|\s|\u200b)$/.test((window.getSelection()?.anchorNode?.textContent ?? '').slice(0, window.getSelection()?.anchorOffset ?? 0)) && !text().startsWith('/')) {
              // Typing / after a space opens the picker, as in Power Automate.
              if (text() === '' && /path|uri/i.test(label)) return;
              e.preventDefault();
              if (open !== 'dyn') show('dyn');
            } else if (e.key === 'Escape' && open) setOpen(null);
          }}
          onFocus={() => !open && openPicker?.()}
          onKeyUp={keepRange}
          onMouseUp={keepRange}
          onPaste={(e) => {
            e.preventDefault();
            const t = e.clipboardData.getData('text/plain');
            document.execCommand('insertText', false, long ? t : t.replace(/\s*\n\s*/g, ' '));
          }}
          onBlur={() => {
            // An expression typed as @{…} becomes a token.
            if ([...el.current!.childNodes].some((n) => n.nodeType === 3 && /@\{.*\}/.test(n.textContent ?? ''))) draw(text());
          }}
          onClick={(e) => {
            const c = (e.target as HTMLElement).closest<HTMLElement>('[data-x]');
            if (!c) return;
            setEditing(c);
            setSrc(c.dataset.x!);
            setOpen('fx');
          }}
        />
        <span className="fl-tf-btns">
          <button type="button" title="Insert dynamic content" aria-label={`${label}: insert dynamic content`} aria-expanded={open === 'dyn'} onMouseDown={(e) => e.preventDefault()} onClick={() => show('dyn')}>
            <FlashRegular />
          </button>
          <button type="button" title="Insert expression" aria-label={`${label}: insert expression`} aria-expanded={open === 'fx'} onMouseDown={(e) => e.preventDefault()} onClick={() => show('fx')}>
            <MathFormulaRegular />
          </button>
        </span>
      </div>
      {open === 'dyn' && (
        <div className="fl-pick" role="group" aria-label="Dynamic content" onKeyDown={(e) => (e.stopPropagation(), e.key === 'Escape' && shut())}>
          <header>
            <b>Dynamic content</b>
            <button type="button" className="linkish" onClick={shut}>
              Close
            </button>
          </header>
          {list((d) => insert(resolve(d)))}
        </div>
      )}
      {open === 'fx' && (
        <div className="fl-pick" role="group" aria-label="Expression" onKeyDown={(e) => (e.stopPropagation(), e.key === 'Escape' && shut())}>
          <header>
            <b>{editing ? 'Edit expression' : 'Insert expression'}</b>
            <button type="button" className="linkish" onClick={shut}>
              Close
            </button>
          </header>
          <textarea ref={srcRef} rows={3} spellCheck={false} aria-label="Expression" placeholder="formatDateTime(utcNow(), 'dd MMM yyyy')" value={src} onChange={(e) => setSrc(e.target.value)} />
          {bad && <p className="fl-err">{msgIn(lang, bad)}</p>}
          <button type="button" className="fl-primary" disabled={!clean || !!bad} onClick={() => insert({ x: clean })}>
            {editing ? 'Update' : 'Add'}
          </button>
          <details>
            <summary>Dynamic content</summary>
            {list((d) => typeIn(resolve(d).x))}
          </details>
          <details open>
            <summary>Functions</summary>
            <div className="fl-dyn">
              {FUNCS.map(([f, note]) => (
                <button key={f} type="button" onClick={() => typeIn(f)}>
                  <code>{f.replace(/\($/, '')}</code> <small>{note}</small>
                </button>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
